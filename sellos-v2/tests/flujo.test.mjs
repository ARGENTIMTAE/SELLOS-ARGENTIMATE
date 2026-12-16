// Flujo completo con las funciones reales y la base en memoria.
import { test } from "node:test";
import assert from "node:assert/strict";
process.env.CLAVE_SCRIPT = "clave-test";
process.env.PANEL_PIN = "1234";
process.env.CUPON_10 = "SELLOS10";
process.env.URL_SITIO = "https://sellos.test";
const { __data } = await import("@netlify/blobs");
const script = (await import("../netlify/functions/script.mjs")).default;
const cliente = (await import("../netlify/functions/cliente.mjs")).default;
const panel = (await import("../netlify/functions/panel.mjs")).default;
const auto = (await import("../netlify/functions/autoconfirmar.mjs")).default;

const req = (fn, accion, { method = "GET", body, headers = {}, qs = "" } = {}) =>
  fn(new Request(`https://sellos.test/x${qs}`, { method, headers: { "content-type": "application/json", ...headers }, body: body ? JSON.stringify(body) : undefined }), { params: { accion } })
    .then(async (r) => ({ status: r.status, j: r.headers.get("content-type")?.includes("json") ? await r.json() : await r.text() }));
const S = { "x-clave": "clave-test" }, P = { "x-pin": "1234" };
const orden = (numero, metodo, estadoPago, total, fecha = new Date().toISOString()) => ({ numero, evento: "nueva", metodo, estadoPago, total, fecha });

test("sin clave no entra", async () => {
  assert.equal((await req(script, "ordenes", { method: "POST", body: { ordenes: [] } })).status, 401);
  assert.equal((await req(panel, "resumen", { headers: { "x-pin": "0000" } })).status, 401);
});

test("flujo web: Mercado Pago suma al toque", async () => {
  let r = await req(script, "ordenes", { method: "POST", headers: S, body: { ordenes: [orden("205", "Mercado Pago", "Finalizado", "56674.53")] } });
  assert.equal(r.j.procesadas, 1);
  r = await req(cliente, "sumar", { method: "POST", body: { orden: "#205", total: "45.500", nombre: "Ana", telefono: "341 5551234", email: "ana@x.com" } });
  assert.equal(r.status, 400, "total equivocado");
  r = await req(cliente, "sumar", { method: "POST", body: { orden: "#205", total: "$56.674,53", nombre: "Ana", telefono: "341 5551234", email: "ana@x.com" } });
  assert.equal(r.status, 200, JSON.stringify(r.j));
  assert.equal(r.j.pendiente, false);
  const token = r.j.token;
  r = await req(cliente, "sumar", { method: "POST", body: { orden: "205", total: "56674", nombre: "Otro", telefono: "341 9999999" } });
  assert.equal(r.status, 409, "no se puede reclamar dos veces");
  r = await req(cliente, "tarjeta", { qs: `?t=${token}` });
  assert.equal(r.j.tarjeta.enTarjeta, 1);
  assert.equal(r.j.tarjeta.wallet, false);
  const mails = [...__data.keys()].filter((k) => k.startsWith("salida/"));
  assert.equal(mails.length, 1);
  assert.match(JSON.parse(__data.get(mails[0])).html, /tarjeta-1\.png/);
});

test("transferencia: pendiente, confirmar desde panel", async () => {
  await req(script, "ordenes", { method: "POST", headers: S, body: { ordenes: [orden("206", "Transferencia", "Pendiente", "30000.00")] } });
  let r = await req(cliente, "sumar", { method: "POST", body: { orden: "206", total: "30000", nombre: "Ana", telefono: "3415551234" } });
  assert.equal(r.j.pendiente, true);
  r = await req(panel, "resumen", { headers: P });
  assert.equal(r.j.pendientes.length, 1);
  const p = r.j.pendientes[0];
  await req(panel, "confirmar", { method: "POST", headers: P, body: { clienteId: p.clienteId, selloId: p.selloId } });
  r = await req(panel, "resumen", { headers: P });
  assert.equal(r.j.pendientes.length, 0);
  assert.equal(r.j.clientes[0].enTarjeta, 2);
});

test("transferencia cancelada por Empretienda: se anula", async () => {
  await req(script, "ordenes", { method: "POST", headers: S, body: { ordenes: [orden("207", "Transferencia", "Pendiente", "20000.00")] } });
  await req(cliente, "sumar", { method: "POST", body: { orden: "207", total: "20000", nombre: "Ana", telefono: "3415551234" } });
  await req(script, "ordenes", { method: "POST", headers: S, body: { ordenes: [{ numero: "207", evento: "cancelada" }] } });
  const r = await req(panel, "resumen", { headers: P });
  assert.equal(r.j.pendientes.length, 0);
  assert.equal(r.j.clientes[0].enTarjeta, 2);
  const c = await req(cliente, "sumar", { method: "POST", body: { orden: "207", total: "20000", nombre: "Ana", telefono: "3415551234" } });
  assert.equal(c.status, 400); assert.match(c.j.error, /cancelada/);
});

test("auto-confirmación a los 5 días", async () => {
  const vieja = new Date(Date.now() - 6 * 864e5).toISOString();
  await req(script, "ordenes", { method: "POST", headers: S, body: { ordenes: [orden("208", "Transferencia", "Pendiente", "10000.00", vieja)] } });
  await req(cliente, "sumar", { method: "POST", body: { orden: "208", total: "10000", nombre: "Ana", telefono: "3415551234" } });
  await auto();
  const r = await req(panel, "resumen", { headers: P });
  assert.equal(r.j.pendientes.length, 0);
  assert.equal(r.j.clientes[0].enTarjeta, 3);
});

test("venta por WhatsApp + premio al sello 4 con cupón", async () => {
  let r = await req(panel, "sello", { method: "POST", headers: P, body: { nombre: "Ana", telefono: "+54 9 341 555-1234", nota: "venta WA" } });
  assert.equal(r.j.cliente.enTarjeta, 4);
  assert.deepEqual(r.j.cliente.disponibles.map((p) => p.cupon), ["SELLOS10"]);
  r = await req(panel, "resumen", { headers: P });
  assert.equal(r.j.premios.length, 1);
  const pr = r.j.premios[0];
  await req(panel, "canjear", { method: "POST", headers: P, body: { clienteId: pr.clienteId, premioId: pr.id } });
  r = await req(panel, "resumen", { headers: P });
  assert.equal(r.j.premios.length, 0);
  assert.equal(r.j.totales.clientes, 1, "mismo cliente por teléfono");
});

test("orden sin reclamar aparece y se asigna", async () => {
  await req(script, "ordenes", { method: "POST", headers: S, body: { ordenes: [orden("209", "Mercado Pago", "Finalizado", "15000.00")] } });
  let r = await req(panel, "resumen", { headers: P });
  assert.deepEqual(r.j.sinReclamar.map((o) => o.numero), ["209"]);
  r = await req(panel, "sello", { method: "POST", headers: P, body: { nombre: "Juan", telefono: "3416667777", orden: "209" } });
  assert.equal(r.j.cliente.enTarjeta, 1);
  r = await req(panel, "resumen", { headers: P });
  assert.equal(r.j.sinReclamar.length, 0);
});

test("salida de mails y acuse", async () => {
  let r = await req(script, "salida", { headers: S });
  assert.ok(r.j.mails.length >= 2);
  await req(script, "enviados", { method: "POST", headers: S, body: { ids: r.j.mails.map((m) => m.id) } });
  r = await req(script, "salida", { headers: S });
  assert.equal(r.j.mails.length, 0);
});

test("exportar CSV", async () => {
  const r = await req(panel, "exportar", { headers: P });
  assert.match(r.j, /Ana/);
});

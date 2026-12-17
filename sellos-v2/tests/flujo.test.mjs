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
  r = await req(cliente, "sumar", { method: "POST", body: { orden: "#205" } });
  assert.equal(r.status, 400, "falta el mail");
  r = await req(cliente, "sumar", { method: "POST", body: { orden: "#205", email: "Ana@Gmail.com" } });
  assert.equal(r.status, 200, JSON.stringify(r.j));
  assert.equal(r.j.pendiente, false);
  const token = r.j.token;
  r = await req(cliente, "sumar", { method: "POST", body: { orden: "205", email: "otro@gmail.com" } });
  assert.equal(r.status, 409, "no se puede reclamar dos veces");
  assert.match(r.j.error, /ya fue registrada/);
  r = await req(cliente, "sumar", { method: "POST", body: { orden: "205", email: "ana@gmail.com" } });
  assert.match(r.j.error, /ya sumó su sello/);
  r = await req(cliente, "tarjeta", { qs: `?t=${token}` });
  assert.equal(r.j.tarjeta.enTarjeta, 1);
  assert.equal(r.j.tarjeta.wallet, false);
  const mails = [...__data.keys()].filter((k) => k.startsWith("salida/"));
  assert.equal(mails.length, 1);
  assert.match(JSON.parse(__data.get(mails[0])).html, /tarjeta-1\.png/);
});

test("transferencia: pendiente, confirmar desde panel", async () => {
  await req(script, "ordenes", { method: "POST", headers: S, body: { ordenes: [orden("206", "Transferencia", "Pendiente", "30000.00")] } });
  let r = await req(cliente, "sumar", { method: "POST", body: { orden: "206", email: "ana@gmail.com" } });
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
  await req(cliente, "sumar", { method: "POST", body: { orden: "207", email: "ana@gmail.com" } });
  await req(script, "ordenes", { method: "POST", headers: S, body: { ordenes: [{ numero: "207", evento: "cancelada" }] } });
  const r = await req(panel, "resumen", { headers: P });
  assert.equal(r.j.pendientes.length, 0);
  assert.equal(r.j.clientes[0].enTarjeta, 2);
  const c = await req(cliente, "sumar", { method: "POST", body: { orden: "207", email: "ana@gmail.com" } });
  assert.equal(c.status, 400); assert.match(c.j.error, /cancelada/);
});

test("auto-confirmación a los 5 días", async () => {
  const vieja = new Date(Date.now() - 6 * 864e5).toISOString();
  await req(script, "ordenes", { method: "POST", headers: S, body: { ordenes: [orden("208", "Transferencia", "Pendiente", "10000.00", vieja)] } });
  await req(cliente, "sumar", { method: "POST", body: { orden: "208", email: "ana@gmail.com" } });
  await auto();
  const r = await req(panel, "resumen", { headers: P });
  assert.equal(r.j.pendientes.length, 0);
  assert.equal(r.j.clientes[0].enTarjeta, 3);
});

test("venta por WhatsApp + premio al sello 4 con cupón", async () => {
  let r = await req(panel, "sello", { method: "POST", headers: P, body: { nombre: "Ana", email: "ana@gmail.com", telefono: "+54 9 341 555-1234", nota: "venta WA" } });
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

test("orden vieja no se puede registrar", async () => {
  const vieja = new Date(Date.now() - 70 * 864e5).toISOString();
  await req(script, "ordenes", { method: "POST", headers: S, body: { ordenes: [orden("150", "Mercado Pago", "Finalizado", "5000.00", vieja)] } });
  const r = await req(cliente, "sumar", { method: "POST", body: { orden: "150", email: "ana@gmail.com" } });
  assert.equal(r.status, 400); assert.match(r.j.error, /últimos 30 días/);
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
  assert.match(r.j, /ana@gmail.com/);
});

test("guardar en Google Wallet da el 5% una sola vez (confirmado con Google)", async () => {
  const { generateKeyPairSync } = await import("node:crypto");
  const { privateKey } = generateKeyPairSync("rsa", { modulusLength: 2048 });
  __data.set("config/wallet", JSON.stringify({ issuerId: "3388", client_email: "x@y.iam.gserviceaccount.com", private_key: privateKey.export({ type: "pkcs8", format: "pem" }) }));
  process.env.CUPON_WALLET = "WALLET5";
  let guardada = false;
  const real = globalThis.fetch;
  globalThis.fetch = async (url, op = {}) => {
    url = String(url);
    if (url.includes("oauth2")) return Response.json({ access_token: "t" });
    if (url.includes("walletobjects")) {
      if ((op.method || "GET") === "GET") return Response.json({ hasUsers: guardada });
      return Response.json({ ok: true });
    }
    return real(url, op);
  };
  try {
    const r0 = await req(panel, "resumen", { headers: P });
    const ana = r0.j.clientes.find((c) => c.email === "ana@gmail.com");
    const token = __data.get(`clientes/${ana.id}`) && JSON.parse(__data.get(`clientes/${ana.id}`)).token;
    let r = await req(cliente, "tarjeta", { qs: `?t=${token}` });
    assert.equal(r.j.tarjeta.walletGuardada, false);
    guardada = true;
    // aviso de Google
    const aviso = (await import("../netlify/functions/wallet-aviso.mjs")).default;
    await aviso(new Request("https://x/api/wallet/aviso", { method: "POST", body: JSON.stringify({ signedMessage: JSON.stringify({ eventType: "save", objectId: `3388.cliente_${ana.id}` }) }) }));
    r = await req(cliente, "tarjeta", { qs: `?t=${token}` });
    assert.equal(r.j.tarjeta.walletGuardada, true);
    const w = r.j.tarjeta.premios.filter((p) => p.id === "wallet");
    assert.equal(w.length, 1);
    assert.equal(w[0].cupon, "WALLET5");
    r = await req(cliente, "tarjeta", { qs: `?t=${token}` });
    assert.equal(r.j.tarjeta.premios.filter((p) => p.id === "wallet").length, 1, "no se duplica");
  } finally {
    globalThis.fetch = real;
    __data.delete("config/wallet");
  }
});

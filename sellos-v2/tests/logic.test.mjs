import { test } from "node:test";
import assert from "node:assert/strict";
import { normalizarTelefono, montoCliente, montoEmpretienda, coincideMonto, resumen } from "../lib/logic.mjs";

test("teléfonos", () => {
  for (const t of ["341 5964302", "+54 9 341 596-4302", "0341 15 5964302", "5493415964302", "3415964302"])
    assert.equal(normalizarTelefono(t), "3415964302", t);
  assert.equal(normalizarTelefono("123"), "");
});

test("montos", () => {
  assert.equal(montoEmpretienda("56674.53"), 56674);
  assert.equal(montoCliente("$ 56.674,53"), 56674);
  assert.equal(montoCliente("56674.53"), 56674);
  assert.equal(montoCliente("56.674"), 56674);
  assert.equal(montoCliente("56674"), 56674);
  assert.ok(coincideMonto(56674, "56.675"));
  assert.ok(!coincideMonto(56674, "45.500"));
});

const sellos = (n, extra = []) => ({ sellos: [...Array(n)].map((_, i) => ({ id: "s" + i, estado: "ok", fecha: `2027-01-${String(i + 1).padStart(2, "0")}` })).concat(extra), canjes: {} });

test("progreso y premios progresivos", () => {
  let r = resumen(sellos(0));
  assert.equal(r.enTarjeta, 0); assert.equal(r.proximo.faltan, 4); assert.equal(r.proximo.titulo, "10% OFF");
  r = resumen(sellos(3));
  assert.equal(r.proximo.faltan, 1); assert.equal(r.premios.length, 0);
  r = resumen(sellos(4));
  assert.equal(r.premios.length, 1); assert.equal(r.premios[0].titulo, "10% OFF"); assert.equal(r.proximo.titulo, "20% OFF"); assert.equal(r.proximo.faltan, 1);
  r = resumen(sellos(5));
  assert.ok(r.completa); assert.equal(r.enTarjeta, 5); assert.deepEqual(r.premios.map((p) => p.id), ["1-4", "1-5"]);
  r = resumen(sellos(6));
  assert.equal(r.enTarjeta, 1); assert.equal(r.tarjetaNumero, 2); assert.equal(r.proximo.faltan, 3);
  r = resumen(sellos(9));
  assert.deepEqual(r.premios.map((p) => p.id), ["1-4", "1-5", "2-4"]);
});

test("pendientes no cuentan, canjes se marcan", () => {
  const c = sellos(4, [{ id: "p", estado: "pendiente", fecha: "2027-02-01" }]);
  c.canjes = { "1-4": "2027-02-02" };
  const r = resumen(c);
  assert.equal(r.enTarjeta, 4); assert.equal(r.pendientes, 1);
  assert.equal(r.premios[0].estado, "canjeado"); assert.equal(r.disponibles.length, 0);
});

test("premio único por guardar en Wallet", () => {
  const c = sellos(1); c.walletGuardada = "2027-01-02";
  let r = resumen(c);
  assert.deepEqual(r.disponibles.map((p) => p.id), ["wallet"]);
  c.canjes = { wallet: "2027-01-03" };
  r = resumen(c);
  assert.equal(r.disponibles.length, 0);
  assert.equal(r.enTarjeta, 1, "no cuenta como sello");
});

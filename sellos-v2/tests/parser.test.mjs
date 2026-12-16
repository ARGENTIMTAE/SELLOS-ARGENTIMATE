import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const ctx = {};
vm.createContext(ctx);
vm.runInContext(readFileSync(new URL("../apps-script/Codigo.gs", import.meta.url), "utf8"), ctx);
const html = readFileSync(new URL("./fixtures/orden.html", import.meta.url), "utf8");
const d = new Date("2026-12-16T15:28:34Z");

test("lee una orden nueva de Empretienda", () => {
  const o = ctx.parsearMail_("Tienes una nueva orden #205", html, d);
  assert.equal(o.numero, "205");
  assert.equal(o.evento, "nueva");
  assert.equal(o.metodo, "Mercado Pago");
  assert.equal(o.estadoPago, "Finalizado");
  assert.equal(o.total, "56674.53");
  assert.match(o.productos, /Combo Navidad: Camionero Negro \+ Bombilla/);
});

test("transferencia pendiente", () => {
  const h = html.replace("Mercado Pago", "Transferencia").replace("Finalizado", "Pendiente");
  const o = ctx.parsearMail_("Tienes una nueva orden #203", h, d);
  assert.equal(o.metodo, "Transferencia");
  assert.equal(o.estadoPago, "Pendiente");
});

test("orden cancelada por falta de pago (mail corto)", () => {
  const o = ctx.parsearMail_("La orden #204 se canceló", "<p>La orden #204 se canceló por falta de pago. Estos son los productos que volvieron a stock</p>", d);
  assert.deepEqual({ n: o.numero, e: o.evento }, { n: "204", e: "cancelada" });
});

test("orden 'ha sido cancelada' (mail con detalle)", () => {
  const h = html.replace("Finalizado", "Cancelada");
  const o = ctx.parsearMail_("La orden #199 ha sido cancelada", h, d);
  assert.equal(o.evento, "cancelada");
  assert.equal(o.numero, "199");
});

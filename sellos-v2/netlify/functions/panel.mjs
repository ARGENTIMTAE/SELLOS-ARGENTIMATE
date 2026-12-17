// Panel interno (vos y tu socio, con PIN): /api/panel/:accion
import { json, error, esPanel, cuerpo } from "../../lib/http.mjs";
import {
  leerTodos, clientePorId, guardarCliente, buscarOCrearCliente, nuevoSello,
  leerOrden, guardarOrden, guardar, ahora,
} from "../../lib/db.mjs";
import { resumen } from "../../lib/logic.mjs";
import { agregarSello, confirmarSello, anularSello, cuponDe } from "../../lib/acciones.mjs";
import { credenciales, prepararClase, sincronizarCliente } from "../../lib/wallet.mjs";
import { urlSitio } from "../../lib/config.mjs";

const fila = (c) => {
  const r = resumen(c);
  return {
    id: c.id, nombre: c.nombre, telefono: c.telefono, email: c.email, creado: c.creado,
    total: r.total, enTarjeta: r.enTarjeta, pendientes: r.pendientes,
    disponibles: r.disponibles.map((p) => ({ id: p.id, titulo: p.titulo, cupon: cuponDe(p) })),
    link: `${urlSitio()}/tarjeta?t=${c.token}`,
  };
};

export default async (req, context) => {
  if (!esPanel(req)) return error("PIN incorrecto", 401);
  const accion = context.params.accion;
  const url = new URL(req.url);
  const b = req.method === "POST" ? await cuerpo(req) : {};

  if (accion === "resumen") {
    const [clientes, ordenes] = await Promise.all([leerTodos("clientes/"), leerTodos("ordenes/")]);
    const porOrden = Object.fromEntries(ordenes.map((o) => [o.numero, o]));
    const pendientes = [];
    for (const c of clientes)
      for (const s of c.sellos)
        if (s.estado === "pendiente")
          pendientes.push({ clienteId: c.id, nombre: c.nombre, telefono: c.telefono, email: c.email, selloId: s.id, orden: s.orden, fecha: s.fecha, total: porOrden[s.orden]?.total, metodo: porOrden[s.orden]?.metodo });
    const hace60 = Date.now() - 60 * 864e5;
    const sinReclamar = ordenes
      .filter((o) => !o.clienteId && !o.cancelada && o.total != null && Date.parse(o.fecha || o.creada) > hace60)
      .sort((a, b) => Number(b.numero) - Number(a.numero))
      .map((o) => ({ numero: o.numero, total: o.total, metodo: o.metodo, estadoPago: o.pagada ? "Pagada" : o.estadoPago, fecha: o.fecha, productos: o.productos }));
    const filas = clientes.map(fila).sort((a, b) => String(b.creado).localeCompare(String(a.creado)));
    return json({
      ok: true,
      wallet: !!(await credenciales()),
      pendientes,
      sinReclamar,
      premios: filas.flatMap((f) => f.disponibles.map((p) => ({ ...p, clienteId: f.id, nombre: f.nombre, telefono: f.telefono, email: f.email }))),
      clientes: filas,
      totales: { clientes: clientes.length, sellos: filas.reduce((a, f) => a + f.total, 0) },
    });
  }

  if (accion === "cliente") {
    const c = await clientePorId(url.searchParams.get("id"));
    if (!c) return error("No existe", 404);
    return json({ ok: true, cliente: { ...fila(c), sellos: c.sellos, premios: resumen(c).premios } });
  }

  if (accion === "confirmar") {
    const c = await clientePorId(b.clienteId);
    if (!c) return error("No existe el cliente", 404);
    const s = c.sellos.find((x) => x.id === b.selloId);
    await confirmarSello(c, b.selloId);
    if (s?.orden) {
      const o = await leerOrden(s.orden);
      if (o) { o.pagada = true; o.confirmadaPor = "panel"; await guardarOrden(o); }
    }
    return json({ ok: true });
  }

  if (accion === "anular") {
    const c = await clientePorId(b.clienteId);
    if (!c) return error("No existe el cliente", 404);
    // Sin selloId: el último sello vigente. Si venía de una orden web, la orden queda libre para su dueño real.
    const s = b.selloId ? c.sellos.find((x) => x.id === b.selloId) : [...c.sellos].reverse().find((x) => x.estado !== "anulado");
    if (!s) return error("No tiene sellos para anular.");
    await anularSello(c, s.id, b.motivo || "anulado desde el panel");
    let liberada = null;
    if (s.orden) {
      const o = await leerOrden(s.orden);
      if (o && o.clienteId === c.id) { delete o.clienteId; delete o.selloId; o.intentos = 0; delete o.bloqueada; await guardarOrden(o); liberada = s.orden; }
    }
    return json({ ok: true, liberada });
  }

  // Venta por WhatsApp / en mano, o asignar una orden web que el cliente no reclamó.
  if (accion === "sello") {
    let c;
    try {
      c = await buscarOCrearCliente({ nombre: b.nombre, telefono: b.telefono, email: b.email });
    } catch (e) {
      return error(e.message);
    }
    const numero = String(b.orden || "").replace(/\D/g, "");
    let orden = null;
    if (numero) {
      orden = await leerOrden(numero);
      if (orden?.clienteId) return error(`La orden #${numero} ya sumó sello.`, 409);
      if (orden?.cancelada) return error(`La orden #${numero} está cancelada.`);
    }
    const estado = orden && !orden.pagada && !b.pagada ? "pendiente" : "ok";
    const sello = nuevoSello({ origen: numero ? "web" : b.origen || "whatsapp", orden: numero || null, estado, nota: b.nota || "" });
    if (numero) {
      orden = orden || { numero, creada: ahora(), manual: true };
      orden.clienteId = c.id;
      orden.selloId = sello.id;
      if (b.pagada) orden.pagada = true;
      await guardarOrden(orden);
    }
    await agregarSello(c, sello);
    return json({ ok: true, cliente: fila(c) });
  }

  if (accion === "canjear") {
    const c = await clientePorId(b.clienteId);
    if (!c) return error("No existe el cliente", 404);
    c.canjes = c.canjes || {};
    if (b.deshacer) delete c.canjes[b.premioId];
    else c.canjes[b.premioId] = ahora();
    await guardarCliente(c);
    try { await sincronizarCliente(c); } catch (e) { console.error(e.message); }
    return json({ ok: true });
  }

  if (accion === "editar") {
    const c = await clientePorId(b.clienteId);
    if (!c) return error("No existe el cliente", 404);
    if (b.nombre != null) c.nombre = String(b.nombre).trim().slice(0, 60);
    if (b.email != null) c.email = String(b.email).trim().toLowerCase();
    await guardarCliente(c);
    return json({ ok: true });
  }

  if (accion === "wallet-config") {
    let cred;
    try {
      cred = typeof b.json === "string" ? JSON.parse(b.json) : b.json;
    } catch {
      return error("El archivo de la clave no es un JSON válido.");
    }
    const issuerId = String(b.issuerId || "").replace(/\D/g, "");
    if (!issuerId || !cred?.client_email || !cred?.private_key)
      return error("Falta el Issuer ID o el archivo de clave no es de una cuenta de servicio.");
    await guardar("config/wallet", { issuerId, client_email: cred.client_email, private_key: cred.private_key, cargado: ahora() });
    try {
      await prepararClase();
    } catch (e) {
      return error(`Se guardó, pero Google respondió: ${e.message}`, 502);
    }
    return json({ ok: true });
  }

  if (accion === "wallet-clase") {
    try {
      await prepararClase();
      return json({ ok: true });
    } catch (e) {
      return error(e.message, 502);
    }
  }

  if (accion === "exportar") {
    const clientes = await leerTodos("clientes/");
    const q = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const lineas = [["nombre", "telefono", "email", "sellos_totales", "en_tarjeta", "pendientes", "premios_disponibles", "alta"].join(",")];
    for (const c of clientes) {
      const f = fila(c);
      lineas.push([f.nombre, f.telefono, f.email, f.total, f.enTarjeta, f.pendientes, f.disponibles.map((p) => p.titulo).join(" + "), f.creado].map(q).join(","));
    }
    return new Response("﻿" + lineas.join("\n"), {
      headers: { "content-type": "text/csv; charset=utf-8", "content-disposition": 'attachment; filename="clientes-sellos.csv"' },
    });
  }

  return error("Acción desconocida", 404);
};

export const config = { path: "/api/panel/:accion" };

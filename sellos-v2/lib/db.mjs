// Base de datos sobre Netlify Blobs (gratis, viene con el sitio).
// Estructura:
//   ordenes/<numero>        -> orden leída de los mails de Empretienda
//   clientes/<id>           -> cliente con sus sellos y premios canjeados
//   tel/<telefono>          -> id del cliente
//   token/<token>           -> id del cliente (link personal de la tarjeta)
//   salida/<id>             -> mails pendientes de enviar (los manda el script de Gmail)
//   config/wallet           -> credenciales de Google Wallet (se cargan desde el panel)
import { getStore } from "@netlify/blobs";
import { randomBytes, randomUUID } from "node:crypto";
import { normalizarTelefono, normalizarEmail } from "./logic.mjs";

const store = () => getStore({ name: "sellos-argentimate", consistency: "strong" });

export const ahora = () => new Date().toISOString();
const nuevoId = () => randomUUID().replace(/-/g, "").slice(0, 12);
const nuevoToken = () => randomBytes(12).toString("base64url");

export async function leer(key) {
  return store().get(key, { type: "json" });
}
export async function guardar(key, valor) {
  await store().setJSON(key, valor);
  return valor;
}
export async function borrar(key) {
  await store().delete(key);
}
export async function listar(prefijo) {
  const { blobs } = await store().list({ prefix: prefijo });
  return blobs.map((b) => b.key);
}
export async function leerTodos(prefijo) {
  const keys = await listar(prefijo);
  const out = [];
  for (let i = 0; i < keys.length; i += 20) {
    const parte = await Promise.all(keys.slice(i, i + 20).map((k) => leer(k)));
    out.push(...parte.filter(Boolean));
  }
  return out;
}

// ---------- Órdenes ----------
export const leerOrden = (n) => leer(`ordenes/${n}`);
export const guardarOrden = (o) => guardar(`ordenes/${o.numero}`, o);

// ---------- Clientes ----------
export async function clientePorId(id) {
  return id ? leer(`clientes/${id}`) : null;
}
export async function clientePorTelefono(tel) {
  const t = normalizarTelefono(tel);
  if (!t) return null;
  const ref = await leer(`tel/${t}`);
  return ref ? clientePorId(ref.id) : null;
}
export async function clientePorToken(token) {
  if (!token || !/^[\w-]{10,40}$/.test(token)) return null;
  const ref = await leer(`token/${token}`);
  return ref ? clientePorId(ref.id) : null;
}
export async function guardarCliente(c) {
  c.actualizado = ahora();
  return guardar(`clientes/${c.id}`, c);
}

export async function buscarOCrearCliente({ nombre, telefono, email }) {
  const tel = normalizarTelefono(telefono);
  if (!tel) throw new Error("Revisá el número de WhatsApp (con código de área, sin 0 ni 15).");
  let c = await clientePorTelefono(tel);
  if (c) {
    if (nombre && !c.nombre) c.nombre = nombre.trim();
    const mail = normalizarEmail(email);
    if (mail) c.email = mail;
    return c;
  }
  c = {
    id: nuevoId(),
    token: nuevoToken(),
    nombre: String(nombre || "").trim().slice(0, 60),
    telefono: tel,
    email: normalizarEmail(email),
    creado: ahora(),
    sellos: [],
    canjes: {},
  };
  await guardar(`tel/${tel}`, { id: c.id });
  await guardar(`token/${c.token}`, { id: c.id });
  await guardarCliente(c);
  return c;
}

export function nuevoSello({ origen, orden = null, estado = "ok", nota = "" }) {
  const f = ahora();
  return { id: nuevoId(), origen, orden, estado, fecha: f, confirmado: estado === "ok" ? f : null, nota };
}

// ---------- Mails a enviar ----------
export async function encolarMail(mail) {
  const id = `${Date.now()}-${nuevoId()}`;
  await guardar(`salida/${id}`, { id, creado: ahora(), ...mail });
}

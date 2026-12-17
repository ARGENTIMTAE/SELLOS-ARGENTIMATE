// Google Wallet: tarjeta de sellos (Loyalty) con aviso al pasar por los puntos de retiro.
import { createSign } from "node:crypto";
import { PROGRAMA, UBICACIONES, MARCA, urlSitio } from "./config.mjs";
import { leer } from "./db.mjs";
import { resumen, textoProgreso, textoProximo } from "./logic.mjs";

const API = "https://walletobjects.googleapis.com/walletobjects/v1";
const SUFIJO_CLASE = "argentimate_sellos";

// Credenciales: { issuerId, client_email, private_key } guardadas desde el panel.
export async function credenciales() {
  const c = await leer("config/wallet");
  if (!c || !c.issuerId || !c.client_email || !c.private_key) return null;
  return c;
}

const b64u = (x) => Buffer.from(typeof x === "string" ? x : JSON.stringify(x)).toString("base64url");

export function firmarJWT(payload, cred) {
  const head = b64u({ alg: "RS256", typ: "JWT" });
  const body = b64u(payload);
  const s = createSign("RSA-SHA256");
  s.update(`${head}.${body}`);
  return `${head}.${body}.${s.sign(cred.private_key).toString("base64url")}`;
}

async function tokenAcceso(cred) {
  const t = Math.floor(Date.now() / 1000);
  const assertion = firmarJWT(
    {
      iss: cred.client_email,
      scope: "https://www.googleapis.com/auth/wallet_object.issuer",
      aud: "https://oauth2.googleapis.com/token",
      iat: t,
      exp: t + 3600,
    },
    cred
  );
  const r = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer", assertion }),
  });
  const j = await r.json();
  if (!r.ok) throw new Error(`Google no aceptó las credenciales: ${j.error_description || j.error}`);
  return j.access_token;
}

async function api(cred, metodo, ruta, cuerpo) {
  const token = await tokenAcceso(cred);
  const r = await fetch(`${API}${ruta}`, {
    method: metodo,
    headers: { authorization: `Bearer ${token}`, "content-type": "application/json" },
    body: cuerpo ? JSON.stringify(cuerpo) : undefined,
  });
  const txt = await r.text();
  let j = null;
  try { j = JSON.parse(txt); } catch {}
  return { status: r.status, ok: r.ok, data: j, txt };
}

const idClase = (cred) => `${cred.issuerId}.${SUFIJO_CLASE}`;
const idObjeto = (cred, cliente) => `${cred.issuerId}.cliente_${cliente.id}`;

export function definicionClase(cred) {
  return {
    id: idClase(cred),
    issuerName: "Argentimate",
    programName: PROGRAMA.nombre,
    programLogo: {
      sourceUri: { uri: MARCA.logoUrl },
      contentDescription: { defaultValue: { language: "es", value: "Argentimate" } },
    },
    hexBackgroundColor: MARCA.fondo,
    reviewStatus: "UNDER_REVIEW",
    countryCode: "AR",
    homepageUri: { uri: MARCA.tienda, description: "argentimate.com" },
    merchantLocations: UBICACIONES.slice(0, 10).map(({ latitude, longitude }) => ({ latitude, longitude })),
    // Google avisa a esta dirección cuando alguien guarda o borra la tarjeta.
    callbackOptions: { url: `${urlSitio()}/api/wallet/aviso` },
    localizedIssuerName: { defaultValue: { language: "es", value: "Argentimate" } },
  };
}

export function definicionObjeto(cred, cliente) {
  const r = resumen(cliente);
  const link = `${urlSitio()}/tarjeta?t=${cliente.token}`;
  const disp = r.disponibles.map((p) => `${p.titulo}: ${p.detalle}`).join("\n");
  return {
    id: idObjeto(cred, cliente),
    classId: idClase(cred),
    state: "ACTIVE",
    accountId: cliente.telefono ? cliente.telefono.slice(-4).padStart(4, "*") : String(cliente.email || "").split("@")[0].slice(0, 20),
    accountName: cliente.nombre || String(cliente.email || "").split("@")[0] || "Cliente Argentimate",
    loyaltyPoints: { label: "Sellos", balance: { string: textoProgreso(r) } },
    secondaryLoyaltyPoints: {
      label: "Próximo premio",
      balance: { string: r.completa ? "¡Tarjeta completa!" : `${r.proximo.titulo} (faltan ${r.proximo.faltan})` },
    },
    heroImage: {
      sourceUri: { uri: `${urlSitio()}/img/tarjeta-${r.enTarjeta}.png` },
      contentDescription: { defaultValue: { language: "es", value: textoProgreso(r) } },
    },
    barcode: { type: "QR_CODE", value: link, alternateText: "Mi tarjeta" },
    textModulesData: [
      {
        id: "premios",
        header: r.disponibles.length ? "Premios para usar" : "Cómo funciona",
        body: r.disponibles.length
          ? `${disp}\nAbrí tu tarjeta para ver el código.`
          : `Cada compra suma 1 sello. Sello 4: 10% OFF. Sello 5: 20% OFF. ${textoProximo(r)}.`,
      },
      {
        id: "wallet",
        header: "Regalo por guardarla",
        body: "Por tener tu tarjeta en Google Wallet te regalamos 5% OFF en una compra (abrí tu tarjeta para ver el código).",
      },
    ],
    linksModuleData: {
      uris: [
        { id: "tarjeta", uri: link, description: "Ver mi tarjeta y premios" },
        { id: "tienda", uri: MARCA.tienda, description: "Comprar en argentimate.com" },
        { id: "wa", uri: `https://wa.me/${MARCA.whatsapp}`, description: "WhatsApp Argentimate" },
      ],
    },
    // Los puntos de retiro también en la tarjeta (además de la clase).
    merchantLocations: UBICACIONES.slice(0, 10).map(({ latitude, longitude }) => ({ latitude, longitude })),
  };
}

// Crea o actualiza la clase (se hace una vez desde el panel, o cuando cambian los puntos).
export async function prepararClase() {
  const cred = await credenciales();
  if (!cred) throw new Error("Falta cargar las credenciales de Google Wallet en el panel.");
  const clase = definicionClase(cred);
  const get = await api(cred, "GET", `/loyaltyClass/${clase.id}`);
  const res =
    get.status === 404
      ? await api(cred, "POST", "/loyaltyClass", clase)
      : await api(cred, "PATCH", `/loyaltyClass/${clase.id}`, clase);
  if (!res.ok) throw new Error(`Error creando la clase en Google: ${res.data?.error?.message || res.txt}`);
  return res.data;
}

// Crea o actualiza la tarjeta de un cliente. Devuelve false si Wallet no está configurado.
export async function sincronizarCliente(cliente, mensaje) {
  const cred = await credenciales();
  if (!cred) return false;
  const obj = definicionObjeto(cred, cliente);
  let res = await api(cred, "PATCH", `/loyaltyObject/${obj.id}`, obj);
  if (res.status === 404) res = await api(cred, "POST", "/loyaltyObject", obj);
  if (!res.ok) throw new Error(`Error actualizando la tarjeta en Google: ${res.data?.error?.message || res.txt}`);
  if (mensaje) {
    // Notificación en el celular (Google permite hasta 3 por día por tarjeta).
    const m = await api(cred, "POST", `/loyaltyObject/${obj.id}/addMessage`, {
      message: {
        id: `m${Date.now()}`,
        header: mensaje.titulo,
        body: mensaje.texto,
        messageType: "TEXT_AND_NOTIFY",
      },
    });
    if (!m.ok && m.status !== 429) console.warn("addMessage", m.status, m.txt);
  }
  return true;
}

// ¿El cliente tiene la tarjeta guardada en su Wallet? (lo confirma Google)
export async function estaGuardada(cliente) {
  const cred = await credenciales();
  if (!cred) return false;
  const res = await api(cred, "GET", `/loyaltyObject/${idObjeto(cred, cliente)}`);
  return !!(res.ok && res.data?.hasUsers);
}

export function clienteDeObjeto(objectId) {
  const m = String(objectId || "").match(/\.cliente_([a-z0-9]+)$/);
  return m ? m[1] : null;
}

// Link "Agregar a Google Wallet".
export async function linkGuardar(cliente) {
  const cred = await credenciales();
  if (!cred) return null;
  await sincronizarCliente(cliente);
  const jwt = firmarJWT(
    {
      iss: cred.client_email,
      aud: "google",
      typ: "savetowallet",
      origins: [urlSitio()],
      payload: { loyaltyObjects: [{ id: idObjeto(cred, cliente), classId: idClase(cred) }] },
    },
    cred
  );
  return `https://pay.google.com/gp/v/save/${jwt}`;
}

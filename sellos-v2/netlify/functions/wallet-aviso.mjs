// Google avisa acá cuando alguien guarda (o borra) su tarjeta en Google Wallet.
// No confiamos en el aviso: lo usamos para revisar con la API de Google si de verdad está guardada.
import { clientePorId } from "../../lib/db.mjs";
import { revisarWallet } from "../../lib/acciones.mjs";
import { clienteDeObjeto } from "../../lib/wallet.mjs";

export default async (req) => {
  if (req.method !== "POST") return new Response("ok");
  try {
    const cuerpo = await req.json();
    const msg = typeof cuerpo.signedMessage === "string" ? JSON.parse(cuerpo.signedMessage) : cuerpo;
    if (msg.eventType === "save") {
      const c = await clientePorId(clienteDeObjeto(msg.objectId));
      if (c) await revisarWallet(c);
    }
  } catch (e) {
    console.error("aviso wallet", e.message);
  }
  return new Response("ok");
};

export const config = { path: "/api/wallet/aviso" };

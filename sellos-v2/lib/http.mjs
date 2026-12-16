import { timingSafeEqual } from "node:crypto";
import { env } from "./config.mjs";

export const json = (data, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  });

export const error = (mensaje, status = 400) => json({ ok: false, error: mensaje }, status);

function igual(a, b) {
  const x = Buffer.from(String(a || ""));
  const y = Buffer.from(String(b || ""));
  return x.length === y.length && x.length > 0 && timingSafeEqual(x, y);
}

// Clave que usa el script de Gmail.
export function esScript(req) {
  const clave = env("CLAVE_SCRIPT");
  return !!clave && igual(req.headers.get("x-clave"), clave);
}

// PIN del panel (lo usan vos y tu socio).
export function esPanel(req) {
  const pin = env("PANEL_PIN");
  return !!pin && igual(req.headers.get("x-pin"), pin);
}

export async function cuerpo(req) {
  try {
    return await req.json();
  } catch {
    return {};
  }
}

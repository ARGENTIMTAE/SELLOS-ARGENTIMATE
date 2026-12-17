// Revisa que el mail tenga un dominio real (que pueda recibir mails) y detecta errores de tipeo comunes.
import { resolveMx } from "node:dns/promises";

const COMUNES = ["gmail.com", "hotmail.com", "outlook.com", "yahoo.com", "yahoo.com.ar", "hotmail.com.ar", "live.com", "icloud.com"];

function distancia(a, b) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++)
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length];
}

// "ana@gmaio.com" -> "ana@gmail.com"; si está bien o no se parece a ninguno, null.
export function sugerencia(email) {
  const [usuario, dominio] = String(email).toLowerCase().split("@");
  if (!dominio || COMUNES.includes(dominio)) return null;
  for (const c of COMUNES) if (distancia(dominio, c) <= 2) return `${usuario}@${c}`;
  return null;
}

export async function dominioRecibeMails(email) {
  const dominio = String(email).split("@")[1];
  if (!dominio) return false;
  if (COMUNES.includes(dominio)) return true;
  try {
    const mx = await Promise.race([resolveMx(dominio), new Promise((_, r) => setTimeout(() => r(new Error("tiempo")), 3000))]);
    return mx.length > 0;
  } catch (e) {
    if (e.message === "tiempo") return true; // si el DNS tarda, no trabamos al cliente
    return !["ENOTFOUND", "ENODATA", "ESERVFAIL", "EBADNAME"].includes(e.code) ? true : false;
  }
}

// Acciones que cambian sellos: siempre avisan al cliente (mail + Google Wallet).
import { PROGRAMA, MARCA, env, urlSitio } from "./config.mjs";
import { guardarCliente, encolarMail, ahora, clientePorId } from "./db.mjs";
import { resumen, textoProgreso, textoProximo } from "./logic.mjs";
import { sincronizarCliente, estaGuardada } from "./wallet.mjs";

export function cuponDe(premio) {
  return env(premio.cuponEnv, "");
}

// Avisa al cliente del cambio. tipo: "nuevo" | "pendiente" | "confirmado"
export async function avisar(cliente, tipo, antes) {
  const r = resumen(cliente);
  const nuevos = r.premios.filter((p) => !(antes?.premios || []).some((q) => q.id === p.id));
  let titulo, texto;
  if (tipo === "pendiente") {
    titulo = "Tu sello está en camino";
    texto = "Apenas se acredite tu transferencia, se suma a tu tarjeta.";
  } else if (nuevos.length) {
    const p = nuevos[nuevos.length - 1];
    titulo = `¡Ganaste ${p.titulo}!`;
    texto = `${p.detalle}. Abrí tu tarjeta para ver cómo usarlo.`;
  } else {
    titulo = "¡Sumaste un sello!";
    texto = `${textoProgreso(r)}. ${textoProximo(r)}.`;
  }
  try {
    await sincronizarCliente(cliente, tipo === "pendiente" ? null : { titulo, texto });
  } catch (e) {
    console.error("wallet", e.message);
  }
  if (cliente.email) {
    await encolarMail({ para: cliente.email, asunto: `${titulo} · Argentimate`, html: mailHTML(cliente, r, titulo, texto, nuevos) });
  }
  return { titulo, texto };
}

export async function agregarSello(cliente, sello) {
  const antes = resumen(cliente);
  cliente.sellos.push(sello);
  await guardarCliente(cliente);
  await avisar(cliente, sello.estado === "pendiente" ? "pendiente" : "nuevo", antes);
  return cliente;
}

export async function confirmarSello(cliente, selloId) {
  const s = cliente.sellos.find((x) => x.id === selloId);
  if (!s || s.estado !== "pendiente") return cliente;
  const antes = resumen(cliente);
  s.estado = "ok";
  s.confirmado = ahora();
  await guardarCliente(cliente);
  await avisar(cliente, "confirmado", antes);
  return cliente;
}

export async function anularSello(cliente, selloId, motivo = "") {
  const s = cliente.sellos.find((x) => x.id === selloId);
  if (!s || s.estado === "anulado") return cliente;
  s.estado = "anulado";
  s.anulado = ahora();
  s.nota = [s.nota, motivo].filter(Boolean).join(" · ");
  await guardarCliente(cliente);
  try { await sincronizarCliente(cliente); } catch (e) { console.error("wallet", e.message); }
  return cliente;
}

// Si el cliente guardó la tarjeta en Google Wallet, le da (una sola vez) el premio del 5%.
export async function revisarWallet(cliente) {
  if (cliente.walletGuardada || !PROGRAMA.premioWallet) return false;
  let guardada = false;
  try { guardada = await estaGuardada(cliente); } catch (e) { console.error("wallet", e.message); }
  if (!guardada) return false;
  const antes = resumen(cliente);
  cliente.walletGuardada = ahora();
  await guardarCliente(cliente);
  await avisar(cliente, "wallet", antes);
  return true;
}

// Cuando Empretienda avisa que la orden se pagó / canceló.
export async function aplicarEstadoOrden(orden) {
  if (!orden.clienteId || !orden.selloId) return;
  const c = await clientePorId(orden.clienteId);
  if (!c) return;
  if (orden.cancelada) return anularSello(c, orden.selloId, "orden cancelada en Empretienda");
  if (orden.pagada) return confirmarSello(c, orden.selloId);
}

const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[ch]);

export function mailHTML(cliente, r, titulo, texto, nuevos = []) {
  const link = `${urlSitio()}/tarjeta?t=${cliente.token}`;
  const img = `${urlSitio()}/img/tarjeta-${r.enTarjeta}.png`;
  const premios = nuevos
    .map((p) => {
      const cupon = cuponDe(p);
      return `<tr><td style="padding:14px 18px;background:#13284d;border:1px solid #c9ced6;border-radius:10px;color:#fff;font-family:Arial,sans-serif">
        <div style="font-size:20px;font-weight:bold;letter-spacing:1px">${esc(p.titulo)}</div>
        <div style="font-size:14px;color:#d7dbe2;margin-top:4px">${esc(p.detalle)}</div>
        ${cupon ? `<div style="margin-top:10px;font-size:13px;color:#c9ced6">Usá el código <b style="color:#fff;font-size:16px;letter-spacing:2px">${esc(cupon)}</b> en argentimate.com</div>` : `<div style="margin-top:10px;font-size:13px;color:#c9ced6">Escribinos por WhatsApp para usarlo.</div>`}
      </td></tr><tr><td style="height:12px"></td></tr>`;
    })
    .join("");
  return `<!doctype html><html><body style="margin:0;background:#eef0f3">
<table width="100%" cellpadding="0" cellspacing="0" style="background:#eef0f3;padding:24px 0"><tr><td align="center">
<table width="560" cellpadding="0" cellspacing="0" style="max-width:560px;width:100%;background:${MARCA.fondo};border-radius:16px;overflow:hidden">
<tr><td align="center" style="padding:28px 24px 8px"><img src="${MARCA.logoUrl}" alt="Argentimate" height="56" style="display:block;height:56px"></td></tr>
<tr><td align="center" style="padding:8px 24px 4px;font-family:Arial,sans-serif;color:#fff;font-size:24px;font-weight:bold">${esc(titulo)}</td></tr>
<tr><td align="center" style="padding:0 28px 18px;font-family:Arial,sans-serif;color:#c9ced6;font-size:15px;line-height:22px">${cliente.nombre ? `Hola ${esc(cliente.nombre.split(" ")[0])}. ` : ""}${esc(texto)}</td></tr>
<tr><td style="padding:0 20px 18px"><img src="${img}" alt="${esc(textoProgreso(r))}" width="520" style="display:block;width:100%;height:auto;border-radius:12px"></td></tr>
<tr><td style="padding:0 20px"><table width="100%" cellpadding="0" cellspacing="0">${premios}</table></td></tr>
<tr><td align="center" style="padding:8px 24px 30px"><a href="${link}" style="display:inline-block;background:#fff;color:${MARCA.fondo};font-family:Arial,sans-serif;font-weight:bold;font-size:15px;text-decoration:none;padding:13px 26px;border-radius:30px">Ver mi tarjeta</a>
<div style="font-family:Arial,sans-serif;color:#8f99a8;font-size:12px;margin-top:14px">Podés guardarla en Google Wallet desde ese link.</div></td></tr>
</table>
<div style="font-family:Arial,sans-serif;color:#8f99a8;font-size:11px;padding:14px">Argentimate · Rosario · <a href="${MARCA.tienda}" style="color:#8f99a8">argentimate.com</a></div>
</td></tr></table></body></html>`;
}

export { PROGRAMA };

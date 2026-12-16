// Lógica pura del programa (sin base de datos), para poder probarla.
import { PROGRAMA } from "./config.mjs";

export function normalizarTelefono(t) {
  let d = String(t || "").replace(/\D/g, "");
  if (d.startsWith("549")) d = d.slice(3);
  else if (d.startsWith("54")) d = d.slice(2);
  if (d.startsWith("0")) d = d.slice(1);
  // 341 15 5964302 -> 341 5964302
  const m = d.match(/^(\d{2,4})15(\d{6,8})$/);
  if (m && (m[1] + m[2]).length === 10) d = m[1] + m[2];
  return d.length >= 8 ? d : "";
}

export function normalizarEmail(e) {
  const s = String(e || "").trim().toLowerCase();
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s) ? s : "";
}

// Lo que escribe el cliente: "56.674", "56674,53", "$ 56.674,53" -> 56674
export function montoCliente(v) {
  let s = String(v || "").replace(/[^\d.,]/g, "");
  s = s.split(",")[0];
  // si termina en .dd (decimales con punto) lo sacamos
  if (/\.\d{1,2}$/.test(s) && !/\.\d{3}/.test(s)) s = s.replace(/\.\d{1,2}$/, "");
  s = s.replace(/\./g, "");
  const n = parseInt(s, 10);
  return Number.isFinite(n) ? n : NaN;
}

// Lo que viene en el mail de Empretienda: "56674.53"
export function montoEmpretienda(v) {
  const s = String(v || "").replace(/[^\d.,]/g, "");
  if (/,\d{1,2}$/.test(s)) return Math.floor(parseFloat(s.replace(/\./g, "").replace(",", ".")));
  return Math.floor(parseFloat(s.replace(/,/g, "")));
}

export function coincideMonto(totalOrden, escrito) {
  const a = Math.floor(Number(totalOrden));
  const b = montoCliente(escrito);
  return Number.isFinite(a) && Number.isFinite(b) && Math.abs(a - b) <= 1;
}

export function estadoPagoEsFinal(estado) {
  return /finaliz|aprobad|acreditad|pagad/i.test(String(estado || ""));
}

// Calcula todo lo que se muestra de una tarjeta.
export function resumen(cliente, canjes = cliente.canjes || {}) {
  const N = PROGRAMA.sellosPorTarjeta;
  const ok = (cliente.sellos || [])
    .filter((s) => s.estado === "ok")
    .sort((a, b) => String(a.confirmado || a.fecha).localeCompare(String(b.confirmado || b.fecha)));
  const pendientes = (cliente.sellos || []).filter((s) => s.estado === "pendiente").length;
  const total = ok.length;
  const premios = [];
  ok.forEach((s, i) => {
    const ciclo = Math.floor(i / N) + 1;
    const pos = (i % N) + 1;
    for (const p of PROGRAMA.premios) {
      if (p.alSello === pos) {
        const id = `${ciclo}-${p.alSello}`;
        premios.push({
          id,
          ciclo,
          titulo: p.titulo,
          detalle: p.detalle,
          cuponEnv: p.cuponEnv,
          fecha: s.confirmado || s.fecha,
          estado: canjes[id] ? "canjeado" : "disponible",
          canjeado: canjes[id] || null,
        });
      }
    }
  });
  if (cliente.walletGuardada && PROGRAMA.premioWallet) {
    const p = PROGRAMA.premioWallet;
    premios.push({
      id: "wallet",
      ciclo: 0,
      titulo: p.titulo,
      detalle: p.detalle,
      cuponEnv: p.cuponEnv,
      fecha: cliente.walletGuardada,
      estado: canjes.wallet ? "canjeado" : "disponible",
      canjeado: canjes.wallet || null,
    });
  }
  let enTarjeta = total % N;
  const completa = total > 0 && enTarjeta === 0;
  if (completa) enTarjeta = N;
  const posSiguiente = completa ? 1 : enTarjeta + 1;
  const prox = PROGRAMA.premios.find((p) => p.alSello >= posSiguiente) || PROGRAMA.premios[0];
  const faltan = completa ? prox.alSello : prox.alSello - enTarjeta;
  return {
    total,
    enTarjeta,
    porTarjeta: N,
    tarjetaNumero: completa ? Math.floor(total / N) : Math.floor(total / N) + 1,
    completa,
    pendientes,
    premios,
    disponibles: premios.filter((p) => p.estado === "disponible"),
    proximo: { titulo: prox.titulo, faltan, alSello: prox.alSello },
  };
}

export function textoProgreso(r) {
  if (r.completa) return `¡Completaste la tarjeta! (${r.porTarjeta}/${r.porTarjeta})`;
  return `${r.enTarjeta} / ${r.porTarjeta} sellos`;
}

export function textoProximo(r) {
  const f = r.proximo.faltan;
  return `Te ${f === 1 ? "falta 1 sello" : `faltan ${f} sellos`} para tu ${r.proximo.titulo}`;
}

// Junta cada pago de Mercado Pago ("Pago aprobado", trae el mail del comprador) con su orden de Empretienda
// (mismo total, pocos minutos de diferencia). Si hay una sola pareja posible, le suma el sello al comprador solo.
import { leerTodos, guardar, guardarOrden, buscarOCrearCliente, nuevoSello } from "./db.mjs";
import { agregarSello } from "./acciones.mjs";
import { normalizarEmail } from "./logic.mjs";
import { PROGRAMA } from "./config.mjs";

const VENTANA_MS = 20 * 60 * 1000;

const esMP = (o) => /mercado\s*pago/i.test(o.metodo || "");
const cerca = (a, b) => Math.abs(Date.parse(a) - Date.parse(b)) <= VENTANA_MS;
const mismoTotal = (a, b) => Math.abs(Math.floor(a) - Math.floor(b)) <= 1;

// Puro (sin base de datos): devuelve [{ pago, orden }] sin ambigüedades.
export function parejas(pagos, ordenes) {
  const libresP = pagos.filter((p) => !p.orden && normalizarEmail(p.email) && p.total != null);
  const libresO = ordenes.filter((o) => !o.emailComprador && !o.cancelada && o.total != null && esMP(o));
  const res = [];
  for (const p of libresP) {
    const cand = libresO.filter((o) => mismoTotal(o.total, p.total) && cerca(o.fecha || o.creada, p.fecha));
    if (cand.length !== 1) continue;
    const o = cand[0];
    const rivales = libresP.filter((q) => q !== p && mismoTotal(o.total, q.total) && cerca(o.fecha || o.creada, q.fecha));
    if (rivales.length) continue;
    res.push({ pago: p, orden: o });
  }
  return res;
}

export async function emparejar() {
  const [pagos, ordenes] = await Promise.all([leerTodos("pagos/"), leerTodos("ordenes/")]);
  const hechas = [];
  for (const { pago, orden } of parejas(pagos, ordenes)) {
    const email = normalizarEmail(pago.email);
    orden.emailComprador = email;
    orden.nombreComprador = pago.nombre || "";
    orden.operacionMP = pago.operacion;
    pago.orden = orden.numero;
    await guardar(`pagos/${pago.operacion}`, pago);
    // Si ya la registró alguien con otro mail, no le sacamos el sello: queda marcada para revisar en el panel.
    const auto = !orden.clienteId && Date.parse(orden.fecha || orden.creada) >= Date.parse(PROGRAMA.autoDesde);
    if (auto) {
      const c = await buscarOCrearCliente({ nombre: pago.nombre, email });
      const sello = nuevoSello({ origen: "web", orden: orden.numero, estado: "ok", nota: "automático (Mercado Pago)" });
      orden.clienteId = c.id;
      orden.selloId = sello.id;
      orden.pagada = true;
      await guardarOrden(orden);
      await agregarSello(c, sello);
    } else {
      await guardarOrden(orden);
    }
    hechas.push({ orden: orden.numero, auto });
  }
  return hechas;
}

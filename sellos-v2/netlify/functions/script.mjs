// Lo usa el script de Gmail:
//   POST /api/script/ordenes  -> órdenes leídas de los mails de Empretienda
//   POST /api/script/pagos    -> pagos de Mercado Pago ("Pago aprobado", con el mail del comprador)
//   GET  /api/script/salida   -> mails para mandar a clientes
//   POST /api/script/enviados -> confirma los mails ya mandados
import { json, error, esScript, cuerpo } from "../../lib/http.mjs";
import { leerOrden, guardarOrden, leerTodos, borrar, ahora, leer, guardar } from "../../lib/db.mjs";
import { estadoPagoEsFinal, montoEmpretienda, montoCliente, normalizarEmail } from "../../lib/logic.mjs";
import { emparejar } from "../../lib/emparejar.mjs";
import { aplicarEstadoOrden } from "../../lib/acciones.mjs";

export default async (req, context) => {
  if (!esScript(req)) return error("No autorizado", 401);
  const accion = context.params.accion;

  if (accion === "ordenes" && req.method === "POST") {
    const { ordenes = [] } = await cuerpo(req);
    const resultado = [];
    for (const o of ordenes.slice(0, 100)) {
      const numero = String(o.numero || "").replace(/\D/g, "");
      if (!numero) continue;
      const prev = (await leerOrden(numero)) || { numero, creada: ahora() };
      const antes = { pagada: prev.pagada, cancelada: prev.cancelada };
      if (o.evento === "cancelada") {
        prev.cancelada = true;
        prev.canceladaEl = prev.canceladaEl || o.fecha || ahora();
      } else {
        prev.metodo = o.metodo || prev.metodo || "";
        prev.estadoPago = o.estadoPago || prev.estadoPago || "";
        if (o.total != null) prev.total = montoEmpretienda(o.total);
        prev.fecha = o.fecha || prev.fecha || ahora();
        prev.productos = o.productos || prev.productos || "";
        if (estadoPagoEsFinal(prev.estadoPago)) prev.pagada = true;
        if (/cancel/i.test(prev.estadoPago)) prev.cancelada = true;
      }
      await guardarOrden(prev);
      if ((prev.cancelada && !antes.cancelada) || (prev.pagada && !antes.pagada)) await aplicarEstadoOrden(prev);
      resultado.push({ numero, pagada: !!prev.pagada, cancelada: !!prev.cancelada });
    }
    const emparejadas = await emparejar();
    return json({ ok: true, procesadas: resultado.length, resultado, emparejadas });
  }

  if (accion === "pagos" && req.method === "POST") {
    const { pagos = [] } = await cuerpo(req);
    let n = 0;
    for (const p of pagos.slice(0, 100)) {
      const operacion = String(p.operacion || "").replace(/\D/g, "");
      const email = normalizarEmail(p.email);
      if (!operacion || !email) continue;
      if (await leer(`pagos/${operacion}`)) continue;
      await guardar(`pagos/${operacion}`, {
        operacion, email, nombre: String(p.nombre || "").slice(0, 80),
        total: montoCliente(p.total), fecha: p.fecha || ahora(), creado: ahora(),
      });
      n++;
    }
    const emparejadas = await emparejar();
    return json({ ok: true, procesados: n, emparejadas });
  }

  if (accion === "salida" && req.method === "GET") {
    const mails = (await leerTodos("salida/")).sort((a, b) => a.id.localeCompare(b.id)).slice(0, 30);
    return json({ ok: true, mails });
  }

  if (accion === "enviados" && req.method === "POST") {
    const { ids = [] } = await cuerpo(req);
    for (const id of ids) if (/^[\w-]+$/.test(id)) await borrar(`salida/${id}`);
    return json({ ok: true });
  }

  return error("Acción desconocida", 404);
};

export const config = { path: "/api/script/:accion" };

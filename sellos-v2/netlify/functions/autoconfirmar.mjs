// Todos los días: las transferencias pendientes que no se cancelaron en X días se confirman solas.
import { leerTodos, clientePorId, guardarOrden } from "../../lib/db.mjs";
import { confirmarSello } from "../../lib/acciones.mjs";
import { PROGRAMA } from "../../lib/config.mjs";

export default async () => {
  if (!PROGRAMA.diasAutoConfirmar) return console.log("Confirmación automática apagada: se confirman desde el panel.");
  const limite = Date.now() - PROGRAMA.diasAutoConfirmar * 864e5;
  const ordenes = await leerTodos("ordenes/");
  let n = 0;
  for (const o of ordenes) {
    if (!o.clienteId || !o.selloId || o.pagada || o.cancelada) continue;
    if (Date.parse(o.fecha || o.creada) > limite) continue;
    const c = await clientePorId(o.clienteId);
    if (!c) continue;
    await confirmarSello(c, o.selloId);
    o.pagada = true;
    o.confirmadaPor = "automatico";
    await guardarOrden(o);
    n++;
  }
  console.log(`Sellos confirmados automáticamente: ${n}`);
};

// 12:00 UTC = 9:00 en Argentina (UTC-3, sin horario de verano).
export const config = { schedule: "0 12 * * *" };

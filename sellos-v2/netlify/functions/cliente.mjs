// Lo usa el cliente:
//   POST /api/cliente/sumar    -> suma el sello de su compra web (número de orden + mail)
//   GET  /api/cliente/tarjeta?t=TOKEN -> datos de su tarjeta
//   GET  /api/cliente/wallet?t=TOKEN  -> lo manda a "Agregar a Google Wallet"
import { json, error, cuerpo } from "../../lib/http.mjs";
import { leerOrden, guardarOrden, buscarOCrearCliente, clientePorToken, clientePorId, nuevoSello } from "../../lib/db.mjs";
import { coincideMonto, resumen, normalizarEmail } from "../../lib/logic.mjs";
import { agregarSello, cuponDe, revisarWallet } from "../../lib/acciones.mjs";
import { linkGuardar, credenciales } from "../../lib/wallet.mjs";
import { PROGRAMA } from "../../lib/config.mjs";
import { sugerencia, dominioRecibeMails } from "../../lib/mail.mjs";

function vistaTarjeta(c, walletActivo) {
  const r = resumen(c);
  return {
    nombre: c.nombre,
    token: c.token,
    ...r,
    premios: r.premios.map((p) => ({ ...p, cupon: p.estado === "disponible" ? cuponDe(p) : "" })),
    sellos: c.sellos
      .filter((s) => s.estado !== "anulado")
      .map((s) => ({ fecha: s.fecha, estado: s.estado, origen: s.origen, orden: s.orden })),
    reglas: PROGRAMA.premios.map((p) => ({ alSello: p.alSello, titulo: p.titulo })),
    wallet: walletActivo,
  };
}

export default async (req, context) => {
  const accion = context.params.accion;
  const url = new URL(req.url);

  if (accion === "sumar" && req.method === "POST") {
    const b = await cuerpo(req);
    const numero = String(b.orden || "").replace(/\D/g, "");
    if (!numero) return error("Escribí el número de orden (lo tenés en el mail de tu compra).");
    if (!normalizarEmail(b.email)) return error("Escribí tu mail (el que usaste para comprar).");
    const sug = sugerencia(normalizarEmail(b.email));
    if (sug) return error(`¿Quisiste decir ${sug}? Revisá el mail.`);
    if (!(await dominioRecibeMails(normalizarEmail(b.email)))) return error("Ese mail no parece existir. Revisalo.");

    const orden = await leerOrden(numero);
    if (!orden || orden.total == null)
      return error("Todavía no vemos esa orden. Si compraste recién, probá de nuevo en 15 minutos.", 404);
    if (orden.bloqueada) return error("Esta orden quedó bloqueada por intentos fallidos. Escribinos por WhatsApp.", 423);
    if (orden.cancelada) return error("Esa orden figura cancelada, así que no suma sello.");
    if (Date.parse(orden.fecha || orden.creada) < Date.now() - PROGRAMA.diasParaRegistrar * 864e5)
      return error(`Solo se pueden registrar compras de los últimos ${PROGRAMA.diasParaRegistrar} días. Escribinos por WhatsApp.`);
    if (orden.clienteId) {
      const dueno = await clientePorId(orden.clienteId);
      return error(
        dueno && dueno.email && dueno.email === normalizarEmail(b.email)
          ? "Esta compra ya sumó su sello. Abrí tu tarjeta desde el mail que te mandamos."
          : "Esta orden ya fue registrada. Si es tuya, escribinos por WhatsApp.",
        409
      );
    }
    const email = normalizarEmail(b.email);
    if (orden.emailComprador && orden.emailComprador !== email)
      return error("Esa orden está registrada con otro mail. Usá el mail con el que pagaste en Mercado Pago, o escribinos por WhatsApp.");
    const pideTotal = !orden.emailComprador && (PROGRAMA.pedirTotal || PROGRAMA.pedirTotalSinMP);
    if (pideTotal && !String(b.total || "").trim())
      return json({ ok: false, necesitaTotal: true, error: "Para confirmar que la compra es tuya, escribí también el total que pagaste (está en el mail de tu compra)." }, 400);
    if (pideTotal && !coincideMonto(orden.total, b.total)) {
      orden.intentos = (orden.intentos || 0) + 1;
      if (orden.intentos >= 5) orden.bloqueada = true;
      await guardarOrden(orden);
      return error("El total no coincide con esa orden. Fijate el total (con envío) en el mail de tu compra.");
    }
    if (orden.total < PROGRAMA.montoMinimo) return error("Esta compra no llega al monto mínimo para sumar sello.");

    let cliente;
    try {
      cliente = await buscarOCrearCliente({ nombre: b.nombre, telefono: b.telefono, email: b.email });
    } catch (e) {
      return error(e.message);
    }
    const sello = nuevoSello({ origen: "web", orden: numero, estado: orden.pagada ? "ok" : "pendiente" });
    orden.clienteId = cliente.id;
    orden.selloId = sello.id;
    await guardarOrden(orden);
    await agregarSello(cliente, sello);
    return json({ ok: true, token: cliente.token, pendiente: sello.estado === "pendiente" });
  }

  if (accion === "tarjeta" && req.method === "GET") {
    const c = await clientePorToken(url.searchParams.get("t"));
    if (!c) return error("No encontramos esa tarjeta.", 404);
    const walletActivo = !!(await credenciales());
    if (walletActivo) await revisarWallet(c);
    return json({ ok: true, tarjeta: { ...vistaTarjeta(c, walletActivo), walletGuardada: !!c.walletGuardada } });
  }

  if (accion === "wallet" && req.method === "GET") {
    const c = await clientePorToken(url.searchParams.get("t"));
    if (!c) return error("No encontramos esa tarjeta.", 404);
    try {
      const link = await linkGuardar(c);
      if (!link) return error("Google Wallet todavía no está activado.", 503);
      return Response.redirect(link, 302);
    } catch (e) {
      console.error(e);
      return error("No pudimos generar la tarjeta de Google Wallet. Probá en un rato.", 502);
    }
  }

  return error("Acción desconocida", 404);
};

export const config = {
  path: "/api/cliente/:accion",
  rateLimit: { windowLimit: 30, windowSize: 60, aggregateBy: ["ip", "domain"] },
};

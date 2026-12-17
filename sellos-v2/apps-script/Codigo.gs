/**
 * SELLOS ARGENTIMATE — script de Gmail (cuenta argentiimate@gmail.com)
 *
 * Qué hace cada 10 minutos:
 *  1. Lee los mails de Empretienda ("Tienes una nueva orden #..." y "La orden #... se canceló")
 *     y le pasa los datos de cada orden al sistema de sellos.
 *  2. Manda desde este Gmail los mails con la tarjeta de sellos a los clientes.
 *
 * Instalación: ver la guía (GUIA.md). Solo hay que completar las 2 líneas de abajo
 * y ejecutar una vez la función "instalar".
 */

const URL_SELLOS = "https://sellos-argentimate.netlify.app"; // dirección del sitio de sellos
const CLAVE = "PEGAR_ACA_LA_CLAVE_SCRIPT";                   // la misma que CLAVE_SCRIPT en Netlify

const ETIQUETA = "sellos-procesado";
const BUSQUEDA =
  'from:notificaciones@empretienda.com (subject:"nueva orden" OR subject:"se canceló" OR subject:"ha sido cancelada") newer_than:14d -label:' + ETIQUETA;

function instalar() {
  ScriptApp.getProjectTriggers().forEach(function (t) { ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger("procesar").timeBased().everyMinutes(10).create();
  GmailApp.getUserLabelByName(ETIQUETA) || GmailApp.createLabel(ETIQUETA);
  procesar();
  Logger.log("Listo: el script corre solo cada 10 minutos.");
}

// Sin etiqueta: Gmail junta todos los "Pago aprobado" en un mismo hilo, así que se revisan los de los últimos días
// y el sistema ignora los que ya conoce (por número de operación).
const BUSQUEDA_MP = 'from:info@mercadopago.com.ar subject:"Pago aprobado" newer_than:14d';

function procesar() {
  leerOrdenes_();
  leerPagosMP_();
  enviarMails_();
}

// Mercado Pago manda "Pago aprobado" con el nombre y el mail del comprador: con eso el sello se suma solo.
function leerPagosMP_() {
  const hilos = GmailApp.search(BUSQUEDA_MP, 0, 50);
  if (!hilos.length) return;
  const desde = Date.now() - 14 * 864e5;
  const pagos = [];
  hilos.forEach(function (h) {
    h.getMessages().forEach(function (m) {
      if (m.getDate().getTime() < desde || !/Pago aprobado/i.test(m.getSubject())) return;
      const p = parsearPagoMP_(m.getBody(), m.getDate());
      if (p) pagos.push(p);
    });
  });
  if (pagos.length) {
    const r = llamar_("post", "/api/script/pagos", { pagos: pagos });
    Logger.log("Pagos de Mercado Pago nuevos: " + r.procesados);
  }
}

function textoPlano_(html) {
  return String(html)
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&#(\d+);/g, function (_, n) { return String.fromCharCode(Number(n)); })
    .replace(/&dollar;/g, "$").replace(/&amp;/g, "&")
    .replace(/&aacute;/g, "á").replace(/&eacute;/g, "é").replace(/&iacute;/g, "í").replace(/&oacute;/g, "ó").replace(/&uacute;/g, "ú").replace(/&ntilde;/g, "ñ").replace(/&deg;/g, "°")
    .replace(/\s+/g, " ");
}

function parsearPagoMP_(html, fecha) {
  const t = textoPlano_(html);
  const op = (t.match(/N\.?\s*°?\s*de operaci[oó]n\s*:?\s*(\d{6,})/i) || [])[1];
  const total = (t.match(/Total de la operaci[oó]n\s*\$\s*([\d.,]+)/i) || [])[1];
  const cliente = t.match(/Datos del cliente\s+(.+?)\s+([\w.+-]+@[\w-]+(?:\.[\w-]+)+)/i);
  if (!op || !total || !cliente) return null;
  return { operacion: op, total: total, nombre: cliente[1].trim(), email: cliente[2], fecha: fecha.toISOString() };
}

function leerOrdenes_() {
  const etiqueta = GmailApp.getUserLabelByName(ETIQUETA) || GmailApp.createLabel(ETIQUETA);
  const hilos = GmailApp.search(BUSQUEDA, 0, 50);
  if (!hilos.length) return;
  const ordenes = [];
  hilos.forEach(function (h) {
    h.getMessages().forEach(function (m) {
      const o = parsearMail_(m.getSubject(), m.getBody(), m.getDate());
      if (o) ordenes.push(o);
    });
  });
  if (ordenes.length) {
    const r = llamar_("post", "/api/script/ordenes", { ordenes: ordenes });
    Logger.log("Órdenes enviadas: " + r.procesadas);
  }
  hilos.forEach(function (h) { h.addLabel(etiqueta); });
}

// Separado para poder probarlo con "probarParser".
function parsearMail_(asunto, html, fecha) {
  const texto = String(html)
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&#(\d+);/g, function (_, n) { return String.fromCharCode(Number(n)); })
    .replace(/&dollar;/g, "$").replace(/&amp;/g, "&")
    .replace(/&aacute;/g, "á").replace(/&eacute;/g, "é").replace(/&iacute;/g, "í").replace(/&oacute;/g, "ó").replace(/&uacute;/g, "ú").replace(/&ntilde;/g, "ñ")
    .replace(/\s+/g, " ");
  const num = (asunto.match(/#\s*(\d+)/) || texto.match(/N[úu]mero de orden:\s*#?\s*(\d+)/i) || [])[1];
  if (!num) return null;
  const cancelada = /cancel/i.test(asunto);
  if (cancelada && !/nueva orden/i.test(asunto) && !/Estado del pago/i.test(texto)) {
    return { numero: num, evento: "cancelada", fecha: fecha.toISOString() };
  }
  const campo = function (re) { const x = texto.match(re); return x ? x[1].trim() : ""; };
  const metodo = campo(/M[ée]todo de pago:\s*(.+?)\s*Estado del pago:/i);
  const estado = campo(/Estado del pago:\s*(.+?)\s*M[ée]todo de env[íi]o:/i);
  const total = campo(/(?:^|\s)Total:\s*\$\s*([\d.,]+)/);
  const productos = campo(/Productos\s*\(\d+\)\s*(.+?)\s*Subtotal:/i).slice(0, 300);
  return {
    numero: num,
    evento: cancelada || /cancel/i.test(estado) ? "cancelada" : "nueva",
    metodo: metodo,
    estadoPago: estado,
    total: total,
    productos: productos,
    fecha: fecha.toISOString(),
  };
}

function enviarMails_() {
  const r = llamar_("get", "/api/script/salida");
  if (!r.mails || !r.mails.length) return;
  const enviados = [];
  r.mails.forEach(function (m) {
    try {
      GmailApp.sendEmail(m.para, m.asunto, "Abrí este mail en un programa que muestre HTML para ver tu tarjeta.", {
        htmlBody: m.html,
        name: "Argentimate",
      });
      enviados.push(m.id);
    } catch (e) {
      Logger.log("No se pudo mandar a " + m.para + ": " + e);
      enviados.push(m.id); // no reintentar mails con dirección inválida
    }
  });
  llamar_("post", "/api/script/enviados", { ids: enviados });
}

function llamar_(metodo, ruta, cuerpo) {
  const opciones = {
    method: metodo,
    headers: { "x-clave": CLAVE },
    muteHttpExceptions: true,
    contentType: "application/json",
  };
  if (cuerpo) opciones.payload = JSON.stringify(cuerpo);
  const res = UrlFetchApp.fetch(URL_SELLOS + ruta, opciones);
  if (res.getResponseCode() >= 300) throw new Error("Sellos respondió " + res.getResponseCode() + ": " + res.getContentText());
  return JSON.parse(res.getContentText());
}

// Para probar sin mandar nada: muestra cómo lee los últimos 5 mails de Empretienda.
function probarParser() {
  GmailApp.search('from:notificaciones@empretienda.com subject:orden', 0, 5).forEach(function (h) {
    const m = h.getMessages()[0];
    Logger.log(JSON.stringify(parsearMail_(m.getSubject(), m.getBody(), m.getDate())));
  });
}

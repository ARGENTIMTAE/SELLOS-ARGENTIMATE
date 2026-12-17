// Configuración del programa de sellos Argentimate.
// Cambiá acá las reglas y volvé a publicar (push a GitHub).

export const PROGRAMA = {
  nombre: "Sellos Argentimate",
  // Sellos para completar la tarjeta. Al completarla empieza una tarjeta nueva.
  sellosPorTarjeta: 5,
  // Premios progresivos: al llegar a ese sello se libera el premio.
  premios: [
    { alSello: 4, titulo: "10% OFF", detalle: "10% de descuento en tu próxima compra", cuponEnv: "CUPON_10" },
    { alSello: 5, titulo: "20% OFF", detalle: "20% de descuento en tu próxima compra", cuponEnv: "CUPON_20" },
  ],
  // Premio único por guardar la tarjeta en Google Wallet (cupón de un solo uso por cliente).
  premioWallet: { titulo: "5% OFF", detalle: "5% de descuento por guardar tu tarjeta en Google Wallet", cuponEnv: "CUPON_WALLET" },
  // Las transferencias quedan "pendientes" hasta que las confirmen en el panel ("Ya pagó").
  // En null no se confirman nunca solas. Con un número (ej. 5), se confirman solas a los X días si no se cancelaron.
  diasAutoConfirmar: null,
  // Pedir también el total pagado al registrar la orden (más seguro, pero un dato más). Ahora: solo mail + orden.
  pedirTotal: false,
  // Para órdenes sin pago de Mercado Pago (transferencia, GOcuotas) sí se pide el total.
  pedirTotalSinMP: true,
  // Desde cuándo el sistema suma solo los sellos de las compras por Mercado Pago (antes de esto, las registra el cliente).
  autoDesde: "2026-12-17T20:00:00Z",
  // Solo se pueden registrar órdenes de los últimos X días.
  diasParaRegistrar: 30,
  // Toda compra suma 1 sello (sin monto mínimo).
  montoMinimo: 0,
};

// Puntos de retiro: la tarjeta de Google Wallet avisa cuando el cliente pasa cerca (máximo 10).
export const UBICACIONES = [
  { nombre: "Corrientes 988, Rosario", latitude: -32.9479961, longitude: -60.6431121 },
  { nombre: "Bv. Oroño 14 bis, Rosario", latitude: -32.9341069, longitude: -60.6510346 },
];

export const MARCA = {
  fondo: "#0B1A33", // azul marino profundo
  logoUrl:
    "https://d22fxaf9t8d39k.cloudfront.net/7fc9c116d4cb858b0812889e73a66cee3fd7fe4a40795bf2eee28e7d4038d410314294.png",
  tienda: "https://argentimate.com",
  whatsapp: "5493415964302",
  instagram: "https://instagram.com/Argenti.Mate",
};

export function env(nombre, porDefecto = "") {
  try {
    const v = globalThis.Netlify?.env?.get(nombre);
    if (v) return v;
  } catch {}
  return process.env[nombre] || porDefecto;
}

export function urlSitio() {
  return (env("URL_SITIO") || env("URL") || "https://sellos-argentimate.netlify.app").replace(/\/$/, "");
}

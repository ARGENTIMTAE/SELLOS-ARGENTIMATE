// Servidor local para mirar las páginas (base en memoria). Uso: node --import ./tests/registro.mjs tests/servidor-local.mjs
import http from "node:http";
import { readFile } from "node:fs/promises";
process.env.CLAVE_SCRIPT ||= "clave-test"; process.env.PANEL_PIN ||= "1234"; process.env.CUPON_10 ||= "SELLOS10"; process.env.CUPON_20 ||= "SELLOS20"; process.env.URL_SITIO ||= "http://localhost:8899";
const fns = {
  script: (await import("../netlify/functions/script.mjs")).default,
  cliente: (await import("../netlify/functions/cliente.mjs")).default,
  panel: (await import("../netlify/functions/panel.mjs")).default,
};
const tipos = { html: "text/html; charset=utf-8", css: "text/css", png: "image/png", js: "text/javascript" };
http.createServer(async (rq, rs) => {
  const u = new URL(rq.url, "http://localhost:8899");
  const m = u.pathname.match(/^\/api\/(script|cliente|panel)\/([\w-]+)/);
  if (m) {
    let body = ""; for await (const ch of rq) body += ch;
    const r = await fns[m[1]](new Request(u, { method: rq.method, headers: rq.headers, body: rq.method === "GET" ? undefined : body }), { params: { accion: m[2] } });
    rs.writeHead(r.status, Object.fromEntries(r.headers)); rs.end(Buffer.from(await r.arrayBuffer())); return;
  }
  let p = u.pathname === "/" ? "/index.html" : u.pathname === "/tarjeta" ? "/tarjeta.html" : u.pathname === "/panel" ? "/panel.html" : u.pathname;
  try { const f = await readFile(new URL("../public" + p, import.meta.url)); rs.writeHead(200, { "content-type": tipos[p.split(".").pop()] || "application/octet-stream" }); rs.end(f); }
  catch { rs.writeHead(404); rs.end("no"); }
}).listen(8899, () => console.log("http://localhost:8899"));

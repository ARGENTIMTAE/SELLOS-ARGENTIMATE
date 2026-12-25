/* Argentimate - Asesor de regalos (botón flotante + 5 preguntas). Precios, fotos y stock se leen en vivo de cada producto. */
(function () {
  if (window.__amGift) return; window.__amGift = 1;

  /* ===== RANGOS DE PRESUPUESTO (editar acá si cambian los precios) ===== */
  var BUDGETS = [
    ["Hasta $30.000", 0, 30000],
    ["Entre $30.000 y $50.000", 30000, 50000],
    ["Entre $50.000 y $80.000", 50000, 80000],
    ["Entre $80.000 y $120.000", 80000, 120000],
    ["Más de $120.000", 120000, 1e9],
    ["Quiero ver opciones sin límite de presupuesto", 0, 1e9]
  ];

  /* ===== CATÁLOGO (solo productos reales de argentimate.com) =====
     k: tipo (mate | set | inicio = mate con bombilla | otro = no matero)
     m: material (calabaza | madera | acero | -)
     s: estilos (clasico, moderno, set, perso)  q: para quién suma (mama, papa, pareja, amigo, hermano, trabajo)
     p: precio aproximado (solo para ordenar; el precio real se lee del producto) */
  var C = [
    // Calabaza clásicos / premium
    ["/mates/calabazas/imperiales/imperial-virola-acero", "mate", "calabaza", "clasico", "papa,pareja", 33100],
    ["/mates/calabazas/imperiales/imperial-rosa-virola-de-acero", "mate", "calabaza", "clasico,perso", "mama,pareja", 33070],
    ["/mates/calabazas/imperiales/imperial-borravino-virola-acero", "mate", "calabaza", "clasico,perso", "mama,pareja", 31495],
    ["/mates/calabazas/imperiales/imperial-chocolate-virola-acero", "mate", "calabaza", "clasico,perso", "papa,hermano", 32470],
    ["/mates/calabazas/imperiales/imperial-suela-virola-de-acero", "mate", "calabaza", "clasico,perso", "papa", 33100],
    ["/mates/calabazas/imperiales/imperial-avejentado-chocolate-virola-de-acero", "mate", "calabaza", "clasico,perso", "papa,hermano", 34067],
    ["/mates/calabazas/camioneros/camionero-negro-virola-alpaca", "mate", "calabaza", "clasico", "papa,hermano", 31700],
    ["/mates/calabazas/camioneros/camionero-negro-virola-acero", "mate", "calabaza", "clasico,perso", "papa,amigo", 25500],
    ["/mates/calabazas/camioneros/camionero-rosa-virola-acero", "mate", "calabaza", "clasico,perso", "mama,pareja", 25500],
    ["/mates/calabazas/camioneros/camionero-avejentado-con-virola-de-acero", "mate", "calabaza", "clasico,perso", "papa", 26470],
    ["/mates/criollos/mate-criollo-de-calabaza-base-de-cuero-crudo", "mate", "calabaza", "clasico", "papa,amigo", 23700],
    ["/mates/criollos/mate-criollo-sol-base-de-cuero-crudo", "mate", "calabaza", "clasico", "amigo,hermano", 28667],
    ["/mates/criollos/mate-criollo-base-de-cuero-dije-de-bronce", "mate", "calabaza", "clasico", "papa", 62830],
    ["/mates/criollos/mate-criollo-imperial-con-base-de-cuero-crudo-y-virola-de-alpaca", "mate", "calabaza", "clasico", "papa,pareja", 60670],
    ["/mates/calabazas/torpedos/torpedo-negro-premium-virola-de-alpaca-cincelada", "mate", "calabaza", "clasico", "papa,pareja", 69670],
    ["/mates/calabazas/torpedos/torpedo-borravino-premium-virola-de-alpaca-cincelada", "mate", "calabaza", "clasico", "mama,pareja", 69670],
    ["/mates/calabazas/torpedos/torpedo-de-calabaza-crudo-virola-de-alpaca-lisa", "mate", "calabaza", "clasico", "papa", 81665],
    ["/mates/calabazas/torpedos/torpedo-de-argentina-premium", "mate", "calabaza", "clasico", "papa,hermano", 86665],
    ["/mates/calabazas/imperiales/imperial-seleccion-afa-virola-de-alpaca-cincelada", "mate", "calabaza", "clasico", "papa,hermano,amigo", 80670],
    ["/mates/calabazas/imperiales/imperial-argentina-repujado-sol-de-mayo-alpaca-cincelada", "mate", "calabaza", "clasico", "papa", 86670],
    // Madera / algarrobo
    ["/mates/madera/imperial-de-guayubira", "mate", "madera", "clasico,perso", "papa,amigo,trabajo", 23470],
    ["/mates/madera/camionero-algarrobo-virola-acero", "mate", "madera", "clasico,perso", "papa,amigo,trabajo", 22470],
    ["/mates/madera/mate-camionero-de-algarrobo-negro", "mate", "madera", "moderno", "hermano,amigo", 23700],
    ["/mates/madera/ranchero-algarrobo-negro", "mate", "madera", "moderno", "papa,hermano", 37200],
    ["/mates/madera/ranchero-algarrobo-blanco", "mate", "madera", "moderno", "mama,pareja", 37200],
    ["/mates/madera/ranchero-de-algarrobo-marron", "mate", "madera", "clasico", "papa", 37200],
    ["/mates/madera/ranchero-de-algarrobo-fucsia", "mate", "madera", "moderno", "mama,pareja", 37167],
    ["/mates/madera/ranchero-print-de-algarrobo", "mate", "madera", "moderno", "amigo,hermano", 37200],
    // Acero / moderno
    ["/mates/acero/mate-acero-simil-stanley-negro", "mate", "acero", "moderno,perso", "hermano,amigo,trabajo", 14900],
    ["/mates/acero/mate-acero-simil-stanley-rosa", "mate", "acero", "moderno,perso", "mama,pareja,trabajo", 14900],
    ["/mates/acero/mate-acero-simil-stanley-verde", "mate", "acero", "moderno,perso", "amigo,trabajo", 14900],
    ["/mates/acero/imperial-deluxe", "mate", "acero", "moderno", "pareja,papa", 29094],
    ["/mates/acero/camionero-deluxe-negro", "mate", "acero", "moderno", "papa,hermano", 30070],
    // Mate + bombilla (iniciación)
    ["/mates/acero/combo-mate-de-acero-negro-bombilla-pico-de-loro-15cm", "inicio", "acero", "moderno,perso", "amigo,trabajo,hermano", 22800],
    ["/mate-y-bombilla/mate-camionero-de-algarrobo-bombilla-pico-de-loro-caja-de-regalo", "inicio", "madera", "clasico,perso", "papa,amigo,trabajo", 33120],
    ["/mates/criollos/combo-mate-criollo-de-calabaza-bombilla-chata", "inicio", "calabaza", "clasico", "amigo,mama", 28567],
    ["/mate-y-bombilla/mate-de-calabaza-imperial-bombilla-pico-de-loro", "inicio", "calabaza", "clasico,perso", "papa,pareja", 38200],
    ["/mates/calabazas/imperiales/combo-imperial-negro-liso-bombillon-pico-de-loro-caja-de-regalo", "inicio", "calabaza", "clasico,perso", "papa,pareja", 62895],
    ["/mates/calabazas/imperiales/combo-imperial-de-tu-club-bombilla-pdl-futbol-caja-de-regalo", "inicio", "calabaza", "clasico,perso", "papa,hermano,amigo", 70298],
    ["/mates/criollos/combo-criollo-imperial-bombillon-pdl-de-alpaca-caja-de-regalo", "inicio", "calabaza", "clasico", "papa,pareja", 99667],
    // Sets completos
    ["/combos-y-sets/kit-matero-mate-de-acero-bombilla-yerbero-barril-yerba-canarias", "set", "acero", "set,moderno,perso", "amigo,trabajo,hermano", 36435],
    ["/combos-y-sets/3x1-mate-ranchero-bombilla-pico-de-loro-yerbera-cuerina", "set", "madera", "set", "papa,hermano,amigo", 49870],
    ["/combos-y-sets/combo-imperial-negro-completo", "set", "calabaza", "set,clasico", "papa,pareja", 53500],
    ["/vamos-argentina/combo-matero-argentina", "set", "calabaza", "set,clasico", "papa,hermano,amigo", 53875],
    ["/mate-y-bombilla/imperial-de-algarrobo-con-bombilla-pdl-y-termo-media-manija-de-acero", "set", "madera", "set,clasico", "papa,pareja", 60800],
    ["/mate-y-bombilla/imperial-de-calabaza-borravino-con-bombilla-pdl-y-termo-media-manija-de-acero", "set", "calabaza", "set,clasico", "mama,pareja", 68550],
    ["/mate-y-bombilla/imperial-de-calabaza-negro-con-bombilla-pdl-y-termo-media-manija-negro", "set", "calabaza", "set,clasico", "papa,pareja", 74195],
    ["/lleva-tu-pasion-futbolera/combo-matero-completo-futbol-argentino", "set", "calabaza", "set,clasico", "papa,hermano,amigo", 72285],
    ["/combos-y-sets/set-matero-borravino-completo", "set", "calabaza", "set,clasico", "mama,pareja", 92565],
    ["/combos-y-sets/set-mate-torpedo-crudo-bombilla-pico-de-loro-termo-media-manija-yerbero", "set", "calabaza", "set,clasico", "papa,pareja", 124999],
    // Personalizados
    ["/futbol-y-tematicos/mate-personalizado-de-la-scaloneta", "mate", "calabaza", "perso", "papa,hermano,amigo", 30500],
    ["/futbol-y-tematicos/mate-personalizado-de-newells-old-boys", "mate", "calabaza", "perso", "papa,hermano,amigo", 30500],
    ["/futbol-y-tematicos/mate-personalizado-de-rosario-central", "mate", "calabaza", "perso", "papa,hermano,amigo", 30500],
    ["/termos/termos-media-manija-personalizados", "otro", "-", "perso,moderno", "papa,trabajo,pareja", 37670],
    // No materos / accesorios / otros regalos
    ["/botellas-y-vasos/vaso-quencher-con-manija-celeste", "otro", "-", "moderno", "mama,pareja,amigo,trabajo", 34095],
    ["/botellas-y-vasos/vaso-quencher-con-manija-negro", "otro", "-", "moderno", "hermano,papa,trabajo", 34095],
    ["/botellas-y-vasos/vaso-termico-sensor-500ml", "otro", "-", "moderno", "trabajo,amigo,papa", 31695],
    ["/botellas-y-vasos/botella-termica-750ml", "otro", "-", "moderno", "hermano,amigo,trabajo", 29600],
    ["/botellas-y-vasos/botella-termica-negra-350ml", "otro", "-", "moderno", "trabajo,amigo", 20100],
    ["/botellas-y-vasos/botella-termica-rosa-350ml", "otro", "-", "moderno", "mama,pareja", 20100],
    ["/botellas-y-vasos/vaso-cervecero-termico-blanco-473ml", "otro", "-", "moderno", "amigo,hermano", 23467],
    ["/botellas-y-vasos/mate-listo-negro-500ml", "otro", "-", "moderno", "trabajo,hermano", 34095],
    ["/termos/termo-media-manija-acero", "otro", "-", "moderno,perso", "papa,trabajo", 31499],
    ["/termos/termo-media-manija-forrado-en-cuero-1l", "otro", "-", "clasico", "papa", 53667],
    ["/kits-de-asado/kit-de-asado", "otro", "-", "clasico,perso", "papa,hermano,amigo", 25670],
    ["/bolsos-materos/bolso-matero-negro", "otro", "-", "clasico", "papa,hermano,pareja", 41700],
    ["/bolsos-materos/matera-negra-morral", "otro", "-", "moderno", "mama,pareja", 37665],
    ["/bolsos-materos/porta-termo-y-mate-puffer-negro", "otro", "-", "moderno", "mama,pareja,amigo", 27867],
    ["/canastas-materas/media-canasta-matera-de-cuero", "otro", "-", "clasico", "papa,mama", 47700],
    ["/yerbas-premium/duo-matero-yerba-canarias-serena-500g-yerbero-barril", "otro", "-", "set", "trabajo,amigo,mama", 19500],
    ["/yerbas-premium/lata-baldo-1kg", "otro", "-", "clasico", "papa,trabajo", 36700],
    ["/bombillas/bombillon-de-alpaca-liso", "otro", "-", "clasico", "papa,pareja", 30999]
  ].map(function (r) { return { u: r[0], k: r[1], m: r[2], s: r[3].split(","), q: r[4].split(","), p: r[5] } });

  var Q = [
    { q: "¿Para quién estás buscando un regalo?", o: [["Mamá", "mama"], ["Papá", "papa"], ["Pareja", "pareja"], ["Amigo/a", "amigo"], ["Hermano/a", "hermano"], ["Compañero/a de trabajo", "trabajo"], ["Otro / Alguien especial", "otro"]] },
    { q: "¿Qué tan matera es esa persona?", o: [["Es matera de todos los días. El mate no le puede faltar.", "diario"], ["Toma mate de vez en cuando. Disfruta unos mates cuando tiene tiempo.", "aveces"], ["Le gusta el mate, pero todavía no tiene su propio equipo.", "inicio"], ["No toma mate / No estoy seguro.", "no"]] },
    { q: "¿Cómo se lleva con sus cosas de todos los días?", o: [["Es cuidadoso/a y detallista. Le gusta mantener sus cosas impecables.", "cuidadoso"], ["Es práctico/a. Prefiere cosas resistentes y fáciles de mantener.", "practico"], ["Prefiere algo que no requiera demasiados cuidados.", "simple"], ["No estoy seguro/a.", "ns"]] },
    { q: "¿Qué estilo va más con esa persona?", o: [["Clásico y tradicional: cuero, alpaca y detalles artesanales.", "clasico"], ["Simple y moderno: diseños limpios, funcionales y elegantes.", "moderno"], ["Le encantan los regalos completos: sets materos con varios accesorios.", "set"], ["Algo único y personalizado: grabados, nombres y detalles especiales.", "perso"]] },
    { q: "¿Qué presupuesto tenés en mente?", o: BUDGETS.map(function (b, i) { return [b[0], i] }) }
  ];

  var css = "#amg-b{position:fixed;left:16px;bottom:18px;z-index:99998;background:#0c1b33;color:#fff;border:1px solid #c0c8d4;border-radius:40px;padding:12px 18px;font:600 14px/1 system-ui,sans-serif;box-shadow:0 6px 20px rgba(0,0,0,.25);cursor:pointer;display:flex;gap:8px;align-items:center}" +
    "#amg-b:hover{transform:translateY(-2px)}#amg-o{position:fixed;inset:0;z-index:99999;background:rgba(5,12,25,.6);display:none;align-items:center;justify-content:center;padding:16px}" +
    "#amg-m{background:#fff;color:#0c1b33;max-width:440px;width:100%;border-radius:18px;padding:24px;font-family:system-ui,sans-serif;position:relative;max-height:90vh;overflow:auto}" +
    "#amg-m h3{margin:0 0 6px;font-size:21px}#amg-m small{color:#667;letter-spacing:.08em;text-transform:uppercase;font-size:11px}" +
    ".amg-op{display:block;width:100%;text-align:left;margin:8px 0;padding:13px 15px;border:1px solid #d5dbe4;border-radius:12px;background:#f7f9fc;font-size:15px;cursor:pointer;color:#0c1b33}.amg-op:hover{border-color:#0c1b33;background:#eef2f8}" +
    ".amg-x{position:absolute;right:14px;top:10px;border:0;background:none;font-size:24px;cursor:pointer;color:#0c1b33}.amg-bar{height:4px;background:#e6eaf0;border-radius:4px;margin:10px 0 16px}.amg-bar i{display:block;height:4px;background:#0c1b33;border-radius:4px;transition:width .3s}" +
    ".amg-r{display:flex;gap:12px;align-items:center;border:1px solid #e1e6ee;border-radius:14px;padding:10px;margin:10px 0;text-decoration:none;color:#0c1b33}.amg-r img{width:78px;height:78px;object-fit:cover;border-radius:10px;flex-shrink:0}.amg-r b{display:block;font-size:14px}.amg-r span{display:block;font-size:13px;color:#445}.amg-r em{display:inline-block;margin-top:5px;font-style:normal;font-size:13px;font-weight:600;color:#0c1b33;text-decoration:underline}" +
    ".amg-cta{display:block;text-align:center;background:#0c1b33;color:#fff!important;border-radius:12px;padding:12px;margin-top:12px;text-decoration:none;font-weight:600}.amg-back{border:0;background:none;color:#667;font-size:13px;cursor:pointer;padding:0;margin-top:6px}";
  var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
  var b = document.createElement("button"); b.id = "amg-b"; b.innerHTML = "🎁 ¿No sabés qué regalar?"; document.body.appendChild(b);
  var o = document.createElement("div"); o.id = "amg-o"; o.innerHTML = '<div id="amg-m"></div>'; document.body.appendChild(o);
  var m = o.firstChild, ans = [], cache = {};
  function fmt(n) { return "$" + Math.round(n).toLocaleString("es-AR") }
  function head(i, label) { return '<button class="amg-x" aria-label="Cerrar">×</button><small>' + label + '</small><div class="amg-bar"><i style="width:' + i + '%"></i></div>' }

  function step(i) {
    if (i >= Q.length) return res();
    var q = Q[i], h = head((i + 1) / (Q.length + 1) * 100, "Asesor de regalos · Paso " + (i + 1) + " de " + Q.length) + "<h3>" + q.q + "</h3>";
    q.o.forEach(function (x, k) { h += '<button class="amg-op" data-k="' + k + '">' + x[0] + "</button>" });
    if (i > 0) h += '<button class="amg-back">← Volver</button>';
    m.innerHTML = h; m.scrollTop = 0;
    m.querySelectorAll(".amg-op").forEach(function (el) { el.onclick = function () { ans[i] = q.o[+el.dataset.k][1]; step(i + 1) } });
    var bk = m.querySelector(".amg-back"); if (bk) bk.onclick = function () { step(i - 1) };
    m.querySelector(".amg-x").onclick = close;
  }

  function score(p, a) {
    var who = a[0], mat = a[1], care = a[2], sty = a[3], s = 0;
    // Pregunta 2: qué tan matera es
    if (mat === "no") s += p.k === "otro" ? 10 : -12;
    else if (mat === "inicio") s += p.k === "inicio" ? 8 : p.k === "set" ? 6 : p.k === "mate" ? -2 : -6;
    else if (mat === "diario") s += p.k === "mate" ? 4 : p.k === "set" ? 3 : p.k === "inicio" ? 3 : -4;
    else if (mat === "aveces") s += p.k === "inicio" ? 4 : p.k === "mate" ? 3 : p.k === "set" ? 2 : -1;
    // Pregunta 3: cuidado de sus cosas -> material
    if (p.m !== "-") {
      if (care === "cuidadoso") s += p.m === "calabaza" ? 5 : p.m === "madera" ? 1 : 0;
      else if (care === "practico") s += p.m === "madera" ? 5 : p.m === "acero" ? 3 : -3;
      else if (care === "simple") s += p.m === "calabaza" ? -100 : p.m === "madera" ? 5 : 4;
    }
    // Pregunta 4: estilo
    if (p.s.indexOf(sty) > -1) s += sty === "set" ? 6 : 4;
    if (sty === "set" && p.k === "set") s += 3;
    // Pregunta 1: para quién
    if (p.q.indexOf(who) > -1) s += 1.5;
    return s;
  }

  function live(p) { // lee precio, foto, nombre y disponibilidad reales del producto
    if (cache[p.u]) return cache[p.u];
    return cache[p.u] = fetch(p.u, { credentials: "same-origin" }).then(function (r) { if (!r.ok) throw 0; return r.text() }).then(function (h) {
      var d = new DOMParser().parseFromString(h, "text/html");
      var meta = function (n) { var e = d.querySelector('meta[property="' + n + '"]'); return e ? e.content : "" };
      var price = parseFloat(meta("product:price:amount") || meta("og:price:amount"));
      var name = meta("og:title") || (d.querySelector("h1") || {}).textContent;
      var ok = /agregar al carrito/i.test(d.body.textContent);
      if (!price || !name) throw 0;
      return { u: p.u, n: name.trim(), price: price, img: meta("og:image"), ok: ok, p: p };
    }).catch(function () { return null });
  }

  function res() {
    var bud = BUDGETS[ans[4]], max = bud[2], min = bud[1];
    m.innerHTML = head(100, "Asesor de regalos") + "<h3>Buscando los mejores regalos…</h3><p style='font-size:14px;color:#445'>Estamos revisando precios y stock actualizados.</p>";
    m.querySelector(".amg-x").onclick = close;
    var ranked = C.map(function (p) { var s = score(p, ans); if (min && p.p >= min && p.p <= max) s += 2; return [s, p] })
      .filter(function (x) { return x[0] > -50 && x[1].p <= max * 1.15 && (ans[1] !== "no" || x[1].k === "otro") })
      .sort(function (a, b) { return b[0] - a[0] || b[1].p - a[1].p }).slice(0, 12);
    Promise.all(ranked.map(function (x) { return live(x[1]) })).then(function (L) {
      var ok = [];
      L.forEach(function (it, i) { if (it && it.ok && it.price <= max) ok.push({ s: ranked[i][0], it: it }) });
      if (ok.length < 3) { // sin coincidencias exactas: alternativas más cercanas dentro del presupuesto
        var more = C.filter(function (p) { return p.p <= max && !ranked.some(function (r) { return r[1] === p }) })
          .map(function (p) { return [score(p, ans), p] }).filter(function (x) { return x[0] > -50 && (ans[1] !== "no" || x[1].k === "otro") })
          .sort(function (a, b) { return b[0] - a[0] }).slice(0, 8);
        return Promise.all(more.map(function (x) { return live(x[1]) })).then(function (L2) {
          L2.forEach(function (it, i) { if (it && it.ok && it.price <= max) ok.push({ s: more[i][0] - 1, it: it }) });
          return ok;
        });
      }
      return ok;
    }).then(function (ok) { show(pick(ok)) });
  }

  function pick(ok) { // 1) la mejor  2) una similar  3) una distinta que también encaje
    ok.sort(function (a, b) { return b.s - a.s || b.it.price - a.it.price });
    if (!ok.length) return [];
    var top = ok[0].it, out = [top];
    var sim = ok.slice(1).filter(function (x) { return x.it.p.k === top.p.k && x.it.p.m === top.p.m })[0] || ok.slice(1).filter(function (x) { return x.it.p.k === top.p.k })[0] || ok[1];
    if (sim) out.push(sim.it);
    var dif = ok.filter(function (x) { return out.indexOf(x.it) < 0 && (x.it.p.k !== top.p.k || x.it.p.m !== top.p.m) })[0] || ok.filter(function (x) { return out.indexOf(x.it) < 0 })[0];
    if (dif) out.push(dif.it);
    return out;
  }

  function show(list) {
    var max = BUDGETS[ans[4]][2];
    var h = head(100, "Tus regalos ideales") + "<h3>¡TENEMOS ALGUNAS IDEAS PARA VOS!</h3><p style='font-size:14px;color:#445;margin:0 0 6px'>Por lo que nos contaste, encontramos algunos regalos que pueden ser perfectos para esa persona.</p>";
    if (!list.length) h += "<p style='font-size:14px'>No encontramos opciones dentro de ese presupuesto en este momento. Probá con otro rango o escribinos y te ayudamos.</p>";
    list.forEach(function (it) {
      h += '<a class="amg-r" href="' + it.u + '"><img src="' + it.img + '" alt="" loading="lazy"><div><b>' + it.n + "</b><span>" + fmt(it.price) + " · " + fmt(it.price * 0.75) + " con transferencia</span><em>Ver producto →</em></div></a>";
    });
    if (ans[2] === "simple" && list.some(function (it) { return it.p.m === "madera" })) h += '<p style="font-size:13px;color:#445;margin:10px 0 0">Cuidado básico de los mates de madera: después de usarlo, vaciá la yerba, enjuagalo con agua y dejalo secar boca arriba, sin sol directo.</p>';
    else if (ans[3] === "perso" || list.some(function (it) { return it.p.s.indexOf("perso") > -1 })) h += '<p style="font-size:13px;color:#445;margin:10px 0 0">Podés grabarlo con su nombre o una frase. Elegí la opción "Con grabado" en el producto.</p>';
    if (max >= 25000) h += '<a class="amg-r" href="/gift-cards/gift-card-argentimate"><div><b>¿Seguís con dudas? Regalá una gift card</b><span>Desde $25.000. Elige la persona que la recibe.</span><em>Ver gift card →</em></div></a>';
    h += '<a class="amg-cta" href="https://wa.me/543415964302?text=' + encodeURIComponent("Hola! Usé el asesor de regalos y quiero consultar por un regalo") + '" target="_blank" rel="noopener">Consultar por WhatsApp</a>';
    h += '<button class="amg-op" style="text-align:center;margin-top:8px" id="amg-again">Volver a empezar</button>';
    m.innerHTML = h; m.scrollTop = 0;
    m.querySelector(".amg-x").onclick = close; m.querySelector("#amg-again").onclick = function () { ans = []; step(0) };
  }

  function close() { o.style.display = "none" }
  b.onclick = function () { ans = []; step(0); o.style.display = "flex" };
  o.onclick = function (e) { if (e.target === o) close() };
})();

/* Argentimate - video de Empresas 2027: reemplaza el anterior en la home y en /regalos-empresariales */
(function () {
  var B = "https://cdn.jsdelivr.net/gh/ARGENTIMTAE/SELLOS-ARGENTIMATE@7ac1d1c050/tienda/empresas-2027", n = 0;
  function sw() {
    document.querySelectorAll('video').forEach(function (v) {
      if (v.dataset.am27) return;
      var s = v.querySelector("source"), u = (v.getAttribute("src") || "") + (s ? s.getAttribute("src") : "");
      if (u.indexOf("emp-hero") < 0) return;
      v.dataset.am27 = 1; v.poster = B + ".jpg"; if (s) s.remove(); v.muted = true; v.src = B + ".mp4"; v.load();
      var p = v.play(); if (p && p.catch) p.catch(function () {});
    });
  }
  sw(); var t = setInterval(function () { sw(); if (++n > 40) clearInterval(t); }, 250);
})();

/* Argentimate - Buscador de regalos de Navidad (botón flotante + quiz de 3 preguntas) */
(function () {
  if (window.__amGift) return; window.__amGift = 1;
  var P = [
    { n: "Regalito: Yerba Canarias Serena + Yerbero", p: 14625, t: ["amigo", "cualquiera"], u: "/yerbas-premium/regalito-navidad-yerba-canarias-serena-500g-yerbero-barril", i: "9df995f01ee630dccda30957f9a241d7ac877aead8253bd020860342a35e47c0314294.jpg" },
    { n: "Mate de Acero Negro + Bombilla Pico de Loro", p: 17100, t: ["practico", "cualquiera", "amigo"], u: "/mates/acero/combo-navidad-mate-de-acero-negro-bombilla-pico-de-loro-15cm", i: "62391317dcc314848bc3bd8e701c3f903fdaf337f01f8801b8e015e1f1870a1b314294.jpg" },
    { n: "Criollo de Calabaza + Bombilla Chata", p: 21900, t: ["clasico", "abuelos"], u: "/mates/criollos/combo-navidad-mate-criollo-de-calabaza-bombilla-chata", i: "7612c48976c68f2f1b25c25d63cb138505677460dd2d59ee299a3f2d4900056a314294.jpg" },
    { n: "Imperial de Guayubira + Bombilla Dorada", p: 23602, t: ["clasico", "pareja", "papa"], u: "/mates/madera/combo-navidad-imperial-de-guayubira-bombilla-pico-de-loro-dorada", i: "9343ce99c27cfe4d19d735f02dabdd06c79f2fe617a553ee93074cafae55757d314294.jpg" },
    { n: "Kit Acero + Bombilla + Yerbero + Yerba", p: 31725, t: ["practico", "cualquiera", "pareja"], u: "/combos-y-sets/kit-navidad-mate-de-acero-bombilla-yerbero-barril-yerba-canarias", i: "181d94d6dd2be0d9d62a9f04dbaf167affcced88e504a82383d7efd259b5da2c314294.jpg" },
    { n: "Torpedo de Guayubira + Bombilla Dorada + Caja", p: 32625, t: ["pareja", "elegante"], u: "/mates/madera/combo-navidad-torpedo-de-guayubira-bombilla-pdl-dorada-caja-de-regalo", i: "7e778d3dacab7bf39c9615631685980028c985b8c08ca93469d1c9a43835fce0314294.jpg" },
    { n: "Camionero Negro + Bombilla Dorada + Caja", p: 34125, t: ["papa", "elegante"], u: "/mates/calabazas/camioneros/combo-navidad-camionero-negro-bombilla-pico-de-loro-dorada-caja-de-regalo", i: "7f259c634fb2b90e13e9a5b721c3c62dfb995af6d24041414df2753f5acd4e68314294.jpg" },
    { n: "Imperial Negro + Bombillón + Caja", p: 47171, t: ["papa", "elegante", "pareja"], u: "/mates/calabazas/imperiales/combo-navidad-imperial-negro-liso-bombillon-pico-de-loro-caja-de-regalo", i: "0907fc9540d3742338a29411b624d71f10727783c50de985dad6814f0451e69d314294.jpg" },
    { n: "Imperial de su Club + Bombilla de Fútbol + Caja", p: 52723, t: ["futbol"], u: "/mates/calabazas/imperiales/combo-navidad-imperial-de-tu-club-bombilla-pdl-futbol-caja-de-regalo", i: "d67e1415fd6701c73113567b6e957c675095d530c93f677d4075eb73591cd227314294.jpg" },
    { n: "Criollo Imperial + Bombillón de Alpaca + Caja", p: 91251, t: ["premium", "papa", "elegante"], u: "/mates/criollos", i: "262e3c0d0fb7089e0b5148a1206f966f1d46722fa006ce525a637ec32c46def2314294.jpg" }
  ];
  var IMG = "https://d22fxaf9t8d39k.cloudfront.net/";
  var Q = [
    { q: "¿Para quién es el regalo?", o: [["Papá / suegro", "papa"], ["Mi pareja", "pareja"], ["Los abuelos", "abuelos"], ["Un amigo / amigo invisible", "amigo"], ["El futbolero de la familia", "futbol"]] },
    { q: "¿Qué estilo le va?", o: [["Clásico, de toda la vida", "clasico"], ["Elegante, para lucirse", "elegante"], ["Práctico, irrompible", "practico"], ["Lo mejor de lo mejor", "premium"]] },
    { q: "¿Cuánto querés gastar?", o: [["Hasta $20.000", 20000], ["Hasta $35.000", 35000], ["Hasta $55.000", 55000], ["No importa", 1e9]] }
  ];
  var css = "#amg-b{position:fixed;left:16px;bottom:18px;z-index:99998;background:#0c1b33;color:#fff;border:1px solid #c0c8d4;border-radius:40px;padding:12px 18px;font:600 14px/1 system-ui,sans-serif;box-shadow:0 6px 20px rgba(0,0,0,.25);cursor:pointer;display:flex;gap:8px;align-items:center}" +
    "#amg-b:hover{transform:translateY(-2px)}#amg-o{position:fixed;inset:0;z-index:99999;background:rgba(5,12,25,.6);display:none;align-items:center;justify-content:center;padding:16px}" +
    "#amg-m{background:#fff;color:#0c1b33;max-width:440px;width:100%;border-radius:18px;padding:24px;font-family:system-ui,sans-serif;position:relative;max-height:90vh;overflow:auto}" +
    "#amg-m h3{margin:0 0 6px;font-size:21px}#amg-m small{color:#667;letter-spacing:.08em;text-transform:uppercase;font-size:11px}" +
    ".amg-op{display:block;width:100%;text-align:left;margin:8px 0;padding:13px 15px;border:1px solid #d5dbe4;border-radius:12px;background:#f7f9fc;font-size:15px;cursor:pointer;color:#0c1b33}.amg-op:hover{border-color:#0c1b33;background:#eef2f8}" +
    ".amg-x{position:absolute;right:14px;top:10px;border:0;background:none;font-size:24px;cursor:pointer;color:#0c1b33}.amg-bar{height:4px;background:#e6eaf0;border-radius:4px;margin:10px 0 16px}.amg-bar i{display:block;height:4px;background:#0c1b33;border-radius:4px;transition:width .3s}" +
    ".amg-r{display:flex;gap:12px;align-items:center;border:1px solid #e1e6ee;border-radius:14px;padding:10px;margin:10px 0;text-decoration:none;color:#0c1b33}.amg-r img{width:78px;height:78px;object-fit:cover;border-radius:10px}.amg-r b{display:block;font-size:14px}.amg-r span{font-size:13px;color:#445}" +
    ".amg-cta{display:block;text-align:center;background:#0c1b33;color:#fff!important;border-radius:12px;padding:12px;margin-top:12px;text-decoration:none;font-weight:600}";
  var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
  var b = document.createElement("button"); b.id = "amg-b"; b.innerHTML = "🎁 ¿No sabés qué regalar?"; document.body.appendChild(b);
  var o = document.createElement("div"); o.id = "amg-o"; o.innerHTML = '<div id="amg-m"></div>'; document.body.appendChild(o);
  var m = o.firstChild, ans = [];
  function fmt(n) { return "$" + n.toLocaleString("es-AR") }
  function step(i) {
    if (i >= Q.length) return res();
    var q = Q[i], h = '<button class="amg-x">×</button><small>Buscador de regalos · Navidad Argenti</small><div class="amg-bar"><i style="width:' + ((i + 1) / 4 * 100) + '%"></i></div><h3>' + q.q + "</h3>";
    q.o.forEach(function (x, k) { h += '<button class="amg-op" data-k="' + k + '">' + x[0] + "</button>" });
    m.innerHTML = h;
    m.querySelectorAll(".amg-op").forEach(function (el) { el.onclick = function () { ans[i] = q.o[+el.dataset.k][1]; step(i + 1) } });
    m.querySelector(".amg-x").onclick = close;
  }
  function res() {
    var who = ans[0], sty = ans[1], max = ans[2];
    var s = P.filter(function (p) { return p.p <= max }).map(function (p) {
      var sc = (p.t.indexOf(who) > -1 ? 3 : 0) + (p.t.indexOf(sty) > -1 ? 2 : 0) + (p.t.indexOf("cualquiera") > -1 ? .5 : 0);
      return [sc, p]
    }).sort(function (a, b) { return b[0] - a[0] || b[1].p - a[1].p }).slice(0, 3);
    if (!s.length) s = [[0, P[0]], [0, P[1]]];
    var h = '<button class="amg-x">×</button><small>Tus regalos ideales</small><div class="amg-bar"><i style="width:100%"></i></div><h3>Te recomendamos 🎄</h3>';
    s.forEach(function (x) { var p = x[1]; h += '<a class="amg-r" href="' + p.u + '"><img src="' + IMG + p.i + '" alt=""><div><b>' + p.n + "</b><span>" + fmt(p.p) + " con transferencia · 3 cuotas sin interés</span></div></a>" });
    h += '<p style="font-size:13px;color:#445;margin:10px 0 0">Podés grabarlo con su nombre o una frase. Viene listo para regalar.</p>';
    h += '<a class="amg-cta" href="https://wa.me/543415964302?text=' + encodeURIComponent("Hola! Usé el buscador de regalos y quiero consultar por un combo de Navidad") + '" target="_blank">Consultar por WhatsApp</a>';
    h += '<button class="amg-op" style="text-align:center;margin-top:8px" id="amg-again">Volver a empezar</button>';
    m.innerHTML = h; m.querySelector(".amg-x").onclick = close; m.querySelector("#amg-again").onclick = function () { ans = []; step(0) };
  }
  function close() { o.style.display = "none" }
  b.onclick = function () { ans = []; step(0); o.style.display = "flex" };
  o.onclick = function (e) { if (e.target === o) close() };
})();

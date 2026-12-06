// Escena 2 · Una Navidad en familia (24 a la tarde, patio, verano)
(function(){
const {q,ease,lerp,rng}=U;

// ---------- ayudantes de dibujo ----------
function curls(cx,cy,rx,ry,n,cols,seed,rmin=18,rmax=34){
  const R=rng(seed); let s='';
  for(let i=0;i<n;i++){ const a=R()*6.283, d=Math.sqrt(R());
    const x=cx+Math.cos(a)*rx*d, y=cy+Math.sin(a)*ry*d, r=rmin+R()*(rmax-rmin);
    s+=`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(1)}" fill="${cols[i%cols.length]}"/>`; }
  return s;
}
function dots(x0,y0,w,h,n,col,r,seed){ const R=rng(seed); let s=''; for(let i=0;i<n;i++) s+=`<circle cx="${x0+R()*w}" cy="${y0+R()*h}" r="${r*(0.6+R()*0.6)}" fill="${col}"/>`; return s; }
// figura sentada vista de frente/espaldas a escala s (cabeza+torso)
function sentado(x,y,s,shirt,skin,hair,opt={}){
  const hw=opt.hairWhite?'#efebe4':hair;
  let g=`<g transform="translate(${x},${y}) scale(${s})">`;
  g+=`<path d="M-48 120 C -50 40, -30 10, 0 8 C 30 10, 50 40, 48 120 Z" fill="${shirt}"/>`;
  g+=`<rect x="-9" y="-8" width="18" height="20" fill="${skin}"/>`;
  g+=`<ellipse cx="0" cy="-30" rx="26" ry="30" fill="${skin}"/>`;
  if(opt.bun) g+=`<path d="M-26 -36 C -26 -66, 26 -66, 26 -36 C 18 -50, -18 -50, -26 -36Z" fill="${hw}"/><circle cx="0" cy="-64" r="14" fill="${hw}"/>`;
  else if(opt.curly) g+=curls(0,-46,26,16,14,[hair],x|0,7,11);
  else g+=`<path d="M-27 -30 C -30 -64, 30 -64, 27 -30 C 20 -46, -20 -46, -27 -30Z" fill="${hw}"/>`;
  if(opt.back) g+=`<ellipse cx="0" cy="-32" rx="26" ry="28" fill="${hw}"/>`;
  return g+'</g>';
}
function dePie(x,y,s,shirt,pants,skin,hair,opt={}){
  let g=`<g transform="translate(${x},${y}) scale(${s})">`;
  g+=`<path d="M-30 150 L-34 330 L-8 330 L0 175 L8 330 L34 330 L30 150 Z" fill="${pants}"/>`;
  g+=`<path d="M-50 150 C -54 60, -36 18, 0 16 C 36 18, 54 60, 50 150 Z" fill="${shirt}"/>`;
  if(opt.armUp) g+=`<path d="M44 40 C 70 20, 82 -20, 86 -60 L 74 -64 C 68 -30, 58 0, 38 22Z" fill="${skin}"/>`;
  g+=`<rect x="-9" y="-4" width="18" height="22" fill="${skin}"/><ellipse cx="0" cy="-26" rx="25" ry="29" fill="${skin}"/>`;
  g+= opt.curly? curls(0,-44,26,16,14,[hair],x|0,7,11) : `<path d="M-26 -26 C -30 -62, 30 -62, 26 -26 C 20 -44, -20 -44, -26 -26Z" fill="${hair}"/>`;
  if(opt.gift) g+=`<rect x="-30" y="70" width="60" height="48" fill="#a5432f"/><path d="M0 70 V118 M-30 94 H30" stroke="#d9b25e" stroke-width="6"/>`;
  return g+'</g>';
}

// =================== 2.1 PATIO (plano general) ===================
LIB.patio={ html:()=>`
<div class="cam" data-k="cam">
 <svg viewBox="0 0 1080 1920">
  <g filter="url(#wc)">
   <rect width="1080" height="1920" fill="url(#amberSky)"/>
   <!-- casa al fondo -->
   <rect x="-20" y="560" width="1120" height="640" fill="#f2e2c4"/>
   <rect x="-20" y="540" width="1120" height="34" fill="#c98f5e"/>
   <rect x="120" y="700" width="230" height="250" fill="#f8efdc"/><rect x="132" y="712" width="206" height="226" fill="#7e9ab3" opacity="0.55"/>
   <rect x="80" y="690" width="44" height="270" fill="#4f7a5a"/><rect x="346" y="690" width="44" height="270" fill="#4f7a5a"/>
   <rect x="690" y="760" width="190" height="440" fill="#7a4e2f"/><rect x="705" y="775" width="160" height="425" fill="#5a3820"/>
   <rect x="705" y="775" width="160" height="425" fill="#ffd690" opacity="0.35"/>
   <!-- limonero -->
   <rect x="96" y="930" width="34" height="330" fill="#7a5a3a"/>
   <g fill="#5e7d43">${curls(115,850,170,120,26,['#5e7d43','#6f8f4c','#4f6b3a'],4,40,70)}</g>
   ${dots(0,760,260,200,16,'#f2cf3f',11,8)}
   <!-- jazmín -->
   <g>${curls(990,1170,140,110,20,['#4f6b3a','#5e7d43'],5,30,55)}</g>
   ${dots(870,1080,230,180,40,'#fffaf0',6,9)}
   <!-- piso de baldosas -->
   <rect x="-20" y="1200" width="1120" height="740" fill="#c97b4b"/>
   <g stroke="#a9603a" stroke-width="3" opacity="0.6" fill="none">
     <path d="M-20 1290 H1100 M-20 1410 H1100 M-20 1560 H1100 M-20 1740 H1100"/>
     <path d="M540 1200 L540 1940 M380 1200 L240 1940 M700 1200 L840 1940 M220 1200 L-60 1940 M860 1200 L1140 1940"/>
   </g>
   <!-- pérgola -->
   <rect x="40" y="300" width="34" height="980" fill="#6e4a2c"/><rect x="1006" y="300" width="34" height="980" fill="#6e4a2c"/>
   <rect x="0" y="290" width="1080" height="30" fill="#7a5233"/>
   <g>${curls(540,250,620,90,60,['#5e7d43','#6f8f4c','#4f6b3a','#7fa058'],12,30,60)}</g>
   <!-- abuela a la sombra, en su silla -->
   <ellipse cx="190" cy="1585" rx="130" ry="24" fill="#3b210f" opacity="0.25"/>
   <rect x="110" y="1380" width="160" height="20" fill="#8a6440"/><rect x="118" y="1400" width="12" height="180" fill="#6e4a2c"/><rect x="250" y="1400" width="12" height="180" fill="#6e4a2c"/>
   <path d="M120 1400 C 110 1470, 140 1520, 190 1520 C 240 1520, 270 1470, 262 1400Z" fill="#d78b8b"/>
   ${dots(125,1400,140,110,18,'#fff2e6',5,21)}
   ${sentado(190,1290,1.55,'#d78b8b','#c98e64','#efebe4',{bun:true,hairWhite:true})}
   <!-- mesa larga en perspectiva -->
   <path d="M360 1100 L720 1100 L930 1560 L150 1560 Z" fill="url(#cloth)"/>
   <path d="M150 1560 L930 1560 L930 1600 L150 1600 Z" fill="#e2d6bf"/>
   <rect x="180" y="1600" width="16" height="120" fill="#6e4a2c"/><rect x="884" y="1600" width="16" height="120" fill="#6e4a2c"/>
   <!-- comensales (detrás de la mesa) -->
   ${sentado(395,1060,0.9,'#2f4f7f','#c98e64','#3a2a20')}
   ${sentado(500,1050,0.85,'#e0b04a','#d6a07a','#5a3a2a',{curly:true})}
   ${sentado(612,1052,0.85,'#f3ece0','#b97f58','#1e1a18')}
   ${sentado(705,1060,0.9,'#7b9f6a','#d39a72','#8a3b22',{curly:true})}
   ${sentado(300,1260,1.15,'#a5432f','#c98e64','#2b2522')}
   ${sentado(810,1270,1.15,'#4c6a8a','#d6a07a','#6b4a2a')}
   <!-- cosas sobre la mesa -->
   <ellipse cx="470" cy="1200" rx="46" ry="14" fill="#fffaf2"/><ellipse cx="610" cy="1200" rx="46" ry="14" fill="#fffaf2"/>
   <ellipse cx="430" cy="1330" rx="60" ry="18" fill="#fffaf2"/><ellipse cx="660" cy="1330" rx="60" ry="18" fill="#fffaf2"/>
   <ellipse cx="540" cy="1420" rx="110" ry="30" fill="#f6efe2"/><ellipse cx="540" cy="1416" rx="80" ry="18" fill="#e8d6a8"/>
   <path d="M505 1230 L515 1160 L565 1160 L575 1230 Z" fill="#b8bcc0"/>
   <rect x="522" y="1110" width="12" height="60" fill="#3f6b45"/><rect x="544" y="1100" width="12" height="70" fill="#3f6b45"/>
   <rect x="521" y="1104" width="14" height="12" fill="#d9b25e"/><rect x="543" y="1094" width="14" height="12" fill="#d9b25e"/>
   <!-- llegan con regalos por la puerta -->
   ${dePie(735,860,0.62,'#c0593e','#3c3a44','#d6a07a','#2b2522',{gift:true})}
   ${dePie(820,850,0.64,'#e9dcc0','#5b6b7a','#c98e64','#6b4a2a',{armUp:true})}
   <!-- pileta de lona -->
   <ellipse cx="800" cy="1740" rx="250" ry="96" fill="#d8e7ee"/>
   <ellipse cx="800" cy="1730" rx="222" ry="76" fill="#6fb3cf"/>
   <ellipse cx="760" cy="1715" rx="120" ry="30" fill="#9fd0e3" opacity="0.6"/>
  </g>
  <g data-k="kids" filter="url(#wcSoft)"></g>
  <rect width="1080" height="1920" filter="url(#paperLarge)"/><rect width="1080" height="1920" filter="url(#paper)"/>
 </svg>
 <canvas data-k="fx" width="1080" height="1920"></canvas>
</div>`,
 update(root,t,k,o){
  const kk=ease(k);
  q(root,'cam').style.transform=o.static?'':`translateX(${lerp(36,-36,kk)}px) scale(${lerp(1.04,1.08,kk)})`;
  // chicos en la pileta, chapoteando
  const b1=Math.sin(t*5)*6, b2=Math.sin(t*4.3+1)*7;
  q(root,'kids').innerHTML=
    `<g transform="translate(700,${1705+b1})"><ellipse cx="0" cy="0" rx="26" ry="30" fill="#d6a07a"/><path d="M-26 -6 C -28 -40, 28 -40, 26 -6 C 18 -22, -18 -22, -26 -6Z" fill="#3a2a20"/>
       <path d="M22 10 C 50 -10, 60 -40, ${62+Math.sin(t*6)*10} -70" stroke="#d6a07a" stroke-width="14" fill="none" stroke-linecap="round"/></g>
     <g transform="translate(880,${1712+b2})"><ellipse cx="0" cy="0" rx="24" ry="28" fill="#c98e64"/>${curls(0,-18,24,14,10,['#5a3a2a'],7,8,12)}
       <path d="M-20 10 C -50 0, -60 -30, ${-64+Math.sin(t*7)*12} -58" stroke="#c98e64" stroke-width="13" fill="none" stroke-linecap="round"/></g>
     <ellipse cx="800" cy="1748" rx="200" ry="40" fill="#6fb3cf" opacity="0.85"/>`;
  const c=q(root,'fx').getContext('2d'); c.clearRect(0,0,1080,1920);
  U.stringLights(c,t,40,360,1040,340,110,16,3);
  U.stringLights(c,t+1,40,520,1040,505,80,14,4);
  // gotas de agua
  const R=rng(5);
  for(let i=0;i<40;i++){ const ph=R(), x0=700+R()*200, sp=0.8+R()*0.6; const life=(t*sp+ph)%1;
    const x=x0+(R()-0.5)*80*life, y=1700-Math.sin(life*Math.PI)*120*(0.5+R());
    c.fillStyle=`rgba(230,246,255,${0.8*(1-life)})`; c.beginPath(); c.arc(x,y,3.5,0,6.283); c.fill(); }
  U.drawDust(c,t,null,0.5,'255,230,170',false);
 }};

// =================== 2.2 LA TÍA RIENDO ===================
LIB.tia={ html:()=>`
<div class="cam" data-k="cam">
 <div class="layer" data-k="bg">
  <svg viewBox="0 0 1080 1920">
   <g filter="url(#blurBg)">
    <rect x="-100" y="-100" width="1280" height="2120" fill="url(#amberSky)"/>
    <rect x="-100" y="300" width="1280" height="40" fill="#6e4a2c"/>
    ${curls(540,240,700,110,40,['#5e7d43','#6f8f4c','#4f6b3a'],14,40,70)}
    <rect x="-100" y="900" width="1280" height="1100" fill="#e9d2a8"/>
    <!-- pareja abrazándose al fondo -->
    <ellipse cx="860" cy="1020" rx="80" ry="180" fill="#2f4f7f"/><ellipse cx="930" cy="1040" rx="80" ry="170" fill="#d0745a"/>
    <circle cx="850" cy="820" r="52" fill="#c98e64"/><circle cx="940" cy="840" r="50" fill="#d6a07a"/>
    <rect x="760" y="1080" width="90" height="70" fill="#a5432f"/>
    <ellipse cx="160" cy="1100" rx="90" ry="200" fill="#7b9f6a"/><circle cx="160" cy="880" r="55" fill="#b97f58"/>
   </g>
  </svg>
  <canvas data-k="lights" width="1080" height="1920"></canvas>
 </div>
 <div class="layer" data-k="fig">
  <svg viewBox="0 0 1080 1920">
   <g filter="url(#wcSoft)">
    <!-- cuerpo: vestido terracota y delantal de lino -->
    <path d="M150 1920 C 170 1560, 290 1380, 400 1330 L 680 1330 C 790 1380, 910 1560, 930 1920 Z" fill="#b65a3c"/>
    <path d="M360 1360 L 720 1360 L 760 1920 L 320 1920 Z" fill="#efe2c8"/>
    <path d="M400 1335 L 380 1200 M680 1335 L 700 1200" stroke="#e2d2b2" stroke-width="22"/>
    <rect x="490" y="1180" width="100" height="120" fill="#c98a62"/>
    <!-- brazos sosteniendo la fuente -->
    <path d="M300 1430 C 250 1520, 280 1600, 360 1610 L 400 1570 C 350 1560, 340 1510, 370 1460Z" fill="#c98a62"/>
    <path d="M780 1430 C 830 1520, 800 1600, 720 1610 L 680 1570 C 730 1560, 740 1510, 710 1460Z" fill="#b57a52"/>
    <!-- fuente con vitel toné -->
    <ellipse cx="540" cy="1600" rx="300" ry="78" fill="#f7f2ea"/>
    <ellipse cx="540" cy="1592" rx="250" ry="58" fill="#efe6d6"/>
    <g fill="#e6cfa0">${[...Array(7)].map((_,i)=>`<ellipse cx="${370+i*57}" cy="${1590+(i%2)*10}" rx="46" ry="22"/>`).join('')}</g>
    <path d="M330 1585 C 420 1560, 660 1560, 750 1585 C 660 1610, 420 1610, 330 1585Z" fill="#f0e2b8" opacity="0.8"/>
    ${dots(350,1570,380,30,14,'#5f7a3a',4,3)}
    <ellipse cx="390" cy="1612" rx="34" ry="22" fill="#c98a62"/><ellipse cx="690" cy="1612" rx="34" ry="22" fill="#b57a52"/>
   </g>
  </svg>
 </div>
 <div class="layer" data-k="headL">
  <svg viewBox="0 0 1080 1920">
   <g filter="url(#wcSoft)" data-k="head">
    ${curls(540,900,250,230,46,['#8a3b22','#a14a2a','#73301c'],22,40,70)}
    <ellipse cx="540" cy="960" rx="150" ry="178" fill="url(#skinL)"/>
    ${curls(540,790,170,70,22,['#8a3b22','#a14a2a','#73301c'],23,30,50)}
    <ellipse cx="392" cy="980" rx="22" ry="40" fill="#d39a72"/><ellipse cx="688" cy="980" rx="22" ry="40" fill="#a86f4b"/>
    <circle cx="392" cy="1030" r="9" fill="#d9b25e"/><circle cx="688" cy="1030" r="9" fill="#d9b25e"/>
    <!-- ojos cerrados de risa -->
    <path d="M440 935 C 460 905, 500 905, 518 935" stroke="#4a2a1c" stroke-width="7" stroke-linecap="round" fill="none"/>
    <path d="M562 935 C 580 905, 620 905, 640 935" stroke="#4a2a1c" stroke-width="7" stroke-linecap="round" fill="none"/>
    <path d="M440 880 C 465 860, 505 862, 522 872" stroke="#6b2e1a" stroke-width="9" stroke-linecap="round" fill="none"/>
    <path d="M558 872 C 575 862, 615 860, 640 880" stroke="#6b2e1a" stroke-width="9" stroke-linecap="round" fill="none"/>
    <path d="M540 950 C 534 990, 528 1010, 532 1022 C 540 1030, 556 1030, 562 1022" stroke="#9f6a48" stroke-width="5" fill="none" stroke-linecap="round"/>
    <ellipse cx="455" cy="1000" rx="40" ry="24" fill="#e0806a" opacity="0.3"/><ellipse cx="625" cy="1000" rx="40" ry="24" fill="#e0806a" opacity="0.28"/>
    <path data-k="mouth" d="" fill="#6b2a20"/>
    <path data-k="teeth" d="" fill="#fffaf2"/>
   </g>
  </svg>
 </div>
 <svg viewBox="0 0 1080 1920" style="mix-blend-mode:screen"><ellipse cx="700" cy="700" rx="600" ry="700" fill="#ffd99a" opacity="0.22" filter="url(#blur30)"/></svg>
 <svg viewBox="0 0 1080 1920"><rect width="1080" height="1920" filter="url(#paper)"/></svg>
</div>`,
 update(root,t,k,o){
  const kk=ease(k);
  q(root,'cam').style.transform=`scale(${lerp(1.0,1.06,kk)})`;
  q(root,'bg').style.transform=`translateX(${lerp(10,-10,kk)}px)`;
  const decay=0.6+0.4*Math.max(0,1-t/3);
  const bounce=Math.abs(Math.sin(t*8.5))*9*decay;
  q(root,'fig').style.transform=`translateY(${-bounce*0.6}px)`;
  q(root,'headL').style.transform=`translateY(${88-bounce}px) rotate(${-2.5+Math.sin(t*8.5)*1.2}deg)`;
  q(root,'headL').style.transformOrigin='540px 1180px';
  const open=26+Math.abs(Math.sin(t*8.5))*14*decay;
  q(root,'mouth').setAttribute('d',`M478 1060 C 500 ${1060+open*1.6}, 580 ${1060+open*1.6}, 602 1060 Z`);
  q(root,'teeth').setAttribute('d',`M486 1062 C 510 1076, 570 1076, 594 1062 L 590 1058 L 490 1058 Z`);
  root._bk=root._bk||U.makeBokeh(41,22,[0,150,1080,900],'255,220,150');
  const c=q(root,'lights').getContext('2d'); U.drawBokeh(c,t,root._bk);
 }};

// =================== 2.3 CENTRO DE MESA + IMPERIAL NEGRO CON TERMO ===================
LIB.mesaFamilia={ html:()=>`
<div class="cam" data-k="cam">
 <div class="layer" data-k="bg">
  <svg viewBox="0 0 1080 1920"><g filter="url(#blurBg)">
   <rect x="-100" y="-100" width="1280" height="2120" fill="url(#amberSky)"/>
   <rect x="-100" y="700" width="1280" height="500" fill="#e8cfa2"/>
   <ellipse cx="200" cy="760" rx="90" ry="200" fill="#a5432f"/><circle cx="200" cy="560" r="60" fill="#c98e64"/>
   <ellipse cx="880" cy="780" rx="95" ry="210" fill="#4c6a8a"/><circle cx="880" cy="570" r="62" fill="#d6a07a"/>
   ${curls(540,200,700,140,30,['#5e7d43','#6f8f4c'],31,50,80)}
  </g></svg>
  <canvas data-k="bok" width="1080" height="1920"></canvas>
 </div>
 <div class="layer" data-k="table">
  <svg viewBox="0 0 1080 1920">
   <g filter="url(#wc)">
    <path d="M-150 1060 L1230 1060 L1300 1920 L-220 1920 Z" fill="url(#cloth)"/>
    <path d="M-150 1060 L1230 1060" stroke="#d9cbb0" stroke-width="5"/>
    <g stroke="#c9b48e" stroke-width="2" opacity="0.4"><path d="M-160 1200 H1240 M-180 1400 H1260 M-200 1650 H1280"/></g>
    <!-- balde con sidra -->
    <path d="M70 1070 L95 1330 C 140 1355, 280 1355, 325 1330 L350 1070 Z" fill="#b8bcc0"/>
    <path d="M70 1070 L95 1330 C 120 1342, 150 1348, 180 1350 L160 1070 Z" fill="#d8dcdf"/>
    <ellipse cx="210" cy="1070" rx="142" ry="30" fill="#9aa0a6"/>
    <rect x="130" y="880" width="46" height="200" rx="14" fill="#3f6b45"/><rect x="142" y="820" width="22" height="80" fill="#3f6b45"/><rect x="139" y="805" width="28" height="40" fill="#d9b25e"/>
    <rect x="232" y="900" width="46" height="180" rx="14" fill="#2f5a3a" transform="rotate(10 255 990)"/><rect x="250" y="845" width="22" height="80" fill="#2f5a3a" transform="rotate(10 255 990)"/><rect x="247" y="830" width="28" height="40" fill="#d9b25e" transform="rotate(10 255 990)"/>
    ${[...Array(9)].map((_,i)=>`<rect x="${100+i*26}" y="${1050+(i%3)*8}" width="30" height="24" rx="6" fill="#eaf4f8" opacity="0.9"/>`).join('')}
    <!-- copas con sidra -->
    <path d="M760 1000 C 760 1080, 840 1080, 840 1000 Z" fill="url(#cider)" opacity="0.9"/><rect x="796" y="1078" width="8" height="70" fill="#e9e4da"/><ellipse cx="800" cy="1150" rx="34" ry="8" fill="#e9e4da"/>
    <path d="M880 990 C 880 1070, 960 1070, 960 990 Z" fill="url(#cider)" opacity="0.9"/><rect x="916" y="1068" width="8" height="70" fill="#e9e4da"/><ellipse cx="920" cy="1140" rx="34" ry="8" fill="#e9e4da"/>
    <!-- fuente y ensalada -->
    <ellipse cx="880" cy="1420" rx="190" ry="52" fill="#f7f2ea"/><ellipse cx="880" cy="1414" rx="150" ry="36" fill="#e6cfa0"/>
    <path d="M760 1410 C 820 1395, 940 1395, 1000 1410 C 940 1428, 820 1428, 760 1410Z" fill="#f0e2b8"/>
    ${dots(780,1398,200,24,10,'#5f7a3a',4,6)}
    <ellipse cx="960" cy="1230" rx="120" ry="40" fill="#f3ecdf"/>${dots(870,1195,180,40,22,'#6f9a4a',10,12)}${dots(880,1200,160,35,9,'#c0392b',8,13)}
    <!-- vasito con jazmines -->
    <path d="M150 1500 L162 1640 L238 1640 L250 1500 Z" fill="#dfeef2" opacity="0.8"/>
    ${curls(200,1470,60,40,10,['#4f6b3a','#5e7d43'],44,14,22)}${dots(150,1430,100,70,12,'#fffaf0',8,45)}
   </g>
   <ellipse data-k="shSoft" cx="540" cy="1640" rx="330" ry="44" fill="#3b210f" opacity="0.32" filter="url(#blur14)"/>
   <rect width="1080" height="1920" filter="url(#paper)"/>
  </svg>
  <img class="producto" data-k="prod" src="../comun/img/imperial_negro_termo_1.png">
  <canvas data-k="steam" width="1080" height="1920"></canvas>
 </div>
 <!-- brazo que pasa por delante (desenfocado) -->
 <div class="layer" data-k="arm">
  <svg viewBox="0 0 1080 1920"><g filter="url(#blur14)">
   <path d="M1100 1180 C 1000 1170, 900 1160, 840 1150 C 810 1146, 800 1170, 830 1182 C 880 1200, 1000 1240, 1100 1260 Z" fill="#c98e64"/>
   <path d="M1100 1210 L1240 1200 L1240 1300 L1100 1290 Z" fill="#e0b04a"/>
  </g></svg>
 </div>
 <svg viewBox="0 0 1080 1920" style="mix-blend-mode:screen"><ellipse cx="540" cy="1100" rx="700" ry="500" fill="#ffd99a" opacity="0.14" filter="url(#blur30)"/></svg>
</div>`,
 init(root){ root._g=U.placeImg(q(root,'prod'),540,1650,800); },
 update(root,t,k,o){
  const kk=ease(k);
  q(root,'cam').style.transform=`scale(${lerp(1.0,1.05,kk)})`;
  q(root,'bg').style.transform=`translateX(${lerp(-14,14,kk)}px)`;
  q(root,'table').style.transform=`translateX(${lerp(-34,34,kk)}px)`;
  const a=U.clamp((t-0.6)/1.2,0,1); const reach=Math.sin(a*Math.PI);
  q(root,'arm').style.transform=`translateX(${lerp(300,-40,reach)}px)`;
  root._bk=root._bk||U.makeBokeh(51,22,[0,100,1080,900],'255,220,150');
  U.drawBokeh(q(root,'bok').getContext('2d'),t,root._bk);
  const g=root._g, c=q(root,'steam').getContext('2d'); c.clearRect(0,0,1080,1920);
  U.drawSteam(c,t,g.left+g.W*0.70,g.top+g.H*0.52,0.75,0.9);
 }};

// =================== 5.3 BRINDIS ===================
LIB.brindis={ html:()=>`
<div class="cam" data-k="cam">
 <svg viewBox="0 0 1080 1920"><g filter="url(#blurBg)">
   <rect x="-100" y="-100" width="1280" height="2120" fill="#eaa46c"/>
   <rect x="-100" y="900" width="1280" height="1200" fill="#f3cf98"/>
   <circle cx="180" cy="760" r="120" fill="#c98e64"/><circle cx="900" cy="700" r="130" fill="#d6a07a"/><circle cx="560" cy="560" r="110" fill="#b97f58"/>
 </g></svg>
 <canvas data-k="bok" width="1080" height="1920"></canvas>
 <div class="layer" style="transform:translateY(40px) scale(1.9);transform-origin:540px 950px">
  <svg viewBox="0 0 1080 1920"><g data-k="glasses" filter="url(#wcSoft)"></g></svg>
  <canvas data-k="fx" width="1080" height="1920"></canvas>
 </div>
 <svg viewBox="0 0 1080 1920"><rect width="1080" height="1920" filter="url(#paper)"/></svg>
</div>`,
 update(root,t,k,o){
  q(root,'cam').style.transform=`scale(${lerp(1.0,1.08,ease(k))})`;
  root._bk=root._bk||U.makeBokeh(61,26,[0,0,1080,1920],'255,224,160');
  U.drawBokeh(q(root,'bok').getContext('2d'),t,root._bk);
  const m=ease(U.clamp(k/0.6,0,1)); const bump=k>0.6? Math.sin(U.clamp((k-0.6)/0.12,0,1)*Math.PI)*-10:0;
  const G=[{x:330,y:1000,r:-22,sl:'#a5432f',sk:'#c98e64',dx:-170,dy:120},{x:750,y:990,r:20,sl:'#2f4f7f',sk:'#d6a07a',dx:170,dy:120},
           {x:440,y:930,r:-8,sl:'#e0b04a',sk:'#b97f58',dx:-90,dy:-120},{x:640,y:925,r:9,sl:'#7b9f6a',sk:'#c98e64',dx:90,dy:-120}];
  let s='';
  for(const g of G){ const x=g.x+g.dx*(1-m)+ (g.dx>0?bump:-bump)*0.5, y=g.y+g.dy*(1-m);
    s+=`<g transform="translate(${x},${y}) rotate(${g.r})">
      <path d="M-60 -170 C -66 -60, -30 0, 0 6 C 30 0, 66 -60, 60 -170 Z" fill="#fff8ec" opacity="0.35"/>
      <path d="M-56 -120 C -60 -50, -28 0, 0 4 C 28 0, 60 -50, 56 -120 Z" fill="url(#cider)" opacity="0.92"/>
      <path d="M-60 -170 C -66 -60, -30 0, 0 6" stroke="#fffaf0" stroke-width="5" fill="none" opacity="0.7"/>
      <rect x="-5" y="4" width="10" height="190" fill="#f4efe6"/>
      <path d="M-34 140 C -40 110, 40 110, 34 140 L 30 230 L -30 230 Z" fill="${g.sk}"/>
      <path d="M-46 220 L 46 220 L 60 520 L -60 520 Z" fill="${g.sl}"/>
    </g>`; }
  q(root,'glasses').innerHTML=s;
  const c=q(root,'fx').getContext('2d'); c.clearRect(0,0,1080,1920);
  const R=rng(7);
  for(const g of G){ const x=g.x+g.dx*(1-m), y=g.y+g.dy*(1-m);
    for(let i=0;i<10;i++){ const ph=R(); const life=(t*0.9+ph)%1; const bx=x+(R()-0.5)*60, by=y-10-life*110;
      c.fillStyle=`rgba(255,250,225,${0.8*(1-life)})`; c.beginPath(); c.arc(bx,by,2.6,0,6.283); c.fill(); } }
 }};
})();

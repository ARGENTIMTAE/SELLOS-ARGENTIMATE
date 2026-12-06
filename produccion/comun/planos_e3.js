// Escena 3 · Una Navidad a la distancia (Madrid, noche de invierno)
(function(){
const {q,ease,lerp,rng}=U;
function curls(cx,cy,rx,ry,n,cols,seed,rmin=18,rmax=34){
  const R=rng(seed); let s='';
  for(let i=0;i<n;i++){ const a=R()*6.283, d=Math.sqrt(R());
    s+=`<circle cx="${(cx+Math.cos(a)*rx*d).toFixed(1)}" cy="${(cy+Math.sin(a)*ry*d).toFixed(1)}" r="${(rmin+R()*(rmax-rmin)).toFixed(1)}" fill="${cols[i%cols.length]}"/>`; }
  return s;
}

// =================== 3.1 MADRID NEVANDO ===================
const WIN={x:600,y:700,w:130,h:200};
function facade(){
  let s='';
  const cols=[180,380,600,800], rows=[420,700,980,1260,1540];
  rows.forEach((y,ri)=>cols.forEach((x,ci)=>{
    const target=(x===WIN.x&&y===WIN.y);
    const dim=!target && ((ri*7+ci*3)%5===0);
    s+=`<rect x="${x-10}" y="${y-10}" width="${150}" height="${220}" fill="#3d5688"/>`;
    s+=`<rect x="${x}" y="${y}" width="130" height="200" fill="${target?'#ffcf7a':dim?'#8a6a3e':'#14234a'}"/>`;
    if(target){
      s+=`<rect x="${x}" y="${y}" width="130" height="200" fill="#fff0c8" opacity="0.5"/>`;
      s+=`<path d="M${x+40} ${y+200} C ${x+40} ${y+140}, ${x+55} ${y+125}, ${x+68} ${y+125} C ${x+82} ${y+125}, ${x+96} ${y+140}, ${x+96} ${y+200} Z" fill="#5a3a24" opacity="0.85"/>`;
      s+=`<circle cx="${x+68}" cy="${y+108}" r="17" fill="#5a3a24" opacity="0.85"/>`;
      s+=`<path d="M${x+14} ${y+200} L${x+26} ${y+160} L${x+38} ${y+200} Z" fill="#3f6b45"/>`;
    }
    s+=`<rect x="${x+62}" y="${y}" width="6" height="200" fill="#3d5688"/>`;
    // balcón de hierro con nieve
    s+=`<rect x="${x-24}" y="${y+212}" width="178" height="12" fill="#2a3550"/>`;
    s+=`<g stroke="#1a2236" stroke-width="4">${[0,1,2,3,4,5,6,7].map(i=>`<path d="M${x-18+i*23} ${y+162} V${y+212}"/>`).join('')}</g>`;
    s+=`<rect x="${x-24}" y="${y+156}" width="178" height="8" fill="#1a2236"/>`;
    s+=`<rect x="${x-26}" y="${y+150}" width="182" height="9" rx="4" fill="#eef4ff"/>`;
    s+=`<rect x="${x-26}" y="${y+206}" width="182" height="9" rx="4" fill="#e3ecfa"/>`;
  }));
  return s;
}
LIB.madrid={ html:()=>`
<div class="cam" data-k="cam" style="transform-origin:${WIN.x+65}px ${WIN.y+100}px">
 <svg viewBox="0 0 1080 1920">
  <g filter="url(#wc)">
   <rect width="1080" height="1920" fill="url(#nightSky)"/>
   <rect x="-40" y="380" width="160" height="1600" fill="#1b2a52"/><rect x="960" y="340" width="160" height="1600" fill="#1b2a52"/>
   <rect x="120" y="300" width="840" height="1640" fill="#2a3f6c"/>
   <path d="M100 300 L540 190 L980 300 Z" fill="#22355e"/><path d="M110 300 L540 196 L970 300 L960 312 L540 210 L120 312 Z" fill="#eef4ff"/>
   <rect x="120" y="300" width="840" height="20" fill="#344d80"/>
   ${facade()}
   <!-- farol -->
   <rect x="70" y="1250" width="16" height="700" fill="#141c30"/>
   <path d="M44 1200 L112 1200 L100 1270 L56 1270 Z" fill="#141c30"/><rect x="58" y="1210" width="40" height="52" fill="#ffd98a"/>
   <rect x="-40" y="1830" width="1160" height="140" fill="#dfe8f6"/>
  </g>
  <g style="mix-blend-mode:screen">
   <circle cx="78" cy="1236" r="160" fill="#ffcf7a" opacity="0.28" filter="url(#blur30)"/>
   <rect x="${WIN.x-60}" y="${WIN.y-60}" width="250" height="320" fill="#ffcf7a" opacity="0.32" filter="url(#blur30)"/>
  </g>
  <rect width="1080" height="1920" filter="url(#paperLarge)"/><rect width="1080" height="1920" filter="url(#paper)"/>
 </svg>
 <canvas data-k="snow" width="1080" height="1920"></canvas>
</div>`,
 update(root,t,k,o){
  q(root,'cam').style.transform=`scale(${lerp(1.0,1.42,ease(k))})`;
  U.drawSnow(q(root,'snow').getContext('2d'),t,1);
 }};

// =================== 3.2 MESA JUNTO A LA VENTANA + BORRAVINO ===================
LIB.mesaLucia={ html:()=>`
<div class="cam" data-k="cam">
 <div class="layer" data-k="bg">
  <svg viewBox="0 0 1080 1920">
   <g filter="url(#wc)">
    <rect width="1080" height="1920" fill="#5b3c26"/>
    <rect x="40" y="0" width="1000" height="1130" fill="#4a3626"/>
    <rect x="70" y="0" width="940" height="1100" fill="url(#nightSky)"/>
   </g>
   <g filter="url(#blurBg)">
    ${[...Array(18)].map((_,i)=>{const R=rng(70+i);return `<circle cx="${100+R()*880}" cy="${600+R()*450}" r="${10+R()*16}" fill="#ffcf7a" opacity="${0.4+R()*0.4}"/>`}).join('')}
    <rect x="70" y="950" width="940" height="160" fill="#c9d6ea" opacity="0.5"/>
   </g>
  </svg>
  <canvas data-k="snow" width="1080" height="1920" style="filter:blur(3px)"></canvas>
  <svg viewBox="0 0 1080 1920">
   <defs><linearGradient id="fogG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#e8eef8" stop-opacity="0.55"/></linearGradient></defs>
   <rect x="70" y="500" width="940" height="600" fill="url(#fogG)"/>
   ${[...Array(30)].map((_,i)=>{const R=rng(90+i);return `<ellipse cx="${90+R()*900}" cy="${700+R()*380}" rx="${3+R()*4}" ry="${5+R()*6}" fill="#ffffff" opacity="0.45"/>`}).join('')}
   <g filter="url(#wc)"><rect x="525" y="0" width="30" height="1100" fill="#4a3626"/><rect x="20" y="1090" width="1040" height="50" fill="#6b4a30"/></g>
  </svg>
 </div>
 <div class="layer" data-k="table">
  <svg viewBox="0 0 1080 1920">
   <g filter="url(#wc)">
    <path d="M-120 1135 L1200 1135 L1260 1920 L-180 1920 Z" fill="url(#tableTop)"/>
    <g stroke="#6d4224" stroke-width="3" opacity="0.4" fill="none"><path d="M-120 1220 C 300 1205, 700 1240, 1200 1215"/><path d="M-140 1420 C 300 1400, 700 1445, 1220 1410"/><path d="M-160 1700 C 380 1670, 780 1730, 1240 1680"/></g>
    <!-- taza y teléfono apoyado -->
    <path d="M800 1180 L810 1330 C 830 1360, 930 1360, 950 1330 L960 1180 Z" fill="#c9d3e0"/>
    <ellipse cx="880" cy="1180" rx="80" ry="18" fill="#b3bfcf"/>
    <g transform="rotate(-12 880 1180)"><rect x="830" y="880" width="170" height="320" rx="22" fill="#1d1f24"/><rect data-k="screen" x="842" y="895" width="146" height="290" rx="14" fill="#fff3dc"/></g>
    <!-- ramita de pino y vela -->
    <path d="M120 1260 C 200 1240, 300 1250, 380 1230" stroke="#3f6b45" stroke-width="8" fill="none"/>
    ${[...Array(14)].map((_,i)=>`<path d="M${130+i*18} ${1255-i*2} l -16 -22 M${130+i*18} ${1255-i*2} l 18 -20" stroke="#4f7a4f" stroke-width="5"/>`).join('')}
    <rect x="230" y="1100" width="56" height="150" rx="6" fill="#f3ead8"/><ellipse cx="258" cy="1250" rx="60" ry="14" fill="#c9a77d"/>
   </g>
   <g style="mix-blend-mode:screen">
    <ellipse cx="900" cy="1040" rx="230" ry="260" fill="#ffe9c0" opacity="0.35" filter="url(#blur30)"/>
    <ellipse data-k="candleGlow" cx="258" cy="1060" rx="200" ry="200" fill="#ffc870" opacity="0.4" filter="url(#blur30)"/>
    <ellipse cx="200" cy="1400" rx="520" ry="380" fill="#ffcf8a" opacity="0.22" filter="url(#blur30)"/>
   </g>
   <path data-k="flame" d="" fill="#ffd36e"/>
   <ellipse cx="520" cy="1640" rx="260" ry="40" fill="#2a1408" opacity="0.4" filter="url(#blur14)"/>
   <rect width="1080" height="1920" filter="url(#paper)"/>
  </svg>
  <img class="producto" data-k="prod" src="../comun/img/borravino_1.png">
  <canvas data-k="steam" width="1080" height="1920"></canvas>
 </div>
</div>`,
 init(root){ root._g=U.placeImg(q(root,'prod'),520,1660,660); },
 update(root,t,k,o){
  const kk=ease(k);
  q(root,'cam').style.transform=`scale(${lerp(1.0,1.05,kk)})`;
  q(root,'bg').style.transform=`translateX(${lerp(14,-14,kk)}px)`;
  q(root,'table').style.transform=`translateX(${lerp(30,-30,kk)}px)`;
  U.drawSnow(q(root,'snow').getContext('2d'),t,0.9);
  const f=Math.sin(t*13)*3+Math.sin(t*7.3)*2;
  q(root,'flame').setAttribute('d',`M258 1100 C ${244+f} 1080, ${246+f} 1050, ${258+f*1.5} ${1030+f} C ${270+f} 1050, ${272+f} 1080, 258 1100 Z`);
  q(root,'candleGlow').setAttribute('opacity',0.36+0.06*Math.sin(t*11));
  // la pantalla "suena": brillo que late
  q(root,'screen').setAttribute('fill',`hsl(40,100%,${91+3*Math.sin(t*6)}%)`);
  const g=root._g, c=q(root,'steam').getContext('2d'); c.clearRect(0,0,1080,1920);
  U.drawSteam(c,t,g.left+g.W/2,g.top+g.H*0.06,0.9,1);
 }};

// =================== 3.3 LUCÍA EN LA VIDEOLLAMADA ===================
function familiaPantalla(){ // mini escena dentro del teléfono: la familia del patio saluda
  return `<svg viewBox="0 0 300 540" style="position:absolute;inset:0;width:100%;height:100%">
   <rect width="300" height="540" fill="url(#amberSky)"/>
   ${curls(150,40,200,50,26,['#5e7d43','#6f8f4c'],3,14,26)}
   <rect x="0" y="330" width="300" height="210" fill="#c97b4b"/>
   <g data-k="fam"></g>
  </svg>`;
}
LIB.luciaLlamada={ html:()=>`
<div class="cam" data-k="cam">
 <svg viewBox="0 0 1080 1920">
  <g filter="url(#wc)">
   <rect width="1080" height="1920" fill="#c9a27a"/>
   <rect x="-40" y="100" width="470" height="1250" fill="#4a3626"/>
   <rect x="-20" y="120" width="430" height="1210" fill="url(#nightSky)"/>
   <rect x="190" y="120" width="22" height="1210" fill="#4a3626"/>
   <rect x="760" y="380" width="180" height="230" fill="#8f6640"/><rect x="776" y="396" width="148" height="198" fill="#e9dcc0"/>
  </g>
 </svg>
 <canvas data-k="snow" width="1080" height="1920" style="clip-path:inset(120px 670px 590px 0px)"></canvas>
 <svg viewBox="0 0 1080 1920">
  <g filter="url(#wcSoft)" data-k="body">
   <!-- pelo de atrás -->
   <path transform="translate(0,90)" d="M330 900 C 300 1100, 320 1300, 380 1420 L 680 1420 C 740 1300, 760 1100, 730 900 Z" fill="#3a241a"/>
   <!-- suéter tejido -->
   <path d="M110 1920 C 120 1600, 230 1420, 400 1370 L 640 1370 C 810 1420, 920 1600, 930 1920 Z" fill="url(#sweater)"/>
   <g stroke="#d5c09c" stroke-width="7" fill="none" opacity="0.75">
     <path d="M330 1440 C 320 1600, 330 1760, 320 1920"/><path d="M420 1400 C 420 1600, 420 1760, 420 1920"/>
     <path d="M620 1400 C 620 1600, 620 1760, 620 1920"/><path d="M710 1440 C 720 1600, 710 1760, 720 1920"/>
     <path d="M470 1420 q 25 30 0 60 q -25 30 0 60 q 25 30 0 60 q -25 30 0 60 q 25 30 0 60 q -25 30 0 60 q 25 30 0 60"/>
     <path d="M570 1420 q -25 30 0 60 q 25 30 0 60 q -25 30 0 60 q 25 30 0 60 q -25 30 0 60 q 25 30 0 60 q -25 30 0 60"/>
   </g>
   <path d="M420 1365 C 470 1410, 570 1410, 620 1365 L 620 1395 C 570 1440, 470 1440, 420 1395 Z" fill="#e2cfaa"/>
   <rect x="465" y="1210" width="110" height="170" fill="#b98a62"/>
  </g>
  <g filter="url(#wcSoft)" data-k="head">
   <ellipse cx="520" cy="960" rx="160" ry="195" fill="url(#skinOlive)"/>
   <!-- pelo ondulado -->
   <path d="M352 960 C 330 780, 430 700, 540 702 C 660 704, 720 790, 700 960 C 690 880, 640 800, 560 790 C 520 840, 440 860, 380 880 C 365 910, 358 935, 352 960 Z" fill="#3a241a"/>
   <path d="M352 940 C 330 1040, 350 1140, 330 1240 C 360 1200, 380 1120, 372 1000 Z" fill="#3a241a"/>
   <path d="M700 940 C 720 1040, 700 1140, 730 1240 C 700 1200, 680 1120, 688 1000 Z" fill="#2e1c14"/>
   <circle cx="366" cy="1040" r="16" stroke="#d9dde3" stroke-width="5" fill="none"/><circle cx="688" cy="1040" r="16" stroke="#c9cdd3" stroke-width="5" fill="none"/>
   <!-- cejas y ojos mirando la pantalla -->
   <path d="M425 900 C 450 885, 490 885, 505 895" stroke="#2e1c14" stroke-width="8" stroke-linecap="round" fill="none"/>
   <path d="M555 895 C 575 885, 615 885, 638 900" stroke="#2e1c14" stroke-width="8" stroke-linecap="round" fill="none"/>
   <g data-k="eyes">
    <path d="M432 950 C 450 932, 488 932, 504 952 C 486 964, 450 964, 432 950 Z" fill="#fbf6ee"/>
    <path d="M556 952 C 572 932, 610 932, 628 950 C 610 964, 574 964, 556 952 Z" fill="#fbf6ee"/>
    <circle cx="482" cy="952" r="11" fill="#3a2418"/><circle cx="606" cy="952" r="11" fill="#3a2418"/>
    <circle cx="485" cy="948" r="3.5" fill="#fff"/><circle cx="609" cy="948" r="3.5" fill="#fff"/>
    <path d="M432 950 C 450 932, 488 932, 504 952" stroke="#2e1c14" stroke-width="4" fill="none"/>
    <path d="M556 952 C 572 932, 610 932, 628 950" stroke="#2e1c14" stroke-width="4" fill="none"/>
   </g>
   <path d="M530 960 C 524 1000, 518 1020, 522 1032 C 530 1040, 546 1040, 552 1032" stroke="#8e6440" stroke-width="5" fill="none" stroke-linecap="round"/>
   <ellipse cx="445" cy="1020" rx="38" ry="22" fill="#e0806a" opacity="0.24"/><ellipse cx="610" cy="1020" rx="38" ry="22" fill="#e0806a" opacity="0.22"/>
   <path data-k="mouth" d="" fill="#7a3328"/>
   <path data-k="teeth" d="" fill="#fffaf2"/>
  </g>
 </svg>
 <!-- luz fría de la ventana + cálida de la pantalla -->
 <svg viewBox="0 0 1080 1920" style="mix-blend-mode:screen">
  <ellipse cx="200" cy="900" rx="300" ry="700" fill="#6f8fd0" opacity="0.18" filter="url(#blur30)"/>
  <ellipse data-k="screenGlow" cx="700" cy="1150" rx="380" ry="500" fill="#ffd99a" opacity="0.3" filter="url(#blur30)"/>
 </svg>
 <!-- teléfono en primer plano con la familia en pantalla -->
 <div data-k="phone" style="position:absolute;left:640px;top:1220px;width:330px;height:600px;transform:rotate(-7deg);transform-origin:50% 100%;">
  <div style="position:absolute;inset:0;background:#1d1f24;border-radius:38px;"></div>
  <div style="position:absolute;left:14px;top:16px;right:14px;bottom:16px;border-radius:26px;overflow:hidden;" class="mundo">${familiaPantalla()}</div>
 </div>
 <svg viewBox="0 0 1080 1920"><g filter="url(#wcSoft)">
  <path d="M600 1920 C 620 1800, 640 1720, 690 1700 C 720 1690, 740 1720, 730 1760 C 760 1760, 770 1800, 750 1840 L 760 1920 Z" fill="#c99a70"/>
  <path d="M955 1700 C 1000 1720, 1010 1800, 990 1920 L 930 1920 C 940 1840, 940 1760, 935 1720 Z" fill="#b98a62"/>
 </g>
 <g data-k="touch" filter="url(#wcSoft)"><path d="M300 1920 C 320 1780, 420 1640, 560 1560 C 600 1540, 640 1530, 700 1500 C 720 1492, 735 1510, 720 1524 C 690 1550, 650 1570, 620 1590 C 680 1580, 760 1560, 790 1555 C 808 1552, 812 1572, 795 1580 C 740 1600, 680 1620, 640 1640 C 560 1700, 520 1800, 500 1920 Z" fill="#c99a70"/>
  <path d="M260 1920 C 280 1800, 330 1720, 420 1680 L 520 1920 Z" fill="url(#sweater)"/></g>
 <rect width="1080" height="1920" filter="url(#paper)"/></svg>
</div>`,
 update(root,t,k,o){
  const kk=ease(k);
  q(root,'cam').style.transform=`translateY(${Math.sin(t*1.3)*3}px) scale(${lerp(1.0,1.05,kk)})`;
  U.drawSnow(q(root,'snow').getContext('2d'),t,0.9,true,false);
  const laugh=U.clamp((t-0.8)/0.6,0,1);
  const open=lerp(6,22,laugh)+Math.abs(Math.sin(t*7))*6*laugh;
  q(root,'mouth').setAttribute('d',`M470 1080 C 495 ${1080+open*1.5}, 565 ${1080+open*1.5}, 590 1080 C 565 1088, 495 1088, 470 1080 Z`);
  q(root,'teeth').setAttribute('d',laugh>0.3?`M478 1082 C 500 1092, 560 1092, 582 1082 L 578 1079 L 482 1079 Z`:'');
  q(root,'head').setAttribute('transform',`translate(0,90) rotate(${Math.sin(t*7)*1.2*laugh + lerp(0,2,kk)} 520 1200) translate(0,${-Math.abs(Math.sin(t*7))*5*laugh})`);
  q(root,'screenGlow').setAttribute('opacity',0.28+0.05*Math.sin(t*3));
  // la mano se acerca a tocar la pantalla al final
  const tch=ease(U.clamp((k-0.55)/0.35,0,1));
  q(root,'touch').setAttribute('transform',`translate(${lerp(-80,0,tch)},${lerp(520,0,tch)})`);
  // familia saludando en la pantalla
  const fam=[{x:60,c:'#d78b8b',h:'#efebe4',bun:1,sk:'#c98e64'},{x:125,c:'#b65a3c',h:'#8a3b22',cur:1,sk:'#d39a72'},{x:190,c:'#f3ece0',h:'#1e1a18',sk:'#b97f58'},{x:248,c:'#7b9f6a',h:'#5a3a2a',sk:'#c98e64',kid:1}];
  let s='';
  fam.forEach((f,i)=>{ const sc=f.kid?1.0:1.25, y=f.kid?300:260, w=Math.sin(t*6+i)*22;
    s+=`<g transform="translate(${f.x},${y}) scale(${sc})">
     <path d="M${18} 0 C 30 -30, 36 -60, ${40+w*0.6} ${-90}" stroke="${f.sk}" stroke-width="11" stroke-linecap="round" fill="none"/>
     <path d="M-32 160 C -34 50, -20 12, 0 10 C 20 12, 34 50, 32 160 Z" fill="${f.c}"/>
     <ellipse cx="0" cy="-16" rx="22" ry="26" fill="${f.sk}"/>
     ${f.bun?`<circle cx="0" cy="-46" r="11" fill="${f.h}"/><path d="M-22 -18 C -22 -46, 22 -46, 22 -18 C 14 -32, -14 -32, -22 -18Z" fill="${f.h}"/>`:
       f.cur?curls(0,-36,22,12,10,[f.h],i+5,6,9):`<path d="M-22 -16 C -24 -48, 24 -48, 22 -16 C 16 -32, -16 -32, -22 -16Z" fill="${f.h}"/>`}
     <path d="M-8 -12 q4 -4 8 0 M6 -12 q4 -4 8 0" stroke="#3a2418" stroke-width="2.4" fill="none"/>
     <path d="M-7 -1 C -3 6, 7 6, 11 -1" stroke="#6b2a20" stroke-width="2.6" fill="none"/>
    </g>`; });
  q(root,'fam').innerHTML=s;
 }};
})();

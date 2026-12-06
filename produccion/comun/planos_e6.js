// Escena 6 · Un motivo para compartir (mediodía del 25, casa de Tito)
(function(){
const {q,ease,lerp,rng}=U;
function curls(cx,cy,rx,ry,n,cols,seed,rmin=18,rmax=34){
  const R=rng(seed); let s='';
  for(let i=0;i<n;i++){ const a=R()*6.283, d=Math.sqrt(R());
    s+=`<circle cx="${(cx+Math.cos(a)*rx*d).toFixed(1)}" cy="${(cy+Math.sin(a)*ry*d).toFixed(1)}" r="${(rmin+R()*(rmax-rmin)).toFixed(1)}" fill="${cols[i%cols.length]}"/>`; }
  return s;
}

// =================== 6.1 LA PUERTA ===================
LIB.puerta={ html:()=>`
<div class="cam" data-k="cam">
 <svg viewBox="0 0 1080 1920">
  <g filter="url(#wc)">
   <rect width="1080" height="1920" fill="#b88a5e"/>
   <!-- piso de baldosas en damero, en perspectiva -->
   <path d="M-100 1500 L1180 1500 L1400 1920 L-320 1920 Z" fill="#e8d5b0"/>
   ${(()=>{let s='';for(let r=0;r<5;r++)for(let c=-6;c<7;c++){ if((r+c)%2) continue; const y0=1500+r*84, y1=y0+84; const w0=110+r*22, w1=w0+22; const x0=540+c*w0, x1=540+c*w1;
     s+=`<path d="M${x0} ${y0} L${x0+w0} ${y0} L${x1+w1} ${y1} L${x1} ${y1} Z" fill="#b5653d" opacity="0.85"/>`;}return s;})()}
   <!-- marco de la puerta -->
   <rect x="300" y="360" width="480" height="1150" fill="#6b4226"/>
  </g>
  <!-- exterior luminoso -->
  <defs><linearGradient id="outside" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff9e6"/><stop offset="1" stop-color="#ffe0a0"/></linearGradient></defs>
  <g filter="url(#wcSoft)">
   <rect x="330" y="390" width="420" height="1110" fill="url(#outside)"/>
   <g filter="url(#blurBg)">${curls(540,700,230,200,18,['#a8c27a','#c3d698'],6,40,70)}<rect x="330" y="1180" width="420" height="320" fill="#e9d9a8"/></g>
  </g>
  <!-- Tomás en el umbral, a contraluz -->
  <g data-k="tomas" filter="url(#wcSoft)">
   <path d="M480 1490 L470 1240 L612 1240 L602 1490 Z" fill="#6f8db0"/>
   <path d="M540 1300 L548 1490 L602 1490 L612 1240 Z" fill="#5c7898"/>
   <ellipse cx="500" cy="1495" rx="32" ry="10" fill="#f3f0ea"/><ellipse cx="582" cy="1495" rx="32" ry="10" fill="#f3f0ea"/>
   <path d="M456 1250 C 450 1080, 470 990, 541 980 C 612 990, 632 1080, 626 1250 Z" fill="url(#navyTee)"/>
   <rect x="526" y="930" width="30" height="56" fill="#b98a62"/>
   <ellipse cx="541" cy="880" rx="58" ry="68" fill="#c99a70"/>
   ${curls(541,830,66,40,22,['#2e1c14','#3a241a'],8,12,20)}
   <path d="M510 880 q 9 -8 18 0 M552 880 q 9 -8 18 0" stroke="#2e1c14" stroke-width="4" fill="none" stroke-linecap="round"/>
   <path d="M518 912 C 530 926, 552 926, 564 912" stroke="#6b2a20" stroke-width="4" fill="none" stroke-linecap="round"/>
   <path d="M500 905 C 505 940, 575 940, 582 905" stroke="#3a241a" stroke-width="7" fill="none" opacity="0.5"/>
   <!-- el regalo -->
   <path d="M470 1080 C 450 1120, 470 1160, 500 1160 L 520 1130 Z" fill="#c99a70"/>
   <rect x="478" y="1090" width="130" height="100" fill="url(#kraft)"/><rect x="535" y="1090" width="16" height="100" fill="#2c4f8a"/><rect x="478" y="1132" width="130" height="16" fill="#2c4f8a"/>
   <path d="M543 1090 C 520 1060, 500 1070, 508 1086 Z M543 1090 C 566 1060, 586 1070, 578 1086 Z" fill="#2c4f8a"/>
   <path d="M612 1080 C 632 1120, 612 1160, 582 1160 L 566 1130 Z" fill="#b98a62"/>
  </g>
  <g style="mix-blend-mode:screen"><rect data-k="flood" x="200" y="300" width="700" height="1400" fill="#fff0c8" opacity="0.3" filter="url(#blur30)"/>
   <polygon points="330,1500 750,1500 1080,1920 0,1920" fill="#ffe7b0" opacity="0.3" filter="url(#blur14)"/></g>
  <!-- hoja de la puerta (se abre) -->
  <g data-k="door" filter="url(#wc)"></g>
  <!-- Tito en primer plano, de espaldas/perfil -->
  <g filter="url(#wcSoft)" data-k="tito">
   <path d="M-40 1920 C -30 1600, 30 1430, 160 1380 L 300 1380 C 360 1420, 380 1600, 380 1920 Z" fill="url(#shirt)"/>
   <path d="M290 1450 C 330 1400, 360 1330, 345 1250 L 380 1240 C 400 1320, 380 1420, 320 1480 Z" fill="#c98e64"/>
   <rect x="180" y="1290" width="70" height="100" fill="#b9805a"/>
   <ellipse cx="215" cy="1210" rx="96" ry="112" fill="#c98e64"/>
   <path d="M120 1200 C 112 1110, 160 1090, 215 1090 C 275 1090, 312 1120, 304 1180 C 290 1150, 250 1140, 230 1150 C 225 1210, 220 1260, 205 1300 C 160 1300, 125 1260, 120 1200 Z" fill="#efebe4"/>
   <ellipse cx="300" cy="1225" rx="14" ry="26" fill="#b57a52"/>
   <path d="M300 1260 C 310 1280, 300 1300, 288 1302" stroke="#9f6a48" stroke-width="4" fill="none"/>
  </g>
  <rect width="1080" height="1920" filter="url(#paperLarge)"/><rect width="1080" height="1920" filter="url(#paper)"/>
 </svg>
 <canvas data-k="dust" width="1080" height="1920"></canvas>
</div>`,
 update(root,t,k,o){
  const kk=ease(k);
  q(root,'cam').style.transform=`scale(${lerp(1.0,1.07,kk)})`;
  const op=ease(U.clamp((t-0.15)/0.9,0,1));
  const w=lerp(420,70,op);
  q(root,'door').innerHTML=`<path d="M330 390 L${330+w} ${390-op*30} L${330+w} ${1500+op*30} L330 1500 Z" fill="#8a5a34"/>
    <path d="M${330+w*0.12} ${420} L${330+w*0.88} ${410-op*24} L${330+w*0.88} ${880} L${330+w*0.12} ${880}Z" fill="#7a4e2e"/>
    <path d="M${330+w*0.12} ${960} L${330+w*0.88} ${960} L${330+w*0.88} ${1460+op*20} L${330+w*0.12} ${1460}Z" fill="#7a4e2e"/>
    <circle cx="${330+w*0.85}" cy="960" r="12" fill="#d9b25e"/>`;
  q(root,'flood').setAttribute('opacity',0.1+0.35*op);
  q(root,'tomas').setAttribute('transform',`translate(0,${-op*6}) `);
  q(root,'tomas').style.opacity=U.clamp(op*1.6,0,1);
  U.drawDust(q(root,'dust').getContext('2d'),t,(x,y)=>x>200&&x<900&&y>400,1);
 }};

// =================== 6.2 MESA HERO: LOS DOS MATES ===================
LIB.mesaHero={ html:()=>`
<div class="cam" data-k="cam" style="transform-origin:720px 1250px">
 <div class="layer" data-k="bg">
  <svg viewBox="0 0 1080 1920"><g filter="url(#blurBg)">
   <rect x="-100" y="-100" width="1280" height="2120" fill="#f0d2a0"/>
   <rect x="80" y="-100" width="700" height="900" fill="#fffbef"/>
   <ellipse cx="300" cy="200" rx="200" ry="120" fill="#d7e0a8" opacity="0.6"/>
   <rect x="-100" y="880" width="1280" height="300" fill="#b9875a"/>
  </g></svg>
  <svg viewBox="0 0 1080 1920"><g data-k="people" filter="url(#blurBg)"></g></svg>
 </div>
 <div class="layer" data-k="table">
  <svg viewBox="0 0 1080 1920">
   <g filter="url(#wc)">
    <path d="M-150 1060 L1230 1060 L1300 1920 L-220 1920 Z" fill="url(#tableTop)"/>
    <g stroke="#7d4f2a" stroke-width="3" fill="none" opacity="0.4"><path d="M-150 1160 C 250 1150, 650 1175, 1230 1150"/><path d="M-170 1380 C 300 1360, 700 1405, 1250 1370"/><path d="M-190 1650 C 350 1620, 750 1680, 1270 1630"/></g>
    <!-- papel kraft abierto -->
    <path d="M120 1300 L980 1250 L1080 1820 L40 1880 Z" fill="url(#kraft)"/>
    <path d="M120 1300 L60 1180 L330 1270 Z" fill="#c4945a"/><path d="M980 1250 L1060 1140 L830 1262 Z" fill="#c4945a"/>
    <path d="M300 1290 L260 1870 M700 1272 L760 1850" stroke="#a7743f" stroke-width="3" opacity="0.5"/>
    <!-- cinta azul suelta -->
    <path d="M60 1760 C 200 1700, 260 1820, 380 1780 C 480 1745, 520 1840, 640 1820" stroke="#2c4f8a" stroke-width="26" fill="none" stroke-linecap="round"/>
    <!-- plato con pan dulce -->
    <ellipse cx="880" cy="1150" rx="150" ry="36" fill="#efe6d6"/>
    <path d="M760 1140 C 755 1060, 820 1030, 880 1030 C 940 1030, 1005 1060, 1000 1140 Z" fill="#a8622d"/>
    <circle cx="840" cy="1080" r="8" fill="#b7372b"/><circle cx="920" cy="1100" r="7" fill="#6f8a3f"/><circle cx="890" cy="1065" r="7" fill="#b7372b"/>
   </g>
   <ellipse cx="330" cy="1640" rx="200" ry="34" fill="#3b210f" opacity="0.4" filter="url(#blur14)"/>
   <ellipse cx="720" cy="1700" rx="220" ry="36" fill="#3b210f" opacity="0.4" filter="url(#blur14)"/>
   <rect width="1080" height="1920" filter="url(#paper)"/>
  </svg>
  <img class="producto" data-k="suela" src="../comun/img/imperial_suela_1.png">
  <img class="producto" data-k="torpedo" src="../comun/img/torpedo_caja_5.png">
  <canvas data-k="steam" width="1080" height="1920"></canvas>
 </div>
 <svg viewBox="0 0 1080 1920" style="mix-blend-mode:screen">
  <ellipse data-k="flare" cx="430" cy="300" rx="520" ry="520" fill="#fff0c8" opacity="0.55" filter="url(#blur30)"/>
  <polygon points="80,0 780,0 1080,1300 300,1920 -100,1200" fill="url(#beam)" opacity="0.6" filter="url(#blur14)"/>
 </svg>
 <canvas data-k="dust" width="1080" height="1920"></canvas>
</div>`,
 init(root){ root._s=U.placeImg(q(root,'suela'),330,1650,560); root._t=U.placeImg(q(root,'torpedo'),720,1712,640); },
 update(root,t,k,o){
  const kk=ease(k);
  q(root,'cam').style.transform=`scale(${lerp(1.0,1.13,kk)})`;
  q(root,'bg').style.transform=`translateX(${lerp(12,-12,kk)}px)`;
  // abuelo y nieto charlando, desenfocados al fondo
  const g1=Math.sin(t*2.2)*8, g2=Math.sin(t*1.7+1)*10;
  q(root,'people').innerHTML=`
    <path d="M140 1100 C 150 900, 220 820, 310 810 C 400 820, 460 900, 470 1100 Z" fill="#a6bfd6"/>
    <circle cx="310" cy="${720+g1*0.3}" r="78" fill="#c98e64"/><path d="M232 710 C 230 640, 390 640, 388 710 C 360 680, 260 680, 232 710Z" fill="#efebe4"/>
    <path d="M440 960 C 500 ${930+g1}, 540 ${900+g1}, 570 ${880+g1}" stroke="#c98e64" stroke-width="34" stroke-linecap="round" fill="none"/>
    <path d="M610 1100 C 620 900, 690 830, 780 820 C 870 830, 930 900, 940 1100 Z" fill="#2d4a7e"/>
    <circle cx="780" cy="${730+g2*0.2}" r="76" fill="#c99a70"/>${curls(780,680,80,40,16,['#2e1c14'],9,14,22)}
    <path d="M640 980 C 600 ${950+g2}, 560 ${930+g2}, 540 ${930+g2}" stroke="#c99a70" stroke-width="32" stroke-linecap="round" fill="none"/>`;
  q(root,'flare').setAttribute('opacity',0.5+0.08*Math.sin(t*0.9));
  const c=q(root,'steam').getContext('2d'); c.clearRect(0,0,1080,1920);
  const s=root._s, tp=root._t;
  U.drawSteam(c,t,s.left+s.W/2,s.top+s.H*0.05,0.8,0.9);
  U.drawSteam(c,t+1.7,tp.left+tp.W/2,tp.top+tp.H*0.05,0.9,1);
  U.drawDust(q(root,'dust').getContext('2d'),t,(x,y)=>y<1400,1);
 }};
})();

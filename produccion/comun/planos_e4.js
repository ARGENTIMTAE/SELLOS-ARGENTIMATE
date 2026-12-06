// Escena 4 · Una Navidad para regalar (noche, escritorio, vista cenital)
(function(){
const {q,ease,lerp,rng}=U;
function desk(){
  const R=rng(4); let grain='';
  for(let i=0;i<22;i++){ const y=R()*1920; grain+=`<path d="M-50 ${y} C 300 ${y+R()*30-15}, 700 ${y+R()*40-20}, 1130 ${y+R()*30-15}" stroke="#2e1c10" stroke-width="${2+R()*3}" fill="none" opacity="0.35"/>`; }
  return `<g filter="url(#wc)"><rect width="1080" height="1920" fill="url(#deskWood)"/>${grain}</g>`;
}
function kraftSheet(x,y,w,h,rot){
  const R=rng(8); let fib='';
  for(let i=0;i<70;i++){ const fx=x+R()*w, fy=y+R()*h; fib+=`<path d="M${fx} ${fy} l ${R()*30-15} ${R()*6-3}" stroke="#9a6a3a" stroke-width="1.6" opacity="0.5"/>`; }
  return `<g transform="rotate(${rot} ${x+w/2} ${y+h/2})" filter="url(#wc)">
    <rect x="${x+14}" y="${y+18}" width="${w}" height="${h}" fill="#1c0f06" opacity="0.35"/>
    <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#kraft)"/>${fib}
    <path d="M${x+w*0.33} ${y} L${x+w*0.36} ${y+h}" stroke="#b07a46" stroke-width="3" opacity="0.5"/>
    <path d="M${x} ${y+h*0.55} L${x+w} ${y+h*0.52}" stroke="#b07a46" stroke-width="3" opacity="0.5"/></g>`;
}
const tools=`<g filter="url(#wc)">
  <!-- rollo de cinta azul -->
  <circle cx="150" cy="300" r="96" fill="#1f3a6e"/><circle cx="150" cy="300" r="70" fill="#2c4f8a"/><circle cx="150" cy="300" r="36" fill="#d9c9a8"/>
  <path d="M240 330 C 320 360, 360 420, 330 520 C 320 560, 360 600, 420 610" stroke="#2c4f8a" stroke-width="30" fill="none"/>
  <!-- tijera -->
  <g transform="translate(900,330) rotate(35)"><circle cx="-30" cy="0" r="34" stroke="#2a2a2a" stroke-width="14" fill="none"/><circle cx="30" cy="0" r="34" stroke="#2a2a2a" stroke-width="14" fill="none"/>
   <path d="M-14 -24 L 40 -220 L 14 -24 Z" fill="#c9ccd0"/><path d="M14 -24 L -40 -220 L -14 -24 Z" fill="#b3b7bc"/></g>
  <!-- lápiz -->
  <g transform="translate(860,1580) rotate(-28)"><rect x="-150" y="-10" width="270" height="20" fill="#d9a441"/><path d="M120 -10 L160 0 L120 10 Z" fill="#e8c9a0"/><path d="M148 -3 L160 0 L148 3Z" fill="#333"/><rect x="-170" y="-10" width="22" height="20" fill="#c06a6a"/></g>
 </g>`;
function handTop(x,y,rot,flip,skin='#c98e64',sleeve=null){
  const f=flip?-1:1;
  return `<g transform="translate(${x},${y}) rotate(${rot}) scale(${f},1)">
   <path d="M-60 260 C -64 140, -50 60, -40 30 L 40 30 C 52 60, 64 140, 60 260 Z" fill="${skin}"/>
   <ellipse cx="0" cy="0" rx="62" ry="74" fill="${skin}"/>
   <rect x="-52" y="-150" width="24" height="110" rx="12" fill="${skin}"/><rect x="-22" y="-170" width="25" height="128" rx="12" fill="${skin}"/>
   <rect x="8" y="-162" width="25" height="122" rx="12" fill="${skin}"/><rect x="38" y="-130" width="22" height="96" rx="11" fill="${skin}"/>
   <path d="M-58 10 C -100 -10, -118 -50, -110 -78 C -98 -84, -86 -60, -64 -40 Z" fill="${skin}"/>
   <path d="M-40 -30 C -10 -20, 20 -20, 50 -28" stroke="#9f6a48" stroke-width="3" fill="none" opacity="0.5"/>
   ${sleeve?`<path d="M-66 230 L 66 230 L 72 420 L -72 420 Z" fill="${sleeve}"/>`:''}
  </g>`;
}
const lamp=`<rect width="1080" height="1920" fill="url(#lampPool)" style="mix-blend-mode:screen"/>`;
const shade=`<rect width="1080" height="1920" fill="#000" opacity="0.18"/>`;

// =================== 4.1 MANOS ESTIRANDO EL KRAFT ===================
LIB.kraftManos={ html:()=>`
<div class="cam" data-k="cam">
 <svg viewBox="0 0 1080 1920">${desk()}${shade}
  ${kraftSheet(160,520,760,900,3)}
  ${tools}
  <g filter="url(#wc)"><g transform="rotate(8 860 1330)"><rect x="770" y="1260" width="200" height="140" fill="#f6efe2"/></g></g>
  <g data-k="hands" filter="url(#wcSoft)"></g>
  ${lamp}<rect width="1080" height="1920" filter="url(#paper)"/>
 </svg>
</div>`,
 update(root,t,k,o){
  q(root,'cam').style.transform=`rotate(${lerp(-1.2,0.8,ease(k))}deg) scale(${lerp(1.03,1.08,ease(k))})`;
  const sp=ease(U.clamp(k*1.3,0,1)); const wob=Math.sin(t*3)*6;
  q(root,'hands').innerHTML=handTop(lerp(450,320,sp),1060+wob,lerp(-6,-18,sp),false,'#c98e64','#2d4a7e')+handTop(lerp(630,760,sp),1070-wob,lerp(6,18,sp),true,'#b57a52','#1b2f55');
 }};

// =================== 4.2 LA CAJA DE REGALO (ilustrada desde la foto) ===================
LIB.cajaRegalo={ html:()=>`
<div class="cam" data-k="cam">
 <svg viewBox="0 0 1080 1920">${desk()}${shade}${kraftSheet(110,420,860,1080,-2)}${tools}
  <ellipse cx="560" cy="1420" rx="420" ry="70" fill="#1c0f06" opacity="0.35" filter="url(#blur14)"/>
 </svg>
 <img class="producto" data-k="prod" src="../comun/img/torpedo_caja_1.png">
 <svg viewBox="0 0 1080 1920" style="opacity:0.38">${lamp}</svg>
</div>`,
 init(root){ root._g=U.placeImg(q(root,'prod'),545,1440,900); },
 update(root,t,k,o){ q(root,'cam').style.transform=`scale(${lerp(1.0,1.12,ease(k))})`; }};

// =================== 4.3 LA BOMBILLA GRABADA ===================
LIB.bombilla={ html:()=>`
<div class="cam" data-k="cam">
 <svg viewBox="0 0 1080 1920"><g filter="url(#blurBg)">
  <rect x="-100" y="-100" width="1280" height="2120" fill="#3e2716"/>
  <ellipse cx="500" cy="900" rx="700" ry="800" fill="#7a4a24"/>
  <rect x="700" y="1300" width="500" height="500" fill="#b98650" transform="rotate(20 950 1550)"/>
  <path d="M-100 300 C 200 400, 300 200, 600 300" stroke="#2c4f8a" stroke-width="50" fill="none"/>
 </g></svg>
 <canvas data-k="bok" width="1080" height="1920"></canvas>
 <div class="layer" data-k="rod" style="transform-origin:540px 960px"><img class="producto" data-k="prod" src="../comun/img/bombilla_grabada_estudio.png"></div>
 <svg viewBox="0 0 1080 1920" style="mix-blend-mode:screen"><ellipse data-k="glint" cx="540" cy="960" rx="70" ry="160" fill="#fff4d6" opacity="0.3" filter="url(#blur30)"/>
  <rect width="1080" height="1920" fill="url(#lampPool)" opacity="0.35"/></svg>
</div>`,
 init(root){ root._g=U.placeImg(q(root,'prod'),540,960+700,1400); },
 update(root,t,k,o){
  const kk=ease(k);
  q(root,'rod').style.transform=`translateY(${lerp(80,-80,kk)}px) rotate(-32deg)`;
  q(root,'cam').style.transform=`scale(${lerp(1.0,1.06,kk)})`;
  const gy=lerp(1500,420,kk), gx=540+(gy-960)*Math.tan(32*Math.PI/180);
  const gl=q(root,'glint'); gl.setAttribute('cy',gy); gl.setAttribute('cx',gx);
  root._bk=root._bk||U.makeBokeh(81,18,[0,0,1080,1920],'255,210,140');
  U.drawBokeh(q(root,'bok').getContext('2d'),t,root._bk);
 }};

// =================== 4.4 PAQUETE ENVUELTO + TARJETA ===================
LIB.paquete={ html:()=>`
<div class="cam" data-k="cam">
 <svg viewBox="0 0 1080 1920">${desk()}${shade}
  <g filter="url(#wc)">
   <g transform="rotate(-6 520 780)">
    <rect x="250" y="560" width="560" height="440" fill="#1c0f06" opacity="0.4" transform="translate(16,22)"/>
    <rect x="250" y="560" width="560" height="440" fill="url(#kraft)"/>
    <path d="M250 640 L810 640 M250 930 L810 930" stroke="#b07a46" stroke-width="3" opacity="0.4"/>
    <rect x="505" y="560" width="50" height="440" fill="#2c4f8a"/><rect x="250" y="755" width="560" height="50" fill="#2c4f8a"/>
    <path d="M530 780 C 440 680, 360 700, 380 770 C 395 820, 470 810, 530 780 Z" fill="#2c4f8a" stroke="#1f3a6e" stroke-width="6"/>
    <path d="M530 780 C 620 680, 700 700, 680 770 C 665 820, 590 810, 530 780 Z" fill="#2c4f8a" stroke="#1f3a6e" stroke-width="6"/>
    <path d="M520 790 C 490 860, 460 900, 440 940 M540 790 C 570 860, 600 900, 630 935" stroke="#2c4f8a" stroke-width="26" stroke-linecap="round" fill="none"/>
    <circle cx="530" cy="782" r="26" fill="#1f3a6e"/>
   </g>
   <g transform="rotate(7 700 1330)"><rect x="470" y="1180" width="470" height="300" fill="#1c0f06" opacity="0.35" transform="translate(12,16)"/><rect x="470" y="1180" width="470" height="300" fill="#f7f0e2"/>
    <rect x="490" y="1200" width="430" height="260" fill="none" stroke="#c9a45c" stroke-width="3"/></g>
  </g>
  <g transform="rotate(7 700 1330)">
   <defs><clipPath id="revealClip"><rect data-k="clip" x="500" y="1200" width="0" height="260"/></clipPath></defs>
   <g clip-path="url(#revealClip)" font-family="Caveat" fill="#1d2f55">
    <text x="520" y="1300" font-size="74">Para la próxima</text>
    <text x="520" y="1385" font-size="74">ronda.</text>
    <text x="800" y="1440" font-size="64">T.</text>
   </g>
  </g>
  <g data-k="hand" filter="url(#wcSoft)"></g>
  ${lamp}<rect width="1080" height="1920" filter="url(#paper)"/>
 </svg>
</div>`,
 update(root,t,k,o){
  q(root,'cam').style.transform=`scale(${lerp(1.0,1.06,ease(k))})`;
  const r=U.clamp(k/0.8,0,1); const w=lerp(0,430,r);
  q(root,'clip').setAttribute('width',w);
  // mano con lápiz siguiendo la escritura
  const line=r<0.55?0:(r<0.85?1:2); const yy=[1290,1375,1430][line];
  const xx=520+ (line===0? r/0.55*360 : line===1? (r-0.55)/0.3*160 : 280+ (r-0.85)/0.15*40);
  const p=rotPt(xx,yy,700,1330,7);
  q(root,'hand').innerHTML=`<g transform="translate(${p[0]+40},${p[1]+40}) rotate(-20)">
    <rect x="-8" y="-170" width="16" height="190" fill="#d9a441" transform="rotate(-25)"/>
    <path d="M-40 -40 C -60 20, -40 120, 20 200 L 160 380 L 260 300 L 120 120 C 90 40, 40 -20, -10 -50 Z" fill="#c98e64"/>
    <path d="M160 380 L260 300 L360 460 L240 540 Z" fill="#2d4a7e"/></g>`;
 }};
function rotPt(x,y,cx,cy,deg){ const a=deg*Math.PI/180, dx=x-cx, dy=y-cy; return [cx+dx*Math.cos(a)-dy*Math.sin(a), cy+dx*Math.sin(a)+dy*Math.cos(a)]; }
})();

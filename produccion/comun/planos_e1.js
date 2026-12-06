// Planos de la escena 1 (arte en planos_e1_html.js)
(function(){
const {q,ease,lerp}=U;
function inBeam(x,y){ const t=(y-330)/1590; const l=lerp(110,760,t), r=lerp(520,1080,t)+200; return y>330&&x>l&&x<r; }
LIB.cocina={ html:HTML_E1.cocina,
  update(root,t,k,o){
    const kk=o.static?0:k;
    q(root,'c1').style.transform=`translate(${lerp(0,-20,kk)}px,${lerp(0,10,kk)}px) scale(${lerp(1.0,1.07,ease(kk))})`;
    q(root,'curtain1').setAttribute('d',U.curtainPath(t,100,320,560,110));
    q(root,'beam1').setAttribute('opacity',0.85+0.15*Math.sin(t*0.7));
    const c=q(root,'p1').getContext('2d'); U.drawDust(c,t,inBeam,1);
    U.drawSteam(c,t+(o.steamT||0),1052,920,o.steamScale||0.55,o.steamFull?1:ease((t-0.6)/1.5));
  }};
LIB.mesaSuela={ html:HTML_E1.mesaSuela,
  init(root){ const m=q(root,'mate2'); root._g=U.placeImg(m,560,1620,654); },
  update(root,t,k,o){
    const kk=ease(k);
    q(root,'c2').style.transform=`scale(${lerp(1.0,1.045,kk)})`;
    q(root,'bg2').style.transform=`translateX(${lerp(18,-18,kk)}px)`;
    q(root,'table2').style.transform=`translateX(${lerp(42,-42,kk)}px)`;
    U.leaves(q(root,'leaves2'),t,420,1420,620,26,5,1.6);
    root._bk=root._bk||U.makeBokeh(17,16,[0,80,1080,1000]);
    U.drawBokeh(q(root,'bokeh2').getContext('2d'),t,root._bk);
    const c=q(root,'steam2').getContext('2d'); c.clearRect(0,0,1080,1920);
    U.drawSteam(c,t,560,root._g.top+30,1.0,1);
    U.drawSteam(c,t+3,190,1190,0.45,0.8);
  }};
LIB.titoRetrato={ html:HTML_E1.titoRetrato,
  update(root,t,k,o){
    const kk=ease(k);
    q(root,'c3').style.transform=`translate(0px,${Math.sin(t*1.4)*3}px) scale(${lerp(1.02,1.05,kk)})`;
    q(root,'head3').setAttribute('transform',`translate(0,105) rotate(${lerp(0,-2.2,kk)} 560 1150)`);
    const s=lerp(6,20,kk);
    q(root,'mouth3').setAttribute('d',`M500 1075 C 530 ${1075+s}, 590 ${1075+s}, 620 1075`);
    q(root,'faceLight').setAttribute('opacity',0.16+0.05*Math.sin(t*1.1));
    q(root,'curtain3').setAttribute('d',U.curtainPath(t+1,-40,120,1060,150));
    U.leaves(q(root,'leaves3'),t,520,900,700,18,8,2.4);
    U.drawDust(q(root,'p3').getContext('2d'),t+11,(x,y)=>x<760,0.9);
  }};
})();

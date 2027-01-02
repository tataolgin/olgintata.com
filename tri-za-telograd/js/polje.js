/* „Три за Телоград”: оно што стоји на самој табли од тринаесте вожње: мрежа Зидара, врата и ток.
   Мрежа и врата су 3D слике (alat/3d/set3.py), ток се црта овде. Исти цртежи служе и табли и картицама. */
(function(){
  'use strict';
  const TK=window.TK,stegni=(v,a,b)=>Math.max(a,Math.min(b,v));
  // мрежа преко целог поља; sk: величина док се појављује, a: провидност
  function mreza(g,c,dpr,x,y,sk,a){
    const w=c*.99*(sk==null?1:sk),im=TK.okvir('mreza',0,c*.99*dpr,false);if(!im||w<1)return;
    g.save();g.globalAlpha*=a==null?1:a;g.drawImage(im,x-w/2,y-w/2,w,w);g.restore();
  }
  // попуњено поље: глатка плочица боје кости, да се види где је посао готов
  function popunjeno(g,c,x,y,a){
    const v=c*.9,r=c*.2;g.save();g.globalAlpha*=a==null?1:a;g.beginPath();g.moveTo(x-v/2+r,y-v/2);
    g.arcTo(x+v/2,y-v/2,x+v/2,y+v/2,r);g.arcTo(x+v/2,y+v/2,x-v/2,y+v/2,r);g.arcTo(x-v/2,y+v/2,x-v/2,y-v/2,r);g.arcTo(x-v/2,y-v/2,x+v/2,y-v/2,r);g.closePath();
    const b=g.createLinearGradient(0,y-v/2,0,y+v/2);b.addColorStop(0,'rgba(255,214,140,.5)');b.addColorStop(1,'rgba(226,160,80,.4)');g.fillStyle=b;g.fill();g.restore();
  }
  // врата: otv 0 затворена, 1 сасвим отворена (крила се окрену око спољних ивица и нестану)
  function vrata(g,c,dpr,x,y,sk,otv,a){
    const w=c*1.15*(sk==null?1:sk),im=TK.okvir('vrata',0,c*1.15*dpr,false);if(!im||w<1)return;
    g.save();g.globalAlpha*=(a==null?1:a)*(otv>.6?1-(otv-.6)/.4:1);
    if(!otv)g.drawImage(im,x-w/2,y-w/2,w,w);
    else{const s=Math.max(.02,Math.cos(otv*1.45)),p=im.width/2,h=w*(1+otv*.12),rub=w*.41;
      g.drawImage(im,0,0,p,im.height,x-rub-(w/2-rub)*s,y-h/2,w/2*s,h);
      g.drawImage(im,p,0,p,im.height,x+rub+(w/2-rub)*s-w/2*s,y-h/2,w/2*s,h);}
    g.restore();
  }
  // ток: црвена река испод реда од x0 до x1; faza: колико је поља већ прошло (за покрет стрелица)
  function tok(g,x0,x1,y,c,smer,t,a){
    const h=c*.94,r=c*.24;g.save();g.globalAlpha*=a==null?1:a;
    g.beginPath();g.moveTo(x0+r,y-h/2);g.arcTo(x1,y-h/2,x1,y+h/2,r);g.arcTo(x1,y+h/2,x0,y+h/2,r);g.arcTo(x0,y+h/2,x0,y-h/2,r);g.arcTo(x0,y-h/2,x1,y-h/2,r);g.closePath();
    const b=g.createLinearGradient(0,y-h/2,0,y+h/2);b.addColorStop(0,'#8e1733');b.addColorStop(.5,'#c42a46');b.addColorStop(1,'#7c1230');g.fillStyle=b;g.fill();
    g.strokeStyle='rgba(255,170,170,.75)';g.lineWidth=Math.max(1,c*.03);g.stroke();g.clip();
    // таласи и стрелице које путују; виде се између сличица
    const p=((t*.00042)%1+1)%1;g.lineCap='round';g.lineJoin='round';
    for(let k=-1;k<=Math.round((x1-x0)/c)+1;k++){
      const x=x0+(k+(smer>0?p:1-p))*c;
      g.strokeStyle='rgba(255,226,214,.95)';g.lineWidth=c*.075;const q=c*.1*smer;
      for(const dy of [-.36,.36]){g.beginPath();g.moveTo(x-q,y+dy*c-c*.07);g.lineTo(x+q*.6,y+dy*c);g.lineTo(x-q,y+dy*c+c*.07);g.stroke();}
    }
    g.restore();
  }
  // стрелица на ивици табле: куда ред плови
  function strela(g,x,y,c,smer,t){
    const d=c*.07*Math.sin(t*.005)*smer,r=c*.2;g.save();g.translate(x+d,y);g.fillStyle='#ff5d72';g.strokeStyle='#fff';g.lineWidth=Math.max(1.5,c*.05);g.lineJoin='round';
    g.beginPath();g.moveTo(-r*.55*smer,-r);g.lineTo(r*.75*smer,0);g.lineTo(-r*.55*smer,r);g.closePath();g.fill();g.stroke();g.restore();
  }
  /* Мехурић Мехова. Иза сличице је светло поље, а испред ње прстен од онолико делова колико има потеза до удаха:
     сваки потез засветли један део, а кад је цео прстен пун, следећи потез је удах. d: {svakih, sat, t0, tT, uT} */
  const TAU=Math.PI*2;
  function mehur(g,c,x,y,ispred,d,sad,t){
    const pj=d.t0?stegni((sad-d.t0)/420,0,1):1,uz=d.uT?stegni((sad-d.uT)/560,0,1):1,puno=uz<1?d.svakih:d.svakih-d.sat,spreman=uz>=1&&d.sat===1,pu=spreman?.5+.5*Math.sin(t*.008):0;
    if(pj<=0)return;g.save();g.globalAlpha*=pj;
    if(!ispred){
      const v=c*.94,r=c*.3,u=puno/d.svakih;g.beginPath();g.moveTo(x-v/2+r,y-v/2);g.arcTo(x+v/2,y-v/2,x+v/2,y+v/2,r);g.arcTo(x+v/2,y+v/2,x-v/2,y+v/2,r);g.arcTo(x-v/2,y+v/2,x-v/2,y-v/2,r);g.arcTo(x-v/2,y-v/2,x+v/2,y-v/2,r);g.closePath();
      const b=g.createRadialGradient(x,y,c*.1,x,y,c*.6);b.addColorStop(0,'rgba(200,255,250,'+(.55+.35*u)+')');b.addColorStop(1,'rgba(24,178,186,'+(.7+.2*u+.1*pu)+')');g.fillStyle=b;g.fill();g.restore();return;
    }
    const R=c*.475*(.7+.3*pj)*(1+.035*pu),korak=TAU/d.svakih,raz=.16;g.lineCap='round';
    for(let k=0;k<d.svakih;k++){const a=-Math.PI/2+k*korak+raz,b=a+korak-2*raz,pun=k<puno,nov=pun&&k===puno-1&&d.tT&&sad-d.tT<260?1+Math.sin((sad-d.tT)/260*Math.PI)*.9:1;
      g.beginPath();g.arc(x,y,R,a,b);g.strokeStyle='rgba(4,40,70,.75)';g.lineWidth=c*.105*nov;g.stroke();
      g.beginPath();g.arc(x,y,R,a,b);g.strokeStyle=pun?'#a8fff4':'rgba(175,240,242,.85)';g.lineWidth=c*(pun?.075:.042)*nov;g.stroke();}
    g.fillStyle='rgba(255,255,255,.9)';g.beginPath();g.ellipse(x-R*.68,y-R*.68,c*.065,c*.04,-.78,0,TAU);g.fill();
    if(uz<1){const q=uz;g.globalAlpha*=1-q;g.strokeStyle='#d8fff8';g.lineWidth=c*.08*(1-q)+1;g.beginPath();g.arc(x,y,c*(.45+.35*q),0,TAU);g.stroke();}
    g.restore();
  }
  // Пакет: светла стаза од њега до дна колоне, и мала стрелица на сваком излазу.
  function staza(g,x,y0,y1,c,t){
    if(y1-y0<c*.1)return;g.save();g.globalCompositeOperation='lighter';const b=g.createLinearGradient(0,y0,0,y1);b.addColorStop(0,'rgba(255,205,120,0)');b.addColorStop(.25,'rgba(255,190,80,.30)');b.addColorStop(1,'rgba(255,190,80,.44)');
    g.fillStyle=b;g.fillRect(x-c*.46,y0,c*.92,y1-y0);g.restore();
  }
  function izlaz(g,x,y,c,t){
    const r=c*.13,d=c*.035*Math.sin(t*.005);g.save();g.translate(x,y+d);g.fillStyle='#ffc45e';g.strokeStyle='#4a2608';g.lineWidth=Math.max(1.2,c*.035);g.lineJoin='round';
    g.beginPath();g.moveTo(-r*1.25,-r*.7);g.lineTo(r*1.25,-r*.7);g.lineTo(0,r*.8);g.closePath();g.stroke();g.fill();g.restore();
  }
  window.TP={mreza,popunjeno,vrata,tok,strela,mehur,staza,izlaz,stegni};
})();

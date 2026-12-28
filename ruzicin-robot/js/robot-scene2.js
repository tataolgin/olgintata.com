// Сцене за нове нивое: Лимунада, Жмурке, Заливање, Спремање собе. Лопта и Излет су у robot-scene3.js.
// Исти договор као у robot-scene.js: радња црта оно што су правила израчунала (поље v), а uskladi() поставља слику по стању света.
(()=>{
  const C=Crtezi,{P,O,S,K,E,R,G,L,niz}=C;
  const LEP='stroke-linecap="round"';
  // Луче: млаз од тачке до тачке, расте па нестане.
  const luk=(a,b,h)=>`M${a[0]},${a[1]} Q${(a[0]+b[0])/2},${Math.min(a[1],b[1])-h} ${b[0]},${b[1]}`;
  async function mlaz(sloj,a,b,{boja='#7cc8ec',w=9,h=60,ms=700,zvuk='pljus',tackice=false}={}){
    sloj.innerHTML=(tackice?'':S(luk(a,b,h),L,w+4,'pathLength="1" stroke-dasharray="0 2"'))+S(luk(a,b,h),boja,w,`pathLength="1" stroke-dasharray="0 2"`);const e=[...sloj.children];let z=false;
    await Film.traj(ms,(k,t)=>{const kraj=Math.min(1,t*2.2),poc=Math.max(0,t*2.2-1.2);e.forEach(x=>x.setAttribute('stroke-dasharray',`0 ${poc.toFixed(3)} ${Math.max(0,kraj-poc).toFixed(3)} 2`));if(!z&&kraj>=1){z=true;Zvuk(zvuk);}},Film.RAVNO);
    sloj.innerHTML='';
  }
  // Ствар лети у луку од a до b.
  async function leti(sloj,html,a,b,{h=90,ms=460,r=0,s1=1,s2=1}={}){
    const g=document.createElementNS(C.NS,'g');g.innerHTML=html;sloj.append(g);
    await Film.traj(ms,(k,t)=>g.setAttribute('transform',`translate(${(a[0]+(b[0]-a[0])*t).toFixed(1)} ${(a[1]+(b[1]-a[1])*t-4*h*t*(1-t)).toFixed(1)}) rotate(${(r*t).toFixed(0)}) scale(${(s1+(s2-s1)*t).toFixed(2)})`),Film.RAVNO);
    g.remove();
  }
  function prsni(sloj,html,n,x,y,rx,vy){ // комадићи на све стране
    const g=document.createElementNS(C.NS,'g');sloj.append(g);g.innerHTML=niz(n,()=>`<g>${html}</g>`);const e=[...g.children];
    Film.traj(750,(k,t)=>{e.forEach((q,i)=>{const vx=(i/(n-1)-.5)*2*rx,v=-vy*(.6+.4*((i*7)%5)/4);q.setAttribute('transform',`translate(${(x+vx*t).toFixed(1)} ${(y+v*t+330*t*t).toFixed(1)}) rotate(${(i*47+t*200).toFixed(0)})`);});g.setAttribute('opacity',t>.7?((1-t)/.3).toFixed(2):1);},Film.RAVNO).then(()=>g.remove()).catch(()=>{});
  }
  const kap=E(0,0,4,7,'#7cc8ec',2);
  // Двориште: небо, брда, трава. Шире је од сцене, да на високом екрану позадина не заврши.
  const nebo=(id,x1,x2,a='#7cc8f2',b='#e3f6fb')=>`<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs>${R(x1,-1000,x2-x1,922,0,a)}${R(x1,-80,x2-x1,480,0,`url(#${id})`)}`;
  const oblak=(x,y,s=1)=>G(`translate(${x} ${y}) scale(${s})`,P('M0,30 q10,-34 44,-24 q22,-30 54,-6 q34,-4 30,30Z','#fff','opacity=".9"'));
  const brda=(x1,x2)=>{const w=x2-x1;return P(`M${x1},330 Q${x1+w*.2},240 ${x1+w*.42},306 Q${x1+w*.68},232 ${x2},300 L${x2},440 L${x1},440Z`,'#a9d98a')+P(`M${x1},366 Q${x1+w*.3},316 ${x1+w*.55},358 Q${x1+w*.8},318 ${x2},360 L${x2},440 L${x1},440Z`,'#8cc873');};
  const ograda=(x1,x2,y=322)=>{const n=Math.floor((x2-x1)/58);return niz(n,i=>R(x1+i*58,y,40,92,4,'#fff7e6',2.4)+P(`M${x1+i*58},${y+4} l20,-20 l20,20Z`,'#fff7e6',`stroke="${L}" stroke-width="2.4"`))+R(x1-20,y+24,x2-x1+10,10,3,'#fff7e6',2.4)+R(x1-20,y+64,x2-x1+10,10,3,'#fff7e6',2.4);};
  const trava=(x1,x2,y=414)=>R(x1,y,x2-x1,200,0,'#6fb558')+P(`M${x1},${y} `+niz(Math.floor((x2-x1)/20),()=>'l10,-9 l10,9 ')+'Z','#6fb558');
  const cvetic=(x,y,b='#fff')=>S(`M${x},${y} v-13`,'#3f8a3a',3)+niz(4,a=>E(x,y-21,3.6,6,b,0,`transform="rotate(${a*90} ${x} ${y-16})"`))+K(x,y-16,3.4,'#ffcc33');
  const zz=(x,y,s=1)=>C.T(x,y,'З',26*s,'#fff',`stroke="${L}" stroke-width="5" paint-order="stroke"`);

  /* ---------- Лимунада ---------- */
  function limunada(kutija){
    const poz=Pozornica(kutija,{sirina:900});poz.sloj(RobotScene.zidKuhinje);
    const T=C.Tata(true),dete=poz.sloj();poz.svg.append(T.g);poz.sloj(RobotScene.stoKuhinje);
    const stvari=poz.sloj(),rad=poz.sloj(),kodMase=poz.sloj();poz.svg.append(T.g2);const ispred=poz.sloj();
    const m=Pokret(T,poz),p=T.poza,Y=466,STO=350,X={casa:84,voda:176,limun:300,rad:430,secer:566,kasicica:668,masa:792};
    ['nogaL','nogaLl','nogaD','nogaDl','rubL','rubD','stL','stD','senka'].forEach(k=>T.d[k].style.display='none');
    poz.glava(()=>[p.x,p.y-392+p.kuk]);let s=null,lice='osmeh',ruke='cekaju',pogled=null;
    const crtajMasu=(i=lice,r=ruke)=>{lice=i;ruke=r;dete.innerHTML=G('translate(806 232)',C.dete('masa',i,r)+(s&&s.sneg?O('M-46,-22 Q-52,-54 -24,-58 Q-8,-78 12,-62 Q46,-64 46,-24 Q30,-36 12,-30 Q-10,-40 -22,-28 Q-36,-34 -46,-22Z','#fff',3)+niz(9,q=>K(-50+q*13,50+q*37%60,3,'#fff',1.4)):''));};
    const zdela=(bez)=>(bez?'':G('translate(8 -22) rotate(16) scale(.7)',C.kasika()))+C.cinija;
    function crtajSto(st,bez={}){
      const i=x=>st.sto.includes(x);
      stvari.innerHTML=G(`translate(42 ${STO})`,C.casa())+(st.casa||bez.casa?'':G(`translate(${X.casa} ${STO+4})`,C.casa()))+(bez.voda?'':G(`translate(${X.voda} ${STO})`,C.bokal(st.voda!==0)))+G(`translate(${X.limun} ${STO})`,C.tanjirLimuna)+(bez.secer?'':G(`translate(${X.secer} ${STO})`,C.vreca()))+G(`translate(${X.kasicica} ${STO})`,zdela(bez.kasicica));
      rad.innerHTML=(i('voda')?O('M330,352 q-20,-16 20,-18 q40,-12 80,-2 q50,-12 90,3 q36,4 22,18 q-10,10 -40,8 q-20,8 -60,2 q-50,10 -72,-3 q-30,2 -40,-8Z','#8fd0f0',2.6)+S('M368,344 q40,-7 84,0','#d9f3fc',4)+niz(4,q=>O(`M${352+q*52},360 q-5,${28+q%2*18} 2,${36+q%2*20} q7,${-10} 3,${-36-q%2*20}Z`,'#8fd0f0',2)):'')+
        (i('limun')?niz(6,q=>E(376+q*19,344+q*7%11,7-q%3,3.4,'#f7d73a',1.6)):'')+(i('secer')?G(`translate(${X.rad} ${STO+6})`,C.planina(.94)):'')+
        (i('kasicica')?G(`translate(478 ${STO+3})`,O('M-15,0 Q-8,-12 0,-13 Q9,-12 16,0Z','#fff',2.2))+niz(5,q=>G(`translate(${508+q*24} ${STO+4+q%2*4}) scale(-1 1)`,C.mrav(q%2?'':R(-3,-3,5,5,1,'#fff',1.2)))):'')+
        (st.casa==='sto'&&!bez.rad?G(`translate(${X.rad} ${STO+4})`,C.casa(st.u))+(st.u.includes('secer')?O(`M392,356 q14,-14 26,-6 M442,350 q18,-10 30,6 Z`,'#fff',2.2)+(st.u.includes('voda')?niz(3,q=>S(`M${410+q*20},300 q${-8+q*6},26 ${-6+q*4},50`,'#8fd0f0',5)):''):''):'');
      kodMase.innerHTML=st.casa==='masa'?G(`translate(${X.masa} ${STO+8})`,C.casa(st.u)):'';
    }
    function uskladi(st){s=st;pogled=null;T.d.dodatak.innerHTML=st.oko?G('translate(-28 -34) rotate(-150) scale(.9)',C.limun):'';crtajSto(st);crtajMasu();}
    async function idi(x){if(Math.abs(p.x-x)>14)await m.hod(x,{v:.44,korak:70});}
    const ruka=(x,y,ms=230,o={})=>m.ka(Object.assign({hrx:x-p.x,hry:y-Y,gled:.7,gledy:.5},o),ms);
    const nagni=(el,a,b,ms=260)=>Film.traj(ms,k=>el.setAttribute('transform',`rotate(${(a+(b-a)*k).toFixed(1)})`));
    const radnje={
      async casa(){await idi(X.casa+30);await ruka(X.casa,STO-30,240,{gled:-.6,kuk:14});Zvuk('uzmi');crtajSto(s,{casa:1});T.drzi('D',G('translate(0 32)',C.casa()));await ruka(X.casa+60,STO-120);
        await idi(X.rad-60);await ruka(X.rad,STO-28,240,{kuk:14});Zvuk('spusti');T.drzi('D','');},
      async limun(k){await idi(X.limun-40);await ruka(X.limun,STO-28,240,{kuk:14});Zvuk('uzmi');T.drzi('D',G('translate(0 14)','<g>'+C.limun+'</g>'));await ruka(X.limun+20,STO-130);
        const da=k.v==='masa',cx=da?620:X.rad;await idi(cx-60);pogled=da?680:null;await ruka(cx,da?215:240,240,{hlx:cx-p.x-20,hly:(da?215:240)-Y});const e=T.d.predmetD.querySelector('g g')||T.d.predmetD.firstChild.firstChild;
        for(let q=0;q<3;q++){Zvuk('mazi');await Film.traj(120,t=>e.setAttribute('transform',`scale(${(1-.25*t).toFixed(2)} ${(1+.12*t).toFixed(2)})`));
          if(k.v==='oko'){await mlaz(ispred,[cx,244],[p.x-24,Y-286],{boja:'#f7d73a',w:5,h:20,ms:300,zvuk:'tup'});if(q===0){p.kapci=1;T.crtaj();}}
          else if(da)await mlaz(ispred,[cx+6,226],[X.masa,STO-50],{boja:'#f7d73a',w:5,h:70,ms:380,zvuk:'pop'});
          else await mlaz(ispred,[cx,252],[cx,STO-14],{boja:'#f7d73a',w:5,h:0,ms:300,zvuk:'tup'});
          e.setAttribute('transform','');}
        T.drzi('D','');if(k.v==='oko'){await m.ka({hlx:-26,hrx:20,hly:-268,hry:-262},160);await m.protresi(520,5);p.kapci=0;}await m.mir(200);},
      async voda(k){await idi(X.voda-70);await ruka(X.voda-52,STO-46,240,{kuk:14});Zvuk('uzmi');crtajSto(s,{voda:1});T.drzi('D','<g>'+G('translate(52 45) scale(-1 1)',C.bokal())+'</g>');await ruka(X.voda-20,STO-150);
        const da=k.v==='masa',cx=da?640:X.rad;await idi(cx-141);pogled=da?680:null;const e=T.d.predmetD.firstChild;await ruka(cx-101,206);await nagni(e,0,45);
        if(k.v==='sto')T.drzi('L','');
        await mlaz(ispred,[cx,244],da?[X.masa,STO-50]:[cx,k.v==='sto'?STO+2:STO-34],{h:da?90:0,w:12,ms:da?900:620});if(k.v==='sto'||k.v==='preko'){crtajSto(k.stanje,{voda:1});prsni(ispred,kap,9,cx,STO-10,100,170);await mlaz(ispred,[cx,244],[cx,STO],{h:0,w:14,ms:620});}
        if(da)crtajMasu('cudo');await nagni(e,45,0,180);await ruka(cx-60,170,160);await idi(X.voda-70);Zvuk('spusti');T.drzi('D','');uskladi(k.stanje);await m.mir(180);},
      async secer(k){await idi(X.secer);await m.ka({hlx:-34,hrx:34,hly:STO-50-Y,hry:STO-50-Y,kuk:16,gledy:.8},240);Zvuk('uzmi');crtajSto(s,{secer:1});T.drzi('T','<g>'+G('translate(0 48)',C.vreca())+'</g>');const e=T.d.teret.firstChild;await m.ka({hly:190-Y,hry:190-Y,kuk:0,gledy:0},220);
        const da=k.v==='masa',cx=da?640:X.rad;await idi(cx);await m.ka({hly:(da?215:206)-Y,hry:(da?215:206)-Y,gledy:.6},180);await nagni(e,0,da?120:180,300);
        const mrvice={boja:'#fff',w:da?16:18,h:da?90:0,ms:900,zvuk:'mazi'};
        if(da){await mlaz(ispred,[cx+50,190],[806,190],mrvice);prsni(ispred,K(0,0,3.4,'#fff',1.4),14,806,190,90,160);}else{const c=mlaz(ispred,[cx,262],[cx,STO],Object.assign(mrvice,{ms:1300}));await Film.cekaj(420);crtajSto(k.stanje,{secer:1});rad.setAttribute('transform-origin',`${cx} ${STO}`);await Film.traj(520,q=>rad.setAttribute('transform',`translate(${cx} ${STO}) scale(1 ${(.4+.6*q).toFixed(2)}) translate(${-cx} ${-STO})`));rad.removeAttribute('transform');await c;}
        T.drzi('T',G('rotate(180) translate(0 48)',C.vreca(true)));for(let q=0;q<2;q++){Zvuk('tup');await m.ka({hly:176-Y,hry:176-Y},80);await m.ka({hly:200-Y,hry:200-Y},80);}
        T.drzi('T','');uskladi(k.stanje);if(da)crtajMasu('cudo');await m.mir(200);},
      async kasicica(k){await idi(X.kasicica-50);await ruka(X.kasicica+8,STO-46,240,{kuk:12});Zvuk('uzmi');crtajSto(s,{kasicica:1});T.drzi('D','<g>'+G('rotate(100) scale(.8)',C.kasika()+E(0,-68,8,9,'#fff',2))+'</g>');await ruka(X.kasicica,STO-130);
        const cx=k.v==='masa'?X.masa:X.rad;await idi(cx-90);await ruka(cx-56,STO-104);await nagni(T.d.predmetD.firstChild,0,60);Zvuk('mazi');prsni(ispred,R(-2,-2,4,4,1,'#fff',1.2),7,cx,STO-90,16,20);await Film.cekaj(260);T.drzi('D','');uskladi(k.stanje);
        if(k.v==='sto'){const g=rad;Zvuk('korak');await Film.cekaj(120);Zvuk('korak');}await m.mir(180);},
      async daj(k){
        if(k.v==='ruka'){await idi(660);crtajMasu('pita','lampaL');await ruka(746,288,260,{gled:1});Zvuk('uzmi');for(let q=0;q<3;q++){await m.ka({hry:276-Y},100);dete.setAttribute('transform','translate(0 -3)');await m.ka({hry:300-Y},100);dete.setAttribute('transform','translate(0 2)');}dete.removeAttribute('transform');crtajMasu('smeh','lampaL');await m.mir(240);crtajMasu('smeh','cekaju');return;}
        await idi(X.rad-50);await ruka(X.rad,STO-28,240,{kuk:14});Zvuk('uzmi');crtajSto(s,{rad:1});T.drzi('D',G('translate(0 32)',C.casa(s.u)));await ruka(X.rad+20,STO-110);await idi(X.masa-100);await ruka(X.masa-6,STO-24,240);Zvuk('spusti');T.drzi('D','');uskladi(k.stanje);
        const f=k.foto,ok=RobotSvet.nivoi.limunada.uspeh(k.stanje);crtajMasu(ok?'smeh':f==='li-kiselo'?'kiselo':f==='li-prazna'?'pita':k.stanje.u.includes('secer')?'cudo':'mirno');if(ok)Zvuk('mnjam');await m.mir(220);}
    };
    function pocni(){lice='osmeh';ruke='cekaju';uskladi(RobotSvet.nivoi.limunada.svet());ispred.innerHTML='';'LDT'.split('').forEach(u=>T.drzi(u,''));T.stani({x:430,y:Y});poz.ocisti();poz.gledaj(450,true);}
    const prati=Film.stalno(()=>poz.gledaj(pogled||p.x*.6+190));pocni();
    return{poz,T,m,radnje,uskladi,pocni,async kraj(u){if(u)crtajMasu('smeh');if(u)await m.slavi();else await m.ka({hlx:-80,hly:-230,gled:0},220);},ugasi(){prati();poz.ugasi();}};
  }

  /* ---------- Жмурке ---------- */
  function zmurke(kutija){
    const poz=Pozornica(kutija,{sirina:1240});
    poz.sloj(nebo('nebo-z',-500,1800)+K(820,20,44,'#ffd84d')+K(820,20,60,'#ffd84d',0,'opacity=".25"')+oblak(430,-10)+oblak(960,60,.8)+brda(-500,1800)+ograda(-490,1780)+trava(-500,1800)+[[330,470],[470,486],[620,474],[860,486],[930,462],[1180,480]].map(a=>cvetic(...a)).join(''));
    const iza=poz.sloj();poz.sloj(G('translate(1030 448) scale(1.25)',C.drvo())+G('translate(120 448) scale(1.35)',C.drvo('#5cab50')));
    poz.sloj(S('M500,440 V150 M820,440 V150',L,12)+S('M500,440 V150 M820,440 V150','#a8693f',7)+S('M500,164 Q660,190 820,164',L,3.4));
    const ves=poz.sloj(),masaP=poz.sloj(),T=C.Tata();poz.svg.append(T.g);const ispred=poz.sloj();
    const m=Pokret(T,poz),p=T.poza,Y=452;poz.glava(()=>[p.x,p.y-392+p.kuk]);let s=null,mx=430,mi='osmeh',prati2=true,pogled=null;
    const crtajVes=(bez)=>{ves.innerHTML=(bez?'':G('translate(590 172)',C.carsav('#fff',110,150)))+G('translate(722 176)',C.carsav('#ffd0dc',110,146))+[545,635,670,775].map(x=>R(x-3,162,6,16,2,'#e8a24a',1.8)).join('');};
    const crtajMasu=(x,i=mi,gde='ispred',y=0)=>{mx=x;mi=i;(gde==='iza'?iza:masaP).innerHTML=G(`translate(${x.toFixed(1)} ${(258+y).toFixed(1)})`,C.dete('masa',i,gde==='iza'?'uzTelo':'uzTelo'));(gde==='iza'?masaP:iza).innerHTML='';};
    const oci=async(zatvori,ms=240)=>{if(zatvori){await m.ka({hlx:-24,hly:-282,hrx:24,hry:-282,gled:0},ms);p.kapci=1;T.crtaj();}else{p.kapci=0;T.crtaj();await m.mir(ms);}};
    async function trci(x2,i,v=.5){const x1=mx,D=Math.abs(x2-x1),n=Math.max(1,Math.round(D/46));await Film.traj(D/v,(k,t)=>{crtajMasu(x1+(x2-x1)*k,i,'ispred',-Math.abs(Math.sin(t*n*Math.PI))*16);if(p.kapci<.5&&prati2){p.gled=Math.max(-1,Math.min(1,(mx-p.x)/200));T.crtaj();}},Film.RAVNO);}
    function uskladi(st){s=st;crtajVes(st.uhvatio==='ves');T.d.dodatak.innerHTML=st.uhvatio==='ves'?G('translate(0 -56)',O('M-66,-8 Q-40,-22 0,-20 Q44,-24 68,-6 L78,96 Q40,112 0,102 T-76,98Z','#fff',3,'opacity=".96"')+S('M-30,6 Q-26,50 -34,88 M28,4 Q24,50 34,90','#2b1650',3,'opacity=".14"')):'';
      if(st.masa==='skrivena')crtajMasu(1076,mi==='smeh'?'smeh':'levo','iza');else crtajMasu(st.masa==='nadjena'?mx:st.masa==='pola'?560:mx,mi);p.kapci=st.oci?0:1;T.crtaj();}
    const radnje={
      async zazmuri(){await oci(true);await Film.cekaj(200);},
      async broji(k){
        if(s.masa!=='skrivena'){prati2=true;const br=Film.traj(1500,null);Zvuk('korak');if(mx!==430)crtajMasu(mx,'osmeh');pogled=()=>mx-60;await trci(1000,'smeh',.55);crtajMasu(1076,'smeh','iza');await Film.cekaj(420);pogled=null;await br;}
        for(let q=0;q<4;q++){Zvuk('broj',q);await m.ka({glava:q%2?4:-4},110);}await m.ka({glava:0,gled:k.v==='viri'?1:0},100);},
      async deset(k){Zvuk('broj',7);await m.ka({glava:7},120);await m.ka({glava:0},120);if(k.v==='pola'){await trci(560,'osmeh',.5);crtajMasu(560,'cudo');}await Film.cekaj(260);},
      async otvori(k){if(k.v==='jos'){Zvuk('pop');await m.ka({oci:1.35,gled:0},260);await Film.cekaj(700);await m.ka({oci:1},200);return;}Zvuk('pop');await oci(false);await m.trepni();},
      async trazi(k){
        if(k.v==='ves'){await m.ka({hlx:30,hly:-190,hrx:92,hry:-196},220);p.kapci=1;await m.ka({nagib:5},80);
          const x1=p.x;await Film.traj(1500,(q,t)=>{p.x=x1+(560-x1)*t;const f=Math.sin(t*22);p.lx=-10+f*22;p.rx=10-f*22;p.lf=p.rf=1;p.ly=-Math.max(0,f)*14;p.ry=-Math.max(0,-f)*14;T.crtaj();},Film.RAVNO);
          Zvuk('tup');await m.ka({hlx:20,hrx:70,hly:-220,hry:-220},160);uskladi(k.stanje);crtajMasu(1076,k.stanje.masa==='skrivena'?'smeh':'levo','iza');if(k.stanje.masa!=='skrivena')crtajMasu(k.stanje.masa==='pola'?560:430,'smeh');await m.mir(240);p.kapci=1;T.crtaj();return;}
        if(k.v==='tu'){await m.hod(330);await m.ka({hrx:84,hry:-150,gled:1},180);Zvuk('ha');crtajMasu(mx,'cudo');await Film.cekaj(300);await m.mir(180);return;}
        if(k.v==='pola'){await m.hod(462);await m.ka({hrx:84,hry:-150,gled:1},180);crtajMasu(560,'pita');await Film.cekaj(300);await m.mir(180);return;}
        if(k.v==='trazi'){await m.hod(590,{v:.42});await m.ka({hrx:40,hry:-280,gled:1,nagib:6},200);ves.firstElementChild.setAttribute('opacity','.35');await Film.cekaj(420);ves.firstElementChild.removeAttribute('opacity');await m.mir(160);}
        await m.hod(900,{v:.46});await m.ka({hrx:86,hry:-170,gled:1,nagib:6},200);Zvuk('ha');crtajMasu(1010,'smeh');await Film.cekaj(260);await m.mir(160);},
      async pu(k){const x0=p.x;await m.hod(218,{v:.62,korak:80});await m.ka({hlx:-88,hly:-190,gled:-1,nagib:-6},140);Zvuk('tup');await Film.cekaj(120);
        if(k.v==='niko'){crtajMasu(1110,'cudo','iza');await Film.cekaj(300);}else if(k.v==='ves'){crtajMasu(k.stanje.masa==='skrivena'?1100:mx,'smeh',k.stanje.masa==='skrivena'?'iza':'ispred');}else if(k.v==='vec')crtajMasu(mx,'pita');else if(mx>700){crtajMasu(mx,'smeh');}
        await m.mir(200);if(k.v==='dobro'){await trci(330,'smeh',.7);}},
      async spava(){await m.ka({glava:12,nagib:4,kuk:10,hlx:-60,hly:-110,hrx:60,hry:-110},300);p.kapci=1;T.crtaj();ispred.innerHTML=R(-500,-1000,2300,1600,0,'#241a4d',0,'opacity="0"')+`<g opacity="0">${G(`translate(${p.x} 0)`,zz(70,60)+zz(100,20,1.3)+zz(138,-26,1.7))}</g>`;const[a,b]=ispred.children;
        await Film.traj(1100,k=>{a.setAttribute('opacity',(.42*k).toFixed(2));b.setAttribute('opacity',k.toFixed(2));});await Film.cekaj(300);}
    };
    function pocni(){pogled=null;mi='osmeh';crtajMasu(430);uskladi(RobotSvet.nivoi.zmurke.svet());ispred.innerHTML='';T.stani({x:290,y:Y});poz.ocisti();poz.gledaj(420,true);}
    const prati=Film.stalno(()=>poz.gledaj(pogled?pogled():p.x+130));pocni();
    return{poz,T,m,radnje,uskladi,pocni,async kraj(u){if(u)await m.slavi();},ugasi(){prati();poz.ugasi();}};
  }

  /* ---------- Заливање ---------- */
  function zalivanje(kutija){
    const poz=Pozornica(kutija,{sirina:1040});const X=[250,410,570,742,884,1130],POT=488,Y=440;
    poz.sloj(nebo('nebo-l',-500,1700)+oblak(150,-20)+oblak(620,30,.9)+brda(-500,1700)+ograda(-490,1680,300)+trava(-500,1700,392)+
      R(-500,418,1500,200,0,'#e8c088',3)+niz(5,i=>S(`M-500,${436+i*18} H1000`,'#cf9f62',2.4))+O('M1000,418 L1000,618 L1700,618 L1700,470 L1080,470 L1080,444 L1040,444 L1040,418Z','#d9ad74',3)+G('translate(64 424)',C.cesma));
    const T=C.Tata();const pozadi=poz.sloj();poz.svg.append(T.g);const bare=poz.sloj(),sud=poz.sloj(),ispred=poz.sloj(),noc=poz.sloj();
    const m=Pokret(T,poz),p=T.poza;poz.glava(()=>[p.x,p.y-392+p.kuk]);let s=null,pogled=null;
    const mesto=g=>g>4?1190:X[g]-104;
    function crtajSve(st,bez=-1){
      pozadi.innerHTML=G('translate(752 252)',C.dete('masa',st.masa>2?'cudo':st.masa?'kiselo':'osmeh','uzTelo')+(st.masa?G('translate(0 -44)',S('M0,0 V-22',L,7)+S('M0,0 V-22','#3f9a42',3.6)+niz(6,i=>E(0,-46,7,11,'#ff7aa8',2.4,`transform="rotate(${i*60} 0 -34)"`))+K(0,-34,7.5,'#ffcc33',2.4))+niz(4,i=>O(`M${-52+i*35},${20+i%2*30} q-5,9 0,12 q5,-3 0,-12Z`,'#7cc8ec',1.8)):''));
      bare.innerHTML=st.plovi.map((x,i)=>x?G(`translate(${X[i]} ${POT})`,C.bara(88)):'').join('')+(st.masa>1?G(`translate(752 ${POT-28})`,C.bara(80)):'')+(st.macka>1?G(`translate(884 ${POT})`,C.bara(70)):'');
      sud.innerHTML=st.cv.map((v,i)=>st.plovi[i]||bez===i?'':G(`translate(${X[i]} ${POT}) scale(.98)`,C.saksija(v,i))).join('')+G(`translate(884 ${POT-2})`,C.macka(st.macka>0));
    }
    const kanta=n=>T.drzi('D','<g>'+C.kanta(n)+'</g>');
    function uskladi(st){s=st;crtajSve(st);kanta(st.voda);}
    async function naMesto(g){const x=mesto(g);if(Math.abs(p.x-x)>10)await m.hod(x,{v:Math.max(.42,Math.abs(p.x-x)/900),korak:70});}
    const nagni=(a,b,ms=220)=>{const e=T.d.predmetD.firstChild;return Film.traj(ms,k=>e.setAttribute('transform',`rotate(${(a+(b-a)*k).toFixed(1)})`));};
    async function polij(g,voda,ms=620){ // нагне канту и пусти млаз, ако воде има
      await m.ka({hrx:58,hry:-150,gled:1,gledy:.6,nagib:4},180);await nagni(0,34);
      if(voda){const c=g===3?[752,214]:g===4?[886,400]:[X[g]!=null?X[g]:p.x+100,POT-70];await mlaz(ispred,[p.x+118,p.y-104],g>4?[p.x+130,POT]:c,{h:14,w:8,ms});}
      else{ispred.innerHTML=S(`M${p.x+126},${p.y-96} q14,12 10,30 M${p.x+140},${p.y-102} q18,10 18,32`,'#fff',4,'stroke-dasharray="5 8"');Zvuk('sapat');await Film.cekaj(480);ispred.innerHTML='';}
    }
    const radnje={
      async napuni(k){await m.hod(166,{v:Math.max(.42,Math.abs(p.x-166)/900),korak:70});await m.ka({hrx:-24,hry:-96,gled:-1,nagib:-6,lf:-1},200);
        await mlaz(ispred,[112,350],[p.x-20,p.y-60],{h:0,w:9,ms:560});kanta(3);if(k.v==='preko'){prsni(ispred,kap,10,p.x-20,p.y-70,80,170);await mlaz(ispred,[112,350],[p.x-20,p.y-60],{h:0,w:12,ms:700});bare.insertAdjacentHTML('beforeend',G(`translate(${p.x-14} ${POT-22})`,C.bara(64)));}
        await m.mir(180);await naMesto(k.stanje.gde);},
      async zalij(k){await polij(k.stanje.gde,k.v!=='prazno');uskladi(k.stanje);if(k.v==='obicno')Zvuk('pop');await nagni(34,0,140);await m.mir(160);},
      async zalivaj(k){const g=k.stanje.gde,st=k.stanje;await polij(g,k.v!=='prazno',900);if(k.v!=='prazno'){prsni(ispred,kap,10,g>4?p.x+120:g===3?752:X[g],POT-70,90,180);await polij(g,true,700);}
        if(k.v==='plovi'){crtajSve(st,g);const x1=X[g],e=document.createElementNS(C.NS,'g');e.innerHTML=E(0,2,64,13,'#8fd6f2',2.6)+C.saksija(2,g);ispred.append(e);await nagni(34,0,140);m.ka({hlx:-78,hly:-190,hrx:60,hry:-140,gled:1},260).catch(()=>{});
          Zvuk('pljus');await Film.traj(1700,(q,t)=>{const x=x1+(1240-x1)*q;e.setAttribute('transform',`translate(${x.toFixed(1)} ${(POT+4+Math.sin(t*22)*5+Math.max(0,x-1000)*.35).toFixed(1)}) rotate(${(Math.sin(t*18)*8).toFixed(1)})`);p.gled=x>p.x?1:-1;pogled=x-40;});pogled=null;e.remove();}
        else await nagni(34,0,140);
        uskladi(st);await m.mir(180);},
      async dalje(k){await naMesto(k.stanje.gde);if(k.v==='obicno'&&k.stanje.gde>2)await m.ka({glava:6},140);},
      async ponovi(k){Zvuk('bip');for(let q=0;q<2;q++){await m.ka({glava:-8,sx:.86},90);await m.ka({glava:8,sx:1},90);}await m.ka({glava:0},80);},
      async noc(){noc.innerHTML=`<g opacity="0">${R(-500,-1000,2200,1700,0,'#241a4d',0,'opacity=".55"')}${K(520,20,40,'#fff3b8',0)}${K(536,10,34,'#5b4f86')}${[[120,40],[260,-20],[760,0],[900,60],[420,90],[640,110]].map(a=>K(a[0],a[1],3.4,'#fff')).join('')}</g><g></g>`;const[a,b]=noc.children;await Film.traj(700,k=>a.setAttribute('opacity',k.toFixed(2)));
        if(p.x>980)await m.hod(900,{v:.6});const x0=p.x+(p.x>700?-420:420),x1=p.x+(p.x>700?-74:74),sm=p.x>700?1:-1;Zvuk('korak');
        await Film.traj(900,(k,t)=>{b.innerHTML=G(`translate(${(x0+(x1-x0)*k).toFixed(1)} ${(262-Math.abs(Math.sin(t*16))*12).toFixed(1)})`,C.dete('ruzica','osmeh','uzTelo'));});
        Zvuk('skok');await Film.traj(260,k=>{b.innerHTML=G(`translate(${x1} ${(262-84*k).toFixed(1)})`,C.dete('ruzica','smeh',sm<0?'lampaL':'lampaD'));},Film.IZLAZ);Zvuk('gotovo');p.nos=.7;T.crtaj();await Film.cekaj(260);p.nos=1;
        await Film.traj(260,k=>{b.innerHTML=G(`translate(${x1} ${(178+84*k).toFixed(1)})`,C.dete('ruzica','smeh','uzTelo'));},Film.ULAZ);await m.mir(180);}
    };
    function pocni(){pogled=null;uskladi(RobotSvet.nivoi.zalivanje.svet());ispred.innerHTML=noc.innerHTML='';T.stani({x:mesto(0),y:Y});T.d.predmetD.style.display='';poz.ocisti();poz.gledaj(330,true);}
    const prati=Film.stalno(()=>poz.gledaj(pogled||p.x+120));pocni();
    return{poz,T,m,radnje,uskladi,pocni,async kraj(u){if(u)await m.slavi();else if(p.x<1000)await m.ka({hlx:-80,hly:-230,gled:0},220);},ugasi(){prati();poz.ugasi();}};
  }

  /* ---------- Спремање собе ---------- */
  function soba(kutija){
    const poz=Pozornica(kutija,{sirina:1120});
    poz.sloj(R(-500,-1000,2200,1430,0,'#bfe3c4')+niz(38,i=>R(-500+i*58,-1000,29,1430,0,'#b1dab8'))+R(-500,424,2200,200,0,'#d9a566')+niz(4,i=>S(`M-500,${446+i*20} H1700`,'#c08a4a',2.4))+R(-500,412,2200,14,0,'#fff7e6')+
      R(400,-20,170,150,6,'#fff7e6',3)+R(412,-8,146,126,3,'#8fd0f5',2.6)+K(520,28,17,'#ffd84d')+P('M412,96 q36,-26 70,-6 q34,-20 76,4 V118 H412Z','#8cc873')+S('M485,-8 V118 M412,56 H558',L,3)+
      R(640,206,210,13,4,'#a8693f',3)+S('M668,219 v18 M822,219 v18',L,6)+G('translate(188 440)',C.krevet));
    const gom=poz.sloj(),nam=poz.sloj(),T=C.Tata();poz.svg.append(T.g);const tep=poz.sloj();poz.svg.append(T.g);const pod=poz.sloj(),ispred=poz.sloj();
    const m=Pokret(T,poz),p=T.poza,Y=452;poz.glava(()=>[p.x,p.y-392+p.kuk]);let s=null,pogled=null; // после „Склони све” камера остаје на кревету
    const X={sanduk:400,korpa:900,us:1030,polica:745},POD={igracke:[566,490],knjige:[806,492],carape:[322,492],stolica:[496,444],masa:[700,272],tepih:[656,484]},GOM={igracke:[150,386],knjige:[250,384],carape:[262,350],stolica:[126,372],masa:[206,158],tepih:[196,384]};
    const H={igracke:()=>C.igracke,knjige:()=>C.knjige,carape:()=>C.carape,stolica:()=>C.stolica,tepih:()=>C.tepih(150),masa:(i='osmeh')=>C.dete('masa',i,'uzTelo')};
    const prah=()=>[[360,470],[470,494],[610,470],[760,494],[880,476],[250,490],[960,492]].map(a=>G(`translate(${a[0]} ${a[1]}) scale(.62)`,C.oblacic)).join('');
    function crtajSve(st,bez={}){
      const na=(k,g)=>st[k]===g&&!bez[k];
      gom.innerHTML=(na('tepih','gomila')?G('translate(196 384)',C.rolna):'')+(na('stolica','gomila')?G('translate(116 360) rotate(-14)',C.stolica):'')+(na('igracke','gomila')?G('translate(150 360)',C.igracke):'')+(na('knjige','gomila')?G('translate(262 358)',C.knjige):'')+(na('carape','gomila')?G('translate(282 326)',C.carape):'')+(na('masa','gomila')?G('translate(206 184) scale(.92)',H.masa('cudo')):'');
      nam.innerHTML=G(`translate(${X.sanduk} 440)`,C.sanduk((na('igracke','sanduk')&&st.usisivac!=='sanduk'?G('translate(-14 -56) scale(.92)',C.igracke):'')+(st.usisivac==='sanduk'?G('translate(0 -44)',C.usisivac(1.35)):'')))+(na('knjige','polica')?G(`translate(${X.polica} 206)`,C.knjigeNaPolici):'')+
        G(`translate(${X.korpa} 440)`,C.korpa((na('carape','korpa')&&st.usisivac!=='korpa'?G('translate(0 -58)',C.carape):'')+(st.usisivac==='korpa'?G('translate(0 -48)',C.usisivac(1.1)):'')))+(na('stolica','pod')?G(`translate(${POD.stolica[0]} ${POD.stolica[1]})`,C.stolica):'')+(st.usisivac==='cosak'&&!bez.us?G(`translate(${X.us} 446)`,C.usisivac(st.igracke==='usisivac'?1.45:st.carape==='usisivac'?1.2:1,st.igracke==='usisivac'?'kaslje':'')):'');
      tep.innerHTML=(na('tepih','pod')?G(`translate(${POD.tepih[0]} ${POD.tepih[1]})`,C.tepih(150)):'')+(st.prasina?prah():'')+(na('masa','pod')?G(`translate(${POD.masa[0]} ${POD.masa[1]+(bez.masaY||0)})`,H.masa(bez.masaI||'osmeh')):'');
      pod.innerHTML=['carape','igracke','knjige'].filter(k=>na(k,'pod')).map(k=>G(`translate(${POD[k][0]} ${POD[k][1]})`,H[k]())).join('');
      T.d.dodatak.innerHTML=st.igracke==='glava'&&!bez.igracke?G('translate(-14 -48) scale(1.05)',C.igracke):'';
    }
    // Играчке из главе треба да вире иза ивице кутије: зато су испред ње само до ивице.
    function uskladi(st){s=st;crtajSve(st);}
    async function idi(x){pogled=null;if(Math.abs(p.x-x)>14)await m.hod(x,{v:.46,korak:72});}
    const gde=(k,st)=>st[k]==='gomila'?GOM[k]:st[k]==='sanduk'?[X.sanduk,370]:st[k]==='korpa'?[X.korpa,370]:st[k]==='polica'?[X.polica,206]:POD[k];
    async function ispale(st){Zvuk('tup');crtajSve(Object.assign({},st,{igracke:'x'}));await leti(ispred,C.igracke,[p.x-14,p.y-330],POD.igracke,{h:30,ms:420});Zvuk('bup');s=Object.assign({},s,{igracke:'pod'});crtajSve(s);await Film.cekaj(200);}
    async function pokupi(k,skok=[]){ // дођи до ствари, сагни се и подигни је
      const[x,y]=gde(k,s);await idi(x-20);await m.ka({kuk:y>400?60:14,hlx:4,hrx:40,hly:y-p.y-10,hry:y-p.y-10,gledy:1},220);Zvuk('uzmi');crtajSve(s,{[k]:1});T.drzi('T',G('scale(.95)',H[k]()));await m.ka({kuk:0,hlx:-30,hrx:36,hly:-150,hry:-150,gledy:0},220);
    }
    const pusti=async(k,x,y,st)=>{const od=[p.x,p.y-150];T.drzi('T','');await leti(ispred,H[k](),od,[x,y],{h:60,ms:300});Zvuk('spusti');uskladi(st);await m.mir(180);};
    async function saUsisivacem(st,x,y){await idi(X.us-90);await m.ka({kuk:20,hrx:80,hry:-70,hlx:40,hly:-70,gled:1},200);Zvuk('uzmi');crtajSve(s,{us:1});const k=C.usisivac(st.usisivac==='sanduk'?1.35:1.2,'kaslje');T.drzi('T',G('translate(0 24)',k));await m.ka({kuk:0,hlx:-40,hrx:40,hly:-150,hry:-150},200);await idi(x+70);T.drzi('T','');await leti(ispred,k,[p.x,p.y-126],[x,y],{h:70,ms:380});Zvuk('bup');uskladi(st);await m.mir(200);}
    const radnje={
      async sve(k){if(k.isp)await ispale(s);await idi(560);await m.ka({kuk:56,hlx:10,hrx:70,hly:-10,hry:-10,gledy:1},220);Zvuk('klizi');const st=s;pogled=340;
        const red=k.sta.slice().sort((a,b)=>['tepih','stolica','igracke','knjige','carape','masa'].indexOf(a)-['tepih','stolica','igracke','knjige','carape','masa'].indexOf(b)),bez={};
        const letovi=red.map(async(x,i)=>{await Film.cekaj(i*170);bez[x]=1;crtajSve(st,bez);Zvuk('skok');await leti(ispred,x==='masa'?H.masa('cudo'):H[x](),POD[x],GOM[x],{h:x==='masa'?150:110,ms:640,r:x==='masa'?0:x==='tepih'?0:-360});Zvuk('tup');bez[x]=0;crtajSve(Object.assign({},st,...red.filter(q=>bez[q]===0).map(q=>({[q]:'gomila'}))),bez);});
        await m.ka({kuk:0,hlx:-90,hly:-240,hrx:10,hry:-250,nagib:-12},260);await Promise.all(letovi);uskladi(k.stanje);await m.mir(200);},
      async kutija(k){if(k.v==='nema'){await m.ka({hlx:-26,hrx:26,hly:-336,hry:-336},240);await Film.cekaj(300);await m.mir(180);return;}
        if(s.igracke!=='glava')await pokupi('igracke');await m.ka({hlx:-40,hrx:40,hly:-340,hry:-340,glava:0},260);Zvuk('spusti');T.drzi('T','');uskladi(k.stanje);await m.ka({glava:5},120);await m.ka({glava:-5},140);await m.mir(180);},
      async sanduk(k){if(k.v==='usisivac'){await saUsisivacem(k.stanje,X.sanduk,390);return;}
        if(s.igracke==='glava'){await idi(X.sanduk+70);await m.ka({hlx:-40,hrx:40,hly:-334,hry:-334},220);Zvuk('uzmi');crtajSve(s,{igracke:1});await leti(ispred,C.igracke,[p.x-10,p.y-330],[X.sanduk-10,384],{h:50,ms:420});Zvuk('spusti');uskladi(k.stanje);await m.mir(180);return;}
        await pokupi('igracke');await idi(X.sanduk+80);await pusti('igracke',X.sanduk-10,384,k.stanje);},
      async knjige(k){if(k.isp)await ispale(s);await pokupi('knjige');await idi(X.polica);await m.ka({hlx:-20,hrx:20,hly:-236,hry:-236},200);T.drzi('T','');Zvuk('spusti');uskladi(Object.assign({},k.stanje));await m.mir(200);},
      async carape(k){if(k.isp)await ispale(s);if(k.v==='usisivac'){await saUsisivacem(k.stanje,X.korpa,392);return;}await pokupi('carape');await idi(X.korpa-90);await pusti('carape',X.korpa,382,k.stanje);},
      async usisaj(k){if(k.isp)await ispale(s);await idi(960);await m.ka({hrx:70,hry:-110,gled:1},180);Zvuk('uzmi');
        const st=Object.assign({},s);let stom=1,ux=X.us;T.drzi('D',G('translate(-4 0)',C.cetka));const v=document.createElementNS(C.NS,'g');ispred.append(v);const crtajU=(l='')=>{v.innerHTML=S(`M${p.x+66},${p.y-108} Q${ux-10},${p.y-150} ${ux},${470-50*stom}`,L,11)+S(`M${p.x+66},${p.y-108} Q${ux-10},${p.y-150} ${ux},${470-50*stom}`,'#8f98a8',6)+G(`translate(${ux.toFixed(1)} 478)`,C.usisivac(stom,l));};crtajSve(st,{us:1});crtajU();
        const pr=(x)=>{ // шта је четка прешла
          st.pr=x;for(const q of['knjige','igracke','carape'])if(st[q]==='pod'&&x<POD[q][0]-10){if(q==='knjige')return'knjige';st[q]='usisivac';stom=q==='igracke'?1.45:Math.max(stom,1.2);Zvuk('pop');crtajSve(st,{us:1});crtajU();}return null;};
        const doX=k.v==='zapusen'?POD.knjige[0]-10:200,x1=p.x;Zvuk('klizi');let stani=null;
        await Film.traj((x1-doX+80)/.34,(q,t)=>{if(stani)return;p.x=x1+(doX-80-x1)*t;ux=p.x+170;const f=Math.sin(t*26);p.hrx=-40+f*16;p.hry=-108;p.hlx=-30+f*10;p.hly=-116;p.lx=-14+f*16;p.rx=14-f*16;p.lf=p.rf=-1;p.gled=-1;p.gledy=.8;p.nagib=-4;T.crtaj();crtajU();stani=pr(p.x-10);},Film.RAVNO);
        if(k.v==='zapusen'){Zvuk('kvar');for(let q=0;q<3;q++){stom=1.25;crtajU('kaslje');prsni(ispred,G('scale(.5)',C.oblacic),5,ux,430,70,120);await Film.cekaj(140);stom=1;crtajU('kaslje');await Film.cekaj(160);}}
        else{st.prasina=false;crtajSve(st,{us:1});for(let q=0;q<(k.sta?2:0);q++){crtajU('kaslje');await Film.cekaj(160);}}
        v.remove();T.drzi('D','');uskladi(k.stanje);await m.mir(200);}
    };
    function pocni(){pogled=null;ispred.innerHTML='';'LDT'.split('').forEach(u=>T.drzi(u,''));uskladi(RobotSvet.nivoi.soba.svet());T.stani({x:600,y:Y});poz.ocisti();poz.gledaj(600,true);}
    const prati=Film.stalno(()=>poz.gledaj(pogled||p.x));pocni();
    return{poz,T,m,radnje,uskladi,pocni,async kraj(u){if(u)await m.slavi();else await m.ka({hlx:-80,hly:-230,gled:0},220);},ugasi(){prati();poz.ugasi();}};
  }
  Object.assign(RobotScene,{limunada,zmurke,zalivanje,soba,alat:{mlaz,leti,prsni,nebo,oblak,brda,ograda,trava,cvetic,kap}});
})();

// Сцене за Тајну и Папагаја. Исти договор као у robot-scene2.js: радња црта поље v, uskladi() поставља слику по стању света.
(()=>{
  const C=Crtezi,{P,O,S,K,E,R,G,L,T:TX,niz}=C,{leti,prsni}=RobotScene.alat,{poklonK,tortaK,orman,perje,usi,golub,megafon,nota}=Slike.stvari;
  const kolica=(x)=>G(`translate(${x.toFixed(1)} 470)`,S('M-60,-14 V-84 M60,-14 V-84',L,9)+S('M-60,-14 V-84 M60,-14 V-84','#c9d3de',4.5)+R(-76,-94,152,12,4,'#fdf8ef',3)+R(-70,-30,140,9,3,'#c9d3de',2.6)+K(-56,-6,9,'#3a3f4a',2.6)+K(56,-6,9,'#3a3f4a',2.6)+G('translate(0 -94)',tortaK(1.05)));
  // мали облачић за оно што каже Маша или мачка; реп показује на њу
  function recSvg(x,y,t,rep=0){const v=30,r=[''];t.split(' ').forEach(q=>{const p=r[r.length-1];if(p&&(p+' '+q).length>13)r.push(q);else r[r.length-1]=p?p+' '+q:q;});const w=Math.max(Math.abs(rep)*2+56,Math.max(...r.map(q=>q.length))*v*.6+34),h=r.length*v*1.08+22;
    return G(`translate(${x} ${y})`,P(`M${rep-13},-6 L${rep+13},-6 L${rep},22Z`,'#fff',`stroke="${L}" stroke-width="3"`)+R(-w/2,-h,w,h,18,'#fff',3)+P(`M${rep-10},-8 L${rep+10},-8 L${rep},14Z`,'#fff')+r.map((q,i)=>TX(0,-h+v*.98+i*v*1.08+4,q,v,L)).join(''));}

  /* ---------- Тајна ---------- */
  function tajna(kutija){
    const poz=Pozornica(kutija,{sirina:1000,najmanje:600});
    poz.sloj(R(-500,-1000,2000,1420,0,'#c9b6ea')+niz(36,i=>R(-500+i*56,-1000,28,1420,0,'#bfa9e4'))+R(-500,424,2000,200,0,'#d9a566')+niz(4,i=>S(`M-500,${446+i*20} H1500`,'#c08a4a',2.4))+R(-500,412,2000,14,0,'#fff7e6')+
      R(8,96,150,322,4,'#fff7e6',3)+R(22,110,122,308,2,'#5b3f8e',2.6)+P('M22,418 L22,300 L144,330 L144,418Z','#4a3278')+
      R(330,60,130,100,5,'#fff7e6',3)+R(341,71,108,78,3,'#a5dcf6',2.4)+P('M341,149 L341,122 Q372,96 398,122 Q422,104 449,124 L449,149Z','#8cc873')+K(424,92,10,'#ffd84d')+
      niz(7,i=>P(`M${190+i*86},-6 l24,0 l-12,26Z`,['#e5364c','#ffcc33','#2f9644','#2d63c8','#f0762a','#7a3db8','#ff7aa8'][i],`stroke="${L}" stroke-width="2.4"`))+S('M150,-14 Q480,6 820,-14',L,3.4)+E(480,476,250,20,'#7a3db8',3)+E(480,476,214,15,'#9b63d3')+E(480,476,150,9,'#ffcc33'));
    const orm=poz.sloj(),iza=poz.sloj(),T=C.Tata();poz.svg.append(T.g);const masaP=poz.sloj(),ispred=poz.sloj();
    const m=Pokret(T,poz),p=T.poza,Y=462,OX=830;poz.glava(()=>[p.x,p.y-392+p.kuk]);let s=null,mx=-80,mi='osmeh',mr='uzTelo',pogled=null;
    const masa=(x=mx,i=mi,r=mr,y=0)=>{mx=x;mi=i;mr=r;masaP.innerHTML=x<-60?'':G(`translate(${x.toFixed(1)} ${(272+y).toFixed(1)})`,C.dete('masa',i,r));};
    const ormar=(o=0,st=s,bez)=>{orm.innerHTML=G(`translate(${OX} 442)`,orman(o,st.gde==='orman'&&!bez?G('translate(0 -16)',st.zam?poklonK:G('scale(1.5)',C.lopta)):'',st.ormanZam));};
    const drzi=st=>T.drzi('T',st.gde==='ruke'&&st.kraj!=='dobro'&&st.kraj!=='neumotan'?(st.zam?G('translate(0 24)',poklonK):G('translate(0 26) scale(1.5)',C.lopta)):'');
    const NOSI={hlx:-36,hrx:36,hly:-140,hry:-140},ruke=()=>s.gde==='ruke'?NOSI:{hlx:-68,hly:-122,hrx:68,hry:-122};
    const smiri=(ms=200)=>m.ka(Object.assign({nagib:0,glava:0,gled:0,gledy:0,kuk:0},ruke()),ms);
    async function hodaj(x,v=.42){if(Math.abs(p.x-x)<12)return;if(s.gde!=='ruke'){await m.hod(x,{v});return;}
      const x1=p.x,D=Math.abs(x-x1),n=Math.max(1,Math.round(D/64)),sm=Math.sign(x-x1);await m.ka({gled:sm,lf:sm,rf:sm},100);let z=0;
      await Film.traj(D/v,(k,t)=>{p.x=x1+(x-x1)*k;const f=Math.sin(t*n*Math.PI);p.lx=-12+f*22;p.rx=12-f*22;p.ly=-Math.max(0,Math.cos(t*n*Math.PI))*12*(t<.98?1:0);p.ry=-Math.max(0,-Math.cos(t*n*Math.PI))*12*(t<.98?1:0);if(Math.floor(t*n)>z){z++;Zvuk('korak');}T.crtaj();},Film.RAVNO);await m.ka({lx:-24,rx:24,ly:0,ry:0,lf:-1,rf:1,gled:0},120);}
    async function dodji(x2,i='osmeh'){const x1=mx<-60?70:mx,D=Math.abs(x2-x1),n=Math.max(1,Math.round(D/46));await Film.traj(D/.34,(k,t)=>masa(x1+(x2-x1)*k,i,'uzTelo',-Math.abs(Math.sin(t*n*Math.PI))*14),Film.RAVNO);masa(x2,i);}
    const uho=async()=>{const d=mx<p.x?-1:1;await m.ka({nagib:d*16,glava:d*10,gled:d,hlx:s.gde==='ruke'?-36:d<0?-60:-68,hly:s.gde==='ruke'?-140:d<0?-236:-122,hrx:s.gde==='ruke'?36:d>0?60:68,hry:s.gde==='ruke'?-140:d>0?-236:-122},220);};
    function uskladi(st){s=st;ormar(0);drzi(st);if(st.masa==='tu'&&mx<-60)masa(230,'osmeh');}
    const radnje={
      async zamotaj(k){
        if(k.v==='orman'){await hodaj(OX-150);await m.ka({hrx:80,hry:-230,hlx:-60,hly:-220,gled:1},180);Zvuk('mazi');const g=document.createElementNS(C.NS,'g');ispred.append(g);
          await Film.traj(900,(q,t)=>{g.innerHTML=S(`M${OX-100},${440-270*q} q100,40 200,0`,L,30)+S(`M${OX-100},${440-270*q} q100,40 200,0`,'#58b4e8',24);p.hry=-60-200*q;T.crtaj();});g.remove();Zvuk('vezi');s=k.stanje;ormar();prsni(ispred,R(-4,-4,8,8,1,'#7cc8ec',1.6),9,OX,240,110,170);await m.ka({hlx:-84,hly:-240,hrx:84,hry:-240,gled:0},200);await smiri();return;}
        if(k.v==='prst')await dodji(p.x-104,'smeh');
        Zvuk('mazi');const g=document.createElementNS(C.NS,'g');ispred.append(g);await Film.traj(900,(q,t)=>{g.innerHTML=niz(3,i=>S(`M${p.x-62},${p.y-150+i*22} q62,${30+Math.sin(t*20+i)*16} 124,0`,L,13,`transform="rotate(${(t*360+i*60).toFixed(0)} ${p.x} ${p.y-132})"`)+S(`M${p.x-62},${p.y-150+i*22} q62,${30+Math.sin(t*20+i)*16} 124,0`,'#7cc8ec',8,`transform="rotate(${(t*360+i*60).toFixed(0)} ${p.x} ${p.y-132})"`));p.hlx=-36-Math.sin(t*24)*22;p.hrx=36+Math.sin(t*24+1)*22;T.crtaj();},Film.RAVNO);g.remove();
        Zvuk('vezi');s=k.stanje;drzi(s);if(k.v==='prst')masa(mx,'smeh','lampaD');await smiri();},
      async sakrij(k){const pre=s;if(k.v==='gleda'){masa(mx,'desno');}await hodaj(OX-140);if(k.v==='gleda')masa(mx,'smeh');
        await m.ka({hrx:70,hry:-150,gled:1},140);Zvuk('vrata');await Film.traj(240,q=>ormar(q,pre));T.drzi('T','');await leti(ispred,pre.zam?poklonK:G('scale(1.5)',C.lopta),[p.x+10,p.y-110],[OX,436],{h:50,ms:360});s=k.stanje;ormar(1);Zvuk('spusti');await Film.cekaj(180);await Film.traj(220,q=>ormar(1-q));Zvuk('tup');await m.mir(180);if(k.v==='gleda'){await m.ka({hlx:-20,hly:-290,gled:-1},200);}},
      async negovori(k){if(k.v==='dovodi'){pogled=300;await hodaj(330,.5);await m.ka({gled:-1},120);await dodji(200);}else{await hodaj(mx<p.x?mx+124:mx-124,.5);}masa(mx,mx<p.x?'desno':'levo');Zvuk('sapat');await uho();Film.cekaj(700).then(()=>masa(mx,'cudo')).catch(()=>{});await Film.cekaj(300);pogled=null;},
      async reci(k){if(k.v==='pravilo'){for(let q=0;q<2;q++){await m.ka({glava:6},130);await m.ka({glava:-2},130);}Zvuk('bip');await smiri(120);return;}
        await hodaj(mx<p.x?mx+140:mx-140);await uho();masa(mx,'pita');ispred.innerHTML=G(`translate(${mx-10} 128)`,E(0,0,72,52,'#fff',3)+K(20,66,9,'#fff',2.6)+K(26,86,5,'#fff',2.4)+G('translate(0 38) scale(.78)',tortaK()));Zvuk('pop');await Film.cekaj(900);ispred.innerHTML='';},
      async normalno(k){if(k.v==='tu'){await hodaj(s.gde==='orman'?OX-170:p.x);masa(mx,'desno');}
        await m.ka(Object.assign({gled:-1,gledy:-.6,glava:-6},s.gde==='ruke'?{}:{hlx:-30,hly:-108,hrx:30,hry:-108}),180);
        for(let q=0;q<3;q++){Zvuk('broj',q*2+1);ispred.innerHTML=nota(p.x-70-q*22,p.y-300-q*26,q%2?'♫':'♪',['#7a3db8','#e5364c','#2f9644'][q],44);await m.ka({glava:q%2?-6:6,gled:q%2?-1:1},220);}ispred.innerHTML='';
        if(k.v==='tu'){masa(mx,'cudo');await m.ka({hlx:-88,hly:-190,hrx:88,hry:-190,gled:0,gledy:0,glava:0},180);if(s.gde==='ruke')await smiri();}else await smiri();},
      async zovi(k){
        const zo=s.gde==='ruke'?{hlx:-36,hrx:62,hry:-268}:{hlx:-62,hly:-268,hrx:62,hry:-268};pogled=300;
        if(k.v==='vec'){await hodaj(mx<p.x?mx+130:mx-130,.55);await m.ka(Object.assign({gled:-1,nagib:-8},zo),160);Zvuk('ha');masa(mx,'kiselo','uvis');await m.protresi(420,5);await smiri();pogled=null;return;}
        await m.ka(Object.assign({gled:-1,nagib:-6},zo),180);Zvuk('ha');await Film.cekaj(260);await smiri(140);const st=k.stanje;
        if(k.v==='orman'){await dodji(330,'osmeh');masa(330,'cudo');pogled=600;await Film.cekaj(300);masa(330,'desno','uvis');Zvuk('pop');await Film.cekaj(400);pogled=null;return;}
        if(k.v==='zvizdi'){hodaj(OX-90,.55).catch(()=>{});await dodji(540);masa(540,'pita');await m.ka({hlx:-92,hly:-196,hrx:92,hry:-196,gled:-1,gledy:-.5,x:OX-60},220);pogled=620;ispred.innerHTML=nota(p.x-110,p.y-290)+nota(p.x-140,p.y-330,'♫','#e5364c');Zvuk('broj',4);await Film.cekaj(500);ispred.innerHTML='';pogled=null;return;}
        await dodji(p.x-(k.v==='dobro'||k.v==='iskreno'?170:140));if(k.v==='gola'||k.v==='masna'){masa(mx,k.v==='gola'?'smeh':'cudo',k.v==='gola'?'uvis':'lampaD');Zvuk('pop');await m.ka({gled:-1,gledy:.5},160);}
        else{masa(mx,'pita');await Film.cekaj(300);if(k.v==='dobro'){await m.ka({hlx:-78,hly:-236,gled:-1},180);}else await m.ka({hrx:92,hry:-200,gled:-1},180);}
        await Film.cekaj(260);pogled=null;},
      async torta(k){
        if(k.v==='niko'){pogled=330;Zvuk('korak');const g=document.createElementNS(C.NS,'g');ispred.append(g);await Film.traj(900,q=>{g.innerHTML=kolica(-100+330*q);});await m.ka({gled:-1},160);await Film.cekaj(260);await m.ka(s.gde==='ruke'?{glava:12}:{hlx:-88,hly:-176,hrx:88,hry:-176,glava:12},240);pogled=null;return;}
        const g=document.createElementNS(C.NS,'g');iza.append(g);pogled=360;Zvuk('korak');await Film.traj(900,q=>{g.innerHTML=kolica(-100+(Math.max(160,mx-170)+100)*q);});Zvuk('gotovo');masa(mx,'smeh');pogled=null;
        await hodaj(OX-140,.6);await m.ka({hrx:70,hry:-150,gled:1},120);const st=s;Zvuk('vrata');await Film.traj(200,q=>ormar(q,st));ormar(1,st,true);s=Object.assign({},st,{gde:'ruke'});drzi(s);await m.ka(NOSI,140);await Film.traj(180,q=>ormar(1-q,st,true));
        await hodaj(mx+140,.55);await m.ka({hlx:-88,hrx:-50,hly:-150,hry:-150,gled:-1,nagib:-5},180);const od=[p.x-70,p.y-126];T.drzi('T','');s=Object.assign({},k.stanje,{gde:'dato'});masa(mx,'smeh','cekaju');masaP.insertAdjacentHTML('beforeend',G(`translate(${mx} ${330}) scale(.86)`,k.v==='dobro'?poklonK:G('scale(1.5)',C.lopta)));Zvuk('mnjam');ormar(0,s);await m.mir(200);}
    };
    function pocni(){pogled=null;ispred.innerHTML=iza.innerHTML='';masa(-80,'osmeh','uzTelo');uskladi(RobotSvet.nivoi.tajna.svet());T.stani(Object.assign({x:470,y:Y},NOSI));poz.ocisti();poz.gledaj(470,true);}
    const zavrsi=st=>{if(st.kraj==='dobro'||st.kraj==='neumotan'){s=Object.assign({},st,{gde:'dato'});ormar(0,s);T.drzi('T','');}else uskladi(st);};
    const prati=Film.stalno(()=>poz.gledaj(pogled||(p.x*.75+(mx>0?mx*.25:p.x*.25))));pocni();
    return{poz,T,m,radnje,uskladi:zavrsi,pocni,async kraj(u){if(u)await m.slavi();},ugasi(){prati();poz.ugasi();}};
  }

  /* ---------- Папагај ---------- */
  function papagaj(kutija){
    const poz=Pozornica(kutija,{sirina:900,najmanje:640});
    poz.sloj(R(-500,-1000,1900,1424,0,'#a8223a')+niz(38,i=>P(`M${-500+i*50},-1000 h25 v1424 h-25Z`,'#8f1a2f'))+R(-500,404,1900,220,0,'#c98a55')+niz(6,i=>S(`M-500,${424+i*18} H1400`,'#ae7241',2.6))+R(-500,398,1900,10,0,'#7a4a28',2.6)+
      P('M250,470 L380,-1000 L560,-1000 L690,470Z','#fff3b8','opacity=".22"')+E(470,470,230,26,'#fff3b8',0,'opacity=".5"')+
      O('M-20,-24 H920 V30 '+niz(8,i=>`Q${860-i*118},84 ${802-i*118},30 `)+'V-24Z','#c8283c',3)+S('M-20,-14 H920','#ffcc33',7));
    const deca=poz.sloj(),post=poz.sloj(),T=C.Tata();poz.svg.append(T.g);const ispred=poz.sloj(),noc=poz.sloj();
    const m=Pokret(T,poz),p=T.poza,Y=456;poz.glava(()=>[p.x,p.y-392+p.kuk]);let s=null;const MX=218,CX=706;
    let mi='osmeh',mr='uzTelo',nagib=0,mac=0;const crtajDecu=()=>{deca.innerHTML=G(`translate(${MX} 266) rotate(${nagib.toFixed(1)} 0 190)`,C.dete('masa',mi,mr))+G(`translate(${CX} ${456-mac}) scale(1.05)`,C.macka());};
    const masa=(i,r='uzTelo')=>{mi=i;mr=r;crtajDecu();};
    function uskladi(st){s=st;T.d.dodatak.innerHTML=st.jeka?perje:'';T.g.style.filter=st.kip?'grayscale(1) brightness(1.08)':'';post.innerHTML=st.kip?R(p.x-84,452,168,22,3,'#c9c6cf',3)+R(p.x-70,436,140,18,3,'#dedbe4',3):'';p.y=st.kip?Y-20:Y;T.crtaj();}
    const JEKA={hlx:-84,hly:-236,hrx:84,hry:-236};
    // Прво каже Маша (или мачка), па тек онда робот.
    async function kaze(t,k){const mjau=k.karta==='mjau';if(mjau){mac=18;crtajDecu();}else masa(k.karta==='noc'?'spava':'smeh',k.karta==='dosta'?'uvis':k.karta==='pesma'?'cekaju':'uzTelo');
      const x=mjau?CX-30:MX+58;ispred.innerHTML=recSvg(x,mjau?350:186,t,mjau?20:-46)+(k.karta==='pesma'?nota(MX+110,250)+nota(MX-90,230,'♫','#ffcc33'):'');Zvuk(mjau?'ha':k.karta==='pesma'?'mnjam':'bip');p.gled=mjau?1:-1;T.crtaj();await Film.cekaj(520+t.length*26);if(mjau)mac=0;masa(k.karta==='noc'?'spava':'osmeh');}
    const cuti=()=>{ispred.innerHTML='';};
    const kip=async()=>{cuti();await Film.cekaj(200);const g=document.createElementNS(C.NS,'g');ispred.append(g);if(!s.golub){await Film.traj(800,(q,t)=>{g.innerHTML=G(`translate(${(p.x+320-320*q).toFixed(1)} ${(p.y-430+60*q+Math.sin(t*14)*10).toFixed(1)}) scale(-1.1 1.1)`,golub(Math.sin(t*40)>0));});Zvuk('tup');}g.innerHTML=G(`translate(${p.x} ${p.y-352}) scale(-1.1 1.1)`,golub());g.setAttribute('data-golub',1);await Film.cekaj(300);};
    const odjek=async(gl=1)=>{cuti();Zvuk('bip');await m.ka(Object.assign({gled:0,glava:-5},gl>1?{hlx:-88,hly:-250,hrx:88,hry:-250}:JEKA),180);for(let q=0;q<2;q++){Zvuk('broj',q*2);await m.ka({glava:q%2?-6:6},130);}};
    const radnje={
      async pravilo(k){if(k.v==='golub')return kip();cuti();if(k.v==='jeka'){await odjek();await m.mir(160);masa('cudo');return;}await m.ka({hrx:60,hry:-262,gled:0},180);for(let q=0;q<2;q++){await m.ka({glava:6},120);await m.ka({glava:-2},120);}Zvuk('bip');await m.mir(160);},
      async ponavljaj(k){if(k.v==='golub')return kip();Zvuk('pop');T.d.dodatak.innerHTML=perje;await m.ka({glava:-8,hlx:-88,hly:-160,hrx:88,hry:-160},120);await m.ka({hly:-110,hry:-110,glava:8},120);await m.ka({hly:-160,hry:-160,glava:-4},120);await m.mir(160);},
      async pesma(k){if(k.v==='golub')return kip();
        if(k.v==='zec'){cuti();T.d.dodatak.innerHTML=usi;Zvuk('pop');const x=p.x;await m.ka({hlx:-40,hly:-196,hrx:40,hry:-196,kuk:12},160);await m.skok(x+90,80,400);await m.skok(x,80,400);masa('smeh','cekaju');await m.ka({hlx:-40,hly:-196,hrx:40,hry:-196},120);return;}
        if(k.v==='sapat'){cuti();masa('pita','lampaD');Zvuk('sapat');await m.ka({hrx:16,hry:-242,nagib:-6,glava:-6,gled:-1},220);ispred.innerHTML=nota(p.x-96,p.y-250,'♪','#ffcc33',20)+nota(p.x-116,p.y-268,'♪','#ffcc33',16);await Film.cekaj(700);cuti();return;}
        cuti();await m.ka(Object.assign({gled:0},JEKA),160);for(let q=0;q<3;q++){Zvuk('broj',[0,2,4][q]);ispred.innerHTML=niz(q+1,i=>nota(p.x+110+i*26,p.y-250-i*40,i%2?'♫':'♪',['#7a3db8','#e5364c','#2f9644'][i],50));await m.ka({glava:q%2?-7:7,kuk:q%2?0:10},180);}masa('smeh','cekaju');await Film.cekaj(200);cuti();await m.mir(160);},
      async dosta(k){
        if(k.v==='stao'){cuti();Zvuk('gotovo');T.d.dodatak.innerHTML='';prsni(ispred,E(0,0,4,11,'#e5364c',2),8,p.x,p.y-350,90,120);await m.mir(180);masa('smeh');return;}
        if(k.v==='kip'){cuti();await m.ka({hlx:-60,hly:-262,hrx:92,hry:-170,gled:1,glava:-4},260);Zvuk('tup');s=k.stanje;uskladi(s);return;}
        await odjek(2);masa('cudo','uvis');ispred.innerHTML=recSvg(MX+20,186,'Доста!',-14);Zvuk('ha');await Film.cekaj(420);cuti();await m.protresi(260,4);await m.mir(160);masa('kiselo');},
      async pokloni(k){if(k.v==='golub')return kip();
        if(k.v==='masa'){await odjek();await Film.traj(260,q=>{nagib=24*q;crtajDecu();});masa('mirno');Zvuk('spusti');await Film.cekaj(300);await Film.traj(240,q=>{nagib=24*(1-q);crtajDecu();});masa('cudo');await m.mir(140);return;}
        cuti();await m.ka({nagib:34,glava:22,kuk:16,hlx:10,hly:-70,hrx:88,hry:-150,gled:.6,gledy:1},320);Zvuk('spusti');await Film.cekaj(420);await m.mir(260);masa(k.v==='rano'?'pita':'smeh',k.v==='rano'?'uzTelo':'cekaju');},
      async tiho(k){if(k.v==='golub')return kip();
        if(k.v==='glasno'){cuti();T.drzi('D',G('rotate(-12)',megafon));await m.ka({hrx:52,hry:-226,gled:.6,nagib:-6},200);Zvuk('kvar');masa('kiselo','cekaju');ispred.innerHTML=[0,1,2].map(i=>S(`M${p.x+140+i*22},${p.y-262-i*14} q${18+i*4},${34+i*12} 0,${70+i*26}`,'#fff',6)).join('');mac=26;crtajDecu();await m.protresi(620,6);mac=0;crtajDecu();cuti();T.drzi('D','');await m.mir(160);return;}
        cuti();Zvuk('sapat');await m.ka({hrx:14,hry:-240,gled:-1,glava:4},220);await Film.cekaj(300);await m.mir(160);},
      async mjau(k){await odjek();mac=20;crtajDecu();Zvuk('ha');await Film.cekaj(200);mac=0;crtajDecu();ispred.innerHTML=recSvg(CX-30,350,'Мјау?',20);await m.ka({gled:1,hlx:-50,hly:-190,hrx:50,hry:-190},180);await Film.cekaj(420);},
      async noc(k){noc.innerHTML=`<g opacity="0">${R(-500,-1000,1900,1700,0,'#1b1440',0,'opacity=".55"')}</g>`;const a=noc.firstChild;masa('spava');await Film.traj(600,q=>a.setAttribute('opacity',q.toFixed(2)));cuti();for(let q=0;q<3;q++){Zvuk('bip');noc.insertAdjacentHTML('beforeend',recSvg(p.x+[-150,170,40][q],[250,300,470][q],'Лаку ноћ.'));await m.ka({glava:q%2?-6:6},200);await Film.cekaj(180);}}
    };
    function pocni(){cuti();noc.innerHTML='';mi='osmeh';mr='uzTelo';nagib=mac=0;T.drzi('D','');T.stani({x:466,y:Y});uskladi(RobotSvet.nivoi.papagaj.svet());crtajDecu();poz.ocisti();poz.gledaj(460,true);}
    pocni();
    return{poz,T,m,radnje,uskladi(st){const g=ispred.querySelector('[data-golub]');uskladi(Object.assign({},st,{golub:!!g}));},pocni,kaze,async kraj(u){if(u){masa('smeh','uvis');await m.slavi();}},ugasi(){poz.ugasi();}};
  }
  Object.assign(RobotScene,{tajna,papagaj});
})();

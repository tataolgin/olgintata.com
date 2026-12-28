// Сцене за робота: ходник и двориште (Патике), кухиња (Хлеб и намаз), соба са штафелајем (Чудовиште).
// Свака радња само црта оно што је RobotSvet већ израчунао (поље v); на крају сваког корака uskladi() поставља слику по стању света.
const RobotScene=(()=>{
  const{P,O,S,K,E,R,G,L,T:Tx}=Crtezi;
  const niz=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');

  /* ---------- ходник и двориште ---------- */
  function hodnik(kutija){
    const poz=Pozornica(kutija,{sirina:1240});
    const bush=(x,y,s,f)=>G(`translate(${x} ${y}) scale(${s})`,`<path d="M-90,0 C-110,-40 -70,-66 -48,-58 C-40,-96 16,-104 30,-72 C64,-88 104,-50 84,0Z" fill="${f}"/>`);
    poz.sloj(
      // двориште
      `<defs><linearGradient id="nebo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7cc8f2"/><stop offset="1" stop-color="#e3f6fb"/></linearGradient></defs>
      ${R(670,-80,600,520,0,'url(#nebo)')}${K(1085,60,46,'#ffd84d')}${K(1085,60,62,'#ffd84d',0,'opacity=".25"')}
      ${P('M760,70 q10,-34 44,-24 q22,-30 54,-6 q34,-4 30,30Z','#fff','opacity=".9"')}${P('M960,150 q8,-24 34,-18 q16,-22 42,-4 q26,-2 24,22Z','#fff','opacity=".8"')}
      ${P('M670,330 Q800,250 940,310 Q1080,240 1260,300 L1260,440 L670,440Z','#a9d98a')}${P('M670,370 Q860,320 1000,360 Q1120,320 1260,360 L1260,440 L670,440Z','#8cc873')}
      ${niz(9,i=>R(716+i*58,322,40,92,4,'#fff7e6',2.4)+P(`M${716+i*58},326 l20,-20 l20,20Z`,'#fff7e6',`stroke="${L}" stroke-width="2.4"`))}${R(690,346,560,10,3,'#fff7e6',2.4)}${R(690,386,560,10,3,'#fff7e6',2.4)}
      ${R(670,414,600,110,0,'#6fb558')}${P('M670,414 '+niz(30,i=>`l10,-9 l10,9 `)+'Z','#6fb558')}${P('M690,440 Q900,424 1240,446 L1240,476 Q900,452 690,470Z','#e3c48d')}
      ${E(862,446,72,13,'#4a9ccc',2.6)}${E(848,443,34,4.5,'#b8e4f7')}${S('M905,448 q8,3 18,0','#d9f3fc',3)}
      ${[[738,452],[980,482],[1040,468],[1190,488],[780,488]].map(([x,y])=>S(`M${x},${y} v-13`,'#3f8a3a',3)+[0,90,180,270].map(a=>E(x,y-21,3.6,6,'#fff',0,`transform="rotate(${a} ${x} ${y-16})"`)).join('')+K(x,y-16,3.4,'#ffcc33')).join('')}`+
      // ходник
      `${R(0,-80,644,520,0,'#ffc79a')}${niz(11,i=>R(i*60,-80,30,400,0,'#ffbb88'))}${R(0,300,644,130,0,'#e07f58')}${niz(8,i=>R(18+i*80,318,52,90,6,'none',0,'stroke="#c96a45" stroke-width="3"'))}${R(0,294,644,12,0,'#fff1dd')}${R(0,418,644,14,0,'#fff1dd')}
      ${R(0,430,690,100,0,'#c98a55')}${niz(4,i=>S(`M0,${448+i*18} H690`,'#ae7241',2.4))}${niz(12,i=>S(`M${i*60+(i%2)*24},${430+i%4*18} v18`,'#ae7241',2.4))}
      ${E(390,462,170,20,'#7a3db8')}${E(390,462,150,15,'#9b63d3')}${E(390,462,112,9,'#ffcc33')}
      ${R(166,84,104,86,6,'#fffaf0',3)}${G('translate(218 164) scale(.31)',Crtezi.cudoviste({boja:'ljubicasta',oci:'dva',nos:'bez',usta:'osmeh',glava:'antene',noge:'dve'}))}
      ${R(440,112,150,12,5,'#a8693f',3)}${[462,500,538,572].map(x=>S(`M${x},124 v12 q0,8 9,6`,L,4)).join('')}${O('M446,140 Q462,128 478,140 L488,250 Q462,262 436,250Z','#f7bf3a',3)}${S('M462,136 V254','#d99a1c',2.6)}${O('M496,142 L506,142 L516,236 L508,250 L500,236Z','#2d63c8',3)}${S('M508,250 v14 q0,9 -9,8',L,4)}`+
      // зид са вратима у пресеку
      `${R(644,-80,46,142,0,'#f6e6cf',3)}${R(636,52,62,14,3,'#a8693f',3)}${R(636,428,62,12,3,'#a8693f',3)}`);
    const vrata=poz.sloj();
    const ruz=poz.sloj('','ruzica');
    // сталажа за обућу
    poz.sloj(R(150,362,118,10,3,'#a8693f',3)+R(156,372,8,58,2,'#8a5230',2.6)+R(254,372,8,58,2,'#8a5230',2.6)+R(156,402,106,8,3,'#a8693f',2.6)+R(168,378,40,24,4,'#c8283c',2.6)+S('M174,390 h28','#fff',3));
    const stvari=poz.sloj(),trava=poz.sloj();
    const T=Crtezi.Tata();poz.svg.append(T.g);
    const napred=poz.sloj(bush(1160,470,1.05,'#4e9a45')+bush(1210,486,.9,'#5cab50'));
    const lisce=poz.sloj();
    const m=Pokret(T,poz),p=T.poza;
    poz.glava(()=>[p.x+(p.r>40?150:0),p.r>40?300:p.y-392+p.kuk]);
    let stanje=null,stX=0;
    const crtajVrata=k=>{const w=34+88*k,x=652+38*k;vrata.innerHTML=O(`M${x},64 L${x+w},${64+k*8} L${x+w},${430-k*2} L${x},430Z`,'#1f9d94',3)+(k>.3?O(`M${x+w*.2},100 L${x+w*.8},${102} L${x+w*.8},210 L${x+w*.2},210Z`,'#bfe8f2',3)+O(`M${x+w*.2},250 L${x+w*.8},250 L${x+w*.8},396 L${x+w*.2},396Z`,'#178279',2.6):S(`M${x+9},90 V404`,'#178279',4))+K(k>.3?x+w-11:x+9,262,7,'#ffcc33',3);};
    const crtajRuz=i=>{ruz.innerHTML=G('translate(76 244)',Crtezi.dete('ruzica',i,'izaLedja'));};
    const patikeNaPodu=v=>[[222,0],[262,0]].map(([x])=>G(`translate(${x} 426)`,Crtezi.patika(v?'':'lose'))).join('')+(v?S('M238,420 Q250,436 278,420',L,5)+S('M238,420 Q250,436 278,420','#fdf8ef',2.6)+G('translate(256 428) scale(.7)',Crtezi.masnaNaCarapi):'');
    const carapeNaPolici=G('translate(180 352) rotate(6)',Crtezi.carapa)+G('translate(222 352) rotate(-4)',Crtezi.carapa);
    function crtajStvari(s){stvari.innerHTML=(s.noge.includes('carape')?'':carapeNaPolici)+(s.noge.includes('patike')?'':patikeNaPodu(s.vezane==='zajedno'));}
    function uskladi(s){stanje=s;T.obuci({noge:s.noge.slice(),vezane:s.vezane});T.lupi(s.cvoruga);crtajVrata(s.vrata?1:0);crtajStvari(s);}
    // Обувај обе ноге, једну за другом; na: шта је на ногама после сваке.
    async function obuvaj(posle,ruka){
      const stop=await m.ka({gledy:.6,kuk:10},140);
      for(const n of['l','r']){
        const s=n==='l'?-1:1;
        await m.ka({[n+'y']:-46,[n+'x']:s*10,[n+'r']:-14*s*-1,hlx:s*10-14,hly:-62,hrx:s*10+18,hry:-62,kuk:22,nagib:s*4},220);
        Zvuk('uzmi');if(n==='r'||!posle)await Film.cekaj(60);
        await m.ka({hly:-78,hry:-78,[n+'y']:-52},120);if(n==='l'&&posle)posle(false);
        await m.ka({[n+'y']:0,[n+'x']:s*24,[n+'r']:0},160);
      }
      if(posle)posle(true);T.drzi('D','');await m.mir(180);
    }
    async function doPolice(){if(Math.abs(p.x-330)>30)await m.hod(330);await m.ka({lf:-1,rf:-1,gled:-1,hlx:-88,hly:-96,kuk:26,nagib:-14},220);}
    const radnje={
      async carape(k){
        if(k.v==='vazduh')return vazduh();
        await doPolice();Zvuk('uzmi');stvari.innerHTML=stanje.noge.includes('patike')?'':patikeNaPodu(stanje.vezane==='zajedno');
        T.drzi('D',G('scale(.9) rotate(20)',Crtezi.carapa));await m.mir(200);
        await obuvaj(kraj=>{if(kraj)T.obuci({noge:k.stanje.noge,vezane:k.stanje.vezane});});
      },
      async patike(k){
        if(k.v==='vazduh')return vazduh();
        await doPolice();Zvuk('uzmi');stvari.innerHTML=stanje.noge.includes('carape')?'':carapeNaPolici;
        T.drzi('D',G('translate(0 6) scale(.95) rotate(12)',Crtezi.patika('lose')));await m.mir(200);
        await obuvaj(kraj=>{if(kraj)T.obuci({noge:k.stanje.noge,vezane:k.stanje.vezane});});
        if(k.v==='zajedno'){await m.ka({nagib:10,hlx:-90,hrx:90,hly:-170,hry:-170},150);await m.ka({nagib:-8},180);await m.mir(180);}
      },
      async pertle(k){
        if(k.v==='zajedno'){if(Math.abs(p.x-320)>30)await m.hod(320);await m.ka({kuk:62,hlx:-84,hly:-14,hrx:-44,hry:-14,gled:-1,gledy:1,nagib:-22,lf:-1},260);}
        else await m.ka({kuk:62,hlx:-24,hly:-22,hrx:24,hry:-22,gledy:1,nagib:0},260);
        const ox=p.hlx,dx=p.hrx;for(let i=0;i<3;i++){Zvuk('tup');await m.ka({hlx:ox-7,hrx:dx+7},90);await m.ka({hlx:ox+5,hrx:dx-5},90);}
        Zvuk('vezi');
        if(k.v==='trava')trava.innerHTML=G(`translate(${p.x} 436)`,S('M-16,0 q-4,-20 -14,-26 M-6,0 q0,-24 -4,-34 M6,0 q2,-22 8,-32 M16,0 q4,-18 14,-22','#3f8a3a',6)+G('translate(0 -4) scale(1.1)',Crtezi.masnaNaCarapi));
        uskladi(k.stanje);await m.mir(240);
      },
      async vrata(){
        if(Math.abs(p.x-560)>20)await m.hod(560);
        await m.ka({hrx:86,hry:-172,gled:1,nagib:4},200);Zvuk('vrata');
        await Promise.all([Film.traj(520,x=>crtajVrata(x)),m.ka({hrx:92,hlx:-60,nagib:9},300)]);await m.mir(200);
      },
      async izadji(k){
        const v=k.v;
        if(v==='bup'){
          await m.hod(586,{v:.36});Zvuk('bup');T.lupi(true);vrata.setAttribute('transform','translate(5 0)');
          await m.ka({sx:.82,gled:1,glava:6},70);await m.ka({sx:1,nagib:-16,glava:-14,hlx:-90,hly:-190,hrx:80,hry:-190},150,Film.IZLAZ);vrata.removeAttribute('transform');
          await m.protresi(420,3);await Film.ka(p,{x:548},200,Film.IZLAZ,T.crtaj);await m.mir(260);
        }else if(v==='klizanje'){
          await m.hod(470);Zvuk('klizi');const x1=p.x;let pljus=false,buf=false;
          await m.ka({lf:1,rf:1,lx:10,rx:44,lr:-14,rr:-20,nagib:-20,gled:1},130);
          await Film.traj(1500,(q,t)=>{p.x=x1+(1130-x1)*q;const w=t*26;p.hlx=-30+Math.cos(w)*66;p.hly=-190+Math.sin(w)*66;p.hrx=30+Math.cos(w+2.6)*66;p.hry=-190+Math.sin(w+2.6)*66;p.nagib=-20+Math.sin(w*.8)*8;p.glava=Math.sin(w)*6;T.crtaj();
            if(!pljus&&p.x>850){pljus=true;Zvuk('pljus');kapi(862);}if(!buf&&p.x>1085){buf=true;listici();Zvuk('doskok');}},x=>x<.12?x*x*3:Math.min(1,.0432+(x-.12)*1.0873));
          await m.ka({kuk:78,nagib:6,lx:-40,rx:40,lf:-1,rf:1,hlx:-70,hly:-90,hrx:70,hry:-90,lr:0,rr:0,glava:0},200,Film.IZLAZ);await Film.cekaj(200);
        }else if(v==='kengur'){
          await m.hod(560,{korak:26,v:.26});for(const x of[690,800,905,985])await m.skok(x,64,360);await m.mir(180);
        }else if(v==='spoticanje'){
          await m.hod(600);await m.ka({rx:46,ry:-14,lx:-10,nagib:14,gled:1},120);Zvuk('ne');
          const x1=p.x,y1=p.y;Object.assign(p,{px:0,py:-118});await Film.traj(620,(q,t)=>{p.r=88*q;p.x=x1+215*t;p.y=y1+92*q-Math.sin(t*Math.PI)*50;p.hrx=60+30*q;p.hry=-122-150*q;p.hlx=-60+10*q;p.hly=-122-150*q;p.senka=1-t;T.crtaj();},Film.ULAZ);
          Zvuk('bup');await m.ka({r:84},80);await m.ka({r:90},90);await Film.cekaj(250);await m.trepni();
        }else if(v==='bara'){
          await m.hod(862);Zvuk('pljus');kapi(862);await m.ka({kuk:6,gledy:1},120);await m.protresi(500,4);Zvuk('pljus');kapi(862);await m.ka({ry:-26,rr:-20},160);await m.ka({ry:0,rr:0,gledy:0,kuk:0},160);
        }else if(v==='zulj'){
          m.naKorak=()=>{Zvuk('tup');};await m.hod(940,{v:.24,korak:70,gib:2.4});m.naKorak=null;await m.ka({rx:14,ry:-44,hrx:22,hry:-60,kuk:14,gledy:1},220);await m.protresi(360,3);await m.mir(200);
        }else if(v==='bos'){
          await m.hod(760);await m.ka({gledy:1},120);for(let i=0;i<3;i++){Zvuk('ha');await m.ka({ly:-14,lr:-14},110);await m.ka({ly:0,lr:0,ry:-14,rr:-14},110);await m.ka({ry:0,rr:0},80);}await m.mir(120);
        }else{await m.hod(930);await m.mir(120);}
      }
    };
    async function vazduh(){
      for(const n of['l','r']){const s=n==='l'?-1:1;await m.ka({[n+'y']:-46,[n+'x']:s*10,hlx:s*10-16,hly:-56,hrx:s*10+20,hry:-56,kuk:22,gledy:1},200);Zvuk('uzmi');await m.ka({hly:-84,hry:-84},140);await m.ka({[n+'y']:0,[n+'x']:s*24},140);}
      await m.mir(180);
    }
    function cestice(sloj,html,n,x,y,rx,vy){
      const c=Array.from({length:n},(_,i)=>({x,y,vx:(i/(n-1)-.5)*2*rx,vy:-vy*(.6+.4*((i*7)%5)/4),r:(i*47)%360}));sloj.innerHTML=c.map(()=>`<g>${html}</g>`).join('');
      const e=[...sloj.children];Film.traj(800,(q,t)=>{c.forEach((a,i)=>e[i].setAttribute('transform',`translate(${(a.x+a.vx*t).toFixed(1)} ${(a.y+a.vy*t+320*t*t).toFixed(1)}) rotate(${(a.r+t*200).toFixed(0)})`));sloj.setAttribute('opacity',t>.7?((1-t)/.3).toFixed(2):1);},Film.RAVNO).then(()=>{sloj.innerHTML='';}).catch(()=>{});
    }
    const kapi=x=>cestice(lisce,E(0,0,4,7,'#7cc8ec',2),9,x,436,95,190),listici=()=>cestice(lisce,E(0,0,10,5,'#5cab50',2),12,1150,400,130,260);
    async function pocni(brzo){
      uskladi(RobotSvet.nivoi.patike.svet());trava.innerHTML='';T.drzi('D','');T.stani({x:400,y:430});stX=400;crtajRuz('osmeh');poz.ocisti();poz.gledaj(330,true);
    }
    const prati=Film.stalno(()=>{poz.gledaj(p.x<560?p.x-70:p.x+40);});
    pocni();
    return{poz,T,m,radnje,uskladi,pocni,lice:crtajRuz,async kraj(uspeh){if(uspeh)await m.slavi();else if(p.r>40)await m.ka({hrx:86,hry:-200},200);else await m.ka({hrx:80,hry:-230,gled:0},220);},naFoto(){crtajRuz('smeh');},ugasi(){prati();poz.ugasi();}};
  }

  /* ---------- кухиња ---------- */
  const zidKuhinje=`${R(0,-80,900,600,0,'#35a99c')}${niz(9,r=>niz(16,c=>R(c*60+(r%2)*30-30,110+r*26,56,22,3,(r*5+c*3)%7===0?'#58c2b4':'#41b5a7')))}${R(0,96,900,12,0,'#fff7e2')}${R(0,-80,900,176,0,'#ffe3a3')}
      ${R(36,-46,150,138,8,'#a8693f',3)}${R(46,-36,130,118,4,'#aee0f5',2.6)}${P('M46,60 q34,-30 66,-6 q30,-22 64,0 L176,82 L46,82Z','#8cc873')}${S('M111,-36 V82 M46,22 H176',L,3)}${P('M30,-52 L70,-52 Q60,10 34,40Z','#d8384a',`stroke="${L}" stroke-width="3"`)}${P('M192,-52 L152,-52 Q162,10 188,40Z','#d8384a',`stroke="${L}" stroke-width="3"`)}
      ${R(520,20,330,12,3,'#a8693f',3)}${O('M548,20 L540,-26 L592,-26 L584,20Z','#2d63c8',3)}${O('M612,20 q-8,-40 18,-44 q26,4 18,44Z','#fff7e2',3)}${R(676,-22,30,42,5,'#e8681a',3)}${R(712,-10,30,30,5,'#f2b400',3)}${R(748,-28,30,48,5,'#2f9644',3)}${K(814,-4,23,'#fdf8ef',3)}${K(814,-4,15,'#e4eef5',2)}
      ${S('M330,-80 V-40',L,4)}${O('M290,-10 Q296,-44 330,-44 Q364,-44 370,-10Z','#ffcc33',3)}${E(330,-9,40,6,'#fff6cf',2.6)}`;
  const stoKuhinje=`${R(-10,322,920,36,0,'#e2a869',3)}${S('M0,334 H900 M60,346 H420 M520,346 H860','#cf9150',2.4)}${R(-10,358,920,20,0,'#c47f43',3)}${R(-10,378,920,140,0,'#a9672f')}${niz(8,i=>S(`M${i*120+30},378 V520`,'#93561f',3))}${P('M300,378 L600,378 L572,470 L450,496 L328,470Z','#fdf8ef',`stroke="${L}" stroke-width="3"`)}${niz(5,i=>K(340+i*55,430-(i%2)*18,9,'#e47a9a'))}`;
  const STO=346,MX={tacna:430,vekna:132,tegla:268,kasika:588,masa:792};
  function kuhinja(kutija){
    const poz=Pozornica(kutija,{sirina:900});
    poz.sloj(zidKuhinje);
    const T=Crtezi.Tata(true),dete=poz.sloj();poz.svg.append(T.g);
    poz.sloj(stoKuhinje);
    const stvari=poz.sloj(),stog=poz.sloj(),kodMase=poz.sloj();poz.svg.append(T.g2);const ispred=poz.sloj();
    const m=Pokret(T,poz),p=T.poza,Y=466;poz.glava(()=>[p.x,p.y-392+p.kuk]);
    ['nogaL','nogaLl','nogaD','nogaDl','rubL','rubD','stL','stD','senka'].forEach(k=>T.d[k].style.display='none');
    let s=null,izrazM='osmeh';
    const teglaH=st=>Crtezi.tegla({otvorena:st.otvorena,poklopac:st.poklopacNamazan,namaz:st.namazT});
    function crtajMasu(i){izrazM=i;dete.innerHTML=G('translate(806 232)',Crtezi.dete('masa',i,'cekaju'));}
    function crtajSto(st,bez={}){
      stvari.innerHTML=O('M58,350 L206,350 L216,338 L68,338Z','#c4a06a',3)+(st.vekna==='sto'&&!bez.vekna?G(`translate(${MX.vekna} ${STO-6})`,Crtezi.vekna()):'')+
        (st.tegla==='vekna'&&!bez.tegla?G(`translate(${MX.vekna} ${STO-68})`,teglaH(st)):'')+(st.tegla==='sto'&&!bez.tegla?G(`translate(${MX.tegla} ${STO+2})`,teglaH(st)):'')+
        (st.stoNamazan?O('M322,352 q-16,-14 10,-16 q30,-12 60,-2 q40,-10 74,2 q40,-6 52,8 q10,12 -26,14 q-30,10 -60,2 q-34,10 -62,0 q-36,6 -48,-8Z','#6b3a1e',2.6)+S('M346,346 q40,-9 90,0','#a8673c',4):'')+
        O('M562,352 L566,316 L610,316 L614,352Z','#58b4e8',3)+E(588,316,22,5,'#2b1650',2.6)+(bez.kasika?'':G('translate(588 330)',Crtezi.kasika()));
      stog.innerHTML=bez.tacna?'':G(`translate(${MX.tacna} ${STO})`,Crtezi.tacna+Crtezi.gomila(st.tacna,st));
      kodMase.innerHTML=st.masa?G(`translate(${MX.masa} ${STO+8}) scale(.92)`,Crtezi.tacna+Crtezi.gomila(st.masa,st)):'';
    }
    const visina=g=>g.reduce((a,x)=>a+Crtezi.VIS[x.v],6);
    function uskladi(st){s=st;crtajSto(st);}
    // Руке на тачку на столу (светска висина y), у односу на робота.
    const ruke=(y,r=34,ms=240,x={})=>m.ka(Object.assign({hlx:-r,hrx:r,hly:y-Y,hry:y-Y,kuk:y>300?24:y>270?10:0,gledy:.8},x),ms);
    async function idi(x){if(Math.abs(p.x-x)>14)await m.hod(x,{v:.42,korak:70});}
    // Подигни ствар, пренеси је и спусти на висину y код x.
    async function prenesi(html,ox,oy,x,y,r,bez){
      await idi(ox);await ruke(oy-24,r);Zvuk('uzmi');T.drzi('T',G('translate(0 24)',html));bez();
      await ruke(Math.min(oy,y)-70,r,220);const h=p.hly,k=p.kuk;
      const d=Math.abs(p.x-x);if(d>14){const x1=p.x,sm=Math.sign(x-x1);await Film.traj(d/.42,(q,t)=>{p.x=x1+(x-x1)*q;p.y=Y-Math.abs(Math.sin(t*d/70*Math.PI))*5;p.gled=sm*.8;T.crtaj();},Film.RAVNO);p.y=Y;}
      await ruke(y-24,r,220,{gled:0});Zvuk('spusti');T.drzi('T','');
    }
    const radnje={
      async hleb(k){const sa=k.v==='saTeglom',st=k.stanje,pre=s;
        await prenesi(Crtezi.vekna()+(sa?G('translate(0 -62)',teglaH(pre)):''),MX.vekna,STO-6,MX.tacna,STO-visina(pre.tacna),70,()=>crtajSto(pre,{vekna:1,tegla:sa}));uskladi(st);await m.mir(200);},
      async kriska(k){const pre=s,od=pre.vekna,ox=MX[od==='sto'?'vekna':od],oy=od==='sto'?STO-30:od==='tacna'?STO-40:STO-30;
        await prenesi(Crtezi.kriska(),ox,oy,MX.tacna,STO-visina(pre.tacna),44,()=>{});uskladi(k.stanje);await m.mir(200);},
      async otvori(k){const pre=s,[x,y]=gdeTegla(pre);
        await idi(x);await ruke(y-70,20);for(let i=0;i<2;i++){Zvuk('tup');await m.ka({nagib:5,hlx:-26,hrx:14},110);await m.ka({nagib:-5,hlx:-14,hrx:26},110);}
        Zvuk('pop');uskladi(k.stanje);ispred.innerHTML=G('',Crtezi.poklopac(pre.poklopacNamazan));const e=ispred.firstChild;
        Film.traj(620,(q,t)=>e.setAttribute('transform',`translate(${(x+110*t).toFixed(1)} ${(y-76-150*Math.sin(t*Math.PI)+(STO-y+70)*t).toFixed(1)}) rotate(${(t*540).toFixed(0)})`),Film.RAVNO).then(()=>{ispred.innerHTML='';}).catch(()=>{});
        await m.ka({hlx:-60,hrx:60,hly:-190,hry:-190,nagib:0},180);await m.mir(260);},
      async stavi(k){const pre=s,st=k.stanje,c=k.v,x=MX[c],osn=c==='tacna'?STO-visina(pre.tacna):c==='vekna'?STO-68:STO+8-visina(pre.masa)*.92;
        await prenesi(teglaH(pre),MX.tegla,STO+2,x,osn,30,()=>crtajSto(pre,{tegla:1}));uskladi(st);await m.mir(200);},
      async razmazi(k){const pre=s,[tx,ty]=gdeTegla(pre);
        await idi(MX.kasika);await m.ka({hrx:10,hry:300-Y,kuk:20,gledy:1},220);Zvuk('uzmi');crtajSto(pre,{kasika:1});T.drzi('D',G('rotate(24)',Crtezi.kasika()));await m.ka({hrx:50,hry:-170},180);
        await idi(tx);
        if(k.v==='poklopac'){for(let i=0;i<4;i++){await m.ka({hrx:14,hry:ty-60-Y,kuk:14},110);Zvuk('tup');await m.ka({hry:ty-96-Y},90);}}
        else{
          T.drzi('D',G('rotate(180)',Crtezi.kasika()));await m.ka({hrx:4,hry:ty-128-Y,gledy:1},240);await m.ka({hry:ty-104-Y},160);Zvuk('mazi');T.drzi('D',G('rotate(180)',Crtezi.kasika(1)));await m.ka({hry:ty-150-Y},200);
          await idi(MX.tacna);const y=k.v==='sto'?STO-6:STO-visina(pre.tacna)+(k.v==='tegla'?40:0),r=k.v==='kriska'?30:k.v==='tegla'?26:62;
          for(let i=0;i<3;i++){await m.ka({hrx:-r,hry:y-74-Y,hlx:-76,kuk:12,gledy:1},150);Zvuk('mazi');if(i===1)uskladiSa(k.stanje);await m.ka({hrx:r},190);}
        }
        T.drzi('D','');uskladi(k.stanje);await m.mir(220);},
      async daj(k){const pre=s;await idi(MX.tacna);await ruke(STO-14,84,240);Zvuk('uzmi');T.drzi('T',G('translate(0 14)',Crtezi.tacna+Crtezi.gomila(pre.tacna,pre)));crtajSto(pre,{tacna:1});
        await ruke(STO-26,84,160);const x1=p.x;await Film.traj(620,(q,t)=>{p.x=x1+(640-x1)*q;p.gled=.8;p.hlx=-84+q*70;p.hrx=84+q*36;T.crtaj();});await Film.cekaj(60);Zvuk('spusti');T.drzi('T','');uskladi(k.stanje);
        const g=k.stanje.masa,ok=RobotSvet.nivoi.hleb.uspeh(k.stanje);crtajMasu(ok?'smeh':g.length>1||(g[0]&&g[0].v!=='kriska')?'cudo':'pita');if(ok)Zvuk('mnjam');await m.mir(240);}
    };
    const uskladiSa=st=>{crtajSto(st,{kasika:1});};
    function gdeTegla(st){return st.tegla==='sto'?[MX.tegla,STO+2]:st.tegla==='vekna'?[MX.vekna,STO-68]:st.tegla==='masa'?[MX.masa-20,STO-visina(st.masa.slice(0,st.masa.findIndex(x=>x.v==='tegla')))*.92]:[MX.tacna,STO-visina(st.tacna.slice(0,st.tacna.findIndex(x=>x.v==='tegla')))];}
    function pocni(){uskladi(RobotSvet.nivoi.hleb.svet());ispred.innerHTML='';T.drzi('T','');T.drzi('D','');T.stani({x:430,y:Y});crtajMasu('osmeh');poz.ocisti();poz.gledaj(450,true);}
    const prati=Film.stalno(()=>poz.gledaj(p.x*.6+190));
    pocni();
    return{poz,T,m,radnje,uskladi,pocni,lice:crtajMasu,async kraj(u){if(u)await m.slavi();else await m.ka({hlx:-80,hly:-230,gled:0},220);},ugasi(){prati();poz.ugasi();}};
  }

  /* ---------- соба са штафелајем ---------- */
  function atelje(kutija,dod={}){
    const poz=Pozornica(kutija,Object.assign({sirina:900,ceo:500,najmanje:600},dod));
    poz.sloj(`${R(-600,-700,2100,1140,0,'#f28c8c')}${niz(28,i=>[-6,-5,-4,-3,-2,-1,0,1,2,3,4,5,6].map(j=>K(-584+i*78+(j&1)*39,-50+j*74,6,'#f7a7a2')).join(''))}${R(-600,424,2100,110,0,'#8a5a9a')}${niz(4,i=>S(`M-600,${446+i*20} H1500`,'#774a88',2.4))}${R(-600,414,2100,14,0,'#fff1dd')}
      ${E(560,470,230,22,'#ffcc33')}${E(560,470,204,16,'#ffe08a')}
      ${R(770,250,110,166,6,'#a8693f',3)}${R(780,262,90,40,3,'#8a5230',2)}${R(780,312,90,40,3,'#8a5230',2)}${R(780,362,90,44,3,'#8a5230',2)}${['#2d63c8','#e8681a','#2f9644','#f2b400','#7a3db8'].map((b,i)=>R(786+i*16,268,12,34,2,b,2)).join('')}${['#c8283c','#2f9644','#2d63c8'].map((b,i)=>R(790+i*24,322,17,30,2,b,2)).join('')}
      ${R(806,216,40,34,5,'#58b4e8',3)}${['#c8283c','#f2b400','#2f9644','#7a3db8'].map((b,i)=>S(`M${814+i*8},216 l${(i-1.5)*5},-34`,L,8)+S(`M${814+i*8},216 l${(i-1.5)*5},-34`,b,4.5)).join('')}`);
    const zid=poz.sloj();
    poz.sloj(`${S('M470,400 L430,468 M650,400 L690,468 M560,40 L560,-10',L,14)}${S('M470,400 L430,468 M650,400 L690,468 M560,40 L560,-10','#c98a55',8)}${R(398,30,324,364,4,'#c98a55',3.4)}${R(412,40,296,344,2,'#fffdf6',2.6)}${R(388,388,344,16,4,'#a8693f',3.4)}${['#c8283c','#2d63c8','#2f9644'].map((b,i)=>R(600+i*34,380,26,9,3,b,2.4)).join('')}`);
    const list=poz.sloj(),T=Crtezi.Tata();poz.svg.append(T.g);
    const m=Pokret(T,poz),p=T.poza;poz.glava(()=>[p.x,p.y-392]);
    const SR=[560,362],RAZ=1.22;let krug=0;
    const naPapir=(h,x='')=>`<g transform="translate(${SR[0]} ${SR[1]}) scale(${RAZ})" ${x}>${h}</g>`;
    // Где рука шара док црта који део.
    const MESTO={noge:[0,-26,52],telo:[0,-110,60],glava:[0,-190,46],oci:[0,-134,42],usta:[0,-72,34],nos:[0,-104,26]};
    const DEO={boja:'telo',oci:'oci',nos:'nos',usta:'usta',glava:'glava',noge:'noge'};
    async function crtaj(crtez,redovi,reci){
      T.drzi('D',G('rotate(-140)',S('M0,-6 V26',L,11)+S('M0,-6 V26','#7a3db8',7)+P('M-4,26 L4,26 L0,36Z','#7a3db8')));
      if(p.x!==330)await m.hod(330);await m.ka({gled:1,lf:-1,rf:1},120);
      const deo=Crtezi.cudoviste(crtez,true),red=['telo','noge','glava','oci','usta','nos'];
      list.innerHTML=naPapir(['noge','glava','telo','oci','usta','nos'].map(k=>`<g data-deo="${k}" opacity="0">${deo[k]||''}</g>`).join(''));
      for(const k of red){
        const r=redovi.find(x=>DEO[x.osobina]===k),e=list.querySelector(`[data-deo="${k}"]`),[mx,my,sr]=MESTO[k];
        if(!deo[k])continue;
        if(r)reci(r.tekst);
        const cx=SR[0]+mx*RAZ-p.x,cy=SR[1]+my*RAZ-p.y;await m.ka({hrx:Math.min(cx-sr,96),hry:cy,nagib:6,glava:3},180);
        const n=r?4:3;
        for(let i=0;i<n;i++){Zvuk('crta');await Promise.all([m.ka({hrx:Math.min(cx+(i%2?-sr:sr)*.6,150),hry:cy+((i%3)-1)*14,nagib:i%2?4:10},120,Film.RAVNO),i===1?Film.traj(200,q=>e.setAttribute('opacity',q.toFixed(2))):null]);}
        e.setAttribute('opacity',1);
        if(r){await m.ka({gled:0,hrx:66,hry:-150,nagib:0,glava:-3},180);await Film.cekaj(Math.max(500,poz.citanje(r.tekst)-500));poz.blicno&&poz.blicno();
          if(poz.poslikaj)await poz.poslikaj(r.sta);await m.ka({gled:1},100);}
      }
      T.drzi('D','');await m.mir(200);
    }
    function naZid(crtez){const i=krug++%4,x=[184,190,182,96][i],y=[34,144,254,90][i];zid.insertAdjacentHTML('beforeend',G(`translate(${x} ${y}) rotate(${[-5,4,-3,6][i]})`,R(-38,-50,76,92,2,'#fffdf6',2.6)+G('translate(0 36) scale(.33)',Crtezi.cudoviste(crtez))+K(0,-46,4.5,'#e5364c',2)));}
    function pocni(){zid.innerHTML='';krug=0;list.innerHTML='';T.drzi('D','');T.stani({x:230,y:446});poz.ocisti();poz.gledaj(448,true);}
    pocni();
    return{poz,T,m,crtaj,naZid,pocni,list,zid,async kraj(u){if(u)await m.slavi();},ugasi(){poz.ugasi();}};
  }
  return{hodnik,kuhinja,atelje,zidKuhinje,stoKuhinje};
})();

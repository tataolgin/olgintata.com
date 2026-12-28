// Сцене за Лопту (двориште као мрежа, робот иде поље по поље) и Излет (три помагача са кутијама).
(()=>{
  const C=Crtezi,{P,O,S,K,E,R,G,L,niz}=C,{leti,prsni,nebo,oblak,brda,ograda,trava,cvetic,kap,mlaz}=RobotScene.alat;

  /* ---------- Лопта ---------- */
  function lopta(kutija){
    const N=RobotSvet.nivoi.lopta,poz=Pozornica(kutija,{sirina:1000,najmanje:1000,nize:110});
    // Поље (x, y) у слику: редови су ближи и шири што су ниже.
    const REDY=[176,262,362,474],sir=y=>118+(y-176)*.115,tackaY=y=>{ // y може да буде разломак; ван мреже се брзо удаљава
      if(y<0)return 176+y*40;if(y>3)return 474+(y-3)*330;const a=Math.floor(y),b=Math.min(3,a+1);return REDY[a]+(REDY[b]-REDY[a])*(y-a);};
    const polje=(x,y)=>{const Y=tackaY(y),w=sir(Math.max(150,Math.min(490,Y)));let X=500+(x-2.5)*w;if(x<0)X+=x*90;if(x>5)X+=(x-5)*90;return[X,Y,Math.max(.14,(y<0?.46+y*.14:.46+(Math.min(Y,520)-176)*.0008))];};
    const IV=[134,218,310,416,516],u=(x,y)=>[500+(x-3)*sir(y),y];
    const cel=(x,y,b)=>P(`M${u(x,IV[y]).join()} L${u(x+1,IV[y]).join()} L${u(x+1,IV[y+1]).join()} L${u(x,IV[y+1]).join()}Z`,b);
    poz.sloj(nebo('nebo-lo',-900,1900)+K(150,-120,44,'#ffd84d')+K(150,-120,60,'#ffd84d',0,'opacity=".25"')+oblak(330,-150)+oblak(640,-80,.9)+G('translate(0 -236)',brda(-900,1900))+R(-900,126,2800,900,0,'#6fb558'));
    const iza=poz.sloj();poz.sloj(ograda(-890,1880,52)+niz(4,y=>niz(6,x=>cel(x,y,(x+y)%2?'#7cc065':'#8bcc72')))+[[60,250],[30,400],[950,240],[975,420],[300,560],[700,580]].map(a=>cvetic(...a)).join(''));
    const strela=poz.sloj(),redovi=[0,1,2,3].map(()=>{const g=poz.sloj();g.innerHTML='<g></g><g></g>';return g;}),ispred=poz.sloj();
    const T=C.Tata(),wrap=document.createElementNS(C.NS,'g');wrap.append(T.g);
    const m=Pokret(T,poz),p=T.poza;let s=null,poX=0,poY=0,put=[0,0,1];
    T.nosXY=()=>[put[0]+p.x*put[2],put[1]+(p.y-273+p.kuk)*put[2]];poz.glava(()=>[put[0],put[1]-392*put[2]]);
    function stani(x,y){poX=x;poY=y;put=polje(x,y);wrap.setAttribute('transform',`translate(${put[0].toFixed(1)} ${put[1].toFixed(1)}) scale(${put[2].toFixed(3)})`);
      const r=Math.round(y),d=y<-.3?iza:y>3.4?ispred:redovi[Math.max(0,Math.min(3,r))];if(wrap.parentNode!==d)d.append(wrap);wrap.style.opacity=y<-1.6?Math.max(0,1-(-1.6-y)*1.2):1;}
    const LICE=[{gled:1,lf:1,rf:1,lx:-10,rx:12},{gled:0,lf:-1,rf:1,lx:-24,rx:24},{gled:-1,lf:-1,rf:-1,lx:-12,rx:10},{gled:0,lf:-1,rf:1,lx:-22,rx:22}];
    function okreni(d){T.ledja(d===3);Object.assign(p,LICE[d],{ly:0,ry:0,lr:0,rr:0,nagib:0});T.crtaj();}
    function crtajStrelu(st){if(!N.unutra(st.x,st.y)){strela.innerHTML='';return;}
      // стрелица на трави: облик у мери поља, па се спљошти са погледом
      const[dx,dy]=[[1,0],[0,1],[-1,0],[0,-1]][st.s],t=(a,b)=>{const gx=st.x+dx*a-dy*b,gy=st.y+dy*a+dx*b,q=polje(Math.max(-.6,Math.min(5.6,gx)),Math.max(-.45,Math.min(3.12,gy)));return q[0].toFixed(1)+','+q[1].toFixed(1);};
      strela.innerHTML=O(`M${t(.34,-.1)} L${t(.6,-.1)} L${t(.6,-.24)} L${t(.94,0)} L${t(.6,.24)} L${t(.6,.1)} L${t(.34,.1)}Z`,'#ffcc33',3);}
    const STV={ves:(st)=>S('M-66,0 V-150 M66,0 V-150',L,10)+S('M-66,0 V-150 M66,0 V-150','#a8693f',6)+S('M-66,-140 Q0,-128 66,-140',L,3)+(st.kosulja?'':G('translate(-14 -30) scale(.86)',C.bluza))+G('translate(44 -112) rotate(8) scale(.9)',C.carapa),
      bara:()=>G('translate(0 4)',C.bara(62)),zbun:()=>P('M-70,6 C-86,-30 -56,-56 -36,-48 C-30,-80 14,-86 26,-60 C54,-74 84,-40 68,6Z','#4e9a45',`stroke="${L}" stroke-width="3"`)+[[-30,-26],[6,-44],[34,-22],[-4,-14]].map(a=>K(a[0],a[1],5,'#e5364c',2)).join(''),patuljak:()=>C.patuljak,drvo:()=>C.drvo()};
    function crtajStvari(st){
      redovi.forEach((g,r)=>{g.children[0].innerHTML=Object.entries(N.stvari).filter(([k])=>+k[2]===r).map(([k,v])=>{if(v==='patuljak'&&st.ima==='patuljak')return'';const q=polje(+k[0],r);return G(`translate(${q[0].toFixed(1)} ${(q[1]-(v==='bara'?0:v==='drvo'||v==='ves'?12:4)).toFixed(1)}) scale(${(q[2]*{drvo:1.3,bara:1.35,patuljak:1.15,ves:1.3,zbun:1.15}[v]).toFixed(3)})`,STV[v](st));}).join('');g.children[1].innerHTML='';});
      if(st.lopta){const q=polje(...st.lopta);redovi[st.lopta[1]].children[1].innerHTML=G(`translate(${q[0].toFixed(1)} ${(q[1]+10).toFixed(1)}) scale(${(q[2]*1.7).toFixed(3)})`,C.lopta);}
    }
    const U_RUCI={lopta:()=>G('scale(1.7)',C.lopta),kokoska:()=>G('scale(1.5)',C.kokoska),carapa:()=>G('translate(0 -30) scale(1.4)',C.carapa),zaba:()=>G('scale(1.5)',C.zaba),jez:()=>G('scale(1.5)',C.jez),patuljak:()=>G('scale(1.5)',C.patuljak),vazduh:()=>S('M-30,-30 a30,30 0 1 1 30,30','#fff',5,'stroke-dasharray="7 9"')};
    function uskladi(st){s=st;crtajStvari(st);crtajStrelu(st);T.d.preko.innerHTML=st.kosulja?C.bluza:'';T.d.dodatak.innerHTML=st.grana?C.grana:'';T.drzi('T',st.ima&&N.unutra(st.x,st.y)?U_RUCI[st.ima]():'');stani(st.x,st.y);okreni(st.s);
      if(st.ima)Object.assign(p,{hlx:-40,hrx:40,hly:-150,hry:-150});T.crtaj();}
    async function korak(x,y,ms,o={}){const x1=poX,y1=poY,d=s.s;let l=false;await Film.traj(ms,(k,t)=>{stani(x1+(x-x1)*t,y1+(y-y1)*t);const f=Math.sin(t*Math.PI*2);
      if(d===0||d===2){const z=d?-1:1;p.lx=-9*z-z*f*24;p.rx=9*z+z*f*24;p.ly=-Math.max(0,f)*12;p.ry=-Math.max(0,-f)*12;}else{p.ly=-Math.max(0,f)*20;p.ry=-Math.max(0,-f)*20;}
      p.y=-Math.abs(Math.sin(t*Math.PI*2))*(o.skok||5);if(!s.ima){p.hlx=-62-f*14;p.hrx=62-f*14;}if(o.usput)o.usput(t);if(!l&&t>.5){l=true;Zvuk('korak');}T.crtaj();},Film.RAVNO);p.y=0;p.lx=LICE[d].lx;p.rx=LICE[d].rx;p.ly=p.ry=0;T.crtaj();}
    async function hodaj(k){
      strela.innerHTML='';let st=JSON.parse(JSON.stringify(s)),gdeL=st.lopta;const n=k.put.length,dug=n>4;
      for(const q of k.put){
        if(q.sta==='drvo'){const x1=poX,y1=poY;await Film.traj(170,t=>stani(x1+(q.tx-x1)*.34*t,y1+(q.ty-y1)*.34*t));Zvuk('bup');const c=polje(q.tx,q.ty);prsni(ispred,E(0,0,9,5,'#5cab50',2),10,c[0],c[1]-120,90,60);await m.ka({glava:-14,nagib:-10*(k.stanje.s===2?-1:1),hly:-190,hry:-190},140);await Film.traj(200,t=>stani(poX+(x1-poX)*t,poY+(y1-poY)*t));await m.ka({glava:0,nagib:0,hly:-122,hry:-122},220);continue;}
        const van=!N.unutra(q.x,q.y),ms=van?150:dug?250:400;let kap2=false;
        await korak(q.x,q.y,ms,{skok:q.sta==='zbun'?16:5,usput:t=>{if(kap2||t<.55)return;kap2=true;const c=polje(q.x,q.y);
          if(q.sta==='bara'){Zvuk('pljus');prsni(ispred,kap,11,c[0],c[1]-6,110,190);}
          if(q.sta==='ves'&&!st.kosulja){st.kosulja=true;Zvuk('mazi');crtajStvari(st);T.d.preko.innerHTML=C.bluza;}
          if(q.sta==='zbun'){Zvuk('mazi');prsni(ispred,E(0,0,9,5,'#5cab50',2),12,c[0],c[1]-40,110,170);if(!st.grana){st.grana=true;T.d.dodatak.innerHTML=C.grana;}}
          if(q.sut){const od=polje(...gdeL),kd=polje(...q.sut);st.lopta=null;crtajStvari(st);Zvuk('skok');const kraj=gdeL=q.sut.slice();leti(ispred,G(`scale(${(od[2]*1.7).toFixed(2)})`,C.lopta),[od[0],od[1]+10],[kd[0],kd[1]+10],{h:46,ms:330,r:300}).then(()=>{if(gdeL!==kraj)return;st.lopta=kraj;Zvuk('tup');if(s!==null&&!st.gotovo)crtajStvari(st);}).catch(()=>{});}}});
        if(q.usao){Zvuk('ha');}
      }
      st.gotovo=true;await Film.cekaj(k.put.some(q=>q.sut)?260:60);
    }
    const radnje={jedan:hodaj,tri:hodaj,napred:hodaj,
      async levo(k){await okret(k);},async desno(k){await okret(k);},
      async lopta(k){
        if(k.v==='van'){Zvuk('ha');const lev=put[0]<500,x=Math.max(70,Math.min(930,put[0])),y=Math.max(280,Math.min(470,put[1]));for(let q=0;q<2;q++){await leti(ispred,G(`scale(${lev?.9:-.9} .9)`,C.kokoska),[lev?-50:1050,y],[lev?90:910,y],{h:34,ms:420});Zvuk('ne');await leti(ispred,G(`scale(${lev?-.9:.9} .9)`,C.kokoska),[lev?90:910,y],[lev?-50:1050,y],{h:34,ms:420});}return;}
        await m.ka({kuk:58,hlx:-16,hrx:20,hly:-16,hry:-16,gledy:1},240);Zvuk('uzmi');const st=k.stanje;if(k.v==='lopta')crtajStvari(st);if(k.v==='patuljak'){crtajStvari(st);await m.protresi(360,4);}T.drzi('T',U_RUCI[k.v]());await m.ka({kuk:0,hlx:-40,hrx:40,hly:-150,hry:-150,gledy:0},k.v==='patuljak'?620:260);if(k.v==='zaba'){Zvuk('pljus');}await Film.cekaj(140);}
    };
    async function okret(k){Zvuk('korak');strela.innerHTML='';await m.ka({sx:.12},130);okreni(k.stanje.s);crtajStrelu(k.stanje);await m.ka({sx:1},150);if(k.foto){for(let q=0;q<3;q++){await m.ka({glava:12,nagib:5},130);await m.ka({glava:-12,nagib:-5},130);}await m.ka({glava:0,nagib:0},100);}}
    function pocni(){ispred.innerHTML='';'LDT'.split('').forEach(q=>T.drzi(q,''));T.stani({});uskladi(N.svet());poz.ocisti();poz.gledaj(500,true);}
    pocni();
    return{poz,T,m,radnje,uskladi,pocni,async kraj(u){if(u){okreni(1);for(let q=0;q<2;q++){await m.ka({hly:-250,hry:-250,y:-16},150);await m.ka({y:0},130);}}},ugasi(){poz.ugasi();}};
  }

  /* ---------- Излет ---------- */
  const BOJAK={zarko:'#f0762a',zlatko:'#ffcc33',travka:'#2f9644'};
  function izlet(kutija){
    const poz=Pozornica(kutija,{sirina:1300}),KO=['zarko','zlatko','travka'];
    poz.sloj(nebo('nebo-i',-500,1900)+K(1140,-10,44,'#ffd84d')+K(1140,-10,60,'#ffd84d',0,'opacity=".25"')+oblak(520,-30)+oblak(860,20,.8)+brda(-500,1900)+trava(-500,1900)+
      // кућа
      R(-500,60,560,370,0,'#ffd9a0',3)+R(-500,40,580,34,6,'#c8283c',3)+O('M-60,430 V196 Q-60,184 -48,184 H22 Q34,184 34,196 V430Z','#1f9d94',3)+K(18,316,6,'#ffcc33',2.6)+
      G('translate(1210 440) scale(1.2)',C.drvo())+[[760,470],[840,490],[1100,486],[700,488]].map(a=>cvetic(...a)).join(''));
    const T=C.Tata();
    // клупа са стварима
    poz.sloj(ograda(120,560,330)+R(96,392,330,14,4,'#c98a55',3)+S('M116,406 V446 M406,406 V446',L,9)+S('M116,406 V446 M406,406 V446','#a8693f',4)+
      [136,176].map(x=>G(`translate(${x} ${392-(x===176?0:0)}) scale(.7)`,C.cebe)).join('')+G('translate(156 371) scale(.7)',C.cebe)+G('translate(232 392) scale(.8)',C.hlebM)+G('translate(262 392) scale(.8)',C.hlebM)+G('translate(326 392)',O('M-34,-24 L34,-24 L26,0 L-26,0Z','#58b4e8',3)+E(0,-24,34,7,'#bfe8fa',2.6))+G('translate(384 392) scale(.8)',C.flasa())+G('translate(406 392) scale(.8)',C.flasa()));
    const kap0=poz.sloj(ograda(690,1160,330)),lev=poz.sloj();
    // капија
    poz.sloj(S('M584,446 V236 M668,446 V236',L,15)+S('M584,446 V236 M668,446 V236','#fff7e6',9)+S('M578,240 Q626,196 674,240',L,13)+S('M578,240 Q626,196 674,240','#fff7e6',7));
    poz.svg.append(T.g);const trag=poz.sloj(),liv=poz.sloj(),deca=poz.sloj(),ispred=poz.sloj();
    const m=Pokret(T,poz),p=T.poza,Y=446;let s=null,govori=null,kam=300;
    const MESTA={zarko:[850,440],zlatko:[985,434],travka:[1120,440]},POC={zarko:[150,486],zlatko:[270,490],travka:[390,486]};let d={};
    KO.forEach(k=>{const g=document.createElementNS(C.NS,'g');deca.append(g);d[k]={g,x:0,y:0,izr:''};});
    const NOS={cebe:G('scale(1.05)',C.cebe),hleb:C.hlebM,flasa:C.flasa(),voda:O('M-20,-6 Q0,-26 20,-6 Q16,10 0,10 Q-16,10 -20,-6Z','#7cc8ec',2.6),sve:G('scale(.95)',C.sveSve)};
    const teret=n=>{let y=0;return n.map(v=>{const h=G(`translate(0 ${y})`,NOS[v]);y-={cebe:32,hleb:34,flasa:0,voda:20,sve:0}[v];return v==='flasa'?G('translate(30 4)',NOS.flasa):h;}).join('');};
    function crtajDete(k,n,x=d[k].x,y=d[k].y,izr=d[k].izr){const o=d[k];o.x=x;o.y=y;o.izr=izr;const nos=n===undefined?s.nosi[k]:n;o.n=nos;const duh=nos.filter(v=>v==='cebe').length>1;
      o.g.innerHTML=G(`translate(${x.toFixed(1)} ${(y-190*.94).toFixed(1)}) scale(.94)`,C.dete(k,'osmeh',nos.length&&!duh?'cekaju':'uzTelo',C.kutijaDete(BOJAK[k],izr))+(duh?G('translate(0 -74)',O('M-62,4 Q-30,-8 0,-8 Q34,-8 62,4 L78,196 Q40,214 0,204 T-78,196Z','#e5364c',3)+S('M-66,60 H66 M-70,112 H70 M-74,162 H74 M-26,-4 L-34,204 M26,-4 L34,204','#fff',5,'opacity=".85"')):nos.length?G('translate(0 80) scale(.82)',teret(nos)):''));}
    poz.glava(()=>govori?[d[govori].x,d[govori].y-262-(d[govori].n&&d[govori].n.includes('sve')?0:0)]:[p.x,p.y-392]);
    const IZVOR={cebe:[156,360],hleb:[246,380],voda:[326,362],flasa:[394,360],treba:[246,380],sve:[250,340]};
    async function hodaDete(k,x2,o={}){const e=d[k],x1=e.x,y1=e.y,y2=o.y||y1,D=Math.abs(x2-x1),n=Math.max(1,Math.round(D/52));let q=0;await Film.traj(D/(o.v||.36),t=>{const x=x1+(x2-x1)*t;crtajDete(k,o.n,x,y1+(y2-y1)*t-Math.abs(Math.sin(t*n*Math.PI))*9);if(o.usput)o.usput(x);if(t*n>q){q++;Zvuk('korak');}},Film.RAVNO);e.y=y2;crtajDete(k,o.n,x2,y2);}
    function crtajLivadu(st){
      if(!st.kraj){liv.innerHTML='';return;}const na=KO.filter(k=>st.gde[k]==='livada'),n=na.flatMap(k=>st.nosi[k]),i=x=>n.includes(x),hl=n.filter(x=>x==='hleb').length,ima=i('cebe');
      liv.innerHTML=(ima?G('translate(985 470)',C.cebeRas(150)):G('translate(985 474)',O('M-46,8 Q-20,-34 4,-34 Q26,-32 48,8Z','#8a5a34',3)+K(0,-20,4,'#3a2218')+niz(6,q=>G(`translate(${-150+q*52+(q>2?40:0)} ${6+q%2*8})`,C.mrav(q%2&&hl?R(-5,-6,10,6,2,'#e0a45c',1.6):'')))))+
        niz(hl,q=>G(`translate(${930+q%3*56-(q>2?-20:0)} ${476-(q>2?26:0)})`,C.hlebM))+(i('flasa')?G('translate(1068 482)',C.flasa()):'');
    }
    function uskladi(st){s=st;KO.forEach(k=>{const van=st.gde[k]==='livada';if(st.kraj&&van)crtajDete(k,[]);else crtajDete(k);});crtajLivadu(st);}
    const radnje={
      async uzmi(k){const ko=k.ko,e=d[ko];govori=ko;kam=300;const v=k.v,n0=s.nosi[ko].slice(),od=IZVOR[k.v==='hleb'&&k.stanje.nosi[ko].length?'hleb':v]||[250,360];await hop(ko);Zvuk('uzmi');
        await leti(ispred,NOS[v],od,[e.x,e.y-128],{h:v==='sve'?60:90,ms:v==='sve'?620:420,s1:v==='sve'?.3:1});Zvuk('spusti');if(v==='voda')prsni(ispred,kap,6,e.x,e.y-110,30,60);crtajDete(ko,k.stanje.nosi[ko]);s=k.stanje;await hop(ko);if(v==='sve')e.izr='cudo';},
      async stoji(k){govori=k.ko;kam=300;await hop(k.ko);d[k.ko].izr='cudo';crtajDete(k.ko);await Film.cekaj(260);},
      async idi(k){const ko=k.ko,v=k.v,e=d[ko];govori=ko;
        if(v==='zaglavljen'){await hodaDete(ko,560,{y:474});Zvuk('bup');for(let q=0;q<4;q++){crtajDete(ko,undefined,566,474);await Film.cekaj(70);crtajDete(ko,undefined,554,474);await Film.cekaj(70);}crtajDete(ko,undefined,562,474);prsni(ispred,C.oblacic,5,600,380,60,70);return;}
        if(v==='guzva'){const iza=KO.filter(x=>d[x].red).length;e.red=1;await hodaDete(ko,430-iza*110,{y:488});e.izr='cudo';crtajDete(ko);return;}
        const[x2,y2]=MESTA[ko];if(v==='curi'){let zad=e.x;await hodaDete(ko,x2,{y:y2,n:s.nosi[ko],usput:x=>{if(x-zad>34){zad=x;trag.insertAdjacentHTML('beforeend',G(`translate(${x} 482)`,E(0,0,9,3.4,'#8fd0f0',1.8)));Zvuk('tup');}}});e.izr='cudo';}
        else await hodaDete(ko,x2,{y:y2});
        s=k.stanje;crtajDete(ko);},
      async livada(k){govori=null;kam=960;if(!k.stanje.vrata&&p.x<700)await m.hod(730,{v:.5});govori=KO.find(x=>k.stanje.gde[x]==='livada');Zvuk('spusti');
        const lose=k.v!=='dobro'&&k.v!=='fali';KO.forEach(x=>{if(k.stanje.gde[x]==='livada')d[x].izr=lose?'cudo':'';});uskladi(k.stanje);await Film.cekaj(700);}
    };
    async function hop(k){const e=d[k],y=e.y;await Film.traj(190,(q,t)=>{crtajDete(k,undefined,e.x,y-Math.sin(t*Math.PI)*16);});crtajDete(k,undefined,e.x,y);}
    function pocni(){s=RobotSvet.nivoi.izlet.svet();govori=null;kam=300;trag.innerHTML=ispred.innerHTML=liv.innerHTML='';KO.forEach(k=>{Object.assign(d[k],{izr:'',red:0});crtajDete(k,[],...POC[k],'');});T.stani({x:510,y:Y});poz.ocisti();poz.gledaj(300,true);}
    const prati=Film.stalno(()=>poz.gledaj(kam===960?960:govori&&d[govori].x>430?d[govori].x:kam));pocni();
    return{poz,T,m,radnje,uskladi,pocni,async kraj(u){govori=null;if(u)await m.slavi();else await m.ka({hrx:80,hry:-230,gled:kam===960?1:-1},220);},ugasi(){prati();poz.ugasi();},BOJAK};
  }
  Object.assign(RobotScene,{lopta,izlet,BOJAK});
})();

// Сличице: картице, циљеви, фотографије за албум и плакати на почетку. Све је од истих цртежа као и сцене.
const Slike=(()=>{
  const C=Crtezi,{P,O,S,K,E,R,G,L}=C;
  const strela=(d)=>S(d,L,9)+S(d,'#e5364c',4.5);
  const vrataIk=O('M30,10 H70 V72 H30Z','#1f9d94',3)+O('M37,18 H63 V38 H37Z','#bfe8f2',2.4)+K(63,48,3.6,'#ffcc33',2.4);
  // robot као слика: иста лутка, само мирна
  function tata(poza,odeca={noge:[],vezane:null},cvor=false,drzi=''){
    const T=C.Tata();T.stani(poza);T.obuci(Object.assign({vezane:null},odeca));if(cvor)T.lupi(true);if(drzi)T.drzi('T',drzi);T.crtaj();return T.g.outerHTML;
  }
  const kes={};const jednom=(k,f)=>kes[k]||(kes[k]=f());
  const KARTE={
    carape:()=>G('translate(30 34) scale(1.25) rotate(-6)',C.carapa)+G('translate(62 44) scale(1.25) rotate(8)',C.carapa),
    patike:()=>G('translate(34 38) scale(1.5)',C.patika('lose')),
    pertle:()=>G('translate(50 52) scale(1.65)',C.masnaNaCarapi),
    vrata:()=>vrataIk+strela('M10,44 q-2,-20 14,-26 M24,18 l-9,-2 M24,18 l-3,9'),
    izadji:()=>S('M34,74 V8 H72 V74',L,8)+S('M34,74 V8 H72 V74','#a8693f',4)+P('M38,12 H68 V72 H38Z','#aee0f5')+P('M38,54 H68 V72 H38Z','#8cc873')+strela('M8,42 H56 M56,42 l-12,-10 M56,42 l-12,10'),
    hleb:()=>G('translate(50 66) scale(.54)',C.vekna()),kriska:()=>G('translate(50 52) scale(.78)',C.kriska()),
    otvori:()=>G('translate(44 78) scale(.78)',C.tegla({otvorena:true}))+G('translate(78 26) rotate(24) scale(.62)',C.poklopac()),
    stavi:()=>G('translate(50 78) scale(.62)',C.kriska()+G('translate(0 -16)',C.tegla({}))),
    razmazi:()=>G('translate(46 72) scale(.74)',C.kriska(true))+G('translate(56 12) rotate(205) scale(.7)',C.kasika(true)),
    daj:()=>G('translate(50 44) scale(.68)',C.glava('masa','smeh'))
  };
  // Исто име картице сме да постоји у више нивоа, па нови нивои сличицу уписују као „ниво/картица”.
  const karta=(id,nivo)=>{const k=KARTE[nivo+'/'+id]?nivo+'/'+id:id;return jednom('k-'+k,()=>C.svg('0 0 100 80',KARTE[k]()));};
  const osoba=(o,v)=>jednom('o-'+o+v,()=>{ // сличица за изјаву о чудовишту
    const osn={boja:'zelena',oci:'dva',nos:'bez',usta:'osmeh',glava:'x',noge:'dve'};
    if(v==='magla')return C.svg('0 0 100 80',C.T(50,58,'?',52,'#7a3db8'));
    osn[o]=v;const d=C.cudoviste(osn,true);
    const vb={boja:'-95 -200 190 210',oci:'-62 -176 124 80',nos:'-52 -134 104 64',usta:'-48 -98 96 58',glava:'-72 -256 144 100',noge:'-74 -62 148 66'}[o];
    return C.svg(vb,o==='boja'?d.noge+d.telo:o==='noge'?d.noge:o==='glava'?d.glava+d.telo:d.telo+(o==='nos'&&v==='bez'?S('M-24,-116 L24,-90 M24,-116 L-24,-90','#fff',5):d[o]));
  });
  // Особина уопште, без одговора: шта се описује, а не какво је на узору.
  const osobina=o=>o==='boja'?jednom('boja',()=>C.svg('0 0 100 80',O('M50,8 C82,8 94,28 92,44 C90,58 74,52 68,58 C62,64 70,74 54,74 C26,74 8,60 8,40 C8,20 26,8 50,8Z','#fff7e2',3)+[['#e5364c',30,28],['#ffcc33',52,21],['#2f9644',73,31],['#2d63c8',25,48],['#7a3db8',42,60]].map(a=>K(a[1],a[2],7,a[0],2)).join(''))):osoba(o,{oci:'dva',nos:'okrugao',usta:'osmeh',glava:'antene',noge:'dve'}[o]);
  const cudo=(o,x='')=>C.svg('-104 -262 208 274',E(0,2,80,8,'#2b1650',0,'opacity=".16"')+C.cudoviste(o),x);

  /* ---------- фотографије ---------- */
  const poz=(b,h,pod='#c98a55')=>C.svg('0 0 200 200',R(0,0,200,200,0,b)+(pod?R(0,158,200,42,0,pod):'')+h);
  const nebo='#a6dcf5',trava='#7cc065';
  const t=(x,y,s,poza,od,cv,d)=>G(`translate(${x} ${y}) scale(${s})`,tata(poza,od,cv,d));
  const cp=['carape','patike'],pc=['patike','carape'];
  const F={
    klizac:()=>poz(nebo,S('M4,120 H44 M0,140 H36 M10,158 H50','#fff',5)+t(104,180,.44,{lf:1,rf:1,lx:10,rx:46,lr:-14,rr:-20,nagib:-20,gled:1,hlx:-50,hly:-250,hrx:92,hry:-226},{noge:pc}),trava),
    bup:()=>poz('#ffc79a',R(150,0,30,162,0,'#1f9d94',3)+t(86,182,.44,{nagib:-12,glava:-14,hlx:-90,hly:-190,hrx:80,hry:-190},{noge:cp},true)+[[128,30],[142,52],[120,58]].map(([x,y])=>P(`M${x},${y-9} l3,6 l6,3 l-6,3 l-3,6 l-3,-6 l-6,-3 l6,-3Z`,'#ffcc33',`stroke="${L}" stroke-width="2"`)).join('')),
    kengur:()=>poz(nebo,E(100,176,40,6,'#2b1650',0,'opacity=".2"')+t(100,152,.4,{hlx:-88,hly:-190,hrx:88,hry:-190,senka:0,lx:-14,rx:14,lf:1,rf:1},{noge:cp,vezane:'zajedno'})+S('M54,170 q-16,-40 -36,0','#fff',4),trava),
    spoticanje:()=>poz(nebo,t(50,214,.42,{r:88,hrx:90,hry:-270,hlx:-50,hly:-280,senka:0},{noge:cp}),trava),
    bara:()=>poz(nebo,E(100,178,74,15,'#4a9ccc',2.6)+t(100,180,.44,{gledy:1,hlx:-80,hly:-190,hrx:80,hry:-190},{noge:['carape']})+[[48,150],[60,136],[146,140],[156,156]].map(([x,y])=>E(x,y,4,7,'#7cc8ec',2)).join(''),trava),
    bos:()=>poz(nebo,G('translate(70 140) scale(2.1)',C.stopaloBoso)+G('translate(130 140) scale(-2.1 2.1)',C.stopaloBoso)+R(54,20,34,100,0,'#dcc08e',3)+R(112,20,34,100,0,'#dcc08e',3)+[[24,182],[176,180],[100,188]].map(([x,y])=>K(x,y,7,'#fff')+K(x,y,3,'#ffcc33')).join(''),trava),
    zulj:()=>poz(nebo,t(100,180,.44,{rx:14,ry:-44,hrx:22,hry:-60,kuk:14,gledy:1,nagib:6},{noge:['patike'],vezane:'svaka'})+S('M132,150 l10,-8 M136,162 l14,-2','#e5364c',4),trava),
    zajedno:()=>poz('#ffc79a',G('translate(56 120) scale(1.7)',C.patika('')) +G('translate(132 120) scale(1.7)',C.patika(''))+S('M84,112 Q100,140 158,112',L,8)+S('M84,112 Q100,140 158,112','#fdf8ef',4.5)+G('translate(112 126) scale(1.3)',C.masnaNaCarapi)),
    masna:()=>poz('#ffc79a',G('translate(76 116) scale(-1.7 1.7)',C.stopalo(pc,'preko'))+G('translate(128 116) scale(1.7)',C.stopalo(pc,'preko'))+R(52,0,42,84,0,'#dcc08e',3)+R(108,0,42,84,0,'#dcc08e',3)),
    trava:()=>poz(nebo,G('translate(100 172) scale(1.7)',S('M-16,0 q-4,-20 -14,-46 M-6,0 q0,-24 -4,-54 M6,0 q2,-22 8,-52 M16,0 q4,-18 14,-42','#3f8a3a',6)+G('translate(0 -8) scale(1.1)',C.masnaNaCarapi)),trava),
    vazduh:()=>poz(nebo,t(100,182,.44,{ry:-46,rx:12,hlx:0,hly:-66,hrx:36,hry:-66,kuk:22,gledy:1},{noge:[]})+S('M112,146 q18,-8 26,4 q-2,12 -20,10',"#fff",3,'stroke-dasharray="4 7"'),trava),
    nista:()=>poz('#ffe3a3',t(100,184,.46,{hlx:-88,hly:-170,hrx:88,hry:-170,glava:10})),
    tegla:()=>poz('#35a99c',G('translate(100 170) scale(1.35)',C.kriska()+G('translate(0 -14)',C.tegla({}))),'#e2a869'),
    kula:()=>poz('#35a99c',G('translate(100 180) scale(.86)',C.vekna()+G('translate(0 -62)',C.kriska())+G('translate(0 -78)',C.tegla({}))),'#e2a869'),
    celaVekna:()=>poz('#35a99c',G('translate(100 66) scale(.98)',C.glava('masa','cudo'))+G('translate(100 184) scale(1)',C.vekna()),'#e2a869'),
    veknaNamaz:()=>poz('#35a99c',G('translate(100 168) scale(1.08)',C.vekna(true)),'#e2a869'),
    teglaNamaz:()=>poz('#35a99c',G('translate(100 178) scale(1.7)',C.tegla({namaz:true,otvorena:true})),'#e2a869'),
    sto:()=>poz('#35a99c',O('M22,172 q-10,-20 24,-20 q30,-16 60,-3 q34,-12 62,4 q26,4 14,22 q-26,16 -56,5 q-30,14 -60,2 q-34,6 -44,-10Z','#6b3a1e',3)+S('M50,162 q46,-12 96,0','#a8673c',5)+G('translate(150 150) rotate(200)',C.kasika(true)),'#e2a869'),
    bubanj:()=>poz('#35a99c',G('translate(92 184) scale(1.5)',C.tegla({poklopac:true}))+G('translate(150 18) rotate(222) scale(1.05)',C.kasika())+S('M52,40 l-12,-10 M66,28 l-5,-14 M38,58 h-15','#ffcc33',5),'#e2a869'),
    prazno:()=>poz('#35a99c',G('translate(100 66) scale(.98)',C.glava('masa','pita'))+G('translate(100 176) scale(.96)',C.tacna),'#e2a869'),
    suvo:()=>poz('#35a99c',G('translate(100 160) scale(1.4)',C.kriska())+G('translate(100 60) scale(.8)',C.glava('masa','mirno')),'#e2a869'),
    odMase:()=>poz('#35a99c',G('translate(64 66) scale(.9)',C.glava('masa','desno'))+G('translate(64 184) scale(.7)',C.vekna())+G('translate(152 110) rotate(-12) scale(.62)',C.kriska())+S('M196,76 Q180,96 168,104',L,22)+S('M196,76 Q180,96 168,104','#f7bf9f',16),'#e2a869'),
    blizanci:()=>poz('#f7a7a2',G('translate(56 170) scale(.44)',C.cudoviste({boja:'zelena',oci:'jedno',nos:'bez',usta:'zubi',glava:'rogovi',noge:'dve'}))+G('translate(146 170) scale(.44)',C.cudoviste({boja:'zelena',oci:'jedno',nos:'bez',usta:'zubi',glava:'rogovi',noge:'dve'})),'#fffdf6')
  };
  const CF={trinosa:['nos','ljubicasta'],slavina:['nos','narandzasta'],patika:['glava','zelena'],saksija:['glava','ljubicasta'],sedam:['oci','narandzasta'],naocare:['oci','zelena'],cibzar:['usta','ljubicasta'],truba:['usta','zelena'],tockovi:['noge','narandzasta'],opruge:['noge','ljubicasta'],deset:['noge','zelena'],karo:['boja','karo'],tufne:['boja','tufne']};
  Object.keys(CF).forEach(k=>{F[k]=()=>{const o={boja:CF[k][1],oci:'dva',nos:'bez',usta:'osmeh',glava:'antene',noge:'dve'};if(CF[k][0]!=='boja')o[CF[k][0]]=k;return poz('#fffdf6',G('translate(100 186) scale(.7)',C.cudoviste(o)),'');};});
  const foto=id=>jednom('f-'+id,F[id]);

  const cilj={
    patike:()=>jednom('c-patike',()=>poz(nebo,t(100,184,.46,{hlx:-84,hly:-250,hrx:84,hry:-250},{noge:cp,vezane:'svaka'}),trava)),
    cudoviste:()=>jednom('c-cudoviste',()=>poz('#f7a7a2',R(30,14,140,176,3,'#fffdf6',3)+G('translate(100 180) scale(.66)',C.cudoviste({boja:'ljubicasta',oci:'tri',nos:'okrugao',usta:'jezik',glava:'antene',noge:'cetiri'})),'#8a5a9a')),
    hleb:()=>jednom('c-hleb',()=>poz('#35a99c',G('translate(100 74) scale(1.1)',C.glava('masa','smeh'))+G('translate(100 176) scale(1.25)',C.kriska(true)),'#e2a869'))
  };
  return{karta,osoba,osobina,cudo,foto,cilj,tata,poz,nebo,trava,KARTE,F,t,strela,jednom};
})();

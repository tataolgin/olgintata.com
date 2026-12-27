// Сличице за Тајну и Папагаја: картице, циљеви и фотографије.
// Ствари које деле сличице и сцене.
Slike.stvari=(()=>{
  const C=Crtezi,{P,O,S,K,E,R,G,L,T:TX,niz}=C;
  const poklonK=E(0,2,40,6,'#2b1650',0,'opacity=".15"')+R(-34,-48,68,48,3,'#58b4e8',3)+R(-39,-60,78,15,3,'#7cc8ec',3)+R(-7,-60,14,60,0,'#e5364c',2.4)+O('M0,-60 Q-30,-88 -32,-70 Q-28,-58 0,-60Z','#e5364c',2.6)+O('M0,-60 Q30,-88 32,-70 Q28,-58 0,-60Z','#e5364c',2.6);
  const tortaK=(v=1)=>G(`scale(${v})`,O('M-52,0 V-44 Q-52,-52 -44,-52 H44 Q52,-52 52,-44 V0Z','#ffb3cf',3)+P('M-52,-34 q13,17 26,0 t26,0 t26,0 t26,0 V-46 Q52,-52 44,-52 H-44 Q-52,-52 -52,-46Z','#fff',`stroke="${L}" stroke-width="2.4"`)+[-26,0,26].map((x,i)=>R(x-3,-76,6,24,1,['#2d63c8','#2f9644','#7a3db8'][i],2)+O(`M${x},-92 q-6,9 0,13 q6,-4 0,-13Z`,'#ffcc33',1.8)).join(''));
  // орман: otv 0 до 1 отвара врата, u је оно што је унутра, zam је умотан
  function orman(otv=0,u='',zam=false){
    const w=84,q=1-otv*.78,krilo=(sm)=>G(`translate(${sm*w} 0) scale(${q.toFixed(2)} 1)`,R(sm<0?0:-w,-262,w,250,3,'#e8a24a',3)+R(sm<0?12:-w+12,-248,w-24,100,3,'#f0b45e',2.4)+R(sm<0?12:-w+12,-134,w-24,108,3,'#f0b45e',2.4)+K(sm<0?w-10:-w+10,-138,5,'#ffe08a',2.2));
    if(zam)return E(0,2,110,10,'#2b1650',0,'opacity=".15"')+R(-96,-276,192,276,5,'#58b4e8',3)+niz(24,i=>K(-78+(i%6)*31+(Math.floor(i/6)%2)*12,-246+Math.floor(i/6)*66,5,'#bfe8fa')).toString()+R(-14,-276,28,276,0,'#e5364c',3)+R(-96,-160,192,26,0,'#e5364c',3)+O('M0,-150 Q-70,-212 -76,-160 Q-66,-126 0,-150Z','#e5364c',3)+O('M0,-150 Q70,-212 76,-160 Q66,-126 0,-150Z','#e5364c',3)+K(0,-150,14,'#ff7a8a',3);
    return E(0,2,110,10,'#2b1650',0,'opacity=".15"')+R(-104,-284,208,18,5,'#c97a14',3)+R(-94,-270,188,264,4,'#6b4326',3)+S('M-90,-96 H90 M-90,-186 H90',L,6)+S('M-90,-96 H90 M-90,-186 H90','#a8693f',3)+(otv?G('translate(-50 -99) scale(.8)',C.knjige)+G('translate(46 -188) scale(.7)',C.meda):'')+`<g>${u}</g>`+krilo(-1)+krilo(1)+R(-90,-8,20,10,2,'#c97a14',2.6)+R(70,-8,20,10,2,'#c97a14',2.6);
  }
  const nota=(x,y,z='♪',b='#7a3db8',v=40)=>TX(x,y,z,v,b,'stroke="#fff" stroke-width="7" paint-order="stroke"');
  const perje=G('translate(0 -58)',O('M-6,6 Q-48,-30 -40,-66 Q-10,-50 2,2Z','#2f9644',3)+O('M6,6 Q48,-30 40,-66 Q10,-50 -2,2Z','#2d63c8',3)+O('M0,8 Q-22,-40 0,-86 Q22,-40 0,8Z','#e5364c',3)+S('M0,-2 V-62 M-10,-10 L-30,-48 M10,-10 L30,-48','#fff',3,'opacity=".6"'));
  const usi=[-26,26].map(x=>E(x,-92,14,40,'#f4eef6',3,`transform="rotate(${x*.4} ${x} -60)"`)+E(x,-90,6,26,'#ffb3cf',0,`transform="rotate(${x*.4} ${x} -60)"`)).join('');
  const golub=(let_=0)=>S('M-4,0 v8 M5,0 v8','#e8901a',3)+O('M-34,-10 L-54,-6 L-34,-20Z','#8f9bb0',2.6)+O('M-36,-14 Q-24,-34 4,-30 Q10,-52 24,-48 Q38,-44 32,-28 Q34,0 0,0 Q-26,0 -36,-14Z','#aab6c8',3)+(let_?O('M-10,-22 Q-20,-62 -44,-60 Q-34,-30 8,-14Z','#8f9bb0',2.6):O('M-22,-16 Q-6,-28 12,-18 Q4,-4 -14,-6Z','#8f9bb0',2.4))+K(23,-38,2.8,'#2a1a1a')+P('M33,-38 L43,-34 L33,-31Z','#e8901a',`stroke="${L}" stroke-width="2"`);
  const megafon=O('M0,-9 L58,-34 L58,34 L0,9Z','#ffcc33',3)+E(58,0,10,34,'#fff3b8',3)+R(-16,-10,18,20,4,'#e5364c',3)+S('M4,10 L12,30',L,8);
  return{poklonK,tortaK,orman,perje,usi,golub,megafon,nota};
})();
(()=>{
  const C=Crtezi,{P,O,S,K,E,R,G,L,T,niz}=C,{KARTE,F,cilj,poz,strela,jednom}=Slike,{tr,dete,lice,G1,zz,zvezdice,glavaR,RUKE,NOSI}=Slike.alat,{poklonK,tortaK,orman,perje,usi,golub,megafon,nota}=Slike.stvari;
  const LJ='#c9b6ea',POD='#d9a566',ZAV='#a8223a',BINA='#c98a55';
  const balon=(x,y,w,h,t,v,rep='')=>R(x,y,w,h,12,'#fff',3)+(rep?P(rep,'#fff',`stroke="${L}" stroke-width="3" stroke-linejoin="round"`)+R(x+4,y+4,w-8,h-8,9,'#fff'):'')+T(x+w/2,y+h/2+v*.36,t,v,L);
  const uho=(b='#f7bf9f')=>O('M50,70 Q26,58 24,34 Q26,8 52,8 Q78,10 76,36 Q74,52 62,56 Q62,72 50,70Z',b,3.4)+S('M36,34 Q38,20 52,20 Q66,22 64,36 Q60,46 52,42 Q50,34 56,32',L,3.4);
  const prst=O('M42,80 V24 Q42,12 50,12 Q58,12 58,24 V80Z','#f7bf9f',3.2)+S('M45,46 h10 M45,58 h10',L,2.2);
  const lopta15=G('scale(1.5)',C.lopta);
  Object.assign(KARTE,{
    'tajna/zamotaj':()=>G1(50,76,.92,poklonK),'tajna/sakrij':()=>G1(38,78,.27,orman(1,G('translate(0 -6)',poklonK)))+strela('M94,44 H70 M69,44 l10,-9 M69,44 l10,9'),
    'tajna/negovori':()=>balon(6,6,70,46,'',10,'M22,50 L16,68 L40,50Z')+G1(41,45,.44,poklonK)+S('M12,60 L72,2',L,11)+S('M12,60 L72,2','#e5364c',6)+G1(84,60,.3,C.glava('masa','pita')),
    'tajna/reci':()=>balon(4,4,92,52,'',10,'M22,54 L16,72 L42,54Z')+G1(50,49,.46,tortaK())+G1(82,70,.2,C.glava('masa','pita')),
    'tajna/normalno':()=>G1(44,56,.52,C.glava('masa','mirno'))+nota(82,40,'♪','#7a3db8',30)+nota(90,66,'♫','#e5364c',24),
    'tajna/zovi':()=>G1(30,46,.46,C.glava('masa','osmeh'))+strela('M92,58 Q78,76 56,68 M55,68 l13,-5 M55,68 l8,11')+S('M66,20 l12,-8 M70,34 h14',L,4),
    'papagaj/ponavljaj':()=>G1(26,48,.42,C.glava('masa','smeh'))+S('M48,34 q9,12 0,24',L,4)+S('M58,28 q14,18 0,36',L,4)+S('M69,22 q19,24 0,48',L,4)+R(78,28,18,34,3,'#d9a565',3)+K(87,46,4,'#e5364c',2),
    'papagaj/pesma':()=>T(30,58,'♪',50,'#7a3db8')+T(68,50,'♫',50,'#e5364c'),'papagaj/dosta':()=>P('M34,8 H66 L88,30 V54 L66,76 H34 L12,54 V30Z','#e5364c',`stroke="${L}" stroke-width="3.4" stroke-linejoin="round"`)+R(26,35,48,14,3,'#fff',2.6),
    'papagaj/pokloni':()=>G1(54,78,.19,G('translate(0 0)',(()=>{const t=C.Tata();t.stani({nagib:34,glava:22,kuk:16,hlx:10,hly:-70,hrx:88,hry:-150,senka:0});t.crtaj();return t.g.outerHTML;})()))+strela('M12,14 Q6,38 20,54 M20,55 l-13,-4 M20,55 l3,-13'),
    'papagaj/tiho':()=>G1(46,44,.6,C.glava('masa','mirno'))+G('translate(20 50) scale(.52)',prst)+T(88,40,'…',34,'#7a3db8'),
    'papagaj/pravilo':()=>uho()+G('translate(56 34) scale(.44)',P('M34,8 H66 L88,30 V54 L66,76 H34 L12,54 V30Z','#e5364c',`stroke="${L}" stroke-width="7" stroke-linejoin="round"`)+R(26,35,48,14,3,'#fff',5))
  });

  const sob=h=>poz(LJ,h,POD),bina=h=>poz(ZAV,niz(5,i=>P(`M${i*42},0 h20 v200 h-20Z`,'#8f1a2f'))+R(0,152,200,48,0,BINA)+S('M0,152 H200','#7a4a28',3)+E(100,182,78,12,'#fff3b8',0,'opacity=".5"')+h,'');
  const rec=(x,y,w,t,v=19,rep)=>R(x,y,w,v*1.75,9,'#fff',3)+(rep?P(rep,'#fff',`stroke="${L}" stroke-width="3" stroke-linejoin="round"`)+R(x+3,y+3,w-6,v*1.75-6,7,'#fff'):'')+T(x+w/2,y+v*1.2,t,v,L);
  const kip=(x,y,s,dod='')=>`<g style="filter:grayscale(1) brightness(1.08)">${tr(x,y,s,{hlx:-60,hly:-262,hrx:92,hry:-170,gled:1,glava:-4})}</g>`+R(x-38,y-4,76,14,3,'#dedbe4',3)+dod;
  Object.assign(cilj,{
    tajna:()=>jednom('c-tajna',()=>sob(dete('masa','smeh',62,72,.62,'cekaju')+G1(62,128,.7,poklonK)+G1(148,176,1.05,tortaK()))),
    papagaj:()=>jednom('c-papagaj',()=>bina(tr(100,186,.42,{hlx:-84,hly:-236,hrx:84,hry:-236},{dod:perje})+nota(34,70,'♪','#ffcc33',44)+nota(168,62,'♫','#fff',44)))
  });
  Object.assign(F,{
    'ta-nesmem':()=>sob(tr(56,188,.42,{nagib:14,glava:10,gled:1,hlx:-36,hly:-140,hrx:36,hry:-140},{T:G('translate(0 24)',poklonK)})+dete('masa','cudo',146,92,.5)+S('M92,46 q10,-6 20,0 M94,58 q10,-4 18,2','#fff',4)),
    'ta-uormanu':()=>sob(G1(158,186,.46,orman())+dete('masa','desno',44,96,.5)+tr(96,188,.36,{nagib:-14,glava:-10,gled:-1,hlx:-60,hly:-236})),
    'ta-gola':()=>sob(tr(54,188,.42,Object.assign({gled:1},NOSI),{T:G('translate(0 26)',lopta15)})+dete('masa','smeh',148,92,.52,'uvis')+zvezdice([[104,60],[112,120]])),
    'ta-masna':()=>sob(tr(54,188,.42,{hlx:-36,hly:-140,hrx:36,hry:-140,gled:1},{T:G('translate(0 24)',poklonK)})+dete('masa','pita',148,92,.52,'lampaL')+T(110,52,'?',46,'#7a3db8','stroke="#fff" stroke-width="7" paint-order="stroke"')),
    'ta-iskreno':()=>sob(G1(152,186,.52,orman(1,G('translate(0 -6)',poklonK)))+tr(76,188,.4,{hrx:92,hry:-200,hlx:-68,hly:-122,gled:-1})+dete('masa','cudo',26,112,.44)),
    'ta-zvizdi':()=>sob(G1(150,188,.52,orman())+tr(82,188,.42,{hlx:-92,hly:-196,hrx:92,hry:-196,gled:-1,gledy:-.8,glava:-6})+nota(30,60)+nota(16,36,'♫','#e5364c',30)),
    'ta-nista':()=>sob(tr(74,188,.42,Object.assign({glava:8},RUKE))+dete('masa','pita',156,92,.5)+rec(86,14,88,'Ништа.',21,'M100,46 L94,62 L116,46Z')),
    'ta-orman':()=>sob(G1(100,190,.62,orman(0,'',true))),
    'ta-gleda':()=>sob(G1(146,188,.56,orman(1))+tr(92,188,.4,{hrx:70,hry:-150,hlx:20,hly:-150,gled:1})+G1(112,140,.5,poklonK)+dete('masa','smeh',28,104,.46)),
    'ta-prst':()=>poz(LJ,G1(100,176,1.75,poklonK)+S('M200,20 Q150,40 108,66',L,30)+S('M200,20 Q150,40 108,66','#f7bf9f',23)+S('M0,150 Q30,120 52,118',L,30)+S('M0,150 Q30,120 52,118','#fff',23),POD),
    'ta-kojutortu':()=>poz(LJ,G1(70,124,.95,C.glava('masa','pita'))+E(146,48,46,36,'#fff',3)+K(112,86,7,'#fff',2.6)+G1(146,74,.52,tortaK())+T(168,140,'?',52,'#7a3db8','stroke="#fff" stroke-width="7" paint-order="stroke"'),POD),
    'ta-glasno':()=>sob(tr(66,188,.42,{hlx:-62,hly:-268,hrx:62,hry:-268,nagib:6,gled:1})+dete('masa','kiselo',152,92,.5,'cekaju')+[0,1,2].map(i=>S(`M${96+i*9},${66-i*7} q${8+i*2},${15+i*6} 0,${30+i*14}`,'#fff',5)).join('')),
    'ta-niko':()=>sob(G1(100,176,1.5,tortaK())+S('M30,40 q10,-10 20,0 M150,40 q10,-10 20,0','#a98fd8',5)),
    'ta-neumotan':()=>sob(G1(150,182,1,tortaK())+dete('masa','smeh',64,72,.62,'cekaju')+G1(64,132,1,C.lopta)),

    'pa-pravilo':()=>bina(tr(76,186,.42,{hlx:-84,hly:-236,hrx:84,hry:-236,glava:-5},{dod:perje})+rec(100,14,96,'престани',17,'M118,42 L106,58 L134,42Z')+rec(116,62,80,'престани',14)),
    'pa-dosta':()=>bina(dete('masa','kiselo',42,92,.52,'uvis')+tr(140,188,.36,{hlx:-88,hly:-250,hrx:88,hry:-250,gled:-1},{dod:perje})+rec(2,34,72,'Доста!',17,'M30,62 L38,78 L48,62Z')+rec(84,2,72,'Доста!',17)),
    'pa-masa':()=>bina(tr(142,186,.42,{gled:-1,hlx:-68,hly:-122,hrx:68,hry:-122},{dod:perje})+G('translate(50 172) rotate(34)',dete('masa','mirno',0,-88,.52))),
    'pa-tiho':()=>bina(tr(70,186,.42,{hrx:52,hry:-226,gled:.6,nagib:-6},{dod:perje,D:G('rotate(-12)',megafon)})+[0,1,2].map(i=>S(`M${126+i*12},${76-i*9} q${12+i*3},${20+i*8} 0,${40+i*17}`,'#fff',6)).join('')+T(162,36,'ТИХО!',18,'#ffcc33',`stroke="${L}" stroke-width="5" paint-order="stroke"`)),
    'pa-sapat':()=>bina(tr(84,186,.42,{hrx:16,hry:-242,nagib:-6,glava:-6,gled:-1})+nota(26,96,'♪','#ffcc33',18)+dete('masa','pita',164,96,.46,'lampaL')),
    'pa-zec':()=>poz('#8cc873',E(100,196,90,16,'#5aa34c')+tr(100,184,.38,{hlx:-40,hly:-196,hrx:40,hry:-196,ly:-26,ry:-26,kuk:8},{dod:usi})+S('M50,186 q8,-8 16,0 M134,186 q8,-8 16,0','#fff',4),''),
    'pa-kip':()=>bina(kip(100,184,.44)),'pa-golub':()=>bina(kip(100,190,.42,G('translate(100 48) scale(-.62 .62)',golub()))),
    'pa-rano':()=>bina(tr(96,186,.44,{nagib:34,glava:22,kuk:16,hlx:10,hly:-70,hrx:88,hry:-150,gled:.6,gledy:1})+T(166,60,'?',46,'#ffcc33',`stroke="${L}" stroke-width="6" paint-order="stroke"`)),
    'pa-mjau':()=>bina(tr(64,186,.42,{hlx:-50,hly:-190,hrx:50,hry:-190,gled:1},{dod:perje})+G1(156,186,.95,C.macka())+rec(96,24,74,'Мјау.',20,'M108,56 L96,70 L122,56Z')),
    'pa-noc':()=>poz('#1b1440',K(168,28,15,'#fff3b8')+K(175,23,13,'#1b1440')+tr(70,188,.42,{glava:6,hlx:-84,hly:-200,hrx:84,hry:-200},{dod:perje})+lice('masa','spava',156,140,.5)+zz(182,92)+rec(104,56,94,'Лаку ноћ.',15,'M114,80 L100,92 L130,80Z')+rec(2,150,84,'Лаку ноћ.',13)+rec(92,14,66,'Лаку ноћ.',10),'#33256f')
  });
})();

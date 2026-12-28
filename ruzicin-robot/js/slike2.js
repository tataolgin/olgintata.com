// Сличице за нове нивое: картице, циљеви и фотографије незгода. Од истих цртежа као и сцене.
(()=>{
  const C=Crtezi,{P,O,S,K,E,R,G,L,T,niz}=C,{KARTE,F,cilj,poz,nebo,trava,strela,jednom}=Slike;
  const KUH='#35a99c',STO='#e2a869',SOBA='#bfe3c4',POD='#d9a566';
  // робот са стварима које носи: dod (на кутији), preko (преко кошуље), T и D (у рукама)
  function tr(x,y,s,poza={},o={}){const t=C.Tata();t.stani(poza);if(o.dod)t.d.dodatak.innerHTML=o.dod;if(o.preko)t.d.preko.innerHTML=o.preko;if(o.T)t.drzi('T',o.T);if(o.D)t.drzi('D',o.D);if(o.ledja)t.ledja(true);t.crtaj();return G(`translate(${x} ${y}) scale(${s})`,t.g.outerHTML);}
  const RUKE={hlx:-88,hly:-190,hrx:88,hry:-190},NOSI={hlx:-40,hrx:40,hly:-150,hry:-150};
  const dete=(ime,i,x,y,s=.8,r='uzTelo',g)=>G(`translate(${x} ${y}) scale(${s})`,C.dete(ime,i,r,g)),lice=(ime,i,x,y,s)=>G(`translate(${x} ${y}) scale(${s})`,C.glava(ime,i));
  const G1=(x,y,s,h,r=0)=>G(`translate(${x} ${y}) rotate(${r}) scale(${s})`,h);
  const zz=(x,y,s=1)=>T(x,y,'З',26*s,'#fff',`stroke="${L}" stroke-width="5" paint-order="stroke"`);
  const broj=(x,y,n,v=40)=>T(x,y,n,v,'#e5364c',`stroke="#fff" stroke-width="7" paint-order="stroke"`);
  const oko=(o)=>o?E(50,42,34,22,'#fffdf6',3.4)+K(50,42,13,'#5b382c')+K(55,37,4.5,'#fff')+S('M18,22 L10,12 M36,12 L32,1 M64,12 L68,1 M82,22 L90,12',L,4):S('M16,40 Q50,68 84,40',L,5)+S('M26,52 L20,62 M42,59 L39,70 M58,59 L61,70 M74,52 L80,62',L,4);
  const petlja=(n)=>S('M26,58 A28,26 0 1 1 74,58',L,10)+S('M26,58 A28,26 0 1 1 74,58','#e5364c',5)+P('M84,48 L74,68 L62,52Z','#e5364c',`stroke="${L}" stroke-width="3"`)+(n?T(50,52,n,30,L):S('M36,42 q7,-12 14,0 t14,0 q-7,12 -14,0 t-14,0',L,4.4));
  const put=(n)=>strela('M12,58 H'+(n?78:88)+' M'+(n?78:88)+',58 l-13,-11 M'+(n?78:88)+',58 l-13,11')+(n?niz(n,i=>G(`translate(${n===1?44:16+i*28} 34) scale(.52)`,C.patika(''))):S('M70,24 h3 M80,24 h3 M90,24 h3',L,6)+G('translate(38 34) scale(.62)',C.patika('')));
  const okret=(l)=>{const d='M72,66 V40 Q72,18 48,18 H30 M30,18 l14,-12 M30,18 l14,12';return G(l?'':'translate(100 0) scale(-1 1)',strela(d));};
  Object.assign(KARTE,{
    'limunada/casa':()=>G1(50,74,1,C.casa()),'limunada/limun':()=>G1(50,40,1.05,C.limun)+niz(3,i=>O(`M${38+i*12},${50+i%2*6} q-7,12 0,16 q7,-4 0,-16Z`,'#f7d73a',2.2)),
    'limunada/voda':()=>G('translate(66 70) rotate(-26) scale(.72)',C.bokal())+S('M22,24 Q14,40 14,70',L,9)+S('M22,24 Q14,40 14,70','#7cc8ec',5),'limunada/secer':()=>G1(50,76,.72,C.vreca()),
    'limunada/kasicica':()=>G('translate(18 60) rotate(70) scale(.95)',C.kasika()+E(0,-68,9,10,'#fff',2.4)),'limunada/daj':KARTE.daj,
    'lopta/jedan':()=>put(1),'lopta/tri':()=>put(3),'lopta/napred':()=>put(0),'lopta/levo':()=>okret(1),'lopta/desno':()=>okret(0),'lopta/lopta':()=>G1(50,76,1.35,C.lopta)+strela('M50,20 V4 M50,3 l-9,9 M50,3 l9,9'),
    'zmurke/zazmuri':()=>oko(0),'zmurke/otvori':()=>oko(1),'zmurke/broji':()=>T(50,56,'1,2,3…',29,L),'zmurke/deset':()=>O('M8,8 H92 Q96,8 96,14 V52 Q96,58 90,58 H52 L38,74 L38,58 H10 Q4,58 4,52 V14 Q4,8 8,8Z','#fff',3)+T(50,45,'10',36,'#e5364c'),
    'zmurke/trazi':()=>G1(42,40,.6,C.glava('masa','smeh'))+K(48,38,30,'#bfe8fa',0,'opacity=".35"')+S('M70,60 L90,76',L,13)+S('M70,60 L90,76','#e8901a',7)+K(48,38,31,'none',5),
    'zmurke/pu':()=>G1(26,78,.3,C.drvo())+O('M50,6 H94 V40 H68 L58,52 L58,40 H50Z','#fff',3)+T(72,32,'Пу!',21,'#e5364c'),
    'zalivanje/zalij':()=>G('translate(20 6) rotate(24) scale(.62)',C.kanta(1))+S('M58,36 q8,6 8,16',L,6)+S('M58,36 q8,6 8,16','#7cc8ec',3.4)+G1(70,78,.34,C.saksija(1)),
    'zalivanje/zalivaj':()=>G('translate(24 4) rotate(30) scale(.8)',C.kanta(3))+niz(5,i=>O(`M${60+i*8},${42+i%2*14} q-6,11 0,14 q6,-3 0,-14Z`,'#7cc8ec',2)),
    'zalivanje/napuni':()=>G1(34,78,.62,C.cesma)+S('M64,34 V52','#7cc8ec',6)+G('translate(62 40) scale(.6)',C.kanta(3)),'zalivanje/ponovi':()=>petlja(0),'zalivanje/ponovi2':()=>petlja(2),
    'zalivanje/dalje':()=>G1(20,76,.4,C.saksija(1))+G1(80,76,.4,C.saksija(0,1))+strela('M34,24 q16,-16 32,0 M66,24 l-2,-12 M66,24 l-12,0'),
    'soba/sve':()=>G1(44,76,.6,C.igracke)+strela('M20,30 V6 M20,5 l-8,9 M20,5 l8,9 M50,30 V6 M50,5 l-8,9 M50,5 l8,9 M80,30 V6 M80,5 l-8,9 M80,5 l8,9'),
    'soba/usisaj':()=>G1(62,74,.95,C.usisivac())+S('M36,40 Q18,20 14,70',L,8)+S('M36,40 Q18,20 14,70','#8f98a8',4)+R(4,68,24,8,2,'#3a3f4a',2.4),
    'soba/kutija':()=>G1(48,34,.62,C.igracke)+R(18,34,64,40,3,'#d9a565',3)+P('M18,34 L6,24 L70,24 L82,34Z','#efc68b',`stroke="${L}" stroke-width="3" opacity=".9"`)+S('M50,34 V44','#bd8747',4),
    'soba/knjige':()=>R(10,64,80,8,3,'#a8693f',3)+G1(48,64,.98,C.knjigeNaPolici),'soba/sanduk':()=>G1(50,76,.66,C.sanduk(G('translate(-12 -56)',C.igracke))),'soba/carape':()=>G1(50,77,.86,C.korpa(G('translate(0 -58)',C.carape))),
    'izlet/cebe':()=>G1(50,64,1.15,C.cebe),'izlet/hleb':KARTE.hleb,'izlet/voda':()=>O('M50,6 Q20,44 24,58 Q30,76 50,76 Q70,76 76,58 Q80,44 50,6Z','#7cc8ec',3.4)+S('M34,54 q2,12 14,13','#fff',4),
    'izlet/flasa':()=>G1(50,77,.95,C.flasa()),'izlet/treba':()=>T(50,60,'?',58,'#7a3db8'),'izlet/sve':()=>G1(50,77,.3,C.sveSve)
  });

  /* ---------- циљеви ---------- */
  const ciljevi={
    limunada:()=>poz(KUH,lice('masa','smeh',72,78,1.05)+G1(142,170,1.55,C.casa(['limun','voda','kasicica'])),STO),
    lopta:()=>poz(nebo,tr(100,188,.44,{hlx:-44,hly:-268,hrx:44,hry:-268},{T:G('translate(0 6) scale(1.9)',C.lopta)}),trava),
    zmurke:()=>poz(nebo,G1(46,176,.72,C.drvo())+tr(92,184,.42,{hlx:-84,hly:-180,hrx:70,hry:-240,gled:1})+dete('masa','smeh',158,98,.44,'uvis'),trava),
    zalivanje:()=>poz(nebo,niz(3,i=>G1(38+i*62,182,.78,C.saksija(1,i)))+K(170,30,16,'#ffd84d'),trava),
    soba:()=>poz(SOBA,R(114,58,76,7,2,'#a8693f',2.6)+G1(150,58,.8,C.knjigeNaPolici)+G1(54,166,.74,C.sanduk(G('translate(-12 -56)',C.igracke)))+G1(150,166,.82,C.korpa(G('translate(0 -58)',C.carape)))+G1(100,184,.6,C.tepih(150)),POD),
    izlet:()=>poz(nebo,G1(100,166,.6,C.cebeRas(150))+G1(76,164,.9,C.hlebM)+G1(132,166,.8,C.flasa())+['zarko','zlatko','travka'].map((k,i)=>G1(40+i*60,96,.52,C.kutijaDete(['#f0762a','#ffcc33','#2f9644'][i]))).join(''),trava)
  };
  Object.keys(ciljevi).forEach(k=>{cilj[k]=()=>jednom('c-'+k,ciljevi[k]);});

  /* ---------- фотографије ---------- */
  const kap=(x,y,b='#7cc8ec')=>O(`M${x},${y} q-7,12 0,16 q7,-4 0,-16Z`,b,2);
  const dvor=h=>poz(nebo,h,trava),kuh=h=>poz(KUH,h,STO),sob=h=>poz(SOBA,h,POD);
  const zvezdice=(l)=>l.map(([x,y])=>P(`M${x},${y-9} l3,6 l6,3 l-6,3 l-3,6 l-3,-6 l-6,-3 l6,-3Z`,'#ffcc33',`stroke="${L}" stroke-width="2"`)).join('');
  const kut=(k,x,y,s=.5,i='')=>dete(k,'osmeh',x,y,s,'cekaju',C.kutijaDete({zarko:'#f0762a',zlatko:'#ffcc33',travka:'#2f9644'}[k],i));
  const glavaR=(x,y,s,dod='',o={})=>tr(x,y+286*s,s,Object.assign({senka:0},o),{dod});
  Object.assign(F,{
    'li-poplava':()=>kuh(G('translate(112 74) rotate(-52) scale(.95)',C.bokal())+S('M40,64 Q28,90 30,152',L,17)+S('M40,64 Q28,90 30,152','#8fd0f0',11)+O('M4,164 q20,-20 60,-14 q50,-12 90,2 q40,2 40,18 q-20,18 -70,10 q-50,14 -90,2 q-34,4 -30,-18Z','#8fd0f0',3)),
    'li-oko':()=>poz(KUH,glavaR(92,96,.92,'',{kapci:1,glava:-8})+G1(168,176,1.2,C.limun)+S('M158,146 Q150,96 124,84','#f7d73a',7)+[[150,70],[134,58],[164,100]].map(a=>kap(...a,'#f7d73a')).join(''),''),
    'li-planina':()=>kuh(G1(100,182,1.05,C.planina())+G('translate(140 60) rotate(200) scale(.62)',C.vreca(true))),
    'li-mravi':()=>kuh(G1(150,168,1.5,O('M-15,0 Q-8,-12 0,-13 Q9,-12 16,0Z','#fff',2.2))+[[30,178],[72,170],[108,184]].map((a,i)=>G1(a[0],a[1],1.5,C.mrav(i?R(-4,-4,7,7,1,'#fff',1.6):''))).join('')),
    'li-brdo':()=>kuh(G1(100,184,2.1,C.casa(['secer']))),'li-preko':()=>kuh(O('M20,176 q30,-18 80,-14 q60,-6 84,12 q-10,20 -84,14 q-70,6 -80,-12Z','#8fd0f0',3)+G1(100,178,1.7,C.casa(['secer','voda']))+S('M64,72 q-14,40 -8,92 M138,74 q14,40 6,88','#8fd0f0',9)),
    'li-izdaleka':()=>kuh(G('translate(22 96) rotate(52) scale(-.6 .6)',C.bokal())+S('M56,44 Q120,0 158,96',L,13)+S('M56,44 Q120,0 158,96','#8fd0f0',8)+G1(158,170,1.1,C.casa(['voda']))),
    'li-sneg':()=>poz(KUH,G1(100,120,1.35,C.glava('masa','cudo'))+O('M36,92 Q28,44 66,38 Q88,14 116,34 Q164,30 164,90 Q142,72 116,80 Q88,68 70,82 Q50,74 36,92Z','#fff',3)+niz(14,i=>K(14+i*37%180,20+i*53%160,4,'#fff',1.6)).toString(),''),
    'li-ruka':()=>kuh(tr(52,206,.5,{hrx:92,hry:-150,gled:1})+dete('masa','smeh',158,92,.6,'lampaL')+zvezdice([[108,92]])),'li-prazna':()=>kuh(lice('masa','pita',76,70,1)+G1(146,172,1.5,C.casa())),
    'li-voda':()=>kuh(lice('masa','mirno',76,70,1)+G1(146,172,1.5,C.casa(['voda']))),'li-kiselo':()=>kuh(lice('masa','kiselo',82,82,1.25)+G1(158,172,1.2,C.casa(['limun']))),
    'li-slatko':()=>kuh(lice('masa','pita',74,72,.95)+G1(146,174,1.5,C.casa(['voda','kasicica']))),'li-gutljaj':()=>kuh(G1(74,178,2,C.casa(['limun']))+G1(148,120,.9,C.glava('masa','levo'))),

    'lo-van':()=>dvor(strela('M20,60 H120 M120,60 l-14,-12 M120,60 l-14,12')+tr(206,184,.44,{gled:1,lf:1,rf:1,lx:-20,rx:26,hlx:-80,hly:-130})+[[40,176],[80,184],[120,176]].map(a=>E(a[0],a[1],9,3.4,'#5aa34c')).join('')),
    'lo-kosulja':()=>dvor(S('M0,40 Q100,56 200,40',L,4)+R(30,44,7,16,2,'#e8a24a',2)+R(160,44,7,16,2,'#e8a24a',2)+tr(100,186,.42,{hlx:-70,hly:-80,hrx:70,hry:-80},{preko:C.bluza})),
    'lo-povratak':()=>dvor(tr(18,184,.44,{gled:1,lf:1,rf:1,hrx:84,hry:-240},{preko:''})+O('M74,18 H176 V58 H100 L82,72 L86,58 H74Z','#fff',3)+T(126,45,'Опет ја!',19,L)),
    'lo-kokoska':()=>dvor(G1(96,176,1.7,C.kokoska)+E(170,150,8,4,'#fff',2,'transform="rotate(30 170 150)"')+E(30,60,8,4,'#fff',2,'transform="rotate(-40 30 60)"')),
    'lo-bara':()=>dvor(G1(100,180,.86,C.bara(90))+tr(100,184,.42,Object.assign({gledy:1},RUKE))+[[46,150],[60,134],[146,138],[158,156]].map(a=>kap(...a)).join('')),
    'lo-zbun':()=>dvor(tr(100,176,.44,{gled:1},{dod:C.grana})+P('M20,196 C10,150 46,136 66,148 C78,118 126,118 138,146 C166,136 194,160 182,196Z','#4e9a45',`stroke="${L}" stroke-width="3"`)),
    'lo-drvo':()=>dvor(G1(150,186,.86,C.drvo())+tr(70,186,.42,{nagib:-12,glava:-14,hlx:-90,hly:-190,hrx:70,hry:-200})+zvezdice([[112,60],[124,82],[104,38]])),
    'lo-sut':()=>dvor(tr(62,186,.42,{gled:1,rx:58,ry:-30,rr:-24,lf:1,rf:1,nagib:-8})+G1(160,110,1.1,C.lopta)+S('M96,160 Q120,150 134,126','#fff',5,'stroke-dasharray="3 10"')),
    'lo-vrteska':()=>dvor(tr(100,186,.44,{glava:14,nagib:8,hlx:-88,hly:-150,hrx:88,hry:-150})+S('M30,150 a72,20 0 1 0 60,-20 M170,60 a72,20 0 1 0 -60,18','#fff',5)+zvezdice([[60,22],[104,10],[146,24]])),
    'lo-ples':()=>dvor(tr(100,186,.44,{glava:-12,nagib:-8,hlx:-84,hly:-240,hrx:84,hry:-120,ly:-20,lx:-34})+T(34,60,'♪',40,'#7a3db8')+T(168,90,'♫',40,'#e5364c')),
    'lo-zaba':()=>dvor(tr(100,190,.44,NOSI,{T:G('scale(1.7)',C.zaba)})),'lo-jez':()=>dvor(tr(100,190,.44,NOSI,{T:G('scale(1.6)',C.jez)})),'lo-patuljak':()=>dvor(tr(100,190,.44,Object.assign({},NOSI,{kuk:34,nagib:5,hly:-90,hry:-90}),{T:G('scale(1.6)',C.patuljak)})),
    'lo-carapa':()=>dvor(tr(100,190,.44,NOSI,{T:G('translate(0 -40) scale(1.9)',C.carapa)})),'lo-vazduh':()=>dvor(tr(100,190,.44,NOSI)+S('M78,112 a24,24 0 1 1 40,0','#fff',4,'stroke-dasharray="6 8"')),

    'zm-viri':()=>poz(nebo,glavaR(66,90,.9,'',{gled:1,oci:1.2})+dete('masa','smeh',170,96,.42,'uvis')+S('M96,64 H140','#fff',4,'stroke-dasharray="4 9"'),''),
    'zm-deset':()=>dvor(tr(52,186,.4,{hlx:-24,hly:-282,hrx:24,hry:-282,kapci:1})+broj(104,52,'10',46)+dete('masa','cudo',154,96,.48,'uvis')),
    'zm-buljenje':()=>poz(nebo,glavaR(100,112,1.25,'',{oci:1.4}),''),
    'zm-ves':()=>dvor(S('M0,34 Q100,44 200,34',L,4)+G1(134,40,1.05,C.carsav('#ffd0dc',90,120))+tr(74,190,.42,{kapci:1,hlx:30,hly:-190,hrx:96,hry:-196,nagib:6})),
    'zm-tu':()=>dvor(tr(70,186,.42,{gled:1,hrx:86,hry:-150})+dete('masa','cudo',146,98,.46)+zvezdice([[108,102]])),
    'zm-pola':()=>dvor(G1(176,180,.6,C.drvo())+dete('masa','cudo',98,92,.5,'uvis')+S('M30,150 H62 M24,166 H58','#fff',5)),
    'zm-puves':()=>dvor(G1(26,180,.7,C.drvo())+tr(110,188,.42,Object.assign({},RUKE,{hly:-240,hry:-240}),{dod:O('M-66,-70 Q-40,-84 0,-82 Q44,-86 68,-68 L78,40 Q40,56 0,46 T-76,42Z','#fff',3)+S('M-30,-56 Q-26,0 -34,30 M28,-58 Q24,0 34,32','#2b1650',3,'opacity=".14"')})),
    'zm-niko':()=>dvor(G1(100,186,.9,C.drvo())+dete('masa','cudo',146,104,.44)+O('M10,18 H72 V52 H36 L24,66 L26,52 H10Z','#fff',3)+T(41,43,'Пу!',22,'#e5364c')),
    'zm-vec':()=>dvor(tr(64,186,.4,{hlx:-88,hly:-190,gled:-1})+dete('masa','pita',146,96,.48)+T(178,54,'?',44,'#7a3db8','stroke="#fff" stroke-width="6" paint-order="stroke"')),
    'zm-spava':()=>poz('#35286b',tr(88,190,.44,{kapci:1,glava:14,nagib:6})+zz(140,80)+zz(160,54,1.3)+zz(182,24,1.6)+K(30,34,14,'#fff3b8')+K(37,30,12,'#35286b'),'#2f5a3a'),

    'za-plovi':()=>poz(nebo,R(0,130,200,70,0,'#6cbfe6')+S('M0,130 q12,-9 25,0 t25,0 t25,0 t25,0 t25,0 t25,0 t25,0 t25,0','#fff',4)+G('translate(104 150) rotate(-10) scale(1.05)',C.saksija(2))+R(0,152,200,48,0,'#6cbfe6',0,'opacity=".8"')+S('M10,172 q10,-7 20,0 M130,176 q10,-7 20,0','#c5eafa',4),''),
    'za-ribica':()=>dvor(G1(100,186,1.15,C.saksija(2,1))+G1(152,60,1.4,C.ribica())),'za-prazna':()=>dvor(G('translate(64 60) rotate(34) scale(1.3)',C.kanta(0))+S('M124,120 q8,10 6,24 M140,112 q12,12 10,28','#fff',5,'stroke-dasharray="5 9"')+G1(150,190,.5,C.saksija(0))),
    'za-preliva':()=>dvor(G1(100,184,.84,C.bara(90))+G('translate(92 74) scale(1.5)',C.kanta(3))+S('M56,96 q-12,40 -6,76 M140,100 q12,40 4,72','#8fd0f0',9)+S('M96,0 V84',L,13)+S('M96,0 V84','#8fd0f0',8)),
    'za-masa':()=>dvor(dete('masa','kiselo',100,84,.62)+G('translate(100 60)',S('M0,0 V-18',L,6)+S('M0,0 V-18','#3f9a42',3)+niz(6,i=>E(0,-40,6,9,'#ff7aa8',2.2,`transform="rotate(${i*60} 0 -28)"`))+K(0,-28,6.5,'#ffcc33',2.2))+[[50,70],[148,66],[42,120],[158,116]].map(a=>kap(...a)).join('')),
    'za-masaplovi':()=>poz(nebo,dete('masa','cudo',100,96,.72)+R(0,140,200,60,0,'#6cbfe6')+S('M0,140 q12,-9 25,0 t25,0 t25,0 t25,0 t25,0 t25,0 t25,0 t25,0','#fff',4)+G1(40,164,1.1,C.ribica())+G1(160,174,-1.1,C.ribica('#ffd84d')),''),
    'za-macka':()=>dvor(G1(96,180,1.7,C.macka(true))),'za-ode':()=>dvor([20,62,104].map((x,i)=>G1(x,184,.42,C.saksija(i<2?1:0,i))).join('')+tr(196,184,.42,{gled:1,lf:1,rf:1},{D:C.kanta(1)})),
    'za-vecno':()=>poz('#35286b',K(160,34,16,'#fff3b8')+K(168,29,14,'#35286b')+tr(84,188,.42,{gled:1,hrx:58,hry:-150,nagib:4},{D:G('rotate(34)',C.kanta(3))})+G1(160,190,.62,C.saksija(2))+G('translate(0 0) scale(.6)',petlja(0)),'#2f5a3a'),
    'za-nicega':()=>dvor(tr(100,190,.42,{hlx:-88,hly:-170,hrx:88,hry:-170,glava:10})+G('translate(128 6) scale(.7)',petlja(0))),

    'so-sve':()=>sob(G1(100,186,.76,C.krevet)+G1(100,142,.7,C.rolna)+G1(56,118,.62,C.stolica,-14)+G1(130,122,.6,C.igracke)+dete('masa','cudo',100,38,.44)),
    'so-masa':()=>sob(G1(100,190,.8,C.krevet)+dete('masa','cudo',100,56,.6)),
    'so-glava':()=>poz(SOBA,glavaR(100,134,1.02,G('translate(-14 -48) scale(1.05)',C.igracke)),''),'so-ispale':()=>sob(tr(62,190,.42,{kuk:56,nagib:14,hlx:20,hly:-20,hrx:50,hry:-20,gledy:1})+G1(136,184,.9,C.igracke)+G1(118,70,.8,C.meda,40)+G1(160,60,.8,C.kocka('#7a3db8','В'),-20)),
    'so-zapusen':()=>sob(G1(112,180,1.5,C.usisivac(1,'kaslje'))+S('M62,120 Q24,60 28,150',L,14)+S('M62,120 Q24,60 28,150','#8f98a8',8)+G('translate(28 176) rotate(-30)',C.knjiga('#2d63c8',52))+G1(170,60,1.2,C.oblacic)+G1(134,34,.8,C.oblacic)),
    'so-tezak':()=>sob(G1(100,184,1.35,C.usisivac(1.5,'kaslje'))+zvezdice([[30,60],[172,52]])),'so-usisao':()=>sob(G1(84,182,1.7,C.usisivac())+G('translate(168 170) rotate(-60) scale(1.3)',C.carapa)+T(166,90,'?',56,'#7a3db8','stroke="#fff" stroke-width="7" paint-order="stroke"')),
    'so-ussanduk':()=>sob(G1(100,186,1.2,C.sanduk(G('translate(0 -44)',C.usisivac(1.35,'kaslje'))))),'so-uskorpa':()=>sob(G1(100,188,1.5,C.korpa(G('translate(0 -48)',C.usisivac(1))))),
    'so-nista':()=>poz(SOBA,glavaR(100,134,1.02,S('M-40,-76 a40,22 0 1 1 80,0','#fff',5,'stroke-dasharray="7 10"')),''),

    'iz-hlebovi':()=>dvor(['zarko','zlatko','travka'].map((k,i)=>kut(k,36+i*64,72+i%2*8,.52,'cudo')+G1(36+i*64,112+i%2*8,.95,C.hlebM)).join('')),
    'iz-ruke':()=>dvor(kut('zlatko',100,70,.62,'cudo')+[[74,116],[92,128],[110,118],[126,130],[84,152],[116,156]].map(a=>kap(...a)).join('')+E(100,186,54,9,'#8fd0f0',2.4)),
    'iz-sve':()=>dvor(G1(100,196,.7,C.sveSve)),'iz-guzva':()=>dvor(S('M118,190 V70 M186,190 V70',L,13)+S('M118,190 V70 M186,190 V70','#fff7e6',8)+G1(150,186,.42,C.sveSve)+kut('travka',30,98,.46,'cudo')+kut('zarko',80,98,.46,'cudo')),
    'iz-duh':()=>dvor(G('translate(100 64) scale(.62)',O('M-62,-50 Q-30,-66 0,-66 Q34,-66 62,-50 L78,196 Q40,214 0,204 T-78,196Z','#e5364c',3.6)+S('M-66,8 H66 M-70,66 H70 M-74,124 H74 M-26,-62 L-34,204 M26,-62 L34,204','#fff',7,'opacity=".85"'))+strela('M150,110 h34 M184,110 l-10,-9 M184,110 l-10,9')),
    'iz-prazna':()=>dvor(kut('zarko',74,72,.62,'cudo')+G('translate(150 70) rotate(8)',R(-32,-16,64,32,4,'#fffdf6',3)+T(0,10,'?',30,'#7a3db8'))),
    'iz-mravi':()=>dvor(O('M20,192 Q50,92 100,92 Q150,92 180,192Z','#8a5a34',3)+K(100,112,8,'#3a2218')+[[40,150],[84,136],[140,152],[108,176],[60,184]].map((a,i)=>G1(a[0],a[1],1.4,C.mrav(i%2?R(-5,-6,10,6,2,'#e0a45c',1.6):''))).join('')),
    'iz-gladni':()=>dvor(G1(100,168,.62,C.cebeRas(150))+kut('zarko',50,74,.46,'cudo')+kut('travka',150,74,.46,'cudo')+T(100,70,'?',54,'#7a3db8','stroke="#fff" stroke-width="7" paint-order="stroke"')),
    'iz-zedni':()=>dvor(G('translate(100 14) rotate(180) scale(1.35)',C.flasa(0))+kap(100,128)+[[40,180,.8],[160,180,.8]].map(a=>G1(...a,C.hlebM)).join(''))
  });
  Slike.alat={tr,dete,lice,G1,zz,kap,dvor,kuh,sob,zvezdice,glavaR,RUKE,NOSI,petlja};
})();

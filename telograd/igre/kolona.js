// Колона зрнаца: Плавка или Мрачко на црвеном зрнцу воде колону зрнаца и разносе куглице кисеоника по кућама Телограда.
// Игра је као „змија”: колона иде сама, поље по поље, а играч јој само показује куда ће. Свако зрнце које поведеш продужи колону, а кад на прагу куће преда куглицу, оде из ње.
// Поље има 10 колона и 12 редова од по 30 јединица. Око њега је оквир у ком су куће, а изнад њега трака са бројачима.
// Ниво се додаје у низ NIVOI: поље се црта знацима (mapa), уз њега иду куће (kuce) и оно што је у нивоу ново. Боје пода и оквира су у BOJE.
(function(){
  var $=Igre.$,esc=Igre.esc,P=Igre.pamti.kolona;
  var prikaz=$('p-kolona'),teren=$('kz-teren'),sto=$('kz-sto'),polje=$('kz-polje'),platno=$('kz-platno'),ploca=$('kz-ploca'),stanjeEl=$('kz-stanje');
  var c=platno.getContext('2d');
  var W=360,H=456,KOL=10,RED=12,C=30,X0=30,Y0=64,OKV=27,KORAK=1/120;
  var SRCA=3;
  var BRZ=3.2;                // колико поља у секунди пређе колона
  var MILOST=0;               // колико секунди колона пред препреком чека да јој се покаже други смер; 0: чека колико год треба
  var CVOR=1.2;               // колона која нема куда (заплела се) после оволико секунди губи срце
  var ZELJA=1.2;              // колико секунди се памти показан смер у који се још не може (скретање пре пролаза)
  var ZVEZDA=13;              // колико секунди звездица чека да је колона узме
  var STIZE=.9;               // после колико секунди из цеви стиже ново зрнце
  var ULJ=1.4,JURI=0,SECE=false; // уљези: колико поља у секунди пређу, колико често на раскрсници крену ка лику и да ли растерују колону
  var POVRATAK=9;             // после колико секунди се прогутани уљез врати
  var SPAVA=3,GUT=5.5;        // Гутач: колико секунди се одмара пре него што може поново да се пробуди и колико поља у секунди прелази
  var DODIR=.6;               // на ком растојању, у пољима, уљез дотакне зрнце
  var LIK={plavka:{ime:'Плавка',ostao:'Плавка је остала'},mracko:{ime:'Мрачко',ostao:'Мрачко је остао'}};
  if(!LIK[P.lik])P.lik=LIK[Igre.pamti.merd.lik]?Igre.pamti.merd.lik:'plavka'; // исти лик као у игрици „Уз мердевине”, док се не изабере други
  P.pr=P.pr||{};P.zv=P.zv||{}; // по имену нивоа: пређен, и пређен са све три звездице

  /* ---------- тежине ---------- */
  // „Лако”: колона пред зидом и пред собом сама стане и чека (milost 0), а уљез од ње одустане. Срце се губи само кад се колона заплете, кад уљез дотакне прво зрнце или кад истекне узбуна.
  // „Средње” и „Тешко”: колона је бржа и пред препреком чека само трен (milost), па онда удари; уљези су бржи, јуре лика (juri) и растерују колону (sece).
  // Уз то сваки ниво на тежој тежини има своје поруџбине, а често и свој распоред зидова (tez у опису нивоа; opisNivoa их спаја).
  // zv: колико секунди чека звездица; ulj: брзина уљеза; povratak: кад се прогутани уљез врати; spava: одмор Гутача; sjaj: колико се зрнца која чекају виде у мраку.
  // Свака тежина памти своје звездице: Igre.uspeh(P,tez).
  var MERE=[
    {brz:3.2,milost:0,zv:13,ulj:1.4,juri:0,sece:false,povratak:9,spava:3,sjaj:.6},
    {brz:4.4,milost:.3,zv:11,ulj:1.9,juri:.4,sece:true,povratak:7,spava:6,sjaj:.42},
    {brz:5.6,milost:.15,zv:9,ulj:2.4,juri:.7,sece:true,povratak:5,spava:9,sjaj:.28}];
  var tez=0,U=P,SJAJ=.6;      // изабрана тежина (0 лако, 1 средње, 2 тешко) и шта је на њој пређено
  function postaviTezinu(t){
    tez=t===1||t===2?t:0;var m=MERE[tez];
    BRZ=m.brz;MILOST=m.milost;ZVEZDA=m.zv;ULJ=m.ulj;JURI=m.juri;SECE=m.sece;POVRATAK=m.povratak;SPAVA=m.spava;SJAJ=m.sjaj;
    U=Igre.uspeh(P,tez);
  }
  postaviTezinu(P.tez);

  /* ---------- нивои ---------- */
  // mapa: 12 редова по 10 знакова. . празно поље, # зид, L одакле колона креће, o балончић (тамно зрнце на њему узме куглицу), G Гутач који спава,
  // 1 уљез (и место на које се враћа), = Ограда и ^ капија у њој (навише пролази само колона која носи куглице).
  // kuce: [колона, ред, страна, колико куглица тражи]. Колона и ред су праг, поље на ивици са ког се куглице предају, а страна (gore, desno, dole, levo) каже на којој је страни оквира кућа.
  // Уз то: zitelj (ко после нивоа иде у албум), boje (кључ у BOJE), naPolju (колико зрнаца одједном чека), brz (колико је колона бржа или спорија него обично), cev (где је цев из које стижу зрнца)
  // и оно што је у нивоу ново:
  //   krug: са стране нема зидова, па ко изађе на један крај, уђе на други;
  //   tamna: зрнца стижу без куглице, а balon.puni каже колико секунди балончић „удише” између две куглице;
  //   budi: куће се буде редом којим су наведене, и прима само она која је будна;
  //   ciklus: [колико секунди су врата отворена, колико затворена];
  //   vatra: [колико секунди ватра мирује, колико трепери, колико букти, колико је тада колона бржа];
  //   zida: {svakih, upoz, mesta} – на сваких толико секунди Зидари на следећем месту исплету мрежу, а после upoz секунди ту је зид;
  //   mrak: {r} – колико поља око лика осветљава фењер;
  //   uzbuna: [основа, по куглици] – колико секунди кућа у којој звони узбуна може да чека;
  //   ograda: зрнца стижу само испод Ограде, а уљези не могу кроз њу.
  // tez: [измене за „Средње”, измене за „Тешко”] – шта год од горњег, најчешће kuce, mapa и по који пасус увода.
  var UV3=['%K Пази: пред зидом и пред својим репом колона чека само трен!','%K Пази: колона је брза и пред зидом не чека. Скрени на време!'];
  var NIVOI=[
    {id:'kolona',ime:'Прва колона',telo:'крв',zitelj:'Црвена зрнца',boje:'krv',brz:.92,
     uvod:['Црвена зрнца носе кисеоник по телу, свако по једну куглицу.',
       'Дођи до зрнца које чека и поћи ће за тобом. Колону доведи на праг куће: број каже колико куглица кућа тражи.',
       '%K Пред зидом колона сама стане и сачека те.'],
     kraj:'Све куће су добиле кисеоник!',
     mapa:['..........','..........','..........','..........','..........','..........','..........','..........','....L.....','..........','..........','..........'],
     kuce:[[2,0,'gore',2],[9,5,'desno',3],[3,11,'dole',3]],
     tez:[{brz:1,kuce:[[2,0,'gore',3],[9,4,'desno',4],[4,11,'dole',4],[0,7,'levo',3]],
        uvod:['Црвена зрнца носе кисеоник по телу, свако по једну куглицу.','Дођи до зрнца које чека и поћи ће за тобом. Колону доведи на праг куће: број каже колико куглица кућа тражи.',UV3[0]]},
       {brz:1,kuce:[[2,0,'gore',5],[9,4,'desno',5],[4,11,'dole',6],[0,7,'levo',5]],
        mapa:['..........','..........','..#....#..','..........','..........','..........','..........','..........','....L.....','..#....#..','..........','..........'],
        uvod:['Црвена зрнца носе кисеоник по телу, свако по једну куглицу.','Дођи до зрнца које чека и поћи ће за тобом. Колону доведи на праг куће: број каже колико куглица кућа тражи.',UV3[1]]}]}
    // Укруг: лево и десно нема зидова
    ,{id:'ukrug',ime:'Укруг',telo:'срце и крв',zitelj:'Велика пумпа',boje:'srce',krug:true,
     uvod:['Велика пумпа гура крв кроз цео град. Крв у телу кружи: оде на једну страну, а врати се са друге.',
       'Зато овде са стране нема зидова! Ко изађе на десни крај, уђе на леви, и обрнуто.',
       'Тако колона пречицом стиже до куће на другој страни.'],
     kraj:'Колона је обишла цео круг!',
     mapa:['..........','..........','..........','..........','..........','..........','....L.....','..........','..........','..........','..........','..........'],
     kuce:[[1,0,'gore',3],[7,0,'gore',2],[3,11,'dole',2],[8,11,'dole',3]],
     tez:[{mapa:['..........','..........','....#.....','....#.....','....#.....','..........','..L.......','.....#....','.....#....','.....#....','..........','..........'],
        kuce:[[1,0,'gore',4],[7,0,'gore',3],[3,11,'dole',4],[8,11,'dole',4]]},
       {mapa:['..........','..........','....##....','....##....','....##....','..........','..L.......','....##....','....##....','....##....','..........','..........'],
        kuce:[[1,0,'gore',5],[7,0,'gore',5],[2,11,'dole',5],[8,11,'dole',6]]}]}
    // Сита: први зидови у пољу
    ,{id:'sita',ime:'Сита',telo:'бубрези',zitelj:'Бубрићи',boje:'brda',
     uvod:['Бубрићи процеде крв и скоро све врате назад. Црвена зрнца су превелика за њихова сита.',
       'Зато кроз сито колона не може: обиђи га!',
       'Што је колона дужа, теже ју је окренути. Не води више зрнаца него што умеш.'],
     kraj:'Бубрежна брда су добила кисеоник!',
     mapa:['..........','..........','..####....','..........','..........','.....####.','..........','..........','.####.....','..........','....L.....','..........'],
     kuce:[[0,3,'levo',3],[9,2,'desno',2],[6,11,'dole',3],[7,0,'gore',2]],
     tez:[{mapa:['..........','.###..###.','..........','..........','..####....','..........','....L.....','....####..','..........','..........','.###..###.','..........'],
        kuce:[[0,3,'levo',3],[9,3,'desno',3],[4,11,'dole',4],[2,0,'gore',4]]},
       {mapa:['..........','.###..###.','.#......#.','..........','...####...','..........','.L........','...####...','..........','.#......#.','.###..###.','..........'],
        kuce:[[0,4,'levo',5],[9,7,'desno',4],[5,11,'dole',5],[3,0,'gore',5]]}]}
    // Балончићи: зрнца стижу тамна и куглицу узимају на балончићу
    ,{id:'baloncici',ime:'Балончићи',telo:'плућа',zitelj:'Мехови',boje:'mehovi',tamna:true,balon:{puni:0},
     uvod:['Мехови су две дворане пуне балончића. Ту зрнца узимају куглице кисеоника и поцрвене.',
       'Зрнца која овде чекају су тамна: још немају куглицу. Проведи колону преко балончића и свако ће узети своју.',
       'Куће примају само црвена зрнца, она са куглицом.'],
     kraj:'Сва зрнца су поцрвенела!',
     mapa:['..........','..........','..........','..........','...o..o...','..........','..........','..........','....L.....','..........','..........','..........'],
     kuce:[[1,0,'gore',2],[8,0,'gore',3],[2,11,'dole',2],[7,11,'dole',3]],
     tez:[{balon:{puni:.3},mapa:['..........','..........','..#....#..','..........','...o..o...','..........','..........','..........','....L.....','..#....#..','..........','..........'],
        kuce:[[1,0,'gore',3],[8,0,'gore',4],[2,11,'dole',4],[7,11,'dole',4]],
        uvod:['У Меховима зрнца узимају куглице кисеоника и поцрвене.','Зрнца која овде чекају су тамна. Проведи колону преко балончића. Он између две куглице мора да удахне, па неко зрнце остане тамно.','Куће примају само црвена зрнца. Тамна проведи још једном!']},
       {balon:{puni:.45},mapa:['..........','..........','..##..##..','..........','..........','....o.....','..........','..........','.L........','..##..##..','..........','..........'],
        kuce:[[1,0,'gore',5],[8,0,'gore',5],[2,11,'dole',5],[7,11,'dole',5]],
        uvod:['У Меховима зрнца узимају куглице кисеоника и поцрвене.','Зрнца која овде чекају су тамна, а балончић је само један. Између две куглице мора да удахне, па неко зрнце остане тамно.','Куће примају само црвена зрнца. Тамна проведи још једном!']}]}
    // Буђење: прима само кућа која је будна
    ,{id:'budjenje',ime:'Буђење',telo:'кора надбубрежне жлезде',zitelj:'Капетан Кортизол',boje:'jutro',budi:true,
     uvod:['Капетан Кортизол ујутру буди град. Куће се буде једна по једна.',
       'Кисеоник прима само кућа која је будна: иза ње сија сунце.',
       'Кад она добије све куглице, буди се следећа.'],
     kraj:'Цео крај је будан!',
     mapa:['..........','..........','..##..##..','..........','..........','..........','....L.....','..........','..........','..##..##..','..........','..........'],
     kuce:[[1,0,'gore',2],[9,6,'desno',2],[3,11,'dole',2],[0,4,'levo',2],[8,0,'gore',2]],
     tez:[{kuce:[[1,0,'gore',3],[9,6,'desno',3],[3,11,'dole',3],[0,4,'levo',3],[8,0,'gore',3]]},
       {mapa:['..........','..........','..##..##..','..........','....##....','..........','.L........','....##....','..........','..##..##..','..........','..........'],
        kuce:[[1,0,'gore',4],[9,7,'desno',3],[2,11,'dole',4],[0,3,'levo',3],[8,0,'gore',4],[7,11,'dole',3]]}]}
    // Уљези и Гутач
    ,{id:'uljezi',ime:'Уљези',telo:'бела крвна зрнца',zitelj:'Гутачи',boje:'straza',
     uvod:['У крв је ушао уљез. Ако дотакне зрнце на ком пловиш, губиш једно срце.',
       'Гутачи су велики, бели и меки. Гутају уљезе, мрвице и стара крвна зрнца.',
       'Један Гутач спава у углу. Прођи поред њега да га пробудиш, па ће појурити уљеза.'],
     kraj:'Уљези су прогутани!',
     mapa:['..........','........1.','..##..##..','..........','..........','..........','..........','..........','..........','..##..##..','....L.....','G.........'],
     kuce:[[3,0,'gore',3],[9,5,'desno',2],[0,6,'levo',3],[6,11,'dole',2]],
     tez:[{mapa:['..........','.1......1.','..##..##..','..........','..........','..........','..........','..........','..........','..##..##..','....L.....','G.........'],
        kuce:[[3,0,'gore',3],[9,5,'desno',4],[0,6,'levo',4],[6,11,'dole',3]],
        uvod:['У крв су ушли уљези. Ако дотакну зрнце на ком пловиш, губиш срце. Ако налете на колону, растерају зрнца иза тог места.','Гутачи су велики, бели и меки, и гутају уљезе.','Један Гутач спава у углу. Прођи поред њега и појуриће уљезе.']},
       {mapa:['..........','.1......1.','..##..##..','..........','..........','.....1....','..........','..........','..........','..##..##..','....L.....','G.........'],
        kuce:[[3,0,'gore',5],[9,5,'desno',4],[0,6,'levo',5],[6,11,'dole',4]],
        uvod:['У крв су ушли уљези. Ако дотакну зрнце на ком пловиш, губиш срце. Ако налете на колону, растерају зрнца иза тог места.','Гутачи су велики, бели и меки, и гутају уљезе.','Један Гутач спава у углу. Прођи поред њега и појуриће уљезе. После тога дуго спава!']}]}
    // Стрпљење: врата се отварају и затварају
    ,{id:'strpljenje',ime:'Стрпљење',telo:'црева',zitelj:'Серотонин',boje:'mir',ciklus:[6,4],
     uvod:['Овде се врата кућа отварају и затварају. Док су затворена, кућа не прима куглице.',
       'Обруч око куће показује колико ће врата још бити отворена. Ако не стигнеш, направи још један круг.',
       'Ту је и Серотонин, који помаже да се стрпљиво сачека.'],
     kraj:'Вредело је чекати!',
     mapa:['..........','..........','..........','...####...','..........','..........','....L.....','..........','...####...','..........','..........','..........'],
     kuce:[[2,0,'gore',2],[9,4,'desno',3],[7,11,'dole',2],[0,7,'levo',3]],
     tez:[{ciklus:[4.5,4.5],kuce:[[2,0,'gore',3],[9,4,'desno',4],[7,11,'dole',3],[0,7,'levo',4]]},
       {ciklus:[3.4,5.2],mapa:['..........','..........','..#....#..','...####...','..........','..........','.L........','..........','...####...','..#....#..','..........','..........'],
        kuce:[[2,0,'gore',4],[9,4,'desno',5],[7,11,'dole',5],[0,7,'levo',5]]}]}
    // Тирова ватра: кад букне, колона јури
    ,{id:'vatra',ime:'Тирова ватра',telo:'штитна жлезда, у врату',zitelj:'Ложач Тиро',boje:'vatra',vatra:[7,1.6,4.5,1.4],
     uvod:['Ложач Тиро чува ватру у граду: од њега зависи колико брзо ради цео град.',
       'Кад ватра букне, и колона јури! Гледај пламен горе: кад затрепери, ватра ће букнути.',
       'Док букти, води колону у широким круговима.'],
     kraj:'Ватра гори мирно!',
     mapa:['..........','..........','..#....#..','..#....#..','..........','....##....','....##....','..........','..#....#..','..#....#..','....L.....','..........'],
     kuce:[[1,0,'gore',3],[9,5,'desno',3],[8,11,'dole',3],[0,6,'levo',3]],
     tez:[{vatra:[6,1.4,5,1.4],kuce:[[1,0,'gore',4],[9,5,'desno',4],[8,11,'dole',4],[0,6,'levo',4]],
        uvod:['Ложач Тиро чува ватру у граду: од њега зависи колико брзо ради цео град.','Кад ватра букне, и колона јури! Гледај пламен горе: кад затрепери, ватра ће букнути.','Док букти, држи колону даље од зидова.']},
       {vatra:[5,1.2,5.5,1.35],kuce:[[1,0,'gore',5],[9,5,'desno',5],[8,11,'dole',5],[0,6,'levo',5]],
        uvod:['Ложач Тиро чува ватру у граду: од њега зависи колико брзо ради цео град.','Кад ватра букне, и колона јури! Гледај пламен горе: кад затрепери, ватра ће букнути.','Док букти, држи колону даље од зидова.']}]}
    // Зидари: зидови ничу усред нивоа
    ,{id:'zidari',ime:'Зидари',telo:'кости',zitelj:'Зидари',boje:'kost',
     zida:{svakih:8,upoz:3.5,mesta:[[2,2],[3,2],[7,9],[6,9],[6,2],[7,2],[3,9],[2,9],[4,5],[5,5],[4,6],[5,6]]},
     uvod:['Зидари исплету мрежу, па на њу слажу калцијум. Тако настаје нова кост.',
       'Где се на поду појави мрежа, ускоро ће бити зид. Склони колону!',
       'Пролази су све ужи, па не чекај са кућама.'],
     kraj:'Кост је порасла!',
     mapa:['..........','..........','..........','..........','..........','..........','..........','..........','....L.....','..........','..........','..........'],
     kuce:[[2,0,'gore',3],[9,6,'desno',3],[7,11,'dole',3],[0,5,'levo',3]],
     tez:[{zida:{svakih:5,upoz:3,mesta:[[2,2],[3,2],[7,9],[6,9],[6,2],[7,2],[3,9],[2,9],[4,5],[5,5],[4,6],[5,6],[4,2],[5,9],[5,2],[4,9]]},
        kuce:[[2,0,'gore',4],[9,6,'desno',4],[7,11,'dole',4],[0,5,'levo',4]]},
       {zida:{svakih:4,upoz:2.4,mesta:[[4,5],[5,5],[4,6],[5,6],[4,2],[5,9],[5,2],[4,9],[1,5],[8,6],[1,6],[8,5]]},
        mapa:['..........','..........','..##..##..','..........','..........','..........','..........','..........','....L.....','..##..##..','..........','..........'],
        kuce:[[2,0,'gore',5],[9,6,'desno',5],[7,11,'dole',5],[0,5,'levo',5]]}]}
    // Ноћ: види се само око фењера
    ,{id:'noc',ime:'Ноћ',telo:'епифиза, у мозгу',zitelj:'Мелатонин',boje:'noc',mrak:{r:3.1},
     uvod:['Ноћ је. Мелатонин, гласник ноћи, прави се само у мраку, па су светла угашена.',
       'Фењер осветљава само део пута око тебе. Зрнца која чекају у мраку светлуцају.',
       'Води колону полако и памти где су зидови.'],
     kraj:'Кисеоник је стигао и у мраку!',
     mapa:['..........','..........','..#....#..','..........','..........','....##....','..........','..........','....L.....','..#....#..','..........','..........'],
     kuce:[[2,0,'gore',2],[9,3,'desno',3],[7,11,'dole',3],[0,8,'levo',3]],
     tez:[{mrak:{r:2.6},kuce:[[2,0,'gore',3],[9,3,'desno',4],[7,11,'dole',4],[0,8,'levo',4]]},
       {mrak:{r:2.2},mapa:['..........','..........','..##..##..','..........','..........','....##....','.L..##....','..........','..........','..##..##..','..........','..........'],
        kuce:[[2,0,'gore',5],[9,3,'desno',5],[7,11,'dole',5],[0,8,'levo',5]]}]}
    // Узбуна: кућа која звони не може дуго да чека
    ,{id:'uzbuna',ime:'Узбуна',telo:'срж надбубрежне жлезде',zitelj:'Адреналин',boje:'uzbuna',brz:1.1,uzbuna:[12,5],
     uvod:['Адреналин је гласник узбуне. Долази кад се уплашимо и за неколико откуцаја срца стигне свуда у граду.',
       'Кућа у којој звони узбуна тражи кисеоник одмах! Обруч око куће показује колико још може да чека.',
       'Ако закасниш, губиш срце. И колона је сада бржа.'],
     kraj:'Узбуна је прошла!',
     mapa:['..........','..........','..##..##..','..........','..........','....##....','..........','....L.....','..........','..##..##..','..........','..........'],
     kuce:[[1,0,'gore',2],[8,0,'gore',2],[9,6,'desno',3],[6,11,'dole',2],[0,5,'levo',3]],
     tez:[{uzbuna:[8,4],kuce:[[1,0,'gore',3],[8,0,'gore',3],[9,6,'desno',4],[6,11,'dole',3],[0,5,'levo',3]]},
       {uzbuna:[6,3.2],kuce:[[1,0,'gore',4],[8,0,'gore',4],[9,6,'desno',5],[6,11,'dole',4],[0,5,'levo',4]]}]}
    // Горњи град: Ограда са капијама, зрнца стижу испод ње
    ,{id:'gornji',ime:'Горњи град',telo:'мозак',zitelj:'Чувари полица',boje:'gornji',ograda:true,cev:[5,'dole'],
     uvod:['Ограда Горњег града пропушта шећер, воду и кисеоник, а многе друге ствари из крви не пушта.',
       'Капија се отвара само колони која носи куглице. Назад можеш увек.',
       'Уљез остаје испод Ограде. Чувај се док скупљаш зрнца!'],
     kraj:'Горњи град је добио кисеоник!',
     mapa:['..........','..........','..........','..........','..........','==^==^==^=','..........','..........','.......1..','..........','..L.......','..........'],
     kuce:[[1,0,'gore',3],[8,0,'gore',3],[0,2,'levo',2],[9,2,'desno',2],[4,0,'gore',3]],
     tez:[{kuce:[[1,0,'gore',4],[8,0,'gore',4],[0,2,'levo',2],[9,2,'desno',2],[4,0,'gore',3]],
        uvod:['Ограда Горњег града пропушта шећер, воду и кисеоник, а многе друге ствари из крви не пушта.','Капија се отвара само колони која носи куглице. Назад можеш увек.','Уљез остаје испод Ограде. Ако налети на колону, растера зрнца иза тог места.']},
       {mapa:['..........','..........','..........','..........','..........','==^==^==^=','....1.....','........1.','..........','..........','..L.......','..........'],
        kuce:[[1,0,'gore',4],[8,0,'gore',4],[0,2,'levo',3],[9,2,'desno',3],[4,0,'gore',4]],
        uvod:['Ограда Горњег града пропушта шећер, воду и кисеоник, а многе друге ствари из крви не пушта.','Капија се отвара само колони која носи куглице. Назад можеш увек.','Уљези остају испод Ограде. Ако налете на колону, растерају зрнца иза тог места.']}]}
  ];
  function opisNivoa(i){ // ниво на изабраној тежини
    var d=NIVOI[i],z=tez&&d.tez&&d.tez[tez-1],o,k;
    if(!z)return d;
    o={};for(k in d)o[k]=d[k];for(k in z)o[k]=z[k];return o;
  }

  /* ---------- стање игре ---------- */
  var faza='meni';            // meni, uvod, igra, pauza, vrh, kraj
  var nivo=0,krug=1,poeni=0,poeniNaPocetku=0,srca=SRCA;
  function prviNepredjen(){var i=0;while(i<NIVOI.length-1&&U.pr[NIVOI[i].id])i++;return U.pr[NIVOI[i].id]?0:i;}
  var odNivoa=prviNepredjen(); // ниво од ког се креће: први који на изабраној тежини још није пређен
  var samBirao=false;         // да ли је играч на табли сам изабрао ниво: тада га промена тежине не помера
  var N=null;                 // текући ниво
  var raz=1,pozadina=null,slike={};
  var dodir=!!(window.matchMedia&&matchMedia('(any-pointer: coarse)').matches);
  var SM={gore:{dx:0,dy:-1,nazad:'dole'},desno:{dx:1,dy:0,nazad:'levo'},dole:{dx:0,dy:1,nazad:'gore'},levo:{dx:-1,dy:0,nazad:'desno'}},REDOM=['gore','desno','dole','levo'];

  function stegni(v,a,b){return v<a?a:v>b?b:v;}
  function glatko(u){return u*u*(3-2*u);}
  var seme=1;
  function sl(){ // насумичан број од 0 до 1; за исто семе увек исти низ, да се ниво у проби може поновити
    seme=(seme+0x6D2B79F5)|0;var t=Math.imul(seme^(seme>>>15),1|seme);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296;
  }
  function xP(k){return X0+k*C+C/2;}                 // средина поља на платну
  function yP(r){return Y0+r*C+C/2;}
  function krugBrze(){return Math.min(1.4,1+(krug-1)*.08);} // у сваком следећем кругу све је мало брже
  function poz(a,p){ // где је оно што иде са поља (pc,pr) на поље (c,r), у пољима; преко ивице иде краћим путем (ниво „Укруг”)
    var dx=a.c-a.pc,dy=a.r-a.pr;
    if(dx>1)dx-=KOL;else if(dx<-1)dx+=KOL;
    return[a.pc+dx*p,a.pr+dy*p];
  }
  function pKol(){return N.stoji||!N.sm?1:Math.min(1,N.p);} // докле је колона стигла на путу до следећег поља
  function razmak(a,b){ // растојање две тачке у пољима; у нивоу „Укруг” и преко ивице
    var dx=Math.abs(a[0]-b[0]),dy=a[1]-b[1];
    if(N.d.krug&&dx>KOL/2)dx=KOL-dx;
    return Math.sqrt(dx*dx+dy*dy);
  }

  function noviUljez(k,r,j){return{c:k,r:r,pc:k,pr:r,c0:k,r0:r,p:0,sm:null,st:'ide',t:0,f:j*1.9,v:j%3,pauza:1.4+j*.5,najava:false};}
  function ucitaj(i,semeZa){
    var d=opisNivoa(i),m=d.mapa,r,k,z,j=0,cc=d.ciklus;
    N={d:d,t:0,ti:0,zid:[],zn:[],kuce:[],prag:{},buduci:{},kol:[],sm:null,gleda:'dole',smer:1,p:0,stoji:false,cekaT:0,zapT:0,zeli:[],zeliT:0,tupT:-9,odb:null,
      cekaju:[],dolaze:[],stizeT:0,zv:{bilo:0,uzeto:0,akt:null},natpisi:[],cestice:[],predaje:[],odlaze:[],
      stanje:'spremi',st:0,udarKako:'',uljezi:[],gutac:null,baloni:[],ogr:-1,ukupno:0,predato:0,pocetak:[4,8],
      vatF:0,vatT:0,vat:0,zidI:0,zidT:0,gradi:null,alarm:null,alarmT:2.5,alarmPre:null,budiT:0,dalj:null,daljZa:-1,otk:0};
    seme=(semeZa||Math.floor(Math.random()*4294967296))|0;
    for(r=0;r<RED;r++){
      N.zid.push([]);N.zn.push([]);
      for(k=0;k<KOL;k++){
        z=(m[r]||'').charAt(k)||'.';
        N.zid[r].push(z==='#'||z==='=');N.zn[r].push(z);
        if(z==='L')N.pocetak=[k,r];
        else if(z==='o')N.baloni.push({c:k,r:r,t:0,f:k*2+r,dao:9});
        else if(z==='G')N.gutac={c0:k,r0:r,x:k,y:r,st:'spava',t:9,f:k+r,sx:1};
        else if(z==='1')N.uljezi.push(noviUljez(k,r,j++));
        else if(z==='=')N.ogr=r;
      }
    }
    d.kuce.forEach(function(q,n){
      var S=SM[q[2]],K={i:n,c:q[0],r:q[1],sm:q[2],n:q[3],ima:0,vid:0,x:xP(q[0])+S.dx*(C/2+OKV/2),y:yP(q[1])+S.dy*(C/2+OKV/2),
        budna:!d.budi||n===0,budiT:9,faza:cc?n*(cc[0]+cc[1])/d.kuce.length:0,punaT:-1,neT:-9,f:n*1.3};
      N.kuce.push(K);N.prag[q[1]*KOL+q[0]]=K;N.ukupno+=q[3];
    });
    if(d.zida)d.zida.mesta.forEach(function(q){N.buduci[q[1]*KOL+q[0]]=true;});
    postaviKolonu();
    for(k=Math.min(d.naPolju||3,N.ukupno);k>0;k--)novoZrnce(true); // прва зрнца већ чекају
    pozadina=null;
    slikaZitelja(d.zitelj);
  }
  function slikaZitelja(ime){
    var z=Igre.zitelj(ime);if(!z||slike[ime])return;
    var s=new Image();s.onload=function(){if(!radi)crtaj();};s.src=Igre.slika(z.br);slike[ime]=s;
  }
  function postaviKolonu(){ // прво зрнце само, на месту са ког се креће
    var s=N.pocetak,i;
    N.kol=[{c:s[0],r:s[1],pc:s[0],pr:s[1],crv:true,nov:9}];
    N.sm=null;N.gleda='dole';N.p=0;N.stoji=false;N.zeli=[];N.zeliT=0;N.cekaT=0;N.zapT=0;N.odb=null;
    for(i=N.cekaju.length-1;i>=0;i--)if(N.cekaju[i].c===s[0]&&N.cekaju[i].r===s[1])N.cekaju.splice(i,1);
    if(N.zv.akt&&N.zv.akt.c===s[0]&&N.zv.akt.r===s[1]){N.zv.akt=null;N.zv.bilo--;}
  }

  /* ---------- један корак игре ---------- */
  function sused(k,r,s){ // поље до поља (k,r) у смеру s, или null ако га нема
    var S=SM[s],nk=k+S.dx,nr=r+S.dy;
    if(nr<0||nr>=RED)return null;
    if(nk<0||nk>=KOL){if(!N.d.krug)return null;nk=(nk+KOL)%KOL;}
    return{c:nk,r:nr};
  }
  function naKoloni(k,r,od){for(var i=od||0;i<N.kol.length;i++)if(N.kol[i].c===k&&N.kol[i].r===r)return i;return -1;}
  function nosi(){var n=0;for(var i=1;i<N.kol.length;i++)if(N.kol[i].crv)n++;return n;} // колико куглица колона носи
  function nemoze(s){ // зашто прво зрнце не може у смеру s: 'zid', 'kapija', 'rep', или '' ако може
    var h=N.kol[0],q=sused(h.c,h.r,s),i;
    if(!q||N.zid[q.r][q.c])return 'zid';
    if(N.zn[q.r][q.c]==='^'&&s==='gore'&&!nosi())return 'kapija'; // капија у Огради: навише само колона која носи куглице
    i=naKoloni(q.c,q.r,1);
    if(i>0&&!(i===N.kol.length-1&&N.kol.length>2))return 'rep';    // на своје зрнце не може; последње се управо склања, осим кад су у колони само два
    return '';
  }
  function slobodnih(){var n=0;REDOM.forEach(function(s){if(!nemoze(s))n++;});return n;}
  function unazad(s){ // да ли би прво зрнце тим смером ушло у зрнце које је одмах иза њега
    if(N.kol.length<2)return false;
    var h=N.kol[0],q=sused(h.c,h.r,s);return !!q&&q.c===N.kol[1].c&&q.r===N.kol[1].r;
  }
  function natpis(k,r,tekst,T){N.natpisi.push({x:xP(k),y:yP(r),tekst:tekst,t:0,T:T||.9});}
  function prsni(x,y,boja,n){
    for(var i=0;i<n;i++){var a=i*6.283/n+sl()*.5;N.cestice.push({x:x,y:y,vx:Math.cos(a)*(26+sl()*20),vy:Math.sin(a)*(26+sl()*20),t:0,T:.4+sl()*.2,b:boja});}
  }
  function prsten(x,y){N.cestice.push({x:x,y:y,vx:0,vy:0,t:0,T:.4,prsten:true});}
  function brzina(){
    var v=BRZ*(N.d.brz||1)*krugBrze();
    if(N.d.vatra)v*=1+(N.d.vatra[3]-1)*N.vat;
    return v;
  }
  function kreni(s){ // цела колона се помера за једно поље: свако зрнце иде на место оног пред собом
    var h=N.kol[0],q=sused(h.c,h.r,s),i,a;
    for(i=N.kol.length-1;i>0;i--){a=N.kol[i];a.pc=a.c;a.pr=a.r;a.c=N.kol[i-1].c;a.r=N.kol[i-1].r;}
    h.pc=h.c;h.pr=h.r;h.c=q.c;h.r=q.r;
    N.sm=N.gleda=s;N.stoji=false;N.zapT=0;
    if(s==='levo')N.smer=-1;else if(s==='desno')N.smer=1;
  }
  function poravnaj(){N.p=0;N.kol.forEach(function(a){a.pc=a.c;a.pr=a.r;});}
  function stani(){ // пред препреком колона стане: на „Лако” чека колико треба, иначе само трен
    N.stoji=true;N.cekaT=0;N.zapT=0;poravnaj();
    if(N.t-N.tupT>.5){N.tupT=N.t;Igre.zvuk(MILOST?'krc':'tup');}
  }
  function odbij(s){ // показан је смер у који се не може
    N.odb={dx:SM[s].dx,dy:SM[s].dy,t:0};
    if(N.t-N.tupT>.25){N.tupT=N.t;Igre.zvuk('tup');}
  }
  function sledeci(){ // прво зрнце је на средини поља: куда даље
    var s=N.sm,i;
    for(i=0;i<N.zeli.length;i++)if(!unazad(N.zeli[i])&&!nemoze(N.zeli[i])){s=N.zeli[i];N.zeli.splice(0,i+1);N.zeliT=0;break;} // први показани смер у који се може; смер у који се још не може чека свој пролаз
    if(nemoze(s)){stani();return;}
    kreni(s);
  }
  function korakKolone(dt){
    var s,K;
    if(N.zeli.length){N.zeliT+=dt;if(N.zeliT>ZELJA){N.zeli.shift();N.zeliT=0;}}
    if(N.stoji){
      N.cekaT+=dt;
      K=N.prag[N.kol[0].r*KOL+N.kol[0].c]; // колона чека на прагу: чим кућа почне да прима (отворе се врата, пробуди се), куглице иду у њу
      if(K&&nosi()&&prima(K)){predaj(K);if(N.stanje!=='tece')return;}
      while(N.zeli.length){
        s=N.zeli.shift();N.zeliT=0;
        if(!nemoze(s)){N.zeli=[];kreni(s);return;}
        odbij(s);
      }
      if(MILOST){if(N.cekaT>=MILOST)udar(slobodnih()?'zid':'cvor');}
      else if(!slobodnih()){N.zapT+=dt;if(N.zapT>=CVOR)udar('cvor');}
      else N.zapT=0;
      return;
    }
    N.p+=brzina()*dt;
    while(N.p>=1&&N.stanje==='tece'&&!N.stoji){
      N.p-=1;stigla();
      if(N.stanje!=='tece'){poravnaj();return;}
      sledeci();
    }
  }
  function balonNa(k,r){for(var i=0;i<N.baloni.length;i++)if(N.baloni[i].c===k&&N.baloni[i].r===r)return N.baloni[i];return null;}
  function stigla(){ // колона је стигла на средину поља: шта је ту
    var h=N.kol[0],i,q,K,b;
    for(i=1;i<N.kol.length&&N.baloni.length;i++){ // тамно зрнце на балончићу узме куглицу
      q=N.kol[i];if(q.crv)continue;
      b=balonNa(q.c,q.r);
      if(b&&b.t<=0){q.crv=true;q.crvT=0;b.t=(N.d.balon&&N.d.balon.puni)||.001;b.dao=0;Igre.zvuk('kap');prsni(xP(q.c),yP(q.r),'#bfe6ff',6);}
    }
    for(i=0;i<N.cekaju.length;i++){q=N.cekaju[i];if(q.c===h.c&&q.r===h.r){N.cekaju.splice(i,1);povedi(q);break;}}
    q=N.zv.akt;if(q&&q.c===h.c&&q.r===h.r){N.zv.akt=null;uzmiZvezdu(q.c,q.r);}
    K=N.prag[h.r*KOL+h.c];if(K)predaj(K);
    q=N.gutac;if(q&&q.st==='spava'&&Math.abs(q.c0-h.c)+Math.abs(q.r0-h.r)<=1){q.st='juri';q.t=0;Igre.zvuk('budi');natpis(q.c0,q.r0-.7,'Гутач се пробудио!',1.1);}
  }
  function povedi(q){ // зрнце које је чекало стаје на крај колоне, на поље са ког је последње управо отишло
    var z=N.kol[N.kol.length-1],n=N.kol.length,k=Math.pow(1.06,Math.min(n,12));
    N.kol.push({c:z.pc,r:z.pr,pc:z.pc,pr:z.pr,crv:q.crv,crvT:9,nov:0,odX:xP(q.c),odY:yP(q.r)});
    poeni+=10;crtajPoene();
    Igre.zvuk([[392*k,0,.06,.05],[523*k,.05,.09,.05]]); // што је колона дужа, тон је виши
    prsten(xP(q.c),yP(q.r));
    N.stizeT=Math.max(N.stizeT,STIZE-.35);
  }
  function otvorena(K){var cc=N.d.ciklus;return !cc||(N.ti+K.faza)%(cc[0]+cc[1])<cc[0];}
  function prima(K){return K.ima<K.n&&K.budna&&otvorena(K);}
  function predaj(K){ // колона је на прагу: зрнца са краја колоне предају куглице, потамне и оду
    var k,i,j,a,ost=[],dati=[],nova,bod=0,cela;
    if(!prima(K)){
      if(K.ima<K.n&&nosi()&&N.t-K.neT>1.2){K.neT=N.t;Igre.zvuk('ne');}
      return;
    }
    k=Math.min(K.n-K.ima,nosi());if(!k)return;
    for(i=N.kol.length-1;i>0;i--){a=N.kol[i];if(a.crv&&dati.length<k)dati.push(a);else ost.unshift(a);}
    for(j=0;j<dati.length;j++){a=dati[j];bod+=10*(j+1);
      N.predaje.push({x0:xP(a.c),y0:yP(a.r),K:K,t:-j*.1,T:.42});
      N.odlaze.push({x:xP(a.c),y:yP(a.r),t:-j*.1,T:.7});}
    nova=[N.kol[0]];
    for(i=0;i<ost.length;i++){a=N.kol[i+1];nova.push({c:a.c,r:a.r,pc:a.pc,pr:a.pr,crv:ost[i].crv,crvT:ost[i].crvT,nov:9});} // тамна зрнца остају у колони и примакну се
    N.kol=nova;
    cela=k===K.n&&K.n>=3;if(cela)bod+=50;
    K.ima+=k;N.predato+=k;poeni+=bod;crtajPoene();
    natpis(K.c,K.r-.2,(cela?'Све одједном! +':'+')+bod,cela?1.3:.9);
    Igre.zvuk('predaja');
    if(N.predato>=N.ukupno){N.stanje='gotovo';N.st=0;}
  }
  function uzmiZvezdu(k,r){N.zv.uzeto++;poeni+=100;Igre.zvuk('zvezda');natpis(k,r-.55,'+100',.9);prsni(xP(k),yP(r),'#ffcc33',8);crtajPoene();}
  function napredak(){return N.ukupno?N.predato/N.ukupno:0;}
  function zauzeto(k,r){ // на пољу је већ нешто, или ће ускоро бити
    var i,q;
    if(N.zid[r][k]||'o^G1'.indexOf(N.zn[r][k])>=0||N.prag[r*KOL+k]||N.buduci[r*KOL+k])return true;
    if(naKoloni(k,r)>=0)return true;
    for(i=0;i<N.cekaju.length;i++)if(N.cekaju[i].c===k&&N.cekaju[i].r===r)return true;
    for(i=0;i<N.dolaze.length;i++)if(N.dolaze[i].c===k&&N.dolaze[i].r===r)return true;
    q=N.zv.akt;if(q&&q.c===k&&q.r===r)return true;
    for(i=0;i<N.uljezi.length;i++){q=N.uljezi[i];if(q.st==='ide'&&((q.c===k&&q.r===r)||(q.pc===k&&q.pr===r)))return true;}
    return false;
  }
  function mesto(dalje,svuda){ // насумично слободно поље: не преблизу првом зрнцу и не баш пред њим. У Горњем граду зрнца стижу само испод Ограде.
    var h=N.kol[0],S=N.sm?SM[N.sm]:null,od=!svuda&&N.ogr>=0?N.ogr+1:0,L=[],k,r,d;
    for(;dalje>=0&&!L.length;dalje--)
      for(r=od;r<RED;r++)for(k=0;k<KOL;k++){
        if(zauzeto(k,r))continue;
        d=Math.abs(k-h.c)+Math.abs(r-h.r);if(d<dalje)continue;
        if(dalje&&S&&((S.dx&&r===h.r&&(k-h.c)*S.dx>0&&Math.abs(k-h.c)<=3)||(S.dy&&k===h.c&&(r-h.r)*S.dy>0&&Math.abs(r-h.r)<=3)))continue;
        L.push([k,r]);
      }
    return L.length?L[Math.floor(sl()*L.length)]:null;
  }
  function cevXY(){var q=N.d.cev||[5,'gore'];return[X0+q[0]*C,q[1]==='dole'?Y0+RED*C+OKV*.5:Y0-OKV*.5];} // цев кроз коју стижу зрнца
  function novoZrnce(odmah){
    var q=mesto(odmah?4:3),z;if(!q)return;
    z={c:q[0],r:q[1],t:odmah?9:0,T:.6,f:sl()*6,crv:!N.d.tamna};
    if(odmah)N.cekaju.push(z);else{N.dolaze.push(z);Igre.zvuk('hop');}
  }
  function dopuni(dt){ // зрнаца у игри има највише онолико колико куће још траже
    var treba=N.ukupno-N.predato,ceka=N.cekaju.length+N.dolaze.length;
    if(N.kol.length-1+ceka<treba&&ceka<(N.d.naPolju||3)){N.stizeT+=dt;if(N.stizeT>=STIZE){N.stizeT=0;novoZrnce(false);}}
  }
  var ZV_KAD=[.12,.45,.78];   // звездице стижу кад је предат толики део куглица
  function zvezdice(dt){
    var q=N.zv.akt;
    if(q){q.t+=dt;if(q.t>=ZVEZDA)N.zv.akt=null;}
    else if(N.zv.bilo<3&&napredak()>=ZV_KAD[N.zv.bilo]){q=mesto(4,true);if(q){N.zv.akt={c:q[0],r:q[1],t:0};N.zv.bilo++;Igre.zvuk('zvezdaTu');}}
  }
  var UDAR={zid:'Јао!',cvor:'Колона се заплела!',uljez:'Уљез!',uzbuna:'Узбуна је истекла!'};
  function udar(kako){ // изгубљено срце: зрнца из колоне се разбеже
    if(N.stanje!=='tece')return;
    var i,a,p=pKol(),q;
    N.stanje='udar';N.st=0;N.udarKako=kako;Igre.zvuk('jao');
    q=poz(N.kol[0],p);natpis(q[0],q[1]-.75,UDAR[kako],1.2);
    for(i=1;i<N.kol.length;i++){a=N.kol[i];q=poz(a,p);N.odlaze.push({x:X0+q[0]*C+C/2,y:Y0+q[1]*C+C/2,t:-i*.03,T:.6,crv:a.crv,u:sl()*6.283});}
    N.kol.length=1;
  }
  function vratiNaPocetak(){ // после ударца: прво зрнце и уљези се враћају тамо одакле су кренули, а куће задржавају оно што су добиле
    postaviKolonu();
    N.uljezi.forEach(function(u,j){if(u.st==='ide'){u.c=u.pc=u.c0;u.r=u.pr=u.r0;u.p=0;u.sm=null;u.pauza=1.4+j*.5;}});
    N.alarm=null;N.alarmT=1.5;
    N.stanje='spremi';N.st=0;
  }
  function rasteraj(i,u){ // уљез је налетео на колону: зрнца од тог места до краја се разбеже
    var p=pKol(),j,a,q;
    for(j=i;j<N.kol.length;j++){a=N.kol[j];q=poz(a,p);N.odlaze.push({x:X0+q[0]*C+C/2,y:Y0+q[1]*C+C/2,t:-(j-i)*.03,T:.6,crv:a.crv,u:sl()*6.283});}
    a=N.kol[i];natpis(a.c,a.r-.6,'Растерао их је!',1.1);
    N.kol.length=i;u.pauza=1.3;Igre.zvuk('uljez');
  }

  /* уљези */
  function hodljivo(k,r){return !N.zid[r][k]&&N.zn[r][k]!=='^';} // куда уљез може: кроз Ограду и њене капије не може
  function daljine(k0,r0){ // колико је корака од поља (k0,r0) до сваког другог поља којим уљез може; -1 ако се до њега не може
    var D=[],red=[[k0,r0]],i,j,q,p,n;
    for(i=0;i<KOL*RED;i++)D.push(-1);
    D[r0*KOL+k0]=0;
    for(i=0;i<red.length;i++){p=red[i];n=D[p[1]*KOL+p[0]];
      for(j=0;j<4;j++){q=sused(p[0],p[1],REDOM[j]);if(q&&hodljivo(q.c,q.r)&&D[q.r*KOL+q.c]<0){D[q.r*KOL+q.c]=n+1;red.push([q.c,q.r]);}}}
    return D;
  }
  function doLika(){var h=N.kol[0],k=h.r*KOL+h.c;if(N.daljZa!==k){N.dalj=daljine(h.c,h.r);N.daljZa=k;}return N.dalj;}
  function izborU(u){ // уљез је на средини поља: куда даље. Најчешће лута, а на тежим тежинама често крене ка лику.
    var opc=[],i,s,q,j,zau,D,naj,izb;
    for(i=0;i<4;i++){s=REDOM[i];q=sused(u.c,u.r,s);
      if(!q||!hodljivo(q.c,q.r))continue;
      if(!SECE&&naKoloni(q.c,q.r)>=0)continue;                  // на „Лако” колону заобилази
      zau=false;for(j=0;j<N.uljezi.length;j++){var v=N.uljezi[j];if(v!==u&&v.st==='ide'&&v.c===q.c&&v.r===q.r)zau=true;}
      if(zau)continue;
      opc.push([s,q]);}
    if(!opc.length)return null;
    if(opc.length>1&&u.sm)opc=opc.filter(function(o){return o[0]!==SM[u.sm].nazad;});
    if(sl()<JURI){D=doLika();naj=1e9;izb=null;
      opc.forEach(function(o){var n=D[o[1].r*KOL+o[1].c];if(n>=0&&n<naj){naj=n;izb=o;}});
      if(izb)return izb;}
    return opc[Math.floor(sl()*opc.length)];
  }
  function korakUljeza(u,dt){
    var o,i,p,pu,t;
    u.t+=dt;
    if(u.st==='gut'){if(u.t>=.45){u.st='nema';u.t=0;}return;}
    if(u.st==='nema'){
      if(u.t>=POVRATAK-1.5)u.najava=true;
      if(u.t>=POVRATAK&&naKoloni(u.c0,u.r0)<0){u.st='ide';u.c=u.pc=u.c0;u.r=u.pr=u.r0;u.p=0;u.sm=null;u.pauza=.9;u.najava=false;u.t=0;Igre.zvuk('uljez');}
      return;}
    if(u.pauza>0)u.pauza-=dt;
    else{
      if(!u.sm||u.p>=1){
        o=izborU(u);
        if(!o){u.sm=null;u.pc=u.c;u.pr=u.r;u.p=0;u.pauza=.4;}
        else{u.pc=u.c;u.pr=u.r;u.c=o[1].c;u.r=o[1].r;u.sm=o[0];u.p=0;}
      }else{
        if(!SECE&&u.p<.5&&naKoloni(u.c,u.r)>=0){t=u.c;u.c=u.pc;u.pc=t;t=u.r;u.r=u.pr;u.pr=t;u.p=1-u.p;u.sm=SM[u.sm].nazad;} // колона му је препречила пут: врати се
        u.p+=ULJ*(N.d.ulj||1)*krugBrze()*dt;
      }
    }
    pu=poz(u,u.sm?Math.min(1,u.p):1);p=pKol();
    if(razmak(pu,poz(N.kol[0],p))<DODIR){udar('uljez');return;}
    if(SECE&&u.pauza<=0)for(i=1;i<N.kol.length;i++)if(razmak(pu,poz(N.kol[i],p))<.5){rasteraj(i,u);break;}
  }
  function korakGutaca(G,dt){ // пробуђен Гутач иде право на најближег уљеза; кад их више нема, врати се и одмара
    var meta=null,naj=1e9,tx,ty,dx,dy,d,v;
    G.t+=dt;
    if(G.st==='spava')return;
    if(G.st==='odmara'){if(G.t>=SPAVA){G.st='spava';G.t=0;}return;}
    if(G.st==='jede'){if(G.t>=.5){G.st='juri';G.t=0;}return;}
    N.uljezi.forEach(function(u){
      if(u.st!=='ide')return;
      var q=poz(u,u.sm?Math.min(1,u.p):1),r=Math.abs(q[0]-G.x)+Math.abs(q[1]-G.y);
      if(r<naj){naj=r;meta=u;tx=q[0];ty=q[1];}
    });
    if(!meta){tx=G.c0;ty=G.r0;}
    dx=tx-G.x;dy=ty-G.y;d=Math.sqrt(dx*dx+dy*dy);v=GUT*dt;
    if(Math.abs(dx)>.05)G.sx=dx>0?1:-1;
    if(d<=Math.max(v,meta?.45:.02)){
      if(meta){meta.st='gut';meta.t=0;meta.gx=tx;meta.gy=ty;G.st='jede';G.t=0;Igre.zvuk('mnjam');poeni+=50;crtajPoene();natpis(tx,ty-.6,'+50',.9);}
      else{G.x=G.c0;G.y=G.r0;G.st='odmara';G.t=0;}
    }else{G.x+=dx/d*v;G.y+=dy/d*v;}
  }

  function mozeZid(q){ // зид не ниче под колоном ни тик уз прво зрнце; зрнце или звездица са тог поља се склоне
    var h=N.kol[0],i;
    if(naKoloni(q.c,q.r)>=0||Math.abs(h.c-q.c)+Math.abs(h.r-q.r)<=1)return false;
    for(i=0;i<N.uljezi.length;i++)if(N.uljezi[i].c===q.c&&N.uljezi[i].r===q.r)return false;
    for(i=N.cekaju.length-1;i>=0;i--)if(N.cekaju[i].c===q.c&&N.cekaju[i].r===q.r)N.cekaju.splice(i,1);
    for(i=N.dolaze.length-1;i>=0;i--)if(N.dolaze[i].c===q.c&&N.dolaze[i].r===q.r)N.dolaze.splice(i,1);
    if(N.zv.akt&&N.zv.akt.c===q.c&&N.zv.akt.r===q.r){N.zv.akt=null;N.zv.bilo--;}
    return true;
  }
  function posebno(dt){ // оно што није у сваком нивоу
    var d=N.d,i,q,L,K,pre;
    N.ti+=dt;
    for(i=0;i<N.baloni.length;i++){q=N.baloni[i];if(q.t>0)q.t-=dt;}
    if(d.vatra){ // Тирова ватра: мирује, затрепери, па букти
      N.vatT+=dt;
      if(N.vatT>=d.vatra[N.vatF]){N.vatT=0;N.vatF=(N.vatF+1)%3;if(N.vatF===2)Igre.zvuk('vatra');else if(N.vatF===1)Igre.zvuk('sumrak');}
      N.vat=stegni(N.vat+(N.vatF===2?dt:-dt)/.35,0,1);
    }
    if(d.zida&&N.zidI<d.zida.mesta.length){ // Зидари: мрежа, па зид
      if(!N.gradi){N.zidT+=dt;if(N.zidT>=d.zida.svakih){N.zidT=0;q=d.zida.mesta[N.zidI];N.gradi={c:q[0],r:q[1],t:0};Igre.zvuk('okreni');}}
      else{N.gradi.t+=dt;
        if(N.gradi.t>=d.zida.upoz&&mozeZid(N.gradi)){q=N.gradi;N.zid[q.r][q.c]=true;N.zn[q.r][q.c]='#';delete N.buduci[q.r*KOL+q.c];N.daljZa=-1;
          pozadina=null;prsni(xP(q.c),yP(q.r),'#fffaf0',8);Igre.zvuk('kamen');N.gradi=null;N.zidI++;}}
    }
    if(d.budi){ // следећа кућа се буди кад је претходна добила своје
      for(i=0;i<N.kuce.length&&N.kuce[i].ima>=N.kuce[i].n;i++);
      K=N.kuce[i];
      if(K&&!K.budna){N.budiT+=dt;if(N.budiT>=.8){K.budna=true;K.budiT=0;N.budiT=0;Igre.zvuk('budi');}}
    }
    if(d.uzbuna){ // узбуна звони у једној по једној кући
      if(!N.alarm){N.alarmT-=dt;
        if(N.alarmT<=0){
          L=N.kuce.filter(function(K){return K.ima<K.n&&K!==N.alarmPre;});
          if(!L.length)L=N.kuce.filter(function(K){return K.ima<K.n;});
          if(L.length){K=L[Math.floor(sl()*L.length)];N.alarm={K:K,t:0,T:d.uzbuna[0]+d.uzbuna[1]*(K.n-K.ima)};N.alarmPre=K;Igre.zvuk('uzbuna');}
        }
      }else{
        pre=N.alarm.T-N.alarm.t;N.alarm.t+=dt;
        if(N.alarm.K.ima>=N.alarm.K.n){N.alarm=null;N.alarmT=1.6;}
        else if(N.alarm.t>=N.alarm.T){N.alarm=null;N.alarmT=1.5;udar('uzbuna');}
        else if(pre<5&&Math.floor(pre)!==Math.floor(N.alarm.T-N.alarm.t))Igre.zvuk('otkucaj');
      }
    }
  }
  function animacije(dt){ // оно што се помера и док се не игра
    var i,q;
    for(i=N.natpisi.length-1;i>=0;i--){q=N.natpisi[i];q.t+=dt;if(q.t>=q.T)N.natpisi.splice(i,1);}
    for(i=N.cestice.length-1;i>=0;i--){q=N.cestice[i];q.t+=dt;q.x+=q.vx*dt;q.y+=q.vy*dt;if(q.t>=q.T)N.cestice.splice(i,1);}
    for(i=N.predaje.length-1;i>=0;i--){q=N.predaje[i];q.t+=dt; // куглица лети до куће
      if(q.t>=q.T){N.predaje.splice(i,1);q.K.vid++;Igre.zvuk('kap');
        if(q.K.vid>=q.K.n){q.K.punaT=0;Igre.zvuk('zvonce');prsni(q.K.x,q.K.y,'#ffe066',10);}}}
    for(i=N.odlaze.length-1;i>=0;i--){q=N.odlaze[i];q.t+=dt;if(q.t>=q.T)N.odlaze.splice(i,1);}
    for(i=N.dolaze.length-1;i>=0;i--){q=N.dolaze[i]; // зрнце из цеви лети на своје поље; слети тек кад колона није на њему
      if(q.t<q.T)q.t+=dt;
      if(q.t>=q.T&&naKoloni(q.c,q.r)<0){N.dolaze.splice(i,1);q.t=0;N.cekaju.push(q);prsten(xP(q.c),yP(q.r));}}
    for(i=0;i<N.cekaju.length;i++)N.cekaju[i].t+=dt;
    for(i=0;i<N.kol.length;i++){q=N.kol[i];if(q.nov<9)q.nov+=dt;if(q.crvT<9)q.crvT+=dt;}
    for(i=0;i<N.kuce.length;i++){q=N.kuce[i];if(q.punaT>=0)q.punaT+=dt;if(q.budiT<9)q.budiT+=dt;}
    for(i=0;i<N.baloni.length;i++)N.baloni[i].dao+=dt;
    if(N.odb){N.odb.t+=dt;if(N.odb.t>=.16)N.odb=null;}
    if(N.gutac&&N.gutac.st==='spava')N.gutac.t+=dt;
  }
  function korak(dt){
    var s,i;
    N.t+=dt;animacije(dt);
    if(faza!=='igra')return;
    if(N.stanje==='spremi'){ // све стоји док играч не покаже куда ће
      N.st+=dt;
      if(N.st>=.35)while(N.zeli.length){s=N.zeli.shift();if(!nemoze(s)){N.zeli=[];N.stanje='tece';kreni(s);break;}odbij(s);}
      return;}
    if(N.stanje==='udar'){N.st+=dt;
      if(N.st>=1.1){srca--;crtajStanje();if(srca<=0)krajIgre();else vratiNaPocetak();}
      return;}
    if(N.stanje==='gotovo'){N.st+=dt;if(N.st>=1.7)vrh();return;}
    posebno(dt);if(N.stanje!=='tece')return;
    dopuni(dt);
    korakKolone(dt);if(N.stanje!=='tece')return;
    for(i=0;i<N.uljezi.length;i++){korakUljeza(N.uljezi[i],dt);if(N.stanje!=='tece')return;}
    if(N.gutac)korakGutaca(N.gutac,dt);
    zvezdice(dt);
  }

  /* ---------- цртање ---------- */
  var FONT='"Shantell Sans","Golos Text",sans-serif',NOC='#171c44';
  // Боје нивоа: позадина иза поља (горе и доле), две нијансе плоча на поду, оквир и зидови, њихова ивица и одсјај на њима.
  var BOJE={
    krv:{oko:['#ffe3dc','#f4b0a6'],pod:['#fff8f4','#ffece6'],zid:'#e9657f',ivica:'#74142e',sjaj:'#ffc6d0'},
    srce:{oko:['#ffdfe6','#ee9fb3'],pod:['#fff7f9','#ffe8ee'],zid:'#d9486a',ivica:'#6b0f2b',sjaj:'#ffb9c9'},
    brda:{oko:['#dcf5f1','#a3dcd3'],pod:['#f8fffd','#e6f7f3'],zid:'#5fbfb0',ivica:'#14564d',sjaj:'#c4eee7'},
    mehovi:{oko:['#ffe6da','#f4b7a6'],pod:['#fff8f1','#ffeee4'],zid:'#ee8598',ivica:'#7a2138',sjaj:'#ffd3da'},
    jutro:{oko:['#fff3c4','#f5cf86'],pod:['#fffdf2','#fff5d6'],zid:'#e8b93c',ivica:'#74520a',sjaj:'#fff0b0'},
    straza:{oko:['#e2ecff','#b3c5f1'],pod:['#fafcff','#ebf1ff'],zid:'#8198e2',ivica:'#252f6b',sjaj:'#d2dcff'},
    mir:{oko:['#f1e5ff','#ceb3ee'],pod:['#fdf9ff','#f3e9ff'],zid:'#b78ee6',ivica:'#4a2a7a',sjaj:'#e6d3ff'},
    vatra:{oko:['#ffe4c6','#f2a97a'],pod:['#fff9ef','#ffeedc'],zid:'#f08152',ivica:'#7a2a10',sjaj:'#ffceb0'},
    kost:{oko:['#efe6d2','#cdb893'],pod:['#fffaf0','#f6ecd8'],zid:'#fffaf0',ivica:'#6b5a47',sjaj:'#ffffff',okvir:'#d8c3a0'},
    noc:{oko:['#2f3568','#1b1f45'],pod:['#eef0ff','#dfe3fb'],zid:'#5a64b0',ivica:'#171c44',sjaj:'#aab2ee'},
    uzbuna:{oko:['#ffe9b8','#f5b46a'],pod:['#fffaf0','#fff0d6'],zid:'#f2994a',ivica:'#7a3d10',sjaj:'#ffd9a8'},
    gornji:{oko:['#e4f0ff','#a9c4ee'],pod:['#fbfdff','#ecf3ff'],zid:'#7aa6e6',ivica:'#1f3f7a',sjaj:'#cfe1ff'}
  };
  var CRVENO=['#6d1320','#f04343','#d12a35','#a81d2a'],TAMNO=['#2c1038','#8d5390','#74397a','#57275f']; // зрнце са куглицом и без ње: ивица, зрнце, удубљење и бок (као у игрици „Низ Црвену линију”)
  var ULJEZ=[['#86c94a','#2f5a14'],['#ff9a3d','#a3470a'],['#c58bf0','#63309a']];

  function zaobljen(g,x,y,w,h,r){
    g.beginPath();g.moveTo(x+r,y);g.lineTo(x+w-r,y);g.quadraticCurveTo(x+w,y,x+w,y+r);g.lineTo(x+w,y+h-r);g.quadraticCurveTo(x+w,y+h,x+w-r,y+h);
    g.lineTo(x+r,y+h);g.quadraticCurveTo(x,y+h,x,y+h-r);g.lineTo(x,y+r);g.quadraticCurveTo(x,y,x+r,y);g.closePath();
  }
  // Полупречник мањи од нуле се црта као тачка: arc и ellipse за такав баце грешку.
  function krug2(g,x,y,r){g.beginPath();g.arc(x,y,r>0?r:0,0,7);}
  function elipsa(g,x,y,rx,ry){g.beginPath();g.ellipse(x,y,rx>0?rx:0,ry>0?ry:0,0,0,7);}
  function zvezda(g,x,y,r,u){ // звезда са четири крака, као на Плавкином џепу
    g.beginPath();
    for(var i=0;i<8;i++){var a=u+i*Math.PI/4,d=i%2?r*.42:r;g[i?'lineTo':'moveTo'](x+Math.cos(a)*d,y+Math.sin(a)*d);}
    g.closePath();
  }
  function nalepnica(g,s,x,y,r){ // житељ у кругу, као налепнице у игри „Ко где живи?”
    g.save();
    krug2(g,x,y,r+3.2);g.fillStyle=NOC;g.fill();
    krug2(g,x,y,r+1.7);g.fillStyle='#fff';g.fill();
    krug2(g,x,y,r);g.fillStyle='#fdf3e3';g.fill();
    if(s&&s.complete&&s.naturalWidth){g.clip();g.drawImage(s,x-r,y-r,r*2,r*2);}
    g.restore();
  }
  function kuglica(g,x,y,r){ // куглица кисеоника: светла и стакласта
    krug2(g,x,y,r);g.fillStyle='#d9f2ff';g.strokeStyle='#3b6c93';g.lineWidth=.9;g.fill();g.stroke();
    krug2(g,x-r*.3,y-r*.3,r*.28);g.fillStyle='#fff';g.fill();
  }
  function zrnce(g,x,y,s,crv,kug){ // црвено зрнце одозго: округло, са удубљењем у средини. Црвено носи куглицу, а тамно је још нема.
    var b=crv?CRVENO:TAMNO;
    g.save();g.translate(x,y);g.scale(s,s);
    elipsa(g,0,3.6,17.4,13.2);g.fillStyle=b[3];g.strokeStyle=b[0];g.lineWidth=1.5;g.fill();g.stroke();
    elipsa(g,0,0,17.4,13.2);g.fillStyle=b[1];g.fill();g.stroke();
    elipsa(g,0,.6,9.2,6);g.fillStyle=b[2];g.fill();
    g.strokeStyle=crv?'rgba(255,216,204,.9)':'rgba(236,206,240,.6)';g.lineWidth=1.7;g.lineCap='round';g.beginPath();g.ellipse(0,0,14,9.9,0,3.45,4.55);g.stroke();
    if(kug)kuglica(g,0,-1.6,6.4);
    g.restore();
  }
  function balon(g,x,y,r){ // балончић у Меховима: ружичаст и танак, као на мапи Телограда
    krug2(g,x,y,r);g.fillStyle='rgba(255,226,230,.97)';g.strokeStyle='#b85a70';g.lineWidth=1.6;g.fill();g.stroke();
    g.strokeStyle='rgba(255,255,255,.95)';g.lineWidth=1.4;g.lineCap='round';g.beginPath();g.arc(x,y,Math.max(.5,r*.62),3.6,4.6);g.stroke();
  }
  function zvezdica(g,x,y,t,f){
    g.save();g.translate(x,y+Math.sin(t*3+f)*1.4);
    g.fillStyle='rgba(255,204,51,.3)';krug2(g,0,0,11.5+Math.sin(t*5+f)*1.2);g.fill();
    g.fillStyle='#ffcc33';g.strokeStyle='#9a6200';g.lineWidth=1.3;g.lineJoin='round';zvezda(g,0,0,9,t*.9+f);g.fill();g.stroke();
    g.restore();
  }
  function plamen(g,x,y,s,t){ // пламен Тирове ватре
    g.save();g.translate(x,y);g.scale(s,s);g.lineJoin='round';
    var a=Math.sin(t*9)*1.2;
    g.fillStyle='#ff8a2e';g.strokeStyle='#a3350a';g.lineWidth=1.2;
    g.beginPath();g.moveTo(0,-11+a);g.bezierCurveTo(7,-4,8,2,5,7);g.quadraticCurveTo(0,10.5,-5,7);g.bezierCurveTo(-8,2,-3,-2,-4,-6);g.quadraticCurveTo(-1,-5,0,-11+a);g.closePath();g.fill();g.stroke();
    g.fillStyle='#ffe066';g.beginPath();g.moveTo(.4,-3.5+a*.5);g.bezierCurveTo(3.6,1,3.6,4,2,6.2);g.quadraticCurveTo(0,7.6,-2,6.2);g.bezierCurveTo(-3.6,3.5,-1.4,1.5,.4,-3.5+a*.5);g.closePath();g.fill();
    g.restore();
  }
  function zvono(g,x,y,s,u){ // звоно узбуне
    g.save();g.translate(x,y);g.rotate(u);g.scale(s,s);g.lineJoin='round';
    g.fillStyle='#ffcc33';g.strokeStyle='#7a4a00';g.lineWidth=1.2;
    g.beginPath();g.moveTo(-7,5);g.quadraticCurveTo(-5.4,3.4,-5.2,-1);g.bezierCurveTo(-5.2,-8,5.2,-8,5.2,-1);g.quadraticCurveTo(5.4,3.4,7,5);g.closePath();g.fill();g.stroke();
    krug2(g,0,6.6,1.9);g.fillStyle='#7a4a00';g.fill();
    g.restore();
  }
  function telo(g,v,r,u,b){ // тело уљеза: свака врста има свој облик (као у „Лавиринту Доњег града”)
    var i,a,d;
    g.save();g.rotate(u);g.lineJoin='round';g.fillStyle=b[0];g.strokeStyle=b[1];g.lineWidth=1.4;g.beginPath();
    if(v===0)for(i=0;i<18;i++){a=i*Math.PI/9;d=r*(i%2?1.16:.82);g[i?'lineTo':'moveTo'](Math.cos(a)*d,Math.sin(a)*d);}
    else if(v===1)for(i=0;i<12;i++){a=i*Math.PI/6;d=r*(i%2?.74:1.3);g[i?'lineTo':'moveTo'](Math.cos(a)*d,Math.sin(a)*d);}
    else for(i=0;i<=40;i++){a=i*Math.PI/20;d=r*(1+.17*Math.cos(a*5));g[i?'lineTo':'moveTo'](Math.cos(a)*d,Math.sin(a)*d);}
    g.closePath();g.fill();g.stroke();g.restore();
  }
  function lice(g,r,sx,sy){
    var e=r*.21;
    g.fillStyle='#fff';krug2(g,-r*.3,-r*.06,e);g.fill();krug2(g,r*.3,-r*.06,e);g.fill();
    g.fillStyle='#1d2b10';krug2(g,-r*.3+sx*e*.45,-r*.05+sy*e*.45,e*.5);g.fill();krug2(g,r*.3+sx*e*.45,-r*.05+sy*e*.45,e*.5);g.fill();
    g.strokeStyle='#1d2b10';g.lineWidth=1;g.lineCap='round';g.beginPath();
    g.moveTo(-r*.54,-r*.44);g.lineTo(-r*.14,-r*.3);g.moveTo(r*.54,-r*.44);g.lineTo(r*.14,-r*.3);
    g.moveTo(-r*.2,r*.42);g.quadraticCurveTo(0,r*.28,r*.2,r*.42);g.stroke();
  }
  function gutac(g,x,y,r,t,st,sx){ // Гутач: велики, бео и мек. st: spava, budan или jede; sx: на коју страну гледа
    var i,a,q;
    g.save();g.translate(x,y);g.lineJoin='round';g.lineCap='round';
    g.beginPath();for(i=0;i<=16;i++){a=i*Math.PI/8;q=r+Math.sin(a*3+t*(st==='spava'?1.5:5))*r*.06;g[i?'lineTo':'moveTo'](Math.cos(a)*q,Math.sin(a)*q*(st==='spava'?.84+Math.sin(t*1.8)*.03:.94));}g.closePath();
    g.fillStyle='#fff';g.strokeStyle='#8f9ac8';g.lineWidth=1.5;g.fill();g.stroke();
    g.fillStyle='rgba(240,120,140,.45)';krug2(g,-r*.6,r*.02,r*.15);g.fill();krug2(g,r*.6,r*.02,r*.15);g.fill();
    g.strokeStyle=NOC;g.fillStyle=NOC;g.lineWidth=1.3;
    if(st==='spava'){[-1,1].forEach(function(z){g.beginPath();g.arc(z*r*.3,-r*.24,r*.14,.12*Math.PI,.88*Math.PI);g.stroke();});
      g.beginPath();g.arc(0,r*.06,r*.1,0,Math.PI);g.stroke();}
    else{krug2(g,-r*.3+sx*r*.1,-r*.24,r*.115);g.fill();krug2(g,r*.3+sx*r*.1,-r*.24,r*.115);g.fill();
      if(st==='jede'){g.beginPath();g.ellipse(sx*r*.1,r*.1,r*.32,r*.1+Math.abs(Math.sin(t*13))*r*.22,0,0,7);g.fill();}
      else{g.beginPath();g.arc(sx*r*.1,-r*.02,r*.24,.15*Math.PI,.85*Math.PI);g.stroke();}}
    g.restore();
  }
  function mesaj(a,b,k){ // боја између две боје облика #rrggbb
    var i,x,y,s='#';
    for(i=1;i<7;i+=2){x=parseInt(a.substr(i,2),16);y=parseInt(b.substr(i,2),16);x=Math.round(x+(y-x)*k).toString(16);s+=x.length<2?'0'+x:x;}
    return s;
  }
  function jeZid(k,r){return r>=0&&r<RED&&k>=0&&k<KOL&&N.zid[r][k];}

  function crtajPozadinu(){
    pozadina=document.createElement('canvas');pozadina.width=platno.width;pozadina.height=platno.height;
    var g=pozadina.getContext('2d'),d=N.d,b=BOJE[d.boje]||BOJE.krv,r,k,i,gr,x,y,q,okv=b.okvir||b.zid,L=d.krug?0:X0-OKV,D=d.krug?W:X0+KOL*C+OKV;
    g.setTransform(raz,0,0,raz,0,0);
    gr=g.createLinearGradient(0,0,0,H);gr.addColorStop(0,b.oko[0]);gr.addColorStop(1,b.oko[1]);g.fillStyle=gr;g.fillRect(0,0,W,H);
    g.strokeStyle='rgba(255,255,255,.4)';g.lineWidth=2;g.lineCap='round'; // набори изнад поља
    for(i=0;i<2;i++){g.beginPath();for(k=0;k<=W;k+=8)g[k?'lineTo':'moveTo'](k,9+i*13+Math.sin(k*.035+i*2.1)*3.2);g.stroke();}
    // оквир: у њему су куће. У нивоу „Укруг” га са стране нема, па под иде до ивице платна.
    g.fillStyle='rgba(60,20,40,.16)';zaobljen(g,L-1,Y0-OKV+1.5,D-L+2,RED*C+2*OKV+2,d.krug?0:11);g.fill();
    g.fillStyle=okv;g.strokeStyle=b.ivica;g.lineWidth=2;zaobljen(g,L,Y0-OKV,D-L,RED*C+2*OKV,d.krug?0:11);g.fill();if(!d.krug)g.stroke();
    if(d.krug){g.beginPath();g.moveTo(0,Y0-OKV);g.lineTo(W,Y0-OKV);g.moveTo(0,Y0+RED*C+OKV);g.lineTo(W,Y0+RED*C+OKV);g.stroke();}
    g.strokeStyle=b.sjaj;g.lineWidth=1.4;g.beginPath();g.moveTo(L+12,Y0-OKV+3.4);g.lineTo(D-12,Y0-OKV+3.4);g.stroke();
    // под: плоча по плоча
    for(r=0;r<RED;r++)for(k=d.krug?-1:0;k<(d.krug?KOL+1:KOL);k++){g.fillStyle=b.pod[(k+r+2)%2];g.fillRect(X0+k*C,Y0+r*C,C,C);}
    g.strokeStyle=b.ivica;g.lineWidth=1.6;
    if(d.krug){g.beginPath();g.moveTo(0,Y0);g.lineTo(W,Y0);g.moveTo(0,Y0+RED*C);g.lineTo(W,Y0+RED*C);g.stroke();}
    else g.strokeRect(X0,Y0,KOL*C,RED*C);
    // место одакле уљез стиже: пукотина у поду
    for(r=0;r<RED;r++)for(k=0;k<KOL;k++){
      if(N.zn[r][k]==='1'){x=xP(k);y=yP(r);q=[[-12,0],[-7.5,-4.6],[-4,-2.6],[0,-6],[4,-3],[8,-5],[12,0],[8,4.4],[3.5,2.6],[0,6],[-4,3.2],[-8,4.8]];
        g.fillStyle='#2b0f1d';g.strokeStyle=b.ivica;g.lineWidth=1.2;g.lineJoin='round';g.beginPath();q.forEach(function(p,n){g[n?'lineTo':'moveTo'](x+p[0],y+p[1]);});g.closePath();g.fill();g.stroke();}
      else if(N.zn[r][k]==='G'){g.fillStyle='rgba(129,152,226,.28)';g.strokeStyle='rgba(37,47,107,.4)';g.lineWidth=1.2;zaobljen(g,X0+k*C+3,Y0+r*C+3,C-6,C-6,9);g.fill();g.stroke();} // Гутачев лежај
    }
    // зидови у пољу: суседни се спајају у једно тело
    function blok(u,boja){
      g.fillStyle=boja;
      for(r=0;r<RED;r++)for(k=0;k<KOL;k++){if(!N.zid[r][k]||N.zn[r][k]==='=')continue;
        zaobljen(g,X0+k*C+u,Y0+r*C+u,C-2*u,C-2*u,8-u);g.fill();
        if(jeZid(k+1,r)&&N.zn[r][k+1]!=='=')g.fillRect(X0+k*C+C/2,Y0+r*C+u,C,C-2*u);
        if(jeZid(k,r+1)&&N.zn[r+1][k]!=='=')g.fillRect(X0+k*C+u,Y0+r*C+C/2,C-2*u,C);
        if(jeZid(k+1,r)&&jeZid(k,r+1)&&jeZid(k+1,r+1)&&N.zn[r][k+1]!=='='&&N.zn[r+1][k]!=='='&&N.zn[r+1][k+1]!=='=')g.fillRect(X0+k*C+C/2,Y0+r*C+C/2,C,C);} // где се четири зида састану, нема рупе у средини
    }
    g.save();g.translate(0,2.2);blok(1.2,'rgba(60,20,40,.18)');g.restore();
    blok(1.2,b.ivica);blok(3,b.zid);
    for(r=0;r<RED;r++)for(k=0;k<KOL;k++){
      if(!N.zid[r][k])continue;x=X0+k*C;y=Y0+r*C;
      if(N.zn[r][k]==='='){ // Ограда Горњег града: греда и стубићи
        g.fillStyle=b.ivica;g.fillRect(x-.5,y+C/2-8,C+1,16);g.fillStyle=b.zid;g.fillRect(x-.5,y+C/2-6.4,C+1,12.8);
        g.fillStyle=b.sjaj;g.fillRect(x-.5,y+C/2-5.4,C+1,2);
        g.fillStyle=b.ivica;zaobljen(g,x+C/2-4.5,y+C/2-12,9,24,3);g.fill();g.fillStyle='#fff8e6';zaobljen(g,x+C/2-3,y+C/2-10.5,6,21,2);g.fill();
        continue;}
      if(!jeZid(k,r-1)){g.strokeStyle=b.sjaj;g.lineWidth=1.6;g.lineCap='round';g.beginPath();g.moveTo(x+(jeZid(k-1,r)?0:8),y+5.4);g.lineTo(x+C-(jeZid(k+1,r)?0:8),y+5.4);g.stroke();}
      if(d.id==='sita'){g.fillStyle='rgba(20,86,77,.5)';for(i=0;i<9;i++){krug2(g,x+6.5+(i%3)*8.5,y+7.5+Math.floor(i/3)*7.5,1.5);g.fill();}}  // сито: рупице
      else if(d.zida){g.strokeStyle='rgba(107,90,71,.28)';g.lineWidth=1;g.beginPath();g.moveTo(x+6,y+C/2);g.lineTo(x+C-6,y+C/2);g.moveTo(x+C/2,y+6);g.lineTo(x+C/2,y+C-6);g.stroke();} // сложени каменчићи
    }
    // цев из које стижу зрнца
    q=cevXY();
    g.fillStyle=b.ivica;elipsa(g,q[0],q[1],15,7.6);g.fill();
    g.fillStyle='#3a0f1d';elipsa(g,q[0],q[1]+.6,12.4,5.4);g.fill();
    g.fillStyle='rgba(240,67,67,.75)';elipsa(g,q[0]-3,q[1]+1,5.4,2.8);g.fill();g.fillStyle='rgba(217,242,255,.9)';krug2(g,q[0]+5,q[1],2);g.fill();
    if(d.krug){ // ивице платна: тамо се поље наставља на другој страни
      gr=g.createLinearGradient(0,0,22,0);gr.addColorStop(0,'rgba(107,15,43,.5)');gr.addColorStop(1,'rgba(107,15,43,0)');g.fillStyle=gr;g.fillRect(0,Y0,22,RED*C);
      gr=g.createLinearGradient(W,0,W-22,0);gr.addColorStop(0,'rgba(107,15,43,.5)');gr.addColorStop(1,'rgba(107,15,43,0)');g.fillStyle=gr;g.fillRect(W-22,Y0,22,RED*C);
      g.strokeStyle='rgba(255,255,255,.85)';g.lineWidth=2.2;g.lineCap='round';g.lineJoin='round';
      for(r=1;r<RED;r+=3){y=yP(r);g.beginPath();g.moveTo(11,y-5);g.lineTo(5,y);g.lineTo(11,y+5);g.moveTo(W-11,y-5);g.lineTo(W-5,y);g.lineTo(W-11,y+5);g.stroke();}
    }
  }

  function crtajKucu(g,K,t){ // кућа у оквиру: кров, зид и на њему број куглица које још тражи
    var cc=N.d.ciklus,al=N.alarm&&N.alarm.K===K,puna=K.vid>=K.n,k=K.n?K.vid/K.n:1,spava=!K.budna,otv=otvorena(K),a,q,f,T,r,sk=1;
    if(K.punaT>=0&&K.punaT<.4)sk=1+.22*Math.sin(Math.PI*K.punaT/.4);
    g.save();g.translate(K.x,K.y);g.scale(sk,sk);
    if(puna){g.fillStyle='rgba(255,224,102,'+(.5+.14*Math.sin(t*4+K.f)).toFixed(3)+')';krug2(g,0,0,17);g.fill();}
    else if(al){g.fillStyle='rgba(232,69,94,'+(.32+.25*Math.sin(t*12)).toFixed(3)+')';krug2(g,0,0,17+Math.sin(t*12)*1.5);g.fill();}
    else if(N.d.budi&&K.budna){ // сунце иза куће која је будна
      g.fillStyle='rgba(255,204,51,.55)';krug2(g,0,-1,15.5);g.fill();
      g.strokeStyle='rgba(255,170,20,.9)';g.lineWidth=2;g.lineCap='round';
      for(a=0;a<10;a++){q=a*Math.PI/5+t*.8;r=16+Math.sin(t*5+a)*.8;g.beginPath();g.moveTo(Math.cos(q)*r,-1+Math.sin(q)*r);g.lineTo(Math.cos(q)*(r+3),-1+Math.sin(q)*(r+3));g.stroke();}}
    g.lineJoin='round';g.strokeStyle=NOC;g.lineWidth=1.5;
    zaobljen(g,-10.5,-3.4,21,15.4,2.6);g.fillStyle=puna?'#fff3b0':spava?'#4a4470':otv?'#fff8e6':'#d6cdd2';g.fill();g.stroke();                 // зид
    g.beginPath();g.moveTo(-13.6,-2.4);g.lineTo(0,-13);g.lineTo(13.6,-2.4);g.closePath();g.fillStyle=spava?'#666c93':mesaj('#8b93c0','#ffb52e',k);g.fill();g.stroke(); // кров: што је кућа пунија, то је жући
    if(puna){g.strokeStyle='#2f9644';g.lineWidth=2.6;g.lineCap='round';g.beginPath();g.moveTo(-4.4,4.4);g.lineTo(-1.2,7.6);g.lineTo(4.8,1);g.stroke();}
    else if(spava){g.fillStyle='#e6e9fb';g.font='800 9.5px '+FONT;g.textAlign='center';
      for(a=0;a<2;a++){f=(t*.5+K.f*.37+a*.5)%1;g.globalAlpha=1-f;g.fillText('z',-3.5+a*5.5+f*2.5,9-f*6);}g.globalAlpha=1;}
    else{
      g.fillStyle=otv?NOC:'#8a747c';g.font='800 12.5px '+FONT;g.textAlign='center';g.textBaseline='middle';g.fillText(K.n-K.vid,0,4.9);g.textBaseline='alphabetic';
      if(cc){T=cc[0]+cc[1];f=(N.ti+K.faza)%T; // обруч: колико ће врата још бити отворена, односно затворена
        g.lineCap='butt';g.lineWidth=2.6;g.strokeStyle='rgba(23,28,68,.16)';krug2(g,0,-.5,16);g.stroke();
        g.strokeStyle=otv?'#2f9644':'#c0392b';a=otv?1-f/cc[0]:(f-cc[0])/cc[1];
        g.beginPath();g.arc(0,-.5,16,-Math.PI/2,-Math.PI/2+Math.PI*2*stegni(a,0,1));g.stroke();}
      if(al){f=1-N.alarm.t/N.alarm.T; // обруч узбуне: колико кућа још може да чека
        g.lineCap='butt';g.lineWidth=3;g.strokeStyle='rgba(23,28,68,.25)';krug2(g,0,-.5,16);g.stroke();
        g.strokeStyle=f<.3&&Math.floor(t*8)%2?'#ffcc33':'#e0203a';g.beginPath();g.arc(0,-.5,16,-Math.PI/2,-Math.PI/2+Math.PI*2*stegni(f,0,1));g.stroke();}
    }
    g.restore();
  }
  function crtajPrag(g,K,t){ // праг: поље на које колона стаје да преда куглице, са стрелицом ка кући
    if(K.ima>=K.n)return;
    var x=xP(K.c),y=yP(K.r),S=SM[K.sm],zove=prima(K),ima=zove&&nosi()>0,p=ima?.5+.5*Math.sin(t*7):0,o=3.2+Math.sin(t*5+K.f)*1.2;
    g.fillStyle=ima?'rgba(255,220,90,'+(.5+.3*p).toFixed(3)+')':zove?'rgba(255,255,255,.62)':'rgba(140,140,170,.28)';
    zaobljen(g,x-12,y-12,24,24,7);g.fill();
    g.strokeStyle=zove?'rgba(23,28,68,.6)':'rgba(23,28,68,.28)';g.lineWidth=1.4;g.setLineDash([4,3.2]);g.stroke();g.setLineDash([]);
    if(!zove)return;
    g.strokeStyle=NOC;g.lineWidth=2.2;g.lineCap='round';g.lineJoin='round';
    g.beginPath();g.moveTo(x+S.dx*(o-3.5)-S.dy*5,y+S.dy*(o-3.5)-S.dx*5);g.lineTo(x+S.dx*(o+2.5),y+S.dy*(o+2.5));g.lineTo(x+S.dx*(o-3.5)+S.dy*5,y+S.dy*(o-3.5)+S.dx*5);g.stroke();
  }
  function crtajKapiju(g,k,r,t){ // капија у Огради: отворена је колони која носи куглице
    var x=xP(k),y=yP(r),otv=nosi()>0,i;
    g.fillStyle=otv?'rgba(120,220,140,.4)':'rgba(255,255,255,.3)';g.fillRect(x-C/2,y-8,C,16);
    g.fillStyle=NOC;zaobljen(g,x-C/2-2,y-12,6,24,2.5);g.fill();zaobljen(g,x+C/2-4,y-12,6,24,2.5);g.fill();
    g.fillStyle='#fff8e6';zaobljen(g,x-C/2-.6,y-10.6,3.2,21.2,1.5);g.fill();zaobljen(g,x+C/2-2.6,y-10.6,3.2,21.2,1.5);g.fill();
    if(otv){g.strokeStyle='#2f9644';g.lineWidth=2.4;g.lineCap='round';g.lineJoin='round';i=Math.sin(t*6)*1.5;
      g.beginPath();g.moveTo(x-5,y+3-i);g.lineTo(x,y-3-i);g.lineTo(x+5,y+3-i);g.stroke();}
    else{g.strokeStyle='#b5482f';g.lineWidth=2.6;g.lineCap='round';g.beginPath();g.moveTo(x-10,y-3.5);g.lineTo(x+10,y-3.5);g.moveTo(x-10,y+3.5);g.lineTo(x+10,y+3.5);g.stroke();
      g.globalAlpha=.9;kuglica(g,x,y,4.4);g.globalAlpha=1;}
  }
  function crtajLika(g,x,y,t){ // лик на првом зрнцу
    var o={smer:N.smer,hod:0,ledja:N.gleda==='gore'&&N.stanje==='tece'},sk=.7;
    if(N.stanje==='udar'){o.poza='osam';o.ledja=false;x+=Math.sin(N.st*60)*1.8;}
    else if(N.stanje==='gotovo'){o.poza='slavi';o.hod=t*2.2;o.ledja=false;y-=Math.abs(Math.sin(N.st*8))*3;}
    g.save();g.translate(x,y+3);g.scale(sk,sk);Igre.lik(g,P.lik,0,0,o);g.restore();
  }
  function crtajUljeza(g,u,t){
    var q,x,y,r=10.4,k,S=u.sm?SM[u.sm]:{dx:0,dy:1};
    if(u.st==='nema'){
      if(!u.najava)return;
      x=xP(u.c0);y=yP(u.r0);k=.5+.5*Math.sin(t*11); // враћа се: пукотина затрепери
      g.strokeStyle='rgba(224,32,58,'+(.4+.5*k).toFixed(3)+')';g.lineWidth=2.4;krug2(g,x,y,13+k*2);g.stroke();return;}
    if(u.st==='gut'){k=1-u.t/.45;x=X0+u.gx*C+C/2;y=Y0+u.gy*C+C/2;g.save();g.translate(x,y);g.globalAlpha=Math.max(0,k);telo(g,u.v,r*Math.max(.05,k),t*8,ULJEZ[u.v]);g.restore();return;}
    q=poz(u,u.sm?Math.min(1,u.p):1);x=X0+q[0]*C+C/2;y=Y0+q[1]*C+C/2+Math.sin(t*6+u.f)*1.2;
    g.fillStyle='rgba(40,0,20,.2)';elipsa(g,x,Y0+q[1]*C+C/2+9,8,2.6);g.fill();
    g.save();g.translate(x,y);if(u.pauza>0&&u.t<3)g.globalAlpha=Math.min(1,u.t/.5);
    telo(g,u.v,r,Math.sin(t*2+u.f)*.25,ULJEZ[u.v]);lice(g,r,S.dx,S.dy);g.restore();
  }
  function pilula(g,x,w){g.fillStyle=NOC;zaobljen(g,x,6,w+4,24,7);g.fill();g.fillStyle='#fff8e6';zaobljen(g,x+2,8,w,20,5.5);g.fill();}
  function crtaj(){
    if(!N)return;
    if(!pozadina||pozadina.width!==platno.width)crtajPozadinu();
    var g=c,d=N.d,t=N.t,p=pKol(),i,k,x,y,q,s,red=[],h,hx,hy,G=N.gutac,n,a,R,gr,j;
    g.setTransform(1,0,0,1,0,0);g.drawImage(pozadina,0,0);
    g.setTransform(raz,0,0,raz,0,0);
    if(d.vatra&&N.vat>.01){g.fillStyle='rgba(255,120,20,'+(N.vat*.16).toFixed(3)+')';g.fillRect(X0,Y0,KOL*C,RED*C);} // кад ватра букне, цело поље се зажари
    // оно што је на пољима
    for(i=0;i<N.kuce.length;i++)crtajPrag(g,N.kuce[i],t);
    if(N.ogr>=0)for(k=0;k<KOL;k++)if(N.zn[N.ogr][k]==='^')crtajKapiju(g,k,N.ogr,t);
    if(N.gradi){q=N.gradi;x=X0+q.c*C;y=Y0+q.r*C;k=Math.min(1,q.t/d.zida.upoz); // мрежа Зидара: што је гушћа, зид је ближи
      g.fillStyle='rgba(255,250,240,'+(.35+.4*k).toFixed(3)+')';zaobljen(g,x+2,y+2,C-4,C-4,7);g.fill();
      g.strokeStyle='rgba(107,90,71,'+(.55+.4*Math.sin(t*(6+k*10))).toFixed(3)+')';g.lineWidth=1.4;g.stroke();
      g.beginPath();for(i=1;i<4;i++){g.moveTo(x+i*C/4,y+4);g.lineTo(x+i*C/4,y+C-4);g.moveTo(x+4,y+i*C/4);g.lineTo(x+C-4,y+i*C/4);}g.stroke();}
    for(i=0;i<N.baloni.length;i++){q=N.baloni[i];x=xP(q.c);y=yP(q.r);k=q.t>0?.72:1;s=q.dao<.3?1+.2*Math.sin(Math.PI*q.dao/.3):1;
      g.fillStyle='rgba(255,255,255,.5)';krug2(g,x,y,14.5+Math.sin(t*3+q.f)*.8);g.fill();
      balon(g,x,y+Math.sin(t*2.4+q.f)*.8,12.2*k*s);if(q.t<=0)kuglica(g,x,y+Math.sin(t*2.4+q.f)*.8,4.6);}
    if(G&&(G.st==='spava'||G.st==='odmara')){x=xP(G.c0);y=yP(G.r0)+1;
      if(G.st==='spava'){g.strokeStyle='rgba(120,140,230,'+(.45+.3*Math.sin(t*3+G.f)).toFixed(3)+')';g.lineWidth=2.2;krug2(g,x,y,15.4+Math.sin(t*3+G.f)*1);g.stroke();}
      else g.globalAlpha=.6;
      gutac(g,x,y+1,11.6,t+G.f,'spava',0);g.globalAlpha=1;
      g.fillStyle=NOC;g.font='800 9px '+FONT;g.textAlign='center';
      for(j=0;j<2;j++){k=((t*.55+G.f*.37+j*.5)%1);g.globalAlpha=1-k;g.fillText('z',x+9+k*6+j*2,y-8-k*11);}
      g.globalAlpha=1;
      if(G.st==='odmara'){g.lineCap='butt';g.lineWidth=2.4;g.strokeStyle='rgba(23,28,68,.2)';krug2(g,x,y,15);g.stroke();g.strokeStyle='#8198e2';g.beginPath();g.arc(x,y,15,-Math.PI/2,-Math.PI/2+Math.PI*2*stegni(G.t/SPAVA,0,1));g.stroke();}}
    if(N.zv.akt){s=N.zv.akt;x=xP(s.c);y=yP(s.r);q=1-s.t/ZVEZDA; // звездица чека само кратко: обруч показује колико још
      g.lineCap='butt';g.lineWidth=2.4;g.strokeStyle='rgba(154,98,0,.22)';krug2(g,x,y,13.4);g.stroke();
      g.strokeStyle='#ffcc33';g.beginPath();g.arc(x,y,13.4,-Math.PI/2,-Math.PI/2+q*Math.PI*2);g.stroke();
      if(q>.3||Math.floor(t*8)%2)zvezdica(g,x,y,t,0);}
    for(i=0;i<N.cekaju.length;i++){q=N.cekaju[i];x=xP(q.c);y=yP(q.r);k=Math.min(1,q.t/.2); // зрнца која чекају да их колона поведе
      g.strokeStyle='rgba(255,255,255,'+(.55+.35*Math.sin(t*4+q.f)).toFixed(3)+')';g.lineWidth=2;elipsa(g,x,y+2,15.4+Math.sin(t*4+q.f)*1.2,11.6+Math.sin(t*4+q.f)*.9);g.stroke();
      zrnce(g,x,y+Math.sin(t*3+q.f)*1.1,.72*(.6+.4*k),q.crv,q.crv);}
    // колона, уљези и пробуђени Гутач: од даљих ка ближим
    for(i=N.kol.length-1;i>=0;i--){a=N.kol[i];q=poz(a,p);x=X0+q[0]*C+C/2;y=Y0+q[1]*C+C/2;
      if(a.nov<.22){k=glatko(a.nov/.22);x=a.odX+(x-a.odX)*k;y=a.odY+(y-a.odY)*k-Math.sin(Math.PI*k)*7;}
      red.push([y+(i?0:.5),i?1:0,a,x,y,i]);
      if(d.krug&&(q[0]<.1||q[0]>KOL-1.1))red.push([y+(i?0:.5),i?1:0,a,x+(q[0]<.1?KOL*C:-KOL*C),y,i]);} // на ивици се зрнце види на оба краја
    N.uljezi.forEach(function(u){q=poz(u,u.sm?Math.min(1,u.p):1);red.push([Y0+q[1]*C+C/2+2,2,u]);});
    if(G&&(G.st==='juri'||G.st==='jede'))red.push([Y0+G.y*C+C/2+6,3,G]);
    red.sort(function(m,n){return m[0]-n[0];});
    h=N.kol[0];q=poz(h,p);hx=X0+q[0]*C+C/2;hy=Y0+q[1]*C+C/2;
    for(i=0;i<red.length;i++){q=red[i];x=q[3];y=q[4];a=q[2];
      if(q[1]===2)crtajUljeza(g,a,t);
      else if(q[1]===3)gutac(g,X0+a.x*C+C/2,Y0+a.y*C+C/2,12.6,t,a.st==='jede'?'jede':'budan',a.sx);
      else if(q[1]===1){
        g.fillStyle='rgba(40,0,20,.16)';elipsa(g,x,y+8,13,5);g.fill();
        s=.74;if(a.crvT<.3)s*=1+.25*Math.sin(Math.PI*a.crvT/.3);
        zrnce(g,x,y+Math.sin(t*5+q[5]*.9)*.7,s,a.crv,a.crv);}
      else{
        if(N.odb){k=Math.sin(Math.PI*N.odb.t/.16)*3.5;x+=N.odb.dx*k;y+=N.odb.dy*k;}
        if(N.stoji&&MILOST&&N.stanje==='tece'){g.fillStyle='rgba(232,69,94,'+(.3+.3*Math.sin(t*26)).toFixed(3)+')';elipsa(g,x,y+2,19,15);g.fill();} // пред препреком: трен да се скрене
        g.fillStyle='rgba(40,0,20,.2)';elipsa(g,x,y+9,15,5.6);g.fill();
        zrnce(g,x,y+1,.86,true,false);crtajLika(g,x,y,t);}
    }
    for(i=0;i<N.dolaze.length;i++){q=N.dolaze[i];s=cevXY();k=glatko(Math.min(1,q.t/q.T));x=s[0]+(xP(q.c)-s[0])*k;y=s[1]+(yP(q.r)-s[1])*k-Math.sin(Math.PI*k)*16; // зрнце долеће из цеви
      g.fillStyle='rgba(40,0,20,'+(.14*k).toFixed(3)+')';elipsa(g,xP(q.c),yP(q.r)+8,11*k,4.2*k);g.fill();
      zrnce(g,x,y,.5+.22*k,q.crv,q.crv);}
    for(i=0;i<N.odlaze.length;i++){q=N.odlaze[i]; // зрнце које је предало куглицу потамни и оде; после ударца се зрнца разбеже
      if(q.u!==undefined){k=Math.max(0,q.t)/q.T;g.globalAlpha=Math.max(0,1-k);zrnce(g,q.x+Math.cos(q.u)*k*46,q.y+Math.sin(q.u)*k*46,.74*(1-k*.4),q.crv,q.crv);g.globalAlpha=1;}
      else if(q.t<0)zrnce(g,q.x,q.y,.74,true,true);
      else{k=q.t/q.T;g.globalAlpha=Math.max(0,1-k);zrnce(g,q.x,q.y-k*9,.74*(1-k*.35),false,false);g.globalAlpha=1;}}
    for(i=0;i<N.predaje.length;i++){q=N.predaje[i];if(q.t<0)continue;k=glatko(Math.min(1,q.t/q.T)); // куглица лети у кућу
      kuglica(g,q.x0+(q.K.x-q.x0)*k,q.y0+(q.K.y-q.y0)*k-Math.sin(Math.PI*k)*14,5.4);}
    for(i=0;i<N.cestice.length;i++){q=N.cestice[i];k=q.t/q.T;
      if(q.prsten){g.strokeStyle='rgba(255,255,255,'+((1-k)*.95).toFixed(3)+')';g.lineWidth=1.8;krug2(g,q.x,q.y,5+k*11);g.stroke();}
      else{g.globalAlpha=Math.max(0,1-k);g.fillStyle=q.b;krug2(g,q.x,q.y,2.4*(1-k*.5));g.fill();g.globalAlpha=1;}}
    if(d.mrak){ // ноћ: види се само око фењера; зрнца која чекају и звездица у мраку светлуцају
      R=d.mrak.r*C;k=N.stanje==='gotovo'?Math.max(0,1-N.st/1.2):1;
      if(k>0){
        g.save();g.beginPath();g.rect(X0,Y0,KOL*C,RED*C);g.clip();
        gr=g.createRadialGradient(hx,hy,R*.5,hx,hy,R);gr.addColorStop(0,'rgba(18,20,58,0)');gr.addColorStop(1,'rgba(18,20,58,'+(.95*k).toFixed(3)+')');
        g.fillStyle=gr;g.fillRect(X0,Y0,KOL*C,RED*C);
        for(i=0;i<N.cekaju.length;i++){q=N.cekaju[i];x=xP(q.c);y=yP(q.r);a=Math.sqrt((x-hx)*(x-hx)+(y-hy)*(y-hy));
          if(a>R*.8){g.globalAlpha=SJAJ*k*(.55+.45*Math.sin(t*5+q.f));kuglica(g,x,y-1,4.2);g.globalAlpha=1;}}
        if(N.zv.akt){x=xP(N.zv.akt.c);y=yP(N.zv.akt.r);a=Math.sqrt((x-hx)*(x-hx)+(y-hy)*(y-hy));
          if(a>R*.8){g.globalAlpha=Math.min(1,SJAJ+.2)*k*(.6+.4*Math.sin(t*6));g.fillStyle='#ffcc33';zvezda(g,x,y,6,t);g.fill();g.globalAlpha=1;}}
        g.fillStyle='rgba(255,236,150,.16)';krug2(g,hx,hy,R*.5);g.fill();
        g.restore();
      }
    }
    for(i=0;i<N.kuce.length;i++)crtajKucu(g,N.kuce[i],t);
    if(faza==='igra'&&((N.stanje==='spremi'&&N.st>1.4)||(N.stanje==='tece'&&N.stoji&&!MILOST&&N.cekaT>.45))){ // колона чека: стрелице показују куда може
      g.strokeStyle='rgba(23,28,68,'+(.55+.35*Math.sin(t*5)).toFixed(3)+')';g.lineWidth=2.6;g.lineCap='round';g.lineJoin='round';
      REDOM.forEach(function(sm){if(nemoze(sm))return;
        var S=SM[sm],o=20+Math.sin(t*5)*2,ux=hx+S.dx*o,uy=hy+S.dy*o-(sm==='gore'?13:0);
        g.beginPath();g.moveTo(ux-S.dy*5-S.dx*3.5,uy-S.dx*5-S.dy*3.5);g.lineTo(ux+S.dx*3,uy+S.dy*3);g.lineTo(ux+S.dy*5-S.dx*3.5,uy+S.dx*5-S.dy*3.5);g.stroke();});}
    // бројачи изнад поља
    g.textAlign='left';g.textBaseline='alphabetic';x=6;
    pilula(g,x,64);kuglica(g,x+13,18,5.6);g.fillStyle=NOC;g.font='800 12.5px '+FONT;g.fillText(N.predato+'/'+N.ukupno,x+23,22.6);x+=74;
    pilula(g,x,50);
    for(i=0;i<3;i++){g.globalAlpha=i<N.zv.uzeto?1:.25;g.fillStyle=i<N.zv.uzeto?'#ffcc33':'#8a8fb0';g.strokeStyle=i<N.zv.uzeto?'#9a6200':'#4d5270';g.lineWidth=1.1;g.lineJoin='round';zvezda(g,x+13+i*14.5,18,6.2,0);g.fill();g.stroke();}
    g.globalAlpha=1;x+=60;
    n=nosi();pilula(g,x,46);zrnce(g,x+14,18,.5,true,true);g.fillStyle=NOC;g.font='800 12.5px '+FONT;g.fillText('×'+n,x+26,22.6);x+=56; // колико куглица колона носи
    if(d.vatra){pilula(g,x,62);q=N.vatF===2?1:N.vatF===1?(Math.floor(t*8)%2?.9:.6):.55;plamen(g,x+12,18.5,q*.95,t);
      g.fillStyle='rgba(23,28,68,.18)';zaobljen(g,x+22,15,36,6,3);g.fill();
      k=N.vatF===2?1-N.vatT/d.vatra[2]:N.vatF===1?1:N.vatT/d.vatra[0];
      g.fillStyle=N.vatF===2?'#e0455a':N.vatF===1?(Math.floor(t*8)%2?'#e0455a':'#ff9a2e'):'#ffb347';zaobljen(g,x+22,15,Math.max(6,36*stegni(k,0,1)),6,3);g.fill();}
    else if(d.uzbuna){pilula(g,x,62);zvono(g,x+12,17,.86,N.alarm?Math.sin(t*22)*.3:0);
      g.fillStyle='rgba(23,28,68,.18)';zaobljen(g,x+22,15,36,6,3);g.fill();
      if(N.alarm){k=1-N.alarm.t/N.alarm.T;g.fillStyle=k<.3&&Math.floor(t*8)%2?'#ffcc33':'#e0203a';zaobljen(g,x+22,15,Math.max(6,36*stegni(k,0,1)),6,3);g.fill();}}
    nalepnica(g,slike[d.zitelj],338,18-(N.stanje==='gotovo'?Math.abs(Math.sin(N.st*7))*4:0),13);
    // натписи
    g.textAlign='center';g.font='800 13px '+FONT;g.lineJoin='round';
    for(i=0;i<N.natpisi.length;i++){n=N.natpisi[i];a=g.measureText(n.tekst).width/2+6;x=stegni(n.x,a,W-a);y=Math.max(Y0+14,n.y)-Math.min(1,n.t/.9)*18;
      g.globalAlpha=Math.min(1,(1-n.t/n.T)*3);
      g.strokeStyle=NOC;g.lineWidth=3.2;g.strokeText(n.tekst,x,y);g.fillStyle='#ffcc33';g.fillText(n.tekst,x,y);}
    g.globalAlpha=1;
  }

  /* ---------- ток игре ---------- */
  // Поље живи и иза табли (избор нивоа, увод, крај нивоа), а стане само у паузи и кад се игра не види.
  var radi=false,ceka=false,proslo=0,ost=0;
  function trazi(){if(!ceka){ceka=true;requestAnimationFrame(okvir);}} // слика се тражи само ако већ није затражена: пауза и наставак у истој слици иначе оставе две петље
  function okvir(t){
    ceka=false;
    if(!radi)return;
    if(prikaz.hidden||document.hidden){radi=false;pauza();return;}
    try{
      ost=Math.min(.1,ost+Math.min(.05,(t-proslo)/1000));proslo=t;
      while(ost>=KORAK&&radi){korak(KORAK);ost-=KORAK;}
      crtaj();
    }finally{if(radi)trazi();} // следећа слика се тражи и кад ова не успе: једна грешка не сме да заустави целу игру
  }
  function pokreni(){if(radi)return;radi=true;proslo=performance.now();ost=0;trazi();}

  function crtajStanje(){
    if(faza==='meni'){stanjeEl.innerHTML='<h1>Колона зрнаца</h1>';return;}
    var s='';for(var i=0;i<SRCA;i++)s+='<i'+(i<srca?'':' class="nema"')+'></i>';
    stanjeEl.innerHTML='<button type="button" class="u-stani" aria-label="Пауза"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8.5 5.5v13M15.5 5.5v13"/></svg></button><span>Ниво <b>'+(nivo+1)+'</b></span><span class="u-srca" role="img" aria-label="Срца: '+srca+'">'+s+'</span><span>Поени: <b class="kz-poeni">'+poeni+'</b></span>';
  }
  function crtajPoene(){var b=stanjeEl.querySelector('.kz-poeni');if(b)b.textContent=poeni;}
  // Табле су исте као у игрици „Уз мердевине” (класе u-). Текст долеће део по део (.u-red), а прескакање је у два корака:
  // први размак, Ентер или додир табле покаже цео текст, а други води даље. Дугме на табли ради у било ком часу.
  var redBr=0,redSat=null,redTaster=0,tablaOd=0;
  function tabla(h,klasa){
    ploca.className='u-ploca'+(klasa?' u-'+klasa:'');ploca.innerHTML=h;ploca.hidden=false;ploca.scrollTop=0;
    var b=ploca.querySelector('.dugme-glavno');if(b&&!dodir)try{b.focus({preventScroll:true});}catch(e){}
    clearTimeout(redSat);redBr=0;tablaOd=performance.now();if(ploca.querySelector('.u-red'))redSat=setTimeout(redSledeci,300);
  }
  function redoviTeku(){return !ploca.hidden&&redBr<ploca.querySelectorAll('.u-red').length;}
  function redSledeci(){
    var r=ploca.querySelectorAll('.u-red');
    if(ploca.hidden||redBr>=r.length)return;
    r[redBr].classList.add('tu');
    var n=r[redBr].textContent.length;redBr++;
    if(redBr>=r.length)redoviKraj();
    else redSat=setTimeout(redSledeci,Math.min(6000,700+n*58)*(faza==='uvod'?1:.45)); // следећи део стиже кад дете претходни отприлике прочита; на крају нивоа брже
  }
  function redoviSvi(){
    clearTimeout(redSat);
    var r=ploca.querySelectorAll('.u-red');r.forEach(function(e){e.classList.add('tu');});redBr=r.length;redoviKraj();
  }
  function redoviKraj(){var e=ploca.querySelector('.u-preskoci');if(e)e.style.visibility='hidden';}
  function napred(){if(faza==='uvod')igraj();else if(faza==='vrh')dalje();}
  function likSlika(ko){return '../../assets/img/telograd/lik-'+ko+'.webp';}
  function meni(){
    faza='meni';crtajStanje();samBirao=false;
    if(odNivoa>NIVOI.length-1)odNivoa=0;
    nivo=odNivoa;ucitaj(nivo);crtaj();pokreni();
    tabla('<h2>Колона зрнаца</h2><p class="u-opis">Поведи црвена зрнца у колони и разнеси кисеоник по кућама Телограда.</p>'+
      // избор лика има своје питање изнад сличица, да се не превиди
      '<div class="kz-izbor"><span class="kz-ko" id="kz-ko">Ко води колону?</span><div class="u-likovi" role="group" aria-labelledby="kz-ko">'+['plavka','mracko'].map(function(k){
        return '<button type="button" data-lik="'+k+'" aria-pressed="'+(P.lik===k)+'"><img src="'+likSlika(k)+'" alt="" width="240" height="240"><b>'+LIK[k].ime+'</b></button>';}).join('')+'</div></div>'+
      Igre.izborTezine(tez)+
      '<div class="u-nivoi" role="group" aria-label="Од ког нивоа?" style="--kol6:6;--kol4:6">'+krugovi()+'</div>'+
      '<p class="t-sitno" id="kz-odakle">'+odakle()+'</p>'+
      '<p class="t-sitno u-komande">'+(dodir?'Превуци прстом или додирни стрелицу: колона иде сама, а ти јој показујеш куда.':'Стрелице на тастатури: колона иде сама, а ти јој показујеш куда.')+'<span id="kz-naj">'+najbolje()+'</span></p>'+
      '<div class="t-dugmad"><button type="button" class="dugme dugme-glavno" data-sta="nova">Крени</button></div>','meni');
  }
  function krugovi(){ // кругови са бројевима нивоа; звездица на оном који је на изабраној тежини пређен
    return NIVOI.map(function(d,i){
      return '<button type="button" data-nivo="'+i+'" aria-pressed="'+(i===odNivoa)+'"'+(U.zv[d.id]?' class="presao sve"':U.pr[d.id]?' class="presao"':'')+' aria-label="Ниво '+(i+1)+', '+esc(d.ime)+(U.zv[d.id]?', пређен са свим звездицама':U.pr[d.id]?', пређен':'')+'">'+(i+1)+'</button>';}).join('');
  }
  function najbolje(){return U.naj?' Најбоље до сада: <b>'+U.naj+'</b>.':'';}
  function odakle(){var d=NIVOI[odNivoa];return 'Ниво '+(odNivoa+1)+': <b>'+esc(d.ime)+'</b> ('+esc(d.telo)+')';}
  function uvod(){
    faza='uvod';ucitaj(nivo);srca=SRCA;poeniNaPocetku=poeni;crtajStanje();crtaj();pokreni();
    var d=N.d,K=dodir?'Превуци прстом куда да крене.':'Стрелицом покажи куда да крене.';
    tabla('<p class="u-nivo">Ниво '+(nivo+1)+(tez?' · '+Igre.TEZINE[tez]:'')+(krug>1?' · круг '+krug:'')+'</p><h2>'+esc(d.ime)+' <small>('+esc(d.telo)+')</small></h2>'+
      '<p class="u-redovi">'+d.uvod.map(function(r){return '<span class="u-red">'+esc(r.replace('%K',K))+'</span>';}).join(' ')+'</p>'+
      '<p class="t-sitno u-preskoci">'+(dodir?'Додир: прескочи':'Размак: прескочи')+'</p>'+
      '<div class="t-dugmad"><button type="button" class="dugme dugme-glavno" data-sta="igraj">Крени</button></div>','uvod');
  }
  function igraj(){clearTimeout(redSat);ploca.hidden=true;faza='igra';crtajStanje();pokreni();}
  function pauza(){
    if(faza!=='igra')return;
    radi=false;faza='pauza';
    tabla('<h2>Пауза</h2><div class="t-dugmad"><button type="button" class="dugme dugme-glavno" data-sta="nastavi">Настави</button><button type="button" class="dugme" data-sta="meni">Избор нивоа</button></div>','pauza');
  }
  function rekord(){if(poeni>U.naj){U.naj=poeni;Igre.sacuvaj();return true;}return false;}
  function vrh(){ // ниво је пређен: ко је житељ тог нивоа, звездице и награда
    faza='vrh';
    var d=N.d,z=Igre.zitelj(d.zitelj),zv=N.zv.uzeto,sve=zv>=3,bonus=300+srca*100+(sve?200:0);
    poeni+=bonus;crtajStanje();
    var nov=z?Igre.upoznao(z):false,poslednji=nivo===NIVOI.length-1;
    U.pr[d.id]=1;if(sve)U.zv[d.id]=1;Igre.sacuvaj();
    rekord();Igre.zraci(polje);if(poslednji)Igre.zvuk('kraj');
    tabla((z?'<img class="u-zitelj" src="'+Igre.slika(z.br)+'" alt="" width="192" height="192">':'')+
      '<div class="u-redovi"><div class="u-red"><p class="u-nivo">'+esc(d.kraj||'Све куће су добиле кисеоник!')+'</p>'+
      (z?'<h2>'+esc(z.ime)+'</h2><p>'+esc(z.sta)+'</p>'+(nov?'<p class="t-nov">Ново у албуму</p>':''):'')+'</div>'+
      '<p class="t-sitno u-red">Звездице: '+zv+' од 3'+(sve?' (све!)':'')+' · Награда: '+bonus+'</p></div>'+
      '<div class="t-dugmad"><button type="button" class="dugme dugme-glavno" data-sta="dalje">'+(poslednji?'Даље':'Следећи ниво')+'</button></div>','vrh');
  }
  function dalje(){
    if(nivo<NIVOI.length-1){nivo++;uvod();return;}
    faza='kraj';
    tabla('<h2>Цео Телоград је добио кисеоник!</h2><div class="u-svi">'+NIVOI.map(function(d){var z=Igre.zitelj(d.zitelj);return z?'<img src="'+Igre.slika(z.br)+'" alt="'+esc(z.ime)+'" title="'+esc(z.ime)+'" width="96" height="96">':'';}).join('')+'</div><div class="u-redovi"><p class="u-red">Поени: <b>'+poeni+'</b>.'+(poeni>=U.naj?' То ти је најбоље до сада!':' Најбоље до сада: '+U.naj+'.')+'</p>'+
      '<p class="t-sitno u-red">У следећем кругу колона је бржа.'+(tez<2?'<span class="kz-jos"> На избору нивоа чека те и „'+Igre.TEZINE[tez+1]+'”.</span>':'')+'</p></div>'+
      '<div class="t-dugmad"><button type="button" class="dugme dugme-glavno" data-sta="krug">Још један круг</button><button type="button" class="dugme" data-sta="meni">Избор нивоа</button></div>','kraj');
  }
  function krajIgre(){
    faza='kraj';rekord();
    tabla('<h2>'+LIK[P.lik].ostao+' без срца</h2><p>Поени: <b>'+poeni+'</b>. Најбоље до сада: '+U.naj+'.</p>'+
      '<div class="t-dugmad"><button type="button" class="dugme dugme-glavno" data-sta="opet">Пробај поново</button><button type="button" class="dugme" data-sta="meni">Избор нивоа</button></div>','kraj');
  }
  ploca.addEventListener('click',function(e){
    var b=e.target.closest('button');
    if(!b){if(performance.now()-tablaOd<400)return; // прст који је још на командама не сме да прескочи таблу која се тек појавила
      if(redoviTeku())redoviSvi();else napred();return;}
    if(b.dataset.lik){P.lik=b.dataset.lik;Igre.sacuvaj();ploca.querySelectorAll('[data-lik]').forEach(function(x){x.setAttribute('aria-pressed',x===b);});crtaj();return;}
    if(b.dataset.tezina){ // друга тежина: њене звездице на круговима, њено поље иза табле и њен први непређен ниво, осим ако је играч већ сам изабрао ниво
      if(+b.dataset.tezina===tez)return;
      P.tez=+b.dataset.tezina;postaviTezinu(P.tez);Igre.sacuvaj();
      if(!samBirao)odNivoa=prviNepredjen();
      ploca.querySelectorAll('[data-tezina]').forEach(function(x){x.setAttribute('aria-pressed',x===b);});
      ploca.querySelector('.u-nivoi').innerHTML=krugovi();ploca.querySelector('#kz-naj').innerHTML=najbolje();
      nivo=odNivoa;ucitaj(nivo);crtaj();ploca.querySelector('#kz-odakle').innerHTML=odakle();return;}
    if(b.dataset.nivo){odNivoa=+b.dataset.nivo;samBirao=true;ploca.querySelectorAll('[data-nivo]').forEach(function(x){x.setAttribute('aria-pressed',x===b);});
      nivo=odNivoa;ucitaj(nivo);crtaj();ploca.querySelector('#kz-odakle').innerHTML=odakle();return;}
    var sta=b.dataset.sta;
    if(e.detail===0&&performance.now()-redTaster<600)return; // размак је већ обрађен на тастатури, па не сме да „кликне” и дугме
    if(sta==='nova'){nivo=odNivoa;krug=1;poeni=0;uvod();}
    else if(sta==='igraj')igraj();
    else if(sta==='nastavi')igraj();
    else if(sta==='meni'){odNivoa=(faza==='kraj'&&srca>0)?0:nivo;meni();}
    else if(sta==='dalje')dalje();
    else if(sta==='krug'){krug++;nivo=0;uvod();}
    else if(sta==='opet'){poeni=poeniNaPocetku;uvod();}
  });
  stanjeEl.addEventListener('pointerdown',function(e){if(e.target.closest('.u-stani')){e.preventDefault();pauza();}});
  stanjeEl.addEventListener('click',function(e){if(e.target.closest('.u-stani'))pauza();});

  /* ---------- команде: тастатура и прсти ---------- */
  // Смер се само покаже: колона скрене на првом пољу на ком може. Памте се највише два показана смера, па се може показати и „горе, па лево”.
  function pokusaj(smer){
    if(faza!=='igra'||!N||N.stanje==='udar'||N.stanje==='gotovo')return;
    var z=N.zeli;
    if(z.length&&z[z.length-1]===smer)return;
    if(z.length>=2)z.shift();
    z.push(smer);if(z.length===1)N.zeliT=0;
  }
  var TASTERI={ArrowLeft:'levo',ArrowRight:'desno',ArrowUp:'gore',ArrowDown:'dole',KeyA:'levo',KeyD:'desno',KeyW:'gore',KeyS:'dole'}; // слова по месту на тастатури, па раде и са ћирилицом
  window.addEventListener('keydown',function(e){
    if(prikaz.hidden||e.ctrlKey||e.metaKey||e.altKey)return;
    var razmak=e.key===' '||e.key==='Spacebar'||e.key==='Enter';
    if((faza==='uvod'||faza==='vrh'||faza==='kraj')&&razmak){
      var teku=redoviTeku();
      if(teku||faza!=='kraj'){
        e.preventDefault();if(e.repeat)return;redTaster=performance.now();
        if(redTaster-tablaOd<400)return; // тастер којим се играло не сме да прескочи таблу која се тек појавила
        if(teku)redoviSvi();else napred();}
      return;}
    if(faza!=='igra'){if(faza==='pauza'&&(e.key==='Escape'||e.code==='KeyP'))igraj();return;}
    var s=TASTERI[e.code]||TASTERI[e.key];
    if(s){e.preventDefault();if(!e.repeat)pokusaj(s);}
    else if(e.key==='Escape'||e.code==='KeyP')pauza();
    else if(e.key===' '||e.key==='Spacebar')e.preventDefault();
  });
  window.addEventListener('keyup',function(e){
    if((e.key===' '||e.key==='Spacebar'||e.key==='Enter')&&performance.now()-redTaster<600)e.preventDefault(); // да пуштање размака не „кликне” дугме
  });
  document.addEventListener('visibilitychange',function(){
    if(document.hidden)pauza();
    else if(!prikaz.hidden&&N&&faza!=='pauza')pokreni();
  });

  function smerOd(dx,dy){return Math.abs(dx)>Math.abs(dy)?(dx<0?'levo':'desno'):(dy<0?'gore':'dole');}
  // Крст: смер је онај у ком је прст од средине крста. Прст може и да клизи по крсту, без подизања.
  [$('kz-krst'),$('kz-krst2')].forEach(function(k){
    var drzi=null,sad=null;
    function ugasi(){if(sad)k.querySelector('.k-'+sad).classList.remove('on');sad=null;}
    function pritisak(e){
      var r=k.getBoundingClientRect(),dx=e.clientX-(r.left+r.width/2),dy=e.clientY-(r.top+r.height/2);
      if(Math.sqrt(dx*dx+dy*dy)<r.width*.07)return;
      var s=smerOd(dx,dy);
      if(s===sad)return;
      ugasi();sad=s;k.querySelector('.k-'+s).classList.add('on');pokusaj(s);
    }
    k.addEventListener('pointerdown',function(e){e.preventDefault();drzi=e.pointerId;try{k.setPointerCapture(e.pointerId);}catch(x){}pritisak(e);});
    k.addEventListener('pointermove',function(e){if(e.pointerId===drzi)pritisak(e);});
    function pusti(e){if(e.pointerId!==drzi)return;drzi=null;ugasi();}
    k.addEventListener('pointerup',pusti);k.addEventListener('pointercancel',pusti);
    k.addEventListener('contextmenu',function(e){e.preventDefault();});
  });
  // Поље: превлачење прстом показује смер, и то сваки пут кад прст промени правац, без подизања. Кратак додир показује смер од првог зрнца ка додирнутом месту.
  var prst=null,PREVUCI=16;
  teren.addEventListener('pointerdown',function(e){
    if(faza!=='igra'||e.target.closest('.krst')||e.target.closest('.u-ploca'))return;
    if(e.pointerType==='mouse'&&e.button!==0)return;
    prst={id:e.pointerId,x:e.clientX,y:e.clientY,t:performance.now(),vukao:false,naPolju:e.target===platno};
    if(e.pointerType!=='mouse')e.preventDefault();
  });
  window.addEventListener('pointermove',function(e){
    if(!prst||e.pointerId!==prst.id)return;
    var dx=e.clientX-prst.x,dy=e.clientY-prst.y;
    if(Math.max(Math.abs(dx),Math.abs(dy))>=PREVUCI){prst.vukao=true;prst.x=e.clientX;prst.y=e.clientY;pokusaj(smerOd(dx,dy));}
  });
  function pusti(e){
    if(!prst||e.pointerId!==prst.id)return;
    var p=prst;prst=null;
    if(p.vukao||!p.naPolju||e.type==='pointercancel'||faza!=='igra'||!N||performance.now()-p.t>600)return;
    var r=platno.getBoundingClientRect(),q=poz(N.kol[0],pKol()),dx=(e.clientX-r.left)/r.width*W-(X0+q[0]*C+C/2),dy=(e.clientY-r.top)/r.height*H-(Y0+q[1]*C+C/2);
    if(Math.abs(dx)<12&&Math.abs(dy)<14)return; // додир по самом првом зрнцу не мења смер
    pokusaj(smerOd(dx,dy));
  }
  window.addEventListener('pointerup',pusti);window.addEventListener('pointercancel',pusti);
  platno.addEventListener('contextmenu',function(e){e.preventDefault();});
  // Команде за прсте се покажу и на уређају који се није јавио као екран на додир.
  window.addEventListener('touchstart',function(){if(!dodir){dodir=true;teren.classList.add('dodir');if(!prikaz.hidden)meri();}},{passive:true});
  teren.classList.toggle('dodir',dodir);

  /* ---------- мере ---------- */
  function meri(){
    if(prikaz.hidden)return;
    polje.style.width=polje.style.height='0px';
    var s=sto.getBoundingClientRect(),k=Math.min(s.width/W,s.height/H),w=Math.max(120,Math.floor(W*k)),h=Math.round(w*H/W);
    polje.style.width=w+'px';polje.style.height=h+'px';
    var dpr=Math.min(window.devicePixelRatio||1,3);
    platno.width=Math.round(w*dpr);platno.height=Math.round(h*dpr);raz=platno.width/W;pozadina=null;
    crtaj();
  }
  Igre.igre.kolona={otvori:function(){
    meri();
    if(faza==='meni'||!N)meni();else if(faza==='igra')pauza();else{crtaj();if(faza!=='pauza')pokreni();}
  },meri:meri};
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(function(){if(!radi)crtaj();});
})();

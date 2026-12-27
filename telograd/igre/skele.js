// Зидање Скела: Плавка или Мрачко помажу Зидарима да сазидају нову кост. На мрежу се слажу комади од белих каменчића (калцијум);
// кад је цео ред мреже пун, постаје слој кости и Скеле порасту. У мирној игри комади не падају: бирају се из понуде и стављају где се хоће.
// У „Брзој игри” комади падају сами. Мрежа има 8 колона; поље и понуда су лево, а десно је кула: кост која расте и лик на њој.
// Ниво се додаје у низ NIVOI (шта је у ком нивоу ново описано је у коментару изнад низа), а боје су у BOJE.
(function(){
  var $=Igre.$,esc=Igre.esc,P=Igre.pamti.skele;
  var prikaz=$('p-skele'),teren=$('s-teren'),sto=$('s-sto'),polje=$('s-polje'),platno=$('s-platno'),ploca=$('s-ploca'),stanjeEl=$('s-stanje');
  var c=platno.getContext('2d');
  var W=360,H=480,KOL=8,C=35,X0=8,Y0=52,KORAK=1/60;
  var RED_M=9,RED_B=12;         // редова мреже у мирној и у брзој игри
  var PY=376,PV=96,PS=90,PK=19; // понуда: где почиње, колико је висока, колико је широко једно место и колики је каменчић у њој
  var KX=324,KDNO=404,KVRH=118; // кула: средина, дно кости и докле кост нарасте кад је ниво готов
  var SRCA=3;
  var ZV_CEKA=5;                // колико потеза звездица чека да је комад покрије
  var PREPUNO=3;                // колико каменчића мора бити у највишем реду кад стигне нов слој да би се мрежа препунила (мање од тога само испадне)
  var KLIZ=420,KLIZ2=560;       // колико брзо каменчић клизи на своје место (тачака у секунди); друго је за перле и балончиће, који путују дуже
  var PAD0=.95,PAD_MIN=.2,PAD_K=.86,TAKT_NA=4; // брза игра: за колико секунди комад падне један ред, најбрже што може, колико се убрзава и на колико слојева
  var LIK={plavka:{ime:'Плавка',ostao:'Плавка је остала'},mracko:{ime:'Мрачко',ostao:'Мрачко је остао'}};
  if(!LIK[P.lik])P.lik=LIK[Igre.pamti.merd.lik]?Igre.pamti.merd.lik:'plavka'; // исти лик као у игрици „Уз мердевине”, док се не изабере други
  P.pr=P.pr||{};P.zv=P.zv||{}; // по имену нивоа: пређен, и пређен са све три звездице

  /* ---------- комади ---------- */
  // Комад је неколико белих каменчића. Облици су записани као [колона, ред] сваког каменчића; окрети се рачунају сами.
  var OBLICI={a1:[[0,0]],b2:[[0,0],[1,0]],c3:[[0,0],[1,0],[2,0]],d3:[[0,0],[0,1],[1,1]],e4:[[0,0],[1,0],[0,1],[1,1]],f4:[[0,0],[1,0],[2,0],[3,0]],
    g4:[[0,0],[0,1],[0,2],[1,2]],h4:[[1,0],[1,1],[1,2],[0,2]],i4:[[0,0],[1,0],[2,0],[1,1]],j4:[[1,0],[2,0],[0,1],[1,1]],k4:[[0,0],[1,0],[1,1],[2,1]],
    l5:[[1,0],[0,1],[1,1],[2,1],[1,2]],m5:[[0,0],[1,0],[2,0],[1,1],[1,2]],n5:[[0,0],[2,0],[0,1],[1,1],[2,1]]}; // l5, m5 и n5 су разгранати, са по пет каменчића (ниво „Разгранате руке”)
  var OKRETI={};
  Object.keys(OBLICI).forEach(function(id){
    var o=OBLICI[id],niz=[],vidjeno={},i,kljuc,mx,my,h;
    for(i=0;i<4;i++){
      mx=Math.min.apply(null,o.map(function(q){return q[0];}));my=Math.min.apply(null,o.map(function(q){return q[1];}));
      o=o.map(function(q){return[q[0]-mx,q[1]-my];}).sort(function(a,b){return a[1]-b[1]||a[0]-b[0];});
      kljuc=o.join(';');
      if(!vidjeno[kljuc]){vidjeno[kljuc]=1;niz.push(o);}
      h=Math.max.apply(null,o.map(function(q){return q[1];}));
      o=o.map(function(q){return[h-q[1],q[0]];}); // четврт круга удесно
    }
    OKRETI[id]=niz;
  });
  // Боје каменчића: светла горња страна и сенка. Сви су бели, а сваки облик има своју једва видљиву нијансу, да се комади лакше разликују.
  var KAM={a1:['#ffffff','#c3cae6'],b2:['#fff8e2','#e3c98e'],c3:['#ecf4ff','#a3bfea'],d3:['#fff0f3','#e8aab8'],e4:['#fff7c8','#dfc35c'],f4:['#e6f9ec','#97cfa8'],
    g4:['#ffeeda','#e4b482'],h4:['#f3ecff','#b9a1e6'],i4:['#e2f7f6','#8fccc8'],j4:['#feecf7','#dca0c8'],k4:['#f0f7dc','#b3cc76'],
    l5:['#ffe9e0','#e2a48c'],m5:['#e6efff','#9ab0e6'],n5:['#eaf7df','#a3cf86'],
    ig:['#fff4d8','#d6b56c'],st:['#f1eee6','#b5ad99'],pl:['#e8f1ff','#94b3ea'],mr:['#ece5f8','#a595cf'], // ig: Игина грађа, st: стара кост, pl и mr: Плавкини и Мрачкови у Загрљају
    sp:['#dfe5ff','#98a3d6'],t1:['#ffb3b3','#d9475a'],t2:['#b9ecb0','#4aa652'],t3:['#b3ccff','#3f6fd6'],mu:['#fff3b0','#e0b93a'],ul:['#e9ffd6','#9fcf6a'],uz:['#ffe3de','#e09a8c'], // sp: успаван, t1–t3: три тима Чепића, mu: од муње, ul: место уљеза, uz: слој који стиже у Узбуни
    p1:['#ffc4cf','#e0607c'],p2:['#ffe9a6','#dfb030'],p3:['#c6f0b6','#5fb04f'],p4:['#bcd9ff','#4f86dc'],p5:['#e2c8ff','#9a63d6'], // шарене перле
    sS:['#cdeaff','#84bdea'],sR:['#ff8585','#c8283c'],sO:['#ffb866','#d9731a'],sY:['#ffe566','#d9a800'],sG:['#8fdc7c','#3f9644'],sW:['#ffffff','#c3cae6'],sN:['#ffb0cc','#d9578a'],sK:['#cf9a66','#8a5526'],sB:['#8cb4ff','#2d63c8']}; // боје на слици у последњем нивоу

  /* ---------- нивои ---------- */
  // cilj: колико слојева кости треба сазидати ('sve': попунити целу мрежу). komadi: који облици долазе у понуду и колико често. prvi: прва три комада.
  // pokazi {i, o, k, r}: пре првог потеза комад o са места i у понуди сам покаже куда треба да се превуче (на окце k, r).
  // mapa: редови мреже одозго надоле, по 8 знакова: . празно окце, # каменчић, m мрвица, s срж (ту се не зида), размак: ту мреже нема. red: колико редова има мрежа (обично 9).
  // milost: у понуду увек дође бар један комад који негде може да стане.
  // Шта је у нивоу ново: isporuka {na, rupe, blago} (после na комада одоздо стигне нов слој са рупама; rupe су могуће ширине рупа; blago: кад на врху нема места,
  // гомила на врху само испадне, без губитка срца), stubici (и пун стубић постаје кост),
  // gutaci (на мрвицу се превлачи Гутач из понуде), talas {na} (пуни редови чекају талас, који наиђе после na комада), mrak (види се само око комада који се носи),
  // odozdo (кост постаје само најдоњи ред, па редови изнад чекају), rudar {pauza, za} (Рудар обележи каменчић и узме га после za комада; pauza је колико комада прође до новог),
  // vatra {tinja:[na,traje], bukti:[na,traje]} (уз isporuka: док ватра букти, слојеви стижу чешће), sat (колико комада има до мрака), ogledalo (сваки комад се појави и на другој страни).
  // Нивои од 13. надаље. Још знакова мапе: z успаван каменчић, 1 2 3 каменчић Црвеног, Зеленог и Плавог тима, D и E врата (жута и плава), d и e кључ за њих, u уљез.
  // budjenje (ред у ком неко спава не постаје кост; успаване буди комад који стане тик уз њих), perle (сваки каменчић комада падне на дно своје колоне),
  // salter (узима се само први комад из понуде, друга два чекају у реду), navise (пуштен комад одлебди навише докле може, а редови испод уклоњеног клизну навише),
  // timovi (сваки комад је из једног од три тима; пун ред у ком су сва три вреди два слоја), uljez {na, najvise} (уљез коме су све стране зазидане постане каменчић;
  // после na комада залута нов, ако их је на мрежи мање од najvise), munja {crta} (уз isporuka: кад каменчићи пређу црту, у понуду стигне муња, која цео ред претвори у кост;
  // isporuka.boja је нијанса слоја који стиже), tocak {na} (после na комада мрежа направи четврт круга; мрежа мора бити квадратна, red:8),
  // truba {puta} (додир на трубу замени понуду са три комада која баш сада најбоље стају), slika (низ слика; cilj:'sve', а сваки каменчић добије боју свог окца на слици).
  var SVI={a1:2,b2:3,c3:3,d3:3,e4:2,f4:2,g4:2,h4:2,i4:2,j4:1,k4:1};
  var NIVOI=[
    {id:'mreza',ime:'Мрежа и калцијум',telo:'кости',zitelj:'Зидари',boje:'plavo',cilj:3,milost:true,
     komadi:{a1:2,b2:4,c3:4,d3:2,e4:2},prvi:['b2','c3','e4'],pokazi:{i:0,o:'b2',k:3,r:8},kraj:'Нова кост је сазидана!',
     mapa:['........','........','........','........','........','........','........','...#####','###..###'],
     uvod:['Зидари прво исплету мрежу, па на њу слажу калцијум. Тако праве нову кост.',
       '%K Кад је цео ред пун белих каменчића, постаје кост и Скеле порасту.',
       'Сазидај %C кости!']}
    ,{id:'gradja',ime:'Игина грађа',telo:'крајеви костију, где дете расте',zitelj:'Ига',boje:'zeleno',cilj:5,milost:true,
     komadi:{a1:3,b2:4,c3:3,d3:3,e4:1,f4:1},isporuka:{na:4,rupe:[[2],[1,1],[1,2],[3]],blago:true},kraj:'Сва Игина грађа је узидана у кост!',
     mapa:['........','........','........','........','........','........','........','........','GG..GGGG'],
     uvod:['Ига носи грађу на крајеве костију, где дете расте.',
       'После свака четири комада довезе нов слој каменчића, али у њему понеки фали. Попуни рупе и слој постаје кост!',
       '%O']}
    ,{id:'gradiliste',ime:'Градилиште',telo:'плоче раста, на крајевима костију',zitelj:'Градитељи',boje:'breskva',cilj:6,milost:true,red:6,stubici:true,
     komadi:{a1:3,b2:3,c3:4,d3:2,e4:2,f4:3,g4:1,h4:1},kraj:'Градилиште је порасло!',
     mapa:['........','......#.','.#....#.','.#..#.#.','.#..#.#.','.#..#.#.'],
     uvod:['На Градилишту кости расту у дужину. Градитељи ту стоје у стубићима, као сложени новчићи.',
       'Зато овде и пун стубић постаје кост, а не само пун ред.',
       'Доврши започете стубиће!']}
    ,{id:'mrvice',ime:'Мрвице',telo:'бела крвна зрнца',zitelj:'Гутачи',boje:'roze',cilj:5,milost:true,gutaci:true,
     komadi:{a1:2,b2:3,c3:3,d3:3,e4:2,f4:2,g4:1,h4:1,i4:1},kraj:'Мрежа је чиста, а кост сазидана!',
     mapa:['........','........','........','........','........','..m.....','.....m..','.m....m.','...m..m.'],
     uvod:['Гутачи су велики, бели и меки. Гутају уљезе, мрвице и стара крвна зрнца.',
       'На мрежи су остале мрвице. Ред у ком је мрвица не може да постане кост.',
       'Превуци Гутача на мрвицу и он ће је прогутати.']}
    ,{id:'talas',ime:'Талас раста',telo:'хормон раста',zitelj:'Сомато',odKoga:'Рампаџија',boje:'noc',cilj:6,milost:true,talas:{na:5},
     komadi:SVI,kraj:'Таласи раста су учинили своје!',
     uvod:['Сомато, хормон раста, излази у таласима, највише у дубоком сну. Рампаџија му спушта и диже рампу.',
       'Зато пун ред овде чека. Кад се рампа дигне, наиђе талас и сви пуни редови одједном постану кост.',
       'Спреми што више редова пре таласа!']}
    ,{id:'srz',ime:'Срж',telo:'коштана срж',zitelj:'Црвена зрнца',boje:'crveno',cilj:6,milost:true,
     komadi:{a1:3,b2:4,c3:4,d3:3,e4:2,f4:1,g4:2,h4:2,i4:1},kraj:'Нова црвена зрнца су кренула на пут!',
     mapa:['...ss...','...ss...','...ss...','...ss...','...ss...','...ss...','...ss...','...ss...','...ss...'],
     uvod:['У средини кости је мека срж. У њој се рађају крвна зрнца.',
       'Срж остаје празна: каменчиће слажеш лево и десно од ње. Ред је пун кад су пуне обе стране.',
       'Кад сазидаш слој, из сржи изађе ново црвено зрнце.']}
    ,{id:'noc',ime:'Ноћ на Скелама',telo:'кости, ноћу',zitelj:'Мелатонин',boje:'mrak',cilj:5,milost:true,mrak:true,
     komadi:SVI,kraj:'И по мраку се кост зида!',
     mapa:['........','........','........','........','........','........','....##..','##..###.','###.####'],
     uvod:['Мелатонин је гласник ноћи. Прави се ноћу и само у мраку, па су светла на Скелама угашена.',
       'Комад који носиш светли као фењер. Понеси га преко мреже, па ћеш видети где има места.']}
    ,{id:'strpljenje',ime:'Стрпљење',telo:'кости',zitelj:'Серотонин',boje:'ljubicasto',cilj:6,milost:true,odozdo:true,
     komadi:{a1:4,b2:4,c3:3,d3:3,e4:2,f4:2,g4:1,h4:1},kraj:'Стрпљење се исплатило!',
     mapa:['........','........','........','........','........','.######.','####.###','###.####','##..####'],
     uvod:['Серотонин, Мелатонинова старија сестра, помаже да се стрпљиво сачека.',
       'Овде кост расте само одоздо: ред постаје кост тек кад испод њега нема недовршеног реда.',
       'Пун ред изнад стрпљиво чека. Кад доњи буде готов, сви пуни редови редом постану кост!']}
    ,{id:'rudari',ime:'Руши се и зида',telo:'кости',zitelj:'Зидари',izvor:'Рудари',boje:'tirkiz',cilj:6,milost:true,rudar:{pauza:2,za:3},
     komadi:SVI,kraj:'Зидари су били бржи од Рудара!',
     mapa:['........','........','........','........','........','........','..SSSS..','.SSSSSS.','SSS.SSSS'],
     uvod:['Кост се стално мало руши и поново зида. Рудари стружу кост и ваде из ње калцијум, а Зидари зидају нову.',
       'Рудар обележи каменчић који ће узети. Ако ред са тим каменчићем на време постане кост, каменчић је спасен!']}
    ,{id:'vatra',ime:'Тирова ватра',telo:'штитна жлезда, у врату',zitelj:'Ложач Тиро',boje:'vatra',cilj:8,milost:true,
     komadi:SVI,isporuka:{na:5,rupe:[[2],[1,1],[1,2],[3],[2,2]]},vatra:{tinja:[5,10],bukti:[3,6]},kraj:'Ни Тирова ватра те није претекла!',
     mapa:['........','........','........','........','........','........','........','........','GGG..GGG'],
     uvod:['Ложач Тиро чува ватру у граду: од њега зависи колико брзо ради цео град.',
       'Док ватра тиња, нови слојеви стижу полако. Кад букне, стижу много чешће!',
       'Гледај пламен и не дај да се мрежа препуни.']}
    ,{id:'sat',ime:'Пре мрака',telo:'сат у мозгу',zitelj:'Мајстор Такт',boje:'zuto',cilj:6,milost:true,sat:27,
     komadi:SVI,kraj:'Готово пре мрака!',
     uvod:['Мајстор Такт је сат у мозгу. Свим гласницима каже када је дан, а када ноћ.',
       'Сваки комад који ставиш помери сунце ка западу. Сазидај %C пре него што падне ноћ!',
       'Не расипај комаде: бирај место где ће попунити ред.']}
    ,{id:'zagrljaj',ime:'Загрљај',telo:'хипоталамус и хипофиза, у мозгу',zitelj:'Окситоцин',boje:'srce',cilj:'sve',milost:true,ogledalo:true,
     komadi:{a1:2,b2:3,c3:3,d3:3,e4:2,f4:1,g4:2,h4:2,i4:2,j4:1,k4:1},kraj:'Плавка и Мрачко су се загрлили!',
     mapa:[' ..  .. ','........','........','........','........',' ...... ',' ...... ','  ....  ','   ..   '],
     uvod:['Окситоцин је гласник повезивања. Помаже кад се загрлимо.',
       'Плавка и Мрачко зидају заједно: шта год ставиш на једну страну, исто се појави и на другој.',
       'Попуни цело срце, да ниједно окце не остане празно!']}
    ,{id:'jutro',ime:'Јутро на Скелама',telo:'кортизол, из надбубрежних жлезда',zitelj:'Капетан Кортизол',boje:'zora',cilj:5,milost:true,budjenje:true,
     komadi:{a1:3,b2:4,c3:4,d3:3,e4:2,f4:2,g4:1,h4:1,i4:1},kraj:'Сви су будни, а кост је сазидана!',
     mapa:['........','........','........','......zz','zz......','........','...zz...','#.z#.z.#','#z##.#z#'],
     uvod:['Капетан Кортизол ујутру буди град. Јутро је и на Скелама, али понеки каменчић још спава.',
       'Ред у ком неко спава не може да постане кост.',
       'Стави комад тик уз успаваног и пробудиће се, а он ће пробудити оне до себе.']}
    ,{id:'perle',ime:'Перле',telo:'црева',zitelj:'Радници на зиду',boje:'perle',cilj:7,milost:true,perle:true,
     komadi:{a1:1,b2:3,c3:4,d3:2,e4:1,f4:4,g4:1,h4:1},kraj:'Све перле су легле на своје место!',
     mapa:['........','........','........','........','........','........','#....#..','##..###.','###.####'],
     uvod:['Радници на зиду дугачке ланце из хране расклапају у шарене перле.',
       'Данас се тако расклапа и сваки комад: чим га пустиш, каменчићи се раздвоје и сваки падне наниже докле може.',
       'Зато гледај само изнад које колоне га пушташ!']}
    ,{id:'kljucar',ime:'Кључар',telo:'инсулин, из гуштераче',zitelj:'Инсулин',boje:'kljuc',cilj:6,milost:true,
     komadi:{a1:3,b2:4,c3:4,d3:3,e4:2,f4:2,g4:1,h4:1,i4:1},kraj:'Сва врата су отворена, а кост сазидана!',
     mapa:['........','........','........','E......E','E..e...E','........','...d....','DD.##.DD','D##..##D'],
     uvod:['Инсулин је кључар: отвара ћелијама врата за шећер.',
       'И на мрежи су данас врата. Док су затворена, ту не може да се зида.',
       'Стави каменчић на кључ и отвориће се сва врата његове боје!']}
    ,{id:'salter',ime:'Ред пред шалтером',telo:'хипофиза, у мозгу',zitelj:'Стари поштар',boje:'posta',cilj:5,milost:true,salter:true,
     komadi:{a1:3,b2:4,c3:4,d3:3,e4:2,f4:2,g4:1,h4:1,i4:1},kraj:'Сви су дошли на ред!',
     mapa:['........','........','........','........','........','........','........','##....##','###..###'],
     uvod:['Стари поштар дрема за шалтером Главне поште, па се пред шалтером чека у реду.',
       'Комади данас долазе један по један: узми онај који је први на реду. Друга два видиш, али још чекају.',
       'Гледај ко стиже после, па бирај место!']}
    ,{id:'baloncici',ime:'Балончићи',telo:'плућа',zitelj:'Мехови',boje:'nebo',cilj:6,milost:true,navise:true,
     komadi:{a1:2,b2:3,c3:4,d3:3,e4:2,f4:2,g4:1,h4:1,i4:1},kraj:'Кост је сазидана одозго надоле!',
     mapa:['###.####','##...##.','#.....#.','........','........','........','........','........','........'],
     uvod:['Мехови су две дворане пуне балончића. Ту зрнца узимају куглице кисеоника и поцрвене.',
       'Данас је сваки комад лак као балончић: кад га пустиш, одлебди навише док не удари у нешто.',
       'Зато овде зидаш одозго надоле!']}
    ,{id:'timovi',ime:'Три тима',telo:'чепићи, на дну ока',zitelj:'Чепићи',boje:'oko',cilj:8,milost:true,timovi:true,
     komadi:{a1:2,b2:4,c3:4,d3:3,e4:2,f4:2,g4:1,h4:1,i4:1},kraj:'Сва три звонца су звонила!',
     mapa:['........','........','........','........','........','........','...33...','11....22','112..233'],
     uvod:['Чепића има три тима: Црвени, Зелени и Плави, сваки са својим звонцем. Од звонаца три тима мозак слаже све боје.',
       'Сваки комад је из једног тима. Кад су у пуном реду сва три тима, зазвоне сва три звонца и ред вреди два слоја!']}
    ,{id:'ruke',ime:'Разгранате руке',telo:'бела крвна зрнца',zitelj:'Извиђачи',boje:'tirkiz',cilj:5,milost:true,
     komadi:{a1:4,b2:3,c3:2,d3:3,i4:3,l5:2,m5:2,n5:2},prvi:['l5','m5','b2'],kraj:'И разгранати комади су нашли место!',
     mapa:['........','........','........','........','........','........','#.#.....','...###.#','#.####.#'],
     uvod:['Извиђачи имају много разгранатих руку. Комадић уљеза на тацни однесу у Стражарницу.',
       'Данас су и комади разгранати: имају по пет каменчића и руке на све стране.',
       'Мале комаде чувај за рупе које остану!']}
    ,{id:'nalepnice',ime:'Налепнице',telo:'антитела',zitelj:'Обележивачи и Ипсилонке',boje:'straza',cilj:6,milost:true,uljez:{na:6,najvise:2},
     komadi:{a1:3,b2:4,c3:4,d3:3,e4:2,f4:1,g4:1,h4:1,i4:1},kraj:'Уљези су обележени, а кост сазидана!',
     mapa:['........','........','........','........','........','........','.....u..','##.....#','#.u.####'],
     uvod:['Обележивачи за својим машинама праве Ипсилонке. Оне имају облик слова Y и лепе се за уљеза као налепнице.',
       'На мрежу је залутао уљез! Док је ту, ред не може да постане кост.',
       'Зазидај га са свих страна: кад је цео у налепницама, више не смета.']}
    ,{id:'uzbuna',ime:'Узбуна',telo:'адреналин, из надбубрежних жлезда',zitelj:'Адреналин',boje:'uzbuna',cilj:9,milost:true,
     komadi:SVI,isporuka:{na:4,rupe:[[2],[1,1],[1,2],[3]],boja:'uz'},munja:{crta:3},kraj:'Узбуна је прошла, а кост је сазидана!',
     mapa:['........','........','..#.....','..##..#.','.###.##.','.##..###','###.####','##.###.#','#.####.#'],
     uvod:['Адреналин је гласник узбуне. Долази кад се уплашимо и за неколико откуцаја срца стигне свуда у граду.',
       'Слојеви стижу одоздо. Кад су каменчићи изнад жуте црте, у понуду стигне муња: превуци је на ред и цео ред постаје кост!',
       'Не дај да се мрежа препуни!']}
    ,{id:'tockic',ime:'Точкић',telo:'лептин, из масног ткива',zitelj:'Чувар залиха Лептин',boje:'lima',cilj:6,milost:true,red:8,tocak:{na:4},
     komadi:{a1:3,b2:4,c3:4,d3:2,e4:2,f4:3,g4:1,h4:1},kraj:'Точкић се окретао, а кост расла!',
     mapa:['.#....#.','.#....#.','.#....#.','.#....#.','.#....#.','.#......','......#.','.#....#.'],
     uvod:['Чувар залиха Лептин јавља Станици да су залихе у реду и окреће точкић поред врата СИТО.',
       'Данас се окреће и мрежа: после свака четири комада направи четврт круга. Стубић тада постане ред!',
       'Пун ред и даље постаје кост.']}
    ,{id:'truba',ime:'Труба',telo:'бела крвна зрнца',zitelj:'Трубачи',boje:'ljubicasto',cilj:7,milost:true,truba:{puta:3},
     komadi:{a1:1,b2:1,c3:2,d3:2,e4:3,f4:3,g4:3,h4:3,i4:3,j4:2,k4:2,l5:1,n5:1},prvi:['e4','g4','i4'],kraj:'Трубачи су позвали праве комаде!',
     mapa:['........','........','........','........','........','#......#','##.##.##','#..##..#','#.####.#'],
     uvod:['Трубачи трубом позову остале и кажу им шта да раде.',
       'Данас су комади крупни и не стају свуда. %T: Трубач ће позвати три комада која баш сада требају.',
       'Сваки слој кости даје труби нов дах.']}
    ,{id:'slika',ime:'Слика',telo:'видна кора, у потиљку',zitelj:'Сликари',boje:'atelje',cilj:'sve',milost:true,
     komadi:{a1:2,b2:3,c3:3,d3:3,e4:2,f4:2,g4:2,h4:2,i4:2,j4:1,k4:1},kraj:'Слика је готова!',
     slika:[{kraj:'На слици је дуга!',red:['SSSSSSSS','SRRRRRRS','RROOOORR','ROOYYOOR','ROYGGYOR','ROYSSYOR','WWYSSYWW','WWWSSWWW','GGGGGGGG']},
       {kraj:'На слици је цвет!',red:['SSSSSSSS','SSSNNSSS','SSNYYNSS','SSNYYNSS','SSSNNSSS','SSSGGSSS','SGGGGSSS','SSSGGGGS','KKKKKKKK']},
       {kraj:'На слици је кућа!',red:['SSSSSSYY','SSSRRSYY','SSRRRRSS','SRRRRRRS','SWWWWWWS','SWBBWKWS','SWBBWKWS','SWWWWKWS','GGGGGGGG']}],
     uvod:['Сликари у Атељеу у потиљку сликају све боје које видимо.',
       'Данас сликаш и ти: сваки каменчић који ставиш добије своју боју.',
       'Попуни целу мрежу и видећеш шта је на слици!']}
  ];
  // Брза игра: комади падају сами, у такту Бубња Велике пумпе. Нема нивоа: зида се док има срца, а Бубањ удара све брже.
  var BRZA={id:'brza',ime:'Брза игра',telo:'срце',zitelj:'Велика пумпа',boje:'brzo',red:RED_B,komadi:{a1:1,b2:3,c3:4,d3:4,e4:3,f4:3,g4:2,h4:2,i4:3,j4:1,k4:1},
    uvod:['Велика пумпа гура крв кроз цео град, а Бубањ у њеном зиду даје такт.','У том такту комади сада падају сами. %B','Што више слојева сазидаш, Бубањ удара брже!']};
  var PUMPA_NA=8; // после колико слојева у брзој игри Велика пумпа стиже у албум

  /* ---------- стање игре ---------- */
  var faza='meni';            // meni, uvod, igra, pauza, vrh, kraj
  var nivo=0,krug=1,poeni=0,poeniNaPocetku=0,srca=SRCA,brza=false;
  var odNivoa=0; // ниво од ког се креће: први који још није пређен
  while(odNivoa<NIVOI.length-1&&P.pr[NIVOI[odNivoa].id])odNivoa++;
  if(P.pr[NIVOI[odNivoa].id])odNivoa=0;
  var N=null;                 // текући ниво: мрежа, понуда и све што се у њему дешава
  var raz=1,pozadina=null,tama=null,slike={};
  var dodir=!!(window.matchMedia&&matchMedia('(any-pointer: coarse)').matches);
  var tast=false;             // игра се тастатуром: тада се види који је комад изабран и где ће стати

  function stegni(v,a,b){return v<a?a:v>b?b:v;}
  function glatko(u){return u*u*(3-2*u);}
  function slucajno(n){return Math.floor(Math.random()*n);}
  function xK(k){return X0+k*C;}                 // леви руб колоне
  function yR(r){return N.y0+r*C;}               // горњи руб реда
  function pX(i){return X0+i*(PS+5);}            // леви руб места у понуди
  function celije(p){return OKRETI[p.o][p.r];}
  function mere(cel){var w=0,h=0;cel.forEach(function(q){if(q[0]>w)w=q[0];if(q[1]>h)h=q[1];});return[w+1,h+1];}
  function slobodno(k,r){return k>=0&&k<KOL&&r>=0&&r<N.red&&N.mk[r][k]===1&&!N.m[r][k];}
  function kamenNa(k,r){var q=N.m[r]&&N.m[r][k];return q&&q.v==='k'?q:null;}
  function natpis(x,y,tekst,T){N.natpisi.push({x:x,y:y,tekst:tekst,t:0,T:T||1});}
  function prsni(x,y,boja,n){for(var i=0;i<(n||6);i++){var a=Math.random()*7,v=30+Math.random()*50;N.cestice.push({x:x,y:y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-20,t:0,T:.45+Math.random()*.3,b:boja});}}
  function sredinaPolja(){return[X0+KOL*C/2,N.y0+N.red*C/2];}

  function ucitaj(i,brzaIgra){
    var d=brzaIgra?BRZA:NIVOI[i],red=d.red||(brzaIgra?RED_B:RED_M),mapa=d.mapa||[],r,k,z,q;
    N={d:d,brza:!!brzaIgra,red:red,y0:Y0+((brzaIgra?RED_B:RED_M)-red)*C,t:0,m:[],mk:[],ponuda:[null,null,null],sel:0,kur:null,vuce:null,
      slojevi:0,cilj:d.cilj==='sve'?0:(d.cilj||0)+(brzaIgra?0:Math.min(3,krug-1)),sve:d.cilj==='sve',ukupno:0,popunjeno:0,
      potez:0,koraci:[],cekaj:0,stanje:'spremi',st:0,zv:{bilo:0,uzeto:0,akt:null},natpisi:[],cestice:[],letovi:[],kula:0,skok:0,lice:'',liceT:0,
      blesak:null,svetlo:null,bezGutaca:0,talasSad:false,niz:0,nocT:0,
      isp:d.isporuka?{za:d.isporuka.na,t:9}:null,vat:d.vatra?{f:'tinja',ost:d.vatra.tinja[1],t:9}:null,tal:d.talas?{za:d.talas.na,t:9}:null,
      rud:d.rudar?{pauza:d.rudar.pauza,cel:null,t:9}:null,sat:0,sat0:0,zrnca:[],
      klj:[],bud:d.budjenje?{svi:false}:null,ulj:d.uljez?{za:d.uljez.na,uhv:0}:null,uzb:d.munja?{akt:false,t:9}:null,
      toc:d.tocak?{za:d.tocak.na,t:9,krug:0}:null,tru:d.truba?{ost:d.truba.puta,t:9}:null,timRed:[],
      slk:d.slika?d.slika[(krug-1)%d.slika.length]:null,
      pad:null,sled:null,padT:0,novT:.5,mek:false,takt:1,zvPrag:2,novZitelj:false,drzi:{}};
    if(d.sat)N.sat=N.sat0=d.sat+4*(N.cilj-d.cilj); // у следећим круговима слојева је више, па и сунце иде дуже
    for(r=0;r<red;r++){
      N.m.push([]);N.mk.push([]);
      for(k=0;k<KOL;k++){
        z=(mapa[r]||'').charAt(k)||'.';q=null;
        if(z==='#')q={v:'k',b:d.perle?'p'+(1+(k*2+r*3)%5):['c3','b2','f4','d3'][(k+r*3)%4]};
        else if(z==='z')q={v:'k',b:['c3','b2','f4','d3'][(k+r*3)%4],spava:true,f:k*1.7+r};
        else if(z==='1'||z==='2'||z==='3')q={v:'k',b:'t'+z,tim:+z};
        else if(z==='D'||z==='E')q={v:'v',c:z==='D'?0:1};
        else if(z==='u')q={v:'u',f:k*2.1+r};
        else if(z==='G')q={v:'k',b:'ig'};
        else if(z==='S')q={v:'k',b:'st'};
        else if(z==='m')q={v:'m',f:k*2.3+r};
        if(z==='d'||z==='e')N.klj.push({k:k,r:r,c:z==='d'?0:1});
        N.m[r].push(q);N.mk[r].push(z===' '?0:z==='s'?2:1);
        if(z!==' '&&z!=='s')N.ukupno++;
      }
    }
    if(!brzaIgra){
      (d.prvi||[]).forEach(function(o,j){N.ponuda[j]={o:o,r:0,t:0};});
      dopuni();
      if(N.uzb&&vrhGomile()<d.munja.crta){N.uzb.akt=true;N.ponuda[1]={o:'a1',r:0,alat:'munja',t:0};} // ниво почиње узбуном: муња је одмах у понуди, да је свако бар једном употреби
      if(tast)N.kur=pocetakKursora();
    }
    pozadina=null;
    slikaZitelja(d.zitelj);if(d.odKoga)slikaZitelja(d.odKoga);if(d.izvor)slikaZitelja(d.izvor);
  }
  function slikaZitelja(ime){
    var z=Igre.zitelj(ime);if(!z||slike[ime])return;
    var s=new Image();s.onload=function(){pozadina=null;if(!radi)crtaj();};s.src=Igre.slika(z.br);slike[ime]=s;
  }

  /* ---------- мирна игра: понуда и стављање комада ---------- */
  function staje(p,k0,r0){ // може ли комад да стане тако да му је горњи леви угао на окцу (k0,r0)
    var cel,i,k,r;
    if(p.alat==='munja'){ // муња стаје на сваки ред у ком има празног окца
      if(k0<0||k0>=KOL||r0<0||r0>=N.red)return false;
      for(k=0;k<KOL;k++)if(slobodno(k,r0))return true;
      return false;
    }
    if(p.alat)return k0>=0&&k0<KOL&&r0>=0&&r0<N.red&&!!N.m[r0][k0]&&N.m[r0][k0].v==='m'; // Гутач стаје само на мрвицу
    cel=celije(p);
    for(i=0;i<cel.length;i++){
      k=k0+cel[i][0];r=r0+cel[i][1];
      if(!slobodno(k,r))return false;
      if(N.d.ogledalo&&!slobodno(KOL-1-k,r))return false;
    }
    return true;
  }
  function susedi(k,r){return[[k-1,r],[k+1,r],[k,r-1],[k,r+1]];}
  function krajnje(p,k0,r0){ // окца на којима ће каменчићи комада остати, као [колона, ред, ред у ком је пуштен]: обично тамо где је комад пуштен
    var cel=celije(p),d=N.d,r=r0,dno={};
    if(d.navise){while(staje(p,k0,r-1))r--;return cel.map(function(q){return[k0+q[0],r+q[1],r0+q[1]];});} // балончић одлебди навише докле може
    if(d.perle)return cel.map(function(q){return[k0+q[0],r0+q[1]];}).sort(function(a,b){return b[1]-a[1];}).map(function(q){ // перле падају свака за себе, доње прве
      var k=q[0],r=q[1];
      while(slobodno(k,r+1)&&!(dno[k]<=r+1))r++;
      dno[k]=r;return[k,r,q[1]];
    });
    return cel.map(function(q){return[k0+q[0],r0+q[1],r0+q[1]];});
  }
  function gdeStaje(p){ // прво место на које комад може да стане, у било ком окрету; null ако таквог нема
    var r0=p.r,n=p.alat?1:OKRETI[p.o].length,i,k,r,nadjeno=null;
    for(i=0;i<n&&!nadjeno;i++){
      p.r=(r0+i)%n;
      for(r=N.red-1;r>=0&&!nadjeno;r--)for(k=0;k<KOL;k++)if(staje(p,k,r)){nadjeno={k:k,r:r,okret:p.r};break;}
    }
    p.r=r0;return nadjeno;
  }
  function mrvica(){var n=0;N.m.forEach(function(red){red.forEach(function(q){if(q&&q.v==='m')n++;});});return n;}
  function imaPraznih(){for(var r=0;r<N.red;r++)for(var k=0;k<KOL;k++)if(slobodno(k,r))return true;return false;}
  function izTezina(t){var zbir=0,id,x;for(id in t)zbir+=t[id];x=Math.random()*zbir;for(id in t){x-=t[id];if(x<0)return id;}return 'a1';}
  function noviKomad(mora){
    var p=birajKomad(mora),T=N.timRed;
    if(p.alat)return p;
    if(N.d.timovi){if(!T.length){T.push(1,2,3);T.sort(function(){return Math.random()-.5;});}p.c=T.pop();} // тимови долазе редом, па су у понуди обично сва три
    if(N.d.perle)p.sem=slucajno(5);
    return p;
  }
  function birajKomad(mora){ // mora: комад мора негде да стане (и без „милости” нивоа)
    var d=N.d,p,g,pok,ids;
    if(d.gutaci&&mrvica()>0){ // док има мрвица, у понуду стиже и Гутач, али највише један одједном
      if(!N.ponuda.some(function(q){return q&&q.alat;})&&(N.bezGutaca>=2||Math.random()<.45||(mora&&!imaPraznih()))){N.bezGutaca=0;return{o:'a1',r:0,alat:'gutac',t:0};}
      N.bezGutaca++;
    }
    for(pok=0;pok<14;pok++){
      p={o:izTezina(d.komadi),r:0,t:0};p.r=slucajno(OKRETI[p.o].length);
      if(!d.milost&&!mora)return p;
      g=gdeStaje(p);
      if(g){p.r=g.okret;return p;}
    }
    ids=Object.keys(d.komadi).sort(function(a,b){return OBLICI[a].length-OBLICI[b].length;}); // ниједан насумичан не стаје: најмањи који може
    for(pok=0;pok<ids.length;pok++){p={o:ids[pok],r:0,t:0};g=gdeStaje(p);if(g){p.r=g.okret;return p;}}
    return{o:'a1',r:0,t:0};
  }
  function dopuni(){
    var P3=N.ponuda,i;
    if(N.d.salter){ // ред пред шалтером: сви се помере за једно место, а нов комад стане на крај реда
      while(!P3[0]&&(P3[1]||P3[2])){P3[0]=P3[1];P3[1]=P3[2];P3[2]=null;for(i=0;i<2;i++)if(P3[i])P3[i].px=(P3[i].px||0)+PS+5;}
      for(i=0;i<3;i++)if(!P3[i]){P3[i]=noviKomad();P3[i].px=PS+5;}
      N.sel=0;if(tast&&N.t>0)N.kur=pocetakKursora();
      return;
    }
    for(i=0;i<3;i++)if(!P3[i])P3[i]=noviKomad();
  }
  function nekiStaje(){return N.d.salter?!!(N.ponuda[0]&&gdeStaje(N.ponuda[0])):N.ponuda.some(function(p){return p&&gdeStaje(p);});}
  function okreni(i){
    var p=N.ponuda[i];if(!p||p.alat)return;
    var n=OKRETI[p.o].length;if(n<2){Igre.zvuk('tup');return;}
    p.r=(p.r+1)%n;p.okT=0;Igre.zvuk('okreni');
    if(N.kur)N.kur=uPolju(p,N.kur.k,N.kur.r);
  }
  function stavi(i,k0,r0){ // комад из понуде стаје на мрежу
    var p=N.ponuda[i],d=N.d,kon,j,k,r,x=0,y=0,q,m,pad=0;
    if(!p||!staje(p,k0,r0))return false;
    N.ponuda[i]=null;N.potez++;
    if(p.alat==='munja'){ // муња: сва празна окца у реду се попуне и ред постаје кост
      for(k=0;k<KOL;k++)if(slobodno(k,r0))N.m[r0][k]={v:'k',b:'mu',nov:0};
      poeni+=30;Igre.zvuk('munja');
      N.letovi.push({vrsta:'munja',r:r0,t:0,T:.55});
      N.svetlo={x:X0+KOL*C/2,y:yR(r0)+C/2};
    }else if(p.alat){ // Гутач прогута мрвицу
      N.m[r0][k0]=null;poeni+=20;Igre.zvuk('mnjam');
      N.letovi.push({vrsta:'gutac',x:xK(k0)+C/2,y:yR(r0)+C/2,t:0,T:.7});prsni(xK(k0)+C/2,yR(r0)+C/2,'#b9763f',7);
      N.svetlo={x:xK(k0)+C/2,y:yR(r0)+C/2};
    }else{
      kon=krajnje(p,k0,r0);
      for(j=0;j<kon.length;j++){
        k=kon[j][0];r=kon[j][1];x+=xK(k)+C/2;y+=yR(r)+C/2;
        m={v:'k',b:d.ogledalo?(k<KOL/2?'pl':'mr'):p.c?'t'+p.c:d.perle?'p'+(1+(j+(p.sem||0))%5):N.slk?'s'+N.slk.red[r].charAt(k):p.o,nov:0};
        if(p.c)m.tim=p.c;
        if(kon[j][2]!==r){m.dy=(kon[j][2]-r)*C;pad=Math.max(pad,Math.abs(m.dy));} // каменчић до свог места допутује
        N.m[r][k]=m;
        if(d.ogledalo){q=KOL-1-k;if(!N.m[r][q])N.m[r][q]={v:'k',b:q<KOL/2?'pl':'mr',nov:0};}
      }
      poeni+=kon.length*5;Igre.zvuk('kamen');
      N.svetlo={x:x/kon.length,y:y/kon.length};
      if(pad)N.cekaj=Math.max(N.cekaj,pad/KLIZ2+.05);
      if(d.budjenje)budiOko(kon);
      if(N.klj.length)otkljucaj();
    }
    crtajPoene();
    posle();
    return true;
  }
  // После сваког комада редом се дешава све што треба: звездица, редови који постају кост, оно што је у нивоу ново, па допуна понуде.
  // Сваки корак врати колико секунди траје; док кораци трају, нови комад не може да се стави.
  function posle(){
    var d=N.d;
    N.koraci.push(zvezdaPokrivena);
    if(d.uljez)N.koraci.push(uljeziKorak);
    N.koraci.push(okostavanje);
    if(d.budjenje)N.koraci.push(budniKorak);
    if(d.talas)N.koraci.push(talasKorak);
    if(d.rudar)N.koraci.push(rudarKorak);
    if(d.isporuka)N.koraci.push(isporukaKorak);
    if(d.munja)N.koraci.push(uzbunaKorak);
    if(d.tocak)N.koraci.push(tocakKorak);
    if(d.uljez)N.koraci.push(uljezNovi);
    if(d.sat)N.koraci.push(satKorak);
    N.koraci.push(krajPoteza);
  }
  function slobodanPotez(){return faza==='igra'&&N.stanje==='igra'&&!N.koraci.length&&N.cekaj<=0;}
  function puniRedovi(){
    var niz=[],r,k,pun,ima,q;
    for(r=0;r<N.red;r++){
      pun=true;ima=false;
      for(k=0;k<KOL;k++){if(N.mk[r][k]!==1)continue;ima=true;q=N.m[r][k];if(!q||q.v!=='k'||q.spava){pun=false;break;}}
      if(pun&&ima)niz.push(r);
    }
    return niz;
  }
  function puniStubici(){
    var niz=[],r,k,pun;
    for(k=0;k<KOL;k++){pun=true;for(r=0;r<N.red;r++)if(!kamenNa(k,r)){pun=false;break;}if(pun)niz.push(k);}
    return niz;
  }
  function zaKost(){ // који редови баш сада постају кост
    var d=N.d,puni;
    if(N.sve)return[];
    if(d.talas&&!N.talasSad)return[];
    puni=puniRedovi();
    if(d.odozdo)return puni.indexOf(N.red-1)>=0?[N.red-1]:[];
    return puni;
  }
  function okostavanje(){
    var redovi=zaKost(),stub=N.d.stubici?puniStubici():[];
    if(!redovi.length&&!stub.length)return 0;
    N.blesak={redovi:redovi,stub:stub,t:0};
    Igre.zvuk(redovi.length+stub.length>1?'kost2':'kost');
    N.koraci.unshift(function(){ukloni(redovi,stub);N.blesak=null;N.koraci.unshift(okostavanje);return .22;});
    return .3;
  }
  function prazanRed(){var a=[];for(var k=0;k<KOL;k++)a.push(null);return a;}
  function ukloni(redovi,stub){ // пуни редови и стубићи одлазе у кост; све изнад уклоњеног реда клизне наниже
    var d=N.d,n=redovi.length+stub.length,novo=[],pomak=0,spasen=false,r,k,sred=sredinaPolja(),z=N.zv.akt,j=0,dupli=0,tekst;
    if(d.timovi)redovi.forEach(function(r){ // ред у ком су сва три тима вреди два слоја
      var tim={};N.m[r].forEach(function(q){if(q&&q.tim)tim[q.tim]=1;});
      if(tim[1]&&tim[2]&&tim[3])dupli++;
    });
    stub.forEach(function(k){
      for(r=0;r<N.red;r++){if(N.m[r][k]&&N.m[r][k].rud)spasen=true;if(redovi.indexOf(r)<0)N.m[r][k]=null;}
      N.letovi.push({vrsta:'sloj',x:xK(k),y:N.y0,w:C,h:N.red*C,t:-.07*j++,T:.55});
    });
    if(d.navise){ // у „Балончићима” све испод уклоњеног реда клизне навише
      for(r=0;r<N.red;r++){
        if(redovi.indexOf(r)>=0){
          N.letovi.push({vrsta:'sloj',x:X0,y:yR(r),w:KOL*C,h:C,t:-.07*j++,T:.55});
          if(z&&z.r>r)z.pom=(z.pom||0)-1;
          pomak++;continue;
        }
        if(pomak)N.m[r].forEach(function(q){if(q)q.dy=(q.dy||0)+pomak*C;});
        novo.push(N.m[r]);
      }
      while(novo.length<N.red)novo.push(prazanRed());
    }else{
      for(r=N.red-1;r>=0;r--){
        if(redovi.indexOf(r)>=0){
          for(k=0;k<KOL;k++)if(N.m[r][k]&&N.m[r][k].rud)spasen=true;
          N.letovi.push({vrsta:'sloj',x:X0,y:yR(r),w:KOL*C,h:C,t:-.07*j++,T:.55});
          if(d.id==='srz')N.zrnca.push({x:X0+KOL*C/2+(Math.random()-.5)*20,y:yR(r)+C/2,t:-.1*j,T:1.5,f:Math.random()*7});
          if(z&&z.r<r)z.pom=(z.pom||0)+1;
          N.klj.forEach(function(K){if(K.r<r)K.pom=(K.pom||0)+1;}); // и кључ клизне са својим редом
          pomak++;continue;
        }
        if(pomak)N.m[r].forEach(function(q){if(q)q.dy=(q.dy||0)-pomak*C;});
        novo.unshift(N.m[r]);
      }
      while(novo.length<N.red)novo.unshift(prazanRed());
    }
    N.m=novo;
    if(z&&z.pom){z.r+=z.pom;z.pom=0;}
    N.klj.forEach(function(K){if(K.pom){K.r+=K.pom;K.pom=0;}});
    n+=dupli;
    N.slojevi+=n;N.skok=.7;
    poeni+=100*n+50*n*(n-1);crtajPoene();
    tekst=n>1?(SLOJEVA[n]||n+' слојева').replace(/^./,function(z){return z.toUpperCase();}):'';
    natpis(sred[0],(redovi.length?yR(redovi[0]):sred[1])-N.niz*17,dupli?'Сва три звонца! '+tekst+'!':n>1?tekst+' одједном!':N.niz?'И још један слој!':'Кост!',(dupli?1.5:1.1)+N.niz*.15);
    if(dupli)Igre.zvuk('zvonca');
    if(N.tru)N.tru.ost=Math.min(d.truba.puta,N.tru.ost+redovi.length); // сваки слој кости даје труби нов дах
    if(d.uljez)uhvatiUljeze();
    N.niz++;
    if(spasen&&N.rud){N.rud.cel=null;N.rud.pauza=N.d.rudar.pauza;poeni+=50;crtajPoene();natpis(sred[0],sred[1]+26,'Каменчић је спасен! +50',1.4);Igre.zvuk('zvezdaTu');}
    if(N.brza)posleSlojaBrze();
  }
  function zvezdaPokrivena(){
    var z=N.zv.akt;
    if(z&&N.m[z.r]&&N.m[z.r][z.k]){
      N.zv.akt=null;N.zv.uzeto++;poeni+=100;crtajPoene();Igre.zvuk('zvezda');
      natpis(xK(z.k)+C/2,yR(z.r),'+100',.9);prsni(xK(z.k)+C/2,yR(z.r)+C/2,'#ffcc33',9);
    }
    return 0;
  }
  function napredak(){return N.sve?N.popunjeno/Math.max(1,N.ukupno):N.slojevi/Math.max(1,N.cilj);}
  function zvezde(){ // звездица се појави на празном окцу и чека неколико потеза да је комад покрије; три су у нивоу, свака у свом делу посла
    var z=N.zv,pokriva,kand=[],r,k,i;
    if(z.akt){if(--z.akt.ost<=0)z.akt=null;return;}
    if(z.bilo>=3||napredak()<z.bilo/3-.001)return;
    pokriva={};
    N.ponuda.forEach(function(p){
      if(!p||p.alat)return;
      var r0=p.r,n=OKRETI[p.o].length,i,r,k;
      for(i=0;i<n;i++){p.r=i;for(r=0;r<N.red;r++)for(k=0;k<KOL;k++)if(staje(p,k,r))krajnje(p,k,r).forEach(function(q){pokriva[q[1]*KOL+q[0]]=1;});}
      p.r=r0;
    });
    for(r=0;r<N.red;r++)for(k=0;k<KOL;k++){
      if(!pokriva[r*KOL+k]||(N.d.ogledalo&&k>=KOL/2))continue;
      i=N.d.navise?-1:1; // с које стране се наслања
      kand.push({k:k,r:r,v:(i<0?N.red-1-r:r)*2+(kamenNa(k,r+i)||r===(i<0?0:N.red-1)?2:0)+(kamenNa(k-1,r)?1:0)+(kamenNa(k+1,r)?1:0)+Math.random()*3});
    }
    if(!kand.length)return;
    kand.sort(function(a,b){return b.v-a.v;});
    k=kand[slucajno(Math.min(5,kand.length))];
    z.akt={k:k.k,r:k.r,ost:ZV_CEKA,t:0};z.bilo++;Igre.zvuk('zvezdaTu');
  }
  function prebroj(){var n=0,r,k;for(r=0;r<N.red;r++)for(k=0;k<KOL;k++)if(N.mk[r][k]===1&&N.m[r][k])n++;N.popunjeno=n;}
  function pobeda(){prebroj();return N.sve?N.popunjeno>=N.ukupno:N.slojevi>=N.cilj;}
  function krajPoteza(){
    N.niz=0;
    if(pobeda()){gotovo();return 0;}
    dopuni();
    zvezde();
    return odglavi();
  }
  function odglavi(){ // ако ниједан комад из понуде не може да стане
    var i,sred=sredinaPolja();
    if(nekiStaje())return 0;
    if(N.d.talas&&puniRedovi().length){N.tal.za=1;N.koraci.push(talasKorak,odglavi);return 0;} // талас наиђе раније
    if(!N.d.milost){izgubiSrce('Нема места ни за један комад!');if(srca<=0)return 0;}
    if(!imaPraznih()&&!mrvica()){ocisti(3);natpis(sred[0],sred[1],'Мрежа се препунила!',1.5);}
    if(N.d.salter)N.ponuda[0]=noviKomad(true);
    else{
      for(i=0;i<3;i++)N.ponuda[i]=null;
      for(i=0;i<3;i++)N.ponuda[i]=noviKomad(true);
    }
    Igre.zvuk('okreni');
    return .3;
  }
  function ocisti(n){ // каменчићи из горњих n редова се распу
    for(var r=0;r<n&&r<N.red;r++)for(var k=0;k<KOL;k++)if(N.m[r][k]){prsni(xK(k)+C/2,yR(r)+C/2,'#fff',3);N.m[r][k]=null;}
  }
  function izgubiSrce(tekst){
    var sred=sredinaPolja();
    srca--;crtajStanje();Igre.zvuk('jao');N.lice='osam';N.liceT=1.3;
    natpis(sred[0],sred[1],tekst,1.7);
    if(srca<=0){N.stanje='kraj';N.st=0;N.koraci=[];N.vuce=null;}
  }
  function gotovo(){
    N.stanje='gotovo';N.st=0;N.vuce=null;N.skok=1.2;Igre.zvuk('predaja');
    if(N.slk)natpis(sredinaPolja()[0],N.y0+C*1.2,'Слика је готова!',2.6);
  }

  /* ---------- оно што је у појединим нивоима ново ---------- */
  function isporukaKorak(){ // Ига довезе нов слој: све на мрежи оде један ред навише
    var I=N.isp,V=N.vat,dv=N.d.vatra;
    if(V&&--V.ost<=0){V.f=V.f==='tinja'?'bukti':'tinja';V.ost=dv[V.f][1];V.t=0;I.za=Math.min(I.za,dv[V.f][0]+1);Igre.zvuk(V.f==='bukti'?'vatra':'sumrak');
      natpis(sredinaPolja()[0],N.y0+C*2.4,V.f==='bukti'?'Ватра је букнула!':'Ватра опет тиња',1.6);}
    if(--I.za>0)return 0;
    return isporuci();
  }
  function isporuci(){
    var I=N.isp,d=N.d,red=prazanRed(),sirine=d.isporuka.rupe[slucajno(d.isporuka.rupe.length)],zauzeto,k,i,pok,p,ok,z=N.zv.akt,cekaj=.4;
    for(k=0,i=0;k<KOL;k++)if(N.m[0][k])i++;
    if(i>=PREPUNO&&!d.isporuka.blago){ // гомила је стигла до врха: мрежа се препунила
      izgubiSrce('Мрежа се препунила!');if(srca<=0)return 0;
      ocisti(N.red-2);cekaj=.9; // остану само два доња реда, па се креће скоро испочетка
    }else if(i){ocisti(1);natpis(sredinaPolja()[0],N.y0+C,'Горе више нема места!',1.5);Igre.zvuk('tup');cekaj=.7;} // понеки каменчић на врху само испадне

    for(k=0;k<KOL;k++)red[k]={v:'k',b:d.isporuka.boja||'ig',dy:C};
    zauzeto={};
    sirine.forEach(function(w){
      for(pok=0;pok<30;pok++){
        p=slucajno(KOL-w+1);ok=true;
        for(i=p-1;i<=p+w;i++)if(zauzeto[i])ok=false;
        if(ok){for(i=p;i<p+w;i++){zauzeto[i]=1;red[i]=null;}break;}
      }
    });
    N.m.shift();
    N.m.forEach(function(r){r.forEach(function(q){if(q)q.dy=(q.dy||0)+C;});});
    N.m.push(red);
    if(z){z.r--;if(z.r<0)N.zv.akt=null;}
    I.za=N.vat?d.vatra[N.vat.f][0]:d.isporuka.na;I.t=0;
    Igre.zvuk('stize');
    return cekaj;
  }
  function talasKorak(){ // Рампаџија дигне рампу и наиђе талас раста: сви пуни редови постају кост
    var T=N.tal;
    if(--T.za>0)return 0;
    T.za=N.d.talas.na;T.t=0;N.talasSad=true;Igre.zvuk('talas');
    N.koraci.unshift(okostavanje,function(){N.talasSad=false;return 0;});
    return .6;
  }
  function gdeJe(cel){for(var r=0;r<N.red;r++)for(var k=0;k<KOL;k++)if(N.m[r][k]===cel)return[k,r];return null;}
  function rudarKorak(){ // Рудар обележи каменчић, па га после неколико комада састругне
    var R=N.rud,kand=[],bolji=[],r,k,n,g;
    if(R.cel){
      g=gdeJe(R.cel);
      if(!g){R.cel=null;R.pauza=N.d.rudar.pauza;return 0;}
      if(--R.cel.rud>0)return 0;
      N.m[g[1]][g[0]]=null;R.cel=null;R.pauza=N.d.rudar.pauza;R.t=0;
      Igre.zvuk('krc');prsni(xK(g[0])+C/2,yR(g[1])+C/2,'#f1eee6',9);natpis(xK(g[0])+C/2,yR(g[1]),'Рудар га је узео',1.1);
      return .35;
    }
    if(--R.pauza>0)return 0;
    for(r=0;r<N.red;r++){
      n=0;for(k=0;k<KOL;k++)if(kamenNa(k,r))n++;
      for(k=0;k<KOL;k++)if(kamenNa(k,r)){kand.push(N.m[r][k]);if(n>=KOL/2&&n<KOL)bolji.push(N.m[r][k]);}
    }
    if(bolji.length)kand=bolji; // најрадије из реда који је бар допола пун: такав каменчић може да се спасе
    if(!kand.length){R.pauza=1;return 0;}
    R.cel=kand[slucajno(kand.length)];R.cel.rud=N.d.rudar.za;R.t=0;Igre.zvuk('krc');
    return .25;
  }
  function satKorak(){ // сваки комад помери сунце; кад зађе, пада ноћ
    if(N.slojevi>=N.cilj)return 0;
    if(--N.sat>0)return 0;
    izgubiSrce('Пала је ноћ!');N.nocT=1.5;
    if(srca>0){N.sat=9;N.sat0=9;Igre.zvuk('dan');}
    return 1.2;
  }

  // Јутро на Скелама: каменчићи уз нови комад се пробуде, а за њима редом и успавани до њих.
  function budiOko(cel){
    var red=[],n=0,i,q;
    function dodaj(k,r,korak){susedi(k,r).forEach(function(s){red.push([s[0],s[1],korak]);});}
    cel.forEach(function(c){dodaj(c[0],c[1],0);});
    for(i=0;i<red.length;i++){
      q=kamenNa(red[i][0],red[i][1]);
      if(!q||!q.spava)continue;
      q.spava=false;q.bud=-.05-.12*red[i][2];n++;
      dodaj(red[i][0],red[i][1],red[i][2]+1);
    }
    if(n){poeni+=n*10;crtajPoene();Igre.zvuk('budi');}
    return n;
  }
  function spavaci(){var n=0;N.m.forEach(function(red){red.forEach(function(q){if(q&&q.spava)n++;});});return n;}
  function budniKorak(){ // успавани којима више нико не може да приђе пробуде се сами; кад су сви будни, јутро је стигло
    var B=N.bud,n=0,vidjeno={},red,slob,r,k,i,q,sred=sredinaPolja();
    function gledaj(s){
      var x=kamenNa(s[0],s[1]);
      if(slobodno(s[0],s[1]))slob=true;
      else if(x&&x.spava&&!vidjeno[s[1]*KOL+s[0]]){vidjeno[s[1]*KOL+s[0]]=1;red.push(s);}
    }
    for(r=0;r<N.red;r++)for(k=0;k<KOL;k++){
      q=N.m[r][k];if(!q||!q.spava||vidjeno[r*KOL+k])continue;
      red=[[k,r]];vidjeno[r*KOL+k]=1;slob=false;
      for(i=0;i<red.length;i++)susedi(red[i][0],red[i][1]).forEach(gledaj);
      if(!slob){red.forEach(function(s){var c=N.m[s[1]][s[0]];c.spava=false;c.bud=-.05;});n+=red.length;}
    }
    if(n){Igre.zvuk('budi');N.koraci.unshift(okostavanje);}
    if(!B.svi&&!spavaci()){B.svi=true;poeni+=100;crtajPoene();natpis(sred[0],sred[1]-30,'Сви су будни! +100',1.6);Igre.zvuk('zvezdaTu');}
    return n?.3:0;
  }
  // Кључар: каменчић на кључу отвори сва врата те боје.
  function otkljucaj(){
    var bilo=false,i,K,r,k,q;
    for(i=N.klj.length-1;i>=0;i--){
      K=N.klj[i];if(!N.m[K.r][K.k])continue;
      N.klj.splice(i,1);bilo=true;poeni+=50;
      for(r=0;r<N.red;r++)for(k=0;k<KOL;k++){
        q=N.m[r][k];
        if(q&&q.v==='v'&&q.c===K.c){N.m[r][k]=null;N.letovi.push({vrsta:'vrata',x:xK(k),y:yR(r),c:K.c,t:0,T:.5});prsni(xK(k)+C/2,yR(r)+C/2,VRATA[K.c][0],4);}
      }
      natpis(xK(K.k)+C/2,yR(K.r)-4,N.klj.length?'Врата су отворена!':'Сва врата су отворена!',1.5);
    }
    if(bilo){crtajPoene();Igre.zvuk('vrata');}
  }
  // Налепнице: уљез коме су све стране зазидане више не смета, а на његовом месту остане каменчић.
  function uhvatiUljeze(){
    var n=0,r,k,q,x,y;
    function prazno(s){return slobodno(s[0],s[1]);}
    for(r=0;r<N.red;r++)for(k=0;k<KOL;k++){
      q=N.m[r][k];
      if(!q||q.v!=='u'||susedi(k,r).some(prazno))continue;
      x=xK(k)+C/2;y=yR(r)+C/2;
      N.m[r][k]={v:'k',b:'ul',nov:0};n++;N.ulj.uhv++;poeni+=50;
      N.letovi.push({vrsta:'gutac',x:x,y:y,t:0,T:.7});prsni(x,y,'#7fc24a',8);natpis(x,y-C*.4,'Ухваћен! +50',1.2);
    }
    if(n){crtajPoene();Igre.zvuk('nalepi');}
    return n;
  }
  function uljeziKorak(){return uhvatiUljeze()?.45:0;}
  function uljezNovi(){ // после неколико комада на мрежу залута нов уљез, најрадије тик уз каменчиће
    var U=N.ulj,d=N.d.uljez,n=0,kand=[],bolji=[],r,k,sl,kam,z=N.zv.akt;
    function broj(s){if(slobodno(s[0],s[1]))sl++;else if(kamenNa(s[0],s[1]))kam++;}
    if(--U.za>0)return 0;
    N.m.forEach(function(red){red.forEach(function(q){if(q&&q.v==='u')n++;});});
    if(n>=d.najvise||N.slojevi>=N.cilj){U.za=1;return 0;}
    for(r=0;r<N.red;r++)for(k=0;k<KOL;k++){
      if(!slobodno(k,r)||(z&&z.k===k&&z.r===r))continue;
      sl=0;kam=0;susedi(k,r).forEach(broj);
      if(!sl)continue;
      kand.push([k,r]);if(sl>=2&&kam)bolji.push([k,r]);
    }
    if(bolji.length)kand=bolji;
    if(!kand.length){U.za=1;return 0;}
    k=kand[slucajno(kand.length)];
    N.m[k[1]][k[0]]={v:'u',f:Math.random()*7,nov:0};U.za=d.na;
    Igre.zvuk('uljez');natpis(xK(k[0])+C/2,yR(k[1])-2,'Уљез!',1.1);
    return .35;
  }
  // Узбуна: кад каменчићи пређу црту, зазвони узбуна и Адреналин донесе муњу.
  function vrhGomile(){for(var r=0;r<N.red;r++)for(var k=0;k<KOL;k++)if(N.m[r][k])return r;return N.red;} // највиши ред у ком нешто стоји
  function uzbunaKorak(){
    var U=N.uzb,opasno=vrhGomile()<N.d.munja.crta,i,sred=sredinaPolja();
    if(opasno&&!U.akt){U.akt=true;U.t=0;Igre.zvuk('uzbuna');natpis(sred[0],N.y0+C*1.7,'Узбуна!',1.5);}
    else if(!opasno&&U.akt){U.akt=false;natpis(sred[0],N.y0+C*1.7,'Узбуна је прошла',1.3);}
    if(U.akt&&!N.ponuda.some(function(p){return p&&p.alat==='munja';}))
      for(i=0;i<3;i++)if(!N.ponuda[i]){N.ponuda[i]={o:'a1',r:0,alat:'munja',t:0};break;}
    return 0;
  }
  // Точкић: цела мрежа направи четврт круга удесно, па стубић постане ред.
  function tocakKorak(){
    var T=N.toc,n=N.red,novo=[],r,k,z=N.zv.akt;
    if(--T.za>0)return 0;
    T.za=N.d.tocak.na;T.t=0;T.krug++;
    for(r=0;r<n;r++){novo.push([]);for(k=0;k<n;k++){novo[r].push(N.m[n-1-k][r]);if(novo[r][k])novo[r][k].dy=0;}}
    N.m=novo;
    if(z){r=z.k;z.k=n-1-z.r;z.r=r;}
    if(tast&&N.ponuda[N.sel])N.kur=pocetakKursora();
    Igre.zvuk('tocak');
    N.koraci.unshift(okostavanje);
    return .7;
  }
  // Труба: Трубач позове три различита комада која баш сада најбоље стају.
  function ocenaMesta(p,k0,r0){ // највише вреди ред који постане пун, па окца која налегну на каменчиће и на руб
    var cel=krajnje(p,k0,r0),o=0,redovi={},r,k,n;
    function nase(k,r){return cel.some(function(q){return q[0]===k&&q[1]===r;});}
    cel.forEach(function(q){
      redovi[q[1]]=1;
      susedi(q[0],q[1]).forEach(function(s){
        if(nase(s[0],s[1]))return;
        if(s[0]<0||s[0]>=KOL||s[1]>=N.red||(s[1]>=0&&(N.mk[s[1]][s[0]]!==1||N.m[s[1]][s[0]])))o+=2;
      });
    });
    for(r in redovi){r=+r;n=0;for(k=0;k<KOL;k++)if(N.mk[r][k]!==1||N.m[r][k]||nase(k,r))n++;o+=n===KOL?60:n;}
    return o;
  }
  function pozvani(){
    var niz=[];
    Object.keys(N.d.komadi).forEach(function(id){
      var p={o:id,r:0,t:0},naj=null,j,r,k,o;
      for(j=0;j<OKRETI[id].length;j++){p.r=j;
        for(r=0;r<N.red;r++)for(k=0;k<KOL;k++)if(staje(p,k,r)){o=ocenaMesta(p,k,r)+OBLICI[id].length*2+Math.random()*3;if(!naj||o>naj.o)naj={o:o,okret:j};}}
      if(naj)niz.push({o:id,r:naj.okret,t:0,v:naj.o});
    });
    niz.sort(function(a,b){return b.v-a.v;});
    return niz.slice(0,3);
  }
  function zatrubi(){
    var T=N.tru,nov,i;
    if(!T||!slobodanPotez())return;
    if(T.ost<=0){Igre.zvuk('tup');natpis(KX-30,426,'Труба хвата дах',1.2);return;}
    nov=pozvani();
    if(!nov.length){Igre.zvuk('tup');return;}
    T.ost--;T.t=0;Igre.zvuk('truba');N.vuce=null;
    for(i=0;i<3;i++)N.ponuda[i]=nov[i]||noviKomad(true);
    if(tast){N.sel=0;N.kur=pocetakKursora();}
  }

  /* ---------- брза игра ---------- */
  function brzinaPada(){return Math.max(PAD_MIN,PAD0*Math.pow(PAD_K,N.takt-1));}
  function noviPad(){
    var p=N.sled||{o:izTezina(N.d.komadi),r:0},m;
    N.sled={o:izTezina(N.d.komadi),r:0};
    m=mere(celije(p));p.k=Math.floor((KOL-m[0])/2);p.red=0;p.vis=-C*.6;p.zak=0;p.pom=0;
    N.pad=p;N.padT=0;N.mek=false;N.drzi={};
    if(!staje(p,p.k,p.red)){N.pad=null;prepunjeno();}
  }
  function prepunjeno(){
    izgubiSrce('Мрежа се препунила!');
    if(srca<=0)return;
    ocisti(N.red);N.zv.akt=null;N.novT=1.1;
  }
  function pomeri(dk){
    var p=N.pad;if(!p||!slobodanPotez())return false;
    if(!staje(p,p.k+dk,p.red))return false;
    p.k+=dk;p.vx=(p.vx||0)-dk*C;if(p.pom<10){p.zak=0;p.pom++;}Igre.zvuk('hop');return true;
  }
  function okreniPad(){
    var p=N.pad,n,r0,i,pom=[[0,0],[-1,0],[1,0],[0,-1],[-2,0],[2,0]];
    if(!p||!slobodanPotez())return;
    n=OKRETI[p.o].length;if(n<2)return;
    r0=p.r;p.r=(p.r+1)%n;
    for(i=0;i<pom.length;i++)if(staje(p,p.k+pom[i][0],p.red+pom[i][1])){p.k+=pom[i][0];p.red+=pom[i][1];if(p.pom<10){p.zak=0;p.pom++;}Igre.zvuk('okreni');return;}
    p.r=r0;
  }
  function baci(){ // комад одмах падне докле може
    var p=N.pad,n=0;if(!p||!slobodanPotez())return;
    while(staje(p,p.k,p.red+1)){p.red++;n++;}
    p.vis-=n*C;poeni+=n*2;zakljucaj();
  }
  function zakljucaj(){
    var p=N.pad,cel=celije(p),j;
    for(j=0;j<cel.length;j++)N.m[p.red+cel[j][1]][p.k+cel[j][0]]={v:'k',b:p.o,nov:0,dy:Math.max(p.vis,-C*1.5)};
    N.pad=null;N.potez++;poeni+=cel.length*5;crtajPoene();Igre.zvuk('kamen');
    N.koraci.push(zvezdaPokrivena,okostavanje,function(){N.niz=0;zvezdeBrze();N.novT=.1;return 0;});
  }
  function posleSlojaBrze(){
    var t=1+Math.floor(N.slojevi/TAKT_NA),z=Igre.zitelj(N.d.zitelj),sred=sredinaPolja();
    if(t>N.takt){N.takt=t;Igre.zvuk('bubanj');natpis(sred[0],sred[1]+28,'Бубањ удара брже!',1.5);}
    if(N.slojevi>=PUMPA_NA&&z&&!Igre.poznat(z)){Igre.upoznao(z);N.novZitelj=true;natpis(sred[0],sred[1]+54,'Велика пумпа је у албуму!',2.2);Igre.zvuk('predaja');}
    if(N.slojevi>P.brzaSl){P.brzaSl=N.slojevi;Igre.sacuvaj();}
  }
  function zvezdeBrze(){ // звездица се појави на врху наслаганих каменчића и чека неколико комада
    var z=N.zv,kand=[],k,r;
    if(z.akt){if(--z.akt.ost<=0)z.akt=null;return;}
    if(N.slojevi<N.zvPrag)return;
    for(k=0;k<KOL;k++){r=0;while(r<N.red&&!N.m[r][k])r++;if(r-1>=4)kand.push({k:k,r:r-1});}
    if(!kand.length)return;
    k=kand[slucajno(kand.length)];z.akt={k:k.k,r:k.r,ost:6,t:0};z.bilo++;N.zvPrag=N.slojevi+3;Igre.zvuk('zvezdaTu');
  }
  function korakBrze(dt){
    var p=N.pad,iv,D=N.drzi,s;
    if(!p){if(!N.koraci.length&&N.cekaj<=0&&N.novT>0){N.novT-=dt;if(N.novT<=0)noviPad();}return;}
    for(s in D)if(D[s]){D[s].t-=dt;if(D[s].t<=0){D[s].t=.085;pomeri(s==='levo'?-1:1);}} // тастер или стрелица која се држи
    N.padT+=dt;iv=N.mek?.04:brzinaPada();
    if(staje(p,p.k,p.red+1)){
      p.zak=0;
      while(N.padT>=iv){N.padT-=iv;if(!staje(p,p.k,p.red+1))break;p.red++;p.vis-=C;if(N.mek)poeni++;}
    }else{
      N.padT=0;p.zak+=dt;
      if(p.zak>=(N.mek?.12:.5))zakljucaj();
    }
  }

  /* ---------- један корак игре ---------- */
  function animacije(dt){ // оно што се помера и док се не игра
    var i,q,r,k,b;
    for(r=0;r<N.red;r++)for(k=0;k<KOL;k++){
      q=N.m[r][k];if(!q)continue;
      if(q.dy){b=dt*(N.d.perle||N.d.navise?KLIZ2:KLIZ);q.dy=Math.abs(q.dy)<=b?0:q.dy-Math.sign(q.dy)*b;}
      if(q.nov!==undefined&&q.nov<1)q.nov=Math.min(1,q.nov+dt*5);
      if(q.bud!==undefined&&q.bud<1){b=q.bud;q.bud=Math.min(1,b+dt*(b<0?1:.7));if(b<0&&q.bud>=0){q.nov=0;prsni(xK(k)+C/2,yR(r)+C/2,'#ffd84a',5);}} // каменчић се буди
    }
    for(i=0;i<3;i++){q=N.ponuda[i];if(q){if(q.t<1)q.t=Math.min(1,q.t+dt*6);if(q.okT!==undefined&&q.okT<1)q.okT=Math.min(1,q.okT+dt*7);
      if(q.px){b=dt*520;q.px=Math.abs(q.px)<=b?0:q.px-Math.sign(q.px)*b;}if(q.drm>0)q.drm-=dt;}}
    for(i=N.natpisi.length-1;i>=0;i--){q=N.natpisi[i];q.t+=dt;if(q.t>=q.T)N.natpisi.splice(i,1);}
    for(i=N.cestice.length-1;i>=0;i--){q=N.cestice[i];q.t+=dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.vy+=160*dt;if(q.t>=q.T)N.cestice.splice(i,1);}
    for(i=N.letovi.length-1;i>=0;i--){q=N.letovi[i];q.t+=dt;if(q.t>=q.T)N.letovi.splice(i,1);}
    for(i=N.zrnca.length-1;i>=0;i--){q=N.zrnca[i];q.t+=dt;if(q.t>=q.T)N.zrnca.splice(i,1);}
    if(N.blesak)N.blesak.t+=dt;
    if(N.zv.akt)N.zv.akt.t+=dt;
    if(N.isp)N.isp.t+=dt;if(N.tal)N.tal.t+=dt;if(N.rud)N.rud.t+=dt;if(N.vat)N.vat.t+=dt;
    if(N.uzb)N.uzb.t+=dt;if(N.toc)N.toc.t+=dt;if(N.tru)N.tru.t+=dt;
    N.kula+=(N.slojevi-N.kula)*Math.min(1,dt*5);
    if(N.skok>0)N.skok-=dt;if(N.liceT>0)N.liceT-=dt;if(N.nocT>0)N.nocT-=dt;
    if(N.pad){q=N.pad;q.vis+=(0-q.vis)*Math.min(1,dt*22);if(q.vx)q.vx+=(0-q.vx)*Math.min(1,dt*26);}
  }
  function korak(dt){
    N.t+=dt;N.st+=dt;
    animacije(dt);
    if(faza!=='igra')return;
    if(N.stanje==='spremi'){
      if(N.st>.35){N.stanje='igra';N.st=0;if(N.uzb&&N.uzb.akt){N.uzb.t=0;Igre.zvuk('uzbuna');natpis(sredinaPolja()[0],N.y0+C*1.7,'Узбуна!',1.8);}} // узбуна са почетка нивоа се огласи кад игра крене
      return;
    }
    if(N.stanje==='gotovo'){if(N.st>(N.slk?3:1.4))vrh();return;} // готова слика се гледа мало дуже
    if(N.stanje==='kraj'){if(N.st>1.4)krajIgre();return;}
    if(N.cekaj>0)N.cekaj-=dt;
    while(N.cekaj<=0&&N.koraci.length&&N.stanje==='igra')N.cekaj=N.koraci.shift()()||0;
    if(N.brza&&N.stanje==='igra')korakBrze(dt);
  }

  /* ---------- цртање ---------- */
  var FONT='"Shantell Sans","Golos Text",sans-serif';
  // Боје нивоа: небо око мреже (горе и доле), две нијансе окаца мреже, нити мреже и оквир.
  var BOJE={
    plavo:{oko:['#dbe8ff','#9fb6ee'],pod:['#6f8adb','#7893e0'],nit:'#d3dfff',okvir:'#252f6b'},
    zeleno:{oko:['#eaf5cf','#b9d68a'],pod:['#79ad55','#83b660'],nit:'#e3f4c8',okvir:'#2f4d10'},
    breskva:{oko:['#ffe9cc','#f0bb86'],pod:['#e2924c','#e89c58'],nit:'#ffe6c8',okvir:'#6e3609'},
    roze:{oko:['#ffe3ea','#f1a9b8'],pod:['#de7189','#e47d94'],nit:'#ffd9e1',okvir:'#6e1a30'},
    noc:{oko:['#2f3778','#161a3e'],pod:['#3d4796','#4650a0'],nit:'#a3aef0',okvir:'#0d1030',zvezde:true},
    crveno:{oko:['#ffdfe3','#ee9fac'],pod:['#d5546b','#db6076'],nit:'#ffc9d2',okvir:'#6a1026'},
    mrak:{oko:['#20245a','#0d0f2a'],pod:['#4a55aa','#525db2'],nit:'#b3bdf5',okvir:'#080a20',zvezde:true},
    ljubicasto:{oko:['#eee2ff','#c7abee'],pod:['#9976d8','#a382df'],nit:'#e8dbff',okvir:'#40246e'},
    tirkiz:{oko:['#d8f4ef','#9bd8ce'],pod:['#48a898','#54b2a3'],nit:'#cdf3ec',okvir:'#0f4a42'},
    vatra:{oko:['#ffe2c4','#f0a274'],pod:['#dd6a3a','#e37647'],nit:'#ffd9bd',okvir:'#6e230b'},
    zuto:{oko:['#fff1bd','#efcf70'],pod:['#cf9a22','#d7a430'],nit:'#fff0b8',okvir:'#6b4a06'},
    srce:{oko:['#ffe6ee','#f6b3c6'],pod:['#e56a8a','#eb7695'],nit:'#ffdbe5',okvir:'#701a38'},
    brzo:{oko:['#e6e1ff','#aaa2ee'],pod:['#5552bd','#5f5cc7'],nit:'#c9c5ff',okvir:'#1c1a5c'},
    zora:{oko:['#fff0c9','#f6adb4'],pod:['#7c7fd0','#8689d8'],nit:'#dcdcff',okvir:'#2b2c6b'},
    perle:{oko:['#e9e6fa','#bab4e4'],pod:['#4b4a86','#55548f'],nit:'#cfcdf2',okvir:'#1f1e4d'},
    kljuc:{oko:['#dff3f7','#9fcfe0'],pod:['#3d8fb0','#4899b9'],nit:'#cdeaf5',okvir:'#0f3d52'},
    posta:{oko:['#fbefc8','#e6c88a'],pod:['#a8763e','#b2804a'],nit:'#f6e2bd',okvir:'#4d2f0c'},
    nebo:{oko:['#e6f6ff','#a9d8f5'],pod:['#5aa7dc','#66b1e3'],nit:'#d6eeff',okvir:'#134a78'},
    oko:{oko:['#2b2f55','#15172e'],pod:['#3a3f6e','#424778'],nit:'#9aa0d8',okvir:'#0b0c1f'},
    straza:{oko:['#e3ecf7','#a9bedb'],pod:['#5673a8','#607db1'],nit:'#d5e2f7',okvir:'#1c2f57'},
    uzbuna:{oko:['#ffe0d6','#f2a08a'],pod:['#c8433a','#d04f45'],nit:'#ffd2c8',okvir:'#5e100c'},
    lima:{oko:['#f4f8cf','#d6e08a'],pod:['#9aa82e','#a4b23a'],nit:'#eef4bf',okvir:'#454d07'},
    atelje:{oko:['#f3ead6','#d9c7a0'],pod:['#e3d8bf','#eae0c9'],nit:'#c4b691',okvir:'#5e3a14'}
  };
  var VRATA=[['#f2b400','#8a5a00'],['#4f86dc','#173c7a']]; // жута и плава врата и њихови кључеви
  var KOST=['#fbf6e6','#efe6cb','#8c8266'],DRVO=['#dba865','#b27a40','#5e3a14'],NOC='#171c44';

  function zaobljen(g,x,y,w,h,r){
    g.beginPath();g.moveTo(x+r,y);g.lineTo(x+w-r,y);g.quadraticCurveTo(x+w,y,x+w,y+r);g.lineTo(x+w,y+h-r);g.quadraticCurveTo(x+w,y+h,x+w-r,y+h);
    g.lineTo(x+r,y+h);g.quadraticCurveTo(x,y+h,x,y+h-r);g.lineTo(x,y+r);g.quadraticCurveTo(x,y,x+r,y);g.closePath();
  }
  function krug2(g,x,y,r){g.beginPath();g.arc(x,y,r>0?r:0,0,7);} // полупречник мањи од нуле би бацио грешку
  function elipsa(g,x,y,rx,ry){g.beginPath();g.ellipse(x,y,rx>0?rx:0,ry>0?ry:0,0,0,7);}
  function zvezda(g,x,y,r,u){ // звезда са четири крака, као на Плавкином џепу
    g.beginPath();
    for(var i=0;i<8;i++){var a=u+i*Math.PI/4,d=i%2?r*.42:r;g[i?'lineTo':'moveTo'](x+Math.cos(a)*d,y+Math.sin(a)*d);}
    g.closePath();
  }
  function srce(g,x,y,v){
    g.beginPath();g.moveTo(x,y+v*.9);g.bezierCurveTo(x-v*1.5,y-v*.1,x-v*.9,y-v*1.2,x,y-v*.45);g.bezierCurveTo(x+v*.9,y-v*1.2,x+v*1.5,y-v*.1,x,y+v*.9);g.closePath();
  }
  function nalepnica(g,s,x,y,r){ // житељ у кругу, као налепнице у игри „Ко где живи?”
    g.save();
    krug2(g,x,y,r+3.2);g.fillStyle=NOC;g.fill();
    krug2(g,x,y,r+1.7);g.fillStyle='#fff';g.fill();
    krug2(g,x,y,r);g.fillStyle='#fdf3e3';g.fill();
    if(s&&s.complete&&s.naturalWidth){g.clip();g.drawImage(s,x-r,y-r,r*2,r*2);}
    g.restore();
  }
  function zvezdica(g,x,y,t,f){
    var r=7.6+Math.sin(t*4+f)*.8;
    g.fillStyle='rgba(255,236,150,.55)';krug2(g,x,y,r+3.8);g.fill();
    g.fillStyle='#ffcc33';g.strokeStyle='#9a6200';g.lineWidth=1.3;g.lineJoin='round';zvezda(g,x,y,r,Math.sin(t*1.7+f)*.22);g.fill();g.stroke();
    g.fillStyle='#fff6cf';zvezda(g,x-.6,y-.8,r*.36,0);g.fill();
  }
  function kamen(g,x,y,s,b){ // један бели каменчић калцијума у окцу чији је горњи леви угао (x,y), а страница s
    var q=KAM[b]||KAM.a1,u=s*.055;
    g.lineJoin='round';g.fillStyle=q[1];g.strokeStyle=NOC;g.lineWidth=Math.max(.9,s*.038);
    zaobljen(g,x+u,y+u,s-2*u,s-2*u,s*.26);g.fill();g.stroke();
    g.fillStyle=q[0];zaobljen(g,x+u+s*.035,y+u+s*.03,s-2*u-s*.07,s-2*u-s*.15,s*.22);g.fill(); // светла горња страна
    g.fillStyle='rgba(255,255,255,.9)';elipsa(g,x+s*.33,y+s*.26,s*.12,s*.06);g.fill();
    if(b==='t1'||b==='t2'||b==='t3'){ // знак тима, да се тимови разликују и без боје: круг, троугао и квадрат
      g.fillStyle='rgba(255,255,255,.88)';u=s*.13;
      if(b==='t1'){krug2(g,x+s/2,y+s*.53,u);g.fill();}
      else if(b==='t2'){g.beginPath();g.moveTo(x+s/2,y+s*.37);g.lineTo(x+s/2+u*1.25,y+s*.64);g.lineTo(x+s/2-u*1.25,y+s*.64);g.closePath();g.fill();}
      else g.fillRect(x+s/2-u,y+s*.53-u,u*2,u*2);
    }
  }
  function lice(g,x,y,s,spava,t,f){ // лице каменчића у „Јутру на Скелама”: док спава, очи су му затворене и изнад њега лебди слово z
    var a;
    g.strokeStyle=NOC;g.lineWidth=Math.max(1,s*.05);g.lineCap='round';
    if(spava){
      g.beginPath();g.arc(x+s*.34,y+s*.52,s*.085,.15*Math.PI,.85*Math.PI);g.stroke();
      g.beginPath();g.arc(x+s*.66,y+s*.52,s*.085,.15*Math.PI,.85*Math.PI);g.stroke();
      a=(t*.55+f)%1;
      g.fillStyle='rgba(23,28,68,'+(.85*Math.sin(a*Math.PI))+')';g.font='800 '+Math.round(s*.3)+'px '+FONT;g.textAlign='center';
      g.fillText('z',x+s*.76+a*s*.14,y+s*.32-a*s*.28);
    }else{
      g.fillStyle=NOC;krug2(g,x+s*.34,y+s*.5,s*.06);g.fill();krug2(g,x+s*.66,y+s*.5,s*.06);g.fill();
      g.beginPath();g.arc(x+s/2,y+s*.6,s*.13,.15*Math.PI,.85*Math.PI);g.stroke();
    }
  }
  function vrata(g,x,y,s,c){ // затворена врата: док се не отворе, ту не може да се зида
    var b=VRATA[c];
    g.lineJoin='round';g.fillStyle=b[1];g.strokeStyle=NOC;g.lineWidth=1.3;
    zaobljen(g,x+s*.08,y+s*.06,s*.84,s*.88,s*.16);g.fill();g.stroke();
    g.fillStyle=b[0];zaobljen(g,x+s*.17,y+s*.15,s*.66,s*.7,s*.1);g.fill();
    g.fillStyle=NOC;krug2(g,x+s*.5,y+s*.43,s*.085);g.fill();g.fillRect(x+s*.465,y+s*.45,s*.07,s*.2); // кључаоница
  }
  function kljuc(g,x,y,s,c){ // кључ са средином у (x,y)
    function crta(){g.beginPath();g.arc(-s*.42,0,s*.3,0,7);g.moveTo(-s*.1,0);g.lineTo(s*.74,0);g.moveTo(s*.44,0);g.lineTo(s*.44,s*.32);g.moveTo(s*.7,0);g.lineTo(s*.7,s*.32);g.stroke();}
    g.save();g.translate(x,y);g.rotate(-.5);g.lineJoin='round';g.lineCap='round';
    g.strokeStyle=NOC;g.lineWidth=s*.34;crta();
    g.strokeStyle=VRATA[c][0];g.lineWidth=s*.17;crta();
    g.restore();
  }
  function uljez(g,x,y,r,t){ // уљез: зелен, бодљикав и намрштен
    var i,a,d;
    g.lineJoin='round';g.fillStyle='#8fd14f';g.strokeStyle='#2f5d10';g.lineWidth=1.3;
    g.beginPath();
    for(i=0;i<=20;i++){a=i*Math.PI/10+Math.sin(t*2)*.12;d=r*(i%2?1.16:.84);g[i?'lineTo':'moveTo'](x+Math.cos(a)*d,y+Math.sin(a)*d);}
    g.closePath();g.fill();g.stroke();
    g.fillStyle='#fff';krug2(g,x-r*.33,y-r*.1,r*.24);g.fill();krug2(g,x+r*.33,y-r*.1,r*.24);g.fill();
    g.fillStyle=NOC;krug2(g,x-r*.28,y-r*.06,r*.11);g.fill();krug2(g,x+r*.38,y-r*.06,r*.11);g.fill();
    g.strokeStyle='#2f5d10';g.lineWidth=Math.max(1,r*.1);g.lineCap='round';
    g.beginPath();g.moveTo(x-r*.62,y-r*.5);g.lineTo(x-r*.14,y-r*.34);g.moveTo(x+r*.62,y-r*.5);g.lineTo(x+r*.14,y-r*.34);g.stroke(); // намрштене обрве
    g.beginPath();g.arc(x,y+r*.62,r*.26,1.15*Math.PI,1.85*Math.PI);g.stroke();
  }
  function ipsilon(g,x,y,r,a){ // Ипсилонка: налепница у облику слова Y
    g.save();g.translate(x,y);g.globalAlpha=a;g.lineJoin='round';g.lineCap='round';
    g.fillStyle='#fff';g.strokeStyle=NOC;g.lineWidth=1.1;krug2(g,0,0,r);g.fill();g.stroke();
    g.strokeStyle='#7a3db8';g.lineWidth=r*.34;
    g.beginPath();g.moveTo(-r*.45,-r*.5);g.lineTo(0,-r*.02);g.lineTo(r*.45,-r*.5);g.moveTo(0,-r*.02);g.lineTo(0,r*.58);g.stroke();
    g.restore();
  }
  function munja(g,x,y,s){ // муња: Адреналинов знак
    g.save();g.translate(x,y);g.scale(s,s);g.lineJoin='round';
    g.fillStyle='#ffd21e';g.strokeStyle=NOC;g.lineWidth=1.3;
    g.beginPath();g.moveTo(2.5,-11);g.lineTo(-6,1.5);g.lineTo(-.8,1.5);g.lineTo(-3,11);g.lineTo(6,-2.2);g.lineTo(.6,-2.2);g.closePath();g.fill();g.stroke();
    g.restore();
  }
  function truba(g,x,y,s,sjaji){ // Трубачева труба
    g.save();g.translate(x,y);g.scale(s,s);g.rotate(-.35);g.lineJoin='round';g.lineCap='round';
    g.fillStyle=sjaji?'#f2b400':'#b9b29a';g.strokeStyle=NOC;g.lineWidth=1.4;
    g.beginPath();g.moveTo(-13,-2.6);g.lineTo(3,-2.6);g.lineTo(13,-9);g.lineTo(13,9);g.lineTo(3,2.6);g.lineTo(-13,2.6);g.closePath();g.fill();g.stroke(); // цев и левак
    g.fillRect(-16.4,-4,3.4,8);g.strokeRect(-16.4,-4,3.4,8); // усник
    [-7,-2.5,2].forEach(function(px){g.fillRect(px-1.3,-7.4,2.6,4.8);g.strokeRect(px-1.3,-7.4,2.6,4.8);}); // вентили
    g.restore();
  }
  function tockic(g,x,y,r,u){ // точкић са четири ручке; једна је црвена, да се види окрет
    var i;
    g.save();g.translate(x,y);g.rotate(u);g.lineCap='round';
    for(i=0;i<4;i++){g.rotate(Math.PI/2);g.strokeStyle=NOC;g.lineWidth=r*.32;g.beginPath();g.moveTo(0,0);g.lineTo(0,-r*1.12);g.stroke();
      g.strokeStyle='#c9d1e8';g.lineWidth=r*.14;g.beginPath();g.moveTo(0,0);g.lineTo(0,-r*1.12);g.stroke();}
    g.strokeStyle=NOC;g.lineWidth=r*.44;krug2(g,0,0,r*.74);g.stroke();
    g.strokeStyle='#c9d1e8';g.lineWidth=r*.24;krug2(g,0,0,r*.74);g.stroke();
    g.fillStyle='#e0455a';g.strokeStyle=NOC;g.lineWidth=1;krug2(g,0,-r*1.12,r*.22);g.fill();g.stroke();
    g.fillStyle=NOC;krug2(g,0,0,r*.24);g.fill();
    g.restore();
  }
  function okretnica(g,x,y,r,a){ // кружна стрелица удесно: мрежа ће се окренути
    var b=a+Math.PI*1.4,ex=x+Math.cos(b)*r,ey=y+Math.sin(b)*r,tx=-Math.sin(b),ty=Math.cos(b),v=Math.max(3.5,r*.42);
    g.beginPath();g.arc(x,y,r,a,b);g.stroke();
    g.beginPath();g.moveTo(ex+tx*v*1.2,ey+ty*v*1.2);g.lineTo(ex+Math.cos(b)*v,ey+Math.sin(b)*v);g.lineTo(ex-Math.cos(b)*v,ey-Math.sin(b)*v);g.closePath();g.fill();
  }
  function mrva(g,x,y,s,f){ // мрвица: док је на мрежи, ред не може да постане кост
    g.lineJoin='round';g.fillStyle='#c98a4e';g.strokeStyle='#5e3210';g.lineWidth=1.2;
    g.beginPath();g.moveTo(x+s*.24,y+s*.62);g.lineTo(x+s*.3,y+s*.36);g.lineTo(x+s*.52,y+s*.26);g.lineTo(x+s*.74,y+s*.4);g.lineTo(x+s*.78,y+s*.64);g.lineTo(x+s*.56,y+s*.78);g.lineTo(x+s*.36,y+s*.74);g.closePath();g.fill();g.stroke();
    g.fillStyle='#8a5526';krug2(g,x+s*.45,y+s*.46,s*.035);g.fill();krug2(g,x+s*.6,y+s*.58,s*.03);g.fill();krug2(g,x+s*.42,y+s*.63,s*.025);g.fill();
    g.fillStyle='#e3b077';krug2(g,x+s*.2,y+s*.3,s*.045);g.fill();krug2(g,x+s*.82,y+s*.26,s*.035);g.fill();
  }
  function gutac(g,x,y,r,t,jede){ // Гутач: велики, бео и мек
    var i,a,d;
    g.lineJoin='round';g.fillStyle='#fff';g.strokeStyle=NOC;g.lineWidth=1.3;
    g.beginPath();
    for(i=0;i<=16;i++){a=i*Math.PI/8;d=r*(1+.07*Math.sin(a*3+t*3)+.05*Math.sin(a*5-t*2));g[i?'lineTo':'moveTo'](x+Math.cos(a)*d,y+Math.sin(a)*d*.94);}
    g.closePath();g.fill();g.stroke();
    g.fillStyle='rgba(120,150,230,.25)';elipsa(g,x+r*.3,y+r*.35,r*.42,r*.28);g.fill();
    g.fillStyle=NOC;krug2(g,x-r*.33,y-r*.16,r*.1);g.fill();krug2(g,x+r*.33,y-r*.16,r*.1);g.fill();
    if(jede){g.fillStyle='#7a1028';elipsa(g,x,y+r*.3,r*.3,r*.26);g.fill();}
    else{g.strokeStyle=NOC;g.lineWidth=1.2;g.lineCap='round';g.beginPath();g.arc(x,y+r*.12,r*.3,.2*Math.PI,.8*Math.PI);g.stroke();}
    g.fillStyle='rgba(255,140,150,.5)';krug2(g,x-r*.56,y+r*.12,r*.11);g.fill();krug2(g,x+r*.56,y+r*.12,r*.11);g.fill();
  }
  function plamen(g,x,y,s,t){ // пламен Тирове ватре
    var v=Math.sin(t*11)*1.2;
    g.save();g.translate(x,y);g.scale(s,s);g.lineJoin='round';
    g.fillStyle='#ff8a1e';g.strokeStyle='#8a2f00';g.lineWidth=1.2;
    g.beginPath();g.moveTo(0,-9.5-v);g.bezierCurveTo(6.5,-3,8,2,5,6.2);g.quadraticCurveTo(0,10,-5,6.2);g.bezierCurveTo(-8,2,-4.6,-1,-3.4,-4.6);g.quadraticCurveTo(-1.2,-2.6,0,-9.5-v);g.closePath();g.fill();g.stroke();
    g.fillStyle='#ffe27a';g.beginPath();g.ellipse(0,3.3,2.4,3.6+v*.3,0,0,7);g.fill();
    g.restore();
  }
  function koska(g,x,y,s){ // мала кост: знак за слојеве
    g.save();g.translate(x,y);g.rotate(-.5);g.scale(s,s);g.lineJoin='round';
    g.fillStyle=KOST[0];g.strokeStyle=KOST[2];g.lineWidth=1.2;
    g.beginPath();g.moveTo(-5,-1.7);g.lineTo(5,-1.7);g.arc(6.6,-2.6,2.5,2.3,5.9);g.arc(6.6,2.6,2.5,.4,4);g.lineTo(-5,1.7);g.arc(-6.6,2.6,2.5,5.4,2.8);g.arc(-6.6,-2.6,2.5,3.5,.9);g.closePath();g.fill();g.stroke();
    g.restore();
  }
  function crtajKomad(g,p,cx,cy,s,okret){ // цео комад, са средином у (cx,cy) и каменчићима странице s
    var cel=celije(p),m=mere(cel),x0=cx-m[0]*s/2,y0=cy-m[1]*s/2;
    if(p.alat==='munja'){munja(g,cx,cy,s/11);return;}
    if(p.alat){gutac(g,cx,cy,s*.62,N.t,false);return;}
    if(okret){g.save();g.translate(cx,cy);g.rotate(okret);g.translate(-cx,-cy);}
    cel.forEach(function(q,j){kamen(g,x0+q[0]*s,y0+q[1]*s,s,N.d.ogledalo?P.lik==='plavka'?'pl':'mr':p.c?'t'+p.c:N.d.perle?'p'+(1+(j+(p.sem||0))%5):p.o);});
    if(okret)g.restore();
  }

  function crtajPozadinu(){
    var p=pozadina=pozadina&&pozadina.width===platno.width?pozadina:document.createElement('canvas');
    p.width=platno.width;p.height=platno.height;
    var g=p.getContext('2d'),B=BOJE[N.d.boje]||BOJE.plavo,gr,r,k,i,x,y,kv=N.brza?196:KVRH;
    g.setTransform(raz,0,0,raz,0,0);
    gr=g.createLinearGradient(0,0,0,H);gr.addColorStop(0,B.oko[0]);gr.addColorStop(1,B.oko[1]);g.fillStyle=gr;g.fillRect(0,0,W,H);
    if(B.zvezde)for(i=0;i<46;i++){x=(i*97.3+13)%W;y=(i*57.7+i*i*3.1)%H;g.fillStyle='rgba(255,255,255,'+(.25+(i%5)*.12)+')';krug2(g,x,y,.6+(i%3)*.4);g.fill();}
    // скеле око кости: два стуба, пречке и подијум на врху, где чека житељ нивоа
    g.lineJoin='round';g.lineCap='round';
    g.fillStyle='rgba(23,28,68,.16)';elipsa(g,KX,KDNO+7,31,5);g.fill();
    g.strokeStyle=DRVO[2];g.lineWidth=5.6;
    [KX-25,KX+25].forEach(function(px){g.beginPath();g.moveTo(px,kv-34);g.lineTo(px,KDNO+4);g.stroke();});
    g.strokeStyle=DRVO[0];g.lineWidth=3.4;
    [KX-25,KX+25].forEach(function(px){g.beginPath();g.moveTo(px,kv-34);g.lineTo(px,KDNO+4);g.stroke();});
    for(y=KDNO-34,i=0;y>kv-20;y-=58,i++){
      g.strokeStyle=DRVO[2];g.lineWidth=4.6;g.beginPath();g.moveTo(KX-25,y);g.lineTo(KX+25,y+(i%2?-22:22));g.stroke();
      g.strokeStyle=DRVO[1];g.lineWidth=2.6;g.beginPath();g.moveTo(KX-25,y);g.lineTo(KX+25,y+(i%2?-22:22));g.stroke();
    }
    g.fillStyle=DRVO[0];g.strokeStyle=DRVO[2];g.lineWidth=1.4;zaobljen(g,KX-31,kv-38,62,7,2.5);g.fill();g.stroke();
    zaobljen(g,KX-31,KDNO+1,62,7,2.5);g.fill();g.stroke();
    // мрежа: оквир око свих окаца, па окца и нити
    g.fillStyle=B.okvir;
    for(r=0;r<N.red;r++)for(k=0;k<KOL;k++)if(N.mk[r][k]){zaobljen(g,xK(k)-3.5,yR(r)-3.5,C+7,C+7,7);g.fill();}
    for(r=0;r<N.red;r++)for(k=0;k<KOL;k++){
      if(N.mk[r][k]===1){g.fillStyle=B.pod[(k+r)%2];g.fillRect(xK(k)-.3,yR(r)-.3,C+.6,C+.6);}
      else if(N.mk[r][k]===2){g.fillStyle=k%2?'#b9304a':'#c23a54';g.fillRect(xK(k)-.3,yR(r)-.3,C+.6,C+.6);}
    }
    g.strokeStyle=B.nit;g.lineWidth=1.3;g.globalAlpha=.62;
    for(r=0;r<N.red;r++)for(k=0;k<KOL;k++)if(N.mk[r][k]===1){zaobljen(g,xK(k)+2.6,yR(r)+2.6,C-5.2,C-5.2,7);g.stroke();}
    g.globalAlpha=.8;g.fillStyle=B.nit;
    for(r=0;r<=N.red;r++)for(k=0;k<=KOL;k++){ // чворови мреже: тамо где се састају бар два окца
      i=0;[[k-1,r-1],[k,r-1],[k-1,r],[k,r]].forEach(function(q){if(N.mk[q[1]]&&N.mk[q[1]][q[0]]===1)i++;});
      if(i>=2){krug2(g,xK(k),yR(r),1.9);g.fill();}
    }
    g.globalAlpha=1;
    if(N.isp){ // највиши ред је граница: каменчић који је на њему кад стигне нов слој више нема куда
      g.fillStyle='rgba(224,69,90,.3)';g.fillRect(X0,N.y0,KOL*C,C);
      g.strokeStyle='#e0455a';g.lineWidth=2.4;g.setLineDash([7,5]);g.beginPath();g.moveTo(X0,N.y0+C);g.lineTo(X0+KOL*C,N.y0+C);g.stroke();g.setLineDash([]);
    }
    if(N.d.munja){ // жута црта: кад је каменчићи пређу, зазвони узбуна
      y=N.y0+N.d.munja.crta*C;g.strokeStyle='#ffd21e';g.lineWidth=2.6;g.setLineDash([8,5]);g.beginPath();g.moveTo(X0,y);g.lineTo(X0+KOL*C,y);g.stroke();g.setLineDash([]);
    }
    if(N.d.stubici){g.strokeStyle='rgba(255,255,255,.5)';g.lineWidth=2.2;g.setLineDash([2,5]);for(k=1;k<KOL;k++){g.beginPath();g.moveTo(xK(k),N.y0+2);g.lineTo(xK(k),N.y0+N.red*C-2);g.stroke();}g.setLineDash([]);}
    if(N.d.odozdo){g.fillStyle=KOST[0];g.strokeStyle=KOST[2];g.lineWidth=1.2;for(k=0;k<KOL;k++){g.beginPath();g.moveTo(xK(k)+C/2-5,N.y0+N.red*C+5);g.lineTo(xK(k)+C/2+5,N.y0+N.red*C+5);g.lineTo(xK(k)+C/2,N.y0+N.red*C+10.5);g.closePath();g.fill();g.stroke();}}
    if(N.y0>Y0+40){ // ниска мрежа: изнад ње је табла градилишта
      x=X0+KOL*C/2;y=(Y0+N.y0)/2-4;
      g.strokeStyle=DRVO[2];g.lineWidth=6;g.beginPath();g.moveTo(x-62,y);g.lineTo(x-62,N.y0-4);g.moveTo(x+62,y);g.lineTo(x+62,N.y0-4);g.stroke();
      g.strokeStyle=DRVO[1];g.lineWidth=3.4;g.beginPath();g.moveTo(x-62,y);g.lineTo(x-62,N.y0-4);g.moveTo(x+62,y);g.lineTo(x+62,N.y0-4);g.stroke();
      g.fillStyle=DRVO[2];zaobljen(g,x-92,y-21,184,40,8);g.fill();g.fillStyle='#fff8e6';zaobljen(g,x-89.5,y-18.5,179,35,6);g.fill();
      g.fillStyle=NOC;g.font='800 17px '+FONT;g.textAlign='center';g.textBaseline='middle';g.fillText(N.d.ime,x,y+.5);g.textBaseline='alphabetic';
    }
    if(N.brza){ // следећи комад
      g.fillStyle=NOC;zaobljen(g,KX-30,54,60,66,11);g.fill();g.fillStyle='#fff8e6';zaobljen(g,KX-28,56,56,62,9);g.fill();
      g.fillStyle='#4a5078';g.font='800 9.5px '+FONT;g.textAlign='center';g.fillText('следећи',KX,68);
    }else for(i=0;i<3;i++){ // понуда
      g.fillStyle=NOC;zaobljen(g,pX(i),PY,PS,PV,13);g.fill();
      g.fillStyle=N.d.salter&&i?'#d8d0bb':'#fff8e6';zaobljen(g,pX(i)+2,PY+2,PS-4,PV-5.5,11);g.fill(); // пред шалтером је на реду само први комад
      if(N.d.salter&&!i){g.strokeStyle='#f2b400';g.lineWidth=3;zaobljen(g,pX(i)+4.5,PY+4.5,PS-9,PV-10.5,8.5);g.stroke();}
    }
  }

  function crtajPolje(g){
    var d=N.d,t=N.t,r,k,q,x,y,i,a,puni,bl=N.blesak,s,spi,T=N.toc,vrti=T&&T.t<.6,cx=X0+KOL*C/2,cy=N.y0+N.red*C/2;
    // срж: мека средина кости у којој се рађају зрнца
    for(k=0;k<KOL;k++)if(N.mk[0][k]===2){
      for(i=0;i<5;i++){a=((t*.16+i*.2+k*.37)%1);x=xK(k)+C/2+Math.sin(i*2.1+k+t)*9;y=N.y0+N.red*C*(1-a);
        g.fillStyle='rgba(255,170,180,'+(.5*Math.sin(a*Math.PI))+')';krug2(g,x,y,3.2+(i%3));g.fill();}
    }
    // балончићи: куглице кисеоника лебде навише
    if(d.navise)for(i=0;i<9;i++){a=(t*.11+i*.137)%1;x=X0+8+(i*83+17)%(KOL*C-16)+Math.sin(t*1.3+i)*5;y=N.y0+N.red*C*(1-a);
      g.strokeStyle='rgba(255,255,255,'+(.55*Math.sin(a*Math.PI))+')';g.lineWidth=1.3;krug2(g,x,y,3+(i%3)*1.6);g.stroke();}
    // кључеви чекају на празним окцима
    N.klj.forEach(function(K){
      var x=xK(K.k)+C/2,y=yR(K.r)+C/2;
      g.fillStyle='rgba(255,255,255,'+(.32+.2*Math.sin(t*4+K.c*2))+')';krug2(g,x,y,C*.44);g.fill();
      g.strokeStyle=VRATA[K.c][0];g.lineWidth=2;krug2(g,x,y,C*.44);g.stroke();
      kljuc(g,x+1.5,y,9.5,K.c);
    });
    // редови који чекају да постану кост
    if(d.talas||d.odozdo){puni=puniRedovi();a=.2+.14*Math.sin(t*5);
      puni.forEach(function(r){if(bl&&bl.redovi.indexOf(r)>=0)return;g.fillStyle='rgba(255,246,214,'+a+')';zaobljen(g,X0-2,yR(r)-1,KOL*C+4,C+2,8);g.fill();});}
    // каменчићи и мрвице
    g.save();g.beginPath();g.rect(X0-4,N.y0-C*2,KOL*C+8,N.red*C+C*2+3.5);g.clip();
    if(vrti){ // точкић се окреће: каменчићи се заврте око средине мреже (мало се и скупе, да углови не изађу из ње)
      a=-(1-glatko(T.t/.6))*Math.PI/2;s=1/(Math.abs(Math.cos(a))+Math.abs(Math.sin(a)));
      g.translate(cx,cy);g.rotate(a);g.scale(s,s);g.translate(-cx,-cy);
    }
    for(r=0;r<N.red;r++)for(k=0;k<KOL;k++){
      q=N.m[r][k];if(!q)continue;
      x=xK(k);y=yR(r)+(q.dy||0);
      if(q.v==='m'){mrva(g,x,y+Math.sin(t*2+q.f)*.6,C,q.f);continue;}
      if(q.v==='v'){vrata(g,x,y,C,q.c);continue;}
      if(q.v==='u'){uljez(g,x+C/2,y+C/2+Math.sin(t*3+q.f)*1.2,C*.4*(q.nov<1?.4+.6*glatko(q.nov):1),t+q.f);continue;}
      spi=q.spava||q.bud<0;
      if(q.nov!==undefined&&q.nov<1){s=C*(.72+.28*glatko(q.nov));kamen(g,x+(C-s)/2,y+(C-s)/2,s,spi?'sp':q.b);}
      else kamen(g,x,y,C,spi?'sp':q.b);
      if(spi)lice(g,x,y,C,true,t,q.f||0);else if(q.bud<1)lice(g,x,y,C,false,t,0);
    }
    g.restore();
    // налепнице на уљезу: на свакој зазиданој страни по једна, а на празним окцима око њега трепери место за следећу
    if(d.uljez)for(r=0;r<N.red;r++)for(k=0;k<KOL;k++){
      q=N.m[r][k];if(!q||q.v!=='u')continue;
      susedi(k,r).forEach(function(s){
        if(slobodno(s[0],s[1]))ipsilon(g,xK(s[0])+C/2,yR(s[1])+C/2,7.5,.3+.16*Math.sin(t*5));
        else ipsilon(g,xK(k)+C/2+(s[0]-k)*C*.47,yR(r)+C/2+(s[1]-r)*C*.47+(q.dy||0),6.2,1);
      });
    }
    // који тимови су већ у реду: три тачке на десном рубу мреже
    if(d.timovi)for(r=0;r<N.red;r++){
      a={};i=0;N.m[r].forEach(function(q){if(q){i++;if(q.tim)a[q.tim]=1;}});
      if(i)for(i=1;i<=3;i++){g.fillStyle=a[i]?KAM['t'+i][0]:'rgba(255,255,255,.2)';krug2(g,X0+KOL*C+1.7,yR(r)+C/2+(i-2)*8.5,2.5);g.fill();}
    }
    if(d.talas||d.odozdo){g.strokeStyle='rgba(255,246,214,'+(.75+.25*Math.sin(t*5))+')';g.lineWidth=2.4;
      puni.forEach(function(r){if(bl&&bl.redovi.indexOf(r)>=0)return;zaobljen(g,X0-.5,yR(r)+.5,KOL*C+1,C-1,8);g.stroke();});}
    // каменчић који је Рудар обележио
    if(N.rud&&N.rud.cel){q=gdeJe(N.rud.cel);if(q){x=xK(q[0])+C/2;y=yR(q[1])+C/2+(N.rud.cel.dy||0);
      g.strokeStyle='rgba(224,69,90,'+(.65+.3*Math.sin(t*8))+')';g.lineWidth=3;krug2(g,x,y,C*.5+Math.sin(t*8)*1.5);g.stroke();
      pijuk(g,x-3,y+1,1);
      g.fillStyle='#e0455a';g.strokeStyle=NOC;g.lineWidth=1.2;krug2(g,x+11,y-11,7.5);g.fill();g.stroke();
      g.fillStyle='#fff';g.font='800 11px '+FONT;g.textAlign='center';g.textBaseline='middle';g.fillText(N.rud.cel.rud,x+11,y-10.5);g.textBaseline='alphabetic';}}
    // ред или стубић који управо постаје кост
    if(bl){a=Math.min(1,bl.t/.3);
      g.fillStyle='rgba(251,246,230,'+a+')';g.strokeStyle='rgba(140,130,102,'+a+')';g.lineWidth=1.6;
      bl.redovi.forEach(function(r){zaobljen(g,X0+1,yR(r)+2,KOL*C-2,C-4,10);g.fill();g.stroke();});
      bl.stub.forEach(function(k){zaobljen(g,xK(k)+2,N.y0+1,C-4,N.red*C-2,10);g.fill();g.stroke();});
      g.fillStyle='rgba(255,255,255,'+(1-a)*.8+')';
      bl.redovi.forEach(function(r){g.fillRect(X0,yR(r),KOL*C,C);});bl.stub.forEach(function(k){g.fillRect(xK(k),N.y0,C,N.red*C);});}
    // талас раста пређе преко мреже одоздо навише
    if(N.tal&&N.tal.t<.8){a=N.tal.t/.8;y=N.y0+N.red*C*(1-a);
      g.save();g.beginPath();g.rect(X0-4,N.y0-4,KOL*C+8,N.red*C+8);g.clip();
      for(i=0;i<3;i++){g.fillStyle='rgba(110,220,130,'+(.42-i*.12)*(1-a*.6)+')';g.beginPath();g.moveTo(X0-4,y+i*16+60);
        for(x=X0-4;x<=X0+KOL*C+4;x+=8)g.lineTo(x,y+i*16+Math.sin(x*.07+t*9+i)*5);
        g.lineTo(X0+KOL*C+4,y+i*16+60);g.closePath();g.fill();}
      g.restore();}
    // узбуна: оквир мреже трепери док су каменчићи преко црте
    if(N.uzb&&N.uzb.akt){g.strokeStyle='rgba(224,69,90,'+(.5+.4*Math.sin(t*9))+')';g.lineWidth=4;zaobljen(g,X0-2,N.y0-2,KOL*C+4,N.red*C+4,8);g.stroke();}
    // точкић: кружна стрелица кад је следећи комад последњи пре окрета
    if(T&&T.za===1&&!vrti&&faza==='igra'){a=.4+.3*Math.sin(t*6);g.strokeStyle='rgba(255,255,255,'+a+')';g.fillStyle='rgba(255,255,255,'+a+')';g.lineWidth=5;g.lineCap='round';okretnica(g,cx,cy,30,t*.8);}
    // готова слика: преко ње пређе сјај
    if(N.slk&&N.stanje==='gotovo'){a=(N.st%1.6)/1.6;x=X0-90+a*(KOL*C+190);
      g.save();g.beginPath();g.rect(X0,N.y0,KOL*C,N.red*C);g.clip();
      g.fillStyle='rgba(255,255,255,.38)';g.beginPath();g.moveTo(x,N.y0);g.lineTo(x+40,N.y0);g.lineTo(x-20,N.y0+N.red*C);g.lineTo(x-60,N.y0+N.red*C);g.closePath();g.fill();g.restore();}
    // слој који стиже одоздо: стрелице кад је следећи комад последњи пре њега
    if(N.isp&&N.isp.za===1&&faza==='igra'){g.fillStyle='rgba(255,255,255,'+(.55+.4*Math.sin(t*7))+')';
      for(k=0;k<KOL;k++){x=xK(k)+C/2;y=N.y0+N.red*C-5-Math.abs(Math.sin(t*7))*3;g.beginPath();g.moveTo(x-6,y);g.lineTo(x+6,y);g.lineTo(x,y-8);g.closePath();g.fill();}}
  }
  function pijuk(g,x,y,s){ // Рударев пијук
    g.save();g.translate(x,y);g.scale(s,s);g.rotate(-.6);g.lineCap='round';g.lineJoin='round';
    g.strokeStyle=DRVO[2];g.lineWidth=4;g.beginPath();g.moveTo(0,9);g.lineTo(0,-7);g.stroke();
    g.strokeStyle=DRVO[0];g.lineWidth=2.2;g.beginPath();g.moveTo(0,9);g.lineTo(0,-7);g.stroke();
    g.strokeStyle=NOC;g.lineWidth=4.6;g.beginPath();g.moveTo(-9,-4);g.quadraticCurveTo(0,-11,9,-4);g.stroke();
    g.strokeStyle='#c9d1e8';g.lineWidth=2.6;g.beginPath();g.moveTo(-9,-4);g.quadraticCurveTo(0,-11,9,-4);g.stroke();
    g.restore();
  }
  function crtajMrak(g){ // ноћ: мрежа се види само око комада који се носи и око оног који је последњи стављен
    var w=Math.round((KOL*C+8)*raz),h=Math.round((N.red*C+8)*raz),m,gr,sv=[],v=N.vuce,s,p;
    if(!tama||tama.width!==w||tama.height!==h){tama=document.createElement('canvas');tama.width=w;tama.height=h;}
    m=tama.getContext('2d');m.setTransform(1,0,0,1,0,0);m.globalCompositeOperation='source-over';m.clearRect(0,0,w,h);
    m.fillStyle='rgba(7,9,34,.9)';m.fillRect(0,0,w,h);
    m.setTransform(raz,0,0,raz,(4-X0)*raz,(4-N.y0)*raz);m.globalCompositeOperation='destination-out';
    if(v&&v.pomeren){s=sidro();sv.push([s[0],s[1],C*2.5]);}
    else if(tast&&N.kur&&N.ponuda[N.sel]){p=mere(celije(N.ponuda[N.sel]));sv.push([xK(N.kur.k)+p[0]*C/2,yR(N.kur.r)+p[1]*C/2,C*2.5]);}
    if(N.svetlo)sv.push([N.svetlo.x,N.svetlo.y,C*1.55]);
    if(N.stanje==='gotovo')sv.push([X0+KOL*C/2,N.y0+N.red*C/2,C*(2+N.st*9)]);
    sv.forEach(function(q){gr=m.createRadialGradient(q[0],q[1],q[2]*.3,q[0],q[1],q[2]);gr.addColorStop(0,'rgba(0,0,0,1)');gr.addColorStop(1,'rgba(0,0,0,0)');m.fillStyle=gr;krug2(m,q[0],q[1],q[2]);m.fill();});
    g.save();g.setTransform(1,0,0,1,0,0);g.drawImage(tama,Math.round((X0-4)*raz),Math.round((N.y0-4)*raz));g.restore();
  }
  function crtajKulu(g){
    var d=N.d,t=N.t,kv=N.brza?196:KVRH,n,udeo,vrhY,x,y,i,poza,drugi,zajedno,sk;
    if(N.brza){n=10;udeo=(N.kula%10)/10;}else if(N.sve){udeo=N.ukupno?N.popunjeno/N.ukupno:0;n=0;}else{n=N.cilj;udeo=stegni(N.kula/n,0,1);}
    vrhY=KDNO-(KDNO-kv)*udeo;
    // кост: расте одоздо, слој по слој
    g.lineJoin='round';g.fillStyle=KOST[0];g.strokeStyle=KOST[2];g.lineWidth=1.5;
    g.beginPath();g.moveTo(KX-7,KDNO-5);g.lineTo(KX-7,vrhY+5);g.arc(KX-6,vrhY+1,6.5,2.4,5.6);g.arc(KX+6,vrhY+1,6.5,3.8,.75);g.lineTo(KX+7,KDNO-5);
    g.arc(KX+6,KDNO-2,6.5,5.5,2.4);g.arc(KX-6,KDNO-2,6.5,.75,3.8);g.closePath();g.fill();g.stroke();
    g.strokeStyle='rgba(140,130,102,.55)';g.lineWidth=1;
    for(i=1;i<n;i++){y=KDNO-(KDNO-kv)*i/n;if(y>vrhY+8&&y<KDNO-8){g.beginPath();g.moveTo(KX-6,y);g.lineTo(KX+6,y);g.stroke();}}
    g.fillStyle='rgba(255,255,255,.7)';if(KDNO-vrhY>16)g.fillRect(KX-4.5,vrhY+8,2.2,KDNO-vrhY-16);
    // житељ нивоа чека на врху
    y=kv-52-(N.stanje==='gotovo'?Math.abs(Math.sin(N.st*7))*5:0);
    nalepnica(g,slike[d.zitelj],KX,y,13);
    // лик стоји на врху кости
    sk=N.skok>0?Math.abs(Math.sin(N.skok*9))*6:0;
    poza=N.liceT>0&&N.lice==='osam'?'osam':N.skok>0?'slavi':N.vuce&&N.vuce.pomeren?'mase':undefined;
    zajedno=d.ogledalo&&N.stanje==='gotovo';
    drugi=P.lik==='plavka'?'mracko':'plavka';
    if(d.ogledalo){x=zajedno?KX-6:KX-10;g.save();g.translate(x,vrhY-6-sk);g.scale(.74,.74);Igre.lik(g,P.lik,0,0,{poza:zajedno?'grli':poza,smer:1,hod:t*1.6});g.restore();
      x=zajedno?KX+6:KX+10;g.save();g.translate(x,vrhY-6-sk);g.scale(.74,.74);Igre.lik(g,drugi,0,0,{poza:zajedno?'grli':poza,smer:-1,hod:t*1.6});g.restore();
      if(zajedno){i=Math.min(1,N.st/.5);g.fillStyle='#e8455e';g.strokeStyle='#7a1028';g.lineWidth=1.3;srce(g,KX,vrhY-46-i*8,(6+Math.sin(t*8)*.8)*i);g.fill();g.stroke();}}
    else{g.save();g.translate(KX,vrhY-6-sk);g.scale(.8,.8);Igre.lik(g,P.lik,0,0,{poza:poza,smer:-1,hod:t*1.6});g.restore();}
    // доле десно: оно што је у нивоу ново
    y=444;
    if(N.tal){ // рампа: спуштена док се чека, дигнута кад наиђе талас
      i=N.tal.t<1.1?1-Math.abs(N.tal.t/.55-1):0;
      g.fillStyle=DRVO[2];g.fillRect(KX-24,y-2,5,22);
      g.save();g.translate(KX-21.5,y+2);g.rotate(-1.25*Math.max(0,i));
      g.fillStyle='#fff';g.strokeStyle=NOC;g.lineWidth=1.3;zaobljen(g,-2,-3.5,50,7,3);g.fill();g.stroke();
      g.fillStyle='#e0455a';for(x=4;x<44;x+=12)g.fillRect(x,-2.6,6,5.2);
      g.restore();
      nalepnica(g,slike[d.odKoga],KX+8,y-18,11);
    }else if(N.rud){nalepnica(g,slike[d.izvor],KX,y,15);pijuk(g,KX+17,y+12,.8);}
    else if(N.vat){i=N.vat.f==='bukti'?1.7+Math.sin(t*9)*.12:N.vat.ost<=2?(Math.floor(t*6)%2?1.25:.95):.95;plamen(g,KX,y+8,i*1.25,t);
      g.fillStyle=DRVO[1];g.strokeStyle=DRVO[2];g.lineWidth=1.3;zaobljen(g,KX-17,y+16,34,6,2.5);g.fill();g.stroke();}
    else if(N.uzb){ // муња: док траје узбуна, трепери
      i=N.uzb.akt?1+Math.abs(Math.sin(t*9))*.16:1;
      g.fillStyle=N.uzb.akt&&Math.floor(t*6)%2?'#ffb3ad':'#fff8e6';g.strokeStyle=NOC;g.lineWidth=2;krug2(g,KX,y+4,21);g.fill();g.stroke();
      munja(g,KX,y+4,1.45*i);
    }
    else if(N.isp){ // Игина колица са грађом
      g.fillStyle=DRVO[0];g.strokeStyle=DRVO[2];g.lineWidth=1.4;zaobljen(g,KX-18,y-2,36,14,3);g.fill();g.stroke();
      for(i=0;i<3;i++)kamen(g,KX-16+i*11,y-12,11,'ig');
      g.fillStyle=NOC;krug2(g,KX-10,y+14,4.2);g.fill();krug2(g,KX+10,y+14,4.2);g.fill();
      g.fillStyle='#c9d1e8';krug2(g,KX-10,y+14,1.6);g.fill();krug2(g,KX+10,y+14,1.6);g.fill();
    }else if(N.sat0){ // сунце путује ка западу; кад зађе, пада ноћ
      udeo=1-N.sat/N.sat0;
      g.strokeStyle='rgba(23,28,68,.35)';g.lineWidth=1.4;g.setLineDash([2,4]);g.beginPath();g.arc(KX,y+16,24,Math.PI,0);g.stroke();g.setLineDash([]);
      x=KX-Math.cos(udeo*Math.PI)*24;i=y+16-Math.sin(udeo*Math.PI)*24;
      g.fillStyle='#ffcc33';g.strokeStyle='#9a6200';g.lineWidth=1.3;krug2(g,x,i,7);g.fill();g.stroke();
      g.strokeStyle=NOC;g.lineWidth=2;g.beginPath();g.moveTo(KX-29,y+16.5);g.lineTo(KX+29,y+16.5);g.stroke();
    }else if(N.toc){ // врата СИТО и точкић поред њих
      g.fillStyle=DRVO[1];g.strokeStyle=DRVO[2];g.lineWidth=1.4;zaobljen(g,KX-29,y-16,30,40,4);g.fill();g.stroke();
      g.fillStyle='#fff8e6';zaobljen(g,KX-26.5,y-12,25,11,2.5);g.fill();
      g.fillStyle=NOC;g.font='800 7.5px '+FONT;g.textAlign='center';g.fillText('СИТО',KX-14,y-3.7);
      g.fillStyle='#f2b400';krug2(g,KX-5,y+9,1.9);g.fill();
      tockic(g,KX+17,y+6,10.5,(N.toc.krug-1+glatko(Math.min(1,N.toc.t/.6)))*Math.PI/2);
    }else if(N.tru){ // труба: додир на њу позове три комада која баш сада требају
      i=N.tru.t<.5?1+Math.sin(N.tru.t/.5*Math.PI)*.22:1+(N.tru.ost>0?Math.sin(t*3)*.04:0);
      if(N.tru.t<.7)for(x=0;x<3;x++){udeo=N.tru.t/.7+x*.18;if(udeo<1){g.strokeStyle='rgba(242,180,0,'+(1-udeo)+')';g.lineWidth=2.6;g.beginPath();g.arc(KX,y+4,25+udeo*24,Math.PI*1.05,Math.PI*1.6);g.stroke();}}
      g.save();g.translate(KX,y+4);g.scale(i,i);
      g.fillStyle=N.tru.ost>0?'#fff8e6':'#d9d4c4';g.strokeStyle=NOC;g.lineWidth=2;krug2(g,0,0,23);g.fill();g.stroke();
      truba(g,1,0,1,N.tru.ost>0);
      g.restore();
      g.fillStyle=N.tru.ost>0?'#e0455a':'#8a8fb0';g.strokeStyle=NOC;g.lineWidth=1.2;krug2(g,KX+19,y-15,8);g.fill();g.stroke(); // колико пута још може да затруби
      g.fillStyle='#fff';g.font='800 11px '+FONT;g.textAlign='center';g.textBaseline='middle';g.fillText(N.tru.ost,KX+19,y-14.5);g.textBaseline='alphabetic';
    }
  }
  function crtajPonudu(g){
    var i,p,x,y,v=N.vuce,s;
    for(i=0;i<3;i++){
      p=N.ponuda[i];x=pX(i)+PS/2;y=PY+PV/2-1;
      if(tast&&i===N.sel&&p){g.strokeStyle='#ffcc33';g.lineWidth=3.5;zaobljen(g,pX(i)+3.5,PY+3.5,PS-7,PV-8.5,10);g.stroke();}
      if(!p||(v&&v.i===i&&v.pomeren))continue;
      s=PK*(.5+.5*glatko(p.t));
      x+=(p.px||0)+(p.drm>0?Math.sin(p.drm*42)*3:0);
      if(N.d.navise)y+=Math.sin(N.t*2.2+i*1.7)*3; // лаки су као балончићи
      if(N.d.salter&&i){g.globalAlpha=.5;s*=.8;} // чекају у реду
      crtajKomad(g,p,x,y,p.alat?PK*1.35:s,p.okT!==undefined&&p.okT<1?-(1-glatko(p.okT))*Math.PI/2:0);
      g.globalAlpha=1;
    }
  }
  function sidro(){ // средина комада који се носи: под мишем, а изнад прста, да га прст не заклони
    var v=N.vuce,p=N.ponuda[v.i],m=mere(celije(p));
    return[v.x,v.y-(v.tip==='mouse'?0:22+m[1]*C/2)];
  }
  function duh(){ // где би комад који се носи стао: окце његовог горњег левог угла, или null
    var v=N.vuce,p,m,s,fk,fr,bk,br,dk,dr,naj=null,d2;
    if(!v||!v.pomeren||!N.ponuda[v.i])return null;
    p=N.ponuda[v.i];m=mere(celije(p));s=sidro();
    fk=(s[0]-m[0]*C/2-X0)/C;fr=(s[1]-m[1]*C/2-N.y0)/C;
    for(dr=-1;dr<=1;dr++)for(dk=-1;dk<=1;dk++){
      bk=Math.round(fk)+dk;br=Math.round(fr)+dr;
      if(!staje(p,bk,br))continue;
      d2=(bk-fk)*(bk-fk)+(br-fr)*(br-fr);
      if(!naj||d2<naj.d)naj={k:bk,r:br,d:d2};
    }
    return naj&&naj.d<.8?naj:null; // помаже кад је комад до скоро једног окца далеко од места на које може да стане
  }
  function crtajDuha(g,p,k0,r0,dobro){ // обрис места на које ће комад стати
    var cel,t=N.t,k;
    function jedno(k,r){
      g.fillStyle=dobro?'rgba(255,255,255,.5)':'rgba(224,69,90,.35)';zaobljen(g,xK(k)+2.5,yR(r)+2.5,C-5,C-5,8);g.fill();
      g.strokeStyle=dobro?'rgba(255,204,51,'+(.8+.2*Math.sin(t*8))+')':'#e0455a';g.lineWidth=2.6;g.stroke();
    }
    if(p.alat==='munja'){for(k=0;k<KOL;k++)if(slobodno(k,r0))jedno(k,r0);return;} // муња попуни цео ред
    cel=p.alat?[[k0,r0]]:dobro?krajnje(p,k0,r0):celije(p).map(function(q){return[k0+q[0],r0+q[1]];}); // перле и балончићи остају тамо докле допутују
    cel.forEach(function(q){var k=q[0],r=q[1];if(k<0||k>=KOL||r<0||r>=N.red)return;jedno(k,r);if(N.d.ogledalo&&KOL-1-k!==k)jedno(KOL-1-k,r);});
  }
  function crtajPokaz(g){ // пре првог потеза у првом нивоу: комад сам покаже куда треба да се превуче
    var q=N.d.pokazi,p,cel,m,u,k,x,y,s;
    if(!q||N.potez||faza!=='igra'||N.stanje!=='igra'||N.vuce||tast)return;
    p=N.ponuda[q.i];if(!p||p.o!==q.o)return;
    cel=OKRETI[q.o][0];m=mere(cel);
    if(!cel.every(function(c){return slobodno(q.k+c[0],q.r+c[1]);}))return;
    u=(N.t%2.4)/1.2;k=glatko(stegni(u,0,1));
    x=pX(q.i)+PS/2;y=PY+PV/2-1;x+=(xK(q.k)+m[0]*C/2-x)*k;y+=(yR(q.r)+m[1]*C/2-y)*k-Math.sin(k*Math.PI)*26;s=PK+(C-PK)*k;
    g.strokeStyle='rgba(255,204,51,'+(.75+.25*Math.sin(N.t*6))+')';g.lineWidth=2.6;
    cel.forEach(function(c){zaobljen(g,xK(q.k+c[0])+2.5,yR(q.r+c[1])+2.5,C-5,C-5,8);g.stroke();});
    g.globalAlpha=u<1.7?.62:.62*(2-u)/.3;
    cel.forEach(function(c){kamen(g,x-m[0]*s/2+c[0]*s,y-m[1]*s/2+c[1]*s,s,q.o);});
    g.globalAlpha=1;
  }
  function pilula(g,x,w){g.fillStyle=NOC;zaobljen(g,x,8,w+4,24,7);g.fill();g.fillStyle='#fff8e6';zaobljen(g,x+2,10,w,20,5.5);g.fill();}
  function tackice(g,x,n,pune,boja){for(var i=0;i<n;i++){g.fillStyle=i<pune?boja:'rgba(23,28,68,.2)';krug2(g,x+i*9,20,3.2);g.fill();}}
  function crtajBrojace(g){
    var d=N.d,t=N.t,x=8,i,w,tekst;
    g.textAlign='left';g.textBaseline='alphabetic';g.font='800 12.5px '+FONT;
    if(N.sve){tekst=N.popunjeno+'/'+N.ukupno;w=30+g.measureText(tekst).width;pilula(g,x,w);
      if(N.slk){[['#7cc4f2',0,0],['#ffd23f',1,0],['#f0655f',0,1],['#58b368',1,1]].forEach(function(q){g.fillStyle=q[0];g.fillRect(x+8.5+q[1]*5.5,15+q[2]*5.5,5.5,5.5);});g.strokeStyle=NOC;g.lineWidth=1.2;g.lineJoin='round';g.strokeRect(x+8.5,15,11,11);} // сличица уместо срца
      else{g.fillStyle='#e8455e';g.strokeStyle='#7a1028';g.lineWidth=1.1;g.lineJoin='round';srce(g,x+14,20.5,5.6);g.fill();g.stroke();}}
    else{tekst=N.brza?''+N.slojevi:N.slojevi+'/'+N.cilj;w=34+g.measureText(tekst).width;pilula(g,x,w);koska(g,x+15,20,.95);}
    g.fillStyle=NOC;g.fillText(tekst,x+(N.sve?25:29),24.6);x+=w+10;
    if(N.brza){tekst=''+N.zv.uzeto;w=28+g.measureText(tekst).width;pilula(g,x,w);
      g.fillStyle='#ffcc33';g.strokeStyle='#9a6200';g.lineWidth=1.1;g.lineJoin='round';zvezda(g,x+13,20,6.2,0);g.fill();g.stroke();g.fillStyle=NOC;g.fillText(tekst,x+23,24.6);x+=w+10;
      tekst='такт '+N.takt;w=10+g.measureText(tekst).width;pilula(g,x,w);g.fillStyle=NOC;g.fillText(tekst,x+7,24.6);return;}
    pilula(g,x,50);
    for(i=0;i<3;i++){g.globalAlpha=i<N.zv.uzeto?1:.25;g.fillStyle=i<N.zv.uzeto?'#ffcc33':'#8a8fb0';g.strokeStyle=i<N.zv.uzeto?'#9a6200':'#4d5270';g.lineWidth=1.1;g.lineJoin='round';zvezda(g,x+13+i*14.5,20,6.2,0);g.fill();g.stroke();}
    g.globalAlpha=1;x+=60;
    if(N.isp){i=d.vatra?Math.max(d.vatra.tinja[0],d.vatra.bukti[0]):d.isporuka.na;pilula(g,x,26+i*9); // колико још комада до новог слоја
      if(N.vat)plamen(g,x+12,20.5,N.vat.f==='bukti'?.95:.6,t);else{g.fillStyle=NOC;g.beginPath();g.moveTo(x+7,23.5);g.lineTo(x+17,23.5);g.lineTo(x+12,15);g.closePath();g.fill();}
      tackice(g,x+26,i,N.isp.za,N.vat&&N.vat.f==='bukti'?'#e0455a':'#3f8f4a');}
    else if(N.tal){i=d.talas.na;pilula(g,x,30+i*9); // колико још комада до таласа
      g.strokeStyle='#2f9644';g.lineWidth=2.2;g.lineCap='round';g.beginPath();g.moveTo(x+6,21);g.quadraticCurveTo(x+9.5,14,x+13,21);g.quadraticCurveTo(x+16.5,28,x+20,21);g.stroke();
      tackice(g,x+29,i,N.tal.za,'#2f9644');}
    else if(d.sat){tekst=''+N.sat;w=28+g.measureText(tekst).width;pilula(g,x,w); // колико још комада до мрака
      g.fillStyle='#ffcc33';g.strokeStyle='#9a6200';g.lineWidth=1.2;krug2(g,x+13,20,5.6);g.fill();g.stroke();
      g.fillStyle=N.sat<=5&&Math.floor(t*4)%2?'#c8283c':NOC;g.fillText(tekst,x+23,24.6);}
    else if(d.gutaci){tekst=''+mrvica();w=30+g.measureText(tekst).width;pilula(g,x,w);mrva(g,x+3,10,20,0);g.fillStyle=NOC;g.fillText(tekst,x+25,24.6);}
    else if(N.bud){tekst=''+spavaci();w=31+g.measureText(tekst).width;pilula(g,x,w);kamen(g,x+5,11.5,17,'sp');lice(g,x+5,11.5,17,true,0,.5); // колико их још спава
      g.fillStyle=NOC;g.font='800 12.5px '+FONT;g.textAlign='left';g.fillText(tekst,x+27,24.6);}
    else if(N.klj.length){pilula(g,x,10+N.klj.length*22);N.klj.forEach(function(K,j){kljuc(g,x+17+j*22,20.5,7,K.c);});} // кључеви који још чекају
    else if(N.ulj){tekst=''+N.ulj.uhv;w=32+g.measureText(tekst).width;pilula(g,x,w);uljez(g,x+14,20,7.5,0);g.fillStyle=NOC;g.fillText(tekst,x+27,24.6);} // колико је уљеза ухваћено
    else if(N.toc){i=d.tocak.na;pilula(g,x,30+i*9);g.strokeStyle=g.fillStyle='#6b7a0c';g.lineWidth=2.2;g.lineCap='round';okretnica(g,x+13,20.5,5.5,-2.2);tackice(g,x+29,i,N.toc.za,'#6b7a0c');} // колико још комада до окрета
  }
  // Цртеж не сме да заустави игру. Ако пукне, грешка оде у конзолу, а платно се врати у ред: скину се започета стања
  // (и исечци који би иначе остали на снази), па следећа слика креће чисто.
  var grCrteza=0;
  function crtaj(){
    try{crtajSve();}
    catch(e){
      for(var q=0;q<40;q++)c.restore();
      c.globalAlpha=1;c.setLineDash([]);c.lineDashOffset=0;
      if(grCrteza++<12)setTimeout(function(){throw e;},0);
    }
  }
  function crtajSve(){
    if(!N)return;
    if(!pozadina||pozadina.width!==platno.width)crtajPozadinu();
    var g=c,t=N.t,i,q,k,x,y,z=N.zv.akt,v=N.vuce,p,d,s,a,cel,m;
    g.setTransform(1,0,0,1,0,0);g.drawImage(pozadina,0,0);
    g.setTransform(raz,0,0,raz,0,0);
    crtajPolje(g);
    // комад који пада (брза игра) и сенка места на које ће пасти
    if(N.pad){p=N.pad;cel=celije(p);k=p.red;while(staje(p,p.k,k+1))k++;
      if(k>p.red){g.fillStyle='rgba(255,255,255,.2)';g.strokeStyle='rgba(255,255,255,.55)';g.lineWidth=1.6;cel.forEach(function(q){zaobljen(g,xK(p.k+q[0])+3,yR(k+q[1])+3,C-6,C-6,8);g.fill();g.stroke();});}
      g.save();g.beginPath();g.rect(X0-4,N.y0-4,KOL*C+8,N.red*C+8);g.clip();
      cel.forEach(function(q){kamen(g,xK(p.k+q[0])+(p.vx||0),yR(p.red+q[1])+p.vis,C,p.o);});g.restore();}
    if(N.d.mrak)crtajMrak(g);
    // звездица: обруч показује колико ће још потеза чекати
    if(z&&!(N.toc&&N.toc.t<.6)){x=xK(z.k)+C/2;y=yR(z.r)+C/2;a=z.ost/(N.brza?6:ZV_CEKA);
      g.lineCap='butt';g.lineWidth=2.6;g.strokeStyle='rgba(255,255,255,.3)';krug2(g,x,y,14.5);g.stroke();
      g.strokeStyle='#ffcc33';g.beginPath();g.arc(x,y,14.5,-Math.PI/2,-Math.PI/2+a*Math.PI*2);g.stroke();
      if(z.ost>1||Math.floor(t*6)%2)zvezdica(g,x,y,t,0);}
    // док се носи Гутач, око сваке мрвице трепери обруч: ту може да се спусти
    if((v&&v.pomeren&&N.ponuda[v.i]&&N.ponuda[v.i].alat==='gutac')||(tast&&!v&&N.ponuda[N.sel]&&N.ponuda[N.sel].alat==='gutac'&&faza==='igra')){
      g.strokeStyle='rgba(255,204,51,'+(.7+.3*Math.sin(t*8))+')';g.lineWidth=2.4;
      for(i=0;i<N.red;i++)for(k=0;k<KOL;k++)if(N.m[i][k]&&N.m[i][k].v==='m'){krug2(g,xK(k)+C/2,yR(i)+C/2,C*.46+Math.sin(t*8)*1.2);g.stroke();}
    }
    // место на које ће стати комад који се носи, или онај који се води тастатуром
    d=duh();
    if(v&&v.pomeren&&d)crtajDuha(g,N.ponuda[v.i],d.k,d.r,true);
    else if(tast&&!N.brza&&N.kur&&N.ponuda[N.sel]&&faza==='igra')crtajDuha(g,N.ponuda[N.sel],N.kur.k,N.kur.r,staje(N.ponuda[N.sel],N.kur.k,N.kur.r));
    crtajKulu(g);
    if(N.brza){if(N.sled)crtajKomad(g,N.sled,KX,96,13);}
    else{crtajPonudu(g);crtajPokaz(g);}
    crtajBrojace(g);
    // слојеви који лете у кост, Гутач који је појео мрвицу, нова црвена зрнца
    for(i=0;i<N.letovi.length;i++){q=N.letovi[i];if(q.t<0)continue;k=glatko(q.t/q.T);
      if(q.vrsta==='gutac'){g.globalAlpha=1-k*k;gutac(g,q.x,q.y-k*16,13+k*3,t,q.t<.3);g.globalAlpha=1;continue;}
      if(q.vrsta==='munja'){y=yR(q.r);g.globalAlpha=1-k;g.fillStyle='#fff6b8';g.fillRect(X0,y,KOL*C,C); // муња протрчи кроз ред
        g.strokeStyle='#ffd21e';g.lineWidth=3.2;g.lineJoin='round';g.beginPath();g.moveTo(X0,y+C/2);for(x=X0+14;x<=X0+KOL*C;x+=14)g.lineTo(x,y+C/2+(Math.round(x/14)%2?-9:9));g.stroke();g.globalAlpha=1;continue;}
      if(q.vrsta==='vrata'){g.globalAlpha=1-k;g.save();g.translate(q.x+C/2,q.y+C/2);g.scale(1-k*.85,1);vrata(g,-C/2,-C/2,C,q.c);g.restore();g.globalAlpha=1;continue;} // врата се отварају
      a=N.brza?196:KVRH;y=KDNO-(KDNO-a)*stegni(N.sve?0:N.brza?(N.kula%10)/10:N.kula/Math.max(1,N.cilj),0,1);
      g.globalAlpha=1-k*.25;g.fillStyle=KOST[0];g.strokeStyle=KOST[2];g.lineWidth=1.5;
      zaobljen(g,q.x+(KX-8-q.x)*k,q.y+(y-q.y)*k,q.w+(16-q.w)*k,q.h+(7-q.h)*k,Math.min(10,5+k*3));g.fill();g.stroke();g.globalAlpha=1;}
    for(i=0;i<N.zrnca.length;i++){q=N.zrnca[i];if(q.t<0)continue;k=q.t/q.T;x=q.x+Math.sin(q.f+k*5)*14+k*40;y=q.y-k*150;
      g.globalAlpha=Math.min(1,(1-k)*3);g.fillStyle='#e23b4e';g.strokeStyle='#7a1028';g.lineWidth=1.3;elipsa(g,x,y,9,7.5);g.fill();g.stroke();
      g.fillStyle='#b82338';elipsa(g,x,y,4.2,3.2);g.fill();g.fillStyle='rgba(255,255,255,.7)';elipsa(g,x-3.5,y-3.4,2.2,1.2);g.fill();g.globalAlpha=1;}
    for(i=0;i<N.cestice.length;i++){q=N.cestice[i];k=q.t/q.T;g.globalAlpha=Math.max(0,1-k);g.fillStyle=q.b;krug2(g,q.x,q.y,2.6*(1-k*.5));g.fill();}
    g.globalAlpha=1;
    // комад који се носи
    if(v&&v.pomeren&&N.ponuda[v.i]){p=N.ponuda[v.i];s=sidro();
      if(p.alat){g.fillStyle='rgba(10,8,30,.22)';elipsa(g,s[0],s[1]+C*.5,C*.5,C*.16);g.fill();}
      else{cel=celije(p);m=mere(cel);g.fillStyle='rgba(10,8,30,.22)';cel.forEach(function(q){zaobljen(g,s[0]-m[0]*C/2+q[0]*C+2,s[1]-m[1]*C/2+q[1]*C+6,C-4,C-4,9);g.fill();});} // сенка испод комада који се носи
      crtajKomad(g,p,s[0],s[1],p.alat?C*.9:C);}
    if(N.nocT>0){g.fillStyle='rgba(13,16,48,'+(.62*Math.min(1,N.nocT/.5,(1.5-N.nocT)/.2))+')';g.fillRect(0,0,W,H);} // ноћ
    // натписи
    g.textAlign='center';g.font='800 14px '+FONT;g.lineJoin='round';
    for(i=0;i<N.natpisi.length;i++){q=N.natpisi[i];a=g.measureText(q.tekst).width/2+6;x=stegni(q.x,a,W-a);y=Math.max(Y0+16,q.y)-Math.min(1,q.t/.9)*18;
      g.globalAlpha=Math.min(1,(1-q.t/q.T)*3);
      g.strokeStyle=NOC;g.lineWidth=3.4;g.strokeText(q.tekst,x,y);g.fillStyle='#ffcc33';g.fillText(q.tekst,x,y);}
    g.globalAlpha=1;
  }

  /* ---------- ток игре ---------- */
  // Мрежа живи и иза табли (избор нивоа, увод, крај нивоа), а стане само у паузи и кад се игра не види.
  var radi=false,ceka=false,proslo=0,ost=0;
  // Следећа слика се тражи само ако већ није затражена: пауза и наставак унутар исте слике иначе оставе две петље које обе цртају.
  function trazi(){if(ceka)return;ceka=true;requestAnimationFrame(okvir);}
  function okvir(t){
    ceka=false;
    if(!radi)return;
    if(prikaz.hidden||document.hidden){radi=false;pauza();return;}
    try{
      ost=Math.min(.1,ost+Math.min(.05,(t-proslo)/1000));proslo=t;
      while(ost>=KORAK&&radi){ost-=KORAK;korak(KORAK);}
    }finally{crtaj();if(radi)trazi();} // и кад корак пукне, слика се нацрта и следећа се тражи: једна грешка не сме да заустави игру
  }
  function pokreni(){if(radi)return;radi=true;proslo=performance.now();ost=0;trazi();}

  function crtajStanje(){
    if(faza==='meni'){stanjeEl.innerHTML='<h1>Зидање Скела</h1>';return;}
    var s='';for(var i=0;i<SRCA;i++)s+='<i'+(i<srca?'':' class="nema"')+'></i>';
    stanjeEl.innerHTML='<button type="button" class="u-stani" aria-label="Пауза"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8.5 5.5v13M15.5 5.5v13"/></svg></button><span>'+(brza?'<b>Брза</b>':'Ниво <b>'+(nivo+1)+'</b>')+'</span><span class="u-srca" role="img" aria-label="Срца: '+srca+'">'+s+'</span><span>Поени: <b class="s-poeni">'+poeni+'</b></span>';
  }
  function crtajPoene(){var b=stanjeEl.querySelector('.s-poeni');if(b)b.textContent=poeni;}
  // У брзој игри се на екрану на додир испод поља види крст са стрелицама, па се поље мери поново.
  function postaviBrzu(da){if(teren.classList.contains('s-brza')!==da){teren.classList.toggle('s-brza',da);meri();}}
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
    faza='meni';brza=false;postaviBrzu(false);crtajStanje();
    if(odNivoa>NIVOI.length-1)odNivoa=0;
    nivo=odNivoa;ucitaj(nivo);crtaj();pokreni();
    tabla('<h2>Зидање Скела</h2><p class="u-opis">Помози Зидарима да сазидају нову кост. Сложи беле каменчиће на мрежу: пун ред постаје кост и Скеле расту.</p>'+
      '<div class="u-likovi" role="group" aria-label="Ко зида?">'+['plavka','mracko'].map(function(k){
        return '<button type="button" data-lik="'+k+'" aria-pressed="'+(P.lik===k)+'"><img src="'+likSlika(k)+'" alt="" width="240" height="240"><b>'+LIK[k].ime+'</b></button>';}).join('')+'</div>'+
      '<div class="u-nivoi" role="group" aria-label="Од ког нивоа?" style="--kol6:6;--kol4:'+(NIVOI.length>18?8:6)+'">'+NIVOI.map(function(d,i){
        return '<button type="button" data-nivo="'+i+'" aria-pressed="'+(i===odNivoa)+'"'+(P.zv[d.id]?' class="presao sve"':P.pr[d.id]?' class="presao"':'')+' aria-label="Ниво '+(i+1)+', '+esc(d.ime)+(P.zv[d.id]?', пређен са свим звездицама':P.pr[d.id]?', пређен':'')+'">'+(i+1)+'</button>';}).join('')+'</div>'+
      '<p class="t-sitno" id="s-odakle">'+odakle()+'</p>'+
      '<p class="t-sitno u-komande">'+(dodir?'Превуци комад прстом на мрежу. Додирни га и окренуће се.':'Превуци комад мишем на мрежу. Кликни на њега и окренуће се.')+'<span class="s-jos"> У „Брзој игри” комади падају сами.</span>'+
        (P.naj?' Најбоље до сада: <b>'+P.naj+'</b>.':'')+(P.brzaSl?' Највише слојева у брзој игри: <b>'+P.brzaSl+'</b>.':'')+'</p>'+
      '<div class="t-dugmad"><button type="button" class="dugme dugme-glavno" data-sta="nova">Крени</button><button type="button" class="dugme" data-sta="brza">Брза игра</button></div>','meni');
  }
  function odakle(){var d=NIVOI[odNivoa];return 'Ниво '+(odNivoa+1)+': <b>'+esc(d.ime)+'</b> ('+esc(d.telo)+')';}
  var SLOJEVA=['','један слој','два слоја','три слоја','четири слоја','пет слојева','шест слојева','седам слојева','осам слојева','девет слојева','десет слојева','једанаест слојева','дванаест слојева'];
  function zameni(r){ // упутства у уводу зависе од тога чиме се игра, а број слојева од круга
    return r.replace('%K',dodir?'Превуци комад прстом из понуде на мрежу.':'Превуци комад мишем из понуде на мрежу.')
      .replace('%O',dodir?'Додирни комад у понуди и он ће се окренути.':'Кликни на комад у понуди и он ће се окренути.')
      .replace('%B',dodir?'Стрелице лево и десно их померају, горња их окреће, а доња спушта.':'Стрелице лево и десно их померају, горња их окреће, а доња спушта. Размак их спусти одмах.')
      .replace('%T',dodir?'Додирни трубу':'Кликни на трубу')
      .replace('%C',SLOJEVA[N.cilj]||N.cilj+' слојева');
  }
  function uvodTabla(glava){
    tabla(glava+'<p class="u-redovi">'+N.d.uvod.map(function(r){return '<span class="u-red">'+esc(zameni(r))+'</span>';}).join(' ')+'</p>'+
      '<p class="t-sitno u-preskoci">'+(dodir?'Додир: прескочи':'Размак: прескочи')+'</p>'+
      '<div class="t-dugmad"><button type="button" class="dugme dugme-glavno" data-sta="igraj">Крени</button></div>','uvod');
  }
  function uvod(){
    faza='uvod';brza=false;postaviBrzu(false);ucitaj(nivo);srca=SRCA;poeniNaPocetku=poeni;crtajStanje();crtaj();pokreni();
    uvodTabla('<p class="u-nivo">Ниво '+(nivo+1)+(krug>1?' · круг '+krug:'')+'</p><h2>'+esc(N.d.ime)+' <small>('+esc(N.d.telo)+')</small></h2>');
  }
  function uvodBrze(){
    faza='uvod';brza=true;postaviBrzu(true);ucitaj(0,true);srca=SRCA;poeni=0;poeniNaPocetku=0;crtajStanje();crtaj();pokreni();
    uvodTabla('<p class="u-nivo">Брза игра</p><h2>У такту Бубња <small>('+esc(N.d.telo)+')</small></h2>');
  }
  function igraj(){clearTimeout(redSat);ploca.hidden=true;faza='igra';crtajStanje();pokreni();}
  function pauza(){
    if(faza!=='igra')return;
    radi=false;faza='pauza';N.vuce=null;N.drzi={};N.mek=false;prst=null;crtaj();
    tabla('<h2>Пауза</h2>'+(dodir?'':'<p class="t-sitno">'+(brza?'Тастатура: стрелице померају и окрећу комад, а размак га спусти одмах.':'Тастатура: 1, 2 и 3 бирају комад, стрелице га воде, R га окреће, а размак ставља.'+(N.tru?' Слово T труби.':''))+'</p>')+
      '<div class="t-dugmad"><button type="button" class="dugme dugme-glavno" data-sta="nastavi">Настави</button><button type="button" class="dugme" data-sta="meni">Избор нивоа</button></div>','pauza');
  }
  function rekord(){
    if(brza){if(poeni>(P.brzaNaj||0)){P.brzaNaj=poeni;Igre.sacuvaj();return true;}return false;}
    if(poeni>P.naj){P.naj=poeni;Igre.sacuvaj();return true;}return false;
  }
  function vrh(){ // ниво је пређен: ко је житељ тог нивоа, звездице и награда
    faza='vrh';
    var d=N.d,z=Igre.zitelj(d.zitelj),zv=N.zv.uzeto,sve=zv>=3,bonus=300+srca*100+(sve?200:0);
    poeni+=bonus;crtajStanje();
    var nov=z?Igre.upoznao(z):false,poslednji=nivo===NIVOI.length-1;
    P.pr[d.id]=1;if(sve)P.zv[d.id]=1;Igre.sacuvaj();
    rekord();Igre.zraci(polje);if(poslednji)Igre.zvuk('kraj');
    tabla((z?'<img class="u-zitelj" src="'+Igre.slika(z.br)+'" alt="" width="192" height="192">':'')+
      '<div class="u-redovi"><div class="u-red"><p class="u-nivo">'+esc((N.slk&&N.slk.kraj)||d.kraj||'Кост је сазидана!')+'</p>'+
      (z?'<h2>'+esc(z.ime)+'</h2><p>'+esc(z.sta)+'</p>'+(nov?'<p class="t-nov">Ново у албуму</p>':''):'')+'</div>'+
      '<p class="t-sitno u-red">Звездице: '+zv+' од 3'+(sve?' (све!)':'')+' · Награда: '+bonus+'</p></div>'+
      '<div class="t-dugmad"><button type="button" class="dugme dugme-glavno" data-sta="dalje">'+(poslednji?'Даље':'Следећи ниво')+'</button></div>','vrh');
  }
  function dalje(){
    if(nivo<NIVOI.length-1){nivo++;uvod();return;}
    faza='kraj';
    var bili={};
    tabla('<h2>Скеле су сазидане!</h2><div class="u-svi">'+NIVOI.map(function(d){var z=Igre.zitelj(d.zitelj);if(!z||bili[z.ime])return '';bili[z.ime]=1;return '<img src="'+Igre.slika(z.br)+'" alt="'+esc(z.ime)+'" title="'+esc(z.ime)+'" width="96" height="96">';}).join('')+'</div><div class="u-redovi"><p class="u-red">Поени: <b>'+poeni+'</b>.'+(poeni>=P.naj?' То ти је најбоље до сада!':' Најбоље до сада: '+P.naj+'.')+'</p>'+
      '<p class="t-sitno u-red">У следећем кругу зида се по један слој више.</p></div>'+
      '<div class="t-dugmad"><button type="button" class="dugme dugme-glavno" data-sta="krug">Још један круг</button><button type="button" class="dugme" data-sta="meni">Избор нивоа</button></div>','kraj');
  }
  function krajIgre(){
    faza='kraj';rekord();
    if(brza){
      var n=N.slojevi;
      tabla('<h2>Бубањ је стао</h2><p>'+(n?'Сазидано: <b>'+(SLOJEVA[n]||n+' слојева')+'</b>.':'Овог пута ниједан слој.')+(n&&n>=P.brzaSl?' То ти је највише до сада!':P.brzaSl?' Највише до сада: '+P.brzaSl+'.':'')+'</p>'+
        '<p class="t-sitno">Поени: '+poeni+(N.novZitelj?' · Велика пумпа је у албуму':'')+'</p>'+
        '<div class="t-dugmad"><button type="button" class="dugme dugme-glavno" data-sta="brza">Још једном</button><button type="button" class="dugme" data-sta="meni">Избор нивоа</button></div>','kraj');
      return;
    }
    tabla('<h2>'+LIK[P.lik].ostao+' без срца</h2><p>Поени: <b>'+poeni+'</b>. Најбоље до сада: '+P.naj+'.</p>'+
      '<div class="t-dugmad"><button type="button" class="dugme dugme-glavno" data-sta="opet">Пробај поново</button><button type="button" class="dugme" data-sta="meni">Избор нивоа</button></div>','kraj');
  }
  ploca.addEventListener('click',function(e){
    var b=e.target.closest('button');
    if(!b){if(performance.now()-tablaOd<400)return; // прст који је још на командама не сме да прескочи таблу која се тек појавила
      if(redoviTeku())redoviSvi();else napred();return;}
    if(b.dataset.lik){P.lik=b.dataset.lik;Igre.sacuvaj();ploca.querySelectorAll('[data-lik]').forEach(function(x){x.setAttribute('aria-pressed',x===b);});crtaj();return;}
    if(b.dataset.nivo){odNivoa=+b.dataset.nivo;ploca.querySelectorAll('[data-nivo]').forEach(function(x){x.setAttribute('aria-pressed',x===b);});
      nivo=odNivoa;ucitaj(nivo);crtaj();ploca.querySelector('#s-odakle').innerHTML=odakle();return;}
    var sta=b.dataset.sta;
    if(e.detail===0&&performance.now()-redTaster<600)return; // размак је већ обрађен на тастатури, па не сме да „кликне” и дугме
    if(sta==='nova'){nivo=odNivoa;krug=1;poeni=0;uvod();}
    else if(sta==='brza')uvodBrze();
    else if(sta==='igraj')igraj();
    else if(sta==='nastavi')igraj();
    else if(sta==='meni'){if(!brza)odNivoa=(faza==='kraj'&&srca>0)?0:nivo;meni();}
    else if(sta==='dalje')dalje();
    else if(sta==='krug'){krug++;nivo=0;uvod();}
    else if(sta==='opet'){poeni=poeniNaPocetku;uvod();}
  });
  stanjeEl.addEventListener('pointerdown',function(e){if(e.target.closest('.u-stani')){e.preventDefault();pauza();}});
  stanjeEl.addEventListener('click',function(e){if(e.target.closest('.u-stani'))pauza();});

  /* ---------- команде: миш, прсти и тастатура ---------- */
  // Мирна игра: комад се из понуде превуче на мрежу, а кратак додир или клик га окрене. Тастатуром: 1, 2 и 3 бирају комад, стрелице га воде, R га окреће, а размак ставља.
  // Брза игра: стрелице или крст; на пољу превлачење у страну помера комад, превлачење надоле га спушта, а кратак додир га окрене.
  var prst=null;
  function igraSe(){return faza==='igra'&&N&&N.stanje==='igra';}
  function uLogicke(e){var r=platno.getBoundingClientRect();return[(e.clientX-r.left)/r.width*W,(e.clientY-r.top)/r.height*H];}
  function mestoPonude(x,y){
    if(y<PY-5||y>PY+PV+4)return -1;
    for(var i=0;i<3;i++)if(x>=pX(i)-2.5&&x<pX(i)+PS+2.5)return i;
    return -1;
  }
  function uPolju(p,k,r){var m=mere(celije(p));return{k:stegni(k,0,KOL-m[0]),r:stegni(r,0,N.red-m[1])};}
  function pocetakKursora(){ // одакле креће комад који се води тастатуром: са места на које може да стане, најближег оном где је био претходни
    var p=N.ponuda[N.sel],stari=N.kur||{k:3,r:N.red-2},naj=null,r,k,d2;
    if(!p)return stari;
    for(r=0;r<N.red;r++)for(k=0;k<KOL;k++)if(staje(p,k,r)){d2=(k-stari.k)*(k-stari.k)+(r-stari.r)*(r-stari.r);if(!naj||d2<naj.d)naj={k:k,r:r,d:d2};}
    return naj?{k:naj.k,r:naj.r}:uPolju(p,stari.k,stari.r);
  }
  function izaberi(i){
    if(N.d.salter&&i){Igre.zvuk('tup');return;} // пред шалтером је на реду само први
    if(N.ponuda[i]){N.sel=i;N.kur=pocetakKursora();Igre.zvuk('okret');}
  }
  function sledeciKomad(d){
    if(N.d.salter){N.sel=0;if(N.ponuda[0]){N.kur=pocetakKursora();return true;}return false;}
    for(var j=1;j<=3;j++){var i=(N.sel+d*j+6)%3;if(N.ponuda[i]){N.sel=i;N.kur=pocetakKursora();return true;}}return false;}
  var POMAK={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1],KeyA:[-1,0],KeyD:[1,0],KeyW:[0,-1],KeyS:[0,1]}; // слова по месту на тастатури, па раде и са ћирилицом
  function tasterMirna(e,razmak){
    var kod=e.code,p,q;
    if(kod==='KeyT'&&N.tru){if(!e.repeat)zatrubi();return true;}
    if(N.vuce){if(kod==='KeyR'||razmak){if(!e.repeat)okreni(N.vuce.i);return true;}return false;} // док се комад носи мишем, R или размак га окрену
    if(!(POMAK[kod]||razmak||kod==='KeyR'||kod==='Tab'||/^(Digit|Numpad)[123]$/.test(kod)))return false;
    if(!tast||!N.ponuda[N.sel]||!N.kur){ // први тастер само покаже који је комад изабран и где ће стати
      tast=true;if(!N.ponuda[N.sel]&&!sledeciKomad(1))return true;
      N.kur=pocetakKursora();
      if(POMAK[kod]||razmak)return true;
    }
    p=N.ponuda[N.sel];
    if(POMAK[kod]){q=uPolju(p,N.kur.k+POMAK[kod][0],N.kur.r+POMAK[kod][1]);if(q.k!==N.kur.k||q.r!==N.kur.r)N.kur=q;else if(!e.repeat)Igre.zvuk('tup');}
    else if(kod==='KeyR'){if(!e.repeat)okreni(N.sel);}
    else if(kod==='Tab'){if(!e.repeat){sledeciKomad(e.shiftKey?-1:1);Igre.zvuk('okret');}}
    else if(razmak){if(!e.repeat){if(staje(p,N.kur.k,N.kur.r)){stavi(N.sel,N.kur.k,N.kur.r);sledeciKomad(1);}else Igre.zvuk('tup');}}
    else izaberi(+kod.slice(-1)-1);
    return true;
  }
  function tasterBrza(e,razmak){
    var kod=e.code;
    if(kod==='ArrowLeft'||kod==='KeyA'){if(!e.repeat){pomeri(-1);N.drzi.levo={t:.2};N.drzi.desno=null;}}
    else if(kod==='ArrowRight'||kod==='KeyD'){if(!e.repeat){pomeri(1);N.drzi.desno={t:.2};N.drzi.levo=null;}}
    else if(kod==='ArrowUp'||kod==='KeyW'||kod==='KeyR'){if(!e.repeat)okreniPad();}
    else if(kod==='ArrowDown'||kod==='KeyS'){if(!e.repeat)N.mek=true;}
    else if(razmak){if(!e.repeat)baci();}
    else return false;
    return true;
  }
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
    if(e.key==='Escape'||e.code==='KeyP'){pauza();return;}
    if(N.stanje!=='igra'){if(razmak||POMAK[e.code])e.preventDefault();return;}
    if(N.brza?tasterBrza(e,razmak):tasterMirna(e,razmak)){e.preventDefault();if(razmak)redTaster=performance.now();}
  });
  window.addEventListener('keyup',function(e){
    if((e.key===' '||e.key==='Spacebar'||e.key==='Enter')&&performance.now()-redTaster<600)e.preventDefault(); // да пуштање размака не „кликне” дугме
    if(!N||!N.brza)return;
    if(e.code==='ArrowLeft'||e.code==='KeyA')N.drzi.levo=null;
    else if(e.code==='ArrowRight'||e.code==='KeyD')N.drzi.desno=null;
    else if(e.code==='ArrowDown'||e.code==='KeyS')N.mek=false;
  });
  document.addEventListener('visibilitychange',function(){
    if(document.hidden)pauza();
    else if(!prikaz.hidden&&N&&faza!=='pauza')pokreni();
  });

  function smerOd(dx,dy){return Math.abs(dx)>Math.abs(dy)?(dx<0?'levo':'desno'):(dy<0?'gore':'dole');}
  // Крст (само у брзој игри): лево и десно померају комад, а док се држе, комад клизи; горе га окреће; доле га спушта док се држи.
  [$('s-krst'),$('s-krst2')].forEach(function(k){
    var drzi=null,sad=null;
    function ugasi(){
      if(!sad)return;
      k.querySelector('.k-'+sad).classList.remove('on');
      if(N&&N.brza){if(sad==='dole')N.mek=false;else if(sad!=='gore')N.drzi[sad]=null;}
      sad=null;
    }
    function pritisak(e){
      var r=k.getBoundingClientRect(),dx=e.clientX-(r.left+r.width/2),dy=e.clientY-(r.top+r.height/2);
      if(Math.sqrt(dx*dx+dy*dy)<r.width*.07)return;
      var s=smerOd(dx,dy);
      if(s===sad)return;
      ugasi();sad=s;k.querySelector('.k-'+s).classList.add('on');
      if(!igraSe()||!N.brza)return;
      if(s==='gore')okreniPad();
      else if(s==='dole')N.mek=true;
      else{pomeri(s==='levo'?-1:1);N.drzi[s]={t:.22};}
    }
    k.addEventListener('pointerdown',function(e){e.preventDefault();drzi=e.pointerId;try{k.setPointerCapture(e.pointerId);}catch(x){}pritisak(e);});
    k.addEventListener('pointermove',function(e){if(e.pointerId===drzi)pritisak(e);});
    function pusti(e){if(e.pointerId!==drzi)return;drzi=null;ugasi();}
    k.addEventListener('pointerup',pusti);k.addEventListener('pointercancel',pusti);
    k.addEventListener('contextmenu',function(e){e.preventDefault();});
  });
  teren.addEventListener('pointerdown',function(e){
    if(!igraSe()||e.target.closest('.krst')||e.target.closest('.u-ploca'))return;
    if(e.pointerType==='mouse'&&e.button!==0)return;
    var q,i;
    if(N.brza){ // брза игра: прст по пољу помера, спушта и окреће комад који пада
      prst={id:e.pointerId,x:e.clientX,y:e.clientY,y0:e.clientY,t:performance.now(),vukao:false,dole:false,naPolju:e.target===platno};
      if(e.pointerType!=='mouse')e.preventDefault();
      return;
    }
    if(e.target!==platno||N.vuce)return;
    q=uLogicke(e);
    if(N.tru&&(q[0]-KX)*(q[0]-KX)+(q[1]-448)*(q[1]-448)<27*27){e.preventDefault();zatrubi();return;} // додир на трубу
    if(N.uzb&&(q[0]-KX)*(q[0]-KX)+(q[1]-448)*(q[1]-448)<27*27){e.preventDefault();Igre.zvuk(N.uzb.akt?'hop':'tup');natpis(KX-56,416,N.uzb.akt?'Муња је у понуди':'Муња стиже у узбуни',1.3);return;} // додир на муњу само каже кад она стиже
    i=mestoPonude(q[0],q[1]);
    if(i<0||!N.ponuda[i])return;
    if(N.d.salter&&i){N.ponuda[i].drm=.35;Igre.zvuk('tup');natpis(pX(i)+PS/2,PY+4,'Још чека на ред',1);return;}
    tast=false;
    N.vuce={i:i,id:e.pointerId,x:q[0],y:q[1],x0:q[0],y0:q[1],tip:e.pointerType,pomeren:false};
    try{platno.setPointerCapture(e.pointerId);}catch(x){}
    e.preventDefault();
  });
  window.addEventListener('pointermove',function(e){
    var v=N&&N.vuce,q,dx,dy,kor;
    if(v&&e.pointerId===v.id){
      q=uLogicke(e);v.x=q[0];v.y=q[1];
      if(!v.pomeren&&Math.max(Math.abs(v.x-v.x0),Math.abs(v.y-v.y0))>(v.tip==='mouse'?5:8)){v.pomeren=true;Igre.zvuk('hop');}
      return;
    }
    if(!prst||e.pointerId!==prst.id||!igraSe()||!N.brza)return;
    dx=e.clientX-prst.x;dy=e.clientY-prst.y;kor=platno.getBoundingClientRect().width/W*C*.8;
    if(Math.abs(dx)>=kor&&Math.abs(dx)>Math.abs(dy)){prst.vukao=true;pomeri(dx<0?-1:1);prst.x=e.clientX;prst.y=e.clientY;}
    else if(dy>=kor*1.2&&dy>Math.abs(dx)*1.5&&!prst.dole){prst.vukao=true;prst.dole=true;N.mek=true;}
  });
  function pusti(e){
    var v=N&&N.vuce,d,p,q;
    if(v&&e.pointerId===v.id){
      if(e.type==='pointercancel'||!igraSe()){N.vuce=null;return;}
      if(!v.pomeren){N.vuce=null;okreni(v.i);return;}
      q=uLogicke(e);v.x=q[0];v.y=q[1];d=duh();N.vuce=null;
      if(d)stavi(v.i,d.k,d.r);else if(v.y<PY-12)Igre.zvuk('tup');
      return;
    }
    if(!prst||e.pointerId!==prst.id)return;
    p=prst;prst=null;
    if(!N||!N.brza)return;
    if(p.dole){N.mek=false;if(igraSe()&&e.type!=='pointercancel'&&performance.now()-p.t<230)baci();return;} // кратак трзај надоле: комад одмах падне
    if(p.vukao||!p.naPolju||e.type==='pointercancel'||!igraSe()||performance.now()-p.t>500)return;
    okreniPad();
  }
  window.addEventListener('pointerup',pusti);window.addEventListener('pointercancel',pusti);
  platno.addEventListener('wheel',function(e){if(igraSe()&&N.vuce){e.preventDefault();okreni(N.vuce.i);}},{passive:false}); // точкић окреће комад који се носи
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
    platno.width=Math.round(w*dpr);platno.height=Math.round(h*dpr);raz=platno.width/W;pozadina=null;tama=null;
    crtaj();
  }
  Igre.igre.skele={otvori:function(){
    meri();
    if(faza==='meni'||!N)meni();else if(faza==='igra')pauza();else{crtaj();if(faza!=='pauza')pokreni();}
  },meri:meri};
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(function(){pozadina=null;if(!radi)crtaj();});
})();

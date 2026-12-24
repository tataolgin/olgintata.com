// Преко Црвене линије: Плавка или Мрачко прелазе Црвену линију са зрнца на зрнце, као на чамцима.
// Један притисак је један корак, у четири смера. Поље има 9 колона и 12 редова од по 40 јединица (360 са 480).
// Ниво се додаје у низ NIVOI (обале, траке са зрнцима и оно што је у њему ново), а слика његових обала у OBALE и боје тла у TLO.
(function(){
  var $=Igre.$,esc=Igre.esc,P=Igre.pamti.linija;
  var prikaz=$('p-crvena-linija'),teren=$('c-teren'),sto=$('c-sto'),polje=$('c-polje'),platno=$('c-platno'),ploca=$('c-ploca'),stanjeEl=$('c-stanje');
  var c=platno.getContext('2d');
  var W=360,H=480,C=40,KOL=9,KORAK=1/120;
  var SRCA=3;
  var SKOK=.15;               // колико секунди траје један корак
  var DOSEG=26;               // колико средина зрнца сме да буде далеко од лика да би корак успео (зрнце је широко 40)
  var TAKT=1.7;               // Бубањ: колико секунди прође између два откуцаја
  var STARO=[4.4,1.3,1.7,.4]; // старо зрнце: колико је ту, колико се Гутач најављује, колико зрнца нема и колико се ново појављује
  var STARO_UK=STARO[0]+STARO[1]+STARO[2]+STARO[3];
  var VATRA=[5,1,3],MIRNO=.62,JAKO=2.05; // Тирова ватра: колико секунди је мирна, колико се најављује и колико је јака; и колико је тада струја брза
  var FENJER=90;              // докле светли фењер
  var VELIK=1;                // колики је лик на пољу (1: висок као један ред)
  var GRELIN=[1.6,4.6,5,1,.8],GRELIN_UK=13; // Грелинов сат: колико секунди Грелина нема, колико их је по један, колико по два, колико трепћу пред оброк и колико траје оброк
  var TRUBA=9;                // колико секунди после трубе нема уљеза
  var POJAS=22;               // колико брзо носи трака од слузи
  var DUG=1.7;                // колико пута дуже траје Адреналинов дуги скок
  var KARTA=2.6;              // колико секунди две различите сличице остају окренуте
  var TOPI=[2.6,3.4];         // масна капљица: колико секунди се топи кад лик стане на њу и колико после тога стиже нова
  var SUMRAK=[5.5,6];         // Сумрак на Перону: колико секунди траје дан, а колико сумрак
  var CEV=[.3,.5,.3];         // цев Поште: колико траје улазак, лет и излазак
  var LIK={plavka:{ime:'Плавка',ostao:'Плавка је остала'},mracko:{ime:'Мрачко',ostao:'Мрачко је остао'}};
  if(!LIK[P.lik])P.lik=LIK[Igre.pamti.merd.lik]?Igre.pamti.merd.lik:'plavka'; // исти лик као у игрици „Уз мердевине”, док се не изабере други
  P.pr=P.pr||{};P.zv=P.zv||{}; // по имену нивоа: пређен, и пређен са свим звездицама

  /* ---------- нивои ---------- */
  // gore, dole: колико редова имају друга обала и обала са које се креће. Између њих су trake, одозго надоле; заједно увек 12 редова.
  // Трака: s је смер (1 удесно, -1 улево), v брзина, z зрнца: [прва колона, колико их је у низу, 's' ако су стара]. {sprud:true} је копно усред струје.
  // zvezde: [која трака или спруд по реду, колона]. nosi: шта лик носи. odKoga: житељ који га испраћа са доње обале.
  // Уместо траке са зрнцима ред може бити и: {sprud:true,pojas:-1} трака од слузи која носи улево, {ulica:true,s,v,z:[колоне]} улица по којој неко јури,
  // {ulica:true,pruga:true,...} пруга са искрама, {brzak:true} брзак без зрнаца (преко њега само са залетом) и {mirna:true} мирна вода без зрнаца (преко ње само по мрежи).
  // Трећи члан у опису зрнаца: 's' стара зрнца, 'g' Грелинов сплав, 'G' Грелинов сплав који стигне тек пред оброк.
  // Новине нивоа 25 и даље: topi (свака капљица се топи чим лик стане на њу); svetla (сплавови у три боје: 'c' црвени, 'z' зелени, 'p' плави;
  // носе само они чију боју има светло, а светло мењају лампе на плочама: ствари 'svetlo0', 'svetlo1' и 'svetlo2');
  // sumrak (смењују се дан и сумрак; ред {kamen:'.ox..o...'} је камење које стоји: 'o' чврст, 'x' климав, '.' нема га.
  // Дању се види какво је, али не носи; у сумрак носи, али је све сиво);
  // {zid:true} је ред преко ког се не може; blok:[колоне] су пакети на плочама спруда, ни на њих се не може;
  // cevi:[[ред,колона, ред,колона, боја]] су парови отвора (редови као код ствари): ко стане на један, излети на другом.
  var NIVOI=[
    {id:'zrnca',ime:'Црвена линија',telo:'крв',zitelj:'Црвена зрнца',
     uvod:['Преко Црвене линије прелази се на црвеним зрнцима, као на чамцима.',
       'Сачекај да зрнце дође пред тебе, па скочи на њега. %K Тако иди са зрнца на зрнце, све до друге обале!',
       'Ако упаднеш у струју, она те врати на обалу и изгубиш једно срце.'],
     gore:4,dole:4,
     trake:[{s:1,v:15,z:[[0,3],[5,3]]},{s:-1,v:18,z:[[1,3],[6,2]]},{s:1,v:16,z:[[0,3],[4,3]]},{s:-1,v:14,z:[[0,3],[5,3]]}],
     zvezde:[[3,6],[2,1],[1,2],[0,6]]},
    {id:'mehovi',ime:'Мехови',telo:'плућа',zitelj:'Мехови',kuglice:true, // свако зрнце чека куглицу, а друга обала се отвара кад је сва добију
     uvod:['Мехови су две дворане пуне балончића. Ту зрнца узимају куглице кисеоника и поцрвене.',
       'Ова тамна зрнца још чекају своју куглицу. Стани на свако од њих и добиће је!',
       'Кад сва зрнца поцрвене, пређи на другу обалу.'],
     gore:4,dole:4,
     trake:[{s:-1,v:17,z:[[0,2],[4,3]]},{s:1,v:20,z:[[1,2],[5,2]]},{s:-1,v:16,z:[[0,3],[5,2]]},{s:1,v:19,z:[[0,2],[4,2]]}],
     zvezde:[[3,4],[2,1],[0,5]]},
    {id:'cedulja',ime:'Цедуља за оставу',telo:'гуштерача и јетра',zitelj:'Чувар оставе',odKoga:'Достављачица Глукагон',nosi:'cedulja',
     uvod:['Достављачица Глукагон носи цедуље за оставу, а данас јој помажеш ти.',
       'Однеси цедуљу преко Црвене линије, до Чувара оставе у Великој радионици.',
       'На спруду у средини можеш да предахнеш. Ако после упаднеш у струју, она те врати на спруд, а не на почетак.'],
     gore:3,dole:2,
     trake:[{s:1,v:24,z:[[0,2],[3,2],[6,2]]},{s:-1,v:20,z:[[0,3],[5,2]]},{s:1,v:26,z:[[1,2],[5,3]]},{sprud:true},
       {s:-1,v:22,z:[[0,3],[5,3]]},{s:1,v:18,z:[[0,2],[3,2],[6,2]]},{s:-1,v:24,z:[[1,3],[6,2]]}],
     zvezde:[[6,2],[5,7],[4,6],[3,1],[3,7],[1,1],[0,4]]},
    {id:'pumpa',ime:'Велика пумпа',telo:'срце',zitelj:'Велика пумпа',nosi:'pismo',takt:true, // kor: за колико колона се трака помери на један откуцај
     uvod:['Велика пумпа гура крв кроз цео град. У свом зиду има Бубањ, који сам даје такт.',
       'На сваки удар Бубња зрнца јурну, па стану. Скачи док мирују и однеси писмо Великој пумпи!'],
     gore:3,dole:2,
     trake:[{s:1,kor:1,z:[[0,2],[4,2],[7,1]]},{s:-1,kor:1,z:[[1,2],[5,2]]},{s:-1,kor:2,z:[[0,3],[5,2]]},{sprud:true},
       {s:1,kor:1,z:[[0,2],[4,2]]},{s:-1,kor:1,z:[[2,3],[7,1]]},{s:1,kor:1,z:[[0,2],[3,2],[6,2]]}],
     zvezde:[[6,3],[5,3],[4,0],[3,0],[3,8],[2,6],[0,7]]},
    {id:'gutaci',ime:'Стража Телограда',telo:'бела крвна зрнца',zitelj:'Гутачи',nosi:'pismo',
     uvod:['Гутачи су велики, бели и меки. Гутају уљезе, мрвице и стара крвна зрнца.',
       'Бледа зрнца су стара. Кад се Гутач појави испод зрнца, брзо скочи даље!',
       'На црвеним зрнцима можеш да стојиш колико хоћеш. Писмо носиш Гутачима.'],
     gore:2,dole:2,
     trake:[{s:-1,v:22,z:[[0,2],[4,2,'s'],[7,1]]},{s:1,v:26,z:[[0,3,'s'],[5,2]]},{s:-1,v:20,z:[[1,2],[4,1,'s'],[6,2]]},{s:1,v:24,z:[[0,2,'s'],[3,2],[7,1,'s']]},{sprud:true},
       {s:-1,v:22,z:[[0,3],[5,2,'s']]},{s:1,v:20,z:[[0,2,'s'],[3,2],[6,2,'s']]},{s:-1,v:24,z:[[1,3],[6,2]]}],
     zvezde:[[7,2],[6,7],[5,5],[4,4],[3,0],[2,4],[1,1],[0,7]]},
    {id:'brda',ime:'Бубрежна брда',telo:'бубрези',zitelj:'Бубрићи',nosi:'pismo',
     // hod: трака не иде укруг, него зрнца иду толико колона до сита, па назад. faza: где су на почетку (0 лево, 1 десно)
     uvod:['Бубрићи процеде крв и скоро све врате назад. Црвена зрнца су превелика за њихова сита.',
       'Зато овде зрнца не иду укруг: дођу до сита, па се врате. Сачекај да зрнце дође до тебе и однеси писмо Бубрићима!'],
     gore:2,dole:2,
     trake:[{hod:2,v:26,z:[[0,2],[5,2]]},{hod:6,v:40,z:[[0,3]],faza:.6},{hod:3,v:30,z:[[0,2],[4,2]],faza:.3},{hod:5,v:34,z:[[0,4]]},{sprud:true},
       {hod:6,v:38,z:[[0,3]],faza:.5},{hod:3,v:28,z:[[0,2],[4,2]]},{hod:4,v:30,z:[[0,3],[4,1]],faza:.8}],
     zvezde:[[7,4],[6,0],[5,1],[4,2],[4,6],[3,3],[1,2],[0,5]]},
    {id:'ostrvca',ime:'Острвца',telo:'гуштерача',zitelj:'Инсулин',zx:120,
     uvod:['Беле коцкице су шећер у крви. Инсулин је кључар: отвара ћелијама врата за шећер.',
       'Стани на зрнце које носи коцкицу и узећеш је. Однеси је до врата на другој обали, па се врати по следећу.',
       'Свака врата чекају по једну коцкицу, а ти можеш да носиш само једну одједном.'],
     gore:3,dole:2,
     trake:[{s:1,v:22,z:[[0,2],[4,3]]},{s:-1,v:26,z:[[0,3],[5,2]]},{s:1,v:20,z:[[1,2],[5,2]]},{sprud:true},
       {s:-1,v:24,z:[[0,3],[5,2]]},{s:1,v:22,z:[[0,2],[3,2],[6,2]]},{s:-1,v:20,z:[[1,3],[6,2]]}],
     kocke:[[6,2],[5,6],[4,1],[2,5],[1,6],[0,0]],vrata:[1,4,7], // kocke: [трака, колона]. vrata: колоне на другој обали
     zvezde:[[6,7],[5,0],[3,4],[2,1],[1,1],[0,5]]},
    {id:'siti',ime:'Трка до Главне станице',telo:'од црева до мозга',zitelj:'Сити гласници',trka:true,
     uvod:['Сити гласници после јела јаве Главној станици да је доста. Најмањи стиже последњи.',
       'Крећу кад и ти. Можеш ли на другу обалу пре њих?',
       'Не брини ако не успеш: поени те чекају за свако место.'],
     gore:2,dole:2,start:4,
     trake:[{s:1,v:24,z:[[0,2],[4,2],[7,1]]},{s:-1,v:28,z:[[0,3],[5,2]]},{s:1,v:22,z:[[1,2],[5,3]]},{s:-1,v:26,z:[[0,2],[3,2],[6,2]]},{sprud:true},
       {s:1,v:24,z:[[0,3],[5,2]]},{s:-1,v:20,z:[[0,2],[4,3]]},{s:1,v:22,z:[[1,3],[6,2]]}],
     zvezde:[[7,2],[6,5],[5,6],[4,8],[3,4],[2,6],[1,1],[0,5]]},
    {id:'leptir',ime:'Лептир-кула',telo:'штитна жлезда, у врату',zitelj:'Ложач Тиро',nosi:'pismo',vatra:true,
     uvod:['Ложач Тиро чува ватру у граду: од њега зависи колико брзо ради цео град.',
       'Кад ватра букне, и струја јурне. Тада сачекај на обали или на спруду, а крени кад се ватра смири.'],
     gore:3,dole:2,
     trake:[{s:-1,v:24,z:[[0,2],[4,2]]},{s:1,v:28,z:[[0,3],[5,2]]},{s:-1,v:22,z:[[1,2],[5,2]]},{sprud:true},
       {s:1,v:26,z:[[0,2],[4,3]]},{s:-1,v:24,z:[[0,3],[5,2]]},{s:1,v:22,z:[[1,2],[4,2],[7,1]]}],
     zvezde:[[6,2],[5,6],[4,5],[3,2],[3,6],[2,5],[1,1],[0,4]]},
    {id:'gradiliste',ime:'Градилиште',telo:'крајеви костију, где дете расте',zitelj:'Градитељи',odKoga:'Ига',nosi:'svezanj',rast:3, // rast: колико пута обала порасте
     uvod:['Ига носи грађу на крајеве костију, где дете расте. Данас јој помажеш ти.',
       'Однеси свежањ дасака Градитељима на другу обалу. Они додају нов слој, па обала порасте теби у сусрет!',
       'По следећи свежањ враћаш се кроз цев. Потребна су три.'],
     gore:4,dole:2,
     trake:[{s:1,v:22,z:[[0,3],[5,2]]},{s:-1,v:26,z:[[0,2],[4,3]]},{s:1,v:24,z:[[1,2],[5,2]]},{sprud:true},
       {s:-1,v:22,z:[[0,3],[5,2]]},{s:1,v:26,z:[[0,2],[3,2],[6,2]]}],
     zvezde:[[5,7],[5,3],[4,1],[4,6],[3,0],[3,8]]},
    {id:'noc',ime:'Ноћ у Магацинима',telo:'масно ткиво',zitelj:'Чувар залиха Лептин',zdole:true,nosi:'pismo',mrak:true, // zdole: житељ је на обали са које се креће
     uvod:['Ноћ је. Чувар залиха Лептин јавља Станици да су залихе у реду, а ноћу је има највише.',
       'Понеси њено писмо и њен фењер. Фењер осветљава само оно што ти је близу, па гледај добро пре сваког корака!'],
     gore:2,dole:2,
     trake:[{s:1,v:16,z:[[0,3],[5,3]]},{s:-1,v:19,z:[[0,2],[3,2],[6,2]]},{s:1,v:17,z:[[1,3],[6,2]]},{sprud:true},
       {s:-1,v:18,z:[[0,3],[5,2]]},{s:1,v:15,z:[[0,2],[3,3],[7,1]]},{s:-1,v:20,z:[[1,3],[6,2]]},{s:1,v:16,z:[[0,3],[5,3]]}],
     zvezde:[[7,1],[6,7],[5,4],[4,0],[3,2],[3,6],[1,4],[0,6]]},
    {id:'zagrljaj',ime:'Загрљај',telo:'хипоталамус и хипофиза, у мозгу',zitelj:'Окситоцин',dvoje:true,
     uvod:['Окситоцин је гласник повезивања. Помаже кад се загрлимо.',
       'Плавка и Мрачко су на две обале. Прво једно доведи до спруда у средини, па онда друго, са друге обале.',
       'Кад се сретну, загрлиће се!'],
     gore:2,dole:2,
     trake:[{s:-1,v:24,z:[[0,3],[5,2]]},{s:1,v:28,z:[[0,2],[4,2],[7,1]]},{s:-1,v:22,z:[[1,3],[6,2]]},{s:1,v:26,z:[[0,2],[4,3]]},{sprud:true},
       {s:-1,v:24,z:[[0,3],[5,2]]},{s:1,v:28,z:[[0,2],[3,2],[6,2]]},{s:-1,v:22,z:[[1,3],[6,2]]}],
     zvezde:[[7,2],[6,7],[5,1],[4,0],[4,8],[3,5],[2,2],[1,5],[0,1]]},
    {id:'mlin',ime:'Млин',telo:'желудац',zitelj:'Грелин',nosi:'pismo',grelin:true, // Грелинови сплавови долазе и нестају по Грелиновом сату
     uvod:['Грелин је гласник глади и прави се у Млину. Пред оброк га има скоро двапут више, а после јела нестане.',
       'Такви су и његови жути сплавови: кад зазвони за оброк, нестану сви!',
       'Гледај сат на обали. Пре звона пређи на црвено зрнце или на копно. Писмо носиш Грелину.'],
     gore:3,dole:2,
     trake:[{s:1,v:20,z:[[0,2],[3,1,'g'],[4,1,'G'],[6,1,'g'],[7,1,'G']]},{s:-1,v:23,z:[[1,2],[4,1,'G'],[5,1,'g'],[7,1,'G'],[8,1,'g']]},{s:1,v:19,z:[[0,1],[2,1,'g'],[3,1,'G'],[5,2],[8,1,'g']]},{sprud:true},
       {s:-1,v:22,z:[[0,2],[3,1,'G'],[4,1,'g'],[6,1,'G'],[7,1,'g']]},{s:1,v:20,z:[[1,2],[4,1,'g'],[5,1,'G'],[7,1,'g'],[8,1,'G']]},{s:-1,v:21,z:[[0,2],[2,1,'G'],[3,1,'g'],[5,1],[6,1,'g']]}],
     zvezde:[[6,3],[5,4],[4,7],[3,1],[3,7],[2,5],[1,4],[0,3]]},
    {id:'perle',ime:'Доњи град',telo:'црева',zitelj:'Радници на зиду',zdole:true,
     // lanac: којим редом иду перле (0 жута, 1 зелена, 2 плава, 3 љубичаста). perle: [трака, колона, боја]
     uvod:['Радници на зиду Доњег града расклапају ланце из хране у шарене перле. Од перли тело склапа своје ланце.',
       'Склопи један и ти: узимај перле редом који је нацртан горе.',
       'Готов ланац однеси на другу обалу.'],
     gore:3,dole:2,
     trake:[{s:-1,v:20,z:[[0,3],[5,2]]},{s:1,v:24,z:[[1,2],[5,3]]},{s:-1,v:21,z:[[0,2],[3,2],[7,1]]},{sprud:true},
       {s:1,v:22,z:[[0,3],[5,2]]},{s:-1,v:25,z:[[1,2],[4,2],[7,1]]},{s:1,v:20,z:[[0,2],[4,3]]}],
     lanac:[0,2,1,3,0,2],perle:[[6,1,0],[6,5,1],[5,4,2],[4,1,1],[4,6,3],[2,3,3],[2,7,2],[1,6,0],[0,1,2]],
     zvezde:[[6,4],[5,7],[3,1],[3,7],[2,0],[1,2],[0,5]]},
    {id:'vaga',ime:'Стрпљење',telo:'црева',zitelj:'Серотонин',nosi:'pismo',mirno:true, // сваки корак узбурка струју, а мировање је смири
     uvod:['Серотонин се скоро сав прави у Доњем граду. Мали део ради у Горњем граду и помаже да се стрпљиво сачека.',
       'Сваки твој корак узбурка струју, па зрнца јурну. Кад мирно стојиш, струја се смири.',
       'Не жури: после корака сачекај да се вага умири. Писмо носиш Серотонину.'],
     gore:3,dole:2,
     trake:[{s:1,v:34,z:[[0,2],[4,2]]},{s:-1,v:38,z:[[0,3],[5,2]]},{s:1,v:32,z:[[1,2],[5,2]]},{sprud:true},
       {s:-1,v:36,z:[[0,2],[4,3]]},{s:1,v:34,z:[[0,2],[3,2],[6,2]]},{s:-1,v:30,z:[[1,3],[6,2]]}],
     zvezde:[[6,2],[5,6],[4,5],[3,0],[3,8],[2,5],[1,1],[0,4]]},
    {id:'nos',ime:'Ваздушна капија',telo:'нос',zitelj:'Метлари',nosi:'pismo',
     uvod:['У Ваздушној капији Метлари метлицама гурају траку од слузи ка грлу.',
       'Трака носи све што на њу стане, па и тебе. Закорачи даље пре него што те однесе до краја!',
       'Што трака однесе, оде у Млин. Писмо носиш Метларима.'],
     gore:2,dole:2,
     trake:[{s:-1,v:20,z:[[0,3],[5,2]]},{s:1,v:23,z:[[1,2],[5,3]]},{sprud:true,pojas:-1},{s:1,v:21,z:[[0,3],[5,2]]},{sprud:true},
       {s:1,v:22,z:[[0,2],[3,2],[6,2]]},{sprud:true,pojas:-1},{s:1,v:20,z:[[0,3],[5,3]]}],
     zvezde:[[7,6],[6,1],[5,3],[4,0],[4,8],[3,6],[2,1],[1,6],[0,1]]},
    {id:'ipsilon',ime:'Ипсилонке',telo:'антитела',zitelj:'Обележивачи и Ипсилонке',
     // uljezi: [трака, колона] зрнаца на којима се возе уљези. stvari: [ред као код звездица (-1 је друга обала, а број трака ова), колона, шта лежи на плочи]
     uvod:['На зрнцима се возе уљези. Обележивачи за својим машинама праве Ипсилонке, налепнице у облику слова Y.',
       'Узми Ипсилонку код машине, па скочи на зрнце са уљезом. Обележеног уљеза Гутач лакше нађе.',
       'Без Ипсилонке не скачи на уљеза: гурнуће те у струју!'],
     gore:2,dole:2,
     trake:[{s:-1,v:20,z:[[0,3],[5,2]]},{s:1,v:22,z:[[1,2],[5,3]]},{s:-1,v:19,z:[[0,2],[3,2],[7,1]]},{s:1,v:21,z:[[0,3],[5,2]]},{sprud:true},
       {s:-1,v:22,z:[[1,3],[6,2]]},{s:1,v:20,z:[[0,2],[4,3]]},{s:-1,v:18,z:[[0,3],[5,3]]}],
     uljezi:[[7,6],[6,1],[5,2],[2,4],[0,1]],stvari:[[8,7,'ipsilon'],[4,1,'ipsilon'],[4,7,'ipsilon'],[-1,1,'ipsilon']],
     zvezde:[[7,1],[6,5],[5,7],[4,4],[3,1],[2,0],[1,6],[0,5]]},
    {id:'trubaci',ime:'Трубачи',telo:'бела крвна зрнца',zitelj:'Трубачи',nosi:'pismo',truba:true, // труба на спруду: Гутачи прогутају све уљезе, па неко време има места
     uvod:['Трубачи се сами не боре. Кад виде комадић уљеза, трубом позову остале.',
       'На зрнце са уљезом не скачи: гурнуће те у струју! На спруду стани на трубу и Гутачи ће прогутати све уљезе.',
       'Пожури преко док не стигну нови! Писмо носиш Трубачима.'],
     gore:2,dole:2,
     trake:[{s:1,v:22,z:[[0,3],[5,2]]},{s:-1,v:24,z:[[1,2],[4,3]]},{s:1,v:20,z:[[0,2],[4,2],[7,1]]},{sprud:true},
       {s:-1,v:21,z:[[0,3],[5,3]]},{s:1,v:19,z:[[0,2],[3,2],[6,2]]},{s:-1,v:22,z:[[1,3],[6,2]]},{s:1,v:20,z:[[0,3],[4,3]]}],
     uljezi:[[0,0],[0,1],[0,5],[0,6],[1,1],[1,4],[1,5],[1,6],[2,0],[2,4],[2,5],[2,7],[4,1],[5,3],[6,7],[7,5]],stvari:[[3,4,'truba']],
     zvezde:[[7,1],[6,2],[5,7],[4,6],[3,0],[3,8],[2,1],[1,2],[0,2]]},
    {id:'album',ime:'Памтишин албум',telo:'бела крвна зрнца',zitelj:'Памтиша',
     // karte: [ред као код ствари (број трака је ова обала), колона, врста вируса]; од сваке врсте по две. Леже на плочама, да стоје у месту.
     uvod:['Памтиша у албум лепи сваког уљеза кога стража сретне, да га препозна ако се врати.',
       'На плочама леже окренуте сличице. Стани на сличицу и она се окрене. Запамти где је која!',
       'Окрени две исте једну за другом и Памтиша ће их залепити. Пун албум отвара другу обалу!'],
     gore:3,dole:2,
     trake:[{s:1,v:18,z:[[0,3],[5,2]]},{s:-1,v:20,z:[[1,2],[5,3]]},{sprud:true},{s:1,v:17,z:[[0,2],[3,2],[7,1]]},{sprud:true},
       {s:-1,v:19,z:[[0,3],[5,2]]},{s:1,v:21,z:[[1,2],[4,2],[7,1]]}],
     karte:[[7,1,0],[7,7,1],[4,1,2],[4,7,0],[2,1,1],[2,7,2]],
     zvezde:[[6,5],[5,1],[4,4],[3,4],[2,4],[1,6],[0,1]]},
    {id:'tiha',ime:'Тиха река',telo:'лимфа',zitelj:'Извиђачи',zdole:true,nosi:'tacna',tiha:true,reka:['#d8d2a2','#cfc893'],
     // tiha: зрнца се помере тек кад лик закорачи; kor: за колико колона. reka: боје струје.
     uvod:['Тиха река нема своју пумпу: тече само кад се мишићи покрећу и кад дишемо.',
       'Зато се зрнца помере тек кад закорачиш: један твој корак, један њихов. Ако зрнце није пред тобом, закорачи у страну.',
       'Комадић уљеза на тацни носиш у Стражарницу, као Извиђачи.'],
     gore:2,dole:2,
     trake:[{s:1,kor:1,z:[[1,3],[6,2]]},{s:-1,kor:2,z:[[0,2],[4,2]]},{s:1,kor:1,z:[[2,3],[7,1]]},{sprud:true},
       {s:-1,kor:1,z:[[0,3],[5,3]]},{s:1,kor:2,z:[[0,2],[3,2],[6,2]]},{s:-1,kor:1,z:[[1,2],[4,3]]},{s:1,kor:1,z:[[0,3],[5,2]]}],
     zvezde:[[7,6],[6,1],[5,3],[4,6],[3,2],[3,6],[2,7],[1,4],[0,2]]},
    {id:'skele',ime:'Скеле',telo:'кости',zitelj:'Зидари',mreze:1, // mreze: колико мрежа лик има на почетку
     uvod:['Зидари прво исплету мрежу, па на њу слажу калцијум. Тако праве нову кост.',
       'На мирној води нема зрнаца. Кад на њу закорачиш, твоја мрежа се сама разапне и станеш на њу.',
       'За сваки такав корак треба једна мрежа. Нове те чекају на обали и на спруду.'],
     gore:2,dole:2,
     trake:[{s:1,v:20,z:[[0,3],[5,2]]},{mirna:true},{mirna:true},{sprud:true},
       {s:-1,v:22,z:[[1,2],[5,3]]},{mirna:true},{s:1,v:21,z:[[0,2],[4,3]]},{s:-1,v:19,z:[[1,3],[6,2]]}],
     stvari:[[8,1,'mreza'],[3,7,'mreza']],
     zvezde:[[7,2],[6,5],[5,2],[5,6],[4,6],[3,1],[2,4],[1,4],[0,1]]},
    {id:'jutro',ime:'Јутро у граду',telo:'кора надбубрежне жлезде',zitelj:'Капетан Кортизол',nosi:'pismo',
     uvod:['Капетан Кортизол ујутру буди град. Сад су улице пуне: сви журе на посао!',
       'Пређи три улице тако да се ни са ким не судариш. Ко те закачи, гурне те корак уназад, али срце не губиш.',
       'Писмо носиш Капетану Кортизолу.'],
     gore:2,dole:2,
     trake:[{s:1,v:21,z:[[0,3],[5,2]]},{s:-1,v:23,z:[[1,2],[5,3]]},{s:1,v:20,z:[[0,2],[3,2],[7,1]]},{s:-1,v:22,z:[[0,3],[5,2]]},{sprud:true},
       {ulica:true,s:1,v:52,z:[0,3,6]},{ulica:true,s:-1,v:64,z:[1,5]},{ulica:true,s:1,v:44,z:[2,5,8]}],
     zvezde:[[7,7],[6,3],[5,1],[4,0],[4,8],[3,1],[2,4],[1,6],[0,1]]},
    {id:'kule',ime:'Надбубрежне куле',telo:'срж надбубрежне жлезде',zitelj:'Адреналин',nosi:'pismo',
     uvod:['Адреналин је гласник узбуне. Долази кад се уплашимо и за неколико откуцаја срца стигне свуда у граду.',
       'На брзаку нема зрнаца. Стани на муњу: Адреналин ти даје залет, па следећим кораком прескачеш цео ред!',
       'Скочи кад иза брзака наиђе зрнце. Писмо носиш Адреналину.'],
     gore:2,dole:2,
     trake:[{s:1,v:16,z:[[0,3],[5,3]]},{brzak:true,s:1},{sprud:true},{s:-1,v:16,z:[[0,3],[5,3]]},{brzak:true,s:-1},{sprud:true},
       {s:1,v:22,z:[[0,2],[4,3]]},{s:-1,v:20,z:[[1,3],[6,2]]}],
     stvari:[[5,1,'munja'],[2,7,'munja']],
     zvezde:[[7,2],[6,5],[5,7],[3,1],[3,6],[2,1],[0,1],[0,6]]},
    {id:'pruga',ime:'Узбунска пруга',telo:'симпатички нерви, низ кичму',zitelj:'Норадреналин',nosi:'pismo',
     uvod:['Узбунска пруга иде низ кичму и носи узбуну брже од сваког писма. На њеним жицама највише ради Норадреналин.',
       'По прузи јуре искре. Шина засветли пре него што искра наиђе: тада сачекај, па претрчи!',
       'Искра која те закачи кошта једно срце. Писмо носиш Норадреналину.'],
     gore:2,dole:2,
     trake:[{s:-1,v:22,z:[[0,3],[5,2]]},{s:1,v:24,z:[[1,2],[5,3]]},{sprud:true},{ulica:true,pruga:true,s:-1,v:150,z:[0]},{sprud:true},
       {ulica:true,pruga:true,s:1,v:110,z:[1,5.5]},{sprud:true},{s:1,v:20,z:[[0,3],[5,3]]}],
     zvezde:[[7,1],[6,0],[6,8],[5,4],[4,2],[4,6],[3,4],[2,1],[1,6],[0,1]]},
    {id:'hole',ime:'Холеова радионица',telo:'први део танког црева',zitelj:'Холе',nosi:'pismo',topi:true,reka:['#c4874a','#bb7c40'],
     // topi: уместо зрнаца плове масне капљице; она на коју лик стане топи се и нестане, па стигне нова
     uvod:['Холе ради одмах иза Млина. Кад стигне каша од хране, позове жуч, која помаже да се свари масноћа.',
       'Зато се масне капљице топе: чим станеш на једну, почне да нестаје. Не чекај дуго, скачи даље!',
       'Писмо носиш Холеу.'],
     gore:2,dole:2,
     trake:[{s:1,v:16,z:[[0,3],[5,3]]},{s:-1,v:18,z:[[1,3],[6,2]]},{sprud:true},{s:1,v:15,z:[[0,3],[4,3]]},{s:-1,v:17,z:[[0,2],[3,3],[7,1]]},{sprud:true},
       {s:1,v:16,z:[[1,3],[6,2]]},{s:-1,v:15,z:[[0,3],[5,3]]}],
     zvezde:[[7,1],[6,7],[5,1],[5,7],[4,4],[3,5],[2,4],[1,2],[0,6]]},
    {id:'peron',ime:'Перон',telo:'мрежњача, на дну ока',zitelj:'Чепићи',nosi:'pismo',svetla:true,start:5,reka:['#3d3558','#352e4f','rgba(255,255,255,.14)'],
     // svetla: у сваком делу само једна боја има сплавове у оба реда
     uvod:['На Перону, на дну ока, раде Чепићи: Црвени, Зелени и Плави. Сваки тим најјаче ради кад га обасја светлост његове боје.',
       'Стани на лампу: њено светло пробуди сплавове те боје, а остали заспе.',
       'Пре сваког преласка нађи боју које има у оба реда. Писмо носиш Чепићима.'],
     gore:2,dole:2,
     trake:[{s:1,v:19,z:[[1,2,'c'],[4,2,'z'],[7,2,'c']]},{s:-1,v:17,z:[[0,2,'c'],[3,2,'p'],[6,2,'c']]},{sprud:true},
       {s:1,v:18,z:[[1,2,'p'],[4,2,'c'],[7,2,'p']]},{s:-1,v:16,z:[[0,2,'p'],[3,2,'z'],[6,2,'p']]},{sprud:true},
       {s:1,v:19,z:[[1,2,'z'],[4,2,'p'],[7,2,'z']]},{s:-1,v:17,z:[[0,2,'z'],[3,2,'c'],[6,2,'z']]}],
     stvari:[[8,1,'svetlo0'],[8,4,'svetlo1'],[8,7,'svetlo2'],[5,1,'svetlo0'],[5,4,'svetlo1'],[5,7,'svetlo2'],[2,1,'svetlo0'],[2,4,'svetlo1'],[2,7,'svetlo2']],
     zvezde:[[7,6],[6,2],[5,2],[5,6],[4,0],[3,7],[2,2],[2,6],[1,1],[0,8]]},
    {id:'sumrak',ime:'Сумрак на Перону',telo:'мрежњача, на дну ока',zitelj:'Штапићи',nosi:'pismo',sumrak:true,reka:['#3f4d6c','#384562','rgba(255,255,255,.13)'],
     // у доњем делу је чврста цела једна колона; у горњем су два пута, сваки са једним кораком у страну
     uvod:['У сумрак на Перону раде Штапићи. Боје не виде, него само светло и тамно.',
       'Дању камење лежи под водом: зелено је чврсто, а црвено климаво. У сумрак га Штапићи подигну, али тада је све сиво.',
       'Запамти пут док је дан, па крени у сумрак! Писмо носиш Штапићима.'],
     gore:3,dole:2,
     trake:[{kamen:'.ox...xo.'},{kamen:'.oox.xoo.'},{kamen:'.xo..xo..'},{sprud:true},{kamen:'.o.o..o.x'},{kamen:'.x.o..o.o'},{kamen:'.o.x..o.x'}],
     zvezde:[[6,1],[5,6],[4,3],[3,0],[3,8],[1,1],[1,7]]},
    {id:'posta',ime:'Главна пошта',telo:'хипофиза, у мозгу',zitelj:'Стари поштар',nosi:'pismo',
     // цев Б води право преко зида; цев А води у леви џеп горњег спруда (две звездице), а до цеви В се стиже само десном страном
     uvod:['Главна пошта је мала као зрно грашка, а шаље писма по целом граду. Стари поштар дрема за шалтером.',
       'Преко зидова се не може. Стани на отвор цеви и излетећеш на отвору исте боје и истог слова.',
       'Носиш му налог са Станице.'],
     gore:2,dole:2,
     trake:[{zid:true},{sprud:true,blok:[4]},{s:1,v:17,z:[[0,3],[4,2],[7,1]]},{sprud:true},{zid:true},{sprud:true},
       {s:-1,v:19,z:[[0,2],[3,3],[7,1]]},{s:1,v:16,z:[[1,3],[5,2],[8,1]]}],
     cevi:[[5,7,1,1,0],[5,1,3,4,1],[1,7,-1,5,2]],
     zvezde:[[7,2],[6,4],[5,4],[3,8],[2,5],[1,0],[1,2]]}
  ];

  /* ---------- стање игре ---------- */
  var faza='meni';            // meni, uvod, igra, pauza, obala, kraj
  var nivo=0,krug=1,poeni=0,poeniNaPocetku=0,srca=SRCA,skupljeno=0;
  var odNivoa=0; // ниво од ког се креће: први који још није пређен
  while(odNivoa<NIVOI.length-1&&P.pr[NIVOI[odNivoa].id])odNivoa++;
  if(P.pr[NIVOI[odNivoa].id])odNivoa=0;
  var N=null,I=null;          // текући ниво и лик којим се управља
  var raz=1,pozadina=null,slike={},tama=null;
  var dodir=!!(window.matchMedia&&matchMedia('(any-pointer: coarse)').matches);

  function izmedju(a,b){return a+Math.random()*(b-a);}
  function mod(a,n){return((a%n)+n)%n;}
  function ukrug(d){return mod(d+W/2,W)-W/2;}       // најкраћи пут по траци која иде укруг
  function glatko(u){return u*u*(3-2*u);}
  function xKol(k){return k*C+C/2;}
  function kolX(x){return Math.max(0,Math.min(KOL-1,Math.round((x-C/2)/C)));}
  function yNa(r,zrnce){return r*C+(zrnce?23:28);}  // где су стопала онога ко стоји у том реду: на зрнцу или на копну
  function brzina(){return Math.min(2.2,1+(krug-1)*.14);} // сваки круг је бржи, али не без краја
  function brzinaUlice(){return 1+(brzina()-1)*.5;}        // гужва и искре у следећим круговима убрзавају упола мање
  function takt(){return TAKT/brzina();}                    // и Бубањ у следећем кругу удара чешће
  function mnozina(n,jedno,dva,pet){var a=n%10,b=n%100;return a===1&&b!==11?jedno:a>=2&&a<=4&&(b<12||b>14)?dva:pet;}

  function noviLik(lik,kol,red){
    return{lik:lik,x:xKol(kol),y:yNa(red,false),red:red,disk:null,st:'stoji',t:0,gleda:'dole',smer:1,mir:9,od:null,cilj:null,bafer:null,
      nosi:null,trep:0,dip:0,lift:0,udar:null,cp:{r:red,x:xKol(kol)},mreze:0,zalet:false};
  }
  function diskNa(tr,kol){for(var i=0;i<tr.diskovi.length;i++)if(Math.abs(tr.diskovi[i].x0-xKol(kol))<1)return tr.diskovi[i];return null;}
  function ucitaj(i){
    var d=NIVOI[i],j,starih=0;
    N={d:d,t:0,redovi:[],trake:[],ulice:[],zvezde:[],stvari:[],cestice:[],krugovi:[],natpisi:[],leti:[],
      rast:0,rastA:0,rastK:0,otk:0,vat:0,najava:0,dato:0,ukupno:0,predato:0,stiglo:0,mesto:0,kraj:0,zitSkok:0,posSkok:0,drugi:false,par:null,
      gu:0,nemir:0,potez:0,potezA:0,uljeza:0,obelezeno:0,trubaDo:-9,lanacI:0,prva:null,parova:0,karata:0,karte:[],nadjeno:[],svetlo:-1,svetloT:9,noc:0,sum:0,faz:0,cevi:[]};
    N.takt=!d.tiha&&d.trake.some(function(k){return !!k.kor;}); // има ли трака које иду на Бубањ
    for(j=0;j<d.gore;j++)N.redovi.push({tip:j===d.gore-1?'kej':'ukras'});
    d.trake.forEach(function(k,ti){
      if(k.zid){N.redovi.push({tip:'ukras',zid:true});return;} // зид: као украс, преко њега се не може
      if(k.sprud){N.redovi.push({tip:'sprud',pojas:k.pojas||0,blok:k.blok||null});return;} // pojas: трака од слузи, која носи улево (-1) или удесно (1)
      if(k.ulica){ // улица или пруга: копно по ком неко јури
        var u={tip:'ulica',r:N.redovi.length,s:k.s||1,v:k.v,pruga:!!k.pruga,pom:0,jure:k.z.map(function(kol,q){return{x0:xKol(kol),x:xKol(kol),f:ti*3+q};})};
        N.redovi.push(u);N.ulice.push(u);return;
      }
      var tr={r:N.redovi.length,s:k.s||1,v:k.v||(k.brzak?140:0),kor:k.kor||0,pom:0,vx:0,diskovi:[],klatno:!!k.hod,hod:(k.hod||0)*C,smerK:1,stoj:0,f:ti*37%11,brzak:!!k.brzak,mirna:!!k.mirna,kamen:!!k.kamen};
      if(tr.klatno)tr.pom=(k.faza||0)*tr.hod;
      (k.z||[]).forEach(function(p){
        var vr=p[2]||'',f=vr==='s'?mod(starih++*STARO_UK*.618,STARO_UK):0, // стара зрнца: групе нестају једна за другом, а не све одједном
            bj=d.svetla&&vr?'czp'.indexOf(vr):-1;if(bj>=0)vr='';          // сплав Чепића: тим коме припада
        for(var q=0;q<p[1];q++)tr.diskovi.push({tr:tr,x0:xKol((p[0]+q)%KOL),x:0,ima:true,st:0,k:0,dip:0,sjaj:0,staro:vr==='s',vrsta:vr==='s'?'':vr,
          f:f-q*.35,tamno:!!d.kuglice,kocka:false,kockaT:0,zv:null,tp:-1,boja:bj,bud:0});
      });
      if(k.kamen)for(var kq=0;kq<KOL;kq++){var zn=k.kamen.charAt(kq); // камен стоји у месту: kam 1 је чврст, 2 климав; dig: колико је подигнут из воде, pot: колико је потонуо
        if(zn==='o'||zn==='x')tr.diskovi.push({tr:tr,x0:xKol(kq),x:xKol(kq),ima:true,st:0,k:0,dip:0,sjaj:0,staro:false,vrsta:'',f:kq*1.3+ti,tamno:false,kocka:false,kockaT:0,zv:null,tp:-1,boja:-1,bud:0,
          stat:true,kam:zn==='x'?2:1,dig:0,pot:0});}
      N.ukupno+=d.kuglice?tr.diskovi.length:0;
      N.redovi.push({tip:'traka',traka:tr});N.trake.push(tr);
    });
    for(j=0;j<d.dole;j++)N.redovi.push({tip:j===0?'kej':'ukras'});
    N.rG=d.gore-1;N.rD=d.gore+d.trake.length; // редови по којима се хода на двема обалама
    function naDisk(p){var red=N.redovi[d.gore+p[0]];return red&&red.tip==='traka'?diskNa(red.traka,p[1]):null;}
    (d.zvezde||[]).forEach(function(z,j){
      var r=d.gore+z[0],red=N.redovi[r],dk=naDisk(z);
      if(dk){dk.zv={disk:dk,ima:true,f:j*1.7};N.zvezde.push(dk.zv);}
      else if(red.tip!=='traka'||red.traka.mirna)N.zvezde.push({x:xKol(z[1]),r:r,ima:true,f:j*1.7});
    });
    (d.kocke||[]).forEach(function(k){var dk=naDisk(k);if(dk)dk.kocka=true;});
    (d.uljezi||[]).forEach(function(p,j){var dk=naDisk(p);if(dk){dk.ulj={st:'tu',t:0,f:j*1.3};N.uljeza++;}});
    (d.perle||[]).forEach(function(p){var dk=naDisk(p);if(dk)dk.perla={b:p[2],ima:true,ne:-9};});
    N.karte=(d.karte||[]).map(function(p){return{r:d.gore+p[0],x:xKol(p[1]),v:p[2],lice:0,otkr:false,par:false,zatv:0};});N.karata=N.karte.length; // сличице на плочама
    // ствари које леже на плочама обала и спрудова: [ред као код звездица (-1 је друга обала), колона, шта]
    N.stvari=(d.stvari||[]).map(function(p,j){return{r:d.gore+p[0],k:p[1],x:xKol(p[1]),sta:p[2],ima:true,t:9,f:j};});
    N.vrata=(d.vrata||[]).map(function(k){return{x:xKol(k),puna:false,t:9};});
    N.cevi=(d.cevi||[]).map(function(p){return{a:{r:d.gore+p[0],x:xKol(p[1])},b:{r:d.gore+p[2],x:xKol(p[3])},boja:p[4],t:9,iz:null,u:null};}); // цеви Поште
    // где су житељи, заставица и цеви
    var yg=N.rG*C-20,yd=(N.rD+1)*C+20;
    N.zit=d.zdole?{x:d.zx||52,y:yd}:{x:d.zx||304,y:yg};
    N.pos=d.odKoga?{x:52,y:yd}:null;
    N.cilj=d.zdole?{x:300,y:yg+4}:N.zit;                 // куда пошиљка одлети
    N.zas=d.vrata||d.dvoje?null:{x:N.cilj.x-44,y:N.rG*C+9};
    N.cevG={x:xKol(8),y:N.rG*C-12};N.cevD={x:xKol(8),y:yd-2};
    N.album={x:150,y:yg-8};
    I=noviLik(P.lik,d.start===undefined?4:d.start,N.rD);I.nosi=d.nosi||null;I.fenjer=!!d.mrak;I.mreze=d.mreze||0;
    if(d.dvoje){N.par=noviLik(P.lik==='plavka'?'mracko':'plavka',4,N.rG);N.par.st='ceka';}
    N.trkaci=(d.trka?[[1,11.5,'#f2a14e',1.7],[2,9.6,'#9fd0ee',2.4],[7,7.6,'#f6b0c2',3.2]]:[]).map(function(k,j){
      var tk=noviLik('',k[0],N.rD);tk.trkac=true;tk.r=k[1];tk.boja=k[2];tk.pauza=k[3];tk.ceka=.9+j*.35;tk.stigao=0;tk.br=j;return tk;});
    N.najRed=N.rD;skupljeno=0;pozadina=null;
    [d.zitelj,d.odKoga].forEach(function(ime){if(ime)slikaZitelja(ime);});
    pomeriTrake(0,1);stara(0);
  }
  function slikaZitelja(ime){
    var z=Igre.zitelj(ime);if(!z||slike[ime])return;
    var s=new Image();s.src=Igre.slika(z.br);slike[ime]=s;
  }

  /* ---------- један корак игре ---------- */
  function otkucaj(t){ // колико је откуцаја прошло. Сваки откуцај има два замаха, а између откуцаја зрнца стоје.
    var T=takt(),n=Math.floor(t/T),u=t/T-n;
    return n+(u<.13?.6*glatko(u/.13):u<.2?.6:u<.33?.6+.4*glatko((u-.2)/.13):1);
  }
  function pomeriTrake(dt,m){
    N.trake.forEach(function(tr){
      var pre=tr.pom;
      if(tr.klatno){ // до сита, па назад
        if(tr.stoj>0)tr.stoj-=dt;
        else{
          tr.pom+=tr.smerK*tr.v*m*dt;
          if(tr.pom>=tr.hod){tr.pom=tr.hod;tr.smerK=-1;tr.stoj=.45;}
          else if(tr.pom<=0){tr.pom=0;tr.smerK=1;tr.stoj=.45;}
        }
      }else if(N.d.tiha)tr.pom=tr.s*tr.kor*C*N.potezA; // Тиха река тече само кад лик закорачи
      else if(tr.kor)tr.pom=tr.s*tr.kor*C*N.otk;
      else tr.pom+=tr.s*tr.v*m*dt;
      tr.vx=dt>0?(tr.pom-pre)/dt:0;
      if(!tr.klatno&&!tr.kor)tr.pom=mod(tr.pom,W);
      for(var i=0;i<tr.diskovi.length;i++){var d=tr.diskovi[i];d.x=d.stat?d.x0:tr.klatno?d.x0+tr.pom:mod(d.x0+tr.pom,W);}
    });
  }
  function stara(dt){ // зрнца која нестају и појављују се (стара, Грелини), и оно што је на зрнцима; на свима се смирује оно што се тренутно дешава
    var gu=mod(N.t+GRELIN[0]+.3,GRELIN_UK),gk=GRELIN[0]+GRELIN[1]+GRELIN[2];
    N.trake.forEach(function(tr){tr.diskovi.forEach(function(d){
      if(d.dip>0)d.dip=Math.max(0,d.dip-dt*6);
      if(d.sjaj>0)d.sjaj=Math.max(0,d.sjaj-dt*1.5);
      if(d.kam){d.dig+=stegni((N.noc||I.disk===d?1:0)-d.dig,-dt*3,dt*3);if(!d.ima&&d.pot<1)d.pot=Math.min(1,d.pot+dt*2.2);return;} // камен: у сумрак се подигне; онај под ликом остаје подигнут
      if(d.tp>=0){ // масна капљица се топи, нестане, па стигне нова
        d.tp+=dt;
        if(d.tp>=TOPI[0]+TOPI[1]){d.tp=-1;d.ima=true;d.sjaj=.7;}
        else{if(d.ima&&d.tp>=TOPI[0]&&I.disk===d&&I.st==='stoji'&&faza==='igra')natpis(d.x,I.y-48,'Истопила се!',1);d.ima=d.tp<TOPI[0];}
      }
      if(d.kockaT&&N.t>d.kockaT&&!d.kocka){d.kocka=true;d.kockaT=0;}
      if(d.boja>=0){d.ima=d.boja===N.svetlo;d.bud+=stegni((d.ima?1:0)-d.bud,-dt*4,dt*4);return;} // сплав Чепића носи само на светлу своје боје
      if(d.ulj)uljez(d,dt);
      if(d.mreza){d.t+=dt;return;}
      if(d.vrsta==='g'||d.vrsta==='G'){ // Грелин: један је ту од почетка, други стигне пред оброк, а после јела нестану оба
        var od=d.vrsta==='g'?GRELIN[0]:GRELIN[0]+GRELIN[1];
        if(gu<od-.4||gu>=gk+GRELIN[3]){d.st=2;d.k=0;}
        else if(gu<od){d.st=3;d.k=(gu-od+.4)/.4;}
        else if(gu<gk){d.st=0;d.k=0;}
        else{d.st=1;d.k=(gu-gk)/GRELIN[3];}
        d.ima=d.st!==2;return;
      }
      if(!d.staro)return;
      var u=mod(N.t+d.f,STARO_UK),st,k;
      if(u<STARO[0]){st=0;k=u/STARO[0];}
      else if((u-=STARO[0])<STARO[1]){st=1;k=u/STARO[1];}
      else if((u-=STARO[1])<STARO[2]){st=2;k=u/STARO[2];}
      else{st=3;k=(u-STARO[2])/STARO[3];}
      if(st===2&&d.st!==2&&faza==='igra'&&Math.abs(tr.r-I.red)<=1)Igre.zvuk('mnjam');
      d.st=st;d.k=k;d.ima=st!==2;
    });});
  }
  function uljez(d,dt){ // уљез на зрнцу: обележен, па га прогута Гутач; после трубе се врате нови
    var u=d.ulj;u.t+=dt;
    if(u.st==='obel'&&u.t>.55){u.st='guta';u.t=0;if(faza==='igra')Igre.zvuk('mnjam');}
    else if(u.st==='guta'&&u.t>1){u.st='nema';u.t=0;}
    else if(u.st==='nema'&&N.d.truba&&N.t>=N.trubaDo-.9){u.st='vraca';u.t=0;}
    else if(u.st==='vraca'&&u.t>.9){u.st='tu';u.t=0;if(I.disk===d&&I.st==='stoji'&&faza==='igra'){natpis(d.x,I.y-48,'Уљез!',1);pljus(I);}}
  }
  function xPosle(d,T){ // где ће зрнце бити за T секунди
    var tr=d.tr;
    if(d.stat)return d.x0;
    if(N.d.tiha)return mod(d.x0+tr.s*tr.kor*C*N.potez,W);
    if(tr.kor)return mod(d.x0+tr.s*tr.kor*C*otkucaj(N.t+T),W);
    if(tr.klatno)return Math.max(d.x0,Math.min(d.x0+tr.hod,d.x+tr.vx*T));
    return mod(d.x+tr.vx*T,W);
  }
  function najblizi(tr,x,T){ // зрнце које ће бити најближе тој тачки кад лик долети
    var naj=null,nd=1e9;
    tr.diskovi.forEach(function(d){
      if(!d.ima)return;
      var dx=xPosle(d,T)-x;if(!tr.klatno)dx=ukrug(dx);
      if(Math.abs(dx)<Math.abs(nd)){nd=dx;naj=d;}
    });
    return{d:naj,dx:nd};
  }
  function sused(d,smer){ // зрнце које се држи за ово, лево или десно
    var tr=d.tr,x=d.x0+smer*C,i,q;
    if(d.stat){for(i=0;i<tr.diskovi.length;i++){q=tr.diskovi[i];if(q.stat&&q.ima&&Math.abs(q.x0-x)<8)return q;}return null;}
    if(!tr.klatno)x=mod(x,W);
    for(i=0;i<tr.diskovi.length;i++){q=tr.diskovi[i];if(q.ima&&!q.stat&&Math.abs(q.x0-x)<1)return q;}
    return null;
  }
  function novaMreza(tr,x){ // мрежа Зидара: разапне се тамо где зрнца нема и остане ту
    var m={tr:tr,x0:x,x:x,ima:true,st:0,k:0,dip:0,sjaj:1,staro:false,vrsta:'',f:0,stat:true,mreza:true,t:0,zv:null};
    tr.diskovi.push(m);Igre.zvuk('odskok');return m;
  }

  // Корак. Са стране се не може у струју (лик само одбије), а напред и назад може: ту се пада ако зрнце није пред ликом.
  function kreni(L,smer){
    var uspeo=korakLika(L,smer);
    if(L===I&&N.d.tiha){N.potez++;Igre.zvuk('kap');} // Тиха река: прво закорачи лик, па се сва зрнца помере за једно место
    return uspeo;
  }
  function korakLika(L,smer){
    var dx=smer==='levo'?-1:smer==='desno'?1:0,dy=smer==='gore'?-1:smer==='dole'?1:0;
    L.gleda=smer;if(dx)L.smer=dx;L.mir=0;
    if(L===I&&N.d.mirno)N.nemir=Math.min(1,N.nemir+.45); // корак узбурка струју
    if(dx){
      if(L.disk){var s=sused(L.disk,dx);if(!s)return odbij(L,dx,0);if(L===I&&s.kam&&!N.noc)return cekaj(L,dx,0);skoci(L,{disk:s,red:L.red});}
      else{var x2=L.x+dx*C;if(x2<0||x2>W||zauzeto(L.red,x2))return odbij(L,dx,0);skoci(L,{x:x2,red:L.red});}
      return true;
    }
    var dugi=L===I&&L.zalet&&N.redovi[L.red+2*dy]&&N.redovi[L.red+2*dy].tip!=='ukras'; // Адреналинов залет: корак преко целог реда
    var r2=L.red+dy*(dugi?2:1),red=N.redovi[r2],T=dugi?SKOK*DUG:SKOK;
    if(!red||red.tip==='ukras')return odbij(L,0,dy);
    if(dugi)L.zalet=false;
    if(red.tip==='traka'){
      var n=najblizi(red.traka,L.x,T);
      if(n.d&&Math.abs(n.dx)<=DOSEG){if(L===I&&n.d.kam&&!N.noc)return cekaj(L,0,dy);skoci(L,{disk:n.d,red:r2,T:T});} // на камен се може само у сумрак
      else if(L===I&&red.traka.mirna&&L.mreze>0){L.mreze--;skoci(L,{disk:novaMreza(red.traka,L.x),red:r2,T:T});} // мирна вода: мрежа се разапне сама
      else if(L===I&&N.d.svetla&&spava(red.traka,L.x,T)){natpis(L.x,L.y-46,N.svetlo<0?'Прво упали светло!':'Тај тим спава!',1.2);return odbij(L,0,dy);}
      else{if(L===I&&red.traka.mirna)natpis(L.x,L.y-46,'Нема мреже!',1.2);skoci(L,{x:L.x,red:r2,voda:true,T:T});}
    }else{if(zauzeto(r2,L.x))return odbij(L,0,dy);skoci(L,{x:xKol(kolX(L.x)),red:r2,T:T});}
    return true;
  }
  function zauzeto(r,x){var rd=N.redovi[r];return !!(rd&&rd.blok&&rd.blok.indexOf(kolX(x))>=0);} // на тој плочи стоје пакети
  function spava(tr,x,T){ // да ли је пред ликом сплав тима који спава
    return tr.diskovi.some(function(d){return d.boja>=0&&!d.ima&&Math.abs(ukrug(xPosle(d,T)-x))<=DOSEG;});
  }
  function cekaj(L,dx,dy){natpis(L.x,L.y-46,'Сачекај сумрак!',1.2);return odbij(L,dx,dy);}
  function odbij(L,dx,dy){L.udar={dx:dx,dy:dy,t:0};if(L===I)Igre.zvuk('tup');return false;}
  function skoci(L,cilj){
    L.st='skok';L.t=0;L.od={x:L.x,y:L.y};L.cilj=cilj;L.disk=null;L.bafer=null;
    if(L===I)Igre.zvuk('hop');
  }
  function sleti(L){
    var cl=L.cilj;L.cilj=null;L.red=cl.red;L.st='stoji';L.t=0;L.dip=1;L.lift=0;
    if(cl.voda){pljus(L);return;}
    if(cl.disk){
      L.x=cl.disk.x;
      if(!cl.disk.ima){pljus(L);return;} // зрнце је у међувремену нестало
      L.disk=cl.disk;cl.disk.dip=1;L.y=yNa(L.red,true);
      N.krugovi.push({x:L.x,y:L.y+3,t:0,T:.5,r:17});
      if(L===I)naZrncu(cl.disk);
    }else{
      L.x=cl.x;L.y=yNa(L.red,false);
      if(L.trkac){if(L.red<=N.rG&&!L.stigao)L.stigao=++N.stiglo;}
      else if(L===I)naKopnu();
    }
    if(L===I&&L.st==='stoji'&&faza==='igra'){
      if(!N.drugi&&L.red<N.najRed){poeni+=10*(N.najRed-L.red);N.najRed=L.red;crtajStanje();}
      else if(N.drugi&&L.red>N.najRed){poeni+=10*(L.red-N.najRed);N.najRed=L.red;crtajStanje();}
      var b=L.bafer;L.bafer=null;
      if(b&&N.t-b.t<.3)kreni(L,b.smer); // корак који је притиснут док је претходни још трајао
    }
  }
  function pljus(L){
    L.st='pljus';L.t=0;L.disk=null;L.cilj=null;L.bafer=null;L.lift=0;L.x=mod(L.x,W);L.y=yNa(L.red,true);
    prsni(L.x,L.y);
    if(L.trkac)return;
    Igre.zvuk('pljus');srca--;crtajStanje();
  }
  function izvuci(L){ // струја врати лика тамо где је последњи пут стајао на копну
    if(!L.trkac&&srca<=0){L.st='nema';krajIgre();return;}
    L.red=L.cp.r;L.x=L.cp.x;L.disk=null;L.st='stoji';L.t=0;L.mir=9;L.trep=1.2;L.gleda='dole';L.y=yNa(L.red,false);
  }
  function prsni(x,y){
    for(var i=0;i<12;i++){var a=-Math.PI*izmedju(.12,.88),b=izmedju(45,115);
      N.cestice.push({x:x,y:y,vx:Math.cos(a)*b*.6,vy:Math.sin(a)*b,t:0,T:izmedju(.4,.7),r:izmedju(1.4,2.6),boja:'#ffd9dc',g:280});}
    N.krugovi.push({x:x,y:y+3,t:0,T:.7,r:26},{x:x,y:y+3,t:-.2,T:.7,r:26});
  }
  function natpis(x,y,tekst,T){N.natpisi.push({x:x,y:y,tekst:tekst,t:0,T:T||.9});}
  function posalji(sta,x0,y0,x1,y1){N.leti.push({sta:sta,x0:x0,y0:y0,x1:x1,y1:y1,t:0,T:.55});}
  function uzmiZvezdu(z,x,y){
    z.ima=false;skupljeno++;poeni+=50;natpis(x,y,'+50');Igre.zvuk('zvezda');crtajStanje();
    for(var i=0;i<6;i++){var a=i*Math.PI/3;N.cestice.push({x:x,y:y,vx:Math.cos(a)*46,vy:Math.sin(a)*46,t:0,T:.35,r:1.6,boja:'#ffe27a'});}
  }
  function naZrncu(dk){
    var d=N.d,u=dk.ulj,pe=dk.perla;
    if(dk.kam===2){dk.ima=false;dk.pot=0;natpis(dk.x,I.y-48,'Климав камен!',1.2);Igre.zvuk('krc');pljus(I);return;} // климав камен се преврне и потоне
    if(u&&u.st==='tu'){ // на зрнцу је уљез
      if(I.nosi==='ipsilon'){
        u.st='obel';u.t=0;I.nosi=null;N.obelezeno++;poeni+=100;natpis(dk.x,I.y-48,'+100');Igre.zvuk('vrata');crtajStanje();
        if(N.obelezeno===N.uljeza){natpis(W/2,I.y-66,'Сви уљези су обележени!',1.9);Igre.zvuk('par');}
      }else{natpis(dk.x,I.y-48,d.truba?'Уљез!':'Прво Ипсилонка!',1.2);pljus(I);return;}
    }
    if(d.topi&&dk.tp<0)dk.tp=0; // капљица почиње да се топи
    if(dk.zv&&dk.zv.ima)uzmiZvezdu(dk.zv,dk.x,I.y-24);
    if(dk.mreza)N.zvezde.forEach(function(z){if(z.ima&&!z.disk&&z.r===I.red&&Math.abs(z.x-I.x)<16)uzmiZvezdu(z,z.x,I.y-24);});
    if(dk.tamno){ // зрнце добија своју куглицу кисеоника и поцрвени
      dk.tamno=false;dk.sjaj=1;N.dato++;poeni+=20;Igre.zvuk('kap');crtajStanje();
      if(N.dato===N.ukupno){natpis(W/2,I.y-58,'Сва зрнца су црвена!',1.9);Igre.zvuk('par');}
    }
    if(dk.kocka&&!I.nosi){dk.kocka=false;dk.kockaT=N.t+12;I.nosi='kocka';Igre.zvuk('zvezda');}
    if(pe&&pe.ima&&N.lanacI<d.lanac.length){ // перла иде у ланац само ако је на реду
      if(pe.b===d.lanac[N.lanacI]){
        pe.ima=false;N.lanacI++;poeni+=40;natpis(dk.x,I.y-46,'+40');Igre.zvuk('zvezda');crtajStanje();
        if(N.lanacI===d.lanac.length){natpis(W/2,I.y-64,'Ланац је склопљен!',1.9);Igre.zvuk('par');I.nosi='lanac';}
      }else if(N.t-pe.ne>1.5){pe.ne=N.t;natpis(dk.x,I.y-46,'Сад треба '+PERLE[d.lanac[N.lanacI]][0]+'!',1.4);Igre.zvuk('tup');}
    }
  }
  function okreni(ka){ // сличица на плочи се окрене; две исте једна за другом иду у албум
    var p=N.prva;
    ka.otkr=true;ka.zatv=0;Igre.zvuk('okret');
    if(p&&p!==ka&&p.otkr&&!p.zatv){
      if(p.v===ka.v){
        p.par=ka.par=true;N.parova++;N.nadjeno.push(ka.v);poeni+=150;natpis(ka.x,I.y-48,'Пар! +150',1.2);Igre.zvuk('par');crtajStanje();
        [p,ka].forEach(function(q){posalji('slicica'+q.v,q.x,q.r*C+12,N.album.x-26+q.v*26,N.album.y);});
        if(N.parova*2===N.karata)natpis(W/2,I.y-68,'Албум је пун!',1.9);
      }else{p.zatv=ka.zatv=N.t+KARTA;Igre.zvuk('ne');}
      N.prva=null;
    }else N.prva=ka;
  }
  function naPlocici(L){ // оно што лежи на плочи на којој лик стоји
    for(var i=0;i<N.stvari.length;i++){var s=N.stvari[i];
      if(!s.ima||s.r!==L.red||Math.abs(s.x-L.x)>4)continue;
      if(s.sta==='ipsilon'){if(!L.nosi){L.nosi='ipsilon';s.t=0;Igre.zvuk('zvezda');}}
      else if(s.sta==='truba'){if(N.t>=N.trubaDo)zatrubi(s);}
      else if(s.sta==='munja'){if(!L.zalet){L.zalet=true;s.ima=false;s.t=0;Igre.zvuk('munja');}}
      else if(s.sta==='mreza'){if(L.mreze<3){L.mreze=Math.min(3,L.mreze+2);s.ima=false;s.t=0;Igre.zvuk('zvezda');}}
      else if(s.sta.indexOf('svetlo')===0){var b=+s.sta.charAt(6);if(N.svetlo!==b){N.svetlo=b;N.svetloT=0;Igre.zvuk('zv'+b);}} // лампа: Перон обасја њена боја
    }
  }
  function zatrubi(s){ // Трубач позове Гутаче: уљеза неко време нема
    N.trubaDo=N.t+TRUBA;s.t=0;Igre.zvuk('truba');N.zitSkok=1;
    N.trake.forEach(function(tr){tr.diskovi.forEach(function(dk){var u=dk.ulj;if(u&&(u.st==='tu'||u.st==='vraca')){u.st='guta';u.t=-Math.random()*.3;}});});
  }
  function rupa(L){ // трака од слузи однела је лика до грла
    L.st='rupa';L.t=0;L.disk=null;L.cilj=null;L.bafer=null;L.lift=0;
    natpis(L.x+(L.x<W/2?40:-40),L.y-44,'У Млин!',1.2);Igre.zvuk('jao');srca--;crtajStanje();
  }
  function zap(L){ // искра са Узбунске пруге
    L.st='zap';L.t=0;L.bafer=null;L.lift=0;L.cilj=null;Igre.zvuk('iskra');srca--;crtajStanje();
    for(var i=0;i<10;i++){var a=i*Math.PI/5;N.cestice.push({x:L.x,y:L.y-18,vx:Math.cos(a)*70,vy:Math.sin(a)*70,t:0,T:.4,r:1.8,boja:'#ffe27a'});}
  }
  function gurni(L){ // судар на улици: корак уназад, без губитка срца
    var rd=N.redovi[L.red+1];
    natpis(L.x,L.y-46,'Опа!',.8);Igre.zvuk('tup');L.bafer=null;
    if(rd&&rd.tip!=='ukras'&&rd.tip!=='traka'){L.gleda='dole';skoci(L,{x:L.x,red:L.red+1});}else L.udar={dx:0,dy:1,t:0};
  }
  function naKopnu(){
    var L=I,d=N.d,rd=N.redovi[L.red],jos;
    if(rd.tip==='kej'||(rd.tip==='sprud'&&!rd.pojas))L.cp={r:L.red,x:L.x}; // на улици, прузи и траци од слузи нема предаха
    N.zvezde.forEach(function(z){if(z.ima&&!z.disk&&z.r===L.red&&Math.abs(z.x-L.x)<4)uzmiZvezdu(z,z.x,L.y-24);});
    naPlocici(L);
    N.karte.forEach(function(ka){if(!ka.par&&!ka.otkr&&ka.r===L.red&&Math.abs(ka.x-L.x)<4)okreni(ka);});
    if(N.cevi.length&&!L.izCevi){var cv=cevNa(L.red,L.x);if(cv){uCev(L,cv);return;}} // отвор цеви; ко је управо излетео из цеви, не улеће одмах назад
    if(d.dvoje){
      if(N.redovi[L.red].tip!=='sprud')return;
      if(!N.drugi){ // прво је стигло до спруда: ред је на друго
        N.drugi=true;N.par.st='stoji';N.par.mir=9;L.st='ceka';L.gleda='gore';L.bafer=null;
        I=N.par;N.par=L;N.najRed=I.red;natpis(I.x,I.y-50,'Сад '+LIK[I.lik].ime+'!',1.7);Igre.zvuk('preko');
      }else zagrljaj();
      return;
    }
    if(L.red>N.rG)return;
    // друга обала
    if(d.uljezi&&!d.truba&&N.obelezeno<N.uljeza){jos=N.uljeza-N.obelezeno;
      natpis(W/2,L.y-52,'Још '+jos+' '+mnozina(jos,'уљез чека','уљеза чекају','уљеза чека')+' Ипсилонку!',2.2);Igre.zvuk('ne');return;}
    if(d.lanac&&N.lanacI<d.lanac.length){jos=d.lanac.length-N.lanacI;
      natpis(W/2,L.y-52,'Ланцу '+mnozina(jos,'фали','фале','фали')+' још '+jos+' '+mnozina(jos,'перла','перле','перли')+'!',2.2);Igre.zvuk('ne');return;}
    if(d.karte&&N.parova*2<N.karata){jos=N.karata/2-N.parova;
      natpis(W/2,L.y-52,'Албуму '+mnozina(jos,'фали','фале','фали')+' још '+jos+' '+mnozina(jos,'пар','пара','парова')+'!',2.2);Igre.zvuk('ne');return;}
    if(d.kuglice&&N.dato<N.ukupno){
      jos=N.ukupno-N.dato;
      natpis(W/2,L.y-52,'Још '+jos+' '+mnozina(jos,'зрнце чека','зрнца чекају','зрнаца чека')+' куглицу!',2.2);Igre.zvuk('ne');return;
    }
    if(d.vrata){
      var v=N.vrata.filter(function(v){return !v.puna&&Math.abs(v.x-L.x)<4;})[0];
      if(v&&L.nosi==='kocka'){
        v.puna=true;v.t=0;L.nosi=null;N.predato++;poeni+=100;natpis(v.x,L.y-48,'+100');Igre.zvuk('vrata');crtajStanje();
        if(N.predato===N.vrata.length)gotovo();
      }
      return;
    }
    if(d.rast){
      if(L.nosi!=='svezanj')return;
      posalji('svezanj',L.x,L.y-40,N.zit.x,N.zit.y);L.nosi=null;L.bafer=null;L.gleda='dole';L.t=0;
      poeni+=100;N.predato++;N.rastA=.001;crtajStanje(); // обала почиње да расте
      if(N.predato>=d.rast){L.st='slavi';Igre.zvuk('predaja');N.kraj=2.3;}
      else{L.st='cev';L.od={x:L.x,y:L.y};Igre.zvuk('preko');}
      return;
    }
    if(d.trka){N.mesto=N.stiglo+1;poeni+=[300,200,100,50][N.mesto-1];natpis(L.x,L.y-50,N.mesto+'. место!',1.6);}
    gotovo();
  }
  function cevNa(r,x){ // да ли је на тој плочи отвор цеви, и куда води
    for(var i=0;i<N.cevi.length;i++){var c=N.cevi[i];
      if(c.a.r===r&&Math.abs(c.a.x-x)<4)return{c:c,iz:c.a,u:c.b};
      if(c.b.r===r&&Math.abs(c.b.x-x)<4)return{c:c,iz:c.b,u:c.a};}
    return null;
  }
  function uCev(L,cv){L.st='cevka';L.t=0;L.bafer=null;L.od={x:L.x,y:L.y};L.cev=cv;cv.c.t=0;cv.c.iz=cv.iz;cv.c.u=cv.u;Igre.zvuk('preko');}
  function cevka(L){ // вожња кроз цев Поште: лик се смањи у отвор, пролети као пошиљка и искочи на другом отвору
    var t=L.t,cv=L.cev,u;
    if(t<CEV[0]){u=glatko(t/CEV[0]);L.skala=1-u*.85;L.y=L.od.y-u*4;}
    else if(t<CEV[0]+CEV[1])L.nevidljiv=true;
    else if(t<CEV[0]+CEV[1]+CEV[2]){u=(t-CEV[0]-CEV[1])/CEV[2];
      if(L.nevidljiv){L.nevidljiv=false;L.red=cv.u.r;L.x=cv.u.x;Igre.zvuk('odskok');}
      L.y=yNa(L.red,false)-4*(1-glatko(u));L.skala=.15+.85*u;
    }else{
      L.skala=1;L.nevidljiv=false;L.st='stoji';L.t=0;L.mir=9;L.gleda='dole';L.red=cv.u.r;L.x=cv.u.x;L.y=yNa(L.red,false);L.cev=null;
      if(L.red<N.najRed){poeni+=10*(N.najRed-L.red);N.najRed=L.red;crtajStanje();}
      L.izCevi=true;naKopnu();L.izCevi=false;
    }
  }
  function gotovo(){
    var L=I;L.st='slavi';L.t=0;L.gleda='dole';L.bafer=null;
    if(L.nosi){posalji(L.nosi,L.x,L.y-40,N.cilj.x,N.cilj.y);L.nosi=null;poeni+=100;}
    Igre.zvuk('predaja');N.kraj=1.35;crtajStanje();
  }
  function porasti(){ // нови слој је стигао напред: најближа трака постаје обала
    var r=N.rG+1,red=N.redovi[r],tr=red&&red.traka;
    N.rastK=0;if(!tr)return;
    N.trake.splice(N.trake.indexOf(tr),1);
    tr.diskovi.forEach(function(d){d.ima=false;});
    N.redovi[N.rG].tip='ukras';N.redovi[r]={tip:'kej'};N.rG=r;N.rast++;pozadina=null;
    N.zit.y+=C;N.zas.y+=C;N.cevG.y+=C; // и Градитељи иду напред са новим слојем
  }
  function cev(L){ // повратак кроз цев по следећи свежањ
    var t=L.t;
    if(t<.45){var k=glatko(t/.45);L.x=L.od.x+(N.cevG.x-L.od.x)*k;L.y=L.od.y+(N.cevG.y+14-L.od.y)*k;L.skala=1-k*.85;}
    else if(t<1.7){L.nevidljiv=true;}
    else if(t<2.1){
      var u=(t-1.7)/.4;
      if(L.nevidljiv){L.nevidljiv=false;L.red=N.rD;Igre.zvuk('odskok');}
      L.x=N.cevD.x;L.y=N.cevD.y-10+(yNa(N.rD,false)-N.cevD.y+10)*glatko(u);L.skala=.15+.85*u;
    }else{
      L.skala=1;L.st='stoji';L.t=0;L.mir=9;L.x=N.cevD.x;L.y=yNa(N.rD,false);L.cp={r:N.rD,x:L.x};L.nosi='svezanj';N.najRed=N.rD;
      N.posSkok=1;Igre.zvuk('zvezda'); // Ига је већ спремила следећи свежањ
    }
  }
  function zagrljaj(){
    var a=I,b=N.par,sr=(a.x+b.x)/2,la=a.x<b.x||(a.x===b.x&&a.lik==='plavka');
    [a,b].forEach(function(L){L.st='grli';L.t=0;L.bafer=null;L.od={x:L.x,y:L.y};L.T=Math.max(.45,Math.abs(a.x-b.x)/150);});
    a.gx=sr+(la?-8.5:8.5);b.gx=sr+(la?8.5:-8.5);a.smer=la?1:-1;b.smer=-a.smer;
    poeni+=100;N.kraj=a.T+2;N.zitSkok=1;crtajStanje();
  }
  function grli(L,dt){
    var k=Math.min(1,L.t/L.T);
    L.x=L.od.x+(L.gx-L.od.x)*glatko(k);L.y=yNa(L.red,false);
    if(k>=1&&!L.zagrljen){L.zagrljen=true;if(L===I)Igre.zvuk('predaja');}
    if(L.zagrljen&&L===I&&Math.random()<dt*5)N.cestice.push({x:(I.x+N.par.x)/2+izmedju(-12,12),y:L.y-34,vx:izmedju(-10,10),vy:izmedju(-34,-20),t:0,T:1.1,r:izmedju(2.6,4),srce:true,boja:'#ff5d73'});
  }
  function pametan(tk,dt){ // Сити гласник: скаче само кад је зрнце тачно пред њим, па никад не упадне у струју
    if(tk.st!=='stoji'||tk.stigao)return;
    tk.ceka-=dt;if(tk.ceka>0)return;
    var r2=tk.red-1,red=N.redovi[r2];
    if(red.tip==='traka'){
      var n=najblizi(red.traka,tk.x,SKOK);
      if(n.d&&Math.abs(n.dx)<=7){skoci(tk,{disk:n.d,red:r2});tk.ceka=tk.pauza;}
    }else{
      if(r2<=N.rG&&N.stiglo<tk.br)return; // најмањи стиже последњи: на другу обалу иду редом, од највећег
      skoci(tk,{x:xKol(kolX(tk.x)),red:r2});tk.ceka=tk.pauza;
    }
  }
  function akter(L,dt){
    L.t+=dt;L.mir+=dt;
    if(L.trep>0)L.trep-=dt;
    if(L.dip>0)L.dip=Math.max(0,L.dip-dt*6);
    if(L.udar&&(L.udar.t+=dt)>.16)L.udar=null;
    if(L.st==='nema')return;
    if(L.st==='skok'){
      var cl=L.cilj,T=cl.T||SKOK,u=Math.min(1,L.t/T),e=glatko(u),tx,ty;
      if(cl.disk){tx=cl.disk.x-L.od.x;if(!cl.disk.tr.klatno)tx=ukrug(tx);tx+=L.od.x;ty=yNa(cl.red,true);}
      else{tx=cl.x;ty=yNa(cl.red,!!cl.voda);}
      L.x=L.od.x+(tx-L.od.x)*e;L.y=L.od.y+(ty-L.od.y)*e;L.lift=Math.sin(Math.PI*u)*(L.trkac?6:T>SKOK?24:9);
      if(T>SKOK&&Math.random()<dt*70)N.cestice.push({x:L.x+izmedju(-5,5),y:L.y-L.lift-12,vx:izmedju(-14,14),vy:izmedju(10,40),t:0,T:.35,r:izmedju(1.4,2.4),boja:'#ffe27a'});
      if(u>=1)sleti(L);
      return;
    }
    if(L.st==='pljus'){
      var tr=N.redovi[L.red].traka;
      if(tr){L.x+=tr.vx*dt*.85;L.x=tr.klatno?Math.max(14,Math.min(W-14,L.x)):mod(L.x,W);}
      if(L.t>1.05)izvuci(L);
      return;
    }
    if(L.st==='zap'||L.st==='rupa'){
      if(L.st==='rupa')L.skala=Math.max(.05,1-L.t/.4);
      if(L.t>.9){L.skala=1;izvuci(L);}
      return;
    }
    if(L.st==='cev'){cev(L);return;}
    if(L.st==='cevka'){cevka(L);return;}
    if(L.st==='grli'){grli(L,dt);return;}
    // стоји, чека или слави
    if(L.disk){if(!L.disk.ima){pljus(L);return;}L.x=L.disk.x;}
    else if(L===I&&L.st==='stoji'&&faza==='igra'){
      var rd=N.redovi[L.red];
      if(rd.pojas){ // трака од слузи носи ка грлу, а успут се покупи звездица преко које лик пређе
        L.x+=rd.pojas*POJAS*brzina()*dt;
        N.zvezde.forEach(function(z){if(z.ima&&!z.disk&&z.r===L.red&&Math.abs(z.x-L.x)<9)uzmiZvezdu(z,z.x,L.y-24);});
        if(L.x<13||L.x>W-13){rupa(L);return;}
      }
      if(N.stvari.length)naPlocici(L);
    }
    L.y=yNa(L.red,!!L.disk);L.lift=0;
  }
  function korak(dt){
    var d=N.d,igra=faza==='igra',m=brzina(),i,u,k;
    N.t+=dt;
    if(d.vatra){ // ватра је мирна, па се најави, па букне
      u=mod(N.t+1,VATRA[0]+VATRA[1]+VATRA[2]);N.najava=0;
      if(u<VATRA[0])k=N.t>2?Math.max(0,1-u/.6):0;
      else if(u<VATRA[0]+VATRA[1]){k=0;N.najava=(u-VATRA[0])/VATRA[1];}
      else k=Math.min(1,(u-VATRA[0]-VATRA[1])/.4);
      if(N.najava>0&&!N.najavljeno&&igra)Igre.zvuk('uzbuna');
      N.najavljeno=N.najava>0;N.vat=k;m*=MIRNO+(JAKO-MIRNO)*k;
    }
    if(N.takt){
      if(igra&&Math.floor(N.t/takt())!==Math.floor((N.t-dt)/takt()))Igre.zvuk('bubanj');
      N.otk=otkucaj(N.t);
    }
    if(d.grelin){u=mod(N.t+GRELIN[0]+.3,GRELIN_UK);k=GRELIN[0]+GRELIN[1]+GRELIN[2];if(igra&&u>=k&&N.gu<k)Igre.zvuk('zvonce');N.gu=u;} // звонце пред оброк
    if(d.mirno){if(I.st==='stoji'&&I.mir>.3)N.nemir=Math.max(0,N.nemir-dt*.5);m*=.45+1.45*glatko(N.nemir);} // ко мирно стоји, смири струју
    if(N.potezA<N.potez)N.potezA=Math.min(N.potez,N.potezA+dt/SKOK);
    N.svetloT+=dt;
    if(d.sumrak){ // дан, па сумрак, па опет дан; у следећим круговима дан је краћи
      var dan=SUMRAK[0]/brzinaUlice();u=mod(N.t,dan+SUMRAK[1]);k=u>=dan?1:0;
      if(k!==N.noc){N.noc=k;if(igra){Igre.zvuk(k?'sumrak':'dan');natpis(W/2,(N.rG+1)*C+17,k?'Сумрак: крени!':'Дан: гледај!',1.6);}}
      N.sum+=stegni(k-N.sum,-dt*1.7,dt*1.7);N.faz=k?(u-dan)/SUMRAK[1]:u/dan;
    }
    pomeriTrake(dt,m);stara(dt);
    for(i=0;i<N.ulice.length;i++){var ul=N.ulice[i];ul.pom=mod(ul.pom+ul.s*ul.v*brzinaUlice()*dt,W); // они што јуре улицом или пругом
      for(k=0;k<ul.jure.length;k++){var ju=ul.jure[k];ju.x=mod(ju.x0+ul.pom,W);
        if(igra&&I.red===ul.r&&I.st==='stoji'&&Math.abs(ukrug(ju.x-I.x))<(ul.pruga?13:15)){if(ul.pruga)zap(I);else gurni(I);}}}
    for(i=0;i<N.stvari.length;i++){var sv=N.stvari[i];sv.t+=dt;if(!sv.ima&&sv.t>(sv.sta==='munja'?3:6))sv.ima=true;}
    for(i=0;i<N.karte.length;i++){var ka=N.karte[i];ka.lice+=stegni((ka.otkr||ka.par?1:0)-ka.lice,-dt*5,dt*5);if(ka.zatv&&N.t>ka.zatv){ka.zatv=0;ka.otkr=false;}} // сличица се окреће, а погрешан пар се после неког времена затвори
    if(N.rastA>0){N.rastA+=dt;N.rastK=Math.max(0,Math.min(1,(N.rastA-.5)/1));if(N.rastA>=1.5){N.rastA=0;porasti();}}
    akter(I,dt);if(N.par)akter(N.par,dt);
    for(i=0;i<N.trkaci.length;i++){if(igra)pametan(N.trkaci[i],dt);akter(N.trkaci[i],dt);}
    // оно што прска, лети и пише
    for(i=N.cestice.length-1;i>=0;i--){var p=N.cestice[i];p.t+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=(p.g||0)*dt;if(p.t>=p.T)N.cestice.splice(i,1);}
    for(i=N.krugovi.length-1;i>=0;i--){var q=N.krugovi[i];q.t+=dt;if(q.t>=q.T)N.krugovi.splice(i,1);}
    for(i=N.natpisi.length-1;i>=0;i--){var n=N.natpisi[i];n.t+=dt;if(n.t>=n.T)N.natpisi.splice(i,1);}
    for(i=N.leti.length-1;i>=0;i--){var l=N.leti[i];l.t+=dt;if(l.t>=l.T){N.leti.splice(i,1);N.zitSkok=1;}}
    for(i=0;i<N.vrata.length;i++)N.vrata[i].t+=dt;
    for(i=0;i<N.cevi.length;i++)N.cevi[i].t+=dt;
    if(N.zitSkok>0)N.zitSkok=Math.max(0,N.zitSkok-dt*2.2);
    if(N.posSkok>0)N.posSkok=Math.max(0,N.posSkok-dt*2.2);
    if(N.kraj>0&&(N.kraj-=dt)<=0){N.kraj=0;obala();}
  }

  /* ---------- цртање ---------- */
  var FONT='"Shantell Sans","Golos Text",sans-serif';
  // Зрнце: ивица, тело, удубљење, сјај и дно. Црвено носи куглицу кисеоника, тамно је још чека, а бледо је старо.
  var CRVENO=['#6d1320','#f04343','#d12a35','rgba(255,216,204,.9)','#a81d2a'],
      TAMNO=['#2c1038','#8d5390','#74397a','rgba(236,206,240,.55)','#57275f'],
      BLEDO=['#94606a','#f6c6c0','#e4a5a5','rgba(255,255,255,.85)','#cf9497'];
  // Обале по нивоима: тло, две боје плоча по којима се хода и зид ка струји.
  var TLO={zrnca:['#f3deb0','#ecd4a0','#e4c88e','#c79a5b'],mehovi:['#f9dfd9','#f3cfc8','#ecc1ba','#d49a94'],cedulja:['#f1d7a9','#e9c994','#e1bd84','#c08f52'],
    pumpa:['#f7d3cd','#f1c2bb','#eab3ac','#d38882'],gutaci:['#efecf7','#e3dff1','#d8d3ea','#b3acd3'],brda:['#ecc9ad','#e3b99a','#dbac8a','#b98263'],
    ostrvca:['#f7e7ba','#efd9a2','#e7cd91','#c9a25e'],siti:['#f4d6c8','#ecc5b4','#e4b7a4','#c98f7c'],leptir:['#f4dcab','#ecce95','#e4c184','#c4954e'],
    gradiliste:['#f3deb0','#ecd4a0','#e4c88e','#c79a5b'],noc:['#eedb9c','#e4cd86','#dbc177','#b3964c'],zagrljaj:['#f6dbe8','#efcadb','#e8bbcf','#cf93ad'],
    mlin:['#f8dccf','#f1cdbd','#eabfae','#cf9580'],perle:['#f3dcc0','#ebcdaa','#e3c09a','#c4976a'],vaga:['#e3ecf6','#d5e1f0','#c8d6ea','#9fb3d2'],
    nos:['#f6dcd6','#efcbc4','#e8bcb4','#cf948b'],ipsilon:['#e9e6f8','#dcd7f2','#d0caeb','#a9a0d6'],trubaci:['#f3ecd9','#eadfc4','#e1d3b2','#bda97a'],
    album:['#efe6f6','#e4d8f0','#d9cae8','#b59fd2'],tiha:['#eef1e2','#e3e8d3','#d9dfc6','#a9b48c'],skele:['#f8f3e2','#f1ead3','#e9e0c4','#b9ad8c'],
    jutro:['#fbe6c8','#f4d7ae','#edc99b','#cf9f68'],kule:['#e6eefb','#d6e2f6','#c7d6f0','#9db2d8'],pruga:['#eee6da','#e2d8c8','#d7ccba','#b0a188'],
    hole:['#f9e2d2','#f2d2bf','#ebc4ae','#cf9a80'],peron:['#f1ece4','#e6dfd3','#dbd3c5','#a79d8b'],
    sumrak:['#e9e8f1','#dcdbe8','#cfcedf','#9a98b6'],posta:['#f4e7cf','#ecdab9','#e3cea8','#c2a274']};
  var KOST=['#f8f3e2','#f1ead3','#e9e0c4','#b9ad8c']; // Градилиште: друга обала је од слојева кости
  var ZUTO=['#7a4a00','#ffd34d','#f2b400','rgba(255,250,220,.9)','#c98a00'],  // Грелинов сплав
      BELO=['#7c86b6','#ffffff','#e4e8f6','rgba(255,255,255,.95)','#bfc6e2']; // бело зрнце у Тихој реци
  var REKA=['#891323','#9a182a'],MIRNA=['#751021','#7d1424'],BRZAK=['#ab1e2e','#b62636']; // струја, мирна вода и брзак: боје парних и непарних редова
  var PERLE=[['жута','#ffcc33','#9a6200'],['зелена','#5cc46c','#1f6b2e'],['плава','#4aa3ee','#1c4f86'],['љубичаста','#b47be0','#5a2a8a']]; // перле: име боје, боја и ивица
  var VIRUSI=[['#ff9a3d','#a3470a'],['#7bd06a','#2c6e22'],['#c58bf0','#63309a']]; // три врсте вируса кијавице
  var GUZVA=['#f2a14e','#9fd0ee','#f6b0c2','#b7e3a1','#d9b8f0'];              // јутарња гужва
  var TIMOVI=[['Ц','#f25757','#7d1522','#a05560','rgba(255,90,90,'],['З','#43bf62','#17602e','#4f8a5e','rgba(80,220,120,'],['П','#4f9cf0','#1a4a85','#55749c','rgba(90,160,255,']]; // три тима Чепића: слово, боја, ивица, боја док спава и боја светла

  function stegni(v,a,b){return v<a?a:v>b?b:v;}
  function sl(n){var x=Math.sin(n*12.9898+4.137)*43758.5453;return x-Math.floor(x);} // за исти број увек исти „случајан” број, да позадина сваки пут испадне иста
  function zaobljen(g,x,y,w,h,r){
    g.beginPath();g.moveTo(x+r,y);g.lineTo(x+w-r,y);g.quadraticCurveTo(x+w,y,x+w,y+r);g.lineTo(x+w,y+h-r);g.quadraticCurveTo(x+w,y+h,x+w-r,y+h);
    g.lineTo(x+r,y+h);g.quadraticCurveTo(x,y+h,x,y+h-r);g.lineTo(x,y+r);g.quadraticCurveTo(x,y,x+r,y);g.closePath();
  }
  function krug2(g,x,y,r){g.beginPath();g.arc(x,y,r,0,7);}
  function elipsa(g,x,y,rx,ry){g.beginPath();g.ellipse(x,y,rx,ry,0,0,7);}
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
    krug2(g,x,y,r+3.2);g.fillStyle='#171c44';g.fill();
    krug2(g,x,y,r+1.7);g.fillStyle='#fff';g.fill();
    krug2(g,x,y,r);g.fillStyle='#fdf3e3';g.fill();
    if(s&&s.complete&&s.naturalWidth){g.clip();g.drawImage(s,x-r,y-r,r*2,r*2);}
    g.restore();
  }
  function cedulja(g,x,y,s){ // цедуља за оставу
    g.save();g.translate(x,y);g.scale(s,s);g.rotate(-.12);
    g.fillStyle='#fff';g.strokeStyle='#171c44';g.lineWidth=1.3;g.lineJoin='round';g.beginPath();g.rect(-7,-5.5,14,11);g.fill();g.stroke();
    g.strokeStyle='#e8681a';g.lineWidth=1.2;g.beginPath();g.moveTo(-4,-2);g.lineTo(4,-2);g.moveTo(-4,1.2);g.lineTo(2,1.2);g.stroke();
    g.restore();
  }
  function pismo(g,x,y,s){ // писмо: бела коверта
    g.save();g.translate(x,y);g.scale(s,s);g.rotate(.08);
    g.fillStyle='#fff';g.strokeStyle='#171c44';g.lineWidth=1.3;g.lineJoin='round';g.beginPath();g.rect(-8,-5.5,16,11);g.fill();g.stroke();
    g.lineWidth=1.1;g.beginPath();g.moveTo(-8,-5.5);g.lineTo(0,1);g.lineTo(8,-5.5);g.stroke();
    g.restore();
  }
  function svezanj(g,x,y,s){ // свежањ дасака везан канапом
    g.save();g.translate(x,y);g.scale(s,s);g.lineJoin='round';
    for(var k=0;k<3;k++){g.fillStyle=k%2?'#d9a25c':'#c58a45';g.strokeStyle='#4f2d12';g.lineWidth=1.2;zaobljen(g,-11,-6+k*3.6,22,4,1.4);g.fill();g.stroke();}
    g.strokeStyle='#fff8e6';g.lineWidth=1.6;g.beginPath();g.moveTo(-5,-6.4);g.lineTo(-5,5.6);g.moveTo(5,-6.4);g.lineTo(5,5.6);g.stroke();
    g.restore();
  }
  function kocka(g,x,y,s){ // бела коцкица: шећер у крви
    g.save();g.translate(x,y);g.scale(s,s);g.lineJoin='round';
    g.fillStyle='#dfe6f5';g.strokeStyle='#4d5a8c';g.lineWidth=1.2;g.beginPath();g.moveTo(-6,-3);g.lineTo(-2.5,-7);g.lineTo(8,-7);g.lineTo(8,3);g.lineTo(4.5,7);g.lineTo(-6,7);g.closePath();g.fill();g.stroke();
    g.fillStyle='#fff';g.beginPath();g.rect(-6,-3,10.5,10);g.fill();g.stroke();
    g.beginPath();g.moveTo(4.5,-3);g.lineTo(8,-7);g.stroke();
    g.restore();
  }
  function fenjer(g,x,y){ // Лептинин фењер
    g.fillStyle='rgba(255,224,122,.45)';krug2(g,x,y,7.5);g.fill();
    g.strokeStyle='#4f2d12';g.lineWidth=1.2;g.lineCap='round';g.beginPath();g.arc(x,y-5.2,2.6,Math.PI,0);g.stroke();
    g.fillStyle='#ffe27a';g.strokeStyle='#4f2d12';g.lineWidth=1.1;zaobljen(g,x-3.4,y-4,6.8,8.4,1.6);g.fill();g.stroke();
    g.fillStyle='#ff9a2e';g.beginPath();g.ellipse(x,y+.6,1.3,2.2,0,0,7);g.fill();
    g.fillStyle='#4f2d12';g.fillRect(x-3.9,y-5,7.8,1.5);g.fillRect(x-3.9,y+4,7.8,1.5);
  }
  function perla(g,b,x,y,s){ // перла: свака боја има и свој облик
    var p=PERLE[b],r=6.2*s,i,n,a;
    g.fillStyle=p[1];g.strokeStyle=p[2];g.lineWidth=1.3;g.lineJoin='round';
    if(b===0)krug2(g,x,y,r);
    else if(b===1)zaobljen(g,x-r*.9,y-r*.9,r*1.8,r*1.8,r*.35);
    else{n=b===2?4:6;g.beginPath();for(i=0;i<n;i++){a=i*Math.PI*2/n-(b===2?Math.PI/2:0);g[i?'lineTo':'moveTo'](x+Math.cos(a)*r*1.14,y+Math.sin(a)*r*1.14);}g.closePath();}
    g.fill();g.stroke();
    g.fillStyle='rgba(255,255,255,.75)';krug2(g,x-r*.3,y-r*.34,r*.26);g.fill();
    g.fillStyle=p[2];krug2(g,x,y,r*.17);g.fill(); // рупица за конац
  }
  function lanac(g,x,y,s){ // склопљен ланац од перли
    var l=N.d.lanac||[0,1,2],n=l.length,i;
    g.strokeStyle='#4a3520';g.lineWidth=1.2*s;g.beginPath();for(i=0;i<n;i++)g[i?'lineTo':'moveTo'](x+(i-(n-1)/2)*7.4*s,y+Math.sin(i*1.9)*2*s);g.stroke();
    for(i=0;i<n;i++)perla(g,l[i],x+(i-(n-1)/2)*7.4*s,y+Math.sin(i*1.9)*2*s,.62*s);
  }
  function virus(g,x,y,r,v,u){ // вирус кијавице: ситна лопта од троуглова
    var b=VIRUSI[v||0],i,a;
    g.lineJoin='round';g.lineCap='round';g.fillStyle=b[0];g.strokeStyle=b[1];g.lineWidth=1.1;
    for(i=0;i<8;i++){a=i*Math.PI/4+(u||0);g.beginPath();g.moveTo(x+Math.cos(a-.32)*r*.85,y+Math.sin(a-.32)*r*.85);g.lineTo(x+Math.cos(a)*r*1.5,y+Math.sin(a)*r*1.5);g.lineTo(x+Math.cos(a+.32)*r*.85,y+Math.sin(a+.32)*r*.85);g.closePath();g.fill();g.stroke();}
    krug2(g,x,y,r);g.fill();g.stroke();
    g.strokeStyle='rgba(255,255,255,.5)';g.lineWidth=.9;g.beginPath();g.moveTo(x-r*.72,y+r*.2);g.lineTo(x,y-r*.78);g.lineTo(x+r*.72,y+r*.2);g.lineTo(x,y+r*.8);g.closePath();g.stroke(); // ивице троуглова
    g.fillStyle='#171c44';krug2(g,x-r*.34,y-r*.06,r*.17);g.fill();krug2(g,x+r*.34,y-r*.06,r*.17);g.fill();
    g.strokeStyle='#171c44';g.lineWidth=1;g.beginPath();g.moveTo(x-r*.6,y-r*.42);g.lineTo(x-r*.16,y-r*.28);g.moveTo(x+r*.6,y-r*.42);g.lineTo(x+r*.16,y-r*.28);g.stroke(); // намрштен је
  }
  function ipsilonka(g,x,y,s){ // Ипсилонка: налепница у облику слова Y
    g.save();g.translate(x,y);g.scale(s,s);g.lineCap='round';g.lineJoin='round';
    [['#171c44',6.4],['#fff',4.4],['#2d9fd8',2.3]].forEach(function(q){g.strokeStyle=q[0];g.lineWidth=q[1];g.beginPath();g.moveTo(-5.5,-6.5);g.lineTo(0,-.5);g.lineTo(5.5,-6.5);g.moveTo(0,-.5);g.lineTo(0,6.5);g.stroke();});
    g.restore();
  }
  function masina(g,x,y,t){ // машина Обележивача: из ње излазе Ипсилонке
    g.lineJoin='round';g.fillStyle='#8d7bd0';g.strokeStyle='#2a2248';g.lineWidth=1.3;zaobljen(g,x-11.5,y-1,23,13,3);g.fill();g.stroke();
    g.fillStyle='#2a2248';zaobljen(g,x-6.5,y-3.6,13,4,1.5);g.fill();
    g.fillStyle='#ffcc33';krug2(g,x-6,y+6,1.7);g.fill();g.fillStyle='#fff';krug2(g,x+6,y+6,1.7);g.fill();
    ipsilonka(g,x,y-10.5+Math.sin(t*3)*1.4,.82);
  }
  function truba(g,x,y,s){ // труба Трубача
    g.save();g.translate(x,y);g.scale(s,s);g.rotate(-.35);g.lineJoin='round';
    g.fillStyle='#ffcc33';g.strokeStyle='#7a5200';g.lineWidth=1.3;
    g.beginPath();g.moveTo(-10,-1.7);g.lineTo(3,-1.7);g.quadraticCurveTo(7,-2,11,-7.5);g.lineTo(11,7.5);g.quadraticCurveTo(7,2,3,1.7);g.lineTo(-10,1.7);g.closePath();g.fill();g.stroke();
    g.fillStyle='#fff2b0';zaobljen(g,-12.6,-2.7,3.2,5.4,1.2);g.fill();g.stroke();
    g.fillStyle='#e8a500';[-5.2,-1.6,2].forEach(function(q){zaobljen(g,q-1.1,-5.2,2.2,3.7,1);g.fill();g.stroke();});
    g.restore();
  }
  function munja(g,x,y,s){ // муња: Адреналинов залет
    g.save();g.translate(x,y);g.scale(s,s);g.lineJoin='round';
    g.fillStyle='#ffd91a';g.strokeStyle='#8a5a00';g.lineWidth=1.3;
    g.beginPath();g.moveTo(2.6,-10.5);g.lineTo(-5.8,1.2);g.lineTo(-.8,1.2);g.lineTo(-3.2,10.5);g.lineTo(5.8,-2.4);g.lineTo(.7,-2.4);g.closePath();g.fill();g.stroke();
    g.restore();
  }
  function rolna(g,x,y,s){ // смотана мрежа Зидара
    g.save();g.translate(x,y);g.scale(s,s);g.lineJoin='round';
    g.fillStyle='#f1e3bd';g.strokeStyle='#6b5326';g.lineWidth=1.2;zaobljen(g,-9.5,-6,19,12,5);g.fill();g.stroke();
    g.save();zaobljen(g,-9.5,-6,19,12,5);g.clip();g.strokeStyle='rgba(107,83,38,.7)';g.lineWidth=.9;g.beginPath();
    for(var i=-18;i<=18;i+=4.5){g.moveTo(i-6,-6);g.lineTo(i+6,6);g.moveTo(i+6,-6);g.lineTo(i-6,6);}g.stroke();g.restore();
    elipsa(g,9.5,0,2.6,6);g.fillStyle='#e2cf9c';g.fill();g.stroke();
    g.restore();
  }
  function slicica(g,v,x,y,s){ // сличица вируса за Памтишин албум
    g.save();g.translate(x,y);g.scale(s,s);g.lineJoin='round';
    g.fillStyle='#fffdf4';g.strokeStyle='#171c44';g.lineWidth=1.3;zaobljen(g,-8.5,-10.5,17,21,3);g.fill();g.stroke();virus(g,0,0,4.5,v,0);
    g.restore();
  }
  function karta(g,ka,x,y,s){ // сличица на плочи: окренута је полеђином док се на њу не стане
    var lice=ka.lice>.5;
    g.save();g.translate(x,y);g.scale(s*Math.max(.07,Math.abs(Math.cos(ka.lice*Math.PI))),s);g.lineJoin='round';
    if(lice){g.fillStyle='#fffdf4';g.strokeStyle='#171c44';g.lineWidth=1.3;zaobljen(g,-8.5,-10.5,17,21,3);g.fill();g.stroke();virus(g,0,0,4.5,ka.v,0);}
    else{g.fillStyle='#5d6fd6';g.strokeStyle='#171c44';g.lineWidth=1.3;zaobljen(g,-8.5,-10.5,17,21,3);g.fill();g.stroke();
      g.strokeStyle='rgba(255,255,255,.55)';g.lineWidth=1;zaobljen(g,-6,-8,12,16,2);g.stroke();
      g.strokeStyle='#fff';g.lineWidth=1.8;g.lineCap='round';g.beginPath();g.arc(0,-2.6,2.9,Math.PI*1.05,Math.PI*2.45);g.lineTo(0,1.6);g.stroke();g.fillStyle='#fff';krug2(g,0,4.6,1.2);g.fill();} // упитник
    g.restore();
  }
  function tacna(g,x,y,s){ // тацна Извиђача са комадићем уљеза
    g.save();g.translate(x,y);g.scale(s,s);g.lineJoin='round';
    g.fillStyle='#dfe6f5';g.strokeStyle='#4d5a8c';g.lineWidth=1.2;elipsa(g,0,3,10.5,3.5);g.fill();g.stroke();
    g.fillStyle='#ff9a3d';g.strokeStyle='#a3470a';g.lineWidth=1.1;g.beginPath();g.moveTo(-4,2.2);g.lineTo(0,-5.5);g.lineTo(4,2.2);g.closePath();g.fill();g.stroke();
    g.restore();
  }
  function stvar(g,sta,x,y,s){
    if(sta==='cedulja')cedulja(g,x,y,s);else if(sta==='pismo')pismo(g,x,y,s);else if(sta==='svezanj')svezanj(g,x,y,s);else if(sta==='kocka')kocka(g,x,y,s*.95);
    else if(sta==='ipsilon')ipsilonka(g,x,y,s);else if(sta==='lanac')lanac(g,x,y,s);else if(sta==='tacna')tacna(g,x,y,s);
    else if(sta.indexOf('slicica')===0)slicica(g,+sta.charAt(7),x,y,s*.85);
  }
  function zvezdica(g,x,y,t,f){
    var r=7.4+Math.sin(t*4+f)*.8;
    g.fillStyle='rgba(255,236,150,.4)';krug2(g,x,y,r+3.4);g.fill();
    g.fillStyle='#ffcc33';g.strokeStyle='#9a6200';g.lineWidth=1.3;g.lineJoin='round';zvezda(g,x,y,r,Math.sin(t*1.7+f)*.22);g.fill();g.stroke();
    g.fillStyle='#fff6cf';zvezda(g,x-.6,y-.8,r*.36,0);g.fill();
  }

  /* --- оно од чега су обале --- */
  function kuca(g,x,y,w,h,zid,krov){ // кућица; (x,y) је средина њеног дна
    g.lineJoin='round';g.strokeStyle='#4a3520';g.lineWidth=1.3;
    g.fillStyle=zid;zaobljen(g,x-w/2,y-h,w,h,2.5);g.fill();g.stroke();
    g.fillStyle=krov;g.beginPath();g.moveTo(x-w/2-3.5,y-h+1.5);g.lineTo(x,y-h-w*.4);g.lineTo(x+w/2+3.5,y-h+1.5);g.closePath();g.fill();g.stroke();
    g.fillStyle='#7a5632';zaobljen(g,x-3.2,y-10.5,6.4,10.5,2.6);g.fill();g.stroke();
    g.fillStyle='#fff3b8';g.lineWidth=1;zaobljen(g,x-w/2+3.2,y-h+4.5,5.6,5.6,1.2);g.fill();g.stroke();zaobljen(g,x+w/2-8.8,y-h+4.5,5.6,5.6,1.2);g.fill();g.stroke();
  }
  function zbun(g,x,y,r,boja){
    g.fillStyle=boja||'#8fc46a';g.strokeStyle='rgba(46,84,34,.75)';g.lineWidth=1.1;
    [[-r*.72,0,r*.62],[r*.72,0,r*.62],[0,-r*.42,r*.82]].forEach(function(q){krug2(g,x+q[0],y+q[1],q[2]);g.fill();g.stroke();});
    g.fillRect(x-r*.9,y-r*.3,r*1.8,r*.7);
  }
  function cvet(g,x,y,boja){
    g.strokeStyle='#4d8a3a';g.lineWidth=1.2;g.lineCap='round';g.beginPath();g.moveTo(x,y);g.lineTo(x,y-6);g.stroke();
    g.fillStyle=boja;for(var i=0;i<5;i++){var a=i*Math.PI*.4;krug2(g,x+Math.cos(a)*2.3,y-7.5+Math.sin(a)*2.3,1.7);g.fill();}
    g.fillStyle='#ffcc33';krug2(g,x,y-7.5,1.3);g.fill();
  }
  function balon(g,x,y,r){ // балончић у Меховима
    krug2(g,x,y,r);g.fillStyle='rgba(222,243,255,.95)';g.strokeStyle='#5d9cc4';g.lineWidth=1.1;g.fill();g.stroke();
    g.strokeStyle='rgba(255,255,255,.95)';g.lineWidth=1.3;g.lineCap='round';g.beginPath();g.arc(x,y,r*.6,3.6,4.6);g.stroke();
  }
  function tegla(g,x,y){ // тегла са шећером; (x,y) је средина њеног дна
    g.lineJoin='round';
    g.fillStyle='rgba(206,236,250,.9)';g.strokeStyle='#4f7f9c';g.lineWidth=1.1;zaobljen(g,x-6.5,y-14,13,14,3);g.fill();g.stroke();
    g.fillStyle='#fff';g.strokeStyle='#7a86b0';g.lineWidth=.7;[[-4.6,-5.6],[.4,-5.6],[-2.2,-10]].forEach(function(q){g.beginPath();g.rect(x+q[0],y+q[1],4.2,4.2);g.fill();g.stroke();});
    g.fillStyle='#c8283c';g.strokeStyle='#6d1320';g.lineWidth=1;zaobljen(g,x-5.4,y-17,10.8,3.6,1.2);g.fill();g.stroke();
  }
  var CEVI=[['А','#f2c230','#7a5a00'],['Б','#4f9cf0','#1a4a85'],['В','#f25757','#7d1522']]; // цеви Поште: слово, боја и ивица
  function paketi(g,x,y){ // три пакета један на другом
    function kut(px,py,w,h,b){g.fillStyle=b;g.strokeStyle='#4a3520';g.lineWidth=1.3;g.lineJoin='round';zaobljen(g,px-w/2,py-h,w,h,2);g.fill();g.stroke();
      g.strokeStyle='#b0452f';g.lineWidth=1.4;g.beginPath();g.moveTo(px,py-h);g.lineTo(px,py);g.moveTo(px-w/2,py-h/2);g.lineTo(px+w/2,py-h/2);g.stroke();}
    g.fillStyle='rgba(60,30,10,.2)';elipsa(g,x,y+12,17,3.5);g.fill();
    kut(x-7.5,y+12,15,13,'#d9a86a');kut(x+8,y+12,14,11,'#c99657');kut(x+.5,y,17,13,'#e3b87c');
  }
  function cevUBoji(g,c,x,y,t,radi){ // отвор цеви у боји свог пара, са словом
    var q=CEVI[c.boja],a=t*(radi?9:1.6)+c.boja*2;
    krug2(g,x,y,13.5);g.fillStyle=q[1];g.strokeStyle=q[2];g.lineWidth=1.5;g.fill();g.stroke();
    krug2(g,x,y,8.8);g.fillStyle='#17131f';g.fill();g.stroke();
    g.strokeStyle='rgba(255,255,255,.75)';g.lineWidth=1.6;g.lineCap='round';g.beginPath();g.arc(x,y,5.4,a,a+1.9);g.stroke();g.beginPath();g.arc(x,y,5.4,a+3.14,a+5.04);g.stroke(); // ваздух који вуче у цев
    krug2(g,x+11.5,y+10.5,6.2);g.fillStyle='#fffdf4';g.strokeStyle=q[2];g.lineWidth=1.2;g.fill();g.stroke();
    g.fillStyle=q[2];g.font='800 9px '+FONT;g.textAlign='center';g.textBaseline='middle';g.fillText(q[0],x+11.5,y+11);g.textAlign='left';g.textBaseline='alphabetic';
  }
  function cevOtvor(g,x,y){ // отвор цеви кроз коју се лик враћа
    krug2(g,x,y,12.5);g.fillStyle='#2f79a8';g.strokeStyle='#123d5c';g.lineWidth=1.4;g.fill();g.stroke();
    krug2(g,x,y,8.6);g.fillStyle='#0f2233';g.fill();g.stroke();
    g.strokeStyle='rgba(255,255,255,.55)';g.lineWidth=1.4;g.lineCap='round';g.beginPath();g.arc(x,y,10.6,3.5,4.5);g.stroke();
  }
  function fleka(g,x,y,rx,ry,boja,ivica){elipsa(g,x,y,rx,ry);g.fillStyle=boja;g.fill();if(ivica){g.strokeStyle=ivica;g.lineWidth=1.2;g.stroke();}}
  // Свака обала је једно место у Телограду. yG: докле сеже друга обала (изнад реда по ком се хода); yD: одакле почиње украс доње обале.
  var OBALE={
    zrnca:function(g,yG,yD){ // Телоград уз Црвену линију
      [[40,yG-56,28,22,'#e8f1fb','#2d63c8'],[96,yG-60,26,20,'#fdeecb','#e8681a'],[152,yG-56,30,24,'#f7dfe8','#7a3db8'],[214,yG-60,26,20,'#e6f5e0','#2f9644'],[330,yG-62,26,20,'#fdeecb','#c8283c']].forEach(function(k){kuca(g,k[0],k[1],k[2],k[3],k[4],k[5]);});
      [[18,yG-20],[236,yG-44],[126,yG-46]].forEach(function(k){zbun(g,k[0],k[1],8);});
      [[66,yG-8,32,26,'#fde4c4','#c8283c'],[124,yG-6,28,22,'#eaf3ff','#f2b400'],[184,yG-9,34,27,'#fff0d0','#2f9644'],[236,yG-6,24,19,'#f6e0ea','#2d63c8']].forEach(function(k){kuca(g,k[0],k[1],k[2],k[3],k[4],k[5]);});
      [[34,yD+30,9],[322,yD+44,10],[96,yD+92,9],[250,yD+98,10],[340,yD+104,7]].forEach(function(k){zbun(g,k[0],k[1],k[2]);});
      [[70,yD+50,'#e47a9a'],[150,yD+78,'#fff'],[214,yD+46,'#7a3db8'],[286,yD+86,'#e8681a'],[20,yD+96,'#fff'],[188,yD+108,'#e47a9a']].forEach(function(k){cvet(g,k[0],k[1],k[2]);});
    },
    mehovi:function(g,yG,yD){ // две дворане пуне балончића
      [82,206].forEach(function(x,j){
        g.fillStyle='#fdeeea';g.strokeStyle='#b77d86';g.lineWidth=1.6;g.beginPath();g.moveTo(x-54,yG-4);g.arc(x,yG-4,54,Math.PI,0);g.closePath();g.fill();g.stroke();
        g.save();g.clip();
        for(var i=0;i<26;i++){var a=Math.PI*(1+sl(j*100+i)),q=10+sl(j*100+i+40)*40;balon(g,x+Math.cos(a)*q,yG-6+Math.sin(a)*q,4.5+sl(j*100+i+80)*4.5);}
        g.restore();g.beginPath();g.moveTo(x-54,yG-4);g.arc(x,yG-4,54,Math.PI,0);g.closePath();g.stroke();
      });
      for(var i=0;i<16;i++)balon(g,14+sl(i+300)*332,yD+16+sl(i+340)*92,4+sl(i+380)*5.5);
    },
    cedulja:function(g,yG,yD){ // Велика радионица: остава са теглама
      g.lineJoin='round';g.fillStyle='#fbeccb';g.strokeStyle='#4a3520';g.lineWidth=1.4;zaobljen(g,18,10,222,yG-14,4);g.fill();g.stroke();
      g.fillStyle='#b5573a';zaobljen(g,14,6,230,11,3);g.fill();g.stroke();
      g.strokeStyle='#8a5a2b';g.lineWidth=2.2;[yG-38,yG-9].forEach(function(y,j){
        g.beginPath();g.moveTo(24,y);g.lineTo(234,y);g.stroke();
        for(var x=38+j*12;x<228;x+=24)tegla(g,x,y-1.2);
        g.strokeStyle='#8a5a2b';g.lineWidth=2.2;});
      [[100,yD+22],[110,yD+26],[92,yD+29]].forEach(function(k,j){cedulja(g,k[0],k[1],.9+j*.05);});
      zbun(g,300,yD+26,8);zbun(g,206,yD+30,7);cvet(g,150,yD+30,'#e47a9a');cvet(g,256,yD+32,'#fff');
    },
    pumpa:function(g,yG,yD){ // Велика пумпа; Бубањ у њеном зиду црта се посебно, јер удара
      g.lineJoin='round';g.lineCap='round';
      [[40,'#3f7ae0'],[236,'#e0455a']].forEach(function(k){g.strokeStyle='#3a1620';g.lineWidth=11;g.beginPath();g.moveTo(k[0],yG);g.lineTo(k[0],yG-30);g.lineTo(120,yG-30);g.stroke();
        g.strokeStyle=k[1];g.lineWidth=8;g.beginPath();g.moveTo(k[0],yG);g.lineTo(k[0],yG-30);g.lineTo(k[0]<120?92:210,yG-30);g.stroke();});
      g.fillStyle='#e85360';g.strokeStyle='#6d1320';g.lineWidth=1.6;zaobljen(g,74,8,152,yG-14,20);g.fill();g.stroke();
      g.fillStyle='#f58e96';zaobljen(g,82,13,136,10,6);g.fill();
      [100,200].forEach(function(x){krug2(g,x,yG-34,9);g.fillStyle='#7a1626';g.fill();g.stroke();krug2(g,x,yG-34,5);g.fillStyle='#f8b2b8';g.fill();});
      [[110,yD+24,'#e0455a'],[250,yD+28,'#3f7ae0']].forEach(function(k){g.strokeStyle='#3a1620';g.lineWidth=11;g.beginPath();g.moveTo(k[0],yD+40);g.lineTo(k[0],yD+16);g.stroke();
        g.strokeStyle=k[2];g.lineWidth=8;g.beginPath();g.moveTo(k[0],yD+40);g.lineTo(k[0],yD+16);g.stroke();});
    },
    gutaci:function(g,yG,yD){ // Стража Телограда: стражарске кућице на пруге
      function kucica(x,y){g.lineJoin='round';g.strokeStyle='#3d3566';g.lineWidth=1.3;g.fillStyle='#fff';zaobljen(g,x-10,y-25,20,25,2);g.fill();g.stroke();
        g.save();zaobljen(g,x-10,y-25,20,25,2);g.clip();g.fillStyle='#b9b0e6';for(var i=-3;i<4;i+=2)g.fillRect(x+i*4.2-2.1,y-26,4.2,28);g.restore();
        g.fillStyle='#7a3db8';g.beginPath();g.moveTo(x-13,y-24);g.lineTo(x,y-36);g.lineTo(x+13,y-24);g.closePath();g.fill();g.stroke();
        g.fillStyle='#2a2248';zaobljen(g,x-4,y-13,8,13,3.4);g.fill();}
      [36,118,200].forEach(function(x){kucica(x,yG-2);});
      [[70,yG-12],[158,yG-10],[240,yG-14]].forEach(function(k,j){fleka(g,k[0],k[1],9,7.5,'#fff','#8f9ac8');g.fillStyle='#171c44';krug2(g,k[0]-2.6,k[1]-1.5,1.1);g.fill();krug2(g,k[0]+2.6,k[1]-1.5,1.1);g.fill();});
      [130,214,300].forEach(function(x){kucica(x,yD+38);});
      [[172,yD+26],[258,yD+28]].forEach(function(k){fleka(g,k[0],k[1],9,7.5,'#fff','#8f9ac8');g.fillStyle='#171c44';krug2(g,k[0]-2.6,k[1]-1.5,1.1);g.fill();krug2(g,k[0]+2.6,k[1]-1.5,1.1);g.fill();});
    },
    brda:function(g,yG,yD){ // Бубрежна брда: два брда као пасуљ
      g.save();g.beginPath();g.rect(0,0,W,yG);g.clip();
      [[70,yG+10,70,42],[214,yG+14,84,50]].forEach(function(k){fleka(g,k[0],k[1],k[2],k[3],'#c98469','#7d4632');fleka(g,k[0]-k[2]*.25,k[1]-k[3]*.5,k[2]*.4,k[3]*.2,'rgba(255,255,255,.22)');});
      g.restore();
      g.save();g.beginPath();g.rect(0,yD,W,H-yD);g.clip();
      [[150,H+8,74,42],[292,H+12,70,46]].forEach(function(k){fleka(g,k[0],k[1],k[2],k[3],'#c98469','#7d4632');fleka(g,k[0]-k[2]*.25,k[1]-k[3]*.5,k[2]*.4,k[3]*.2,'rgba(255,255,255,.22)');});
      g.restore();
    },
    ostrvca:function(g,yG,yD){ // ћелије са вратима за шећер; врата се цртају посебно, јер се отварају
      N.vrata.forEach(function(v){
        g.lineJoin='round';g.fillStyle='#ffe2ea';g.strokeStyle='#9b4a62';g.lineWidth=1.5;zaobljen(g,v.x-27,yG-62,54,62,20);g.fill();g.stroke();
        fleka(g,v.x,yG-42,11,9,'#f6a9be','#9b4a62');krug2(g,v.x-2,yG-43,3);g.fillStyle='#d9728f';g.fill();
      });
      zbun(g,300,yD+26,8);zbun(g,128,yD+30,7);
      [[190,yD+31],[202,yD+31],[196,yD+22]].forEach(function(k){kocka(g,k[0],k[1],.85);});
    },
    siti:function(g,yG,yD){ // Главна станица
      g.lineJoin='round';g.fillStyle='#e9ecf8';g.strokeStyle='#2a2f5c';g.lineWidth=1.4;zaobljen(g,14,9,232,yG-11,3);g.fill();g.stroke();
      g.fillStyle='#4756a6';zaobljen(g,10,4,240,9,3);g.fill();g.stroke();
      g.fillStyle='#2a2f5c';for(var x=30;x<236;x+=28){g.beginPath();g.moveTo(x-7,yG-2);g.lineTo(x-7,yG-13);g.arc(x,yG-13,7,Math.PI,0);g.lineTo(x+7,yG-2);g.closePath();g.fill();}
      g.strokeStyle='#fff';g.lineWidth=2;g.setLineDash([6,5]);g.beginPath();g.moveTo(8,yD-6);g.lineTo(W-8,yD-6);g.stroke();g.setLineDash([]); // црта са које трка креће
      g.strokeStyle='#d98e86';g.lineWidth=5;g.lineCap='round';g.beginPath();for(x=96;x<=350;x+=4)g[x===96?'moveTo':'lineTo'](x,yD+24+Math.sin(x*.14)*7);g.stroke();
      g.strokeStyle='#f6bdb4';g.lineWidth=2;g.beginPath();for(x=96;x<=350;x+=4)g[x===96?'moveTo':'lineTo'](x,yD+23+Math.sin(x*.14)*7);g.stroke();
    },
    leptir:function(g,yG,yD){ // Лептир-кула; ватра у њој црта се посебно
      g.lineJoin='round';g.strokeStyle='#6b3a12';g.lineWidth=1.5;
      [[-1,'#f4b860'],[1,'#f4b860']].forEach(function(k){
        g.fillStyle=k[1];g.beginPath();g.ellipse(150+k[0]*40,yG-48,32,22,k[0]*-.35,0,7);g.fill();g.stroke();
        g.beginPath();g.ellipse(150+k[0]*34,yG-18,22,13,k[0]*.3,0,7);g.fill();g.stroke();
        fleka(g,150+k[0]*42,yG-49,13,9,'#fbe0a4');fleka(g,150+k[0]*35,yG-18,9,5,'#fbe0a4');});
      g.fillStyle='#a8562a';zaobljen(g,137,6,26,yG-8,8);g.fill();g.stroke();
      g.fillStyle='#2a1408';g.beginPath();g.moveTo(141,yG-3);g.lineTo(141,yG-16);g.arc(150,yG-16,9,Math.PI,0);g.lineTo(159,yG-3);g.closePath();g.fill();g.stroke();
      zbun(g,112,yD+28,8,'#e0a04a');zbun(g,230,yD+30,7,'#e0a04a');zbun(g,320,yD+26,8,'#e0a04a');
    },
    gradiliste:function(g,yG,yD){ // крај кости: слојеви, стари горе, нови напред
      g.lineJoin='round';
      for(var r=0;r<N.rG;r++){var y=r*C,st=N.rG-1-r; // st: колико је слој стар
        g.fillStyle=st>1?'#e6dcc0':st?'#eee6cf':'#f6f1df';g.fillRect(0,y,W,C);
        g.strokeStyle='rgba(125,110,74,.55)';g.lineWidth=1.2;g.beginPath();g.moveTo(0,y+C-.6);g.lineTo(W,y+C-.6);g.stroke();
        for(var x=(r%2)*30-20;x<W;x+=60){g.strokeStyle='rgba(125,110,74,.3)';g.beginPath();g.moveTo(x,y+2);g.lineTo(x,y+C-2);g.stroke();}
        for(var i=0;i<5;i++)fleka(g,sl(r*40+i)*W,y+6+sl(r*40+i+9)*28,2.4,1.5,'rgba(125,110,74,.22)');}
      [[30,yG],[214,yG]].forEach(function(k){ // скела
        g.strokeStyle='#4f2d12';g.lineWidth=3.6;g.lineCap='round';g.beginPath();g.moveTo(k[0],k[1]-2);g.lineTo(k[0],k[1]-40);g.moveTo(k[0]+34,k[1]-2);g.lineTo(k[0]+34,k[1]-40);g.stroke();
        g.strokeStyle='#c58a45';g.lineWidth=2;g.beginPath();g.moveTo(k[0],k[1]-2);g.lineTo(k[0],k[1]-40);g.moveTo(k[0]+34,k[1]-2);g.lineTo(k[0]+34,k[1]-40);g.stroke();
        g.fillStyle='#d9a25c';g.strokeStyle='#4f2d12';g.lineWidth=1.2;zaobljen(g,k[0]-5,k[1]-27,44,5,1.6);g.fill();g.stroke();});
      [[96,yD+30],[104,yD+22],[124,yD+30]].forEach(function(k){svezanj(g,k[0],k[1],1);});
      zbun(g,190,yD+30,8);cvet(g,240,yD+32,'#e47a9a');
    },
    noc:function(g,yG,yD){ // Магацини ноћу; преко струје светли прозор Станице
      g.lineJoin='round';g.fillStyle='#39407a';g.strokeStyle='#171c44';g.lineWidth=1.4;zaobljen(g,236,7,112,yG-9,3);g.fill();g.stroke();
      g.fillStyle='#232955';zaobljen(g,232,3,120,8,3);g.fill();g.stroke();
      g.fillStyle='#ffe27a';g.strokeStyle='#171c44';g.lineWidth=1.2;zaobljen(g,290,15,20,17,3);g.fill();g.stroke();g.beginPath();g.moveTo(300,15);g.lineTo(300,32);g.moveTo(290,23.5);g.lineTo(310,23.5);g.stroke();
      for(var i=0;i<9;i++){var x=92+i*31+sl(i+7)*8,y=yD+14+sl(i+17)*14,r=10+sl(i+27)*5;fleka(g,x,y,r,r*.9,'#f8e28e','#b08f34');fleka(g,x-r*.3,y-r*.34,r*.32,r*.2,'rgba(255,255,255,.6)');}
    },
    zagrljaj:function(g,yG,yD){ // срца на обе обале
      for(var i=0;i<9;i++){g.fillStyle=i%2?'#f2a3c0':'#f7bfd3';srce(g,20+i*30+sl(i+3)*10,yG-26+sl(i+13)*14,4+sl(i+23)*3.4);g.fill();}
      for(i=0;i<8;i++){g.fillStyle=i%2?'#f2a3c0':'#f7bfd3';srce(g,96+i*34+sl(i+43)*8,yD+14+sl(i+53)*14,4+sl(i+63)*3.4);g.fill();}
    },
    mlin:function(g,yG,yD){ // Млин: мешина која меша и меље храну у кашу; Грелинов сат се црта посебно, јер иде
      g.lineJoin='round';g.lineCap='round';
      [[232,'#8a3d2c',10],[232,'#f0a48f',6.5]].forEach(function(k){g.strokeStyle=k[1];g.lineWidth=k[2];g.beginPath();g.moveTo(k[0],0);g.lineTo(k[0],16);g.stroke();}); // цев којом храна стиже
      g.fillStyle='#f4b3a0';g.strokeStyle='#8a3d2c';g.lineWidth=1.6;
      g.beginPath();g.moveTo(222,12);g.bezierCurveTo(196,20,192,62,216,70);g.bezierCurveTo(240,78,268,70,270,52);g.bezierCurveTo(271,42,258,38,250,44);g.bezierCurveTo(244,36,244,24,242,12);g.closePath();g.fill();g.stroke();
      g.save();g.clip();g.fillStyle='#e58f6e';g.fillRect(180,50,100,40); // каша
      for(var i=0;i<14;i++)fleka(g,200+sl(i+5)*64,53+sl(i+25)*16,1.6+sl(i+45)*1.6,1.3,i%2?'#ffe3a3':'#c9603f');
      g.restore();
      g.strokeStyle='#8a3d2c';g.lineWidth=1.2;g.beginPath();g.moveTo(203,51);g.quadraticCurveTo(218,46,232,51);g.quadraticCurveTo(248,56,266,50);g.stroke();
      fleka(g,214,30,6,9,'rgba(255,255,255,.3)');
      for(i=0;i<7;i++)fleka(g,100+i*38+sl(i+70)*10,yD+14+sl(i+80)*16,3.2+sl(i+90)*2,2.4,i%2?'#ffe3a3':'#e9a184','rgba(138,61,44,.5)'); // мрвице на обали
      zbun(g,322,yD+28,8,'#e9a184');
    },
    perle:function(g,yG,yD){ // зграде од црвених цигала (мишићи) чекају перле; на доњој обали су ресице и ланац из хране
      function cigle(x,y,w,h){g.lineJoin='round';g.fillStyle='#c8553f';g.strokeStyle='#5a1d14';g.lineWidth=1.4;zaobljen(g,x-w/2,y-h,w,h,2);g.fill();g.stroke();
        g.save();zaobljen(g,x-w/2,y-h,w,h,2);g.clip();g.strokeStyle='rgba(255,214,196,.55)';g.lineWidth=.9;g.beginPath();
        for(var q=0;q*7<h;q++){g.moveTo(x-w/2,y-q*7);g.lineTo(x+w/2,y-q*7);for(var p=(q%2)*6-w/2;p<w/2;p+=12){g.moveTo(x+p,y-q*7);g.lineTo(x+p,y-q*7-7);}}g.stroke();g.restore();
        g.fillStyle='#7a2a1c';g.beginPath();g.moveTo(x-w/2-4,y-h+1);g.lineTo(x,y-h-11);g.lineTo(x+w/2+4,y-h+1);g.closePath();g.fill();g.stroke();
        g.fillStyle='#3a1a12';zaobljen(g,x-4.5,y-13,9,13,3.5);g.fill();}
      cigle(146,yG-4,40,40);cigle(206,yG-4,34,32);cigle(300,yG-4,50,46);
      g.lineJoin='round';for(var i=0;i<11;i++){var x=106+i*23;g.fillStyle='#f3b9a6';g.strokeStyle='#a8614c';g.lineWidth=1.2;zaobljen(g,x-7,yD+16,14,30,7);g.fill();g.stroke();} // ресице
      g.strokeStyle='#4a3520';g.lineWidth=1.2;g.beginPath();for(i=0;i<16;i++)g[i?'lineTo':'moveTo'](104+i*16,yD+8+Math.sin(i*1.3)*3);g.stroke();
      for(i=0;i<16;i++)perla(g,(i*3+1)%4,104+i*16,yD+8+Math.sin(i*1.3)*3,.72); // дугачак ланац из хране
    },
    vaga:function(g,yG,yD){ // Доњи град: набори и ресице; Серотонинова вага се црта посебно, јер се њише
      g.lineJoin='round';
      [14,32,50,68,86,216,234].forEach(function(x,i){var h=22+sl(i+3)*9;g.fillStyle='#f3b9a6';g.strokeStyle='#a8614c';g.lineWidth=1.2;zaobljen(g,x-6.5,yG+3-h,13,h,6.5);g.fill();g.stroke();});
      for(var i=0,x;i<12;i++){x=98+i*22;g.fillStyle='#f3b9a6';g.strokeStyle='#a8614c';g.lineWidth=1.2;zaobljen(g,x-7,yD+14,14,32,7);g.fill();g.stroke();}
    },
    nos:function(g,yG,yD){ // Ваздушна капија: две ноздрве; на доњој обали метлице
      g.lineJoin='round';g.lineCap='round';
      [78,178].forEach(function(x){g.fillStyle='#e9a79c';g.strokeStyle='#8f4a40';g.lineWidth=1.6;g.beginPath();g.moveTo(x-36,yG-1);g.arc(x,yG-1,36,Math.PI,0);g.closePath();g.fill();g.stroke();
        g.fillStyle='#4a1f26';g.beginPath();g.moveTo(x-25,yG-1);g.arc(x,yG-1,25,Math.PI,0);g.closePath();g.fill();g.stroke();
        g.strokeStyle='rgba(255,255,255,.35)';g.lineWidth=1.3;for(var i=0;i<5;i++){g.beginPath();g.moveTo(x-16+i*8,yG-2);g.lineTo(x-17+i*8+sl(x+i)*4,yG-9-sl(x+i+7)*5);g.stroke();}});
      for(var i=0;i<7;i++){var x=104+i*36+sl(i+11)*8,y=yD+34; // метлице
        g.strokeStyle='#7a5632';g.lineWidth=2;g.beginPath();g.moveTo(x,y);g.lineTo(x+4,y-18);g.stroke();
        g.strokeStyle='#d9a441';g.lineWidth=1.3;for(var q=-2;q<=2;q++){g.beginPath();g.moveTo(x+4,y-18);g.lineTo(x+4+q*2.6,y-27);g.stroke();}
        g.strokeStyle='#7a5632';g.lineWidth=1.6;g.beginPath();g.moveTo(x+1,y-19.5);g.lineTo(x+7,y-18.5);g.stroke();}
    },
    ipsilon:function(g,yG,yD){ // радионица Обележивача: велике машине и Ипсилонке
      function velika(x,y){g.lineJoin='round';g.fillStyle='#8d7bd0';g.strokeStyle='#2a2248';g.lineWidth=1.4;zaobljen(g,x-17,y-24,34,24,4);g.fill();g.stroke();
        g.fillStyle='#b9aee8';zaobljen(g,x-12,y-20,14,9,2);g.fill();g.stroke();
        g.fillStyle='#ffcc33';krug2(g,x+8,y-15,3);g.fill();g.stroke();g.fillStyle='#fff';krug2(g,x+8,y-6,2.2);g.fill();g.stroke();
        g.fillStyle='#5b4aa0';zaobljen(g,x-6,y-31,12,8,2);g.fill();g.stroke();ipsilonka(g,x-5,y-8,.6);}
      [110,160,210].forEach(function(x){velika(x,yG-2);});
      [[100,yD+22,.9],[132,yD+30,.75],[170,yD+20,.85],[206,yD+31,.8],[250,yD+22,.9],[284,yD+32,.75],[334,yD+24,.85]].forEach(function(k){ipsilonka(g,k[0],k[1],k[2]);});
    },
    trubaci:function(g,yG,yD){ // стражарске куле са заставицама и трубама
      function kula(x,y){g.lineJoin='round';g.fillStyle='#f6ecd0';g.strokeStyle='#5a4320';g.lineWidth=1.3;zaobljen(g,x-9,y-24,18,24,2);g.fill();g.stroke();
        g.fillStyle='#c8283c';g.beginPath();g.moveTo(x-12,y-23);g.lineTo(x,y-35);g.lineTo(x+12,y-23);g.closePath();g.fill();g.stroke();
        g.fillStyle='#3a2a12';zaobljen(g,x-3.5,y-11,7,11,3);g.fill();}
      [36,116,196].forEach(function(x){kula(x,yG-2);});truba(g,76,yG-12,.95);truba(g,156,yG-12,.95);
      [140,224,308].forEach(function(x){kula(x,yD+38);});truba(g,182,yD+26,.95);truba(g,266,yD+26,.95);
    },
    album:function(g,yG,yD){ // полице са албумима; Памтишин албум се црта посебно, јер се пуни
      function polica(x,y,n){g.lineJoin='round';g.fillStyle='#8a5a2b';g.strokeStyle='#3a2410';g.lineWidth=1.3;zaobljen(g,x-3,y-27,n*7+6,29,2);g.fill();g.stroke();
        for(var i=0;i<n;i++){g.fillStyle=['#c8283c','#2d63c8','#2f9644','#f2b400','#7a3db8'][(i+x)%5];g.fillRect(x+i*7+.6,y-24-sl(x+i)*2,5.8,22+sl(x+i)*2);}
        g.strokeStyle='#3a2410';g.lineWidth=1;for(i=0;i<=n;i++){g.beginPath();g.moveTo(x+i*7,y-25);g.lineTo(x+i*7,y-2);g.stroke();}}
      polica(74,yG-6,3);polica(206,yG-6,6);polica(206,yG-40,6);
      [[104,yD+24,0],[150,yD+30,1],[196,yD+22,2],[244,yD+31,0],[290,yD+23,1],[334,yD+30,2]].forEach(function(k){g.save();g.translate(k[0],k[1]);g.rotate((sl(k[0])-.5)*.7);slicica(g,k[2],0,0,.8);g.restore();});
    },
    tiha:function(g,yG,yD){ // Стражарнице, мала зрна дуж Тихе реке
      function zrno(x,y,rx,ry){fleka(g,x,y,rx,ry,'#cfe3b0','#5f7f3c');fleka(g,x-rx*.3,y-ry*.35,rx*.38,ry*.25,'rgba(255,255,255,.45)');}
      g.strokeStyle='#b7c995';g.lineWidth=6;g.lineCap='round';g.beginPath();g.moveTo(0,yG-16);g.quadraticCurveTo(90,yG-30,170,yG-16);g.quadraticCurveTo(230,yG-6,300,yG-18);g.stroke();
      zrno(64,yG-20,15,10);zrno(168,yG-16,13,9);zrno(298,yG-19,34,17);
      g.fillStyle='#3d5a26';zaobljen(g,292,yG-13,12,12,4.5);g.fill();
      g.beginPath();g.moveTo(96,yD+24);g.quadraticCurveTo(200,yD+8,360,yD+26);g.stroke();
      zrno(150,yD+19,13,9);zrno(248,yD+15,15,10);zrno(330,yD+24,12,8);
    },
    skele:function(g,yG,yD){ // Скеле: Зидари плету мрежу и на њу слажу калцијум
      g.lineJoin='round';g.lineCap='round';
      [[96,yG],[176,yG]].forEach(function(k){
        g.strokeStyle='#4f2d12';g.lineWidth=3.6;g.beginPath();g.moveTo(k[0],k[1]-2);g.lineTo(k[0],k[1]-36);g.moveTo(k[0]+34,k[1]-2);g.lineTo(k[0]+34,k[1]-36);g.stroke();
        g.strokeStyle='#c58a45';g.lineWidth=2;g.beginPath();g.moveTo(k[0],k[1]-2);g.lineTo(k[0],k[1]-36);g.moveTo(k[0]+34,k[1]-2);g.lineTo(k[0]+34,k[1]-36);g.stroke();
        g.fillStyle='#d9a25c';g.strokeStyle='#4f2d12';g.lineWidth=1.2;zaobljen(g,k[0]-5,k[1]-25,44,5,1.6);g.fill();g.stroke();});
      g.save();g.beginPath();g.rect(100,yG-22,26,20);g.clip();g.strokeStyle='#b9ad8c';g.lineWidth=1.2;g.beginPath();for(var i=-40;i<60;i+=6){g.moveTo(100+i,yG-22);g.lineTo(120+i,yG-2);g.moveTo(120+i,yG-22);g.lineTo(100+i,yG-2);}g.stroke();g.restore();
      [[184,yG-4],[194,yG-4],[204,yG-4],[189,yG-11],[199,yG-11]].forEach(function(k){g.fillStyle='#fff';g.strokeStyle='#8c8266';g.lineWidth=1;zaobljen(g,k[0]-4.5,k[1]-6,9,6,1.5);g.fill();g.stroke();}); // калцијум
      rolna(g,110,yD+26,1);rolna(g,132,yD+30,.9);
      [[200,yD+32],[210,yD+32],[205,yD+25],[262,yD+30],[272,yD+30]].forEach(function(k){g.fillStyle='#fff';g.strokeStyle='#8c8266';g.lineWidth=1;zaobljen(g,k[0]-4.5,k[1]-6,9,6,1.5);g.fill();g.stroke();});
      zbun(g,330,yD+28,7,'#d9cfa6');
    },
    jutro:function(g,yG,yD){ // јутро: сунце излази, а у кућама се пале светла
      g.lineJoin='round';g.lineCap='round';
      g.save();g.beginPath();g.rect(0,0,W,yG-1);g.clip();
      g.strokeStyle='#f2a400';g.lineWidth=2.2;for(var i=0;i<9;i++){var a=Math.PI+i*Math.PI/8;g.beginPath();g.moveTo(150+Math.cos(a)*26,yG+Math.sin(a)*26);g.lineTo(150+Math.cos(a)*35,yG+Math.sin(a)*35);g.stroke();}
      krug2(g,150,yG,21);g.fillStyle='#ffd34d';g.strokeStyle='#c98a00';g.lineWidth=1.5;g.fill();g.stroke();g.restore();
      kuca(g,40,yG-3,26,20,'#fdeecb','#c8283c');kuca(g,88,yG-3,22,17,'#eaf3ff','#2d63c8');kuca(g,216,yG-3,24,19,'#f6e0ea','#2f9644');
      [[112,24,20,'#fde4c4','#e8681a'],[160,28,22,'#eaf3ff','#c8283c'],[212,24,19,'#fff0d0','#7a3db8'],[262,26,21,'#e6f5e0','#2d63c8'],[320,26,20,'#f6e0ea','#f2b400']].forEach(function(k){kuca(g,k[0],yD+37,k[1],k[2],k[3],k[4]);});
    },
    kule:function(g,yG,yD){ // Надбубрежне куле седе на бубрезима као шешири
      function kula(x,y){g.lineJoin='round';g.fillStyle='#f3d9a2';g.strokeStyle='#6a4a1a';g.lineWidth=1.3;
        g.beginPath();g.moveTo(x-9,y);g.lineTo(x-9,y-20);g.lineTo(x-5,y-20);g.lineTo(x-5,y-16.5);g.lineTo(x-1.8,y-16.5);g.lineTo(x-1.8,y-20);g.lineTo(x+1.8,y-20);g.lineTo(x+1.8,y-16.5);g.lineTo(x+5,y-16.5);g.lineTo(x+5,y-20);g.lineTo(x+9,y-20);g.lineTo(x+9,y);g.closePath();g.fill();g.stroke();
        g.fillStyle='#6a4a1a';zaobljen(g,x-2.6,y-9,5.2,9,2.4);g.fill();munja(g,x,y-27,.6);}
      g.save();g.beginPath();g.rect(0,0,W,yG);g.clip();
      [[70,yG+16,62,30],[196,yG+18,70,32]].forEach(function(k){fleka(g,k[0],k[1],k[2],k[3],'#c98469','#7d4632');fleka(g,k[0]-k[2]*.3,k[1]-k[3]*.55,k[2]*.3,k[3]*.14,'rgba(255,255,255,.22)');});
      g.restore();kula(70,yG-13);kula(196,yG-13);
      g.save();g.beginPath();g.rect(0,yD,W,H-yD);g.clip();
      [[160,H+10,74,40],[300,H+12,66,44]].forEach(function(k){fleka(g,k[0],k[1],k[2],k[3],'#c98469','#7d4632');fleka(g,k[0]-k[2]*.25,k[1]-k[3]*.5,k[2]*.4,k[3]*.2,'rgba(255,255,255,.22)');});
      g.restore();
    },
    pruga:function(g,yG,yD){ // Узбунска пруга иде низ кичму: пршљенови са јастучићима, а између њих жице
      function prsljenovi(x,y,n){g.lineJoin='round';for(var i=0;i<n;i++){var yy=y-i*10;
        g.fillStyle='#f2a9b8';g.strokeStyle='#a05568';g.lineWidth=1;zaobljen(g,x-10,yy-10.5,20,3.6,1.8);g.fill();g.stroke();
        g.fillStyle='#f4ecd4';g.strokeStyle='#7d6e4a';g.lineWidth=1.3;zaobljen(g,x-13,yy-7.5,26,7.5,2.6);g.fill();g.stroke();}}
      function zice(y,x0,x1){g.strokeStyle='#4a3520';g.lineWidth=2.4;g.lineCap='round';
        for(var x=x0;x<=x1;x+=56){g.beginPath();g.moveTo(x,y);g.lineTo(x,y-24);g.moveTo(x-6,y-21);g.lineTo(x+6,y-21);g.stroke();}
        g.strokeStyle='#e8681a';g.lineWidth=1.2;g.beginPath();for(x=x0;x<x1;x+=56){g.moveTo(x-6,y-21);g.quadraticCurveTo(x+22,y-13,x+50,y-21);g.moveTo(x+6,y-21);g.quadraticCurveTo(x+34,y-13,x+62,y-21);}g.stroke();}
      prsljenovi(30,yG-2,3);prsljenovi(232,yG-2,3);zice(yG-2,62,174);
      prsljenovi(118,yD+38,3);zice(yD+38,160,328);
    },
    hole:function(g,yG,yD){ // Холеова радионица: жучна кеса из које капље жуч, боце са соком и набори црева
      function kesa(x,y,k){g.lineJoin='round';g.lineCap='round';
        g.strokeStyle='#3f7d2a';g.lineWidth=3*k;g.beginPath();g.moveTo(x,y-30*k);g.quadraticCurveTo(x+7*k,y-22*k,x+2*k,y-15*k);g.stroke();
        g.fillStyle='#8ad760';g.strokeStyle='#2f5f20';g.lineWidth=1.4;g.beginPath();g.moveTo(x+2*k,y-17*k);g.bezierCurveTo(x+17*k,y-12*k,x+13*k,y+2*k,x,y);g.bezierCurveTo(x-13*k,y+2*k,x-12*k,y-12*k,x+2*k,y-17*k);g.closePath();g.fill();g.stroke();
        g.fillStyle='rgba(255,255,255,.55)';elipsa(g,x-4*k,y-9*k,2.4*k,3.6*k);g.fill();}
      function kap(x,y,r){g.fillStyle='#8ad760';g.strokeStyle='#2f5f20';g.lineWidth=1;g.beginPath();g.moveTo(x,y-r*1.7);g.quadraticCurveTo(x+r*1.25,y+r*.1,x,y+r);g.quadraticCurveTo(x-r*1.25,y+r*.1,x,y-r*1.7);g.closePath();g.fill();g.stroke();}
      function boca(x,y,boja){g.lineJoin='round';g.fillStyle=boja;g.strokeStyle='#4a3520';g.lineWidth=1.2;zaobljen(g,x-5.5,y-15,11,15,3);g.fill();g.stroke();
        g.fillStyle='#f4ecd4';zaobljen(g,x-2.6,y-20,5.2,6,1.4);g.fill();g.stroke();g.fillStyle='rgba(255,255,255,.5)';g.fillRect(x-3.4,y-12,1.8,8);}
      kesa(60,yG-4,1);kap(60,yG+1.5,2.6);
      g.fillStyle='#b98a4a';g.strokeStyle='#4a3520';g.lineWidth=1.3;zaobljen(g,118,yG-12,92,5,2);g.fill();g.stroke();g.fillRect(124,yG-8,4,7);g.fillRect(200,yG-8,4,7); // сто
      boca(134,yG-12,'#8ad760');boca(152,yG-12,'#fff3c4');boca(170,yG-12,'#8ad760');boca(190,yG-12,'#fff3c4');
      for(var i=0,x;i<12;i++){x=98+i*22;g.fillStyle='#f3b9a6';g.strokeStyle='#a8614c';g.lineWidth=1.2;zaobljen(g,x-7,yD+16,14,32,7);g.fill();g.stroke();} // набори црева
      kap(108,yD+11,2.2);kap(196,yD+12,2.2);kap(284,yD+11,2.2);
    },
    peron:function(g,yG,yD){ // Перон: Чепићи личе на мале купе, у три боје; звонца се цртају посебно, јер се њишу
      function kupa(x,y,b,v){var q=TIMOVI[b];g.lineJoin='round';g.fillStyle=q[1];g.strokeStyle=q[2];g.lineWidth=1.2;
        g.beginPath();g.moveTo(x,y-v);g.lineTo(x+v*.42,y-v*.2);g.quadraticCurveTo(x,y+v*.02,x-v*.42,y-v*.2);g.closePath();g.fill();g.stroke();
        g.fillStyle='#f6efe2';zaobljen(g,x-v*.3,y-v*.2,v*.6,v*.24,2);g.fill();g.stroke();}
      g.strokeStyle='#4a3520';g.lineWidth=2;g.lineCap='round';g.beginPath();g.moveTo(96,yG-27);g.lineTo(204,yG-27);g.stroke(); // греда на којој висе звонца
      [[22,0,17],[40,1,21],[58,2,16],[226,1,17],[244,2,20]].forEach(function(k){kupa(k[0],yG-2,k[1],k[2]);});
      for(var i=0;i<13;i++)kupa(100+i*21,yD+38,(i*2+1)%3,15+sl(i+4)*8);
    },
    sumrak:function(g,yG,yD){ // Штапићи су уски и високи, и сви исте сиве боје
      function stap(x,y,v,q){g.lineJoin='round';g.fillStyle=q?'#bcc0d3':'#a6abc2';g.strokeStyle='#3d4160';g.lineWidth=1.2;zaobljen(g,x-3.6,y-v,7.2,v,3.6);g.fill();g.stroke();
        g.fillStyle='#eceef6';zaobljen(g,x-3.6,y-v*.36,7.2,v*.2,1.5);g.fill();g.stroke();}
      [[112,24],[124,30],[136,21],[196,27],[208,20],[220,30],[232,24]].forEach(function(k,i){stap(k[0],yG-3,k[1],i%2);});
      for(var i=0;i<22;i++)stap(96+i*12.4,yD+39,15+sl(i+9)*12,i%2);
    },
    posta:function(g,yG,yD){ // Главна пошта: шалтер за којим поштар дрема; на нашој обали сандуче и пакети
      g.lineJoin='round';g.fillStyle='#b98a4a';g.strokeStyle='#4a3520';g.lineWidth=1.4;zaobljen(g,22,yG-34,150,30,3);g.fill();g.stroke();
      g.fillStyle='#d9b073';zaobljen(g,18,yG-40,158,8,3);g.fill();g.stroke();
      [[36,0],[78,1],[120,0]].forEach(function(f){g.fillStyle='#a8793c';zaobljen(g,f[0],yG-27,34,17,2);g.fill();g.stroke();g.fillStyle='#4a3520';krug2(g,f[0]+17,yG-18.5,2.1);g.fill();});
      g.fillStyle='rgba(74,53,32,.75)';g.font='800 11px '+FONT;g.fillText('z',327,yG-24);g.font='800 9px '+FONT;g.fillText('z',337,yG-30);g.font='800 7px '+FONT;g.fillText('z',345,yG-35);
      g.fillStyle='#f2c230';g.strokeStyle='#4a3520';g.lineWidth=1.4;zaobljen(g,40,yD+8,26,26,4);g.fill();g.stroke();g.fillStyle='#4a3520';zaobljen(g,45,yD+15,16,3.2,1.5);g.fill(); // поштанско сандуче
      g.fillStyle='#fffdf4';zaobljen(g,47,yD+22,12,8,1);g.fill();g.stroke();g.beginPath();g.moveTo(47,yD+22.5);g.lineTo(53,yD+26.5);g.lineTo(59,yD+22.5);g.stroke();
      paketi(g,300,yD+20);paketi(g,262,yD+24);
    }
  };
  function crtajPozadinu(){
    pozadina=document.createElement('canvas');pozadina.width=platno.width;pozadina.height=platno.height;
    var g=pozadina.getContext('2d'),d=N.d,b=TLO[d.id]||TLO.zrnca,r,i,k,y,red,yG=N.rG*C,yD=(N.rD+1)*C;
    g.setTransform(raz,0,0,raz,0,0);
    function boje(r){return d.rast&&r<=N.rG?KOST:b;}
    for(r=0;r<N.redovi.length;r++){
      red=N.redovi[r];y=r*C;
      if(red.tip==='traka'){
        var tr=red.traka,rk=d.reka||(tr.mirna?MIRNA:tr.brzak?BRZAK:REKA);
        g.fillStyle=rk[r%2];g.fillRect(0,y,W,C);g.fillStyle=d.reka?'rgba(80,86,50,.2)':'rgba(60,4,16,.2)';g.fillRect(0,y+C-1.2,W,1.2);
        if(tr.mirna)for(i=0;i<6;i++)fleka(g,sl(r*31+i)*W,y+8+sl(r*31+i+7)*24,12+sl(r*31+i+3)*14,1.1,'rgba(255,190,190,.17)'); // мирна вода: само одсјаји
        if(d.tiha)[11,W-11].forEach(function(x){ // стрелице: куда и за колико места се зрнца помере
          g.strokeStyle='rgba(70,76,40,.62)';g.lineWidth=2.2;g.lineCap='round';g.lineJoin='round';
          for(var q=0;q<tr.kor;q++){var xx=x+(q-(tr.kor-1)/2)*6.5;g.beginPath();g.moveTo(xx-tr.s*2.6,y+C/2-5.5);g.lineTo(xx+tr.s*2.6,y+C/2);g.lineTo(xx-tr.s*2.6,y+C/2+5.5);g.stroke();}});
        continue;}
      g.fillStyle=boje(r)[0];g.fillRect(0,y,W,C);
      for(i=0;i<12;i++)fleka(g,sl(r*50+i)*W,y+4+sl(r*50+i+21)*32,1.6+sl(r*50+i+33),1,'rgba(120,84,40,.16)');
      if(red.zid){ // зид Поште: преграде са писмима, од краја до краја
        g.fillStyle='#8a6240';g.fillRect(0,y+1.5,W,C-3);g.strokeStyle='#3d2814';g.lineWidth=1.5;g.beginPath();g.moveTo(0,y+1.5);g.lineTo(W,y+1.5);g.moveTo(0,y+C-1.5);g.lineTo(W,y+C-1.5);g.stroke();
        for(i=0;i<18;i++)for(k=0;k<2;k++){var zx=i*20+2,zy=y+5+k*16;
          g.fillStyle='#4f3622';zaobljen(g,zx,zy,16,13,2);g.fill();
          if(sl(r*17+i*3+k)<.6){g.fillStyle='#fffdf4';g.strokeStyle='#8a7a5a';g.lineWidth=.8;g.lineJoin='round';zaobljen(g,zx+2.5,zy+3.5,11,7.5,1);g.fill();g.stroke();
            g.beginPath();g.moveTo(zx+2.5,zy+4);g.lineTo(zx+8,zy+7.6);g.lineTo(zx+13.5,zy+4);g.stroke();}}
        g.fillStyle='rgba(0,0,0,.16)';g.fillRect(0,y+C-1.5,W,3);
      }
      if(red.tip==='ulica'&&red.pruga){ // пруга: прагови и две шине
        g.fillStyle='#5f5346';g.fillRect(0,y+5,W,C-10);
        g.fillStyle='#93714a';for(i=0;i<W;i+=15)g.fillRect(i+3.5,y+6.5,8,C-13);
        [13.5,26.5].forEach(function(q){g.strokeStyle='#2b2733';g.lineWidth=3.2;g.lineCap='butt';g.beginPath();g.moveTo(0,y+q);g.lineTo(W,y+q);g.stroke();
          g.strokeStyle='#b9bccb';g.lineWidth=1;g.beginPath();g.moveTo(0,y+q-.7);g.lineTo(W,y+q-.7);g.stroke();});
      }else if(red.tip==='ulica'){ // улица
        g.fillStyle='#d8cdbb';g.fillRect(0,y+2,W,C-4);
        g.strokeStyle='rgba(90,70,40,.45)';g.lineWidth=1.2;g.beginPath();g.moveTo(0,y+2);g.lineTo(W,y+2);g.moveTo(0,y+C-2);g.lineTo(W,y+C-2);g.stroke();
        g.strokeStyle='rgba(255,255,255,.8)';g.lineWidth=2;g.setLineDash([10,10]);g.beginPath();g.moveTo(5,y+C/2);g.lineTo(W,y+C/2);g.stroke();g.setLineDash([]);
      }
    }
    for(r=0;r<N.redovi.length;r++){ // редови по којима се хода: плоче, по једна у свакој колони
      red=N.redovi[r];y=r*C;if(red.tip!=='kej'&&red.tip!=='sprud')continue;
      var dole=N.redovi[r+1]&&N.redovi[r+1].tip==='traka',gore=N.redovi[r-1]&&N.redovi[r-1].tip==='traka',bb=boje(r);
      if(red.pojas){ // трака од слузи: нема плоча, а на крају ка ком иде је грло
        g.fillStyle='#d6e8a4';g.strokeStyle='rgba(88,112,40,.6)';g.lineWidth=1.2;g.fillRect(0,y+(gore?5:7),W,dole?26:27);
        g.beginPath();g.moveTo(0,y+(gore?5:7));g.lineTo(W,y+(gore?5:7));g.moveTo(0,y+(gore?5:7)+(dole?26:27));g.lineTo(W,y+(gore?5:7)+(dole?26:27));g.stroke();
        var gx=red.pojas<0?8:W-8;fleka(g,gx,y+19,9.5,12.5,'#5a2636','#2a1018');fleka(g,gx,y+19.5,5.5,8.5,'#1c0a12');
      }else for(k=0;k<KOL;k++){g.fillStyle=bb[1+k%2];g.strokeStyle='rgba(90,62,26,.28)';g.lineWidth=1;zaobljen(g,k*C+2,y+(gore?5:7),C-4,dole?26:gore?30:27,6);g.fill();g.stroke();}
      if(red.blok)red.blok.forEach(function(k){paketi(g,xKol(k),y+20);}); // пакети: ту се не може стати
      if(dole){ // зид ка струји, окренут нама
        g.fillStyle=bb[3];g.fillRect(0,y+33.5,W,6.5);g.fillStyle='rgba(60,30,10,.22)';g.fillRect(0,y+37.8,W,2.2);
        g.strokeStyle='#5b3f1f';g.lineWidth=1.3;g.beginPath();g.moveTo(0,y+33.5);g.lineTo(W,y+33.5);g.stroke();
        g.strokeStyle='rgba(255,200,200,.5)';g.lineWidth=1.4;g.beginPath();for(i=0;i<=W;i+=6)g[i?'lineTo':'moveTo'](i,y+C+1.6+Math.sin(i*.45+r)*.9);g.stroke();
      }
      if(gore){g.strokeStyle='#5b3f1f';g.lineWidth=1.5;g.beginPath();g.moveTo(0,y+.7);g.lineTo(W,y+.7);g.stroke();
        g.strokeStyle='rgba(255,255,255,.5)';g.lineWidth=1.2;g.beginPath();g.moveTo(0,y+2.2);g.lineTo(W,y+2.2);g.stroke();}
    }
    (OBALE[d.id]||OBALE.zrnca)(g,yG,yD);
    if(d.dvoje){r=d.gore+4;g.fillStyle='rgba(235,80,120,.3)';srce(g,xKol(4),r*C+19,11);g.fill();} // срце на спруду: ту се срећу
    N.trake.forEach(function(tr){if(!tr.klatno)return; // сита на оба краја траке
      [0,W-7].forEach(function(x){var y=tr.r*C+3;
        g.fillStyle='#dfe8f2';g.strokeStyle='#3d566e';g.lineWidth=1.2;zaobljen(g,x-(x?0:3),y,10,C-6,2.5);g.fill();g.stroke();
        g.strokeStyle='rgba(61,86,110,.6)';g.lineWidth=.8;g.beginPath();for(var q=5;q<C-6;q+=5){g.moveTo(x-(x?0:3),y+q);g.lineTo(x+10,y+q);}g.moveTo(x+3.5,y);g.lineTo(x+3.5,y+C-6);g.stroke();});
    });
    if(d.rast){cevOtvor(g,N.cevG.x,N.cevG.y);cevOtvor(g,N.cevD.x,N.cevD.y);}
  }

  function crtajMrezu(g,dk,x,y){ // разапета мрежа Зидара
    var k=Math.min(1,dk.t/.2),w=17*k,h=12.5*k,i;
    g.save();g.translate(x,y+dk.dip*2);g.lineJoin='round';
    g.fillStyle='rgba(255,246,214,.3)';zaobljen(g,-w,-h,w*2,h*2,4);g.fill();
    g.save();zaobljen(g,-w,-h,w*2,h*2,4);g.clip();g.strokeStyle='#f6e7b8';g.lineWidth=1.5;g.beginPath();
    for(i=-42;i<=42;i+=7){g.moveTo(i-14,-14);g.lineTo(i+14,14);g.moveTo(i+14,-14);g.lineTo(i-14,14);}g.stroke();g.restore();
    g.strokeStyle='#6b5326';g.lineWidth=1.6;zaobljen(g,-w,-h,w*2,h*2,4);g.stroke();
    g.fillStyle='#fff8e6';g.lineWidth=1.1;[[-w,-h],[w,-h],[-w,h],[w,h]].forEach(function(q){krug2(g,q[0],q[1],2.3);g.fill();g.stroke();});
    g.restore();
  }
  function crtajKap(g,dk,x,y,t,alfa){ // масна капљица: кад лик стане на њу, жуч је топи; после стигне нова
    var T=TOPI[0],u=dk.tp>=0?dk.tp/T:0,k=1,i,f,a;
    if(dk.tp>=T){var ost=T+TOPI[1]-dk.tp;if(ost>.45)return;k=1-ost/.45;alfa*=k;k=.5+.5*k;u=0;}
    else if(u>0){k=1-.4*u*u;x+=Math.sin(t*38)*1.3*u*u;if(u>.72&&Math.floor(t*9)%2)alfa*=.6;}
    y+=dk.dip*2.4+Math.sin(t*2.1+dk.x0*.11+dk.tr.r)*.6;
    g.save();g.translate(x,y);g.scale(k,k);g.globalAlpha=alfa;
    elipsa(g,0,3.8,18.2,13.2);g.fillStyle='#d9a93a';g.strokeStyle='#6a4200';g.lineWidth=1.5;g.fill();g.stroke();
    elipsa(g,0,0,18.2,13.2);g.fillStyle='#fff2ae';g.fill();g.stroke();
    g.fillStyle='rgba(240,196,70,.5)';elipsa(g,2.5,3.6,10,4.4);g.fill();
    g.fillStyle='rgba(255,255,255,.8)';elipsa(g,-6.5,-5.2,5.4,2.5);g.fill();krug2(g,4.6,-6.6,1.5);g.fill();
    if(dk.sjaj>0){g.strokeStyle='rgba(255,255,255,'+dk.sjaj+')';g.lineWidth=2.4;elipsa(g,0,0,18.6+(1-dk.sjaj)*9,13.6+(1-dk.sjaj)*7);g.stroke();}
    if(u>0){g.strokeStyle='#4fa53a';g.lineWidth=2.6;g.lineCap='round';g.beginPath();g.ellipse(0,0,21.5,16.2,0,-Math.PI/2,-Math.PI/2+(1-u)*Math.PI*2);g.stroke();} // зелени обруч: колико је још остало
    g.restore();
    if(u>0)for(i=0;i<5;i++){ // зелени мехурићи жучи
      f=mod(t*.9+i*.37+dk.x0*.013,1);a=i*1.9+dk.x0;
      g.globalAlpha=alfa*(1-f)*Math.min(1,u*4);g.fillStyle='#8ad760';g.strokeStyle='#3f7d2a';g.lineWidth=.9;krug2(g,x+Math.cos(a)*15*k,y+4-f*18,2+i%2*.9);g.fill();g.stroke();}
    g.globalAlpha=1;
  }
  function crtajSplav(g,dk,x,y,t,alfa){ // сплав Чепића: будан носи, а успаван је потонуо и не носи
    var b=TIMOVI[dk.boja],k=dk.bud;
    y+=dk.dip*2.4+Math.sin(t*2.1+dk.x0*.11+dk.tr.r)*.6+(1-k)*3.5;
    g.save();g.translate(x,y);g.globalAlpha=alfa*(.4+.6*k);g.lineJoin='round';
    elipsa(g,0,4.2*k,18.6,13.6);g.fillStyle=b[3];g.strokeStyle=b[2];g.lineWidth=1.5;g.fill();g.stroke();
    elipsa(g,0,0,18.6,13.6);g.fillStyle=k>.5?b[1]:b[3];g.fill();g.stroke();
    g.fillStyle=k>.5?'#fff':'rgba(255,255,255,.55)';g.strokeStyle=b[2];g.lineWidth=1.2;g.beginPath();g.moveTo(0,-9);g.lineTo(7.4,5);g.quadraticCurveTo(0,8.2,-7.4,5);g.closePath();g.fill();g.stroke(); // чепић личи на малу купу
    g.fillStyle=b[2];g.font='800 9px '+FONT;g.textAlign='center';g.textBaseline='middle';g.fillText(b[0],0,1.6);
    if(k>.5){g.strokeStyle='rgba(255,255,255,.75)';g.lineWidth=1.7;g.lineCap='round';g.beginPath();g.ellipse(0,0,15,10.2,0,3.45,4.55);g.stroke();}
    else{g.fillStyle='rgba(255,255,255,.8)';g.font='800 8px '+FONT;g.fillText('z',11,-8-Math.sin(t*2+dk.x0)*1.5);g.font='800 6px '+FONT;g.fillText('z',15.5,-12.5-Math.sin(t*2+dk.x0)*1.5);}
    g.restore();g.textAlign='left';g.textBaseline='alphabetic';
  }
  function lampa(g,b,x,y,gori,t){ // лампа на плочи: ко на њу стане, упали светло њене боје
    var q=TIMOVI[b];g.lineJoin='round';
    if(gori){g.fillStyle=q[4]+'.4)';krug2(g,x,y-3,15+Math.sin(t*5)*1.5);g.fill();}
    g.fillStyle='#4a4350';g.strokeStyle='#221d2a';g.lineWidth=1.2;zaobljen(g,x-7.5,y+5,15,5.5,2);g.fill();g.stroke();
    krug2(g,x,y-3,9.2);g.fillStyle=gori?q[1]:q[3];g.strokeStyle=q[2];g.lineWidth=1.5;g.fill();g.stroke();
    g.fillStyle=gori?'#fff':'rgba(255,255,255,.7)';g.font='800 10px '+FONT;g.textAlign='center';g.textBaseline='middle';g.fillText(q[0],x,y-2.4);
    g.textAlign='left';g.textBaseline='alphabetic';
    if(gori){g.strokeStyle=q[1];g.lineWidth=1.6;g.lineCap='round';for(var i=0;i<8;i++){var a=i*Math.PI/4+t*.8;g.beginPath();g.moveTo(x+Math.cos(a)*11.5,y-3+Math.sin(a)*11.5);g.lineTo(x+Math.cos(a)*14.5,y-3+Math.sin(a)*14.5);g.stroke();}}
  }
  function zvonce(g,b,x,y,nj){ // звонце једног тима Чепића; nj: колико се њише
    var q=TIMOVI[b];
    g.save();g.translate(x,y-13);g.rotate(nj);g.lineJoin='round';
    g.fillStyle=q[1];g.strokeStyle=q[2];g.lineWidth=1.3;g.beginPath();g.moveTo(-8,12);g.quadraticCurveTo(-6.5,-1,0,-1.5);g.quadraticCurveTo(6.5,-1,8,12);g.closePath();g.fill();g.stroke();
    zaobljen(g,-9.5,11,19,3.2,1.5);g.fill();g.stroke();g.fillStyle=q[2];krug2(g,0,16,2);g.fill();krug2(g,0,-3,1.8);g.fill();
    g.fillStyle='rgba(255,255,255,.6)';elipsa(g,-3,4,1.5,3.6);g.fill();
    g.restore();
  }
  function mesaj(a,b,k){ // боја између две боје облика #rrggbb
    var x=parseInt(a.slice(1),16),y=parseInt(b.slice(1),16);
    function deo(p){var q=(x>>p)&255;return Math.round(q+(((y>>p)&255)-q)*k);}
    return'rgb('+deo(16)+','+deo(8)+','+deo(0)+')';
  }
  function crtajKamen(g,dk,x,y,t,alfa){ // камен: дању лежи под водом и види се какав је; у сумрак је подигнут и сив
    var s=N.sum,dig=dk.dig,kl=dk.kam===2,p=dk.pot,rx=17+sl(dk.x0+dk.tr.r*7)*1.8,ry=12.6,a0=alfa*(dk.ima?1:1-p);
    var vrh=mesaj(kl?'#ee7a62':'#62c871','#b3b9c8',s),ivica=mesaj(kl?'#7d2419':'#1f6a34','#3f4558',s),dno=mesaj(kl?'#a8402f':'#2f8a45','#737a8e',s);
    g.save();g.translate(x,y+3-dig*3.2+dk.dip*2.2+(dk.ima?0:p*8));if(!dk.ima)g.rotate(p*.55);g.globalAlpha=a0;g.lineJoin='round';g.lineCap='round';
    if(dig>.02){elipsa(g,0,4.6*dig,rx,ry);g.fillStyle=dno;g.strokeStyle=ivica;g.lineWidth=1.5;g.fill();g.stroke();}
    elipsa(g,0,0,rx,ry);g.fillStyle=vrh;g.strokeStyle=ivica;g.lineWidth=1.5;g.fill();g.stroke();
    g.fillStyle='rgba(255,255,255,.28)';elipsa(g,-5,-5,6.5,2.4);g.fill();
    if(s<.98){g.globalAlpha=a0*(1-s);g.strokeStyle=kl?'#5a150d':'#17592a';g.lineWidth=kl?1.7:2.2; // дању: климав је напукао, а чврст има квачицу
      g.beginPath();
      if(kl){g.moveTo(-10,-4);g.lineTo(-4,-1);g.lineTo(-6.5,5);g.moveTo(-4,-1);g.lineTo(3.5,1.5);g.lineTo(1.5,7.5);g.moveTo(3.5,1.5);g.lineTo(10,-3.5);}
      else{g.moveTo(-5.5,.5);g.lineTo(-1.5,4.5);g.lineTo(6,-3.5);}
      g.stroke();}
    if(dig<.98){ // вода преко камена који лежи на дну
      g.globalAlpha=a0*(1-dig)*.4;elipsa(g,0,0,rx+1,ry+1);g.fillStyle=N.d.reka[0];g.fill();
      g.globalAlpha=a0*(1-dig)*.5;g.strokeStyle='#fff';g.lineWidth=1.2;var w=Math.sin(t*2.2+dk.f)*1.2;
      g.beginPath();g.moveTo(-11,-1+w);g.quadraticCurveTo(-7,-4+w,-3,-1+w);g.moveTo(3,4-w);g.quadraticCurveTo(7,1-w,11,4-w);g.stroke();}
    g.restore();
  }
  function crtajZrnce(g,dk,x,y,t,alfa){
    if(dk.mreza){crtajMrezu(g,dk,x,y);return;}
    if(dk.kam){crtajKamen(g,dk,x,y,t,alfa);return;}
    if(dk.boja>=0){crtajSplav(g,dk,x,y,t,alfa);return;}
    if(N.d.topi){crtajKap(g,dk,x,y,t,alfa);return;}
    var grelin=!!dk.vrsta,belo=!!N.d.tiha,b=grelin?ZUTO:belo?BELO:dk.staro?BLEDO:dk.tamno?TAMNO:CRVENO,k=1;
    if(dk.staro||grelin){
      if(dk.st===2)return;
      if(dk.st===1){x+=Math.sin(t*46)*1.3*dk.k;if(grelin&&Math.floor(t*9)%2)alfa*=.55;} // Грелинов сплав пред оброк трепће
      if(dk.st===3){k=.55+.45*dk.k;alfa*=dk.k;}
    }
    y+=dk.dip*2.4+Math.sin(t*2.1+dk.x0*.11+dk.tr.r)*.6;
    g.save();g.translate(x,y);g.scale(k,k);g.globalAlpha=alfa;
    elipsa(g,0,4.2,18.6,13.6);g.fillStyle=b[4];g.strokeStyle=b[0];g.lineWidth=1.5;g.fill();g.stroke();
    elipsa(g,0,0,18.6,13.6);g.fillStyle=b[1];g.fill();g.stroke();
    if(belo){g.fillStyle='rgba(160,140,214,.5)';elipsa(g,-3,.2,6.4,4.6);g.fill();elipsa(g,4.6,1.4,4.2,3.3);g.fill();} // бело зрнце нема удубљење, него једро
    else{elipsa(g,0,.6,9.8,6.1);g.fillStyle=b[2];g.fill();}
    g.strokeStyle=b[3];g.lineWidth=1.7;g.lineCap='round';g.beginPath();g.ellipse(0,0,15,10.2,0,3.45,4.55);g.stroke();
    if(!belo){g.strokeStyle='rgba(255,255,255,.3)';g.lineWidth=1;g.beginPath();g.ellipse(0,.6,9.8,6.1,0,.35,2.8);g.stroke();}
    if(grelin){ // Грелинов цилиндар
      g.fillStyle='#7a3db8';g.strokeStyle='#3a1a5c';g.lineWidth=1;g.lineJoin='round';zaobljen(g,7.8,-14.4,6.6,7,1.2);g.fill();g.stroke();
      zaobljen(g,5.6,-8,11,2.3,1);g.fill();g.stroke();g.fillStyle='#ffcc33';g.fillRect(8.2,-10.2,5.8,1.3);
    }else if(!dk.tamno&&!dk.staro&&!belo){ // куглица кисеоника
      krug2(g,11.2,-8.2,3.5);g.fillStyle='#d9f2ff';g.strokeStyle='#3b6c93';g.lineWidth=.9;g.fill();g.stroke();
      krug2(g,10.2,-9.2,1);g.fillStyle='#fff';g.fill();}
    if(dk.sjaj>0){g.strokeStyle='rgba(255,255,255,'+dk.sjaj+')';g.lineWidth=2.4;elipsa(g,0,0,18.6+(1-dk.sjaj)*9,13.6+(1-dk.sjaj)*7);g.stroke();}
    g.restore();
  }
  function crtajUljeza(g,dk,x,y,t){ // уљез на зрнцу; обележеног прогута Гутач
    var u=dk.ulj,yy=y-5+dk.dip*2.4,k,r,px,py,sa=!N.d.truba; // sa: лик је на истом зрнцу, па се све дешава мало у страну
    if(u.st==='nema')return;
    if(u.st==='tu'){virus(g,x,yy+Math.sin(t*5+u.f)*1.2,7.2,0,Math.sin(t*2+u.f)*.3);return;}
    if(u.st==='vraca'){g.globalAlpha=Math.floor(t*10)%2?.8:.35;virus(g,x,yy,7.2*(.45+.55*Math.min(1,u.t/.9)),0,0);g.globalAlpha=1;return;}
    k=u.st==='obel'?Math.min(1,u.t/.3):1;px=x+(sa?k*16:0);py=yy-(sa?k*19:0);
    if(u.st==='obel'){virus(g,px,py,7.2,0,0);ipsilonka(g,px+1,py-1,.8);return;}
    k=Math.max(0,u.t);r=k<.25?12*k/.25:k<.7?12:12*(1-(k-.7)/.3);
    if(k<.3){virus(g,px,py,7.2*(1-k/.3),0,0);if(sa)ipsilonka(g,px+1,py-1,.8*(1-k/.3));}
    if(r>1.5){fleka(g,px,py,r*1.12,r*.92,'#fff','#8f9ac8');
      if(r>8){g.fillStyle='#171c44';krug2(g,px-3.6,py-2.4,1.3);g.fill();krug2(g,px+3.6,py-2.4,1.3);g.fill();g.beginPath();g.ellipse(px,py+2.6,3,1+Math.abs(Math.sin(t*13))*1.7,0,0,7);g.fill();}}
  }
  function crtajIskru(g,ul,x,y,t){ // искра на Узбунској прузи: шина пред њом светли, да се види куда иде
    var G=ul.v*brzinaUlice()*.8,s=ul.s,gr=g.createLinearGradient(x,0,x+s*G,0);
    gr.addColorStop(0,'rgba(255,236,110,.95)');gr.addColorStop(1,'rgba(255,236,110,0)');
    g.fillStyle=gr;g.fillRect(s>0?x:x-G,y+11,G,5);g.fillRect(s>0?x:x-G,y+24,G,5);
    g.fillStyle='rgba(255,240,150,.5)';krug2(g,x,y+20,11+Math.sin(t*30)*1.5);g.fill();
    g.fillStyle='#fff';g.strokeStyle='#e8a500';g.lineWidth=1.2;g.lineJoin='round';zvezda(g,x,y+20,8.5+Math.sin(t*23)*1.5,t*9);g.fill();g.stroke();
  }
  function crtajGutaca(g,dk,x,y,t){ // Гутач: бео и мек; прво се појави испод старог зрнца, па га прогута
    var r=dk.st===1?9+16*glatko(dk.k):25*(dk.k<.6?1:1-glatko((dk.k-.6)/.4));
    if(r<2)return;
    g.save();g.translate(x,y+2.5);
    g.beginPath();for(var i=0;i<=16;i++){var a=i*Math.PI/8,q=r+Math.sin(a*3+t*6)*1.5;g[i?'lineTo':'moveTo'](Math.cos(a)*q,Math.sin(a)*q*.76);}g.closePath();
    g.fillStyle='#fff';g.strokeStyle='#8f9ac8';g.lineWidth=1.5;g.lineJoin='round';g.fill();g.stroke();
    if(dk.st===2&&r>13){g.fillStyle='#171c44';krug2(g,-5.4,-4.5,1.8);g.fill();krug2(g,5.4,-4.5,1.8);g.fill();
      g.beginPath();g.ellipse(0,3.4,4.4,1.4+Math.abs(Math.sin(t*13))*2.4,0,0,7);g.fill();
      g.fillStyle='rgba(240,120,140,.45)';krug2(g,-10.5,.5,2.6);g.fill();krug2(g,10.5,.5,2.6);g.fill();}
    g.restore();
  }
  function crtajGlasnika(g,L,x,t){ // Сити гласник: мекана куглица са ножицама
    var r=L.r,y=L.y-L.lift,sq=1-L.dip*.14,vis=r*1.08*sq;
    g.fillStyle='rgba(60,4,16,.22)';elipsa(g,x,L.y+1,r*.8,r*.3);g.fill();
    g.save();g.translate(x,y);
    g.strokeStyle='#5a3a1c';g.lineWidth=1.7;g.lineCap='round';g.beginPath();g.moveTo(-r*.32,-3);g.lineTo(-r*.36,0);g.moveTo(r*.32,-3);g.lineTo(r*.36,0);g.stroke();
    elipsa(g,0,-vis-1.5,r*.8/Math.sqrt(sq),vis);g.fillStyle=L.boja;g.strokeStyle='rgba(60,40,30,.8)';g.lineWidth=1.3;g.fill();g.stroke();
    g.fillStyle='#2a2238';krug2(g,-r*.27,-vis*1.2-1.5,1.25);g.fill();krug2(g,r*.27,-vis*1.2-1.5,1.25);g.fill();
    g.strokeStyle='#2a2238';g.lineWidth=1.1;g.beginPath();g.arc(0,-vis*.98-1.5,r*.24,.15*Math.PI,.85*Math.PI);g.stroke();
    if(L.stigao){g.strokeStyle='rgba(60,40,30,.8)';g.lineWidth=1.6;g.beginPath();g.moveTo(-r*.7,-vis-2);g.lineTo(-r*1.1,-vis*1.7-Math.abs(Math.sin(t*6+L.br))*2);g.moveTo(r*.7,-vis-2);g.lineTo(r*1.1,-vis*1.7-Math.abs(Math.sin(t*6+L.br))*2);g.stroke();}
    g.restore();
  }
  function crtajAktera(g,L,x,t){
    if(L.nevidljiv||L.st==='nema'||(L.trep>0&&Math.floor(L.trep*12)%2))return;
    if(L.trkac){if(L.st!=='pljus')crtajGlasnika(g,L,x,t);return;}
    var y=L.y,sk=(L.skala===undefined?1:L.skala)*VELIK,o={smer:L.smer,hod:0},lift=L.lift||0;
    if(L.udar){var u=Math.sin(Math.PI*L.udar.t/.16)*5;x+=L.udar.dx*u;y+=L.udar.dy*u;}
    if(L.st==='pljus'){ // у струји: вири само до појаса
      var kk=Math.min(1,L.t/.25);
      g.save();g.beginPath();g.rect(x-30,y-70,60,70+1.5);g.clip();
      g.translate(x,y+9+kk*4+Math.sin(L.t*9)*1.2);g.scale(VELIK,VELIK);Igre.lik(g,L.lik,0,0,{poza:'osam',smer:L.smer,ledja:false});g.restore();
      g.strokeStyle='rgba(255,220,220,.85)';g.lineWidth=1.6;elipsa(g,x,y+2,13+Math.sin(L.t*7)*1.5,4.2);g.stroke();
      return;
    }
    if(L.st==='zap'){ // закачила га је искра
      x+=Math.sin(L.t*70)*2.2;
      g.fillStyle='rgba(60,4,16,.2)';elipsa(g,x,y+1,8.5*sk,2.8*sk);g.fill();
      g.save();g.translate(x,y);g.scale(sk,sk);Igre.lik(g,L.lik,0,0,{poza:'osam',smer:L.smer,ledja:false});g.restore();
      g.strokeStyle='#ffe27a';g.lineWidth=2;g.lineJoin='round';g.lineCap='round';
      for(var q=0;q<4;q++){var a=L.t*9+q*1.57,r1=17+Math.sin(L.t*31+q)*3;g.beginPath();g.moveTo(x+Math.cos(a)*r1,y-20+Math.sin(a)*r1);g.lineTo(x+Math.cos(a+.25)*(r1+6),y-20+Math.sin(a+.25)*(r1+6));g.lineTo(x+Math.cos(a+.08)*(r1+11),y-20+Math.sin(a+.08)*(r1+11));g.stroke();}
      return;
    }
    o.ledja=L.gleda==='gore'&&(L.st==='skok'||L.mir<.45||(L.st==='ceka'&&N.drugi));
    if(L.st==='skok')o.poza=L.nosi?'nosi':L.gleda==='levo'||L.gleda==='desno'?'hoda':'skok',o.hod=.25;
    else if(L.st==='slavi'){o.poza='slavi';o.hod=t*2.2;o.ledja=false;}
    else if(L.st==='ceka'&&!N.drugi){o.poza='mase';o.hod=t*1.5;}
    else if(L.st==='grli'){o.ledja=false;if(L.zagrljen)o.poza='grli';else{o.poza='hoda';o.hod=L.t*3.2;}}
    else if(L.st==='cev'){o.poza='hoda';o.hod=L.t*3.2;}
    else if(L.st==='cevka'){o.poza='skok';o.hod=.25;}
    else if(L.nosi)o.poza='nosi';
    g.fillStyle='rgba(60,4,16,.2)';elipsa(g,x,y+1,8.5*sk,2.8*sk);g.fill();
    g.save();g.translate(x,y-lift);g.scale(sk*(1+L.dip*.07),sk*(1-L.dip*.1));Igre.lik(g,L.lik,0,0,o);g.restore();
    if(L.nosi)stvar(g,L.nosi,x,y-lift-(L.lik==='plavka'?40.5:42.5)*sk+L.dip*3,sk/VELIK);
    if(L.fenjer)fenjer(g,x+(o.ledja?-1:1)*L.smer*11.5*sk,y-lift-11*sk);
    if(L.zalet){g.fillStyle='rgba(255,236,110,.4)';krug2(g,x+15*sk,y-lift-36*sk,8.5+Math.sin(t*9)*1.2);g.fill();munja(g,x+15*sk,y-lift-36*sk,.82);} // има Адреналинов залет
  }

  function pilula(g,x,w){g.fillStyle='#171c44';zaobljen(g,x,8,w+4,24,7);g.fill();g.fillStyle='#fff8e6';zaobljen(g,x+2,10,w,20,5.5);g.fill();}
  function crtaj(){
    if(!N)return;
    if(!pozadina||pozadina.width!==platno.width)crtajPozadinu();
    var g=c,d=N.d,t=N.t,i,j,x,y,yG=N.rG*C,yD=(N.rD+1)*C;
    g.setTransform(1,0,0,1,0,0);g.drawImage(pozadina,0,0);
    g.setTransform(raz,0,0,raz,0,0);
    // струја: цртице које путују са зрнцима
    g.lineCap='round';
    N.trake.forEach(function(tr){
      if(tr.mirna)return; // мирна вода не тече
      var brzo=Math.min(1,Math.abs(tr.vx)/90),n=tr.brzak?12:7;
      for(var i=0;i<n;i++){
        var x=mod(sl(tr.r*20+i)*W+i*51+tr.pom+(tr.kamen?t*9*(tr.r%2?1:-1):0),W),y=tr.r*C+5+sl(tr.r*20+i+9)*30,du=9+sl(tr.r*20+i+5)*12+brzo*16;
        g.strokeStyle=d.reka?(i%3?(d.reka[2]||'rgba(255,255,255,.5)'):'rgba(80,86,50,.16)'):tr.brzak?(i%3?'rgba(255,255,255,.55)':'rgba(255,196,196,.4)'):i%3?'rgba(255,176,176,.2)':'rgba(60,4,16,.2)';g.lineWidth=1.8;
        g.beginPath();g.moveTo(x,y);g.lineTo(x-du,y);g.stroke();
        if(x-du<0){g.beginPath();g.moveTo(x+W,y);g.lineTo(x+W-du,y);g.stroke();}
      }
    });
    if(d.vatra&&N.vat>0){g.fillStyle='rgba(255,140,20,'+N.vat*.16+')';N.trake.forEach(function(tr){g.fillRect(0,tr.r*C,W,C);});}
    N.redovi.forEach(function(rd,r){ // трака од слузи: стрелице клизе ка грлу, а метлице Метлара машу као талас
      if(!rd.pojas)return;
      var y=r*C,sm=rd.pojas,pm=mod(sm*t*POJAS*brzina(),40),i,x,a;
      g.strokeStyle='rgba(255,255,255,.75)';g.lineWidth=2.2;g.lineCap='round';g.lineJoin='round';
      for(i=-1;i<10;i++){x=i*40+pm+20;g.beginPath();g.moveTo(x-sm*3.2,y+12.5);g.lineTo(x+sm*3.2,y+19);g.lineTo(x-sm*3.2,y+25.5);g.stroke();}
      g.strokeStyle='rgba(88,112,40,.85)';g.lineWidth=1.4;
      for(i=0;i<30;i++){x=6+i*12;a=Math.sin(t*7+i*.7*sm)*2.6+sm*2;g.beginPath();g.moveTo(x,y+6.5);g.lineTo(x+a,y+2.2);g.moveTo(x,y+30.5);g.lineTo(x+a,y+34.2);g.stroke();}
    });
    // обала која расте: нов слој клизи преко најближе траке
    var rastR=N.rastA>0?N.rG+1:-1;
    // зрнца, па оно што је на њима
    N.trake.forEach(function(tr){
      var y=tr.r*C+C/2,alfa=tr.r===rastR?1-N.rastK:1,n=tr.diskovi.length,dk,q;
      function svuda(dk,f){f(dk.x);if(!tr.klatno){if(dk.x<24)f(dk.x+W);else if(dk.x>W-24)f(dk.x-W);}}
      for(q=0;q<n;q++){dk=tr.diskovi[q];if(dk.staro&&dk.st===1)svuda(dk,function(x){crtajGutaca(g,dk,x,y,t);});}
      for(q=0;q<n;q++){dk=tr.diskovi[q];if(dk.ima||dk.tp>=0||dk.boja>=0||(dk.kam&&dk.pot<1))svuda(dk,function(x){crtajZrnce(g,dk,x,y,t,alfa);});}
      for(q=0;q<n;q++){dk=tr.diskovi[q];
        if(dk.staro&&dk.st===2)svuda(dk,function(x){crtajGutaca(g,dk,x,y,t);});
        if(!dk.ima||alfa<1)continue;
        if(dk.kocka)svuda(dk,function(x){kocka(g,x,y-4+Math.sin(t*3+dk.x0)*1.2,1);});
        if(dk.zv&&dk.zv.ima)svuda(dk,function(x){g.globalAlpha=(dk.staro||dk.vrsta)&&dk.st===3?dk.k:1;zvezdica(g,x,y-3+dk.dip*2.4,t,dk.zv.f);g.globalAlpha=1;});
        if(dk.perla&&dk.perla.ima)svuda(dk,function(x){var py=y-5+dk.dip*2.4+Math.sin(t*3+dk.x0)*1;
          if(dk.perla.b===d.lanac[N.lanacI]){g.strokeStyle='rgba(255,255,255,'+(.6+.35*Math.sin(t*6))+')';g.lineWidth=2.2;krug2(g,x,py,10.8);g.stroke();} // она која је на реду светли
          perla(g,dk.perla.b,x,py,1.15);});
        if(dk.ulj)svuda(dk,function(x){crtajUljeza(g,dk,x,y,t);});
      }
    });
    if(rastR>0&&N.rastK>0){var bb=KOST,ry=rastR*C,rv=C*N.rastK;
      g.fillStyle=bb[0];g.fillRect(0,ry,W,rv);
      g.fillStyle=bb[3];g.fillRect(0,ry+rv-6.5,W,6.5);g.strokeStyle='#5b3f1f';g.lineWidth=1.3;g.beginPath();g.moveTo(0,ry+rv-6.5);g.lineTo(W,ry+rv-6.5);g.stroke();}
    for(i=0;i<N.zvezde.length;i++){var z=N.zvezde[i];if(z.ima&&!z.disk)zvezdica(g,z.x,z.r*C+19,t,z.f);}
    N.ulice.forEach(function(ul){ // гужва на улици и искре на прузи
      var y=ul.r*C;
      ul.jure.forEach(function(ju){[0,-W,W].forEach(function(dx){var x=ju.x+dx;
        if(ul.pruga){if(x>-170&&x<W+170)crtajIskru(g,ul,x,y,t);}
        else if(x>-20&&x<W+20)crtajGlasnika(g,{r:9.5,y:y+28,lift:Math.abs(Math.sin(t*9+ju.f))*3.4,dip:0,boja:GUZVA[ju.f%GUZVA.length],stigao:0,br:ju.f},x,t);});});
    });
    // оно што се на обалама миче
    if(d.takt){ // Бубањ: два ударца на сваки откуцај, а обруч око њега показује колико још до следећег
      var uo=mod(t,takt())/takt(),u1=Math.max(0,1-uo/.16),u2=uo>.2?Math.max(0,1-(uo-.2)/.16):0,ud=Math.max(u1,u2),bx=150,by=yG-33;
      g.strokeStyle='rgba(58,10,18,.3)';g.lineWidth=3.4;g.lineCap='butt';krug2(g,bx,by,23.5);g.stroke();
      g.strokeStyle='#ffcc33';g.beginPath();g.arc(bx,by,23.5,-Math.PI/2,-Math.PI/2+uo*Math.PI*2);g.stroke();
      g.save();g.translate(bx,by+14);g.scale(1+ud*.07,1-ud*.1);g.lineJoin='round';
      g.fillStyle='#c8283c';g.strokeStyle='#3a0a12';g.lineWidth=1.4;g.beginPath();g.moveTo(-14,-20);g.lineTo(-14,-4);g.quadraticCurveTo(0,2.5,14,-4);g.lineTo(14,-20);g.closePath();g.fill();g.stroke();
      g.strokeStyle='#ffcc33';g.lineWidth=1.3;g.beginPath();for(j=0;j<=6;j++)g[j?'lineTo':'moveTo'](-14+j*28/6,j%2?-4.5:-15);g.stroke();
      elipsa(g,0,-20,14,4.8);g.fillStyle='#fff2d6';g.strokeStyle='#3a0a12';g.lineWidth=1.4;g.fill();g.stroke();
      g.restore();
      [[-1,u1],[1,u2]].forEach(function(k){var a=k[1],px=bx+k[0]*(8.5-a*3.5),py=by-21+a*13.5; // палице
        g.strokeStyle='#4f2d12';g.lineWidth=2.2;g.lineCap='round';g.beginPath();g.moveTo(bx+k[0]*19.5,by-14+a*2);g.lineTo(px,py);g.stroke();
        g.fillStyle='#fff2d6';g.strokeStyle='#4f2d12';g.lineWidth=1.1;krug2(g,px,py,2.3);g.fill();g.stroke();});
    }
    if(d.vatra){ // ватра у Лептир-кули: мирна, па се најави, па букне
      var vs=5+N.vat*13+(N.najava>0?Math.abs(Math.sin(t*22))*5*N.najava:0)+Math.sin(t*9)*1,vx=150,vy=yG-4;
      g.fillStyle=N.vat>.3?'#ff5a1f':'#ff8a1f';g.strokeStyle='#8a3200';g.lineWidth=1.2;g.lineJoin='round';
      g.beginPath();g.moveTo(vx-vs*.6,vy);g.quadraticCurveTo(vx-vs*.9,vy-vs*.9,vx-vs*.15,vy-vs*1.3+Math.sin(t*13)*2);g.quadraticCurveTo(vx,vy-vs*.9,vx+vs*.25,vy-vs*1.8+Math.sin(t*11)*2);g.quadraticCurveTo(vx+vs*.95,vy-vs*.7,vx+vs*.6,vy);g.closePath();g.fill();g.stroke();
      g.fillStyle='#ffd34d';g.beginPath();g.moveTo(vx-vs*.3,vy);g.quadraticCurveTo(vx-vs*.4,vy-vs*.5,vx,vy-vs*.9);g.quadraticCurveTo(vx+vs*.45,vy-vs*.4,vx+vs*.3,vy);g.closePath();g.fill();
      if(N.najava>0&&Math.floor(t*8)%2){g.fillStyle='#ffcc33';g.strokeStyle='#171c44';g.lineWidth=1.5;g.beginPath();g.moveTo(vx+34,vy-46);g.lineTo(vx+46,vy-26);g.lineTo(vx+22,vy-26);g.closePath();g.fill();g.stroke();
        g.fillStyle='#171c44';g.font='800 13px '+FONT;g.textAlign='center';g.fillText('!',vx+34,vy-29);}
    }
    for(i=0;i<N.vrata.length;i++){var v=N.vrata[i],ot=v.puna?Math.min(1,v.t/.3):0,vy2=yG-1; // врата ћелије: кад стигне коцкица, отворе се
      g.lineJoin='round';g.fillStyle='#3a2416';g.strokeStyle='#4a2b14';g.lineWidth=1.3;zaobljen(g,v.x-8,vy2-20,16,20,5);g.fill();g.stroke();
      if(v.puna){g.fillStyle='rgba(255,224,122,'+(.55+.2*Math.sin(t*5))+')';zaobljen(g,v.x-6.5,vy2-18.5,13,18.5,4);g.fill();kocka(g,v.x,vy2-7,.8);}
      g.fillStyle='#b5713a';zaobljen(g,v.x-8,vy2-20,16*(1-ot*.78),20,5);g.fill();g.stroke();
      if(!v.puna){g.fillStyle='#ffcc33';krug2(g,v.x+3.6,vy2-10,1.5);g.fill();
        g.setLineDash([2.5,2.5]);g.strokeStyle='rgba(77,90,140,.75)';g.lineWidth=1.2;g.strokeRect(v.x-5.5,yG+13+Math.sin(t*4+i)*1.2,11,11);g.setLineDash([]);}
      else if(v.t<.8)for(j=0;j<5;j++){g.fillStyle='rgba(255,204,51,'+(1-v.t/.8)+')';zvezda(g,v.x+Math.cos(j*1.26)*v.t*34,vy2-12+Math.sin(j*1.26)*v.t*34,3,v.t*5);g.fill();}
    }
    if(d.grelin){ // Грелинов сат: казаљка обиђе круг од оброка до оброка
      var gu=mod(t+GRELIN[0]+.3,GRELIN_UK),sx=150,sy=yG-37,sr=22,g1=GRELIN[0]-.4,g2=GRELIN[0]+GRELIN[1],g3=g2+GRELIN[2],g4=g3+GRELIN[3],zvoni=gu>=g3&&gu<g4,
          ug=function(v){return -Math.PI/2+v/GRELIN_UK*Math.PI*2;},na=function(v,q){return[Math.cos(ug(v))*sr*q,Math.sin(ug(v))*sr*q];},tk;
      g.save();g.translate(sx+(zvoni?Math.sin(t*50)*1.5:0),sy);g.lineJoin='round';g.lineCap='round';
      g.strokeStyle='#4f2d12';g.lineWidth=1.3;krug2(g,0,-sr-9.5,4.2);g.stroke();g.fillStyle='#c9952a';zaobljen(g,-3.6,-sr-7.5,7.2,6,1.6);g.fill();g.stroke(); // алка и круна
      krug2(g,0,0,sr+3.2);g.fillStyle='#e3ad3a';g.fill();g.stroke();
      [[g1,g2,'#fff3c4'],[g2,g3,'#ffd34d'],[g3,g4,'#ff8a1f'],[g4,GRELIN_UK+g1,'#e0455a']].forEach(function(q){g.beginPath();g.moveTo(0,0);g.arc(0,0,sr,ug(q[0]),ug(q[1]));g.closePath();g.fillStyle=q[2];g.fill();});
      krug2(g,0,0,sr);g.stroke();
      g.fillStyle='#c98a00';tk=na((g1+g2)/2,.62);krug2(g,tk[0],tk[1],2.6);g.fill();                     // један сплав
      tk=na((g2+g3)/2,.62);krug2(g,tk[0]-3,tk[1],2.6);g.fill();krug2(g,tk[0]+3,tk[1],2.6);g.fill();     // два сплава
      tk=na((g4+GRELIN_UK+g1)/2,.62);g.fillStyle='#fff';krug2(g,tk[0],tk[1],4.2);g.fill();g.strokeStyle='#e0455a';g.lineWidth=1;krug2(g,tk[0],tk[1],2.4);g.stroke(); // оброк: тањир
      g.rotate(ug(gu)+Math.PI/2);g.strokeStyle='#171c44';g.lineWidth=2.6;g.beginPath();g.moveTo(0,3.5);g.lineTo(0,-sr+4.5);g.stroke();
      g.restore();
      krug2(g,sx,sy,2.6);g.fillStyle='#171c44';g.fill();
    }
    if(d.mirno){ // Серотонинова вага: умири се кад се умири и струја
      var va=N.nemir*.42*Math.sin(t*10),vgx=150,vgy=yG-60;
      g.lineCap='round';g.lineJoin='round';g.strokeStyle='#4a3520';g.lineWidth=3;g.beginPath();g.moveTo(vgx,vgy);g.lineTo(vgx,vgy+46);g.stroke();
      g.fillStyle='#b98a4a';g.lineWidth=1.3;zaobljen(g,vgx-14,vgy+44,28,7,3);g.fill();g.stroke();
      g.lineWidth=3;g.beginPath();g.moveTo(vgx-Math.cos(va)*34,vgy-Math.sin(va)*34);g.lineTo(vgx+Math.cos(va)*34,vgy+Math.sin(va)*34);g.stroke();
      [-1,1].forEach(function(k){var px=vgx+Math.cos(va)*34*k,py=vgy+Math.sin(va)*34*k; // тасови висе право надоле
        g.strokeStyle='#4a3520';g.lineWidth=1.1;g.beginPath();g.moveTo(px,py);g.lineTo(px-9,py+17);g.moveTo(px,py);g.lineTo(px+9,py+17);g.stroke();
        g.fillStyle='#ffcc33';g.lineWidth=1.3;g.beginPath();g.moveTo(px-11.5,py+17);g.quadraticCurveTo(px,py+27,px+11.5,py+17);g.closePath();g.fill();g.stroke();});
      krug2(g,vgx,vgy,4.4);g.fillStyle=N.nemir<.04?'#59c36a':'#e0455a';g.strokeStyle='#4a3520';g.lineWidth=1.3;g.fill();g.stroke();
    }
    if(d.svetla)for(i=0;i<3;i++)zvonce(g,i,112+i*38,yG-4,N.svetlo===i?Math.sin(N.svetloT*13)*.5*Math.max(0,1-N.svetloT/1.6):0); // звонца три тима: зазвони оно чије се светло упали
    if(d.sumrak){ // прозор на обали: сунце или месец, а обруч показује колико још траје дан или сумрак
      var px=62,py=yG-30,s2=N.sum;
      krug2(g,px,py,16);g.fillStyle=mesaj('#bfe6ff','#27305e',s2);g.strokeStyle='#2a2440';g.lineWidth=1.6;g.fill();g.stroke();
      if(s2<.5){g.globalAlpha=1-s2*2;g.fillStyle='#ffd23f';g.strokeStyle='#c98a00';g.lineWidth=1.3;g.lineCap='round';krug2(g,px,py,6.2);g.fill();g.stroke();
        for(i=0;i<8;i++){var sa=i*Math.PI/4+t*.4;g.beginPath();g.moveTo(px+Math.cos(sa)*8.8,py+Math.sin(sa)*8.8);g.lineTo(px+Math.cos(sa)*12,py+Math.sin(sa)*12);g.stroke();}}
      else{g.globalAlpha=s2*2-1;g.fillStyle='#f6f2cf';krug2(g,px-1,py,7.6);g.fill();g.fillStyle='#27305e';krug2(g,px+2.8,py-2.2,6.4);g.fill();
        g.fillStyle='#fff';krug2(g,px+8,py+6,1.1);g.fill();krug2(g,px-9,py-7,.9);g.fill();krug2(g,px+6,py-9,.8);g.fill();}
      g.globalAlpha=1;g.lineCap='butt';g.lineWidth=3.4;g.strokeStyle='rgba(42,36,64,.2)';krug2(g,px,py,20.5);g.stroke();
      g.strokeStyle=N.noc?'#8fa8ff':'#ffb820';g.beginPath();g.arc(px,py,20.5,-Math.PI/2,-Math.PI/2+(1-N.faz)*Math.PI*2);g.stroke();
    }
    if(d.karte){ // Памтишин албум: по једно место за сваку врсту
      var ax=N.album.x,ay=N.album.y;g.lineJoin='round';
      g.fillStyle='#7a3db8';g.strokeStyle='#2a1a4a';g.lineWidth=1.4;zaobljen(g,ax-45,ay-17,90,34,4);g.fill();g.stroke();
      g.fillStyle='#fffdf4';g.lineWidth=1.1;zaobljen(g,ax-41.5,ay-13.5,83,27,2.5);g.fill();g.stroke();
      for(i=0;i<N.karata/2;i++){
        if(N.nadjeno.indexOf(i)>=0)slicica(g,i,ax-26+i*26,ay,.82);
        else{g.setLineDash([2.5,2.5]);g.strokeStyle='rgba(42,26,74,.5)';g.lineWidth=1.1;zaobljen(g,ax-33+i*26,ay-9,14,18,2.5);g.stroke();g.setLineDash([]);}}
    }
    for(i=0;i<N.cevi.length;i++){var cv=N.cevi[i],cr=cv.t<CEV[0]+CEV[1]+CEV[2]; // отвори цеви
      cevUBoji(g,cv,cv.a.x,cv.a.r*C+19,t,cr);cevUBoji(g,cv,cv.b.x,cv.b.r*C+19,t,cr);}
    for(i=0;i<N.stvari.length;i++){var sv=N.stvari[i],svy=sv.r*C+19; // оно што лежи на плочама
      if(sv.sta==='ipsilon')masina(g,sv.x,svy+2,t+sv.f);
      else if(sv.sta.indexOf('svetlo')===0)lampa(g,+sv.sta.charAt(6),sv.x,svy+1,N.svetlo===+sv.sta.charAt(6),t);
      else if(sv.sta==='truba'){ // обруч око трубе: колико још уљеза нема
        var ost=Math.max(0,(N.trubaDo-t)/TRUBA);
        g.lineCap='butt';g.lineWidth=3.2;g.strokeStyle='rgba(58,10,18,.25)';krug2(g,sv.x,svy,16.5);g.stroke();
        if(ost>0){g.strokeStyle=ost<.25&&Math.floor(t*8)%2?'#e0455a':'#ffcc33';g.beginPath();g.arc(sv.x,svy,16.5,-Math.PI/2,-Math.PI/2+ost*Math.PI*2);g.stroke();}
        else{g.strokeStyle='rgba(255,204,51,'+(.55+.4*Math.sin(t*5))+')';krug2(g,sv.x,svy,16.5);g.stroke();}
        truba(g,sv.x,svy-1-(ost>.9?Math.sin((1-ost)/.1*Math.PI)*4:0),1);
      }else{
        g.globalAlpha=sv.ima?1:.22;
        if(sv.sta==='munja'){if(sv.ima){g.fillStyle='rgba(255,236,110,.45)';krug2(g,sv.x,svy-2,12.5+Math.sin(t*6)*1.5);g.fill();}munja(g,sv.x,svy-2+(sv.ima?Math.sin(t*4+sv.f)*1.5:0),1);}
        else rolna(g,sv.x,svy+1,1);
        g.globalAlpha=1;
      }
    }
    for(i=0;i<N.karte.length;i++){var kt=N.karte[i];if(!kt.par)karta(g,kt,kt.x,kt.r*C+18,1);} // сличице на плочама
    if(N.zas){var zx=N.zas.x,zy=N.zas.y,tal=Math.sin(t*4)*1.6; // заставица на другој обали
      g.strokeStyle='#171c44';g.lineWidth=2.2;g.lineCap='round';g.beginPath();g.moveTo(zx,zy);g.lineTo(zx,zy-25);g.stroke();
      g.fillStyle='#ffcc33';g.strokeStyle='#171c44';g.lineWidth=1.3;g.lineJoin='round';g.beginPath();g.moveTo(zx,zy-25);g.quadraticCurveTo(zx+8,zy-24+tal,zx+15,zy-19.5);g.quadraticCurveTo(zx+8,zy-17+tal,zx,zy-14);g.closePath();g.fill();g.stroke();}
    nalepnica(g,slike[d.zitelj],N.zit.x,N.zit.y-Math.sin(Math.PI*N.zitSkok)*7,15);
    if(N.pos)nalepnica(g,slike[d.odKoga],N.pos.x,N.pos.y-Math.sin(Math.PI*N.posSkok)*7,15);
    if(d.mrak)fenjer(g,N.zit.x+21,N.zit.y+6);
    // ликови, од оних даљих ка ближим
    var svi=[I];if(N.par)svi.push(N.par);svi=svi.concat(N.trkaci).sort(function(a,b){return a.y-b.y;});
    for(i=0;i<svi.length;i++){var L=svi[i];crtajAktera(g,L,L.x,t);
      if(L.x<22)crtajAktera(g,L,L.x+W,t);else if(L.x>W-22)crtajAktera(g,L,L.x-W,t);}
    for(i=0;i<N.cevi.length;i++){var cl=N.cevi[i],cu=(cl.t-CEV[0])/CEV[1]; // пошиљка која лети кроз цев: види се само њен траг
      if(!cl.iz||cu<0||cu>1)continue;
      var ce=glatko(cu),cx=cl.iz.x+(cl.u.x-cl.iz.x)*ce,cy=cl.iz.r*C+19+(cl.u.r-cl.iz.r)*C*ce,cq=CEVI[cl.boja];
      g.strokeStyle=cq[1];g.lineWidth=3;g.lineCap='round';g.setLineDash([2,7]);g.globalAlpha=.8;g.beginPath();g.moveTo(cl.iz.x,cl.iz.r*C+19);g.lineTo(cx,cy);g.stroke();g.setLineDash([]);g.globalAlpha=1;
      krug2(g,cx,cy,7.5);g.fillStyle=cq[1];g.strokeStyle=cq[2];g.lineWidth=1.4;g.fill();g.stroke();pismo(g,cx,cy,.6);}
    var pod=I.disk||I.st!=='stoji'?null:N.karte.filter(function(k){return !k.par&&k.lice>.02&&k.r===I.red&&Math.abs(k.x-I.x)<4;})[0];
    if(pod){ // сличица на којој лик стоји види се изнад његове главе
      g.fillStyle='rgba(255,255,255,.9)';g.strokeStyle='#171c44';g.lineWidth=1.2;krug2(g,I.x,I.y-63,17);g.fill();g.stroke();karta(g,pod,I.x,I.y-63,1.25);}
    // пошиљка која лети ка житељу
    for(i=0;i<N.leti.length;i++){var l=N.leti[i],lk=glatko(l.t/l.T);stvar(g,l.sta,l.x0+(l.x1-l.x0)*lk,l.y0+(l.y1-l.y0)*lk-Math.sin(Math.PI*lk)*26,1-lk*.25);}
    // кругови на води и капљице
    for(i=0;i<N.krugovi.length;i++){var q=N.krugovi[i];if(q.t<0)continue;var qk=q.t/q.T;
      g.strokeStyle='rgba(255,226,226,'+(1-qk)*.85+')';g.lineWidth=1.6;elipsa(g,q.x,q.y,q.r*(.35+.65*qk),q.r*(.35+.65*qk)*.36);g.stroke();}
    for(i=0;i<N.cestice.length;i++){var p=N.cestice[i],pa2=1-p.t/p.T;g.globalAlpha=Math.max(0,pa2);g.fillStyle=p.boja;
      if(p.srce){srce(g,p.x,p.y,p.r);g.fill();}else{krug2(g,p.x,p.y,p.r);g.fill();}}
    g.globalAlpha=1;
    if(d.svetla&&N.svetlo>=0){g.fillStyle=TIMOVI[N.svetlo][4]+(.1+.08*Math.max(0,1-N.svetloT/.5))+')';g.fillRect(0,0,W,H);} // Перон обасја боја упаљене лампе
    if(d.sumrak&&N.sum>0){g.fillStyle='rgba(34,44,96,'+(.34*N.sum).toFixed(3)+')';g.fillRect(0,0,W,H);} // сумрак: све потамни и посиви
    if(d.mrak){ // мрак преко свега; види се само оно што је близу фењера, звездице и прозор Станице
      if(!tama||tama.width!==platno.width||tama.height!==platno.height){tama=document.createElement('canvas');tama.width=platno.width;tama.height=platno.height;}
      var m=tama.getContext('2d');
      m.setTransform(1,0,0,1,0,0);m.globalCompositeOperation='source-over';m.clearRect(0,0,tama.width,tama.height);
      m.fillStyle='rgba(12,12,44,.93)';m.fillRect(0,0,tama.width,tama.height);
      m.setTransform(raz,0,0,raz,0,0);m.globalCompositeOperation='destination-out';
      var rupa=function(x,y,r,a){var gr=m.createRadialGradient(x,y,r*.28,x,y,r);gr.addColorStop(0,'rgba(0,0,0,'+a+')');gr.addColorStop(1,'rgba(0,0,0,0)');m.fillStyle=gr;krug2(m,x,y,r);m.fill();};
      var fx=I.x,fy=I.y-(I.lift||0)-14,fr=FENJER+Math.sin(t*5)*2;
      [0,-W,W].forEach(function(dx){if(dx&&(fx+dx<-fr||fx+dx>W+fr))return;rupa(fx+dx,fy,fr,1);rupa(fx+dx,fy,fr*.6,1);});
      rupa(N.zit.x+8,N.zit.y,44,.95);rupa(N.cilj.x,N.cilj.y,46,.95);
      for(i=0;i<N.zvezde.length;i++){var zz=N.zvezde[i];if(!zz.ima)continue;
        if(zz.disk){rupa(zz.disk.x,zz.disk.tr.r*C+17,13,.8);}else rupa(zz.x,zz.r*C+19,13,.8);}
      g.setTransform(1,0,0,1,0,0);g.drawImage(tama,0,0);g.setTransform(raz,0,0,raz,0,0);
    }
    // бројачи
    g.textAlign='left';g.textBaseline='alphabetic';
    if(d.kuglice){pilula(g,8,58);balon(g,21,20,5.6);g.fillStyle='#171c44';g.font='800 12.5px '+FONT;g.fillText(N.dato+'/'+N.ukupno,31,24.6);}
    if(d.vrata){pilula(g,212,56);for(i=0;i<N.vrata.length;i++){g.globalAlpha=i<N.predato?1:.28;kocka(g,226+i*17,20.5,.72);}g.globalAlpha=1;}
    if(d.rast){pilula(g,8,68);for(i=0;i<d.rast;i++){g.globalAlpha=i<N.predato?1:.28;svezanj(g,25+i*21,20,.62);}g.globalAlpha=1;}
    if(d.lanac){pilula(g,8,d.lanac.length*15+8); // ланац: којим редом иду перле
      for(i=0;i<d.lanac.length;i++){g.globalAlpha=i<N.lanacI?.3:1;perla(g,d.lanac[i],22+i*15,20,.8);g.globalAlpha=1;
        if(i<N.lanacI){g.strokeStyle='#2f9644';g.lineWidth=1.8;g.lineCap='round';g.lineJoin='round';g.beginPath();g.moveTo(19+i*15,20.5);g.lineTo(21.4+i*15,23);g.lineTo(25.5+i*15,17.5);g.stroke();}
        else if(i===N.lanacI){g.strokeStyle='#e8681a';g.lineWidth=1.7;krug2(g,22+i*15,20,7.4+Math.sin(t*6)*.7);g.stroke();}}}
    if(d.uljezi&&!d.truba){pilula(g,8,58);virus(g,22,20,4.8,0,0);g.fillStyle='#171c44';g.font='800 12.5px '+FONT;g.fillText(N.obelezeno+'/'+N.uljeza,33,24.6);}
    if(d.karte){pilula(g,8,56);slicica(g,0,21,20,.6);g.fillStyle='#171c44';g.font='800 12.5px '+FONT;g.fillText(N.parova+'/'+N.karata/2,32,24.6);}
    if(d.mreze!==undefined){pilula(g,8,50);rolna(g,22,20,.78);g.fillStyle='#171c44';g.font='800 12.5px '+FONT;g.fillText('×'+I.mreze,34,24.6);}
    // натписи
    g.textAlign='center';g.font='800 13px '+FONT;g.lineJoin='round';
    for(i=0;i<N.natpisi.length;i++){var n=N.natpisi[i],nw=g.measureText(n.tekst).width/2+6,nx=stegni(n.x,nw,W-nw),ny=Math.max(38,n.y)-Math.min(1,n.t/.9)*22;
      g.globalAlpha=Math.min(1,(1-n.t/n.T)*3);
      g.strokeStyle='#171c44';g.lineWidth=3.2;g.strokeText(n.tekst,nx,ny);g.fillStyle='#ffcc33';g.fillText(n.tekst,nx,ny);}
    g.globalAlpha=1;
  }

  /* ---------- ток игре ---------- */
  // Струја тече и иза табли (избор нивоа, увод, крај нивоа), а стане само у паузи и кад се игра не види.
  var radi=false,proslo=0,ost=0;
  function okvir(t){
    if(!radi)return;
    if(prikaz.hidden||document.hidden){radi=false;pauza();return;}
    ost+=Math.min(.05,(t-proslo)/1000);proslo=t;
    while(ost>=KORAK&&radi){korak(KORAK);ost-=KORAK;}
    crtaj();
    if(radi)requestAnimationFrame(okvir);
  }
  function pokreni(){if(radi)return;radi=true;proslo=performance.now();ost=0;requestAnimationFrame(okvir);}

  function crtajStanje(){
    if(faza==='meni'){stanjeEl.innerHTML='<h1>Преко Црвене линије</h1>';return;}
    var s='';for(var i=0;i<SRCA;i++)s+='<i'+(i<srca?'':' class="nema"')+'></i>';
    stanjeEl.innerHTML='<button type="button" class="u-stani" aria-label="Пауза"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8.5 5.5v13M15.5 5.5v13"/></svg></button><span>Ниво <b>'+(nivo+1)+'</b></span><span class="u-srca" role="img" aria-label="Срца: '+srca+'">'+s+'</span><span>Поени: <b>'+poeni+'</b></span>';
  }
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
  function napred(){if(faza==='uvod')igraj();else if(faza==='obala')dalje();}
  function likSlika(ko){return '../../assets/img/telograd/lik-'+ko+'.webp';}
  function meni(){
    faza='meni';crtajStanje();
    if(odNivoa>NIVOI.length-1)odNivoa=0;
    nivo=odNivoa;ucitaj(nivo);crtaj();pokreni();
    tabla('<h2>Преко Црвене линије</h2><p class="u-opis">Пређи Црвену линију са зрнца на зрнце, као на чамцима, и скупи звездице.</p>'+
      '<div class="u-likovi" role="group" aria-label="Ко прелази?">'+['plavka','mracko'].map(function(k){
        return '<button type="button" data-lik="'+k+'" aria-pressed="'+(P.lik===k)+'"><img src="'+likSlika(k)+'" alt="" width="240" height="240"><b>'+LIK[k].ime+'</b></button>';}).join('')+'</div>'+
      '<div class="u-nivoi" role="group" aria-label="Од ког нивоа?" style="--kol6:'+(NIVOI.length>24?8:6)+';--kol4:'+(NIVOI.length>12?8:6)+'">'+NIVOI.map(function(d,i){
        return '<button type="button" data-nivo="'+i+'" aria-pressed="'+(i===odNivoa)+'"'+(P.zv[d.id]?' class="presao sve"':P.pr[d.id]?' class="presao"':'')+' aria-label="Ниво '+(i+1)+', '+esc(d.ime)+(P.zv[d.id]?', пређен са свим звездицама':P.pr[d.id]?', пређен':'')+'">'+(i+1)+'</button>';}).join('')+'</div>'+
      '<p class="t-sitno" id="c-odakle">'+odakle()+'</p>'+
      '<p class="t-sitno u-komande">'+(dodir?'Додирни стрелицу или превуци прстом: један додир, један корак.':'Стрелице на тастатури: један притисак, један корак.')+(P.naj?' Најбоље до сада: <b>'+P.naj+'</b>.':'')+'</p>'+
      '<div class="t-dugmad"><button type="button" class="dugme dugme-glavno" data-sta="nova">Крени</button></div>','meni');
  }
  function odakle(){var d=NIVOI[odNivoa];return 'Ниво '+(odNivoa+1)+': <b>'+esc(d.ime)+'</b> ('+esc(d.telo)+')';}
  function uvod(){
    faza='uvod';ucitaj(nivo);srca=SRCA;poeniNaPocetku=poeni;crtajStanje();crtaj();pokreni();
    var d=N.d,K=dodir?'Један додир је један корак.':'Један притисак на стрелицу је један корак.';
    tabla('<p class="u-nivo">Ниво '+(nivo+1)+(krug>1?' · круг '+krug:'')+'</p><h2>'+esc(d.ime)+' <small>('+esc(d.telo)+')</small></h2>'+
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
  function rekord(){if(poeni>P.naj){P.naj=poeni;Igre.sacuvaj();return true;}return false;}
  function obala(){ // лик је стигао: ко је житељ тог места, звездице и награда
    faza='obala';
    var d=N.d,z=Igre.zitelj(d.zitelj),sve=skupljeno===N.zvezde.length,bonus=300+srca*100+(sve?200:0);
    poeni+=bonus;crtajStanje();
    var nov=z?Igre.upoznao(z):false,poslednji=nivo===NIVOI.length-1;
    P.pr[d.id]=1;if(sve)P.zv[d.id]=1;Igre.sacuvaj();
    rekord();Igre.zraci(polje);if(poslednji)Igre.zvuk('kraj');
    tabla((z?'<img class="u-zitelj" src="'+Igre.slika(z.br)+'" alt="" width="192" height="192">':'')+
      '<div class="u-redovi"><div class="u-red"><p class="u-nivo">'+(d.dvoje?'Плавка и Мрачко су се загрлили!':LIK[P.lik].ime+' је на другој обали!')+'</p>'+
      (z?'<h2>'+esc(z.ime)+'</h2><p>'+esc(z.sta)+'</p>'+(nov?'<p class="t-nov">Ново у албуму</p>':''):'')+'</div>'+
      '<p class="t-sitno u-red">Звездице: '+skupljeno+' од '+N.zvezde.length+(sve?' (све!)':'')+' · Награда: '+bonus+(d.trka&&N.mesto?' · Место у трци: '+N.mesto+'.':'')+'</p></div>'+
      '<div class="t-dugmad"><button type="button" class="dugme dugme-glavno" data-sta="dalje">'+(poslednji?'Даље':'Следећи ниво')+'</button></div>','vrh');
  }
  function dalje(){
    if(nivo<NIVOI.length-1){nivo++;uvod();return;}
    faza='kraj';
    tabla('<h2>Цела Црвена линија је иза тебе!</h2><div class="u-svi">'+NIVOI.map(function(d){var z=Igre.zitelj(d.zitelj);return z?'<img src="'+Igre.slika(z.br)+'" alt="'+esc(z.ime)+'" title="'+esc(z.ime)+'" width="96" height="96">':'';}).join('')+'</div><div class="u-redovi"><p class="u-red">Поени: <b>'+poeni+'</b>.'+(poeni>=P.naj?' То ти је најбоље до сада!':' Најбоље до сада: '+P.naj+'.')+'</p>'+
      '<p class="t-sitno u-red">У следећем кругу струја је бржа.</p></div>'+
      '<div class="t-dugmad"><button type="button" class="dugme dugme-glavno" data-sta="krug">Још један круг</button><button type="button" class="dugme" data-sta="meni">Избор нивоа</button></div>','kraj');
  }
  function krajIgre(){
    faza='kraj';rekord();
    tabla('<h2>'+LIK[I&&I.lik||P.lik].ostao+' без срца</h2><p>Поени: <b>'+poeni+'</b>. Најбоље до сада: '+P.naj+'.</p>'+
      '<div class="t-dugmad"><button type="button" class="dugme dugme-glavno" data-sta="opet">Пробај поново</button><button type="button" class="dugme" data-sta="meni">Избор нивоа</button></div>','kraj');
  }
  ploca.addEventListener('click',function(e){
    var b=e.target.closest('button');
    if(!b){if(performance.now()-tablaOd<400)return; // прст који је још на командама не сме да прескочи таблу која се тек појавила
      if(redoviTeku())redoviSvi();else napred();return;}
    if(b.dataset.lik){P.lik=b.dataset.lik;Igre.sacuvaj();if(I)I.lik=P.lik;if(N&&N.par)N.par.lik=P.lik==='plavka'?'mracko':'plavka';ploca.querySelectorAll('[data-lik]').forEach(function(x){x.setAttribute('aria-pressed',x===b);});crtaj();return;}
    if(b.dataset.nivo){odNivoa=+b.dataset.nivo;ploca.querySelectorAll('[data-nivo]').forEach(function(x){x.setAttribute('aria-pressed',x===b);});
      nivo=odNivoa;ucitaj(nivo);crtaj();ploca.querySelector('#c-odakle').innerHTML=odakle();return;}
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
  // Један притисак је један корак. Корак притиснут док претходни још траје памти се кратко и изведе чим лик слети.
  function pokusaj(smer){
    if(faza!=='igra'||!I)return;
    if(I.st==='skok')I.bafer={smer:smer,t:N.t};
    else if(I.st==='stoji'){if(N.d.tiha&&N.potez-N.potezA>.08)return;kreni(I,smer);} // у Тихој реци се чека да се зрнца помере до краја
  }
  var TASTERI={ArrowLeft:'levo',ArrowRight:'desno',ArrowUp:'gore',ArrowDown:'dole',KeyA:'levo',KeyD:'desno',KeyW:'gore',KeyS:'dole'}; // слова по месту на тастатури, па раде и са ћирилицом
  window.addEventListener('keydown',function(e){
    if(prikaz.hidden||e.ctrlKey||e.metaKey||e.altKey)return;
    var razmak=e.key===' '||e.key==='Spacebar'||e.key==='Enter';
    if((faza==='uvod'||faza==='obala'||faza==='kraj')&&razmak){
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
  // Крст: сваки додир је један корак, у смеру у ком је прст од средине крста.
  [$('c-krst'),$('c-krst2')].forEach(function(k){
    k.addEventListener('pointerdown',function(e){
      e.preventDefault();
      var r=k.getBoundingClientRect(),dx=e.clientX-(r.left+r.width/2),dy=e.clientY-(r.top+r.height/2);
      if(Math.sqrt(dx*dx+dy*dy)<r.width*.07)return;
      var s=smerOd(dx,dy),el=k.querySelector('.k-'+s);
      pokusaj(s);el.classList.add('on');setTimeout(function(){el.classList.remove('on');},140);
    });
    k.addEventListener('contextmenu',function(e){e.preventDefault();});
  });
  // Поље: превлачење прстом је корак у том смеру, а кратак додир је корак ка додирнутом месту.
  var prst=null,PREVUCI=22;
  teren.addEventListener('pointerdown',function(e){
    if(faza!=='igra'||e.target.closest('.krst')||e.target.closest('.u-ploca'))return;
    if(e.pointerType==='mouse'&&e.button!==0)return;
    prst={id:e.pointerId,x:e.clientX,y:e.clientY,t:performance.now(),gotov:false,naPolju:e.target===platno};
    if(e.pointerType!=='mouse')e.preventDefault();
  });
  window.addEventListener('pointermove',function(e){
    if(!prst||e.pointerId!==prst.id||prst.gotov)return;
    var dx=e.clientX-prst.x,dy=e.clientY-prst.y;
    if(Math.max(Math.abs(dx),Math.abs(dy))>=PREVUCI){prst.gotov=true;pokusaj(smerOd(dx,dy));}
  });
  function pusti(e){
    if(!prst||e.pointerId!==prst.id)return;
    var p=prst;prst=null;
    if(p.gotov||!p.naPolju||e.type==='pointercancel'||faza!=='igra'||performance.now()-p.t>600)return;
    var r=platno.getBoundingClientRect(),dx=(e.clientX-r.left)/r.width*W-I.x,dy=(e.clientY-r.top)/r.height*H-(I.y-16);
    if(Math.abs(dx)<11&&Math.abs(dy)<16)return; // додир по самом лику није корак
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
  Igre.igre['crvena-linija']={otvori:function(){
    meri();
    if(faza==='meni'||!N)meni();else if(faza==='igra')pauza();else{crtaj();if(faza!=='pauza')pokreni();}
  },meri:meri};
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(function(){if(!radi)crtaj();});
})();

// Лавиринт Доњег града: Плавка или Мрачко скупљају шарене перле по лавиринту Доњег града и беже од уљеза, а помаже им Стража Телограда.
// Лик иде сам у смеру који му се покаже, све док не дође до зида. Поље има 9 колона и 11 редова од по 38 јединица, а изнад њега је трака са бројачима.
// Ниво се додаје у низ NIVOI: лавиринт се црта знацима (mapa), а уз њега иду уљези и оно што је у нивоу ново. Боје пода и зидова су у BOJE.
(function(){
  var $=Igre.$,esc=Igre.esc,P=Igre.pamti.lavirint;
  var prikaz=$('p-lavirint'),teren=$('l-teren'),sto=$('l-sto'),polje=$('l-polje'),platno=$('l-platno'),ploca=$('l-ploca'),stanjeEl=$('l-stanje');
  var c=platno.getContext('2d');
  var W=360,H=480,KOL=9,RED=11,C=38,X0=9,Y0=53,KORAK=1/120;
  var SRCA=3;
  var HOD=3;                  // колико поља у секунди пређе лик
  var BRZ=[1.5,2.1,1.9];      // колико поља у секунди пређу уљези: луталица, јурач и заседа
  var BEZI=1.25;              // и колико уплашен уљез, док је Гутач уз лика
  var MOC=7;                  // колико секунди Гутач иде уз лика
  var POVRATAK=6,IZLAZ=1.6;   // после колико секунди кроз пукотину стиже нов уљез и колико се из ње извлачи
  var LOV=[7,4];              // јурач и заседа наизменично јуре и лутају: колико секунди једно, а колико друго
  var OSVRT=.35;              // колико секунди уљез застане кад на раскрсници скрене: тада се осврће, па играч стигне да се склони
  var ZVEZDA=12;              // колико секунди звездица чека да је лик узме
  var KASNO=.4;               // скретање у последњи час: колики део поља иза раскрснице лик још сме да скрене
  var STRAH=.6;               // лик не закорачи сам на поље до ког уљез може да стигне за оволико секунди: стане пред њим и чека. Играч и даље може на другу страну.
  var JURI=2.2;               // а не стаје ако му је други уљез за леђима, ближе од оволико поља
  var DODIR=.58;              // на ком растојању, у пољима, уљез дотакне лика
  var VEL=.8;                 // колики је лик на пољу
  var LIK={plavka:{ime:'Плавка',ostao:'Плавка је остала'},mracko:{ime:'Мрачко',ostao:'Мрачко је остао'}};
  if(!LIK[P.lik])P.lik=LIK[Igre.pamti.merd.lik]?Igre.pamti.merd.lik:'plavka'; // исти лик као у игрици „Уз мердевине”, док се не изабере други
  P.pr=P.pr||{};P.zv=P.zv||{}; // по имену нивоа: пређен, и пређен са све три звездице

  /* ---------- нивои ---------- */
  // mapa: 23 реда по 19 знакова. У непарним редовима су поља: на непарним местима је оно што је на пољу, а између два поља стоји | (зид) или размак (пролаз).
  // Парни редови су оно што је између два реда поља: - је зид, размак је пролаз. Знаци + су само углови и не читају се.
  // На пољу: . перла, * перла и место где може да се појави звездица, L одакле лик креће, G Гутач који спава, X пукотина кроз коју стижу уљези (само у горњем реду),
  // 1 2 3 уљез (1 луталица, 2 јурач, 3 заседа), k клупа са Становницима Доњег града (уљез ту не пролази, а лик на њој стане), Y Ипсилонка, A машина Обележивача, T труба,
  // m масна капљица, z плоча која зове жуч, S Извиђач коме се носе комадићи, M други лик (ниво Загрљај), h срце на поду (врата на којима се двоје срећу), размак: празно поље.
  // Уз мапу: zitelj (ко после нивоа иде у албум), boje (кључ у BOJE), brz (колико су уљези бржи или спорији него обично), lov ([колико секунди јуре, колико лутају]),
  // povratak (после колико секунди стиже нов уљез), moc (колико секунди Гутач остаје) и оно што је у нивоу ново (описано уз сваки такав ниво).
  var NIVOI=[
    {id:'perle',ime:'Шарене перле',telo:'црева',zitelj:'Радници на зиду',boje:'roze',
     uvod:['Радници на зиду Доњег града расклапају ланце из хране у шарене перле.',
       'Скупи све перле! %K Идеш право док не дођеш до зида.',
       'Чувај се уљеза: ако те дотакне, губиш једно срце. Кад пред уљезом станеш, бежи на другу страну!'],
     mapa:[
      '+-+-+-+-+-+-+-+-+-+',
      '|. . 1 . X . 1 . .|',
      '+ +-+-+ +-+ +-+-+ +',
      '|.|. .|. . .|. .|.|',
      '+ + + +-+ +-+ + + +',
      '|. .|. * . . .|. .|',
      '+ + +-+ + + +-+ + +',
      '|.|. .|.|.|.|. .|.|',
      '+ +-+ + + + + +-+ +',
      '|. . . .|.|. . . .|',
      '+ + +-+-+ +-+-+ + +',
      '|.|* . . . . . .|.|',
      '+ + + + +-+ + + + +',
      '|.|.|.|. . .|.|.|.|',
      '+ + + + + + + + + +',
      '|.|.|.|.|.|.|.|.|.|',
      '+ + + + + + + + + +',
      '|. .|. .|.|. .|* .|',
      '+ + +-+ + + +-+ + +',
      '|.|. . . . . . .|.|',
      '+ +-+-+-+ +-+-+-+ +',
      '|. . . . L . . . .|',
      '+-+-+-+-+-+-+-+-+-+']}
    ,{id:'gutaci',ime:'Гутачи',telo:'бела крвна зрнца',zitelj:'Гутачи',boje:'plavo',
     uvod:['Гутачи су велики, бели и меки. Гутају уљезе, мрвице и стара крвна зрнца.',
       'У угловима спавају четири Гутача. Дођи до једног да га пробудиш: ићи ће уз тебе, па слободно налети на уљеза!',
       'Пази, Гутач остаје само неколико секунди: гледај црту изнад главе.'],
     mapa:[
      '+-+-+-+-+-+-+-+-+-+',
      '|G . 1 . X . 1 . G|',
      '+ + +-+-+ +-+-+ + +',
      '|.|. . . 2 . . .|.|',
      '+ +-+ +-+ +-+ +-+ +',
      '|. . . .|.|. . . .|',
      '+ +-+-+ + + +-+-+ +',
      '|.|. * .|.|. . .|.|',
      '+ + + +-+ +-+ + + +',
      '|. .|. . . . .|. .|',
      '+ + +-+ +-+ +-+ + +',
      '|.|. . . . . . .|.|',
      '+ + +-+-+ +-+-+ + +',
      '|.|. . .|.|. * .|.|',
      '+ + +-+ + + +-+ + +',
      '|. .|. . . . .|. .|',
      '+ +-+ +-+ +-+ +-+ +',
      '|. .|. .|*|. .|. .|',
      '+ + +-+ + + +-+ + +',
      '|.|. . . . . . .|.|',
      '+ +-+-+-+ +-+-+-+ +',
      '|G . . . L . . . G|',
      '+-+-+-+-+-+-+-+-+-+']}
    ,{id:'klupe',ime:'Клупе',telo:'црева',zitelj:'Становници Доњег града',boje:'breskva',
     uvod:['Становници Доњег града седе на клупама и чувају место од уљеза.',
       'Где они седе, уљез не може. Склони се код њих кад те уљез јури.',
       'На клупи увек станеш. Покажи смер да кренеш даље. Преко клупе можеш само ти, па ти је то и пречица.'],
     mapa:[
      '+-+-+-+-+-+-+-+-+-+',
      '|. 1 . . X . . 2 .|',
      '+ +-+ +-+-+-+ +-+ +',
      '|.|. . . . . . .|.|',
      '+ + +-+ +-+ +-+ + +',
      '|.|. k|. . .|k .|.|',
      '+ +-+ + + + + +-+ +',
      '|. . . .|*|. . . .|',
      '+ + + +-+ +-+ + + +',
      '|*|.|. . . . .|.|.|',
      '+ + + +-+-+-+ + + +',
      '|.|. . . k . . .|.|',
      '+ +-+-+ +-+ +-+-+ +',
      '|. . .|. . .|. . *|',
      '+ + + + + + + + + +',
      '|.|.|. .|.|. .|.|.|',
      '+ + + + + + + + + +',
      '|.|k|.|.|.|.|.|k|.|',
      '+ + + + + + + + + +',
      '|. . .|.|.|.|. . .|',
      '+ +-+-+ + + +-+-+ +',
      '|. . . . L . . . .|',
      '+-+-+-+-+-+-+-+-+-+']}
    ,{id:'strpljenje',ime:'Стрпљење',telo:'црева',zitelj:'Серотонин',boje:'tirkiz',strazaV:1.3,
     // straze: уљези који шетају укруг. put су ћошкови стазе, od је поље стазе од ког уљез креће
     straze:[{put:[[1,1],[3,1],[3,4],[1,4]]},{put:[[7,1],[5,1],[5,4],[7,4]]},{put:[[1,6],[7,6],[7,9],[1,9]]}],
     uvod:['Серотонин, Мелатонинова старија сестра, помаже да се стрпљиво сачека.',
       'Овде уљези не јуре, него шетају укруг, увек истом стазом. Стазе су обележене тачкицама.',
       'Сачекај на клупи да уљез прође, па покупи перле са његове стазе пре него што се врати.'],
     mapa:[
      '+-+-+-+-+-+-+-+-+-+',
      '|. . . . . . . . .|',
      '+ +-+ +-+ +-+ +-+ +',
      '|.|. . .|.|. . .|.|',
      '+ + + + + + + + + +',
      '|.|.|.|.|.|.|.|.|.|',
      '+ + + + + + + + + +',
      '|. .|*|. k .|*|. .|',
      '+ + +-+ + + +-+ + +',
      '|.|. . .|.|. . .|.|',
      '+ + +-+-+ +-+-+ + +',
      '|k . . . . . . . k|',
      '+ +-+ +-+ +-+ +-+ +',
      '|.|. . . . . . .|.|',
      '+ + +-+-+ +-+-+ + +',
      '|.|. . . k . . .|.|',
      '+ + + +-+ +-+ + + +',
      '|. .|. . * . .|. .|',
      '+ + +-+-+ +-+-+ + +',
      '|.|. . . . . . .|.|',
      '+ +-+ +-+ +-+ +-+ +',
      '|. . . . L . . . .|',
      '+-+-+-+-+-+-+-+-+-+']}
    ,{id:'trubaci',ime:'Трубачи',telo:'бела крвна зрнца',zitelj:'Трубачи',boje:'ljubicasto',brz:.85,povratak:7,razmak:2.5, // razmak: колико секунди после трубе прође између два нова уљеза
     uvod:['Трубачи се сами не боре. Трубом позову остале и кажу им шта да раде.',
       'Уљеза је овде много. Узми трубу: Трубач ће затрубити и Гутачи ће прогутати све уљезе у лавиринту.',
       'Трубе су само три, а нови уљези стижу кроз пукотину. Чувај трубу за невољу!'],
     mapa:[
      '+-+-+-+-+-+-+-+-+-+',
      '|. 1 . . X . . 1 .|',
      '+ +-+-+ +-+ +-+-+ +',
      '|. . .|1 . 2|. . .|',
      '+ +-+ + + + + +-+ +',
      '|. T|. .|.|. .|T .|',
      '+-+ + +-+ +-+ + +-+',
      '|. . . .|.|. . . .|',
      '+ + +-+ + + +-+ + +',
      '|.|. . . . . . .|*|',
      '+ + +-+-+ +-+-+ + +',
      '|.|.|. . . . .|.|.|',
      '+ + + + +-+ + + + +',
      '|* .|.|. T .|.|. .|',
      '+ + + +-+-+-+ + + +',
      '|.|. . . . . . .|.|',
      '+ + +-+-+ +-+-+ + +',
      '|. . . .|*|. . . .|',
      '+ +-+-+ + + +-+-+ +',
      '|. . .|.|.|.|. . .|',
      '+ +-+ + + + + +-+ +',
      '|. . . . L . . . .|',
      '+-+-+-+-+-+-+-+-+-+']}
    ,{id:'ipsilonke',ime:'Ипсилонке',telo:'антитела',zitelj:'Обележивачи и Ипсилонке',boje:'zuto',ips:true,masina:9, // masina: на колико секунди машина направи нову Ипсилонку
     uvod:['Обележивачи за својим машинама праве Ипсилонке, налепнице у облику слова Y.',
       'Док имаш Ипсилонку, уљез који те дотакне буде обележен, па га Гутачи однесу, а теби се ништа не деси.',
       'Можеш да носиш три одједном. Машина у средини прави нове.'],
     mapa:[
      '+-+-+-+-+-+-+-+-+-+',
      '|. 1 . 2 X . . 3 .|',
      '+ +-+ + + + + +-+ +',
      '|. .|.|.|.|.|.|. .|',
      '+ + + + + + + + + +',
      '|.|Y .|.|.|.|. Y|.|',
      '+ + + + + + + + + +',
      '|. .|. . * . .|. *|',
      '+ +-+ +-+-+-+ +-+ +',
      '|.|. . . . . . .|.|',
      '+ + +-+-+ +-+-+ + +',
      '|.|. . . A . . .|.|',
      '+ + + +-+ +-+ + + +',
      '|. .|.|. . .|.|. .|',
      '+ +-+ + + + + +-+ +',
      '|* . .|.|.|.|. . .|',
      '+ +-+ + + + + +-+ +',
      '|. . . .|Y|. . . .|',
      '+ +-+-+ + + +-+-+ +',
      '|. . . .|.|. . . .|',
      '+ +-+-+ + + +-+-+ +',
      '|. . . . L . . . .|',
      '+-+-+-+-+-+-+-+-+-+']}
    ,{id:'hole',ime:'Масне капљице',telo:'први део танког црева',zitelj:'Холе',boje:'zeleno',zuc:8,zvStalne:true, // zuc: колико секунди тече жуч; zvStalne: звездице леже на својим местима од почетка
     uvod:['Холе ради одмах иза Млина. Кад стигне каша од хране, позове жуч, која помаже да се свари масноћа.',
       'Масне капљице затварају пролаз. Стани на зелену плочу: Холе позове жуч и капљице се накратко истопе.',
       'Иза капљица су перле и звездице. Уљези преко капљица не могу.'],
     mapa:[
      '+-+-+-+-+-+-+-+-+-+',
      '|. . 1 . X . 2 . .|',
      '+ +-+-+ + + +-+-+ +',
      '|. . . .|.|. . . .|',
      '+ + +-+ + + +-+ + +',
      '|.|. .|. . .|. .|.|',
      '+ + + + + + + + + +',
      '|.|m|. .|.|. .|m|.|',
      '+ + +-+ + + +-+ + +',
      '|.|. .|.|.|.|. .|.|',
      '+ + + + + + + + + +',
      '|.|.|*|z . z|*|.|.|',
      '+ + + + + + + + + +',
      '|.|. .|.|.|.|. .|.|',
      '+ + +-+ + + +-+ + +',
      '|.|m|. .|*|. .|m|.|',
      '+ + + + + + + + + +',
      '|.|. .|. . .|. .|.|',
      '+ + +-+ + + +-+ + +',
      '|. . . .|.|. . . .|',
      '+ +-+-+ + + +-+-+ +',
      '|. . . . L . . . .|',
      '+-+-+-+-+-+-+-+-+-+']}
    ,{id:'izvidjaci',ime:'Извиђачи',telo:'бела крвна зрнца',zitelj:'Извиђачи',boje:'plavo',cilj:'komadi',komadi:3,vraca:5,bezPerli:true,kraj:'Извиђач је добио сва три комадића!',
     // cilj:'komadi': ниво се не завршава перлама, него кад се Извиђачу однесе komadi комадића. vraca: после колико секунди Гутач опет спава на свом месту
     uvod:['Извиђачи имају много разгранатих руку. Комадић уљеза на тацни однесу у Стражарницу.',
       'Овде нема перли. Пробуди Гутача и налети на уљеза: иза њега остане комадић.',
       'Комадић однеси Извиђачу, у средину лавиринта. Потребна су му три.'],
     mapa:[
      '+-+-+-+-+-+-+-+-+-+',
      '|    1   X   1    |',
      '+ +-+ + +-+ + +-+ +',
      '| |   |  2  |   | |',
      '+ + + + + + + + + +',
      '|G  | | | | | |  G|',
      '+ +-+ + + + + +-+ +',
      '|       | |       |',
      '+ +-+-+ + + +-+-+ +',
      '|  *    | |       |',
      '+ +-+-+ + + +-+-+ +',
      '| |      S      | |',
      '+ + + +-+-+-+ + + +',
      '|   |         |*  |',
      '+ + + + + + + + + +',
      '| | | | | | | | | |',
      '+ + + + + + + + + +',
      '|G|   |  *  |   |G|',
      '+ + + +-+-+-+ + + +',
      '|   |         |   |',
      '+ +-+-+ +-+ +-+-+ +',
      '|        L        |',
      '+-+-+-+-+-+-+-+-+-+']}
    ,{id:'album',ime:'Памтишин албум',telo:'бела крвна зрнца',zitelj:'Памтиша',boje:'ljubicasto',album:true,vraca:6, // album: врста уљеза коју Гутач једном прогута више не улази
     uvod:['Памтиша у албум лепи сваког уљеза кога стража сретне, да га препозна ако се врати.',
       'Овде су три врсте уљеза. Кад Гутач прогута једног, његова слика иде у албум.',
       'Уљеза из албума стража препозна већ на пукотини, па више не улази. Напуни албум!'],
     mapa:[
      '+-+-+-+-+-+-+-+-+-+',
      '|. . 1 . X . 2 . .|',
      '+ +-+-+-+ +-+-+-+ +',
      '|G|. . . . . . .|G|',
      '+ + +-+ + + +-+ + +',
      '|. . . .|3|. . . .|',
      '+ +-+-+ + + +-+-+ +',
      '|. . . .|.|. . . .|',
      '+ + +-+-+ +-+-+ + +',
      '|.|. . . . . . .|.|',
      '+ + +-+ +-+ +-+ + +',
      '|.|. *|. . .|* .|.|',
      '+ + + + + + + + + +',
      '|.|.|.|.|.|.|.|.|.|',
      '+ + + + + + + + + +',
      '|. .|. . * . .|. .|',
      '+ + +-+-+ +-+-+ + +',
      '|.|. . . . . . .|.|',
      '+ +-+-+ + + +-+-+ +',
      '|G . . .|.|. . . G|',
      '+ +-+-+-+ +-+-+-+ +',
      '|. . . . L . . . .|',
      '+-+-+-+-+-+-+-+-+-+']}
    ,{id:'vatra',ime:'Тирова ватра',telo:'штитна жлезда, у врату',zitelj:'Ложач Тиро',boje:'vatra',vatra:[9,1.5,3,1.45], // vatra: колико секунди је мирна, колико трепери пред пламен, колико гори и колико пута су тада уљези бржи
     uvod:['Ложач Тиро чува ватру у граду: од њега зависи колико брзо ради цео град.',
       'Кад ватра букне, уљези јуре много брже. Пламен горе прво затрепери: то је знак да стиже.',
       'Тада се склони на клупу, код Становника Доњег града, и сачекај да се ватра смири.'],
     mapa:[
      '+-+-+-+-+-+-+-+-+-+',
      '|. . 1 . X . 2 . .|',
      '+ +-+ +-+-+-+ +-+ +',
      '|.|. .|. 1 .|. .|.|',
      '+ + + + + + + + + +',
      '|. .|.|.|.|.|.|. .|',
      '+ + + + + + + + + +',
      '|k|. . .|.|. . .|k|',
      '+ + +-+ + + +-+ + +',
      '|.|. . . k . . .|.|',
      '+ + +-+-+ +-+-+ + +',
      '|.|. . . . . . .|.|',
      '+ + + +-+-+-+ + + +',
      '|.|*|. . . . .|*|.|',
      '+ + + +-+ +-+ + + +',
      '|. .|. .|.|. .|. .|',
      '+ +-+ + + + + +-+ +',
      '|. . k|.|*|.|k . .|',
      '+ +-+-+ + + +-+-+ +',
      '|. . . .|.|. . . .|',
      '+ +-+-+ + + +-+-+ +',
      '|. . . . L . . . .|',
      '+-+-+-+-+-+-+-+-+-+']}
    ,{id:'uzbuna',ime:'Узбуна',telo:'срж надбубрежне жлезде',zitelj:'Адреналин',boje:'crveno',brz:1.25,uzbuna:[2.5,5,3], // uzbuna: колико секунди траје Адреналинов залет, колико се после одмара и на колико поља од лика уљез изазове узбуну
     uvod:['Адреналин је гласник узбуне. Долази кад се уплашимо, а не по сату.',
       'Овде су уљези брзи скоро као ти. Кад ти неки приђе близу, стиже Адреналин и неколико секунди јуриш као муња.',
       'После тога Адреналин мора да се одмори: гледај црту поред муње.'],
     mapa:[
      '+-+-+-+-+-+-+-+-+-+',
      '|. 2 .|. X .|. 1 .|',
      '+ +-+ + + + + +-+ +',
      '|. . . .|1|. . . .|',
      '+ +-+-+ + + +-+-+ +',
      '|. . . .|.|. . . .|',
      '+ +-+-+ + + +-+-+ +',
      '|. . . .|.|. . . .|',
      '+ +-+ + + + + +-+ +',
      '|.|. *|. . .|. .|.|',
      '+ + + +-+-+-+ + + +',
      '|G .|. . . . .|. G|',
      '+ +-+ +-+ +-+ +-+ +',
      '|. . .|. . .|* . .|',
      '+ +-+ + + + + +-+ +',
      '|. . . .|.|. . . .|',
      '+ +-+-+ + + +-+-+ +',
      '|. . .|. * .|. . .|',
      '+ +-+ + + + + +-+ +',
      '|. . . .|.|. . . .|',
      '+ +-+-+ + + +-+-+ +',
      '|. . . . L . . . .|',
      '+-+-+-+-+-+-+-+-+-+']}
    ,{id:'zagrljaj',ime:'Загрљај',telo:'хипоталамус и хипофиза, у мозгу',zitelj:'Окситоцин',boje:'roze',dvoje:true,cilj:'susret',zvStalne:true,kraj:'Плавка и Мрачко су се загрлили!',
     // dvoje: други лик (M) иде као у огледалу. cilj:'susret': ниво се завршава кад се њих двоје сретну
     uvod:['Окситоцин је гласник повезивања. Помаже кад се загрлимо.',
       'Плавка и Мрачко су на две стране лавиринта и иду као у огледалу: кад једно крене лево, друго крене десно.',
       'Доведи их до врата са срцем, у средини, да се загрле. Уљеза овде нема, па не жури.'],
     mapa:[
      '+-+-+-+-+-+-+-+-+-+',
      '|. . . .| |. . . .|',
      '+ +-+-+ + + +-+-+ +',
      '|.|. *|.| |.|. .|.|',
      '+ + +-+ + + +-+ + +',
      '|.|. . . h . . .|.|',
      '+ +-+-+-+ +-+-+-+ +',
      '|. . . .| |. . . .|',
      '+ +-+-+ + + +-+-+ +',
      '|. . *|.| |.|. . .|',
      '+ +-+-+ + + +-+-+ +',
      '|.|. . .| |. . .|.|',
      '+ + +-+ + + +-+ + +',
      '|.|.|. .| |. .|.|.|',
      '+ + + +-+ +-+ + + +',
      '|.|.|.|. h .|.|.|*|',
      '+-+ + + + + + + +-+',
      '|. .|.|.| |.|.|. .|',
      '+ +-+ + + + + +-+ +',
      '|.|.|.|.| |.|.|.|.|',
      '+ + + + + + + + + +',
      '|L|. . .| |. . .|M|',
      '+-+-+-+-+-+-+-+-+-+']}
  ];

  /* ---------- стање игре ---------- */
  var faza='meni';            // meni, uvod, igra, pauza, vrh, kraj
  var nivo=0,krug=1,poeni=0,poeniNaPocetku=0,srca=SRCA;
  var odNivoa=0; // ниво од ког се креће: први који још није пређен
  while(odNivoa<NIVOI.length-1&&P.pr[NIVOI[odNivoa].id])odNivoa++;
  if(P.pr[NIVOI[odNivoa].id])odNivoa=0;
  var N=null,I=null;          // текући ниво и лик којим се управља
  var raz=1,pozadina=null,sloj=null,slojStar=true,slike={};
  var dodir=!!(window.matchMedia&&matchMedia('(any-pointer: coarse)').matches);
  var SM={gore:{dx:0,dy:-1,b:1,nazad:'dole'},desno:{dx:1,dy:0,b:2,nazad:'levo'},dole:{dx:0,dy:1,b:4,nazad:'gore'},levo:{dx:-1,dy:0,b:8,nazad:'desno'}},REDOM=['gore','desno','dole','levo'];
  var UL={uljez:true};        // за рачунање пута којим може уљез

  function stegni(v,a,b){return v<a?a:v>b?b:v;}
  function glatko(u){return u*u*(3-2*u);}
  function sl(n){var x=Math.sin(n*12.9898+4.137)*43758.5453;return x-Math.floor(x);} // за исти број увек исти „случајан” број, да ниво сваки пут испадне исти
  function xP(k){return X0+k*C+C/2;}                 // средина поља на платну
  function yP(r){return Y0+r*C+C/2;}
  function ax(A){return A.c+(A.sm?SM[A.sm].dx*A.p:0);} // где је неко, у пољима: колона и ред не морају бити цели бројеви
  function ay(A){return A.r+(A.sm?SM[A.sm].dy*A.p:0);}
  function brzina(){return Math.min(1.5,1+(krug-1)*.1);} // у сваком следећем кругу уљези су мало бржи
  function junaci(){return N.par?[I,N.par]:[I];}

  function noviLik(lik,k,r){
    return{lik:lik,c:k,r:r,c0:k,r0:r,sm:null,p:0,gleda:'dole',smer:1,hod:0,mir:9,trep:0,st:'ide',nosi:null,zx:0,zy:0,udar:null,ogledalo:false,stao:null,strah:0,strahT:0};
  }
  function noviUljez(v,k,r,j){
    return{uljez:true,v:v,c:k,r:r,c0:k,r0:r,sm:null,p:0,st:'ide',t:0,f:j*1.9,ugao:j,put:null,pi:0,pi0:0,gx:0,gy:0,red:0,poznat:false,kraj:false,ceka:0};
  }
  function ucitaj(i){
    var d=NIVOI[i],m=d.mapa,r,k,z,o,red,perla,start=[4,RED-1],start2=null,j=0;
    N={d:d,t:0,otv:[],zn:[],perle:[],ukupno:0,skupljeno:0,uljezi:[],gutaci:[],pukotine:[],zvMesta:[],stvari:[],masti:[],mastNa:{},natpisi:[],cestice:[],
      stanje:'spremi',st:0,zastoj:0,moc:0,mocT:MOC,niz:0,pratilac:null,trag:[],lov:false,lovT:0,zv:{bilo:0,uzeto:0,akt:null},zvS:[],zeli:null,zvukP:0,
      ips:0,masT:0,predato:0,album:[false,false,false],albumT:9,zuc:0,vat:0,vatF:0,vatT:0,munja:1,munjaT:0,par:null,sreli:0,izvidjac:null,regija:null};
    for(r=0;r<RED;r++){
      N.otv.push([]);N.zn.push([]);N.perle.push([]);red=m[2*r+1]||'';
      for(k=0;k<KOL;k++){
        o=0;
        if(r>0&&(m[2*r]||'').charAt(2*k+1)!=='-')o|=1;
        if(k<KOL-1&&red.charAt(2*k+2)!=='|')o|=2;
        if(r<RED-1&&(m[2*r+2]||'').charAt(2*k+1)!=='-')o|=4;
        if(k>0&&red.charAt(2*k)!=='|')o|=8;
        z=red.charAt(2*k+1)||' ';perla=-1;
        if(!d.bezPerli&&'.*123X'.indexOf(z)>=0)perla=Math.floor(sl(k*7.3+r*3.1+i*1.7)*4);
        if(z==='*')N.zvMesta.push({c:k,r:r});
        else if(z==='L')start=[k,r];
        else if(z==='M')start2=[k,r];
        else if(z==='G')N.gutaci.push({c:k,r:r,st:'spava',t:0,f:k+r,x:k,y:r});
        else if(z==='X')N.pukotine.push({c:k,r:r,t:9});
        else if(z==='1'||z==='2'||z==='3')N.uljezi.push(noviUljez(+z-1,k,r,j++));
        else if(z==='Y')N.stvari.push({sta:'ips',c:k,r:r,ima:true,t:9,f:k});
        else if(z==='A')N.stvari.push({sta:'masina',c:k,r:r,ima:true,t:9,f:k});
        else if(z==='T')N.stvari.push({sta:'truba',c:k,r:r,ima:true,t:9,f:k});
        else if(z==='z')N.stvari.push({sta:'zuc',c:k,r:r,ima:true,t:9,f:k});
        else if(z==='S')N.izvidjac={c:k,r:r,t:9};
        else if(z==='m'){var ma={c:k,r:r,k:1,f:k*3+r};N.masti.push(ma);N.mastNa[r*KOL+k]=ma;}
        N.otv[r].push(o);N.zn[r].push(z);N.perle[r].push(perla);
        if(perla>=0)N.ukupno++;
      }
    }
    (d.straze||[]).forEach(function(s,q){ // стражар: уљез који шета укруг, увек истим путем. put су ћошкови тог пута, od је поље од ког креће
      var put=[],a,b,n,x,y;
      for(n=0;n<s.put.length;n++){a=s.put[n];b=s.put[(n+1)%s.put.length];x=a[0];y=a[1];
        while(x!==b[0]||y!==b[1]){put.push([x,y]);x+=Math.sign(b[0]-x);y+=Math.sign(b[1]-y);}}
      var U=noviUljez(s.v===undefined?1:s.v,0,0,j++);U.put=put;U.pi=U.pi0=(s.od||0)%put.length;U.c=U.c0=put[U.pi][0];U.r=U.r0=put[U.pi][1];N.uljezi.push(U);
    });
    if(d.zvStalne){N.zvS=N.zvMesta.map(function(q,n){return{c:q.c,r:q.r,ima:true,f:n*1.7};});N.zvMesta=[];}
    if(N.masti.length){ // делови лавиринта које капљице затварају: док је лик у једном таквом, његове капљице се не враћају
      N.regija=[];var br=0,red2,p;
      for(p=0;p<KOL*RED;p++)N.regija.push(N.mastNa[p]?-2:-1);
      for(p=0;p<KOL*RED;p++){if(N.regija[p]!==-1)continue;
        red2=[p];N.regija[p]=br;
        for(var q2=0;q2<red2.length;q2++){var pp=red2[q2],kk=pp%KOL,rr=(pp-kk)/KOL;
          REDOM.forEach(function(s){if(!(N.otv[rr][kk]&SM[s].b))return;var nn=pp+SM[s].dx+SM[s].dy*KOL;if(N.regija[nn]===-1){N.regija[nn]=br;red2.push(nn);}});}
        br++;}
      N.glavna=N.regija[start[0]+start[1]*KOL];
    }
    I=noviLik(P.lik,start[0],start[1]);
    if(start2){N.par=noviLik(P.lik==='plavka'?'mracko':'plavka',start2[0],start2[1]);N.par.ogledalo=true;}
    slojStar=true;pozadina=null;
    slikaZitelja(d.zitelj);
  }
  function slikaZitelja(ime){
    var z=Igre.zitelj(ime);if(!z||slike[ime])return;
    var s=new Image();s.onload=function(){pozadina=null;if(!radi)crtaj();};s.src=Igre.slika(z.br);slike[ime]=s;
  }

  /* ---------- један корак игре ---------- */
  function moze(k,r,s,A){ // може ли се са поља (k,r) у смеру s: не може кроз зид и масну капљицу, а уљез ни преко истопљене капљице ни тамо где је клупа
    if(!(N.otv[r][k]&SM[s].b))return false;
    var k2=k+SM[s].dx,r2=r+SM[s].dy,m=N.mastNa[r2*KOL+k2];
    if(m&&(m.k>.4||(A&&A.uljez)))return false;
    if(A&&A.uljez&&N.zn[r2][k2]==='k')return false;
    return true;
  }
  function daljine(k0,r0,A){ // колико је корака од поља (k0,r0) до сваког другог поља; -1 ако се до њега не може
    var D=[],red=[k0+r0*KOL],i,j,p,k,r,s,n;
    for(i=0;i<KOL*RED;i++)D.push(-1);
    D[red[0]]=0;
    for(i=0;i<red.length;i++){p=red[i];k=p%KOL;r=(p-k)/KOL;
      for(j=0;j<4;j++){s=REDOM[j];if(!moze(k,r,s,A))continue;n=p+SM[s].dx+SM[s].dy*KOL;if(D[n]<0){D[n]=D[p]+1;red.push(n);}}}
    return D;
  }
  function okreni(A){var s=SM[A.sm];A.c+=s.dx;A.r+=s.dy;A.p=1-A.p;A.sm=s.nazad;} // окрет на пола пута између два поља
  function natpis(k,r,tekst,T){N.natpisi.push({x:xP(k),y:yP(r),tekst:tekst,t:0,T:T||.9});}
  function prsni(k,r,boja,n){
    for(var i=0;i<(n||6);i++){var a=Math.random()*6.283,v=20+Math.random()*40;N.cestice.push({x:xP(k),y:yP(r),vx:Math.cos(a)*v,vy:Math.sin(a)*v-12,t:0,T:.35+Math.random()*.25,b:boja});}
  }
  function napredak(){ // колики део посла у нивоу је обављен; по томе се појављују звездице
    var d=N.d;
    if(d.cilj==='komadi')return(N.predato+(I.nosi?.5:0))/d.komadi;
    return N.ukupno?N.skupljeno/N.ukupno:0;
  }

  // Лик: иде у смеру у ком је кренуо док може. Жељени смер (N.zeli) се памти и изведе на првој раскрсници на којој је то могуће.
  function brzinaLika(){return HOD*(N.munjaT>0?1.75:1);}
  function strasno(L,s){ // да ли би лик, кад закорачи у смеру s, налетео на уљеза који тамо управо стиже
    var st=N.d.strah===undefined?STRAH:N.d.strah,k1=L.c+SM[s].dx,r1=L.r+SM[s].dy,D1,D0,T,ima=false,juri=false;
    if(st<=0||N.moc>0||N.ips>0||L.trep>0||N.zn[r1][k1]==='k'||N.mastNa[r1*KOL+k1])return false;
    D1=daljine(k1,r1,UL);D0=daljine(L.c,L.r,UL);T=1/brzinaLika();
    N.uljezi.forEach(function(U){
      var izlazi=U.st==='izlazi'&&!U.poznat,a,b,d1,d0;
      if(U.st!=='ide'&&!izlazi)return;
      a=U.c+U.r*KOL;d1=D1[a]<0?500:D1[a];d0=D0[a]<0?500:D0[a];
      if(U.sm&&U.p>0){b=a+SM[U.sm].dx+SM[U.sm].dy*KOL;d1=Math.min(d1+U.p,(D1[b]<0?500:D1[b])+1-U.p);d0=Math.min(d0+U.p,(D0[b]<0?500:D0[b])+1-U.p);}
      if(d0<d1){if(d0<JURI&&!izlazi&&N.zn[L.r][L.c]!=='k')juri=true;return;} // тај је лику за леђима, а не пред њим (на клупи му не може ништа)
      if(d1-DODIR<brzinaUljeza({st:'ide',v:U.v,put:U.put})*Math.max(0,T+st-(izlazi?IZLAZ-U.t:Math.max(0,U.ceka))))ima=true; // онај који се тек извлачи из пукотине креће кад се извуче
    });
    return ima&&!juri;
  }
  function stani(L,s){if(!L.stao&&L===I&&N.t-(L.tupT||-9)>1.5){L.tupT=N.t;Igre.zvuk('tup');}if(L.strah<=0)L.strahT=0;L.sm=null;L.stao=s;L.strah=.3;} // стао је пред уљезом: кренуће сам чим пут буде слободан
  function korakLika(L,dt){
    var zeli=N.zeli,v=brzinaLika()*dt,s,ost,n=0;
    if(L.ogledalo&&zeli)zeli=zeli==='levo'?'desno':zeli==='desno'?'levo':zeli;
    if(zeli&&L.sm&&zeli!==L.sm){
      if(zeli===SM[L.sm].nazad){if(L.p>0)okreni(L);else L.sm=moze(L.c,L.r,zeli,L)?zeli:null;}
      else if(L.p<=KASNO&&moze(L.c,L.r,zeli,L)){L.zx+=SM[L.sm].dx*L.p*C;L.zy+=SM[L.sm].dy*L.p*C;L.p=0;L.sm=zeli;} // скретање у последњи час: ћошак се мало пресече
    }
    if(!L.sm){
      s=zeli&&moze(L.c,L.r,zeli,L)?zeli:L.stao&&moze(L.c,L.r,L.stao,L)?L.stao:null;
      if(s){if(strasno(L,s))stani(L,s);else{L.sm=s;L.stao=null;}}
    }
    while(v>1e-9&&L.sm&&n++<6){
      ost=1-L.p;
      if(v<ost){L.p+=v;v=0;}
      else{v-=ost;s=SM[L.sm];L.c+=s.dx;L.r+=s.dy;L.p=0;
        naPolju(L);
        if(N.stanje!=='tece'){L.sm=null;break;}
        if(N.zn[L.r][L.c]==='k'){L.sm=null;N.zeli=null;L.stao=null;break;} // на клупи се стане и сачека: даље се иде тек кад се поново покаже смер
        if(zeli&&zeli!==L.sm&&moze(L.c,L.r,zeli,L))L.sm=zeli;
        else if(!moze(L.c,L.r,L.sm,L))L.sm=null;
        if(L.sm&&strasno(L,L.sm))stani(L,L.sm);}
    }
    if(L.sm){L.gleda=L.sm;if(L.sm==='levo')L.smer=-1;else if(L.sm==='desno')L.smer=1;L.mir=0;L.hod+=brzinaLika()*dt*.85;}
    else L.mir+=dt;
    s=Math.exp(-dt*16);L.zx*=s;L.zy*=s;
    if(L.trep>0)L.trep-=dt;
  }
  function uzmiPerlu(k,r){
    N.perle[r][k]=-1;N.skupljeno++;poeni+=10;slojStar=true;
    Igre.zvuk(N.zvukP++%2?'perla2':'perla');
    N.cestice.push({x:xP(k),y:yP(r),prsten:true,t:0,T:.25});
    crtajPoene();
    if(!N.d.cilj&&N.skupljeno>=N.ukupno)gotovo();
  }
  function uzmiZvezdu(k,r){N.zv.uzeto++;poeni+=100;Igre.zvuk('zvezda');natpis(k,r-.55,'+100',.9);prsni(k,r,'#ffcc33',8);crtajPoene();}
  function naPolju(L){ // лик је стигао на средину поља: узима оно што је ту
    var k=L.c,r=L.r,d=N.d,z=N.zv,i,g,s;
    if(N.perle[r][k]>=0)uzmiPerlu(k,r);
    if(z.akt&&z.akt.c===k&&z.akt.r===r){z.akt=null;uzmiZvezdu(k,r);}
    for(i=0;i<N.zvS.length;i++){s=N.zvS[i];if(s.ima&&s.c===k&&s.r===r){s.ima=false;uzmiZvezdu(k,r);}}
    for(i=0;i<N.gutaci.length;i++){g=N.gutaci[i];if(g.st==='spava'&&g.c===k&&g.r===r)probudi(g);}
    for(i=0;i<N.stvari.length;i++){
      s=N.stvari[i];if(!s.ima||s.c!==k||s.r!==r)continue;
      if(s.sta==='ips'){if(N.ips<3){s.ima=false;N.ips++;Igre.zvuk('zvezda');}}
      else if(s.sta==='truba'){s.ima=false;zatrubi(k,r);}
      else if(s.sta==='komad'){if(!L.nosi){s.ima=false;L.nosi='tacna';L.nosiV=s.v||0;Igre.zvuk('hop');}}
      else if(s.sta==='zuc'){if(N.zuc<=0)Igre.zvuk('topi');N.zuc=d.zuc;s.t=0;}
    }
    N.stvari=N.stvari.filter(function(q){return q.ima;});
    if(N.izvidjac&&N.izvidjac.c===k&&N.izvidjac.r===r&&L.nosi){ // комадић је стигао до Извиђача
      L.nosi=null;N.predato++;N.izvidjac.t=0;poeni+=300;Igre.zvuk('predaja');natpis(k,r-.6,'+300',1);crtajPoene();
      if(N.predato>=d.komadi)gotovo();
    }
  }

  // Гутач: кад га лик пробуди, иде уз њега и гута уљезе које лик дотакне. Уљези за то време беже.
  function probudi(g){
    var st=N.pratilac&&N.pratilac.g;
    if(st&&st!==g){st.st='odlazi';st.t=0;st.x=N.pratilac.x;st.y=N.pratilac.y;}
    g.st='budan';g.t=0;
    N.pratilac={g:g,x:g.c,y:g.r,skok:null};N.trag=[{x:g.c,y:g.r}];
    N.moc=N.mocT=Math.max(4,(N.d.moc||MOC)-(krug-1)*.5);N.niz=0;
    N.uljezi.forEach(function(U){if(U.st==='ide'){U.st='bezi';U.ceka=0;if(U.sm&&U.p>0&&!U.put)okreni(U);}});
    Igre.zvuk('budi');
  }
  function krajMoci(){
    var p=N.pratilac;N.moc=0;
    N.uljezi.forEach(function(U){if(U.st==='bezi')U.st='ide';});
    if(p){p.g.st='odlazi';p.g.t=0;p.g.x=p.x;p.g.y=p.y;N.pratilac=null;}
  }
  function vodiPratioca(dt){ // Гутач иде за ликом, мало иза њега, истим путем
    var p=N.pratilac,tr=N.trag,x=ax(I),y=ay(I),a={x:x,y:y},b,i,d,ost=.85;
    b=tr[tr.length-1];
    if(Math.abs(x-b.x)+Math.abs(y-b.y)>.08){tr.push({x:x,y:y});if(tr.length>70)tr.shift();}
    for(i=tr.length-1;i>=0;i--){
      b=tr[i];d=Math.abs(a.x-b.x)+Math.abs(a.y-b.y);
      if(d>=ost&&d>0){a={x:a.x+(b.x-a.x)*ost/d,y:a.y+(b.y-a.y)*ost/d};break;}
      ost-=d;a=b;
    }
    d=Math.min(1,dt*14);p.x+=(a.x-p.x)*d;p.y+=(a.y-p.y)*d;
    if(p.skok){p.skok.t+=dt;if(p.skok.t>.45)p.skok=null;}
  }
  function progutaj(U,kako){ // kako: 'truba' кад су то Гутачи које је позвао Трубач; иначе Гутач који иде уз лика
    var x=ax(U),y=ay(U),p;
    U.st='gut';U.t=0;U.gx=x;U.gy=y;U.sm=null;U.p=0;U.c=Math.round(x);U.r=Math.round(y);U.sam=kako==='truba'||!N.pratilac; // sam: Гутач се појави баш ту
    if(kako==='truba')p=100;
    else{N.niz++;p=100*Math.pow(2,Math.min(4,N.niz));Igre.zvuk('mnjam');N.zastoj=.18;if(N.pratilac)N.pratilac.skok={x:x,y:y,t:0};}
    poeni+=p;natpis(x,y-.6,'+'+p,.9);
    if(N.d.album&&!N.album[U.v]){ // Памтиша први пут види ову врсту уљеза: слика иде у албум
      N.album[U.v]=true;N.albumT=0;poeni+=200;Igre.zvuk('par');
      natpis(x,y<1.3?y+.95:y-1.15,N.album[0]&&N.album[1]&&N.album[2]?'Албум је пун!':'Слика за албум!',1.6);}
    if(N.d.komadi&&kako!=='truba')N.stvari.push({sta:'komad',c:U.c,r:U.r,ima:true,t:0,f:U.f,v:U.v}); // иза прогутаног уљеза остане комадић
    crtajPoene();
  }
  function obelezi(U){ // Ипсилонка се залепила: уљез стане, па га Гутачи однесу
    U.gx=ax(U);U.gy=ay(U);U.st='obel';U.t=0;poeni+=100;natpis(U.gx,U.gy-.6,'+100',.9);Igre.zvuk('nalepi');crtajPoene();
  }
  function zatrubi(k,r){ // Трубач позове Гутаче: прогутају све уљезе који су у лавиринту, а нови после стижу један по један
    var n=0;
    Igre.zvuk('truba');N.trubaT=0;N.trubaX=k;N.trubaY=r;
    N.uljezi.forEach(function(U){if(U.st==='ide'||U.st==='bezi'||U.st==='izlazi'){progutaj(U,'truba');U.red=n++*(N.d.razmak||2.5);}});
    N.zastoj=.3;
  }

  // Уљези. На свакој раскрсници бирају куда ће: луталица насумице, јурач најкраћим путем ка лику, а заседа ка месту мало испред лика.
  function brzinaUljeza(U){
    var d=N.d,v;
    if(U.st==='bezi')return BEZI;
    v=Math.min(HOD*.95,(U.put?d.strazaV||1.5:BRZ[U.v])*(d.brz||1)*brzina());
    if(d.vatra&&N.vatF===2)v*=d.vatra[3]||1.9; // кад Тирова ватра букне
    return v;
  }
  function izborU(U){
    var ops=[],i,s,nazad=U.sm?SM[U.sm].nazad:null,D,naj,k,r,n,gr;
    if(U.put){n=U.put[(U.pi+1)%U.put.length];U.sm=n[0]>U.c?'desno':n[0]<U.c?'levo':n[1]>U.r?'dole':'gore';return;}
    for(i=0;i<4;i++){s=REDOM[i];if(s!==nazad&&moze(U.c,U.r,s,U))ops.push(s);}
    if(!ops.length){U.sm=nazad&&moze(U.c,U.r,nazad,U)?nazad:null;return;}
    if(ops.length===1){U.sm=ops[0];return;}
    if(U.st==='bezi'){ // бежи: тамо одакле је лик најдаље
      D=daljine(I.c,I.r,UL);naj=-1e9;
      ops.forEach(function(s){var q=D[U.c+SM[s].dx+(U.r+SM[s].dy)*KOL]+Math.random()*.6;if(q>naj){naj=q;U.sm=s;}});return;}
    gr=N.d.greska===undefined?.18:N.d.greska;
    if(U.v===0||!(N.lov||N.vatF===2)||Math.random()<gr||N.zn[I.r][I.c]==='k'){ // лута: често настави право, иначе скрене насумице. Лута и док је лик на клупи, јер тамо не може по њега.
      U.sm=(U.sm&&ops.indexOf(U.sm)>=0&&Math.random()<.4)?U.sm:ops[Math.floor(Math.random()*ops.length)];return;}
    k=I.c;r=I.r;
    if(U.v===2){ // заседа: циља три поља испред лика
      s=I.gleda;for(i=0;i<3&&moze(k,r,s,null);i++){k+=SM[s].dx;r+=SM[s].dy;}
      if(k===U.c&&r===U.r){k=I.c;r=I.r;}}
    D=daljine(k,r,UL);naj=1e9;
    ops.forEach(function(s){var q=D[U.c+SM[s].dx+(U.r+SM[s].dy)*KOL];if(q<0)q=500;q+=Math.random()*.4;if(q<naj){naj=q;U.sm=s;}});
  }
  function izadji(U){ // нов уљез стиже кроз пукотину, и то ону која је од лика најдаља; стражар се враћа на свој пут
    var D=daljine(I.c,I.r,null),naj=-1,p=null;
    if(U.put){U.pi=U.pi0;U.c=U.c0;U.r=U.r0;naj=D[U.c+U.r*KOL];}
    else{
      N.pukotine.forEach(function(q){var d=D[q.c+q.r*KOL];if(d>naj){naj=d;p=q;}});
      if(p){U.c=p.c;U.r=p.r;}else{U.c=U.c0;U.r=U.r0;naj=D[U.c+U.r*KOL];}}
    if(naj>=0&&naj<3){U.t=.6;return;} // лик је баш ту: уљез још чека
    if(p)p.t=0;
    U.izP=!!p;U.sm=null;U.p=0;U.st='izlazi';U.t=0;U.poznat=!!(N.d.album&&N.album[U.v]);
  }
  function korakUljeza(U,dt){
    var v,ost,s,n=0;
    U.ugao+=dt*(U.st==='bezi'?4:1.4);
    if(U.st==='otisao')return;
    if(U.st==='nema'){U.t-=dt;if(U.t<=0)izadji(U);return;}
    if(U.st==='izlazi'){U.t+=dt;
      if(U.poznat){if(U.t>=IZLAZ*.6){U.st='gut';U.t=0;U.gx=U.c;U.gy=U.r;U.kraj=true;U.sam=true;Igre.zvuk('mnjam');natpis(U.c,U.r+.75,'Препознат!',1.4);}} // уљеза из албума стража препозна чим се појави
      else if(U.t>=IZLAZ){U.st=N.moc>0?'bezi':'ide';U.t=0;}
      return;}
    if(U.st==='gut'){U.t+=dt;if(U.t>=.7){if(U.kraj)U.st='otisao';else{U.st='nema';U.t=(N.d.povratak||POVRATAK)+U.red;U.red=0;}}return;}
    if(U.st==='obel'){U.t+=dt;if(U.t>=1.5){U.st='nema';U.t=N.d.povratak||POVRATAK;}return;}
    if(U.ceka>0){U.ceka-=dt;return;}
    if(!U.sm)izborU(U);
    v=brzinaUljeza(U)*dt;
    while(v>1e-9&&U.sm&&n++<6){
      ost=1-U.p;
      if(v<ost){U.p+=v;v=0;}
      else{v-=ost;s=U.sm;U.c+=SM[s].dx;U.r+=SM[s].dy;U.p=0;if(U.put)U.pi=(U.pi+1)%U.put.length;izborU(U);
        if(U.sm!==s&&U.st==='ide'){U.ceka=N.d.osvrt===undefined?OSVRT:N.d.osvrt;break;}} // скреће: прво се осврне
    }
  }
  function dodiri(){ // ко је кога дотакао
    var p=N.pratilac;
    N.uljezi.forEach(function(U){
      if(U.st!=='ide'&&U.st!=='bezi')return;
      var x=ax(U),y=ay(U),i,L,dx,dy,sv=junaci();
      if(p&&N.moc>0){dx=x-p.x;dy=y-p.y;if(dx*dx+dy*dy<.5*.5){progutaj(U);return;}} // и Гутач сам прогута кога стигне
      for(i=0;i<sv.length;i++){
        L=sv[i];dx=x-ax(L);dy=y-ay(L);
        if(dx*dx+dy*dy>DODIR*DODIR)continue;
        if(N.moc>0)progutaj(U);
        else if(N.ips>0){N.ips--;obelezi(U);}
        else if(L.trep<=0)udaren(L);
        return;
      }
    });
  }
  function udaren(L){
    if(N.stanje!=='tece')return;
    N.stanje='udar';N.st=0;N.zeli=null;L.st='jao';Igre.zvuk('jao');
    if(L.nosi){N.stvari.push({sta:'komad',c:Math.round(ax(L)),r:Math.round(ay(L)),ima:true,t:0,f:0,v:L.nosiV||0});L.nosi=null;} // комадић остане тамо где је лик стао
  }
  function vratiNaPocetak(){ // после ударца: лик и уљези се враћају тамо одакле су кренули, а перле остају како су биле
    junaci().forEach(function(L){L.c=L.c0;L.r=L.r0;L.sm=null;L.p=0;L.st='ide';L.gleda='dole';L.trep=1.6;L.zx=L.zy=0;L.mir=9;L.stao=null;L.strah=0;});
    N.uljezi.forEach(function(U){if(U.st==='ide'||U.st==='bezi'){U.c=U.c0;U.r=U.r0;U.sm=null;U.p=0;U.st='ide';U.pi=U.pi0;U.ceka=0;}});
    if(N.moc>0||N.pratilac)krajMoci();
    N.munjaT=0;N.munja=1;N.vatF=0;N.vatT=0;N.lov=false;N.lovT=0;N.zeli=null;
    N.stanje='spremi';N.st=0;
  }
  function gotovo(){
    if(N.stanje==='gotovo')return;
    N.stanje='gotovo';N.st=0;N.zeli=null;
    junaci().forEach(function(L){if(L.st!=='grli')L.st='slavi';});
    N.uljezi.forEach(function(U){if(U.st==='ide'||U.st==='bezi'||U.st==='izlazi'){U.gx=ax(U);U.gy=ay(U);U.st='puf';U.t=0;}});
    Igre.zvuk('par');
  }
  function susret(){ // Загрљај: Плавка и Мрачко су се срели кад су на истом пољу или на два суседна између којих нема зида
    var a=I,b=N.par,dx=ax(a)-ax(b),dy=ay(a)-ay(b),ca=Math.round(ax(a)),ra=Math.round(ay(a)),cb=Math.round(ax(b)),rb=Math.round(ay(b)),levi;
    if(Math.abs(dx)+Math.abs(dy)>1.02)return;
    if(ca!==cb||ra!==rb){
      if(Math.abs(ca-cb)+Math.abs(ra-rb)!==1)return;
      if(!(N.otv[ra][ca]&SM[cb>ca?'desno':cb<ca?'levo':rb>ra?'dole':'gore'].b))return;}
    levi=dx<0||(dx===0&&a.lik==='plavka')?a:b;
    N.grli={x:(xP(ax(a))+xP(ax(b)))/2,y:(yP(ay(a))+yP(ay(b)))/2,levi:levi};
    a.st=b.st='grli';a.smer=levi===a?1:-1;b.smer=-a.smer;
    gotovo();
  }
  function novaZvezda(){ // звездица се појави на једном од означених места: не баш пред ликом, али ни предалеко, и чека само кратко
    var D=daljine(I.c,I.r,null),naj=1e9,ko=-1;
    N.zvMesta.forEach(function(q,i){var d=D[q.c+q.r*KOL];if(d<0)return;d=Math.abs(d-9)+(d<4?20:0);if(d<naj){naj=d;ko=i;}});
    if(ko<0)return;
    N.zv.akt={c:N.zvMesta[ko].c,r:N.zvMesta[ko].r,t:0};N.zv.bilo++;N.zvMesta.splice(ko,1);
    Igre.zvuk('zvezdaTu');
  }
  function kapljice(dt){ // масне капљице: жуч их топи, па се врате. Не враћају се на некога ко је на њима, ни док је лик у делу који затварају.
    var reg=N.regija,rl=reg[I.c+I.r*KOL],sv=junaci().concat(N.uljezi);
    N.masti.forEach(function(m){
      var topi=N.zuc>0,i,A,dx,dy;
      if(!topi&&rl>=0&&rl!==N.glavna)REDOM.forEach(function(s){
        var k2=m.c+SM[s].dx,r2=m.r+SM[s].dy;
        if((N.otv[m.r][m.c]&SM[s].b)&&reg[k2+r2*KOL]===rl)topi=true;});
      for(i=0;i<sv.length&&!topi;i++){
        A=sv[i];if(A.uljez&&A.st!=='ide'&&A.st!=='bezi')continue;
        dx=Math.abs(ax(A)-m.c);dy=Math.abs(ay(A)-m.r);
        if(dx+dy<.99)topi=true;}
      m.k=stegni(m.k+(topi?-dt*2.5:dt*1.4),0,1);
    });
  }
  function posebno(dt){ // оно што није у сваком нивоу
    var d=N.d,z=N.zv,D,bl;
    if(z.akt){z.akt.t+=dt;if(z.akt.t>=ZVEZDA)z.akt=null;}
    else if(z.bilo<3&&N.zvMesta.length&&napredak()>=(z.bilo+1)/4)novaZvezda();
    if(d.vatra){ // Тирова ватра: мирна, па затрепери, па букне
      N.vatT+=dt;
      if(N.vatF===0&&N.vatT>=d.vatra[0]){N.vatF=1;N.vatT=0;Igre.zvuk('uzbuna');}
      else if(N.vatF===1&&N.vatT>=d.vatra[1]){N.vatF=2;N.vatT=0;Igre.zvuk('vatra');}
      else if(N.vatF===2&&N.vatT>=d.vatra[2]){N.vatF=0;N.vatT=0;}
    }
    if(d.zuc){if(N.zuc>0)N.zuc-=dt;kapljice(dt);}
    if(d.uzbuna){ // Адреналин: [колико секунди траје залет, колико се после одмара, на колико корака од лика уљез изазове узбуну]
      if(N.munjaT>0)N.munjaT-=dt;
      else if(N.munja<1)N.munja=Math.min(1,N.munja+dt/d.uzbuna[1]);
      else{
        D=daljine(I.c,I.r,null);bl=false;
        N.uljezi.forEach(function(U){var q;if(U.st!=='ide')return;q=D[U.c+U.r*KOL];if(q>=0&&q<=d.uzbuna[2])bl=true;});
        if(bl){N.munjaT=d.uzbuna[0];N.munja=0;Igre.zvuk('munja');natpis(ax(I),ay(I)-.95,'Адреналин!',1);}
      }
    }
    if(d.masina){ // машина Обележивача: с времена на време направи нову Ипсилонку
      N.masT+=dt;
      if(N.masT>=d.masina){N.masT=0;
        N.stvari.forEach(function(s){
          if(s.sta!=='masina'||N.stvari.some(function(q){return q.sta==='ips'&&q.c===s.c&&q.r===s.r;}))return;
          s.t=0;
          if(I.c===s.c&&I.r===s.r&&I.p<.05&&N.ips<3){N.ips++;Igre.zvuk('zvezda');}
          else N.stvari.push({sta:'ips',c:s.c,r:s.r,ima:true,t:0,f:s.f});});}
    }
  }
  function animacije(dt){ // оно што се помера и док се не игра
    var i,g,n;
    for(i=N.natpisi.length-1;i>=0;i--){n=N.natpisi[i];n.t+=dt;if(n.t>=n.T)N.natpisi.splice(i,1);}
    for(i=N.cestice.length-1;i>=0;i--){n=N.cestice[i];n.t+=dt;if(!n.prsten){n.x+=n.vx*dt;n.y+=n.vy*dt;n.vy+=90*dt;}if(n.t>=n.T)N.cestice.splice(i,1);}
    N.stvari.forEach(function(s){s.t+=dt;});
    junaci().forEach(function(L){if(L.udar){L.udar.t+=dt;if(L.udar.t>.16)L.udar=null;}if(L.strah>0){L.strah-=dt;L.strahT+=dt;}});
    N.pukotine.forEach(function(p){p.t+=dt;});
    if(N.izvidjac)N.izvidjac.t+=dt;
    N.albumT+=dt;if(N.trubaT!==undefined)N.trubaT+=dt;
    N.vat+=((N.vatF===2?1:N.vatF===1?.4:0)-N.vat)*Math.min(1,dt*6);
    for(i=0;i<N.gutaci.length;i++){
      g=N.gutaci[i];g.t+=dt;
      if(g.st==='odlazi'&&g.t>=.8){g.st=N.d.vraca?'vraca':'nema';g.t=0;}
      else if(g.st==='vraca'&&g.t>=N.d.vraca&&!(I.c===g.c&&I.r===g.r)){g.st='spava';g.t=0;} // Гутач се вратио на своје место и опет спава
    }
  }
  function korak(dt){
    var d=N.d,lv;
    N.t+=dt;animacije(dt);
    if(faza!=='igra')return;
    if(N.stanje==='spremi'){N.st+=dt;if(N.st>=.4&&N.zeli)N.stanje='tece';return;} // све стоји док играч не покаже куда ће
    if(N.stanje==='udar'){N.st+=dt;
      if(N.st>=1.1){srca--;crtajStanje();if(srca<=0)krajIgre();else vratiNaPocetak();}
      return;}
    if(N.stanje==='gotovo'){N.st+=dt;N.uljezi.forEach(function(U){if(U.st==='puf')U.t+=dt;});if(N.st>=(d.dvoje?1.9:1.25))vrh();return;}
    if(N.zastoj>0){N.zastoj-=dt;return;}
    lv=d.lov||LOV;N.lovT+=dt;
    if(N.lovT>=(N.lov?lv[0]:lv[1])){N.lov=!N.lov;N.lovT=0;}
    posebno(dt);
    junaci().forEach(function(L){if(N.stanje==='tece')korakLika(L,dt);});
    if(N.stanje!=='tece')return;
    if(N.par){susret();if(N.stanje!=='tece')return;}
    if(N.pratilac)vodiPratioca(dt);
    N.uljezi.forEach(function(U){korakUljeza(U,dt);});
    dodiri();
    if(N.moc>0){N.moc-=dt;if(N.moc<=0)krajMoci();}
  }

  /* ---------- цртање ---------- */
  var FONT='"Shantell Sans","Golos Text",sans-serif';
  // Боје нивоа: позадина око лавиринта (горе и доле), две нијансе плоча на поду, зид, његова ивица и одсјај на њему.
  var BOJE={
    roze:{oko:['#ffe6da','#f4b7a6'],pod:['#fff8f1','#ffeee4'],zid:'#ee8598',ivica:'#7a2138',sjaj:'#ffd3da'},
    breskva:{oko:['#ffeace','#f3c08f'],pod:['#fffbf2','#fff2df'],zid:'#f0a35e',ivica:'#7a3d10',sjaj:'#ffe0b8'},
    plavo:{oko:['#e2ecff','#b3c5f1'],pod:['#fafcff','#edf2ff'],zid:'#8198e2',ivica:'#252f6b',sjaj:'#d2dcff'},
    zeleno:{oko:['#eff6d0','#c6dc8e'],pod:['#fdfff4','#f3f9de'],zid:'#9dc555',ivica:'#3a5a12',sjaj:'#e0f0b8'},
    ljubicasto:{oko:['#f1e5ff','#ceb3ee'],pod:['#fdf9ff','#f4ebff'],zid:'#b78ee6',ivica:'#4a2a7a',sjaj:'#e6d3ff'},
    zuto:{oko:['#fff3c4','#f0d27a'],pod:['#fffdf2','#fff6d8'],zid:'#e8b93c',ivica:'#74520a',sjaj:'#fff0b0'},
    vatra:{oko:['#ffe4c6','#f2a97a'],pod:['#fff9ef','#ffeedc'],zid:'#f08152',ivica:'#7a2a10',sjaj:'#ffceb0'},
    tirkiz:{oko:['#dcf5f1','#a3dcd3'],pod:['#f8fffd','#e8f8f4'],zid:'#5fbfb0',ivica:'#14564d',sjaj:'#c4eee7'},
    crveno:{oko:['#ffe0e5','#f2a5b3'],pod:['#fff8f8','#ffeaed'],zid:'#e9657f',ivica:'#74142e',sjaj:'#ffc6d0'}
  };
  var PERLE=[['жута','#ffcc33','#9a6200'],['зелена','#5cc46c','#1f6b2e'],['плава','#4aa3ee','#1c4f86'],['љубичаста','#b47be0','#5a2a8a']]; // перле: име боје, боја и ивица
  var ULJ=[['#86c94a','#2f5a14'],['#ff9a3d','#a3470a'],['#c58bf0','#63309a']],UPLASEN=['#c3d6ff','#4a63b8']; // уљези: луталица, јурач и заседа; и сви док беже од Гутача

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
  function perla(g,b,x,y,s){ // перла: свака боја има и свој облик
    var p=PERLE[b],r=6.2*s,i,n,a;
    g.fillStyle=p[1];g.strokeStyle=p[2];g.lineWidth=1.2;g.lineJoin='round';
    if(b===0)krug2(g,x,y,r);
    else if(b===1)zaobljen(g,x-r*.9,y-r*.9,r*1.8,r*1.8,r*.35);
    else{n=b===2?4:6;g.beginPath();for(i=0;i<n;i++){a=i*Math.PI*2/n-(b===2?Math.PI/2:0);g[i?'lineTo':'moveTo'](x+Math.cos(a)*r*1.14,y+Math.sin(a)*r*1.14);}g.closePath();}
    g.fill();g.stroke();
    g.fillStyle='rgba(255,255,255,.75)';krug2(g,x-r*.3,y-r*.34,r*.26);g.fill();
    g.fillStyle=p[2];krug2(g,x,y,r*.17);g.fill(); // рупица за конац
  }
  function ipsilonka(g,x,y,s){ // Ипсилонка: налепница у облику слова Y
    g.save();g.translate(x,y);g.scale(s,s);g.lineCap='round';g.lineJoin='round';
    [['#171c44',6.4],['#fff',4.4],['#2d9fd8',2.3]].forEach(function(q){g.strokeStyle=q[0];g.lineWidth=q[1];g.beginPath();g.moveTo(-5.5,-6.5);g.lineTo(0,-.5);g.lineTo(5.5,-6.5);g.moveTo(0,-.5);g.lineTo(0,6.5);g.stroke();});
    g.restore();
  }
  function masina(g,x,y,k){ // машина Обележивача; k: колико је следећа Ипсилонка близу (лампице)
    g.lineJoin='round';g.fillStyle='#8d7bd0';g.strokeStyle='#2a2248';g.lineWidth=1.3;zaobljen(g,x-12,y-2,24,14,3);g.fill();g.stroke();
    g.fillStyle='#2a2248';zaobljen(g,x-7,y-4.8,14,4.2,1.5);g.fill();
    for(var i=0;i<3;i++){g.fillStyle=k*3>i+.5?'#ffcc33':'#5c4f96';krug2(g,x-6+i*6,y+6,1.8);g.fill();}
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
  function plamen(g,x,y,s,t){ // пламен Тирове ватре
    var v=Math.sin(t*11)*1.2;
    g.save();g.translate(x,y);g.scale(s,s);g.lineJoin='round';
    g.fillStyle='#ff8a1e';g.strokeStyle='#8a2f00';g.lineWidth=1.2;
    g.beginPath();g.moveTo(0,-9.5-v);g.bezierCurveTo(6.5,-3,8,2,5,6.2);g.quadraticCurveTo(0,10,-5,6.2);g.bezierCurveTo(-8,2,-4.6,-1,-3.4,-4.6);g.quadraticCurveTo(-1.2,-2.6,0,-9.5-v);g.closePath();g.fill();g.stroke();
    g.fillStyle='#ffe27a';g.beginPath();g.ellipse(0,3.3,2.4,3.6+v*.3,0,0,7);g.fill();
    g.restore();
  }
  function komadic(g,x,y,v,s){ // комадић који остане иза прогутаног уљеза
    var b=ULJ[v||0];
    g.save();g.translate(x,y);g.scale(s,s);g.lineJoin='round';
    g.fillStyle='rgba(255,255,255,.55)';krug2(g,0,0,9.5);g.fill();
    g.fillStyle=b[0];g.strokeStyle=b[1];g.lineWidth=1.3;g.beginPath();g.moveTo(-5.5,3.6);g.lineTo(-1.6,-6);g.lineTo(1.4,-1.6);g.lineTo(5.6,-3.4);g.lineTo(4.2,4.6);g.closePath();g.fill();g.stroke();
    g.restore();
  }
  function tacna(g,x,y,v){ // тацна Извиђача са комадићем уљеза
    g.lineJoin='round';g.fillStyle='#dfe6f5';g.strokeStyle='#4d5a8c';g.lineWidth=1.2;elipsa(g,x,y+3,10,3.3);g.fill();g.stroke();
    var b=ULJ[v||0];g.fillStyle=b[0];g.strokeStyle=b[1];g.lineWidth=1.1;g.beginPath();g.moveTo(x-4.4,y+2.6);g.lineTo(x-1.2,y-5);g.lineTo(x+1.2,y-1.6);g.lineTo(x+4.4,y-3);g.lineTo(x+3.6,y+2.8);g.closePath();g.fill();g.stroke();
  }
  function zvezdica(g,x,y,t,f){
    var r=7.4+Math.sin(t*4+f)*.8;
    g.fillStyle='rgba(255,236,150,.5)';krug2(g,x,y,r+3.6);g.fill();
    g.fillStyle='#ffcc33';g.strokeStyle='#9a6200';g.lineWidth=1.3;g.lineJoin='round';zvezda(g,x,y,r,Math.sin(t*1.7+f)*.22);g.fill();g.stroke();
    g.fillStyle='#fff6cf';zvezda(g,x-.6,y-.8,r*.36,0);g.fill();
  }
  function kap(g,x,y,k,t){ // масна капљица: затвара пролаз док је жуч не растопи
    var r=13.5*(.35+.65*k);
    g.save();g.translate(x,y);g.globalAlpha=Math.min(1,k*1.6);g.lineJoin='round';
    g.fillStyle='rgba(120,80,0,.16)';elipsa(g,0,r*.78,r*.85,r*.22);g.fill();
    g.beginPath();for(var i=0;i<=20;i++){var a=i*Math.PI/10,q=r*(1+.05*Math.sin(a*3+t*2));g[i?'lineTo':'moveTo'](Math.cos(a)*q,Math.sin(a)*q*.92);}g.closePath();
    g.fillStyle='#ffd84a';g.strokeStyle='#a56a00';g.lineWidth=1.4;g.fill();g.stroke();
    g.fillStyle='rgba(255,255,255,.75)';elipsa(g,-r*.34,-r*.36,r*.24,r*.15);g.fill();
    g.fillStyle='rgba(255,246,190,.9)';krug2(g,r*.3,r*.26,r*.13);g.fill();
    g.restore();
  }
  function plocaZuci(g,x,y,t,k){ // плоча која зове жуч; k: колико жуч још траје (0: не тече)
    g.lineJoin='round';
    g.fillStyle=k>0?'#8fd14a':'#bfe68a';g.strokeStyle='#3a6a12';g.lineWidth=1.4;zaobljen(g,x-12.5,y-12.5+(k>0?1.2:0),25,25,7);g.fill();g.stroke();
    g.fillStyle='#fff';g.strokeStyle='#3a6a12';g.lineWidth=1.2;g.beginPath();g.moveTo(x,y-7.5);g.bezierCurveTo(x+6.5,y,x+5.5,y+6.5,x,y+6.5);g.bezierCurveTo(x-5.5,y+6.5,x-6.5,y,x,y-7.5);g.closePath();g.fill();g.stroke(); // кап жучи
    if(k>0){g.lineCap='butt';g.lineWidth=3;g.strokeStyle='rgba(58,106,18,.25)';krug2(g,x,y,17);g.stroke();
      g.strokeStyle=k<.3&&Math.floor(t*8)%2?'#e0455a':'#5aa81e';g.beginPath();g.arc(x,y,17,-Math.PI/2,-Math.PI/2+k*Math.PI*2);g.stroke();}
    else{g.strokeStyle='rgba(90,168,30,'+(.45+.35*Math.sin(t*4))+')';g.lineWidth=2;krug2(g,x,y,16.5+Math.sin(t*4)*1);g.stroke();}
  }
  function klupa(g,x,y,t,f){ // клупа на којој седе Становници Доњег града
    var S=[['#f2a14e','#8a4a10',5.2,8.4],['#6fb5ea','#1f5a8a',5.8,5.8],['#f39ab8','#8a2a50',4.4,4.6],['#b9bccb','#4a4d63',5,6.6]],i,q,b,sx,sy;
    g.lineJoin='round';g.lineCap='round';
    g.strokeStyle='#5a3a1c';g.lineWidth=2.2;g.beginPath();g.moveTo(x-10.5,y+10);g.lineTo(x-10.5,y+15);g.moveTo(x+10.5,y+10);g.lineTo(x+10.5,y+15);g.stroke();
    for(i=0;i<2;i++){q=S[(f+i*((f%3)+1))%4];b=Math.sin(t*2.3+f*1.3+i*2.1)*.7;sx=x+(i?7:-7);sy=y+8.2-q[3]+b;
      g.fillStyle=q[0];g.strokeStyle=q[1];g.lineWidth=1.3;elipsa(g,sx,sy,q[2],q[3]-b);g.fill();g.stroke();
      g.fillStyle='#171c44';krug2(g,sx-1.9,sy-q[3]*.25,.95);g.fill();krug2(g,sx+1.9,sy-q[3]*.25,.95);g.fill();
      g.strokeStyle='#171c44';g.lineWidth=.9;g.beginPath();g.arc(sx,sy-q[3]*.1,1.9,.2*Math.PI,.8*Math.PI);g.stroke();}
    g.fillStyle='#e0a964';g.strokeStyle='#5a3a1c';g.lineWidth=1.3;zaobljen(g,x-15,y+7,30,4.8,2.2);g.fill();g.stroke();
  }
  function telo(g,v,r,u,b){ // тело уљеза: свака врста има свој облик
    var i,a,d;
    g.save();g.rotate(u);g.lineJoin='round';g.fillStyle=b[0];g.strokeStyle=b[1];g.lineWidth=1.4;g.beginPath();
    if(v===0)for(i=0;i<18;i++){a=i*Math.PI/9;d=r*(i%2?1.16:.82);g[i?'lineTo':'moveTo'](Math.cos(a)*d,Math.sin(a)*d);}        // бодљикава лоптица
    else if(v===1)for(i=0;i<12;i++){a=i*Math.PI/6;d=r*(i%2?.74:1.3);g[i?'lineTo':'moveTo'](Math.cos(a)*d,Math.sin(a)*d);}    // шест дугих шиљака
    else for(i=0;i<=40;i++){a=i*Math.PI/20;d=r*(1+.17*Math.cos(a*5));g[i?'lineTo':'moveTo'](Math.cos(a)*d,Math.sin(a)*d);}   // пет меких режњева
    g.closePath();g.fill();g.stroke();g.restore();
  }
  function lice(g,r,sx,sy,uplasen){
    var e=r*.21;
    g.fillStyle='#fff';krug2(g,-r*.3,-r*.06,e);g.fill();krug2(g,r*.3,-r*.06,e);g.fill();
    g.fillStyle='#1d2b10';krug2(g,-r*.3+sx*e*.45,-r*.05+sy*e*.45,e*.5);g.fill();krug2(g,r*.3+sx*e*.45,-r*.05+sy*e*.45,e*.5);g.fill();
    g.strokeStyle='#1d2b10';g.lineWidth=1;g.lineCap='round';g.beginPath();
    if(uplasen){g.moveTo(-r*.52,-r*.3);g.lineTo(-r*.18,-r*.42);g.moveTo(r*.52,-r*.3);g.lineTo(r*.18,-r*.42);
      g.moveTo(-r*.3,r*.38);g.quadraticCurveTo(-r*.15,r*.24,0,r*.38);g.quadraticCurveTo(r*.15,r*.52,r*.3,r*.38);}
    else{g.moveTo(-r*.54,-r*.44);g.lineTo(-r*.14,-r*.3);g.moveTo(r*.54,-r*.44);g.lineTo(r*.14,-r*.3);
      g.moveTo(-r*.2,r*.42);g.quadraticCurveTo(0,r*.28,r*.2,r*.42);}
    g.stroke();
  }
  function gutac(g,x,y,r,t,st,sx){ // Гутач: велики, бео и мек. st: spava, budan или jede; sx: на коју страну гледа
    var i,a,q;
    g.save();g.translate(x,y);g.lineJoin='round';g.lineCap='round';
    g.beginPath();for(i=0;i<=16;i++){a=i*Math.PI/8;q=r+Math.sin(a*3+t*(st==='spava'?1.5:5))*r*.06;g[i?'lineTo':'moveTo'](Math.cos(a)*q,Math.sin(a)*q*(st==='spava'?.84+Math.sin(t*1.8)*.03:.94));}g.closePath();
    g.fillStyle='#fff';g.strokeStyle='#8f9ac8';g.lineWidth=1.5;g.fill();g.stroke();
    g.fillStyle='#e8455e';srce(g,0,r*.52,r*.15);g.fill(); // црвено срце, као на слици у атласу
    g.fillStyle='rgba(240,120,140,.45)';krug2(g,-r*.6,r*.02,r*.15);g.fill();krug2(g,r*.6,r*.02,r*.15);g.fill();
    g.strokeStyle='#171c44';g.fillStyle='#171c44';g.lineWidth=1.3;
    if(st==='spava'){[-1,1].forEach(function(z){g.beginPath();g.arc(z*r*.3,-r*.24,r*.14,.12*Math.PI,.88*Math.PI);g.stroke();});
      g.beginPath();g.arc(0,r*.06,r*.1,0,Math.PI);g.stroke();}
    else{krug2(g,-r*.3+sx*r*.1,-r*.24,r*.115);g.fill();krug2(g,r*.3+sx*r*.1,-r*.24,r*.115);g.fill();
      if(st==='jede'){g.beginPath();g.ellipse(sx*r*.1,r*.1,r*.32,r*.1+Math.abs(Math.sin(t*13))*r*.22,0,0,7);g.fill();}
      else{g.beginPath();g.arc(sx*r*.1,-r*.02,r*.24,.15*Math.PI,.85*Math.PI);g.stroke();}}
    g.restore();
  }

  function zidovi(){ // сви зидови лавиринта као дужи [x0,y0,x1,y1]; оне које иду једна за другом спојене су у једну
    var Z=[],r,k,od,ima;
    for(r=0;r<=RED;r++){od=-1;
      for(k=0;k<=KOL;k++){ima=k<KOL&&(r===0||r===RED||!(N.otv[r-1][k]&4));
        if(ima&&od<0)od=k;if(!ima&&od>=0){Z.push([X0+od*C,Y0+r*C,X0+k*C,Y0+r*C]);od=-1;}}}
    for(k=0;k<=KOL;k++){od=-1;
      for(r=0;r<=RED;r++){ima=r<RED&&(k===0||k===KOL||!(N.otv[r][k-1]&2));
        if(ima&&od<0)od=r;if(!ima&&od>=0){Z.push([X0+k*C,Y0+od*C,X0+k*C,Y0+r*C]);od=-1;}}}
    return Z;
  }
  function crtajPozadinu(){
    pozadina=document.createElement('canvas');pozadina.width=platno.width;pozadina.height=platno.height;
    var g=pozadina.getContext('2d'),d=N.d,b=BOJE[d.boje]||BOJE.roze,Z=zidovi(),r,k,i,gr,z;
    g.setTransform(raz,0,0,raz,0,0);
    gr=g.createLinearGradient(0,0,0,H);gr.addColorStop(0,b.oko[0]);gr.addColorStop(1,b.oko[1]);g.fillStyle=gr;g.fillRect(0,0,W,H);
    g.strokeStyle='rgba(255,255,255,.4)';g.lineWidth=2;g.lineCap='round'; // набори изнад лавиринта
    for(i=0;i<3;i++){g.beginPath();for(k=0;k<=W;k+=8)g[k?'lineTo':'moveTo'](k,7+i*13+Math.sin(k*.035+i*2.1)*3.2);g.stroke();}
    g.fillStyle=b.pod[1];zaobljen(g,X0-2,Y0-2,KOL*C+4,RED*C+4,8);g.fill();
    for(r=0;r<RED;r++)for(k=0;k<KOL;k++){ // под: плоча по плоча
      z=N.zn[r][k];
      g.fillStyle=z==='k'?'#fff0b0':z==='S'?'#dfeaff':b.pod[(k+r)%2];zaobljen(g,X0+k*C+3,Y0+r*C+3,C-6,C-6,8);g.fill();
      if(z==='k'){g.strokeStyle='rgba(170,120,20,.45)';g.lineWidth=1.2;g.stroke();}
      if(z==='h'){g.fillStyle='#f6a0b4';g.strokeStyle='#b8405e';g.lineWidth=1.3;g.lineJoin='round';srce(g,xP(k),yP(r)+1,9.5);g.fill();g.stroke();} // врата у средњој улици: ту се двоје срећу
    }
    N.uljezi.forEach(function(U){ // стаза којом шета стражар
      if(!U.put)return;
      g.strokeStyle=b.ivica;g.globalAlpha=.22;g.lineWidth=2.4;g.lineCap='round';g.setLineDash([1,7]);
      g.beginPath();U.put.forEach(function(q,n){g[n?'lineTo':'moveTo'](xP(q[0]),yP(q[1]));});g.closePath();g.stroke();
      g.setLineDash([]);g.globalAlpha=1;
    });
    function sve(dx,dy){g.beginPath();Z.forEach(function(q){g.moveTo(q[0]+dx,q[1]+dy);g.lineTo(q[2]+dx,q[3]+dy);});g.stroke();}
    g.lineCap='round';g.lineJoin='round';
    g.strokeStyle='rgba(90,30,40,.15)';g.lineWidth=8.6;sve(0,2.8);
    g.strokeStyle=b.ivica;g.lineWidth=8.6;sve(0,0);
    g.strokeStyle=b.zid;g.lineWidth=5.8;sve(0,0);
    g.strokeStyle=b.sjaj;g.lineWidth=1.5;sve(-.8,-1.2);
    N.pukotine.forEach(function(p){ // пукотина у зиду кроз коју улазе уљези
      var x=xP(p.c),y=Y0,P=[[-13,0],[-8.5,-5],[-4.5,-3],[0,-6.5],[4,-3.4],[8.5,-5.6],[13,0],[9,4.8],[3.5,3],[0,6.4],[-4,3.6],[-8.5,5.2]];
      g.fillStyle='#2b0f1d';g.strokeStyle=b.ivica;g.lineWidth=1.3;g.lineJoin='round';
      g.beginPath();P.forEach(function(q,n){g[n?'lineTo':'moveTo'](x+q[0],y+q[1]);});g.closePath();g.fill();g.stroke();
      g.lineWidth=1.2;g.beginPath();g.moveTo(x-13,y);g.lineTo(x-19,y-2.5);g.moveTo(x+13,y);g.lineTo(x+18.5,y+2.2);g.moveTo(x+4,y-3.4);g.lineTo(x+6,y-8.5);g.stroke();
    });
  }
  function crtajPerle(){ // перле се цртају на свој слој, који се мења само кад се нека узме
    if(!sloj||sloj.width!==platno.width||sloj.height!==platno.height){sloj=document.createElement('canvas');sloj.width=platno.width;sloj.height=platno.height;}
    var g=sloj.getContext('2d'),r,k;
    g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,sloj.width,sloj.height);g.setTransform(raz,0,0,raz,0,0);
    for(r=0;r<RED;r++)for(k=0;k<KOL;k++)if(N.perle[r][k]>=0)perla(g,N.perle[r][k],xP(k),yP(r),.66);
    slojStar=false;
  }

  function crtajJunaka(g,L,t){
    var x=xP(ax(L))+L.zx,y=yP(ay(L))+L.zy+12,o={smer:L.smer,hod:0},u,k,brz=L===I&&N.munjaT>0;
    if(L.trep>0&&N.stanje==='tece'&&Math.floor(L.trep*12)%2)return;
    if(L.st==='grli'&&N.grli){k=glatko(Math.min(1,N.st/.3));x+=(N.grli.x+(L===N.grli.levi?-6.5:6.5)-x)*k;y+=(N.grli.y+12-y)*k;}
    if(L.udar){u=Math.sin(Math.PI*L.udar.t/.16)*4;x+=L.udar.dx*u;y+=L.udar.dy*u;}
    if(L.st==='jao'){o.poza='osam';x+=Math.sin(N.st*60)*1.8;}
    else if(L.st==='slavi'){o.poza='slavi';o.hod=t*2.2;}
    else if(L.st==='grli')o.poza='grli';
    else if(L.sm){o.poza=L.nosi?'nosi':'hoda';o.hod=L.hod;o.ledja=L.gleda==='gore';}
    else{if(L.nosi)o.poza='nosi';o.ledja=L.gleda==='gore'&&L.mir<.45;}
    g.fillStyle='rgba(90,30,40,.2)';elipsa(g,x,y+1,7.6,2.6);g.fill();
    if(brz){g.fillStyle='rgba(255,236,110,.5)';krug2(g,x,y-13,17+Math.sin(t*14)*1.5);g.fill();}
    g.save();g.translate(x,y);g.scale(VEL,VEL);Igre.lik(g,L.lik,0,0,o);g.restore();
    if(L.nosi)tacna(g,x,y-(L.lik==='plavka'?40.5:42.5)*VEL,L.nosiV);
    if(brz)munja(g,x+13,y-30,.72);
    if(L.strah>0&&N.stanje==='tece'){ // стао је пред уљезом
      k=Math.min(1,.5+L.strahT/.12)*Math.min(1,L.strah/.1);u=x+12;
      g.fillStyle='#171c44';krug2(g,u,y-41,8.4*k);g.fill();g.fillStyle='#fff8e6';krug2(g,u,y-41,6.9*k);g.fill();
      g.fillStyle='#e0412f';g.font='800 '+(13*k).toFixed(1)+'px '+FONT;g.textAlign='center';g.textBaseline='middle';g.fillText('!',u,y-40.3);g.textBaseline='alphabetic';}
    if(L===I&&N.moc>0){ // црта изнад главе: колико још Гутач остаје
      g.fillStyle='#171c44';zaobljen(g,x-13,y-43,26,5,2.5);g.fill();
      g.fillStyle=N.moc<1.6&&Math.floor(t*9)%2?'#ff8a8a':'#fff';zaobljen(g,x-12,y-42,24*stegni(N.moc/N.mocT,0,1),3,1.5);g.fill();}
  }
  function crtajPratioca(g,p,t){ // Гутач који иде уз лика
    var x=xP(p.x),y=yP(p.y)+1,k,jede=false,sx=xP(ax(I))>x+2?1:xP(ax(I))<x-2?-1:0;
    if(p.skok){k=Math.sin(Math.PI*Math.min(1,p.skok.t/.45));x+=(xP(p.skok.x)-x)*k;y+=(yP(p.skok.y)+1-y)*k;jede=true;sx=0;}
    if(N.moc<1.6&&Math.floor(t*9)%2)g.globalAlpha=.5; // пред одлазак трепери
    g.fillStyle='rgba(90,30,40,.16)';elipsa(g,x,y+12.5,10,3);g.fill();
    gutac(g,x,y+Math.sin(t*7)*1.1,13.5,t,jede?'jede':'budan',sx);
    g.globalAlpha=1;
  }
  function crtajUljeza(g,U,t){
    var st=U.st,r=10.5,x,y,k,rr,sm=U.sm?SM[U.sm]:{dx:0,dy:0},b=ULJ[U.v],uplasen=false,i;
    if(st==='gut'||st==='obel'||st==='puf'){x=xP(U.gx);y=yP(U.gy);}else{x=xP(ax(U));y=yP(ay(U));}
    if(st==='ide'&&U.ceka>0){k=Math.sin(U.ceka*19);sm={dx:sm.dx*.25-sm.dy*k,dy:sm.dy*.25+sm.dx*k};} // застао је на раскрсници и осврће се: очи шетају лево-десно
    function ceo(s,a){g.save();g.translate(x,y);g.scale(s,s);if(a!==undefined)g.globalAlpha=a;telo(g,U.v,r,Math.sin(U.ugao)*.3,uplasen?UPLASEN:b);lice(g,r,sm.dx,sm.dy,uplasen);g.restore();}
    if(st==='izlazi'){ // извлачи се из пукотине
      k=Math.min(1,U.t/IZLAZ);if(U.izP)y=Y0+2+(y-Y0-2)*glatko(k);
      ceo(.35+.65*k,k<.6&&Math.floor(t*10)%2?.55:1);return;}
    if(st==='gut'){ // прогутан: или га је узео Гутач који иде уз лика, или се Гутач појавио баш ту
      k=U.t/.7;
      if(k<.3)ceo(1-k/.3);
      if(U.sam){rr=k<.25?13.5*k/.25:k<.7?13.5:13.5*(1-(k-.7)/.3);if(rr>1.5)gutac(g,x,y,rr,t,rr>8?'jede':'budan',0);}
      return;}
    if(st==='obel'){ // обележен Ипсилонком: стане, па га Гутач однесе
      k=U.t/1.5;
      if(k<.75){ceo(1);ipsilonka(g,x+1,y-2,.95*Math.min(1,U.t/.15));}
      if(k>.4){rr=k<.6?13.5*(k-.4)/.2:k<.8?13.5:13.5*(1-(k-.8)/.2);if(rr>1.5)gutac(g,x,y,rr,t,rr>8?'jede':'budan',0);}
      return;}
    if(st==='puf'){k=Math.min(1,U.t/.5);if(k<1)ceo(1-k,1-k);return;}
    uplasen=st==='bezi'&&(N.moc>1.6||Math.floor(t*8)%2===0);
    y+=Math.sin(t*6+U.f)*1.2;
    if(N.d.vatra&&N.vatF===2&&U.sm)for(i=1;i<4;i++){g.fillStyle='rgba(255,120,30,'+(.34-i*.08)+')';krug2(g,x-sm.dx*i*6,y-sm.dy*i*6,r*(1-i*.17));g.fill();} // кад ватра букне, за уљезом остаје траг
    g.fillStyle='rgba(90,30,40,.16)';elipsa(g,x,y+r+1.5,r*.8,2.6);g.fill();
    ceo(1);
  }

  function pilula(g,x,w){g.fillStyle='#171c44';zaobljen(g,x,8,w+4,24,7);g.fill();g.fillStyle='#fff8e6';zaobljen(g,x+2,10,w,20,5.5);g.fill();}
  function crtaj(){
    if(!N)return;
    if(!pozadina||pozadina.width!==platno.width)crtajPozadinu();
    if(slojStar||!sloj||sloj.width!==platno.width)crtajPerle();
    var g=c,d=N.d,t=N.t,i,k,r,x,y,q,s,red=[],p=N.pratilac;
    g.setTransform(1,0,0,1,0,0);g.drawImage(pozadina,0,0);g.drawImage(sloj,0,0);
    g.setTransform(raz,0,0,raz,0,0);
    if(d.vatra&&N.vat>.01){g.fillStyle='rgba(255,120,20,'+(N.vat*.17).toFixed(3)+')';zaobljen(g,X0-2,Y0-2,KOL*C+4,RED*C+4,8);g.fill();} // кад ватра букне, цео лавиринт се зажари
    // оно што је на пољима
    for(i=0;i<RED;i++)for(k=0;k<KOL;k++)if(N.zn[i][k]==='k')klupa(g,xP(k),yP(i),t,k*2+i);
    N.stvari.forEach(function(s){
      var x=xP(s.c),y=yP(s.r),pop=Math.min(1,s.t/.25),m=N.zn[s.r][s.c]==='A';
      if(s.sta==='zuc')plocaZuci(g,x,y,t,N.zuc>0?N.zuc/d.zuc:0);
      else if(s.sta==='masina')masina(g,x,y+3,N.masT/(d.masina||1));
      else if(s.sta==='ips'){g.fillStyle='rgba(120,200,255,.4)';krug2(g,x,y-(m?10:0),10.5+Math.sin(t*5+s.f)*1.2);g.fill();ipsilonka(g,x,y-(m?10:0)+Math.sin(t*3+s.f)*1.2,1.1*pop);}
      else if(s.sta==='truba'){g.strokeStyle='rgba(255,204,51,'+(.55+.4*Math.sin(t*5+s.f))+')';g.lineWidth=2.6;krug2(g,x,y,15+Math.sin(t*5+s.f)*1.2);g.stroke();truba(g,x,y,1.08);}
      else if(s.sta==='komad')komadic(g,x,y+Math.sin(t*4+s.f)*1.2,s.v,pop);
    });
    N.masti.forEach(function(m){if(m.k>.03)kap(g,xP(m.c),yP(m.r),m.k,t+m.f);});
    if(N.izvidjac){x=xP(N.izvidjac.c);y=yP(N.izvidjac.r); // Извиђач чека комадиће
      if(junaci().some(function(L){return L.nosi;})){g.strokeStyle='rgba(60,110,220,'+(.5+.4*Math.sin(t*6))+')';g.lineWidth=2.6;krug2(g,x,y,17.5+Math.sin(t*6)*1.3);g.stroke();}
      nalepnica(g,slike[d.zitelj],x,y-Math.sin(Math.PI*Math.min(1,N.izvidjac.t/.4))*5,12.5);}
    if(N.zv.akt){s=N.zv.akt;x=xP(s.c);y=yP(s.r);q=1-s.t/ZVEZDA; // звездица која чека само кратко: обруч показује колико још
      g.lineCap='butt';g.lineWidth=2.6;g.strokeStyle='rgba(154,98,0,.22)';krug2(g,x,y,14.5);g.stroke();
      g.strokeStyle='#ffcc33';g.beginPath();g.arc(x,y,14.5,-Math.PI/2,-Math.PI/2+q*Math.PI*2);g.stroke();
      if(q>.3||Math.floor(t*8)%2)zvezdica(g,x,y,t,0);}
    N.zvS.forEach(function(s){if(s.ima)zvezdica(g,xP(s.c),yP(s.r),t,s.f);});
    N.gutaci.forEach(function(G){
      var x=xP(G.c),y=yP(G.r)+1,j,zk;
      if(G.st==='spava'){g.globalAlpha=Math.min(1,G.t/.4);
        g.strokeStyle='rgba(120,140,230,'+(.4+.3*Math.sin(t*3+G.f))+')';g.lineWidth=2.2;krug2(g,x,y,16.2+Math.sin(t*3+G.f)*1);g.stroke();
        gutac(g,x,y+1,12.5,t+G.f,'spava',0);
        g.fillStyle='#171c44';g.font='800 9px '+FONT;g.textAlign='center';
        for(j=0;j<2;j++){zk=((t*.55+G.f*.37+j*.5)%1);g.globalAlpha=Math.min(1,G.t/.4)*(1-zk);g.fillText('z',x+9+zk*6+j*2,y-9-zk*11);}
        g.globalAlpha=1;}
      else if(G.st==='odlazi'){g.globalAlpha=Math.max(0,1-G.t/.8);gutac(g,xP(G.x),yP(G.y)-G.t*18,13.5,t,'budan',0);g.globalAlpha=1;}
    });
    // ликови, уљези и Гутач који иде уз лика: од даљих ка ближим
    junaci().forEach(function(L){red.push([yP(ay(L))+12,0,L]);});
    if(p)red.push([yP(p.y)+11.9,1,p]);
    N.uljezi.forEach(function(U){if(U.st!=='nema'&&U.st!=='otisao')red.push([yP(U.st==='gut'||U.st==='obel'||U.st==='puf'?U.gy:ay(U))+9,2,U]);});
    red.sort(function(a,b){return a[0]-b[0];});
    for(i=0;i<red.length;i++){q=red[i];if(q[1]===0)crtajJunaka(g,q[2],t);else if(q[1]===1)crtajPratioca(g,q[2],t);else crtajUljeza(g,q[2],t);}
    if(N.grli){k=Math.min(1,N.st/.5);g.fillStyle='#e8455e';g.strokeStyle='#7a1028';g.lineWidth=1.3;g.lineJoin='round';srce(g,N.grli.x,N.grli.y-30-k*8,(6+Math.sin(t*8)*.8)*k);g.fill();g.stroke();}
    if(N.trubaT<.9){k=N.trubaT/.9;g.strokeStyle='rgba(255,204,51,'+(1-k)*.8+')';g.lineWidth=3; // звук трубе се шири лавиринтом
      for(i=0;i<3;i++){r=14+k*240-i*22;if(r>0){krug2(g,xP(N.trubaX),yP(N.trubaY),r);g.stroke();}}} // три прстена један за другим: следећи креће тек кад му полупречник пређе нулу
    for(i=0;i<N.cestice.length;i++){q=N.cestice[i];k=q.t/q.T;
      if(q.prsten){g.strokeStyle='rgba(255,255,255,'+(1-k)*.95+')';g.lineWidth=1.8;krug2(g,q.x,q.y,4+k*9);g.stroke();}
      else{g.globalAlpha=Math.max(0,1-k);g.fillStyle=q.b;krug2(g,q.x,q.y,2.4*(1-k*.5));g.fill();g.globalAlpha=1;}}
    if(faza==='igra'&&N.stanje==='spremi'&&N.st>1.6&&!N.zeli){ // игра чека: стрелице око лика показују куда може
      g.strokeStyle='rgba(23,28,68,'+(.5+.35*Math.sin(t*5))+')';g.lineWidth=2.6;g.lineCap='round';g.lineJoin='round';
      REDOM.forEach(function(sm){if(!moze(I.c,I.r,sm,I))return;
        var S=SM[sm],ux=xP(I.c)+S.dx*(21+Math.sin(t*5)*2),uy=yP(I.r)+S.dy*(21+Math.sin(t*5)*2);
        g.beginPath();g.moveTo(ux-S.dy*5-S.dx*3.5,uy-S.dx*5-S.dy*3.5);g.lineTo(ux+S.dx*3,uy+S.dy*3);g.lineTo(ux+S.dy*5-S.dx*3.5,uy+S.dx*5-S.dy*3.5);g.stroke();});}
    // бројачи изнад лавиринта
    g.textAlign='left';g.textBaseline='alphabetic';x=8;
    if(N.ukupno){pilula(g,x,62);perla(g,2,x+14,20,.8);g.fillStyle='#171c44';g.font='800 12.5px '+FONT;g.fillText(N.skupljeno+'/'+N.ukupno,x+24.5,24.6);x+=72;}
    pilula(g,x,50);
    for(i=0;i<3;i++){g.globalAlpha=i<N.zv.uzeto?1:.25;g.fillStyle=i<N.zv.uzeto?'#ffcc33':'#8a8fb0';g.strokeStyle=i<N.zv.uzeto?'#9a6200':'#4d5270';g.lineWidth=1.1;g.lineJoin='round';zvezda(g,x+13+i*14.5,20,6.2,0);g.fill();g.stroke();}
    g.globalAlpha=1;x+=60;
    if(d.ips){pilula(g,x,52);for(i=0;i<3;i++){g.globalAlpha=i<N.ips?1:.25;ipsilonka(g,x+13+i*15,20,.72);}g.globalAlpha=1;}
    else if(d.komadi){pilula(g,x,d.komadi*19+6);for(i=0;i<d.komadi;i++){g.globalAlpha=i<N.predato?1:.28;tacna(g,x+14+i*19,19,i%3);}g.globalAlpha=1;}
    else if(d.album){pilula(g,x,66); // Памтишин албум: три места за три врсте уљеза
      for(i=0;i<3;i++){g.fillStyle='#fffdf4';g.strokeStyle='#171c44';g.lineWidth=1.1;zaobljen(g,x+6+i*20.5,12,16,16,3);g.fill();g.stroke();
        g.save();g.translate(x+14+i*20.5,20);if(N.album[i]){telo(g,i,4.6,0,ULJ[i]);}else{g.fillStyle='#b9bccb';g.font='800 11px '+FONT;g.textAlign='center';g.fillText('?',0,4);}g.restore();}
      g.textAlign='left';}
    else if(d.vatra){pilula(g,x,66);q=N.vatF===2?1:N.vatF===1?(Math.floor(t*8)%2?.9:.6):.55;plamen(g,x+13,20.5,q*.95,t);
      g.fillStyle='rgba(23,28,68,.18)';zaobljen(g,x+24,17,38,6,3);g.fill();
      k=N.vatF===2?1-N.vatT/d.vatra[2]:N.vatF===1?1:N.vatT/d.vatra[0];
      g.fillStyle=N.vatF===2?'#e0455a':N.vatF===1?(Math.floor(t*8)%2?'#e0455a':'#ff9a2e'):'#ffb347';zaobljen(g,x+24,17,Math.max(6,38*stegni(k,0,1)),6,3);g.fill();}
    else if(d.uzbuna){pilula(g,x,66);munja(g,x+13,20,.78);
      g.fillStyle='rgba(23,28,68,.18)';zaobljen(g,x+24,17,38,6,3);g.fill();
      k=N.munjaT>0?N.munjaT/d.uzbuna[0]:N.munja;
      g.fillStyle=N.munjaT>0?'#ffd91a':N.munja>=1?'#4fc45e':'#9aa0c4';zaobljen(g,x+24,17,Math.max(6,38*stegni(k,0,1)),6,3);g.fill();}
    nalepnica(g,slike[d.zitelj],336,24-(N.stanje==='gotovo'?Math.abs(Math.sin(N.st*7))*5:0),15);
    // натписи
    g.textAlign='center';g.font='800 13px '+FONT;g.lineJoin='round';
    for(i=0;i<N.natpisi.length;i++){var n=N.natpisi[i],nw=g.measureText(n.tekst).width/2+6,nx=stegni(n.x,nw,W-nw),ny=Math.max(Y0+32,n.y)-Math.min(1,n.t/.9)*20;
      g.globalAlpha=Math.min(1,(1-n.t/n.T)*3);
      g.strokeStyle='#171c44';g.lineWidth=3.2;g.strokeText(n.tekst,nx,ny);g.fillStyle='#ffcc33';g.fillText(n.tekst,nx,ny);}
    g.globalAlpha=1;
  }

  /* ---------- ток игре ---------- */
  // Лавиринт живи и иза табли (избор нивоа, увод, крај нивоа), а стане само у паузи и кад се игра не види.
  var radi=false,proslo=0,ost=0;
  function okvir(t){
    if(!radi)return;
    if(prikaz.hidden||document.hidden){radi=false;pauza();return;}
    try{
      ost=Math.min(.1,ost+Math.min(.05,(t-proslo)/1000));proslo=t;
      while(ost>=KORAK&&radi){korak(KORAK);ost-=KORAK;}
      crtaj();
    }finally{if(radi)requestAnimationFrame(okvir);} // следећа слика се тражи и кад ова не успе: једна грешка не сме да заустави целу игру
  }
  function pokreni(){if(radi)return;radi=true;proslo=performance.now();ost=0;requestAnimationFrame(okvir);}

  function crtajStanje(){
    if(faza==='meni'){stanjeEl.innerHTML='<h1>Лавиринт Доњег града</h1>';return;}
    var s='';for(var i=0;i<SRCA;i++)s+='<i'+(i<srca?'':' class="nema"')+'></i>';
    stanjeEl.innerHTML='<button type="button" class="u-stani" aria-label="Пауза"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8.5 5.5v13M15.5 5.5v13"/></svg></button><span>Ниво <b>'+(nivo+1)+'</b></span><span class="u-srca" role="img" aria-label="Срца: '+srca+'">'+s+'</span><span>Поени: <b class="l-poeni">'+poeni+'</b></span>';
  }
  function crtajPoene(){var b=stanjeEl.querySelector('.l-poeni');if(b)b.textContent=poeni;}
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
    faza='meni';crtajStanje();
    if(odNivoa>NIVOI.length-1)odNivoa=0;
    nivo=odNivoa;ucitaj(nivo);crtaj();pokreni();
    tabla('<h2>Лавиринт Доњег града</h2><p class="u-opis">Скупи шарене перле по лавиринту и чувај се уљеза. Стража Телограда ти помаже.</p>'+
      // избор лика има своје питање изнад сличица, да се не превиди
      '<div class="l-izbor"><span class="l-ko" id="l-ko">Ко иде у лавиринт?</span><div class="u-likovi" role="group" aria-labelledby="l-ko">'+['plavka','mracko'].map(function(k){
        return '<button type="button" data-lik="'+k+'" aria-pressed="'+(P.lik===k)+'"><img src="'+likSlika(k)+'" alt="" width="240" height="240"><b>'+LIK[k].ime+'</b></button>';}).join('')+'</div></div>'+
      '<div class="u-nivoi" role="group" aria-label="Од ког нивоа?" style="--kol6:'+(NIVOI.length>24?8:6)+';--kol4:'+(NIVOI.length>12?8:6)+'">'+NIVOI.map(function(d,i){
        return '<button type="button" data-nivo="'+i+'" aria-pressed="'+(i===odNivoa)+'"'+(P.zv[d.id]?' class="presao sve"':P.pr[d.id]?' class="presao"':'')+' aria-label="Ниво '+(i+1)+', '+esc(d.ime)+(P.zv[d.id]?', пређен са свим звездицама':P.pr[d.id]?', пређен':'')+'">'+(i+1)+'</button>';}).join('')+'</div>'+
      '<p class="t-sitno" id="l-odakle">'+odakle()+'</p>'+
      '<p class="t-sitno u-komande">'+(dodir?'Превуци прстом или додирни стрелицу: идеш право док не дођеш до зида.':'Стрелице на тастатури: идеш право док не дођеш до зида.')+(P.naj?' Најбоље до сада: <b>'+P.naj+'</b>.':'')+'</p>'+
      '<div class="t-dugmad"><button type="button" class="dugme dugme-glavno" data-sta="nova">Крени</button></div>','meni');
  }
  function odakle(){var d=NIVOI[odNivoa];return 'Ниво '+(odNivoa+1)+': <b>'+esc(d.ime)+'</b> ('+esc(d.telo)+')';}
  function uvod(){
    faza='uvod';ucitaj(nivo);srca=SRCA;poeniNaPocetku=poeni;crtajStanje();crtaj();pokreni();
    var d=N.d,K=dodir?'Превуци прстом куда да кренеш.':'Стрелицом покажи куда да кренеш.';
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
  function vrh(){ // ниво је пређен: ко је житељ тог нивоа, звездице и награда
    faza='vrh';
    var d=N.d,z=Igre.zitelj(d.zitelj),zv=N.zv.uzeto,sve=zv>=3,bonus=300+srca*100+(sve?200:0);
    poeni+=bonus;crtajStanje();
    var nov=z?Igre.upoznao(z):false,poslednji=nivo===NIVOI.length-1;
    P.pr[d.id]=1;if(sve)P.zv[d.id]=1;Igre.sacuvaj();
    rekord();Igre.zraci(polje);if(poslednji)Igre.zvuk('kraj');
    tabla((z?'<img class="u-zitelj" src="'+Igre.slika(z.br)+'" alt="" width="192" height="192">':'')+
      '<div class="u-redovi"><div class="u-red"><p class="u-nivo">'+esc(d.kraj||'Све перле су скупљене!')+'</p>'+
      (z?'<h2>'+esc(z.ime)+'</h2><p>'+esc(z.sta)+'</p>'+(nov?'<p class="t-nov">Ново у албуму</p>':''):'')+'</div>'+
      '<p class="t-sitno u-red">Звездице: '+zv+' од 3'+(sve?' (све!)':'')+' · Награда: '+bonus+'</p></div>'+
      '<div class="t-dugmad"><button type="button" class="dugme dugme-glavno" data-sta="dalje">'+(poslednji?'Даље':'Следећи ниво')+'</button></div>','vrh');
  }
  function dalje(){
    if(nivo<NIVOI.length-1){nivo++;uvod();return;}
    faza='kraj';
    tabla('<h2>Цео лавиринт је иза тебе!</h2><div class="u-svi">'+NIVOI.map(function(d){var z=Igre.zitelj(d.zitelj);return z?'<img src="'+Igre.slika(z.br)+'" alt="'+esc(z.ime)+'" title="'+esc(z.ime)+'" width="96" height="96">':'';}).join('')+'</div><div class="u-redovi"><p class="u-red">Поени: <b>'+poeni+'</b>.'+(poeni>=P.naj?' То ти је најбоље до сада!':' Најбоље до сада: '+P.naj+'.')+'</p>'+
      '<p class="t-sitno u-red">У следећем кругу уљези су бржи.</p></div>'+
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
      nivo=odNivoa;ucitaj(nivo);crtaj();ploca.querySelector('#l-odakle').innerHTML=odakle();return;}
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
  // Смер се само покаже: лик крене чим може и иде док не дође до зида. Смер показан пре раскрснице се памти.
  function pokusaj(smer){
    if(faza!=='igra'||!I||N.stanje==='udar'||N.stanje==='gotovo')return;
    N.zeli=smer;junaci().forEach(function(L){L.stao=null;});
    if(!I.sm&&!moze(I.c,I.r,smer,I)&&!I.udar){I.udar={dx:SM[smer].dx,dy:SM[smer].dy,t:0};Igre.zvuk('tup');} // стоји пред зидом: само одбије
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
  [$('l-krst'),$('l-krst2')].forEach(function(k){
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
  // Поље: превлачење прстом показује смер, и то сваки пут кад прст промени правац, без подизања. Кратак додир показује смер ка додирнутом месту.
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
    if(p.vukao||!p.naPolju||e.type==='pointercancel'||faza!=='igra'||performance.now()-p.t>600)return;
    var r=platno.getBoundingClientRect(),dx=(e.clientX-r.left)/r.width*W-xP(ax(I)),dy=(e.clientY-r.top)/r.height*H-yP(ay(I));
    if(Math.abs(dx)<12&&Math.abs(dy)<16)return; // додир по самом лику не мења смер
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
    platno.width=Math.round(w*dpr);platno.height=Math.round(h*dpr);raz=platno.width/W;pozadina=null;slojStar=true;
    crtaj();
  }
  Igre.igre.lavirint={otvori:function(){
    meri();
    if(faza==='meni'||!N)meni();else if(faza==='igra')pauza();else{crtaj();if(faza!=='pauza')pokreni();}
  },meri:meri};
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(function(){if(!radi)crtaj();});
})();

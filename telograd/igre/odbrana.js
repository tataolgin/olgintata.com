// Одбрана Страже: Плавка или Мрачко возе Гутача и бране ћелије од чета уљеза које стижу кроз нос, у Мехове, кроз огреботину на Градском зиду, у Млин, на око и у Стражарницу.
// Игра је као стари „освајачи из свемира”: чета корача лево-десно у такту Бубња и спушта се ред по ред, а што их је мање, такт је бржи.
// Разлика је у томе што Ипсилонка уљеза не уклони, него га само облепи: он падне, а Гутач треба да га дохвати и прогута док још није скинуо налепницу.
// Поље је 360×540: горе улаз, на висини TRAKA_Y заклони, на висини TLO под, а испод њега ћелије.
// Ниво се додаје у низ NIVOI: место (mesto) даје позадину и заклоне, а сваки ниво има своје правило (polen, suvo, otok, dah, kasalj, kuglice, rupa, sapun, trn, gejzir, vrtlog, trep, vlaga, album). Мере тежина су у MERE.
(function(){
  var $=Igre.$,esc=Igre.esc,P=Igre.pamti.odbrana;
  var prikaz=$('p-odbrana'),teren=$('od-teren'),sto=$('od-sto'),polje=$('od-polje'),platno=$('od-platno'),ploca=$('od-ploca'),stanjeEl=$('od-stanje');
  var c=platno.getContext('2d');
  var W=360,H=540,KORAK=1/120;
  var TLO=494,TRAKA_Y=414,LINIJA=440;   // под, доња ивица заклона и висина испод које чета не сме да сиђе
  var SX=38,SY=31,RUB=26;               // размак у чети и колико чета прилази ивици поља
  var SRCA=3;
  var BRZ=270,BRZ_MIS=620;              // колико брзо Гутач клизи: на тастатури, и кад иде за мишем или прстом
  var LET=470;                          // колико брзо лети Ипсилонка
  var LIK={plavka:{ime:'Плавка',ostao:'Плавка је остала'},mracko:{ime:'Мрачко',ostao:'Мрачко је остао'}};
  if(!LIK[P.lik])P.lik=LIK[Igre.pamti.merd.lik]?Igre.pamti.merd.lik:'plavka'; // исти лик као у игрици „Уз мердевине”, док се не изабере други
  P.pr=P.pr||{};P.zv=P.zv||{};P.nau=P.nau||{}; // по имену нивоа: пређен, и пређен са све три звездице; nau: који су савети већ научени

  /* ---------- тежине ---------- */
  // hitaca: колико Ипсилонки може да лети одједном; hlad: размак између два хица; pomoc: колико Ипсилонка сама скреће ка уљезу испред себе;
  // takt: [откуцај пуне чете, откуцај последњег уљеза], korak и spust: колико чета крочи у страну и надоле;
  // kapMax, kapT, kapV, cilja: колико капљица пада одједном, на колико секунди, колико брзо и колико често баш на лика;
  // budi: за колико секунди облепљен уљез скине налепницу; doseg: докле Гутач пружа руке; rusi: колико капљица одломи од слузи; traka: брзина траке;
  // balon: колико балончић изгуби кад одбије капљицу; roni: [на колико секунди уљез полети на лика, брзина, колико их одједном];
  // sefT: на колико секунди гађа велики уљез; pera: колико перца може да стигне по удаху; zvLezi: колико звездица чека на поду.
  var MERE=[
    {hitaca:3,hlad:.24,pomoc:75,takt:[.72,.22],korak:7,spust:11,kapMax:2,kapT:[1.7,2.8],kapV:120,cilja:.2,budi:11,doseg:52,rusi:6.5,traka:7,balon:.13,roni:[8.5,120,1],sefT:3.8,pera:2,zvLezi:8},
    {hitaca:2,hlad:.22,pomoc:30,takt:[.56,.15],korak:8,spust:14,kapMax:3,kapT:[1.3,2.4],kapV:140,cilja:.3,budi:6.5,doseg:46,rusi:9,traka:11,balon:.17,roni:[7.5,140,1],sefT:3.8,pera:1,zvLezi:6},
    {hitaca:2,hlad:.2,pomoc:0,takt:[.43,.1],korak:9,spust:17,kapMax:5,kapT:[.65,1.3],kapV:200,cilja:.5,budi:4.2,doseg:41,rusi:11,traka:15,balon:.2,roni:[4,200,1],sefT:2.4,pera:1,zvLezi:4.5}];
  var tez=0,U=P,M=MERE[0];
  function postaviTezinu(t){tez=t===1||t===2?t:0;M=MERE[tez];U=Igre.uspeh(P,tez);}
  postaviTezinu(P.tez);
  function poT(a){return a instanceof Array?a[tez]:a;} // мера која зависи од тежине: [лако, средње, тешко], или једна за све

  /* ---------- места и нивои ---------- */
  // nalet: како се зове долазак чете; stit: заклони (sluz: слуз на траци коју гурају Метлари, balon: балончићи који одбијају капљице, cigla: ћелије Зида које саме израсту,
  // gruda: слуз на зиду Млина која се стално прави, suza: сузе које сваки трептај допуни, album: Памтишини албуми).
  var MESTA={
    nos:{nalet:'Удах',stit:'sluz'},
    mehovi:{nalet:'Удах',stit:'balon'},
    zid:{nalet:'Навала',stit:'cigla'},
    mlin:{nalet:'Гутљај',stit:'gruda'},
    oci:{nalet:'Навала',stit:'suza'},
    straza:{nalet:'Навала',stit:'album'}};
  var STALNI={cigla:[.9,1.3,1.6],gruda:[1.1,1.5,1.9],suza:[5,7,9],album:[1,1.4,1.7]}; // заклони који стоје у месту: на колико секунди израсте једно зрнце
  // talasi: сваки удах доноси једну чету. Ред је низ знакова: 1 зелени, 2 наранџасти (капљица му пада брже), 3 љубичасти са љуском (прва Ипсилонка скине љуску, друга се залепи), . празно место.
  // cete: уместо једне чете две, лева и десна. sef: {treba, vrsta}: велики уљез изнад чете, пада тек кад се на њега залепи толико Ипсилонки.
  // kvota: колико делова красте треба затворити у тој навали; док није готово, кроз рупу стижу нови. prsten: колико малих кружи око великог.
  // tez: [измене за „Средње”, измене за „Тешко”]. Остала поља су правила нивоа и описана су уз функције које их спроводе.
  var NIVOI=[
    {id:'nos',mesto:'nos',ime:'Ваздушна капија',telo:'нос',zitelj:'Метлари',boje:'nos',
     uvod:['Уљези су ушли кроз Ваздушну капију, то јест кроз нос. Хоће у ћелије!',
       '%K Облепљен уљез падне, а Гутач га прогута.',
       'Гутач никад не жури, зато га возиш ти. Похитај: уљез на поду скида налепницу!'],
     kraj:'Нос је чист, а ћелије су на сигурном!',
     talasi:[
       {red:['.222.','11111','11111']},
       {red:['.3..3.','222222','111111']},
       {red:['2.....2','.11111.','..111..'],sef:{treba:8}}],
     tez:[{talasi:[
         {red:['222222','222222','111111','111111']},
         {red:['3.3.3.3','.22222.','2222222','.11111.']},
         {red:['3.....3','2222222','1111111'],sef:{treba:10}}],
        uvod:['Уљези су ушли кроз Ваздушну капију, то јест кроз нос. Хоће у ћелије!','%K Облепљен уљез падне, а Гутач га прогута пре него што скине налепницу.','Уљезу са љуском прва Ипсилонка скине љуску, а тек се друга залепи.']},
       {talasi:[
         {red:['3.3.3.3','2222222','2222222','1111111']},
         {red:['3333333','.22222.','2222222','2222222','.11111.']},
         {red:['3.333.3','2222222','2222222'],sef:{treba:15}}],
        uvod:['Уљези су ушли кроз Ваздушну капију, то јест кроз нос. Хоће у ћелије!','%K Облепљен уљез падне, а Гутач га прогута пре него што скине налепницу.','Пази: чета је брза, а понеки уљез полети право на тебе!']}]},

    // polen: {T: на колико секунди улети зрно, treba: колико зрна Гутач купи до кијања, oci: колико често се иза зрна крије уљез}
    {id:'polen',mesto:'nos',ime:'Полен',telo:'нос',zitelj:'Обележивачи и Ипсилонке',boje:'polen',pero:false,polen:{T:[1.2,1,.85],treba:[5,6,7],oci:[.07,.12,.15]},
     uvod:['Бреза цвета, па са удахом уђе и жути полен. Он није уљез!',
       'Ипсилонка се за полен не лепи, јер пасује само на свог уљеза.',
       'Нека полен купи Гутач: кад га је доста, нос кине. А зрно са очима је прерушен уљез!'],
     kraj:'Уљези су избачени, а полен су Метлари однели ка грлу!',
     talasi:[{red:['.222.','11111','.111.']},{red:['2.2.2.2','1111111','.1.1.1.']},{red:['.3..3.','222222','111111']}],
     tez:[{talasi:[{red:['.2222.','111111','111111']},{red:['3.2.2.3','2222222','1111111','.1.1.1.']},{red:['.3333.','222222','222222','111111']}]},
       {talasi:[{red:['3.33.3','222222','222222','111111']},{red:['3.3.3.3','2222222','2222222','1111111']},{red:['3333333','2222222','2222222','1111111','.11111.']}]}]},

    // suvo: {sus: за колико секунди се слуз осуши, para: на колико секунди наиђе облак паре}
    {id:'suvo',mesto:'nos',ime:'Сув ваздух',telo:'нос',zitelj:'Вазопресин',boje:'suvo',suvo:{sus:[26,16,9],para:[8,9,12]},mere:[null,{kapT:[1.1,2.1]},{kapT:[.33,.74],rusi:14,kapV:214}],
     uvod:['У соби је сув ваздух, па се слуз суши и круни.',
       'Облак паре од чаја носи влагу. Погоди га Ипсилонком кад је изнад слузи и пашће киша!',
       'Влажна слуз опет расте, а киша успут спере и капљице уљеза.'],
     kraj:'Слуз је опет влажна, а нос чист!',
     talasi:[{red:['2.2.2','11111','11111']},{red:['.2222.','111111','1.11.1']},{red:['3...3','22222','11111','.111.']}],
     tez:[{talasi:[{red:['22222','11111','11111','.111.']},{red:['2.22.2','222222','111111','111111']},{red:['3.3.3.3','2222222','1111111','.11111.']}]},
       {talasi:[{red:['3.3.3.','222222','222222','111111']},{red:['.33333.','2222222','2222222','1111111']},{red:['3.3.3.3','.3.3.3.','2222222','2222222','1111111']}]}]},

    // otok: {max: колико зидови уђу у поље, T: за колико секунди отекну}. Кијање их врати.
    {id:'otok',mesto:'nos',ime:'Запушен нос',telo:'нос',zitelj:'Гутачи',boje:'otok',otok:{max:46,T:[34,24,18]},peraN:[3,2,2],mere:[null,{kapT:[1.1,2.1]},{kapT:[.5,1],kapV:212}],
     uvod:['Нос је запушен! Зидови су отекли, па је пролаз све ужи.',
       'Кад чета нема места, брже се спушта. Кијање отвори нос, зато ухвати перце.',
       'Велики уљез баца слуз: у њеној барици Гутач иде споро.'],
     kraj:'Нос опет дише на обе ноздрве!',
     talasi:[{red:['2222','1111','1111']},{red:['.222.','11111','11111']},{red:['2...2','.111.','.111.'],sef:{treba:9,vrsta:'sluzav'}}],
     tez:[{talasi:[{red:['22222','11111','11111']},{red:['3.3.3','22222','11111','11111']},{red:['3...3','22222','11111'],sef:{treba:11,vrsta:'sluzav'}}]},
       {talasi:[{red:['3.3.3','22222','22222','11111']},{red:['33333','22222','22222','11111']},{red:['3.3.3','22222','22222'],sef:{treba:15,vrsta:'sluzav'}}]}]},

    // dah: удах вуче надоле, а издах гура нагоре. kasalj: колико прогутаних уљеза скупи голицање; онда засветли тачка на поду, а кашаљ крене кад Гутач стане на њу.
    {id:'dusnik',mesto:'mehovi',ime:'Душник',telo:'пут до плућа',zitelj:'Трубачи',boje:'dusnik',stit:'sluz',dah:1,kasalj:[8,9,11],mere:[null,{kapT:[1.1,2.1]},{kapT:[.55,1.1]}],
     uvod:['Уљези су прошли нос и иду кроз душник ка Меховима, то јест ка плућима.',
       'На удаху све иде брже надоле, а на издаху твоје Ипсилонке лете брже.',
       'Кад на поду засветли тачка, стани на њу: кашаљ избаци све уљезе који су ниско!'],
     kraj:'Кашаљ је очистио душник!',
     talasi:[{red:['.22.','1111','1111']},{red:['22222','11111','.111.']},{red:['2.2.2.2','1111111','.1.1.1.']}],
     tez:[{talasi:[{red:['222222','111111','111111']},{red:['3.3.3','22222','22222','11111']},{red:['2.2.2.2','.2.2.2.','1111111','1111111']}]},
       {talasi:[{red:['3.33.3','222222','222222','111111']},{red:['33333','22222','22222','22222','11111']},{red:['3.3.3.3','.3.3.3.','2222222','2222222','1111111']}]}]},

    {id:'baloncici',mesto:'mehovi',ime:'Балончићи',telo:'плућа',zitelj:'Мехови',boje:'mehovi',dah:.8,kasalj:[9,10,12],mere:[null,{kapT:[1.05,2],balon:.21},{kapT:[.4,.88],balon:.3,kapV:215}],
     uvod:['У Меховима слузи скоро да нема, али ту су балончићи: танки и еластични.',
       'Капљица се од балончића одбије и врати на уљеза, па он падне сам!',
       'На удаху балончић порасте и боље те крије, а на издаху се смањи.'],
     kraj:'Балончићи су читави и опет се пуне ваздухом!',
     talasi:[{red:['.222.','11111','11111']},{red:['222222','222222','111111']},{red:['3.2.3','22222','22222','11111']}],
     tez:[{talasi:[{red:['222222','222222','111111']},{red:['3.3.3.3','2222222','2222222','.11111.']},{red:['333333','222222','222222','111111']}]},
       {talasi:[{red:['3.3.3.3','2222222','2222222','1111111']},{red:['.33333.','2222222','2222222','2222222','.11111.']},{red:['3333333','3.3.3.3','2222222','2222222','1111111']}]}]},

    // kuglice: {roni: као M.roni, nosi: колико брзо крадљивац носи куглицу, gubi: колико однетих куглица кошта једно срце}. Уљези не лете на лика, него на куглице кисеоника.
    {id:'kuglice',mesto:'mehovi',ime:'Куглице кисеоника',telo:'плућа',zitelj:'Црвена зрнца',boje:'mehovi2',dah:.5,balona:[122,238],kasalj:[10,11,15],
     kuglice:{roni:[[5,105,1],[3,140,2],[1.3,218,4]],nosi:[38,66,142],gubi:[6,4,3]},mere:[null,{kapT:[1.1,2.1]},{kapT:[.3,.7],kapV:222,takt:[.38,.085],cilja:.6}],
     uvod:['У Меховима црвена зрнца узимају куглице кисеоника. Уљези хоће да их отму!',
       'Облепи крадљивца док носи куглицу: испустиће је, а Гутач је врати на место.',
       'Ако однесу свих шест, губиш срце. Гутач крадљивца може и да уплаши: стани код куглице!'],
     kraj:'Зрнца су узела своје куглице и поцрвенела!',
     talasi:[{red:['11111','11111']},{red:['.222.','11111','11111']},{red:['2.2.2.2','1111111','.11111.']}],
     tez:[{uvod:['У Меховима црвена зрнца узимају куглице кисеоника. Уљези хоће да их отму!','Облепи крадљивца док носи куглицу: испустиће је, а Гутач је врати на место.','За четири однете куглице губиш срце. Гутач крадљивца може и да уплаши: стани код куглице!'],
        talasi:[{red:['.222.','11111','11111']},{red:['222222','111111','111111']},{red:['3.3.3.3','2222222','1111111','.1.1.1.']}]},
       {uvod:['У Меховима црвена зрнца узимају куглице кисеоника. Уљези хоће да их отму!','Облепи крадљивца док носи куглицу: испустиће је, а Гутач је врати на место.','За три однете куглице губиш срце. Гутач крадљивца може и да уплаши: стани код куглице!'],
        talasi:[{red:['222222','222222','111111']},{red:['3.33.3','222222','222222','111111']},{red:['3.3.3.3','2222222','2222222','1111111','.11111.']}]}]},

    // sef vrsta omot: велики уљез има омотач од слузи са ког Ипсилонке склизну; сваки погодак скупља голицање, а кашаљ му омотач скине на go секунди.
    {id:'kasalj',mesto:'mehovi',ime:'Велики кашаљ',telo:'плућа',zitelj:'Велика пумпа',boje:'mehovi3',dah:.8,kasalj:[8,9,10],go:[8,7,5.6],
     uvod:['Велики уљез се умотао у лепљив омотач. Ипсилонке са њега склизну, али заголицају Мехове.',
       'Кад засветли тачка, стани на њу: кашаљ му одува омотач.',
       'Тада га лепи што брже, јер се омотач врати!'],
     kraj:'Кашаљ је обавио посао, па Мехови опет дишу полако!',
     talasi:[{red:['22222','11111']},{red:['3...3','22222','11111']},{red:['.111.','.111.'],sef:{treba:9,vrsta:'omot'}}],
     tez:[{talasi:[{red:['.222.','22222','11111']},{red:['3.3.3','222222','111111']},{red:['22222','11111'],sef:{treba:12,vrsta:'omot'}}]},
       {talasi:[{red:['3.3.3','22222','22222','11111']},{red:['.33333.','2222222','2222222','1111111']},{red:['222222','222222'],sef:{treba:17,vrsta:'omot'}}]}]},

    // rupa: {x0, x1, n}: огреботина кроз коју уљези стижу, подељена на n делова; poj: на колико секунди стиже појачање; nit: колико нити даје једно клупко
    {id:'rana',mesto:'zid',ime:'Огреботина',telo:'кожа',zitelj:'Извиђачи',boje:'zid',rupa:{x0:72,x1:288,n:8},poj:[5,3.4,2],nit:[3,2,2],mere:[null,{kapT:[1.1,2.1]},{kapT:[.36,.8],kapV:215,roni:[3,208,1]}],
     uvod:['Колено је огребано, па Градски зид, то јест кожа, има рупу. Кроз њу стижу нови и нови уљези!',
       'Крв плете мрежу од нити. Ухвати клупко, па баци нити горе, у рупу.',
       'Од нити се затвара краста, а кад је рупа мања, нових уљеза нема.'],
     kraj:'Краста је затворила рупу, а Зид испод ње полако зараста!',
     talasi:[{red:['.111.','.111.'],kvota:2,poj:'1'},{red:['11111','.111.'],kvota:3,poj:'112'},{red:['.222.','11111'],kvota:3,poj:'122'}],
     tez:[{talasi:[{red:['.222.','11111'],kvota:2,poj:'112'},{red:['22222','11111'],kvota:3,poj:'122'},{red:['3.3.3','22222','11111'],kvota:3,poj:'1223'}]},
       {talasi:[{red:['22222','11111','.111.'],kvota:2,poj:'122'},{red:['3.3.3','22222','11111'],kvota:3,poj:'1223'},{red:['33333','22222','22222'],kvota:3,poj:'2233'}]}]},

    // sapun: {mehura: колико мехурића даје један сапун}. Љуска је масна: Ипсилонка са ње склизне, а сапуница је скине свима у кругу.
    {id:'sapun',mesto:'zid',ime:'Прање руку',telo:'кожа на рукама',zitelj:'Становници Доњег града',boje:'ruke',sapun:{mehura:[4,3,4]},
     uvod:['На прљавим рукама су уљези са масном љуском. Ипсилонка са ње склизне!',
       'Ухвати сапун, па бацај мехуриће: сапуница скине љуску свима у кругу.',
       'Кад љуска падне, Ипсилонка се лепо залепи.'],
     kraj:'Руке су опране, па уљези нису стигли ни до уста, ни до Доњег града!',
     talasi:[{red:['.333.','11111']},{red:['33333','.333.','11111']},{red:['3333333','2.2.2.2','1111111']}],
     tez:[{talasi:[{red:['33333','22222','11111']},{red:['3333333','.33333.','2222222']},{red:['3333333','3333333','2222222','.11111.']}]},
       {talasi:[{red:['333333','222222','222222']},{red:['3333333','3333333','2222222']},{red:['3333333','3333333','2222222','.22222.']}]}]},

    // trn: {y: докле трн допире у свакој навали, treba: колико погодака у трн га погура напоље}
    {id:'trn',mesto:'zid',ime:'Трн',telo:'кожа',zitelj:'Адреналин',boje:'trn',trn:{y:[285,235,185],treba:[7,8,10]},mere:[null,null,{roni:[3.5,205,1],kapT:[.6,1.2]}],
     uvod:['Трн је пробио Градски зид и поделио чету на две.',
       'Пази на обе стране: мања чета иде брже!',
       'Ако погађаш и трн, Зид га гура напоље, а обе чете морају да се повуку.'],
     kraj:'Трн је напољу, па узбуна полако престаје!',
     talasi:[{cete:[['111','111'],['111','111']]},{cete:[['222','111','111'],['.2.','111','111']]},{cete:[['222','222','111'],['222','222','111']]}],
     tez:[{talasi:[{cete:[['222','111','111'],['222','111','111']]},{cete:[['3.3','222','111','111'],['222','222','111']]},{cete:[['333','222','222','111'],['333','222','222','111']]}]},
       {talasi:[{cete:[['222','222','111','111'],['222','222','111','111']]},{cete:[['333','222','222','111'],['333','222','222','111']]},{cete:[['333','333','222','222','111'],['333','333','222','222','111']]}]}]},

    // овај ниво спаја нити, сапун и великог уљеза око ког круже мали
    {id:'navala',mesto:'zid',ime:'Крунисани уљез',telo:'кожа',zitelj:'Норадреналин',boje:'vece',rupa:{x0:72,x1:288,n:7},poj:[5,4,3.2],nit:[3,2,2],sapun:{mehura:[4,3,4]},mere:[null,null,{kapT:[.55,1.15]}],
     uvod:['Све чете долазе одједном, а води их највећи уљез.',
       'Око њега круже мали и чувају га. Затвори рупу, па му нових чувара неће бити.',
       'Требаће ти све: нити, сапун и Гутачев велики стомак!'],
     kraj:'Круна је пала, а Градски зид је читав!',
     talasi:[{red:['22222','11111'],kvota:2,poj:'12'},{red:['33333','22222','11111'],kvota:2,poj:'11'},{red:[],kvota:3,poj:'1',prsten:7,sef:{treba:9,vrsta:'kralj'}}],
     tez:[{talasi:[{red:['222222','111111'],kvota:2,poj:'122'},{red:['3333333','2222222','.11111.'],kvota:2,poj:'12'},{red:[],kvota:3,poj:'12',prsten:8,sef:{treba:12,vrsta:'kralj'}}]},
       {talasi:[{red:['222222','222222','111111'],kvota:2,poj:'122'},{red:['3333333','3333333','2222222'],kvota:2,poj:'22'},{red:[],kvota:3,poj:'22',prsten:8,sef:{treba:18,vrsta:'kralj'}}]}]},

    // gejzir: {T: на колико секунди почне да расте мехур киселине, prati: колико брзо иде за Гутачем, ceka: колико стоји пре млаза}; zalogaji: на колико секунди падне залогај
    {id:'kiselina',mesto:'mlin',ime:'Киселина',telo:'желудац',zitelj:'Грелин',boje:'mlin',gejzir:{T:[3.4,3.4,3],prati:[72,88,100],ceka:[1.15,.85,.62]},zalogaji:[6,5.5,5],mere:[null,{kapT:[1.25,2.3]},{kapT:[.55,1.1]}],
     uvod:['Нос и душник су гурнули слуз са уљезима у грло, па је све стигло у Млин, то јест у желудац.',
       'Мехур киселине иде за Гутачем. Намами га испод чете, па бежи: млаз раствори све изнад себе!',
       'Храна киселину разблажи, па мехур касни. Нека залогаје купи Гутач.'],
     kraj:'Киселина је обавила посао, а Млин опет меље!',
     talasi:[{red:['.222.','11111','11111']},{red:['.3.3.','22222','11111','.111.']},{red:['3.3.3','222222','111111','111111']}],
     tez:[{talasi:[{red:['222222','111111','111111']},{red:['3.33.3','222222','111111','111111']},{red:['3.3.3.3','2222222','2222222','1111111']}]},
       {talasi:[{red:['3.33.3','222222','222222','111111']},{red:['.33333.','2222222','2222222','1111111']},{red:['3333333','3.3.3.3','2222222','2222222','1111111']}]}]},

    // krug: чета није у редовима, него у прстеновима који се врте (h је залогај); vrtlog: {T: на колико секунди зид пребаци чету, brz: колико се брзо врти}
    {id:'melje',mesto:'mlin',ime:'Млин меље',telo:'желудац',zitelj:'Холе',boje:'mlin2',vrtlog:{T:[7.5,6.5,5],brz:[.34,.46,.62]},mere:[null,{kapT:[1.1,2.1]},{kapT:[.5,1.05]}],
     uvod:['Млин меље! Чета се врти у круг, а са њом и залогаји из ручка.',
       'Кад се зид стегне, пребаци целу чету на другу страну и окрене је наопако.',
       'Ипсилонка се за храну не лепи: сачекај да залогај прође, па гађај уљеза иза њега!'],
     kraj:'Ручак је самлевен, а уљези су прогутани!',
     talasi:[{krug:['1h1h1h1h','1111']},{krug:['1h11h11h11','2.2.2.','1']},{krug:['2h1h2h1h2h1','2.2.2.2','11']}],
     tez:[{talasi:[{krug:['1h11h11h11','2222']},{krug:['12h12h12h12h','2.2.2.2','11']},{krug:['3h22h22h22h2','2.3.2.3.','222']}]},
       {talasi:[{krug:['12h12h12h12h','22222','1']},{krug:['3h22h22h32h22','2222222','33']},{krug:['3h23h23h23h23','32323232','222']}]}]},

    // sef vrsta ogrtac: {treba: комада огртача, opek: колико пута га млаз опече}; go: колико секунди остане без огртача, plete: на колико секунди исплете нов комад
    {id:'ogrtac',mesto:'mlin',ime:'Велики у огртачу',telo:'желудац',zitelj:'Сити гласници',boje:'mlin3',gejzir:{T:[4.4,4,3.4],prati:[72,88,100],ceka:[1.15,.85,.62]},go:[13,11,9],plete:[6,4.6,2.9],
     mere:[null,{kapT:[1.5,2.7]},{kapT:[.56,1.12]}],
     uvod:['Велики уљез се огрнуо пеном која гаси киселину, па му млаз не може ништа.',
       'Свака Ипсилонка скине комад огртача. Кад спадне цео, намами мехур испод великог!',
       'Не оклевај, јер се огртач полако исплете поново.'],
     kraj:'Огртач је спао, а Млин је сварио и највећег!',
     talasi:[{red:['22222','11111','.111.']},{red:['3.3.3','22222','11111']},{red:['.111.','.111.'],sef:{treba:6,opek:2,vrsta:'ogrtac'}}],
     tez:[{talasi:[{red:['222222','222222','111111']},{red:['3.33.3','222222','111111','.1111.']},{red:['22222','11111'],sef:{treba:8,opek:2,vrsta:'ogrtac'}}]},
       {talasi:[{red:['3.33.3','222222','222222','111111']},{red:['.33333.','2222222','2222222','1111111']},{red:['222222','222222'],sef:{treba:10,opek:3,vrsta:'ogrtac'}}]}]},

    // trep: {T: на колико секунди капак трепне, по таласима; zove: трептај се зове и поготком у дугу трепавицу}; tok: [најјачи ток суза после трептаја, најслабији], од другог таласа
    {id:'treptaj',mesto:'oci',ime:'Трептај',telo:'око',zitelj:'Штапићи',boje:'oko',trep:{T:[[7,7,7],[6.5,6.5,6.5],[6,6,6]]},tok:[[64,10],[90,16],[125,26]],mere:[null,{kapT:[1,1.9]},{kapT:[.54,1.12]}],
     uvod:['Уљези су слетели на око! Ту их чекају Капци, који се спусте петнаестак пута у минуту.',
       'Трептај спере капљице и све облепљене уљезе, али кроз спуштен капак Ипсилонка не може да прође.',
       'После трептаја сузе теку ка углу ока и носе Ипсилонке удесно. Гађај мало улево!'],
     kraj:'Око је умивено сузама и опет јасно види!',
     talasi:[{red:['.222.','11111','11111']},{red:['2.2.2.','111111','111111']},{red:['.3.3.','22222','11111','.111.']}],
     tez:[{talasi:[{red:['222222','111111','111111']},{red:['3.33.3','222222','111111']},{red:['3.3.3.3','2222222','1111111','.11111.']}]},
       {talasi:[{red:['3.33.3','222222','222222','111111']},{red:['.33333.','2222222','2222222','1111111']},{red:['3.3.3.3','3.3.3.3','2222222','2222222','.11111.']}]}]},

    // vlaga: за колико секунди се око осуши; sef vrsta ekran: велики уљез иза екрана, који заклања Ипсилонке док га трептај не угаси на go секунди
    {id:'ekran',mesto:'oci',ime:'Дуго гледање у екран',telo:'око',zitelj:'Светломери',boje:'oko2',trep:{T:[[10,17,30],[10,18,40],[9,20,60]],zove:1},vlaga:[17,13,10],go:[9,7.5,6],mere:[null,{kapT:[1.05,2]},{kapT:[.4,.82]}],
     uvod:['Кад дуго гледамо у екран, трепћемо све ређе, па се око суши. Слика је мутна, а Гутач иде споро.',
       'Позови трептај! Кад Ипсилонка дотакне дугу трепавицу на врху, капак се сам спусти.',
       'Трептај угаси и екран иза ког се крије велики уљез.'],
     kraj:'Екран је угашен, а око се одмара и гледа у даљину!',
     talasi:[{red:['2.2.2','11111','.111.']},{red:['22.22','11.11','11.11']},{red:['1...1','1...1'],sef:{treba:8,vrsta:'ekran'}}],
     tez:[{talasi:[{red:['222222','111111','.1111.']},{red:['33.33','22.22','11.11','11.11']},{red:['2...2','11.11'],sef:{treba:11,vrsta:'ekran'}}]},
       {talasi:[{red:['3.33.3','222222','222222','111111']},{red:['333.333','222.222','222.222','111.111']},{red:['22.22','22.22'],sef:{treba:15,vrsta:'ekran'}}]}]},

    // album: {vrste: чије слике могу да буду у албуму, zna: које су ту од почетка, treba: колико Ипсилонки тражи непознат уљез, lanac: колико истих падне са познатим, menja: на колико секунди једна врста промени капут}
    {id:'album',mesto:'straza',ime:'Стари познаници',telo:'лимфни чвор',zitelj:'Чувари полица',boje:'straza',album:{vrste:[0,1,2,3,4],zna:[],treba:[2,2,3],lanac:[3,2,2]},mere:[null,{kapT:[1.05,2]},{kapT:[.4,.82]}],
     uvod:['У Стражарници Памтиша има албум са сликама уљеза. Враћају се стари познаници!',
       'Непознат уљез тражи више Ипсилонки. Кад Гутач прогута првог, Памтиша га слика.',
       'Ко је у албуму, пада од првог поготка, а са њим и исти такви око њега!'],
     kraj:'Албум је пун, а стража памти годинама!',
     talasi:[{red:['1122','1122','1122']},{red:['44.33','44.33','11122']},{red:['55.44','55.44','33322','33322']}],
     tez:[{talasi:[{red:['112211','112211','221122']},{red:['443344','443344','112211']},{red:['5544.55','5544.55','3322.33','1122.11']}]},
       {talasi:[{red:['112233','112233','332211','332211']},{red:['4455.44','4455.44','3322.33','3322.33']},{red:['5544335','5544335','1122554','1122554','.33.11.']}]}]},

    {id:'preruseni',mesto:'straza',ime:'Прерушени',telo:'лимфни чвор',zitelj:'Чепићи',boje:'straza2',album:{vrste:[0,1,2,3,4],zna:[0,1,2,3,4],treba:[2,2,3],lanac:[3,2,2],menja:[11,9,7]},mere:[null,{kapT:[1.05,2]},{kapT:[.46,.94]}],
     uvod:['Сад су сви у албуму, али су уљези лукави: понекад једна врста промени капут.',
       'Тада стара слика не важи, па у албуму искочи знак питања.',
       'Нека Гутач прогута једног у новом капуту, па ће Памтиша опет препознати све такве!'],
     kraj:'И прерушени су у албуму, па их капут више не крије!',
     talasi:[{red:['11.22','11.22','11.22']},{red:['333444','333444','111222']},{red:['55.33.','5544.1','2244.1','22.111']}],
     tez:[{talasi:[{red:['111222','111222','333333']},{red:['3344455','3344455','1112222']},{red:['5533441','5533441','2211441','2211555']}]},
       {talasi:[{red:['1122333','1122333','4442211','4442211']},{red:['3344455','3344455','1155222','1155222']},{red:['5533441','5533441','2211445','2211445','.33522.']}]}]},

    // iz: талас долази из места тог нивоа, са његовом позадином и правилима; sef vrsta najveci: мења капуте, а кад га Памтиша слика, свака Ипсилонка вреди за три
    {id:'velika',mesto:'straza',ime:'Велика навала',telo:'цео Телоград',zitelj:'Памтиша',boje:'straza3',mere:[null,{kapT:[1.45,2.65]},{kapT:[.6,1.2]}],
     uvod:['Уљези нападају са свих страна: кроз нос, Мехове, Градски зид и Млин!',
       'На крају стиже највећи уљез, који мења капуте. Кад га Памтиша слика, свака Ипсилонка вреди за три.',
       'Сад знаш све што зна и стража. Срећно!'],
     kraj:'Цео Телоград је одбрањен, а Памтиша све уљезе лепи у свој албум!',
     talasi:[{iz:'nos',red:['.222.','11111']},{iz:'baloncici',red:['22222','11111']},{iz:'rana',red:['.222.','.111.'],kvota:2,poj:'1'},{iz:'kiselina',red:['22222','11111']},{red:['.111.'],sef:{treba:30,vrsta:'najveci'}}],
     tez:[{talasi:[{iz:'nos',red:['3.33.3','222222','111111']},{iz:'baloncici',red:['222222','222222','111111']},{iz:'rana',red:['22222','11111'],kvota:2,poj:'12'},{iz:'kiselina',red:['3.33.3','222222','111111']},{red:['11111'],sef:{treba:36,vrsta:'najveci'}}]},
       {talasi:[{iz:'nos',red:['333333','222222','222222','111111']},{iz:'baloncici',red:['3.3.3.3','2222222','2222222','1111111']},{iz:'rana',red:['222222','222222'],kvota:3,poj:'122'},{iz:'kiselina',red:['333333','222222','222222','111111']},{red:['222222'],sef:{treba:48,vrsta:'najveci'}}]}]}
  ];
  function opisNivoa(i){
    var d=NIVOI[i],o={},t=tez&&d.tez&&d.tez[tez-1],k;
    for(k in d)o[k]=d[k];
    if(t)for(k in t)o[k]=t[k];
    o.M=MESTA[d.mesto];if(!o.stit)o.stit=o.M.stit;
    return o;
  }

  /* ---------- стање ---------- */
  var faza='meni';            // meni, uvod, igra, pauza, vrh, kraj
  var nivo=0,krug=1,poeni=0,poeniNaPocetku=0,srca=SRCA;
  function prviNepredjen(){var i=0;while(i<NIVOI.length-1&&U.pr[NIVOI[i].id])i++;return U.pr[NIVOI[i].id]?0:i;}
  var odNivoa=prviNepredjen(),samBirao=false;
  var N=null;                 // текући ниво
  var raz=1,pozadina=null,slike={},sprajt={};
  var dodir=!!(window.matchMedia&&matchMedia('(any-pointer: coarse)').matches);
  var K={levo:false,desno:false,puca:false,tap:0,cilj:null}; // команде: тастери, држи ли се хитац, кратак притисак, и x ка ком Гутач иде (миш, прст)

  function stegni(v,a,b){return v<a?a:v>b?b:v;}
  function glatko(u){return u*u*(3-2*u);}
  function izmedju(a,b){return a+(b-a)*sl();}
  var seme=1;
  function sl(){ // насумичан број од 0 до 1; за исто семе увек исти низ, да се ниво у проби може поновити
    seme=(seme+0x6D2B79F5)|0;var t=Math.imul(seme^(seme>>>15),1|seme);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296;
  }
  function krugBrze(){return Math.min(1.5,1+(krug-1)*.1);} // у сваком следећем кругу све је мало брже
  function duzina(x,y){return Math.sqrt(x*x+y*y);}

  /* заклони: слуз и ћелије Зида су мрежа зрнаца која се троше, а балончићи се издувају и опет напуне */
  var ZK=9,ZR=6,ZC=5.4,STITOVA=3,RAZMAK_ST=150,BALON_R=27,BALON_Y=TRAKA_Y-26;
  function noviStit(x){
    var z=[],r,k;
    for(r=0;r<ZR;r++){z.push([]);for(k=0;k<ZK;k++)z[r].push(r===0?k>1&&k<7:r===1?k>0&&k<8:true);}
    return{x:x,z:z,s:null,br:0,f:sl()*6,vl:1,rast:0};
  }
  function ucitaj(i,semeZa){
    var d=opisNivoa(i),j,k,m=poT(d.mere||null);
    seme=(semeZa||Math.floor(Math.random()*4294967296))|0;
    M={};for(k in MERE[tez])M[k]=MERE[tez][k];if(m)for(k in m)M[k]=m[k]; // ниво може да има и своје мере
    N={d:d,t:0,stanje:'predah',st:0,talas:-1,u:[],C:[],n0:1,ips:[],kapi:[],stit:[],traka:0,natpisi:[],cestice:[],
      p:{x:W/2,v:0,smer:1,hlad:0,baca:9,nr:0,osam:0,usta:0,zvace:0,sit:0,podrig:0,t:0,nit:0,sap:0,barica:0},
      kapT:1.5,roniT:4,lopovT:0,lopovBr:0,zvezda:null,zvT:false,zv:0,pero:null,perT:0,perBr:0,kija:null,trese:0,blesak:0,niz:0,najNiz:0,pojeo:0,uTalasu:0,ukTalas:1,
      strah:0,vaz:0,vazP:0,zvukT:-9,savet:null,savT:0,bacio:0,pali:0,udarci:{kap:0,ronilac:0,prodor:0,kuglice:0,kiselina:0},
      osn:d,mrv:[],dah:0,dahT:0,mer:null,tacka:null,zrna:[],zrnoT:1.5,para:null,paraT:3,kisa:null,otok:0,otokC:0,barice:[],
      kug:[],seg:null,zatv:0,zatvT:0,pojT:3,pada:[],nitT:2.2,sapT:1.6,trn:null};
    if(d.talasi[0].iz)mestoTalasa(0);else pravilaNivoa();
    slikaZitelja(d.zitelj);
  }
  function pravilaNivoa(){ // заклони и справе које тражи место у ком се игра
    var d=N.d,j,k;
    N.stit=[];N.mer=null;N.kug=[];N.seg=null;N.trn=null;N.tacka=null;N.dah=0;N.otok=0;N.otokC=0;N.zrna=[];N.para=null;N.kisa=null;N.pero=null;N.barice=[];N.pada=[];
    N.gej=null;N.gejT=2.4;N.zal=[];N.zalT=3.2;N.hrana=[];N.vrt=null;N.kap=null;N.tok=0;N.vl=1;N.alb=null;
    if(STALNI[d.stit])for(j=0;j<STITOVA;j++)N.stit.push(noviStit(46+j*110));
    else if(d.stit==='sluz')for(j=0;j<STITOVA;j++)N.stit.push(noviStit(20+j*RAZMAK_ST));
    else (d.balona||[66,180,294]).forEach(function(x){N.stit.push({x:x,nap:1,pao:false,trza:0,f:sl()*6});});
    if(d.kasalj)N.mer={n:0,max:poT(d.kasalj),vrsta:'kasalj'};
    if(d.polen)N.mer={n:0,max:poT(d.polen.treba),vrsta:'polen'};
    if(d.kuglice)for(j=0;j<6;j++){k=8+(W-16)/6*(j+.5);N.kug.push({hx:k,x:k,y:KUG_Y,st:'dom',vy:0,t:0});}
    if(d.rupa){N.seg=[];for(j=0;j<d.rupa.n;j++)N.seg.push(0);}
    if(d.trn)N.trn={y:poTalasu(d.trn.y,0),pog:0,nal:[],trza:0};
    if(d.trep){N.kap={st:'otv',t:0,f:0,hl:0,naj:0,T:0,x:izmedju(60,W-60)};N.kap.T=kapakT();}
    if(d.album)N.alb=noviAlbum(d.album);
    pozadina=null;
  }
  var PRENOSE=['pero','dah','kasalj','rupa','poj','nit','gejzir','zalogaji','mesto','boje','stit','M'];
  function mestoTalasa(i){ // велика навала: талас доноси са собом место, позадину и правила неког ранијег нивоа
    var iz=N.osn.talasi[i].iz,d={},k,o;
    for(k in N.osn)d[k]=N.osn[k];
    if(iz){for(k=0;NIVOI[k].id!==iz;k++);o=opisNivoa(k);PRENOSE.forEach(function(k){if(o[k]!==undefined)d[k]=o[k];});}
    N.d=d;N.mt=i;pravilaNivoa();
  }
  function poTalasu(a,i){return a[Math.min(i,a.length-1)];}
  function slikaZitelja(ime){
    var z=Igre.zitelj(ime);if(!z||slike[ime])return;
    var s=new Image();s.onload=function(){if(!radi)crtaj();};s.src=Igre.slika(z.br);slike[ime]=s;
  }
  function noviUljez(v,k,r,cc){return{v:v,k:k,r:r,c:cc||0,x:0,y:-30,st:'ulaz',t:0,od:0,ljuska:v===2&&!N.alb?1:0,ver:N.alb&&v<5?N.alb.ver[v]:0,nal:[],treba:1,f:sl()*6,nad:0,trza:0,rot:0};}
  function ulazX(od){ // где чета улази: кроз ноздрве, кроз два крака душника, или кроз отвор на Зиду
    if(N.seg){var L=otvoreni();if(L.length)return segX(L[Math.floor(sl()*L.length)]);}
    return W/2+(od?1:-1)*(N.trn?90:66);
  }
  function novaCeta(red,L,R,y0){var kol=0,x;red.forEach(function(r){kol=Math.max(kol,r.length);});x=(L+R-(kol-1)*SX)/2;
    return{x:x,y:y0,y0:y0,px:x,py:y0,smer:sl()<.5?-1:1,t:0,T:1,br:0,sp:9,poza:0,guraj:0,red:red.length,L:L,R:R,kol:kol,n0:1};}
  function noviTalas(i,odmah){ // нова чета: улети са удахом и стане у строј
    if(N.mt!==undefined&&N.mt!==i){mestoTalasa(i);if(!odmah)N.blesak=.4;}
    var t=N.d.talasi[i],n=0,oci=N.d.mesto==='oci',y0=t.sef?(oci?160:N.d.mesto==='straza'?156:142):N.alb?106:oci?94:78,cete=t.cete||[t.red||[]],s=t.sef;
    N.talas=i;N.u=N.u.filter(function(u){return u.st==='odleti';});
    N.C=cete.map(function(red,ci){return novaCeta(red,cete.length>1&&ci?W/2+23:RUB,cete.length>1&&!ci?W/2-23:W-RUB,y0);});
    cete.forEach(function(red,ci){var F=N.C[ci];F.n0=0;red.forEach(function(r,j){for(var k=0;k<r.length;k++){var v='12345'.indexOf(r.charAt(k));if(v<0)continue;
      var u=noviUljez(v,k,j,ci);u.st=odmah?'red':'ulaz';u.t=-n*.055/cete.length;u.od=cete.length>1?ci:k<F.kol/2?0:1;u.ux=ulazX(u.od);N.u.push(u);n++;F.n0++;}});});
    if(t.krug){ // прстенови који се врте
      N.vrt={a:sl()*6,smer:sl()<.5?-1:1,s:1,x:0,x0:0,cilj:0,T:poT(N.d.vrtlog.T)*.7,st:'mirno',q:0,zid:0};N.hrana=[];N.C[0].vrt=1;
      t.krug.forEach(function(r,j){for(var i=0;i<r.length;i++){var v='123'.indexOf(r.charAt(i));
        if(v<0){if(r.charAt(i)==='h')N.hrana.push({j:j,i:i,n:r.length,v:Math.floor(sl()*4),x:0,y:-40});continue;}
        var u=noviUljez(v,i,j,0);u.vk=[j,i,r.length];u.st=odmah?'red':'ulaz';u.t=-n*.05;u.od=i%2;u.ux=W/2;N.u.push(u);n++;N.C[0].n0++;}});
      vrtlog(0);}
    if(s){var b=noviUljez(9,-1,-1,0);b.vrsta=s.vrsta||'';b.yb=b.yb0=b.vrsta==='kralj'?136:oci?106:N.d.mesto==='straza'?100:84;b.w=0;b.st=odmah?'sef':'ulaz';b.t=-.3;b.y=-60;b.ux=W/2;b.treba=s.treba;b.ljuska=0;b.r0=b.vrsta==='najveci'?33:27;b.velik=1;b.opek=s.opek||0;b.opekao=0;b.kaput=0;b.pog=0;b.znan=false;b.izgled=b.vrsta==='najveci'?KAPUTI[0]:'';b.gadja=M.sefT;b.griz=0;b.grizT=0;b.dig=0;b.go=0;b.omot=b.vrsta==='omot';b.am=b.vrsta==='kralj'?76:W/2-62;if(b.vrsta==='ogrtac')noviOgrtac(b);N.u.push(b);N.sef=b;
      for(var q=0;q<(t.prsten||0);q++){var m=noviUljez(q%3===0&&tez?1:0,0,0,0);m.pr=q;m.prN=t.prsten;m.st=odmah?'red':'ulaz';m.t=-.4-q*.09;m.ux=ulazX(q%2);N.u.push(m);n++;}}
    else N.sef=null;
    N.C.forEach(function(F){F.n0=Math.max(1,F.n0);});
    N.ukTalas=n+(s?1:0);N.uTalasu=0;
    N.stanje='tece';N.st=0;N.kapT=izmedju(1.6,2.4);N.roniT=roni()[0]*.8+2;N.lopovT=izmedju(4.5,6.5);N.lopovBr=0;N.zvT=false;N.perBr=0;N.perT=0;
    N.kvota=t.kvota||0;N.zatvT=0;N.pojT=4;N.pojBr=0;N.nitT=Math.min(N.nitT,2.2);N.sapT=Math.min(N.sapT,1.6);
    if(N.trn){N.trn.y=poTalasu(N.d.trn.y,i);N.trn.pog=0;N.trn.nal=[];}
    N.u.forEach(function(u){if(u.st==='sef')sefMesto(u);});N.u.forEach(function(u){postavi(u);});
    if(!odmah){natpis(W/2,250,N.mt===undefined?N.d.M.nalet+' '+(i+1):{nos:'Кроз нос!',baloncici:'У Мехове!',rana:'Кроз Зид!',kiselina:'У Млин!'}[t.iz]||'Највећи уљез!',1.5,1);Igre.zvuk([[392,0,.12,.04],[330,.09,.12,.045],[262,.18,.14,.05],[196,.28,.26,.06]]);}
  }

  /* ---------- чета ---------- */
  function uStroju(u){return u.st==='red'||u.st==='sprema';}
  function ziv(u){return u.st!=='odleti'&&u.st!=='lopov';}   // још га има: удах није готов док ту није нико
  function mali(u){return ziv(u)&&!u.velik&&u.st!=='pada'&&u.st!=='lezi'&&u.st!=='hvata';}
  function brMalih(cc){var n=0;N.u.forEach(function(u){if(mali(u)&&(cc===undefined||u.c===cc))n++;});return n;}
  function FX(F){var s=glatko(Math.min(1,F.t/Math.min(.15,F.T*.6)));return[F.px+(F.x-F.px)*s,F.py+(F.y-F.py)*s];}
  function mesto(u){
    if(u.pr!==undefined&&N.sef&&N.sef.st!=='pada'){var a=u.pr/u.prN*Math.PI*2+N.t*(.55+tez*.12);return[N.sef.x+Math.cos(a)*(N.sef.r0+29),N.sef.y+Math.sin(a)*(N.sef.r0+23)];} // чувар кружи око великог
    if(u.vk)return vrtMesto(u.vk[0],u.vk[1],u.vk[2]);
    var q=FX(N.C[u.c]);return[q[0]+u.k*SX,q[1]+u.r*SY];}
  function postavi(u){if(uStroju(u)){var q=mesto(u);u.x=q[0];u.y=q[1];}}
  function levo(F){return Math.max(F.L,RUB+N.otok*(N.d.otok?N.d.otok.max:0));}   // докле чета сме: у запушеном носу зидови сузе поље
  function desno(F){return Math.min(F.R,W-RUB-N.otok*(N.d.otok?N.d.otok.max:0));}
  function takt(F,ci){return(M.takt[1]+(M.takt[0]-M.takt[1])*Math.pow(Math.min(1,brMalih(N.C.length>1?ci:undefined)/F.n0),.85))/krugBrze();} // што их је мање, Бубањ бије брже
  var BUBANJ=[196,175,165,147];
  function mars(dt){
    N.C.forEach(function(F,ci){
      var mn=1e9,mx=-1e9,ima=false,g,L,R,a,b;
      if(F.guraj>0){g=Math.min(F.guraj,230*dt);F.guraj-=g;if(F.y-g<F.y0){g=Math.max(0,F.y-F.y0);F.guraj=0;}F.y-=g;F.py-=g;}
      F.t+=dt;
      if(F.t<F.T)return;
      N.u.forEach(function(u){if(u.st==='ulaz'&&!u.velik&&!u.poj&&u.c===ci)ima=true;});
      F.px=F.x;F.py=F.y;F.t=0;F.T=takt(F,ci);F.poza^=1;F.br++;F.sp++;
      if(N.t-N.zvukT>.11){N.zvukT=N.t;Igre.zvuk([[BUBANJ[F.br%4],0,.1,.075]]);}
      if(ima)return; // док чета улеће, само тапка у месту
      if(F.vrt){F.y+=M.spust*M.korak/80;return;} // чета која се врти силази полако, без корака у страну
      N.u.forEach(function(u){if(uStroju(u)&&u.pr===undefined&&u.c===ci){mn=Math.min(mn,u.k);mx=Math.max(mx,u.k);}});
      if(mn>mx)return;
      L=levo(F);R=desno(F);a=F.x+mn*SX;b=F.x+mx*SX;
      if(b-a>R-L-M.korak){ // зидови су толико близу да чета нема куд: сваки четврти откуцај силази
        F.x+=stegni((L+R)/2-(a+b)/2,-M.korak,M.korak);if(F.sp>=4){F.y+=M.spust;F.sp=0;}return;}
      if(a<L-1)F.x+=Math.min(M.korak*1.6,L-a);
      else if(b>R+1)F.x-=Math.min(M.korak*1.6,b-R);
      else if((F.smer>0?b:a)+F.smer*M.korak>R||(F.smer>0?b:a)+F.smer*M.korak<L){F.y+=M.spust;F.smer=-F.smer;F.sp=0;}
      else F.x+=F.smer*M.korak;
    });
  }
  function slobodnoMesto(u){ // место у строју за уљеза који се враћа: своје, ако је још у пољу и празно, иначе најближе
    if(u.pr!==undefined||u.vk)return;
    var F=N.C[u.c],naj=null,bod=1e9,k,r,x,b,zau={};
    N.u.forEach(function(q){if(q!==u&&q.c===u.c&&!q.velik&&q.pr===undefined&&(uStroju(q)||q.st==='vraca'||q.st==='ulaz'||q.st==='roni'||q.st==='zalep'||q.st==='kradi'||q.st==='nosi'))zau[q.k+','+q.r]=1;});
    for(r=0;r<Math.max(F.red,3);r++)for(k=-9;k<16;k++){
      x=F.x+k*SX;if(x<levo(F)||x>desno(F)||zau[k+','+r])continue;
      b=Math.abs(k-u.k)+Math.abs(r-u.r)*1.5;if(b<bod){bod=b;naj=[k,r];}}
    if(naj){u.k=naj[0];u.r=naj[1];}
  }
  function vrati(u){pustiKuglicu(u);u.st='vraca';u.t=0;u.x0=u.x;u.y0=u.y;u.rot=0;if(!u.velik)slobodnoMesto(u);}
  function sefMesto(u){u.x=W/2+Math.sin(u.w)*u.am;u.y=u.yb+Math.sin(N.t*2.1)*3;}
  function najnizi(){var y=0;N.u.forEach(function(u){if(uStroju(u)||u.st==='sef')y=Math.max(y,u.y+(u.velik?u.r0-8:0));});return y;}
  function potisni(g){N.C.forEach(function(F){F.guraj+=g;});if(N.sef)N.sef.dig=Math.max(N.sef.dig,g*.85);} // цела чета, и велики са њом, иде нагоре
  function pojacanja(dt){ // док је рупа на Зиду отворена, кроз њу стижу нови
    var F,u,p=N.d.talasi[N.talas].poj,n=brMalih(),z,i;
    if(!N.seg||!N.kvota||N.zatvT>=N.kvota||!p)return;
    N.pojT-=dt*(n<3?2.2:1);
    if(N.pojT>0||n>=(N.sef?N.d.talasi[N.talas].prsten:[10,13,16][tez]))return;
    N.pojT=poT(N.d.poj)*izmedju(.85,1.2);
    u=noviUljez('123'.indexOf(p.charAt(N.pojBr++%p.length)),0,0,0);u.ux=ulazX(0);u.poj=1;
    if(N.sef&&N.sef.vrsta==='kralj'&&N.sef.st==='sef'){z={};N.u.forEach(function(q){if(q.pr!==undefined&&ziv(q))z[q.pr]=1;});for(i=0;z[i];i++);u.pr=i;u.prN=N.d.talasi[N.talas].prsten;}
    else{F=N.C[0];u.k=Math.round((u.ux-F.x)/SX);slobodnoMesto(u);}
    N.u.push(u);N.ukTalas++;Igre.zvuk([[523,0,.05,.03],[392,.05,.07,.03]]);
  }

  /* ---------- Ипсилонке, нити и сапуница ---------- */
  function hitac(){ // шта се следеће баца: мехурић кад је изнад Гутача масна љуска, нит кад је изнад њега отворен део рупе, иначе Ипсилонка; тако се ништа не потроши узалуд
    var p=N.p,x=p.x+7*p.smer;
    if(p.sap>0&&N.u.some(function(u){return u.ljuska&&meta(u)&&Math.abs(u.x-x)<SAP_R-8;}))return'sap';
    return p.nit>0&&otvoreni().some(function(i){return Math.abs(segX(i)-x)<40;})?'nit':'';
  }
  function baci(){
    var p=N.p,v=hitac();
    N.ips.push({x:p.x+7*p.smer,y:426,vx:0,t:0,vr:v});p.hlad=M.hlad;p.baca=0;K.tap=0;N.bacio++;
    if(v==='nit')p.nit--;else if(v==='sap')p.sap--;
    Igre.zvuk(v==='sap'?[[523,0,.05,.04],[659,.05,.06,.035]]:v==='nit'?[[587,0,.05,.04],[784,.04,.07,.04]]:[[740,0,.04,.04],[988,.03,.06,.035]]);
  }
  function odlepi(x,y,vx){N.cestice.push({x:x,y:y,vx:vx===undefined?izmedju(-60,60):vx,vy:-40,t:0,T:.8,ips:1,g:260});} // Ипсилонка која се није залепила пада
  function skiniLjusku(u){u.ljuska=0;[-1,1].forEach(function(s){N.cestice.push({x:u.x+s*5,y:u.y-7,vx:s*70,vy:-90,t:0,T:.7,ljuska:s,g:420});});}
  function obori(u){u.st='pada';u.t=0;u.vy=-46;u.nad=0;u.x0=u.x;prsni(u.x,u.y,'#cfeeff',7);}
  function pogodak(u,q){
    u.trza=.22;
    if(u.st==='lopov'){ // крадљивац испусти звездицу
      N.zvezda={x:u.x,y:u.y+4,vy:-30,st:'pada',t:0};N.zvT=true;Igre.zvuk('zvezdaTu');
    }
    pustiKuglicu(u);
    if(u.omot){ // са омотача Ипсилонка склизне, али заголица
      odlepi(q.x,q.y);golicaj(1);Igre.zvuk([[247,0,.05,.05],[294,.04,.06,.05]]);prsten(q.x,q.y);if(!N.tacka)savet('omot','Склизне, али голица!',3);return;}
    if(u.plast){ogrtacPogodak(u,q);return;}
    if(u.ljuska>0&&N.d.sapun){odlepi(q.x,q.y);Igre.zvuk([[330,0,.04,.05],[262,.04,.05,.04]]);if(sl()<.3)natpis(u.x,u.y-14,'Склизнула!',.8);return;} // масна љуска
    if(u.ljuska>0){Igre.zvuk([[330,0,.05,.07],[220,.04,.07,.06]]);skiniLjusku(u);prsten(q.x,q.y);return;}
    u.nal.push([stegni(q.x-u.x,-8,8)*(u.velik?2:.4)+(u.velik?izmedju(-9,9):0),u.velik?izmedju(-12,16):1,izmedju(-.5,.5)]);
    Igre.zvuk('nalepi');
    if(u.vrsta==='najveci')najveciPogodak(u);
    if(u.nal.length>=(N.alb&&!u.velik?(poznat(u)?1:poT(N.d.album.treba)):u.treba)){
      if(u.preruseno)u.preruseno=0;
      if(u.velik)padVelikog(u);
      else{obori(u);if(N.alb&&poznat(u))lanac(u);}
    }else prsten(q.x,q.y);
  }
  function padVelikog(u){
        obori(u);u.go=0;u.plast=null;N.trese=.3;poeni+=50;natpis(u.x,u.y-34,'Облепљен!',1.4);Igre.zvuk('budi');crtajPoene();
        N.u.forEach(function(m){if(m.pr===undefined)return;var q=mesto(m);m.pr=undefined;m.nad=0;m.k=Math.round((q[0]-N.C[0].x)/SX);m.r=0;if(uStroju(m))vrati(m);else slobodnoMesto(m);});
  }
  function pukni(q){ // мехурић сапунице прсне и скине масну љуску свима у кругу
    var n=0;
    N.u.forEach(function(u){if(u.ljuska&&meta(u)&&duzina(u.x-q.x,u.y-q.y)<SAP_R){skiniLjusku(u);u.trza=.22;n++;}});
    N.cestice.push({x:q.x,y:q.y,vx:0,vy:0,t:0,T:.45,krug:SAP_R});
    for(var i=0;i<9;i++)N.cestice.push({x:q.x+izmedju(-20,20),y:q.y+izmedju(-16,16),vx:izmedju(-60,60),vy:izmedju(-50,30),t:0,T:izmedju(.5,.9),pena:izmedju(2.5,5.5)});
    Igre.zvuk(n?[[784,0,.05,.06],[1047,.04,.06,.05],[1319,.08,.08,.04]]:[[659,0,.05,.04]]);
    if(n){nauci('sapun');poeni+=n*5;crtajPoene();}
  }
  var SAP_R=60;
  function ipsilonke(dt){
    var i,j,q,u,naj,d,mx,my,kraj,v;
    for(i=N.ips.length-1;i>=0;i--){q=N.ips[i];q.t+=dt;q.y-=LET*(q.vr==='sap'?.8:1)*(1-.24*N.dah)*dt;q.x+=N.tok*dt;
      if(M.pomoc){naj=26;d=0; // Ипсилонка пасује на свог уљеза: на лакшим тежинама мало скрене ка њему
        if(q.vr==='nit')N.seg.forEach(function(s,k){v=segX(k)-q.x;if(!s&&Math.abs(v)<naj+20){naj=Math.abs(v)-20;d=v;}});
        else for(j=0;j<N.u.length;j++){u=N.u[j];if(!meta(u)||u.y>q.y-6||u.y<q.y-170)continue;if(Math.abs(u.x-q.x)<naj){naj=Math.abs(u.x-q.x);d=u.x-q.x;}}
        if(naj===26&&N.kap&&N.d.trep.zove&&q.y<230&&Math.abs(N.kap.x-q.x)<36)d=N.kap.x-q.x;
        if(naj>5||q.vr==='nit')q.x+=stegni(d,-M.pomoc*dt,M.pomoc*dt);}
      kraj=q.y<30||q.x>W-6;
      if(N.kap&&N.d.trep.zove&&N.kap.f<.1&&Math.abs(q.x-N.kap.x)<14&&q.y<kapakIvica(q.x)+30){kraj=true;prsten(q.x,q.y);trepni();} // чим нешто дотакне дугу трепавицу, капак се сам спусти
      else if(N.kap&&q.y<kapakIvica(q.x)+(N.kap.f>.1?2:12)){kraj=true;if(N.kap.f>.1)odlepi(q.x,q.y+8);else prsten(q.x,q.y);}
      if(!kraj&&ekranRadi()){v=ekranGde();if(Math.abs(q.x-v[0])<v[2]+3&&Math.abs(q.y-v[1])<11){odlepi(q.x,q.y);Igre.zvuk([[494,0,.04,.05],[370,.04,.05,.05]]);kraj=true;savet('ekran','Екран га крије: позови трептај!',4);}}
      if(!kraj&&(N.zal.length||N.hrana.length))kraj=hranaPogodjena(q);
      if(q.vr==='nit'&&q.y<ZID_Y+2){zatvori(q);kraj=true;}
      if(!kraj&&N.trn&&q.y<N.trn.y&&Math.abs(q.x-W/2)<trnPola(q.y)+4){uTrn(q);kraj=true;}
      if(!kraj&&N.para&&Math.abs(q.x-N.para.x)<34&&Math.abs(q.y-N.para.y)<13){pokisi();kraj=true;}
      for(j=N.zrna.length-1;j>=0&&!kraj;j--){u=N.zrna[j]; // за полен се Ипсилонка не лепи
        if(u.st==='pada'&&Math.abs(u.x-q.x)<12&&Math.abs(u.y-q.y)<12){odlepi(q.x,q.y);u.vy=-46;u.vx+=q.x<u.x?26:-26;Igre.zvuk([[294,0,.04,.05],[349,.04,.05,.04]]);if(sl()<.25)natpis(u.x,u.y-12,'Полен није уљез!',.9);kraj=true;}}
      for(j=0;j<N.u.length&&!kraj;j++){u=N.u[j];if(!meta(u))continue;
        if(q.vr==='nit'&&tez===0&&!u.velik)continue;               // на „Лако” нит прође између уљеза
        v=u.omot?5:u.plast&&!(u.go>0)?9:0;mx=u.velik?u.r0+3+v:15;my=u.velik?u.r0+v:12;
        if(Math.abs(u.x-q.x)<mx&&Math.abs(u.y-q.y)<my){if(q.vr==='sap')pukni(q);else pogodak(u,q);kraj=true;}}
      for(j=N.kapi.length-1;j>=0&&!kraj;j--){u=N.kapi[j]; // Ипсилонка зауставља и капљицу
        if(!u.odb&&Math.abs(u.x-q.x)<9&&Math.abs(u.y-q.y)<11){prsni(u.x,u.y,'#d9b8ff',6);N.kapi.splice(j,1);poeni+=5;crtajPoene();Igre.zvuk('kap');kraj=q.vr!=='nit';}}
      if(kraj)N.ips.splice(i,1);
    }
  }
  function meta(u){return u.y>34&&(uStroju(u)||u.st==='ulaz'||u.st==='roni'||u.st==='zalep'||u.st==='vraca'||u.st==='sef'||u.st==='lopov'||u.st==='zrno'||u.st==='kradi'||u.st==='nosi');}

  /* ---------- шта уљези раде ---------- */
  function prviUKoloni(){ // у свакој колони само најнижи може да баци капљицу
    var L={},R=[],k;
    N.u.forEach(function(u){if(u.st!=='red')return;if(u.pr!==undefined||(u.vk&&u.y>N.C[0].y+70)){R.push(u);return;}if(u.vk)return;k=u.c+'_'+u.k;if(!L[k]||L[k].r<u.r)L[k]=u;});
    for(k in L)R.push(L[k]);return R;
  }
  function kapni(x,y,vx,brza,lepi){N.kapi.push({x:x,y:y,vx:vx||0,vy:M.kapV*(brza?1.25:lepi?.8:1)*(1+(krugBrze()-1)*.6),t:0,brza:brza,lepi:lepi});}
  function bacanje(dt){
    var L,u,naj,i;
    N.kapT-=dt;
    if(N.kapT<=0){N.kapT=izmedju(M.kapT[0],M.kapT[1]);
      if(N.kapi.length<M.kapMax){L=prviUKoloni();
        if(L.length){
          if(sl()<M.cilja){naj=1e9;L.forEach(function(q){if(Math.abs(q.x-N.p.x)<naj){naj=Math.abs(q.x-N.p.x);u=q;}});}
          else u=L[Math.floor(sl()*L.length)];
          if(u&&!u.nad)u.nad=.36;}}}
    for(i=0;i<N.u.length;i++){u=N.u[i];if(!u.nad)continue; // пре капљице уљез надме образе
      u.nad-=dt;if(u.nad>0)continue;u.nad=0;
      if(u.st==='red'){kapni(u.x,u.y+12,0,u.v===1);Igre.zvuk([[587,0,.05,.03],[440,.04,.06,.03]]);}
      else if(u.st==='sef'){
        if(u.vrsta==='sluzav'||u.izgled==='sluzav')(tez===2?[-1,0,1]:[-1,1]).forEach(function(s){kapni(u.x+s*14,u.y+u.r0,s*40+stegni(N.p.x-u.x,-90,90)*.3,false,true);}); // лепљива слуз
        else [-1,0,1].concat(tez===2?[-2,2]:[]).forEach(function(s){kapni(u.x+s*10,u.y+u.r0,s*42,false);});
        Igre.zvuk([[294,0,.08,.06],[233,.06,.1,.06]]);}
    }
  }
  function roni(){return N.d.kuglice?poT(N.d.kuglice.roni):M.roni;}
  function ronjenje(dt){ // понеки уљез изађе из строја и полети на лика, а у нивоу са куглицама по куглицу
    var n=0,L,i,u,R=roni(),s,kg=N.d.kuglice;
    N.u.forEach(function(u){if(u.st==='roni'||u.st==='sprema'||u.st==='zalep'||u.st==='kradi'||u.st==='nosi')n++;});
    N.roniT-=dt;
    if(N.roniT<=0&&(N.talas>0||tez===2||kg)){N.roniT=R[0]*izmedju(.75,1.25);
      if(n<R[2]){L=N.u.filter(function(u){return u.st==='red'&&!u.ljuska;});
        if(L.length>(kg?0:1)){u=L[Math.floor(sl()*L.length)];u.st='sprema';u.t=0;Igre.zvuk([[880,0,.05,.04],[880,.1,.05,.04]]);}}}
    for(i=0;i<N.u.length;i++){u=N.u[i];
      if(u.st==='sprema'){u.t+=dt;if(u.t>=.6){u.t=0;
        if(kg){u.kg=biraKuglicu(u);if(u.kg<0){u.st='red';continue;}u.st='kradi';}
        else{u.st='roni';u.tx=N.p.x;}
        Igre.zvuk([[784,0,.09,.05],[587,.08,.1,.05],[392,.17,.16,.05]]);}}
      else if(u.st==='roni'){u.t+=dt;
        if(u.y<TRAKA_Y-30)u.tx+=stegni(N.p.x-u.tx,-60*dt,60*dt);
        u.y+=R[1]*krugBrze()*(1+.3*N.dah)*dt;u.x=stegni(u.x+stegni(u.tx-u.x,-R[1]*.62*dt,R[1]*.62*dt)+Math.cos(u.t*6)*46*dt,18,W-18);u.rot=Math.sin(u.t*9)*.3;
        s=zaklon(u.x,u.y+4,7);
        if(s&&N.d.stit==='balon'){izduvaj(s,2);Igre.zvuk([[220,0,.07,.07],[330,.05,.1,.06]]);natpis(u.x,u.y-16,'Одбио се!',.9);vrati(u);}
        else if(s&&STALNI[N.d.stit]){odlomi(s,u.x,u.y+8,15);Igre.zvuk([[196,0,.08,.07],[247,.06,.1,.05]]);natpis(u.x,u.y-16,'Одбио се!',.9);vrati(u);}
        else if(s){u.st='zalep';u.t=0;Igre.zvuk([[196,0,.12,.07],[165,.09,.16,.06]]);natpis(u.x,u.y-16,'Залепио се!',.9);}
        else if(N.p.nr<=0&&Math.abs(u.x-N.p.x)<27&&u.y>TLO-52){udar('ronilac');vrati(u);}
        else if(u.y>TLO-12){prsten(u.x,TLO-6);vrati(u);}}
      else if(u.st==='zalep'){u.t+=dt;u.x+=M.traka*dt;u.rot=Math.sin(u.t*26)*.16;if(u.t>3||u.x>W-14)vrati(u);}
      else if(u.st==='kradi'){u.t+=dt;s=N.kug[u.kg];
        if(!s||(s.st!=='dom'&&s.st!=='lezi')){vrati(u);continue;}
        u.y+=R[1]*krugBrze()*(1+.3*N.dah)*dt;u.x+=stegni(s.x-u.x,-R[1]*.7*dt,R[1]*.7*dt)+Math.cos(u.t*6)*30*dt;u.x=stegni(u.x,16,W-16);u.rot=Math.sin(u.t*9)*.25;
        if(u.y>TLO-64&&Math.abs(u.x-N.p.x)<34){natpis(u.x,u.y-16,'Уплашио се!',.8);Igre.zvuk([[523,0,.05,.05],[698,.05,.06,.05]]);vrati(u);} // Гутач стоји ту, па крадљивац одустане
        else if(u.y>=KUG_Y-14){if(Math.abs(u.x-s.x)<16){u.st='nosi';u.t=0;s.st='nosi';s.u=u;Igre.zvuk([[440,0,.06,.06],[523,.06,.06,.06]]);savet('kuglica','Облепи га док носи куглицу!',4);}else u.y=KUG_Y-14;}}
      else if(u.st==='nosi'){u.t+=dt;s=N.kug[u.kg];u.y-=poT(kg.nosi)*krugBrze()*(1-.3*N.dah)*dt;u.x=stegni(u.x+Math.sin(u.t*3)*16*dt,18,W-18);u.rot=Math.sin(u.t*5)*.1;
        s.x=u.x;s.y=u.y+19;
        if(u.y<42){s.st='nema';s.u=null;u.kg=-1;Igre.zvuk([[330,0,.1,.07],[262,.1,.14,.07]]);natpis(u.x,74,'Однео је куглицу!',1.1);vrati(u);bezKuglica();}}
    }
  }
  function velikiUljez(u,dt){
    var sam=!N.u.some(function(q){return ziv(q)&&!q.velik;}),ljut=u.nal.length/u.treba,g;
    u.w+=dt*(.55+ljut*.5+(sam?.35:0)+tez*.14)*krugBrze()*(u.go>0?(u.plast?.5-.04*u.nal.length:.32):1); // без омотача, огртача или екрана је збуњен, па је спор и не гађа
    if(u.plast&&!(u.go>0)){u.pa+=dt*.7;u.plT-=dt;if(u.plT<=0){u.plT=poT(N.d.plete);g=u.plast.indexOf(0);if(g>=0)u.plast[g]=1;}} // огртач се плете
    if(sam&&u.vrsta!=='omot'&&!u.plast)u.yb+=dt*(u.vrsta==='najveci'?2.5+tez*1.5:6+tez*3.5);                      // остао је сам: спушта се
    else if(sam)u.yb+=dt*(2+tez);
    if(u.dig>0){g=Math.min(u.dig,190*dt);u.dig-=g;u.yb=Math.max(u.yb0,u.yb-g);}
    if(u.go>0){u.go-=dt;if(u.go<=0){u.go=0;Igre.zvuk([[196,0,.1,.06],[262,.1,.1,.06],[330,.2,.14,.05]]);if(u.plast)noviOgrtac(u);else if(u.vrsta==='omot')u.omot=true;natpis(u.x,u.y+48,u.plast?'Опет се огрнуо!':u.vrsta==='omot'?'Опет се умотао!':'Опет је упалио екран!',1.1);}}
    sefMesto(u);
    if(u.go>0)return;
    u.gadja-=dt*(sam?1.25:1);
    if(u.gadja<=0){u.gadja=M.sefT*izmedju(.85,1.2);u.nad=.5;}
  }
  function lopov(dt){ // крадљивац носи звездицу преко врха поља; ако промакне, врати се
    var i,u,ima=false;
    for(i=N.u.length-1;i>=0;i--){u=N.u[i];if(u.st!=='lopov')continue;ima=true;
      u.t+=dt;u.x+=u.vx*dt;u.y=(N.kap?70:N.alb?78:54)+Math.sin(u.t*3.2)*5;
      if(u.x<-26||u.x>W+26){N.u.splice(i,1);N.lopovT=izmedju(6,8);}}
    if(ima||N.zvT||N.lopovBr>=4||(N.mt!==undefined&&N.talas%2))return; // у великој навали звездицу носе први, трећи и пети талас
    N.lopovT-=dt;
    if(N.lopovT<=0&&N.u.some(ziv)){N.lopovBr++;i=sl()<.5?-1:1;
      u=noviUljez(8,0,0,0);u.x=i<0?W+20:-20;u.y=54;u.vx=i*(62+tez*22);u.st='lopov';u.f=0;N.u.push(u);
      Igre.zvuk([[1047,0,.06,.045],[1319,.08,.06,.045],[1047,.16,.06,.045],[1319,.24,.06,.045]]);savet('lopov','Крадљивац носи звездицу!',3);}
  }

  /* ---------- заклони ---------- */
  function balonR(s){return BALON_R*(.42+.58*s.nap)*(1+.17*N.dah);}
  function zaklon(x,y,r){ // има ли на том месту заклона; враћа га
    var i,s,a,b,k,j;
    for(i=0;i<N.stit.length;i++){s=N.stit[i];
      if(s.nap!==undefined){if(!s.pao&&duzina(x-s.x,y-BALON_Y)<balonR(s)+r)return s;continue;}
      k=Math.floor((x-s.x)/ZC);j=Math.floor((y-(TRAKA_Y-ZR*ZC))/ZC);
      if(x<s.x-r||x>s.x+ZK*ZC+r||y<TRAKA_Y-ZR*ZC-r||y>TRAKA_Y+2)continue;
      for(a=-1;a<2;a++)for(b=0;b<2;b++)if(s.z[j+b]&&s.z[j+b][k+a])return s;}
    return null;
  }
  function odlomi(s,x,y,r){
    var j,k,n=0,cx,cy;
    if(s.vl<.45)r*=1.45; // сува слуз се лакше круни
    for(j=0;j<ZR;j++)for(k=0;k<ZK;k++){if(!s.z[j][k])continue;cx=s.x+(k+.5)*ZC;cy=TRAKA_Y-(ZR-j-.5)*ZC;
      if(duzina(cx-x,cy-y)<r){s.z[j][k]=false;n++;}}
    if(n)s.s=null;return n;
  }
  function izduvaj(s,puta){s.nap-=M.balon*(puta||1);s.trza=.25;if(s.nap<.12){s.nap=.05;s.pao=true;Igre.zvuk([[392,0,.08,.06],[262,.07,.14,.06]]);}}
  function dogradi(s){ // ћелије Зида израсту одоздо: прво место које има нешто испод себе
    var j,k,L=[];
    for(j=ZR-1;j>=0;j--){for(k=0;k<ZK;k++)if(!s.z[j][k]&&!(j===0&&(k<2||k>6))&&!(j===1&&(k<1||k>7))&&(j===ZR-1||s.z[j+1][k]))L.push([j,k]);if(L.length)break;}
    if(L.length){k=L[Math.floor(sl()*L.length)];s.z[k[0]][k[1]]=true;s.s=null;}
  }
  function zakloni(dt){
    var i,s,duz=STITOVA*RAZMAK_ST,v=M.traka*dt,vr=N.d.stit,sus=N.d.suvo;
    if(vr==='sluz'){
      if(sus){s=0;N.stit.forEach(function(q){s+=q.vl/STITOVA;});v*=.4+.6*s;} // сува трака иде спорије
      N.traka+=v;
      for(i=0;i<N.stit.length;i++){s=N.stit[i];s.x+=v;s.br+=dt;
        if(sus){s.vl=Math.max(0,s.vl-dt/poT(sus.sus));if(s.vl<.4){s.rast+=dt*(1-s.vl);if(s.rast>1.1){s.rast=0;okruni(s);}}
          if(s.slVl===undefined||Math.abs(s.slVl-s.vl)>.09)s.s=null;}
        if(s.x>W+24){N.stit[i]=noviStit(s.x-duz);if(sus)N.stit[i].vl=.55;}} // на десном крају слуз оде ка грлу, а са леве стране Метлар догура нову
    }else if(STALNI[vr]){for(i=0;i<N.stit.length;i++){s=N.stit[i];s.rast+=dt;if(s.rast>STALNI[vr][tez]){s.rast=0;dogradi(s);}}}
    else for(i=0;i<N.stit.length;i++){s=N.stit[i];s.nap=Math.min(1,s.nap+dt*[.07,.055,.045][tez]);if(s.trza>0)s.trza-=dt;if(s.pao&&s.nap>.5){s.pao=false;Igre.zvuk([[330,0,.06,.04],[440,.06,.08,.04]]);}}
    N.u.forEach(function(u){if(!uStroju(u)||u.y+11<TRAKA_Y-ZR*ZC-(vr==='balon'?20:0))return;
      N.stit.forEach(function(s){if(vr==='balon'){if(!s.pao&&duzina(u.x-s.x,u.y-BALON_Y)<balonR(s)+11)izduvaj(s,dt*4);}
        else if(u.x>s.x-14&&u.x<s.x+ZK*ZC+14)odlomi(s,u.x,u.y+3,13);});});
  }
  function okruni(s){ // сувој слузи отпадне зрнце са врха
    var j,k,L=[];for(j=0;j<ZR&&!L.length;j++)for(k=0;k<ZK;k++)if(s.z[j][k])L.push([j,k]);
    if(L.length){k=L[Math.floor(sl()*L.length)];s.z[k[0]][k[1]]=false;s.s=null;N.cestice.push({x:s.x+k[1]*ZC+3,y:TRAKA_Y-(ZR-k[0])*ZC,vx:izmedju(-10,10),vy:0,t:0,T:.8,b:'#cdb679',g:200});}
  }

  /* ---------- капљице ---------- */
  function kapljice(dt){
    var i,j,q,s,u,p=N.p,gotovo;
    for(i=N.kapi.length-1;i>=0;i--){q=N.kapi[i];q.t+=dt;q.y+=q.vy*(1+(q.odb?-.3:.34)*N.dah)*dt;q.x+=(q.vx+N.tok*.5)*dt;
      if(q.odb){ // одбијена капљица иде назад на уљезе
        gotovo=q.y<30||q.x<8||q.x>W-8;
        for(j=0;j<N.u.length&&!gotovo;j++){u=N.u[j];if(!meta(u)||u.velik)continue;
          if(Math.abs(u.x-q.x)<16&&Math.abs(u.y-q.y)<13){gotovo=true;poeni+=10;crtajPoene();
            if(u.st==='lopov'){N.zvezda={x:u.x,y:u.y+4,vy:-30,st:'pada',t:0};N.zvT=true;Igre.zvuk('zvezdaTu');}
            if(u.ljuska)skiniLjusku(u);else{obori(u);natpis(u.x,u.y-14,'Одбијена!',.8);}Igre.zvuk([[523,0,.05,.06],[392,.05,.07,.05]]);}}
        if(gotovo){prsni(q.x,q.y,'#bfe6ff',5);N.kapi.splice(i,1);}
        continue;}
      s=zaklon(q.x,q.y+4,2);
      if(s&&s.nap!==undefined){ // балончић је еластичан
        izduvaj(s,1);u=(q.x-s.x)/balonR(s);q.vx=u*95+izmedju(-12,12);q.vy=-Math.abs(q.vy)*.95;q.odb=1;q.y-=3;Igre.zvuk([[440,0,.05,.06],[587,.04,.07,.05]]);continue;}
      if(s&&odlomi(s,q.x,q.y+4,M.rusi)){prsni(q.x,q.y,{cigla:'#f2c9a8',suza:'#bfe6ff',album:'#d9a86c'}[N.d.stit]||'#cfe07a',5);Igre.zvuk([[175,0,.06,.05]]);N.kapi.splice(i,1);continue;}
      if(p.nr<=0&&!N.kija&&Math.abs(q.x-p.x)<17&&q.y>440&&q.y<TLO-4){N.kapi.splice(i,1);udar('kap');return;} // удар склања и околне капљице, па се низ мења
      if(q.y>TLO-3||q.x<8||q.x>W-8){
        if(q.lepi&&q.y>TLO-3){N.barice.push({x:q.x,t:0});if(N.barice.length>5)N.barice.shift();Igre.zvuk([[131,0,.09,.06]]);}
        prsni(q.x,Math.min(q.y,TLO-3),q.lepi?'#b9d26a':'#d9b8ff',4);N.kapi.splice(i,1);}
    }
    for(i=N.barice.length-1;i>=0;i--){q=N.barice[i];q.t+=dt;if(q.t>BARICA_T)N.barice.splice(i,1);}
  }
  var BARICA_T=6;

  /* ---------- облепљени уљези, Гутачеве руке и залогаји ---------- */
  var USTA_Y=484;
  function dohvat(u){return Math.abs(u.x-N.p.x)<M.doseg+(u.velik?14:0)&&u.y>TLO-(u.velik?66:58);}
  function pojeden(u){
    var p=N.p,bod;
    N.pojeo++;N.uTalasu++;p.zvace=.55;p.sit=Math.min(1,p.sit+(u.velik?.6:.05));
    if(u.uLetu)N.niz++;else N.niz=0;
    N.najNiz=Math.max(N.najNiz,N.niz);
    bod=u.velik?300:10*Math.max(1,Math.min(5,N.niz));
    poeni+=bod;crtajPoene();
    if(N.niz===5)natpis(p.x,416,'Пет у низу! +'+bod,1.2);
    else natpis(p.x+izmedju(-14,14),424,'+'+bod,.8);
    var k=Math.pow(1.0595,Math.min(N.niz,12)*2);
    Igre.zvuk(u.velik?[[131,0,.12,.1],[98,.1,.2,.1]]:[[262*k,0,.05,.07],[392*k,.05,.07,.06]]);
    for(var i=0;i<5;i++)N.cestice.push({x:p.x+izmedju(-8,8),y:USTA_Y,vx:izmedju(-60,60),vy:izmedju(-90,-30),t:0,T:.45,b:BOJA_ULJ[u.v][0],g:300});
    nauci('guta');slikaj(u);
    if(N.d.kasalj&&!u.velik)golicaj(1);
    if(u.velik){N.trese=.35;p.podrig=1.1;}
  }
  function nalepljeni(dt){
    var i,u,p=N.p,q,k,blizu=0;
    for(i=N.u.length-1;i>=0;i--){u=N.u[i];
      if(u.trza>0)u.trza-=dt;
      if(u.st==='pada'){u.t+=dt;
        u.vy=Math.min(u.velik?95:(tez===0?96:120),u.vy+230*dt);u.y+=u.vy*(1+.25*N.dah)*dt;u.rot=Math.sin(u.t*4+u.f)*.35;
        u.x=stegni(u.x+(Math.sin(u.t*2.6+u.f)*9+N.tok*.4)*dt,20,W-20);
        if(tez===0&&Math.abs(p.x-u.x)<80)u.x+=stegni(p.x-u.x,-26*dt,26*dt);
        if(u.y>370&&Math.abs(u.x-p.x)<90)blizu=1;
        if(u.y>=TLO-(u.velik?u.r0-3:9)){u.y=TLO-(u.velik?u.r0-3:9);u.st='lezi';u.t=0;u.rot=0;N.pali++;prsten(u.x,TLO-4);
          if(u.velik){N.trese=.4;Igre.zvuk([[82,0,.2,.12],[65,.1,.3,.1]]);}else{Igre.zvuk('tup');N.niz=0;}}
      }
      else if(u.st==='lezi'){u.t+=dt;
        if(Math.abs(u.x-p.x)<90)blizu=1;
        k=M.budi*(u.velik?1.8:1);
        if(u.t>=k&&!(u.velik&&tez===0)){ // скинуо је налепницу и враћа се у строј
          u.nal=u.velik?u.nal.slice(0,Math.floor(u.treba*.6)):[];Igre.zvuk('uljez');natpis(u.x,u.y-20,'Скинуо је налепницу!',1.1);
          for(k=0;k<3;k++)N.cestice.push({x:u.x,y:u.y,vx:izmedju(-50,50),vy:-80,t:0,T:.8,ips:1,g:160});
          vrati(u);continue;}
      }
      if((u.st==='pada'||u.st==='lezi')&&dohvat(u)){
        if(u.velik){ // велики иде залогај по залогај
          if(u.st==='pada'&&u.y<TLO-u.r0-6)continue;
          q=(u.x<p.x?-1:1);if(Math.abs(u.x-p.x)<4&&p.x>W/2)q=-1;k=stegni(p.x+q*(u.r0*.8+22),20,W-20);u.x+=stegni(k-u.x,-190*dt,190*dt); // стане поред Гутача, да се види како га једе
          u.t=0;u.grizT+=dt;blizu=1;if(u.grizT>=.34){u.grizT=0;u.griz++;u.r0-=4.6;u.y=TLO-(u.r0-3);u.st='lezi';p.zvace=.4;N.trese=.12;Igre.zvuk([[175,0,.06,.09],[131,.05,.09,.08]]);
            for(k=0;k<6;k++)N.cestice.push({x:(u.x+p.x)/2,y:TLO-18,vx:izmedju(-90,90),vy:izmedju(-120,-30),t:0,T:.5,b:BOJA_ULJ[9][0],g:300});
            if(u.griz>=4){u.st='hvata';u.h=0;u.hx=u.x;u.hy=u.y;u.uLetu=true;}}
        }else{u.uLetu=u.st==='pada';u.st='hvata';u.h=0;u.hx=u.x;u.hy=u.y;}
      }
      if(u.st==='hvata'){blizu=1;u.h+=dt/.19;q=glatko(Math.min(1,u.h));u.x=u.hx+(p.x-u.hx)*q;u.y=u.hy+(USTA_Y-u.hy)*q;u.rot+=dt*8;
        if(u.h>=1){N.u.splice(i,1);pojeden(u);}}
      else if(u.st==='odleti'){u.t+=dt;u.x+=u.vx*dt;u.y+=u.vy*dt;u.rot+=u.vr*dt;if(u.y<-50||u.t>2)N.u.splice(i,1);}
      else if(u.st==='ulaz'){u.t+=dt;ulet(u);}
      else if(u.st==='vraca'){u.t+=dt;q=Math.min(1,u.t/1.05);
        if(u.velik)k=[W/2+Math.sin(u.w)*u.am,u.yb];else k=mesto(u);
        u.x=u.x0+(k[0]-u.x0)*glatko(q)+Math.sin(q*Math.PI)*(u.x0<W/2?-1:1)*26;u.x=stegni(u.x,16,W-16);u.y=u.y0+(k[1]-u.y0)*glatko(q);
        if(q>=1){u.st=u.velik?'sef':'red';u.t=0;}}
    }
    p.usta=stegni(p.usta+(blizu?dt:-dt)/.1,0,1);
  }
  function ulet(u){ // лет од улаза до места у строју
    var T=1.05,q=stegni(u.t/T,0,1),x0=u.ux,m=u.velik?[W/2+Math.sin(u.w)*u.am,u.yb]:mesto(u),a=(1-q)*5.2*(u.od?-1:1),R=(u.poj?26:70)*(1-q)*Math.min(1,q*3);
    var k=glatko(q);
    u.x=x0+(m[0]-x0)*k+Math.sin(a)*R;u.y=-34+(m[1]+34)*k+(1-Math.cos(a))*R*.7*(q<1?1:0);u.rot=(1-q)*a*.5;
    if(q>=1){u.st=u.velik?'sef':'red';u.t=0;u.rot=0;}
  }

  /* ---------- звездица, перце и кијање ---------- */
  function zvezdica(dt){
    var z=N.zvezda,p=N.p;if(!z)return;
    z.t+=dt;
    if(z.st==='pada'){z.vy=Math.min(105,z.vy+200*dt);z.y+=z.vy*dt;if(z.y>=TLO-11){z.y=TLO-11;z.st='lezi';z.t=0;}}
    else if(z.t>M.zvLezi){N.zvezda=null;N.zvT=false;N.lopovT=izmedju(3,5);return;}
    if(z.y>434&&Math.abs(z.x-p.x)<36){N.zvezda=null;N.zv++;poeni+=100;crtajPoene();Igre.zvuk('zvezda');natpis(p.x,418,'+100',1);prsni(z.x,z.y,'#ffcc33',10);}
  }
  function perce(dt){ // перце заголица нос: кад га Гутач ухвати, нос кине
    var q=N.pero,p=N.p,y,ot=N.d.otok;
    if(N.d.mesto!=='nos'||N.d.pero===false)return;
    if(!q){
      N.perT+=dt;y=najnizi();
      if(N.perBr<(ot?poT(N.d.peraN):M.pera)&&!N.kija&&N.perT>(ot?7:9)&&N.u.some(ziv)&&(N.uTalasu>=N.ukTalas*(.4+.3*N.perBr)||y>300||(ot&&N.otok>.55))){
        N.perBr++;N.perT=0;N.pero={x:izmedju(70,W-70),y:-10,t:0,x0:0,st:'pada'};N.pero.x0=N.pero.x;Igre.zvuk([[1568,0,.09,.035],[1319,.1,.09,.035],[1568,.2,.14,.035]]);savet('pero','Ухвати перце!',4);}
      return;}
    q.t+=dt;
    if(q.st==='pada'){q.y+=(46+tez*8)*dt;q.x=stegni(q.x0+Math.sin(q.t*1.7)*38,20,W-20);if(q.y>=TLO-8){q.y=TLO-8;q.st='lezi';q.t2=0;}}
    else{q.t2+=dt;if(q.t2>7-tez*1.5){N.pero=null;return;}}
    if(q.y>436&&Math.abs(q.x-p.x)<36){N.pero=null;nauci('pero');zagolicaj('kija');}
  }
  var APCIHA=1.15;     // колико дува; „Ах... ах...” траје ah секунди
  var KAS_Y=236;       // кашаљ избаци све што је испод ове висине
  function zagolicaj(vrsta){
    N.kija={t:0,bum:false,vrsta:vrsta,ah:vrsta==='kija'?1.05:.7};
    Igre.zvuk(vrsta==='kija'?[[330,0,.16,.07],[392,.22,.16,.07],[494,.5,.3,.08]]:[[196,0,.12,.09],[220,.2,.14,.09],[262,.42,.2,.09]]);
  }
  function oduvaj(u){pustiKuglicu(u);u.st='odleti';u.t=0;u.vx=izmedju(-110,110);u.vy=-izmedju(300,430);u.vr=izmedju(-14,14);u.nad=0;}
  function kijanje(dt){
    var q=N.kija,r,n=0,L=[],kas;if(!q)return;
    kas=q.vrsta==='kasalj';
    q.t+=dt;
    if(!q.bum&&q.t>=q.ah){q.bum=true;N.trese=.75;N.blesak=.35;
      Igre.zvuk(kas?[[220,0,.09,.13],[131,.02,.16,.12],[196,.2,.09,.12],[110,.22,.2,.12],[165,.4,.1,.09],[98,.42,.26,.09]]:
        [[1244,0,.05,.1],[330,.03,.1,.12],[988,.05,.05,.08],[247,.08,.16,.12],[784,.1,.06,.07],[196,.16,.26,.11],[587,.18,.08,.05],[147,.28,.34,.09],[440,.3,.1,.035]]);
      N.kapi.forEach(function(k){prsni(k.x,k.y,'#d9b8ff',3);});N.kapi=[];
      N.u.forEach(function(u){if(u.st==='roni'||u.st==='zalep'||u.st==='zrno'||u.st==='kradi'||u.st==='nosi'||(u.st==='vraca'&&!u.velik)){oduvaj(u);n++;}});
      if(kas)N.u.forEach(function(u){if(uStroju(u)&&u.y>KAS_Y){oduvaj(u);n++;}});
      // издува се најнижи ред, а ако је он скоро празан, и ред изнад њега
      N.u.forEach(function(u){if(uStroju(u)&&u.pr===undefined&&L.indexOf(u.r)<0)L.push(u.r);});L.sort(function(a,b){return b-a;});
      while(n<(kas?3:4)&&(r=L.shift())!==undefined)N.u.forEach(function(u){if(uStroju(u)&&u.r===r){oduvaj(u);n++;}});
      N.uTalasu+=n;N.pojeo+=n;poeni+=n*10;crtajPoene();if(n)natpis(W/2,300,'Избачено: '+n,1.4);
      potisni(88);
      if(N.sef&&N.sef.omot&&N.sef.st==='sef'){N.sef.omot=false;N.sef.go=poT(N.d.go);nauci('omot');natpis(N.sef.x,N.sef.y+48,'Сад га лепи!',1.6);
        for(r=0;r<16;r++)N.cestice.push({x:N.sef.x+izmedju(-30,30),y:N.sef.y+izmedju(-26,26),vx:izmedju(-120,120),vy:-izmedju(60,240),t:0,T:izmedju(.5,1),b:'#b9d26a'});}
      if(N.d.stit==='sluz')N.stit=N.stit.map(function(s){return noviStit(s.x);}); // нова слуз
      else if(N.d.stit==='balon')N.stit.forEach(function(s){s.nap=1;s.pao=false;});
      N.zrna=[];N.barice=[];N.otokC=0;N.otokT=0;
      if(N.mer)N.mer.n=0;
    }
    if(q.t>=q.ah+APCIHA)N.kija=null;
  }

  /* ---------- правила појединих нивоа ---------- */
  function disanje(dt){ // кратак удах вуче све надоле, а дуг издах гура нагоре
    if(!N.d.dah)return;
    N.dahT=(N.dahT+dt)%5.4;var u=N.dahT/5.4;
    N.dah=N.d.dah*(u<.36?Math.sin(Math.PI*u/.36):-Math.sin(Math.PI*(u-.36)/.64));
  }
  function golicaj(n){ // Мехови се голицају: кад се мера напуни, на поду засветли тачка
    if(!N.mer||N.mer.vrsta!=='kasalj'||N.tacka||N.kija)return;
    N.mer.n=Math.min(N.mer.max,N.mer.n+n);
    if(N.mer.n>=N.mer.max){var x,i=0;do x=izmedju(46,W-46);while(Math.abs(x-N.p.x)<90&&i++<40);
      N.tacka={x:x,t:0,d:0};Igre.zvuk([[659,0,.08,.05],[784,.08,.08,.05],[988,.16,.16,.05]]);savet('tacka','Стани на тачку: кашаљ!',5);}
  }
  function tackica(dt){
    var q=N.tacka;if(!q||N.kija)return;
    q.t+=dt;q.d=Math.abs(N.p.x-q.x)<20?q.d+dt:0;
    if(q.d>=.28){N.tacka=null;nauci('tacka');zagolicaj('kasalj');}
  }
  // полен: безопасна жута зрнца; Гутач их купи, а нос се голица док не кине
  function polen(dt){
    var d=N.d.polen,i,q,u,p=N.p;if(!d)return;
    N.zrnoT-=dt;
    if(N.zrnoT<=0&&!N.kija&&N.stanje==='tece'){N.zrnoT=poT(d.T)*izmedju(.7,1.3);
      if(sl()<poT(d.oci)&&brMalih()>2){u=noviUljez(1,3,0,0);u.st='zrno';u.preruseno=1;u.x=izmedju(40,W-40);u.y=-14;u.x0=u.x;N.u.push(u);N.ukTalas++;}
      else N.zrna.push({x:izmedju(22,W-22),y:-14,vx:0,vy:44,t:0,f:sl()*6,r:izmedju(7.4,9.4),st:'pada'});}
    for(i=N.zrna.length-1;i>=0;i--){q=N.zrna[i];q.t+=dt;
      if(q.st==='pada'){q.vy+=(46-q.vy)*Math.min(1,dt*1.8);q.vx*=1-Math.min(1,dt*1.6);q.y+=q.vy*dt;q.x=stegni(q.x+(q.vx+Math.sin(q.t*1.5+q.f)*15)*dt,16,W-16);
        if(zaklon(q.x,q.y+5,2)){q.st='nosi';prsten(q.x,q.y);}
        else if(q.y>=TLO-8){q.y=TLO-8;q.st='lezi';q.t=0;}}
      else if(q.st==='nosi'){q.x+=M.traka*1.6*dt;if(q.x>W+12||q.t>40){N.zrna.splice(i,1);continue;}} // трака га носи ка грлу
      else if(q.t>5){N.zrna.splice(i,1);continue;}
      if(q.st!=='nosi'&&q.y>438&&Math.abs(q.x-p.x)<34&&!N.kija){N.zrna.splice(i,1);p.zvace=.3;poeni+=5;crtajPoene();N.mer.n++;nauci('polen');Igre.zvuk([[523,0,.05,.05],[659,.05,.06,.045]]);prsni(q.x,q.y,'#ffd84a',5);
        if(N.mer.n>=N.mer.max)zagolicaj('kija');}}
    for(i=0;i<N.u.length;i++){u=N.u[i];if(u.st!=='zrno')continue;u.t+=dt;u.y+=54*dt;u.x=stegni(u.x0+Math.sin(u.t*1.5)*24,18,W-18);
      if(u.y>232){u.preruseno=0;prsni(u.x,u.y,'#ffd84a',9);natpis(u.x,u.y-14,'Прерушен уљез!',1);Igre.zvuk('uljez');
        if(tez===0)vrati(u);else{u.st='roni';u.t=0;u.tx=p.x;}}}
  }
  // сув ваздух: облак паре који се може погодити; из њега пада киша и влажи слуз испод себе
  function parica(dt){
    var d=N.d.suvo,q,s;if(!d)return;
    if(N.para){q=N.para;q.t+=dt;q.x+=q.vx*dt;q.y=306+Math.sin(q.t*1.6)*5;if(q.x<-50||q.x>W+50){N.para=null;N.paraT=poT(d.para)*.6;}}
    else if(!N.kisa&&N.stanje==='tece'){N.paraT-=dt;if(N.paraT<=0){s=sl()<.5?-1:1;N.para={x:s<0?W+44:-44,y:306,vx:s*(30+tez*7),t:0};savet('para','Погоди облак паре изнад слузи!',5);}}
    if(N.kisa){q=N.kisa;q.t+=dt;
      N.stit.forEach(function(s){if(Math.abs(s.x+ZK*ZC/2-q.x)<56){s.vl=Math.min(1,s.vl+dt*1.1);s.rast+=dt*26;while(s.rast>1){s.rast-=1;dogradi(s);}}});
      N.kapi=N.kapi.filter(function(k){if(k.y>q.y&&Math.abs(k.x-q.x)<46){prsni(k.x,k.y,'#a8dcf5',4);poeni+=5;return false;}return true;});
      if(q.t>2.6){N.kisa=null;N.paraT=poT(d.para);crtajPoene();}}
  }
  function pokisi(){N.kisa={x:N.para.x,y:N.para.y,t:0};N.para=null;poeni+=20;crtajPoene();nauci('para');natpis(N.kisa.x,N.kisa.y-22,'Влага!',1);Igre.zvuk([[1175,0,.06,.04],[988,.07,.06,.04],[784,.14,.08,.04],[1047,.22,.08,.035]]);}
  // запушен нос: зидови полако отичу, а кијање их врати
  function oticanje(dt){
    var d=N.d.otok;if(!d)return;
    if(N.stanje==='tece'&&!N.kija)N.otokC=Math.min(1,N.otokC+dt/poT(d.T));
    N.otok+=(N.otokC-N.otok)*Math.min(1,dt*(N.kija?6:1.5));
  }
  // куглице кисеоника
  var KUG_Y=TLO-9;
  function biraKuglicu(u){var naj=-1,b=1e9;N.kug.forEach(function(q,i){if((q.st==='dom'||q.st==='lezi')&&!N.u.some(function(m){return m!==u&&m.st==='kradi'&&m.kg===i;})){var d=Math.abs(q.x-u.x)*.5+sl()*160;if(d<b){b=d;naj=i;}}});return naj;}
  function pustiKuglicu(u){if(u.st!=='nosi'||!N.kug[u.kg])return;var q=N.kug[u.kg];q.st='pada';q.vy=-20;q.u=null;u.kg=-1;poeni+=10;nauci('kuglica');}
  function kuglice(dt){
    var p=N.p;
    if(N.stanje==='pad')return;
    N.kug.forEach(function(q){q.t+=dt;
      if(q.st==='pada'){q.vy=Math.min(110,q.vy+220*dt);q.y+=q.vy*dt;if(q.y>=KUG_Y){q.y=KUG_Y;q.st='lezi';q.t=0;}}
      if((q.st==='pada'&&q.y>434||q.st==='lezi')&&(Math.abs(q.x-p.x)<34||Math.abs(q.x-q.hx)<8&&q.st==='lezi'||(tez===0&&q.st==='lezi'&&q.t>5))){q.st='kuci';q.t=0;q.x0=q.x;q.y0=q.y;poeni+=20;crtajPoene();Igre.zvuk([[784,0,.05,.05],[1047,.05,.08,.05]]);}
      if(q.st==='kuci'){var k=glatko(Math.min(1,q.t/.6));q.x=q.x0+(q.hx-q.x0)*k;q.y=q.y0+(KUG_Y-q.y0)*k-Math.sin(k*Math.PI)*26;if(k>=1){q.st='dom';q.x=q.hx;q.y=KUG_Y;}}});
  }
  function bezKuglica(){ // однето их је превише: срце мање, а зрнца донесу нове
    var L=N.kug.filter(function(q){return q.st==='nema';}),g=poT(N.d.kuglice.gubi);
    if(L.length<g){natpis(W/2,300,'Још '+(g-L.length)+' па губиш срце',1.3);return;}
    N.udarci.kuglice++;srca--;crtajStanje();N.trese=.4;Igre.zvuk('jao');natpis(W/2,372,g===6?'Све куглице су однете!':'Превише куглица је однето!',1.6);
    L.forEach(function(q){q.st='kuci';q.t=0;q.x0=q.hx;q.y0=H+10;});
    if(srca<=0){N.stanje='pad';N.st=0;}
  }
  // рупа на Градском зиду: делови се затварају нитима од којих постаје краста
  var ZID_Y=58;   // доња ивица Градског зида
  function segX(i){var r=N.d.rupa;return r.x0+(i+.5)*(r.x1-r.x0)/r.n;}
  function otvoreni(){var L=[];N.seg.forEach(function(s,i){if(!s)L.push(i);});return L;}
  function zatvori(q){
    var L=otvoreni(),naj=-1,b=46;
    if(N.kvota&&N.zatvT<N.kvota)L.forEach(function(i){var d=Math.abs(segX(i)-q.x);if(d<b){b=d;naj=i;}});
    if(naj<0){prsten(q.x,ZID_Y);return;}
    N.seg[naj]=.01;N.zatv++;N.zatvT++;poeni+=30;crtajPoene();nauci('nit');
    prsni(segX(naj),ZID_Y-2,'#e06a4a',9);Igre.zvuk([[392,0,.07,.07],[523,.07,.08,.07],[659,.14,.12,.06]]);
    if(N.zatvT>=N.kvota){potisni(56);natpis(W/2,200,N.seg.every(function(s){return s;})?'Рупа је затворена!':'Рупа је мања!',1.5);N.trese=.25;}
    else natpis(segX(naj),ZID_Y+28,'Још '+(N.kvota-N.zatvT),1);
  }
  function padalice(dt){ // клупко нити и сапун падају одозго; док играч има залиху, нова не стиже
    var d=N.d,p=N.p,i,q,ima={};
    N.pada.forEach(function(q){ima[q.vr]=1;});
    if(N.seg){for(i=0;i<N.seg.length;i++)if(N.seg[i]&&N.seg[i]<1)N.seg[i]=Math.min(1,N.seg[i]+dt*1.6);
      if(N.kvota&&N.zatvT<N.kvota&&!p.nit&&!ima.nit&&!N.ips.some(function(q){return q.vr==='nit';})&&N.stanje==='tece'){N.nitT-=dt;if(N.nitT<=0){N.nitT=[3.6,4.8,5.4][tez];N.pada.push({vr:'nit',x:izmedju(50,W-50),y:-12,t:0,st:'pada',f:sl()*6});savet('nit','Ухвати клупко нити!',5);}}}
    if(d.sapun&&N.stanje==='tece'&&!ima.sapun&&!p.sap&&N.u.some(function(u){return u.ljuska;})){N.sapT-=dt;if(N.sapT<=0){N.sapT=[2.6,3.6,4][tez];N.pada.push({vr:'sapun',x:izmedju(50,W-50),y:-12,t:0,st:'pada',f:sl()*6});savet('sapun','Ухвати сапун!',5);}}
    for(i=N.pada.length-1;i>=0;i--){q=N.pada[i];q.t+=dt;
      if(q.st==='pada'){q.y+=(82+tez*10)*dt;q.x=stegni(q.x+Math.sin(q.t*2+q.f)*18*dt,20,W-20);if(q.y>=TLO-11){q.y=TLO-11;q.st='lezi';q.t=0;}}
      else if(q.t>6-tez){N.pada.splice(i,1);continue;}
      if(q.y>436&&Math.abs(q.x-p.x)<38){N.pada.splice(i,1);poeni+=5;crtajPoene();
        if(q.vr==='nit'){p.nit=poT(d.nit);natpis(p.x,414,'Нити! Баци их у рупу',1.3);Igre.zvuk([[523,0,.06,.06],[659,.06,.06,.06],[784,.12,.1,.05]]);}
        else{p.sap=poT(d.sapun.mehura);natpis(p.x,414,'Сапуница!',1.1);Igre.zvuk([[784,0,.05,.05],[988,.06,.05,.05],[1175,.12,.09,.05]]);}}}
    if(p.nit&&N.zatvT>=N.kvota)p.nit=0;
    if(p.sap&&!N.u.some(function(u){return u.ljuska;}))p.sap=0;
  }
  // трн: дели поље на два дела; кад добије довољно погодака, Зид га погура напоље
  function trnPola(y){return N.trn&&y<N.trn.y?24*Math.pow(1-Math.max(0,y)/N.trn.y,.75):0;}
  function uTrn(q){
    var t=N.trn;t.pog++;t.trza=.2;t.nal.push([stegni(q.x-W/2,-trnPola(q.y)*.6,trnPola(q.y)*.6),q.y,izmedju(-.5,.5)]);if(t.nal.length>12)t.nal.shift();
    Igre.zvuk([[262,0,.05,.06],[330,.04,.06,.05]]);prsten(q.x,q.y);
    if(t.pog<poT(N.d.trn.treba))return;
    t.pog=0;t.cilj=Math.max(70,t.y-70);t.nal=[];N.trese=.35;poeni+=50;crtajPoene();potisni(64);nauci('trn');
    natpis(W/2,Math.max(150,t.y-20),t.cilj<=70?'Трн скоро да је напољу!':'Трн се повлачи!',1.4);Igre.zvuk([[147,0,.12,.1],[196,.1,.12,.1],[262,.2,.18,.09]]);
  }
  function trnPomak(dt){var t=N.trn;if(!t)return;if(t.trza>0)t.trza-=dt;
    if(N.stanje==='gotovo'){if(N.st>.5){t.y=Math.max(8,t.y-dt*260);t.nal=t.nal.filter(function(q){q[1]-=dt*260;return q[1]>0;});}}
    else if(t.cilj&&t.y>t.cilj){t.y=Math.max(t.cilj,t.y-dt*160);t.nal.forEach(function(q){q[1]-=dt*160;});if(t.y<=t.cilj)t.cilj=0;}
    if(N.stanje==='tece'&&N.st>3&&N.talas===0)savet('trn','Погађај и трн, да га Зид погура!',4);}
  /* ---------- Млин: киселина, залогаји и стезање ---------- */
  var GEJ_S=25,GEJ_R=2.2,GEJ_M=.95; // пола ширине млаза, колико секунди мехур расте и колико траје млаз
  function gejzir(dt){ // мехур киселине прво иде за Гутачем, па стане, па из њега шикне млаз до врха
    var d=N.d.gejzir,q=N.gej,p=N.p,vrh,i,u,n=0;if(!d)return;
    if(!q){if(N.stanje!=='tece')return;
      N.gejT-=dt*(N.sef&&N.sef.go>0?3:1);
      if(N.gejT<=0){N.gej={x:stegni(p.x+(sl()<.5?-1:1)*izmedju(50,110),32,W-32),t:0,st:'raste'};Igre.zvuk([[147,0,.12,.06],[175,.12,.12,.06],[208,.24,.14,.06]]);savet('gejzir','Намами мехур испод чете!',5);}
      return;}
    q.t+=dt;
    if(q.st!=='mlaz'&&N.stanje!=='tece'){N.gej=null;N.gejT=1.5;return;}
    if(q.st==='raste'){u=poT(d.prati)*dt;q.x+=stegni(p.x-q.x,-u,u);
      if(q.t>=GEJ_R){q.st='ceka';q.t=0;Igre.zvuk([[440,0,.07,.07],[440,.14,.07,.07],[440,.28,.07,.07]]);natpis(q.x,TLO-78,'Бежи!',.9);}
      return;}
    if(q.st==='ceka'){if(q.t>=poT(d.ceka)){q.st='mlaz';q.t=0;N.trese=.35;N.stit.forEach(function(s){for(i=0;i<3;i++)if(s.z)odlomi(s,q.x,TRAKA_Y-6-i*12,GEJ_S-3);});
        Igre.zvuk([[98,0,.3,.12],[523,.02,.1,.05],[784,.06,.14,.045],[1175,.12,.2,.035],[131,.1,.4,.1]]);}
      return;}
    if(q.t<.8){vrh=TLO-(TLO-36)*Math.min(1,q.t/.18);
      N.kapi=N.kapi.filter(function(k){return Math.abs(k.x-q.x)>GEJ_S+4||k.y<vrh;});
      for(i=N.u.length-1;i>=0;i--){u=N.u[i];
        if(u.gj===q||u.y<vrh||u.st==='hvata'||u.st==='odleti'||Math.abs(u.x-q.x)>GEJ_S+(u.velik?u.r0-5:9))continue;
        u.gj=q;
        if(u.velik){if(u.st==='sef')opeci(u);continue;}
        if(u.ljuska){skiniLjusku(u);u.trza=.22;continue;} // љуска један млаз издржи
        if(u.st==='lopov'){N.zvezda={x:u.x,y:u.y+4,vy:-30,st:'pada',t:0};N.zvT=true;Igre.zvuk('zvezdaTu');}else{N.uTalasu++;N.pojeo++;}
        prsni(u.x,u.y,BOJA_ULJ[u.v][0],8);prsni(u.x,u.y,'#e4f25a',5);N.u.splice(i,1);poeni+=10;n++;}
      if(n){q.n=(q.n||0)+n;crtajPoene();nauci('gejzir');Igre.zvuk([[880,0,.05,.04],[659,.05,.07,.04]]);natpis(q.x,250,'Растворено: '+q.n,1.1);}
      if(q.t<.7&&p.nr<=0&&Math.abs(p.x-q.x)<GEJ_S+12)udar('kiselina');}
    if(q.t>=GEJ_M){N.gej=null;N.gejT=poT(d.T)*izmedju(.85,1.2);}
  }
  function zalogaji(dt){ // храна није уљез: ко је не купи, она разблажи киселину
    var i,q,p=N.p;
    if(N.d.zalogaji&&N.stanje==='tece'){N.zalT-=dt;if(N.zalT<=0){N.zalT=poT(N.d.zalogaji)*izmedju(.8,1.2);N.zal.push({v:Math.floor(sl()*4),x:izmedju(40,W-40),y:-14,vy:52,t:0,f:sl()*6});}}
    for(i=N.zal.length-1;i>=0;i--){q=N.zal[i];q.t+=dt;q.vy+=(58-q.vy)*Math.min(1,dt*2);q.y+=q.vy*dt;q.x=stegni(q.x+Math.sin(q.t*1.7+q.f)*14*dt,18,W-18);
      if(q.y>TLO-58&&Math.abs(q.x-p.x)<36){N.zal.splice(i,1);p.zvace=.4;poeni+=10;crtajPoene();natpis(p.x,424,'+10',.8);Igre.zvuk([[349,0,.05,.06],[440,.05,.07,.06]]);nauci('zalogaj');continue;}
      if(q.y>=TLO-7){N.zal.splice(i,1);prsni(q.x,TLO-8,'#f3e2a0',7);natpis(q.x,TLO-34,'Разблажена!',1);Igre.zvuk([[196,0,.09,.06],[165,.08,.12,.05]]);
        if(N.gej&&N.gej.st==='raste')N.gej.t=Math.max(0,N.gej.t-1.1);else if(!N.gej)N.gejT+=2;}}
    for(i=N.mrv.length-1;i>=0;i--){q=N.mrv[i];q.t+=dt;q.vy=Math.min(110,q.vy+220*dt);q.y+=q.vy*dt;q.x=stegni(q.x+q.vx*dt,12,W-12);q.vx*=1-Math.min(1,dt*2); // мрвице самлевене хране: Гутач их купи
      if(q.y>TLO-56&&Math.abs(q.x-p.x)<34){N.mrv.splice(i,1);p.zvace=.25;poeni+=5;crtajPoene();Igre.zvuk([[523,0,.03,.035]]);}
      else if(q.y>=TLO-4)N.mrv.splice(i,1);}
  }
  function hranaPogodjena(q){ // Ипсилонка је ударила у залогај
    var i,h,m;
    for(i=0;i<N.zal.length;i++){h=N.zal[i];if(Math.abs(h.x-q.x)<15&&Math.abs(h.y-q.y)<14){h.vy=-26;m=h;}}
    for(i=0;i<N.hrana.length&&!m;i++){h=N.hrana[i];if(Math.abs(h.x-q.x)<15&&Math.abs(h.y-q.y)<14)m=h;}
    if(!m)return false;
    odlepi(q.x,q.y);Igre.zvuk([[294,0,.04,.05],[262,.04,.05,.04]]);if(sl()<.22)natpis(m.x,m.y-14,'Храна није уљез!',.9);return true;
  }
  // чета која се врти: прстенови око средине, а зид је сваких неколико секунди пребаци на другу страну
  var VRT_X=[118,76,34],VRT_Y=[76,48,21],VRT_P=38;
  function vrtMesto(j,i,n){var V=N.vrt,q=FX(N.C[0]),a=V.a*(j%2?-1.2:1)+i/n*Math.PI*2+j*.5;return[W/2+V.x+Math.cos(a)*VRT_X[j]*V.s,q[1]+86+Math.sin(a)*VRT_Y[j]*V.s];}
  function vrtlog(dt){
    var V=N.vrt,d=N.d.vrtlog,k,i,h;if(!V)return;
    if(N.stanje==='tece'){V.a+=V.smer*poT(d.brz)*(1+.9*(1-Math.min(1,brMalih()/N.C[0].n0)))*krugBrze()*dt;
      if(V.st==='mirno'){V.zid=Math.max(0,V.zid-dt*3);V.T-=dt;if(V.T<=0){V.st='najava';V.q=0;V.cilj=V.x>0?-VRT_P:V.x<0?VRT_P:(sl()<.5?-1:1)*VRT_P;Igre.zvuk([[110,0,.3,.09],[104,.25,.35,.09]]);savet('melje','Зид гура чету на другу страну!',3);}}
      else if(V.st==='najava'){V.q+=dt/.9;V.zid=.16+.06*Math.sin(N.t*30);if(V.q>=1){V.st='stisak';V.q=0;V.x0=V.x;Igre.zvuk([[82,0,.35,.12],[165,.05,.25,.07],[110,.3,.4,.08]]);}}
      else{k=V.q;V.q=Math.min(1,V.q+dt/1.05);V.zid=Math.max(.16*(1-V.q),Math.sin(Math.PI*Math.min(1,V.q*1.05)));
        V.x=V.x0+(V.cilj-V.x0)*glatko(V.q);V.s=1-.26*Math.sin(Math.PI*V.q);
        i=(V.cilj>0?1:-1)*Math.sin(Math.PI*V.q)*95*dt;N.kapi.forEach(function(q){q.x+=i;});N.u.forEach(function(u){if(u.st==='pada')u.x=stegni(u.x+i*.8,20,W-20);});
        if(k<.5&&V.q>=.5){V.smer=-V.smer;N.trese=.2;h=N.hrana.splice(Math.floor(sl()*N.hrana.length),1)[0];
          if(h){prsni(h.x,h.y,'#f3d28a',8);for(k=0;k<5;k++)N.mrv.push({x:h.x+izmedju(-8,8),y:h.y,vx:izmedju(-40,40),vy:izmedju(-60,0),t:0,v:h.v});}}
        if(V.q>=1){V.st='mirno';V.T=poT(d.T)*izmedju(.85,1.15);V.x=V.cilj;V.s=1;}}}
    N.hrana.forEach(function(h){var q=vrtMesto(h.j,h.i,h.n);h.x=q[0];h.y=q[1];});
  }
  // огртач великог уљеза: комади пене око њега; сваки поготку скине један, а кад их нема, млаз може да га опече
  function noviOgrtac(u){u.plast=[];for(var i=0;i<u.treba;i++)u.plast.push(1);u.nal=[];u.pa=u.pa||0;u.plT=4;u.go=0;}
  function komada(u){return u.plast.reduce(function(a,b){return a+b;},0);}
  function ogrtacPogodak(u,q){
    var a,i,d,b=9,naj=-1;
    if(u.go>0){if(u.nal.length<8)u.nal.push([stegni(q.x-u.x,-8,8)*2+izmedju(-9,9),izmedju(-12,16),izmedju(-.5,.5)]);Igre.zvuk('nalepi');return;} // без огртача га Ипсилонке само успоре
    a=Math.atan2(q.y-u.y,q.x-u.x);
    for(i=0;i<u.plast.length;i++){if(!u.plast[i])continue;d=Math.abs(Math.atan2(Math.sin(u.pa+i/u.plast.length*6.2832-a),Math.cos(u.pa+i/u.plast.length*6.2832-a)));if(d<b){b=d;naj=i;}}
    if(naj<0)return;
    u.plast[naj]=0;u.plT=Math.max(u.plT,2.6);poeni+=10;crtajPoene();a=u.pa+naj/u.plast.length*6.2832;
    for(i=0;i<6;i++)N.cestice.push({x:u.x+Math.cos(a)*(u.r0+8)+izmedju(-6,6),y:u.y+Math.sin(a)*(u.r0+8)+izmedju(-6,6),vx:izmedju(-50,50),vy:izmedju(-20,60),t:0,T:izmedju(.5,.9),pena:izmedju(2.5,5)});
    Igre.zvuk([[587,0,.05,.06],[440,.05,.07,.05]]);
    if(!komada(u)){u.go=poT(N.d.go);N.gejT=Math.min(N.gejT,.4);natpis(u.x,u.y+50,'Огртач је спао!',1.6);Igre.zvuk('budi');savet('ogrtac','Намами мехур испод великог!',5);}
  }
  function opeci(u){
    if(u.vrsta!=='ogrtac')return;
    if(u.go<=0){natpis(u.x,u.y+50,'Пена га чува!',1.1);Igre.zvuk([[247,0,.08,.06],[196,.08,.1,.06]]);return;}
    u.opekao++;u.trza=.3;N.trese=.4;poeni+=100;crtajPoene();nauci('ogrtac');prsni(u.x,u.y,'#e4f25a',14);Igre.zvuk([[196,0,.12,.12],[147,.1,.2,.12],[98,.22,.3,.1]]);
    if(u.opekao>=u.opek)padVelikog(u);
    else{natpis(u.x,u.y+50,'Опечен! Још '+(u.opek-u.opekao),1.5);noviOgrtac(u);u.dig=Math.max(u.dig,40);}
  }

  /* ---------- око: трептај, сузе и суво око ---------- */
  function kapakIvica(x){var u=(x-W/2)/(W/2),f=N.kap.f;return(38+u*u*34)*(1-f)+(376-u*u*26)*f;} // доња ивица горњег капка
  function kapakT(){return poT(N.d.trep.T)[stegni(N.talas,0,2)]*izmedju(.92,1.08);}
  function trepni(){var q=N.kap;if(!q||q.st!=='otv'||q.hl>0||N.stanje!=='tece')return false;q.st='dole';q.t=0;Igre.zvuk([[392,0,.06,.06],[262,.06,.12,.07]]);return true;}
  function treptaj(dt){
    var q=N.kap,a;if(!q)return;
    q.t+=dt;if(q.hl>0)q.hl-=dt;
    if(N.d.tok){a=poT(N.d.tok);N.tok=Math.max(N.talas>0||tez===2?a[1]:0,N.tok-(a[0]-a[1])/3.8*dt);}
    if(q.st==='otv'){q.f=0;if(N.stanje!=='tece')return;q.T-=dt;
      if(q.T<.9){if(!q.naj){q.naj=1;Igre.zvuk([[523,0,.05,.04],[494,.1,.05,.04]]);}q.f=.05+.025*Math.sin(N.t*28);}
      if(q.T<=0)trepni();}
    else if(q.st==='dole'){q.f=glatko(Math.min(1,q.t/.17));if(q.t>=.17){q.st='zatv';q.t=0;q.f=1;speri();}}
    else if(q.st==='zatv'){if(q.t>=.34){q.st='gore';q.t=0;}}
    else{q.f=1-glatko(Math.min(1,q.t/.3));if(q.t>=.3){q.st='otv';q.f=0;q.naj=0;q.T=kapakT();q.hl=N.d.trep.zove?2.5:0;}}
  }
  function speri(){ // капак је пао: сузе спере све што није у строју, а чета се у мраку премести
    var n=0,j,a;
    N.kapi=[];N.ips=[];N.barice=[];
    N.u.forEach(function(u){if(u.velik||(u.st!=='pada'&&u.st!=='lezi'&&u.st!=='roni'&&u.st!=='zalep'))return;u.st='odleti';u.t=0;u.vx=izmedju(230,330);u.vy=izmedju(10,60);u.vr=izmedju(4,12);u.nad=0;n++;});
    if(n){N.uTalasu+=n;N.pojeo+=n;poeni+=n*10;crtajPoene();natpis(W-74,338,'Спрано: '+n,1.4);nauci('trep');}
    N.C.forEach(function(F,ci){var mn=1e9,mx=-1e9,a,b,x,i=0;N.u.forEach(function(u){if(uStroju(u)&&u.c===ci&&u.pr===undefined){mn=Math.min(mn,u.k);mx=Math.max(mx,u.k);}});
      if(mn>mx)return;a=levo(F)-mn*SX;b=desno(F)-mx*SX;if(b<=a)return;do x=izmedju(a,b);while(Math.abs(x-F.x)<Math.min(34,(b-a)*.35)&&i++<20);F.x=F.px=x;});
    N.stit.forEach(function(s){for(j=0;j<18;j++)dogradi(s);});
    if(N.d.tok&&(N.talas>0||tez===2)){N.tok=poT(N.d.tok)[0];savet('tok','Сузе носе удесно: гађај мало улево!',4);}
    if(N.d.vlaga){if(N.vl<.5)nauci('suvo');N.vl=1;}
    if(N.d.trep.zove){a=N.kap.x;j=0;do N.kap.x=izmedju(46,W-46);while(Math.abs(N.kap.x-a)<80&&j++<20);}
    if(N.sef&&N.sef.vrsta==='ekran'&&N.sef.st==='sef'){N.sef.go=poT(N.d.go);nauci('ekran');natpis(N.sef.x,N.sef.y+52,'Екран је угашен!',1.5);}
  }
  function ekranRadi(){var u=N.sef;return!!(u&&u.vrsta==='ekran'&&u.st==='sef'&&!(u.go>0));}
  function ekranGde(){var u=N.sef;return[u.x+Math.sin(N.t*1.15)*(24+tez*5),u.y+u.r0+17,25+tez*3];} // x, y и пола ширине екрана
  function susenje(dt){
    if(!N.d.vlaga||N.stanje!=='tece')return;
    N.vl=Math.max(0,N.vl-dt/poT(N.d.vlaga)*(ekranRadi()?1.25:1));
    if(N.vl<.45)savet('suvo','Око је суво: погоди дугу трепавицу!',6);
  }

  /* ---------- Стражарница: Памтишин албум ---------- */
  function noviAlbum(d){return{vrste:d.vrste,sl:d.vrste.map(function(v){return d.zna.indexOf(v)<0?-1:0;}),ver:d.vrste.map(function(){return 0;}),bl:d.vrste.map(function(){return 0;}),mT:5.5,nv:-1,nt:0};}
  function poznat(u){return N.alb.sl[u.v]===u.ver;} // има ли албум слику тог уљеза у капуту који сад носи
  function lanac(u){ // са препознатим падну и исти такви који стоје до њега
    var L=[u],n=poT(N.d.album.lanac),q;
    while(L.length&&n>0){q=L.shift();N.u.forEach(function(m){
      if(n>0&&uStroju(m)&&m.v===u.v&&m.ver===u.ver&&Math.abs(m.k-q.k)+Math.abs(m.r-q.r)===1){n--;m.nal.push([0,1,izmedju(-.5,.5)]);obori(m);L.push(m);}});}
  }
  function slikaj(u){
    var a=N.alb;if(!a||u.velik||u.v>4||poznat(u)||u.ver!==a.ver[u.v])return;
    a.sl[u.v]=u.ver;a.bl[u.v]=.7;poeni+=50;crtajPoene();nauci('slikan');natpis(W/2,92,'Сликан!',1.2);Igre.zvuk([[1568,0,.03,.06],[784,.05,.08,.06],[1047,.13,.08,.06],[1319,.21,.14,.05]]);
  }
  function albumTok(dt){
    var a=N.alb,d=N.d.album,L;if(!a)return;
    a.bl=a.bl.map(function(b){return Math.max(0,b-dt);});
    if(!d.menja||N.stanje!=='tece')return;
    if(a.nv<0){a.mT-=dt;if(a.mT>0)return;
      L=a.vrste.filter(function(v){return a.sl[v]===a.ver[v]&&N.u.filter(function(u){return mali(u)&&u.v===v;}).length>1;});
      if(!L.length){a.mT=1.5;return;}
      a.nv=L[Math.floor(sl()*L.length)];a.nt=1;Igre.zvuk([[659,0,.06,.05],[622,.12,.06,.05],[659,.24,.06,.05],[622,.36,.06,.05]]);return;}
    a.nt-=dt;N.u.forEach(function(u){if(u.v===a.nv&&mali(u))u.trza=.12;});
    if(a.nt<=0){a.ver[a.nv]=a.ver[a.nv]%3+1;a.bl[a.nv]=.7;
      N.u.forEach(function(u){if(u.v===a.nv&&mali(u)){u.ver=a.ver[a.nv];u.nal=[];prsni(u.x,u.y,'#ffffff',4);}});
      natpis(W/2,300,'Променили су капут!',1.5);Igre.zvuk('uljez');a.nv=-1;a.mT=poT(d.menja)*izmedju(.85,1.2);savet('kaput','Прогутај једног у новом капуту!',5);}
  }
  // највећи уљез: три капута. У сваком га треба прво упознати, а кад га Памтиша слика, свака Ипсилонка вреди за три
  var KAPUTI=['sluzav','plavi','kralj'];
  function najveciPogodak(u){
    var k,i,deo=u.treba/3;
    if(u.znan)for(i=0;i<2;i++)u.nal.push([izmedju(-20,20),izmedju(-14,18),izmedju(-.5,.5)]);
    else if(++u.pog>=3){u.znan=true;N.blesak=.16;natpis(u.x,u.y+58,'Памтиша га је сликао!',1.6);Igre.zvuk([[1568,0,.03,.07],[784,.05,.08,.07],[1047,.13,.08,.07],[1319,.21,.14,.06]]);}
    k=Math.floor(u.nal.length/deo+.001);
    if(k>u.kaput&&k<3){u.kaput=k;u.izgled=KAPUTI[k];u.znan=false;u.pog=0;u.nal.length=Math.round(k*deo);N.trese=.3;N.natpisi=N.natpisi.filter(function(q){return!/сликао/.test(q.tekst);});natpis(u.x,u.y+58,'Променио је капут!',1.6);Igre.zvuk('uljez');
      for(i=0;i<18;i++)N.cestice.push({x:u.x+izmedju(-26,26),y:u.y+izmedju(-26,26),vx:izmedju(-110,110),vy:izmedju(-130,40),t:0,T:izmedju(.5,1),b:BOJA_SEFA[KAPUTI[k-1]][0]});
      if(k===2)for(i=0;i<5;i++){var m=noviUljez(tez&&i%2?1:0,0,0,0);m.pr=i;m.prN=5;m.t=-i*.1;m.ux=W/2+(i%2?66:-66);N.u.push(m);N.ukTalas++;}}
  }

  function pravila(dt){disanje(dt);tackica(dt);polen(dt);parica(dt);oticanje(dt);if(N.kug.length)kuglice(dt);if(N.seg||N.d.sapun)padalice(dt);trnPomak(dt);treptaj(dt);susenje(dt);albumTok(dt);vrtlog(dt);zalogaji(dt);gejzir(dt);}

  /* ---------- лик и Гутач ---------- */
  function udar(kako){
    var p=N.p;
    if(p.nr>0||N.stanje!=='tece'||N.kija)return;
    N.udarci[kako]++;srca--;p.nr=2.3;p.osam=.8;N.trese=.3;N.niz=0;Igre.zvuk('jao');natpis(p.x,414,'Јао!',.9);crtajStanje();
    N.kapi=N.kapi.filter(function(q){return Math.abs(q.x-p.x)>70||q.y<330;});
    if(srca<=0){N.stanje='pad';N.st=0;}
  }
  function prodor(){ // чета је сишла до ћелија: срце мање, а стража је одгура горе
    N.udarci.prodor++;srca--;crtajStanje();N.trese=.5;N.niz=0;Igre.zvuk('jao');natpis(W/2,372,'Стигли су до ћелија!',1.6);
    N.kapi=[];N.p.nr=Math.max(N.p.nr,2);N.C.forEach(function(F){F.guraj=400;});
    if(N.sef){N.sef.yb=N.sef.yb0;N.sef.dig=0;}
    if(srca<=0){N.stanje='pad';N.st=0;}
  }
  function igrac(dt){
    var p=N.p,z=(K.desno?1:0)-(K.levo?1:0),d,sp=1;
    N.barice.forEach(function(b){if(Math.abs(b.x-p.x)<30)sp=.42;});p.barica=sp<1?1:0;if(N.vl<.25)sp=Math.min(sp,.62); // у барици слузи и по сувом оку Гутач иде споро
    p.t+=dt;p.hlad-=dt;p.baca+=dt;if(p.nr>0)p.nr-=dt;if(p.osam>0)p.osam-=dt;if(p.zvace>0)p.zvace-=dt;if(p.podrig>0){d=p.podrig;p.podrig-=dt;if(d>.6&&p.podrig<=.6)podrig();}
    if(K.tap>0)K.tap-=dt;
    if(z){K.cilj=null;p.v+=stegni(z*BRZ*sp-p.v,-3400*dt,3400*dt);}
    else if(K.cilj!==null){d=K.cilj-p.x;p.v=stegni(d*24,-BRZ_MIS*sp*(sp<1?.6:1),BRZ_MIS*sp*(sp<1?.6:1));}
    else p.v+=stegni(-p.v,-3000*dt,3000*dt);
    p.x+=p.v*dt;
    if(p.x<34){p.x=34;if(p.v<0)p.v=0;}else if(p.x>W-34){p.x=W-34;if(p.v>0)p.v=0;}
    if(Math.abs(p.v)>30)p.smer=p.v>0?1:-1;
    if((K.puca||K.tap>0)&&p.hlad<=0&&N.ips.length<M.hitaca&&N.stanje==='tece'&&!N.kija&&!(N.kap&&N.kap.f>.3)){baci();nauci('baci');}
  }
  function podrig(){N.p.sit=0;natpis(N.p.x+22,430,'Бррр!',1.3);Igre.zvuk([[110,0,.1,.12],[87,.07,.1,.12],[104,.14,.1,.12],[78,.21,.22,.11]]);
    for(var i=0;i<4;i++)N.cestice.push({x:N.p.x+4,y:USTA_Y-4,vx:izmedju(4,26),vy:-izmedju(30,60),t:0,T:1.1,meh:izmedju(2.5,5)});}

  /* савети: сваки се покаже док се једном не изведе */
  function nauci(sta){if(P.nau[sta])return;P.nau[sta]=1;Igre.sacuvaj();if(N.savet&&N.savet.id===sta)N.savet=null;}
  function savet(id,tekst,T){if(N.savet&&N.savet.id===id)return;if(P.nau[id]&&id!=='lopov')return;if(id==='lopov'){if(P.nau.lopov>2)return;P.nau.lopov=(P.nau.lopov||0)+1;}N.savet={id:id,tekst:tekst,t:0,T:T||99};}
  function saveti(dt){
    if(N.savet){N.savet.t+=dt;if(N.savet.t>N.savet.T)N.savet=null;return;}
    if(!P.nau.baci&&N.t>1.4)savet('baci',dodir?'Стави прст на екран и превлачи':'Држи размак да бацаш Ипсилонке');
    else if(!P.nau.guta&&N.u.some(function(u){return u.st==='pada'||u.st==='lezi';}))savet('guta','Одвези Гутача до уљеза!');
    else if(N.d.zalogaji&&!P.nau.zalogaj&&N.zal.some(function(q){return q.y>380;}))savet('zalogaj','Залогај није уљез: нека га Гутач купи!',4);
    else if(N.alb&&!P.nau.slikan&&N.u.some(function(u){return(u.st==='pada'||u.st==='lezi')&&!poznat(u);}))savet('slikan','Прогутај га, па ће га Памтиша сликати!',4);
    else if(N.d.polen&&!P.nau.polen&&N.zrna.some(function(q){return q.y>400;}))savet('polen','Полен је безопасан: нека га Гутач купи!',4);
  }

  /* ---------- један корак игре ---------- */
  function natpis(x,y,tekst,T,vel){N.natpisi.push({x:x,y:y,tekst:tekst,t:0,T:T||.9,vel:vel||0});}
  function prsni(x,y,boja,n){for(var i=0;i<n;i++){var a=i*6.283/n+sl()*.5;N.cestice.push({x:x,y:y,vx:Math.cos(a)*(26+sl()*24),vy:Math.sin(a)*(26+sl()*24),t:0,T:.4+sl()*.2,b:boja});}}
  function prsten(x,y){N.cestice.push({x:x,y:y,vx:0,vy:0,t:0,T:.35,prsten:true});}
  function animacije(dt){
    var i,q;
    for(i=N.natpisi.length-1;i>=0;i--){q=N.natpisi[i];q.t+=dt;if(q.t>=q.T)N.natpisi.splice(i,1);}
    for(i=N.cestice.length-1;i>=0;i--){q=N.cestice[i];q.t+=dt;if(q.g)q.vy+=q.g*dt;q.x+=q.vx*dt;q.y+=q.vy*dt;if(q.t>=q.T)N.cestice.splice(i,1);}
    if(N.trese>0)N.trese-=dt;if(N.blesak>0)N.blesak-=dt;
    // ваздух: удах вуче надоле, а издах, кијање и кашаљ нагоре
    q=N.kija?(N.kija.bum?-5:1.1):N.d.mesto!=='nos'&&N.d.mesto!=='mehovi'?0:N.d.dah&&N.stanje==='tece'?N.dah*1.1:N.stanje==='predah'&&N.talas>=0&&N.st<1.3?-.8:N.u.some(function(u){return u.st==='ulaz';})?1.5:.08;
    N.vaz+=(q-N.vaz)*Math.min(1,dt*(N.kija&&N.kija.bum?22:5));N.vazP+=N.vaz*dt*250;
  }
  function korak(dt){
    var du,y,i;
    N.t+=dt;animacije(dt);
    if(faza!=='igra'){ // иза табле чета тапка у месту
      N.C.forEach(function(F){F.t+=dt;if(F.t>.6){F.t=0;F.px=F.x;F.py=F.y;F.T=.6;F.poza^=1;}});
      N.u.forEach(function(u){if(u.st==='sef'){u.w+=dt*.5;sefMesto(u);}else if(u.st==='ulaz'){u.t+=dt;ulet(u);}else postavi(u);});
      if(N.vrt){N.vrt.a+=N.vrt.smer*dt*.25;N.hrana.forEach(function(h){var q=vrtMesto(h.j,h.i,h.n);h.x=q[0];h.y=q[1];});}
      disanje(dt);if(N.d.stit==='sluz')zakloni(dt);return;}
    N.st+=dt;
    if(N.stanje==='pad'){N.p.osam=1;if(N.st>=1.3)krajIgre();return;}
    igrac(dt);
    if(N.stanje==='gotovo'){nalepljeni(dt);zakloni(dt);zvezdica(dt);pravila(dt);if(N.st>=2.9)vrh();return;}
    du=N.kija?dt*(N.kija.bum?1:.18):dt; // док се вуче ваздух за кијање или кашаљ, уљези се успоре
    kijanje(dt);
    if(N.stanje==='predah'){
      nalepljeni(dt);zakloni(dt);kapljice(dt);zvezdica(dt);perce(dt);ipsilonke(dt);pravila(dt);
      if(N.st>=(N.talas<0?1.1:2)&&!N.kija)noviTalas(N.talas+1);
      return;}
    mars(du);
    for(i=0;i<N.u.length;i++)if(N.u[i].st==='sef')velikiUljez(N.u[i],du);
    N.u.forEach(function(u){postavi(u);});
    if(!N.kija){bacanje(du);ronjenje(du);if(N.stanje!=='tece')return;lopov(du);pojacanja(du);}
    if(N.stanje!=='tece')return;
    ipsilonke(dt);kapljice(du);if(N.stanje!=='tece')return;
    nalepljeni(dt);zvezdica(dt);perce(dt);zakloni(dt);pravila(du);if(N.stanje!=='tece')return;saveti(dt);
    y=najnizi();N.strah=stegni((y-250)/120,0,1);
    if(y+11>=LINIJA){prodor();return;}
    if(!N.u.some(ziv)&&!N.kija&&!(N.kvota&&N.zatvT<N.kvota)){ // удах је одбијен
      N.u=N.u.filter(function(u){return u.st!=='lopov';});N.strah=0;N.savet=null;N.p.nit=N.p.sap=0;N.pada=[];N.zrna=N.zrna.filter(function(q){return q.st==='nosi';});
      if(N.talas>=N.d.talasi.length-1){N.stanje='gotovo';N.st=0;N.kapi=[];N.ips=[];N.pero=null;N.tacka=null;N.para=null;N.zal=[];N.hrana=[];N.p.podrig=1.25;Igre.zvuk('par');
        N.kug.forEach(function(q){if(q.st==='nema')return;poeni+=30;if(q.st!=='dom'){q.st='kuci';q.t=0;q.x0=q.x;q.y0=q.y;}});crtajPoene();}
      else{N.stanje='predah';N.st=0;natpis(W/2,230,'Чета је прогутана!',1.6);Igre.zvuk('par');}
    }
  }

  /* ---------- цртање ---------- */
  var FONT='"Shantell Sans","Golos Text",sans-serif',NOC='#171c44';
  var BOJE={ // tip: која се позадина црта; ваздух (горе, средина, доле), зид и његова ивица, одсјај, ћелије (две боје), ивица ћелија
    nos:{tip:'nos',vaz:['#fff7ea','#ffe0d6','#f3a9ae'],zid:'#ee8598',ivica:'#7a2138',sjaj:'#ffd3da',cel:['#ffd0d3','#ffdfcf'],celIvica:'#a8415c'},
    polen:{tip:'nos',vaz:['#fffbe0','#fff0c4','#f6c4a0'],zid:'#f0977f',ivica:'#7a3520',sjaj:'#ffe0c4',cel:['#ffe1b8','#ffd2c0'],celIvica:'#a85a3c',breza:1},
    suvo:{tip:'nos',vaz:['#fff6e4','#fbe3c0','#efbf98'],zid:'#e39a7c',ivica:'#6d3418',sjaj:'#fbd6ba',cel:['#fbd9b8','#f6cdb4'],celIvica:'#9a5432',puca:1},
    otok:{tip:'nos',vaz:['#ffe9ea','#ffc9cd','#ec8a9a'],zid:'#e0596f',ivica:'#6b1229',sjaj:'#ffb3c0',cel:['#ffc4cb','#ffd6cf'],celIvica:'#a03050'},
    dusnik:{tip:'dusnik',vaz:['#eef7ff','#f6dde2','#f0b3b6'],zid:'#e79a96',ivica:'#74303c',sjaj:'#ffdcd8',cel:['#ffd0d3','#ffdfcf'],celIvica:'#a8415c'},
    mehovi:{tip:'mehur',vaz:['#f0f8ff','#dff0fb','#f3d3dc'],zid:'#f0a9b4',ivica:'#7d3350',sjaj:'#ffe0e8',mehur:'#bfe2f6',zrnca:1},
    mehovi2:{tip:'mehur',vaz:['#eef4ff','#d5e6fb','#efc9d8'],zid:'#d997bb',ivica:'#5e2a5a',sjaj:'#f6d3ea',mehur:'#b4d2f7',zrnca:1},
    mehovi3:{tip:'mehur',vaz:['#fff3ec','#fbdcd8','#e9a9b8'],zid:'#e5808f',ivica:'#6b1c34',sjaj:'#ffd0d6',mehur:'#f7cfd6',zrnca:1},
    zid:{tip:'zid',vaz:['#ffe9d2','#ffd8bd','#f4ab98'],zid:'#e9b48c',ivica:'#7a4524',sjaj:'#ffe2c4',nebo:['#8fd0f5','#e8f8ff'],cel:['#f8cda6','#f3bf96'],celIvica:'#94552e'},
    trn:{tip:'zid',vaz:['#eff3d2','#f7dcb4','#efa98e'],zid:'#e3ae84',ivica:'#6e4322',sjaj:'#ffe0bd',nebo:['#a7d98a','#eefadf'],cel:['#f8cda6','#f3bf96'],celIvica:'#94552e'},
    ruke:{tip:'ruke',vaz:['#d9f3fb','#c2e8f4','#a9dcea'],zid:'#9fd6e6',ivica:'#1f5f78',sjaj:'#ffffff',cel:['#f8cda6','#f3bf96'],celIvica:'#94552e'},
    vece:{tip:'zid',vaz:['#e4d3f2','#e8bfd2','#dd8d9d'],zid:'#c98f9e',ivica:'#4f2140',sjaj:'#f3cfda',nebo:['#2b2f6b','#8a6fc0'],cel:['#f3bfae','#eab09f'],celIvica:'#853a4a'},
    mlin:{tip:'mlin',vaz:['#ffeedd','#ffd6c4','#f2a48e'],nabor:'236,120,110',zid:'#ea8d7d',ivica:'#7a2a24',sjaj:'#ffd6c8',cel:['#ffc6bb','#ffd4bf'],celIvica:'#a84638',kiselo:1},
    mlin2:{tip:'mlin',vaz:['#fff3dc','#ffe0b8','#f0b080'],nabor:'240,160,90',zid:'#e6a06a',ivica:'#74401a',sjaj:'#ffe4c2',cel:['#ffd3a8','#ffdfb8'],celIvica:'#a0622a',kiselo:1},
    mlin3:{tip:'mlin',vaz:['#fbe6e4','#f3c0c4','#d98a9c'],nabor:'206,90,120',zid:'#cf6f86',ivica:'#5e1a34',sjaj:'#f7c9d2',cel:['#f7bcc2','#fbcfc8'],celIvica:'#93354e',kiselo:1},
    oko:{tip:'oko',vaz:['#ffffff','#f6fbff','#dceefa'],zid:'#f4c3a8',ivica:'#7a4030',sjaj:'#fff',kapak:['#f0b596','#fad2ba'],duzica:['#a9dcc4','#7cc4b4','#4f9fae','#2f6d86'],zenica:['#7f93a8','#a9bccb'],cel:['#dff0fa','#cfe6f6'],celIvica:'#4f86a8'},
    oko2:{tip:'oko',vaz:['#fffdf8','#fbf1ea','#f3dcd6'],zid:'#eab79c',ivica:'#74402e',sjaj:'#fff',kapak:['#e3a688','#f4c8ae'],duzica:['#e8cf9c','#d3a86c','#a9764a','#6d4526'],zenica:['#8d8398','#b9aebc'],cel:['#f3e2da','#ecd6d0'],celIvica:'#9a6a60'},
    straza:{tip:'straza',vaz:['#fff4e2','#fbe2d4','#efc0c0'],zid:'#d99a8a',ivica:'#6a2e34',sjaj:'#ffe0d4',cel:['#ffd8c8','#ffe3cf'],celIvica:'#a8505a'},
    straza2:{tip:'straza',vaz:['#f0f0ff','#dcdcf6','#c2b8e2'],zid:'#a596cc',ivica:'#3a2c66',sjaj:'#e2d8ff',cel:['#e0d4f4','#ead9f0'],celIvica:'#6a549c'},
    straza3:{tip:'straza',vaz:['#e6dcfa','#e6bcd6','#d8879c'],zid:'#b3709c',ivica:'#4a1a4c',sjaj:'#f3cfe6',cel:['#f3bfd0','#f7ccca'],celIvica:'#86325c'}};
  var BOJA_SEFA={sluzav:['#a3c94c','#43601a'],omot:['#c98ad6','#5a2570'],kralj:['#c25b8c','#4f1736'],ogrtac:['#e07a3c','#6e2a08'],ekran:['#7b83d6','#2a2f6e'],plavi:['#4f8fe0','#163a78']};
  var BOJA_ULJ={0:['#86c94a','#2f5a14'],1:['#ff9a3d','#a3470a'],2:['#c58bf0','#63309a'],3:['#ffd23c','#8a5c00'],4:['#f486b6','#8a1c55'],8:['#8fa6d8','#2b3a66'],9:['#3fb6ab','#0f4b4a']}; // прве три врсте су исти уљези као у осталим игрицама, а жути и розе су стари познаници из Стражарнице
  var SLUZ=['#dbe99a','#7d9130','#f6fbd2'];

  function zaobljen(g,x,y,w,h,r){
    g.beginPath();g.moveTo(x+r,y);g.lineTo(x+w-r,y);g.quadraticCurveTo(x+w,y,x+w,y+r);g.lineTo(x+w,y+h-r);g.quadraticCurveTo(x+w,y+h,x+w-r,y+h);
    g.lineTo(x+r,y+h);g.quadraticCurveTo(x,y+h,x,y+h-r);g.lineTo(x,y+r);g.quadraticCurveTo(x,y,x+r,y);g.closePath();
  }
  // Полупречник мањи од нуле се црта као тачка: arc и ellipse за такав баце грешку.
  function krug2(g,x,y,r){g.beginPath();g.arc(x,y,r>0?r:0,0,7);}
  function elipsa(g,x,y,rx,ry){g.beginPath();g.ellipse(x,y,rx>0?rx:0,ry>0?ry:0,0,0,7);}
  function crta(g,x0,y0,x1,y1){g.beginPath();g.moveTo(x0,y0);g.lineTo(x1,y1);g.stroke();}
  function zvezda(g,x,y,r,u){ // звезда са четири крака, као на Плавкином џепу
    g.beginPath();
    for(var i=0;i<8;i++){var a=u+i*Math.PI/4,d=i%2?r*.42:r;g[i?'lineTo':'moveTo'](x+Math.cos(a)*d,y+Math.sin(a)*d);}
    g.closePath();
  }
  function mesaj(a,b,k){ // боја између две боје облика #rrggbb
    var i,x,y,s='#';
    for(i=1;i<7;i+=2){x=parseInt(a.substr(i,2),16);y=parseInt(b.substr(i,2),16);x=Math.round(x+(y-x)*k).toString(16);s+=x.length<2?'0'+x:x;}
    return s;
  }
  function nalepnica(g,s,x,y,r){ // житељ у кругу, као налепнице у игри „Ко где живи?”
    g.save();
    krug2(g,x,y,r+3.2);g.fillStyle=NOC;g.fill();krug2(g,x,y,r+1.7);g.fillStyle='#fff';g.fill();krug2(g,x,y,r);g.fillStyle='#fdf3e3';g.fill();
    if(s&&s.complete&&s.naturalWidth){g.clip();g.drawImage(s,x-r,y-r,r*2,r*2);}
    g.restore();
  }
  function srce(g,x,y,s){g.beginPath();g.moveTo(x,y+s);g.bezierCurveTo(x-s*1.6,y-s*.1,x-s*.8,y-s*1.2,x,y-s*.3);g.bezierCurveTo(x+s*.8,y-s*1.2,x+s*1.6,y-s*.1,x,y+s);g.closePath();}
  function ipsilonka(g,x,y,s,u){ // Ипсилонка: налепница у облику слова Y, иста као у игрици „Низ Црвену линију”
    g.save();g.translate(x,y);g.rotate(u||0);g.scale(s,s);g.lineCap='round';g.lineJoin='round';
    g.beginPath();g.moveTo(-5.5,-6.5);g.lineTo(0,-.5);g.lineTo(5.5,-6.5);g.moveTo(0,-.5);g.lineTo(0,6.5);
    g.strokeStyle=NOC;g.lineWidth=6.4;g.stroke();g.strokeStyle='#fff';g.lineWidth=4.4;g.stroke();g.strokeStyle='#2d9fd8';g.lineWidth=2.3;g.stroke();
    g.restore();
  }
  function zvezdicaCrtez(g,x,y,t,s){
    g.save();g.translate(x,y);g.scale(s||1,s||1);
    g.fillStyle='rgba(255,204,51,.35)';krug2(g,0,0,12+Math.sin(t*5)*1.2);g.fill();
    g.fillStyle='#ffcc33';g.strokeStyle='#9a6200';g.lineWidth=1.3;g.lineJoin='round';zvezda(g,0,0,9.4,Math.sin(t*2)*.3);g.fill();g.stroke();
    g.restore();
  }

  /* уљези */
  function telo(g,v,r,u,b){ // тело уљеза: свака врста има свој облик (као у „Лавиринту Доњег града”)
    var i,a,d;
    g.save();g.rotate(u);g.lineJoin='round';g.fillStyle=b[0];g.strokeStyle=b[1];g.lineWidth=1.6;g.beginPath();
    if(v===0)for(i=0;i<18;i++){a=i*Math.PI/9;d=r*(i%2?1.16:.86);g[i?'lineTo':'moveTo'](Math.cos(a)*d,Math.sin(a)*d);}
    else if(v===1)for(i=0;i<12;i++){a=i*Math.PI/6;d=r*(i%2?.8:1.3);g[i?'lineTo':'moveTo'](Math.cos(a)*d,Math.sin(a)*d);}
    else if(v===3)for(i=0;i<16;i++){a=i*Math.PI/8;d=r*(i%2?.92:1.34);g[i?'lineTo':'moveTo'](Math.cos(a)*d,Math.sin(a)*d);}
    else if(v===4)for(i=0;i<=40;i++){a=i*Math.PI/20;d=r*(1.02+.1*Math.cos(a*4));g[i?'lineTo':'moveTo'](Math.cos(a)*d,Math.sin(a)*d);}
    else for(i=0;i<=40;i++){a=i*Math.PI/20;d=r*(1+.15*Math.cos(a*5));g[i?'lineTo':'moveTo'](Math.cos(a)*d,Math.sin(a)*d);}
    g.closePath();g.fill();g.stroke();g.restore();
    g.fillStyle='rgba(255,255,255,.35)';g.beginPath();g.ellipse(-r*.32,-r*.5,r*.36,r*.18,-.5,0,7);g.fill();
  }
  function lice(g,r,b,bled){
    var e=r*.25;
    g.lineCap='round';g.lineJoin='round';
    if(bled){ // облепљен: успаван и збуњен
      g.strokeStyle=b[1];g.lineWidth=1.5;[-1,1].forEach(function(s){g.beginPath();g.arc(s*r*.34,-r*.16,r*.17,.1*Math.PI,.9*Math.PI);g.stroke();});
      return;}
    g.fillStyle='#fff';g.strokeStyle=b[1];g.lineWidth=.7;[-1,1].forEach(function(s){krug2(g,s*r*.33,-r*.08,e);g.fill();g.stroke();});
    g.fillStyle='#1d1a2c';[-1,1].forEach(function(s){krug2(g,s*r*.3,-r*.01,e*.52);g.fill();});
    g.strokeStyle='#1d1a2c';g.lineWidth=1.5;crta(g,-r*.62,-r*.52,-r*.14,-r*.32);crta(g,r*.62,-r*.52,r*.14,-r*.32);
    g.lineWidth=1.2;g.beginPath();g.moveTo(-r*.26,r*.46);g.quadraticCurveTo(0,r*.26,r*.26,r*.46);g.stroke();
  }
  function uljezCrtez(g,v,poza,bled,ver){ // уљез са ножицама, у две позе: са сваким откуцајем Бубња промени позу
    var b=BOJA_ULJ[v],r=10.6,s;
    if(bled)b=[mesaj(b[0],'#f6f1ec',.55),mesaj(b[1],'#8d88a4',.45)];
    g.lineCap='round';g.lineJoin='round';
    function ud(x0,y0,xm,ym,x1,y1,w){g.beginPath();g.moveTo(x0,y0);g.quadraticCurveTo(xm,ym,x1,y1);g.strokeStyle=b[1];g.lineWidth=w+1.8;g.stroke();g.strokeStyle=b[0];g.lineWidth=w;g.stroke();}
    for(s=-1;s<2;s+=2){
      if(v===0){ud(s*4,7,s*(poza?7:4),11,s*(poza?8:3),14,2.2);ud(s*9,-1,s*13,poza?-3:2,s*(poza?14.5:15),poza?-9:6,2);}
      else if(v===1){ud(s*4.5,7,s*(poza?4:8),10,s*(poza?3:9),14,2.2);ud(s*8,0,s*13,poza?3:-3,s*15,poza?7:-8,2);}
      else if(v===2){ud(s*6,6,s*(poza?9:5),10,s*(poza?6.5:9),14.5,2.2);}
      else {ud(s*4,7,s*(poza===(s>0?1:0)?8:3),10,s*(poza===(s>0?1:0)?9:2),13.5,2.2);ud(s*8,-4,s*11,-10,s*8,-15,2);}
    }
    if(v===2)ud(0,8,poza?2.5:-2.5,11,poza?-1:1,15,2.2);
    telo(g,v===8?2:v,r,v===1?(poza?.16:-.16):v===0?(poza?.17:0):(poza?.1:-.1),b);
    if(v===8&&!bled){g.fillStyle='#1f2747';zaobljen(g,-10.4,-5.6,20.8,8.4,4);g.fill();} // крадљивац има маску
    lice(g,r,b,bled);if(ver)kaputCrtez(g,v,ver);
  }
  function sprajtUljeza(v,poza,bled,ver){ // цртеж се памти као сличица, да поље са тридесетак уљеза тече глатко
    var k=v+'-'+poza+'-'+(bled?1:0)+'-'+(ver||0),s=sprajt[k];
    if(s&&s.raz===raz)return s;
    s=document.createElement('canvas');s.width=s.height=Math.max(1,Math.ceil(44*raz));s.raz=raz;
    var g=s.getContext('2d');g.setTransform(raz,0,0,raz,22*raz,22*raz);uljezCrtez(g,v,poza,bled,ver);
    sprajt[k]=s;return s;
  }
  function ljuska(g,masna){ // љуска као у ораха: прва Ипсилонка је скине; масну, која се сија, скида само сапуница
    g.lineJoin='round';g.lineCap='round';g.fillStyle=masna?'#e3b93c':'#c99a5b';g.strokeStyle=masna?'#7a5400':'#5d3b17';g.lineWidth=1.5;
    g.beginPath();g.moveTo(-13.4,-1.5);g.bezierCurveTo(-13.4,-18.5,13.4,-18.5,13.4,-1.5);g.lineTo(8.9,-4.6);g.lineTo(4.5,-1.5);g.lineTo(0,-4.6);g.lineTo(-4.5,-1.5);g.lineTo(-8.9,-4.6);g.closePath();g.fill();g.stroke();
    g.strokeStyle='rgba(93,59,23,.55)';g.lineWidth=1.1;g.beginPath();g.moveTo(0,-14);g.quadraticCurveTo(-2,-9,0,-5.4);g.moveTo(-6,-12.4);g.quadraticCurveTo(-8,-9,-7,-5.6);g.moveTo(6,-12.4);g.quadraticCurveTo(8,-9,7,-5.6);g.stroke();
    g.fillStyle=masna?'rgba(255,255,255,.95)':'rgba(255,240,210,.6)';g.beginPath();g.ellipse(-5,-11.4,masna?4.2:3.2,masna?1.9:1.3,-.5,0,7);g.fill();if(masna){krug2(g,4.6,-11.6,1.3);g.fill();}
  }
  function crtajVelikog(g,u,t){
    var r=u.r0,b=BOJA_SEFA[u.izgled||u.vrsta]||BOJA_ULJ[9],lj=u.nal.length/u.treba,bled=u.st==='pada'||u.st==='lezi'||u.st==='hvata',i,a,q,tr=u.trza>0?Math.sin(u.trza*70)*2.2:0,nad=u.nad?1+.1*Math.sin((.5-u.nad)*Math.PI):1;
    if(bled)b=[mesaj(b[0],'#f6f1ec',.45),mesaj(b[1],'#8d88a4',.4)];else b=[mesaj(b[0],'#e8604f',lj*.55),b[1]];
    g.save();g.translate(u.x+tr,u.y);if(bled&&u.st==='pada')g.rotate(u.rot*.5);g.scale(nad,nad);g.lineCap='round';g.lineJoin='round';
    for(i=0;i<13;i++){a=i*Math.PI*2/13+t*.35*(bled?0:1);q=r+7+Math.sin(t*4+i)*1.1; // израслине са куглицама
      g.strokeStyle=b[1];g.lineWidth=4;crta(g,Math.cos(a)*r*.9,Math.sin(a)*r*.9,Math.cos(a)*q,Math.sin(a)*q);
      krug2(g,Math.cos(a)*q,Math.sin(a)*q,3.7);g.fillStyle=bled?'#e9dcae':'#ffd257';g.lineWidth=1.4;g.fill();g.stroke();}
    g.beginPath();for(i=0;i<=36;i++){a=i*Math.PI/18;q=r*(1+.035*Math.sin(a*5+t*3));g[i?'lineTo':'moveTo'](Math.cos(a)*q,Math.sin(a)*q);}g.closePath();
    g.fillStyle=b[0];g.strokeStyle=b[1];g.lineWidth=2.2;g.fill();g.stroke();
    g.fillStyle='rgba(255,255,255,.3)';g.beginPath();g.ellipse(-r*.36,-r*.56,r*.34,r*.16,-.55,0,7);g.fill();
    if(bled){g.strokeStyle=b[1];g.lineWidth=2.2;[-1,1].forEach(function(s){g.beginPath();g.arc(s*r*.34,-r*.14,r*.17,.1*Math.PI,.9*Math.PI);g.stroke();});}
    else{
      [-1,1].forEach(function(s){g.fillStyle='#fff';g.strokeStyle=b[1];g.lineWidth=1.2;krug2(g,s*r*.34,-r*.12,r*.23);g.fill();g.stroke();g.fillStyle='#1d1a2c';krug2(g,s*r*.34+stegni((N.p.x-u.x)*.03,-2.4,2.4),-r*.04,r*.11);g.fill();});
      g.strokeStyle='#1d1a2c';g.lineWidth=2.6;crta(g,-r*.66,-r*.5,-r*.14,-r*.3);crta(g,r*.66,-r*.5,r*.14,-r*.3);
      g.fillStyle='#4a0f22';g.lineWidth=1.6;elipsa(g,0,r*.42,r*(.3+(u.nad?.06:0)),r*(u.nad?.24:.12));g.fill();g.stroke();
      g.fillStyle='#fff';g.beginPath();g.moveTo(-r*.12,r*(u.nad?.2:.32));g.lineTo(r*.02,r*(u.nad?.36:.45));g.lineTo(r*.14,r*(u.nad?.2:.32));g.closePath();g.fill();
    }
    if(u.znan&&!bled){g.strokeStyle='#fff';g.lineWidth=4;krug2(g,0,0,r+15);g.stroke();g.strokeStyle='#2f86c0';g.lineWidth=2;g.stroke();} // препознат
    u.nal.slice(-14).forEach(function(q){ipsilonka(g,stegni(q[0],-r*.8,r*.8),q[1]*r/27,.95,q[2]);});
    if((u.izgled||u.vrsta)==='kralj'&&u.griz<2)kruna(g,r);
    if(u.izgled==='plavi'){g.save();g.scale(r/13,r/13);kaputCrtez(g,0,1);g.restore();}
    if(u.plast&&!bled&&!(u.go>0))ogrtacCrtez(g,u,t);
    if(u.vrsta==='omot'&&!bled&&(u.omot||(u.go<1.6&&Math.floor(t*9)%2)))omotac(g,r,t,u.trza);
    if(u.go>0&&!bled)for(i=0;i<4;i++){a=t*3+i*1.571;g.fillStyle='#ffcc33';g.strokeStyle='#9a6200';g.lineWidth=1;zvezda(g,Math.cos(a)*r*1.05,-r*1.15+Math.sin(a)*5,5,t*2);g.fill();g.stroke();}
    g.restore();
  }
  function crtajUljeza(g,u,t){
    var bled=u.st==='pada'||u.st==='lezi'||u.st==='hvata',poza,s,k,y=u.y,x=u.x,sk=1;
    if(u.st==='zrno'){zrnoCrtez(g,u.x,u.y,9.6,u.f+t*.6,t);return;}
    if(u.velik){crtajVelikog(g,u,t);
      if(u.st==='lezi'&&tez>0&&u.griz===0)obruc(g,u.x,u.y,u.r0+12,1-u.t/(M.budi*1.8));
      return;}
    poza=N.C.length?N.C[Math.min(u.c,N.C.length-1)].poza:0;
    if(u.st==='ulaz'||u.st==='roni'||u.st==='kradi'||u.st==='nosi'||u.st==='vraca'||u.st==='lopov'||u.st==='odleti')poza=Math.floor(t*9+u.f)%2;
    if(uStroju(u)&&N.C.length){k=Math.min(1,N.C[u.c].t/.16);y-=Math.sin(k*Math.PI)*2.4;} // сваки корак је мали поскок
    if(u.st==='sprema'){x+=Math.sin(u.t*50)*1.8;}
    if(u.trza>0)x+=Math.sin(u.trza*70)*1.6;
    if(u.nad>0)sk=1+.16*Math.sin(stegni((.36-u.nad)/.36,0,1)*Math.PI*.9);
    if(u.st==='lezi'){k=u.t/M.budi;u.rot=Math.sin(u.t*(3+k*16))*(.1+.28*k);} // на поду се све јаче отима
    if(u.st==='hvata')sk=1-.45*Math.max(0,u.h);
    g.save();g.translate(x,y);if(u.rot)g.rotate(u.rot);if(sk!==1)g.scale(sk,sk);
    s=sprajtUljeza(u.v,poza,bled,u.ver);
    if(N.alb&&!bled&&u.v<5&&poznat(u)&&(tez===0||N.alb.bl[u.v]>0)){g.strokeStyle='rgba(255,255,255,.95)';g.lineWidth=2.4;krug2(g,0,1,17.5);g.stroke();g.strokeStyle='rgba(47,134,192,.9)';g.lineWidth=1.4;krug2(g,0,1,19);g.stroke();} // на „Лако” се види кога албум препознаје
    g.drawImage(s,-22,-22,44,44);
    if(u.nad>0){g.fillStyle='#4a0f22';krug2(g,0,5,2.6);g.fill();}
    if(u.ljuska)ljuska(g,N.d.sapun);
    if(bled||u.nal.length)u.nal.forEach(function(q){k=u.st==='lezi'?stegni((u.t/M.budi-.5)*2,0,1):0;ipsilonka(g,q[0]+k*3,q[1]+2-k*3,1.02,q[2]+k*.9);});
    if(u.st==='lopov'){zvezdicaCrtez(g,0,-19,t,.86);}
    g.restore();
    if(u.st==='sprema'){g.font='800 17px '+FONT;g.textAlign='center';g.lineJoin='round';g.lineWidth=3.4;g.strokeStyle='#fff';g.strokeText('!',u.x,u.y-15);g.fillStyle='#d3122f';g.fillText('!',u.x,u.y-15);}
    if(u.st==='lezi'){k=1-u.t/M.budi;if(k<.8)obruc(g,u.x,u.y,16.5,k);}
  }
  function obruc(g,x,y,r,k){ // колико још облепљен уљез остаје на поду
    g.lineCap='butt';g.lineWidth=2.8;g.strokeStyle='rgba(23,28,68,.18)';krug2(g,x,y,r);g.stroke();
    g.strokeStyle=k<.35&&Math.floor(N.t*8)%2?'#fff':k<.35?'#d3122f':'#2d9fd8';g.beginPath();g.arc(x,y,r,-Math.PI/2,-Math.PI/2+Math.PI*2*stegni(k,0,1));g.stroke();
  }

  /* Гутач са јахачем */
  function ruka(g,x0,y0,x1,y1){ // рука од меког теста: истегне се докле треба
    var mx=(x0+x1)/2+(y1-y0)*.18,my=(y0+y1)/2-Math.abs(x1-x0)*.22;
    g.lineCap='round';
    [['#7f8abb',11.6],['#ffffff',8.6]].forEach(function(b){g.strokeStyle=b[0];g.lineWidth=b[1];g.beginPath();g.moveTo(x0,y0);g.quadraticCurveTo(mx,my,x1,y1);g.stroke();
      [-1,0,1].forEach(function(i){var a=Math.atan2(y1-my,x1-mx)+i*.75;g.lineWidth=b[1]*.52;crta(g,x1,y1,x1+Math.cos(a)*7,y1+Math.sin(a)*7);});});
  }
  function crtajGutaca(g,t){
    var p=N.p,x=p.x,y=TLO,v=stegni(p.v/300,-1.4,1.4),sir=31+p.sit*5+Math.abs(v)*2.5,vis=39-Math.abs(v)*2+p.sit*2,i,a,q,uz,osam=p.osam>0,treper=p.nr>0&&N.stanje==='tece'&&Math.floor(p.nr*11)%2;
    var skok=N.stanje==='gotovo'?Math.abs(Math.sin(N.st*7))*5:0,kih=N.kija?(N.kija.bum?0:Math.sin(Math.min(1,N.kija.t/N.kija.ah)*Math.PI/2)*5):0;
    var zev=p.usta,zvak=p.zvace>0?Math.abs(Math.sin(p.zvace*17)):0;
    g.fillStyle='rgba(80,20,50,.2)';elipsa(g,x,y+1.5,sir+4,4.6);g.fill();
    if(treper)g.globalAlpha=.45;
    y-=skok;
    // јахач седи Гутачу на глави; ноге су му утонуле у меко тело
    var o={smer:p.smer,hod:0,ledja:false};
    if(osam)o.poza='osam';else if(N.stanje==='gotovo'){o.poza='slavi';o.hod=t*2.2;}else if(p.baca<.13)o.poza='mase';
    g.save();g.translate(x-v*2.6,y-vis+6+Math.sin(t*6)*.5-kih*.4);g.rotate(-v*.09);g.scale(.96,.96);Igre.lik(g,P.lik,0,0,o);g.restore();
    // тело
    g.lineJoin='round';g.lineCap='round';
    g.beginPath();
    for(i=0;i<=28;i++){a=Math.PI+i*Math.PI/28;q=1+.025*Math.sin(a*6+t*7);g[i?'lineTo':'moveTo'](x+Math.cos(a)*sir*q-v*5*Math.pow(-Math.sin(a),1.5),y-9+Math.sin(a)*(vis-9)*q-kih*Math.pow(-Math.sin(a),2));}
    g.bezierCurveTo(x+sir+3,y-1,x+sir-2,y+1,x+sir-9,y+.5);g.quadraticCurveTo(x+sir-15,y-2.5,x+sir-20,y);g.lineTo(x-sir+20,y);g.quadraticCurveTo(x-sir+15,y-2.5,x-sir+9,y+.5);g.bezierCurveTo(x-sir+2,y+1,x-sir-3,y-1,x-sir,y-9);
    g.closePath();g.fillStyle='#fff';g.strokeStyle='#7f8abb';g.lineWidth=1.8;g.fill();g.stroke();
    g.fillStyle='rgba(150,165,215,.18)';elipsa(g,x,y-5,sir-5,4.4);g.fill();
    // лице, по Олгином цртежу: велики округао нос, поспане очи и широк осмех
    var lx=x+v*3.5-v*2,ly=y-21-kih*.6;
    g.fillStyle='rgba(240,120,140,.42)';elipsa(g,lx-17,ly+3,4,2.7);g.fill();elipsa(g,lx+17,ly+3,4,2.7);g.fill();
    g.strokeStyle=NOC;g.fillStyle=NOC;g.lineWidth=1.7;
    uz=zev>.4||(N.kija&&!N.kija.bum);
    [-1,1].forEach(function(s){
      if(osam||(N.kija&&N.kija.bum&&N.kija.t<N.kija.ah+.45)){crta(g,lx+s*11-2.2,ly-4-s*1.2,lx+s*11+2.2,ly-4+s*1.2);}
      else if(p.zvace>0||N.stanje==='gotovo'){g.beginPath();g.arc(lx+s*11,ly-2.6,2.9,1.12*Math.PI,1.88*Math.PI);g.stroke();} // задовољан
      else{krug2(g,lx+s*11+p.smer*.5,ly-3.4,uz?2.5:1.9);g.fill();if(!uz)crta(g,lx+s*11-3,ly-5.6,lx+s*11+3,ly-5.6);}  // поспан капак
      g.lineWidth=1.5;crta(g,lx+s*8.4,ly-10.4-(uz?1.5:0),lx+s*13.2,ly-9.4-(uz?1.5:0));g.lineWidth=1.7;});
    // уста
    if(N.kija&&N.kija.bum&&N.kija.t<N.kija.ah+.5){g.fillStyle='#8c1c33';elipsa(g,lx,ly+11,5,4);g.fill();g.stroke();}
    else if(zev>.05||zvak>.05){q=Math.max(zev*8.4,zvak*4);g.fillStyle='#8c1c33';g.lineWidth=1.6;elipsa(g,lx,ly+10.5,9.5+zev*4,1.2+q);g.fill();g.stroke();
      if(q>4){g.fillStyle='#f0788c';elipsa(g,lx,ly+11.5+q*.45,6,q*.36);g.fill();}}
    else{g.beginPath();g.moveTo(lx-10,ly+7.4);g.quadraticCurveTo(lx,ly+14.5,lx+10,ly+7.4);g.stroke();}
    // нос
    krug2(g,lx+v*1.2,ly+1,6.4+(N.kija&&!N.kija.bum?Math.sin(t*30)*.5+kih*.3:0));g.fillStyle='#fff3ec';g.strokeStyle='#7f8abb';g.lineWidth=1.5;g.fill();g.stroke();
    g.fillStyle='rgba(255,255,255,.95)';krug2(g,lx-2+v,ly-1.2,1.7);g.fill();
    srce(g,x+sir-10.5,y-9.5,2.7);g.fillStyle='#d8323f';g.fill();
    // руке: кад нема посла вире са стране, а облепљеног уљеза дохвате где год да је у домашају
    q=[0,0];
    N.u.forEach(function(u){var s,hv=u.st==='hvata',gr=u.velik&&u.grizT>0&&u.st==='lezi';if(!hv&&!gr)return;s=(hv?u.hx:u.x)<x?0:1;q[s]=1;ruka(g,x+(s?1:-1)*(sir-7),y-15,u.x-(gr?(s?1:-1)*u.r0*.6:0),u.y);});
    for(i=0;i<2;i++)if(!q[i]){a=i?1:-1;ruka(g,x+a*(sir-5),y-14,x+a*(sir+4)-v*4,y-(N.stanje==='gotovo'?30+Math.sin(t*12+i*3)*3:9+Math.sin(t*7+i*2)*1.6));}
    g.globalAlpha=1;
  }

  /* нос: ваздух, зидови, трака од слузи, ћелије */
  function metlar(g,x,y,t){ // Метлар: дугуљаст, са четком на глави и метлом којом гура слуз (по Олгином цртежу)
    var h=Math.sin(t*7);
    g.save();g.translate(x,y);g.lineCap='round';g.lineJoin='round';
    g.strokeStyle='#8a8099';g.lineWidth=1.7;crta(g,-1.8,-4,-1.8+h*2,0);crta(g,1.8,-4,1.8-h*2,0);
    g.rotate(.1+h*.03);
    g.strokeStyle='#8a4b34';g.lineWidth=2;crta(g,-3,-9,13,-5.5);                                             // метла
    g.fillStyle='#e8c69a';g.strokeStyle='#8a4b34';g.lineWidth=1;g.beginPath();g.moveTo(12,-8.6);g.lineTo(17.5,-9.6);g.lineTo(18.3,-1.6);g.lineTo(12.6,-2.8);g.closePath();g.fill();g.stroke();
    g.fillStyle='#fff';g.strokeStyle='#8a8099';g.lineWidth=1.3;zaobljen(g,-4.6,-22,9.2,19,4.4);g.fill();g.stroke();
    g.fillStyle='#f0ddc0';g.lineWidth=1;g.beginPath();g.moveTo(-4.6,-20.6);g.lineTo(-5.6,-26);g.lineTo(5.6,-26);g.lineTo(4.6,-20.6);g.closePath();g.fill();g.stroke();
    crta(g,-2.4,-21.4,-2.8,-25);crta(g,0,-21.4,0,-25);crta(g,2.4,-21.4,2.8,-25);
    g.fillStyle=NOC;krug2(g,-.6,-15.6,.85);g.fill();krug2(g,2.8,-15.6,.85);g.fill();
    g.strokeStyle=NOC;g.lineWidth=.9;g.beginPath();g.arc(1.1,-13.9,1.6,.15*Math.PI,.85*Math.PI);g.stroke();
    srce(g,1.6,-8.6,1.5);g.fillStyle='#d8323f';g.fill();
    g.restore();
  }
  function slikaStita(s){ // заклон се црта из зрнаца која се стапају, а слика се памти док га нешто не окрњи
    var e=document.createElement('canvas'),g,j,k,x,y,w=ZK*ZC+16,h=ZR*ZC+14,cigla=N.d.stit==='cigla',suv=1-s.vl,suza=N.d.stit==='suza';
    var tam=mesaj(SLUZ[1],'#8a6a3a',suv*.9),sv=mesaj(SLUZ[0],'#e0cc98',suv*.95);
    if(suza){tam='#4f9fc8';sv='#d3efff';}else if(N.d.stit==='gruda'){tam='#b98a5c';sv='#ffe9cc';}
    e.width=Math.ceil(w*raz);e.height=Math.ceil(h*raz);e.raz=raz;g=e.getContext('2d');g.setTransform(raz,0,0,raz,8*raz,8*raz);
    if(N.d.stit==='album'){ // Памтишини албуми, наслагани
      var B=['#c8553d','#3f7fb0','#6aa84f','#e2a03a','#8a5fb8'];
      [[1.5,'#43202a'],[0,null]].forEach(function(q){for(j=0;j<ZR;j++)for(k=0;k<ZK;k++)if(s.z[j][k]){g.fillStyle=q[1]||B[((j>>1)*2+Math.floor((k+(j>>1))/4))%5];g.fillRect(k*ZC-q[0],j*ZC-q[0],ZC+q[0]*2,ZC+q[0]*2);}});
      for(j=0;j<ZR;j++)for(k=0;k<ZK;k++)if(s.z[j][k]){if(j%2===1){g.fillStyle='#fff3da';g.fillRect(k*ZC,j*ZC+1,ZC,2.4);g.fillStyle='rgba(67,32,42,.55)';g.fillRect(k*ZC,(j+1)*ZC-1,ZC,1);}if((k+(j>>1))%4===0&&k&&s.z[j][k-1]){g.fillStyle='rgba(67,32,42,.7)';g.fillRect(k*ZC-.5,j*ZC,1,ZC);}}
      s.s=e;return;}
    if(cigla){ // ћелије Градског зида, сложене као цигле
      [[1.5,'#8d4f2b'],[0,null]].forEach(function(q){for(j=0;j<ZR;j++)for(k=0;k<ZK;k++)if(s.z[j][k]){g.fillStyle=q[1]||((k+(j>>1))%2?'#f7cba2':'#f0b98c');g.fillRect(k*ZC-q[0],j*ZC-q[0],ZC+q[0]*2,ZC+q[0]*2);}});
      g.strokeStyle='rgba(141,79,43,.55)';g.lineWidth=1;
      for(j=0;j<ZR;j++)for(k=0;k<ZK;k++)if(s.z[j][k]){if(j%2===1&&s.z[j+1]&&s.z[j+1][k])crta(g,k*ZC,(j+1)*ZC,(k+1)*ZC,(j+1)*ZC);if((k+(j>>1)*2)%3===0&&k&&s.z[j][k-1])crta(g,k*ZC,j*ZC,k*ZC,(j+1)*ZC);
        if(!(j&&s.z[j-1][k])){g.fillStyle='rgba(255,245,230,.7)';g.fillRect(k*ZC+.8,j*ZC+.8,ZC-1.6,1.5);}}
      s.s=e;return;}
    function prodji(r,boja,dy){g.fillStyle=boja;g.beginPath();for(j=0;j<ZR;j++)for(k=0;k<ZK;k++)if(s.z[j][k]){x=(k+.5)*ZC;y=(j+.5)*ZC+(dy||0);g.moveTo(x+r,y);g.arc(x,y,r,0,7);}g.fill();}
    prodji(5.7,tam);prodji(4.2,sv);
    for(j=0;j<ZR;j++)for(k=0;k<ZK;k++){if(!s.z[j][k])continue;x=(k+.5)*ZC;y=(j+.5)*ZC;
      if(suv>.5){if((j*5+k*3)%7===0){g.strokeStyle='rgba(120,84,40,.7)';g.lineWidth=1;crta(g,x-2.6,y-1.6,x+.4,y+.6);crta(g,x+.4,y+.6,x+2.6,y-.4);}continue;} // испуцала
      if(!(j&&s.z[j-1][k])){g.fillStyle='rgba(255,255,255,.75)';elipsa(g,x,y-1.6,2.5,1.1);g.fill();}
      else if((j*7+k*3)%5===0){g.fillStyle='rgba(255,255,255,.4)';krug2(g,x,y,1.3);g.fill();}}
    s.s=e;s.slVl=s.vl;
  }
  function crtajBalon(g,s,t){ // балончић плућа: еластичан, порасте на удаху
    var r=balonR(s),y=BALON_Y+Math.sin(t*2+s.f)*1.2,tr=s.trza>0?Math.sin(s.trza*60)*2.4*s.trza/.25:0,gr;
    g.strokeStyle='#c86a86';g.lineWidth=5;g.lineCap='round';g.beginPath();g.moveTo(s.x,TLO-2);g.quadraticCurveTo(s.x+4*Math.sin(t+s.f),TRAKA_Y+34,s.x,y+r-2);g.stroke();g.strokeStyle='#f3b6c4';g.lineWidth=2.6;g.stroke(); // цевчица на којој стоји
    gr=g.createRadialGradient(s.x-r*.3,y-r*.35,r*.1,s.x,y,r+1);gr.addColorStop(0,'rgba(255,255,255,.95)');gr.addColorStop(.6,s.pao?'rgba(236,196,206,.8)':'rgba(205,232,250,.8)');gr.addColorStop(1,s.pao?'rgba(214,140,160,.85)':'rgba(150,200,236,.85)');
    g.fillStyle=gr;g.strokeStyle=s.pao?'#a35a70':'#3f7fb0';g.lineWidth=1.8;elipsa(g,s.x,y,r+tr,r-tr);g.fill();g.stroke();
    g.fillStyle='rgba(255,255,255,.9)';g.beginPath();g.ellipse(s.x-r*.38,y-r*.42,r*.24,r*.13,-.7,0,7);g.fill();
    g.strokeStyle=g.fillStyle=NOC;g.lineWidth=1.3;
    if(s.pao){crta(g,s.x-6,y-1,s.x-2.6,y-1);crta(g,s.x+2.6,y-1,s.x+6,y-1);}
    else{krug2(g,s.x-r*.25,y,1.7);g.fill();krug2(g,s.x+r*.25,y,1.7);g.fill();g.beginPath();g.arc(s.x,y+r*.14,r*.14,.1*Math.PI,.9*Math.PI);g.stroke();g.fillStyle='rgba(240,120,150,.35)';elipsa(g,s.x-r*.46,y+r*.2,r*.13,r*.09);g.fill();elipsa(g,s.x+r*.46,y+r*.2,r*.13,r*.09);g.fill();}
  }
  function crtajTraku(g,t){
    var i,x,s,h;
    if(N.d.stit==='balon'){N.stit.forEach(function(s){crtajBalon(g,s,t);});return;}
    for(i=0;i<N.stit.length;i++){s=N.stit[i];if(!s.s||s.s.raz!==raz)slikaStita(s);
      h=N.d.stit==='sluz'||N.d.stit==='gruda'||N.d.stit==='suza'?Math.sin(t*3+s.f)*.8:0;g.drawImage(s.s,s.x-8,TRAKA_Y-ZR*ZC-8+h*.4,ZK*ZC+16,ZR*ZC+14);
      if(N.d.stit==='sluz'&&s.x>-20)metlar(g,s.x-19,TRAKA_Y+1,t+s.f);}
    if(N.d.stit!=='sluz')return;
    // трака: провидна, са одсјајима који теку удесно, и трепље испод ње
    g.strokeStyle='rgba(125,145,48,.8)';g.lineWidth=1.3;g.lineCap='round';
    for(x=16;x<W-12;x+=7){h=Math.sin(t*5-x*.09)*2.6;g.beginPath();g.moveTo(x,TRAKA_Y+6);g.quadraticCurveTo(x+h*.4,TRAKA_Y+9,x+h,TRAKA_Y+12);g.stroke();}
    g.fillStyle='rgba(219,233,154,.94)';g.strokeStyle=SLUZ[1];g.lineWidth=1.4;zaobljen(g,8,TRAKA_Y,W-16,6.4,3);g.fill();g.stroke();
    g.fillStyle='rgba(255,255,255,.8)';for(i=0;i<9;i++){x=12+((i*41+N.traka*1.6)%(W-34));zaobljen(g,x,TRAKA_Y+1.5,11,1.5,.7);g.fill();}
  }
  function crtajCelije(g,t){ // ћелије испод пода: мирно спавају, а кад су уљези близу, уплаше се
    var b=BOJE[N.d.boje],i,x,y=TLO+7,sir=(W-16)/6,s=N.strah,z,q,q2,k;
    for(i=0;i<6;i++){x=8+i*sir+sir/2;z=s>.25?Math.sin(t*34+i)*s*1.3:0;q=y+16+Math.sin(t*1.6+i*1.1)*.8;
      g.save();g.translate(x+z,q);g.lineCap='round';
      if(b.zrnca){ // у Меховима су испод пода црвена зрнца; без своје куглице зрнце је тамније
        k=N.kug[i]&&N.kug[i].st==='nema'||(N.kug[i]&&N.kug[i].st==='nosi');
        g.fillStyle=k?'#a8364e':'#ee5a4c';g.strokeStyle='#7c1626';g.lineWidth=1.8;elipsa(g,0,3,25,21);g.fill();g.stroke();
        g.fillStyle=k?'#c4566a':'#f98873';elipsa(g,0,3,17,13.5);g.fill();g.fillStyle='rgba(255,255,255,.5)';g.beginPath();g.ellipse(-13,-9,5.5,2.4,-.5,0,7);g.fill();}
      g.strokeStyle='#6d2440';g.fillStyle='#6d2440';g.lineWidth=1.6;
      if(s>.25){[-1,1].forEach(function(k){g.fillStyle='#fff';krug2(g,k*7.5,-3,3.6);g.fill();g.lineWidth=1.1;g.stroke();g.fillStyle='#6d2440';krug2(g,k*7.5,-4.2,1.5);g.fill();});
        elipsa(g,0,5,3,2.2+s*1.4);g.fill();}
      else if(N.stanje==='gotovo'){[-1,1].forEach(function(k){g.beginPath();g.arc(k*7.5,-1.6,2.8,1.1*Math.PI,1.9*Math.PI);g.stroke();});g.beginPath();g.arc(0,1,5,.12*Math.PI,.88*Math.PI);g.closePath();g.fill();}
      else{q2=(t*.32+i*.37)%1<.9;[-1,1].forEach(function(k){if(q2){krug2(g,k*7.5,-2.8,1.5);g.fill();}else crta(g,k*7.5-2.2,-2.8,k*7.5+2.2,-2.8);});g.beginPath();g.arc(0,.6,3.6,.15*Math.PI,.85*Math.PI);g.stroke();}
      g.fillStyle='rgba(240,100,130,.4)';elipsa(g,-13,1.6,3.2,2);g.fill();elipsa(g,13,1.6,3.2,2);g.fill();
      if(!b.zrnca){g.fillStyle='#e7b93f';g.strokeStyle='#7a4a00';g.lineWidth=1;zaobljen(g,-3.4,10,6.8,7.6,2);g.fill();g.stroke();g.fillStyle='#4a2a05';krug2(g,0,12.8,1.2);g.fill();g.fillRect(-.6,13,1.2,2.8);} // брава
      g.restore();}
  }
  /* позадине: свако место једном, па се памти као слика */
  function crtajPozadinu(){
    pozadina=document.createElement('canvas');pozadina.width=platno.width;pozadina.height=platno.height;
    var g=pozadina.getContext('2d'),b=BOJE[N.d.boje],gr;
    g.setTransform(raz,0,0,raz,0,0);
    gr=g.createLinearGradient(0,0,0,H);gr.addColorStop(0,b.vaz[0]);gr.addColorStop(.5,b.vaz[1]);gr.addColorStop(1,b.vaz[2]);g.fillStyle=gr;g.fillRect(0,0,W,H);
    ({nos:pozNos,dusnik:pozDusnik,mehur:pozMehur,zid:pozZid,ruke:pozRuke,mlin:pozMlin,oko:pozOko,straza:pozStraza})[b.tip](g,b);
    pozPod(g,b);
  }
  function nabori(g,L,boja){L.forEach(function(q){ // меки набори у дубини
    var gr=g.createRadialGradient(q[0],q[1],8,q[0],q[1],q[2]);gr.addColorStop(0,'rgba('+boja+',.42)');gr.addColorStop(.8,'rgba('+boja+',.22)');gr.addColorStop(1,'rgba('+boja+',0)');
    g.fillStyle=gr;elipsa(g,q[0],q[1],q[2],q[3]);g.fill();});}
  function zidovi(g,b,sir){ // зидови са стране
    var s,y;sir=sir||9;
    function rub(y){return sir+Math.sin(y*.045+s*1.3)*3.4+Math.sin(y*.13)*1.2;}
    for(s=0;s<2;s++){g.save();if(s){g.translate(W,0);g.scale(-1,1);}
      g.beginPath();g.moveTo(0,36);for(y=36;y<=TLO+8;y+=6)g.lineTo(rub(y),y);g.lineTo(0,TLO+8);g.closePath();
      g.fillStyle=b.zid;g.fill();g.strokeStyle=b.ivica;g.lineWidth=2;g.beginPath();for(y=44;y<=TLO+8;y+=6)g[y===44?'moveTo':'lineTo'](rub(y),y);g.stroke();
      g.strokeStyle=b.sjaj;g.lineWidth=1.6;g.beginPath();for(y=54;y<=TLO-6;y+=6)g[y===54?'moveTo':'lineTo'](rub(y)-4.4,y);g.stroke();
      g.restore();}
  }
  function pozNos(g,b){
    var gr,i,y,x,s;
    nabori(g,[[-30,150,120,70],[W+30,205,130,80],[-24,320,110,64],[W+20,372,104,58]],b.puca?'214,150,100':'232,120,140');
    // ноздрве: кроз њих се види небо и пада светлост
    for(s=-1;s<2;s+=2){x=W/2+s*66;
      gr=g.createLinearGradient(0,20,0,400);gr.addColorStop(0,'rgba(255,255,255,.75)');gr.addColorStop(1,'rgba(255,255,255,0)');
      g.fillStyle=gr;g.beginPath();g.moveTo(x-44,16);g.lineTo(x+44,16);g.lineTo(x+66+s*14,400);g.lineTo(x-66+s*14,400);g.closePath();g.fill();}
    if(b.puca){g.strokeStyle='rgba(150,96,52,.35)';g.lineWidth=1.4;g.lineCap='round'; // суве, испуцале пеге
      [[40,120],[300,150],[60,250],[318,290],[36,360],[250,330],[128,300]].forEach(function(q,i){g.beginPath();g.moveTo(q[0],q[1]);g.lineTo(q[0]+9,q[1]+7);g.lineTo(q[0]+6,q[1]+17);g.moveTo(q[0]+9,q[1]+7);g.lineTo(q[0]+20,q[1]+6+i%3*3);g.moveTo(q[0]+20,q[1]+6+i%3*3);g.lineTo(q[0]+28,q[1]+14);g.stroke();});}
    g.fillStyle=b.zid;g.strokeStyle=b.ivica;g.lineWidth=2;
    g.beginPath();g.moveTo(0,0);g.lineTo(0,46);g.bezierCurveTo(22,38,34,52,W/2-122,44);g.bezierCurveTo(W/2-100,40,W/2-40,40,W/2-14,44);g.quadraticCurveTo(W/2,62,W/2+14,44);g.bezierCurveTo(W/2+40,40,W/2+100,40,W/2+122,44);g.bezierCurveTo(W-34,52,W-22,38,W,46);g.lineTo(W,0);g.closePath();g.fill();g.stroke();
    for(s=-1;s<2;s+=2){x=W/2+s*66;
      gr=g.createLinearGradient(0,-10,0,44);gr.addColorStop(0,b.puca?'#f6d9a4':'#8fd0f5');gr.addColorStop(1,b.puca?'#fff6e2':'#f3fbff');g.fillStyle=gr;g.strokeStyle=b.ivica;g.lineWidth=2;elipsa(g,x,18,50,27);g.fill();g.stroke();
      if(b.breza){ // бреза у цвату: гранчица са ресама
        g.save();elipsa(g,x,18,49,26);g.clip();g.lineCap='round';g.strokeStyle='#f4efe6';g.lineWidth=5;crta(g,x-s*50,-6,x+s*8,14);g.strokeStyle='#5a4a3a';g.lineWidth=1.2;crta(g,x-s*34,-3,x-s*30,2);crta(g,x-s*16,4,x-s*12,8);
        [[-20,6],[-6,11],[8,15]].forEach(function(q){g.strokeStyle='#8a6a10';g.lineWidth=5.4;crta(g,x+s*q[0],q[1],x+s*q[0]+1,q[1]+17);g.strokeStyle='#f3cf3a';g.lineWidth=3.6;crta(g,x+s*q[0],q[1],x+s*q[0]+1,q[1]+17);g.fillStyle='#7cbf4a';g.beginPath();g.ellipse(x+s*q[0]+s*9,q[1]+2,6,3.6,s*.6,0,7);g.fill();});g.restore();}
      else if(!b.puca){g.fillStyle='rgba(255,255,255,.95)';elipsa(g,x+s*16,16,15,6);g.fill();elipsa(g,x+s*6,20,12,5);g.fill();}            // облак
      g.strokeStyle='#8d3c50';g.lineWidth=2;g.lineCap='round';                                                          // длачице
      for(i=0;i<7;i++){y=.35+i*.4;g.beginPath();g.moveTo(x+Math.cos(y)*50,18+Math.sin(y)*27);g.quadraticCurveTo(x+Math.cos(y)*42,18+Math.sin(y)*24+4,x+Math.cos(y)*36+3,18+Math.sin(y)*19+3);g.stroke();}
    }
    zidovi(g,b);
  }
  function pozDusnik(g,b){ // душник: цев коју држе прстенови хрскавице
    var gr,i,y;
    nabori(g,[[W/2,40,190,90]],'255,255,255');
    for(i=0;i<8;i++){y=70+i*52; // прстенови
      g.strokeStyle='rgba(255,255,255,.5)';g.lineWidth=17;g.lineCap='round';g.beginPath();g.moveTo(-6,y);g.quadraticCurveTo(W/2,y+26,W+6,y);g.stroke();
      g.strokeStyle='rgba(176,96,110,.28)';g.lineWidth=1.4;g.beginPath();g.moveTo(-6,y-9);g.quadraticCurveTo(W/2,y+17,W+6,y-9);g.moveTo(-6,y+9);g.quadraticCurveTo(W/2,y+35,W+6,y+9);g.stroke();}
    g.fillStyle=b.zid;g.strokeStyle=b.ivica;g.lineWidth=2;g.beginPath();g.moveTo(0,0);g.lineTo(0,58);g.quadraticCurveTo(50,40,70,20);g.lineTo(76,0);g.closePath();g.fill();g.stroke();
    g.beginPath();g.moveTo(W,0);g.lineTo(W,58);g.quadraticCurveTo(W-50,40,W-70,20);g.lineTo(W-76,0);g.closePath();g.fill();g.stroke();
    gr=g.createLinearGradient(0,0,0,70);gr.addColorStop(0,'rgba(90,24,50,.55)');gr.addColorStop(1,'rgba(90,24,50,0)');g.fillStyle=gr;g.beginPath();g.moveTo(76,0);g.lineTo(W-76,0);g.lineTo(W-64,26);g.quadraticCurveTo(W/2,74,64,26);g.closePath();g.fill(); // грло
    zidovi(g,b,11);
  }
  function pozMehur(g,b){ // Мехови: гроздови балончића
    var i,x,y,r,s,gr,L=[[24,96,34],[70,140,26],[20,176,30],[336,110,36],[292,150,24],[340,190,30],[30,250,32],[84,296,22],[332,268,34],[278,300,22],[26,330,28],[334,350,30],[130,210,18],[232,206,18],[180,330,22],[150,380,16],[216,384,16],[70,392,20],[296,398,20]];
    L.forEach(function(q){x=q[0];y=q[1];r=q[2];gr=g.createRadialGradient(x-r*.3,y-r*.3,r*.1,x,y,r);gr.addColorStop(0,'rgba(255,255,255,.75)');gr.addColorStop(1,'rgba(255,255,255,.12)');
      g.fillStyle=gr;krug2(g,x,y,r);g.fill();g.globalAlpha=.4;g.fillStyle=b.mehur;g.fill();g.globalAlpha=.38;g.strokeStyle=b.ivica;g.lineWidth=1.2;g.stroke();g.globalAlpha=1;});
    g.strokeStyle='rgba(210,70,90,.2)';g.lineWidth=3;g.lineCap='round'; // крвни судови око балончића
    [[[-4,140],[60,190],[40,280],[100,330]],[[W+4,150],[300,200],[330,290],[250,340]]].forEach(function(q){g.beginPath();g.moveTo(q[0][0],q[0][1]);g.bezierCurveTo(q[1][0],q[1][1],q[2][0],q[2][1],q[3][0],q[3][1]);g.stroke();});
    // два крака душника одозго
    g.fillStyle=b.zid;g.strokeStyle=b.ivica;g.lineWidth=2;g.beginPath();g.moveTo(0,0);g.lineTo(0,46);g.bezierCurveTo(40,36,50,50,78,46);g.lineTo(150,46);g.quadraticCurveTo(W/2,64,210,46);g.lineTo(282,46);g.bezierCurveTo(310,50,320,36,W,46);g.lineTo(W,0);g.closePath();g.fill();g.stroke();
    for(s=-1;s<2;s+=2){x=W/2+s*66;gr=g.createLinearGradient(0,-6,0,48);gr.addColorStop(0,'#8a3b5c');gr.addColorStop(1,'#e8a5b4');g.fillStyle=gr;elipsa(g,x,20,40,26);g.fill();g.stroke();
      g.strokeStyle='rgba(255,255,255,.55)';g.lineWidth=3;for(i=0;i<2;i++){g.beginPath();g.ellipse(x,14+i*13,32-i*5,8,0,.15*Math.PI,.85*Math.PI);g.stroke();}g.strokeStyle=b.ivica;g.lineWidth=2;}
    zidovi(g,b);
  }
  function redCigli(g,b,y0,y1,x0,x1){ // Градски зид: ћелије коже сложене као цигле
    var y,x,r=0,w=30,h=15;
    g.save();g.beginPath();g.rect(x0,y0,x1-x0,y1-y0);g.clip();g.fillStyle=b.ivica;g.fillRect(x0,y0,x1-x0,y1-y0);
    for(y=y1-h;y>y0-h;y-=h,r++)for(x=-w+(r%2)*w/2;x<W+w;x+=w){g.fillStyle=mesaj(b.zid,(r+Math.round(x/w*2))%3?'#fff0dd':'#ffffff',(r+Math.round(x/w))%2?.18:.34);zaobljen(g,x+.8,y+.8,w-1.6,h-1.6,4);g.fill();}
    g.restore();
  }
  function pozZid(g,b){
    var gr,i,x,y,x0,x1,d=N.d;
    nabori(g,[[40,140,120,70],[W-30,240,130,80],[60,360,110,64]],'240,140,110');
    g.strokeStyle='rgba(255,255,255,.35)';g.lineWidth=2;for(i=0;i<9;i++){y=80+i*40;g.beginPath();g.moveTo(-4,y);g.bezierCurveTo(90,y+18-i%3*14,240,y-20+i%2*24,W+4,y+6);g.stroke();} // влакна испод коже
    g.strokeStyle='rgba(206,52,66,.24)';g.lineWidth=5;g.lineCap='round';g.beginPath();g.moveTo(-4,300);g.bezierCurveTo(70,260,60,190,120,170);g.moveTo(W+4,250);g.bezierCurveTo(300,240,290,330,230,350);g.stroke();
    x0=d.rupa?d.rupa.x0-6:62;x1=d.rupa?d.rupa.x1+6:298;
    gr=g.createLinearGradient(0,0,0,ZID_Y+4);gr.addColorStop(0,b.nebo[0]);gr.addColorStop(1,b.nebo[1]);g.fillStyle=gr;g.fillRect(0,0,W,ZID_Y);
    if(d.boje==='vece'){g.fillStyle='#fff';[[90,38],[128,49],[164,42],[205,51],[238,41],[262,52]].forEach(function(q){zvezda(g,q[0],q[1],2.6,0);g.fill();});}
    else{g.fillStyle='rgba(255,255,255,.9)';elipsa(g,150,45,24,7);g.fill();elipsa(g,168,40,15,7);g.fill();elipsa(g,240,49,20,6);g.fill();}
    redCigli(g,b,0,ZID_Y,0,x0);redCigli(g,b,0,ZID_Y,x1,W);
    g.strokeStyle=b.ivica;g.lineWidth=2;g.beginPath();g.moveTo(0,ZID_Y);g.lineTo(x0-4,ZID_Y);for(i=0;i<=7;i++)g.lineTo(x0+(i%2?5:-3),ZID_Y-i*8.3);g.moveTo(W,ZID_Y);g.lineTo(x1+4,ZID_Y);for(i=0;i<=7;i++)g.lineTo(x1-(i%2?5:-3),ZID_Y-i*8.3);g.stroke();
    g.strokeStyle='#c43c46';g.lineWidth=2.4;g.beginPath();for(i=0;i<=7;i++)g[i?'lineTo':'moveTo'](x0+(i%2?5:-3),ZID_Y-i*8.3);g.stroke();g.beginPath();for(i=0;i<=7;i++)g[i?'lineTo':'moveTo'](x1-(i%2?5:-3),ZID_Y-i*8.3);g.stroke(); // огреботина је црвена
    zidovi(g,b);
  }
  function pozRuke(g,b){ // прање руку: вода, плочице и пена
    var i,x,y,gr;
    g.strokeStyle='rgba(255,255,255,.5)';g.lineWidth=2;for(x=0;x<=W;x+=45)crta(g,x,0,x,TLO);for(y=20;y<TLO;y+=45)crta(g,0,y,W,y);
    gr=g.createLinearGradient(0,40,0,TLO);gr.addColorStop(0,'rgba(255,255,255,.55)');gr.addColorStop(1,'rgba(255,255,255,.1)');g.fillStyle=gr;g.beginPath();g.moveTo(W/2-15,40);g.lineTo(W/2+15,40);g.lineTo(W/2+30,TLO);g.lineTo(W/2-30,TLO);g.closePath();g.fill(); // млаз воде
    for(i=0;i<26;i++){x=(i*83)%W;y=60+(i*137)%400;g.fillStyle='rgba(255,255,255,.35)';g.strokeStyle='rgba(60,140,170,.3)';g.lineWidth=1;krug2(g,x,y,3+i%5*2);g.fill();g.stroke();}
    g.fillStyle='#b9c6d2';g.strokeStyle='#46586a';g.lineWidth=2;zaobljen(g,W/2-60,-12,120,32,12);g.fill();g.stroke();zaobljen(g,W/2-18,14,36,28,7);g.fill();g.stroke();g.fillStyle='rgba(255,255,255,.75)';zaobljen(g,W/2-52,2,60,5,2.5);g.fill();zaobljen(g,W/2-13,20,6,16,3);g.fill(); // чесма
    g.fillStyle='#fff';g.strokeStyle='rgba(60,140,170,.5)';g.lineWidth=1.2;for(i=0;i<9;i++){x=i<5?-4+i*24:W+4-(i-5)*26;krug2(g,x,34+(i%2)*7,15-i%3*2);g.fill();g.stroke();}
    g.fillRect(0,0,100,34);g.fillRect(W-90,0,90,34);
    zidovi(g,b,7);
  }
  function pozMlin(g,b){ // Млин: набори желуца, а горе се отвара Спуст
    var i,x,y,gr,s;
    nabori(g,[[30,150,150,80],[W-20,230,150,90],[60,340,130,70],[W-40,400,110,60]],b.nabor);
    g.lineCap='round';for(i=0;i<9;i++){y=92+i*44;g.strokeStyle='rgba(255,255,255,.26)';g.lineWidth=13;g.beginPath();g.moveTo(-8,y);g.bezierCurveTo(70,y+24-i%2*40,130,y-18+i%3*12,186,y+4);g.bezierCurveTo(240,y+26-i%2*30,300,y-22+i%2*30,W+8,y+8);g.stroke();
      g.strokeStyle='rgba(150,40,50,.16)';g.lineWidth=2;g.beginPath();g.moveTo(-8,y+8);g.bezierCurveTo(70,y+32-i%2*40,130,y-10+i%3*12,186,y+12);g.bezierCurveTo(240,y+34-i%2*30,300,y-14+i%2*30,W+8,y+16);g.stroke();}
    for(i=0;i<16;i++){x=(i*83+20)%W;y=110+(i*127)%340;g.fillStyle='rgba(228,242,90,.45)';g.strokeStyle='rgba(120,140,20,.35)';g.lineWidth=1;krug2(g,x,y,2.4+i%4*1.5);g.fill();g.stroke();}
    g.fillStyle=b.zid;g.strokeStyle=b.ivica;g.lineWidth=2;g.beginPath();g.moveTo(0,0);g.lineTo(0,60);g.bezierCurveTo(40,40,80,48,W/2-58,40);g.quadraticCurveTo(W/2-44,52,W/2-36,40);g.lineTo(W/2+36,40);g.quadraticCurveTo(W/2+44,52,W/2+58,40);g.bezierCurveTo(W-80,48,W-40,40,W,60);g.lineTo(W,0);g.closePath();g.fill();g.stroke();
    gr=g.createLinearGradient(0,-4,0,48);gr.addColorStop(0,'#5a1428');gr.addColorStop(1,'#c25468');g.fillStyle=gr;elipsa(g,W/2,24,46,23);g.fill();g.stroke();
    g.strokeStyle='rgba(255,215,205,.55)';g.lineWidth=3;for(i=0;i<3;i++){g.beginPath();g.ellipse(W/2,8+i*11,40-i*5,8,0,.12*Math.PI,.88*Math.PI);g.stroke();}
    zidovi(g,b,10);
  }
  function pozOko(g,b){ // око: беоњача са жилицама, велика дужица и зеница, а у углу место где сузе отичу
    var i,a,gr,x=W/2,y=244,R=126;
    g.strokeStyle='rgba(220,80,90,.28)';g.lineCap='round';g.lineWidth=1.5;for(i=0;i<9;i++){a=i%2?1:0;g.beginPath();g.moveTo(a?W:0,90+i*44);g.bezierCurveTo(a?W-24:24,100+i*44,a?W-30:30,80+i*46,a?W-58:58,96+i*43);g.moveTo(a?W-24:24,97+i*44);g.lineTo(a?W-44:44,112+i*42);g.stroke();}
    g.globalAlpha=.55;
    gr=g.createRadialGradient(x,y,30,x,y,R);gr.addColorStop(0,b.duzica[0]);gr.addColorStop(.72,b.duzica[1]);gr.addColorStop(1,b.duzica[2]);g.fillStyle=gr;krug2(g,x,y,R);g.fill();g.strokeStyle=b.duzica[3];g.lineWidth=5;g.stroke();
    g.strokeStyle='rgba(255,255,255,.34)';g.lineWidth=2.2;for(i=0;i<44;i++){a=i*Math.PI/22;crta(g,x+Math.cos(a)*(54+i%3*4),y+Math.sin(a)*(54+i%3*4),x+Math.cos(a)*(R-14-i%4*7),y+Math.sin(a)*(R-14-i%4*7));}
    gr=g.createRadialGradient(x,y,8,x,y,50);gr.addColorStop(0,b.zenica[0]);gr.addColorStop(1,b.zenica[1]);g.fillStyle=gr;krug2(g,x,y,48);g.fill();
    g.globalAlpha=1; // дужица је бледа, да се уљези јасно виде
    g.fillStyle='rgba(255,255,255,.6)';g.beginPath();g.ellipse(x-34,y-46,22,14,-.6,0,7);g.fill();g.fillStyle='rgba(255,255,255,.35)';krug2(g,x+38,y+44,8);g.fill();
    g.fillStyle='#f39aa4';g.strokeStyle='#a8415c';g.lineWidth=1.8;g.beginPath();g.moveTo(W,TLO-74);g.bezierCurveTo(W-34,TLO-60,W-36,TLO-14,W,TLO-2);g.closePath();g.fill();g.stroke();g.fillStyle='#7c2440';elipsa(g,W-9,TLO-28,3.4,5);g.fill();g.fillStyle='rgba(255,255,255,.6)';elipsa(g,W-18,TLO-46,4,7);g.fill(); // угао ока
  }
  function pozStraza(g,b){ // Стражарница: сводови и полице са албумима и сликама
    var i,j,x,y,gr,B=['#c8553d','#3f7fb0','#6aa84f','#e2a03a','#8a5fb8'];
    for(i=0;i<3;i++){x=60+i*120;gr=g.createLinearGradient(0,90,0,430);gr.addColorStop(0,'rgba(255,255,255,.5)');gr.addColorStop(1,'rgba(255,255,255,.06)');g.fillStyle=gr;g.strokeStyle='rgba(90,40,90,.16)';g.lineWidth=2.4;g.beginPath();g.moveTo(x-50,440);g.lineTo(x-50,150);g.quadraticCurveTo(x-50,92,x,88);g.quadraticCurveTo(x+50,92,x+50,150);g.lineTo(x+50,440);g.closePath();g.fill();g.stroke();}
    for(j=0;j<3;j++){y=196+j*78;for(i=0;i<3;i++){x=60+i*120; // слике и албуми на полицама, бледо, да се чета јасно види
      g.globalAlpha=.3;g.fillStyle='#8a5a34';g.fillRect(x-42,y,84,5);
      if((i+j)%2){g.fillStyle='#fff8e6';g.strokeStyle='#8a5a34';g.lineWidth=2;zaobljen(g,x-17,y-38,34,34,3);g.fill();g.stroke();g.drawImage(sprajtUljeza((i*2+j)%5,0,false,0),x-15,y-36,30,30);}
      else for(var k=0;k<7;k++){g.fillStyle=B[(k+i*2+j)%5];zaobljen(g,x-37+k*10.5,y-24-(k*7+j)%4*3,9,24+(k*7+j)%4*3,1.5);g.fill();}
      g.globalAlpha=1;}}
    g.fillStyle=b.zid;g.strokeStyle=b.ivica;g.lineWidth=2;g.beginPath();g.moveTo(0,0);g.lineTo(0,70);g.quadraticCurveTo(22,36,60,34);g.lineTo(W-60,34);g.quadraticCurveTo(W-22,36,W,70);g.lineTo(W,0);g.closePath();g.fill();g.stroke();
    zidovi(g,b,8);
  }
  function pozPod(g,b){ // под и ћелије испод њега
    var i,x,gr,sir=(W-16)/6,sl2=N.d.stit==='sluz'||b.kiselo;
    if(b.zrnca){gr=g.createLinearGradient(0,TLO,0,H);gr.addColorStop(0,'#f7b9b4');gr.addColorStop(1,'#d9626e');g.fillStyle=gr;g.fillRect(0,TLO+4,W,H-TLO);}
    else{g.fillStyle=mesaj(b.celIvica,'#4a1230',.35);g.fillRect(0,TLO+4,W,H-TLO);
      for(i=0;i<6;i++){x=8+i*sir;g.fillStyle=b.cel[i%2];g.strokeStyle=b.celIvica;g.lineWidth=1.8;zaobljen(g,x+1.4,TLO+5,sir-2.8,H-TLO+12,b.tip==='nos'||b.tip==='dusnik'?13:6);g.fill();g.stroke();
        g.fillStyle='rgba(255,255,255,.55)';elipsa(g,x+15,TLO+11.5,7,2);g.fill();}}
    // слој на поду, по ком Гутач клизи: слуз, а у Меховима и на Зиду танка влага
    gr=g.createLinearGradient(0,TLO-3,0,TLO+8);gr.addColorStop(0,sl2?'rgba(246,251,210,.96)':'rgba(250,253,255,.96)');gr.addColorStop(1,sl2?'rgba(200,218,120,.85)':'rgba(190,220,240,.9)');
    g.fillStyle=gr;g.beginPath();g.moveTo(4,TLO+7);g.lineTo(4,TLO);for(x=4;x<=W-4;x+=8)g.lineTo(x,TLO-1.5+Math.sin(x*.11)*1.1);g.lineTo(W-4,TLO+7);for(x=W-4;x>=4;x-=6)g.lineTo(x,TLO+6.5+Math.sin(x*.21)*1.8);g.closePath();g.fill();
    g.strokeStyle=sl2?SLUZ[1]:'#6f9dbd';g.lineWidth=1.2;g.stroke();
    if(b.kiselo)for(i=0;i<20;i++){g.fillStyle='rgba(228,242,90,.95)';g.strokeStyle='#6d8210';g.lineWidth=.9;krug2(g,12+(i*53)%(W-24),TLO+3+i%3*1.6,1.4+i%3*.7);g.fill();g.stroke();} // мехурићи киселине у слузи
  }
  function pilula(g,x,w){g.fillStyle=NOC;zaobljen(g,x,6,w+4,24,7);g.fill();g.fillStyle='#fff8e6';zaobljen(g,x+2,8,w,20,5.5);g.fill();}
  function perceCrtez(g,x,y,u,s){
    g.save();g.translate(x,y);g.rotate(u);g.scale(s,s);g.lineCap='round';g.lineJoin='round';
    g.beginPath();g.moveTo(-15,3);g.bezierCurveTo(-9,-8,6,-9,15,-4);g.bezierCurveTo(10,5,-2,8,-15,3);g.closePath();g.fillStyle='#fff';g.strokeStyle='#3d5aa8';g.lineWidth=1.5;g.fill();g.stroke();
    g.strokeStyle='#7fa2e6';g.lineWidth=1.1;crta(g,-6,2.6,-3,-5);crta(g,0,2.6,3.4,-6);crta(g,6,1,9,-5.6);
    g.strokeStyle='#3d5aa8';g.lineWidth=1.4;g.beginPath();g.moveTo(-20,5.4);g.quadraticCurveTo(-6,2,13,-3.6);g.stroke();
    g.restore();
  }
  function crtajVazduh(g,t){ // пруге ваздуха: надоле док нос удише, нагоре кад издише и кине
    var j=Math.abs(N.vaz),i,x,y,d,a=stegni((j-.25)*.75,0,.85);
    g.lineCap='round';
    for(i=0;i<9;i++){x=26+((i*97.3)%(W-52));y=((i*131+N.vazP*.12+Math.sin(t+i)*6)%430+430)%430+36;g.fillStyle='rgba(255,255,255,.7)';krug2(g,x+Math.sin(t*.8+i*2)*7,y,1+i%3*.5);g.fill();} // честице
    if(a<=0)return;
    for(i=0;i<16;i++){x=22+((i*73.7)%(W-44));d=(24+(i%4)*11)*Math.min(2,.6+j*.4);y=((i*89+N.vazP*(1+(i%3)*.25))%460+460)%460+34;
      g.strokeStyle='rgba(255,255,255,'+a.toFixed(3)+')';g.lineWidth=1.4+(i%3)*.7;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+Math.sin(t*3+i)*5,y+d/2,x,y+d);g.stroke();}
  }
  /* ---------- цртежи: Млин ---------- */
  function zalogajCrtez(g,x,y,v,u){ // залогаји ручка: хлеб, јабука, сир и шаргарепа
    g.save();g.translate(x,y);g.rotate(u);g.lineJoin='round';g.lineCap='round';g.lineWidth=1.7;
    if(v===0){g.fillStyle='#e8b468';g.strokeStyle='#7a4a16';g.beginPath();g.moveTo(-10,9);g.lineTo(-10,-2);g.bezierCurveTo(-15,-11,-2,-13,0,-9);g.bezierCurveTo(2,-13,15,-11,10,-2);g.lineTo(10,9);g.closePath();g.fill();g.stroke();g.fillStyle='#fbe6bd';g.beginPath();g.moveTo(-7,6.4);g.lineTo(-7,-2.4);g.bezierCurveTo(-9,-7.6,-1.6,-9,0,-6);g.bezierCurveTo(1.6,-9,9,-7.6,7,-2.4);g.lineTo(7,6.4);g.closePath();g.fill();}
    else if(v===1){g.fillStyle='#e4483c';g.strokeStyle='#7a1414';g.beginPath();g.moveTo(0,-6);g.bezierCurveTo(-6,-10,-13,-5,-11,2);g.bezierCurveTo(-10,9,-4,12,0,9.4);g.bezierCurveTo(4,12,10,9,11,2);g.bezierCurveTo(9,1,6,-3,9,-6.4);g.bezierCurveTo(6,-9,3,-8,0,-6);g.closePath();g.fill();g.stroke();g.strokeStyle='#6a3b18';crta(g,0,-6,1.6,-11);g.fillStyle='rgba(255,255,255,.6)';elipsa(g,-5.6,-2,2,3.2);g.fill();}
    else if(v===2){g.fillStyle='#ffd34f';g.strokeStyle='#8a5a00';g.beginPath();g.moveTo(-12,3);g.lineTo(9,-9);g.quadraticCurveTo(14,-4,12,3);g.closePath();g.fill();g.stroke();g.beginPath();g.rect(-12,3,24,6.4);g.fillStyle='#ffc22e';g.fill();g.stroke();g.fillStyle='#d99a00';krug2(g,4,-2,2);g.fill();krug2(g,-3,6.2,1.5);g.fill();krug2(g,7,6,1.2);g.fill();}
    else{g.fillStyle='#ff9238';g.strokeStyle='#8a3c00';g.beginPath();g.moveTo(-4,-8);g.quadraticCurveTo(10,-10,9,2);g.lineTo(-9,11);g.closePath();g.fill();g.stroke();g.strokeStyle='rgba(138,60,0,.6)';g.lineWidth=1.1;crta(g,-1,-4,3,-1);crta(g,-4,2,0,5);g.strokeStyle='#3f9a3a';g.lineWidth=2.4;crta(g,3,-8,2,-13);crta(g,5,-7.6,8,-12);}
    g.restore();
  }
  function crtajHranu(g,t){
    N.hrana.forEach(function(h){zalogajCrtez(g,h.x,h.y,h.v,Math.sin(t*1.3+h.i)*.35);});
    N.zal.forEach(function(h){g.fillStyle='rgba(255,255,255,.4)';krug2(g,h.x,h.y,16.5);g.fill();zalogajCrtez(g,h.x,h.y,h.v,Math.sin(h.t*1.6+h.f)*.5);});
    N.mrv.forEach(function(q){g.fillStyle=['#e8b468','#e4483c','#ffd34f','#ff9238'][q.v];g.strokeStyle='#6a3b18';g.lineWidth=1;krug2(g,q.x,q.y,3.2);g.fill();g.stroke();});
  }
  function crtajGejzir(g,t){ // мехур киселине и млаз
    var q=N.gej,r,k,y,i,vrh,x,gr;if(!q)return;x=q.x;
    if(q.st!=='mlaz'){
      k=q.st==='raste'?q.t/GEJ_R:1;r=7+k*20+(q.st==='ceka'?Math.sin(t*38)*1.6:Math.sin(t*5)*.8);
      if(q.st==='ceka'){g.fillStyle='rgba(226,40,60,'+(.12+.08*Math.sin(t*22)).toFixed(3)+')';g.fillRect(x-GEJ_S,36,GEJ_S*2,TLO-36);} // куда ће млаз
      g.strokeStyle=q.st==='ceka'?'rgba(200,24,48,.85)':'rgba(98,120,10,'+(.25+.4*k).toFixed(3)+')';g.lineWidth=2;g.setLineDash([7,8]);g.lineDashOffset=-t*30;crta(g,x-GEJ_S,TLO-20,x-GEJ_S,40);crta(g,x+GEJ_S,TLO-20,x+GEJ_S,40);g.setLineDash([]);
      gr=g.createRadialGradient(x-r*.3,TLO-r*.75,r*.1,x,TLO-r*.3,r*1.1);gr.addColorStop(0,'#fbffd2');gr.addColorStop(.5,'#e4f25a');gr.addColorStop(1,'#b4cc1e');
      g.fillStyle=gr;g.strokeStyle='#5d7008';g.lineWidth=2;g.beginPath();g.moveTo(x-r*1.15,TLO+1);g.bezierCurveTo(x-r*1.05,TLO-r*1.5,x+r*1.05,TLO-r*1.5,x+r*1.15,TLO+1);g.closePath();g.fill();g.stroke();
      g.fillStyle='rgba(255,255,255,.85)';g.beginPath();g.ellipse(x-r*.4,TLO-r*.72,r*.2,r*.1,-.7,0,7);g.fill();
      for(i=0;i<3;i++){k=(t*.9+i*.37)%1;g.globalAlpha=1-k;krug2(g,x+Math.sin(i*2.4+t)*r*.8,TLO-r-k*16,2.4+i*.6);g.fillStyle='#eef79a';g.fill();g.lineWidth=1;g.stroke();g.globalAlpha=1;}
      return;}
    vrh=TLO-(TLO-36)*Math.min(1,q.t/.18);k=q.t>.7?1-(q.t-.7)/.25:1;r=GEJ_S*Math.max(0,k);
    g.fillStyle='#c4da2c';g.strokeStyle='#5d7008';g.lineWidth=2.4;g.lineJoin='round';
    g.beginPath();for(y=TLO+2;y>=vrh;y-=12)g[y===TLO+2?'moveTo':'lineTo'](x-r-Math.sin(y*.09+t*34)*2.4,y);g.quadraticCurveTo(x,vrh-20,x+r,vrh);for(y=vrh;y<=TLO+2;y+=12)g.lineTo(x+r+Math.sin(y*.09-t*34)*2.4,y);g.closePath();g.fill();g.stroke();
    g.fillStyle='#eef98a';g.fillRect(x-r*.55,vrh,r*.7,TLO-vrh);g.fillStyle='rgba(255,255,255,.75)';g.fillRect(x-r*.38,vrh,r*.24,TLO-vrh);
    if(k>.5)[[-18,4,10],[-5,-6,12],[10,-3,11],[20,6,8]].forEach(function(m,i){g.fillStyle='#e4f25a';g.lineWidth=1.8;krug2(g,x+m[0],vrh+m[1]+Math.sin(t*30+i)*3,m[2]);g.fill();g.stroke();});
  }
  function crtajStisak(g,t){ // зид Млина гурне чету са једне стране на другу
    var V=N.vrt,b=BOJE[N.d.boje],y,m;if(!V||V.zid<.01)return;m=V.zid*74;
    function rub(y){return 9+m*Math.pow(Math.sin(Math.PI*stegni((y-30)/390,0,1)),.8)+Math.sin(y*.06-t*7)*2.6*V.zid;}
    g.save();if(V.cilj<0){g.translate(W,0);g.scale(-1,1);}
    g.beginPath();g.moveTo(-8,30);for(y=30;y<=420;y+=6)g.lineTo(rub(y),y);g.lineTo(-8,420);g.closePath();g.fillStyle=mesaj(b.zid,'#c8324e',.35);g.fill();g.strokeStyle=b.ivica;g.lineWidth=2.2;g.stroke();
    g.strokeStyle='rgba(255,220,214,.7)';g.lineWidth=3;g.lineCap='round';[.35,.68].forEach(function(k){g.beginPath();for(y=80;y<=370;y+=6)g[y===80?'moveTo':'lineTo'](rub(y)*k,y);g.stroke();});
    g.restore();
  }
  function ogrtacCrtez(g,u,t){ // комади пене око великог уљеза
    var n=u.plast.length,i,j,a,R=u.r0+10,w=6.2832/n;
    for(i=0;i<n;i++){if(!u.plast[i])continue;a=u.pa+i*w;
      [['#6d7fae',2],['#ffffff',0]].forEach(function(b){g.fillStyle=b[0];for(j=-1;j<2;j++){krug2(g,Math.cos(a+j*w*.3)*R,Math.sin(a+j*w*.3)*R,R*w*.2+2.6+(j?0:1.4)+b[1]*.8);g.fill();}});
      g.fillStyle='rgba(170,196,240,.75)';krug2(g,Math.cos(a+w*.1)*(R-1),Math.sin(a+w*.1)*(R-1)+1.6,2.6);g.fill();}
  }

  /* ---------- цртежи: око ---------- */
  function crtajKapak(g,t){
    var q=N.kap,b=BOJE[N.d.boje],x,y,f,i,um;if(!q)return;f=q.f;um=q.hl>0;
    g.beginPath();g.moveTo(-10,-10);for(x=-10;x<=W+10;x+=10)g.lineTo(x,kapakIvica(x));g.lineTo(W+10,-10);g.closePath();
    var gr=g.createLinearGradient(0,0,0,60+f*320);gr.addColorStop(0,b.kapak[0]);gr.addColorStop(1,b.kapak[1]);g.fillStyle=gr;g.fill();
    if(f>.3){g.strokeStyle='rgba(122,58,40,.3)';g.lineWidth=2;g.lineCap='round';[.32,.6].forEach(function(k){g.beginPath();for(x=20;x<=W-20;x+=10){y=kapakIvica(x)*k;g[x===20?'moveTo':'lineTo'](x,y);}g.stroke();});}
    g.strokeStyle='#ffd9cc';g.lineWidth=5;g.beginPath();for(x=-10;x<=W+10;x+=10)g[x===-10?'moveTo':'lineTo'](x,kapakIvica(x)-1);g.stroke();
    g.strokeStyle=b.ivica;g.lineWidth=2;g.beginPath();for(x=-10;x<=W+10;x+=10)g[x===-10?'moveTo':'lineTo'](x,kapakIvica(x)+1.4);g.stroke();
    g.strokeStyle='#33202c';g.lineWidth=2.6;g.lineCap='round'; // трепавице
    for(i=0;i<15;i++){x=12+i*24;y=kapakIvica(x)+2;f=(x-W/2)/(W/2);g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+f*2,y+9,x+f*11+Math.sin(t*2+i)*.8,y+14+Math.abs(f)*2);g.stroke();}
    if(N.d.trep.zove){x=q.x;y=kapakIvica(x)+1;f=Math.sin(t*2.6)*3; // дуга трепавица: овде гађај
      if(!um&&(N.vl<.55||ekranRadi())){g.fillStyle='rgba(255,204,51,'+(.38+.25*Math.sin(t*8)).toFixed(3)+')';krug2(g,x+f,y+24,15+Math.sin(t*8)*2);g.fill();}
      g.globalAlpha=um?.4:1;g.strokeStyle='#33202c';g.lineWidth=5;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x-2,y+13,x+f,y+25);g.stroke();g.strokeStyle='#ffcc33';g.lineWidth=2.2;g.stroke();
      g.fillStyle='#ffcc33';g.strokeStyle='#33202c';g.lineWidth=1.6;krug2(g,x+f,y+26,4.4);g.fill();g.stroke();g.globalAlpha=1;}
  }
  function crtajTok(g,t){ // сузе теку удесно, ка углу ока
    var i,x,y,k=stegni((N.tok-6)/70,0,1);if(k<=0)return;N.tokP=(N.tokP||0)+N.tok*.05;
    g.lineCap='round';for(i=0;i<17;i++){y=96+(i*61)%300;x=((i*97+N.tokP*(3+i%3))%(W+80))-40;g.strokeStyle='rgba(255,255,255,'+(.25+.5*k).toFixed(3)+')';g.lineWidth=2+i%3;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+16+22*k,y-4,x+30+44*k,y+1);g.stroke();
      g.strokeStyle='rgba(47,134,192,'+(.2+.3*k).toFixed(3)+')';g.lineWidth=1.1;g.beginPath();g.moveTo(x,y+3);g.quadraticCurveTo(x+16+22*k,y-1,x+30+44*k,y+4);g.stroke();}
    if(tez<2&&N.stanje==='tece'&&N.kap.f<.2){var tk=N.tok,a=poT(N.d.tok);x=N.p.x+7*N.p.smer;y=420;g.fillStyle='rgba(45,159,216,.75)'; // на лакшим тежинама тачкице показују куда ће Ипсилонка
      for(i=0;i<16&&y>110;i++){krug2(g,x,y,2);g.fill();x+=tk*20/LET;y-=20;tk=Math.max(a[1],tk-(a[0]-a[1])/3.8*20/LET);if(x>W-8)break;}}
  }
  function crtajSuvo(g,t){ // суво око: слика је мутна, а жилице поцрвене
    var k,i,a,x,y,gr;if(!N.d.vlaga)return;k=stegni((.5-N.vl)/.5,0,1);if(k<=0)return;
    g.strokeStyle='rgba(214,40,56,'+(.6*k).toFixed(3)+')';g.lineCap='round';g.lineWidth=1.8;
    for(i=0;i<8;i++){x=i%2?W-6:6;y=100+i*42;a=i%2?-1:1;g.beginPath();g.moveTo(x,y);g.lineTo(x+a*18*k,y+7);g.lineTo(x+a*32*k,y+1);g.moveTo(x+a*18*k,y+7);g.lineTo(x+a*30*k,y+17);g.stroke();}
    g.fillStyle='rgba(250,240,232,'+(.46*k).toFixed(3)+')';g.fillRect(0,0,W,TLO-60);
    for(i=0;i<7;i++){x=40+(i*89)%300+Math.sin(t*.7+i)*14;y=110+(i*67)%270;a=46+i%3*16;gr=g.createRadialGradient(x,y,4,x,y,a);gr.addColorStop(0,'rgba(255,250,244,'+(.5*k).toFixed(3)+')');gr.addColorStop(1,'rgba(255,250,244,0)');g.fillStyle=gr;krug2(g,x,y,a);g.fill();}
  }
  function crtajEkran(g,t){ // светао екран који велики уљез држи испред себе
    var u=N.sef,e,s,i;if(!u||u.vrsta!=='ekran'||u.st!=='sef')return;e=ekranGde();s=e[2];
    if(u.go>0){if(u.go>1.4||Math.floor(t*9)%2)return;}
    var gr=g.createLinearGradient(0,e[1],0,e[1]+130);gr.addColorStop(0,'rgba(120,200,255,'+(.42+.1*Math.sin(t*9)).toFixed(3)+')');gr.addColorStop(1,'rgba(120,200,255,0)');
    g.fillStyle=gr;g.beginPath();g.moveTo(e[0]-s,e[1]);g.lineTo(e[0]+s,e[1]);g.lineTo(e[0]+s+26,e[1]+130);g.lineTo(e[0]-s-26,e[1]+130);g.closePath();g.fill();
    g.strokeStyle=BOJA_SEFA.ekran[1];g.lineWidth=4;g.lineCap='round';crta(g,u.x-14,u.y+u.r0-4,e[0]-s+6,e[1]-6);crta(g,u.x+14,u.y+u.r0-4,e[0]+s-6,e[1]-6);
    g.fillStyle='#1c2244';g.strokeStyle='#0d1026';g.lineWidth=1.6;zaobljen(g,e[0]-s-3,e[1]-11,s*2+6,20,4);g.fill();g.stroke();
    g.fillStyle='#5fc4ff';zaobljen(g,e[0]-s,e[1]-8,s*2,14,2.5);g.fill();g.fillStyle='#ffe25a';krug2(g,e[0]-s*.5+Math.sin(t*3)*6,e[1]-1,3.4);g.fill();g.fillStyle='#ff6fa0';g.fillRect(e[0]+s*.1,e[1]-5+Math.sin(t*5)*1.5,s*.6,3);g.fillStyle='#9affb0';g.fillRect(e[0]+s*.1,e[1]+1,s*.4+Math.sin(t*4)*4,2.6);
  }

  /* ---------- цртежи: Стражарница ---------- */
  function kaputCrtez(g,v,ver){ // прерушен уљез: капут са дугмадима, а уз њега шешир, качкет или шал
    var b=['','#3b62c4','#c63a34','#3d8a4a'][ver],r=10.6;if(!b)return;
    g.save();g.lineJoin='round';g.lineCap='round';g.strokeStyle='#1d1a2c';g.lineWidth=1.4;g.fillStyle=b;
    g.beginPath();g.moveTo(-r*1.02,r*.34);g.quadraticCurveTo(0,r*.72,r*1.02,r*.34);g.quadraticCurveTo(r*.98,r*1.16,0,r*1.2);g.quadraticCurveTo(-r*.98,r*1.16,-r*1.02,r*.34);g.closePath();g.fill();g.stroke();
    g.fillStyle='#ffe08a';krug2(g,0,r*.78,1.3);g.fill();krug2(g,0,r*1.04,1.1);g.fill();
    g.fillStyle=b;
    if(ver===1){zaobljen(g,-6.6,-18,13.2,9,2.4);g.fill();g.stroke();g.beginPath();g.ellipse(0,-9.4,12,2.7,0,0,7);g.fill();g.stroke();g.strokeStyle='#ffe08a';g.lineWidth=2;crta(g,-6,-11.6,6,-11.6);}
    else if(ver===2){g.beginPath();g.moveTo(-9,-8);g.bezierCurveTo(-9,-18.5,9,-18.5,9,-8);g.closePath();g.fill();g.stroke();g.beginPath();g.moveTo(-9,-8.4);g.quadraticCurveTo(-17,-9,-17,-5.6);g.quadraticCurveTo(-12,-6,-5,-6.6);g.closePath();g.fill();g.stroke();}
    else{g.beginPath();g.moveTo(-8,-8);g.lineTo(1.5,-19);g.lineTo(8.4,-8);g.closePath();g.fill();g.stroke();g.fillStyle='#fff';krug2(g,1.5,-18.6,2.7);g.fill();g.stroke();zaobljen(g,-9.6,-10,19.2,4,2);g.fill();g.stroke();}
    g.restore();
  }
  function crtajAlbum(g,t){ // Памтишин албум на врху: слике врста које стража препознаје
    var a=N.alb,n,i,x,y=49,v,z,s,k;if(!a)return;n=a.vrste.length;
    g.fillStyle='#7a3d1c';g.strokeStyle='#3c1a08';g.lineWidth=1.8;zaobljen(g,W/2-n*15-8,y-17,n*30+16,34,6);g.fill();g.stroke();g.fillStyle='#fff3da';zaobljen(g,W/2-n*15-4,y-14,n*30+8,28,4);g.fill();
    for(i=0;i<n;i++){v=a.vrste[i];x=W/2+(i-(n-1)/2)*30;z=a.sl[i]===a.ver[i];k=a.bl[i]>0?1+a.bl[i]*.5:1;
      g.save();g.translate(x,y);g.scale(k,k);g.fillStyle=z?'#d8f2ff':'#e9ddc6';g.strokeStyle=z?'#2f86c0':'#a5916c';g.lineWidth=1.5;zaobljen(g,-13,-12.5,26,25,3);g.fill();g.stroke();
      s=sprajtUljeza(v,0,false,a.ver[i]);if(!z)g.globalAlpha=.28;g.drawImage(s,-13,-12.5,26,26);g.globalAlpha=1;
      if(!z){g.font='800 19px '+FONT;g.textAlign='center';g.lineJoin='round';g.lineWidth=4;g.strokeStyle='#fff';g.strokeText('?',0,7);g.fillStyle='#d3122f';g.fillText('?',0,7);}
      if(a.nv===i&&Math.floor(t*10)%2){g.fillStyle='rgba(211,18,47,.4)';g.fillRect(-13,-12.5,26,25);}
      g.restore();}
  }

  /* предмети и правила појединих нивоа */
  function zrnoCrtez(g,x,y,r,u,oci){ // зрно полена: жута бодљикава лоптица; ако има очи, то је прерушен уљез
    var i,a;g.save();g.translate(x,y);g.rotate(Math.sin(u)*.4);g.lineJoin='round';
    g.beginPath();for(i=0;i<20;i++){a=i*Math.PI/10;g[i?'lineTo':'moveTo'](Math.cos(a)*r*(i%2?.88:1.22),Math.sin(a)*r*(i%2?.88:1.22));}g.closePath();
    g.fillStyle='#ffd84a';g.strokeStyle='#a87400';g.lineWidth=1.3;g.fill();g.stroke();
    g.fillStyle='rgba(255,255,255,.6)';elipsa(g,-r*.3,-r*.42,r*.3,r*.17);g.fill();
    if(oci){g.fillStyle='#4a2a05';zaobljen(g,-r*.75,-r*.34,r*1.5,r*.68,r*.3);g.fill();g.fillStyle='#fff';krug2(g,-r*.33,0,r*.26);g.fill();krug2(g,r*.33,0,r*.26);g.fill();g.fillStyle='#b3261e';krug2(g,-r*.33+Math.sin(oci*3)*.8,.2,r*.13);g.fill();krug2(g,r*.33+Math.sin(oci*3)*.8,.2,r*.13);g.fill();}
    else{g.fillStyle='rgba(168,116,0,.55)';krug2(g,r*.3,r*.1,1.1);g.fill();krug2(g,-r*.2,r*.4,1.1);g.fill();krug2(g,r*.05,-r*.1,1);g.fill();}
    g.restore();
  }
  function kruna(g,r){
    g.fillStyle='#ffcc33';g.strokeStyle='#8a5a00';g.lineWidth=1.8;g.lineJoin='round';
    g.beginPath();g.moveTo(-r*.52,-r*.8);g.lineTo(-r*.66,-r*1.42);g.lineTo(-r*.28,-r*1.12);g.lineTo(0,-r*1.6);g.lineTo(r*.28,-r*1.12);g.lineTo(r*.66,-r*1.42);g.lineTo(r*.52,-r*.8);g.quadraticCurveTo(0,-r*.98,-r*.52,-r*.8);g.closePath();g.fill();g.stroke();
    g.fillStyle='#d3122f';krug2(g,0,-r*1.08,2.4);g.fill();
  }
  function omotac(g,r,t,trza){ // лепљиви омотач великог уљеза
    var i,a,q;g.beginPath();
    for(i=0;i<=40;i++){a=i*Math.PI/20;q=r+11+Math.sin(a*6+t*2.4)*2.4+(trza>0?Math.sin(trza*60+a*4)*2:0);g[i?'lineTo':'moveTo'](Math.cos(a)*q,Math.sin(a)*q*(Math.sin(a)>0?1.08:1));}g.closePath();
    g.fillStyle='rgba(203,224,120,.5)';g.strokeStyle='rgba(98,120,30,.9)';g.lineWidth=2;g.fill();g.stroke();
    g.strokeStyle='rgba(255,255,255,.85)';g.lineWidth=2.6;g.lineCap='round';g.beginPath();g.arc(0,0,r+6,1.12*Math.PI,1.42*Math.PI);g.stroke();
    g.fillStyle='rgba(203,224,120,.85)';for(i=0;i<3;i++){a=(t*.5+i*.33)%1;elipsa(g,-14+i*14,r+12+a*13,2.6,4*(1-a*.5));g.fill();}
  }
  function kuglicaCrtez(g,x,y,r){ // куглица кисеоника
    g.fillStyle='rgba(150,215,255,.4)';krug2(g,x,y,r+2.6);g.fill();
    g.fillStyle='#d8f2ff';g.strokeStyle='#2f86c0';g.lineWidth=1.4;krug2(g,x,y,r);g.fill();g.stroke();g.fillStyle='#fff';elipsa(g,x-r*.3,y-r*.36,r*.34,r*.22);g.fill();
  }
  function klupko(g,x,y,r,u){ // клупко нити
    g.save();g.translate(x,y);g.rotate(u);g.fillStyle='#f0866a';g.strokeStyle='#8a2f1c';g.lineWidth=1.5;krug2(g,0,0,r);g.fill();g.stroke();
    g.strokeStyle='#ffd9b0';g.lineWidth=1.3;[-.5,0,.5].forEach(function(k){g.beginPath();g.ellipse(0,0,r*.86,r*(.25+Math.abs(k)*.5),k*1.7,0,7);g.stroke();});
    g.strokeStyle='#8a2f1c';g.lineWidth=2.4;g.lineCap='round';g.beginPath();g.moveTo(r*.8,r*.5);g.quadraticCurveTo(r*1.5,r*.9,r*1.3,r*1.5);g.stroke();g.strokeStyle='#ffb48e';g.lineWidth=1.2;g.stroke();g.restore();
  }
  function sapunCrtez(g,x,y,s,u){
    g.save();g.translate(x,y);g.rotate(u);g.scale(s,s);g.fillStyle='#9fe0b4';g.strokeStyle='#226b46';g.lineWidth=1.6;zaobljen(g,-13,-8,26,16,6);g.fill();g.stroke();g.fillStyle='rgba(255,255,255,.75)';zaobljen(g,-9,-5.6,14,3.4,1.7);g.fill();
    g.strokeStyle='#2f8a5a';g.lineWidth=1.2;zaobljen(g,-7.5,-1.2,15,6,2.6);g.stroke();[[13,-9,4],[8,-12.5,2.8],[-13,7,3.2]].forEach(function(q){mehuric(g,q[0],q[1],q[2]);});g.restore();
  }
  function mehuric(g,x,y,r){g.fillStyle='rgba(225,245,255,.75)';g.strokeStyle='#4f9fc8';g.lineWidth=1.2;krug2(g,x,y,r);g.fill();g.stroke();g.fillStyle='#fff';krug2(g,x-r*.32,y-r*.36,r*.24);g.fill();}
  function crtajZidDole(g,t){ // краста: затворени делови рупе
    var d=N.d.rupa,w,i,x,k,j;if(!N.seg)return;w=(d.x1-d.x0)/d.n;
    N.seg.forEach(function(s,i){if(!s)return;x=segX(i);k=glatko(s);
      g.save();g.beginPath();g.rect(x-w/2-1,0,w+2,ZID_Y+5);g.clip();g.translate(0,-ZID_Y*(1-k));
      g.fillStyle='#a8452f';g.strokeStyle='#5c1c10';g.lineWidth=1.6;g.beginPath();g.moveTo(x-w/2-2,-2);g.lineTo(x-w/2-2,ZID_Y-2);g.quadraticCurveTo(x-w/4,ZID_Y+5,x,ZID_Y);g.quadraticCurveTo(x+w/4,ZID_Y-4,x+w/2+2,ZID_Y+1);g.lineTo(x+w/2+2,-2);g.closePath();g.fill();g.stroke();
      g.strokeStyle='rgba(255,196,150,.75)';g.lineWidth=1.2;for(j=0;j<5;j++){crta(g,x-w/2,5+j*11,x+w/2,12+j*10);crta(g,x-w/2,14+j*10,x+w/2,4+j*11);}
      g.fillStyle='rgba(92,28,16,.35)';krug2(g,x-w*.2,16+i%3*6,3);g.fill();krug2(g,x+w*.22,32-i%2*8,2.4);g.fill();g.restore();});
    if(N.p.nit>0||N.ips.some(function(q){return q.vr==='nit';})){k=.45+.35*Math.sin(t*7);g.strokeStyle='rgba(255,255,255,'+k.toFixed(3)+')';g.lineWidth=3;g.lineCap='round';N.seg.forEach(function(s,i){if(!s)crta(g,segX(i)-w*.32,ZID_Y-1,segX(i)+w*.32,ZID_Y-1);});} // куда нити иду
  }
  function crtajTrn(g,t){
    var q=N.trn,y,dx;if(!q||q.y<12)return;dx=q.trza>0?Math.sin(q.trza*60)*1.6:0;
    g.save();g.translate(dx,0);g.lineJoin='round';
    g.beginPath();for(y=-4;y<=q.y;y+=4)g[y===-4?'moveTo':'lineTo'](W/2-trnPola(y)-(y>0&&y%28<4?1.6:0),y);g.lineTo(W/2,q.y);for(y=Math.floor(q.y/4)*4;y>=-4;y-=4)g.lineTo(W/2+trnPola(y)+(y>0&&y%32<4?1.4:0),y);g.closePath();
    var gr=g.createLinearGradient(W/2-24,0,W/2+24,0);gr.addColorStop(0,'#7c4a22');gr.addColorStop(.4,'#c08a4e');gr.addColorStop(1,'#6a3b18');g.fillStyle=gr;g.fill();g.strokeStyle='#3f210b';g.lineWidth=2;g.stroke();
    g.strokeStyle='rgba(70,36,12,.45)';g.lineWidth=1.3;[-.45,.1,.5].forEach(function(k,i){g.beginPath();for(y=8+i*10;y<q.y*.8;y+=8)g[y===8+i*10?'moveTo':'lineTo'](W/2+trnPola(y)*k+Math.sin(y*.12+i)*1.5,y);g.stroke();});
    q.nal.forEach(function(m){ipsilonka(g,W/2+m[0],m[1],.9,m[2]);});
    var n=poT(N.d.trn.treba),i;if(q.pog&&N.stanje==='tece')for(i=0;i<n;i++){g.fillStyle=i<q.pog?'#2d9fd8':'rgba(255,255,255,.75)';g.strokeStyle=NOC;g.lineWidth=1;krug2(g,W/2+(i-(n-1)/2)*8,q.y+13,3);g.fill();g.stroke();}
    g.restore();
  }
  function crtajOtok(g,t){ // отекли зидови носа
    if(!N.d.otok||N.otok<.01)return;var s,y,b=BOJE[N.d.boje],m=N.otok*N.d.otok.max;
    function rub(y){return 9+m*Math.pow(Math.sin(Math.PI*stegni((y-40)/370,0,1)),.55)+Math.sin(y*.05+s+t*1.4)*1.6*N.otok;}
    for(s=0;s<2;s++){g.save();if(s){g.translate(W,0);g.scale(-1,1);}
      g.beginPath();g.moveTo(-6,40);for(y=40;y<=412;y+=6)g.lineTo(rub(y),y);g.lineTo(-6,412);g.closePath();g.fillStyle=mesaj(b.zid,'#d63a56',N.otok*.6);g.fill();g.strokeStyle=b.ivica;g.lineWidth=2;g.stroke();
      g.strokeStyle='rgba(255,210,218,.8)';g.lineWidth=3;g.lineCap='round';g.beginPath();for(y=90;y<=300;y+=6)g[y===90?'moveTo':'lineTo'](rub(y)-7,y);g.stroke();
      g.restore();}
  }
  function crtajParu(g,t){
    var q=N.para,i,x,y;
    if(q){g.strokeStyle='rgba(47,134,192,.55)';g.lineWidth=2;g.lineCap='round';for(y=q.y+20;y<TRAKA_Y-34;y+=9){crta(g,q.x-40,y,q.x-40,y+3);crta(g,q.x+40,y,q.x+40,y+3);} // докле ће киша да падне
      g.fillStyle='#fff';g.strokeStyle='#5b8fb4';g.lineWidth=2.4;g.beginPath();[[-20,3,12],[-6,-5,14],[11,-3,13],[23,4,10],[0,5,14]].forEach(function(m){g.moveTo(q.x+m[0]+m[2],q.y+m[1]);g.arc(q.x+m[0],q.y+m[1]+Math.sin(t*2+m[0])*.8,m[2],0,7);});g.stroke();g.fill();
      g.strokeStyle='rgba(91,143,180,.6)';g.lineWidth=1.8;for(i=-1;i<2;i++){x=q.x+i*13;g.beginPath();g.moveTo(x,q.y+6);g.bezierCurveTo(x+4,q.y+1,x-4,q.y-4,x+Math.sin(t*3+i)*2,q.y-9);g.stroke();}}
    q=N.kisa;if(!q)return;
    g.globalAlpha=stegni((2.6-q.t)*2,0,1);g.strokeStyle='#4fa9dc';g.lineWidth=2;g.lineCap='round';
    for(i=0;i<22;i++){x=q.x-44+(i*37)%88;y=q.y+((i*53+q.t*360)%(TRAKA_Y-q.y-4));if(y<q.y+q.t*400)crta(g,x,y,x,y+8);}
    g.fillStyle='rgba(255,255,255,.9)';[[-20,3,10],[-4,-4,12],[14,0,11],[4,5,11]].forEach(function(m){krug2(g,q.x+m[0],q.y+m[1],m[2]*(1-q.t*.25));g.fill();});g.globalAlpha=1;
  }
  function crtajTacku(g,t){ // место на поду са ког креће кашаљ, и црта докле кашаљ хвата
    var q=N.tacka,k,i;if(!q)return;k=.5+.5*Math.sin(t*6);
    g.strokeStyle='rgba(179,38,30,'+(.35+.25*k).toFixed(3)+')';g.lineWidth=2;g.setLineDash([8,7]);crta(g,14,KAS_Y,W-14,KAS_Y);g.setLineDash([]);
    g.fillStyle='rgba(255,214,64,'+(.35+.3*k).toFixed(3)+')';elipsa(g,q.x,TLO-3,30+k*5,11+k*2);g.fill();
    g.fillStyle='#ffd640';g.strokeStyle='#b3261e';g.lineWidth=2;elipsa(g,q.x,TLO-3,19,6.5);g.fill();g.stroke();
    if(q.d>0){g.strokeStyle='#fff';g.lineWidth=3;g.beginPath();g.ellipse(q.x,TLO-3,24,9,0,-Math.PI/2,-Math.PI/2+Math.PI*2*Math.min(1,q.d/.28));g.stroke();}
    i=TLO-62-k*7;g.fillStyle='#ffd640';g.strokeStyle=NOC;g.lineWidth=2;g.lineJoin='round';g.beginPath();g.moveTo(q.x-6,i);g.lineTo(q.x+6,i);g.lineTo(q.x+6,i+11);g.lineTo(q.x+13,i+11);g.lineTo(q.x,i+25);g.lineTo(q.x-13,i+11);g.lineTo(q.x-6,i+11);g.closePath();g.fill();g.stroke();
  }
  function crtajMeru(g,t){ // горе десно: колико још до кијања или кашља, или колико је нити и сапунице у руци
    var p=N.p,x,k,m=N.mer,pun;
    if(m){x=248;pilula(g,x,64);pun=!!N.tacka;k=N.kija?1:m.n/m.max;
      if(m.vrsta==='polen')zrnoCrtez(g,x+13,18,5.4,0);
      else{g.fillStyle=pun&&Math.floor(t*6)%2?'#ffb300':'#f08aa0';g.strokeStyle='#7a2138';g.lineWidth=1.2;g.beginPath();g.ellipse(x+9.5,19,3.6,6,.25,0,7);g.fill();g.stroke();g.beginPath();g.ellipse(x+17.5,19,3.6,6,-.25,0,7);g.fill();g.stroke();crta(g,x+13.5,10,x+13.5,16);}
      g.fillStyle='rgba(23,28,68,.16)';zaobljen(g,x+25,13.5,37,9,4.5);g.fill();
      if(k>0){g.fillStyle=pun?(Math.floor(t*6)%2?'#ffb300':'#e8681a'):m.vrsta==='polen'?'#f2b400':'#e47a9a';zaobljen(g,x+25,13.5,Math.max(9,37*k),9,4.5);g.fill();}}
    else if(N.d.vlaga){x=248;pilula(g,x,64);k=N.vl;pun=k<.3&&Math.floor(t*7)%2; // колико је око влажно
      g.fillStyle=pun?'#d3122f':'#5fb8ea';g.strokeStyle='#1f5f78';g.lineWidth=1.2;g.beginPath();g.moveTo(x+13,10.5);g.bezierCurveTo(x+15,15,x+19,17,x+18,21);g.arc(x+13,20.5,5,.1,Math.PI-.1);g.bezierCurveTo(x+7,17,x+11,15,x+13,10.5);g.closePath();g.fill();g.stroke();
      g.fillStyle='rgba(23,28,68,.16)';zaobljen(g,x+25,13.5,37,9,4.5);g.fill();if(k>.02){g.fillStyle=k<.3?'#d3122f':k<.5?'#f08a1c':'#3aa2dc';zaobljen(g,x+25,13.5,Math.max(9,37*k),9,4.5);g.fill();}}
    else if(p.nit||p.sap){x=268;pilula(g,x,44);if(p.sap&&(hitac()==='sap'||!p.nit))mehuric(g,x+14,18,6.5);else klupko(g,x+13,17.5,6.4,.3);g.fillStyle=NOC;g.font='800 13px '+FONT;g.textAlign='left';g.fillText('× '+(p.sap&&(hitac()==='sap'||!p.nit)?p.sap:p.nit),x+24,22.6);}
  }
  function crtaj(){
    if(!N)return;
    if(!pozadina||pozadina.width!==platno.width||pozadina.height!==platno.height)crtajPozadinu();
    var g=c,t=N.t,p=N.p,i,q,k,x,y,a,s,n,dx=0,dy=0,zum=1;
    g.setTransform(1,0,0,1,0,0);
    if(N.trese>0&&!Igre.mirno){dx=Math.sin(t*91)*N.trese*7;dy=Math.cos(t*77)*N.trese*6;}
    if(N.kija&&!N.kija.bum&&!Igre.mirno)zum=1+.045*glatko(Math.min(1,N.kija.t/N.kija.ah));
    if(dx||dy||zum!==1){g.fillStyle=BOJE[N.d.boje].zid;g.fillRect(0,0,platno.width,platno.height);}
    g.setTransform(raz*zum,0,0,raz*zum,(dx+W/2*(1-zum))*raz,(dy+H*.8*(1-zum))*raz);
    g.drawImage(pozadina,0,0,W,H);
    if(N.d.mesto==='nos'||N.d.mesto==='mehovi')crtajVazduh(g,t);
    if(N.d.tok)crtajTok(g,t);crtajStisak(g,t);
    crtajOtok(g,t);crtajZidDole(g,t);
    crtajCelije(g,t);
    if(N.strah>.3){k=(N.strah-.3)*(.35+.25*Math.sin(t*8));a=g.createLinearGradient(0,H,0,H-190);a.addColorStop(0,'rgba(226,30,66,'+k.toFixed(3)+')');a.addColorStop(1,'rgba(226,30,66,0)');g.fillStyle=a;g.fillRect(0,H-190,W,190);}
    if(N.tacka)crtajTacku(g,t);
    crtajHranu(g,t);
    N.zrna.forEach(function(q){if(q.st==='nosi')zrnoCrtez(g,q.x,q.y,q.r,q.f);});
    // уљези који нису на поду иду иза траке, а облепљени, рониоци и Гутач испред ње
    N.u.forEach(function(u){if(u.st!=='pada'&&u.st!=='lezi'&&u.st!=='hvata'&&u.st!=='roni'&&u.st!=='zalep'&&u.st!=='kradi'&&u.st!=='nosi')crtajUljeza(g,u,t);});
    crtajTrn(g,t);crtajEkran(g,t);crtajTraku(g,t);crtajParu(g,t);crtajGejzir(g,t);
    N.barice.forEach(function(q){k=stegni((BARICA_T-q.t)*1.4,0,1)*Math.min(1,q.t*6);g.fillStyle='rgba(176,208,84,.92)';g.strokeStyle='#5f7a22';g.lineWidth=1.3;elipsa(g,q.x,TLO+.5,25*k,4.8*k);g.fill();g.stroke();g.fillStyle='rgba(255,255,255,.7)';elipsa(g,q.x-7*k,TLO-1,6*k,1.2*k);g.fill();});
    N.kug.forEach(function(q){if(q.st!=='nema'&&q.st!=='nosi'&&!(N.stanje==='gotovo'&&q.st==='dom'&&N.st>1.2))kuglicaCrtez(g,q.x,q.y+(q.st==='dom'?Math.sin(t*2.4+q.hx)*.8:0),6.6);});
    N.zrna.forEach(function(q){if(q.st!=='nosi'&&(q.st==='pada'||q.t<3.6||Math.floor(t*8)%2))zrnoCrtez(g,q.x,q.y,q.r,q.f+q.t);});
    N.u.forEach(function(u){if(u.st==='roni'||u.st==='zalep'||u.st==='kradi'||u.st==='nosi'){crtajUljeza(g,u,t);if(u.st==='nosi'&&N.kug[u.kg])kuglicaCrtez(g,u.x,u.y+19,6.6);}});
    if(N.zvezda&&(N.zvezda.st==='pada'||N.zvezda.t<M.zvLezi-1.6||Math.floor(t*8)%2)){q=N.zvezda;zvezdicaCrtez(g,q.x,q.y,t,1);if(q.st==='lezi'){g.lineCap='butt';g.lineWidth=2.4;g.strokeStyle='#9a6200';g.beginPath();g.arc(q.x,q.y,14.5,-Math.PI/2,-Math.PI/2+Math.PI*2*stegni(1-q.t/M.zvLezi,0,1));g.stroke();}}
    N.u.forEach(function(u){if(u.st==='lezi')crtajUljeza(g,u,t);});
    crtajGutaca(g,t);
    N.u.forEach(function(u){if(u.st==='pada'||u.st==='hvata')crtajUljeza(g,u,t);});
    N.pada.forEach(function(q){if(q.st==='lezi'&&q.t>4.4-tez&&Math.floor(t*8)%2)return;g.fillStyle='rgba(255,255,255,'+(.5+.25*Math.sin(t*6)).toFixed(3)+')';krug2(g,q.x,q.y,19);g.fill();if(q.vr==='nit')klupko(g,q.x,q.y,10.5,t*1.5+q.f);else sapunCrtez(g,q.x,q.y,1,Math.sin(t*2+q.f)*.3);});
    if(N.pero){q=N.pero;if(q.st==='pada'||q.t2<4||Math.floor(t*8)%2){g.fillStyle='rgba(255,255,255,'+(.4+.2*Math.sin(t*6)).toFixed(3)+')';krug2(g,q.x,q.y,19);g.fill();perceCrtez(g,q.x,q.y,q.st==='pada'?Math.cos(q.t*1.7)*.55:.1,1);}}
    for(i=0;i<N.ips.length;i++){q=N.ips[i];
      if(q.vr==='sap'){mehuric(g,q.x+Math.sin(q.t*14)*1.5,q.y,9);mehuric(g,q.x-7,q.y+11,3.4);mehuric(g,q.x+6,q.y+15,2.6);continue;}
      if(q.vr==='nit'){[['#8a2f1c',4.6],['#ffb48e',2.4]].forEach(function(b){g.strokeStyle=b[0];g.lineWidth=b[1];g.lineCap='round';g.beginPath();g.moveTo(q.x,q.y);for(k=1;k<9;k++)g.lineTo(q.x+Math.sin(q.t*22-k*.9)*k*.55,q.y+k*4.2);g.stroke();});klupko(g,q.x,q.y,5.4,q.t*14);continue;}
      g.strokeStyle='rgba(255,255,255,.7)';g.lineWidth=2.4;g.lineCap='round';crta(g,q.x,q.y+11,q.x,q.y+22);ipsilonka(g,q.x,q.y,1,Math.sin(q.t*20)*.22);}
    for(i=0;i<N.kapi.length;i++){q=N.kapi[i];s=q.brza?1.1:q.lepi?1.25:1;if(q.odb){g.fillStyle='#d8f2ff';g.strokeStyle='#2f86c0';g.lineWidth=1.8;krug2(g,q.x,q.y,5.4);g.fill();g.stroke();g.strokeStyle='rgba(255,255,255,.8)';crta(g,q.x-q.vx*.05,q.y-q.vy*.05,q.x-q.vx*.13,q.y-q.vy*.13);continue;}x=q.x+Math.sin(q.t*13)*(q.brza?0:1.3);y=q.y; // капљица
      g.fillStyle=q.brza?'#ffb45c':q.lepi?'#b9d84e':'#b77cf0';g.strokeStyle=q.brza?'#7a2f00':q.lepi?'#4a641a':'#48187c';g.lineWidth=1.6;g.lineJoin='round';
      g.beginPath();g.moveTo(x,y-9*s);g.bezierCurveTo(x+2,y-4,x+5.4*s,y-1,x+5*s,y+3);g.arc(x,y+2.6*s,5*s,0,Math.PI);g.bezierCurveTo(x-5.4*s,y-1,x-2,y-4,x,y-9*s);g.closePath();g.fill();g.stroke();
      g.fillStyle='rgba(255,255,255,.8)';krug2(g,x-1.7,y+1.6,1.3);g.fill();}
    for(i=0;i<N.cestice.length;i++){q=N.cestice[i];k=q.t/q.T;g.globalAlpha=Math.max(0,1-k);
      if(q.prsten){g.strokeStyle='#fff';g.lineWidth=2;krug2(g,q.x,q.y,5+k*13);g.stroke();}
      else if(q.ljuska){g.save();g.translate(q.x,q.y);g.rotate(q.t*9*q.ljuska);g.scale(.62,.62);g.translate(0,8);ljuska(g,N.d.sapun);g.restore();}
      else if(q.krug){g.strokeStyle='#4f9fc8';g.lineWidth=2.4;g.fillStyle='rgba(225,245,255,.45)';krug2(g,q.x,q.y,q.krug*(.4+.6*glatko(Math.min(1,k*1.6))));g.fill();g.stroke();}
      else if(q.pena)mehuric(g,q.x,q.y,q.pena*(1+k*.4));
      else if(q.ips)ipsilonka(g,q.x,q.y,.8,q.t*9);
      else if(q.meh){krug2(g,q.x,q.y,q.meh*(1+k));g.strokeStyle='#5f9a4a';g.lineWidth=1.4;g.fillStyle='rgba(214,240,190,.8)';g.fill();g.stroke();}
      else{g.fillStyle=q.b;krug2(g,q.x,q.y,2.6*(1-k*.5));g.fill();}
      g.globalAlpha=1;}
    crtajSuvo(g,t);crtajKapak(g,t);
    g.setTransform(raz,0,0,raz,0,0);
    if(N.blesak>0){g.fillStyle='rgba(255,255,255,'+(N.blesak*1.6).toFixed(3)+')';g.fillRect(0,0,W,H);}
    // бројачи
    g.textAlign='left';g.textBaseline='alphabetic';x=6;
    g.font='800 12.5px '+FONT;n=N.d.M.nalet+' '+Math.max(1,N.talas+1)+'/'+N.d.talasi.length;k=Math.max(66,g.measureText(n).width+11);pilula(g,x,k);g.fillStyle=NOC;g.fillText(n,x+7,22.6);x+=k+10;
    pilula(g,x,50);
    for(i=0;i<3;i++){k=i<N.zv;g.globalAlpha=k?1:.25;g.fillStyle=k?'#ffcc33':'#8a8fb0';g.strokeStyle=k?'#9a6200':'#4d5270';g.lineWidth=1.1;g.lineJoin='round';zvezda(g,x+13+i*14.5,18,6.2,0);g.fill();g.stroke();}
    g.globalAlpha=1;x+=60;
    crtajMeru(g,t);g.textAlign='left';g.font='800 12.5px '+FONT;
    if(N.niz>1){n=(N.mer||N.d.vlaga?'низ ':'у низу ')+N.niz;pilula(g,x,g.measureText(n).width+10);g.fillStyle='#b3261e';g.fillText(n,x+7,22.6);}
    for(i=0;i<N.u.length;i++)if(N.u[i].st==='sef'||(N.u[i].velik&&N.u[i].st==='ulaz')){q=N.u[i];y=34; // велики уљез: колико је Ипсилонки већ на њему
      g.fillStyle=NOC;zaobljen(g,W/2-62,y,124,13,6);g.fill();g.fillStyle='#fff8e6';zaobljen(g,W/2-60,y+2,120,9,4.5);g.fill();
      k=q.plast?(q.go>0?q.go/poT(N.d.go):1-komada(q)/q.plast.length):q.nal.length/q.treba; // код огртача: колико је спало, а кад спадне, колико још времена има
      if(q.opek)for(s=0;s<q.opek;s++){g.fillStyle=s<q.opekao?'#c4da2c':'#fff8e6';g.strokeStyle=NOC;g.lineWidth=1.6;krug2(g,W/2+72+s*13,y+6.5,5);g.fill();g.stroke();}
      if(q.vrsta==='najveci')for(s=1;s<3;s++){g.fillStyle=NOC;g.fillRect(W/2-61+40*s,y,2,13);}
      if(k>0){g.fillStyle=q.plast&&q.go>0?'#f08a1c':'#2d9fd8';zaobljen(g,W/2-60,y+2,Math.max(9,120*k),9,4.5);g.fill();}
      ipsilonka(g,W/2-68,y+6.5,.95,0);}
    crtajAlbum(g,t);g.textAlign='left';
    nalepnica(g,slike[N.d.zitelj],338,18-(N.stanje==='gotovo'?Math.abs(Math.sin(N.st*7))*4:0),13);
    // натписи
    g.textAlign='center';g.lineJoin='round';
    for(i=0;i<N.natpisi.length;i++){n=N.natpisi[i];k=n.vel?34:13.5;g.font='800 '+k+'px '+FONT;a=g.measureText(n.tekst).width/2+6;x=stegni(n.x,a,W-a);y=Math.max(58,n.y)-(n.vel?0:Math.min(1,n.t/.9)*18);
      g.globalAlpha=Math.min(1,(1-n.t/n.T)*3);
      if(n.vel){s=1+.5*Math.max(0,1-n.t/.18);g.save();g.translate(x,y);g.scale(s,s);x=y=0;}
      g.strokeStyle=NOC;g.lineWidth=n.vel?7:3.4;g.strokeText(n.tekst,x,y);g.fillStyle=n.vel?'#fff':'#ffcc33';g.fillText(n.tekst,x,y);if(n.vel)g.restore();}
    g.globalAlpha=1;
    if(N.kija){q=N.kija; // Ах... ах... АПЋИХА!
      k=q.vrsta==='kasalj';y=q.ah;
      if(!q.bum){n=q.t<y*.45?(k?'Кх...':'Ах...'):(k?'Кхх...':'Аах...');k=q.t<y*.45?q.t:q.t-y*.45;s=30+k*22;a=-.05;}
      else{n=k?'КХЕ-КХЕ!':'АПЋИХА!';k=q.t-y;s=62*(1+.35*Math.max(0,1-k/.16));a=-.07+Math.sin(k*60)*.02*Math.max(0,1-k*2);g.globalAlpha=stegni((APCIHA-k)*3,0,1);}
      g.save();g.translate(W/2,q.bum?262:300);g.rotate(a);g.font='800 '+s.toFixed(1)+'px '+FONT;g.strokeStyle=NOC;g.lineWidth=q.bum?11:7;g.strokeText(n,0,0);g.fillStyle=q.bum?'#ffcc33':'#fff';g.fillText(n,0,0);g.restore();g.globalAlpha=1;}
    if(N.savet&&faza==='igra'){n=N.savet.tekst;g.font='800 14px '+FONT;k=g.measureText(n).width;if(k>W-44){g.font='800 '+(14*(W-44)/k).toFixed(1)+'px '+FONT;k=W-44;}a=k/2+13;y=372+Math.sin(t*4)*2; // савет
      g.globalAlpha=Math.min(1,N.savet.t*4);g.fillStyle=NOC;zaobljen(g,W/2-a-2,y-17,2*a+4,28,13);g.fill();g.fillStyle='#fff8e6';zaobljen(g,W/2-a,y-15,2*a,24,11);g.fill();g.fillStyle=NOC;g.fillText(n,W/2,y+2);g.globalAlpha=1;}
  }

  /* ---------- ток игре ---------- */
  // Поље живи и иза табли (избор тежине, увод, крај нивоа), а стане само у паузи и кад се игра не види.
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
    if(faza==='meni'){stanjeEl.innerHTML='<h1>Одбрана Страже</h1>';return;}
    var s='';for(var i=0;i<SRCA;i++)s+='<i'+(i<srca?'':' class="nema"')+'></i>';
    stanjeEl.innerHTML='<button type="button" class="u-stani" aria-label="Пауза"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8.5 5.5v13M15.5 5.5v13"/></svg></button><span>Ниво <b>'+(nivo+1)+'</b></span><span class="u-srca" role="img" aria-label="Срца: '+srca+'">'+s+'</span><span>Поени: <b class="od-poeni">'+poeni+'</b></span>';
  }
  function crtajPoene(){var b=stanjeEl.querySelector('.od-poeni');if(b)b.textContent=poeni;}
  // Табле су исте као у игрици „Уз мердевине” (класе u-). Текст долеће део по део (.u-red), а прескакање је у два корака:
  // први размак, Ентер или додир табле покаже цео текст, а други води даље. Дугме на табли ради у било ком часу.
  var redBr=0,redSat=null,redTaster=0,tablaOd=0;
  function tabla(h,klasa){
    pustiSve();
    ploca.className='u-ploca'+(klasa?' u-'+klasa:'');ploca.innerHTML=h;ploca.hidden=false;ploca.scrollTop=0;
    uklopi();
    var b=ploca.querySelector('.dugme-glavno');if(b&&!dodir)try{b.focus({preventScroll:true});}catch(e){}
    clearTimeout(redSat);redBr=0;tablaOd=performance.now();if(ploca.querySelector('.u-red'))redSat=setTimeout(redSledeci,300);
  }
  // Ако табла не стаје на екран, добија класе s1 до s6, једну по једну: свака у igre.css нешто скупи или сакрије.
  function uklopi(){
    var k;for(k=1;k<7;k++)ploca.classList.remove('s'+k);
    for(k=1;k<7&&!ploca.hidden&&(ploca.scrollHeight>ploca.clientHeight+1||ploca.scrollWidth>ploca.clientWidth+1);k++)ploca.classList.add('s'+k);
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
    izaberi();pokreni();
    tabla('<h2>Одбрана Страже</h2><p class="u-opis">Уљези нападају Телоград са свих страна. Облепи их Ипсилонкама и нахрани Гутача!</p>'+
      // избор лика има своје питање изнад сличица, да се не превиди
      '<div class="od-izbor"><span class="od-ko" id="od-ko">Ко вози Гутача?</span><div class="u-likovi" role="group" aria-labelledby="od-ko">'+['plavka','mracko'].map(function(k){
        return '<button type="button" data-lik="'+k+'" aria-pressed="'+(P.lik===k)+'"><img src="'+likSlika(k)+'" alt="" width="240" height="240"><b>'+LIK[k].ime+'</b></button>';}).join('')+'</div></div>'+
      Igre.izborTezine(tez)+
      '<div class="u-nivoi" role="group" aria-label="Од ког нивоа?" style="--kol6:7;--kol4:7">'+krugovi()+'</div>'+
      '<p class="t-sitno" id="od-odakle">'+odakle()+'</p>'+
      '<p class="t-sitno u-komande">'+(dodir?'Стави прст било где и превлачи: Гутач иде с њим.':'Стрелице и размак, или миш.')+'<span id="od-naj">'+najbolje()+'</span></p>'+
      '<div class="t-dugmad"><button type="button" class="dugme dugme-glavno" data-sta="nova">Крени</button></div>','meni');
  }
  function izaberi(){nivo=odNivoa;ucitaj(nivo);noviTalas(0,true);crtaj();} // иза табле за избор стоји прва чета изабраног нивоа и тежине
  function krugovi(){
    return NIVOI.map(function(d,i){
      return '<button type="button" data-nivo="'+i+'" aria-pressed="'+(i===odNivoa)+'"'+(U.zv[d.id]?' class="presao sve"':U.pr[d.id]?' class="presao"':'')+' aria-label="Ниво '+(i+1)+', '+esc(d.ime)+(U.zv[d.id]?', пређен са свим звездицама':U.pr[d.id]?', пређен':'')+'">'+(i+1)+'</button>';}).join('');
  }
  function najbolje(){return U.naj?' Најбоље до сада: <b>'+U.naj+'</b>.':'';}
  function odakle(){var d=NIVOI[odNivoa],q=U.zv[d.id]?' · све звездице!':U.pr[d.id]?' · пређен':'';return 'Ниво '+(odNivoa+1)+': <b>'+esc(d.ime)+'</b> ('+esc(d.telo)+')'+q;}
  function uvod(){
    faza='uvod';ucitaj(nivo);srca=SRCA;poeniNaPocetku=poeni;crtajStanje();crtaj();pokreni();
    var d=N.d,Kom=dodir?'Превлачи прст: Гутач иде с њим, а Ипсилонке лете саме.':'Стрелице возе Гутача, а размак баца Ипсилонке. Може и мишем.';
    tabla('<p class="u-nivo">Ниво '+(nivo+1)+(tez?' · '+Igre.TEZINE[tez]:'')+(krug>1?' · круг '+krug:'')+'</p><h2>'+esc(d.ime)+' <small>('+esc(d.telo)+')</small></h2>'+
      '<p class="u-redovi">'+d.uvod.map(function(r){return '<span class="u-red">'+esc(r.replace('%K',Kom))+'</span>';}).join(' ')+'</p>'+
      '<p class="t-sitno u-preskoci">'+(dodir?'Додир: прескочи':'Размак: прескочи')+'</p>'+
      '<div class="t-dugmad"><button type="button" class="dugme dugme-glavno" data-sta="igraj">Крени</button></div>','uvod');
  }
  function igraj(){clearTimeout(redSat);ploca.hidden=true;faza='igra';pustiSve();crtajStanje();pokreni();}
  function pauza(){
    if(faza!=='igra')return;
    radi=false;faza='pauza';
    tabla('<h2>Пауза</h2><p class="u-koji">Ниво '+(nivo+1)+': '+esc(N.d.ime)+(tez?' · '+Igre.TEZINE[tez]:'')+(krug>1?' · круг '+krug:'')+'</p>'+
      '<div class="t-dugmad"><button type="button" class="dugme dugme-glavno" data-sta="nastavi">Настави</button><button type="button" class="dugme" data-sta="meni">Избор нивоа</button></div>','pauza');
  }
  function rekord(){if(poeni>U.naj){U.naj=poeni;Igre.sacuvaj();return true;}return false;}
  function vrh(){ // ниво је пређен: ко је житељ тог нивоа, звездице и награда
    faza='vrh';
    var d=N.d,z=Igre.zitelj(d.zitelj),zv=N.zv,sve=zv>=3,bonus=300+srca*100+(sve?200:0);
    poeni+=bonus;crtajStanje();
    var nov=z?Igre.upoznao(z):false,poslednji=nivo===NIVOI.length-1;
    U.pr[d.id]=1;if(sve)U.zv[d.id]=1;Igre.sacuvaj();
    var naj=rekord();Igre.zraci(polje);if(poslednji)Igre.zvuk('kraj');
    tabla((z?'<img class="u-zitelj" src="'+Igre.slika(z.br)+'" alt="" width="192" height="192">':'')+
      '<div class="u-redovi"><div class="u-red"><p class="u-nivo">'+esc(d.kraj)+'</p>'+
      (z?'<h2>'+esc(z.ime)+'</h2><p>'+esc(z.sta)+'</p>'+(nov?'<p class="t-nov">Ново у албуму</p>':''):'')+'</div>'+
      '<p class="t-sitno u-red">Звездице: '+zv+' од 3'+(sve?' (све!)':'')+' · Поени: <b>'+poeni+'</b>'+(naj?', најбоље до сада!':'')+'</p></div>'+
      '<div class="t-dugmad"><button type="button" class="dugme dugme-glavno" data-sta="dalje">'+(poslednji?'Даље':'Следећи ниво')+'</button></div>','vrh');
  }
  function dalje(){
    if(nivo<NIVOI.length-1){nivo++;uvod();return;}
    faza='kraj';
    tabla('<h2>Цео Телоград је одбрањен!</h2><div class="u-svi">'+NIVOI.map(function(d){var z=Igre.zitelj(d.zitelj);return z?'<img src="'+Igre.slika(z.br)+'" alt="'+esc(z.ime)+'" title="'+esc(z.ime)+'" width="96" height="96">':'';}).join('')+'</div><div class="u-redovi"><p class="u-red">Поени: <b>'+poeni+'</b>. Најбоље до сада: '+U.naj+'.</p>'+
      '<p class="t-sitno u-red">У следећем кругу чете су брже.</p></div>'+
      '<div class="t-dugmad"><button type="button" class="dugme dugme-glavno" data-sta="krug">Још један круг</button><button type="button" class="dugme" data-sta="meni">Избор нивоа</button></div>','kraj');
  }
  function krajIgre(){
    faza='kraj';rekord();
    tabla('<h2>'+LIK[P.lik].ostao+' без срца</h2><p>'+(N.talas<0?'':N.d.M.nalet+' '+(N.talas+1)+' од '+N.d.talasi.length+' · ')+'Поени: <b>'+poeni+'</b>. Најбоље до сада: '+U.naj+'.</p>'+
      '<div class="t-dugmad"><button type="button" class="dugme dugme-glavno" data-sta="opet">Пробај поново</button><button type="button" class="dugme" data-sta="meni">Избор нивоа</button></div>','kraj');
  }
  ploca.addEventListener('click',function(e){
    var b=e.target.closest('button');
    if(!b){if(performance.now()-tablaOd<400)return; // прст који је још на пољу не сме да прескочи таблу која се тек појавила
      if(redoviTeku())redoviSvi();else if(faza==='uvod')napred();return;}
    if(b.dataset.lik){P.lik=b.dataset.lik;Igre.sacuvaj();ploca.querySelectorAll('[data-lik]').forEach(function(x){x.setAttribute('aria-pressed',x===b);});crtaj();return;}
    if(b.dataset.tezina){ // друга тежина: њене звездице, њена чета иза табле и њен први непређен ниво, осим ако је играч већ сам изабрао ниво
      if(+b.dataset.tezina===tez)return;
      P.tez=+b.dataset.tezina;postaviTezinu(P.tez);Igre.sacuvaj();
      if(!samBirao)odNivoa=prviNepredjen();
      ploca.querySelectorAll('[data-tezina]').forEach(function(x){x.setAttribute('aria-pressed',x===b);});
      ploca.querySelector('.u-nivoi').innerHTML=krugovi();
      ploca.querySelector('#od-naj').innerHTML=najbolje();izaberi();ploca.querySelector('#od-odakle').innerHTML=odakle();uklopi();return;}
    if(b.dataset.nivo){odNivoa=+b.dataset.nivo;samBirao=true;ploca.querySelectorAll('[data-nivo]').forEach(function(x){x.setAttribute('aria-pressed',x===b);});
      izaberi();ploca.querySelector('#od-odakle').innerHTML=odakle();return;}
    var sta=b.dataset.sta;
    if(e.detail===0&&performance.now()-redTaster<600)return; // размак је већ обрађен на тастатури, па не сме да „кликне” и дугме
    if(faza!=='meni'&&faza!=='uvod'&&faza!=='pauza'&&performance.now()-tablaOd<400)return; // хитац у часу кад се ниво заврши не сме да притисне дугме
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

  /* ---------- команде: тастатура, миш и прст ---------- */
  // Важи оно чиме се последње играло: стрелица поништи циљ који је оставио миш, а покрет миша поново га постави.
  function pustiSve(){K.levo=K.desno=K.puca=false;K.tap=0;K.cilj=null;prst=null;}
  var TASTERI={ArrowLeft:'levo',ArrowRight:'desno',KeyA:'levo',KeyD:'desno',ArrowUp:'puca',KeyW:'puca'}; // слова по месту на тастатури, па раде и са ћирилицом
  window.addEventListener('keydown',function(e){
    if(prikaz.hidden||e.ctrlKey||e.metaKey||e.altKey)return;
    var razmak=e.key===' '||e.key==='Spacebar',potvrda=razmak||e.key==='Enter';
    if((faza==='uvod'||faza==='vrh'||faza==='kraj')&&potvrda){
      var teku=redoviTeku();
      if(teku||faza==='uvod'){
        e.preventDefault();if(e.repeat)return;redTaster=performance.now();
        if(redTaster-tablaOd<400)return; // тастер којим се играло не сме да прескочи таблу која се тек појавила
        if(teku)redoviSvi();else napred();}
      else if(e.repeat||performance.now()-tablaOd<700)e.preventDefault(); // држао се размак за бацање: табла се не прескаче њим
      return;}
    if(faza!=='igra'){if(faza==='pauza'&&(e.key==='Escape'||e.code==='KeyP'))igraj();return;}
    var s=TASTERI[e.code]||TASTERI[e.key]||(razmak?'puca':null);
    if(s){e.preventDefault();if(s==='puca'&&!e.repeat)K.tap=.15;K[s]=true;if(s==='levo'||s==='desno')K.cilj=null;}
    else if(e.key==='Escape'||e.code==='KeyP')pauza();
    else if(e.key==='ArrowDown')e.preventDefault();
  });
  window.addEventListener('keyup',function(e){
    if((e.key===' '||e.key==='Spacebar'||e.key==='Enter')&&performance.now()-redTaster<600)e.preventDefault(); // да пуштање размака не „кликне” дугме
    var s=TASTERI[e.code]||TASTERI[e.key]||(e.key===' '||e.key==='Spacebar'?'puca':null);if(s)K[s]=false;
  });
  window.addEventListener('blur',pustiSve);
  document.addEventListener('visibilitychange',function(){
    if(document.hidden)pauza();
    else if(!prikaz.hidden&&N&&faza!=='pauza')pokreni();
  });
  // Прст може да стоји било где поред поља или на њему: Гутач се помера колико и прст, па га шака не заклања. Док је прст на екрану, Ипсилонке лете.
  // Миш: Гутач иде за показивачем, а дугме баца.
  var prst=null;
  function xPolja(e){var r=platno.getBoundingClientRect();return(e.clientX-r.left)/r.width*W;}
  teren.addEventListener('pointerdown',function(e){
    if(faza!=='igra'||e.target.closest('.u-ploca'))return;
    if(e.pointerType==='mouse'){if(e.button!==0)return;K.cilj=stegni(xPolja(e),34,W-34);K.puca=true;K.tap=.15;return;}
    e.preventDefault();
    prst={id:e.pointerId,x:e.clientX,p:N.p.x};K.cilj=N.p.x;K.puca=true;K.tap=.15;
  });
  window.addEventListener('pointermove',function(e){
    if(faza!=='igra')return;
    if(e.pointerType==='mouse'){if(e.target.closest&&e.target.closest('#od-teren'))K.cilj=stegni(xPolja(e),34,W-34);return;}
    if(!prst||e.pointerId!==prst.id)return;
    var r=platno.getBoundingClientRect(),x=prst.p+(e.clientX-prst.x)/r.width*W*1.25;
    if(x<34||x>W-34){x=stegni(x,34,W-34);prst.x=e.clientX;prst.p=x;} // на ивици се мера помери, па кретање назад одмах води Гутача назад
    K.cilj=x;
  });
  function pusti(e){
    if(e.pointerType==='mouse'){if(e.button===0||e.type==='pointercancel')K.puca=false;return;}
    if(prst&&e.pointerId===prst.id){prst=null;K.puca=false;K.cilj=null;}
  }
  window.addEventListener('pointerup',pusti);window.addEventListener('pointercancel',pusti);
  teren.addEventListener('contextmenu',function(e){e.preventDefault();});
  window.addEventListener('touchstart',function(){if(!dodir){dodir=true;teren.classList.add('dodir');}},{passive:true});
  teren.classList.toggle('dodir',dodir);

  /* ---------- мере ---------- */
  function meri(){
    if(prikaz.hidden)return;
    polje.style.width=polje.style.height='0px';
    var s=sto.getBoundingClientRect(),k=Math.min(s.width/W,s.height/H),w=Math.max(120,Math.floor(W*k)),h=Math.round(w*H/W);
    polje.style.width=w+'px';polje.style.height=h+'px';
    var dpr=Math.min(window.devicePixelRatio||1,3);
    platno.width=Math.round(w*dpr);platno.height=Math.round(h*dpr);raz=platno.width/W;pozadina=null;
    crtaj();uklopi();
  }
  Igre.igre.odbrana={otvori:function(){
    meri();
    if(faza==='meni'||!N)meni();else if(faza==='igra')pauza();else{crtaj();if(faza!=='pauza')pokreni();}
  },meri:meri};
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(function(){if(!radi)crtaj();uklopi();});
})();

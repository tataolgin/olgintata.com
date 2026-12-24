// Уз мердевине: Плавка или Мрачко се пењу кроз Телоград, спрат по спрат, и прескачу оно што се котрља.
// Сваки ниво је једно место у граду. Ниво се додаје у низ NIVOI (подови, мердевине, звездице, извори препрека),
// а његова слика у POZADINE. Све мере су у јединицама поља: 360 са 480.
(function(){
  var $=Igre.$,esc=Igre.esc,P=Igre.pamti.merd;
  var prikaz=$('p-merdevine'),teren=$('u-teren'),sto=$('u-sto'),polje=$('u-polje'),platno=$('u-platno'),ploca=$('u-ploca'),
    stanjeEl=$('u-stanje'),krst=$('u-krst'),skokDugme=$('u-skok');
  var c=platno.getContext('2d');
  var W=360,H=480,KORAK=1/120;
  var TEZA=560,HOD=80,SKOK=171,PENJ=66,SRCA=3;
  var SKOKV=300,VELIK=6; // скок великог лика (цео спрат) и колико секунди траје талас раста
  var ODSKOK=306; // брзина којом Гутач одбаци лика: довољно за један спрат и још мало
  var KRH=.8; // колико секунди двопек издржи пошто лик стане на њега
  var LAKA=330,SKAKAC=186; // велике перле падају спорије и одскоче увек исто, до изнад главе
  var LIK={plavka:{ime:'Плавка',stigao:'Плавка је стигла',ostao:'Плавка је остала'},mracko:{ime:'Мрачко',stigao:'Мрачко је стигао',ostao:'Мрачко је остао'}};
  if(!LIK[P.lik])P.lik='plavka';
  P.pr=P.pr||{};P.zv=P.zv||{}; // по имену нивоа: пређен, и пређен са свим звездицама

  /* ---------- нивои ---------- */
  // podovi: [лево, десно, висина горње ивице]. merdevine: [x, горе, доле]. zvezde: [x, y].
  // izvori: одакле крећу препреке (x, y пода, smer, vrsta, prvi пут после колико секунди, svakih од-до, brz од-до).
  var NIVOI=[
    {id:'skele',ime:'Скеле',telo:'кости',zitelj:'Зидари',izvorZitelj:'Рудари',
     uvod:'Рудари стружу кост, па се низ скеле котрљају каменчићи калцијума. Прескочи их и попни се до Зидара!',
     podovi:[[0,360,452],[0,304,380],[56,360,308],[0,304,236],[56,360,164],[196,360,96]],
     merdevine:[[262,380,452],[92,308,380],[262,236,308],[92,164,236],[254,96,164]],
     start:[34,452],cilj:[330,96],
     zvezde:[[150,438],[334,410],[182,338],[24,366],[182,266],[336,294],[182,194],[24,222],[128,122]],
     izvori:[{x:212,y:96,smer:-1,vrsta:['kamen'],prvi:.9,svakih:[2.9,3.9],brz:[58,74]}]},
    {id:'donji',ime:'Доњи град',telo:'црева',zitelj:'Серотонин',izvorZitelj:'Радници на зиду',
     uvod:'Радници на зиду расклапају храну у шарене перле. Мале се котрљају: прескочи их. Велике скачу високо: протрчи испод њих!',
     podovi:[[0,360,452],[0,150,380],[210,360,380],[40,320,308],[0,150,236],[210,360,236],[40,320,164],[0,50,96],[310,360,96],[128,232,96]],
     merdevine:[[132,380,452],[228,380,452],[58,308,380],[302,308,380],[128,236,308],[232,236,308],[84,164,236],[276,164,236],[152,96,164]],
     start:[180,452],cilj:[210,96],
     zvezde:[[180,410],[20,438],[340,438],[20,366],[340,366],[180,264],[100,294],[260,294],[20,222],[340,222],[180,150]],
     izvori:[{x:20,y:96,smer:1,vrsta:['skakac','perla'],prvi:1,svakih:[3.8,5.2],brz:[58,74]},{x:340,y:96,smer:-1,vrsta:['perla','skakac'],prvi:2.8,svakih:[3.8,5.2],brz:[58,74]}]}
    ,{id:'mlin',ime:'Млин',telo:'желудац',zitelj:'Грелин',pravo:true,
     uvod:'Млин меље храну, па су неке плоче од двопека. Двопек пукне чим станеш на њега: претрчи га без стајања! Ако пропаднеш, ништа страшно, попни се поново.',
     // четврти број 'krh': плоча од двопека, која се смрви мало пошто лик стане на њу
     podovi:[[0,360,452],
       [0,120,380],[120,156,380,'krh'],[156,192,380,'krh'],[192,228,380,'krh'],[228,360,380],
       [0,96,308],[96,132,308,'krh'],[132,168,308,'krh'],[168,230,308],[230,266,308,'krh'],[266,360,308],
       [0,140,236],[140,176,236,'krh'],[176,212,236,'krh'],[212,248,236,'krh'],[248,284,236,'krh'],[284,360,236],
       [0,70,164],[70,106,164,'krh'],[106,200,164],[200,236,164,'krh'],[236,272,164,'krh'],[272,360,164],
       [0,240,96]],
     merdevine:[[60,380,452],[320,308,380],[40,236,308],[330,164,236],[30,96,164]],
     start:[330,452],cilj:[200,96],
     zvezde:[[200,438],[120,410],[174,352],[282,366],[150,280],[248,280],[90,294],[194,208],[266,208],[20,222],[88,136],[236,136],[330,122],[110,52]],
     izvori:[{x:8,y:308,smer:1,vrsta:['mrva'],prvi:4,svakih:[6.4,8.2],brz:[44,56]},
       {x:352,y:236,smer:-1,vrsta:['mrva'],prvi:2,svakih:[6.4,8.2],brz:[44,56]},{x:8,y:164,smer:1,vrsta:['mrva'],prvi:6,svakih:[6.4,8.2],brz:[44,56]}]}
    ,{id:'ostrvca',ime:'Острвца',telo:'гуштерача',zitelj:'Инсулин',
     uvod:'Инсулин је кључар: отвара врата за шећер. И ти нађи кључ исте боје, па ће се врата отворити! Коцке шећера се одбију од затворених врата и врате се: прескочи их.',
     podovi:[[0,360,452],[130,360,380],[0,360,308],[0,360,236],[0,130,164],[200,280,164],[0,200,96]],
     merdevine:[[300,380,452],[160,308,380],[320,236,308],[230,164,236],[40,164,236],[100,96,164]],
     start:[180,452],cilj:[160,96],
     // vrata: [x, под, боја]. kljucevi: [x, y, боја]. Кључ отвара врата исте боје.
     vrata:[[215,380,0],[275,308,1],[88,236,2]],
     kljucevi:[[28,434,0],[24,290,1],[252,146,2]],
     zvezde:[[100,438],[240,438],[340,366],[260,366],[90,294],[200,294],[340,294],[280,222],[160,222],[20,222],[215,150],[60,150],[20,150],[60,82]],
     izvori:[{x:352,y:380,smer:-1,vrsta:['secer'],prvi:6,svakih:[6.8,8.4],brz:[44,54]},{x:8,y:308,smer:1,vrsta:['secer'],prvi:3,svakih:[6.8,8.4],brz:[44,54]},
       {x:352,y:236,smer:-1,vrsta:['secer'],prvi:4.5,svakih:[6.8,8.4],brz:[44,54]}]}
    ,{id:'radionica',ime:'Велика радионица',telo:'јетра',zitelj:'Чувар оставе',pravo:true,sve:true, // sve: врх се отвара тек кад се све скупи
     uvod:'Чувар оставе слаже шећер у тегле, али су му се тегле расуле по целој радионици. Скупи их све, па ће ти отворити пут до врха! Овде има више путева: бирај онај на ком се ништа не котрља.',
     podovi:[[0,360,452],[0,160,380],[200,360,380],[0,360,308],[0,100,236],[140,360,236],[0,360,164],[120,240,96]],
     merdevine:[[40,380,452],[320,380,452],[130,308,380],[230,308,380],[60,236,308],[300,236,308],[170,164,236],[330,164,236],[150,96,164]],
     start:[180,452],cilj:[214,96],
     zvezde:[[110,438],[250,438],[20,366],[340,366],[180,294],[20,294],[340,294],[24,222],[240,222],[20,150],[250,150],[340,150]],
     izvori:[{x:8,y:308,smer:1,vrsta:['perla'],prvi:2.5,svakih:[6.2,7.8],brz:[44,54]},{x:352,y:164,smer:-1,vrsta:['perla'],prvi:5,svakih:[6.2,7.8],brz:[44,54]}]}
    ,{id:'brda',ime:'Бубрежна брда',telo:'бубрези',zitelj:'Бубрићи',pravo:true,
     uvod:'Бубрићи цеде крв, па са таванице капље. Кап прво расте, па падне: прођи испод ње док је још мала! Зрна соли која се котрљају прескочи.',
     podovi:[[0,360,452],[40,360,380],[0,320,308],[40,360,236],[0,320,164],[60,300,96]],
     merdevine:[[70,380,452],[300,308,380],[70,236,308],[270,164,236],[90,96,164]],
     start:[190,452],cilj:[262,96],
     // kapi: [x, под на који капље, на колико секунди, после колико секунди прва]
     kapi:[[125,452,3.1,.8],[150,380,2.9,1.6],[235,380,3.3,.2],[240,308,3,2.2],[150,308,3.4,1],[130,236,2.8,.5],[210,236,3.2,1.9],[200,164,3,1.2],[140,164,3.3,2.5]],
     zvezde:[[240,438],[20,438],[190,366],[105,352],[340,366],[190,294],[280,280],[20,294],[170,222],[340,222],[240,208],[170,150],[20,150],[180,52]],
     izvori:[{x:8,y:164,smer:1,vrsta:['so'],prvi:4,svakih:[5.6,7.2],brz:[42,52]}]}
    ,{id:'straza',ime:'Стража Телограда',telo:'бела крвна зрнца',zitelj:'Гутачи',
     uvod:'Овде нема мердевина. Гутачи су велики, бели и меки: стани на једног и одбациће те на спрат изнад! Пре тога погледај да горе не наилази уљез.',
     podovi:[[0,360,452],[0,300,380],[60,360,308],[0,300,236],[60,360,164],[190,360,96]],
     merdevine:[],
     // odskok: [лево, десно, под]: Гутач који одбаци лика увис
     odskok:[[250,288,452],[72,110,380],[250,288,308],[72,110,236],[250,288,164]],
     start:[34,452],cilj:[334,96],
     zvezde:[[150,438],[269,400],[180,366],[91,328],[20,366],[180,294],[269,256],[340,294],[180,222],[91,184],[20,222],[180,150],[269,112],[340,150]],
     izvori:[{x:208,y:96,smer:-1,vrsta:['uljez'],prvi:1.2,svakih:[3.5,4.7],brz:[48,62]}]}
    ,{id:'strazarnica',ime:'Стражарница',telo:'лимфни чвор',zitelj:'Памтиша',hvataj:6, // колико уљеза треба ухватити да се врх отвори
     uvod:'Уљези су ушли у Стражарницу! Овде их не прескачеш, него хваташ: скочи и дочекај се на уљеза одозго. Са стране те и даље боде. Кад ухватиш шест, Памтиша их залепи у свој албум и отвори ти пут до врха.',
     podovi:[[0,360,452],[40,360,380],[0,320,308],[40,360,236],[0,320,164],[110,250,96]],
     merdevine:[[70,380,452],[290,308,380],[70,236,308],[290,164,236],[180,96,164]],
     start:[180,452],cilj:[218,96],
     zvezde:[[40,438],[320,438],[180,366],[330,366],[180,294],[30,294],[180,222],[330,222],[110,150],[30,150],[140,82]],
     izvori:[{x:352,y:380,smer:-1,vrsta:['uljez'],prvi:1.5,svakih:[6,7.6],brz:[40,50]},{x:8,y:308,smer:1,vrsta:['uljez'],prvi:4,svakih:[6.4,8],brz:[40,50]},
       {x:352,y:236,smer:-1,vrsta:['uljez'],prvi:6.5,svakih:[6.4,8],brz:[40,50]}]}
    ,{id:'pumpa',ime:'Велика пумпа и Црвена линија',telo:'срце и крв',zitelj:'Велика пумпа',
     uvod:'Црвена линија тече кроз средину. Преко ње се прелази на црвеним зрнцима, као на чамцима. Сачекај да зрнце приђе обали, па закорачи!',
     podovi:[[0,130,452],[230,360,452],[0,130,380],[230,360,380],[0,130,308],[230,360,308],[0,130,236],[230,360,236],[0,130,164],[230,360,164],[0,130,96]],
     // camci: [висина, ширина, брзина, где почиње (0 лево, 1 десно)]
     camci:[[380,46,30,0],[308,46,38,1],[236,44,46,0],[164,44,54,1]],
     merdevine:[[62,380,452],[298,308,380],[62,236,308],[298,164,236],[62,96,164]],
     start:[28,452],cilj:[40,96],
     zvezde:[[180,362],[180,290],[180,218],[180,146],[336,366],[24,294],[336,222],[104,336],[258,264],[104,192],[100,52]],
     izvori:[{x:352,y:380,smer:-1,vrsta:['zrnce'],prvi:2.2,svakih:[3.6,4.8],brz:[52,66]},{x:8,y:308,smer:1,vrsta:['zrnce'],prvi:3.4,svakih:[3.6,4.8],brz:[52,66]},
       {x:352,y:236,smer:-1,vrsta:['zrnce'],prvi:1.4,svakih:[3.4,4.6],brz:[56,70]},{x:8,y:164,smer:1,vrsta:['zrnce'],prvi:2.8,svakih:[3.4,4.6],brz:[56,70]}]}
    ,{id:'krug',ime:'Црвена линија укруг',telo:'крв, која кружи кроз цело тело',zitelj:'Црвена зрнца',krug:true,
     uvod:'Крв у телу кружи: оде на једну страну, а врати се са друге. Зато овде са стране нема зидова! Ко изађе на десни крај, уђе на леви, и обрнуто. Рупу у поду не можеш да прескочиш, па до мердевина иди укруг.',
     podovi:[[0,360,452],[0,150,380],[220,360,380],[0,100,308],[170,360,308],[0,190,236],[260,360,236],[0,120,164],[190,360,164],[20,160,96]],
     merdevine:[[60,380,452],[300,308,380],[50,236,308],[310,164,236],[60,96,164]],
     start:[150,452],cilj:[130,96],
     zvezde:[[240,438],[20,366],[340,366],[250,366],[340,294],[20,294],[230,294],[20,222],[340,222],[130,222],[340,150],[20,150],[100,82]],
     izvori:[{x:200,y:164,smer:1,vrsta:['zrnce'],otvor:true,prvi:6,svakih:[8,10],brz:[42,52]},{x:90,y:308,smer:-1,vrsta:['zrnce'],otvor:true,prvi:11,svakih:[9,11],brz:[42,52]}]}
    ,{id:'mehovi',ime:'Мехови',telo:'плућа',zitelj:'Мехови',metlari:true,
     uvod:'У Меховима нема мердевина: стани на балончић и он ће те подићи. Метлари гурају прашину напоље, а трака од слузи носи и тебе.',
     podovi:[[0,360,452],[0,280,380],[330,360,380],[0,30,308],[80,360,308],[0,280,236],[330,360,236],[0,30,164],[80,360,164],[0,157,96],[203,360,96]],
     // liftovi: [лево, десно, доле, горе]. trake: [висина пода, лево, брзина]
     liftovi:[[282,328,452,380],[32,78,380,308],[282,328,308,236],[32,78,236,164],[159,201,164,96]],
     trake:[[308,80,-24],[164,80,22]],
     merdevine:[],
     start:[30,452],cilj:[40,96],
     zvezde:[[180,410],[305,416],[200,366],[55,344],[230,294],[305,272],[130,222],[55,200],[250,150],[180,130],[300,52]],
     izvori:[{x:110,y:380,smer:1,vrsta:['prasina'],otvor:true,prvi:1.5,svakih:[3.9,5.2],brz:[50,64]},{x:250,y:308,smer:-1,vrsta:['prasina'],otvor:true,prvi:3,svakih:[4.1,5.4],brz:[44,56]},
       {x:110,y:236,smer:1,vrsta:['prasina'],otvor:true,prvi:2.2,svakih:[3.8,5],brz:[54,68]},{x:300,y:164,smer:-1,vrsta:['prasina'],otvor:true,prvi:4,svakih:[4,5.3],brz:[54,68]}]}
    ,{id:'magacini',ime:'Магацини',telo:'масно ткиво',zitelj:'Чувар залиха Лептин',kliz:true,
     uvod:'У Магацинима се чува гориво, па је под мастан и клизав. Лик се не зауставља одмах: пусти стрелицу раније, а преко рупе у поду скочи у трку! Ако склизнеш, само паднеш спрат ниже.',
     podovi:[[0,360,452],[0,162,380],[198,360,380],[40,320,308],[0,162,236],[198,360,236],[40,320,164],[100,260,96]],
     merdevine:[[320,380,452],[60,308,380],[300,236,308],[60,164,236],[240,96,164]],
     start:[40,452],cilj:[150,96],
     zvezde:[[130,438],[230,438],[280,366],[180,346],[110,366],[20,366],[180,294],[250,294],[340,222],[180,202],[110,222],[20,222],[150,150],[300,150]],
     izvori:[{x:112,y:96,smer:1,vrsta:['mast'],otvor:true,prvi:2,svakih:[4.6,6],brz:[44,54]}]}
    ,{id:'gradiliste',ime:'Градилиште',telo:'крајеви костију, где дете расте',zitelj:'Градитељи',
     uvod:'На Градилишту кости расту, па можеш да порастеш и ти! Узми зелени талас раста и накратко ћеш бити велики: тада скачеш цео спрат увис, право кроз под изнад себе. Мердевина овде нема. Пази: кад си велики, теже се провлачиш поред каменчића.',
     podovi:[[0,360,452],[0,250,380],[110,360,308],[0,250,236],[110,360,164],[90,270,96]],
     merdevine:[],
     talasi:[[200,452],[60,380],[300,308],[60,236],[300,164]], // таласи раста: место и под
     start:[40,452],cilj:[232,96],
     zvezde:[[110,438],[300,438],[150,366],[220,366],[190,294],[250,294],[150,222],[20,222],[190,150],[340,150],[130,82]],
     izvori:[{x:352,y:308,smer:-1,vrsta:['kamen'],prvi:5,svakih:[8,10],brz:[44,54]},{x:8,y:236,smer:1,vrsta:['kamen'],prvi:11,svakih:[8.5,10.5],brz:[44,54]}]}
    ,{id:'kule',ime:'Надбубрежне куле',telo:'надбубрежне жлезде, на бубрезима',zitelj:'Капетан Кортизол',
     uvod:'Две куле, двоје детектива! Плавка и Мрачко се пењу свако уз своју кулу и отварају врата једно другом. Ко стане на плочу, отвори другоме врата исте боје, па је ред на другог. На врх морају обоје!',
     podovi:[[0,360,452],[0,160,380],[200,360,380],[0,160,308],[200,360,308],[0,160,236],[200,360,236],[0,160,164],[200,360,164],[20,340,96]],
     merdevine:[[40,380,452],[140,308,380],[40,236,308],[140,164,236],[40,96,164],[320,380,452],[220,308,380],[320,236,308],[220,164,236],[320,96,164]],
     // врата: место, под и боја (3 је зид између кула, који се не отвара)
     vrata:[[290,452,0],[100,380,1],[260,380,2],[80,308,0],[280,308,1],[100,236,2],[260,236,0],[80,164,1],[280,164,2],[180,452,3]],
     // плоче: место, под, чија је (0 лева кула, 1 десна) и која врата отвара
     ploce:[[70,380,0,0],[290,380,1,1],[110,308,0,2],[250,308,1,3],[70,236,0,4],[290,236,1,5],[110,164,0,6],[250,164,1,7],[110,96,0,8]],
     start:[100,452],start2:[240,452],cilj:[180,96],
     zvezde:[[70,438],[122,366],[60,294],[122,222],[60,150],[268,438],[238,366],[300,294],[238,222],[300,150],[70,82],[250,82],[292,82]],
     izvori:[{x:8,y:380,smer:1,vrsta:['so'],prvi:6,svakih:[6.4,8.2],brz:[44,54]},{x:8,y:236,smer:1,vrsta:['so'],prvi:9,svakih:[6.4,8.2],brz:[44,54]},
       {x:352,y:308,smer:-1,vrsta:['so'],prvi:3,svakih:[6.4,8.2],brz:[44,54]},{x:352,y:164,smer:-1,vrsta:['so'],prvi:12,svakih:[6.4,8.2],brz:[44,54]}]}
    ,{id:'pruga',ime:'Узбунска пруга',telo:'кичма',zitelj:'Адреналин',
     uvod:'Узбуна! Низ кичму јуре наранџасте искре. Шина засветли пре него што искра наиђе: прескочи је или се склони на мердевине!',
     podovi:[[0,360,452],[0,360,380],[0,360,308],[0,360,236],[0,360,164],[0,360,96]],
     merdevine:[[300,380,452],[60,308,380],[300,236,308],[150,236,308],[60,164,236],[226,164,236],[300,96,164]],
     start:[30,452],cilj:[44,96],
     zvezde:[[120,438],[200,408],[340,366],[180,336],[24,294],[228,264],[340,222],[140,192],[24,150],[180,120],[180,52]],
     izvori:[],roj:{prvi:1.6,svakih:[2.3,3.3],brz:215,sine:[452,380,308,236,164]}}
    ,{id:'leptir',ime:'Лептир-кула',telo:'штитна жлезда, у врату',zitelj:'Ложач Тиро',vatra:[5.5,1,3.4], // мирна ватра, најава, јака ватра
     uvod:'Ложач Тиро ложи ватру. Кад ватра букне, жар се котрља много брже: тада се склони на мердевине, а крени кад се ватра смири. Оба крила воде на исти врх.',
     podovi:[[0,360,452],[20,150,380],[210,340,380],[0,120,308],[240,360,308],[40,160,236],[200,320,236],[0,130,164],[230,360,164],[84,276,96]],
     merdevine:[[60,380,452],[300,380,452],[100,308,380],[260,308,380],[60,236,308],[300,236,308],[110,164,236],[250,164,236],[116,96,164],[244,96,164]],
     start:[180,452],cilj:[180,96],
     zvezde:[[180,410],[120,438],[240,438],[36,366],[324,366],[20,294],[340,294],[140,222],[220,222],[20,150],[340,150],[180,212],[132,82],[228,82]],
     izvori:[{x:92,y:96,smer:-1,vrsta:['zar'],otvor:true,prvi:1.8,svakih:[5.4,6.6],brz:[46,54]},{x:268,y:96,smer:1,vrsta:['zar'],otvor:true,prvi:4.6,svakih:[5.4,6.6],brz:[46,54]}]}
    ,{id:'nos',ime:'Ваздушна капија',telo:'нос',zitelj:'Метлари',vetar:27, // највећа брзина ветра
     uvod:'Кроз Ваздушну капију ваздух улази, па излази. Ветар носи и тебе и прашину: низ ветар јуриш, уз ветар се једва мичеш. Пази да те не одува са ивице! На мердевинама ти ветар не може ништа.',
     podovi:[[0,360,452],[50,310,380],[50,310,308],[50,310,236],[50,310,164],[90,270,96]],
     merdevine:[[90,380,452],[270,308,380],[90,236,308],[270,164,236],[180,96,164]],
     start:[180,452],cilj:[120,96],
     zvezde:[[30,438],[330,438],[180,366],[70,366],[180,294],[292,294],[180,222],[70,222],[225,150],[292,150],[250,82],[180,52]],
     izvori:[{x:292,y:380,smer:-1,vrsta:['prasina'],otvor:true,prvi:2,svakih:[4.2,5.6],brz:[46,56]},{x:68,y:308,smer:1,vrsta:['prasina'],otvor:true,prvi:3.4,svakih:[4.2,5.6],brz:[46,56]},
       {x:292,y:236,smer:-1,vrsta:['prasina'],otvor:true,prvi:1.2,svakih:[4.2,5.6],brz:[46,56]},{x:68,y:164,smer:1,vrsta:['prasina'],otvor:true,prvi:4.4,svakih:[4.2,5.6],brz:[46,56]}]}
    ,{id:'peron',ime:'Капија и Перон',telo:'око',zitelj:'Светломери',mrak:[5.6,.5,1.7], // мрак, отварање Капије, светло
     uvod:'На Перону је полумрак, па видиш само оно што ти је близу. Звездице светле и показују пут. Кад се Капија рашири, на трен се види све. Пази на труње!',
     podovi:[[0,360,452],[0,290,380],[70,360,308],[0,290,236],[70,360,164],[0,220,96]],
     merdevine:[[250,380,452],[110,308,380],[250,236,308],[110,164,236],[190,96,164]],
     start:[40,452],cilj:[44,96],
     zvezde:[[110,438],[180,438],[250,410],[180,366],[110,338],[180,294],[250,266],[180,222],[110,194],[150,150],[190,124],[120,82],[330,150],[20,366]],
     izvori:[{x:206,y:96,smer:1,vrsta:['trun'],prvi:2.6,svakih:[4.2,5.6],brz:[44,56]}]}
    ,{id:'zvonca',ime:'Звонца на Перону',telo:'мрежњача, у оку',zitelj:'Чепићи',
     uvod:'Чепићи су три тима, Црвени, Зелени и Плави, и сваки тим има своје звонце. Горе лево пише којим редом треба зазвонити. Дотакни звонца тим редом и врх ће се отворити. Ако погрешиш, ништа страшно: ред само креће испочетка.',
     podovi:[[0,360,452],[0,300,380],[60,360,308],[0,300,236],[60,360,164],[110,250,96]],
     merdevine:[[270,380,452],[90,308,380],[270,236,308],[90,164,236],[180,96,164]],
     zvona:[[28,380,0],[332,308,1],[28,236,2]], // место, под и боја (0 црвена, 1 зелена, 2 плава)
     red:[0,1,2,1],                             // којим редом треба зазвонити
     start:[40,452],cilj:[218,96],
     zvezde:[[120,438],[200,438],[200,366],[130,366],[160,294],[230,294],[200,222],[130,222],[160,150],[330,150],[140,82]],
     izvori:[{x:300,y:164,smer:-1,vrsta:['trun'],otvor:true,prvi:4,svakih:[8.5,10.5],brz:[42,52]}]}
    ,{id:'stanica',ime:'Главна станица',telo:'хипоталамус, у мозгу',zitelj:'Мајстор Такт',
     uvod:'Мајстор Такт мења дан и ноћ. Жути мостови постоје дању, а плави ноћу. У свитање и у сумрак ту су и једни и други. Пази и на сигнале на Брзој прузи!',
     // четврти број код пода: мост који постоји само дању ('dan') или само ноћу ('noc')
     podovi:[[0,360,452],[0,130,380],[130,250,380,'dan'],[250,360,380],[0,110,308],[110,230,308,'noc'],[230,360,308],
       [0,110,236],[110,180,236,'dan'],[180,250,236,'noc'],[250,360,236],[0,90,164],[90,200,164,'noc'],[200,360,164],[0,236,96]],
     merdevine:[[60,380,452],[310,308,380],[50,236,308],[310,164,236],[40,96,164]],
     start:[24,452],cilj:[196,96],
     zvezde:[[180,410],[340,438],[190,366],[20,366],[170,294],[340,294],[145,222],[215,222],[20,222],[145,150],[300,150],[110,52]],
     izvori:[],roj:{prvi:3,svakih:[3.6,4.8],brz:205,sine:[452,380,308,236,164],plav:true},
     doba:[5.5,1.7]} // колико трају дан и ноћ, и колико свитање и сумрак
    ,{id:'posta',ime:'Главна пошта',telo:'хипофиза, у мозгу',zitelj:'Стари поштар',
     uvod:'Из Главне поште писма путују цевима, па можеш и ти! Стани на отвор цеви и притисни стрелицу горе: изаћи ћеш на другом крају цеви исте боје. Мердевина овде скоро да нема, па бирај праву цев.',
     podovi:[[0,360,452],[0,145,380],[215,360,380],[0,145,308],[215,360,308],[0,145,236],[215,360,236],[0,145,164],[215,360,164],[90,270,96]],
     merdevine:[[125,96,164]],
     // цеви: два отвора (x и под) и боја
     cevi:[[40,452,322,380,0],[240,380,120,308,1],[40,308,322,236,2],[240,236,40,164,3],[322,452,40,380,4],[120,380,322,308,5]],
     start:[180,452],cilj:[232,96],
     zvezde:[[110,438],[180,438],[250,438],[282,366],[80,294],[282,222],[82,150],[180,82],[70,366],[95,366],[268,294],[295,294]],
     izvori:[{x:352,y:380,smer:-1,vrsta:['paket'],otvor:true,prvi:5,svakih:[6.2,8],brz:[44,54]},{x:8,y:308,smer:1,vrsta:['paket'],otvor:true,prvi:2.5,svakih:[6.2,8],brz:[44,54]},
       {x:352,y:236,smer:-1,vrsta:['paket'],otvor:true,prvi:7,svakih:[6.2,8],brz:[44,54]},{x:8,y:164,smer:1,vrsta:['paket'],otvor:true,prvi:4,svakih:[6.2,8],brz:[44,54]}]}
    ,{id:'siska',ime:'Шишарка-кула',telo:'епифиза, у мозгу',zitelj:'Мелатонин',
     uvod:'Ноћ је. Мелатонин, гласник ноћи, прави се само у мраку, па у његовој кули светло смета. Лампе се пале и гасе: кад лампа затрепери, упалиће се. Испод ње прођи док је угашена, јер те упаљена кошта једно срце.',
     podovi:[[0,360,452],[0,330,380],[30,360,308],[0,330,236],[30,360,164],[100,260,96]],
     merdevine:[[300,380,452],[60,308,380],[300,236,308],[60,164,236],[180,96,164]],
     // лампе: место, под и померај у времену (да се не пале све одједном)
     lampe:[[130,452,0],[215,452,2.2],[235,380,1],[150,380,3.2],[125,308,4],[180,308,3.3],[235,308,2.6],[235,236,1.2],[180,236,.5],[125,236,4.3],[120,164,2],[240,164,0],[300,164,2.4]],
     lampa:[2.3,.7,1.5], // колико је лампа угашена, колико трепери и колико светли
     start:[30,452],cilj:[232,96],
     zvezde:[[172,438],[258,438],[340,438],[192,366],[104,366],[20,366],[152,294],[208,294],[340,294],[208,222],[152,222],[20,222],[270,150],[334,150],[146,82]],
     izvori:[]}
    ,{id:'atelje',ime:'Атеље',telo:'потиљак, у мозгу',zitelj:'Сликари',boja0:2, // боја која је изабрана на почетку
     uvod:'У Атељеу Сликари сликају све боје које видимо. Мостови су црвени, зелени и плави, а постоји само мост оне боје која је изабрана. Боју бираш тако што станеш на дугме. Дугме погрешне боје прескочи, да ти мост не нестане!',
     // четврти број код пода: b0, b1 или b2 је мост у боји (црвена, зелена, плава)
     podovi:[[0,360,452],[0,130,380],[130,220,380,'b1'],[220,360,380],[0,140,308],[140,230,308,'b0'],[230,360,308],
       [0,110,236],[110,200,236,'b2'],[200,360,236],[0,150,164],[150,240,164,'b1'],[240,360,164],[0,200,96]],
     merdevine:[[40,380,452],[330,308,380],[30,236,308],[330,164,236],[40,96,164]],
     dugmad:[[320,452,1],[262,380,0],[278,308,1],[92,308,2],[262,236,1],[290,164,0]], // место, под и боја
     kapi:[[88,380,3.4,1.2],[62,308,3.7,2.6],[296,236,3.5,.4],[100,164,3.6,1.9]],
     start:[180,452],cilj:[160,96],
     zvezde:[[110,438],[250,438],[175,366],[292,366],[185,294],[120,294],[155,222],[230,222],[195,150],[120,150],[75,82],[120,82],[340,222],[20,366]],
     izvori:[{x:8,y:96,smer:1,vrsta:['perla'],prvi:4,svakih:[6.8,8.6],brz:[46,56]}]}
    ,{id:'gornji',ime:'Горњи град',telo:'мозак',zitelj:'Чувари полица',pravo:true,
     uvod:'Чувари полица чувају слике свега што се десило. На свакој полици те чека по једно сећање са пута: перле, каменчићи, капи, двопек и искре. Сети се како се шта прелази!',
     podovi:[[0,360,452],[0,360,380],[0,360,308],[0,110,236],[110,146,236,'krh'],[146,182,236,'krh'],[182,218,236,'krh'],[218,254,236,'krh'],[254,360,236],[0,360,164],[0,360,96]],
     merdevine:[[240,380,452],[60,308,380],[300,236,308],[40,164,236],[320,96,164]],
     start:[30,452],cilj:[50,96],
     kapi:[[130,308,3,.6],[190,308,3.3,1.7],[245,308,2.9,2.6]],
     zvezde:[[120,438],[190,438],[180,366],[120,352],[160,294],[217,294],[128,222],[164,222],[200,222],[236,222],[130,150],[230,136],[240,82],[140,82]],
     izvori:[{x:352,y:452,smer:-1,vrsta:['skakac'],prvi:2.4,svakih:[5,6.4],brz:[58,70]},{x:8,y:380,smer:1,vrsta:['kamen'],prvi:1.2,svakih:[3.8,5],brz:[52,64]}],
     roj:{prvi:2.5,svakih:[3.1,4.3],brz:205,sine:[164]}}
  ];
  var BOJE3=[['#f2b400','#7a5200'],['#3f7ae0','#12306e'],['#e0455a','#6d1320'],['#b9b4a8','#5a564c']]; // кључеви и врата
  var CB3=[['#e8576a','#7a1626','Црвена!'],['#58b56a','#1d5a2b','Зелена!'],['#4f86de','#17336e','Плава!']]; // мостови и дугмад у Атељеу
  var CEVB=['#f2b400','#2d63c8','#c8283c','#2f9644','#7a3db8','#e8681a']; // цеви у Главној пошти
  var BOJE=['#e47a9a','#c8283c','#e8681a','#f2b400','#2f9644','#2d63c8','#7a3db8'];

  /* ---------- стање игре ---------- */
  var faza='meni';            // meni, uvod, igra, pauza, vrh, kraj
  var nivo=0,krug=1,poeni=0,poeniNaPocetku=0,srca=SRCA,skupljeno=0;
  var odNivoa=0; // ниво од ког се креће: први који још није пређен
  while(odNivoa<NIVOI.length-1&&P.pr[NIVOI[odNivoa].id])odNivoa++;
  if(P.pr[NIVOI[odNivoa].id])odNivoa=0;
  var N=null,I=null;          // текући ниво и играч
  var raz=1,pozadina=null,slike={},mrak=null;
  var T={levo:false,desno:false,gore:false,dole:false},skokTrazen=0;
  var dodir=!!(window.matchMedia&&matchMedia('(any-pointer: coarse)').matches);

  function izmedju(a,b){return a+Math.random()*(b-a);}
  function stegni(v,a,b){return v<a?a:v>b?b:v;}
  function ivica(x){return N.d.krug?(x<0?x+W:x>W?x-W:x):stegni(x,7,W-7);} // зид зауставља; у кружном нивоу се излази на другу страну
  function podNa(x,y){ // под на тој висини испод те тачке
    for(var i=0;i<N.podovi.length;i++){var f=N.podovi[i];if(!f.camac&&Math.abs(f.y-y)<1.5&&x>=f.x1-5&&x<=f.x2+5)return f;}
    return null;
  }
  function ucitaj(i){
    var d=NIVOI[i];
    N={d:d,t:0,prepreke:[],cestice:[],natpisi:[],
      podovi:d.podovi.map(function(p){return typeof p[3]==='string'&&p[3].charAt(0)==='b'?{x1:p[0],x2:p[1],y:p[2],boja:+p[3].charAt(1),ima:+p[3].charAt(1)===d.boja0}:p[3]==='krh'?{x1:p[0],x2:p[1],y:p[2],krh:true,ima:true,puca:0,nema:0}:p[3]?{x1:p[0],x2:p[1],y:p[2],kad:p[3],ima:p[3]==='dan'}:{x1:p[0],x2:p[1],y:p[2]};}),
      merdevine:d.merdevine.map(function(m){return{x:m[0],y1:m[1],y2:m[2]};}),
      zvezde:d.zvezde.map(function(z,j){return{x:z[0],y:z[1],ima:true,f:j*1.7};}),
      izvori:d.izvori.map(function(z){var k={};for(var a in z)k[a]=z[a];k.ceka=z.prvi;k.mah=0;k.br=0;return k;})};
    N.roj=d.roj?{ceka:d.roj.prvi}:null;N.najave=[];
    N.odskok=(d.odskok||[]).map(function(o){return{x1:o[0],x2:o[1],y:o[2],t:1};});
    N.vrata=(d.vrata||[]).map(function(v){return{x:v[0],y:v[1],b:v[2],otv:false,k:0};});
    N.kljucevi=(d.kljucevi||[]).map(function(k){return{x:k[0],y:k[1],b:k[2],ima:true};});
    N.dugmad=(d.dugmad||[]).map(function(b){return{x:b[0],y:b[1],b:b[2]};});N.boja=d.boja0;
    N.lampe=(d.lampe||[]).map(function(l){return{x:l[0],y:l[1],f:l[2],st:0};});
    N.cevi=(d.cevi||[]).map(function(c){return{x1:c[0],y1:c[1],x2:c[2],y2:c[3],b:c[4]};});
    N.kapi=(d.kapi||[]).map(function(k){return{x:k[0],yD:k[1],yG:k[1]-72+14,per:k[2],stanje:'ceka',t:k[3],y:0,vy:0};});
    // ред: подови исте висине који се настављају један на други (rx1 и rx2 су крајеви целог реда)
    N.podovi.forEach(function(f){f.rx1=f.x1;f.rx2=f.x2;});
    for(var pr=0;pr<N.podovi.length;pr++)N.podovi.forEach(function(f){N.podovi.forEach(function(q){
      if(q!==f&&q.y===f.y&&q.x1<=f.rx2+.5&&q.x2>=f.rx1-.5){f.rx1=Math.min(f.rx1,q.rx1);f.rx2=Math.max(f.rx2,q.rx2);}});});
    (d.liftovi||[]).forEach(function(k,j){N.podovi.push({x1:k[0],x2:k[1],y:k[2],lift:true,camac:true,yD:k[2],yG:k[3],brz:40,smer:-1,ceka:1.6+j*.5,dx:0,dy:0});});
    (d.trake||[]).forEach(function(k){N.podovi.forEach(function(f){if(f.y===k[0]&&f.x1===k[1])f.traka=k[2];});});
    (d.camci||[]).forEach(function(k){
      var od=131,dok=229,x=k[3]?dok-k[1]:od;
      N.podovi.push({x1:x,x2:x+k[1],y:k[0],camac:true,od:od,dok:dok,brz:k[2],smer:k[3]?-1:1,ceka:1.2,dx:0});});
    N.dno=Math.max.apply(null,N.podovi.map(function(f){return f.y;}));
    I={x:d.start[0],y:d.start[1],vx:0,vg:0,vy:0,stanje:'tlo',pod:null,merd:null,smer:1,hod:0,ide:false,neranjiv:0,osam:0,slavi:0,uVazduhu:0,saPoda:null};
    I.pod=podNa(I.x,I.y);I.lik=P.lik;
    // двоје детектива: par је онај који чека, ko каже чији је ред (0 лева кула, 1 десна)
    N.ko=0;N.zastoj=0;N.par=null;N.uhvaceno=0;I.velik=0;I.raz=1;
    N.talasi=(d.talasi||[]).map(function(k){return{x:k[0],y:k[1],ceka:0};});
    N.zvona=(d.zvona||[]).map(function(z){return{x:z[0],y:z[1],b:z[2],blizu:false,t:9};});N.redI=0;N.redGreska=0;
    N.ploce=(d.ploce||[]).map(function(k){return{x:k[0],y:k[1],ko:k[2],v:k[3],uzeta:false};});
    if(d.start2){N.par={x:d.start2[0],y:d.start2[1],vx:0,vg:0,vy:0,stanje:'tlo',pod:null,merd:null,smer:-1,hod:0,ide:false,neranjiv:0,osam:0,slavi:0,uVazduhu:0,saPoda:null,lik:P.lik==='plavka'?'mracko':'plavka'};
      N.par.pod=podNa(N.par.x,N.par.y);}
    skupljeno=0;pozadina=null;
    [d.zitelj,d.izvorZitelj].forEach(function(ime){if(ime)slikaZitelja(ime);});
  }
  function slikaZitelja(ime){
    var z=Igre.zitelj(ime);if(!z||slike[ime])return;
    var s=new Image();s.onload=function(){pozadina=null;if(!radi)crtaj();};s.src=Igre.slika(z.br);slike[ime]=s;
  }

  /* ---------- један корак игре ---------- */
  function brzina(){return 1+(krug-1)*.14;}
  function novaPrepreka(z){
    var v=z.vrsta[z.br++%z.vrsta.length],r=v==='kamen'?izmedju(6.6,8.2):v==='skakac'?7.4:6.2,b=izmedju(z.brz[0],z.brz[1])*brzina();
    var o=[];for(var i=0;i<8;i++)o.push(izmedju(.84,1.08));
    var h={vrsta:v,x:z.x,y:z.y-r,r:r,brz:b,smer:z.smer,vy:0,pod:podNa(z.x,z.y),ugao:0,oblik:o,preskocen:false,boja:BOJE[Math.floor(Math.random()*7)],udar:1};
    if(z.otvor)h.raste=0;
    if(v==='skakac'){h.skace=true;h.brz=b*.74;h.zadnji=h.pod;h.pod=null;h.vy=-SKAKAC*.6;}
    N.prepreke.push(h);
    z.mah=1;
  }
  // На поду који једним крајем улази у зид препрека иде ка отвореном крају. Иначе се после пада окрене.
  // Тамо где је pravo (ред од зида до зида са одводом на оба краја) не мења смер.
  function smerNa(f,dolazni){
    if(N.d.krug)return dolazni;
    if(f.rx1<=0&&f.rx2<W)return 1;
    if(f.rx2>=W&&f.rx1>0)return -1;
    if(N.d.pravo&&f.rx1<=0&&f.rx2>=W)return dolazni;
    return -dolazni;
  }
  function sused(f,x){ // под који се на тој висини наставља на овај
    for(var i=0;i<N.podovi.length;i++){var q=N.podovi[i];
      if(q!==f&&!q.camac&&!q.kad&&q.ima!==false&&Math.abs(q.y-f.y)<.5&&x>=q.x1-4&&x<=q.x2+4)return q;}
    return null;
  }
  function korakPrepreka(dt){
    for(var i=N.prepreke.length-1;i>=0;i--){
      var h=N.prepreke[i];
      if(h.udar<1)h.udar+=dt*5;
      if(h.juri){h.x+=h.smer*h.brz*dt;h.ugao+=dt*9;if(h.x<-12||h.x>W+12)N.prepreke.splice(i,1);continue;}
      if(h.skace){
        var yy=h.y+h.r;h.vy+=LAKA*dt;h.y+=h.vy*dt;h.x+=h.smer*h.brz*dt;h.ugao+=h.smer*3*dt;
        if(h.vy>0)for(var b=0;b<N.podovi.length;b++){var p=N.podovi[b];
          if(!p.camac&&yy<=p.y+.01&&h.y+h.r>=p.y&&h.x>=p.x1-2&&h.x<=p.x2+2){
            if(p!==h.zadnji){h.smer=smerNa(p,h.smer);h.zadnji=p;}
            h.y=p.y-h.r;h.vy=-SKAKAC;h.udar=0;break;}}
        if(h.x<-h.r-2||h.x>W+h.r+2||h.y>H+30)N.prepreke.splice(i,1);
        continue;
      }
      if(h.raste!==undefined&&h.raste<1){h.raste+=dt*1.8;continue;}
      if(h.pod&&h.pod.ima===false){h.pod=null;h.vy=0;} // плоча се смрвила под препреком
      if(h.pod){
        h.x+=(h.smer*h.brz+(h.pod.traka||0)+vetar()*.8)*dt;h.ugao+=h.smer*h.brz*dt/h.r;
        for(var vr=0;vr<N.vrata.length;vr++){var v=N.vrata[vr]; // од затворених врата се одбије
          if(!v.otv&&Math.abs(v.y-h.pod.y)<1&&Math.abs(h.x-v.x)<h.r+5&&(v.x-h.x)*h.smer>0){h.smer=-h.smer;h.preskocen=false;h.udar=0;break;}}
        if(h.x<h.pod.x1-3||h.x>h.pod.x2+3){
          if(N.d.krug&&(h.x<-3||h.x>W+3)){N.prepreke.splice(i,1);continue;} // у кружном нивоу препрека оде кроз отвор
          var su=sused(h.pod,h.x);
          if(su){h.pod=su;continue;}
          if(h.pod.y>=N.dno){if(h.x<-h.r-2||h.x>W+h.r+2)N.prepreke.splice(i,1);continue;}
          h.pod=null;h.vy=0;if(h.vrsta==='zrnce'||h.vrsta==='prasina')h.plovi=.01;
        }
      }else{
        if(h.plovi){h.plovi+=dt;if(h.vrsta==='prasina'&&h.plovi>.45){N.prepreke.splice(i,1);continue;}}
        var y0=h.y+h.r;h.vy+=(h.vrsta==='prasina'?LAKA*.5:TEZA)*dt;h.y+=h.vy*dt;h.x+=h.smer*h.brz*.35*dt;h.ugao+=h.smer*4*dt;
        for(var j=0;j<N.podovi.length;j++){var f=N.podovi[j];
          if(!f.camac&&!f.kad&&f.ima!==false&&y0<=f.y+.01&&h.y+h.r>=f.y&&h.x>=f.x1-2&&h.x<=f.x2+2){
            h.pod=f;h.y=f.y-h.r;h.vy=0;h.smer=smerNa(f,h.smer);h.preskocen=false;prasina(h.x,f.y,3);
            if(Math.abs(h.x-I.x)<120)Igre.zvuk('tup');
            break;}}
        if(h.y>H+30)N.prepreke.splice(i,1);
      }
    }
  }
  // Искре: прво шина засветли (најава), па низ њу пројури једна или две искре.
  function korakRoja(dt){
    var r=N.d.roj,i;
    N.roj.ceka-=dt;
    if(N.roj.ceka<=0){
      N.roj.ceka=izmedju(r.svakih[0],r.svakih[1])/brzina();
      var mojPod=I.pod||I.saPoda,y=mojPod&&r.sine.indexOf(mojPod.y)>=0&&Math.random()<.55?mojPod.y:r.sine[Math.floor(Math.random()*r.sine.length)];
      if(!N.najave.some(function(n){return n.y===y;})){
        N.najave.push({y:y,smer:Math.random()<.5?1:-1,t:1.15,jos:Math.random()<.3+krug*.08?2:1,razmak:0});
        if(mojPod&&Math.abs(mojPod.y-y)<80)Igre.zvuk('uzbuna');}
    }
    for(i=N.najave.length-1;i>=0;i--){var n=N.najave[i];
      n.t-=dt;
      if(n.t<=0){
        n.razmak-=dt;
        if(n.razmak<=0){
          N.prepreke.push({vrsta:'iskra',plav:r.plav,juri:true,x:n.smer>0?-8:W+8,y:n.y-7.5,r:6,brz:r.brz*brzina(),smer:n.smer,pod:podNa(180,n.y),ugao:0,preskocen:false,udar:1});
          n.jos--;n.razmak=.44;}
        if(n.jos<=0)N.najave.splice(i,1);
      }
    }
  }
  function sudar(h){ // круг препреке наспрам тела лика; ивице су благе, у корист детета. Велики лик је и већа мета.
    var k=I.raz||1,dx=Math.max(Math.abs(h.x-I.x)-5*k,0),dy=Math.max(Math.abs(h.y-(I.y-17*k))-13*k,0),r=h.r*.74;
    return dx*dx+dy*dy<r*r;
  }
  function vrataStop(x0,x1){ // затворена врата не пуштају лика
    for(var i=0;i<N.vrata.length;i++){var v=N.vrata[i];
      if(v.otv||I.y>v.y+1||I.y<v.y-52)continue;
      if(x0<=v.x-9&&x1>v.x-9)return v.x-9;
      if(x0>=v.x+9&&x1<v.x+9)return v.x+9;}
    return x1;
  }
  function stani(f){I.stanje='tlo';I.pod=f;I.y=f.y;I.vy=0;I.merd=null;I.uVazduhu=0;I.vg=I.vx;}
  function merdevineKod(smer){ // smer -1: пење се одоздо; 1: силази одозго
    for(var i=0;i<N.merdevine.length;i++){var m=N.merdevine[i];
      if(Math.abs(I.x-m.x)<11&&Math.abs(I.y-(smer<0?m.y2:m.y1))<2)return m;}
    return null;
  }
  function cevKod(){ // отвор цеви на ком лик стоји
    for(var i=0;i<N.cevi.length;i++){var c=N.cevi[i];
      if(Math.abs(I.y-c.y1)<2&&Math.abs(I.x-c.x1)<10)return{c:c,nazad:false};
      if(Math.abs(I.y-c.y2)<2&&Math.abs(I.x-c.x2)<10)return{c:c,nazad:true};}
    return null;
  }
  function cevTacka(c,k){ // тачка на цеви: k=0 је први отвор, k=1 други
    var ax=c.x1,ay=c.y1-16,bx=c.x2,by=c.y2-16,u=1-k;
    return{x:u*u*u*ax+3*u*u*k*ax+3*u*k*k*bx+k*k*k*bx,y:u*u*u*ay+3*u*u*k*(ay-52)+3*u*k*k*(by-52)+k*k*k*by};
  }
  function korakIgraca(dt){
    var moze=I.osam<=0&&!I.slavi&&!(N.zastoj>0); // ошамућен лик и лик који слави не слушају команде; ни онај који је тек дошао на ред
    var vx=moze?(T.desno?1:0)-(T.levo?1:0):0,gore=moze&&T.gore,dole=moze&&T.dole,skok=moze&&skokTrazen>0;
    I.ide=false;
    if(I.stanje==='tlo'){
      var m=gore?merdevineKod(-1):dole?merdevineKod(1):null;
      if(!gore&&!dole)I.cevCeka=false; // после вожње цев чека да се стрелица пусти, па притисне поново
      var cv=!m&&(gore||dole)&&!I.cevCeka&&N.cevi.length?cevKod():null;
      if(cv){I.stanje='cev';I.cev={c:cv.c,nazad:cv.nazad,t:0};I.pod=null;I.saPoda=null;I.vx=0;I.vg=0;I.neranjiv=Math.max(I.neranjiv,1.8);Igre.zvuk('okret');}
      else if(m){I.stanje='merd';I.merd=m;I.pod=null;I.vx=0;I.vg=0;}
      else{
        if(vx){I.smer=vx;I.hod+=dt*HOD/11;I.ide=true;}
        // на масном поду лик полако убрзава и још спорије стаје
        if(N.d.kliz)I.vg+=(vx*HOD-I.vg)*Math.min(1,dt*(vx?2.5:1.5));else I.vg=vx*HOD;
        var nx=I.x+(I.vg+(I.pod.traka||0)+vetar())*dt;
        if(!N.d.krug&&(nx<7||nx>W-7))I.vg=0;
        I.x=vrataStop(I.x,ivica(nx));
        if(N.d.krug&&Math.abs(I.x-nx)>W/2){var kp=podNa(I.x,I.y);if(kp)I.pod=kp;Igre.zvuk('okret');}
        if(!I.pod.lift)for(var q=0;q<N.podovi.length;q++){var l=N.podovi[q]; // балончић који чека на поду прима лика
          if(l.lift&&l.ceka>0&&Math.abs(l.y-I.y)<1&&I.x>l.x1+4&&I.x<l.x2-4){I.pod=l;break;}}
        var gut=null;for(var gq=0;gq<N.odskok.length;gq++){var go=N.odskok[gq];if(Math.abs(go.y-I.y)<1&&I.x>=go.x1+2&&I.x<=go.x2-2){gut=go;break;}}
        if(gut&&I.osam<=0&&!I.slavi){I.stanje='vazduh';I.vy=-ODSKOK;I.vx=I.vg;I.saPoda=I.pod;I.pod=null;skokTrazen=0;I.uVazduhu=0;gut.t=0;Igre.zvuk('odskok');}
        else if(skok){I.stanje='vazduh';I.vy=-(I.velik>0?SKOKV:SKOK);I.vx=I.vg;I.saPoda=I.pod;I.pod=null;skokTrazen=0;I.uVazduhu=0;Igre.zvuk('skok');}
        else if(I.x<I.pod.x1-5||I.x>I.pod.x2+5){I.stanje='vazduh';I.vy=0;I.vx=I.vg;I.saPoda=null;I.pod=null;I.uVazduhu=0;}
      }
    }
    if(I.stanje==='merd'){
      var vy=(dole?1:0)-(gore?1:0),mm=I.merd;
      I.x+=(mm.x-I.x)*Math.min(1,dt*18);
      I.y+=vy*PENJ*dt;if(vy){I.hod+=dt*5.5;I.ide=true;}
      if(I.y<=mm.y1){I.x=mm.x;stani(podNa(mm.x,mm.y1));}
      else if(I.y>=mm.y2){I.x=mm.x;stani(podNa(mm.x,mm.y2));}
    }else if(I.stanje==='vazduh'){
      if(vx)I.smer=vx;
      I.vx+=(vx*HOD-I.vx)*Math.min(1,dt*9);
      I.x=vrataStop(I.x,ivica(I.x+(I.vx+vetar())*dt));
      var y0=I.y;I.vy+=TEZA*dt;I.y+=I.vy*dt;I.uVazduhu+=dt;
      if(I.vy>0)for(var j=0;j<N.podovi.length;j++){var f=N.podovi[j];
        if(f.ima!==false&&y0<=(f.yPre===undefined?f.y:Math.max(f.y,f.yPre))+.01&&I.y>=f.y&&I.x>=f.x1-5&&I.x<=f.x2+5){stani(f);if(I.uVazduhu>.25)prasina(I.x,f.y,2);break;}}
      if(I.y>H+50){ // пад у Црвену линију: струја врати лика на почетак
        I.x=N.d.start[0];stani(podNa(N.d.start[0],N.d.start[1]));I.neranjiv=Math.max(I.neranjiv,1.6);Igre.zvuk('ne');
        N.natpisi.push({x:I.x+30,y:I.y-44,t:0,tekst:'Пљус!'});}
    }else if(I.stanje==='cev'){ // вожња кроз цев: лик се не види и нико му ништа не може
      I.cev.t+=dt/.75;
      if(I.cev.t>=1){var cc=I.cev.c,kx=I.cev.nazad?cc.x1:cc.x2,ky=I.cev.nazad?cc.y1:cc.y2;
        I.x=kx;I.vx=0;I.cev=null;I.cevCeka=true;stani(podNa(kx,ky));prasina(kx,ky-14,4);Igre.zvuk('odskok');}
    }
    if(skokTrazen>0)skokTrazen-=dt;
  }
  function pogodak(){
    srca--;I.osam=1.15;I.neranjiv=3.2;I.vx=0;I.vg=0;Igre.zvuk('jao');crtajStanje();
    for(var i=0;i<6;i++)N.cestice.push({x:I.x,y:I.y-30,vx:izmedju(-50,50),vy:izmedju(-90,-30),t:0,zivi:.7,vrsta:'zv'});
  }
  function dodaj(koliko,x,y){poeni+=koliko;N.natpisi.push({x:x,y:y,t:0,tekst:'+'+koliko});crtajStanje();}
  function prasina(x,y,n){for(var i=0;i<n;i++)N.cestice.push({x:x+izmedju(-4,4),y:y-2,vx:izmedju(-26,26),vy:izmedju(-34,-8),t:0,zivi:.45,vrsta:'pr'});}
  // Доба дана на Главној станици: дан, сумрак (ту су сви мостови), ноћ, свитање (опет сви).
  function doba(){
    var d=N.d.doba,ceo=2*(d[0]+d[1]),t=N.t%ceo;
    if(t<d[0])return{dan:true,noc:false,k:0,sat:t/ceo};
    if(t<d[0]+d[1])return{dan:true,noc:true,k:(t-d[0])/d[1],prelaz:'dan',sat:t/ceo};
    if(t<2*d[0]+d[1])return{dan:false,noc:true,k:1,sat:t/ceo};
    return{dan:true,noc:true,k:1-(t-2*d[0]-d[1])/d[1],prelaz:'noc',sat:t/ceo};
  }
  // Перон: колико је Капија раширена (0 мрак, 1 светло). Ниво почиње светлом, да се види куда се иде.
  function svetlo(){
    var d=N.d.mrak,ceo=d[0]+2*d[1]+d[2],t=(N.t+d[0]+d[1])%ceo;
    if(t<d[0])return 0;
    if(t<d[0]+d[1])return (t-d[0])/d[1];
    if(t<d[0]+d[1]+d[2])return 1;
    return 1-(t-d[0]-d[1]-d[2])/d[1];
  }
  // Лептир-кула: колико је јака ватра. tempo множи брзину жара; k (0 до 1) је величина пламена.
  function vatra(){
    var d=N.d.vatra,t=N.t%(d[0]+d[1]+d[2]);
    if(t<d[0])return{tempo:.72,k:Math.max(0,1-t/.6)*.0+0,jaka:false};
    if(t<d[0]+d[1])return{tempo:.72,k:(t-d[0])/d[1],jaka:false,najava:true};
    return{tempo:1.65,k:1,jaka:true};
  }
  // Шишарка-кула: 0 лампа је угашена, 1 трепери (упалиће се), 2 светли.
  function lampa(l){var d=N.d.lampa,t=(N.t+l.f)%(d[0]+d[1]+d[2]);return t<d[0]?0:t<d[0]+d[1]?1:2;}
  // Ваздушна капија: ветар дува час на једну, час на другу страну (удах, па издах).
  function vetar(){return N.d.vetar?N.d.vetar*Math.sin(N.t*Math.PI*2/9.5):0;}
  function korak(dt){
    N.t+=dt;
    var tm=1;
    if(N.d.vatra){var V=vatra();if(V.najava&&!(N.V&&N.V.najava))Igre.zvuk('uzbuna');N.V=V;tm=V.tempo;}
    if(N.d.mrak){var sv=svetlo();if(sv>0&&!N.sv)Igre.zvuk('okret');N.sv=sv;}
    if(N.d.doba){var D=doba(),pre=N.D;N.D=D;
      if(pre&&(pre.dan!==D.dan||pre.noc!==D.noc))Igre.zvuk('okret');
      N.podovi.forEach(function(f){if(f.kad)f.ima=f.kad==='dan'?D.dan:D.noc;});
      if(I.pod&&I.pod.kad&&!I.pod.ima){I.stanje='vazduh';I.vy=0;I.saPoda=null;I.pod=null;I.uVazduhu=0;}}
    for(var kb=0;kb<N.podovi.length;kb++){var kf=N.podovi[kb];if(!kf.krh)continue;
      if(!kf.ima){kf.nema-=dt;if(kf.nema<=0){kf.ima=true;kf.puca=0;}continue;}
      if(kf.puca>0||(I.pod===kf&&I.stanje==='tlo')){
        if(!kf.puca)Igre.zvuk('krc');
        kf.puca+=dt*brzina();
        if(kf.puca>=KRH){kf.ima=false;kf.nema=3.4;Igre.zvuk('tup');
          for(var km=0;km<7;km++)N.cestice.push({x:izmedju(kf.x1+3,kf.x2-3),y:kf.y+4,vx:izmedju(-24,24),vy:izmedju(-40,10),t:0,zivi:.6,vrsta:'mr'});}}
    }
    if(I.stanje==='tlo'&&I.pod&&I.pod.krh&&!I.pod.ima){I.stanje='vazduh';I.vy=0;I.saPoda=null;I.pod=null;I.uVazduhu=0;}
    if(!I.slavi)N.izvori.forEach(function(z){
      z.ceka-=dt*tm;if(z.mah>0)z.mah-=dt*2.2;
      if(z.ceka<=0){novaPrepreka(z);z.ceka=izmedju(z.svakih[0],z.svakih[1])/brzina();}
    });
    for(var b=0;b<N.podovi.length;b++){var f=N.podovi[b];if(!f.camac)continue;
      f.dx=0;f.yPre=f.y;
      if(f.lift){ // балончић иде горе-доле између два пода и на оба краја мало сачека
        if(f.ceka>0){f.ceka-=dt;continue;}
        var dy=f.smer*f.brz*brzina()*dt;
        if(f.y+dy<=f.yG){dy=f.yG-f.y;f.smer=1;f.ceka=1.25;}else if(f.y+dy>=f.yD){dy=f.yD-f.y;f.smer=-1;f.ceka=1.25;}
        f.y+=dy;if(I.pod===f)I.y=f.y;
        continue;}
      if(f.ceka>0){f.ceka-=dt;continue;}
      f.dx=f.smer*f.brz*brzina()*dt;
      if(f.x2+f.dx>=f.dok){f.dx=f.dok-f.x2;f.smer=-1;f.ceka=.9;}else if(f.x1+f.dx<=f.od){f.dx=f.od-f.x1;f.smer=1;f.ceka=.9;}
      f.x1+=f.dx;f.x2+=f.dx;
      if(I.pod===f)I.x+=f.dx;}
    // капи: чека, расте на таваници (безопасна), па падне и распрсне се на поду
    for(var ki=0;ki<N.kapi.length;ki++){var kp=N.kapi[ki];
      if(kp.stanje==='ceka'){kp.t-=dt*brzina();if(kp.t<=0&&!I.slavi){kp.stanje='raste';kp.t=0;}}
      else if(kp.stanje==='raste'){kp.t+=dt;if(kp.t>=1){kp.stanje='pada';kp.y=kp.yG+6;kp.vy=0;}}
      else{kp.vy+=430*dt;kp.y+=kp.vy*dt;
        var pog=!I.slavi&&I.neranjiv<=0&&sudar({x:kp.x,y:kp.y,r:6.5});
        if(pog||kp.y>=kp.yD-4){
          for(var kc=0;kc<5;kc++)N.cestice.push({x:kp.x,y:pog?kp.y:kp.yD-2,vx:izmedju(-34,34),vy:izmedju(-62,-18),t:0,zivi:.4,vrsta:'kp'});
          if(Math.abs(kp.x-I.x)<110&&Math.abs(kp.yD-I.y)<80)Igre.zvuk('kap');
          kp.stanje='ceka';kp.t=kp.per-1.5;
          if(pog)pogodak();}}
    }
    // Надбубрежне куле: ко стане на своју плочу, отвори другоме врата и преда му ред
    // нови лик крене тек кад се стрелице пусте (а најкасније после 1,2 секунде), да не потрчи сам
    if(N.zastoj>0){N.zastoj-=dt;if(N.zastoj<.75&&!T.levo&&!T.desno&&!T.gore&&!T.dole)N.zastoj=0;}
    if(N.blic>0)N.blic-=dt*1.3;
    if(N.par&&I.stanje==='tlo'&&!I.slavi&&I.osam<=0)for(var pi=0;pi<N.ploce.length;pi++){var pl=N.ploce[pi];
      if(!pl.uzeta&&pl.ko===N.ko&&Math.abs(I.y-pl.y)<1&&Math.abs(I.x-pl.x)<8){
        pl.uzeta=true;if(N.vrata[pl.v])N.vrata[pl.v].otv=true;Igre.zvuk('par');
        I.vx=0;I.vg=0;I.ide=false;
        var drugi=N.par;N.par=I;I=drugi;N.ko=1-N.ko;N.zastoj=1.2;N.blic=1;skokTrazen=0;
        I.neranjiv=Math.max(I.neranjiv,1.8); // ко тек дође на ред, кратко је заштићен: можда баш преко њега прелази зрно соли
        N.natpisi.push({x:I.x,y:I.y-56,t:0,tekst:'Сад '+LIK[I.lik].ime+'!'});
        break;}}
    // Градилиште: талас раста накратко повећа лика
    if(I.velik>0)I.velik-=dt;
    I.raz=(I.raz||1)+((I.velik>0?1.42:1)-(I.raz||1))*Math.min(1,dt*9);
    for(var ti=0;ti<N.talasi.length;ti++){var ta=N.talasi[ti];
      if(ta.ceka>0){ta.ceka-=dt;continue;}
      if(!I.slavi&&I.stanje!=='cev'&&Math.abs(ta.x-I.x)<13&&Math.abs(ta.y-20-(I.y-18))<24){
        ta.ceka=4;I.velik=VELIK;Igre.zvuk('odskok');N.natpisi.push({x:ta.x,y:ta.y-50,t:0,tekst:'Растеш!'});
        for(var tc=0;tc<6;tc++)N.cestice.push({x:ta.x,y:ta.y-20,vx:izmedju(-50,50),vy:izmedju(-80,-10),t:0,zivi:.5,vrsta:'ul'});}}
    // Звонца: звони оно које лик дотакне; ако је на реду, ред иде даље, а ако није, креће испочетка
    for(var zi=0;zi<N.zvona.length;zi++){var zv=N.zvona[zi],kod=!I.slavi&&I.stanje!=='cev'&&Math.abs(zv.x-I.x)<13&&Math.abs(zv.y-30-(I.y-18))<24;
      zv.t+=dt;
      if(kod&&!zv.blizu&&N.redI<N.d.red.length){
        zv.t=0;Igre.zvuk('zv'+zv.b);
        if(N.d.red[N.redI]===zv.b){N.redI++;dodaj(100,zv.x,zv.y-52);if(N.redI===N.d.red.length)Igre.zvuk('par');}
        else if(N.redI>0||true){if(N.redI>0)N.natpisi.push({x:zv.x,y:zv.y-52,t:0,tekst:'Испочетка!'});N.redI=N.d.red[0]===zv.b?1:0;N.redGreska=.5;Igre.zvuk('ne');}
      }
      zv.blizu=kod;}
    if(N.redGreska>0)N.redGreska-=dt;
    // Атеље: дугме на које лик стане бира боју; мостови осталих боја нестану
    if(I.stanje==='tlo'&&!I.slavi)for(var di=0;di<N.dugmad.length;di++){var du=N.dugmad[di];
      if(du.b!==N.boja&&Math.abs(I.y-du.y)<1&&Math.abs(I.x-du.x)<8){
        N.boja=du.b;N.podovi.forEach(function(f){if(f.boja!==undefined)f.ima=f.boja===N.boja;});
        Igre.zvuk('okret');N.natpisi.push({x:du.x,y:du.y-30,t:0,tekst:CB3[du.b][2]});break;}}
    if(I.stanje==='tlo'&&I.pod&&I.pod.boja!==undefined&&!I.pod.ima){I.stanje='vazduh';I.vy=0;I.saPoda=null;I.pod=null;I.uVazduhu=0;}
    for(var li=0;li<N.lampe.length;li++){var lm=N.lampe[li],ls=lampa(lm);
      if(ls===1&&lm.st!==1&&Math.abs(lm.y-I.y)<40&&Math.abs(lm.x-I.x)<90)Igre.zvuk('krc');
      lm.st=ls;
      if(ls===2&&!I.slavi&&I.neranjiv<=0&&I.stanje!=='cev'&&Math.abs(I.x-lm.x)<15&&I.y>lm.y-60&&I.y<=lm.y+1){pogodak();N.natpisi.push({x:I.x,y:I.y-48,t:0,tekst:'Светло!'});}
    }
    if(N.roj&&!I.slavi)korakRoja(dt);
    korakPrepreka(dt*tm);
    korakIgraca(dt);
    if(I.neranjiv>0)I.neranjiv-=dt;
    for(var gi=0;gi<N.odskok.length;gi++)if(N.odskok[gi].t<1)N.odskok[gi].t+=dt;
    for(var vo=0;vo<N.vrata.length;vo++)if(N.vrata[vo].otv&&N.vrata[vo].k<1)N.vrata[vo].k=Math.min(1,N.vrata[vo].k+dt*1.6);
    var i,h;
    if(!I.slavi){
      for(i=0;i<N.prepreke.length;i++){h=N.prepreke[i];
        if(h.plovi||h.raste<1)continue;
        // Стражарница: лик који одозго падне на уљеза ухвати га (и одскочи); са стране је уљез и даље препрека
        if(N.d.hvataj&&h.vrsta==='uljez'&&I.stanje==='vazduh'&&I.vy>-30&&I.osam<=0&&Math.abs(h.x-I.x)<h.r+9&&I.y>h.y-h.r-6&&I.y<h.y+h.r){
          N.prepreke.splice(i,1);N.uhvaceno++;I.vy=-150;I.uVazduhu=0;I.neranjiv=Math.max(I.neranjiv,.3);dodaj(150,h.x,h.y-22);Igre.zvuk('preko');
          for(var uc=0;uc<7;uc++)N.cestice.push({x:h.x,y:h.y,vx:izmedju(-60,60),vy:izmedju(-80,-10),t:0,zivi:.5,vrsta:'ul'});
          if(N.uhvaceno<=N.d.hvataj)N.natpisi.push({x:h.x,y:h.y-36,t:0,tekst:N.uhvaceno<N.d.hvataj?'Ухваћен!':'Свих шест!'});
          break;}
        if(I.neranjiv<=0&&sudar(h)){pogodak();break;}
        // прескочена: лик је у ваздуху тачно изнад препреке која иде подом са ког је скочио
        if(I.stanje==='vazduh'&&I.saPoda&&h.pod&&Math.abs(h.pod.y-I.saPoda.y)<1&&!h.skace&&!h.preskocen&&I.osam<=0&&Math.abs(h.x-I.x)<5&&I.y<h.y-h.r){
          h.preskocen=true;dodaj(100,h.x,h.y-26);Igre.zvuk('preko');}
      }
      for(i=0;i<N.kljucevi.length;i++){var kl=N.kljucevi[i];
        if(kl.ima&&Math.abs(kl.x-I.x)<13&&Math.abs(kl.y-(I.y-18))<20){
          kl.ima=false;Igre.zvuk('par');N.natpisi.push({x:kl.x,y:kl.y-12,t:0,tekst:'Кључ!'});
          N.vrata.forEach(function(v){if(v.b===kl.b)v.otv=true;});
          for(var kk=0;kk<6;kk++)N.cestice.push({x:kl.x,y:kl.y,vx:izmedju(-55,55),vy:izmedju(-70,10),t:0,zivi:.5,vrsta:'zv'});
        }}
      for(i=0;i<N.zvezde.length;i++){var z=N.zvezde[i];
        if(z.ima&&Math.abs(z.x-I.x)<12&&Math.abs(z.y-(I.y-18))<19){
          z.ima=false;skupljeno++;dodaj(50,z.x,z.y-10);Igre.zvuk('zvezda');
          for(var k=0;k<5;k++)N.cestice.push({x:z.x,y:z.y,vx:izmedju(-55,55),vy:izmedju(-70,10),t:0,zivi:.5,vrsta:'zv'});
        }}
    }
    if(I.osam>0){I.osam-=dt;if(I.osam<=0&&srca<=0){krajIgre();return;}}
    // циљ
    var otkljucan=(!N.d.sve||skupljeno===N.zvezde.length)&&!N.ploce.some(function(k){return!k.uzeta;})&&(!N.d.hvataj||N.uhvaceno>=N.d.hvataj)&&(!N.d.red||N.redI>=N.d.red.length);
    if((N.d.sve||N.d.hvataj||N.d.red)&&otkljucan&&!N.otv){N.otv=true;Igre.zvuk('par');N.natpisi.push({x:N.d.cilj[0],y:N.d.cilj[1]-58,t:0,tekst:'Отворено!'});}
    if(!I.slavi&&otkljucan&&I.stanje==='tlo'&&Math.abs(I.y-N.d.cilj[1])<2&&Math.abs(I.x-N.d.cilj[0])<15&&I.osam<=0){
      I.slavi=.001;Igre.zvuk('par');
      N.prepreke.forEach(function(p){prasina(p.x,p.y+p.r,4);});N.prepreke=[];
    }
    if(I.slavi){I.slavi+=dt;if(I.slavi>1.25){vrh();return;}}
    for(i=N.cestice.length-1;i>=0;i--){var q=N.cestice[i];q.t+=dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.vy+=160*dt;if(q.t>q.zivi)N.cestice.splice(i,1);}
    for(i=N.natpisi.length-1;i>=0;i--){N.natpisi[i].t+=dt;if(N.natpisi[i].t>.9)N.natpisi.splice(i,1);}
  }

  /* ---------- цртање ---------- */
  function zaobljen(g,x,y,w,h,r){
    g.beginPath();g.moveTo(x+r,y);g.lineTo(x+w-r,y);g.quadraticCurveTo(x+w,y,x+w,y+r);g.lineTo(x+w,y+h-r);g.quadraticCurveTo(x+w,y+h,x+w-r,y+h);
    g.lineTo(x+r,y+h);g.quadraticCurveTo(x,y+h,x,y+h-r);g.lineTo(x,y+r);g.quadraticCurveTo(x,y,x+r,y);g.closePath();
  }
  function krug2(g,x,y,r){g.beginPath();g.arc(x,y,r,0,7);}
  function zvezda(g,x,y,r,u){ // звезда са четири крака, као на Плавкином џепу
    g.beginPath();
    for(var i=0;i<8;i++){var a=u+i*Math.PI/4,d=i%2?r*.42:r;g[i?'lineTo':'moveTo'](x+Math.cos(a)*d,y+Math.sin(a)*d);}
    g.closePath();
  }
  function nalepnica(g,s,x,y,r){ // житељ у кругу, као налепнице у игри „Ко где живи?”
    g.save();
    krug2(g,x,y,r+3.2);g.fillStyle='#171c44';g.fill();
    krug2(g,x,y,r+1.7);g.fillStyle='#fff';g.fill();
    krug2(g,x,y,r);g.fillStyle='#fdf3e3';g.fill();
    if(s&&s.complete&&s.naturalWidth){g.clip();g.drawImage(s,x-r,y-r,r*2,r*2);}
    g.restore();
  }
  function merdevine(g,m){
    var y1=m.y1-5,y2=m.y2;
    g.lineCap='round';
    g.strokeStyle='#4f2d12';g.lineWidth=4.6;g.beginPath();g.moveTo(m.x-7,y1);g.lineTo(m.x-7,y2);g.moveTo(m.x+7,y1);g.lineTo(m.x+7,y2);g.stroke();
    g.strokeStyle='#b06a2c';g.lineWidth=2.6;g.beginPath();g.moveTo(m.x-7,y1);g.lineTo(m.x-7,y2);g.moveTo(m.x+7,y1);g.lineTo(m.x+7,y2);g.stroke();
    for(var y=y2-7;y>y1+1;y-=9.3){
      g.strokeStyle='#4f2d12';g.lineWidth=4.2;g.beginPath();g.moveTo(m.x-6,y);g.lineTo(m.x+6,y);g.stroke();
      g.strokeStyle='#e0a45c';g.lineWidth=2.2;g.beginPath();g.moveTo(m.x-6,y);g.lineTo(m.x+6,y);g.stroke();
    }
  }
  var POZADINE={
    skele:function(g){
      var gr=g.createLinearGradient(0,0,0,H);gr.addColorStop(0,'#fbebc6');gr.addColorStop(.55,'#f2d5a3');gr.addColorStop(1,'#e4bb85');
      g.fillStyle=gr;g.fillRect(0,0,W,H);
      // ходници у срži: бледе, широке линије
      g.lineCap='round';g.strokeStyle='rgba(176,122,66,.16)';g.lineWidth=13;
      [[-10,52,90,20,150,70,250,34],[380,130,300,200,330,250,250,262],[-10,290,60,270,40,340,120,352],[380,400,300,380,290,430,220,436]].forEach(function(k){
        g.beginPath();g.moveTo(k[0],k[1]);g.bezierCurveTo(k[2],k[3],k[4],k[5],k[6],k[7]);g.stroke();});
      // стубови скела иза подова
      N.podovi.forEach(function(f){
        if(f.y>=N.dno)return;
        var n=Math.max(2,Math.round((f.x2-f.x1)/62)),pre=null;
        for(var i=0;i<n;i++){
          var x=f.x1+16+i*(f.x2-f.x1-32)/(n-1),dole=N.dno;
          N.podovi.forEach(function(d){if(d.y>f.y&&d.y<dole&&x>=d.x1&&x<=d.x2)dole=d.y;});
          g.strokeStyle='#c59a62';g.lineWidth=3.4;g.beginPath();g.moveTo(x,f.y+6);g.lineTo(x,dole);g.stroke();
          g.strokeStyle='#e3c28d';g.lineWidth=1.4;g.beginPath();g.moveTo(x-.6,f.y+6);g.lineTo(x-.6,dole);g.stroke();
          if(pre!==null&&i%2){g.strokeStyle='rgba(197,154,98,.75)';g.lineWidth=1.8;g.beginPath();g.moveTo(pre,f.y+8);g.lineTo(x,Math.min(dole,f.y+60));g.stroke();}
          pre=x;
        }
      });
      // зидови пећине са стране
      g.fillStyle='#a8744a';
      g.beginPath();g.moveTo(0,0);for(var y=0;y<=H;y+=40)g.quadraticCurveTo(7+(y/40%2)*3,y+20,3,y+40);g.lineTo(0,H);g.closePath();g.fill();
      g.beginPath();g.moveTo(W,0);for(y=0;y<=H;y+=40)g.quadraticCurveTo(W-7-(y/40%2)*3,y+20,W-3,y+40);g.lineTo(W,H);g.closePath();g.fill();
      // тло
      g.fillStyle='#c9965c';g.fillRect(0,N.dno,W,H-N.dno);
      g.fillStyle='#b98450';for(var x=14;x<W;x+=47){krug2(g,x,N.dno+12+(x%3)*4,2.2);g.fill();}
      g.strokeStyle='#6b4a2f';g.lineWidth=2;g.beginPath();g.moveTo(0,N.dno+1);g.lineTo(W,N.dno+1);g.stroke();
      // подови су кости
      N.podovi.forEach(function(f){
        if(f.y>=N.dno)return;
        var a=f.x1<=0?-8:f.x1,b=f.x2>=W?W+8:f.x2;
        g.fillStyle='#fffaf0';g.strokeStyle='#6b4a2f';g.lineWidth=1.6;
        if(f.x1>0){krug2(g,a+3,f.y+1,5.2);g.fill();g.stroke();krug2(g,a+3,f.y+8,5.2);g.fill();g.stroke();}
        if(f.x2<W){krug2(g,b-3,f.y+1,5.2);g.fill();g.stroke();krug2(g,b-3,f.y+8,5.2);g.fill();g.stroke();}
        zaobljen(g,a+1,f.y,b-a-2,9,4);g.fill();g.stroke();
        g.fillStyle='#fffaf0';if(f.x1>0){krug2(g,a+4.2,f.y+4.5,4.3);g.fill();}if(f.x2<W){krug2(g,b-4.2,f.y+4.5,4.3);g.fill();}
        g.strokeStyle='rgba(107,74,47,.28)';g.lineWidth=1.2;g.beginPath();g.moveTo(a+9,f.y+6.4);g.lineTo(b-9,f.y+6.4);g.stroke();
      });
    }
  };
  POZADINE.donji=function(g){
    var gr=g.createLinearGradient(0,0,0,H);gr.addColorStop(0,'#ffe9dc');gr.addColorStop(.6,'#fbcdbd');gr.addColorStop(1,'#f3ac9f');
    g.fillStyle=gr;g.fillRect(0,0,W,H);
    // вијуге црева у позадини
    g.lineCap='round';
    [[-20,70,120,20,240,120,380,60],[380,210,260,150,120,270,-20,200],[-20,350,100,290,250,410,380,340]].forEach(function(k){
      g.strokeStyle='rgba(226,120,120,.17)';g.lineWidth=40;g.beginPath();g.moveTo(k[0],k[1]);g.bezierCurveTo(k[2],k[3],k[4],k[5],k[6],k[7]);g.stroke();
      g.strokeStyle='rgba(255,244,236,.4)';g.lineWidth=2;g.setLineDash([2,9]);g.beginPath();g.moveTo(k[0],k[1]-12);g.bezierCurveTo(k[2],k[3]-12,k[4],k[5]-12,k[6],k[7]-12);g.stroke();g.setLineDash([]);});
    // становници Доњег града: мале шарене мрље са очима
    [[96,424,'#8fd0c4'],[262,426,'#f2c14e'],[330,280,'#b79be0'],[30,282,'#9bd67f'],[188,352,'#f4a0b8'],[178,206,'#8ec4ee']].forEach(function(m){
      g.globalAlpha=.55;g.fillStyle=m[2];g.beginPath();g.ellipse(m[0],m[1],8,6.4,0,0,7);g.fill();
      g.fillStyle='#4a2a3a';krug2(g,m[0]-2.6,m[1]-1,1);g.fill();krug2(g,m[0]+2.6,m[1]-1,1);g.fill();g.globalAlpha=1;});
    // зидови
    g.fillStyle='#d9737f';
    g.beginPath();g.moveTo(0,0);for(var y=0;y<=H;y+=24)g.quadraticCurveTo(8,y+12,2.5,y+24);g.lineTo(0,H);g.closePath();g.fill();
    g.beginPath();g.moveTo(W,0);for(y=0;y<=H;y+=24)g.quadraticCurveTo(W-8,y+12,W-2.5,y+24);g.lineTo(W,H);g.closePath();g.fill();
    // тло
    g.fillStyle='#e58a93';g.fillRect(0,N.dno,W,H-N.dno);
    g.fillStyle='#d9737f';for(var x=10;x<W;x+=22){g.beginPath();g.ellipse(x,N.dno+16+(x%3)*3,5,3,0,0,7);g.fill();}
    g.strokeStyle='#7c2f3f';g.lineWidth=2;g.beginPath();g.moveTo(0,N.dno+1);g.lineTo(W,N.dno+1);g.stroke();
    // подови: набори са ресицама
    N.podovi.forEach(function(f){
      if(f.y>=N.dno)return;
      var a=f.x1<=0?-8:f.x1,b=f.x2>=W?W+8:f.x2;
      g.fillStyle='#f9b9b6';g.strokeStyle='#7c2f3f';g.lineWidth=1.2;
      for(var x=a+9;x<b-5;x+=11){g.beginPath();g.ellipse(x,f.y+11.5,3.6,5.4,0,0,7);g.fill();g.stroke();}
      g.fillStyle='#ee8089';g.lineWidth=1.6;zaobljen(g,a,f.y,b-a,10,5);g.fill();g.stroke();
      g.strokeStyle='rgba(255,226,220,.85)';g.lineWidth=1.6;g.beginPath();g.moveTo(a+6,f.y+3);g.lineTo(b-6,f.y+3);g.stroke();
    });
  };
  POZADINE.pumpa=function(g){
    var gr=g.createLinearGradient(0,0,0,H);gr.addColorStop(0,'#f3e6f7');gr.addColorStop(1,'#dcc5ea');
    g.fillStyle=gr;g.fillRect(0,0,W,H);
    // мишић срца: меке пруге у позадини
    g.lineCap='round';g.strokeStyle='rgba(170,110,190,.13)';g.lineWidth=16;
    for(var i=0;i<7;i++){g.beginPath();g.moveTo(-20,40+i*70);g.quadraticCurveTo(60,10+i*70,130,50+i*70);g.stroke();g.beginPath();g.moveTo(380,60+i*70);g.quadraticCurveTo(300,20+i*70,230,64+i*70);g.stroke();}
    // Црвена линија кроз средину
    gr=g.createLinearGradient(130,0,230,0);gr.addColorStop(0,'#b81f3a');gr.addColorStop(.5,'#e23d4f');gr.addColorStop(1,'#b81f3a');
    g.fillStyle=gr;g.fillRect(130,86,100,H);
    g.fillStyle='#b81f3a';g.beginPath();g.ellipse(180,90,50,16,0,0,7);g.fill();
    g.strokeStyle='#6d1320';g.lineWidth=2;g.beginPath();g.moveTo(130,96);g.lineTo(130,H);g.moveTo(230,96);g.lineTo(230,H);g.stroke();
    // зидови и отвори из којих излазе зрнца
    g.fillStyle='#b68ccb';g.fillRect(0,0,3,H);g.fillRect(W-3,0,3,H);
    N.izvori.forEach(function(z){
      var x=z.smer>0?0:W;
      g.fillStyle='#6d1320';g.beginPath();g.ellipse(x,z.y-10,9,12,0,0,7);g.fill();
      g.strokeStyle='#e9a0b4';g.lineWidth=2.4;g.beginPath();g.ellipse(x,z.y-10,10,13,0,0,7);g.stroke();
    });
    // обале
    N.podovi.forEach(function(f){
      if(f.camac)return;
      var a=f.x1<=0?-8:f.x1,b=f.x2>=W?W+8:f.x2,dno=f.y>=N.dno;
      g.fillStyle='#d8506a';g.strokeStyle='#6d1320';g.lineWidth=1.6;
      if(dno){g.fillRect(a,f.y,b-a,H-f.y);g.beginPath();g.moveTo(a,f.y+1);g.lineTo(b,f.y+1);g.stroke();
        g.strokeStyle='rgba(109,19,32,.25)';g.lineWidth=1.2;for(var x=a+10;x<b;x+=13){g.beginPath();g.moveTo(x,f.y+8);g.lineTo(x-5,f.y+26);g.stroke();}return;}
      zaobljen(g,a,f.y,b-a,11,4.5);g.fill();g.stroke();
      g.strokeStyle='rgba(109,19,32,.3)';g.lineWidth=1.2;for(x=Math.max(a,0)+8;x<Math.min(b,W)-4;x+=10){g.beginPath();g.moveTo(x,f.y+4.4);g.lineTo(x-3,f.y+9.4);g.stroke();}
      g.strokeStyle='rgba(255,214,214,.9)';g.lineWidth=1.6;g.beginPath();g.moveTo(Math.max(a,0)+5,f.y+2.6);g.lineTo(Math.min(b,W)-5,f.y+2.6);g.stroke();
    });
  };
  POZADINE.krug=function(g){ // крвни суд који иде укруг: са стране су отвори, а не зидови
    var gr=g.createLinearGradient(0,0,0,H);gr.addColorStop(0,'#fde9ea');gr.addColorStop(1,'#f6c9cf');
    g.fillStyle=gr;g.fillRect(0,0,W,H);
    // бледа зрнца која плове у даљини
    for(var i=0;i<26;i++){var zx=(i*97+30)%W,zy=(i*61+20)%(N.dno-20),zr=7+(i%4)*2;
      g.fillStyle='rgba(226,61,79,.13)';krug2(g,zx,zy,zr);g.fill();g.fillStyle='rgba(184,31,58,.1)';g.beginPath();g.ellipse(zx,zy,zr*.5,zr*.4,0,0,7);g.fill();}
    N.podovi.forEach(function(f){
      var a=f.x1<=0?-8:f.x1,b=f.x2>=W?W+8:f.x2,dno=f.y>=N.dno;
      // отвори на крајевима и стрелице које показују да се туда излази
      if(f.x1<=0||f.x2>=W)[f.x1<=0?0:null,f.x2>=W?W:null].forEach(function(x){if(x===null)return;
        var s=x?1:-1;
        g.fillStyle='#8f1830';g.beginPath();g.ellipse(x,f.y-19,11,21,0,0,7);g.fill();
        g.strokeStyle='#f39aa8';g.lineWidth=2.4;g.beginPath();g.ellipse(x,f.y-19,12,22,0,0,7);g.stroke();
        g.strokeStyle='#fff';g.lineWidth=2.2;g.lineCap='round';g.lineJoin='round';
        g.beginPath();g.moveTo(x-s*22,f.y-25);g.lineTo(x-s*16,f.y-19);g.lineTo(x-s*22,f.y-13);g.stroke();});
      g.fillStyle='#d8506a';g.strokeStyle='#6d1320';g.lineWidth=1.6;
      if(dno){g.fillRect(a,f.y,b-a,H-f.y);g.beginPath();g.moveTo(a,f.y+1);g.lineTo(b,f.y+1);g.stroke();
        g.strokeStyle='rgba(109,19,32,.25)';g.lineWidth=1.2;for(var x=a+10;x<b;x+=13){g.beginPath();g.moveTo(x,f.y+8);g.lineTo(x-5,f.y+26);g.stroke();}return;}
      zaobljen(g,a,f.y,b-a,11,4.5);g.fill();g.stroke();
      g.strokeStyle='rgba(109,19,32,.3)';g.lineWidth=1.2;for(x=Math.max(a,0)+8;x<Math.min(b,W)-4;x+=10){g.beginPath();g.moveTo(x,f.y+4.4);g.lineTo(x-3,f.y+9.4);g.stroke();}
      g.strokeStyle='rgba(255,214,214,.9)';g.lineWidth=1.6;g.beginPath();g.moveTo(Math.max(a,0)+5,f.y+2.6);g.lineTo(Math.min(b,W)-5,f.y+2.6);g.stroke();
    });
  };
  POZADINE.pruga=function(g){
    var gr=g.createLinearGradient(0,0,0,H);gr.addColorStop(0,'#e6f5f4');gr.addColorStop(1,'#bfe0e2');
    g.fillStyle=gr;g.fillRect(0,0,W,H);
    // кичма у позадини: пршљенови један на другом
    for(var y=14,i=0;y<H;y+=44,i++){
      g.fillStyle='rgba(244,170,140,.5)';zaobljen(g,160,y+31,40,11,5);g.fill();
      g.fillStyle='rgba(255,255,255,.8)';g.strokeStyle='rgba(90,120,130,.35)';g.lineWidth=1.4;
      g.beginPath();g.moveTo(152,y+12);g.lineTo(122,y+6);g.lineTo(120,y+17);g.lineTo(152,y+24);g.closePath();g.fill();g.stroke();
      g.beginPath();g.moveTo(208,y+12);g.lineTo(238,y+6);g.lineTo(240,y+17);g.lineTo(208,y+24);g.closePath();g.fill();g.stroke();
      zaobljen(g,150,y,60,32,9);g.fill();g.stroke();
      g.strokeStyle='rgba(90,120,130,.18)';g.beginPath();g.moveTo(160,y+10);g.lineTo(200,y+10);g.moveTo(160,y+21);g.lineTo(200,y+21);g.stroke();
    }
    // живци који се гранају од кичме
    g.strokeStyle='rgba(60,140,160,.16)';g.lineWidth=5;g.lineCap='round';
    for(y=60;y<H;y+=88){g.beginPath();g.moveTo(150,y);g.quadraticCurveTo(80,y+10,10,y+44);g.stroke();g.beginPath();g.moveTo(210,y);g.quadraticCurveTo(280,y+10,350,y+44);g.stroke();}
    // зидови
    g.fillStyle='#7fb4bd';g.fillRect(0,0,4,H);g.fillRect(W-4,0,4,H);
    N.podovi.forEach(function(f){
      var sina=N.d.roj.sine.indexOf(f.y)>=0;
      if(sina)[0,W].forEach(function(x){ // тунели из којих излећу искре
        g.fillStyle='#24424d';g.beginPath();g.moveTo(x-11,f.y);g.lineTo(x-11,f.y-14);g.quadraticCurveTo(x,f.y-26,x+11,f.y-14);g.lineTo(x+11,f.y);g.closePath();g.fill();
        g.strokeStyle='#7fb4bd';g.lineWidth=2.4;g.beginPath();g.moveTo(x-12,f.y);g.lineTo(x-12,f.y-14);g.quadraticCurveTo(x,f.y-27,x+12,f.y-14);g.lineTo(x+12,f.y);g.stroke();});
      if(f.y>=N.dno){g.fillStyle='#8fb9bd';g.fillRect(0,f.y,W,H-f.y);}
      // греда, прагови и шина
      g.fillStyle='#9a7350';g.strokeStyle='#4a3524';g.lineWidth=1.4;zaobljen(g,-6,f.y+2.4,W+12,7.6,2);g.fill();g.stroke();
      g.fillStyle='#6f5038';for(var x=6;x<W;x+=14)g.fillRect(x,f.y+3.2,5,6);
      g.strokeStyle=sina?'#56616f':'#b9a27c';g.lineWidth=2.6;g.beginPath();g.moveTo(0,f.y+1.2);g.lineTo(W,f.y+1.2);g.stroke();
      g.strokeStyle='rgba(255,255,255,.7)';g.lineWidth=.9;g.beginPath();g.moveTo(0,f.y+.4);g.lineTo(W,f.y+.4);g.stroke();
    });
  };
  POZADINE.mehovi=function(g){
    var gr=g.createLinearGradient(0,0,0,H);gr.addColorStop(0,'#eaf6ff');gr.addColorStop(1,'#cfe6f7');
    g.fillStyle=gr;g.fillRect(0,0,W,H);
    // дворане пуне балончића
    for(var i=0;i<46;i++){var x=(i*97)%372-6,y=(i*61)%470+6,r=7+(i*13)%15;
      g.fillStyle='rgba(255,255,255,'+(.22+(i%3)*.08)+')';g.strokeStyle='rgba(120,175,215,.35)';g.lineWidth=1.2;krug2(g,x,y,r);g.fill();g.stroke();
      g.strokeStyle='rgba(255,255,255,.8)';g.lineWidth=1.4;g.beginPath();g.arc(x,y,r*.66,3.6,4.5);g.stroke();}
    // гране душника
    g.strokeStyle='rgba(240,150,150,.22)';g.lineWidth=12;g.lineCap='round';
    g.beginPath();g.moveTo(180,-10);g.lineTo(180,90);g.quadraticCurveTo(170,170,70,210);g.moveTo(180,90);g.quadraticCurveTo(190,170,290,210);g.moveTo(110,196);g.quadraticCurveTo(80,270,40,330);g.moveTo(250,196);g.quadraticCurveTo(280,270,320,330);g.stroke();
    g.fillStyle='#9cc3de';g.fillRect(0,0,3,H);g.fillRect(W-3,0,3,H);
    // подови: меко ткиво; на тракама је слуз
    N.podovi.forEach(function(f){
      if(f.camac)return;
      var a=f.x1<=0?-8:f.x1,b=f.x2>=W?W+8:f.x2;
      if(f.y>=N.dno){g.fillStyle='#f3b3b8';g.fillRect(0,f.y,W,H-f.y);g.strokeStyle='#8a4756';g.lineWidth=2;g.beginPath();g.moveTo(0,f.y+1);g.lineTo(W,f.y+1);g.stroke();return;}
      g.fillStyle=f.traka?'#bfe6c8':'#f7c3c6';g.strokeStyle=f.traka?'#2f6b4f':'#8a4756';g.lineWidth=1.6;zaobljen(g,a,f.y,b-a,10,5);g.fill();g.stroke();
      if(!f.traka){g.strokeStyle='rgba(255,255,255,.8)';g.lineWidth=1.5;g.beginPath();g.moveTo(Math.max(a,0)+5,f.y+3);g.lineTo(Math.min(b,W)-5,f.y+3);g.stroke();}
    });
    // отвори кроз које улази прашина
    N.izvori.forEach(function(z){g.fillStyle='#5d4d57';g.beginPath();g.ellipse(z.x,z.y+1.5,10,3,0,0,7);g.fill();});
  };
  POZADINE.stanica=function(g){
    var gr=g.createLinearGradient(0,0,0,H);gr.addColorStop(0,'#fff5d4');gr.addColorStop(1,'#f6dfae');
    g.fillStyle=gr;g.fillRect(0,0,W,H);
    // хала станице: лукови и прозори
    for(var r=0;r<5;r++)for(var k=0;k<4;k++){var x=28+k*90+(r%2)*14,y=404-r*72;
      g.fillStyle='rgba(150,205,235,.5)';g.strokeStyle='rgba(150,100,50,.4)';g.lineWidth=2;
      g.beginPath();g.moveTo(x,y+30);g.lineTo(x,y+10);g.quadraticCurveTo(x+13,y-8,x+26,y+10);g.lineTo(x+26,y+30);g.closePath();g.fill();g.stroke();
      g.beginPath();g.moveTo(x+13,y+1);g.lineTo(x+13,y+30);g.stroke();}
    g.fillStyle='rgba(176,112,64,.14)';for(y=20;y<H;y+=18)for(x=(y/18%2)*12;x<W;x+=24)g.fillRect(x,y,10,5);
    g.fillStyle='#b8703f';g.fillRect(0,0,4,H);g.fillRect(W-4,0,4,H);
    // Брза пруга: жица на свакој висини, преко целе хале
    N.d.roj.sine.forEach(function(y){
      g.strokeStyle='#5c6b8a';g.lineWidth=1.6;g.beginPath();g.moveTo(0,y-.4);g.lineTo(W,y-.4);g.stroke();
      [0,W].forEach(function(x){g.fillStyle='#2a2f52';g.beginPath();g.ellipse(x,y-8,7,10,0,0,7);g.fill();g.strokeStyle='#b8703f';g.lineWidth=2;g.beginPath();g.ellipse(x,y-8,7.6,10.6,0,0,7);g.stroke();});});
    // перони
    N.podovi.forEach(function(f){
      if(f.kad)return;
      var a=f.x1<=0?-8:f.x1,b=f.x2>=W?W+8:f.x2;
      if(f.y>=N.dno){g.fillStyle='#cfc6b4';g.fillRect(0,f.y,W,H-f.y);g.fillStyle='#b9ae99';for(var x=0;x<W;x+=30)g.fillRect(x,f.y+12,1.5,20);
        g.strokeStyle='#5a5040';g.lineWidth=2;g.beginPath();g.moveTo(0,f.y+1);g.lineTo(W,f.y+1);g.stroke();return;}
      g.fillStyle='#d9d1c0';g.strokeStyle='#5a5040';g.lineWidth=1.6;zaobljen(g,a,f.y,b-a,10,2.5);g.fill();g.stroke();
      g.fillStyle='#ffcc33';g.fillRect(Math.max(a,0)+2,f.y+1.2,Math.min(b,W)-Math.max(a,0)-4,2);
      g.strokeStyle='rgba(90,80,64,.35)';g.lineWidth=1;for(x=Math.max(a,0)+16;x<Math.min(b,W)-4;x+=18){g.beginPath();g.moveTo(x,f.y+4);g.lineTo(x,f.y+9.4);g.stroke();}
    });
  };
  POZADINE.mlin=function(g){
    var gr=g.createLinearGradient(0,0,0,H);gr.addColorStop(0,'#fff0dc');gr.addColorStop(1,'#fbd3ae');
    g.fillStyle=gr;g.fillRect(0,0,W,H);
    // набори желуца
    g.lineCap='round';g.strokeStyle='rgba(236,140,96,.2)';g.lineWidth=18;
    [[-20,120,90,60,200,150,380,90],[-20,270,120,330,230,220,380,290],[-20,420,140,370,250,460,380,400]].forEach(function(k){g.beginPath();g.moveTo(k[0],k[1]);g.bezierCurveTo(k[2],k[3],k[4],k[5],k[6],k[7]);g.stroke();});
    // млинско коло у позадини
    g.save();g.translate(292,58);g.strokeStyle='rgba(150,92,40,.4)';g.fillStyle='rgba(255,236,200,.55)';g.lineWidth=3;
    krug2(g,0,0,34);g.fill();g.stroke();krug2(g,0,0,7);g.stroke();
    for(var i=0;i<8;i++){var a=i*Math.PI/4+.2;g.beginPath();g.moveTo(Math.cos(a)*7,Math.sin(a)*7);g.lineTo(Math.cos(a)*34,Math.sin(a)*34);g.stroke();
      g.save();g.rotate(a);g.fillStyle='rgba(150,92,40,.4)';g.fillRect(31,-6,9,12);g.restore();}
    g.restore();
    g.fillStyle='#e9a070';g.fillRect(0,0,4,H);g.fillRect(W-4,0,4,H);
    // цеви из којих испадају мрве и одводи на другом крају реда
    N.izvori.forEach(function(z){
      [0,W].forEach(function(x){var izv=(z.smer>0)===(x===0);
        g.fillStyle=izv?'#5a3210':'#8a5a3a';g.beginPath();g.ellipse(x,z.y-9,izv?9:7,izv?11:9,0,0,7);g.fill();
        g.strokeStyle='#f6c79c';g.lineWidth=2.2;g.beginPath();g.ellipse(x,z.y-9,izv?10:8,izv?12:10,0,0,7);g.stroke();});});
    // чврсти подови: зид желуца
    N.podovi.forEach(function(f){
      if(f.krh)return;
      var a=f.x1<=0?-8:f.x1,b=f.x2>=W?W+8:f.x2;
      if(f.y>=N.dno){g.fillStyle='#f0a47c';g.fillRect(0,f.y,W,H-f.y);g.fillStyle='#e58f66';for(var x=12;x<W;x+=26){g.beginPath();g.ellipse(x,f.y+15+(x%3)*3,6,3,0,0,7);g.fill();}
        g.strokeStyle='#7a3d1a';g.lineWidth=2;g.beginPath();g.moveTo(0,f.y+1);g.lineTo(W,f.y+1);g.stroke();return;}
      g.fillStyle='#f4a97c';g.strokeStyle='#7a3d1a';g.lineWidth=1.6;zaobljen(g,a,f.y,b-a,10,4);g.fill();g.stroke();
      g.strokeStyle='rgba(255,236,214,.9)';g.lineWidth=1.6;g.beginPath();g.moveTo(Math.max(a,0)+5,f.y+3);g.lineTo(Math.min(b,W)-5,f.y+3);g.stroke();
    });
  };
  // Слика у раму на зиду Горњег града: по једно сећање са сваког нивоа.
  function ram(g,x,y,i){
    var pod=['#f2d5a3','#fbcdbd','#fbd3ae','#c9eee2','#dcc5ea','#cfe6f7','#bfe0e2','#ffdcb6','#2b2a5a','#f6dfae'][i];
    g.save();g.translate(x,y);g.rotate((i%3-1)*.04);
    g.strokeStyle='rgba(90,58,28,.5)';g.lineWidth=1;g.beginPath();g.moveTo(-6,-11);g.lineTo(0,-16);g.lineTo(6,-11);g.stroke();
    g.fillStyle='#a8743c';g.strokeStyle='#5a3a1c';g.lineWidth=1.3;zaobljen(g,-14,-11,28,22,2.5);g.fill();g.stroke();
    g.fillStyle=pod;g.fillRect(-11,-8,22,16);
    g.lineJoin=g.lineCap='round';
    if(i===0){g.strokeStyle='#fffaf0';g.lineWidth=3.4;g.beginPath();g.moveTo(-6,3);g.lineTo(6,-3);g.stroke();g.fillStyle='#fffaf0';[[-7,2],[-6,5],[6,-5],[7,-2]].forEach(function(k){krug2(g,k[0],k[1],2);g.fill();});}
    else if(i===1){['#c8283c','#f2b400','#2d63c8'].forEach(function(b,j){g.fillStyle=b;krug2(g,-6+j*6,1-(j%2)*3,3.2);g.fill();});}
    else if(i===2){g.fillStyle='#e8c07a';g.strokeStyle='#7a4a1c';g.lineWidth=1;zaobljen(g,-7,-4,14,8,2);g.fill();g.stroke();}
    else if(i===3){g.fillStyle='#58aef0';g.beginPath();g.moveTo(0,-6);g.quadraticCurveTo(6,2,0,5);g.quadraticCurveTo(-6,2,0,-6);g.fill();}
    else if(i===4){g.fillStyle='#e23d4f';srce(g,0,0,5);g.fill();}
    else if(i===5){g.fillStyle='rgba(255,255,255,.7)';g.strokeStyle='#3f8fbd';g.lineWidth=1.1;krug2(g,0,0,5.5);g.fill();g.stroke();}
    else if(i===6){g.fillStyle='#ff8a1f';zvezda(g,0,0,6,0);g.fill();}
    else if(i===7){g.fillStyle='#ff7a1a';g.beginPath();g.moveTo(-4,5);g.quadraticCurveTo(-6,-1,0,-7);g.quadraticCurveTo(6,-1,4,5);g.closePath();g.fill();}
    else if(i===8){g.fillStyle='#4d8fd6';krug2(g,0,0,5.5);g.fill();g.fillStyle='#0b0d26';krug2(g,0,0,2.6);g.fill();}
    else{g.fillStyle='#ffd34d';g.beginPath();g.arc(0,0,5.5,-Math.PI/2,Math.PI/2);g.fill();g.fillStyle='#3b4bb0';g.beginPath();g.arc(0,0,5.5,Math.PI/2,Math.PI*1.5);g.fill();}
    g.restore();
  }
  POZADINE.gornji=function(g){
    var gr=g.createLinearGradient(0,0,0,H);gr.addColorStop(0,'#f1f2ff');gr.addColorStop(1,'#d9def8');
    g.fillStyle=gr;g.fillRect(0,0,W,H);
    // вијуге мозга у позадини
    g.lineCap='round';g.strokeStyle='rgba(236,150,170,.2)';g.lineWidth=14;
    [[-20,60,80,10,150,110,240,50,330,0,380,70],[-20,200,60,150,160,250,250,190,320,150,380,220],[-20,350,90,300,170,400,260,330,330,290,380,360]].forEach(function(k){
      g.beginPath();g.moveTo(k[0],k[1]);g.bezierCurveTo(k[2],k[3],k[4],k[5],k[6],k[7]);g.quadraticCurveTo(k[8],k[9],k[10],k[11]);g.stroke();});
    // слике на зиду: сећања са пута
    [[84,412],[200,412],[250,340],[120,338],[70,268],[212,268],[282,196],[150,196],[150,44],[236,44]].forEach(function(k,i){ram(g,k[0],k[1],i);});
    g.fillStyle='#9aa3d8';g.fillRect(0,0,4,H);g.fillRect(W-4,0,4,H);
    // тунели Брзе пруге, цев за каменчиће и отвор за перле
    N.d.roj.sine.forEach(function(y){[0,W].forEach(function(x){
      g.fillStyle='#24304d';g.beginPath();g.moveTo(x-11,y);g.lineTo(x-11,y-14);g.quadraticCurveTo(x,y-26,x+11,y-14);g.lineTo(x+11,y);g.closePath();g.fill();
      g.strokeStyle='#9aa3d8';g.lineWidth=2.4;g.beginPath();g.moveTo(x-12,y);g.lineTo(x-12,y-14);g.quadraticCurveTo(x,y-27,x+12,y-14);g.lineTo(x+12,y);g.stroke();});});
    N.izvori.forEach(function(z){var x=z.smer>0?0:W;
      g.fillStyle='#3d2f55';g.beginPath();g.ellipse(x,z.y-10,9,12,0,0,7);g.fill();g.strokeStyle='#c8cdf0';g.lineWidth=2.2;g.beginPath();g.ellipse(x,z.y-10,10,13,0,0,7);g.stroke();});
    // полице
    N.podovi.forEach(function(f){
      if(f.krh)return;
      var a=f.x1<=0?-8:f.x1,b=f.x2>=W?W+8:f.x2,x;
      if(f.y>=N.dno){g.fillStyle='#b98a5a';g.fillRect(0,f.y,W,H-f.y);g.strokeStyle='rgba(90,58,28,.3)';g.lineWidth=1;for(x=0;x<W;x+=40){g.beginPath();g.moveTo(x,f.y+2);g.lineTo(x,H);g.stroke();}
        g.strokeStyle='#5a3a1c';g.lineWidth=2;g.beginPath();g.moveTo(0,f.y+1);g.lineTo(W,f.y+1);g.stroke();return;}
      g.fillStyle='#a8743c';for(x=Math.max(a,0)+18;x<Math.min(b,W)-8;x+=64){g.beginPath();g.moveTo(x-5,f.y+9);g.lineTo(x+5,f.y+9);g.lineTo(x,f.y+17);g.closePath();g.fill();}
      g.fillStyle='#d2a066';g.strokeStyle='#5a3a1c';g.lineWidth=1.6;zaobljen(g,a,f.y,b-a,10,2.5);g.fill();g.stroke();
      g.strokeStyle='rgba(90,58,28,.3)';g.lineWidth=1;g.beginPath();g.moveTo(Math.max(a,0)+6,f.y+6.4);g.lineTo(Math.min(b,W)-6,f.y+6.4);g.stroke();
      g.strokeStyle='rgba(255,240,214,.9)';g.lineWidth=1.5;g.beginPath();g.moveTo(Math.max(a,0)+5,f.y+2.6);g.lineTo(Math.min(b,W)-5,f.y+2.6);g.stroke();
    });
  };
  POZADINE.leptir=function(g){
    var gr=g.createLinearGradient(0,0,0,H);gr.addColorStop(0,'#fff4e4');gr.addColorStop(1,'#ffdcb6');
    g.fillStyle=gr;g.fillRect(0,0,W,H);
    // лептир у позадини: два крила и труп
    g.fillStyle='rgba(238,120,140,.18)';g.strokeStyle='rgba(200,80,110,.22)';g.lineWidth=3;
    [1,-1].forEach(function(s){g.beginPath();g.moveTo(180+s*14,250);g.bezierCurveTo(180+s*60,70,180+s*210,110,180+s*150,250);g.bezierCurveTo(180+s*200,400,180+s*60,420,180+s*14,250);g.closePath();g.fill();g.stroke();});
    g.fillStyle='rgba(200,80,110,.2)';zaobljen(g,170,120,20,270,10);g.fill();
    // цигле куле
    g.fillStyle='rgba(190,96,60,.13)';for(var y=14;y<H;y+=16)for(var x=(y/16%2)*13-4;x<W;x+=26)g.fillRect(x,y,11,5);
    g.fillStyle='#c97a52';g.fillRect(0,0,4,H);g.fillRect(W-4,0,4,H);
    // пећ на врху: лук са двоја врата
    g.fillStyle='#7d3f2a';g.strokeStyle='#3d1a10';g.lineWidth=1.6;
    g.beginPath();g.moveTo(126,96);g.lineTo(126,64);g.quadraticCurveTo(180,22,234,64);g.lineTo(234,96);g.closePath();g.fill();g.stroke();
    g.fillStyle='#a85a3c';for(y=58;y<94;y+=10)for(x=130+(y%20?6:0);x<226;x+=14){zaobljen(g,x,y,11,7,1.5);g.fill();}
    N.izvori.forEach(function(z){g.fillStyle='#2a0f08';g.strokeStyle='#3d1a10';g.lineWidth=1.4;g.beginPath();g.moveTo(z.x-10,96);g.lineTo(z.x-10,80);g.quadraticCurveTo(z.x,66,z.x+10,80);g.lineTo(z.x+10,96);g.closePath();g.fill();g.stroke();});
    N.podovi.forEach(function(f){
      var a=f.x1<=0?-8:f.x1,b=f.x2>=W?W+8:f.x2;
      if(f.y>=N.dno){g.fillStyle='#d9a078';g.fillRect(0,f.y,W,H-f.y);g.fillStyle='#c98c66';for(var x=0;x<W;x+=28)g.fillRect(x,f.y+12,1.6,20);
        g.strokeStyle='#5a2414';g.lineWidth=2;g.beginPath();g.moveTo(0,f.y+1);g.lineTo(W,f.y+1);g.stroke();return;}
      g.fillStyle='#d77a54';g.strokeStyle='#5a2414';g.lineWidth=1.6;zaobljen(g,a,f.y,b-a,10,3);g.fill();g.stroke();
      g.strokeStyle='rgba(90,36,20,.35)';g.lineWidth=1;for(x=Math.max(a,0)+13;x<Math.min(b,W)-4;x+=13){g.beginPath();g.moveTo(x,f.y+3.6);g.lineTo(x,f.y+9.4);g.stroke();}
      g.strokeStyle='rgba(255,226,200,.9)';g.lineWidth=1.5;g.beginPath();g.moveTo(Math.max(a,0)+5,f.y+2.6);g.lineTo(Math.min(b,W)-5,f.y+2.6);g.stroke();
    });
  };
  POZADINE.ostrvca=function(g){
    var gr=g.createLinearGradient(0,0,0,H);gr.addColorStop(0,'#e4f8fb');gr.addColorStop(1,'#b5e3ec');
    g.fillStyle=gr;g.fillRect(0,0,W,H);
    // море са таласима и острвцима у даљини
    g.strokeStyle='rgba(255,255,255,.7)';g.lineWidth=1.6;g.lineCap='round';
    for(var i=0;i<26;i++){var x=(i*83)%350+4,y=(i*47)%440+20;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+5,y-4,x+10,y);g.quadraticCurveTo(x+15,y+4,x+20,y);g.stroke();}
    [[70,410,34],[300,340,26],[110,268,30],[290,196,24],[300,60,30]].forEach(function(o){
      g.fillStyle='rgba(246,214,150,.75)';g.beginPath();g.ellipse(o[0],o[1],o[2],o[2]*.36,0,0,7);g.fill();
      g.fillStyle='rgba(120,190,120,.75)';g.beginPath();g.ellipse(o[0],o[1]-o[2]*.2,o[2]*.62,o[2]*.3,0,Math.PI,0);g.fill();});
    g.fillStyle='#7cc4d2';g.fillRect(0,0,4,H);g.fillRect(W-4,0,4,H);
    N.izvori.forEach(function(z){var x=z.smer>0?0:W;
      g.fillStyle='#2c5a6a';g.beginPath();g.ellipse(x,z.y-9,9,11,0,0,7);g.fill();g.strokeStyle='#e9f7fa';g.lineWidth=2.2;g.beginPath();g.ellipse(x,z.y-9,10,12,0,0,7);g.stroke();});
    // подови: дрвени молови
    N.podovi.forEach(function(f){
      var a=f.x1<=0?-8:f.x1,b=f.x2>=W?W+8:f.x2,x;
      if(f.y>=N.dno){g.fillStyle='#f0d9a0';g.fillRect(0,f.y,W,H-f.y);g.fillStyle='#e2c47e';for(x=14;x<W;x+=31){krug2(g,x,f.y+13+(x%3)*4,2);g.fill();}
        g.strokeStyle='#7a5a2a';g.lineWidth=2;g.beginPath();g.moveTo(0,f.y+1);g.lineTo(W,f.y+1);g.stroke();return;}
      g.strokeStyle='#8a6a3a';g.lineWidth=3;for(x=Math.max(a,0)+12;x<Math.min(b,W)-6;x+=46){g.beginPath();g.moveTo(x,f.y+9);g.lineTo(x,f.y+20);g.stroke();}
      g.fillStyle='#d9ad6c';g.strokeStyle='#6b4a22';g.lineWidth=1.6;zaobljen(g,a,f.y,b-a,10,2.5);g.fill();g.stroke();
      g.strokeStyle='rgba(107,74,34,.4)';g.lineWidth=1;for(x=Math.max(a,0)+15;x<Math.min(b,W)-4;x+=15){g.beginPath();g.moveTo(x,f.y+1.5);g.lineTo(x,f.y+8.5);g.stroke();}
      g.strokeStyle='rgba(255,240,210,.9)';g.lineWidth=1.4;g.beginPath();g.moveTo(Math.max(a,0)+5,f.y+2.4);g.lineTo(Math.min(b,W)-5,f.y+2.4);g.stroke();
    });
  };
  POZADINE.straza=function(g){
    var gr=g.createLinearGradient(0,0,0,H);gr.addColorStop(0,'#f3f5ff');gr.addColorStop(1,'#dfe4f7');
    g.fillStyle=gr;g.fillRect(0,0,W,H);
    // зид Стражарнице: камени блокови и штитови
    g.fillStyle='rgba(120,134,190,.12)';for(var y=10;y<H;y+=20)for(var x=(y/20%2)*17-6;x<W;x+=34)zaobljen(g,x,y,30,16,3),g.fill();
    [[60,412],[300,340],[40,268],[320,196],[110,60]].forEach(function(k,i){
      g.fillStyle=['rgba(224,69,90,.3)','rgba(63,122,224,.3)','rgba(242,180,0,.34)'][i%3];g.strokeStyle='rgba(60,70,110,.35)';g.lineWidth=1.6;
      g.beginPath();g.moveTo(k[0]-12,k[1]-14);g.lineTo(k[0]+12,k[1]-14);g.lineTo(k[0]+12,k[1]);g.quadraticCurveTo(k[0]+10,k[1]+12,k[0],k[1]+16);g.quadraticCurveTo(k[0]-10,k[1]+12,k[0]-12,k[1]);g.closePath();g.fill();g.stroke();
      g.fillStyle='rgba(255,255,255,.7)';zvezda(g,k[0],k[1]-1,6,Math.PI/4);g.fill();});
    g.fillStyle='#a9b3d9';g.fillRect(0,0,4,H);g.fillRect(W-4,0,4,H);
    N.izvori.forEach(function(z){ // пукотина кроз коју улазе уљези
      g.fillStyle='#2f3350';g.beginPath();g.moveTo(z.x-9,z.y);g.lineTo(z.x-6,z.y-15);g.lineTo(z.x-1,z.y-9);g.lineTo(z.x+3,z.y-20);g.lineTo(z.x+9,z.y-8);g.lineTo(z.x+10,z.y);g.closePath();g.fill();});
    N.podovi.forEach(function(f){
      var a=f.x1<=0?-8:f.x1,b=f.x2>=W?W+8:f.x2,x;
      if(f.y>=N.dno){g.fillStyle='#c3cae6';g.fillRect(0,f.y,W,H-f.y);g.strokeStyle='rgba(60,70,110,.25)';g.lineWidth=1;for(x=0;x<W;x+=36){g.beginPath();g.moveTo(x,f.y+2);g.lineTo(x,H);g.stroke();}
        g.strokeStyle='#3a4166';g.lineWidth=2;g.beginPath();g.moveTo(0,f.y+1);g.lineTo(W,f.y+1);g.stroke();return;}
      g.fillStyle='#d5dbf0';g.strokeStyle='#3a4166';g.lineWidth=1.6;zaobljen(g,a,f.y,b-a,10,3);g.fill();g.stroke();
      g.strokeStyle='rgba(58,65,102,.3)';g.lineWidth=1;for(x=Math.max(a,0)+17;x<Math.min(b,W)-4;x+=17){g.beginPath();g.moveTo(x,f.y+3.4);g.lineTo(x,f.y+9.4);g.stroke();}
      g.strokeStyle='rgba(255,255,255,.95)';g.lineWidth=1.5;g.beginPath();g.moveTo(Math.max(a,0)+5,f.y+2.6);g.lineTo(Math.min(b,W)-5,f.y+2.6);g.stroke();
    });
  };
  POZADINE.magacini=function(g){
    var gr=g.createLinearGradient(0,0,0,H);gr.addColorStop(0,'#fffbe6');gr.addColorStop(1,'#ffeeb8');
    g.fillStyle=gr;g.fillRect(0,0,W,H);
    // масне ћелије: велики жути мехури са сјајем
    for(var i=0;i<30;i++){var x=(i*113)%380-10,y=(i*71)%470+5,r=16+(i*17)%18;
      g.fillStyle='rgba(255,214,90,'+(.2+(i%3)*.07)+')';g.strokeStyle='rgba(214,160,30,.3)';g.lineWidth=1.4;krug2(g,x,y,r);g.fill();g.stroke();
      g.strokeStyle='rgba(255,255,255,.85)';g.lineWidth=2;g.lineCap='round';g.beginPath();g.arc(x,y,r*.68,3.5,4.4);g.stroke();}
    g.fillStyle='#e9c35a';g.fillRect(0,0,4,H);g.fillRect(W-4,0,4,H);
    N.izvori.forEach(function(z){g.fillStyle='#7a5a10';g.beginPath();g.ellipse(z.x,z.y+1.5,10,3,0,0,7);g.fill();});
    // подови: глатки и сјајни, са масним одсјајем
    N.podovi.forEach(function(f){
      var a=f.x1<=0?-8:f.x1,b=f.x2>=W?W+8:f.x2,x;
      if(f.y>=N.dno){g.fillStyle='#f6d874';g.fillRect(0,f.y,W,H-f.y);g.strokeStyle='#8a6410';g.lineWidth=2;g.beginPath();g.moveTo(0,f.y+1);g.lineTo(W,f.y+1);g.stroke();
        g.strokeStyle='rgba(255,255,255,.7)';g.lineWidth=2;g.lineCap='round';for(x=20;x<W;x+=58){g.beginPath();g.moveTo(x,f.y+5);g.lineTo(x+22,f.y+5);g.stroke();}return;}
      g.fillStyle='#ffe38a';g.strokeStyle='#8a6410';g.lineWidth=1.6;zaobljen(g,a,f.y,b-a,10,5);g.fill();g.stroke();
      g.strokeStyle='rgba(255,255,255,.95)';g.lineWidth=2;g.lineCap='round';for(x=Math.max(a,0)+10;x<Math.min(b,W)-24;x+=44){g.beginPath();g.moveTo(x,f.y+3);g.lineTo(x+18,f.y+3);g.stroke();}
      g.fillStyle='#ffd34d';g.strokeStyle='#8a6410';g.lineWidth=1.1;for(x=Math.max(a,0)+26;x<Math.min(b,W)-10;x+=58){g.beginPath();g.moveTo(x-3,f.y+10);g.quadraticCurveTo(x,f.y+18,x+3,f.y+10);g.closePath();g.fill();g.stroke();}
    });
  };
  POZADINE.nos=function(g){
    var gr=g.createLinearGradient(0,0,0,H);gr.addColorStop(0,'#eaf6ff');gr.addColorStop(1,'#ffe3dc');
    g.fillStyle=gr;g.fillRect(0,0,W,H);
    // зидови носа: меки, ружичасти, са длачицама које хватају прашину
    g.fillStyle='#f3a79a';
    g.beginPath();g.moveTo(0,0);for(var y=0;y<=H;y+=60)g.quadraticCurveTo(22,y+30,6,y+60);g.lineTo(0,H);g.closePath();g.fill();
    g.beginPath();g.moveTo(W,0);for(y=0;y<=H;y+=60)g.quadraticCurveTo(W-22,y+30,W-6,y+60);g.lineTo(W,H);g.closePath();g.fill();
    g.strokeStyle='rgba(110,60,50,.55)';g.lineWidth=1.3;g.lineCap='round';
    for(y=24;y<H-40;y+=34){g.beginPath();g.moveTo(10,y);g.quadraticCurveTo(26,y-4,36,y+8);g.moveTo(8,y+12);g.quadraticCurveTo(22,y+12,30,y+22);
      g.moveTo(W-10,y+6);g.quadraticCurveTo(W-26,y+2,W-36,y+14);g.moveTo(W-8,y+18);g.quadraticCurveTo(W-22,y+18,W-30,y+28);g.stroke();}
    N.izvori.forEach(function(z){g.fillStyle='#6b4a44';g.beginPath();g.ellipse(z.x,z.y+1.5,10,3,0,0,7);g.fill();});
    N.podovi.forEach(function(f){
      var a=f.x1<=0?-8:f.x1,b=f.x2>=W?W+8:f.x2;
      if(f.y>=N.dno){g.fillStyle='#f3b4a8';g.fillRect(0,f.y,W,H-f.y);g.strokeStyle='#7a3a2e';g.lineWidth=2;g.beginPath();g.moveTo(0,f.y+1);g.lineTo(W,f.y+1);g.stroke();return;}
      g.fillStyle='#f8c4b8';g.strokeStyle='#7a3a2e';g.lineWidth=1.6;zaobljen(g,a,f.y,b-a,10,5);g.fill();g.stroke();
      g.strokeStyle='rgba(255,255,255,.85)';g.lineWidth=1.5;g.beginPath();g.moveTo(a+6,f.y+3);g.lineTo(b-6,f.y+3);g.stroke();
    });
  };
  POZADINE.radionica=function(g){
    var gr=g.createLinearGradient(0,0,0,H);gr.addColorStop(0,'#fdeee6');gr.addColorStop(1,'#f3cfc0');
    g.fillStyle=gr;g.fillRect(0,0,W,H);
    // остава: полице са теглама у позадини
    for(var r=0;r<5;r++){var y=404-r*72;
      g.strokeStyle='rgba(150,70,50,.22)';g.lineWidth=3;g.beginPath();g.moveTo(10,y+22);g.lineTo(W-10,y+22);g.stroke();
      for(var x=22+(r%2)*16;x<W-20;x+=32){if((x+r*7)%5===0)continue;
        g.fillStyle='rgba(255,255,255,.4)';g.strokeStyle='rgba(150,70,50,.28)';g.lineWidth=1.2;zaobljen(g,x-6,y+6,12,15,3);g.fill();g.stroke();
        g.fillStyle='rgba(200,40,60,.28)';g.fillRect(x-5,y+3,10,3.4);}}
    g.fillStyle='#c0705a';g.fillRect(0,0,4,H);g.fillRect(W-4,0,4,H);
    N.izvori.forEach(function(z){var x=z.smer>0?0:W;
      [x,W-x].forEach(function(xx,j){g.fillStyle=j?'#8a4a3a':'#5a2418';g.beginPath();g.ellipse(xx,z.y-9,j?7:9,j?9:11,0,0,7);g.fill();g.strokeStyle='#f6cdbd';g.lineWidth=2.2;g.beginPath();g.ellipse(xx,z.y-9,j?8:10,j?10:12,0,0,7);g.stroke();});});
    N.podovi.forEach(function(f){
      var a=f.x1<=0?-8:f.x1,b=f.x2>=W?W+8:f.x2,x;
      if(f.y>=N.dno){g.fillStyle='#c9735c';g.fillRect(0,f.y,W,H-f.y);g.strokeStyle='rgba(90,36,24,.3)';g.lineWidth=1;for(x=0;x<W;x+=34){g.beginPath();g.moveTo(x,f.y+2);g.lineTo(x,H);g.stroke();}
        g.strokeStyle='#5a2418';g.lineWidth=2;g.beginPath();g.moveTo(0,f.y+1);g.lineTo(W,f.y+1);g.stroke();return;}
      g.fillStyle='#d98068';g.strokeStyle='#5a2418';g.lineWidth=1.6;zaobljen(g,a,f.y,b-a,10,3.5);g.fill();g.stroke();
      g.strokeStyle='rgba(90,36,24,.3)';g.lineWidth=1;for(x=Math.max(a,0)+16;x<Math.min(b,W)-4;x+=16){g.beginPath();g.moveTo(x,f.y+3.4);g.lineTo(x,f.y+9.4);g.stroke();}
      g.strokeStyle='rgba(255,226,214,.9)';g.lineWidth=1.5;g.beginPath();g.moveTo(Math.max(a,0)+5,f.y+2.6);g.lineTo(Math.min(b,W)-5,f.y+2.6);g.stroke();
    });
  };
  POZADINE.posta=function(g){
    var gr=g.createLinearGradient(0,0,0,H);gr.addColorStop(0,'#fdf4e0');gr.addColorStop(1,'#f0dcb6');
    g.fillStyle=gr;g.fillRect(0,0,W,H);
    // прегратци за писма
    for(var y=26;y<N.dno-24;y+=24)for(var x=18+((y-26)/24%2)*12;x<W-30;x+=24){
      g.strokeStyle='rgba(150,100,50,.16)';g.lineWidth=1.3;g.strokeRect(x,y,18,14);
      if((x*7+y*3)%5<2){g.fillStyle='rgba(255,255,255,.6)';g.fillRect(x+3,y+4,12,8);g.strokeStyle='rgba(200,60,60,.25)';g.lineWidth=1;g.beginPath();g.moveTo(x+3,y+4);g.lineTo(x+9,y+9);g.lineTo(x+15,y+4);g.stroke();}}
    g.fillStyle='#b98450';g.fillRect(0,0,4,H);g.fillRect(W-4,0,4,H);
    // цеви иза подова
    var put=function(c){g.beginPath();g.moveTo(c.x1,c.y1-16);g.bezierCurveTo(c.x1,c.y1-68,c.x2,c.y2-68,c.x2,c.y2-16);g.stroke();};
    g.lineCap='round';
    N.cevi.forEach(function(c){g.strokeStyle='#4a3520';g.lineWidth=9;put(c);});
    N.cevi.forEach(function(c){g.strokeStyle=CEVB[c.b];g.lineWidth=6.4;put(c);g.strokeStyle='rgba(255,255,255,.4)';g.lineWidth=1.6;put(c);});
    N.podovi.forEach(function(f){
      var a=f.x1<=0?-8:f.x1,b=f.x2>=W?W+8:f.x2,x;
      if(f.y>=N.dno){g.fillStyle='#b98450';g.fillRect(0,f.y,W,H-f.y);g.strokeStyle='rgba(90,52,20,.3)';g.lineWidth=1;for(x=0;x<W;x+=40){g.beginPath();g.moveTo(x,f.y+2);g.lineTo(x+14,H);g.stroke();}
        g.strokeStyle='#5a3414';g.lineWidth=2;g.beginPath();g.moveTo(0,f.y+1);g.lineTo(W,f.y+1);g.stroke();return;}
      g.fillStyle='#d9a567';g.strokeStyle='#5a3414';g.lineWidth=1.6;zaobljen(g,a,f.y,b-a,10,3);g.fill();g.stroke();
      g.strokeStyle='rgba(255,240,214,.85)';g.lineWidth=1.5;g.beginPath();g.moveTo(Math.max(a,0)+5,f.y+2.8);g.lineTo(Math.min(b,W)-5,f.y+2.8);g.stroke();
      g.strokeStyle='rgba(90,52,20,.35)';g.lineWidth=1;g.beginPath();g.moveTo(Math.max(a,0)+5,f.y+6.6);g.lineTo(Math.min(b,W)-5,f.y+6.6);g.stroke();
    });
    // отвори цеви
    N.cevi.forEach(function(c){[[c.x1,c.y1],[c.x2,c.y2]].forEach(function(o){
      g.fillStyle=CEVB[c.b];g.strokeStyle='#3a2a18';g.lineWidth=1.5;zaobljen(g,o[0]-7.5,o[1]-15,15,15,1.5);g.fill();g.stroke();
      zaobljen(g,o[0]-10,o[1]-20,20,7,3);g.fill();g.stroke();
      g.fillStyle='#2a1c10';g.beginPath();g.ellipse(o[0],o[1]-17.4,7,1.9,0,0,7);g.fill();
      g.fillStyle='rgba(255,255,255,.4)';g.fillRect(o[0]-5.4,o[1]-12,2.2,10);});});
    // отвори из којих испадају пакети
    N.izvori.forEach(function(z){g.fillStyle='#3a2a18';zaobljen(g,z.x-8,z.y-17,16,17,3);g.fill();g.fillStyle='#8a6a48';zaobljen(g,z.x-10,z.y-20,20,5,2);g.fill();});
  };
  POZADINE.siska=function(g){
    var gr=g.createLinearGradient(0,0,0,H);gr.addColorStop(0,'#3b478f');gr.addColorStop(1,'#6b63b4');
    g.fillStyle=gr;g.fillRect(0,0,W,H);
    // ноћно небо кроз прозор куле: месец и звезде
    g.fillStyle='rgba(255,255,255,.75)';for(var i=0;i<26;i++){zvezda(g,(i*83)%340+10,(i*47)%400+12,1.2+(i%3)*.6,i);g.fill();}
    g.fillStyle='#fdf6d0';krug2(g,58,48,17);g.fill();g.fillStyle='#3d4992';krug2(g,66,43,15);g.fill();
    // љуске шишарке уз зидове
    for(var y=-6;y<H;y+=26)[0,W].forEach(function(x,j){var s=j?-1:1;
      g.fillStyle=(y/26)%2?'#2a2f68':'#343a7a';g.strokeStyle='#1a1e4c';g.lineWidth=1.2;
      g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+s*20,y+10,x+s*4,y+30);g.lineTo(x,y+30);g.closePath();g.fill();g.stroke();});
    N.podovi.forEach(function(f){
      var a=f.x1<=0?-8:f.x1,b=f.x2>=W?W+8:f.x2;
      if(f.y>=N.dno){g.fillStyle='#2d3270';g.fillRect(0,f.y,W,H-f.y);g.strokeStyle='#14173c';g.lineWidth=2;g.beginPath();g.moveTo(0,f.y+1);g.lineTo(W,f.y+1);g.stroke();
        g.fillStyle='rgba(255,255,255,.08)';for(var x=10;x<W;x+=38){krug2(g,x,f.y+13+(x%3)*3,2);g.fill();}return;}
      g.fillStyle='#8f98d8';g.strokeStyle='#14173c';g.lineWidth=1.6;zaobljen(g,a,f.y,b-a,10,4.5);g.fill();g.stroke();
      g.strokeStyle='rgba(255,255,255,.7)';g.lineWidth=1.5;g.beginPath();g.moveTo(Math.max(a,0)+5,f.y+3);g.lineTo(Math.min(b,W)-5,f.y+3);g.stroke();
    });
  };
  POZADINE.atelje=function(g){
    var gr=g.createLinearGradient(0,0,0,H);gr.addColorStop(0,'#fffaf0');gr.addColorStop(1,'#f4e8d2');
    g.fillStyle=gr;g.fillRect(0,0,W,H);
    // мрље боје по зиду
    [[60,70,26,0],[250,130,22,1],[110,205,24,2],[300,280,26,0],[70,340,22,1],[215,410,26,2],[190,40,16,2],[330,180,15,1],[30,250,14,0]].forEach(function(m,j){
      g.fillStyle=CB3[m[3]][0];g.globalAlpha=.16;krug2(g,m[0],m[1],m[2]);g.fill();krug2(g,m[0]+m[2]*.8,m[1]+m[2]*.5,m[2]*.4);g.fill();krug2(g,m[0]-m[2]*.7,m[1]-m[2]*.6,m[2]*.3);g.fill();g.globalAlpha=1;});
    // платна на штафелајима
    [[250,340],[70,268],[285,196],[250,56]].forEach(function(k,j){
      g.strokeStyle='rgba(120,84,48,.5)';g.lineWidth=2;g.beginPath();g.moveTo(k[0]-12,k[1]+38);g.lineTo(k[0],k[1]-4);g.lineTo(k[0]+12,k[1]+38);g.stroke();
      g.fillStyle='rgba(255,255,255,.85)';g.strokeStyle='rgba(120,84,48,.6)';g.lineWidth=1.4;g.fillRect(k[0]-15,k[1],30,24);g.strokeRect(k[0]-15,k[1],30,24);
      g.fillStyle=CB3[j%3][0];g.globalAlpha=.55;krug2(g,k[0]-4,k[1]+10,5);g.fill();g.fillStyle=CB3[(j+1)%3][0];krug2(g,k[0]+5,k[1]+14,4);g.fill();g.globalAlpha=1;});
    g.fillStyle='#c9a26e';g.fillRect(0,0,4,H);g.fillRect(W-4,0,4,H);
    N.podovi.forEach(function(f){
      if(f.boja!==undefined)return;
      var a=f.x1<=0?-8:f.x1,b=f.x2>=W?W+8:f.x2,x;
      if(f.y>=N.dno){g.fillStyle='#d2a56c';g.fillRect(0,f.y,W,H-f.y);g.strokeStyle='rgba(107,74,47,.3)';g.lineWidth=1;for(x=0;x<W;x+=30){g.beginPath();g.moveTo(x,f.y+2);g.lineTo(x,H);g.stroke();}
        g.strokeStyle='#6b4a2f';g.lineWidth=2;g.beginPath();g.moveTo(0,f.y+1);g.lineTo(W,f.y+1);g.stroke();return;}
      g.fillStyle='#e6c08a';g.strokeStyle='#6b4a2f';g.lineWidth=1.6;zaobljen(g,a,f.y,b-a,10,3);g.fill();g.stroke();
      g.strokeStyle='rgba(107,74,47,.3)';g.lineWidth=1;for(x=Math.max(a,0)+22;x<Math.min(b,W)-4;x+=22){g.beginPath();g.moveTo(x,f.y+1.5);g.lineTo(x,f.y+8.5);g.stroke();}
      g.strokeStyle='rgba(255,248,230,.9)';g.lineWidth=1.5;g.beginPath();g.moveTo(Math.max(a,0)+5,f.y+2.6);g.lineTo(Math.min(b,W)-5,f.y+2.6);g.stroke();
    });
    var z=N.izvori[0];if(z){g.fillStyle='#6b4a2f';zaobljen(g,-4,z.y-24,16,24,4);g.fill();g.fillStyle='#3a2414';zaobljen(g,-2,z.y-20,11,18,3);g.fill();}
  };
  POZADINE.kule=function(g){
    var gr=g.createLinearGradient(0,0,0,H);gr.addColorStop(0,'#bfe3ff');gr.addColorStop(.6,'#ffe9c4');gr.addColorStop(1,'#ffd3a0');
    g.fillStyle=gr;g.fillRect(0,0,W,H);
    // јутарње сунце између кула: Капетан Кортизол буди град
    g.fillStyle='rgba(255,214,102,.35)';krug2(g,180,300,58);g.fill();g.fillStyle='#ffd34d';krug2(g,180,300,34);g.fill();
    g.strokeStyle='rgba(255,196,60,.6)';g.lineWidth=3;g.lineCap='round';for(var i=0;i<12;i++){var u=i*Math.PI/6;g.beginPath();g.moveTo(180+Math.cos(u)*42,300+Math.sin(u)*42);g.lineTo(180+Math.cos(u)*54,300+Math.sin(u)*54);g.stroke();}
    // две куле од цигле
    [[0,160],[200,360]].forEach(function(k){
      g.fillStyle='#f3c46c';g.fillRect(k[0],118,k[1]-k[0],N.dno-118);
      g.strokeStyle='rgba(150,90,20,.22)';g.lineWidth=1;
      for(var y=130;y<N.dno;y+=14){g.beginPath();g.moveTo(k[0],y);g.lineTo(k[1],y);g.stroke();
        for(var x=k[0]+((y/14)%2?10:22);x<k[1];x+=24){g.beginPath();g.moveTo(x,y);g.lineTo(x,y+14);g.stroke();}}
      g.strokeStyle='#8a5a16';g.lineWidth=2;g.strokeRect(k[0]+(k[0]?0:-4),118,k[1]-k[0]+4,N.dno-118);});
    N.podovi.forEach(function(f){
      var a=f.x1<=0?-8:f.x1,b=f.x2>=W?W+8:f.x2;
      if(f.y>=N.dno){g.fillStyle='#c98a3c';g.fillRect(0,f.y,W,H-f.y);g.strokeStyle='#5b3a12';g.lineWidth=2;g.beginPath();g.moveTo(0,f.y+1);g.lineTo(W,f.y+1);g.stroke();
        g.fillStyle='rgba(91,58,18,.25)';for(var x=12;x<W;x+=42){krug2(g,x,f.y+13+(x%3)*3,2.2);g.fill();}return;}
      g.fillStyle=f.y<100?'#e8a94e':'#d9973f';g.strokeStyle='#5b3a12';g.lineWidth=1.6;zaobljen(g,a,f.y,b-a,10,3);g.fill();g.stroke();
      g.strokeStyle='rgba(255,240,205,.85)';g.lineWidth=1.5;g.beginPath();g.moveTo(Math.max(a,0)+5,f.y+2.8);g.lineTo(Math.min(b,W)-5,f.y+2.8);g.stroke();
    });
    N.izvori.forEach(function(z){g.fillStyle='#5b3a12';zaobljen(g,z.x-8,z.y-18,16,18,3);g.fill();g.fillStyle='#2e1c08';zaobljen(g,z.x-5.5,z.y-15,11,15,2);g.fill();});
  };
  POZADINE.strazarnica=function(g){ // исти зид као код Страже, у топлијем светлу
    POZADINE.straza(g);
    g.fillStyle='rgba(255,214,150,.2)';g.fillRect(0,0,W,H);
  };
  POZADINE.zvonca=function(g){ // исти Перон, али осветљен: овде раде Чепићи, којима треба светло
    POZADINE.peron(g);
    g.fillStyle='rgba(255,250,215,.28)';g.fillRect(0,0,W,H);
  };
  POZADINE.gradiliste=function(g){ // исте Скеле, са заставицама градилишта
    POZADINE.skele(g);
    N.podovi.forEach(function(f,j){if(f.y>=N.dno)return;
      var x=f.x1<=0?f.x2-14:f.x1+14;g.strokeStyle='#6b4a2f';g.lineWidth=1.6;g.beginPath();g.moveTo(x,f.y);g.lineTo(x,f.y-20);g.stroke();
      g.fillStyle=j%2?'#f2b400':'#e8681a';g.beginPath();g.moveTo(x,f.y-20);g.lineTo(x+(f.x1<=0?10:-10),f.y-16);g.lineTo(x,f.y-12);g.closePath();g.fill();});
  };
  POZADINE.brda=function(g){
    var gr=g.createLinearGradient(0,0,0,H);gr.addColorStop(0,'#ecfbf6');gr.addColorStop(1,'#c9eee2');
    g.fillStyle=gr;g.fillRect(0,0,W,H);
    // два бубрега у позадини, у облику пасуља
    g.fillStyle='rgba(222,120,104,.24)';g.strokeStyle='rgba(170,74,62,.28)';g.lineWidth=3;
    [[96,250,1],[264,250,-1]].forEach(function(b){g.beginPath();g.moveTo(b[0]+b[2]*30,b[1]-150);g.bezierCurveTo(b[0]-b[2]*110,b[1]-170,b[0]-b[2]*110,b[1]+170,b[0]+b[2]*30,b[1]+150);
      g.bezierCurveTo(b[0]+b[2]*70,b[1]+130,b[0]+b[2]*20,b[1]+40,b[0]+b[2]*20,b[1]);g.bezierCurveTo(b[0]+b[2]*20,b[1]-40,b[0]+b[2]*70,b[1]-130,b[0]+b[2]*30,b[1]-150);g.closePath();g.fill();g.stroke();});
    g.fillStyle='#8fcdb9';g.fillRect(0,0,4,H);g.fillRect(W-4,0,4,H);
    // цев из које испадају зрна соли
    N.izvori.forEach(function(z){var x=z.smer>0?0:W;
      g.fillStyle='#2c5a6a';g.beginPath();g.ellipse(x,z.y-9,9,11,0,0,7);g.fill();g.strokeStyle='#bfe9dc';g.lineWidth=2.2;g.beginPath();g.ellipse(x,z.y-9,10,12,0,0,7);g.stroke();});
    N.podovi.forEach(function(f){
      var a=f.x1<=0?-8:f.x1,b=f.x2>=W?W+8:f.x2;
      if(f.y>=N.dno){g.fillStyle='#d98b78';g.fillRect(0,f.y,W,H-f.y);g.fillStyle='#c97666';for(var x=10;x<W;x+=24){g.beginPath();g.ellipse(x,f.y+15+(x%3)*3,6,3,0,0,7);g.fill();}
        g.strokeStyle='#6e2f28';g.lineWidth=2;g.beginPath();g.moveTo(0,f.y+1);g.lineTo(W,f.y+1);g.stroke();return;}
      // сито: под са рупицама, испод њега цев за воду
      g.strokeStyle='#3f8fbd';g.lineWidth=3;g.beginPath();g.moveTo(Math.max(a,0)+6,f.y+11.5);g.lineTo(Math.min(b,W)-6,f.y+11.5);g.stroke();
      g.strokeStyle='#bfe3f7';g.lineWidth=1;g.beginPath();g.moveTo(Math.max(a,0)+6,f.y+10.8);g.lineTo(Math.min(b,W)-6,f.y+10.8);g.stroke();
      g.fillStyle='#de8f7c';g.strokeStyle='#6e2f28';g.lineWidth=1.6;zaobljen(g,a,f.y,b-a,10,4.5);g.fill();g.stroke();
      g.fillStyle='rgba(110,47,40,.45)';for(x=Math.max(a,0)+8;x<Math.min(b,W)-5;x+=9){krug2(g,x,f.y+6,1.1);g.fill();}
      g.strokeStyle='rgba(255,226,214,.9)';g.lineWidth=1.5;g.beginPath();g.moveTo(Math.max(a,0)+5,f.y+2.8);g.lineTo(Math.min(b,W)-5,f.y+2.8);g.stroke();
    });
  };
  POZADINE.peron=function(g){
    var gr=g.createLinearGradient(0,0,0,H);gr.addColorStop(0,'#f1e9ff');gr.addColorStop(1,'#d8c9f4');
    g.fillStyle=gr;g.fillRect(0,0,W,H);
    // зраци светла који улазе кроз Капију
    g.fillStyle='rgba(255,246,200,.35)';
    [[322,40,-30,500,90,500],[322,40,120,500,220,500],[322,40,250,500,330,500]].forEach(function(k){g.beginPath();g.moveTo(k[0],k[1]);g.lineTo(k[2],k[3]);g.lineTo(k[4],k[5]);g.closePath();g.fill();});
    g.fillStyle='#9a82cf';g.fillRect(0,0,4,H);g.fillRect(W-4,0,4,H);
    N.podovi.forEach(function(f){
      var a=f.x1<=0?-8:f.x1,b=f.x2>=W?W+8:f.x2,x,i=0;
      if(f.y>=N.dno){g.fillStyle='#b9a2e6';g.fillRect(0,f.y,W,H-f.y);g.strokeStyle='#3b2a6b';g.lineWidth=2;g.beginPath();g.moveTo(0,f.y+1);g.lineTo(W,f.y+1);g.stroke();return;}
      // испод пода висе Чепићи (три боје) и Штапићи (сиви)
      for(x=Math.max(a,0)+9;x<Math.min(b,W)-6;x+=9,i++){
        if(i%4===3){g.fillStyle='#8d8aa3';g.strokeStyle='#3b2a6b';g.lineWidth=.9;zaobljen(g,x-1.6,f.y+8,3.2,11,1.4);g.fill();g.stroke();}
        else{g.fillStyle=['#e8576a','#58b56a','#4f86de'][i%4];g.strokeStyle='#3b2a6b';g.lineWidth=.9;g.beginPath();g.moveTo(x-3,f.y+8);g.lineTo(x+3,f.y+8);g.lineTo(x,f.y+17);g.closePath();g.fill();g.stroke();}}
      g.fillStyle='#c9b6ee';g.strokeStyle='#3b2a6b';g.lineWidth=1.6;zaobljen(g,a,f.y,b-a,10,4.5);g.fill();g.stroke();
      g.strokeStyle='rgba(255,255,255,.8)';g.lineWidth=1.5;g.beginPath();g.moveTo(Math.max(a,0)+5,f.y+3);g.lineTo(Math.min(b,W)-5,f.y+3);g.stroke();
    });
  };
  function crtajPozadinu(){
    pozadina=document.createElement('canvas');pozadina.width=platno.width;pozadina.height=platno.height;
    var g=pozadina.getContext('2d');g.setTransform(raz,0,0,raz,0,0);
    POZADINE[N.d.id](g);
    // славине из којих капље и барице испод њих
    N.kapi.forEach(function(k){
      g.fillStyle='#2f79a8';g.strokeStyle='#123d5c';g.lineWidth=1.1;zaobljen(g,k.x-3.4,k.yG-5,6.8,6,1.6);g.fill();g.stroke();
      g.fillStyle='rgba(88,174,240,.5)';g.beginPath();g.ellipse(k.x,k.yD+.8,8,1.9,0,0,7);g.fill();});
    N.merdevine.forEach(function(m){merdevine(g,m);});
    // извор препрека: житељ који их шаље и његова гомила
    N.izvori.forEach(function(z){
      if(z.vrsta[0]==='kamen'&&N.d.id==='skele'){
        [[14,-5,5],[22,-4,4.2],[18,-11,4.4]].forEach(function(k){g.fillStyle='#fffaf0';g.strokeStyle='#6b5a47';g.lineWidth=1.2;krug2(g,z.x+k[0]*-z.smer,z.y+k[1],k[2]);g.fill();g.stroke();});
      }else if(N.d.id==='donji'){ // ланац перли који радници расклапају
        for(var i=0;i<4;i++){g.fillStyle=BOJE[(i*2+(z.smer>0?0:3))%7];g.strokeStyle='#3a1c2c';g.lineWidth=1.1;krug2(g,z.x-z.smer*(i*7.5-4),z.y-4.5-(i%2),4);g.fill();g.stroke();}
      }
      if(N.d.izvorZitelj)nalepnica(g,slike[N.d.izvorZitelj],z.x+2*-z.smer,z.y-36,14);
    });
    if(N.d.metlari){slikaZitelja('Метлари');nalepnica(g,slike['Метлари'],344,138,12);nalepnica(g,slike['Метлари'],344,282,12);}
    // циљ: житељ који чека на врху
    nalepnica(g,slike[N.d.zitelj],N.d.cilj[0]+2,N.d.cilj[1]-40,15);
  }

  // Лик: (x,y) је место где стоје стопала.
  function crtajLika(g,ko,x,y,o){
    var plavka=ko==='plavka',s=o.smer||1,poza=o.poza,a=Math.sin((o.hod||0)*Math.PI*2);
    var kosa=plavka?'#2f55ad':'#1b1b26',kosaTamna=plavka?'#1b3276':'#000',koza='#f9d6b0',ivica='#2a2238';
    var majica=plavka?'#e9f1fc':'#23232f',rukav=plavka?'#5e93df':'#23232f',pantalone=plavka?'#27408b':'#474d6e',cipele=plavka?'#f2b400':'#c8283c';
    var nl=0,nd=0,dl=0,dd=0,ruL=[-6.6,-11.5],ruD=[6.6,-11.5],ledja=poza==='penje';
    if(poza==='hoda'){nl=a*3.4;nd=-a*3.4;ruL=[-6.6-a*2.6,-11.8];ruD=[6.6+a*2.6,-11.8];}
    else if(poza==='skok'){nl=-2.2;nd=2.2;dl=dd=-2.2;ruL=[-9,-24.5];ruD=[9,-24.5];}
    else if(poza==='penje'){dl=a>0?-2.6:0;dd=a>0?0:-2.6;ruL=[-6.5,a>0?-27:-22];ruD=[6.5,a>0?-22:-27];}
    else if(poza==='slavi'){ruL=[-9.5,-26-Math.abs(a)*2];ruD=[9.5,-26-Math.abs(a)*2];}
    else if(poza==='osam'){ruL=[-9,-15];ruD=[9,-15];nl=-2;nd=2;}
    g.save();g.translate(x,y);
    if(o.nagib){g.translate(0,-17);g.rotate(o.nagib);g.translate(0,17);}
    g.lineJoin=g.lineCap='round';
    // коса иза главе
    if(plavka){
      g.fillStyle=kosa;g.strokeStyle=kosaTamna;g.lineWidth=1.1;
      g.beginPath();g.moveTo(-9.6,-30);g.bezierCurveTo(-11.5,-40.5,11.5,-40.5,9.6,-30);g.bezierCurveTo(11.4,-24,11,-19,9.2,-15.6);g.lineTo(5.4,-17);g.lineTo(-5.4,-17);g.lineTo(-9.2,-15.6);g.bezierCurveTo(-11,-19,-11.4,-24,-9.6,-30);g.closePath();g.fill();g.stroke();
    }
    // ноге и ципеле
    [[-2.7,nl,dl],[2.7,nd,dd]].forEach(function(n){
      g.strokeStyle=ivica;g.lineWidth=5;g.beginPath();g.moveTo(n[0],-9);g.lineTo(n[0]+n[1],-2.2+n[2]);g.stroke();
      g.strokeStyle=pantalone;g.lineWidth=3.2;g.beginPath();g.moveTo(n[0],-9);g.lineTo(n[0]+n[1],-2.2+n[2]);g.stroke();
      g.fillStyle=cipele;g.strokeStyle=ivica;g.lineWidth=1;g.beginPath();g.ellipse(n[0]+n[1]+(ledja?0:s*.9),-1.5+n[2],2.9,1.8,0,0,7);g.fill();g.stroke();
    });
    // руке
    function ruka(r,sx){
      g.strokeStyle=ivica;g.lineWidth=4.4;g.beginPath();g.moveTo(sx,-18.3);g.lineTo(r[0],r[1]);g.stroke();
      g.strokeStyle=rukav;g.lineWidth=2.8;g.beginPath();g.moveTo(sx,-18.3);g.lineTo(r[0],r[1]);g.stroke();
      g.fillStyle=koza;g.strokeStyle=ivica;g.lineWidth=.9;krug2(g,r[0],r[1],1.9);g.fill();g.stroke();
    }
    ruka(ruL,-5);ruka(ruD,5);
    // труп
    g.fillStyle=majica;g.strokeStyle=ivica;g.lineWidth=1.3;zaobljen(g,-5.6,-20.6,11.2,12.6,4.2);g.fill();g.stroke();
    g.save();zaobljen(g,-5,-20,10,11.4,3.6);g.clip();
    if(plavka){g.strokeStyle='#5e93df';g.lineWidth=1.7;[-17.2,-13.8,-10.4].forEach(function(yy){g.beginPath();g.moveTo(-6,yy);g.lineTo(6,yy);g.stroke();});}
    else if(!ledja){g.fillStyle='#fff';[[-2.4,-15.6,1.5],[2.6,-12.2,1.2],[2.2,-17.4,.9]].forEach(function(z){zvezda(g,z[0],z[1],z[2],0);g.fill();});}
    g.restore();
    if(plavka&&!ledja){g.fillStyle='#ffcc33';g.strokeStyle='#b97f00';g.lineWidth=.5;zvezda(g,2.4*s,-13.3,2.1,0);g.fill();g.stroke();
      g.fillStyle='#fff';g.strokeStyle=ivica;g.lineWidth=.8;g.beginPath();g.moveTo(-3.4,-20.4);g.quadraticCurveTo(0,-17.6,3.4,-20.4);g.closePath();g.fill();g.stroke();}
    // глава
    g.fillStyle=ledja?kosa:koza;g.strokeStyle=ledja?kosaTamna:ivica;g.lineWidth=1.3;g.beginPath();g.ellipse(0,-28.6,8.5,8,0,0,7);g.fill();g.stroke();
    if(!ledja){
      g.fillStyle='rgba(240,120,110,.5)';krug2(g,-5.2+s*.7,-25.9,1.8);g.fill();krug2(g,5.2+s*.7,-25.9,1.8);g.fill();
      if(poza==='osam'){g.strokeStyle=ivica;g.lineWidth=1;[-3.2,3.2].forEach(function(ex){g.beginPath();g.moveTo(ex-1.3,-29.6);g.lineTo(ex+1.3,-27.2);g.moveTo(ex+1.3,-29.6);g.lineTo(ex-1.3,-27.2);g.stroke();});
        g.beginPath();g.ellipse(0,-23.8,1.5,1.1,0,0,7);g.stroke();}
      else{g.fillStyle=plavka?'#1d3c86':'#1b1b26';krug2(g,-3.2+s*1.1,-28.2,1.25);g.fill();krug2(g,3.2+s*1.1,-28.2,1.25);g.fill();
        g.strokeStyle='#8a3b32';g.lineWidth=1;g.beginPath();g.arc(s*1.1,-25.4,2.3,.25*Math.PI,.75*Math.PI);g.stroke();}
    }
    // коса на челу
    g.fillStyle=kosa;g.strokeStyle=kosaTamna;g.lineWidth=1;
    if(plavka){
      if(ledja){g.beginPath();g.moveTo(-8.6,-29);g.bezierCurveTo(-10,-21,-9.6,-18,-8.4,-15.6);g.lineTo(8.4,-15.6);g.bezierCurveTo(9.6,-18,10,-21,8.6,-29);g.closePath();g.fill();
        g.strokeStyle=kosaTamna;g.lineWidth=.9;g.beginPath();g.moveTo(-3,-33);g.quadraticCurveTo(-4,-24,-3.4,-16.5);g.moveTo(3,-33);g.quadraticCurveTo(4,-24,3.4,-16.5);g.stroke();}
      else{g.beginPath();g.moveTo(-8.9,-27.6);g.bezierCurveTo(-10.6,-39,10.6,-39,8.9,-27.6);g.quadraticCurveTo(8.2,-31.6,5.4,-32.8);g.quadraticCurveTo(2.2,-30.2,-.6,-32.6);g.quadraticCurveTo(-3.6,-30,-6,-32.4);g.quadraticCurveTo(-8.2,-31.2,-8.9,-27.6);g.closePath();g.fill();g.stroke();}
    }else{
      g.beginPath();g.moveTo(-8.9,-27.8);g.lineTo(-10.2,-33);g.lineTo(-7.4,-34.6);g.lineTo(-7.2,-38.2);g.lineTo(-3.6,-36.8);g.lineTo(-1.2,-40);g.lineTo(1.6,-37.2);g.lineTo(5.2,-39);g.lineTo(6.4,-35.4);g.lineTo(9.8,-34);g.lineTo(8.9,-27.8);
      if(ledja){g.bezierCurveTo(9,-21.5,4,-20.4,0,-20.4);g.bezierCurveTo(-4,-20.4,-9,-21.5,-8.9,-27.8);}
      else{g.quadraticCurveTo(7,-31.4,4,-31.6);g.quadraticCurveTo(1,-29.6,-2,-31.8);g.quadraticCurveTo(-6,-31,-8.9,-27.8);}
      g.closePath();g.fill();g.stroke();
      if(ledja){g.fillStyle=koza;g.strokeStyle=ivica;g.lineWidth=.9;krug2(g,-8.6,-26.6,1.6);g.fill();g.stroke();krug2(g,8.6,-26.6,1.6);g.fill();g.stroke();}
    }
    g.restore();
  }
  function kamen(g,h){
    g.save();g.translate(h.x,h.y);g.rotate(h.ugao);
    g.beginPath();
    for(var i=0;i<8;i++){var a=i*Math.PI/4,d=h.r*h.oblik[i];g[i?'lineTo':'moveTo'](Math.cos(a)*d,Math.sin(a)*d);}
    g.closePath();g.lineJoin='round';
    g.fillStyle=h.vrsta==='mrva'?'#e2b06a':'#fffdf6';g.strokeStyle=h.vrsta==='mrva'?'#6b4416':'#5f5143';g.lineWidth=1.5;g.fill();g.stroke();
    g.fillStyle=h.vrsta==='mrva'?'rgba(107,68,22,.45)':'rgba(120,100,80,.28)';krug2(g,h.r*.28,h.r*.3,h.r*.3);g.fill();krug2(g,-h.r*.38,-h.r*.1,h.r*.16);g.fill();
    g.restore();
  }
  function uljez(g,h){ // уљез: зелена бодљикава лоптица, намргођена
    g.save();g.translate(h.x,h.y);
    g.save();g.rotate(h.ugao);g.beginPath();
    for(var i=0;i<18;i++){var a=i*Math.PI/9,d=h.r*(i%2?1.16:.82);g[i?'lineTo':'moveTo'](Math.cos(a)*d,Math.sin(a)*d);}
    g.closePath();g.lineJoin='round';g.fillStyle='#86c94a';g.strokeStyle='#2f5a14';g.lineWidth=1.4;g.fill();g.stroke();g.restore();
    g.fillStyle='#fff';krug2(g,-2.3,-.6,1.9);g.fill();krug2(g,2.3,-.6,1.9);g.fill();
    g.fillStyle='#1d2b10';krug2(g,-2.3+h.smer*.6,-.4,.9);g.fill();krug2(g,2.3+h.smer*.6,-.4,.9);g.fill();
    g.strokeStyle='#1d2b10';g.lineWidth=1;g.lineCap='round';g.beginPath();g.moveTo(-4.2,-3.2);g.lineTo(-1,-2.2);g.moveTo(4.2,-3.2);g.lineTo(1,-2.2);g.stroke();
    g.restore();
  }
  function zar(g,h,t){ // жар из Тирове пећи
    var k=h.raste===undefined?1:Math.min(1,h.raste);
    g.save();g.translate(h.x,h.y+h.r*(1-k));g.scale(k,k);
    g.fillStyle='rgba(255,150,40,'+(.28+Math.sin(t*9+h.x*.1)*.1)+')';krug2(g,0,0,h.r*1.7);g.fill();
    if(N.V&&N.V.jaka&&h.pod)for(var j=1;j<4;j++){g.fillStyle='rgba(255,120,30,'+(.3-j*.07)+')';krug2(g,-h.smer*j*6,0,h.r*(1-j*.16));g.fill();} // кад ватра букне, за жаром остаје траг
    g.rotate(h.ugao);g.beginPath();
    for(var i=0;i<8;i++){var a=i*Math.PI/4,d=h.r*h.oblik[i];g[i?'lineTo':'moveTo'](Math.cos(a)*d,Math.sin(a)*d);}
    g.closePath();g.lineJoin='round';g.fillStyle='#ec5a1c';g.strokeStyle='#6b1400';g.lineWidth=1.5;g.fill();g.stroke();
    g.fillStyle='#ffd34d';krug2(g,-h.r*.15,-h.r*.1,h.r*.42);g.fill();
    g.restore();
  }
  function so(g,h){ // зрно соли: бела коцкица
    var r=h.r*.92;
    g.save();g.translate(h.x,h.y);g.rotate(h.ugao);
    var sec=h.vrsta==='secer';
    g.fillStyle=sec?'#fff7fb':'#fbfdff';g.strokeStyle=sec?'#a04a78':'#4a6a8a';g.lineWidth=1.4;zaobljen(g,-r,-r,r*2,r*2,2.2);g.fill();g.stroke();
    g.strokeStyle=sec?'rgba(232,140,180,.9)':'rgba(120,170,215,.8)';g.lineWidth=1;g.beginPath();g.moveTo(-r*.5,-r*.45);g.lineTo(r*.2,-r*.45);g.moveTo(-r*.5,-r*.45);g.lineTo(-r*.5,r*.25);g.stroke();
    g.restore();
  }
  function paket(g,h){ // пакет увезан канапом
    var r=h.r*.95;
    g.save();g.translate(h.x,h.y);g.rotate(h.ugao);
    g.fillStyle='#c98a4b';g.strokeStyle='#5a3414';g.lineWidth=1.4;zaobljen(g,-r,-r,r*2,r*2,1.8);g.fill();g.stroke();
    g.strokeStyle='#fff3d6';g.lineWidth=1.3;g.beginPath();g.moveTo(-r,0);g.lineTo(r,0);g.moveTo(0,-r);g.lineTo(0,r);g.stroke();
    g.restore();
  }
  function perla(g,h){
    var sp=h.skace?1+(1-h.udar)*.28:1;
    g.save();g.translate(h.x,h.y+(h.skace?(1-h.udar)*h.r*.3:0));g.scale(sp,1/sp);g.rotate(h.ugao);
    krug2(g,0,0,h.r);g.fillStyle=h.boja;g.strokeStyle='#3a1c2c';g.lineWidth=1.5;g.fill();g.stroke();
    krug2(g,0,0,h.r*.3);g.fillStyle='rgba(40,15,30,.55)';g.fill();
    g.strokeStyle='rgba(255,255,255,.75)';g.lineWidth=1.6;g.lineCap='round';g.beginPath();g.arc(0,0,h.r*.64,3.5,4.7);g.stroke();
    g.restore();
  }
  function zrnce(g,h){ // црвено зрнце које жури са куглицом кисеоника
    g.save();g.translate(h.x,h.y);g.rotate(h.ugao);if(h.plovi)g.globalAlpha=.45;
    krug2(g,0,0,h.r);g.fillStyle='#e8402f';g.strokeStyle='#6d1320';g.lineWidth=1.5;g.fill();g.stroke();
    g.fillStyle='#c22a2a';g.beginPath();g.ellipse(0,0,h.r*.5,h.r*.42,0,0,7);g.fill();
    krug2(g,h.r*.52,-h.r*.5,2.3);g.fillStyle='#d6f1ff';g.strokeStyle='#3b6c93';g.lineWidth=.9;g.fill();g.stroke();
    g.restore();
  }
  function camac(g,f,t){ // црвено зрнце са стране: удубљено у средини, па личи на чамац
    var w=f.x2-f.x1,x=f.x1,y=f.y+Math.sin(t*3+f.y)*.6;
    g.fillStyle='rgba(120,10,30,.25)';g.beginPath();g.ellipse(x+w/2,y+15,w*.46,3,0,0,7);g.fill();
    g.beginPath();g.moveTo(x+5,y);g.quadraticCurveTo(x+w/2,y+3.2,x+w-5,y);g.quadraticCurveTo(x+w+2.5,y+.5,x+w+1,y+7);g.quadraticCurveTo(x+w-3,y+13.5,x+w/2,y+11.5);
    g.quadraticCurveTo(x+3,y+13.5,x-1,y+7);g.quadraticCurveTo(x-2.5,y+.5,x+5,y);g.closePath();
    g.fillStyle='#ef4a3a';g.strokeStyle='#6d1320';g.lineWidth=1.6;g.lineJoin='round';g.fill();g.stroke();
    g.strokeStyle='rgba(255,214,200,.9)';g.lineWidth=1.5;g.lineCap='round';g.beginPath();g.moveTo(x+7,y+2.6);g.quadraticCurveTo(x+w/2,y+5.4,x+w-7,y+2.6);g.stroke();
    g.fillStyle='#6d1320';krug2(g,x+w/2-5,y+7.6,1.1);g.fill();krug2(g,x+w/2+5,y+7.6,1.1);g.fill();
    g.strokeStyle='#6d1320';g.lineWidth=1;g.beginPath();g.arc(x+w/2,y+8,2.4,.2*Math.PI,.8*Math.PI);g.stroke();
  }
  function prah(g,h){ // лоптица прашине: чупава и сива
    var k=h.raste===undefined?1:Math.min(1,h.raste);
    g.save();g.translate(h.x,h.y+h.r*(1-k));g.scale(k,k);g.rotate(h.ugao);if(h.plovi)g.globalAlpha=Math.max(0,1-h.plovi/.45);
    g.beginPath();for(var i=0;i<14;i++){var a=i*Math.PI/7,d=h.r*(i%2?1.12:.8);g[i?'lineTo':'moveTo'](Math.cos(a)*d,Math.sin(a)*d);}g.closePath();
    g.fillStyle='#a79d93';g.strokeStyle='#4e463f';g.lineWidth=1.3;g.lineJoin='round';g.fill();g.stroke();
    g.fillStyle='#7d746b';krug2(g,-1.8,1.6,1.3);g.fill();krug2(g,2.4,-1.4,1);g.fill();
    g.restore();
  }
  function balon(g,f,t){ // балончић-лифт: лик стоји на његовом врху
    var x=(f.x1+f.x2)/2,w=(f.x2-f.x1)/2,y=f.y;
    g.fillStyle='rgba(120,200,240,.3)';g.strokeStyle='#3f8fbd';g.lineWidth=1.5;
    g.beginPath();g.ellipse(x,y+19,w+1,19,0,0,7);g.fill();g.stroke();
    krug2(g,x-w*.55,y+40,5);g.fill();g.stroke();krug2(g,x+w*.5,y+43,3.6);g.fill();g.stroke();
    g.strokeStyle='rgba(255,255,255,.9)';g.lineWidth=2;g.lineCap='round';g.beginPath();g.ellipse(x,y+19,w-5,14,0,3.5,4.6);g.stroke();
    g.fillStyle='#e9f7ff';g.strokeStyle='#3f8fbd';g.lineWidth=1.5;zaobljen(g,f.x1,y,f.x2-f.x1,6,3);g.fill();g.stroke();
    if(f.ceka<=0){g.fillStyle='rgba(63,143,189,.7)';var s=f.smer<0?-1:1;g.beginPath();g.moveTo(x,y+19+s*8);g.lineTo(x-5,y+19-s*1);g.lineTo(x+5,y+19-s*1);g.closePath();g.fill();}
  }
  function iskra(g,h){
    for(var i=1;i<5;i++){g.fillStyle='rgba('+(h.plav?'70,170,255,':'255,150,40,')+(.32-i*.06)+')';krug2(g,h.x-h.smer*i*7,h.y+Math.sin(h.ugao+i)*1.2,5.6-i*.8);g.fill();}
    g.fillStyle=h.plav?'rgba(150,210,255,.5)':'rgba(255,196,60,.45)';krug2(g,h.x,h.y,9);g.fill();
    g.fillStyle=h.plav?'#3d9bff':'#ff8a1f';g.strokeStyle=h.plav?'#10407a':'#8a3200';g.lineWidth=1.2;g.lineJoin='round';zvezda(g,h.x,h.y,7.4,h.ugao);g.fill();g.stroke();
    g.fillStyle='#fff3c4';zvezda(g,h.x,h.y,3.4,-h.ugao);g.fill();
  }
  function srce(g,x,y,v){
    g.beginPath();g.moveTo(x,y+v*.9);g.bezierCurveTo(x-v*1.5,y-v*.1,x-v*.9,y-v*1.2,x,y-v*.45);g.bezierCurveTo(x+v*.9,y-v*1.2,x+v*1.5,y-v*.1,x,y+v*.9);g.closePath();
  }
  function crtaj(){
    if(!N)return;
    if(!pozadina||pozadina.width!==platno.width)crtajPozadinu();
    var g=c,i,t=N.t;
    g.setTransform(1,0,0,1,0,0);g.drawImage(pozadina,0,0);
    g.setTransform(raz,0,0,raz,0,0);
    if(N.d.doba){var D=N.D||doba();
      if(D.k>0){g.fillStyle='rgba(22,28,86,'+D.k*.5+')';g.fillRect(0,0,W,H);
        g.fillStyle='rgba(255,255,255,'+D.k*.8+')';for(i=0;i<16;i++){var zx=(i*89)%350+5,zy=(i*53)%300+8;zvezda(g,zx,zy,1.6+(i%3)*.7+Math.sin(t*3+i)*.4,0);g.fill();}}
      // сат Мајстора Такта: жута половина је дан, плава ноћ
      var sx=304,sy=50,ug=D.sat*Math.PI*2-Math.PI/2;
      krug2(g,sx,sy,25);g.fillStyle='#171c44';g.fill();
      g.fillStyle='#ffd34d';g.beginPath();g.moveTo(sx,sy);g.arc(sx,sy,22,-Math.PI/2,Math.PI/2);g.closePath();g.fill();
      g.fillStyle='#3b4bb0';g.beginPath();g.moveTo(sx,sy);g.arc(sx,sy,22,Math.PI/2,Math.PI*1.5);g.closePath();g.fill();
      g.fillStyle='#fff7d6';zvezda(g,sx+11,sy,5,0);g.fill();
      g.fillStyle='#e6ecff';g.beginPath();g.arc(sx-11,sy,5,.5,5.2);g.arc(sx-8.6,sy-1,4,4.7,1.1,true);g.closePath();g.fill();
      g.strokeStyle='#fff';g.lineWidth=3.6;g.lineCap='round';g.beginPath();g.moveTo(sx,sy);g.lineTo(sx+Math.cos(ug)*17,sy+Math.sin(ug)*17);g.stroke();
      g.strokeStyle='#c8283c';g.lineWidth=2;g.beginPath();g.moveTo(sx,sy);g.lineTo(sx+Math.cos(ug)*17,sy+Math.sin(ug)*17);g.stroke();
      krug2(g,sx,sy,3);g.fillStyle='#171c44';g.fill();
      // мостови: кога нема, види се само његов траг; онај који одлази трепће
      N.podovi.forEach(function(f){
        if(!f.kad)return;
        var dan=f.kad==='dan',w=f.x2-f.x1;
        if(!f.ima){g.setLineDash([4,5]);g.strokeStyle=dan?'rgba(200,140,0,.55)':'rgba(190,205,255,.7)';g.lineWidth=1.4;zaobljen(g,f.x1+1,f.y,w-2,9,3);g.stroke();g.setLineDash([]);return;}
        if(D.prelaz===f.kad&&Math.floor(t*9)%2)g.globalAlpha=.4;
        g.fillStyle=dan?'#ffd34d':'#4a5ed0';g.strokeStyle=dan?'#7a5200':'#141a52';g.lineWidth=1.6;zaobljen(g,f.x1+1,f.y,w-2,9,3);g.fill();g.stroke();
        g.strokeStyle=dan?'rgba(122,82,0,.4)':'rgba(20,26,82,.5)';g.lineWidth=1;for(var x=f.x1+14;x<f.x2-6;x+=14){g.beginPath();g.moveTo(x,f.y+1.5);g.lineTo(x,f.y+7.5);g.stroke();}
        g.fillStyle=dan?'#fff7d6':'#e6ecff';zvezda(g,f.x1+w/2,f.y+4.5,3.2,dan?Math.PI/4:0);g.fill();
        g.globalAlpha=1;});
    }
    if(N.d.vatra){var V=N.V||vatra();
      N.izvori.forEach(function(z,j){ // пламен у вратима пећи
        var v=9+V.k*17+Math.sin(t*13+j*2)*1.6,x=z.x,y=z.y-1;
        g.fillStyle='rgba(255,170,40,'+(.25+V.k*.3)+')';krug2(g,x,y-v*.5,v*.95);g.fill();
        g.fillStyle='#ff7a1a';g.beginPath();g.moveTo(x-7,y);g.quadraticCurveTo(x-9,y-v*.6,x-1+Math.sin(t*9+j)*2,y-v);g.quadraticCurveTo(x+9,y-v*.55,x+7,y);g.closePath();g.fill();
        g.fillStyle='#ffd34d';g.beginPath();g.moveTo(x-3.6,y);g.quadraticCurveTo(x-4.5,y-v*.35,x+Math.sin(t*11+j)*1.2,y-v*.6);g.quadraticCurveTo(x+4.5,y-v*.3,x+3.6,y);g.closePath();g.fill();});
      if(V.k>0){g.fillStyle='rgba(255,96,0,'+V.k*(V.jaka?.1+Math.sin(t*7)*.02:.07)+')';g.fillRect(0,0,W,H);}
    }
    // двопек: цео, напукао (тресе се) или смрвљен (остане само траг док не нарасте нов)
    N.podovi.forEach(function(f){
      if(!f.krh)return;
      var w=f.x2-f.x1;
      if(!f.ima){var nar=1-Math.min(1,f.nema/.5);g.setLineDash([3,4]);g.strokeStyle='rgba(122,74,28,'+(.35+nar*.5)+')';g.lineWidth=1.3;zaobljen(g,f.x1+1.5,f.y,w-3,9,2.5);g.stroke();g.setLineDash([]);return;}
      var k=f.puca/KRH,dx=f.puca?Math.sin(t*70+f.x1)*1.1*k:0,dy=f.puca?k*1.5:0;
      g.fillStyle=f.puca?'#dcae6a':'#f0cb86';g.strokeStyle='#7a4a1c';g.lineWidth=1.5;zaobljen(g,f.x1+1.5+dx,f.y+dy,w-3,9,2.5);g.fill();g.stroke();
      g.fillStyle='rgba(122,74,28,.5)';for(var x=f.x1+8;x<f.x2-5;x+=8){krug2(g,x+dx,f.y+3+dy,.8);g.fill();krug2(g,x+4+dx,f.y+6.2+dy,.8);g.fill();}
      if(f.puca){g.strokeStyle='#5a3210';g.lineWidth=1.2;g.lineJoin='round';g.beginPath();g.moveTo(f.x1+w*.3+dx,f.y+dy);g.lineTo(f.x1+w*.42+dx,f.y+4+dy);g.lineTo(f.x1+w*.34+dx,f.y+9+dy);
        if(k>.4){g.moveTo(f.x1+w*.7+dx,f.y+dy);g.lineTo(f.x1+w*.6+dx,f.y+5+dy);g.lineTo(f.x1+w*.68+dx,f.y+9+dy);}g.stroke();}
    });
    for(i=0;i<N.najave.length;i++){var na=N.najave[i],tr=.35+.65*Math.abs(Math.sin(na.t*11));
      // шина светли, а лампа на страни одакле долази искра трепће
      g.strokeStyle='rgba('+(N.d.roj.plav?'61,155,255,':'255,138,31,')+tr*.9+')';g.lineWidth=3.4;g.lineCap='round';g.beginPath();g.moveTo(4,na.y-1);g.lineTo(W-4,na.y-1);g.stroke();
      var lx=na.smer>0?13:W-13;
      g.fillStyle='rgba(255,196,60,'+tr*.5+')';krug2(g,lx,na.y-30,13);g.fill();
      g.fillStyle='rgba(255,112,20,'+(.4+tr*.6)+')';g.strokeStyle='#5b2a00';g.lineWidth=1.4;krug2(g,lx,na.y-30,6.5);g.fill();g.stroke();
      g.fillStyle='#fff';g.font='800 9px "Shantell Sans",sans-serif';g.textAlign='center';g.fillText('!',lx,na.y-26.8);
    }
    N.podovi.forEach(function(f){
      if(f.lift)balon(g,f,t);
      if(f.traka){ // трака од слузи: стрелице клизе у смеру у ком носи
        g.strokeStyle='rgba(40,110,80,.75)';g.lineWidth=1.6;g.lineCap='round';g.lineJoin='round';
        var s=f.traka>0?1:-1,pom=((t*Math.abs(f.traka))%14)*s;
        for(var x=f.x1+8+((pom%14)+14)%14;x<f.x2-6;x+=14){g.beginPath();g.moveTo(x-2.4*s,f.y+2.2);g.lineTo(x+1.2*s,f.y+5);g.lineTo(x-2.4*s,f.y+7.8);g.stroke();}
      }});
    if(N.d.id==='pumpa'){ // Велика пумпа куца: два откуцаја, па пауза
      var ot=t%1.1,k=1+(ot<.14?Math.sin(ot/.14*Math.PI)*.07:ot>.26&&ot<.4?Math.sin((ot-.26)/.14*Math.PI)*.045:0);
      g.fillStyle='rgba(226,61,79,.2)';srce(g,180,58,44*k);g.fill();
      g.fillStyle='rgba(226,61,79,.9)';g.strokeStyle='#6d1320';g.lineWidth=1.6;srce(g,180,58,24*k);g.fill();g.stroke();
      g.strokeStyle='rgba(255,220,214,.9)';g.lineWidth=2;g.lineCap='round';g.beginPath();g.arc(170,50,7*k,3.4,4.5);g.stroke();
      // струја низ Црвену линију
      g.strokeStyle='rgba(255,196,190,.55)';g.lineWidth=2;g.lineCap='round';
      for(i=0;i<9;i++){var sx=142+(i*37)%78,sy=(i*83+t*46)%400+100;g.beginPath();g.moveTo(sx,sy);g.lineTo(sx,sy+9);g.stroke();}
      N.podovi.forEach(function(f){if(f.camac)camac(g,f,t);});
    }
    // Гутачи: беле меке куполе које се угну кад лик стане на њих
    for(i=0;i<N.odskok.length;i++){var gu=N.odskok[i],gx=(gu.x1+gu.x2)/2,gw=(gu.x2-gu.x1)/2,ug=gu.t<.45?Math.sin(gu.t/.45*Math.PI*2)*(1-gu.t/.45):0,gh=11*(1-ug*.55)+Math.sin(t*2+i)*.5;
      g.fillStyle='rgba(60,70,110,.16)';g.beginPath();g.ellipse(gx,gu.y+1,gw+3,2.4,0,0,7);g.fill();
      g.fillStyle='#fdfdff';g.strokeStyle='#7f89b3';g.lineWidth=1.5;g.beginPath();g.ellipse(gx,gu.y+.5,gw*(1+ug*.12),gh,0,Math.PI,0);g.closePath();g.fill();g.stroke();
      g.fillStyle='rgba(190,200,235,.55)';g.beginPath();g.ellipse(gx+gw*.35,gu.y-gh*.3,gw*.3,gh*.35,0,0,7);g.fill();
      g.fillStyle='#3a4166';krug2(g,gx-5,gu.y-gh*.52,1.3);g.fill();krug2(g,gx+5,gu.y-gh*.52,1.3);g.fill();
      g.strokeStyle='#3a4166';g.lineWidth=1.1;g.lineCap='round';g.beginPath();g.arc(gx,gu.y-gh*.42,3,.2*Math.PI,.8*Math.PI);g.stroke();}
    if(N.dugmad.length){
      N.podovi.forEach(function(f){
        if(f.boja===undefined)return;
        var cb=CB3[f.boja],w=f.x2-f.x1;
        if(!f.ima){g.setLineDash([4,5]);g.strokeStyle=cb[0];g.lineWidth=1.6;zaobljen(g,f.x1+1,f.y,w-2,9,3);g.stroke();g.setLineDash([]);return;}
        g.fillStyle=cb[0];g.strokeStyle=cb[1];g.lineWidth=1.6;zaobljen(g,f.x1+1,f.y,w-2,9,3);g.fill();g.stroke();
        g.strokeStyle='rgba(255,255,255,.6)';g.lineWidth=1.5;g.lineCap='round';g.beginPath();g.moveTo(f.x1+7,f.y+2.8);g.lineTo(f.x2-7,f.y+2.8);g.stroke();
        g.fillStyle=cb[0];g.strokeStyle=cb[1];g.lineWidth=1.2;[.22,.5,.8].forEach(function(k,j){var dx=f.x1+w*k,dl=4+j%2*3;g.beginPath();g.moveTo(dx-2.4,f.y+9);g.quadraticCurveTo(dx-2.6,f.y+9+dl,dx,f.y+10+dl);g.quadraticCurveTo(dx+2.6,f.y+9+dl,dx+2.4,f.y+9);g.fill();g.stroke();});
      });
      for(i=0;i<N.dugmad.length;i++){var dg=N.dugmad[i],db=CB3[dg.b],ak=dg.b===N.boja,dh=ak?3.2:7;
        if(ak){g.fillStyle='rgba(255,255,255,.6)';krug2(g,dg.x,dg.y-3,11+Math.sin(t*5+i)*1.2);g.fill();}
        g.fillStyle='#4a4038';zaobljen(g,dg.x-10,dg.y-2.4,20,3.4,1.5);g.fill();
        g.fillStyle=db[0];g.strokeStyle=db[1];g.lineWidth=1.4;g.beginPath();g.ellipse(dg.x,dg.y-2,8,dh,0,Math.PI,0);g.closePath();g.fill();g.stroke();
        g.fillStyle='rgba(255,255,255,.6)';g.beginPath();g.ellipse(dg.x-2.6,dg.y-2-dh*.55,2.4,dh*.2,0,0,7);g.fill();}
      // палета: која је боја изабрана
      g.save();g.translate(318,44);g.fillStyle='#171c44';g.beginPath();g.ellipse(0,0,32,23,0,0,7);g.fill();g.fillStyle='#f3e2c2';g.beginPath();g.ellipse(0,0,29.5,20.5,0,0,7);g.fill();
      g.fillStyle='#171c44';krug2(g,-17,6,4.4);g.fill();
      for(i=0;i<3;i++){var px=-6+i*13,py=i===1?-7:1,iz=i===N.boja;
        if(iz){g.fillStyle='#fff';krug2(g,px,py,9.2);g.fill();}
        g.fillStyle=CB3[i][0];g.strokeStyle=CB3[i][1];g.lineWidth=iz?2:1.2;krug2(g,px,py,iz?7:4.6);g.fill();g.stroke();}
      g.restore();
    }
    for(i=0;i<N.lampe.length;i++){var la=N.lampe[i],lst=lampa(la),ly=la.y-61,sja=lst===2?1:lst===1?(Math.floor(t*11)%2?.5:.12):0;
      if(sja>0){var lg=g.createLinearGradient(0,ly,0,la.y);lg.addColorStop(0,'rgba(255,240,150,'+sja*.75+')');lg.addColorStop(1,'rgba(255,240,150,'+sja*.3+')');
        g.fillStyle=lg;g.beginPath();g.moveTo(la.x-5,ly+4);g.lineTo(la.x+5,ly+4);g.lineTo(la.x+16,la.y);g.lineTo(la.x-16,la.y);g.closePath();g.fill();
        g.fillStyle='rgba(255,244,170,'+sja*.6+')';g.beginPath();g.ellipse(la.x,la.y+1,17,2.6,0,0,7);g.fill();}
      else{g.setLineDash([2,5]);g.strokeStyle='rgba(255,255,255,.22)';g.lineWidth=1;g.beginPath();g.moveTo(la.x-5,ly+4);g.lineTo(la.x-16,la.y);g.moveTo(la.x+5,ly+4);g.lineTo(la.x+16,la.y);g.stroke();g.setLineDash([]);}
      g.strokeStyle='#171c44';g.lineWidth=1.6;g.beginPath();g.moveTo(la.x,ly-1);g.lineTo(la.x,ly-11);g.stroke();
      g.fillStyle='#171c44';g.beginPath();g.moveTo(la.x-3,ly-2);g.lineTo(la.x+3,ly-2);g.lineTo(la.x+8,ly+4);g.lineTo(la.x-8,ly+4);g.closePath();g.fill();
      g.fillStyle=sja>0?'rgba(255,244,170,'+(.5+sja*.5)+')':'#7d86b8';g.beginPath();g.arc(la.x,ly+4,4,0,Math.PI);g.closePath();g.fill();
    }
    for(i=0;i<N.talasi.length;i++){var tl=N.talasi[i],ty=tl.y-20+Math.sin(t*3+i)*2.5;
      if(tl.ceka>0){g.setLineDash([2,4]);g.strokeStyle='rgba(47,150,68,.5)';g.lineWidth=1.3;krug2(g,tl.x,tl.y-20,9);g.stroke();g.setLineDash([]);continue;}
      g.fillStyle='rgba(160,235,150,.45)';krug2(g,tl.x,ty,14+Math.sin(t*4+i)*1.5);g.fill();
      g.fillStyle='#4fc45e';g.strokeStyle='#1d5a2b';g.lineWidth=1.5;krug2(g,tl.x,ty,9.5);g.fill();g.stroke();
      g.fillStyle='#fff';g.beginPath();g.moveTo(tl.x,ty-6.5);g.lineTo(tl.x+5.5,ty-.5);g.lineTo(tl.x+2,ty-.5);g.lineTo(tl.x+2,ty+5.5);g.lineTo(tl.x-2,ty+5.5);g.lineTo(tl.x-2,ty-.5);g.lineTo(tl.x-5.5,ty-.5);g.closePath();g.fill();}
    // застава на циљу
    var cx=N.d.cilj[0]-17,cy=N.d.cilj[1],v=Math.sin(t*5)*1.6,zakljucan=(N.d.sve&&skupljeno<N.zvezde.length)||N.ploce.some(function(k){return!k.uzeta;})||(N.d.hvataj&&N.uhvaceno<N.d.hvataj)||(N.d.red&&N.redI<N.d.red.length);
    g.strokeStyle='#4f2d12';g.lineWidth=2.4;g.lineCap='round';g.beginPath();g.moveTo(cx,cy);g.lineTo(cx,cy-30);g.stroke();
    if(zakljucan){ // спуштена сива застава и број тегли које још фале
      g.fillStyle='#b9b4a8';g.strokeStyle='#171c44';g.lineWidth=1.3;g.lineJoin='round';g.beginPath();g.moveTo(cx,cy-16);g.lineTo(cx-9,cy-10);g.lineTo(cx,cy-5);g.closePath();g.fill();g.stroke();
      if(N.d.sve||N.d.hvataj||N.d.red){var jos=N.d.sve?N.zvezde.length-skupljeno:N.d.red?N.d.red.length-N.redI:N.d.hvataj-N.uhvaceno;g.font='800 11px "Shantell Sans","Golos Text",sans-serif';g.textAlign='center';
        zaobljen(g,N.d.cilj[0]-22,cy-78,48,17,8);g.fillStyle='#171c44';g.fill();g.fillStyle='#fff';g.fillText('још '+jos,N.d.cilj[0]+2,cy-66);}
    }else{
    g.fillStyle='#ffcc33';g.strokeStyle='#171c44';g.lineWidth=1.3;g.lineJoin='round';
    g.beginPath();g.moveTo(cx,cy-30);g.quadraticCurveTo(cx-8,cy-31+v,cx-16,cy-24.5);g.quadraticCurveTo(cx-8,cy-20-v,cx,cy-19);g.closePath();g.fill();g.stroke();}
    // звездице
    for(i=0;i<N.zvezde.length;i++){var z=N.zvezde[i];if(!z.ima)continue;
      var p=1+Math.sin(t*3.2+z.f)*.1,y=z.y+Math.sin(t*2.1+z.f)*1.6;
      g.fillStyle='rgba(255,236,160,.5)';krug2(g,z.x,y,9.5*p);g.fill();
      if(N.d.sve){ // тегла са шећером
        g.fillStyle='rgba(235,247,255,.9)';g.strokeStyle='#3b6c93';g.lineWidth=1.2;g.lineJoin='round';zaobljen(g,z.x-5.5,y-5,11,12,3);g.fill();g.stroke();
        g.fillStyle='#fff';g.fillRect(z.x-4,y+1,8,4.6);g.fillStyle='#c8283c';g.strokeStyle='#6d1320';g.lineWidth=1;zaobljen(g,z.x-4.6,y-8.4,9.2,3.8,1.4);g.fill();g.stroke();
        continue;}
      g.fillStyle='#ffcc33';g.strokeStyle='#a36a00';g.lineWidth=1.2;g.lineJoin='round';zvezda(g,z.x,y,7.6*p,Math.sin(t*1.3+z.f)*.2);g.fill();g.stroke();
      g.fillStyle='#fff7d6';zvezda(g,z.x-.8,y-.8,2.6,0);g.fill();
    }
    var sled=-1;for(i=0;i<N.ploce.length;i++)if(!N.ploce[i].uzeta&&N.ploce[i].ko===N.ko){sled=i;break;}
    for(i=0;i<N.ploce.length;i++){var po=N.ploce[i],pb=BOJE3[N.vrata[po.v]?N.vrata[po.v].b:0],pv=po.uzeta?1.6:4.6;
      if(i===sled){g.fillStyle='rgba(255,255,255,.6)';krug2(g,po.x,po.y-3,12+Math.sin(t*5)*1.5);g.fill();}
      g.fillStyle='#4a4038';zaobljen(g,po.x-11,po.y-2.2,22,3.2,1.5);g.fill();
      g.fillStyle=pb[0];g.strokeStyle=pb[1];g.lineWidth=1.4;zaobljen(g,po.x-9,po.y-2-pv,18,pv+1,2);g.fill();g.stroke();
      if(!po.uzeta){g.fillStyle=pb[1];g.beginPath();g.moveTo(po.x,po.y-14-Math.abs(Math.sin(t*4+i))*3);g.lineTo(po.x+4.5,po.y-20-Math.abs(Math.sin(t*4+i))*3);g.lineTo(po.x-4.5,po.y-20-Math.abs(Math.sin(t*4+i))*3);g.closePath();if(i===sled)g.fill();}}
    // врата и кључеви
    for(i=0;i<N.vrata.length;i++){var vt=N.vrata[i],bj=BOJE3[vt.b];
      if(vt.k>=1)continue;
      g.fillStyle='#5a4630';g.globalAlpha=1-vt.k;g.fillRect(vt.x-7,vt.y-52,14,4);g.globalAlpha=1;
      g.save();g.globalAlpha=1-vt.k*.85;g.translate(0,-vt.k*40);
      g.fillStyle=bj[0];g.strokeStyle=bj[1];g.lineWidth=1.6;zaobljen(g,vt.x-5.5,vt.y-48,11,48,3);g.fill();g.stroke();
      g.strokeStyle='rgba(255,255,255,.55)';g.lineWidth=1.4;g.beginPath();g.moveTo(vt.x-2.4,vt.y-43);g.lineTo(vt.x-2.4,vt.y-6);g.stroke();
      if(vt.b<3){g.fillStyle=bj[1];krug2(g,vt.x,vt.y-27,2.5);g.fill();g.fillRect(vt.x-1,vt.y-27,2,6.5);}
      g.restore();}
    for(i=0;i<N.kljucevi.length;i++){var kj=N.kljucevi[i];if(!kj.ima)continue;
      var kb=BOJE3[kj.b],kjy=kj.y+Math.sin(t*2.6+i)*2;
      g.fillStyle='rgba(255,255,255,.55)';krug2(g,kj.x,kjy,12+Math.sin(t*4+i)*1.2);g.fill();
      g.save();g.translate(kj.x,kjy);g.rotate(-.5);g.lineJoin=g.lineCap='round';
      g.strokeStyle=kb[1];g.lineWidth=5.4;g.beginPath();g.arc(-4.5,0,3.6,0,7);g.moveTo(-.6,0);g.lineTo(9,0);g.moveTo(5.2,0);g.lineTo(5.2,3.8);g.moveTo(8.6,0);g.lineTo(8.6,3.2);g.stroke();
      g.strokeStyle=kb[0];g.lineWidth=2.8;g.beginPath();g.arc(-4.5,0,3.6,0,7);g.moveTo(-.6,0);g.lineTo(9,0);g.moveTo(5.2,0);g.lineTo(5.2,3.8);g.moveTo(8.6,0);g.lineTo(8.6,3.2);g.stroke();
      g.restore();}
    // капи
    for(i=0;i<N.kapi.length;i++){var kp=N.kapi[i];
      if(kp.stanje==='ceka')continue;
      var kr=kp.stanje==='raste'?1.6+kp.t*3.6:5.2,ky=kp.stanje==='raste'?kp.yG+kr*.9:kp.y,kx=kp.x+(kp.stanje==='raste'&&kp.t>.7?Math.sin(t*46)*.8:0);
      g.fillStyle='#58aef0';g.strokeStyle='#17508a';g.lineWidth=1.3;g.lineJoin='round';
      g.beginPath();g.moveTo(kx,ky-kr*1.9);g.quadraticCurveTo(kx+kr*1.15,ky-kr*.2,kx+kr*.85,ky+kr*.35);g.arc(kx,ky+kr*.3,kr*.86,.05,Math.PI-.05);g.quadraticCurveTo(kx-kr*1.15,ky-kr*.2,kx,ky-kr*1.9);g.closePath();g.fill();g.stroke();
      g.fillStyle='rgba(255,255,255,.85)';krug2(g,kx-kr*.3,ky+kr*.1,kr*.24);g.fill();
    }
    // препреке
    for(i=0;i<N.prepreke.length;i++){var h=N.prepreke[i];
      if(h.pod){g.fillStyle='rgba(60,35,15,.18)';g.beginPath();g.ellipse(h.x,h.pod.y+.6,h.r*.9,2,0,0,7);g.fill();}
      else if(h.skace){ // сенка на поду изнад ког лети, да се види где ће пасти
        var ps=null;N.podovi.forEach(function(f){if(f.y>=h.y+h.r-1&&h.x>=f.x1&&h.x<=f.x2&&(!ps||f.y<ps.y))ps=f;});
        if(ps){var vis=Math.min(1,(ps.y-h.y)/60);g.fillStyle='rgba(60,25,35,'+(.24-vis*.14)+')';g.beginPath();g.ellipse(h.x,ps.y+.6,h.r*(1.05-vis*.4),2,0,0,7);g.fill();}}
      if(h.vrsta==='kamen'||h.vrsta==='mrva')kamen(g,h);else if(h.vrsta==='so'||h.vrsta==='secer')so(g,h);else if(h.vrsta==='zar')zar(g,h,t);else if(h.vrsta==='uljez')uljez(g,h);else if(h.vrsta==='mast'){h.boja='#ffab2e';h.raste===undefined||h.raste>=1?perla(g,h):(g.save(),g.globalAlpha=Math.min(1,h.raste),perla(g,h),g.restore());}else if(h.vrsta==='paket'){g.save();if(h.raste<1)g.globalAlpha=Math.max(.15,h.raste);paket(g,h);g.restore();}else if(h.vrsta==='zrnce')zrnce(g,h);else if(h.vrsta==='iskra')iskra(g,h);else if(h.vrsta==='prasina'||h.vrsta==='trun')prah(g,h);else perla(g,h);}
    // лик
    if(I.stanje==='cev'){var ct=cevTacka(I.cev.c,I.cev.nazad?1-I.cev.t:I.cev.t);
      g.fillStyle='rgba(255,255,255,.5)';krug2(g,ct.x,ct.y,9);g.fill();
      g.fillStyle=P.lik==='plavka'?'#2d63c8':'#22242e';g.strokeStyle='#fff';g.lineWidth=1.6;krug2(g,ct.x,ct.y,5.4);g.fill();g.stroke();
    }
    if(N.par){var pr=N.par; // детектив који чека свој ред (или слави кад су обоје на врху)
      g.fillStyle='rgba(60,35,15,.2)';g.beginPath();g.ellipse(pr.x,pr.y+.8,7.5,2.2,0,0,7);g.fill();
      g.save();if(!I.slavi)g.globalAlpha=.78;
      crtajLika(g,pr.lik,pr.x,pr.y-(I.slavi?Math.abs(Math.sin(I.slavi*9+1))*7:0),{smer:pr.x<I.x?1:-1,poza:I.slavi?'slavi':'stoji',hod:I.slavi?I.slavi*2.2:0,nagib:0});g.restore();
      if(N.blic>0){g.strokeStyle='rgba(255,204,51,'+N.blic+')';g.lineWidth=3;krug2(g,I.x,I.y-18,16+(1-N.blic)*34);g.stroke();} // круг који се шири око онога ко је дошао на ред
      if(!I.slavi&&I.stanje!=='cev'){var my=I.y-50-Math.abs(Math.sin(t*4))*3; // стрелица над оним чији је ред
        g.fillStyle='#ffcc33';g.strokeStyle='#171c44';g.lineWidth=1.4;g.lineJoin='round';g.beginPath();g.moveTo(I.x,my+7);g.lineTo(I.x+6,my-2);g.lineTo(I.x-6,my-2);g.closePath();g.fill();g.stroke();}
    }
    if(I.stanje!=='cev'&&!(I.neranjiv>0&&I.osam<=0&&Math.floor(t*14)%2)){
      var poza=I.slavi?'slavi':I.osam>0?'osam':I.stanje==='merd'?'penje':I.stanje==='vazduh'?'skok':I.ide?'hoda':'stoji';
      if(I.stanje!=='merd'){g.fillStyle='rgba(60,35,15,.2)';var sp=I.pod||I.saPoda;if(sp){g.beginPath();g.ellipse(I.x,sp.y+.8,7.5,2.2,0,0,7);g.fill();}}
      var vr=(I.raz||1)*(I.velik>0&&I.velik<1.3&&Math.floor(t*9)%2?.9:1); // пред крај таласа лик трепери између велике и мале величине
      g.save();if(vr!==1){g.translate(I.x,I.y);g.scale(vr,vr);g.translate(-I.x,-I.y);}
      crtajLika(g,I.lik||P.lik,I.x,I.y-(I.slavi?Math.abs(Math.sin(I.slavi*9))*7:0),{smer:I.smer,poza:poza,hod:I.slavi?I.slavi*2.2:I.hod,nagib:I.osam>0?Math.sin(I.osam*16)*.22:0});
      if(N.d.krug&&(I.x<18||I.x>W-18))crtajLika(g,I.lik||P.lik,I.x+(I.x<18?W:-W),I.y,{smer:I.smer,poza:poza,hod:I.hod,nagib:0}); // на ивици се лик види на оба краја
      g.restore();
      if(I.velik>0){g.fillStyle='#171c44';zaobljen(g,I.x-13,I.y-62,26,5,2.5);g.fill();g.fillStyle='#4fc45e';zaobljen(g,I.x-12,I.y-61,24*I.velik/VELIK,3,1.5);g.fill();}
    }
    if(N.d.mrak){ // мрак преко свега, са светлим круговима око лика, звездица, труња и циља
      if(!mrak||mrak.width!==platno.width||mrak.height!==platno.height){mrak=document.createElement('canvas');mrak.width=platno.width;mrak.height=platno.height;}
      var m=mrak.getContext('2d'),sv=svetlo();
      m.setTransform(1,0,0,1,0,0);m.globalCompositeOperation='source-over';m.clearRect(0,0,mrak.width,mrak.height);
      m.fillStyle='rgba(14,14,48,'+(.95-.8*sv)+')';m.fillRect(0,0,mrak.width,mrak.height);
      m.setTransform(raz,0,0,raz,0,0);m.globalCompositeOperation='destination-out';
      var rupa=function(x,y,r,a){var gr=m.createRadialGradient(x,y,r*.3,x,y,r);gr.addColorStop(0,'rgba(0,0,0,'+a+')');gr.addColorStop(1,'rgba(0,0,0,0)');m.fillStyle=gr;krug2(m,x,y,r);m.fill();};
      rupa(I.x,I.y-18,94,1);rupa(I.x,I.y-18,56,1);
      for(i=0;i<N.zvezde.length;i++)if(N.zvezde[i].ima)rupa(N.zvezde[i].x,N.zvezde[i].y,14,.95);
      for(i=0;i<N.prepreke.length;i++)rupa(N.prepreke[i].x,N.prepreke[i].y,12,.6);
      rupa(N.d.cilj[0]-4,N.d.cilj[1]-26,34,.95);
      g.setTransform(1,0,0,1,0,0);g.drawImage(mrak,0,0);g.setTransform(raz,0,0,raz,0,0);
      // Капија: зеница која се шири кад уђе светло
      var kx=322,ky=40,zr=7+sv*8;
      krug2(g,kx,ky,24);g.fillStyle='#171c44';g.fill();
      krug2(g,kx,ky,21);g.fillStyle='#4d8fd6';g.fill();
      g.strokeStyle='rgba(255,255,255,.35)';g.lineWidth=1.2;for(i=0;i<12;i++){var ua=i*Math.PI/6;g.beginPath();g.moveTo(kx+Math.cos(ua)*(zr+2),ky+Math.sin(ua)*(zr+2));g.lineTo(kx+Math.cos(ua)*19,ky+Math.sin(ua)*19);g.stroke();}
      krug2(g,kx,ky,zr);g.fillStyle='#0b0d26';g.fill();
      krug2(g,kx-zr*.35,ky-zr*.35,2.2);g.fillStyle='rgba(255,255,255,.9)';g.fill();
    }
    if(N.d.red){
      for(i=0;i<N.zvona.length;i++){var zo=N.zvona[i],zb=CB3[zo.b],nj=zo.t<1.2?Math.sin(zo.t*16)*(1-zo.t/1.2)*.5:0,naRedu=N.redI<N.d.red.length&&N.d.red[N.redI]===zo.b;
        g.save();g.translate(zo.x,zo.y-52);
        if(naRedu){g.fillStyle='rgba(255,255,255,.55)';krug2(g,0,16,17+Math.sin(t*5)*1.5);g.fill();}
        g.strokeStyle='#4f2d12';g.lineWidth=2.2;g.lineCap='round';g.beginPath();g.moveTo(0,-4);g.lineTo(0,3);g.stroke();
        g.rotate(nj);
        g.fillStyle=zb[0];g.strokeStyle=zb[1];g.lineWidth=1.6;g.lineJoin='round';
        g.beginPath();g.moveTo(-3,3);g.quadraticCurveTo(-9,6,-9.5,20);g.lineTo(-12,24);g.lineTo(12,24);g.lineTo(9.5,20);g.quadraticCurveTo(9,6,3,3);g.closePath();g.fill();g.stroke();
        g.fillStyle=zb[1];krug2(g,0,26.5,2.6);g.fill();
        g.fillStyle='#fff';g.font='800 10px "Shantell Sans","Golos Text",sans-serif';g.textAlign='center';g.fillText('ЦЗП'.charAt(zo.b),0,18.5);
        g.restore();}
      // ред звоњења: оно што је одзвоњено је пуно, оно што је на реду трепери
      var rn=N.d.red.length;g.fillStyle='#171c44';zaobljen(g,8,8,rn*20+8,26,8);g.fill();g.fillStyle=N.redGreska>0?'#ffd9d9':'#fff8e6';zaobljen(g,10,10,rn*20+4,22,6.5);g.fill();
      for(i=0;i<rn;i++){var rb=CB3[N.d.red[i]],rx=22+i*20,gotovo=i<N.redI,sad=i===N.redI;
        g.globalAlpha=gotovo||sad?1:.45;g.fillStyle=rb[0];g.strokeStyle=rb[1];g.lineWidth=sad?2.2:1.2;krug2(g,rx,21,sad?7.6+Math.sin(t*6)*.8:6.4);g.fill();g.stroke();
        g.fillStyle='#fff';g.font='800 8.5px "Shantell Sans","Golos Text",sans-serif';g.textAlign='center';g.fillText(gotovo?'✓':'ЦЗП'.charAt(N.d.red[i]),rx,24);g.globalAlpha=1;}
    }
    if(N.d.hvataj){g.fillStyle='#171c44';zaobljen(g,8,8,N.d.hvataj*17+9,24,7);g.fill();g.fillStyle='#fff8e6';zaobljen(g,10,10,N.d.hvataj*17+5,20,5.5);g.fill();
      for(i=0;i<N.d.hvataj;i++){var ax=21+i*17;
        if(i<N.uhvaceno)uljez(g,{x:ax,y:20,r:5.6,ugao:0,smer:0});
        else{g.setLineDash([2,3]);g.strokeStyle='rgba(47,90,20,.55)';g.lineWidth=1.2;krug2(g,ax,20,5.4);g.stroke();g.setLineDash([]);}}
    }
    if(N.d.vetar){var vv=vetar(),jv=Math.abs(vv)/N.d.vetar;
      N.vp=(N.vp||0)+vv*.05;
      g.strokeStyle='rgba(96,150,210,'+(.2+jv*.5)+')';g.lineWidth=1.6;g.lineCap='round';
      for(i=0;i<16;i++){var px=(((i*97+N.vp*(14+i%5*3))%400)+400)%400-20,py=(i*59)%440+16,dl=6+jv*22;
        g.beginPath();g.moveTo(px,py);g.lineTo(px-(vv>0?dl:-dl),py);g.stroke();}
      // показивач: стрелица која се окреће и расте са ветром
      g.save();g.translate(322,34);krug2(g,0,0,19);g.fillStyle='#171c44';g.fill();krug2(g,0,0,16.5);g.fillStyle='#e9f6ff';g.fill();
      var sm=vv>=0?1:-1,du=4+jv*9;g.fillStyle='#2d63c8';g.beginPath();g.moveTo(sm*(du+3),0);g.lineTo(sm*(du-4),-6);g.lineTo(sm*(du-4),-2.4);g.lineTo(-sm*du,-2.4);g.lineTo(-sm*du,2.4);g.lineTo(sm*(du-4),2.4);g.lineTo(sm*(du-4),6);g.closePath();g.fill();
      g.restore();
    }
    if(N.cevi.length&&I.stanje==='tlo'&&!I.slavi){var ck=cevKod(); // стрелица над отвором: „притисни горе”
      if(ck){var sx2=ck.nazad?ck.c.x2:ck.c.x1,sy2=(ck.nazad?ck.c.y2:ck.c.y1)-58-Math.abs(Math.sin(t*5))*5;
        g.fillStyle=CEVB[ck.c.b];g.strokeStyle='#171c44';g.lineWidth=1.5;g.lineJoin='round';
        g.beginPath();g.moveTo(sx2,sy2-8);g.lineTo(sx2+8,sy2+1);g.lineTo(sx2+3,sy2+1);g.lineTo(sx2+3,sy2+8);g.lineTo(sx2-3,sy2+8);g.lineTo(sx2-3,sy2+1);g.lineTo(sx2-8,sy2+1);g.closePath();g.fill();g.stroke();}}
    // честице и натписи
    for(i=0;i<N.cestice.length;i++){var q=N.cestice[i],o=1-q.t/q.zivi;
      if(q.vrsta==='zv'){g.fillStyle='rgba(255,204,51,'+o+')';zvezda(g,q.x,q.y,3.4,q.t*6);g.fill();}
      else if(q.vrsta==='kp'){g.fillStyle='rgba(88,174,240,'+o+')';krug2(g,q.x,q.y,1.9);g.fill();}
      else if(q.vrsta==='ul'){g.fillStyle='rgba(134,201,74,'+o+')';krug2(g,q.x,q.y,2.2);g.fill();}
      else if(q.vrsta==='mr'){g.fillStyle='rgba(214,160,86,'+o+')';g.fillRect(q.x-1.6,q.y-1.6,3.2,3.2);}
      else{g.fillStyle='rgba(255,250,240,'+o*.8+')';krug2(g,q.x,q.y,2.6-o);g.fill();}}
    g.textAlign='center';g.font='800 13px "Shantell Sans","Golos Text",sans-serif';g.lineJoin='round';
    for(i=0;i<N.natpisi.length;i++){var n=N.natpisi[i];g.globalAlpha=Math.min(1,(1-n.t/.9)*2);
      g.strokeStyle='#171c44';g.lineWidth=3;g.strokeText(n.tekst,stegni(n.x,20,W-20),n.y-n.t*26);g.fillStyle='#ffcc33';g.fillText(n.tekst,stegni(n.x,20,W-20),n.y-n.t*26);}
    g.globalAlpha=1;
  }

  /* ---------- ток игре ---------- */
  var radi=false,proslo=0,ost=0;
  function okvir(t){
    if(!radi)return;
    if(prikaz.hidden||document.hidden){pauza();return;}
    ost+=Math.min(.05,(t-proslo)/1000);proslo=t;
    while(ost>=KORAK&&radi){korak(KORAK);ost-=KORAK;}
    crtaj();
    if(radi)requestAnimationFrame(okvir);
  }
  function pokreni(){if(radi)return;radi=true;proslo=performance.now();ost=0;requestAnimationFrame(okvir);}
  function stani2(){radi=false;T.levo=T.desno=T.gore=T.dole=false;skokTrazen=0;crtajKrst();}

  function crtajStanje(){
    if(faza==='meni'){stanjeEl.innerHTML='<h1>Уз мердевине</h1>';return;}
    var s='';for(var i=0;i<SRCA;i++)s+='<i'+(i<srca?'':' class="nema"')+'></i>';
    stanjeEl.innerHTML='<button type="button" class="u-stani" aria-label="Пауза"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8.5 5.5v13M15.5 5.5v13"/></svg></button><span>Ниво <b>'+(nivo+1)+'</b></span><span class="u-srca" role="img" aria-label="Срца: '+srca+'">'+s+'</span><span>Поени: <b>'+poeni+'</b></span>';
  }
  // Имена класа табле иду са предметком u-, јер .vrh и слична имена на сајту већ значе нешто друго.
  function tabla(h,klasa){
    ploca.className='u-ploca'+(klasa?' u-'+klasa:'');ploca.innerHTML=h;ploca.hidden=false;ploca.scrollTop=0;
    var b=ploca.querySelector('.dugme-glavno');if(b&&!dodir)try{b.focus({preventScroll:true});}catch(e){}
  }
  function likSlika(ko){return '../../assets/img/telograd/lik-'+ko+'.webp';}
  function meni(){
    stani2();faza='meni';crtajStanje();
    if(odNivoa>NIVOI.length-1)odNivoa=0;
    nivo=odNivoa;ucitaj(nivo);
    crtaj();
    tabla('<h2>Уз мердевине</h2><p class="u-opis">Попни се кроз Телоград, спрат по спрат. Прескочи све што се котрља и скупи звездице.</p>'+
      '<div class="u-likovi" role="group" aria-label="Ко се пење?">'+['plavka','mracko'].map(function(k){
        return '<button type="button" data-lik="'+k+'" aria-pressed="'+(P.lik===k)+'"><img src="'+likSlika(k)+'" alt="" width="240" height="240"><b>'+LIK[k].ime+'</b></button>';}).join('')+'</div>'+
      '<div class="u-nivoi" role="group" aria-label="Од ког нивоа?" style="--kol:'+Math.ceil(NIVOI.length/Math.ceil(NIVOI.length/6))+'">'+NIVOI.map(function(d,i){
        return '<button type="button" data-nivo="'+i+'" aria-pressed="'+(i===odNivoa)+'"'+(P.zv[d.id]?' class="presao sve"':P.pr[d.id]?' class="presao"':'')+' aria-label="Ниво '+(i+1)+', '+esc(d.ime)+(P.zv[d.id]?', пређен са свим звездицама':P.pr[d.id]?', пређен':'')+'">'+(i+1)+'</button>';}).join('')+'</div>'+
      '<p class="t-sitno" id="u-odakle">'+odakle()+'</p>'+
      '<p class="t-sitno u-komande">'+(dodir?'Стрелице су лево, а скок десно.':'Стрелице: ходање и мердевине. Размак: скок.')+(P.naj?' Најбоље до сада: <b>'+P.naj+'</b>.':'')+'</p>'+
      '<div class="t-dugmad"><button type="button" class="dugme dugme-glavno" data-sta="nova">Крени</button></div>','meni');
  }
  function odakle(){var d=NIVOI[odNivoa];return 'Ниво '+(odNivoa+1)+': <b>'+esc(d.ime)+'</b> ('+esc(d.telo)+')';}
  function uvod(){
    stani2();faza='uvod';ucitaj(nivo);srca=SRCA;poeniNaPocetku=poeni;crtajStanje();crtaj();
    var d=N.d;
    tabla('<p class="u-nivo">Ниво '+(nivo+1)+(krug>1?' · круг '+krug:'')+'</p><h2>'+esc(d.ime)+' <small>('+esc(d.telo)+')</small></h2><p>'+esc(d.uvod)+'</p>'+
      '<div class="t-dugmad"><button type="button" class="dugme dugme-glavno" data-sta="igraj">Крени</button></div>','uvod');
  }
  function igraj(){ploca.hidden=true;faza='igra';crtajStanje();pokreni();}
  function pauza(){
    if(faza!=='igra')return;
    stani2();faza='pauza';
    tabla('<h2>Пауза</h2><div class="t-dugmad"><button type="button" class="dugme dugme-glavno" data-sta="nastavi">Настави</button><button type="button" class="dugme" data-sta="meni">Избор нивоа</button></div>','pauza');
  }
  function rekord(){if(poeni>P.naj){P.naj=poeni;Igre.sacuvaj();return true;}return false;}
  function vrh(){
    stani2();faza='vrh';
    var d=N.d,z=Igre.zitelj(d.zitelj),sve=skupljeno===N.zvezde.length,bonus=300+srca*100+(sve?200:0);
    poeni+=bonus;crtajStanje();
    var nov=z?Igre.upoznao(z):false,poslednji=nivo===NIVOI.length-1;
    P.pr[d.id]=1;if(sve)P.zv[d.id]=1;if(nivo+1>P.dokle)P.dokle=nivo+1;Igre.sacuvaj();
    rekord();crtaj();Igre.zraci(polje);if(poslednji)Igre.zvuk('kraj');
    tabla((z?'<img class="u-zitelj" src="'+Igre.slika(z.br)+'" alt="" width="192" height="192">':'')+
      '<p class="u-nivo">'+(N.par?'Плавка и Мрачко су стигли':LIK[P.lik].stigao)+' до врха!</p>'+
      (z?'<h2>'+esc(z.ime)+'</h2><p>'+esc(z.sta)+'</p>'+(nov?'<p class="t-nov">Ново у албуму</p>':''):'')+
      '<p class="t-sitno">'+(d.sve?'Тегле':'Звездице')+': '+skupljeno+' од '+N.zvezde.length+(sve?' (све!)':'')+' · Награда за врх: '+bonus+'</p>'+
      '<div class="t-dugmad"><button type="button" class="dugme dugme-glavno" data-sta="dalje">'+(poslednji?'Даље':'Следећи ниво')+'</button></div>','vrh');
  }
  function dalje(){
    if(nivo<NIVOI.length-1){nivo++;uvod();return;}
    faza='kraj';
    tabla('<h2>Цео Телоград је иза тебе!</h2><div class="u-svi">'+NIVOI.map(function(d){var z=Igre.zitelj(d.zitelj);return z?'<img src="'+Igre.slika(z.br)+'" alt="'+esc(z.ime)+'" title="'+esc(z.ime)+'" width="96" height="96">':'';}).join('')+'</div><p>Поени: <b>'+poeni+'</b>.'+(poeni>=P.naj?' То ти је најбоље до сада!':' Најбоље до сада: '+P.naj+'.')+'</p>'+
      '<p class="t-sitno">У следећем кругу све се котрља брже.</p>'+
      '<div class="t-dugmad"><button type="button" class="dugme dugme-glavno" data-sta="krug">Још један круг</button><button type="button" class="dugme" data-sta="meni">Избор нивоа</button></div>','kraj');
  }
  function krajIgre(){
    stani2();faza='kraj';rekord();crtaj();
    tabla('<h2>'+LIK[I&&I.lik||P.lik].ostao+' без срца</h2><p>Поени: <b>'+poeni+'</b>. Најбоље до сада: '+P.naj+'.</p>'+
      '<div class="t-dugmad"><button type="button" class="dugme dugme-glavno" data-sta="opet">Пробај поново</button><button type="button" class="dugme" data-sta="meni">Избор нивоа</button></div>','kraj');
  }
  ploca.addEventListener('click',function(e){
    var b=e.target.closest('button');if(!b)return;
    if(b.dataset.lik){P.lik=b.dataset.lik;Igre.sacuvaj();if(I)I.lik=P.lik;if(N&&N.par)N.par.lik=P.lik==='plavka'?'mracko':'plavka';ploca.querySelectorAll('[data-lik]').forEach(function(x){x.setAttribute('aria-pressed',x===b);});crtaj();return;}
    if(b.dataset.nivo){odNivoa=+b.dataset.nivo;ploca.querySelectorAll('[data-nivo]').forEach(function(x){x.setAttribute('aria-pressed',x===b);});
      nivo=odNivoa;ucitaj(nivo);crtaj();ploca.querySelector('#u-odakle').innerHTML=odakle();return;}
    var sta=b.dataset.sta;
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
  var TASTERI={ArrowLeft:'levo',ArrowRight:'desno',ArrowUp:'gore',ArrowDown:'dole',a:'levo',d:'desno',w:'gore',s:'dole',A:'levo',D:'desno',W:'gore',S:'dole'};
  window.addEventListener('keydown',function(e){
    if(prikaz.hidden||e.ctrlKey||e.metaKey||e.altKey)return;
    if(faza!=='igra'){if(faza==='pauza'&&(e.key==='Escape'||e.key==='p'||e.key==='P'))igraj();return;}
    if(TASTERI[e.key]){T[TASTERI[e.key]]=true;e.preventDefault();}
    else if(e.key===' '||e.key==='Spacebar'){if(!e.repeat)skokTrazen=.13;e.preventDefault();}
    else if(e.key==='Escape'||e.key==='p'||e.key==='P')pauza();
  });
  window.addEventListener('keyup',function(e){if(TASTERI[e.key])T[TASTERI[e.key]]=false;});
  window.addEventListener('blur',function(){T.levo=T.desno=T.gore=T.dole=false;});
  document.addEventListener('visibilitychange',function(){if(document.hidden)pauza();});

  // Крст: један прст клизи по њему, а смер зависи од тога где је прст у односу на средину.
  var prst=null;
  function crtajKrst(){['levo','desno','gore','dole'].forEach(function(s){krst.querySelector('.k-'+s).classList.toggle('on',T[s]);});}
  function smerPrsta(e){
    var r=krst.getBoundingClientRect(),dx=e.clientX-(r.left+r.width/2),dy=e.clientY-(r.top+r.height/2),d=Math.sqrt(dx*dx+dy*dy);
    T.levo=T.desno=T.gore=T.dole=false;
    if(d>r.width*.1){T.levo=dx<-d*.4;T.desno=dx>d*.4;T.gore=dy<-d*.4;T.dole=dy>d*.4;}
    crtajKrst();
  }
  krst.addEventListener('pointerdown',function(e){e.preventDefault();prst=e.pointerId;try{krst.setPointerCapture(prst);}catch(x){}smerPrsta(e);});
  krst.addEventListener('pointermove',function(e){if(e.pointerId===prst)smerPrsta(e);});
  function pusti(e){if(e.pointerId!==prst)return;prst=null;T.levo=T.desno=T.gore=T.dole=false;crtajKrst();}
  krst.addEventListener('pointerup',pusti);krst.addEventListener('pointercancel',pusti);
  skokDugme.addEventListener('pointerdown',function(e){e.preventDefault();if(faza==='igra')skokTrazen=.13;skokDugme.classList.add('on');});
  ['pointerup','pointercancel','pointerleave'].forEach(function(d){skokDugme.addEventListener(d,function(){skokDugme.classList.remove('on');});});
  [krst,skokDugme,platno].forEach(function(el){el.addEventListener('contextmenu',function(e){e.preventDefault();});});
  // Команде за прсте се покажу и на уређају који се није јавио као екран на додир.
  window.addEventListener('touchstart',function(){if(!dodir){dodir=true;teren.classList.add('dodir');meri();}},{passive:true});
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
  Igre.igre.merdevine={otvori:function(){
    meri();
    if(faza==='meni'||!N)meni();else if(faza==='igra')pauza();else crtaj();
  },meri:meri};
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(function(){if(!radi)crtaj();});
})();

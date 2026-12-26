// Телоград слагалице: слика из Телограда исечена на делове од дебелог картона.
// Дете превуче део, а он шкљоцне кад је близу свог места. Нема сата и не може да се изгуби.
// Кад је слика сложена, она оживи: слојеви се издигну и прате миша или прст, а испод стоји једна реченица о слици.
// Шта игрица памти (докле се стигло и шта је сложено) остаје само у овом прегледачу, под својим кључем.
(function(){
  var $=Igre.$,esc=Igre.esc,mirno=Igre.mirno,PI=Math.PI;
  var prikaz=$('p-slagalice'),teren=$('sl-teren'),dno=$('sl-dno'),vrh=$('sl-vrh'),scena=$('sl-scena'),ploca=$('sl-ploca'),stEl=$('sl-stanje'),
      krajEl=$('sl-kraj'),lid=$('sl-lid'),savet=$('sl-savet'),linija=$('sl-linija'),mapaEl=$('sl-mt'),lik=$('sl-lik'),likImg=lik.querySelector('img'),balon=$('sl-balon');
  var cd=dno.getContext('2d'),cv=vrh.getContext('2d'),cs=scena.getContext('2d');
  var PUT='../../assets/img/telograd/slagalice/',LIK='../../assets/img/telograd/lik-',FONT='"Shantell Sans","Golos Text",sans-serif';

  // Слике. vis је висина слике према ширини (положена .75, усправна 1.34). Свака има три величине, по дужој страни:
  // <id>.webp (2400), <id>-m.webp (1200) и <id>-s.webp (480). album је полица у избору слике.
  // mapa: где је место на мапи Телограда, [x, y, ширина, висина] у уделима мапе (само слике места).
  // Слојеви за крај: [фајл, висина изнад тла, оквир у великим слојевима, оквир у мањим (-m)].
  // Слојеви су шири од слике за руб (удео ширине слике, са сваке стране), да се при нагињању не види крај.
  // Оквир је [x, y, ширина, висина] као удео целе слике са рубом, а висина слоја је удео ширине слике.
  // zivo: слој који се на крају миче. 'srce' куца и сија (gde је средиште сјаја), 'dise' дише, 'njise' се њише око тачке oko.
  var SLIKE=[{id:'pumpa',album:'grad',ime:'Велика пумпа',telo:'срце и плућа',vis:.75,mapa:[.30692,.35292,.33482,.1875],
    recenica:'Велика пумпа гура крв кроз цео Телоград, а Бубањ у њеном зиду сам даје такт.',
    rub:.08,zivo:{sloj:'telo',vrsta:'srce',gde:[.5717,.4395]},
    slojevi:[['tlo',-.02,[0,0,1,1],[0,0,1,1]],
      ['zgrade',.01,[0,0,1,.44811],[0,0,1,.44933]],
      ['mostovi',.02,[.13602,.27106,.23755,.25763],[.13506,.26984,.23946,.26007]],
      ['mehovi',.038,[.05125,.4011,.94875,.40904],[.05077,.40049,.94923,.41026]],
      ['kicma',.05,[0,.337,.17672,.663],[0,.33578,.1772,.66422]],
      ['pumpa',.076,[.35297,.33944,.45977,.44994],[.35249,.33822,.46073,.45177]],
      ['telo',.078,[.47414,.33944,.19253,.22283],[.47318,.33822,.19444,.22466]]]},
   {id:'telograd',album:'grad',ime:'Цео Телоград',telo:'цело тело',vis:1.33929,
    recenica:'Телоград је град у твом телу: Велика пумпа је срце, Мехови су плућа, а Горњи град је мозак.',
    rub:.0797991,zivo:{sloj:'telo',vrsta:'srce',gde:[.503,.4413]},
    slojevi:[['tlo',-.02,[0,0,1,1],[0,0,1,1]],
      ['grad',.016,[.25289,.28252,.56804,.55859],[.2516,.28203,.56996,.56008]],
      ['kicma',.028,[.29782,.45929,.09628,.25323],[.29653,.45879,.09884,.25422]],
      ['mehovi',.038,[.32991,.43545,.35558,.07895],[.32863,.43496,.35815,.08044]],
      ['zubi',.046,[.15661,.7433,.68935,.2567],[.15533,.7428,.69191,.2572]],
      ['oko',.054,[.34596,0,.26765,.26216],[.34531,0,.26958,.26316]],
      ['krug',.064,[.63992,0,.17394,.214],[.63928,0,.17587,.2145]],
      ['pumpa',.074,[.42105,.41807,.16303,.1003],[.41977,.41708,.1656,.10228]],
      ['telo',.076,[.46727,.41807,.07253,.05214],[.46598,.41708,.07445,.05462]]]},
   {id:'pufnica',album:'zivotinje',ime:'Пуфница и Слаткица',telo:'пас и мачка',vis:.74667,
    recenica:'Пуфница види носом, а Слаткица види у сумрак и брковима мери рупе.',
    rub:.08,zivo:{sloj:'pas',vrsta:'dise'},
    slojevi:[['tlo',-.02,[0,0,1,1],[0,0,1,1]],
      ['kucica',.012,[.23707,0,.34387,.51471],[.23659,0,.34483,.51593]],
      ['ograda',.02,[.5704,.50613,.4296,.21017],[.56992,.5049,.43008,.21201]],
      ['macka',.04,[.7136,.43566,.05508,.14706],[.71264,.43382,.05651,.15074]],
      ['deca',.046,[.39703,.36275,.17768,.20159],[.39655,.36152,.17912,.20466]],
      ['merdevine',.056,[.55651,.46507,.12069,.53493],[.55556,.46446,.12261,.53554]],
      ['jez',.062,[.76389,.57475,.23611,.19118],[.76341,.57353,.23659,.19363]],
      ['pas',.078,[.41619,.72917,.12548,.27083],[.41571,.72794,.12739,.27206]]]},
   {id:'zvezda',album:'gimnastika',ime:'Звезда',telo:'цело тело у покрету',vis:.74667,
    recenica:'Звезда иде овако: рука, рука, нога, нога, као точак са четири жбице.',
    rub:.08,zivo:{sloj:'trenerica',vrsta:'njise',oko:[.6,.95]},
    slojevi:[['tlo',-.02,[0,0,1,1],[0,0,1,1]],
      ['klupa',.03,[.6092,.38419,.3908,.24632],[.60824,.38235,.39176,.24877]],
      ['devojcice',.05,[0,.35294,.33716,.40625],[0,.35172,.33812,.40931]],
      ['trenerica',.075,[.35776,.25184,.40709,.56801],[.35632,.25,.409,.57108]]]},
   {id:'kapija',album:'grad',ime:'Капија и Перон',telo:'око',vis:.75,mapa:[.32087,.00750,.33482,.18750],
    recenica:'Капија се у мраку рашири, а на светлу скупи, па на Перон стигне таман колико треба светлости.',
    rub:.08,zivo:{sloj:'zenica',vrsta:'siri'},
    slojevi:[['tlo',-.02,[0,0,1,1],[0,0,1,1]],
      ['kamen',.03,[.24425,.1978,.58621,.8022],[.2433,.19658,.58812,.80342]],
      ['zenica',.055,[.48467,.43407,.08908,.25824],[.48372,.43223,.091,.26129]],
      ['stene',.075,[.0,.65873,1.0,.34127],[.0,.65812,1.0,.34188]]]},
   {id:'cepici',album:'grad',ime:'Чепићи',telo:'чепићи, у оку',vis:.75047,mapa:[.62388,.02167,.29743,.16667],
    recenica:'Чепићи имају три тима, Црвени, Зелени и Плави, а мозак од њихових звонаца слаже све боје.',
    rub:.0802064,zivo:{sloj:'blizu',vrsta:'skace'},
    slojevi:[['tlo',-.02,[0,0,1,1],[0,0,1,1]],
      ['krug',.03,[.17999,.0,.58305,1.0],[.17912,.0,.58525,1.0]],
      ['okolo',.044,[.21302,.26098,.50551,.41768],[.21169,.25976,.50766,.42073]],
      ['blizu',.058,[.32025,.32561,.34035,.46707],[.31992,.32439,.34195,.46951]],
      ['deca',.078,[.37003,.37927,.21781,.62073],[.36973,.37805,.21935,.62195]]]},
   {id:'atelje',album:'grad',ime:'Атеље и Ваздушна капија',kratko:'Атеље и нос',telo:'мозак и нос',vis:.75047,mapa:[.04743,.14375,.29743,.16667],
    recenica:'Кроз Ваздушну капију ваздух улази у тело, а у Атељеу мозак слаже слику коју видиш.',
    rub:.0802064,zivo:{sloj:'cistaci',vrsta:'skace'},
    slojevi:[['tlo',-.02,[0,0,1,1],[0,0,1,1]],
      ['nos',.03,[.0,.39939,.48492,.60061],[.0,.39878,.48563,.60122]],
      ['atelje',.034,[.52034,.28049,.47966,.71951],[.51916,.27927,.48084,.72073]],
      ['slika',.06,[.62709,.53415,.17233,.27256],[.62644,.53293,.17433,.27439]],
      ['cistaci',.07,[.25945,.72317,.27908,.27683],[.25862,.72195,.28065,.27805]],
      ['sat',.085,[.76065,.59512,.23935,.40488],[.75958,.5939,.24042,.4061]]]},
   {id:'stanica',album:'grad',ime:'Главна станица',telo:'хипоталамус, у мозгу',vis:.75,mapa:[.16741,.24500,.33482,.18750],
    recenica:'Главна станица је мала као бадем, а пази на сан, глад, жеђ и топлоту.',
    rub:.08,zivo:{sloj:'leptir',vrsta:'siri',kol:.03},
    slojevi:[['tlo',-.02,[0,0,1,1],[0,0,1,1]],
      ['leptir',.012,[.72989,.17582,.27011,.28388],[.72893,.1746,.27107,.28694]],
      ['desno',.026,[.5364,.18681,.24377,.55495],[.53544,.18559,.24521,.55678]],
      ['toranj',.042,[.36973,.0,.20163,1.0],[.36877,.0,.20307,1.0]],
      ['levo',.052,[.18391,.42063,.26293,.57937],[.18295,.42002,.26437,.57998]],
      ['zir',.06,[.73755,.29121,.26245,.44567],[.73659,.28938,.26341,.44811]],
      ['kucica',.075,[.0,.71123,.25048,.28877],[.0,.71062,.25096,.28938]]]},
   {id:'gornji',album:'grad',ime:'Горњи град',telo:'мозак',vis:.75,mapa:[.55246,.25000,.42411,.23750],
    recenica:'У Горњем граду се мисли и памти, па он од свих органа троши највише шећера.',
    rub:.0799342,zivo:{sloj:'lampa',vrsta:'njise',oko:[.6825,.4087],kol:.2},
    slojevi:[['tlo',-.02,[0,0,1,1],[0,0,1,1]],
      ['zid',.036,[.36303,.0,.63697,1.0],[.36207,.0,.63793,1.0]],
      ['sisarka',.05,[.0,.0,.47462,.69475],[.0,.0,.4751,.69597]],
      ['lampa',.06,[.66906,.39866,.02682,.08059],[.66858,.39805,.02874,.08181]],
      ['strazar',.064,[.60441,.81074,.04693,.18926],[.60345,.80952,.04885,.19048]]]},
   {id:'radionica',album:'grad',ime:'Велика радионица',telo:'јетра',vis:.75,mapa:[.62500,.47083,.31250,.17500],
    recenica:'Велика радионица је највећа жлезда у телу и има стотину послова.',
    rub:.0799107,zivo:{sloj:'jetra',vrsta:'dise'},
    slojevi:[['tlo',-.02,[0,0,1,1],[0,0,1,1]],
      ['strazar',.008,[.59531,.0,.06418,.26068],[.59483,.0,.06513,.26129]],
      ['jetra',.038,[.23946,.0,.50623,.6685],[.23851,.0,.50766,.66911]],
      ['prozor',.052,[.35489,.42369,.26533,.23626],[.35345,.42247,.26724,.23932]],
      ['zbunje',.06,[.22941,.46093,.4545,.20757],[.22893,.46032,.45594,.20879]],
      ['pluca',.064,[.0,.0,.31082,.29487],[.0,.0,.3113,.29548]],
      ['kolibe',.085,[.18151,.75763,.27682,.24237],[.18103,.75702,.27778,.24298]]]},
   {id:'mlin',album:'grad',ime:'Млин',telo:'желудац',vis:.75,mapa:[.39230,.54000,.33482,.18750],
    recenica:'Млин меша и меље храну у кашу, па је мало по мало пушта даље, у црева.',
    rub:.08,zivo:{sloj:'mlin',vrsta:'dise'},
    slojevi:[['tlo',-.02,[0,0,1,1],[0,0,1,1]],
      ['ostrva',.012,[.1863,.0,.4818,.29426],[.18582,.0,.48372,.29548]],
      ['mlin',.044,[.29262,.4536,.44397,.36996],[.29215,.45299,.4454,.37118]],
      ['kolibe',.05,[.72557,.46764,.27443,.26435],[.7251,.46642,.2749,.26618]],
      ['crevo',.055,[.0,.46459,.43774,.53541],[.0,.46398,.4387,.53602]],
      ['kula',.078,[.0,.52747,.23515,.47253],[.0,.52625,.23563,.47375]],
      ['most',.085,[.67625,.79487,.32375,.20513],[.67529,.79365,.32471,.20635]]]},
   {id:'brda',album:'grad',ime:'Бубрежна брда',telo:'бубрези',vis:.75,mapa:[.09487,.58125,.44643,.25000],
    recenica:'Бубрежна брда чисте крв, а од онога што телу не треба праве мокраћу.',
    rub:.08,zivo:{sloj:'kule',vrsta:'dise'},
    slojevi:[['tlo',-.02,[0,0,1,1],[0,0,1,1]],
      ['kicma',.012,[.40613,.0,.1954,.61233],[.40517,.0,.19732,.61294]],
      ['brda',.03,[.0,.3083,1.0,.6917],[.0,.30647,1.0,.69353]],
      ['kule',.052,[.19732,.0,.57088,.56105],[.19636,.0,.5728,.56166]],
      ['cev',.068,[.57423,.57143,.17864,.42857],[.5728,.57021,.18103,.42979]],
      ['kost',.085,[.0,.72344,.2567,.27656],[.0,.72161,.25766,.27839]]]},
   {id:'donji',album:'grad',ime:'Доњи град',telo:'црева',vis:.75,mapa:[.30971,.77083,.40179,.22500],
    recenica:'Доњи град је најдужи део Телограда: ту се храна разлаже и улази у крв.',
    rub:.0798611,zivo:{sloj:'drugari',vrsta:'skace'},
    slojevi:[['tlo',-.02,[0,0,1,1],[0,0,1,1]],
      ['zdenac',.02,[.5,.0,.32519,.49023],[.49904,.0,.32759,.49206]],
      ['cev',.036,[.17625,.0,.35057,.3663],[.17529,.0,.35249,.36752]],
      ['kuce',.046,[.25814,.33516,.74186,.45604],[.25766,.33455,.74234,.45788]],
      ['klupa',.058,[.47031,.51648,.52969,.20879],[.46935,.51526,.53065,.21123]],
      ['drugari',.076,[.51772,.57875,.32902,.12759],[.51628,.57753,.33142,.13065]],
      ['kuca',.085,[.73707,.73565,.11063,.26435],[.73563,.73382,.11303,.26618]]]},
   {id:'skele',album:'grad',ime:'Скеле',telo:'кости',vis:.75,mapa:[.64286,.73750,.35714,.20000],
    recenica:'Скеле носе цело тело и чувају калцијум, а у њиховој средини рађају се крвна зрнца.',
    rub:.0800781,zivo:{sloj:'tocak',vrsta:'vrti'},
    slojevi:[['tlo',-.02,[0,0,1,1],[0,0,1,1]],
      ['most',.008,[.0,.0,.45163,.29792],[.0,.0,.45307,.29915]],
      ['kuce',.02,[.0,.50366,.39847,.16545],[.0,.50305,.39943,.16728]],
      ['kapija',.024,[.25,.0,.3046,.47192],[.24904,.0,.30651,.47253]],
      ['tocak',.038,[.3683,.2326,.13266,.20757],[.36782,.23077,.1341,.21001]],
      ['kost',.046,[.49186,.30464,.28305,.69536],[.49138,.30403,.28448,.69597]],
      ['skele',.064,[.42241,.47436,.32088,.52564],[.42146,.47375,.3228,.52625]],
      ['stena',.085,[.62308,.0,.37692,1.0],[.62261,.0,.37739,1.0]]]},
   {id:'tackica',album:'zivotinje',ime:'Тачкица и Ема',telo:'оцелот и слепи миш',vis:.74667,
    recenica:'Ема у мраку више види ушима него очима, а Тачкица се добро пење и плива.',
    rub:.08,zivo:{sloj:'mis',vrsta:'lebdi'},
    slojevi:[['tlo',-.02,[0,0,1,1],[0,0,1,1]],
      ['deca',.02,[.65757,.32414,.34243,.24877],[.65709,.32353,.34291,.25]],
      ['ocelot',.045,[.43774,.66912,.1341,.15074],[.43678,.66789,.13602,.15319]],
      ['mis',.07,[.0,.33088,.5067,.3076],[.0,.32966,.50766,.31005]],
      ['lisce',.085,[.0,.70221,1.0,.29779],[.0,.70098,1.0,.29902]]]},
   {id:'bela',album:'zivotinje',ime:'Бела и Мила',telo:'коњ и крава',vis:.74667,
    recenica:'Коњ види скоро у круг, а кад дрема, стоји на ногама и не падне.',
    rub:.08,zivo:{sloj:'konj',vrsta:'dise'},
    slojevi:[['tlo',-.02,[0,0,1,1],[0,0,1,1]],
      ['drveta',.012,[.7658,.0,.2342,.40686],[.76437,.0,.23563,.40809]],
      ['ograda',.035,[.0,.42647,.40709,.34926],[.0,.42525,.40805,.35172]],
      ['krava',.055,[.63745,.4473,.18343,.19118],[.63697,.44608,.18487,.19363]],
      ['konj',.065,[.46264,.44485,.19492,.22059],[.46169,.44363,.19732,.22304]],
      ['drvo',.085,[.0,.0,.31034,.356],[.0,.0,.3113,.35662]]]},
   {id:'smrcko',album:'zivotinje',ime:'Шмрцко и сова',telo:'јеж и сова',vis:.74667,
    recenica:'Сова окрене главу скоро до леђа, а јеж пред зиму једе више него икад.',
    rub:.08,zivo:{sloj:'sova',vrsta:'dise'},
    slojevi:[['tlo',-.02,[0,0,1,1],[0,0,1,1]],
      ['kucica',.014,[.23851,.0,.34531,.53431],[.23755,.0,.34674,.53554]],
      ['ograda',.026,[.56753,.58578,.43247,.41422],[.56705,.58456,.43295,.41544]],
      ['sanduk',.034,[.18247,.59007,.23659,.23039],[.18199,.58824,.23755,.23284]],
      ['merdevine',.044,[.48372,.47917,.1159,.3174],[.48276,.47794,.11782,.31985]],
      ['jez',.056,[.29741,.71507,.1159,.28493],[.29693,.71446,.11686,.28554]],
      ['sova',.066,[.59148,.28676,.09818,.25551],[.591,.28554,.09962,.25735]],
      ['orasi',.085,[.0,.0,.39847,.30882],[.0,.0,.39943,.31005]]]},
   {id:'orao',album:'zivotinje',ime:'Орао над језером',telo:'орао крсташ',vis:.74667,
    recenica:'Орао кружи у топлом ваздуху и пење се, а да не замахне крилима.',
    rub:.08,zivo:{sloj:'orao',vrsta:'lebdi'},
    slojevi:[['tlo',-.02,[0,0,1,1],[0,0,1,1]],
      ['levo',.03,[.0,.0,.38075,.72978],[.0,.0,.38123,.73039]],
      ['desno',.03,[.62835,.0,.37165,.67463],[.62739,.0,.37261,.67525]],
      ['deda',.052,[.20977,.41238,.1796,.58762],[.20881,.41176,.18199,.58824]],
      ['masa',.062,[.36207,.53431,.11015,.46569],[.36111,.53309,.11207,.46691]],
      ['orao',.085,[.39943,.0,.2318,.28125],[.39847,.0,.23372,.28186]]]},
   {id:'lepko',album:'zivotinje',ime:'Жаба Кре-Кре',telo:'жаба и лептири',vis:.75,
    recenica:'Жаба најбоље види оно што се мрда, а језик јој је бржи од трептаја.',
    rub:.0800514,zivo:{sloj:'zaba',vrsta:'dise'},
    slojevi:[['tlo',-.02,[0,0,1,1],[0,0,1,1]],
      ['golubarnik',.012,[.19013,.0,.21264,.46337],[.18966,.0,.2136,.46398]],
      ['paradajz',.02,[.0,.39866,.34052,.23565],[.0,.39805,.341,.23687]],
      ['curice',.036,[.4842,.32173,.30268,.42186],[.48372,.32112,.30364,.42369]],
      ['kamen',.044,[.25335,.70635,.21121,.29365],[.25287,.70574,.21264,.29426]],
      ['zaba',.056,[.30077,.63919,.13266,.15629],[.29981,.63858,.1341,.15751]],
      ['leptiri',.07,[.44109,.58913,.13602,.16789],[.44061,.58852,.13697,.16972]],
      ['plot',.085,[.0,.62821,1.0,.37179],[.0,.62759,1.0,.37241]]]},
   {id:'vuk',album:'zivotinje',ime:'Вук у снегу',telo:'вук',vis:.75,
    recenica:'Вук чује миша и испод снега, па скочи увис и зарони предњим шапама.',
    rub:.0800514,zivo:{sloj:'vuk',vrsta:'dise'},
    slojevi:[['tlo',-.02,[0,0,1,1],[0,0,1,1]],
      ['fenjeri',.02,[.48994,.18498,.51006,.17766],[.48946,.18437,.51054,.17949]],
      ['sto',.035,[.70642,.50611,.29358,.23138],[.70594,.50549,.29406,.23321]],
      ['belka',.048,[.61973,.4475,.11207,.2906],[.61877,.44689,.11398,.29304]],
      ['plavka',.054,[.44588,.37302,.18295,.35409],[.44444,.37241,.18582,.35531]],
      ['vuk',.072,[.14511,.31013,.31418,.47253],[.14464,.30891,.31513,.47497]],
      ['krzno',.088,[.0,.76435,1.0,.23565],[.0,.76313,1.0,.23687]]]},
   {id:'kapica',album:'zivotinje',ime:'Капица у блату',telo:'капибара и кајман',vis:.75,
    recenica:'Капибари су очи, уши и ноздрве при врху главе, па из воде вире као перископ.',
    rub:.0798611,zivo:{sloj:'kapibara',vrsta:'dise'},
    slojevi:[['tlo',-.02,[0,0,1,1],[0,0,1,1]],
      ['kuca',.012,[.0,.0,.4114,.66484],[.0,.0,.41188,.66545]],
      ['krokodili',.026,[.48563,.51709,.27299,.12759],[.48467,.51648,.2749,.12943]],
      ['momak',.03,[.16954,.31807,.16954,.40232],[.16858,.31746,.17146,.40415]],
      ['krokodil',.045,[.54502,.62088,.45498,.13309],[.54406,.62027,.45594,.13431]],
      ['most',.05,[.0,.49817,.49856,.50183],[.0,.49695,.49904,.50305]],
      ['kapibara',.064,[.70833,.61355,.13506,.15385],[.70785,.61172,.13602,.15629]],
      ['trska',.085,[.76245,.71306,.23755,.28694],[.76149,.71184,.23851,.28816]]]},
   {id:'roda',album:'zivotinje',ime:'Роде у гнезду',telo:'рода',vis:.75,
    recenica:'Одрасла рода скоро нема глас, па се поздравља клепетањем кљуна.',
    rub:.0798611,zivo:{sloj:'roda',vrsta:'dise'},
    slojevi:[['tlo',-.02,[0,0,1,1],[0,0,1,1]],
      ['gnezdo',.02,[.17577,.43529,.63649,.56471],[.17529,.43468,.63793,.56532]],
      ['rode',.036,[.19684,.28571,.43678,.34249],[.19636,.28449,.43774,.34554]],
      ['deca',.056,[.31178,.3895,.39368,.2674],[.31034,.38828,.39559,.26984]],
      ['roda',.076,[.55987,.0,.27969,.63919],[.55843,.0,.28161,.6398]]]},
   {id:'mostovi',album:'gimnastika',ime:'Мостови',telo:'цело тело у луку',vis:.74667,
    recenica:'У мосту тело стоји на рукама и ногама, а стомак гледа у плафон.',
    rub:.08,zivo:{sloj:'most',vrsta:'dise'},
    slojevi:[['tlo',-.02,[0,0,1,1],[0,0,1,1]],
      ['balkon',.008,[.48707,.0,.51293,.36152],[.48563,.0,.51437,.36275]],
      ['klupa',.026,[.64751,.35846,.35249,.22059],[.64655,.35662,.35345,.22304]],
      ['dalji',.036,[.20115,.40931,.4454,.22488],[.20019,.40809,.44732,.22794]],
      ['dalji2',.05,[.71552,.54779,.28448,.18137],[.71456,.54657,.28544,.18382]],
      ['ana',.068,[.4387,.57475,.36542,.42525],[.43774,.57353,.36686,.42647]],
      ['most',.082,[.0,.60294,.36159,.39706],[.0,.60172,.36207,.39828]]]},
   {id:'pingvin',album:'gimnastika',ime:'Пингвин на степенику',telo:'ноге и равнотежа',vis:.74667,
    recenica:'Маша силази низ степенике као пингвин, а Пуфница је чека.',
    rub:.08,zivo:{sloj:'pas',vrsta:'dise'},
    slojevi:[['tlo',-.02,[0,0,1,1],[0,0,1,1]],
      ['kucica',.012,[.1978,.0,.27059,.4185],[.19732,.0,.27203,.41912]],
      ['merdevine',.028,[.4114,.37561,.12931,.33824],[.41092,.375,.13027,.33946]],
      ['ana',.044,[.61925,.31924,.21456,.48407],[.61782,.31863,.21648,.48652]],
      ['deca',.056,[.15326,.51164,.29262,.48836],[.1523,.51103,.29406,.48897]],
      ['pas',.072,[.4751,.72059,.13985,.27941],[.47414,.71936,.14176,.28064]],
      ['orasi',.085,[.0,.0,.28879,.25184],[.0,.0,.28927,.25245]]]},
   {id:'skok',album:'gimnastika',ime:'Скок у шпагу',telo:'ноге и равнотежа',vis:.74667,
    recenica:'У скоку се ноге рашире у ваздуху, као низак кров.',
    rub:.08,zivo:{sloj:'trenerica',vrsta:'lebdi'},
    slojevi:[['tlo',-.02,[0,0,1,1],[0,0,1,1]],
      ['stepenice',.006,[.27299,.0,.53257,.36029],[.27203,.0,.53448,.36152]],
      ['klupa',.03,[.26437,.31863,.2227,.16912],[.26341,.3174,.22414,.17157]],
      ['trenerica',.06,[.54933,.0,.45067,.43566],[.54885,.0,.45115,.43627]],
      ['cure',.082,[.54981,.51838,.45019,.48162],[.54885,.51716,.45115,.48284]]]},
   {id:'kolut',album:'gimnastika',ime:'Колут уназад',telo:'леђа и равнотежа',vis:.74667,
    recenica:'Кад се тело окреће, течност у уву мало касни, па нам се после заврти у глави.',
    rub:.08,zivo:{sloj:'ana',vrsta:'njise',oko:[.5,.76]},
    slojevi:[['tlo',-.02,[0,0,1,1],[0,0,1,1]],
      ['stepenice',.006,[.5158,.24755,.12452,.28002],[.51533,.24632,.12548,.28186]],
      ['galerija',.018,[.62021,.0,.37979,.69118],[.61973,.0,.38027,.6924]],
      ['klupa',.032,[.73515,.52022,.26485,.15196],[.73467,.51838,.26533,.15441]],
      ['trenerica',.046,[.22126,.29902,.09722,.42525],[.22031,.29779,.09866,.4277]],
      ['masa',.064,[.6159,.53615,.16331,.2837],[.61494,.53554,.16475,.28554]],
      ['ana',.08,[.3386,.50797,.23276,.28431],[.33812,.50735,.23372,.28676]]]}];
  var ALBUMI=[['grad','Телоград'],['zivotinje','Животиње'],['gimnastika','Гимнастика']];
  var BROJEVI=[6,12,24,48,64,120]; // колико делова (на телефону до 24, а 120 само на рачунару: види tezine)
  // Мрежа за дати број делова: она у којој је део најближи квадрату (положена слика 6 = 3×2, усправна 6 = 2×3).
  function mreza(n,vis){
    var k,q,naj=null,nd=1e9;
    for(k=1;k<=n;k++){if(n%k)continue;q=Math.abs(Math.log(n/k/(k*vis)));if(q<nd-1e-9){nd=q;naj=[k,n/k];}}
    return naj;
  }

  /* ---------- шта се памти ---------- */
  var KLJUC='telograd-slagalice',pam={slika:'pumpa',n:12,okr:false,igre:{},gotovo:{},savet:0,senka:true,mapa:{},likSavet:0};
  try{var staro=JSON.parse(localStorage.getItem(KLJUC));if(staro)Object.keys(pam).forEach(function(k){if(k in staro)pam[k]=staro[k];});}catch(e){}
  ['igre','gotovo','mapa'].forEach(function(k){if(!pam[k]||typeof pam[k]!=='object')pam[k]={};}); // оштећен запис не сме да заустави игру
  pam.okr=pam.okr===true;if(BROJEVI.indexOf(pam.n)<0)pam.n=12;pam.savet=+pam.savet||0;pam.senka=pam.senka!==false;pam.likSavet=+pam.likSavet||0;
  function cuvaj(){try{localStorage.setItem(KLJUC,JSON.stringify(pam));}catch(e){}}
  function kljuc(id,n,okr){return id+'|'+n+(okr?'|o':'');}

  function ogr(v,a,b){return v<a?a:v>b?b:v;}
  function sat(){return performance.now();}
  function lako(p){return p<.5?4*p*p*p:1-Math.pow(-2*p+2,3)/2;}
  function slucaj(s){return function(){s|=0;s=s+0x6D2B79F5|0;var t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
  function delova(n){var j=n%10,d=n%100;return j===1&&d!==11?'део':j>=2&&j<=4&&(d<12||d>14)?'дела':'делова';}
  function zv(n){Igre.zvuk(n);}
  var DIGNI=[[494,0,.04,.035]],SPUST=[[196,0,.05,.04]],OKRET=[[587,0,.05,.05],[740,.045,.07,.05]],POMOC=[[880,0,.08,.05],[1175,.08,.16,.05]],
      SECI=[[220,0,.04,.05],[175,.05,.05,.05],[262,.11,.05,.04]],SREDI=[[392,0,.06,.04],[523,.06,.09,.04]];
  function skljoc(n){var f=Math.pow(2,n/6);return[[150,0,.05,.09],[660*f,.012,.05,.08],[990*f,.05,.11,.07]];}
  function iskok(i){var f=[392,494,587,659,784,988,1175][i%7];return[[f,0,.14,.08],[f*2,.02,.1,.03]];}
  var brojGresaka=0;
  function greska(e){brojGresaka++;if(window.console&&brojGresaka<20)console.error('Слагалице:',e&&e.stack||e);}
  // Круг никад не добија полупречник мањи од нуле: arc тада баца грешку.
  function krug(c,x,y,r){c.beginPath();c.arc(x,y,Math.max(0,r),0,2*PI);}
  function obl(c,x,y,w,h,r){r=Math.max(0,Math.min(r,w/2,h/2));c.beginPath();c.moveTo(x+r,y);c.lineTo(x+w-r,y);c.quadraticCurveTo(x+w,y,x+w,y+r);c.lineTo(x+w,y+h-r);
    c.quadraticCurveTo(x+w,y+h,x+w-r,y+h);c.lineTo(x+r,y+h);c.quadraticCurveTo(x,y+h,x,y+h-r);c.lineTo(x,y+r);c.quadraticCurveTo(x,y,x+r,y);c.closePath();}

  /* ---------- слике ---------- */
  var kes={};
  function ucitaj(url,na){
    var z=kes[url];
    if(z){if(z.gotovo)na(z.img);else z.ceka.push(na);return;}
    z=kes[url]={img:new Image(),ceka:[na],gotovo:false};
    function kraj(ok){var c=z.ceka;z.ceka=[];if(ok)z.gotovo=true;else delete kes[url];c.forEach(function(f){f(ok?z.img:null);});}
    z.img.onload=function(){kraj(true);};z.img.onerror=function(){kraj(false);};
    z.img.src=url;
  }

  /* ---------- сечење слике на делове ----------
     Мере су у уделима ширине слике: слика је широка 1 и висока G.vis. Ивица између два дела има једно дугме (три криве),
     окренуто насумично на једну или другу страну. Исто семе увек даје исте делове, па се започета слагалица може наставити. */
  function iseci(G){
    var K=G.K,R=G.R,cw=G.cw=1/K,ch=G.ch=G.vis/R,u=G.u=Math.min(cw,ch),rnd=slucaj(G.seme),c,r,V=[],Hr=[],d;
    G.mU=.36*u;
    function iv(ax,ay,dx,dy,L){
      var f=rnd()<.5?1:-1,T=.1,px=-dy,py=dx,m=L/2,a=j(),b=j(),cc=j(),e=j(),h=j(),o=[];
      function j(){return (rnd()*2-1)*.04;}
      function P(l,w){o.push(ax+dx*l+px*w*u*f,ay+dy*l+py*w*u*f);}
      P(0,0);P(.2*L,a);P(m+(b+e)*u,cc-T);P(m+(b-T)*u,cc+T);P(m+(b-e-2*T)*u,cc+3*T);P(m+(b-e+2*T)*u,cc+3*T);P(m+(b+T)*u,cc+T);P(m+(b+e)*u,cc-T);P(.8*L,h);P(L,0);
      return o;
    }
    for(r=0;r<R;r++){V[r]=[];for(c=0;c<K-1;c++)V[r][c]=iv((c+1)*cw,r*ch,0,1,ch);}
    for(r=0;r<R-1;r++){Hr[r]=[];for(c=0;c<K;c++)Hr[r][c]=iv(c*cw,(r+1)*ch,1,0,cw);}
    G.delovi=[];
    for(r=0;r<R;r++)for(c=0;c<K;c++){
      d={i:r*K+c,c:c,r:r,cx:(c+.5)*cw,cy:(r+.5)*ch,eg:r?Hr[r-1][c]:null,ed:c<K-1?V[r][c]:null,eb:r<R-1?Hr[r][c]:null,el:c?V[r][c-1]:null,
        rub:!c||!r||c===K-1||r===R-1,x:0,y:0,s:1,cs:1,ms:1,k:0,ug:0,cu:0,nag:0,diz:0,cd:0,alfa:1,tu:false,gore:false,leti:null,sp:[],sn:null};
      d.put=new Path2D();staza(d.put,d,G);
      G.delovi.push(d);
    }
  }
  function nap(p,a,ox,oy,x,y){
    if(!a){p.lineTo(x,y);return;}
    p.bezierCurveTo(a[2]-ox,a[3]-oy,a[4]-ox,a[5]-oy,a[6]-ox,a[7]-oy);p.bezierCurveTo(a[8]-ox,a[9]-oy,a[10]-ox,a[11]-oy,a[12]-ox,a[13]-oy);
    p.bezierCurveTo(a[14]-ox,a[15]-oy,a[16]-ox,a[17]-oy,a[18]-ox,a[19]-oy);
  }
  function naz(p,a,ox,oy,x,y){
    if(!a){p.lineTo(x,y);return;}
    p.bezierCurveTo(a[16]-ox,a[17]-oy,a[14]-ox,a[15]-oy,a[12]-ox,a[13]-oy);p.bezierCurveTo(a[10]-ox,a[11]-oy,a[8]-ox,a[9]-oy,a[6]-ox,a[7]-oy);
    p.bezierCurveTo(a[4]-ox,a[5]-oy,a[2]-ox,a[3]-oy,a[0]-ox,a[1]-oy);
  }
  // Обрис дела око његове средине: горе и десно ивице иду унапред, доле и лево уназад.
  function staza(p,d,G){
    var x0=-G.cw/2,y0=-G.ch/2,x1=-x0,y1=-y0;
    p.moveTo(x0,y0);nap(p,d.eg,d.cx,d.cy,x1,y0);nap(p,d.ed,d.cx,d.cy,x1,y1);naz(p,d.eb,d.cx,d.cy,x0,y1);naz(p,d.el,d.cx,d.cy,x0,y0);p.closePath();
  }

  /* ---------- сто, табла и мере ---------- */
  var W=0,H=0,g=1,T={x:0,y:0,w:0,h:0},rubT=10,lezi=true,stanje='meni',G=null,prljavo=true;
  var pod=document.createElement('canvas'),tabla=document.createElement('canvas'),podP=0;
  var nosim=null,nos=null,pom=null,samoIvice=false,bljes=[],isk=[];
  function tablaMere(){
    var bw,bh,vis=G?G.vis:.75,uspr=vis>1;
    rubT=Math.max(7,Math.min(W,H)*.02);lezi=W>=H*1.08;
    // усправна слика на положеном столу сме да заузме скоро целу висину, јер делови стају лево и десно од ње
    if(lezi){bh=Math.min(H-2*rubT-16,W*(uspr?.42:.5)*vis,uspr?H:H*.76);bw=bh/vis;T.x=(W-bw)/2;T.y=(H-bh)/2;}
    else{bw=Math.min(W-2*rubT-6,H*(uspr?.52:.46)/vis);T.x=(W-bw)/2;T.y=rubT+8;}
    // табла лежи на целим тачкама екрана, да сложени делови буду оштри
    T.w=Math.round(bw*g)/g;T.h=T.w*vis;T.x=Math.round(T.x*g)/g;T.y=Math.round(T.y*g)/g;
    likMere();
  }
  function Q(){return T.w*g;} // тачака екрана по ширини слике
  function sirM(sl){return sl.vis>1?1200/sl.vis:1200;} // ширина мање слике (-m)
  function kojaSlika(){return PUT+G.sl.id+(T.w*g*1.05>sirM(G.sl)*1.04?'':'-m')+'.webp';}
  function kuca(d){return[T.x+d.cx*T.w,T.y+d.cy*T.w];}
  function broj(){var n=0;G.delovi.forEach(function(d){if(d.tu)n++;});return n;}

  /* ---------- Плавка и Мрачко: бледа слика испод делова ----------
     Док поред табле стоји Плавка, на табли се назире цела слика. Кад је дете додирне, дође Мрачко и слика се сакрије.
     Лик је дугме испод платна са деловима (део у руци пролази преко њега), па се додир чита са платна,
     а тастатура и читач екрана раде са самим дугметом. Избор се памти. */
  var LK={x:0,y:0,v:60},senA=pam.senka?1:0,balonT=0,PALI=[[523,0,.07,.05],[784,.06,.12,.05]],GASI=[[523,0,.07,.05],[330,.06,.14,.05]];
  function likMere(){
    var v=LK.v=Math.round(ogr(Math.min(W,H)*.13,46,92)),L=T.x-rubT;
    if(lezi&&L>=v+14){LK.x=L-v-8;LK.y=Math.max(4,T.y-rubT);} // положен сто: лево уз таблу, при врху
    else{LK.x=Math.max(4,Math.min(W-v-6,T.x+T.w+rubT-v));LK.y=Math.min(H-v-6,T.y+T.h+rubT+8);} // усправан: испод табле, десно
    lik.style.left=LK.x+'px';lik.style.top=LK.y+'px';lik.style.width=lik.style.height=v+'px';
    balonMesto();
  }
  function uLiku(x,y,r){return !lik.hidden&&Math.hypot(x-LK.x-LK.v/2,y-LK.y-LK.v/2)<LK.v/2+(r||0);}
  // Део не остаје испод лика: помера се поред њега.
  function pored(x,y,r){
    var cx=LK.x+LK.v/2,cy=LK.y+LK.v/2,R=LK.v/2+r,dx=x-cx,dy=y-cy,q=Math.hypot(dx,dy);
    if(lik.hidden||q>=R)return null;
    if(q<1){dx=lezi?-1:0;dy=1;q=Math.hypot(dx,dy);}
    return[cx+dx/q*R,cy+dy/q*R];
  }
  function likOsvezi(){
    var vidi=!!(G&&G.img&&!G.gotova&&(stanje==='igra'||stanje==='uvod'||stanje==='meni'||stanje==='polica')),ko=pam.senka?'plavka':'mracko';
    lik.hidden=!vidi;
    if(lik.getAttribute('data-ko')!==ko){lik.setAttribute('data-ko',ko);likImg.src=LIK+ko+'.webp';}
    lik.disabled=stanje!=='igra';
    lik.setAttribute('aria-pressed',pam.senka);
    lik.setAttribute('aria-label',pam.senka?'Плавка показује бледу слику испод делова. Притисни и Мрачко ће је сакрити.':'Мрачко је сакрио бледу слику испод делова. Притисни и Плавка ће је вратити.');
    lik.title=pam.senka?'Сакриј бледу слику':'Покажи бледу слику';
    if(!vidi||stanje!=='igra'){balon.hidden=true;balonT=0;}
  }
  function senkaPromeni(){
    pam.senka=!pam.senka;cuvaj();likOsvezi();
    lik.classList.remove('sl-skok');void lik.offsetWidth;lik.classList.add('sl-skok');
    zv(pam.senka?PALI:GASI);
    reci(pam.senka?'Ево слике!':'Сакрио сам слику!',2.6);
  }
  function reci(t,sek){balon.textContent=t;balon.hidden=false;balonT=sek;balonMesto();trazi();}
  function balonMesto(){
    var uz=LK.x+LK.v<=T.x,l,d=LK.x+LK.v; // лик је лево од табле: балон иде испод њега; иначе лево од њега
    if(uz&&d>=170){balon.style.left='auto';balon.style.right=(W-d)+'px';balon.style.top=(LK.y+LK.v+10)+'px';balon.style.maxWidth=Math.min(250,d-8)+'px';} // десном ивицом уз лик, да не прекрије таблу
    else if(uz){l=Math.max(4,Math.min(LK.x,W-190));balon.style.left=l+'px';balon.style.right='auto';balon.style.top=(LK.y+LK.v+10)+'px';balon.style.maxWidth=Math.min(250,W-l-8)+'px';}
    else{balon.style.left='auto';balon.style.right=Math.max(4,W-LK.x+10)+'px';balon.style.top=Math.max(4,LK.y+LK.v/2-20)+'px';balon.style.maxWidth=Math.max(120,LK.x-18)+'px';}
  }
  lik.addEventListener('click',function(){if(stanje==='igra')senkaPromeni();});

  /* ---------- изглед дела ----------
     Лице: исечак слике, светла ивица горе лево и тамна доле десно (као притиснут картон) и благ сјај.
     Испод лица је бок картона, померен надоле, па део изгледа дебело. Светло увек долази одозго лево,
     зато окренут део има свој цртеж за сваки од четири положаја. */
  function lice(x,d,M){
    var S=G.img,IW=S.naturalWidth,m=G.mU,X0=Math.max(0,d.cx-G.cw/2-m),Y0=Math.max(0,d.cy-G.ch/2-m),X1=Math.min(1,d.cx+G.cw/2+m),Y1=Math.min(G.vis,d.cy+G.ch/2+m),
        q=Math.sqrt(M[0]*M[0]+M[1]*M[1]),o=Math.max(1,G.u*q*.02),b=G.cw/2+m*1.7,h=G.ch/2+m*1.7,e=(Math.max(G.cw,G.ch)/2+m)*q,gr;
    x.setTransform(M[0],M[1],M[2],M[3],M[4],M[5]);
    x.save();x.clip(d.put);
    x.drawImage(S,X0*IW,Y0*IW,(X1-X0)*IW,(Y1-Y0)*IW,X0-d.cx,Y0-d.cy,X1-X0,Y1-Y0);
    // сенка обрнутог облика пада унутар дела: светла са једне, тамна са друге стране
    x.fillStyle='#000';x.shadowBlur=o*1.2;
    x.shadowColor='rgba(255,250,235,.85)';x.shadowOffsetX=o;x.shadowOffsetY=o;
    x.beginPath();x.rect(-b,-h,2*b,2*h);staza(x,d,G);x.fill('evenodd');
    x.shadowColor='rgba(45,22,10,.62)';x.shadowOffsetX=-o;x.shadowOffsetY=-o;x.fill('evenodd');
    x.shadowColor='rgba(0,0,0,0)';x.shadowBlur=0;x.shadowOffsetX=x.shadowOffsetY=0;
    x.setTransform(1,0,0,1,M[4],M[5]);
    gr=x.createLinearGradient(-e,-e,e,e);gr.addColorStop(0,'rgba(255,255,255,.14)');gr.addColorStop(.45,'rgba(255,255,255,0)');gr.addColorStop(.6,'rgba(0,0,0,0)');gr.addColorStop(1,'rgba(0,0,0,.1)');
    x.fillStyle=gr;x.fillRect(-e,-e,2*e,2*e);
    x.restore();
  }
  function debljina(){return Math.round(ogr(G.u*T.w*.05,1.6,6)*g);}
  function sprajt(d,k){
    var z=d.sp[k];if(z)return z;
    var q=Q(),ww=((k&1)?G.ch:G.cw)+2*G.mU,hh=((k&1)?G.cw:G.ch)+2*G.mU,deb=debljina(),c=document.createElement('canvas'),
        cx=Math.ceil(ww*q/2)+2,cy=Math.ceil(hh*q/2)+2,co=Math.round(Math.cos(k*PI/2)),si=Math.round(Math.sin(k*PI/2)),i,p,x;
    c.width=2*cx+Math.ceil(deb*.3)+1;c.height=2*cy+deb+1;x=c.getContext('2d');
    for(i=deb;i>=1;i--){ // бок картона, одоздо навише
      p=i/deb;x.setTransform(q*co,q*si,-q*si,q*co,cx+i*.3,cy+i);
      x.fillStyle=i===deb?'#54402b':'rgb('+Math.round(216-64*p)+','+Math.round(190-68*p)+','+Math.round(148-66*p)+')';
      x.fill(d.put);
    }
    lice(x,d,[q*co,q*si,-q*si,q*co,cx,cy]);
    return d.sp[k]={c:c,cx:cx,cy:cy,deb:deb};
  }
  // Сенка дела: обрис нацртан ситно, па развучен, што га замути.
  function senka(d){
    if(d.sn)return d.sn;
    var F=Math.max(2,Math.round(3*g)),q=Q()/F,n=Math.ceil((Math.max(G.cw,G.ch)/2+G.mU)*q)+2,c=document.createElement('canvas'),x;
    c.width=c.height=2*n;x=c.getContext('2d');x.setTransform(q,0,0,q,n,n);x.fillStyle='#120a1e';x.fill(d.put);
    return d.sn={c:c,n:n,F:F};
  }
  function crtajDeo(c,d){
    var z=sprajt(d,d.k),sn=senka(d),s=d.s*(1+.07*d.diz),u=d.ug-d.k*PI/2,m=T.w/700,deb=z.deb/g*d.s,
        ox=deb*.3+(1+9*d.diz)*m,oy=deb+(1.5+17*d.diz)*m,ss=d.s*(1+.1*d.diz)*sn.F,co=Math.cos(d.ug)*ss,si=Math.sin(d.ug)*ss;
    c.globalAlpha=d.alfa*(.6-.28*d.diz);
    c.setTransform(co,si,-si,co,(d.x+ox)*g,(d.y+oy)*g);c.drawImage(sn.c,-sn.n,-sn.n);
    c.globalAlpha=d.alfa;
    co=Math.cos(u)*s;si=Math.sin(u)*s;
    c.setTransform(co,si,-si,co,d.x*g,d.y*g);c.drawImage(z.c,-z.cx,-z.cy);
  }

  /* ---------- послужавник са сложеним делом слике ---------- */
  function praviTablu(sve){
    var q=Q(),x;
    tabla.width=Math.ceil(T.w*g);tabla.height=Math.ceil(T.h*g);x=tabla.getContext('2d');
    G.delovi.forEach(function(d){if(d.tu||sve)lice(x,d,[q,0,0,q,d.cx*q,d.cy*q]);});
    x.setTransform(1,0,0,1,0,0);
    praviPod();
  }
  function naTablu(d){var q=Q(),x=tabla.getContext('2d');lice(x,d,[q,0,0,q,d.cx*q,d.cy*q]);x.setTransform(1,0,0,1,0,0);praviPod();}
  function praviPod(){
    var r=rubT,p=podP=Math.ceil((r+16)*g)/g,x,gr,i;
    pod.width=Math.ceil((T.w+2*p)*g);pod.height=Math.ceil((T.h+2*p)*g);
    x=pod.getContext('2d');x.setTransform(g,0,0,g,p*g,p*g);
    for(i=0;i<6;i++){x.fillStyle='rgba(12,6,24,.075)';obl(x,-r-i*1.6,-r-i*1.6+5,T.w+2*r+i*3.2,T.h+2*r+i*3.2,r*.8+i*1.6);x.fill();} // сенка на столу
    gr=x.createLinearGradient(-r,-r,T.w+r,T.h+r);gr.addColorStop(0,'#84505a');gr.addColorStop(1,'#4c2b3d');
    x.fillStyle=gr;obl(x,-r,-r,T.w+2*r,T.h+2*r,r*.8);x.fill();
    x.strokeStyle='rgba(255,228,196,.3)';x.lineWidth=1.2;obl(x,-r+.8,-r+.8,T.w+2*r-1.6,T.h+2*r-1.6,r*.75);x.stroke();
    x.fillStyle='#1c1430';x.fillRect(0,0,T.w,T.h);
    if(G.img&&senA>0){x.globalAlpha=.17*senA;x.drawImage(G.img,0,0,T.w,T.h);x.globalAlpha=1;} // бледа слика показује шта где иде (док је Плавка ту)
    gr=x.createLinearGradient(0,0,0,r*1.3);gr.addColorStop(0,'rgba(8,4,18,.6)');gr.addColorStop(1,'rgba(8,4,18,0)');x.fillStyle=gr;x.fillRect(0,0,T.w,r*1.3);
    gr=x.createLinearGradient(0,0,r*1.1,0);gr.addColorStop(0,'rgba(8,4,18,.5)');gr.addColorStop(1,'rgba(8,4,18,0)');x.fillStyle=gr;x.fillRect(0,0,r*1.1,T.h);
    x.setTransform(1,0,0,1,Math.round(p*g),Math.round(p*g));x.drawImage(tabla,0,0);
    x.setTransform(1,0,0,1,0,0);
    prljavo=true;
  }

  /* ---------- распоред делова око табле ---------- */
  // Слободна места лево, десно, изнад и испод табле, у највећој размери у којој има места за све делове.
  function mesta(n){
    var gap=rubT+10,z=[],L=T.x-gap,D=W-(T.x+T.w+gap),Gr=T.y-gap,Do=H-(T.y+T.h+gap),dim=G.okr?Math.max(G.cw,G.ch):0,
        x0=L>24?T.x-gap:3,x1=D>24?T.x+T.w+gap:W-3,s,m=[],sw,sh;
    if(L>24)z.push([3,3,L-3,H-6]);
    if(D>24)z.push([W-D,3,D-3,H-6]);
    if(Gr>24)z.push([x0,3,x1-x0,Gr-3]);
    if(Do>24)z.push([x0,H-Do,x1-x0,Do-3]);
    for(s=1;s>.3;s-=.03){
      sw=((dim||G.cw)+.36*G.u)*T.w*s;sh=((dim||G.ch)+.36*G.u)*T.w*s;m=[];
      z.forEach(function(q){var k=Math.floor(q[2]/sw),r=Math.floor(q[3]/sh),a,b;
        for(a=0;a<k;a++)for(b=0;b<r;b++)m.push([q[0]+(a+.5)*q[2]/k,q[1]+(b+.5)*q[3]/r,q[2]/k-sw,q[3]/r-sh]);});
      m=m.filter(function(p){return !(Math.abs(p[0]-LK.x-LK.v/2)<LK.v/2+sw*.42&&Math.abs(p[1]-LK.y-LK.v/2)<LK.v/2+sh*.42);}); // место под ликом остаје празно
      if(m.length>=n)break;
    }
    if(!m.length)m.push([W/2,H-Math.min(60,H*.2),W*.5,30]);
    return{s:ogr(s,.3,1),m:m};
  }
  // leteci: делови долете на своја места; uredno: без насумичног помераја, сваком месту најближи део („Среди”).
  function razbacaj(leteci,uredno){
    var sl=G.delovi.filter(function(d){return !d.tu;}),n=sl.length,cx=T.x+T.w/2,cy=T.y+T.h/2,md=Math.hypot(W,H),r,m,i,j,d,p,naj,nd,q,tesno,ax,ay,hx,hy;
    if(!n)return;
    r=mesta(n);m=r.m;
    m.forEach(function(p){p[4]=Math.hypot(p[0]-cx,p[1]-cy)+(uredno?0:Math.random()*.25*md);});
    m.sort(function(a,b){return a[4]-b[4];});
    if(m.length>n)m.length=n;
    tesno=m.length<n;
    if(!uredno)sl=Igre.promesaj(sl);
    for(i=0;i<n;i++){
      p=m[i%m.length];
      if(uredno){naj=0;nd=1e9;for(j=0;j<sl.length;j++){q=Math.hypot(sl[j].x-p[0],sl[j].y-p[1]);if(q<nd){nd=q;naj=j;}}d=sl.splice(naj,1)[0];}
      else d=sl[i];
      ax=tesno?Math.max(0,p[2])+34:uredno?0:Math.max(0,p[2])*.8;ay=tesno?Math.max(0,p[3])+34:uredno?0:Math.max(0,p[3])*.8;
      d.ms=r.s;d.nag=uredno?0:(Math.random()-.5)*.22;
      hx=((G.okr?Math.max(G.cw,G.ch):G.cw)/2+.32*G.u)*T.w*r.s+3;hy=((G.okr?Math.max(G.cw,G.ch):G.ch)/2+.32*G.u)*T.w*r.s+3; // цео део остаје на столу
      posalji(d,ogr(p[0]+(Math.random()-.5)*ax,hx,Math.max(hx,W-hx)),ogr(p[1]+(Math.random()-.5)*ay,hy,Math.max(hy,H-hy)),leteci?i:-1,n);
    }
  }
  function posalji(d,x,y,i,n){
    d.cs=d.ms;d.cd=0;d.cu=d.k*PI/2+d.nag;
    if(i<0||mirno){d.x=x;d.y=y;d.s=d.cs;d.ug=d.cu;d.diz=0;d.leti=null;}
    else d.leti={x0:d.x,y0:d.y,x1:x,y1:y,t:-i*Math.min(.03,.75/n)-Math.random()*.04,T:.5+Math.random()*.2,luk:1,na:null};
    prljavo=true;
  }

  /* ---------- почетак игре ---------- */
  function nova(sl,n,okr,nastavak){
    var t=mreza(n,sl.vis),kl=kljuc(sl.id,n,okr),sac=nastavak?pam.igre[kl]:null,ova;
    if(nosim)pusti(true);
    krajZatvori();mapaZatvori();
    if(sac&&(!Array.isArray(sac.tu)||sac.tu.length>=n))sac=null;
    ova=G={sl:sl,vis:sl.vis,n:n,K:t[0],R:t[1],okr:okr,kl:kl,seme:sac?sac.seme:Math.floor(Math.random()*2147483647),img:null,red:[],uvod:null,niz:0,zadnji:0,cista:0,gotova:false};
    iseci(G);
    if(sac)sac.tu.forEach(function(i){if(G.delovi[i])G.delovi[i].tu=true;});
    else pam.igre[kl]={seme:G.seme,tu:[]};
    pam.slika=sl.id;pam.n=n;pam.okr=okr;cuvaj();
    pom=null;samoIvice=false;bljes=[];isk=[];lidPokazi(false);savet.hidden=true;
    stanje='ucitava';alat();
    ploca.className='u-ploca sl-ploca';ploca.innerHTML='<h2>Слагалице</h2><p>Слика стиже…</p>';ploca.hidden=false;
    tablaMere();
    ucitaj(kojaSlika(),function(img){
      if(G!==ova||stanje!=='ucitava')return;
      if(!img){G=null;ploca.innerHTML='<h2>Слика није стигла</h2><p>Провери везу са интернетом, па пробај поново.</p><div class="t-dugmad"><button type="button" class="dugme dugme-glavno" data-sta="meni">Назад</button></div>';return;}
      G.img=img;pocni(!sac||!sac.tu.length);
    });
  }
  function pocni(novo){
    var h;
    ploca.hidden=true;teren.classList.remove('sl-meni');
    G.red=G.delovi.slice();
    G.delovi.forEach(function(d){if(d.tu)return;h=kuca(d);d.x=h[0];d.y=h[1];d.s=d.cs=1;d.ug=d.cu=0;d.diz=d.cd=0;d.k=G.okr?Math.floor(Math.random()*4):0;});
    G.uvod={t:0,novo:novo&&!mirno,pusteno:false,spr:0,sece:false};G.cista=G.uvod.novo?1:0;
    praviTablu(G.uvod.novo);
    stanje='uvod';alat();prljavo=true;trazi();
    setTimeout(function(){if(G&&!prikaz.hidden)slojevi(G.sl,velikiSlojevi(krajMere(G.sl)),function(){});},1800); // слојеви за крај стижу у позадини
  }
  // Увод: цела слика, па линије сечења, па делови одлете на сто. Цртежи делова се праве успут, по неколико у слици.
  function uvodKorak(dt){
    var u=G.uvod,kad=sat()+7,d,i,c,leti=false;
    u.t+=dt;
    while(u.spr<G.delovi.length&&sat()<kad){d=G.delovi[u.spr++];if(!d.tu){sprajt(d,d.k);senka(d);}}
    if(u.novo&&!u.pusteno){
      c=u.t<.6?1:Math.max(0,1-(u.t-.6)/.35);
      if(c!==G.cista){G.cista=c;prljavo=true;}
      if(!u.sece&&u.t>=.6){u.sece=true;zv(SECI);}
    }
    if(!u.pusteno&&u.spr>=G.delovi.length&&u.t>=(u.novo?1.05:.1)){
      u.pusteno=true;G.cista=0;
      if(u.novo)praviTablu(false);
      razbacaj(true,false);
      if(stanje==='uvod'){stanje='igra';likOsvezi();} // од сада се лик може и притиснути
    }
    if(u.pusteno){
      for(i=0;i<G.delovi.length;i++)if(G.delovi[i].leti){leti=true;break;}
      if(!leti){G.uvod=null;if(stanje==='igra')savetPokazi();}
    }
    return true;
  }

  /* ---------- петља: ради само док се нешто миче ---------- */
  var ceka=false,pre=0,gMax=2,spore=0,mereno=0,smanjeno=0;
  function trazi(){if(ceka)return;ceka=true;requestAnimationFrame(okvir);}
  // Ако цртање дуго не стиже (старији рачунар, велики екран), платна се праве са мање тачака:
  // слика је мало мекша, али се игра не сецка. Део у руци се због тога не испушта.
  function tempo(ms){
    var sad;
    if(ms>250||document.hidden)return; // застој (други језичак, учитавање) није мера
    mereno++;if(ms>45)spore++;
    if(mereno<30)return;
    sad=stanje==='kraj'&&S.m?S.m.gs:g;
    if(spore>=20&&!nosim&&sad>1.01&&sat()-smanjeno>2500){gMax=Math.max(1,sad*.7);smanjeno=sat();meri();}
    spore=mereno=0;
  }
  function okvir(t){
    ceka=false;
    if(prikaz.hidden){pre=0;return;}
    var dt=pre?ogr((t-pre)/1000,.001,.05):.016,jos=false;
    if(pre)tempo(t-pre);
    pre=t;
    try{jos=korak(dt);}
    catch(e){greska(e);}
    finally{crtaj();if(jos)trazi();else pre=0;} // следећа слика се тражи и кад корак или цртеж погреше
  }
  function korak(dt){
    var jos=false,i,d,l,p,bio,akt,x,y;
    if(balonT>0){balonT-=dt;jos=true;if(balonT<=0)balon.hidden=true;}
    if(stanje==='mapa')jos=mapaKorak(dt)||jos;
    if(G){
      if(G.img&&senA!==(pam.senka?1:0)){ // бледа слика се полако појави или нестане
        senA=mirno?(pam.senka?1:0):ogr(senA+(pam.senka?dt:-dt)/.3,0,1);praviPod();jos=true;
      }
      if(G.uvod)jos=uvodKorak(dt)||jos;
      if(nosim){
        d=nosim;
        nos.gore+=((nos.dodir&&(nos.mrdnuo||sat()-nos.t0>260)?1:0)-nos.gore)*Math.min(1,dt*13); // на додир део стоји изнад прста
        x=nos.px+nos.ux*d.s;y=Math.max(G.ch*T.w*.2,nos.py+nos.uy*d.s-nos.gore*(G.ch*T.w*.6+24));
        nos.vx+=((x-d.x)/dt-nos.vx)*Math.min(1,dt*9);
        d.x=x;d.y=y;d.cu=d.k*PI/2+ogr(nos.vx*.00025,-.15,.15);jos=true;
      }
      for(i=0;i<G.delovi.length;i++){
        d=G.delovi[i];if(d.tu)continue;
        bio=d.gore;akt=false;l=d.leti;
        if(l){
          akt=true;l.t+=dt;
          if(l.t<0){d.gore=true;if(!bio)prljavo=true;jos=true;continue;}
          p=Math.min(1,l.t/l.T);x=lako(p);d.x=l.x0+(l.x1-l.x0)*x;d.y=l.y0+(l.y1-l.y0)*x;if(l.luk)d.diz=Math.sin(PI*p)*l.luk;
          if(p>=1){d.leti=null;if(l.na)l.na(d);if(d.tu){jos=true;continue;}}
        }
        if(Math.abs(d.cs-d.s)>.003){d.s+=(d.cs-d.s)*Math.min(1,dt*14);akt=true;}else d.s=d.cs;
        if(!(d.leti&&d.leti.luk)){if(Math.abs(d.cd-d.diz)>.01){d.diz+=(d.cd-d.diz)*Math.min(1,dt*16);akt=true;}else d.diz=d.cd;}
        if(Math.abs(d.cu-d.ug)>.004){d.ug+=(d.cu-d.ug)*Math.min(1,dt*17);akt=true;}else d.ug=d.cu;
        d.gore=akt||d===nosim||!!(pom&&pom.d===d);
        if(d.gore!==bio)prljavo=true;
        if(akt)jos=true;
      }
      if(pom){pom.t+=dt;jos=true;if(pom.t>6&&nosim!==pom.d)pom=null;}
      for(i=bljes.length-1;i>=0;i--){bljes[i].t+=dt;if(bljes[i].t>=.38)bljes.splice(i,1);jos=true;}
    }
    for(i=isk.length-1;i>=0;i--){
      p=isk[i];p.t+=dt;jos=true;
      if(p.t>=p.T){isk.splice(i,1);continue;}
      if(p.t>0){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=p.g*dt;p.vx*=1-Math.min(1,dt*2);}
    }
    if(stanje==='kraj')jos=krajKorak(dt)||jos;
    return jos;
  }
  function crtaj(){
    try{
      if(prljavo){prljavo=false;crtajDno();}
      crtajVrh();
      if(S.vidi)crtajScenu();
    }catch(e){ // један погрешан цртеж не сме да заустави игру
      greska(e);
      [cd,cv,cs].forEach(function(c){try{c.restore();}catch(_){}c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.globalCompositeOperation='source-over';c.shadowColor='rgba(0,0,0,0)';});
    }
  }
  function crtajDno(){
    var c=cd,i,d,cekaju;
    c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.clearRect(0,0,dno.width,dno.height);
    if(stanje==='mapa'){crtajMapuDno(c);c.setTransform(1,0,0,1,0,0);return;}
    if(!G||!G.img||S.krije)return;
    cekaju=G.uvod&&G.uvod.novo&&!G.uvod.pusteno;
    c.drawImage(pod,Math.round((T.x-podP)*g),Math.round((T.y-podP)*g));
    if(G.cista>0){c.globalAlpha=G.cista;c.drawImage(G.img,T.x*g,T.y*g,T.w*g,T.h*g);c.globalAlpha=1;}
    if(!cekaju)for(i=0;i<G.red.length;i++){d=G.red[i];if(d.tu||d.gore)continue;d.alfa=samoIvice&&!d.rub?.13:1;crtajDeo(c,d);}
    c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;
  }
  function zvezdica(c,x,y,r,u){
    var i,a,rr;c.beginPath();
    for(i=0;i<8;i++){a=u+i*PI/4;rr=i%2?r*.38:r;c.lineTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr);}
    c.closePath();c.fill();
  }
  function crtajVrh(){
    var c=cv,i,d,q,p,a,h,s,co,si;
    c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.clearRect(0,0,vrh.width,vrh.height);
    if(stanje==='mapa')crtajMapuVrh(c);
    else if(G&&!S.krije){
      q=Q();c.lineJoin='round';
      if(pom){ // помоћ: место на табли светли
        d=pom.d;a=.5+.5*Math.sin(pom.t*6.5);h=kuca(d);
        c.setTransform(q,0,0,q,h[0]*g,h[1]*g);c.fillStyle='rgba(255,204,51,'+(.16+.14*a)+')';c.fill(d.put);
        c.lineWidth=(2.5+1.5*a)*g/q;c.strokeStyle='rgba(255,214,90,'+(.7+.3*a)+')';c.stroke(d.put);
      }
      for(i=0;i<G.red.length;i++){
        d=G.red[i];if(d.tu||!d.gore)continue;
        if(pom&&pom.d===d&&d!==nosim){ // и сам део има жути обруч
          a=.5+.5*Math.sin(pom.t*6.5);s=d.s*q;co=Math.cos(d.ug)*s;si=Math.sin(d.ug)*s;
          c.globalAlpha=1;c.setTransform(co,si,-si,co,d.x*g,d.y*g);c.lineWidth=(6+3*a)*g/s;c.strokeStyle='rgba(255,204,51,'+(.5+.4*a)+')';c.stroke(d.put);
        }
        d.alfa=samoIvice&&!d.rub?.13:1;crtajDeo(c,d);
      }
      c.globalAlpha=1;
      for(i=0;i<bljes.length;i++){ // бљесак дела који је управо легао
        p=bljes[i];a=Math.max(0,1-p.t/.38);h=kuca(p.d);c.setTransform(q,0,0,q,h[0]*g,h[1]*g);
        c.fillStyle='rgba(255,255,255,'+(.33*a)+')';c.fill(p.d.put);c.lineWidth=3*g/q;c.strokeStyle='rgba(255,244,199,'+a+')';c.stroke(p.d.put);
      }
      if(S.talas){
        p=S.talas;a=p.t/1.1;
        if(a<1){c.setTransform(g,0,0,g,0,0);c.save();c.beginPath();c.rect(T.x,T.y,T.w,T.h);c.clip();c.globalAlpha=(1-a)*.9;c.lineWidth=T.w*.07*(1-.5*a);c.strokeStyle='#fff4c7';krug(c,p.x,p.y,a*T.w*1.25);c.stroke();c.restore();}
      }
    }
    c.setTransform(g,0,0,g,0,0);
    for(i=0;i<isk.length;i++){p=isk[i];a=p.t/p.T;if(a<0)continue;c.globalAlpha=Math.max(0,1-a*a);c.fillStyle=p.b;zvezdica(c,p.x,p.y,p.r*(1-.5*a),p.u+a*3);}
    c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;
  }
  function iskre(x,y,v,n){
    var i,a,b;
    if(mirno)return;
    for(i=0;i<(n||9);i++){a=Math.random()*2*PI;b=(.6+Math.random()*.9)*v*2.2;
      isk.push({x:x,y:y,vx:Math.cos(a)*b,vy:Math.sin(a)*b-v*.6,g:v*5,t:-Math.random()*.05,T:.45+Math.random()*.35,r:(2.2+Math.random()*3)*ogr(v/55,1,2.4),u:Math.random()*PI,b:i%3?'#ffcc33':'#fff'});}
  }

  /* ---------- превлачење ---------- */
  var pc=document.createElement('canvas').getContext('2d');pc.setTransform(1000,0,0,1000,0,0);
  function tacka(e){var r=vrh.getBoundingClientRect();return{x:e.clientX-r.left,y:e.clientY-r.top};}
  // Највиши део под показивачем. На додир се узима и део поред кога је прст мало промашио.
  function podPrstom(x,y,dodir){
    var i,d,lx,ly,co,si,ux,uy,naj=null,nd=0,q;
    for(i=G.red.length-1;i>=0;i--){
      d=G.red[i];if(d.tu||d.leti||(samoIvice&&!d.rub))continue;
      lx=(x-d.x)/(d.s*T.w);ly=(y-d.y)/(d.s*T.w);co=Math.cos(d.ug);si=Math.sin(d.ug);ux=lx*co+ly*si;uy=-lx*si+ly*co;
      if(Math.abs(ux)<=G.cw/2+G.mU&&Math.abs(uy)<=G.ch/2+G.mU&&pc.isPointInPath(d.put,ux*1000,uy*1000))return d;
      if(dodir){q=Math.hypot(x-d.x,y-d.y);if(q<Math.max(24,G.u*T.w*d.s*.62)&&(!naj||q<nd)){naj=d;nd=q;}}
    }
    return naj;
  }
  function tolerancija(){return Math.max(13,G.u*T.w*(G.n<=12?.42:.34));}
  vrh.addEventListener('pointerdown',function(e){
    if(stanje==='kraj'){krajMis(e);return;}
    if(stanje==='mapa'){mapaDole(e);return;}
    if(stanje!=='igra'||nosim||(e.pointerType==='mouse'&&e.button!==0))return;
    var p=tacka(e),dodir=e.pointerType!=='mouse',d=podPrstom(p.x,p.y,false);
    if(!d&&uLiku(p.x,p.y,dodir?5:0)){e.preventDefault();senkaPromeni();return;} // додир на Плавку или Мрачка
    if(!d&&dodir)d=podPrstom(p.x,p.y,true);
    if(!d)return;
    e.preventDefault();
    try{vrh.setPointerCapture(e.pointerId);}catch(_){}
    nosim=d;nos={id:e.pointerId,ux:(d.x-p.x)/d.s,uy:(d.y-p.y)/d.s,x0:p.x,y0:p.y,px:p.x,py:p.y,t0:sat(),mrdnuo:false,dodir:e.pointerType!=='mouse',vx:0,gore:0,tocak:0};
    G.red.splice(G.red.indexOf(d),1);G.red.push(d);
    d.cs=1;d.cd=1;d.nag=0;d.cu=d.k*PI/2;d.gore=true;
    vrh.style.cursor='grabbing';
    zv(DIGNI);prljavo=true;trazi();
  });
  vrh.addEventListener('pointermove',function(e){
    if(stanje==='kraj'){krajMis(e);return;}
    if(stanje==='mapa'){mapaMrd(e);return;}
    if(!G)return;
    var p=tacka(e);
    if(nosim&&e.pointerId===nos.id){
      if(!nos.mrdnuo&&Math.hypot(p.x-nos.x0,p.y-nos.y0)>(nos.dodir?9:5))nos.mrdnuo=true;
      nos.px=p.x;nos.py=p.y;
      if(e.pointerType==='mouse'&&e.button===2&&(e.buttons&2))okreni(nosim); // десно дугме притиснуто док се део носи
      trazi();
    }else if(!nosim&&e.pointerType==='mouse')vrh.style.cursor=stanje!=='igra'?'':podPrstom(p.x,p.y,false)?'grab':uLiku(p.x,p.y,0)?'pointer':'';
  });
  function krajNosenja(e){
    if(stanje==='mapa'){mapaGore(e,e.type!=='pointerup');return;}
    if(nosim&&e.pointerId===nos.id)pusti(e.type!=='pointerup');
  }
  vrh.addEventListener('pointerup',krajNosenja);vrh.addEventListener('pointercancel',krajNosenja);vrh.addEventListener('lostpointercapture',krajNosenja);
  vrh.addEventListener('contextmenu',function(e){e.preventDefault();});
  vrh.addEventListener('wheel',function(e){
    if(!nosim||!G.okr)return;
    e.preventDefault();var t=sat();if(t-nos.tocak>170){nos.tocak=t;okreni(nosim);}
  },{passive:false});
  window.addEventListener('blur',function(){if(nosim)pusti(true);if(MP.d&&MP.d.nosi)mapaGore(null,true);});
  document.addEventListener('keydown',function(e){
    if(prikaz.hidden)return;
    var k=e.key;
    if(k==='Escape'||k==='Esc'){
      if(stanje==='igra'||stanje==='uvod'){if(nosim)pusti(true);meni();}
      else if(stanje==='meni'&&G&&G.img&&!G.gotova)nastavi();
      else if(stanje==='meni')polica();
      else if(stanje==='polica'&&G&&G.img&&!G.gotova)meni();
      else if(stanje==='mapa'){mapaZatvori();polica();}
      else if(stanje==='kraj')krajNazad();
    }else if(nosim&&G.okr&&(k===' '||k==='r'||k==='R'||k==='р'||k==='Р')){e.preventDefault();okreni(nosim);}
  });
  // silom: део се само спусти (прекинут додир, излазак из игре), без окретања и без шкљоцања.
  function pusti(silom){
    var d=nosim,h;if(!d)return;
    nosim=null;try{vrh.releasePointerCapture(nos.id);}catch(_){}
    vrh.style.cursor='';
    if(!silom&&G.okr&&!nos.mrdnuo&&sat()-nos.t0<500)okreni(d);
    h=kuca(d);
    if(!silom&&d.k===0&&Math.hypot(d.x-h[0],d.y-h[1])<tolerancija())sklopi(d);
    else spusti(d);
    trazi();
  }
  function okreni(d){
    d.k=(d.k+1)%4;if(d.k===0)d.ug-=2*PI;
    d.cu=d.k*PI/2;d.nag=0;zv(OKRET);trazi();
  }
  function spusti(d){
    var mx=G.cw*T.w*.3,my=G.ch*T.w*.3,m=Math.min(G.cw,G.ch)*T.w*.3,x=ogr(d.x,m,W-m),y=ogr(d.y,m,H-m),p=pored(x,y,m*1.25*d.ms);
    if(p){x=ogr(p[0],m,W-m);y=ogr(p[1],m,H-m);}
    d.cs=d.x>T.x-mx&&d.x<T.x+T.w+mx&&d.y>T.y-my&&d.y<T.y+T.h+my?1:d.ms; // на табли део остаје у пуној величини
    d.cd=0;d.cu=d.k*PI/2;
    if(x!==d.x||y!==d.y)d.leti={x0:d.x,y0:d.y,x1:x,y1:y,t:0,T:.18,luk:0,na:null};
    zv(SPUST);
  }
  function sklopi(d){var h=kuca(d);d.cs=1;d.cd=0;d.cu=0;d.leti={x0:d.x,y0:d.y,x1:h[0],y1:h[1],t:0,T:.1,luk:0,na:legao};}
  function ostaloIvica(){return G.delovi.some(function(d){return d.rub&&!d.tu;});}
  function legao(d){
    var h=kuca(d),t=sat();
    d.tu=true;d.gore=false;d.sp=[];d.sn=null;
    if(pam.igre[G.kl]){pam.igre[G.kl].tu.push(d.i);cuvaj();}
    naTablu(d);
    G.niz=t-G.zadnji<7000?Math.min(G.niz+1,10):0;G.zadnji=t;
    bljes.push({d:d,t:0});iskre(h[0],h[1],G.u*T.w);zv(skljoc(G.niz));
    if(pom&&pom.d===d)pom=null;
    if(samoIvice&&!ostaloIvica())samoIvice=false;
    if(!savet.hidden){savet.hidden=true;pam.savet=Math.max(pam.savet,G.okr?2:1);cuvaj();}
    osvezi();
    if(pam.likSavet<2&&broj()===2&&G.n>2){ // у прве две игре лик се сам јави
      pam.likSavet++;cuvaj();reci(pam.senka?'Ја ти показујем слику. Додирни ме за тежу игру.':'Сакрио сам слику. Додирни ме и Плавка ће је вратити.',6);
    }
    if(broj()===G.n)zavrsi(d);
  }

  /* ---------- дугмад на траци ---------- */
  var IK={slika:'<path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12z"/><circle cx="12" cy="12" r="2.8"/>',
    ivice:'<path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/>',
    sredi:'<path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z"/>',
    pomoc:'<path d="M9.5 17.5h5M10.5 20.5h3M8.3 14A6 6 0 1 1 15.7 14c-.8.8-1.2 1.6-1.2 2.5h-5c0-.9-.4-1.7-1.2-2.5z"/>',
    izbor:'<path d="M4 7h16M4 12h16M4 17h16"/>'};
  function dug(sta,ime,opis){
    return '<button type="button" class="sl-d" data-sta="'+sta+'" title="'+opis+'" aria-label="'+opis+'"'+(sta==='slika'||sta==='ivice'?' aria-pressed="false"':'')+
      '><svg viewBox="0 0 24 24" aria-hidden="true">'+IK[sta]+'</svg><span>'+ime+'</span></button>';
  }
  function alat(){
    likOsvezi();
    if(!G||!G.img||stanje==='kraj'||stanje==='ucitava'||stanje==='mapa'){stEl.innerHTML='<h1>Слагалице</h1>';linija.style.width='0';return;}
    stEl.innerHTML='<span class="sl-mera" id="sl-mera"></span><span class="sl-dugmad">'+dug('slika','Слика','Погледај целу слику')+
      (G.K>2&&G.R>2?dug('ivice','Ивице','Покажи само делове са ивице'):'')+dug('sredi','Среди','Поређај делове око табле')+
      dug('pomoc','Помоћ','Покажи где иде један део')+dug('izbor','Избор','Избор слагалице')+'</span>';
    osvezi();
  }
  function osvezi(){
    var b=broj(),m=$('sl-mera'),i=stEl.querySelector('[data-sta="ivice"]'),s=stEl.querySelector('[data-sta="slika"]');
    if(m)m.innerHTML='<b>'+b+'</b> од '+G.n;
    linija.style.width=(b/G.n*100)+'%';
    if(i)i.setAttribute('aria-pressed',samoIvice);
    if(s)s.setAttribute('aria-pressed',!lid.hidden);
  }
  stEl.addEventListener('click',function(e){
    var b=e.target.closest('button'),sta;if(!b||!G)return;
    sta=b.dataset.sta;
    if(sta==='izbor'){if(nosim)pusti(true);meni();return;}
    if(stanje!=='igra')return;
    if(sta==='slika')lidPokazi(lid.hidden);
    else if(sta==='ivice'){samoIvice=!samoIvice&&ostaloIvica();prljavo=true;osvezi();trazi();}
    else if(sta==='sredi'){if(nosim)pusti(true);razbacaj(true,true);zv(SREDI);trazi();}
    else if(sta==='pomoc')pomozi();
  });
  function lidPokazi(da){
    if(da&&G){
      lid.innerHTML='<img src="'+PUT+G.sl.id+'-m.webp" alt="Цела слика: '+esc(G.sl.ime)+'" width="'+Math.round(sirM(G.sl))+'" height="'+Math.round(sirM(G.sl)*G.vis)+'"><span>Додирни слику да је склониш</span>';
      lid.style.width='min(86%,calc((100vh - 10rem)/'+G.vis+'),40rem)';
    }
    lid.hidden=!da;
    if(G&&$('sl-mera'))osvezi();
  }
  lid.addEventListener('click',function(){lidPokazi(false);});
  function susedi(d){
    var n=0,D=G.delovi,K=G.K;
    if(d.c>0&&D[d.i-1].tu)n++;if(d.c<K-1&&D[d.i+1].tu)n++;if(d.r>0&&D[d.i-K].tu)n++;if(d.r<G.R-1&&D[d.i+K].tu)n++;
    return n;
  }
  // Помоћ: један део и његово место на табли засветле. Бира се део уз већ сложене, или са ивице.
  function pomozi(){
    var naj=null,nb=-1;
    G.delovi.forEach(function(d){if(d.tu||d.leti||(samoIvice&&!d.rub))return;var b=Math.random()*.6+(d.rub?.8:0)+susedi(d)*1.2;if(b>nb){nb=b;naj=d;}});
    if(!naj)return;
    pom={d:naj,t:0};G.red.splice(G.red.indexOf(naj),1);G.red.push(naj);prljavo=true;zv(POMOC);trazi();
  }
  function savetPokazi(){
    var t=G.okr?(pam.savet<2?'Додирни део да се окрене, па га превуци на његово место.':''):(pam.savet<1?'Превуци део на његово место. Кад је близу, сам шкљоцне.':'');
    savet.textContent=t;savet.hidden=!t;savetMesto();
  }
  function savetMesto(){savet.style.left=(T.x+T.w/2)+'px';savet.style.top=(T.y+T.h-8)+'px';savet.style.maxWidth=Math.max(120,T.w-16)+'px';} // савет стоји на табли, не преко делова

  /* ---------- крај: слика оживи ----------
     Слика стоји у раму на једном платну. Платно се нагиње за мишем или прстом (као кад се притисне угао слике),
     а слојеви се по њему померају сразмерно својој висини, па изгледају издигнуто. Док слика мирује
     слојеви су тачно на свом месту, па је призор исти као сложена слика. */
  var S={vidi:false,krije:false,t:0,faza:0,sl:null,igra:null,L:null,flat:null,m:null,od:null,nx:0,ny:0,mx:0,my:0,mis:-1e9,poj:0,okv:0,
      t1:0,t2:0,otk:0,brOtk:0,puls:0,talas:null,veliki:false,cekaSloj:0,bezSlojeva:false};
  var NAG=9.5*PI/180,PAR=2;
  function krajMere(sl){ // где стоје оживела слика и табла са реченицом: на широком екрану табла је са стране
    var VIS=sl.vis,sa=W>H*1.45,mk=.075,kw=0,aw,ah,ww,cw,chh;
    if(sa){kw=ogr(W*.26,250,380);aw=W-kw-22;ah=H-8;}
    else{aw=W-10;ah=H-(krajEl.hidden?170:krajEl.offsetHeight)-20;}
    ww=Math.max(100,Math.min(aw/(1+2*mk),ah/(VIS+2*mk)));cw=ww*(1+2*mk);chh=ww*(VIS+2*mk);
    return{sa:sa,kw:kw,ww:ww,vis:VIS,mg:ww*mk,cw:cw,ch:chh,x:sa?4+(aw-cw)/2:(W-cw)/2,y:sa?(H-chh)/2:Math.max(2,(ah-chh)/2),
      gs:Math.min(window.devicePixelRatio||1,gMax,Math.sqrt(5e6/(cw*chh)))};
  }
  function velikiSlojevi(m){return m.ww*Math.max(1,m.vis)*m.gs>1000;} // мањи слојеви су рађени за слику чија је дужа страна 900 тачака, већи за 1800
  // Мека сенка слоја: његов обрис смањен, па развучен.
  function senkaSloja(img){
    var w=Math.max(8,Math.round(img.naturalWidth/14)),h=Math.max(8,Math.round(img.naturalHeight/14)),a=document.createElement('canvas'),b=document.createElement('canvas'),x;
    a.width=w+8;a.height=h+8;x=a.getContext('2d');x.drawImage(img,4,4,w,h);x.globalCompositeOperation='source-in';x.fillStyle='#160a24';x.fillRect(0,0,a.width,a.height);
    b.width=a.width*3;b.height=a.height*3;x=b.getContext('2d');x.drawImage(a,0,0,b.width,b.height);
    return{c:b,pw:4/w,ph:4/h};
  }
  function slojevi(sl,veliki,na){
    var ime='_'+(veliki?'v':'m'),z=sl[ime],ost,lose=false;
    if(z){if(z.gotovo)na(z);else z.ceka.push(na);return;}
    if(!sl.slojevi.length){na(null);return;} // слика без слојева на крају само добије рам
    z=sl[ime]={L:[],ceka:[na],gotovo:false};ost=sl.slojevi.length;
    sl.slojevi.forEach(function(s,i){
      ucitaj(PUT+sl.id+'-'+s[0]+(veliki?'':'-m')+'.webp',function(img){
        var c;
        if(img)z.L[i]={f:s[0],z:s[1],o:s[veliki?2:3],img:img,sen:i&&!(sl.zivo&&sl.zivo.vrsta==='srce'&&s[0]===sl.zivo.sloj)?senkaSloja(img):null};else lose=true;
        if(--ost)return;
        c=z.ceka;z.ceka=[];
        if(lose)delete sl[ime];else z.gotovo=true;
        c.forEach(function(f){f(lose?null:z);});
      });
    });
  }
  function zavrsi(zadnji){
    var id=G.sl.id,kl=G.n+(G.okr?'o':'');
    pam.gotovo[id]=pam.gotovo[id]||{};pam.gotovo[id][kl]=(pam.gotovo[id][kl]||0)+1;delete pam.igre[G.kl];cuvaj();
    G.gotova=true;pom=null;samoIvice=false;lidPokazi(false);savet.hidden=true;
    kraj(G.sl,{n:G.n,okr:G.okr},kuca(zadnji));
  }
  // igra: шта је управо сложено (или null кад се слика само гледа из избора); odakle: место последњег дела.
  function kraj(sl,igra,odakle,nazad){
    S.nazad=nazad||'';S.sl=sl;S.igra=igra;S.t=0;S.faza=igra?0:1;S.vidi=false;S.krije=false;S.poj=0;S.okv=0;S.nx=S.ny=0;S.L=null;S.t1=S.t2=0;S.otk=0;S.brOtk=0;S.puls=0;S.mis=-1e9;
    S.bezSlojeva=false;S.cekaSloj=0;S.talas=odakle?{x:odakle[0],y:odakle[1],t:0}:null;S.flat=igra?G.img:null;
    stanje='kraj';alat();ploca.hidden=true;teren.classList.remove('sl-meni');
    krajTekst();krajEl.hidden=false;
    krajMeri();
    if(odakle){iskre(T.x+T.w/2,T.y+T.h/2,T.w*.16,26);zv('par');}
    if(!igra)ucitaj(PUT+sl.id+(S.veliki?'':'-m')+'.webp',function(img){
      if(stanje!=='kraj'||S.sl!==sl||S.flat)return;
      if(!img){krajZatvori();meni();return;}
      S.flat=img;trazi();
    });
    trazi();
  }
  function sledeca(n){
    return tezine().filter(function(z){return z>n;})[0]||0;
  }
  function krajTekst(){
    var sl=S.sl,ig=S.igra,h='<h2>'+esc(sl.ime)+'</h2><p>'+esc(sl.recenica)+'</p>',d='',teza,naMapu;
    if(ig){
      teza=sledeca(ig.n);naMapu=!!sl.mapa&&!pam.mapa[sl.id]; // сложено место још није на мапи Телограда
      h+='<p class="t-sitno">Сложено: '+ig.n+' '+delova(ig.n)+(ig.okr?', са окретањем':'')+'.</p>';
      if(naMapu)d+='<button type="button" class="dugme dugme-glavno" data-sta="mapa">Стави на мапу</button>';
      if(teza)d+='<button type="button" class="dugme'+(naMapu?'':' dugme-glavno')+'" data-sta="teza" data-n="'+teza+'">Сложи '+teza+' '+delova(teza)+'</button>';
      if(!naMapu)d+='<button type="button" class="dugme'+(teza?'':' dugme-glavno')+'" data-sta="opet">Још једном</button>';
    }
    d+='<button type="button" class="dugme'+(ig?'':' dugme-glavno')+'" data-sta="izbor">'+(ig?'Слике':'Назад')+'</button>';
    krajEl.innerHTML=h+'<div class="t-dugmad">'+d+'</div>';
  }
  function krajMeri(){
    var m,sl=S.sl,vel;
    krajEl.className='sl-kraj'+(S.faza<3?' sl-ceka':'');krajEl.style.width='';
    if(W>H*1.45){krajEl.classList.add('sl-strana');krajEl.style.width=ogr(W*.26,250,380)+'px';}
    m=S.m=krajMere(sl);
    scena.width=Math.round(m.cw*m.gs);scena.height=Math.round(m.ch*m.gs);
    scena.style.width=m.cw+'px';scena.style.height=m.ch+'px';scena.style.left=m.x+'px';scena.style.top=m.y+'px';
    vel=S.veliki=velikiSlojevi(m);
    slojevi(sl,vel,function(z){
      var stari=S.L;
      if(stanje!=='kraj'||S.sl!==sl||S.veliki!==vel)return;
      if(!z){S.bezSlojeva=true;return;}
      S.L=z.L.map(function(l,i){var s=stari&&stari[i];return{f:l.f,z:l.z,o:l.o,img:l.img,sen:l.sen,h:s?s.h:0,v:s?s.v:0,kren:s?s.kren:false,tk:s?s.tk:0};});
      trazi();
    });
  }
  function krajPokazi(){
    var m=S.m,d=document.createElement('div');
    krajEl.classList.remove('sl-ceka');zv('kraj');S.otk=-1.3;
    d.style.cssText='position:absolute;z-index:4;width:0;height:0;left:'+(m.x+m.cw/2)+'px;top:'+(m.y+m.ch/2)+'px';
    teren.appendChild(d);Igre.zraci(d);setTimeout(function(){d.remove();},1900);
  }
  function krajZatvori(){
    S.vidi=false;S.krije=false;S.talas=null;S.L=null;S.flat=null;scena.hidden=true;krajEl.hidden=true;
    if(G&&G.gotova)G=null;
    if(stanje==='kraj')stanje='meni';
    prljavo=true;
  }
  function krajMis(e){
    var r,m=S.m;
    if(!S.vidi||!m)return;
    r=teren.getBoundingClientRect();
    S.mx=ogr((e.clientX-r.left-(m.x+m.cw/2))/(m.ww*.55),-1,1);S.my=ogr((e.clientY-r.top-(m.y+m.ch/2))/(m.ww*m.vis*.55),-1,1);
    S.mis=sat();trazi();
  }
  function krajKorak(dt){
    var t=(S.t+=dt),m=S.m,L=S.L,sl=S.sl,sada=sat(),ax=0,ay=0,i,l,sve,e,o,f,ph,c,fw,fh;
    if(S.talas)S.talas.t+=dt;
    if(S.faza===0){ // сложена слика: талас од последњег дела, линије сечења избледе
      i=ogr((t-.35)/.6,0,1);
      if(G&&i!==G.cista){G.cista=i;prljavo=true;}
      if(t>=1.2){S.faza=1;S.t1=0;}
      return true;
    }
    if(!S.flat)return true;
    if(S.faza===1){ // слика израсте и добије рам
      if(!S.vidi){
        S.vidi=true;S.krije=true;S.talas=null;scena.hidden=false;prljavo=true;
        S.od=S.igra&&T.w?{f:T.w/m.ww,x:T.x+T.w/2-(m.x+m.cw/2),y:T.y+T.h/2-(m.y+m.ch/2)}:{f:.72,x:0,y:0};
      }
      S.t1+=dt;S.okv=ogr(S.t1/.5,0,1);
      if(S.t1>=.8||mirno){S.okv=1;S.t1=1;S.faza=2;S.t2=0;S.cekaSloj=0;}
    }else if(S.faza===2){ // слојеви се издижу један по један
      if(!L){S.cekaSloj+=dt;if(S.bezSlojeva||S.cekaSloj>6){S.faza=3;krajPokazi();}}
      else{
        S.t2+=dt;sve=true;fw=m.ww*(1+2*sl.rub);fh=m.ww*(m.vis+2*sl.rub);
        for(i=0;i<L.length;i++){
          l=L[i];
          if(mirno){l.h=1;l.v=0;l.kren=true;l.tk=1;continue;}
          if(S.t2<i*.24){sve=false;continue;}
          if(!l.kren){
            l.kren=true;
            if(i){zv(iskok(i-1));iskre(ogr(m.x+m.mg-sl.rub*m.ww+(l.o[0]+l.o[2]/2)*fw,m.x+m.mg,m.x+m.mg+m.ww),ogr(m.y+m.mg-sl.rub*m.ww+(l.o[1]+l.o[3]/2)*fh,m.y+m.mg,m.y+m.mg+m.ww*m.vis),m.ww*.05,7);}
          }
          l.tk+=dt;l.v+=(120*(1-l.h)-11*l.v)*dt;l.h+=l.v*dt; // опруга: слој искочи, мало претера, па се смири
          if(Math.abs(1-l.h)>.004||Math.abs(l.v)>.03)sve=false;else{l.h=1;l.v=0;}
        }
        if(sve){S.faza=3;krajPokazi();}
      }
    }else{ // слика живи: срце куца (два откуцаја у сваком такту, првих неколико се и чује), животиња дише, вежбачица се њише, птица лебди, зеница се шири, точак се окреће
      S.otk+=dt;
      if(S.otk>=0&&!mirno&&sl.zivo&&sl.zivo.vrsta==='srce'){
        ph=(S.otk%1.12)/1.12;c=Math.floor(S.otk/1.12);
        S.puls=Math.exp(-Math.pow((ph-.05)/.045,2))+.6*Math.exp(-Math.pow((ph-.34)/.055,2));
        if(c>=S.brOtk&&S.brOtk<5){S.brOtk=c+1;zv('bubanj');}
      }
      if(L)for(i=0;i<L.length;i++)L[i].tk+=dt;
    }
    // нагиб: за мишем или прстом, а кад њих нема слика се сама лагано њише
    if(sada-S.mis<2400){ax=-S.my;ay=S.mx;}
    else if(!mirno){ax=Math.sin(t*.53+1)*.5;ay=Math.sin(t*.71)*.8;}
    S.poj+=((S.faza>=2?1:0)-S.poj)*Math.min(1,dt*2.5);
    S.nx+=(ax*NAG*S.poj-S.nx)*Math.min(1,dt*6);S.ny+=(ay*NAG*S.poj-S.ny)*Math.min(1,dt*6);
    e=S.faza>1?1:lako(ogr(S.t1/.75,0,1));o=S.od;f=o.f+(1-o.f)*e;
    scena.style.transform='translate('+(o.x*(1-e)).toFixed(2)+'px,'+(o.y*(1-e)).toFixed(2)+'px) scale('+f.toFixed(4)+') perspective('+Math.round(m.ww*Math.max(1,m.vis)*1.8)+'px) rotateX('+
      (S.nx*180/PI).toFixed(3)+'deg) rotateY('+(S.ny*180/PI).toFixed(3)+'deg)';
    // без кретања (подешавање уређаја) слика мирује, па петља стаје док миш не крене
    return !mirno||S.faza<3||sada-S.mis<2600||Math.abs(S.nx)>.0005||Math.abs(S.ny)>.0005;
  }
  function crtajScenu(){
    var x=cs,m=S.m,ww=m.ww,wh=ww*m.vis,k=scena.width/m.cw,sl=S.sl,rb=sl.rub*ww,fw=ww+2*rb,fh=wh+2*rb,L=S.faza>=2?S.L:null,r=m.mg*.42,a=S.okv,
        tx=Math.tan(S.ny)*PAR*ww,ty=-Math.tan(S.nx)*PAR*ww,zi=sl.zivo||{},dah=S.faza===3&&!mirno?Math.max(0,S.otk):0,i,l,o,z,lx,ly,lw,lh,s,px,py,gr,gz,hr,ziv,ug;
    x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;x.clearRect(0,0,scena.width,scena.height);
    if(!S.flat)return;
    x.setTransform(k,0,0,k,m.mg*k,m.mg*k);
    if(a>0){ // рам: кремаст картон са тамном ивицом, као табле у игрицама
      x.globalAlpha=a;
      for(i=0;i<6;i++){x.fillStyle='rgba(10,5,22,.07)';obl(x,-r-i*1.5,-r-i*1.5+r*.35,ww+2*r+i*3,wh+2*r+i*3,r*.55+i*1.5);x.fill();}
      gr=x.createLinearGradient(0,-r,ww*.35,wh+r);gr.addColorStop(0,'#fffdf6');gr.addColorStop(1,'#efdcbb');
      x.fillStyle=gr;obl(x,-r,-r,ww+2*r,wh+2*r,r*.55);x.fill();
      x.strokeStyle='#171c44';x.lineWidth=Math.max(1.5,ww*.0032);x.stroke();
      x.globalAlpha=1;
    }
    x.save();x.beginPath();x.rect(0,0,ww,wh);x.clip();
    if(!L)x.drawImage(S.flat,0,0,ww,wh);
    else{
      gz=L[0].z*L[0].h;
      for(i=0;i<L.length;i++){
        l=L[i];o=l.o;z=l.z*l.h;lx=-rb+o[0]*fw;ly=-rb+o[1]*fh;lw=o[2]*fw;lh=o[3]*fh;
        if(l.sen&&l.h>.02){ // сенка лежи на тлу, па се слој при нагињању одваја од ње
          x.globalAlpha=Math.min(1,l.h)*.34;
          x.drawImage(l.sen.c,lx-lw*l.sen.pw+gz*tx+z*ww*.2,ly-lh*l.sen.ph+gz*ty+z*ww*.36,lw*(1+2*l.sen.pw),lh*(1+2*l.sen.ph));
          x.globalAlpha=1;
        }
        s=1+(i&&l.kren&&l.tk<.4?.035*Math.sin(PI*l.tk/.4):0);px=lx+lw/2;py=ly+lh/2;
        ziv=l.f===zi.sloj?zi.vrsta:'';ug=0;
        if(ziv==='srce'){s*=1+.05*S.puls;py=ly+lh*.92;}
        else if(ziv==='dise'&&dah){s*=1+.012*(1-Math.cos(dah*2.3));py=ly+lh*.97;} // расте од тла навише
        else if(ziv==='siri'&&dah)s*=1+(zi.kol||.1)*Math.sin(dah*1.3)*Math.min(1,dah); // око своје средине, као зеница
        else if(ziv==='lebdi'&&dah){lx+=fw*.006*Math.sin(dah*.9)*Math.min(1,dah);py-=fw*.011*Math.sin(dah*1.7)*Math.min(1,dah);ly-=fw*.011*Math.sin(dah*1.7)*Math.min(1,dah);}
        else if(ziv==='skace'&&dah)ly-=fw*.012*Math.pow(Math.abs(Math.sin(dah*2.4)),1.4)*Math.min(1,dah);
        else if(ziv==='njise'&&dah){ug=(zi.kol||.04)*Math.sin(dah*1.6)*Math.min(1,dah);px=lx+lw*(zi.oko?zi.oko[0]:.5);py=ly+lh*(zi.oko?zi.oko[1]:.95);}
        lx+=z*tx;ly+=z*ty;px+=z*tx;py+=z*ty;
        if(ziv==='vrti'&&dah){ // точак гледан искоса: окреће се као круг, па се спљошти на своју ширину
          x.save();x.translate(px,py);x.scale(lw/lh,1);x.rotate(.9*Math.sin(dah*.55));x.scale(lh/lw,1);x.drawImage(l.img,-lw/2,-lh/2,lw,lh);x.restore();
        }else if(ug){x.save();x.translate(px,py);x.rotate(ug);x.drawImage(l.img,lx-px,ly-py,lw,lh);x.restore();}
        else if(s!==1)x.drawImage(l.img,px+(lx-px)*s,py+(ly-py)*s,lw*s,lh*s);else x.drawImage(l.img,lx,ly,lw,lh);
        if(ziv==='srce'&&S.puls>.01){ // срце засија кад куцне
          px=-rb+zi.gde[0]*fw+z*tx;py=-rb+zi.gde[1]*fh+z*ty;hr=Math.max(1,lw*.8);
          gr=x.createRadialGradient(px,py,0,px,py,hr);gr.addColorStop(0,'rgba(255,120,90,'+(.3*Math.min(1,S.puls)).toFixed(3)+')');gr.addColorStop(1,'rgba(255,120,90,0)');
          x.globalCompositeOperation='lighter';x.fillStyle=gr;x.fillRect(px-hr,py-hr,2*hr,2*hr);x.globalCompositeOperation='source-over';
        }
      }
    }
    // одсјај који клизи преко слике како се она нагиње
    px=(.5-S.ny/NAG*.55)*ww;gr=x.createLinearGradient(px-ww*.45,0,px+ww*.45,wh*.4);
    gr.addColorStop(0,'rgba(255,255,255,0)');gr.addColorStop(.5,'rgba(255,255,255,'+(.11*S.poj).toFixed(3)+')');gr.addColorStop(1,'rgba(255,255,255,0)');
    x.fillStyle=gr;x.fillRect(0,0,ww,wh);
    if(a>0){ // сенка рама на слици, горе и лево
      x.globalAlpha=a;
      gr=x.createLinearGradient(0,0,0,r*.9);gr.addColorStop(0,'rgba(10,5,22,.42)');gr.addColorStop(1,'rgba(10,5,22,0)');x.fillStyle=gr;x.fillRect(0,0,ww,r*.9);
      gr=x.createLinearGradient(0,0,r*.8,0);gr.addColorStop(0,'rgba(10,5,22,.34)');gr.addColorStop(1,'rgba(10,5,22,0)');x.fillStyle=gr;x.fillRect(0,0,r*.8,wh);
    }
    x.restore();
    if(a>0){x.globalAlpha=a;x.strokeStyle='#171c44';x.lineWidth=Math.max(1.2,ww*.0026);x.strokeRect(0,0,ww,wh);x.globalAlpha=1;}
    x.setTransform(1,0,0,1,0,0);
  }
  krajEl.addEventListener('click',function(e){
    var b=e.target.closest('button'),sl=S.sl,ig=S.igra,sta;if(!b)return;
    sta=b.dataset.sta;
    if(sta==='teza')nova(sl,+b.dataset.n,ig.okr,false);
    else if(sta==='opet')nova(sl,ig.n,ig.okr,false);
    else if(sta==='mapa')mapaOtvori();
    else krajNazad();
  });
  function krajNazad(){ // после сложене слике на полицу, а из гледања тамо одакле се дошло
    var ig=S.igra,nz=S.nazad;
    krajZatvori();
    if(nz==='mapa')mapaOtvori();else if(ig)polica();else meni();
  }

  /* ---------- избор: слика, број делова, окретање ---------- */
  // На телефону највише 24 дела, јер би мањи били ситни за прст. Низак прозор на рачунару није телефон:
  // док има миша, све тежине остају (осим у баш малом прозору).
  function mali(){
    var m=Math.min(window.innerWidth,window.innerHeight);
    if(m>=600)return false;
    if(m<420)return true;
    return !(window.matchMedia&&window.matchMedia('(pointer:fine)').matches);
  }
  function izabrana(){return SLIKE.filter(function(s){return s.id===pam.slika;})[0]||SLIKE[0];}
  // 120 делова тражи миш и велик прозор: на мањем би делови били ситни, а на столу не би било места да се разложе.
  function velik(){
    return window.innerWidth>=1000&&window.innerHeight>=600&&!!(window.matchMedia&&window.matchMedia('(pointer:fine)').matches);
  }
  function tezine(){var naj=mali()?24:velik()?120:64;return BROJEVI.filter(function(n){return n<=naj;});}
  function zapoceta(id,n){var a=pam.igre[kljuc(id,n,false)],b=pam.igre[kljuc(id,n,true)];return !!((a&&a.tu&&a.tu.length)||(b&&b.tu&&b.tu.length));}
  function sirS(sl){return sl.vis>1?Math.round(480/sl.vis):480;} // ширина сличице (-s)
  function slicica(sl){return '<img src="'+PUT+sl.id+'-s.webp" alt="" loading="lazy" decoding="async" width="'+sirS(sl)+'" height="'+Math.round(sirS(sl)*sl.vis)+'">';}
  // Полице са кутијама: Телоград (и мапа на коју се спуштају сложена места), Животиње, Гимнастика.
  // Звездице на кутији показују које су тежине сложене.
  function kutija(sl,tez){
    var got=pam.gotovo[sl.id]||{},br=0,poc=false,zz='';
    tez.forEach(function(n){var da=got[n]||got[n+'o'];if(da)br++;if(zapoceta(sl.id,n))poc=true;zz+='<i'+(da?' class="da"':'')+'></i>';});
    return '<button type="button" class="sl-kut'+(sl.vis>1?' sl-uspr':'')+(sl.id===pam.slika?' sl-ova':'')+'" data-slika="'+sl.id+'" aria-label="'+esc(sl.ime)+', сложено '+br+' од '+tez.length+(poc?', започето':'')+'">'+
      slicica(sl)+'<b>'+esc(sl.ime)+'</b><span class="sl-zvz" aria-hidden="true">'+zz+'</span>'+(poc?'<em>започето</em>':'')+'</button>';
  }
  function polica(isti){
    var tez=tezine(),st=mapaStanje(),ova,h='<h2>Слагалице</h2><p class="sl-pitanje">Коју слику слажемо?</p><div class="sl-albumi">';
    ALBUMI.forEach(function(a){
      h+='<section class="sl-album"><h3 class="sl-alb">'+a[1]+'</h3><div class="sl-red">';
      if(a[0]==='grad')h+='<button type="button" class="sl-kut sl-uspr sl-kmapa" data-sta="mapa" aria-label="Мапа Телограда, на мапи '+st.na+' од '+st.sva+' места'+(st.ceka?', једно место чека да га спустиш':'')+'">'+
        '<img src="'+PUT+'telograd-s.webp" alt="" width="358" height="480"><b>Мапа</b><small>'+st.na+' од '+st.sva+' места</small>'+(st.ceka?'<em>чека те</em>':'')+'</button>';
      h+=SLIKE.filter(function(s){return s.album===a[0];}).map(function(s){return kutija(s,tez);}).join('');
      h+='</div></section>';
    });
    h+='</div>';
    stanje='polica';
    ploca.className='u-ploca sl-ploca sl-polica'+(isti?'':' sl-novo');ploca.innerHTML=h;ploca.hidden=false;
    ova=ploca.querySelector('.sl-ova');
    if(ova&&ova.offsetTop+ova.offsetHeight>ploca.scrollTop+ploca.clientHeight)ploca.scrollTop=ova.offsetTop-(ploca.clientHeight-ova.offsetHeight)/2;
    teren.classList.toggle('sl-meni',!!(G&&G.img));
    alat();
  }
  function meni(isti){ // isti: избор је већ на екрану, само се освежава
    var sl=izabrana(),tez=tezine(),n=pam.n,got=pam.gotovo[sl.id]||{},sac,uToku,h;
    if(tez.indexOf(n)<0)n=pam.n=tez[tez.length-1];
    sac=pam.igre[kljuc(sl.id,n,pam.okr)];uToku=sac&&sac.tu&&sac.tu.length;
    stanje='meni';
    h='<h2>Слагалице</h2>'+
      '<div class="sl-kutija'+(sl.vis>1?' sl-uspr':'')+'">'+slicica(sl)+'<span><b>'+esc(sl.ime)+'</b><small>'+esc(sl.telo)+'</small><button type="button" class="tiho sl-druga" data-sta="polica">Друга слика</button></span></div>'+
      '<p class="sl-pitanje" id="sl-pitanje">Колико делова?</p><div class="sl-tezine" role="group" aria-labelledby="sl-pitanje">'+
      tez.map(function(t){
        var u=pam.igre[kljuc(sl.id,t,pam.okr)],zvz=got[t]||got[t+'o'],opis=t+' '+delova(t)+(zvz?', сложено':'')+(u&&u.tu&&u.tu.length?', започето':'');
        return '<button type="button" data-n="'+t+'" aria-pressed="'+(t===n)+'" aria-label="'+opis+'" class="'+(zvz?'sl-zv':'')+(u&&u.tu&&u.tu.length?' sl-pola':'')+'">'+t+'</button>';
      }).join('')+'</div>'+
      '<button type="button" class="sl-okr" data-sta="okr" aria-pressed="'+pam.okr+'"><i aria-hidden="true"></i>Окретање делова</button>'+
      '<p class="sl-opis">'+(pam.okr?'Делови стижу окренути. Додирни део и он се окрене.':'Превуци део на његово место и он шкљоцне.')+'</p>'+
      '<div class="t-dugmad">'+(uToku?'<button type="button" class="dugme dugme-glavno" data-sta="nastavi">Настави ('+sac.tu.length+' од '+n+')</button>':
        '<button type="button" class="dugme dugme-glavno" data-sta="kreni">Сложи</button>')+'</div>'+
      (uToku||Object.keys(got).length?'<p class="sl-jos">'+(uToku?'<button type="button" class="tiho" data-sta="kreni">Почни испочетка</button>':'')+
        (Object.keys(got).length?'<button type="button" class="tiho" data-sta="gledaj">Погледај оживелу слику</button>':'')+'</p>':'');
    ploca.className='u-ploca sl-ploca'+(isti?'':' sl-novo');ploca.innerHTML=h;ploca.hidden=false;
    teren.classList.toggle('sl-meni',!!(G&&G.img));
    alat();
  }
  function nastavi(){
    ploca.hidden=true;teren.classList.remove('sl-meni');
    stanje=G.uvod&&!G.uvod.pusteno?'uvod':'igra';
    alat();prljavo=true;trazi();
  }
  ploca.addEventListener('click',function(e){
    var b=e.target.closest('button'),sl=izabrana(),sta,f;if(!b)return;
    sta=b.dataset.sta;
    if(b.dataset.slika){pam.slika=b.dataset.slika;cuvaj();meni();}
    else if(sta==='polica')polica();
    else if(sta==='mapa'){if(nosim)pusti(true);mapaOtvori();}
    else if(b.dataset.n){pam.n=+b.dataset.n;cuvaj();meni(true);f=ploca.querySelector('[data-n="'+pam.n+'"]');if(f)f.focus();}
    else if(sta==='okr'){pam.okr=!pam.okr;cuvaj();meni(true);f=ploca.querySelector('.sl-okr');if(f)f.focus();}
    else if(sta==='nastavi'){if(G&&G.img&&!G.gotova&&G.kl===kljuc(sl.id,pam.n,pam.okr))nastavi();else nova(sl,pam.n,pam.okr,true);}
    else if(sta==='kreni')nova(sl,pam.n,pam.okr,false);
    else if(sta==='gledaj'){if(nosim)pusti(true);kraj(sl,null,null,'');}
    else if(sta==='meni')meni();
  });

  /* ---------- мапа Телограда ----------
     Место чија је слика сложена постаје картон који дете само спусти на своје место на мапи.
     Мапа спава (затамњена је), а спуштена места су будна и светла. Шта је на мапи, памти се у pam.mapa.
     Додир на будно место отвара његову оживелу слику, а на место које још спава његову слагалицу. */
  var MP={x:0,y:0,w:0,h:0,r:8,px:0,py:0,pz:0,pzh:0,img:null,m:[],d:null,t:0,talas:null,ima:false,sve:false},MVIS=1.33929;
  function mestaMape(){
    return SLIKE.filter(function(s){return s.mapa;}).map(function(s){return{id:s.id,ime:s.ime,nat:s.kratko||s.ime,o:s.mapa,sl:s};}); // nat: натпис на мапи
  }
  function slozena(id){var q=pam.gotovo[id];return !!(q&&typeof q==='object'&&Object.keys(q).length);}
  function mapaStanje(){ // na: колико је места на мапи; ceka: сложено место које још није спуштено
    var m=mestaMape(),na=0,ceka=null;
    m.forEach(function(p){if(pam.mapa[p.id])na++;else if(slozena(p.id)&&!ceka)ceka=p;});
    return{m:m,sva:m.length,na:na,ceka:ceka};
  }
  function mRect(p){return[MP.x+p.o[0]*MP.w,MP.y+p.o[1]*MP.h,p.o[2]*MP.w,p.o[3]*MP.h];}
  function mestoPod(x,y){ // суседна места се мало преклапају: важи оно чијој је средини тачка ближа
    var naj=null,nd=1.001;
    MP.m.forEach(function(p){var q=mRect(p),d=Math.max(Math.abs(x-q[0]-q[2]/2)/q[2],Math.abs(y-q[1]-q[3]/2)/q[3])*2;if(d<nd){nd=d;naj=p;}});
    return naj;
  }
  function mapaMir(){ // величина картона док чека поред мапе
    var q=MP.d?mRect(MP.d.p):[0,0,MP.w*.335,MP.h*.1875];
    return ogr(Math.min(1.35,(MP.pz-10)/q[2],(MP.pzh-10)/q[3]),.6,1.35);
  }
  function mapaMere(){ // на широком екрану табла са текстом је десно, а картон чека лево од мапе; на усправном су испод мапе
    var sa=W>H*1.25,kw=sa?ogr(W*.27,230,360):0,r=MP.r=Math.max(6,Math.min(W,H)*.014),aw=sa?W-kw-26:W,ah,mw,slob;
    mapaEl.className='sl-kraj sl-mt'+(sa?' sl-strana':'');mapaEl.style.width=sa?kw+'px':'';
    ah=sa?H:H-mapaEl.offsetHeight-18;
    if(sa)mw=Math.min((aw-2*r-12)/(MP.ima?1.5:1),(ah-2*r-10)/MVIS);
    else mw=Math.min(aw-2*r-8,(ah-2*r-8)/(MVIS*(MP.ima?1.3:1)));
    mw=Math.max(80,Math.round(mw*g)/g);MP.w=mw;MP.h=mw*MVIS;
    if(sa){slob=aw-mw-2*r;MP.x=r+(MP.ima?slob*.76:slob/2);MP.y=(H-MP.h)/2;MP.pz=MP.x-r-6;MP.pzh=H-12;MP.px=MP.pz/2;MP.py=H/2;}
    else{MP.x=(W-mw)/2;MP.y=r+4;MP.pz=W-12;MP.pzh=Math.max(30,ah-(MP.h+2*r+8));MP.px=W/2;MP.py=MP.y+MP.h+r+6+MP.pzh/2;}
    MP.x=Math.round(MP.x*g)/g;MP.y=Math.round(MP.y*g)/g;
    if(MP.d&&!MP.d.nosi&&!MP.d.leti){MP.d.x=MP.px;MP.d.y=MP.py;MP.d.s=MP.d.cs=mapaMir();}
    prljavo=true;
  }
  function mapaTekst(p,upravo){ // p: картон који чека; upravo: место које је управо спуштено
    var st=mapaStanje(),h='<h2>Мапа Телограда</h2>',dg='';
    if(p)h+='<p>Превуци картон „'+esc(p.ime)+'” на његово место.</p>';
    else if(MP.sve)h+='<p>Цео Телоград је будан. Сва места су на мапи!</p>';
    else if(upravo)h+='<p>„'+esc(upravo.ime)+'” је на мапи и светли!</p>';
    else h+='<p>Сложи слику неког места, па га спусти на мапу. Тако се Телоград буди, место по место.</p>';
    h+='<p class="t-sitno">На мапи: '+st.na+' од '+st.sva+' места.</p>';
    if(p)dg+='<button type="button" class="dugme" data-sta="sam">Спусти уместо мене</button>';
    dg+='<button type="button" class="dugme'+(p?'':' dugme-glavno')+'" data-sta="slike">Слике</button>';
    mapaEl.innerHTML=h+'<div class="t-dugmad">'+dg+'</div>';
  }
  function mapaDeo(p){
    var d=MP.d={p:p,x:MP.px,y:MP.py,s:1,cs:1,nosi:false,leti:null,img:null,ux:0,uy:0,id:0,t:0};
    d.s=d.cs=mapaMir();
    ucitaj(PUT+p.id+(p.o[2]*MP.w*g*1.35>520?'-m':'-s')+'.webp',function(img){if(MP.d===d){d.img=img;trazi();}});
  }
  function mapaOtvori(){
    var st=mapaStanje();
    if(nosim)pusti(true);
    krajZatvori();
    stanje='mapa';ploca.hidden=true;teren.classList.remove('sl-meni');lidPokazi(false);savet.hidden=true;
    MP.m=st.m;MP.d=null;MP.talas=null;MP.t=0;MP.ima=!!st.ceka;MP.sve=st.na===st.sva;
    mapaTekst(st.ceka);mapaEl.hidden=false;alat();
    mapaMere();
    if(st.ceka)mapaDeo(st.ceka);
    ucitaj(PUT+'telograd'+(MP.w*g>930?'':'-m')+'.webp',function(img){if(stanje!=='mapa')return;MP.img=img;prljavo=true;trazi();});
    prljavo=true;trazi();
  }
  function mapaZatvori(){
    if(MP.d&&MP.d.nosi)try{vrh.releasePointerCapture(MP.d.id);}catch(_){}
    MP.d=null;MP.talas=null;mapaEl.hidden=true;
    if(stanje==='mapa'){stanje='meni';vrh.style.cursor='';}
    prljavo=true;
  }
  function mapaDole(e){
    var p=tacka(e),d=MP.d,q,m;
    if(e.pointerType==='mouse'&&e.button!==0)return;
    if(d&&d.nosi)return;
    if(d&&!d.leti){
      q=mRect(d.p);
      if(Math.abs(p.x-d.x)<Math.max(30,q[2]*d.s/2+8)&&Math.abs(p.y-d.y)<Math.max(30,q[3]*d.s/2+8)){ // и мали картон има мету за прст
        e.preventDefault();try{vrh.setPointerCapture(e.pointerId);}catch(_){}
        d.nosi=true;d.id=e.pointerId;d.ux=d.x-p.x;d.uy=d.y-p.y;d.cs=1.1;vrh.style.cursor='grabbing';zv(DIGNI);trazi();return;
      }
    }
    m=mestoPod(p.x,p.y);if(!m)return;
    if(pam.mapa[m.id]){mapaZatvori();kraj(m.sl,null,null,'mapa');}
    else if(slozena(m.id)){if(!d||d.p!==m){MP.ima=true;mapaTekst(m);mapaMere();mapaDeo(m);trazi();}}
    else{pam.slika=m.id;cuvaj();mapaZatvori();meni();}
  }
  function mapaMrd(e){
    var p=tacka(e),d=MP.d,q,m;
    if(d&&d.nosi){if(e.pointerId===d.id){d.x=p.x+d.ux;d.y=p.y+d.uy;trazi();}return;}
    if(e.pointerType!=='mouse')return;
    q=d&&!d.leti?mRect(d.p):null;m=mestoPod(p.x,p.y);
    vrh.style.cursor=q&&Math.abs(p.x-d.x)<q[2]*d.s/2+8&&Math.abs(p.y-d.y)<q[3]*d.s/2+8?'grab':m?'pointer':'';
  }
  // silom: картон се само спусти где јесте (прекинут додир), без шкљоцања на место.
  function mapaGore(e,silom){
    var d=MP.d,q;
    if(!d||!d.nosi||(e&&e.pointerId!==d.id))return;
    d.nosi=false;try{vrh.releasePointerCapture(d.id);}catch(_){}
    vrh.style.cursor='';
    q=mRect(d.p);
    if(!silom&&Math.hypot(d.x-q[0]-q[2]/2,d.y-q[1]-q[3]/2)<Math.max(30,q[2]*.45))mapaSpusti();
    else{d.cs=d.x>MP.x&&d.x<MP.x+MP.w&&d.y>MP.y&&d.y<MP.y+MP.h?1:mapaMir();d.x=ogr(d.x,24,W-24);d.y=ogr(d.y,24,H-24);zv(SPUST);}
    trazi();
  }
  function mapaSpusti(){
    var d=MP.d,q;if(!d||d.leti)return;
    q=mRect(d.p);d.nosi=false;d.cs=1;d.leti={x0:d.x,y0:d.y,x1:q[0]+q[2]/2,y1:q[1]+q[3]/2,t:0,T:mirno?.01:.24};trazi();
  }
  function mapaLegao(){
    var p=MP.d.p,q=mRect(p),cx=q[0]+q[2]/2,cy=q[1]+q[3]/2,st;
    pam.mapa[p.id]=1;cuvaj();
    MP.d=null;MP.talas={x:cx,y:cy,t:0};iskre(cx,cy,q[2]*.45,30);zv('par');
    setTimeout(function(){if(stanje==='mapa')zv('kraj');},380);
    st=mapaStanje();MP.sve=st.na===st.sva;
    mapaTekst(null,p);prljavo=true;
    if(st.ceka)setTimeout(function(){if(stanje==='mapa'&&!MP.d){mapaTekst(st.ceka);mapaDeo(st.ceka);trazi();}},1800); // следеће сложено место
  }
  function mapaKorak(dt){
    var d=MP.d,l,p,jos=false;
    MP.t+=dt;
    if(d){
      d.t+=dt;l=d.leti;jos=!mirno||d.nosi||!!l||Math.abs(d.cs-d.s)>.003;
      if(l){l.t+=dt;p=lako(Math.min(1,l.t/l.T));d.x=l.x0+(l.x1-l.x0)*p;d.y=l.y0+(l.y1-l.y0)*p;}
      d.s+=(d.cs-d.s)*Math.min(1,dt*12);
      if(l&&l.t>=l.T){d.leti=null;mapaLegao();}
    }
    if(MP.talas){MP.talas.t+=dt;jos=true;if(MP.talas.t>1.3)MP.talas=null;}
    return jos;
  }
  function natpis(c,t,x,y,f,jak,naj){ // име места на тамној плочици; naj: највећа ширина (на малој мапи слова се смање, а испод 7 тачака се не пише)
    var w;
    c.font='800 '+f+'px '+FONT;c.textAlign='center';c.textBaseline='alphabetic';w=c.measureText(t).width+f*1.1;
    if(naj&&w>naj){f*=naj/w;if(f<7){c.textAlign='start';return;}c.font='800 '+f+'px '+FONT;w=c.measureText(t).width+f*1.1;}
    c.fillStyle=jak?'#171c44':'rgba(23,28,68,.74)';obl(c,x-w/2,y-f*1.12,w,f*1.55,f*.78);c.fill();
    c.fillStyle=jak?'#fff':'rgba(255,255,255,.88)';c.fillText(t,x,y);c.textAlign='start';
  }
  function crtajMapuDno(c){
    var r=MP.r,im=MP.img,i,gr,IW,IH,f;
    c.setTransform(g,0,0,g,0,0);
    for(i=0;i<6;i++){c.fillStyle='rgba(12,6,24,.075)';obl(c,MP.x-r-i*1.6,MP.y-r-i*1.6+5,MP.w+2*r+i*3.2,MP.h+2*r+i*3.2,r*.8+i*1.6);c.fill();}
    gr=c.createLinearGradient(MP.x-r,MP.y-r,MP.x+MP.w+r,MP.y+MP.h+r);gr.addColorStop(0,'#84505a');gr.addColorStop(1,'#4c2b3d');
    c.fillStyle=gr;obl(c,MP.x-r,MP.y-r,MP.w+2*r,MP.h+2*r,r*.8);c.fill();
    c.strokeStyle='rgba(255,228,196,.3)';c.lineWidth=1.2;obl(c,MP.x-r+.8,MP.y-r+.8,MP.w+2*r-1.6,MP.h+2*r-1.6,r*.75);c.stroke();
    c.fillStyle='#1c1430';c.fillRect(MP.x,MP.y,MP.w,MP.h);
    if(!im)return;
    IW=im.naturalWidth;IH=im.naturalHeight;f=ogr(MP.w*.036,10,18);
    c.drawImage(im,MP.x,MP.y,MP.w,MP.h);
    if(!MP.sve){c.fillStyle='rgba(22,14,50,.68)';c.fillRect(MP.x,MP.y,MP.w,MP.h);} // град спава
    if(!MP.sve)MP.m.forEach(function(p){ // прво слике будних места, па тек онда оквири и натписи, да их сусед не прекрије
      var q=mRect(p);if(pam.mapa[p.id])c.drawImage(im,p.o[0]*IW,p.o[1]*IH,p.o[2]*IW,p.o[3]*IH,q[0],q[1],q[2],q[3]);
    });
    MP.m.forEach(function(p){
      var q=mRect(p),bud=pam.mapa[p.id];
      if(bud){c.strokeStyle='#fff4c7';c.lineWidth=2;c.strokeRect(q[0],q[1],q[2],q[3]);}
      else{c.setLineDash([7,5]);c.strokeStyle='rgba(255,244,199,.62)';c.lineWidth=1.6;obl(c,q[0]+1,q[1]+1,q[2]-2,q[3]-2,6);c.stroke();c.setLineDash([]);}
    });
    MP.m.forEach(function(p){
      var q=mRect(p),v=Math.min(f,q[3]*.2);
      if(pam.mapa[p.id])natpis(c,p.nat,q[0]+q[2]/2,q[1]+q[3]-v*.6,f,true,q[2]*.96);
      else natpis(c,p.nat,q[0]+q[2]/2,q[1]+q[3]/2+v*.35,f,false,q[2]*.92);
    });
  }
  function crtajMapuVrh(c){
    var d=MP.d,q,a,w,h,deb,p;
    c.setTransform(g,0,0,g,0,0);
    if(d){
      q=mRect(d.p);a=mirno?.7:.5+.5*Math.sin(MP.t*5.5);
      c.fillStyle='rgba(255,204,51,'+(.12+.16*a)+')';obl(c,q[0],q[1],q[2],q[3],6);c.fill(); // место на мапи светли
      c.lineWidth=2.5+1.5*a;c.strokeStyle='rgba(255,214,90,'+(.7+.3*a)+')';c.stroke();
      w=q[2]*d.s;h=q[3]*d.s;deb=ogr(w*.03,3,8);
      c.save();c.translate(d.x,d.y);c.rotate(d.nosi||d.leti||mirno?0:Math.sin(d.t*2.2)*.035);
      c.fillStyle='rgba(12,6,24,'+(d.nosi?.3:.42)+')';obl(c,-w/2+deb*.5+(d.nosi?8:2),-h/2+deb+(d.nosi?14:4),w,h,7);c.fill(); // сенка
      c.fillStyle='#54402b';obl(c,-w/2+deb*.3,-h/2+deb,w,h,7);c.fill(); // бок картона
      c.fillStyle='#c9a877';obl(c,-w/2+deb*.15,-h/2+deb*.5,w,h,7);c.fill();
      c.save();obl(c,-w/2,-h/2,w,h,7);c.clip();
      if(d.img)c.drawImage(d.img,-w/2,-h/2,w,h);else{c.fillStyle='#efdcbb';c.fillRect(-w/2,-h/2,w,h);}
      c.restore();
      c.strokeStyle='#fff4c7';c.lineWidth=Math.max(2,w*.014);obl(c,-w/2,-h/2,w,h,7);c.stroke();
      c.restore();
    }
    if(MP.talas){p=MP.talas;a=p.t/1.3;c.globalAlpha=Math.max(0,1-a)*.9;c.lineWidth=MP.w*.05*(1-.5*a);c.strokeStyle='#fff4c7';krug(c,p.x,p.y,a*MP.w*.6);c.stroke();c.globalAlpha=1;}
  }
  mapaEl.addEventListener('click',function(e){
    var b=e.target.closest('button');if(!b)return;
    if(b.dataset.sta==='sam')mapaSpusti();
    else{mapaZatvori();polica();}
  });

  /* ---------- мере и улазак у игрицу ---------- */
  function premeri(st,bioLezi){
    var cekaju,url,ova=G,m;
    if(nosim)pusti(true);
    tablaMere();
    G.delovi.forEach(function(d){
      var l=d.leti;d.sp=[];d.sn=null;
      if(l){d.x=l.x1;d.y=l.y1;d.leti=null;d.diz=d.cd;if(l.na)l.na(d);}
    });
    if(!G||G!==ova)return; // последњи део је управо легао
    cekaju=G.uvod&&!G.uvod.pusteno;
    if(G.uvod)G.uvod.spr=0;
    praviTablu(!!(cekaju&&G.uvod.novo));
    m=Math.min(G.cw,G.ch)*T.w*.3;
    if(cekaju)G.delovi.forEach(function(d){var h;if(!d.tu){h=kuca(d);d.x=h[0];d.y=h[1];}});
    else if(bioLezi!==lezi||!st.w)razbacaj(false,false);
    else G.delovi.forEach(function(d){
      var p;if(d.tu)return;
      d.x=ogr(T.x+(d.x-st.x)/st.w*T.w,m,W-m);d.y=ogr(T.y+(d.y-st.y)/st.w*T.w,m,H-m);
      p=pored(d.x,d.y,m*1.25*d.ms);if(p){d.x=ogr(p[0],m,W-m);d.y=ogr(p[1],m,H-m);} // ни после промене величине део не остаје под ликом
    });
    savetMesto();
    url=kojaSlika(); // већем столу треба већа слика
    ucitaj(url,function(img){
      if(!img||G!==ova||img===G.img||img.naturalWidth<=G.img.naturalWidth)return;
      G.img=img;G.delovi.forEach(function(d){d.sp=[];});praviTablu(!!(G.uvod&&!G.uvod.pusteno&&G.uvod.novo));trazi();
    });
  }
  function meri(){
    var w=teren.clientWidth,h=teren.clientHeight,ng,bioLezi=lezi,st={x:T.x,y:T.y,w:T.w};
    if(w<40||h<40)return;
    ng=Math.min(window.devicePixelRatio||1,gMax,Math.sqrt(8.3e6/(w*h)));
    if(w===W&&h===H&&ng===g&&!(stanje==='kraj'&&S.m&&S.m.gs>gMax))return;
    W=w;H=h;g=ng;
    dno.width=vrh.width=Math.round(W*g);dno.height=vrh.height=Math.round(H*g);
    if(G&&G.img)premeri(st,bioLezi);else tablaMere();
    if(stanje==='kraj')krajMeri();
    else if(stanje==='mapa')mapaMere();
    else if(stanje==='polica')polica(true);
    else if(stanje==='meni')meni(true); // на мањем екрану има мање тежина
    prljavo=true;trazi();
  }
  function otvori(){
    var sac;
    if(nosim)pusti(true);
    krajZatvori();mapaZatvori();
    meri();
    // Започета игра (и она сачувана од прошлог пута) води право на „Настави”; иначе се прво бира слика.
    sac=pam.igre[kljuc(izabrana().id,pam.n,pam.okr)];
    if((G&&G.img&&!G.gotova)||(sac&&sac.tu&&sac.tu.length))meni();else polica();
    trazi();
  }
  // proba: поглед у стање игре за пробе (бот који слаже, провера цртежа).
  Igre.igre['slagalice']={otvori:otvori,meri:meri,proba:function(){return{G:G,T:T,S:S,stanje:stanje,greske:brojGresaka,W:W,H:H,g:g,gMax:gMax,pam:pam,ceka:ceka,nosim:nosim,pom:pom,isk:isk,MP:MP,LK:LK,senA:senA,lezi:lezi};}};
})();

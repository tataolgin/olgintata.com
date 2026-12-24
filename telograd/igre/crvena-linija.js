// Преко Црвене линије: Плавка или Мрачко прелазе Црвену линију са зрнца на зрнце, као на чамцима.
// Један притисак је један корак, у четири смера. Поље има 9 колона и 12 редова од по 40 јединица (360 са 480).
// Ниво се додаје у низ NIVOI (обале, траке са зрнцима и оно што је у њему ново), а слика његових обала у OBALE.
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
  var LIK={plavka:{ime:'Плавка',ostao:'Плавка је остала'},mracko:{ime:'Мрачко',ostao:'Мрачко је остао'}};
  if(!LIK[P.lik])P.lik=LIK[Igre.pamti.merd.lik]?Igre.pamti.merd.lik:'plavka'; // исти лик као у игрици „Уз мердевине”, док се не изабере други
  P.pr=P.pr||{};P.zv=P.zv||{}; // по имену нивоа: пређен, и пређен са свим звездицама

  /* ---------- нивои ---------- */
  // gore, dole: колико редова имају друга обала и обала са које се креће. Између њих су trake, одозго надоле; заједно увек 12 редова.
  // Трака: s је смер (1 удесно, -1 улево), v брзина, z зрнца: [прва колона, колико их је у низу, 's' ако су стара]. {sprud:true} је копно усред струје.
  // zvezde: [која трака или спруд по реду, колона]. nosi: шта лик носи. odKoga: житељ који га испраћа са доње обале.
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
     zvezde:[[7,2],[6,7],[5,1],[4,0],[4,8],[3,5],[2,2],[1,5],[0,1]]}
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
  function takt(){return TAKT/brzina();}                    // и Бубањ у следећем кругу удара чешће
  function mnozina(n,jedno,dva,pet){var a=n%10,b=n%100;return a===1&&b!==11?jedno:a>=2&&a<=4&&(b<12||b>14)?dva:pet;}

  function noviLik(lik,kol,red){
    return{lik:lik,x:xKol(kol),y:yNa(red,false),red:red,disk:null,st:'stoji',t:0,gleda:'dole',smer:1,mir:9,od:null,cilj:null,bafer:null,
      nosi:null,trep:0,dip:0,lift:0,udar:null,cp:{r:red,x:xKol(kol)}};
  }
  function diskNa(tr,kol){for(var i=0;i<tr.diskovi.length;i++)if(Math.abs(tr.diskovi[i].x0-xKol(kol))<1)return tr.diskovi[i];return null;}
  function ucitaj(i){
    var d=NIVOI[i],j,starih=0;
    N={d:d,t:0,redovi:[],trake:[],zvezde:[],cestice:[],krugovi:[],natpisi:[],leti:[],
      rast:0,rastA:0,rastK:0,otk:0,vat:0,najava:0,dato:0,ukupno:0,predato:0,stiglo:0,mesto:0,kraj:0,zitSkok:0,posSkok:0,drugi:false,par:null};
    for(j=0;j<d.gore;j++)N.redovi.push({tip:j===d.gore-1?'kej':'ukras'});
    d.trake.forEach(function(k,ti){
      if(k.sprud){N.redovi.push({tip:'sprud'});return;}
      var tr={r:N.redovi.length,s:k.s||1,v:k.v||0,kor:k.kor||0,pom:0,vx:0,diskovi:[],klatno:!!k.hod,hod:(k.hod||0)*C,smerK:1,stoj:0,f:ti*37%11};
      if(tr.klatno)tr.pom=(k.faza||0)*tr.hod;
      k.z.forEach(function(p){
        var f=p[2]==='s'?mod(starih++*STARO_UK*.618,STARO_UK):0; // стара зрнца: групе нестају једна за другом, а не све одједном
        for(var q=0;q<p[1];q++)tr.diskovi.push({tr:tr,x0:xKol((p[0]+q)%KOL),x:0,ima:true,st:0,k:0,dip:0,sjaj:0,staro:p[2]==='s',
          f:f-q*.35,tamno:!!d.kuglice,kocka:false,kockaT:0,zv:null});
      });
      N.ukupno+=d.kuglice?tr.diskovi.length:0;
      N.redovi.push({tip:'traka',traka:tr});N.trake.push(tr);
    });
    for(j=0;j<d.dole;j++)N.redovi.push({tip:j===0?'kej':'ukras'});
    N.rG=d.gore-1;N.rD=d.gore+d.trake.length; // редови по којима се хода на двема обалама
    (d.zvezde||[]).forEach(function(z,j){
      var r=d.gore+z[0],red=N.redovi[r];
      if(red.tip==='traka'){var dk=diskNa(red.traka,z[1]);if(dk){dk.zv={disk:dk,ima:true,f:j*1.7};N.zvezde.push(dk.zv);}}
      else N.zvezde.push({x:xKol(z[1]),r:r,ima:true,f:j*1.7});
    });
    (d.kocke||[]).forEach(function(k){var dk=diskNa(N.redovi[d.gore+k[0]].traka,k[1]);if(dk)dk.kocka=true;});
    N.vrata=(d.vrata||[]).map(function(k){return{x:xKol(k),puna:false,t:9};});
    // где су житељи, заставица и цеви
    var yg=N.rG*C-20,yd=(N.rD+1)*C+20;
    N.zit=d.zdole?{x:d.zx||52,y:yd}:{x:d.zx||304,y:yg};
    N.pos=d.odKoga?{x:52,y:yd}:null;
    N.cilj=d.zdole?{x:300,y:yg+4}:N.zit;                 // куда пошиљка одлети
    N.zas=d.vrata||d.dvoje?null:{x:N.cilj.x-44,y:N.rG*C+9};
    N.cevG={x:xKol(8),y:N.rG*C-12};N.cevD={x:xKol(8),y:yd-2};
    I=noviLik(P.lik,d.start===undefined?4:d.start,N.rD);I.nosi=d.nosi||null;I.fenjer=!!d.mrak;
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
      }else if(N.d.takt)tr.pom=tr.s*tr.kor*C*N.otk;
      else tr.pom+=tr.s*tr.v*m*dt;
      tr.vx=dt>0?(tr.pom-pre)/dt:0;
      if(!tr.klatno&&!N.d.takt)tr.pom=mod(tr.pom,W);
      for(var i=0;i<tr.diskovi.length;i++){var d=tr.diskovi[i];d.x=tr.klatno?d.x0+tr.pom:mod(d.x0+tr.pom,W);}
    });
  }
  function stara(dt){ // стара зрнца нестају и појављују се; на свим зрнцима се смирује оно што се тренутно дешава
    N.trake.forEach(function(tr){tr.diskovi.forEach(function(d){
      if(d.dip>0)d.dip=Math.max(0,d.dip-dt*6);
      if(d.sjaj>0)d.sjaj=Math.max(0,d.sjaj-dt*1.5);
      if(d.kockaT&&N.t>d.kockaT&&!d.kocka){d.kocka=true;d.kockaT=0;}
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
  function xPosle(d,T){ // где ће зрнце бити за T секунди
    var tr=d.tr;
    if(N.d.takt)return mod(d.x0+tr.s*tr.kor*C*otkucaj(N.t+T),W);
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
    var tr=d.tr,x=d.x0+smer*C;if(!tr.klatno)x=mod(x,W);
    for(var i=0;i<tr.diskovi.length;i++){var q=tr.diskovi[i];if(q.ima&&Math.abs(q.x0-x)<1)return q;}
    return null;
  }

  // Корак. Са стране се не може у струју (лик само одбије), а напред и назад може: ту се пада ако зрнце није пред ликом.
  function kreni(L,smer){
    var dx=smer==='levo'?-1:smer==='desno'?1:0,dy=smer==='gore'?-1:smer==='dole'?1:0;
    L.gleda=smer;if(dx)L.smer=dx;L.mir=0;
    if(dx){
      if(L.disk){var s=sused(L.disk,dx);if(!s)return odbij(L,dx,0);skoci(L,{disk:s,red:L.red});}
      else{var x2=L.x+dx*C;if(x2<0||x2>W)return odbij(L,dx,0);skoci(L,{x:x2,red:L.red});}
      return true;
    }
    var r2=L.red+dy,red=N.redovi[r2];
    if(!red||red.tip==='ukras')return odbij(L,0,dy);
    if(red.tip==='traka'){
      var n=najblizi(red.traka,L.x,SKOK);
      if(n.d&&Math.abs(n.dx)<=DOSEG)skoci(L,{disk:n.d,red:r2});
      else skoci(L,{x:L.x,red:r2,voda:true});
    }else skoci(L,{x:xKol(kolX(L.x)),red:r2});
    return true;
  }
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
    if(dk.zv&&dk.zv.ima)uzmiZvezdu(dk.zv,dk.x,I.y-24);
    if(dk.tamno){ // зрнце добија своју куглицу кисеоника и поцрвени
      dk.tamno=false;dk.sjaj=1;N.dato++;poeni+=20;Igre.zvuk('kap');crtajStanje();
      if(N.dato===N.ukupno){natpis(W/2,I.y-58,'Сва зрнца су црвена!',1.9);Igre.zvuk('par');}
    }
    if(dk.kocka&&!I.nosi){dk.kocka=false;dk.kockaT=N.t+12;I.nosi='kocka';Igre.zvuk('zvezda');}
  }
  function naKopnu(){
    var L=I,d=N.d;
    L.cp={r:L.red,x:L.x};
    N.zvezde.forEach(function(z){if(z.ima&&!z.disk&&z.r===L.red&&Math.abs(z.x-L.x)<4)uzmiZvezdu(z,z.x,L.y-24);});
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
    if(d.kuglice&&N.dato<N.ukupno){
      var jos=N.ukupno-N.dato;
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
      var u=Math.min(1,L.t/SKOK),e=glatko(u),cl=L.cilj,tx,ty;
      if(cl.disk){tx=cl.disk.x-L.od.x;if(!cl.disk.tr.klatno)tx=ukrug(tx);tx+=L.od.x;ty=yNa(cl.red,true);}
      else{tx=cl.x;ty=yNa(cl.red,!!cl.voda);}
      L.x=L.od.x+(tx-L.od.x)*e;L.y=L.od.y+(ty-L.od.y)*e;L.lift=Math.sin(Math.PI*u)*(L.trkac?6:9);
      if(u>=1)sleti(L);
      return;
    }
    if(L.st==='pljus'){
      var tr=N.redovi[L.red].traka;
      if(tr){L.x+=tr.vx*dt*.85;L.x=tr.klatno?Math.max(14,Math.min(W-14,L.x)):mod(L.x,W);}
      if(L.t>1.05)izvuci(L);
      return;
    }
    if(L.st==='cev'){cev(L);return;}
    if(L.st==='grli'){grli(L,dt);return;}
    // стоји, чека или слави
    if(L.disk){if(!L.disk.ima){pljus(L);return;}L.x=L.disk.x;}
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
    if(d.takt){
      if(igra&&Math.floor(N.t/takt())!==Math.floor((N.t-dt)/takt()))Igre.zvuk('bubanj');
      N.otk=otkucaj(N.t);
    }
    pomeriTrake(dt,m);stara(dt);
    if(N.rastA>0){N.rastA+=dt;N.rastK=Math.max(0,Math.min(1,(N.rastA-.5)/1));if(N.rastA>=1.5){N.rastA=0;porasti();}}
    akter(I,dt);if(N.par)akter(N.par,dt);
    for(i=0;i<N.trkaci.length;i++){if(igra)pametan(N.trkaci[i],dt);akter(N.trkaci[i],dt);}
    // оно што прска, лети и пише
    for(i=N.cestice.length-1;i>=0;i--){var p=N.cestice[i];p.t+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=(p.g||0)*dt;if(p.t>=p.T)N.cestice.splice(i,1);}
    for(i=N.krugovi.length-1;i>=0;i--){var q=N.krugovi[i];q.t+=dt;if(q.t>=q.T)N.krugovi.splice(i,1);}
    for(i=N.natpisi.length-1;i>=0;i--){var n=N.natpisi[i];n.t+=dt;if(n.t>=n.T)N.natpisi.splice(i,1);}
    for(i=N.leti.length-1;i>=0;i--){var l=N.leti[i];l.t+=dt;if(l.t>=l.T){N.leti.splice(i,1);N.zitSkok=1;}}
    for(i=0;i<N.vrata.length;i++)N.vrata[i].t+=dt;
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
    gradiliste:['#f3deb0','#ecd4a0','#e4c88e','#c79a5b'],noc:['#eedb9c','#e4cd86','#dbc177','#b3964c'],zagrljaj:['#f6dbe8','#efcadb','#e8bbcf','#cf93ad']};
  var KOST=['#f8f3e2','#f1ead3','#e9e0c4','#b9ad8c']; // Градилиште: друга обала је од слојева кости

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
  function stvar(g,sta,x,y,s){
    if(sta==='cedulja')cedulja(g,x,y,s);else if(sta==='pismo')pismo(g,x,y,s);else if(sta==='svezanj')svezanj(g,x,y,s);else if(sta==='kocka')kocka(g,x,y,s*.95);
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
    }
  };
  function crtajPozadinu(){
    pozadina=document.createElement('canvas');pozadina.width=platno.width;pozadina.height=platno.height;
    var g=pozadina.getContext('2d'),d=N.d,b=TLO[d.id]||TLO.zrnca,r,i,k,y,red,yG=N.rG*C,yD=(N.rD+1)*C;
    g.setTransform(raz,0,0,raz,0,0);
    function boje(r){return d.rast&&r<=N.rG?KOST:b;}
    for(r=0;r<N.redovi.length;r++){
      red=N.redovi[r];y=r*C;
      if(red.tip==='traka'){g.fillStyle=r%2?'#9a182a':'#891323';g.fillRect(0,y,W,C);g.fillStyle='rgba(60,4,16,.2)';g.fillRect(0,y+C-1.2,W,1.2);continue;}
      g.fillStyle=boje(r)[0];g.fillRect(0,y,W,C);
      for(i=0;i<12;i++)fleka(g,sl(r*50+i)*W,y+4+sl(r*50+i+21)*32,1.6+sl(r*50+i+33),1,'rgba(120,84,40,.16)');
    }
    for(r=0;r<N.redovi.length;r++){ // редови по којима се хода: плоче, по једна у свакој колони
      red=N.redovi[r];y=r*C;if(red.tip!=='kej'&&red.tip!=='sprud')continue;
      var dole=N.redovi[r+1]&&N.redovi[r+1].tip==='traka',gore=N.redovi[r-1]&&N.redovi[r-1].tip==='traka',bb=boje(r);
      for(k=0;k<KOL;k++){g.fillStyle=bb[1+k%2];g.strokeStyle='rgba(90,62,26,.28)';g.lineWidth=1;zaobljen(g,k*C+2,y+(gore?5:7),C-4,dole?26:gore?30:27,6);g.fill();g.stroke();}
      if(dole){ // зид ка струји, окренут нама
        g.fillStyle=bb[3];g.fillRect(0,y+33.5,W,6.5);g.fillStyle='rgba(60,30,10,.22)';g.fillRect(0,y+37.8,W,2.2);
        g.strokeStyle='#5b3f1f';g.lineWidth=1.3;g.beginPath();g.moveTo(0,y+33.5);g.lineTo(W,y+33.5);g.stroke();
        g.strokeStyle='rgba(255,200,200,.5)';g.lineWidth=1.4;g.beginPath();for(i=0;i<=W;i+=6)g[i?'lineTo':'moveTo'](i,y+C+1.6+Math.sin(i*.45+r)*.9);g.stroke();
      }
      if(gore){g.strokeStyle='#5b3f1f';g.lineWidth=1.5;g.beginPath();g.moveTo(0,y+.7);g.lineTo(W,y+.7);g.stroke();
        g.strokeStyle='rgba(255,255,255,.5)';g.lineWidth=1.2;g.beginPath();g.moveTo(0,y+2.2);g.lineTo(W,y+2.2);g.stroke();}
    }
    OBALE[d.id](g,yG,yD);
    if(d.dvoje){r=d.gore+4;g.fillStyle='rgba(235,80,120,.3)';srce(g,xKol(4),r*C+19,11);g.fill();} // срце на спруду: ту се срећу
    N.trake.forEach(function(tr){if(!tr.klatno)return; // сита на оба краја траке
      [0,W-7].forEach(function(x){var y=tr.r*C+3;
        g.fillStyle='#dfe8f2';g.strokeStyle='#3d566e';g.lineWidth=1.2;zaobljen(g,x-(x?0:3),y,10,C-6,2.5);g.fill();g.stroke();
        g.strokeStyle='rgba(61,86,110,.6)';g.lineWidth=.8;g.beginPath();for(var q=5;q<C-6;q+=5){g.moveTo(x-(x?0:3),y+q);g.lineTo(x+10,y+q);}g.moveTo(x+3.5,y);g.lineTo(x+3.5,y+C-6);g.stroke();});
    });
    if(d.rast){cevOtvor(g,N.cevG.x,N.cevG.y);cevOtvor(g,N.cevD.x,N.cevD.y);}
  }

  function crtajZrnce(g,dk,x,y,t,alfa){
    var b=dk.staro?BLEDO:dk.tamno?TAMNO:CRVENO,k=1;
    if(dk.staro){
      if(dk.st===2)return;
      if(dk.st===1)x+=Math.sin(t*46)*1.3*dk.k;
      if(dk.st===3){k=.55+.45*dk.k;alfa*=dk.k;}
    }
    y+=dk.dip*2.4+Math.sin(t*2.1+dk.x0*.11+dk.tr.r)*.6;
    g.save();g.translate(x,y);g.scale(k,k);g.globalAlpha=alfa;
    elipsa(g,0,4.2,18.6,13.6);g.fillStyle=b[4];g.strokeStyle=b[0];g.lineWidth=1.5;g.fill();g.stroke();
    elipsa(g,0,0,18.6,13.6);g.fillStyle=b[1];g.fill();g.stroke();
    elipsa(g,0,.6,9.8,6.1);g.fillStyle=b[2];g.fill();
    g.strokeStyle=b[3];g.lineWidth=1.7;g.lineCap='round';g.beginPath();g.ellipse(0,0,15,10.2,0,3.45,4.55);g.stroke();
    g.strokeStyle='rgba(255,255,255,.3)';g.lineWidth=1;g.beginPath();g.ellipse(0,.6,9.8,6.1,0,.35,2.8);g.stroke();
    if(!dk.tamno&&!dk.staro){ // куглица кисеоника
      krug2(g,11.2,-8.2,3.5);g.fillStyle='#d9f2ff';g.strokeStyle='#3b6c93';g.lineWidth=.9;g.fill();g.stroke();
      krug2(g,10.2,-9.2,1);g.fillStyle='#fff';g.fill();}
    if(dk.sjaj>0){g.strokeStyle='rgba(255,255,255,'+dk.sjaj+')';g.lineWidth=2.4;elipsa(g,0,0,18.6+(1-dk.sjaj)*9,13.6+(1-dk.sjaj)*7);g.stroke();}
    g.restore();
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
    o.ledja=L.gleda==='gore'&&(L.st==='skok'||L.mir<.45||(L.st==='ceka'&&N.drugi));
    if(L.st==='skok')o.poza=L.nosi?'nosi':L.gleda==='levo'||L.gleda==='desno'?'hoda':'skok',o.hod=.25;
    else if(L.st==='slavi'){o.poza='slavi';o.hod=t*2.2;o.ledja=false;}
    else if(L.st==='ceka'&&!N.drugi){o.poza='mase';o.hod=t*1.5;}
    else if(L.st==='grli'){o.ledja=false;if(L.zagrljen)o.poza='grli';else{o.poza='hoda';o.hod=L.t*3.2;}}
    else if(L.st==='cev'){o.poza='hoda';o.hod=L.t*3.2;}
    else if(L.nosi)o.poza='nosi';
    g.fillStyle='rgba(60,4,16,.2)';elipsa(g,x,y+1,8.5*sk,2.8*sk);g.fill();
    g.save();g.translate(x,y-lift);g.scale(sk*(1+L.dip*.07),sk*(1-L.dip*.1));Igre.lik(g,L.lik,0,0,o);g.restore();
    if(L.nosi)stvar(g,L.nosi,x,y-lift-(L.lik==='plavka'?40.5:42.5)*sk+L.dip*3,sk/VELIK);
    if(L.fenjer)fenjer(g,x+(o.ledja?-1:1)*L.smer*11.5*sk,y-lift-11*sk);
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
      var brzo=Math.min(1,Math.abs(tr.vx)/90);
      for(var i=0;i<7;i++){
        var x=mod(sl(tr.r*20+i)*W+i*51+tr.pom,W),y=tr.r*C+5+sl(tr.r*20+i+9)*30,du=9+sl(tr.r*20+i+5)*12+brzo*16;
        g.strokeStyle=i%3?'rgba(255,176,176,.2)':'rgba(60,4,16,.2)';g.lineWidth=1.8;
        g.beginPath();g.moveTo(x,y);g.lineTo(x-du,y);g.stroke();
        if(x-du<0){g.beginPath();g.moveTo(x+W,y);g.lineTo(x+W-du,y);g.stroke();}
      }
    });
    if(d.vatra&&N.vat>0){g.fillStyle='rgba(255,140,20,'+N.vat*.16+')';N.trake.forEach(function(tr){g.fillRect(0,tr.r*C,W,C);});}
    // обала која расте: нов слој клизи преко најближе траке
    var rastR=N.rastA>0?N.rG+1:-1;
    // зрнца, па оно што је на њима
    N.trake.forEach(function(tr){
      var y=tr.r*C+C/2,alfa=tr.r===rastR?1-N.rastK:1,n=tr.diskovi.length,dk,q;
      function svuda(dk,f){f(dk.x);if(!tr.klatno){if(dk.x<24)f(dk.x+W);else if(dk.x>W-24)f(dk.x-W);}}
      for(q=0;q<n;q++){dk=tr.diskovi[q];if(dk.staro&&dk.st===1)svuda(dk,function(x){crtajGutaca(g,dk,x,y,t);});}
      for(q=0;q<n;q++){dk=tr.diskovi[q];if(dk.ima)svuda(dk,function(x){crtajZrnce(g,dk,x,y,t,alfa);});}
      for(q=0;q<n;q++){dk=tr.diskovi[q];
        if(dk.staro&&dk.st===2)svuda(dk,function(x){crtajGutaca(g,dk,x,y,t);});
        if(!dk.ima||alfa<1)continue;
        if(dk.kocka)svuda(dk,function(x){kocka(g,x,y-4+Math.sin(t*3+dk.x0)*1.2,1);});
        if(dk.zv&&dk.zv.ima)svuda(dk,function(x){g.globalAlpha=dk.staro&&dk.st===3?dk.k:1;zvezdica(g,x,y-3+dk.dip*2.4,t,dk.zv.f);g.globalAlpha=1;});
      }
    });
    if(rastR>0&&N.rastK>0){var bb=KOST,ry=rastR*C,rv=C*N.rastK;
      g.fillStyle=bb[0];g.fillRect(0,ry,W,rv);
      g.fillStyle=bb[3];g.fillRect(0,ry+rv-6.5,W,6.5);g.strokeStyle='#5b3f1f';g.lineWidth=1.3;g.beginPath();g.moveTo(0,ry+rv-6.5);g.lineTo(W,ry+rv-6.5);g.stroke();}
    for(i=0;i<N.zvezde.length;i++){var z=N.zvezde[i];if(z.ima&&!z.disk)zvezdica(g,z.x,z.r*C+19,t,z.f);}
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
    // пошиљка која лети ка житељу
    for(i=0;i<N.leti.length;i++){var l=N.leti[i],lk=glatko(l.t/l.T);stvar(g,l.sta,l.x0+(l.x1-l.x0)*lk,l.y0+(l.y1-l.y0)*lk-Math.sin(Math.PI*lk)*26,1-lk*.25);}
    // кругови на води и капљице
    for(i=0;i<N.krugovi.length;i++){var q=N.krugovi[i];if(q.t<0)continue;var qk=q.t/q.T;
      g.strokeStyle='rgba(255,226,226,'+(1-qk)*.85+')';g.lineWidth=1.6;elipsa(g,q.x,q.y,q.r*(.35+.65*qk),q.r*(.35+.65*qk)*.36);g.stroke();}
    for(i=0;i<N.cestice.length;i++){var p=N.cestice[i],pa2=1-p.t/p.T;g.globalAlpha=Math.max(0,pa2);g.fillStyle=p.boja;
      if(p.srce){srce(g,p.x,p.y,p.r);g.fill();}else{krug2(g,p.x,p.y,p.r);g.fill();}}
    g.globalAlpha=1;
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
      '<div class="u-nivoi" role="group" aria-label="Од ког нивоа?" style="--kol6:6;--kol4:6">'+NIVOI.map(function(d,i){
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
    else if(I.st==='stoji')kreni(I,smer);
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

// Мехурићи у Меховима: Плавка или Мрачко нишане мехом и шаљу мехурић ваздуха у грозд који виси са врха дворане.
// Кад се споје три мехурића исте боје, пукну и пусте куглице кисеоника, а мехурићи који остану без ослонца падају.
// Мехурићи су у мрежи са наизменично 9 и 8 места у реду. Путања се рачуна исто за испрекидану линију и за прави лет,
// па мехурић слети тачно тамо где линија показује. Ниво је готов кад у грозду више нема обојених мехурића.
// Ниво се додаје у низ NIVOI (шта је у ком нивоу ново описано је у коментару изнад низа), боје дворане су у BOJE, а боје мехурића у MEH.
(function(){
  var $=Igre.$,esc=Igre.esc,P=Igre.pamti.mehurici;
  var prikaz=$('p-mehurici'),teren=$('b-teren'),sto=$('b-sto'),polje=$('b-polje'),platno=$('b-platno'),ploca=$('b-ploca'),stanjeEl=$('b-stanje');
  var c=platno.getContext('2d');
  var W=360,H=540,H_MIN=540,H_MAX=640,KORAK=1/60; // поље је увек широко 360, а на високом екрану је више (више места за прст испод грозда)
  var KOL=9,R=19,D=38,X0=9,Y0=40,RH=D*Math.sqrt(3)/2; // мрежа: места у реду, полупречник и пречник мехурића, леви и горњи руб, размак редова
  var MAXR=11,REDOVA=15;        // редова који стају изнад црте и редова које мрежа памти
  var XL=X0+R,XD=W-X0-R,YT=Y0+R,CRTA=Y0+2*R+(MAXR-1)*RH+3;
  var SRCA=3;
  var ZV_CEKA=7;                // колико мехурића звездица чека да је неко узме
  var BRZINA=680,DS=3;          // брзина лета и корак којим се рачуна путања
  var DODIR_K=.6*D;             // колико близу мехурић у лету мора да приђе другом да би се залепио. Знатно мање од пречника:
                                // тако се провуче кроз рупу широку један мехурић и оде иза ње, а између два која се додирују не може (за то би морало испод D/2)
  var UGAO_MIN=.3;             // нишан не може сасвим водоравно
  var MIG_PROMASAJA=2;          // после колико промашаја заредом игра сама покаже добро место
  var LIK_K=1.25;               // ликови су мало већи него у осталим игрицама, да не буду ситни поред мехурића
  var LIK={plavka:{ime:'Плавка',ostao:'Плавка је остала'},mracko:{ime:'Мрачко',ostao:'Мрачко је остао'}};
  if(!LIK[P.lik])P.lik=LIK[Igre.pamti.merd.lik]?Igre.pamti.merd.lik:'plavka'; // исти лик као у игрици „Уз мердевине”, док се не изабере други

  // Боје мехурића: светла, основна и тамна. Свака боја има и свој знак, за децу која слабије разликују боје.
  var MEH=[
    {ime:'црвена',b:['#ffa2ad','#e8455e','#8f1730'],znak:'krug'},
    {ime:'зелена',b:['#a8e88a','#43ad4c','#1c6a2b'],znak:'trougao'},
    {ime:'плава',b:['#9ccbff','#3d84e6','#1b4a9c'],znak:'kvadrat'},
    {ime:'жута',b:['#fff3a8','#ffc533','#a26a00'],znak:'zvezda'},
    {ime:'љубичаста',b:['#dcb8ff','#9a5bd6','#5a2596'],znak:'srce'},
    {ime:'тиркизна',b:['#aef4ec','#22b8ae','#0b6b68'],znak:'romb'}];

  // Нивои. У свима се нишани и спајају три исте боје; сваки доноси једну новину:
  //  1 основе · 2 грозд на петељкама: кад пукне петељка, пада све испод ње · 3 прашина: не спаја се, а Метлари је почисте кад поред ње пукне мехурић
  //  4 три звонца: боју бира дете · 5 Бубањ броји промашаје, на сваки четврти стигне нов ред · 6 уљези, које гута Гутач из понуде
  //  7 успавани мехурићи: боја им се види тек кад се пробуде · 8 брзо дисање: ваздух заноси мехурић час лево, час десно
  //  9 мрак: боје се виде само око фењера на нишану · 10 мехурић на меху сам мења боју · 11 ограничен број мехурића, док сунце не зађе
  //  12 Плавка и Мрачко гађају заједно, као у огледалу.
  // polje: редови одозго, наизменично 9 и 8 знакова. # мехурић (боје се бирају саме, у групицама од gr[0] до gr[1]), 1–6 мехурић одређене боје нивоа,
  //   s успаван мехурић, p прашина, u уљез, тачка празно. bojeM: које боје из MEH ниво користи. milost: колико често у понуду дође боја која може да пукне.
  // uvod: %K како се нишани, %Z како се мења мехурић из понуде, %B како се бира звонце (зависе од тога чиме се игра).
  var NIVOI=[
    {id:'mehovi',ime:'Мехови',telo:'плућа',zitelj:'Мехови',boje:'mehovi',bojeM:[0,1,2],gr:[3,5],milost:.85,
      polje:['#########','########','#########','.######.','..#####..'],
      uvod:['Мехови су две дворане пуне балончића. Ту зрнца узимају куглице кисеоника и поцрвене.','Горе виси грозд мехурића ваздуха. Споји три исте боје и они пукну.','%K'],
      kraj:'Мехови су рашчишћени!'},
    {id:'grozd',ime:'Грозд',telo:'крв',zitelj:'Црвена зрнца',boje:'krv',bojeM:[0,1,2,3],gr:[2,4],milost:.8,
      polje:['11.22..33','4..4...4','44.44..44','##.##.##','##.###.##','#..##..#','#...#...#'],
      uvod:['Мехурићи се држе један за другог, све до врха дворане.','Кад пукну они који држе грозд, све испод њих пада одједном.','%Z'],
      kraj:'Цео грозд је пао!'},
    {id:'prasina',ime:'Прашина',telo:'нос и душник',zitelj:'Метлари',boje:'dusnik',bojeM:[0,2,3,4],gr:[2,4],milost:.8,metlari:true,
      polje:['#########','########','p##p#p##p','#p####p#','##p###p##','.##pp##.'],
      uvod:['Са ваздухом је ушла и прашина. Она се не спаја ни са једном бојом.','Нека поред ње пукне мехурић и прашина ће се одлепити.','Тада је Метлари метлицама одгурају ка грлу.'],
      kraj:'Прашине више нема!'},
    {id:'zvonca',ime:'Три звонца',telo:'мрежњача, у оку',zitelj:'Чепићи',boje:'oko',bojeM:[0,1,2],stalno:true,gr:[2,4],milost:1,zvonca:true,
      polje:['#########','########','#########','########','#########','.######.','..#####..'],
      uvod:['Које је боје мехурић, јаве ти Чепићи у оку. Има их три тима: Црвени, Зелени и Плави, сваки са својим звонцем.','Овде боју бираш ти. %B'],
      kraj:'Сва три звонца звоне!'},
    {id:'bubanj',ime:'У такту Бубња',telo:'срце',zitelj:'Велика пумпа',boje:'srce',bojeM:[0,1,3,5],gr:[2,4],milost:.8,bubanj:{na:4,redova:3},
      polje:['#########','########','#########','########','.#######.'],
      uvod:['Велика пумпа гура крв кроз цео град. У свом зиду има Бубањ, који сам даје такт.','Овде Бубањ броји промашаје. На сваки четврти Мехови удахну и стигне нов ред мехурића.','Не дај да грозд сиђе до црте!'],
      kraj:'Бубањ туче мирно!'},
    {id:'uljezi',ime:'Уљези',telo:'бела крвна зрнца',zitelj:'Гутачи',boje:'straza',bojeM:[0,2,3,4],gr:[2,4],milost:.8,gutac:{na:3},
      polje:['#########','###uu###','##u###u##','########','#u#####u#','.##uu##.','...###...'],
      uvod:['Међу мехуриће су се увукли уљези. Не спајају се ни са једном бојом.','Балончиће у Меховима чувају Гутачи: велики, бели и меки.','Понекад уместо мехурића стигне Гутач. Пошаљи га до уљеза и прогутаће све које дохвати.'],
      kraj:'Уљеза више нема!'},
    {id:'budjenje',ime:'Буђење',telo:'кора надбубрежне жлезде',zitelj:'Капетан Кортизол',boje:'jutro',bojeM:[0,1,2,3],gr:[2,4],milost:.85,budi:{na:3,koliko:4},
      polje:['sssssssss','ssssssss','sssssssss','ssssssss','#########','.######.'],
      uvod:['Рано је јутро и мехурићи још спавају. Док спавају, боја им се не види.','Кад поред успаваног пукне мехурић, он се пробуди.','Помаже и Капетан Кортизол, који ујутру буди град.'],
      kraj:'Сви су будни!'},
    {id:'uzbuna',ime:'Узбуна',telo:'срж надбубрежне жлезде',zitelj:'Адреналин',boje:'uzbuna',bojeM:[1,2,3,4],gr:[2,4],milost:.85,vetar:{jacina:230,traje:3.4},
      polje:['#########','########','#########','########','##.###.##','#..##..#'],
      uvod:['Стигао је Адреналин, гласник узбуне. Долази кад се уплашимо, а не по сату.','Мехови сада дишу брзо: ххх-ффф, ххх-ффф.','Ваздух заноси мехурић час лево, час десно. Погледај путању пре него што га пустиш.'],
      kraj:'Узбуна је прошла!'},
    {id:'mrak',ime:'Све мачке су сиве',telo:'мрежњача, у оку',zitelj:'Штапићи',boje:'noc',bojeM:[0,1,2,3],gr:[2,4],milost:.85,mrak:{r:78},
      polje:['#########','########','#########','########','.#######.','..####..'],
      uvod:['Пао је мрак. Сада раде Штапићи: боје не виде, него само светло и тамно.','Зато су ноћу све мачке сиве, па и мехурићи.','Боје се виде само тамо где светли фењер. Води га нишаном.'],
      kraj:'Свануло је!'},
    {id:'strpljenje',ime:'Стрпљење',telo:'плућа',zitelj:'Серотонин',boje:'mir',bojeM:[0,1,3,4],gr:[2,4],milost:1,ciklus:{T:1.7},
      polje:['#########','########','#########','.######.','.#######.','..####..'],
      uvod:['Мехурић на меху сада сам мења боју.','Сачекај боју која ти треба, па га тек онда пусти.','Ту је и Серотонин, који помаже да се стрпљиво сачека.'],
      kraj:'Вредело је чекати!'},
    {id:'sat',ime:'Пре мрака',telo:'сат у мозгу',zitelj:'Мајстор Такт',boje:'dan',bojeM:[0,1,2,3,4],gr:[2,4],milost:.85,sat:{hitaca:42,jos:12},
      polje:['#########','########','#########','########','#########','.######.'],
      uvod:['Мајстор Такт је сат у мозгу. Свим гласницима каже када је дан, а када ноћ.','Сваки мехурић помери сунце. Број поред сунца каже колико их још имаш.','Рашчисти Мехове пре него што сунце зађе!'],
      kraj:'Готово пре мрака!'},
    {id:'zagrljaj',ime:'Загрљај',telo:'хипоталамус и хипофиза, у мозгу',zitelj:'Окситоцин',boje:'srcad',bojeM:[0,3,4,5],gr:[2,3],milost:.85,ogledalo:true,
      polje:['.###.###.','########','#########','########','.#######.','.######.','..#####..','...##...','....#....'],
      uvod:['Плавка и Мрачко сада гађају заједно, као у огледалу: где један, ту и други.','Рашчисти срце од мехурића, па ће се загрлити.','Окситоцин је гласник повезивања. Помаже кад се загрлимо.'],
      kraj:'Загрљај!'}
  ];

  /* ---------- стање ---------- */
  var faza='meni';            // meni, uvod, igra, pauza, vrh, kraj
  var nivo=0,krug=1,poeni=0,poeniNaPocetku=0,srca=SRCA;
  var odNivoa=0; // ниво од ког се креће: први који још није пређен
  while(odNivoa<NIVOI.length-1&&P.pr[NIVOI[odNivoa].id])odNivoa++;
  if(P.pr[NIVOI[odNivoa].id])odNivoa=0;
  var N=null;                 // текући ниво: мрежа, мех и све што се у њему дешава
  var raz=1,pozadina=null,slike={},sprajt={};
  var dodir=!!(window.matchMedia&&matchMedia('(any-pointer: coarse)').matches);
  var tast=false;             // нишани се тастатуром: тада се путања види стално

  function stegni(v,a,b){return v<a?a:v>b?b:v;}
  function glatko(u){u=stegni(u,0,1);return u*u*(3-2*u);}
  function slucajno(n){return Math.floor(Math.random()*n);}
  function pomeren(r){return((r+N.par)&1)===1;}           // ред са 8 места, померен за пола мехурића
  function mestaU(r){return pomeren(r)?KOL-1:KOL;}
  function xC(r,k){return X0+R+k*D+(pomeren(r)?R:0);}     // средина места
  function yC(r){return YT+r*RH+N.pomakY;}
  function mehX(){return N.d.ogledalo?W/2-66:W/2;}        // мех: одатле мехурић полеће
  function mehY(){return H-66;}
  function sledX(){return N.d.ogledalo?W/2:W/2+58;}       // следећи мехурић, који чека у понуди
  function sledY(){return N.d.ogledalo?H-52:H-93;}
  function zvX(i){return W/2+62+i*42;}                    // три звонца (ниво „Три звонца”)
  function zvY(){return H-60;}
  function natpis(x,y,tekst,T,boja){N.natpisi.push({x:stegni(x,30,W-30),y:y,tekst:tekst,t:0,T:T||1,boja:boja});}
  function prsni(x,y,boja,n){for(var i=0;i<(n||6);i++){var a=Math.random()*7,v=40+Math.random()*70;N.cestice.push({x:x,y:y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-20,t:0,T:.35+Math.random()*.25,boja:boja,r:1.6+Math.random()*1.6});}}
  function susedi(r,k){ // шест места око места (r,k), она која постоје
    var d=pomeren(r)?[k,k+1]:[k-1,k],a=[[r,k-1],[r,k+1],[r-1,d[0]],[r-1,d[1]],[r+1,d[0]],[r+1,d[1]]],rez=[],i,q;
    for(i=0;i<6;i++){q=a[i];if(q[0]>=0&&q[0]<REDOVA&&q[1]>=0&&q[1]<N.m[q[0]].length)rez.push(q);}
    return rez;
  }
  function imaSuseda(r,k){var s=susedi(r,k),i;for(i=0;i<s.length;i++)if(N.m[s[i][0]][s[i][1]])return true;return false;}
  function svaMesta(f){for(var r=0;r<REDOVA;r++)for(var k=0;k<N.m[r].length;k++)f(N.m[r][k],r,k);}
  function obojenih(){var n=0;svaMesta(function(o){if(o&&o.v==='m')n++;});return n;}
  function koliko(v){var n=0;svaMesta(function(o){if(o&&o.v===v)n++;});return n;}
  function napredak(){return 1-obojenih()/Math.max(1,N.ukupno);}

  /* ---------- грозд на почетку нивоа ---------- */
  function prazanRed(r){var a=[];for(var k=0;k<mestaU(r);k++)a.push(null);return a;}
  function napravi(d,vise){
    var r,k,z,red,maska=[],o,i,p,par=d.ogledalo;
    N.par=vise&1;N.m=[];
    for(r=0;r<REDOVA;r++)N.m.push(prazanRed(r));
    for(i=0;i<vise;i++){red='';for(k=0;k<mestaU(i);k++)red+=d.budi?'s':'#';maska.push(red);} // у каснијем кругу грозд је на врху дебљи
    d.polje.forEach(function(s){maska.push(s);});
    // прво оно што је задато, па мехурићи чију боју игра бира сама
    for(r=0;r<maska.length;r++)for(k=0;k<maska[r].length;k++){z=maska[r].charAt(k);
      if(z==='p'||z==='u')N.m[r][k]={v:z,f:Math.random()*7};
      else if(z>='1'&&z<='6')N.m[r][k]={v:'m',b:N.paleta[(+z-1)%N.paleta.length]};}
    function slobodna(r,k){var q=maska[r]&&maska[r].charAt(k);return(q==='#'||q==='s')&&!N.m[r][k]&&(!par||k<=N.m[r].length-1-k);}
    function bojaOko(r,k,b,osim){ // има ли поред места (r,k) мехурић боје b који није у групици osim
      return susedi(r,k).some(function(q){var x=N.m[q[0]][q[1]];return x&&x.v==='m'&&x.b===b&&osim.indexOf(x)<0;});}
    for(r=0;r<maska.length;r++)for(k=0;k<maska[r].length;k++){
      if(!slobodna(r,k))continue;
      var boje=Igre.promesaj(N.paleta),b=boje[0],grupa=[],cilj=d.gr[0]+slucajno(d.gr[1]-d.gr[0]+1),rub,q;
      for(i=0;i<boje.length;i++)if(!bojaOko(r,k,boje[i],grupa)){b=boje[i];break;}
      o={v:'m',b:b};N.m[r][k]=o;grupa.push(o);rub=[[r,k]];
      while(grupa.length<cilj&&rub.length){ // групица расте преко слободних места поред којих нема друге групице исте боје
        p=rub[slucajno(rub.length)];
        q=susedi(p[0],p[1]).filter(function(s){return slobodna(s[0],s[1])&&!bojaOko(s[0],s[1],b,grupa);});
        if(!q.length){rub.splice(rub.indexOf(p),1);continue;}
        q=q[slucajno(q.length)];o={v:'m',b:b};N.m[q[0]][q[1]]=o;grupa.push(o);rub.push(q);
      }
    }
    if(par)for(r=0;r<maska.length;r++)for(k=0;k<N.m[r].length;k++){o=N.m[r][k];i=N.m[r].length-1-k;if(o&&i>k)N.m[r][i]={v:o.v,b:o.b,f:o.f};} // десна половина је огледало леве
    for(r=0;r<maska.length;r++)for(k=0;k<maska[r].length;k++)if(maska[r].charAt(k)==='s'&&N.m[r][k])N.m[r][k].spava=true;
  }
  function ucitaj(i){
    var d=NIVOI[i],vise=Math.max(0,Math.min(3,krug-1,MAXR-3-d.polje.length)),k; // у каснијем кругу грозд је дебљи, али изнад црте остају бар три слободна реда
    N={d:d,t:0,par:0,pomakY:0,m:[],stanje:'igra',st:0,krajT:1.5,cekaj:0,posle:false,hitaca:0,niz:0,mir:0,bafer:0,odIgre:0,
      let:null,sad:null,sled:null,zam:0,dosao:0,
      nisan:{ugao:Math.PI/2,vidi:!dodir,otkaz:false},drzi:{},
      puc:[],pad:[],kug:[],metle:[],natpisi:[],cestice:[],zrnca:[],
      zv:{uzeto:0,izaslo:0,na:null,ceka:0,sledeca:1,lete:[]},
      milost:Math.max(.4,(d.milost||.8)-(krug-1)*.1),pog:[],mig:null,pokaz:i===0&&krug===1,
      ukupno:0,kiseonik:0,trese:0,likT:0,likPoza:'',svetlo:[W/2,200],zvBoja:0};
    N.paleta=d.stalno?d.bojeM.slice():Igre.promesaj(d.bojeM);
    napravi(d,vise);
    N.ukupno=obojenih();
    if(d.bubanj)N.bub={za:0,na:d.bubanj.na,ostalo:d.bubanj.redova+Math.min(2,krug-1),stize:false,udar:0};
    if(d.gutac)N.gut={za:d.gutac.na};
    if(d.budi)N.kor={za:d.budi.na,sija:0};
    if(d.vetar)N.vet={t:0,a:0,jacina:d.vetar.jacina*(1+Math.min(.3,(krug-1)*.1))};
    if(d.sat){N.sat=d.sat.hitaca+4*vise-Math.min(8,krug-1);N.noc=0;} // дебљи грозд добија и нешто више мехурића, али мање него што му треба
    if(d.ciklus)N.cik={t:0,i:slucajno(4),T:Math.max(1.2,d.ciklus.T-(krug-1)*.12)};
    for(k=0;k<7;k++)N.zrnca.push({x:-20+k*56,f:Math.random()*7,tamno:true,ceka:false});
    N.pog=pogoci();
    if(d.zvonca){N.zvBoja=N.paleta[0];N.sad={v:'m',b:N.zvBoja};}
    else if(d.ciklus){N.sad={v:'m',b:0};ciklusBoja();}
    else{N.sad=noviMeh();N.sled=noviMeh();}
    slikaZitelja(d.zitelj);
    pozadina=null;
  }
  function slikaZitelja(ime){
    var z=Igre.zitelj(ime);if(!z||slike[ime])return;
    var s=new Image();s.onload=function(){if(!radi)crtaj();};s.src=Igre.slika(z.br);slike[ime]=s;
  }

  /* ---------- путања и слетање ---------- */
  function sudar(x,y){ // да ли би мехурић са средином у (x,y) дотакао неки из грозда
    var r0=Math.round((y-YT-N.pomakY)/RH),r,k,red,dx,dy;
    for(r=Math.max(0,r0-1);r<=r0+1&&r<REDOVA;r++){red=N.m[r];dy=yC(r)-y;
      for(k=0;k<red.length;k++)if(red[k]){dx=xC(r,k)-x;if(dx*dx+dy*dy<DODIR_K*DODIR_K)return true;}}
    return false;
  }
  function mesto(x,y){ // најближе празно место на које мехурић може да се залепи: у првом реду или уз други мехурић
    var r0=Math.round((y-YT-N.pomakY)/RH),r,k,d,dx,dy,naj=1e9,rez=null,naj2=1e9,rez2=null;
    for(r=Math.max(0,r0-2);r<=r0+2&&r<REDOVA;r++)for(k=0;k<N.m[r].length;k++){
      if(N.m[r][k])continue;
      dx=xC(r,k)-x;dy=yC(r)-y;d=dx*dx+dy*dy;
      if(d<naj2){naj2=d;rez2={r:r,k:k};}
      if(d<naj&&(r===0||imaSuseda(r,k))){naj=d;rez={r:r,k:k};}
    }
    return rez||rez2;
  }
  // Путања мехурића: тачке на једнаким размацима у времену, одбијања од зидова и место на које слеће.
  // Иста путања се црта као испрекидана линија и по њој мехурић заиста лети. vetar: колико га ваздух заноси у страну.
  function putanja(x,y,ugao,vetar){
    var dt=DS/BRZINA,vx=Math.cos(ugao)*BRZINA,vy=-Math.sin(ugao)*BRZINA,t=[[x,y]],odb=[],n;
    for(n=0;n<2600;n++){
      if(vetar)vx=stegni(vx+vetar*dt,-BRZINA*1.2,BRZINA*1.2);
      x+=vx*dt;y+=vy*dt;
      if(x<XL){x=2*XL-x;vx=-vx;odb.push(t.length);}else if(x>XD){x=2*XD-x;vx=-vx;odb.push(t.length);}
      t.push([x,y]);
      if(y<=YT+N.pomakY||sudar(x,y))break;
    }
    var q=mesto(x,y),i,d,naj=1e9,ni=t.length-1,cx,cy;
    if(q){ // лет се завршава тамо где је мехурић најближи свом месту, да на крају не улети у оне иза њега
      cx=xC(q.r,q.k);cy=yC(q.r);
      for(i=t.length-1;i>=1&&i>=t.length-14;i--){d=(t[i][0]-cx)*(t[i][0]-cx)+(t[i][1]-cy)*(t[i][1]-cy);if(d<naj){naj=d;ni=i;}}
      t.length=ni+1;
    }
    return{t:t,odb:odb,cilj:q};
  }
  function putanjaNisana(){return putanja(mehX(),mehY(),N.nisan.ugao,N.vet?N.vet.a:0);}
  function grupa(r0,k0){ // сви будни мехурићи исте боје који се држе са оним на месту (r0,k0)
    var b=N.m[r0][k0];if(!b||b.v!=='m'||b.spava)return[];
    var vid={},red=[[r0,k0]],rez=[],q,s,i,o,kl;vid[r0*16+k0]=1;
    while(red.length){q=red.pop();rez.push(q);s=susedi(q[0],q[1]);
      for(i=0;i<s.length;i++){o=N.m[s[i][0]][s[i][1]];kl=s[i][0]*16+s[i][1];
        if(o&&o.v==='m'&&!o.spava&&o.b===b.b&&!vid[kl]){vid[kl]=1;red.push(s[i]);}}}
    return rez;
  }
  function viseci(){ // места са којих се више не може стићи до врха дворане
    var vid={},red=[],k,r,q,s,i,kl,rez=[];
    for(k=0;k<N.m[0].length;k++)if(N.m[0][k]){vid[k]=1;red.push([0,k]);}
    while(red.length){q=red.pop();s=susedi(q[0],q[1]);
      for(i=0;i<s.length;i++){kl=s[i][0]*16+s[i][1];if(N.m[s[i][0]][s[i][1]]&&!vid[kl]){vid[kl]=1;red.push(s[i]);}}}
    for(r=0;r<REDOVA;r++)for(k=0;k<N.m[r].length;k++)if(N.m[r][k]&&!vid[r*16+k])rez.push([r,k]);
    return rez;
  }
  function bilaBi(r,k,b){ // колико би мехурића пукло кад би на место (r,k) стао мехурић боје b
    var k2=N.m[r].length-1-k,dva=N.d.ogledalo&&k2!==k&&!N.m[r][k2],n;
    N.m[r][k]={v:'m',b:b};if(dva)N.m[r][k2]={v:'m',b:b};
    n=grupa(r,k).length;
    N.m[r][k]=null;if(dva)N.m[r][k2]=null;
    return n;
  }
  function uljeziOko(x,y){var a=[];svaMesta(function(o,r,k){if(o&&o.v==='u'&&Math.hypot(xC(r,k)-x,yC(r)-y)<D*1.75)a.push([r,k]);});return a;} // уљези које Гутач дохвати
  var UGLOVI=[];(function(){for(var i=0;i<=40;i++){var a=i*(Math.PI/2-UGAO_MIN)/40;UGLOVI.push(Math.PI/2-a);if(i)UGLOVI.push(Math.PI/2+a);}})(); // од усправног ка положеном: прво се нађе најкраћи пут
  function pogoci(){ // где све мехурић може да слети и шта би тамо пукло: по томе се бирају боје у понуди, место за миг и мехурић за звездицу
    var rez=[],vid={},i,j,p,q,s,o,boje,b,n,x0=mehX(),y0=mehY();
    for(i=0;i<UGLOVI.length;i++){
      p=putanja(x0,y0,UGLOVI[i],0);q=p.cilj;
      if(!q||q.r>=MAXR||vid[q.r*16+q.k])continue;
      vid[q.r*16+q.k]=1;s=susedi(q.r,q.k);boje={};
      for(j=0;j<s.length;j++){o=N.m[s[j][0]][s[j][1]];if(o&&o.v==='m'&&!o.spava)boje[o.b]=1;}
      for(b in boje){n=bilaBi(q.r,q.k,+b);if(n>=3)rez.push({r:q.r,k:q.k,ugao:UGLOVI[i],b:+b,n:n});}
      if(N.gut){n=uljeziOko(xC(q.r,q.k),yC(q.r)).length;if(n)rez.push({r:q.r,k:q.k,ugao:UGLOVI[i],b:-1,n:n});}
    }
    return rez;
  }
  function najbolji(){ // најбоље место за мехурић који је на меху, или null
    var naj=null,b=N.sad?(N.sad.v==='g'?-1:N.sad.b):-2;
    N.pog.forEach(function(p){if(p.b===b&&(!naj||p.n>naj.n))naj=p;});
    return naj;
  }

  /* ---------- понуда: који мехурић долази ---------- */
  function prisutne(){ // боје којих још има у грозду; док има будних мехурића, само њихове
    var budne={},sve={},a=[],b;
    svaMesta(function(o){if(o&&o.v==='m'){sve[o.b]=1;if(!o.spava)budne[o.b]=1;}});
    for(b in budne)a.push(+b);
    if(!a.length)for(b in sve)a.push(+b);
    return a;
  }
  function novaBoja(){ // „милост”: најчешће дође боја којом нешто може да пукне
    var ima=prisutne(),dobre=[],z=N.zv.na;
    if(!ima.length)return N.paleta[slucajno(N.paleta.length)];
    N.pog.forEach(function(p){if(p.b>=0&&dobre.indexOf(p.b)<0&&ima.indexOf(p.b)>=0)dobre.push(p.b);});
    if(z&&!z.spava&&dobre.indexOf(z.b)>=0&&!(N.sad&&N.sad.b===z.b)&&Math.random()<.5)return z.b; // боја мехурића са звездицом долази чешће
    if(dobre.length&&Math.random()<N.milost)return dobre[slucajno(dobre.length)];
    return ima[slucajno(ima.length)];
  }
  function noviMeh(){return{v:'m',b:novaBoja(),nov:1};}
  function potvrdiBoje(){ // у понуди не остаје боја које у грозду више нема, ни Гутач кад више нема уљеза
    var ima=prisutne(),ulj=koliko('u');
    if(!ima.length)return;
    [N.sad,N.sled].forEach(function(o){
      if(!o)return;
      if(o.v==='g'&&!ulj){o.v='m';o.b=novaBoja();o.nov=1;}
      else if(o.v==='m'&&ima.indexOf(o.b)<0){o.b=N.d.zvonca?ima[0]:novaBoja();o.nov=1;}});
    if(N.d.zvonca&&N.sad)N.zvBoja=N.sad.b;
  }
  function ciklusBoja(){ // ниво „Стрпљење”: мехурић на меху редом узима боје којих има у грозду
    var ima=prisutne().sort();if(!ima.length||!N.sad)return;
    N.cik.i%=ima.length;N.sad.b=ima[N.cik.i];N.cik.sled=ima[(N.cik.i+1)%ima.length];
  }
  function zvonce(i){ // ниво „Три звонца”: дете само бира боју
    if(!igraSe()||!N.d.zvonca||i<0||i>=N.paleta.length)return;
    if(prisutne().indexOf(N.paleta[i])<0){Igre.zvuk('tup');return;} // те боје у грозду више нема
    N.zvBoja=N.paleta[i];N.zvT=1;N.zvKoje=i;N.mig=null;Igre.zvuk('zv'+i);
    if(N.sad){N.sad.b=N.zvBoja;N.sad.nov=.6;}
  }
  function zameni(){ // мехурић са меха и онај из понуде мењају места
    if(!mozePucati()||!N.sled||N.d.zvonca||N.cik){if(igraSe())Igre.zvuk('tup');return;}
    var t=N.sad;N.sad=N.sled;N.sled=t;N.zam=1;N.mig=null;N.pokaz=false;Igre.zvuk('okreni');
  }

  /* ---------- гађање ---------- */
  function igraSe(){return faza==='igra'&&!!N&&N.stanje==='igra';}
  function mozePucati(){return igraSe()&&!N.let&&N.cekaj<=0&&!!N.sad;}
  function pucaj(){
    if(!mozePucati()){if(igraSe()&&N.sad&&!N.cik&&!N.vet)N.bafer=.4;return false;} // притисак који мало порани се памти
    var p=putanjaNisana();
    if(!p.cilj){Igre.zvuk('tup');return false;}
    N.let={b:N.sad,put:p,i:0,odb:0};
    N.bafer=0;N.hitaca++;N.mir=0;N.mig=null;N.pokaz=false;N.likT=.35;N.likPoza='mase';
    if(N.d.sat)N.sat--;
    if(N.d.zvonca)N.sad={v:'m',b:N.zvBoja,nov:1};
    else if(N.cik){N.cik.i++;N.cik.t=0;N.sad={v:'m',b:0,nov:1};ciklusBoja();}
    else{N.sad=N.sled;N.sled=null;N.dosao=1;}
    Igre.zvuk('duni');
    return true;
  }
  function ukloni(r,k){var o=N.m[r][k];N.m[r][k]=null;return o;}
  function sleti(){
    var L=N.let,q=L.put.cilj,b=L.b,x=xC(q.r,q.k),y=yC(q.r),g,g2=[],q2=null;
    N.let=null;N.posle=true;
    if(b.v==='g'){gutacSleti(x,y);return;}
    b.sk=1;b.nov=0;N.m[q.r][q.k]=b;
    if(N.d.ogledalo){ // други мехурић слеће на исто место са друге стране; на оси су њих двоје један
      q2={r:q.r,k:N.m[q.r].length-1-q.k};
      if(q2.k===q.k||N.m[q2.r][q2.k])q2=null;else N.m[q2.r][q2.k]={v:'m',b:b.b,sk:1};
    }
    g=grupa(q.r,q.k);
    if(q2&&!g.some(function(p){return p[0]===q2.r&&p[1]===q2.k;}))g2=grupa(q2.r,q2.k);
    if(g.length>=3||g2.length>=3){pukni((g.length>=3?g:[]).concat(g2.length>=3?g2:[]),x,y);N.niz=0;N.cekaj=.45;}
    else{Igre.zvuk('lep');N.niz++;N.cekaj=.16;if(N.bub)bubanjBroji();}
  }
  function pukni(cel,x0,y0){ // мехурићи пукну и пусте кисеоник; прашина поред њих се одлепи, успавани се пробуде, а оно што остане без ослонца пада
    var n=cel.length,pts=n*10+(n-3)*5,pali,budi=[],prah=[];
    cel.forEach(function(p){
      var o=ukloni(p[0],p[1]),x=xC(p[0],p[1]),y=yC(p[0]),kas=Math.hypot(x-x0,y-y0)/D*.045;
      N.puc.push({x:x,y:y,b:o.b,t:-kas});kuglica(x,y,kas+.1);
      if(o.zv)uzmiZvezdu(x,y);
      susedi(p[0],p[1]).forEach(function(s){var q=N.m[s[0]][s[1]];if(!q)return;
        if(q.v==='p'){if(prah.indexOf(q)<0){q.gde=s;prah.push(q);}}else if(q.spava&&budi.indexOf(q)<0)budi.push(q);});
    });
    prah.forEach(function(q){ukloni(q.gde[0],q.gde[1]);pocisti(xC(q.gde[0],q.gde[1]),yC(q.gde[0]),q.f);pts+=15;});
    budi.forEach(probudi);
    pali=otpadni(.12);pts+=pali*20;
    poeni+=pts;crtajPoene();natpis(x0,y0-16,'+'+pts,1);
    Igre.zvuk(n>=5||pali?'puc3':'puc');
    if(prah.length)Igre.zvuk('metla');
    if(budi.length)Igre.zvuk('budi');
  }
  function otpadni(kas){ // све што више није повезано са врхом пада; враћа колико је тога било
    var v=viseci(),n=v.length,red=Math.min(.014,.25/Math.max(1,n));
    v.forEach(function(p,i){ // доњи крену први, па се гомила у паду развуче и мехурићи се не преклапају
      var o=ukloni(p[0],p[1]),x=xC(p[0],p[1]),y=yC(p[0]);
      N.pad.push({x:x,y:y,o:o,vx:(Math.random()-.5)*100,vy:-40-Math.random()*70,t:-(kas||0)-(n-1-i)*red});
      if(o.zv){o.zv=false;uzmiZvezdu(x,y);}
    });
    if(v.length)Igre.zvuk('pada');
    return v.length;
  }
  function kuglica(x,y,kas){ // куглица кисеоника одлети до тамног зрнца на Црвеној линији, које од ње постане светлоцрвено
    var z=null,naj=1e9;
    N.zrnca.forEach(function(q){var d=Math.abs(q.x+26-x);if(q.tamno&&!q.ceka&&q.x>-8&&q.x<W-50&&d<naj){naj=d;z=q;}});
    if(z)z.ceka=true;
    N.kug.push({x0:x,y0:y,x:x,y:y,t:-(kas||0),T:.7+Math.random()*.3,z:z,sx:(Math.random()-.5)*70});
    N.kiseonik++;
  }
  function pocisti(x,y,f){N.metle.push({x:x,y:y,x0:x,t:0,s:x<W/2?-1:1,f:f||0});} // прашина се одлепи, па је Метлари уз зид одгурају ка грлу
  function probudi(o){o.spava=false;o.budan=1;}
  function gutacSleti(x,y){ // Гутач прогута уљезе које дохвати, па оде
    var u=uljeziOko(x,y),pali;
    N.gutA={x:x,y:y,t:0,n:u.length};
    u.forEach(function(p){var o=ukloni(p[0],p[1]);N.pad.push({x:xC(p[0],p[1]),y:yC(p[0]),o:o,t:0,ka:[x,y],nestaje:true});});
    if(u.length){poeni+=u.length*30;natpis(x,y-22,'+'+u.length*30,1);Igre.zvuk('mnjam');N.niz=0;}else{Igre.zvuk('lep');N.niz++;}
    pali=otpadni(.3);poeni+=pali*20;crtajPoene();
    N.cekaj=.6;
  }
  function bubanjBroji(){ // ниво „У такту Бубња”: Бубањ броји промашаје
    var b=N.bub;if(b.ostalo<=0||obojenih()<=12)return;
    b.za++;b.udar=1;Igre.zvuk('bubanj');
    if(b.za>=b.na){b.za=0;b.stize=true;}
  }
  function noviRed(){ // Мехови удахну: на врх стиже нов ред мехурића, а грозд сиђе за један ред
    var k,red=[],ima=prisutne(),b,pret=-1;
    N.m.pop();N.par^=1;N.m.unshift(red);
    for(k=0;k<mestaU(0);k++){b=(k&&Math.random()<.55)?pret:ima[slucajno(ima.length)];red.push({v:'m',b:b});pret=b;}
    N.pomakY=-RH;N.ukupno+=red.length;N.bub.ostalo--;
    Igre.zvuk('stize');natpis(W/2,Y0+34,'Ххх!',1.3);
  }
  function kortizolBudi(){ // Капетан Кортизол пробуди неколико најнижих спавача
    var sp=[];svaMesta(function(o,r){if(o&&o.spava)sp.push({o:o,r:r,s:Math.random()});});
    if(!sp.length)return;
    sp.sort(function(a,b){return b.r-a.r||a.s-b.s;});
    sp.slice(0,N.d.budi.koliko).forEach(function(p){probudi(p.o);});
    N.kor.sija=1;Igre.zvuk('budi');
  }
  function vetarKorak(dt){ // ххх: ваздух вуче на једну страну, ффф: на другу; између је кратко затишје
    var v=N.vet,T=N.d.vetar.traje,u=(v.t%(2*T))/T,s,f;
    v.t+=dt;s=u<1?1:-1;f=u<1?u:u-1;
    v.a=s*v.jacina*glatko(f/.14)*glatko((1-f)/.14);
    v.p=(v.p||0)+v.a*dt*.7;
    if(s!==v.smer){v.smer=s;natpis(s>0?W*.32:W*.68,CRTA-18,s>0?'Ххх…':'Ффф…',1.3);}
  }

  /* ---------- звездице ---------- */
  function zvezde(){ // звездица стане на мехурић и чека неколико мехурића да он пукне или падне
    var z=N.zv,kand=[],dno=-1,o;
    if(z.na){if(--z.ceka<=0){z.na.zv=false;z.na=null;z.sledeca=N.hitaca+2;}return;}
    if(z.izaslo>=3||N.hitaca<z.sledeca)return;
    // најрадије на мехурић који може да пукне једним поготком
    N.pog.forEach(function(p){if(p.b<0)return;susedi(p.r,p.k).forEach(function(s){var x=N.m[s[0]][s[1]];if(x&&x.v==='m'&&!x.spava&&x.b===p.b&&kand.indexOf(x)<0)kand.push(x);});});
    if(!kand.length){svaMesta(function(x,r){if(x&&x.v==='m'&&r>dno)dno=r;});svaMesta(function(x,r){if(x&&x.v==='m'&&r>=dno-1)kand.push(x);});}
    if(!kand.length)return;
    o=kand[slucajno(kand.length)];o.zv=true;z.na=o;z.ceka=ZV_CEKA;z.izaslo++;Igre.zvuk('zvezdaTu');
  }
  function uzmiZvezdu(x,y){
    var z=N.zv;z.uzeto++;z.na=null;z.sledeca=N.hitaca+2;poeni+=100;crtajPoene();
    z.lete.push({x:x,y:y,t:0,i:z.uzeto-1});Igre.zvuk('zvezda');natpis(x,y-34,'+100',1.1,'#ffd95e');
  }

  /* ---------- крај потеза, срца и крај нивоа ---------- */
  function prekoCrte(){for(var r=MAXR;r<REDOVA;r++)for(var k=0;k<N.m[r].length;k++)if(N.m[r][k])return true;return false;}
  function krajPoteza(){
    N.posle=false;
    if(!obojenih()){gotovo();return;}
    if(N.bub&&N.bub.stize){N.bub.stize=false;if(N.bub.ostalo>0&&obojenih()>12){noviRed();N.cekaj=.5;N.posle=true;return;}}
    if(prekoCrte()){izgubiSrce('crta');return;}
    posleProvere();
  }
  function posleProvere(){ // грозд се смирио: шта се дешава пре следећег мехурића
    var d=N.d,budnih=0;
    if(!obojenih()){gotovo();return;}
    if(d.sat&&N.sat<=0){izgubiSrce('noc');return;}
    if(N.kor){svaMesta(function(o){if(o&&o.v==='m'&&!o.spava)budnih++;});
      if(--N.kor.za<=0||!budnih){N.kor.za=d.budi.na;kortizolBudi();}}
    N.pog=pogoci();
    zvezde();
    potvrdiBoje();
    if(!N.sad)N.sad=noviMeh();
    if(!N.sled&&!d.zvonca&&!N.cik){
      if(N.gut&&koliko('u')&&--N.gut.za<=0){N.gut.za=d.gutac.na;N.sled={v:'g',nov:1};}
      else N.sled=noviMeh();
    }
    if(N.cik)ciklusBoja();
  }
  function izgubiSrce(sta){
    srca--;crtajStanje();Igre.zvuk(sta==='noc'?'sumrak':'jao');
    N.stanje='izdah';N.st=0;N.trese=.45;N.likT=1.1;N.likPoza='osam';N.let=null;N.bafer=0;N.mig=null;
    if(sta==='noc'){ // сунце је зашло пре него што је грозд рашчишћен
      N.noc=1;if(srca>0){N.sat=N.d.sat.jos;natpis(W/2,CRTA-70,'Пала је ноћ. Још '+N.sat+'!',1.9);}
      return;
    }
    natpis(W/2,CRTA-40,'Ффф!',1.4);
    // издах: мехурићи из доњих редова одлете, па грозд опет има места
    svaMesta(function(o,r,k){
      if(!o||r<MAXR-4)return;
      ukloni(r,k);if(o.zv){o.zv=false;N.zv.na=null;N.zv.sledeca=N.hitaca+2;}
      N.pad.push({x:xC(r,k),y:yC(r),o:o,vx:(Math.random()-.5)*320,vy:-160-Math.random()*200,t:-Math.random()*.15,duva:true});
    });
    otpadni(.2);
  }
  function gotovo(){ // у грозду више нема обојених мехурића
    var z=N.zv,i=0;
    N.stanje='gotovo';N.st=0;N.let=null;N.mig=null;N.bafer=0;N.krajT=N.d.ogledalo?2.7:1.6;N.likPoza='slavi';N.likT=9;N.nisan.vidi=false;
    svaMesta(function(o,r,k){ // прашина и уљези који су остали одлазе сами
      if(!o)return;ukloni(r,k);
      if(o.v==='p')pocisti(xC(r,k),yC(r),o.f);else N.pad.push({x:xC(r,k),y:yC(r),o:o,t:-(i++)*.04,nestaje:true});
    });
    while(z.izaslo<3){z.izaslo++;z.uzeto++;poeni+=100;z.lete.push({x:W/2,y:CRTA-90,t:-z.izaslo*.18,i:z.uzeto-1});} // звездице које нису стигле ни да се појаве
    crtajPoene();Igre.zvuk('predaja');
  }

  /* ---------- корак игре ---------- */
  function animacije(dt){ // оно што се помера и док се не игра
    var i,p,u,z,tx,ty,e;
    if(N.pomakY<0)N.pomakY=Math.min(0,N.pomakY+dt*RH/.32);
    if(N.trese>0)N.trese-=dt;
    if(N.likT>0)N.likT-=dt;
    if(N.zam>0)N.zam=Math.max(0,N.zam-dt*5.5);
    if(N.dosao>0)N.dosao=Math.max(0,N.dosao-dt*6);
    if(N.zvT>0)N.zvT=Math.max(0,N.zvT-dt*1.6);
    if(N.bub&&N.bub.udar>0)N.bub.udar=Math.max(0,N.bub.udar-dt*3);
    if(N.kor&&N.kor.sija>0)N.kor.sija=Math.max(0,N.kor.sija-dt*1.1);
    if(N.gutA){N.gutA.t+=dt;if(N.gutA.t>.75)N.gutA=null;}
    svaMesta(function(o){if(!o)return;if(o.sk>0)o.sk=Math.max(0,o.sk-dt*5);if(o.budan>0)o.budan=Math.max(0,o.budan-dt*2.2);});
    if(N.sad&&N.sad.nov>0)N.sad.nov=Math.max(0,N.sad.nov-dt*5);
    if(N.sled&&N.sled.nov>0)N.sled.nov=Math.max(0,N.sled.nov-dt*5);
    for(i=N.puc.length-1;i>=0;i--){p=N.puc[i];p.t+=dt;if(p.t>.32)N.puc.splice(i,1);}
    for(i=N.pad.length-1;i>=0;i--){
      p=N.pad[i];p.t+=dt;if(p.t<0)continue;
      if(p.nestaje){if(p.t>.45)N.pad.splice(i,1);continue;}
      p.vy+=(p.duva?240:1100)*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;
      if(p.x<XL){p.x=XL;p.vx=Math.abs(p.vx)*.5;}else if(p.x>XD){p.x=XD;p.vx=-Math.abs(p.vx)*.5;}
      if(p.duva){if(p.t>.7)N.pad.splice(i,1);continue;}
      if(p.y>H-50){ // пало је до обале: мехурић тамо пукне и да свој кисеоник
        N.pad.splice(i,1);
        if(p.o.v==='m'){N.puc.push({x:p.x,y:p.y,b:p.o.b,t:0});kuglica(p.x,p.y,0);}else prsni(p.x,p.y,p.o.v==='u'?'#86c94a':'#a79d93',7);
      }
    }
    for(i=N.kug.length-1;i>=0;i--){
      p=N.kug[i];p.t+=dt;if(p.t<0)continue;
      u=Math.min(1,p.t/p.T);z=p.z;tx=z?z.x:p.x0+p.sx;ty=H-13;e=u*u;
      p.x=p.x0+(tx-p.x0)*glatko(u)+Math.sin(u*Math.PI)*p.sx*.5;p.y=p.y0+(ty-p.y0)*e-Math.sin(u*Math.PI)*14;
      if(u>=1){N.kug.splice(i,1);if(z){z.tamno=false;z.ceka=false;z.sija=1;}
        if(N.t-(N.kapT||0)>.07){N.kapT=N.t;Igre.zvuk('kap');}}
    }
    N.zrnca.forEach(function(q){q.x+=17*dt;if(q.sija>0)q.sija=Math.max(0,q.sija-dt*2);if(q.x>W+18&&!q.ceka){q.x-=392;q.tamno=true;}});
    for(i=N.metle.length-1;i>=0;i--){
      p=N.metle[i];p.t+=dt;tx=p.s<0?X0+5:W-X0-5;
      if(p.t<.4)p.x=p.x0+(tx-p.x0)*glatko(p.t/.4);else{p.x=tx;p.y-=250*dt;}
      if(p.y<Y0-12)N.metle.splice(i,1);
    }
    for(i=N.natpisi.length-1;i>=0;i--){p=N.natpisi[i];p.t+=dt;if(p.t>p.T)N.natpisi.splice(i,1);}
    for(i=N.cestice.length-1;i>=0;i--){p=N.cestice[i];p.t+=dt;p.vy+=260*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;if(p.t>p.T)N.cestice.splice(i,1);}
    for(i=N.zv.lete.length-1;i>=0;i--){p=N.zv.lete[i];p.t+=dt;if(p.t>.7)N.zv.lete.splice(i,1);}
  }
  function korak(dt){
    var L,nd;
    N.t+=dt;animacije(dt);
    if(faza!=='igra')return;
    N.odIgre+=dt;
    if(N.stanje==='gotovo'){N.st+=dt;if(N.st>=N.krajT)vrh();return;}
    if(N.stanje==='izdah'){N.st+=dt;if(N.st>=1.1){if(srca<=0)krajIgre();else{N.stanje='igra';posleProvere();}}return;}
    nd=(N.drzi.levo?1:0)-(N.drzi.desno?1:0); // нишан са тастатуре: што се дуже држи, брже се окреће
    if(nd){N.drzi.t=(N.drzi.t||0)+dt;N.nisan.ugao=stegni(N.nisan.ugao+nd*dt*(.4+Math.min(1.5,N.drzi.t*2.4)),UGAO_MIN,Math.PI-UGAO_MIN);}else N.drzi.t=0;
    if(N.vet)vetarKorak(dt);
    if(N.cik&&!N.let&&N.sad){N.cik.t+=dt;if(N.cik.t>=N.cik.T){N.cik.t=0;N.cik.i++;ciklusBoja();N.sad.nov=.5;N.mig=null;Igre.zvuk('okret');}}
    L=N.let;
    if(L){
      L.i+=dt*BRZINA/DS;
      while(L.odb<L.put.odb.length&&L.put.odb[L.odb]<=L.i){L.odb++;Igre.zvuk('zid');}
      if(L.i>=L.put.t.length-1)sleti();
    }else if(N.cekaj>0){N.cekaj-=dt;if(N.cekaj<=0&&N.posle)krajPoteza();}
    else{
      N.mir+=dt;
      if(N.bafer>0){N.bafer-=dt;if(mozePucati()){N.bafer=0;pucaj();}}
      if(!N.mig&&(N.niz>=MIG_PROMASAJA||N.mir>(nivo<2?6:11)))N.mig=najbolji();
    }
  }

  /* ---------- цртање ---------- */
  var FONT='"Shantell Sans","Golos Text",sans-serif',NOC='#171c44',SP=D+8;
  // Боје дворане за сваки ниво: зид горе и доле, балончићи у зиду (пуњење и руб), руб дворане и црта до које грозд сме да сиђе.
  var BOJE={
    mehovi:{zid:['#fff3ee','#f8d8d1'],bal:['rgba(255,255,255,.62)','#ecb9b2'],rub:'#b77d86',crta:'#c2567a'},
    krv:{zid:['#ffeeea','#f5c9c4'],bal:['rgba(255,255,255,.55)','#e8a9a6'],rub:'#a8606e',crta:'#b8405e'},
    dusnik:{zid:['#fff5e6','#f4dcc4'],bal:['rgba(255,255,255,.6)','#e6c3a0'],rub:'#b98a68',crta:'#b8683a'},
    oko:{zid:['#f1f8ff','#d8e8f9'],bal:['rgba(255,255,255,.7)','#b3cbe6'],rub:'#6d8fb8',crta:'#4d79b0'},
    srce:{zid:['#ffecef','#f4c2cb'],bal:['rgba(255,255,255,.55)','#e9a3b0'],rub:'#b0596c',crta:'#c2405e'},
    straza:{zid:['#f5faf0','#dcebd6'],bal:['rgba(255,255,255,.7)','#b4d0ae'],rub:'#6f9a72',crta:'#4b8a58'},
    jutro:{zid:['#fff8dc','#fcdcc4'],bal:['rgba(255,255,255,.6)','#ecc6a2'],rub:'#c08a5a',crta:'#c8763a'},
    uzbuna:{zid:['#fff2e0','#f9cdae'],bal:['rgba(255,255,255,.55)','#eeb48c'],rub:'#c0703a',crta:'#d2552a'},
    noc:{zid:['#2c3170','#191e4c'],bal:['rgba(255,255,255,.05)','#444b92'],rub:'#0d1030',crta:'#9aa1e6',tamno:true},
    mir:{zid:['#f6f0ff','#dfd3f4'],bal:['rgba(255,255,255,.65)','#c3b0e2'],rub:'#8468b4',crta:'#7a5bb8'},
    dan:{zid:['#eef8ff','#fce6cc'],bal:['rgba(255,255,255,.65)','#dfc0a6'],rub:'#a8846a',crta:'#b8683a'},
    srcad:{zid:['#fff2f5','#fad2de'],bal:['rgba(255,255,255,.6)','#eeaabc'],rub:'#c0607e',crta:'#d2456e'}
  };
  var SIVO=['#8c8c9c','#a9a9b8','#78788c','#d2d2dc','#666679','#bcbcc9']; // у мраку се боје виде само као светлије и тамније
  var CRVENO=['#6d1320','#f04343','#d12a35','rgba(255,216,204,.9)'],TAMNO=['#2c1038','#8d5390','#74397a','rgba(236,206,240,.55)'];

  function zaobljen(g,x,y,w,h,r){
    g.beginPath();g.moveTo(x+r,y);g.lineTo(x+w-r,y);g.quadraticCurveTo(x+w,y,x+w,y+r);g.lineTo(x+w,y+h-r);g.quadraticCurveTo(x+w,y+h,x+w-r,y+h);
    g.lineTo(x+r,y+h);g.quadraticCurveTo(x,y+h,x,y+h-r);g.lineTo(x,y+r);g.quadraticCurveTo(x,y,x+r,y);g.closePath();
  }
  // Полупречник мањи од нуле своди се на нулу: arc и ellipse за њега бацају грешку, а једна грешка у цртежу не сме да заустави игру.
  function krug2(g,x,y,r){g.beginPath();g.arc(x,y,r>0?r:0,0,7);}
  function elipsa(g,x,y,rx,ry,u){g.beginPath();g.ellipse(x,y,rx>0?rx:0,ry>0?ry:0,u||0,0,7);}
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
  function znak(g,z,r){ // знак боје, са средином у (0,0)
    var i,a,d,v;
    g.beginPath();
    if(z==='krug')g.arc(0,0,r*.74,0,7);
    else if(z==='trougao'){g.moveTo(0,-r*.98);g.lineTo(r*.92,r*.64);g.lineTo(-r*.92,r*.64);g.closePath();}
    else if(z==='kvadrat')g.rect(-r*.7,-r*.7,r*1.4,r*1.4);
    else if(z==='zvezda'){for(i=0;i<8;i++){a=-Math.PI/2+i*Math.PI/4;d=i%2?r*.44:r*1.1;g[i?'lineTo':'moveTo'](Math.cos(a)*d,Math.sin(a)*d);}g.closePath();}
    else if(z==='srce'){v=r*.76;g.moveTo(0,v*.98);g.bezierCurveTo(-v*1.5,-v*.05,-v*.9,-v*1.2,0,-v*.42);g.bezierCurveTo(v*.9,-v*1.2,v*1.5,-v*.05,0,v*.98);g.closePath();}
    else{g.moveTo(0,-r*1.05);g.lineTo(r*.8,0);g.lineTo(0,r*1.05);g.lineTo(-r*.8,0);g.closePath();}
  }
  // Сличице мехурића се цртају једном, у величини екрана, па се после само лепе.
  function slicica(kljuc,crtac){
    var s=sprajt[kljuc],g;if(s)return s;
    s=document.createElement('canvas');s.width=s.height=Math.max(8,Math.ceil(SP*raz));
    g=s.getContext('2d');g.setTransform(raz,0,0,raz,0,0);g.translate(SP/2,SP/2);crtac(g);
    sprajt[kljuc]=s;return s;
  }
  function lopta(g,b){ // стаклена лопта: светла, основна и тамна боја
    var gr=g.createRadialGradient(-5.5,-6.5,1.5,0,0,R);gr.addColorStop(0,b[0]);gr.addColorStop(.6,b[1]);gr.addColorStop(1,b[1]);
    krug2(g,0,0,R-1.3);g.fillStyle=gr;g.fill();
    gr=g.createRadialGradient(0,-2,R*.55,0,0,R);gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(1,'rgba(0,0,0,.2)');g.fillStyle=gr;g.fill();
    g.strokeStyle=b[2];g.lineWidth=1.7;g.stroke();
    g.fillStyle='rgba(255,255,255,.78)';elipsa(g,-7,-8.6,4.6,2.3,-.62);g.fill();
  }
  function sMeh(i){return slicica('m'+i,function(g){var m=MEH[i];lopta(g,m.b);g.fillStyle='rgba(255,255,255,.96)';g.strokeStyle=m.b[2];g.lineWidth=1.1;g.lineJoin='round';znak(g,m.znak,7.3);g.fill();g.stroke();});}
  function sSiv(i){return slicica('s'+i,function(g){lopta(g,['#f3f3f8',SIVO[i],'#2b2e4a']);});}
  function sSpava(){return slicica('spava',function(g){ // успаван мехурић: боја му се не види
    lopta(g,['#f4f6fd','#c2c9e2','#6b7399']);
    g.strokeStyle='#4a5180';g.lineWidth=1.5;g.lineCap='round';
    g.beginPath();g.arc(-5.6,.5,3.1,.12*Math.PI,.88*Math.PI);g.stroke();g.beginPath();g.arc(5.6,.5,3.1,.12*Math.PI,.88*Math.PI);g.stroke();
    g.beginPath();g.arc(0,7.2,1.7,0,Math.PI);g.stroke();});}
  function sPrah(){return slicica('prah',function(g){ // лоптица прашине: чупава и сива
    var i,a,d,r=15;g.beginPath();for(i=0;i<16;i++){a=i*Math.PI/8;d=r*(i%2?1.1:.8);g[i?'lineTo':'moveTo'](Math.cos(a)*d,Math.sin(a)*d);}g.closePath();
    g.fillStyle='#a79d93';g.strokeStyle='#4e463f';g.lineWidth=1.5;g.lineJoin='round';g.fill();g.stroke();
    g.fillStyle='#7d746b';krug2(g,-3.5,3,2.2);g.fill();krug2(g,4.4,-2.6,1.7);g.fill();krug2(g,-3,-5,1.3);g.fill();});}
  function sUljez(){return slicica('uljez',function(g){ // уљез: зелена бодљикава лоптица, намргођена
    var i,a,d,r=14.5;g.beginPath();for(i=0;i<18;i++){a=i*Math.PI/9;d=r*(i%2?1.16:.82);g[i?'lineTo':'moveTo'](Math.cos(a)*d,Math.sin(a)*d);}g.closePath();
    g.lineJoin='round';g.fillStyle='#86c94a';g.strokeStyle='#2f5a14';g.lineWidth=1.6;g.fill();g.stroke();
    g.fillStyle='#fff';krug2(g,-4.2,-1,3.3);g.fill();krug2(g,4.2,-1,3.3);g.fill();
    g.fillStyle='#1d2b10';krug2(g,-4,-.6,1.6);g.fill();krug2(g,4,-.6,1.6);g.fill();
    g.strokeStyle='#1d2b10';g.lineWidth=1.6;g.lineCap='round';g.beginPath();g.moveTo(-7.8,-5.6);g.lineTo(-1.8,-3.8);g.moveTo(7.8,-5.6);g.lineTo(1.8,-3.8);g.stroke();
    g.lineWidth=1.3;g.beginPath();g.arc(0,8.4,3.2,1.15*Math.PI,1.85*Math.PI);g.stroke();});}
  function sGutac(){return slicica('gutac',function(g){ // Гутач: велики, бео и мек
    var i,a,d;g.beginPath();for(i=0;i<=24;i++){a=i*Math.PI/12;d=R-1.6+Math.sin(i*1.5)*1.3;g[i?'lineTo':'moveTo'](Math.cos(a)*d,Math.sin(a)*d);}g.closePath();
    g.fillStyle='#fff';g.strokeStyle='#7f88bd';g.lineWidth=1.8;g.lineJoin='round';g.fill();g.stroke();
    g.fillStyle='rgba(160,170,220,.28)';elipsa(g,2,5,11,8);g.fill();
    g.fillStyle=NOC;krug2(g,-5.4,-3,2.1);g.fill();krug2(g,5.4,-3,2.1);g.fill();
    g.fillStyle='#fff';krug2(g,-4.7,-3.7,.7);g.fill();krug2(g,6.1,-3.7,.7);g.fill();
    g.fillStyle='#3b4275';elipsa(g,0,5,4.4,3.4);g.fill();});}
  function crtajMeh(g,o,x,y,s,alfa){ // мехурић, прашина, уљез или Гутач са средином у (x,y)
    var sl=o.v==='g'?sGutac():o.v==='p'?sPrah():o.v==='u'?sUljez():o.spava?sSpava():sMeh(o.b),w=SP*(s===undefined?1:s);
    if(w<=0)return;
    if(alfa!==undefined)g.globalAlpha=stegni(alfa,0,1);
    g.drawImage(sl,x-w/2,y-w/2,w,w);
    if(alfa!==undefined)g.globalAlpha=1;
  }
  function zvezdica(g,x,y,t,blizu){ // звездица на мехурићу; кад јој истиче време, трепће
    if(blizu&&Math.floor(t*5)%2)g.globalAlpha=.45;
    var r=7+Math.sin(t*4)*.7;
    g.fillStyle='rgba(255,240,170,.6)';krug2(g,x,y,r+3.4);g.fill();
    g.fillStyle='#ffcc33';g.strokeStyle='#9a6200';g.lineWidth=1.3;g.lineJoin='round';zvezda(g,x,y,r,Math.sin(t*1.7)*.22);g.fill();g.stroke();
    g.fillStyle='#fff6cf';zvezda(g,x-.6,y-.8,r*.36,0);g.fill();
    g.globalAlpha=1;
  }
  function zrnce(g,q,t){ // црвено зрнце на Црвеној линији: тамно док чека кисеоник, светлоцрвено кад га добије
    var B=q.tamno?TAMNO:CRVENO,x=q.x,y=H-12+Math.sin(t*2.2+q.f)*1.2,s=1+(q.sija||0)*.25;
    g.fillStyle='rgba(60,0,20,.22)';elipsa(g,x,y+7.5,8*s,2.2);g.fill();
    elipsa(g,x,y,9.5*s,7.4*s);g.fillStyle=B[1];g.strokeStyle=B[0];g.lineWidth=1.5;g.fill();g.stroke();
    elipsa(g,x,y+.6,4.6*s,3*s);g.fillStyle=B[2];g.fill();
    g.strokeStyle=B[3];g.lineWidth=1.3;g.lineCap='round';g.beginPath();g.arc(x,y,6.6*s,1.12*Math.PI,1.6*Math.PI);g.stroke();
    if(!q.tamno){krug2(g,x+4.6,y-4.6,2.6);g.fillStyle='#d6f1ff';g.strokeStyle='#3b6c93';g.lineWidth=.9;g.fill();g.stroke();}
  }
  function crtajPozadinu(){
    var p=document.createElement('canvas'),g=p.getContext('2d'),B=BOJE[N.d.boje]||BOJE.mehovi,gr,i,x,y,r,s=nivo*97+13;
    function sl(){s=(s*1103515245+12345)%2147483648;return s/2147483648;}
    p.width=platno.width;p.height=platno.height;g.setTransform(raz,0,0,raz,0,0);
    gr=g.createLinearGradient(0,0,0,H);gr.addColorStop(0,B.zid[0]);gr.addColorStop(1,B.zid[1]);g.fillStyle=gr;g.fillRect(0,0,W,H);
    // зид дворане је пун балончића
    g.lineWidth=1.3;
    for(i=0;i<46;i++){x=sl()*W;y=Y0+sl()*(H-Y0-30);r=11+sl()*17;krug2(g,x,y,r);g.fillStyle=B.bal[0];g.fill();g.strokeStyle=B.bal[1];g.stroke();
      g.strokeStyle='rgba(255,255,255,'+(B.tamno?.12:.75)+')';g.beginPath();g.arc(x,y,r*.68,1.1*Math.PI,1.55*Math.PI);g.stroke();}
    if(N.d.boje==='srcad')for(i=0;i<9;i++){g.fillStyle='rgba(226,90,130,.13)';srce(g,20+sl()*(W-40),Y0+30+sl()*(H-150),6+sl()*7);g.fill();}
    if(N.d.boje==='noc')for(i=0;i<26;i++){g.fillStyle='rgba(255,255,255,'+(.25+sl()*.4)+')';krug2(g,sl()*W,Y0+sl()*(H-90),.6+sl()*.9);g.fill();}
    // зидови, врх дворане и црта до које грозд сме да сиђе
    g.fillStyle=B.rub;g.fillRect(0,0,X0-3,H);g.fillRect(W-X0+3,0,X0-3,H);g.fillRect(0,0,W,Y0-3);
    g.fillStyle='rgba(255,255,255,.28)';g.fillRect(X0-3,Y0-3,1.5,H);g.fillRect(W-X0+1.5,Y0-3,1.5,H);g.fillRect(X0-3,Y0-3,W-2*X0+6,1.5);
    g.strokeStyle=B.crta;g.globalAlpha=.75;g.lineWidth=1.6;g.setLineDash([7,6]);g.beginPath();g.moveTo(X0,CRTA);g.lineTo(W-X0,CRTA);g.stroke();g.setLineDash([]);g.globalAlpha=1;
    g.fillStyle=B.crta;[X0-1,W-X0+1].forEach(function(xx,j){g.beginPath();g.moveTo(xx,CRTA-5);g.lineTo(xx+(j?-7:7),CRTA);g.lineTo(xx,CRTA+5);g.closePath();g.fill();});
    // обала на којој стоје ликови и Црвена линија испод ње
    gr=g.createLinearGradient(0,H-24,0,H);gr.addColorStop(0,'#e4505f');gr.addColorStop(1,'#b42a40');g.fillStyle=gr;g.fillRect(0,H-24,W,24);
    g.strokeStyle='rgba(255,200,200,.35)';g.lineWidth=1.4;g.lineCap='round';
    for(i=0;i<9;i++){x=sl()*W;y=H-19+sl()*15;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+7,y-2.5,x+14,y);g.stroke();}
    g.fillStyle=B.tamno?'#3a4086':'#e9c3b4';g.fillRect(0,H-31,W,7);g.fillStyle=B.tamno?'#565daa':'#fbe6da';g.fillRect(0,H-31,W,2);
    g.fillStyle='#7d1428';g.fillRect(0,H-24.6,W,1.6);
    pozadina=p;
  }
  function crtajIspod(g){ // оно што је иза грозда: метлице, ветар и светло фењера
    var d=N.d,t=N.t,y,i,a,x,gr;
    if(d.metlari){ // Метлари: метлице на зидовима машу као талас који иде навише
      g.fillStyle='rgba(215,190,110,.3)';g.fillRect(X0-3,Y0,5,H-Y0-31);g.fillRect(W-X0-2,Y0,5,H-Y0-31);
      g.strokeStyle='#a8663e';g.lineWidth=1.4;g.lineCap='round';g.beginPath();
      for(y=Y0+6;y<H-36;y+=8){a=Math.sin(t*5+y*.09)*3.2;g.moveTo(X0-2,y);g.lineTo(X0+6,y-3.5+a);g.moveTo(W-X0+2,y);g.lineTo(W-X0-6,y-3.5+a);}
      g.stroke();
    }
    if(N.vet){ // цртице ваздуха које лете на страну на коју ваздух заноси
      a=Math.abs(N.vet.a)/N.vet.jacina;
      if(a>.02){g.lineCap='round';g.beginPath();
        for(i=0;i<12;i++){x=((i*83+N.vet.p)%(W+60)+W+60)%(W+60)-30;y=Y0+26+(i*61)%(H-Y0-120);g.moveTo(x,y);g.lineTo(x+(N.vet.a>0?1:-1)*(16+i%3*7),y);}
        g.strokeStyle='rgba(150,70,30,'+(.3*a)+')';g.lineWidth=4;g.stroke();g.strokeStyle='rgba(255,255,255,'+(.95*a)+')';g.lineWidth=2.2;g.stroke();}
    }
    if(d.mrak){ // фењер
      gr=g.createRadialGradient(N.svetlo[0],N.svetlo[1],4,N.svetlo[0],N.svetlo[1],d.mrak.r+12);
      gr.addColorStop(0,'rgba(255,236,170,.5)');gr.addColorStop(.7,'rgba(255,236,170,.2)');gr.addColorStop(1,'rgba(255,236,170,0)');
      g.fillStyle=gr;krug2(g,N.svetlo[0],N.svetlo[1],d.mrak.r+12);g.fill();
    }
    if(N.kor&&N.kor.sija>0){g.fillStyle='rgba(255,214,90,'+(N.kor.sija*.28)+')';g.fillRect(X0,Y0,W-2*X0,CRTA-Y0);}
  }
  function crtajGrozd(g){
    var t=N.t,mr=N.d.mrak,sx=N.svetlo[0],sy=N.svetlo[1],blizu=N.zv.ceka<=2;
    svaMesta(function(o,r,k){
      if(!o)return;
      var x=xC(r,k),y=yC(r),s=1,a,w;
      if(o.sk>0)s=1+Math.sin(o.sk*Math.PI)*.13;               // тек је слетео: на трен се рашири
      if(o.budan>0)y-=Math.sin(o.budan*Math.PI)*7;            // пробудио се: поскочи
      if(o.v==='u')x+=Math.sin(t*3+o.f)*.8;
      if(mr&&o.v==='m'){ // у мраку је мехурић сив; боја му се види само у светлу фењера
        a=stegni((mr.r-Math.hypot(x-sx,y-sy))/24,0,1);w=SP*s;
        if(a<1)g.drawImage(sSiv(o.b),x-w/2,y-w/2,w,w);
        if(a>0)crtajMeh(g,o,x,y,s,a);
      }else crtajMeh(g,o,x,y,s);
      if(o.spava){g.fillStyle='rgba(74,81,128,'+(.35+.3*Math.sin(t*2+r+k))+')';g.font='800 9px '+FONT;g.textAlign='center';g.fillText('z',x+10,y-9-((t*5+r*3+k*5)%6));}
      if(o.zv)zvezdica(g,x+8.5,y-9,t+r,blizu);
    });
  }
  function crtajEfekte(g){ // пуцање, падање, прашина коју Метлари носе и Гутач који гута
    var t=N.t,i,p,u,j,a,m,s;
    for(i=0;i<N.pad.length;i++){
      p=N.pad[i];
      if(p.t<0){crtajMeh(g,p.o,p.x,p.y,1);continue;}
      if(p.nestaje){u=stegni(p.t/.45,0,1);s=1-glatko(u);crtajMeh(g,p.o,p.ka?p.x+(p.ka[0]-p.x)*glatko(u):p.x,p.ka?p.y+(p.ka[1]-p.y)*glatko(u):p.y,s,1-u*.5);continue;}
      crtajMeh(g,p.o,p.x,p.y,1,p.duva?1-p.t/.7:1);
    }
    for(i=0;i<N.puc.length;i++){
      p=N.puc[i];m=MEH[p.b];
      if(p.t<0){crtajMeh(g,{v:'m',b:p.b},p.x,p.y,1);continue;}
      u=p.t/.32;
      g.globalAlpha=1-u;g.strokeStyle=m.b[1];g.lineWidth=3*(1-u)+.6;krug2(g,p.x,p.y,R*(.75+u*.75));g.stroke();
      g.fillStyle=m.b[0];for(j=0;j<7;j++){a=j*.9+p.x;krug2(g,p.x+Math.cos(a)*R*(.5+u*1.25),p.y+Math.sin(a)*R*(.5+u*1.25),2.6*(1-u)+.4);g.fill();}
      g.globalAlpha=1;
    }
    for(i=0;i<N.metle.length;i++){p=N.metle[i];g.save();g.translate(p.x,p.y);g.rotate(p.f+p.t*7);s=p.t<.4?1-p.t*.9:.64;g.drawImage(sPrah(),-SP*s/2,-SP*s/2,SP*s,SP*s);g.restore();}
    if(N.gutA){p=N.gutA;u=p.t/.75;s=u<.25?1+u*2.4:u<.6?1.6-(u-.25)*.9:1.285*(1-(u-.6)/.4);crtajMeh(g,{v:'g'},p.x,p.y-(u>.6?(u-.6)*40:0),s,u>.6?1-(u-.6)/.4:1);}
  }
  function crtajUpozorenje(g){ // кад је грозд близу црте, црта трепери
    var blizu=false,r,k;
    for(r=MAXR-2;r<REDOVA&&!blizu;r++)for(k=0;k<N.m[r].length;k++)if(N.m[r][k]){blizu=true;break;}
    if(!blizu)return;
    g.strokeStyle='rgba(220,40,70,'+(.45+.4*Math.sin(N.t*7))+')';g.lineWidth=3;g.beginPath();g.moveTo(X0,CRTA);g.lineTo(W-X0,CRTA);g.stroke();
  }
  function tackaPuta(t,i){var a=Math.floor(i),b=Math.min(t.length-1,a+1),f=i-a;return[t[a][0]+(t[b][0]-t[a][0])*f,t[a][1]+(t[b][1]-t[a][1])*f];}
  function crtajPut(g,p,ogl,tamno){ // испрекидана путања и обрис места на које ће мехурић слетети
    var t=p.t,i,q,n=t.length-1,x,y,o=N.sad,m;
    g.fillStyle=tamno?'rgba(255,244,200,.95)':'#fff';g.strokeStyle='rgba(23,28,68,.55)';g.lineWidth=1;
    for(i=7+(N.t*10)%5;i<n-4;i+=5){q=tackaPuta(t,i);krug2(g,ogl?W-q[0]:q[0],q[1],2.5);g.fill();g.stroke();}
    if(!p.cilj)return;
    x=xC(p.cilj.r,ogl?N.m[p.cilj.r].length-1-p.cilj.k:p.cilj.k);y=yC(p.cilj.r);
    crtajMeh(g,o,x,y,1,.42);
    m=o.v==='g'?'#7f88bd':MEH[o.b].b[2];
    g.strokeStyle=tamno?'#fff':m;g.lineWidth=1.8;g.setLineDash([5,4]);g.lineDashOffset=-N.t*14;krug2(g,x,y,R-.5);g.stroke();
    if(o.v==='g'){g.globalAlpha=.6;krug2(g,x,y,D*1.75-R*.4);g.stroke();g.globalAlpha=1;} // докле Гутач дохвата
    g.setLineDash([]);g.lineDashOffset=0;
  }
  function crtajNisan(g){
    var p,x,y,u,o=N.sad,tamno=!!BOJE[N.d.boje].tamno;
    N.put=null;
    if(faza!=='igra'||N.stanje!=='igra'||!o)return;
    if(N.mig&&!N.pokaz){ // миг: место на које вреди гађати
      x=xC(N.mig.r,N.mig.k);y=yC(N.mig.r);u=(N.t*1.3)%1;
      g.strokeStyle='rgba(255,196,40,'+(1-u)+')';g.lineWidth=3;krug2(g,x,y,R*(.6+u*.9));g.stroke();
      g.strokeStyle=tamno?'#fff':NOC;g.lineWidth=1.6;g.setLineDash([3,4]);krug2(g,x,y,R-1);g.stroke();g.setLineDash([]);
    }
    if(!(N.nisan.vidi||tast||N.pokaz)||N.nisan.otkaz){ // без нишана се види само кратак почетак путање
      if(!N.nisan.otkaz){p=N.nisan.ugao;g.fillStyle=tamno?'rgba(255,244,200,.7)':'rgba(255,255,255,.8)';g.strokeStyle='rgba(23,28,68,.4)';g.lineWidth=1;
        for(u=1;u<4;u++){krug2(g,mehX()+Math.cos(p)*(R+u*13),mehY()-Math.sin(p)*(R+u*13),2.2);g.fill();g.stroke();
          if(N.d.ogledalo){krug2(g,W-mehX()-Math.cos(p)*(R+u*13),mehY()-Math.sin(p)*(R+u*13),2.2);g.fill();g.stroke();}}}
      return;
    }
    p=N.put=putanjaNisana();
    crtajPut(g,p,false,tamno);if(N.d.ogledalo)crtajPut(g,p,true,tamno);
    if(p.cilj&&!N.let)N.svetlo=[xC(p.cilj.r,p.cilj.k),yC(p.cilj.r)];
    if(N.pokaz&&p.cilj){ // пре првог мехурића: рука показује где да се додирне
      x=xC(p.cilj.r,p.cilj.k)+7;y=yC(p.cilj.r)+12+Math.abs(Math.sin(N.t*3.2))*7;
      g.fillStyle='#fff';g.strokeStyle=NOC;g.lineWidth=1.8;g.lineJoin='round';
      zaobljen(g,x-4.5,y,9,20,4.5);g.fill();g.stroke();zaobljen(g,x-9,y+13,20,15,6);g.fill();g.stroke();
      g.fillStyle='#fff';g.fillRect(x-3.4,y+10,6.8,8);
    }
  }
  function crtajNapravu(g,x,y,ugao){ // мех на постољу: окреће се за нишаном, а кад дуне, скупи се
    var st=N.likPoza==='mase'&&N.likT>0?Math.sin(stegni(N.likT/.35,0,1)*Math.PI):0,d=13-st*5;
    g.strokeStyle=NOC;g.lineWidth=3.2;g.lineCap='round';g.beginPath();g.moveTo(x-12,H-31);g.lineTo(x,y+6);g.lineTo(x+12,H-31);g.stroke();
    g.save();g.translate(x,y);g.rotate(Math.PI/2-ugao);
    g.lineJoin='round';g.strokeStyle='#5e3a14';g.lineWidth=1.4;
    g.beginPath();g.moveTo(-6,R-3);g.lineTo(6,R-3);g.lineTo(12,R-3+d);g.lineTo(-12,R-3+d);g.closePath();g.fillStyle='#f1d9b4';g.fill();g.stroke();
    g.lineWidth=1;g.beginPath();g.moveTo(-7.5,R-3+d*.34);g.lineTo(7.5,R-3+d*.34);g.moveTo(-10,R-3+d*.68);g.lineTo(10,R-3+d*.68);g.stroke();
    g.lineWidth=1.4;zaobljen(g,-13,R-4+d,26,4.6,2);g.fillStyle='#c98f4e';g.fill();g.stroke();
    g.lineWidth=2.4;g.beginPath();g.moveTo(0,R+.6+d);g.lineTo(0,R+4.5+d);g.stroke();
    g.strokeStyle='#5e3a14';g.lineWidth=3.4;g.beginPath();g.arc(0,0,R+1.2,.14*Math.PI,.86*Math.PI);g.stroke();
    g.strokeStyle='#c98f4e';g.lineWidth=1.5;g.beginPath();g.arc(0,0,R+1.2,.16*Math.PI,.84*Math.PI);g.stroke();
    g.restore();
  }
  function crtajObalu(g){for(var i=0;i<N.zrnca.length;i++)zrnce(g,N.zrnca[i],N.t);}
  function crtajMehove(g){ // мех, мехурић на њему и понуда (други лик носи следећи мехурић на глави)
    var d=N.d,t=N.t,mx=mehX(),my=mehY(),sx=sledX(),sy=sledY(),a=N.nisan.ugao,o=N.sad,s=N.sled,u,x,y,i,m,izabr,ima,kraj=N.stanje==='gotovo';
    crtajNapravu(g,mx,my,a);if(d.ogledalo)crtajNapravu(g,W-mx,my,Math.PI-a);
    if(d.zvonca)for(ima=prisutne(),i=0;i<3;i++){ // три звонца Чепића: изабрано је веће и њише се кад зазвони, а оно чије боје више нема је бледо
      m=MEH[N.paleta[i]];izabr=N.paleta[i]===N.zvBoja;x=zvX(i);y=zvY();
      g.save();if(ima.length&&ima.indexOf(N.paleta[i])<0)g.globalAlpha=.3;g.translate(x,y-17);g.rotate(N.zvKoje===i?Math.sin(N.zvT*16)*.32*N.zvT:0);g.translate(0,17);
      if(izabr){g.fillStyle='rgba(255,255,255,.85)';krug2(g,0,1,21.5);g.fill();g.strokeStyle=NOC;g.lineWidth=2;g.stroke();}
      g.strokeStyle=m.b[2];g.lineWidth=1.6;g.lineJoin='round';g.fillStyle=m.b[1];
      g.beginPath();g.moveTo(-13,10);g.quadraticCurveTo(-9.5,7,-9.5,-2);g.quadraticCurveTo(-9.5,-13,0,-13);g.quadraticCurveTo(9.5,-13,9.5,-2);g.quadraticCurveTo(9.5,7,13,10);g.closePath();g.fill();g.stroke();
      g.fillStyle=m.b[0];elipsa(g,-3.6,-5.5,2.4,4.6,.3);g.fill();
      g.fillStyle=m.b[2];krug2(g,0,12.6,3);g.fill();krug2(g,0,-14.6,2.2);g.fill();
      g.fillStyle='#fff';g.strokeStyle=m.b[2];g.lineWidth=.9;g.save();g.translate(0,0);znak(g,m.znak,4.6);g.fill();g.stroke();g.restore();
      g.restore();
      if(tast){g.fillStyle=NOC;g.font='800 10px '+FONT;g.textAlign='center';g.fillText(i+1,x,y+27);}
    }
    if(kraj)return;
    if(s||N.cik){ // следећи мехурић
      u=N.zam;x=sx+(mx-sx)*u;y=sy+(my-sy)*u-Math.sin(u*Math.PI)*16;
      if(d.ogledalo){g.fillStyle=NOC;zaobljen(g,sx-13,H-40,26,9,3);g.fill();g.fillStyle='#c98f4e';zaobljen(g,sx-11,H-38.5,22,6,2);g.fill();}
      if(s)crtajMeh(g,s,x,y,.8*(1-(s.nov||0)*.6));
      else crtajMeh(g,{v:'m',b:N.cik.sled},x,y,.8,.9);
      if(s&&!N.let&&N.zam<=0){ // две стрелице: мехурићи могу да замене места
        x=d.ogledalo?sx+24:(mx+sx)/2+2;y=d.ogledalo?sy+4:my-8;u=Math.sin(t*2.4)*.12;
        g.save();g.translate(x,y);g.rotate(u);g.strokeStyle=NOC;g.lineWidth=1.7;g.lineCap='round';g.lineJoin='round';
        g.beginPath();g.arc(0,0,6,-.25*Math.PI,.7*Math.PI);g.stroke();g.beginPath();g.arc(0,0,6,.75*Math.PI,1.7*Math.PI);g.stroke();
        g.fillStyle=NOC;g.beginPath();g.moveTo(-6.6,3.4);g.lineTo(-1.6,5);g.lineTo(-5.4,8.6);g.closePath();g.fill();g.beginPath();g.moveTo(6.6,-3.4);g.lineTo(1.6,-5);g.lineTo(5.4,-8.6);g.closePath();g.fill();
        g.restore();
      }
    }
    if(o){ // мехурић на меху
      u=Math.max(N.zam,N.dosao);x=mx+(sx-mx)*u;y=my+(sy-my)*u-Math.sin(u*Math.PI)*16;i=(1-(o.nov||0)*.5)*(1-u*.2);
      crtajMeh(g,o,x,y,i);if(d.ogledalo)crtajMeh(g,o,W-x,y,i);
      if(N.cik&&N.stanje==='igra'&&!N.let){ // колико још до следеће боје
        g.strokeStyle=NOC;g.lineWidth=2.6;g.lineCap='round';g.beginPath();g.arc(mx,my,R+5.5,-Math.PI/2,-Math.PI/2+Math.PI*2*(1-N.cik.t/N.cik.T));g.stroke();
      }
    }
  }
  function lik(g,ko,x,y,o){g.save();g.translate(x,y);g.scale(LIK_K,LIK_K);Igre.lik(g,ko,0,0,o);g.restore();}
  function crtajLikove(g){
    if(!Igre.lik)return;
    var d=N.d,ja=P.lik,drugi=ja==='plavka'?'mracko':'plavka',t=N.t,y=H-31,poza=N.likT>0?N.likPoza:'stoji',kraj=N.stanje==='gotovo',u,x1,x2,p;
    if(d.ogledalo){ // гађају обоје; на крају приђу једно другом и загрле се
      x1=mehX()-42;x2=W-x1;p=poza;
      if(kraj){u=glatko(N.st/1.4);x1+=(W/2-10-x1)*u;x2+=(W/2+10-x2)*u;p=u<1?'hoda':'grli';}
      lik(g,ja,x1,y,{smer:1,poza:p,hod:t*2.2});lik(g,drugi,x2,y,{smer:-1,poza:p,hod:t*2.2+.5});
      if(kraj&&N.st>1.5){g.fillStyle='#e8455e';g.strokeStyle='#8f1730';g.lineWidth=1.2;u=N.st-1.5;srce(g,W/2,y-64-u*14,5+Math.min(3,u*5));g.globalAlpha=stegni(1.4-u,0,1);g.fill();g.stroke();g.globalAlpha=1;}
      return;
    }
    lik(g,ja,mehX()-48,y,{smer:1,poza:poza,hod:t*1.6});
    if(!d.zvonca)lik(g,drugi,sledX(),y,{smer:-1,poza:kraj?'slavi':(N.sled||N.cik)?'nosi':'stoji',hod:t*1.6});
  }
  function crtajLet(g){ // мехурић који лети
    var L=N.let,q;if(!L)return;
    q=tackaPuta(L.put.t,Math.min(L.i,L.put.t.length-1));
    crtajMeh(g,L.b,q[0],q[1],1);if(N.d.ogledalo)crtajMeh(g,L.b,W-q[0],q[1],1);
    N.svetlo=[q[0],q[1]];
  }
  function crtajSitno(g){ // куглице кисеоника, прскање и натписи
    var i,p,a;
    for(i=0;i<N.kug.length;i++){p=N.kug[i];if(p.t<0)continue;krug2(g,p.x,p.y,3.6);g.fillStyle='#d6f1ff';g.strokeStyle='#3b6c93';g.lineWidth=1.1;g.fill();g.stroke();g.fillStyle='#fff';krug2(g,p.x-1,p.y-1.1,1.1);g.fill();}
    for(i=0;i<N.cestice.length;i++){p=N.cestice[i];g.globalAlpha=stegni(1-p.t/p.T,0,1);g.fillStyle=p.boja;krug2(g,p.x,p.y,p.r);g.fill();}
    g.globalAlpha=1;g.textAlign='center';g.textBaseline='alphabetic';g.lineJoin='round';
    for(i=0;i<N.natpisi.length;i++){p=N.natpisi[i];a=stegni((p.T-p.t)/.3,0,1);g.globalAlpha=a;g.font='800 '+(p.T>1.2?17:14.5)+'px '+FONT;
      g.strokeStyle=NOC;g.lineWidth=3.4;g.strokeText(p.tekst,p.x,p.y-p.t*22);g.fillStyle=p.boja||'#fff';g.fillText(p.tekst,p.x,p.y-p.t*22);}
    g.globalAlpha=1;
  }
  function pilula(g,x,w){g.fillStyle=NOC;zaobljen(g,x,8,w+4,24,7);g.fill();g.fillStyle='#fff8e6';zaobljen(g,x+2,10,w,20,5.5);g.fill();}
  function tackice(g,x,n,pune,boja){for(var i=0;i<n;i++){g.fillStyle=i<pune?boja:'rgba(23,28,68,.2)';krug2(g,x+i*9,20,3.2);g.fill();}}
  function sunce(g,x,y,r){g.fillStyle='#ffcc33';g.strokeStyle='#9a6200';g.lineWidth=1.2;krug2(g,x,y,r);g.fill();g.stroke();}
  var ZV_X=0;
  function crtajBrojace(g){
    var d=N.d,t=N.t,x=8,i,w,tekst,u;
    g.textAlign='left';g.textBaseline='alphabetic';g.font='800 12.5px '+FONT;
    tekst=''+obojenih();w=27+g.measureText(tekst).width;pilula(g,x,w); // колико је мехурића остало
    g.drawImage(sMeh(N.paleta[0]),x+4,11,18,18);g.fillStyle=NOC;g.fillText(tekst,x+24,24.6);x+=w+10;
    pilula(g,x,50);ZV_X=x+13;
    for(i=0;i<3;i++){g.globalAlpha=i<N.zv.uzeto?1:.25;g.fillStyle=i<N.zv.uzeto?'#ffcc33':'#8a8fb0';g.strokeStyle=i<N.zv.uzeto?'#9a6200':'#4d5270';g.lineWidth=1.1;g.lineJoin='round';zvezda(g,x+13+i*14.5,20,6.2,0);g.fill();g.stroke();}
    g.globalAlpha=1;x+=60;
    if(N.bub&&N.bub.ostalo>0){i=N.bub.na;pilula(g,x,30+i*9); // Бубањ: колико је промашаја до новог реда
      u=1+N.bub.udar*.25;g.save();g.translate(x+13,20.5);g.scale(u,u);g.fillStyle='#c8503c';g.strokeStyle=NOC;g.lineWidth=1.2;zaobljen(g,-7,-4.5,14,10,2.5);g.fill();g.stroke();g.fillStyle='#fff3d6';elipsa(g,0,-4.5,7,2.6);g.fill();g.stroke();g.restore();
      tackice(g,x+29,i,N.bub.za,'#c8283c');}
    else if(N.gut&&koliko('u')){i=d.gutac.na;pilula(g,x,32+i*9); // за колико мехурића стиже Гутач
      g.drawImage(sGutac(),x+3,10,20,20);tackice(g,x+31,i,i-N.gut.za,'#5a64b0');}
    else if(N.kor&&koliko('m')&&imaSpavaca()){i=d.budi.na;pilula(g,x,30+i*9); // за колико мехурића Кортизол буди
      sunce(g,x+13,20,5.6+N.kor.sija*2);tackice(g,x+29,i,i-N.kor.za,'#e8a200');}
    else if(N.vet){pilula(g,x,44);u=N.vet.a/N.vet.jacina; // на коју страну ваздух заноси
      g.strokeStyle=NOC;g.lineWidth=2.2;g.lineCap='round';g.lineJoin='round';g.globalAlpha=.25+.75*Math.abs(u);
      g.beginPath();g.moveTo(x+24-u*14,20);g.lineTo(x+24+u*14,20);if(Math.abs(u)>.1){g.moveTo(x+24+u*14-(u>0?5:-5),15.5);g.lineTo(x+24+u*14,20);g.lineTo(x+24+u*14-(u>0?5:-5),24.5);}g.stroke();g.globalAlpha=1;}
    else if(d.sat){tekst=''+Math.max(0,N.sat);w=28+g.measureText(tekst).width;pilula(g,x,w); // колико још мехурића до мрака
      if(N.noc){g.fillStyle='#e9ecff';g.strokeStyle='#4d5270';g.lineWidth=1.2;krug2(g,x+13,20,5.6);g.fill();g.stroke();g.fillStyle='#fff8e6';krug2(g,x+15.6,18.4,4.4);g.fill();}else sunce(g,x+13,20,5.6);
      g.fillStyle=N.sat<=5&&Math.floor(t*4)%2?'#c8283c':NOC;g.fillText(tekst,x+23,24.6);}
    nalepnica(g,slike[d.zitelj],W-24,20,11.5);
    for(i=0;i<N.zv.lete.length;i++){ // звездица која је узета лети на своје место
      var p=N.zv.lete[i];if(p.t<0)continue;u=glatko(p.t/.7);
      g.fillStyle='#ffcc33';g.strokeStyle='#9a6200';g.lineWidth=1.2;g.lineJoin='round';zvezda(g,p.x+(ZV_X+p.i*14.5-p.x)*u,p.y+(20-p.y)*u,10-3.8*u,u*3);g.fill();g.stroke();}
  }
  function imaSpavaca(){var n=0;svaMesta(function(o){if(o&&o.spava)n++;});return n>0;}
  function crtaj(){
    if(!N)return;
    var g=c,tr;
    if(!pozadina||pozadina.width!==platno.width||pozadina.height!==platno.height)crtajPozadinu();
    g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.drawImage(pozadina,0,0);
    g.setTransform(raz,0,0,raz,0,0);
    if(N.trese>0){tr=N.trese/.45;g.translate(Math.sin(N.t*70)*2.4*tr,Math.cos(N.t*55)*1.6*tr);}
    crtajIspod(g);
    crtajGrozd(g);
    crtajEfekte(g);
    crtajUpozorenje(g);
    crtajNisan(g);
    crtajObalu(g);
    crtajMehove(g);
    crtajLikove(g);
    crtajLet(g);
    if(N.d.sat){tr=N.noc?.42:.24*(1-stegni(N.sat/N.d.sat.hitaca,0,1));if(tr>.01){g.fillStyle=N.noc?'rgba(22,26,84,'+tr+')':'rgba(70,40,120,'+tr+')';g.fillRect(0,Y0-3,W,H);}} // што је сунце ниже, дворана је тамнија
    crtajSitno(g);
    g.setTransform(raz,0,0,raz,0,0);
    crtajBrojace(g);
  }

  /* ---------- петља ---------- */
  // Следећа слика се тражи у finally: ако корак или цртеж баце грешку, игра не стане заувек.
  // Тражи се само једна по једна (ceka): кад се игра заустави па одмах настави, не сме да остане две петље које цртају исто.
  var radi=false,proslo=0,ost=0,ceka=0;
  function okvir(t){
    ceka=0;
    if(!radi)return;
    if(prikaz.hidden||document.hidden){radi=false;pauza();return;}
    try{
      ost=Math.min(.1,ost+stegni((t-proslo)/1000,0,.05));proslo=t;
      while(ost>=KORAK&&radi){korak(KORAK);ost-=KORAK;}
      crtaj();
    }finally{if(radi&&!ceka)ceka=requestAnimationFrame(okvir);}
  }
  function pokreni(){if(radi)return;radi=true;proslo=performance.now();ost=0;if(!ceka)ceka=requestAnimationFrame(okvir);}

  function crtajStanje(){
    if(faza==='meni'){stanjeEl.innerHTML='<h1>Мехурићи у Меховима</h1>';return;}
    var s='';for(var i=0;i<SRCA;i++)s+='<i'+(i<srca?'':' class="nema"')+'></i>';
    stanjeEl.innerHTML='<button type="button" class="u-stani" aria-label="Пауза"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8.5 5.5v13M15.5 5.5v13"/></svg></button><span>Ниво <b>'+(nivo+1)+'</b></span><span class="u-srca" role="img" aria-label="Срца: '+srca+'">'+s+'</span><span>Поени: <b class="b-poeni">'+poeni+'</b></span>';
  }
  function crtajPoene(){var b=stanjeEl.querySelector('.b-poeni');if(b)b.textContent=poeni;}

  /* ---------- табле ---------- */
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
    // Изнад сличица стоји питање, а сличице поскоче кад се табла појави: избор лика мора да се примети.
    tabla('<h2>Мехурићи у Меховима</h2><p class="u-opis">Нишани и споји три мехурића исте боје. Кад пукну, пусте куглице кисеоника, које зрнца понесу у град.</p>'+
      '<div class="b-izbor"><span class="b-ko" id="b-ko">Ко гађа мехуриће?</span><div class="u-likovi" role="group" aria-labelledby="b-ko">'+['plavka','mracko'].map(function(k){
        return '<button type="button" data-lik="'+k+'" aria-pressed="'+(P.lik===k)+'"><img src="'+likSlika(k)+'" alt="" width="240" height="240"><b>'+LIK[k].ime+'</b></button>';}).join('')+'</div></div>'+
      '<div class="u-nivoi" role="group" aria-label="Од ког нивоа?" style="--kol6:6;--kol4:6">'+NIVOI.map(function(d,i){
        return '<button type="button" data-nivo="'+i+'" aria-pressed="'+(i===odNivoa)+'"'+(P.zv[d.id]?' class="presao sve"':P.pr[d.id]?' class="presao"':'')+' aria-label="Ниво '+(i+1)+', '+esc(d.ime)+(P.zv[d.id]?', пређен са свим звездицама':P.pr[d.id]?', пређен':'')+'">'+(i+1)+'</button>';}).join('')+'</div>'+
      '<p class="t-sitno" id="b-odakle">'+odakle()+'</p>'+
      '<p class="t-sitno u-komande">'+(dodir?'Превуци прст куда да мехурић полети, па пусти.':'Нишани мишем и кликни. Може и стрелицама и размаком.')+(P.naj?' Најбоље до сада: <b>'+P.naj+'</b>.':'')+'</p>'+
      '<div class="t-dugmad"><button type="button" class="dugme dugme-glavno" data-sta="nova">Крени</button></div>','meni');
  }
  function odakle(){var d=NIVOI[odNivoa];return 'Ниво '+(odNivoa+1)+': <b>'+esc(d.ime)+'</b> ('+esc(d.telo)+')';}
  function zameniTekst(r){ // упутства у уводу зависе од тога чиме се игра
    return r.replace('%K',dodir?'Превуци прст куда да мехурић полети, па пусти.':'Нишани мишем и кликни. Може и стрелицама и размаком.')
      .replace('%Z',dodir?'Додирни мехурић који чека и он ће заменити место са оним на меху.':'Кликни на мехурић који чека, или притисни X, и он ће заменити место са оним на меху.')
      .replace('%B',dodir?'Додирни звонце, па гађај.':'Кликни на звонце или притисни 1, 2 или 3, па гађај.');
  }
  function uvod(){
    faza='uvod';ucitaj(nivo);srca=SRCA;poeniNaPocetku=poeni;crtajStanje();crtaj();pokreni();
    tabla('<p class="u-nivo">Ниво '+(nivo+1)+(krug>1?' · круг '+krug:'')+'</p><h2>'+esc(N.d.ime)+' <small>('+esc(N.d.telo)+')</small></h2>'+
      '<p class="u-redovi">'+N.d.uvod.map(function(r){return '<span class="u-red">'+esc(zameniTekst(r))+'</span>';}).join(' ')+'</p>'+
      '<p class="t-sitno u-preskoci">'+(dodir?'Додир: прескочи':'Размак: прескочи')+'</p>'+
      '<div class="t-dugmad"><button type="button" class="dugme dugme-glavno" data-sta="igraj">Крени</button></div>','uvod');
  }
  function igraj(){
    clearTimeout(redSat);ploca.hidden=true;faza='igra';N.odIgre=0;crtajStanje();
    if(N.pokaz){var p=najbolji();if(p)N.nisan.ugao=p.ugao;}
    pokreni();
  }
  function pauza(){
    if(faza!=='igra')return;
    radi=false;faza='pauza';N.drzi={};prst=null;N.bafer=0;if(dodir)N.nisan.vidi=false;crtaj();
    tabla('<h2>Пауза</h2>'+(dodir?'':'<p class="t-sitno">Тастатура: стрелице лево и десно нишане, размак гађа, а X мења мехурић.</p>')+
      '<div class="t-dugmad"><button type="button" class="dugme dugme-glavno" data-sta="nastavi">Настави</button><button type="button" class="dugme" data-sta="meni">Избор нивоа</button></div>','pauza');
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
      '<div class="u-redovi"><div class="u-red"><p class="u-nivo">'+esc(d.kraj)+'</p>'+
      (z?'<h2>'+esc(z.ime)+'</h2><p>'+esc(z.sta)+'</p>'+(nov?'<p class="t-nov">Ново у албуму</p>':''):'')+'</div>'+
      '<p class="t-sitno u-red">Звездице: '+zv+' од 3'+(sve?' (све!)':'')+' · Награда: '+bonus+'</p></div>'+
      '<div class="t-dugmad"><button type="button" class="dugme dugme-glavno" data-sta="dalje">'+(poslednji?'Даље':'Следећи ниво')+'</button></div>','vrh');
  }
  function dalje(){
    if(nivo<NIVOI.length-1){nivo++;uvod();return;}
    faza='kraj';
    var bili={};
    tabla('<h2>Сви мехурићи су пукли!</h2><div class="u-svi">'+NIVOI.map(function(d){var z=Igre.zitelj(d.zitelj);if(!z||bili[z.ime])return '';bili[z.ime]=1;return '<img src="'+Igre.slika(z.br)+'" alt="'+esc(z.ime)+'" title="'+esc(z.ime)+'" width="96" height="96">';}).join('')+'</div><div class="u-redovi"><p class="u-red">Поени: <b>'+poeni+'</b>.'+(poeni>=P.naj?' То ти је најбоље до сада!':' Најбоље до сада: '+P.naj+'.')+'</p>'+
      '<p class="t-sitno u-red">У следећем кругу грозд је дебљи.</p></div>'+
      '<div class="t-dugmad"><button type="button" class="dugme dugme-glavno" data-sta="krug">Још један круг</button><button type="button" class="dugme" data-sta="meni">Избор нивоа</button></div>','kraj');
  }
  function krajIgre(){
    faza='kraj';rekord();
    tabla('<h2>'+LIK[P.lik].ostao+' без срца</h2><p>Поени: <b>'+poeni+'</b>. Најбоље до сада: '+P.naj+'.</p>'+
      '<div class="t-dugmad"><button type="button" class="dugme dugme-glavno" data-sta="opet">Пробај поново</button><button type="button" class="dugme" data-sta="meni">Избор нивоа</button></div>','kraj');
  }
  ploca.addEventListener('click',function(e){
    var b=e.target.closest('button');
    if(!b){if(performance.now()-tablaOd<400)return; // прст који је још на пољу не сме да прескочи таблу која се тек појавила
      if(redoviTeku())redoviSvi();else napred();return;}
    if(b.dataset.lik){P.lik=b.dataset.lik;Igre.sacuvaj();ploca.querySelectorAll('[data-lik]').forEach(function(x){x.setAttribute('aria-pressed',x===b);});crtaj();return;}
    if(b.dataset.nivo){odNivoa=+b.dataset.nivo;ploca.querySelectorAll('[data-nivo]').forEach(function(x){x.setAttribute('aria-pressed',x===b);});
      nivo=odNivoa;ucitaj(nivo);crtaj();ploca.querySelector('#b-odakle').innerHTML=odakle();return;}
    var sta=b.dataset.sta;
    if(e.detail===0&&performance.now()-redTaster<600)return; // размак је већ обрађен на тастатури, па не сме да „кликне” и дугме
    if(sta==='nova'){nivo=odNivoa;krug=1;poeni=0;uvod();}
    else if(sta==='igraj')igraj();
    else if(sta==='nastavi'){ploca.hidden=true;faza='igra';N.odIgre=0;crtajStanje();pokreni();}
    else if(sta==='meni'){odNivoa=(faza==='kraj'&&srca>0)?0:nivo;meni();}
    else if(sta==='dalje')dalje();
    else if(sta==='krug'){krug++;nivo=0;uvod();}
    else if(sta==='opet'){poeni=poeniNaPocetku;uvod();}
  });
  stanjeEl.addEventListener('pointerdown',function(e){if(e.target.closest('.u-stani')){e.preventDefault();pauza();}});
  stanjeEl.addEventListener('click',function(e){if(e.target.closest('.u-stani'))pauza();});

  /* ---------- команде: прст, миш и тастатура ---------- */
  // Прст: додирни и превлачи, путања показује куда ће мехурић; кад се прст подигне, мехурић полети. Пуштање испод меха је одустајање.
  // Миш: нишан прати показивач, клик гађа, десни клик мења мехурић. Додир или клик на мехурић који чека мења га са оним на меху.
  // Тастатура: стрелице лево и десно (или A и D) нишане, размак, Ентер или стрелица горе гађају, X или стрелица доле мењају мехурић, 1–3 бирају звонце.
  var prst=null;
  function uLogicke(e){var r=platno.getBoundingClientRect();return[(e.clientX-r.left)/r.width*W,(e.clientY-r.top)/r.height*H];}
  function naSledecem(x,y){ // да ли је додир на мехурићу који чека (или на лику који га носи)
    if(!N.sled||N.d.zvonca||N.cik)return false;
    var sx=sledX(),sy=sledY();
    return Math.hypot(x-sx,y-sy)<27||(!N.d.ogledalo&&Math.abs(x-sx)<22&&y>sy&&y<H-24);
  }
  function naZvoncu(x,y){
    if(!N.d.zvonca)return -1;
    for(var i=0;i<3;i++)if(Math.hypot(x-zvX(i),y-zvY())<22)return i;
    return -1;
  }
  function nisaniKa(x,y){ // нишан иде од меха ка месту (x,y); у нивоу са два меха, од оног са те стране
    var cx=mehX(),cy=mehY(),a;
    if(N.d.ogledalo&&x>W/2){a=Math.atan2(cy-y,x-(W-cx));if(a<0)a=x>W-cx?UGAO_MIN:Math.PI-UGAO_MIN;a=Math.PI-a;}
    else{a=Math.atan2(cy-y,x-cx);if(a<0)a=x>cx?UGAO_MIN:Math.PI-UGAO_MIN;}
    N.nisan.ugao=stegni(a,UGAO_MIN,Math.PI-UGAO_MIN);
  }
  teren.addEventListener('pointerdown',function(e){
    if(!igraSe()||e.target.closest('.u-ploca'))return;
    if(e.pointerType==='mouse'&&e.button!==0)return;
    var q=uLogicke(e),z;
    e.preventDefault();
    tast=false;N.pokaz=false;
    z=naZvoncu(q[0],q[1]);if(z>=0){zvonce(z);return;}
    if(naSledecem(q[0],q[1])){prst={id:e.pointerId,zam:true};return;}
    prst={id:e.pointerId,mis:e.pointerType==='mouse'};
    nisaniKa(q[0],q[1]);N.nisan.vidi=true;N.nisan.otkaz=q[1]>mehY()-6;
    try{teren.setPointerCapture(e.pointerId);}catch(x){}
  });
  window.addEventListener('pointermove',function(e){
    if(!N||faza!=='igra'||prikaz.hidden)return;
    var q;
    if(prst){if(e.pointerId!==prst.id||prst.zam)return;q=uLogicke(e);nisaniKa(q[0],q[1]);N.nisan.otkaz=q[1]>mehY()-6;return;}
    if(e.pointerType==='mouse'){q=uLogicke(e);tast=false;nisaniKa(q[0],q[1]);N.nisan.vidi=true;N.nisan.otkaz=false;}
  });
  function pusti(e){
    if(!prst||e.pointerId!==prst.id)return;
    var p=prst,q=uLogicke(e);prst=null;
    if(!N)return;
    if(p.zam){if(e.type!=='pointercancel'&&naSledecem(q[0],q[1]))zameni();return;}
    if(!p.mis)N.nisan.vidi=false;
    N.nisan.otkaz=false;
    if(e.type==='pointercancel'||!igraSe()||N.odIgre<.25)return;
    if(q[1]>mehY()-6)return; // пуштено испод меха: одустајање
    nisaniKa(q[0],q[1]);
    pucaj();
  }
  window.addEventListener('pointerup',pusti);window.addEventListener('pointercancel',pusti);
  teren.addEventListener('contextmenu',function(e){e.preventDefault();if(igraSe())zameni();}); // десни клик мења мехурић
  // Команде за прсте важе и на уређају који се није јавио као екран на додир.
  window.addEventListener('touchstart',function(){if(!dodir){dodir=true;teren.classList.add('dodir');}},{passive:true});
  teren.classList.toggle('dodir',dodir);
  var TASTERI={ArrowLeft:1,ArrowRight:1,ArrowUp:1,ArrowDown:1,KeyA:1,KeyD:1,KeyW:1,KeyS:1,KeyX:1,Digit1:1,Digit2:1,Digit3:1,Numpad1:1,Numpad2:1,Numpad3:1};
  window.addEventListener('keydown',function(e){
    if(prikaz.hidden||e.ctrlKey||e.metaKey||e.altKey)return;
    var razmak=e.key===' '||e.key==='Spacebar'||e.key==='Enter',kod=e.code;
    if((faza==='uvod'||faza==='vrh'||faza==='kraj')&&razmak){
      var teku=redoviTeku();
      if(teku||faza!=='kraj'){
        e.preventDefault();if(e.repeat)return;redTaster=performance.now();
        if(redTaster-tablaOd<400)return; // тастер којим се играло не сме да прескочи таблу која се тек појавила
        if(teku)redoviSvi();else napred();}
      return;}
    if(faza!=='igra'){if(faza==='pauza'&&(e.key==='Escape'||kod==='KeyP')){ploca.hidden=true;faza='igra';N.odIgre=0;crtajStanje();pokreni();}return;}
    if(e.key==='Escape'||kod==='KeyP'){pauza();return;}
    if(!razmak&&!TASTERI[kod])return;
    e.preventDefault();
    if(N.stanje!=='igra')return;
    tast=true;N.pokaz=false;
    if(kod==='ArrowLeft'||kod==='KeyA'){if(!e.repeat)N.nisan.ugao=stegni(N.nisan.ugao+.02,UGAO_MIN,Math.PI-UGAO_MIN);N.drzi.levo=true;}
    else if(kod==='ArrowRight'||kod==='KeyD'){if(!e.repeat)N.nisan.ugao=stegni(N.nisan.ugao-.02,UGAO_MIN,Math.PI-UGAO_MIN);N.drzi.desno=true;}
    else if(razmak||kod==='ArrowUp'||kod==='KeyW'){if(!e.repeat){if(razmak)redTaster=performance.now();pucaj();}}
    else if(kod==='ArrowDown'||kod==='KeyS'||kod==='KeyX'){if(!e.repeat)zameni();}
    else if(!e.repeat)zvonce(+kod.slice(-1)-1);
  });
  window.addEventListener('keyup',function(e){
    if((e.key===' '||e.key==='Spacebar'||e.key==='Enter')&&performance.now()-redTaster<600)e.preventDefault(); // да пуштање размака не „кликне” дугме
    if(!N)return;
    if(e.code==='ArrowLeft'||e.code==='KeyA')N.drzi.levo=false;
    else if(e.code==='ArrowRight'||e.code==='KeyD')N.drzi.desno=false;
  });
  window.addEventListener('blur',function(){if(N)N.drzi={};});
  document.addEventListener('visibilitychange',function(){
    if(document.hidden)pauza();
    else if(!prikaz.hidden&&N&&faza!=='pauza')pokreni();
  });

  /* ---------- мере ---------- */
  // Поље је увек широко 360 логичких тачака, а високо од 540 до 640, колико екран допушта. Мрежа и црта су увек на истом месту,
  // па је игра иста на сваком екрану; на вишем је само више места између црте и меха.
  function meri(){
    if(prikaz.hidden)return;
    polje.style.width=polje.style.height='0px';
    var s=sto.getBoundingClientRect(),k,w,h,dpr;
    H=stegni(Math.round(s.height/Math.max(1,s.width)*W),H_MIN,H_MAX);
    k=Math.min(s.width/W,s.height/H);w=Math.max(120,Math.floor(W*k));h=Math.round(w*H/W);
    polje.style.width=w+'px';polje.style.height=h+'px';
    dpr=Math.min(window.devicePixelRatio||1,3);
    platno.width=Math.round(w*dpr);platno.height=Math.round(h*dpr);raz=platno.width/W;pozadina=null;sprajt={};
    crtaj();
  }
  Igre.igre.mehurici={otvori:function(){
    meri();
    if(faza==='meni'||!N)meni();else if(faza==='igra')pauza();else{crtaj();if(faza!=='pauza')pokreni();}
  },meri:meri};
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(function(){if(!radi)crtaj();});
})();

// Низ Црвену линију (радно име; у коду „пловидба”): Плавка или Мрачко плове на црвеном зрнцу, а играч их води само лево-десно.
// Дружина сама баца Ипсилонке на уљезе, облепљене уљезе односе Гутачи, кроз капије стижу помагачи (Обележивачи),
// а поред обала пролазе места Телограда, да се види докле се стигло. За сада постоји само пробни ниво: од Велике пумпе до Мехова.
// Поље је широко 360 јединица, а високо од 480 до 640, према екрану. Све у нивоу је задато раздаљином низ струју (низ NIVOI).
// Табле су исте као у игрици „Уз мердевине” (класе u-), а ликове црта Igre.lik из merdevine.js, па тај фајл мора бити учитан пре овог.
(function(){
  var $=Igre.$,esc=Igre.esc,P=Igre.pamti.plovidba;
  var prikaz=$('p-plovidba'),teren=$('nl-teren'),sto=$('nl-sto'),polje=$('nl-polje'),platno=$('nl-platno'),ploca=$('nl-ploca'),stanjeEl=$('nl-stanje');
  var c=platno.getContext('2d');
  var W=360,H=480,VISINA=[480,640],KORAK=1/120;
  var SRCA=3;
  var TOK=94;                 // колико јединица у секунди струја носи зрнце
  var TAKT=1.6;               // Бубањ у Пумпи: колико секунди прође између два откуцаја
  var BACA=.5;                // на колико секунди дружина баци Ипсилонке
  var LET=320,DOMET=310;      // колико брзо Ипсилонка лети и докле стигне
  var SKRECE=170;             // колико брзо Ипсилонка скреће ка уљезу
  var HOD_U=[13,17,7];        // колико брзо уљези пливају у сусрет: луталица, шеталица и велики
  var MAKS=25;                // највише чланова дружине: лик и 24 помагача
  var TREP=1.8;               // после судара лик толико секунди трепери и ништа му не може
  var TAST=250;               // колико јединица у секунди зрнце иде у страну на стрелице
  var ODOZDO=118;             // колико је лик изнад доње ивице поља
  var IVICA=22;               // колико средина зрнца мора бити далеко од обале
  var PRISTAN=150,STAJE=66;   // на колико јединица пред циљем зрнце почиње да стаје и где стане
  var SLIKA_W=300,SLIKA_H=200; // слика места са ког се креће и места у које се стиже (исечак велике мапе Телограда)
  var POLAZAK=112,USCE=44;    // колико је слика полазног места иза почетка струје, а слика одредишта иза циља
  var UVIS=190;               // на поласку је лик толико више на пољу, да се иза њега види место са ког креће
  var LIK={plavka:{ime:'Плавка',ostao:'Плавка је остала'},mracko:{ime:'Мрачко',ostao:'Мрачко је остао'}};
  if(!LIK[P.lik])P.lik=LIK[Igre.pamti.merd.lik]?Igre.pamti.merd.lik:'plavka'; // исти лик као у игрици „Уз мердевине”, док се не изабере други
  P.pr=P.pr||{};P.zv=P.zv||{}; // по имену нивоа: пређен, и пређен са све три звездице

  /* ---------- нивои ---------- */
  // reka: обале, као низ [раздаљина, лева обала, десна обала]; између две тачке обала глатко прелази из једне мере у другу.
  // mesta: поред чега се плови и од које раздаљине (id је кључ у IZGLED). boje: боја струје на појединим раздаљинама.
  // put: шта наилази низ струју, као [раздаљина, шта, ...]. Место преко струје је број од 0 (лева обала) до 1 (десна обала).
  //   'zvezda', место преко струје
  //   'kapija', лева табла, десна табла ('+2' додаје, '×2' множи, '−2' одузима, '÷2' дели број чланова дружине)
  //   'uljez', место преко струје, врста (0 луталица, 1 шеталица која иде лево-десно, 2 велики), колико Ипсилонки тражи
  //   'grudva', место преко струје, полупречник
  //   'kuglica', место преко струје – куглица кисеоника која из балончића уплови у струју
  // kuglice: низ [од, до, размак] – где куглице наилазе једна за другом. bubanj: где је Бубањ у зиду Пумпе.
  // znaci: путокази на обали [раздаљина, обала (0 лева, 1 десна), текст]. nalepnice: слике житеља на обали [раздаљина, обала, житељ].
  // Прво и последње место у mesta су полазак и одредиште: њихове слике (assets/img/telograd/mesto-<id>.webp) виде се на почетку и на крају струје.
  var NIVOI=[
    {id:'pumpa-mehovi',ime:'Од Велике пумпе до Мехова',telo:'срце и плућа',zitelj:'Мехови',
     uvod:['Велика пумпа шаље зрнца прво у Мехове, по куглице кисеоника.',
       '%K Ипсилонке лете саме и лепе се на уљезе, а облепљене уљезе односе Гутачи.',
       'Прођи кроз капију и добићеш помагаче. Грудве мрвица заобиђи!'],
     kraj:'Зрнца су у Меховима узела куглице кисеоника и поцрвенела!',
     duzina:6560,
     reka:[[0,50,310],[350,50,310],[425,72,288],[525,72,288],[600,50,310],[820,50,310],[1080,66,294],[1700,58,286],[2300,74,302],[2900,62,292],[3180,66,294],[3440,46,314],[4000,52,308],[4600,44,316],[5200,52,310],[5800,46,314],[6400,50,310]],
     mesta:[{od:-1e6,id:'pumpa',ime:'Велика пумпа',telo:'срце'},{od:1080,id:'linija',ime:'Црвена линија',telo:'крв'},{od:3320,id:'mehovi',ime:'Мехови',telo:'плућа'}],
     boje:[[0,'#8f1528'],[900,'#8f1528'],[1300,'#781437'],[3250,'#781437'],[3800,'#8a1730'],[5400,'#a31c2e'],[6500,'#c8272f']],
     bubanj:475,
     znaci:[[1420,1,'Мехови'],[2560,0,'Мехови']],
     nalepnice:[[475,1,'Велика пумпа']],
     kuglice:[[5560,6400,30]],
     put:[
       [330,'zvezda',.14],
       [640,'kapija','+1','+2'],
       [980,'uljez',.5,0,2],
       [1180,'uljez',.28,0,2],[1235,'uljez',.74,0,2],
       [1560,'grudva',.5,19],
       [1800,'grudva',.1,20],[1885,'grudva',.9,20],
       [2330,'kapija','×2','+2'],
       [2700,'uljez',.2,0,3],[2745,'uljez',.5,0,3],[2700,'uljez',.8,0,3],
       [3020,'grudva',.28,21],[3135,'grudva',.74,21],[3235,'zvezda',.92],
       [3480,'uljez',.5,1,6],[3565,'uljez',.16,0,3],[3565,'uljez',.84,0,3],
       [3660,'kuglica',.74],[3700,'kuglica',.68],[3740,'kuglica',.6],[3780,'kuglica',.5],
       [3880,'kapija','+4','×2'],
       [4010,'kuglica',.3],[4050,'kuglica',.36],[4090,'kuglica',.44],[4130,'kuglica',.54],
       [4230,'uljez',.12,0,4],[4275,'uljez',.38,0,4],[4230,'uljez',.63,0,4],[4275,'uljez',.88,0,4],[4430,'uljez',.5,1,8],
       [4650,'grudva',.04,24],[4650,'grudva',.96,24],[4770,'grudva',.5,17],
       [4960,'kapija','×2','+6'],
       [5080,'kuglica',.34],[5120,'kuglica',.42],[5160,'kuglica',.5],[5200,'kuglica',.58],
       [5330,'uljez',.5,2,36],
       [5820,'zvezda',.08],
       [6040,'uljez',.3,0,5],[6085,'uljez',.72,0,5]
     ]}
  ];
  // Изглед обала по местима: тло, зид ка струји (дебљина, ивица, боја и одсјај), колико се струја тргне на откуцај Пумпе
  // и колико се зид на откуцај стегне. Шта је на обали нацртано, пише у UKRASI.
  var IZGLED={
    pumpa:{tlo:'#e85360',deb:15,ivica:'#6d1320',zid:'#d23f4f',sjaj:'#f58e96',puls:.3,stisak:3},
    linija:{tlo:'#f3deb0',deb:11,ivica:'#2c3f86',zid:'#5d78c9',sjaj:'#a9bcf0',puls:.13},
    mehovi:{tlo:'#f9dfd9',deb:6,ivica:'#a8606c',zid:'#e7a9ae',sjaj:'#f8d4d4',puls:.07}
  };
  var UPUTI={kapija:'Бирај капију!',uljez:'Облепи уљеза!',grudva:'Заобиђи грудву!',kuglica:'Скупљај куглице!'}; // кратак савет уз прву такву ствар у нивоу који још није пређен

  /* ---------- стање игре ---------- */
  var faza='meni';            // meni, uvod, igra, pauza, vrh, kraj
  var nivo=0,krug=1,poeni=0,poeniNaPocetku=0,srca=SRCA;
  var N=null;                 // текући ниво
  var raz=1,YH0=H-ODOZDO,YH=YH0,slike={},slikeM={};
  var dodir=!!(window.matchMedia&&matchMedia('(any-pointer: coarse)').matches);
  var tast={levo:false,desno:false};
  var MESTA_POM=[];           // где помагачи плове иза лика: редови од по три и четири
  (function(){var k=0,r=0,n,i;while(k<MAKS-1){n=r%2?4:3;for(i=0;i<n&&k<MAKS-1;i++,k++)MESTA_POM.push({dx:(i-(n-1)/2)*21,dy:29+r*11.5,kas:.05+r*.045});r++;}})();

  function stegni(v,a,b){return v<a?a:v>b?b:v;}
  function glatko(u){u=u<0?0:u>1?1:u;return u*u*(3-2*u);}
  function kv(x){return x*x;}
  function sl(n){var x=Math.sin(n*12.9898+4.137)*43758.5453;return x-Math.floor(x);} // за исти број увек исти „случајан” број, да обале сваки пут испадну исте
  function mesaj(a,b,k){ // боја између две боје облика #rrggbb
    var x=parseInt(a.slice(1),16),y=parseInt(b.slice(1),16);k=stegni(k,0,1);
    return 'rgb('+Math.round((x>>16)+((y>>16)-(x>>16))*k)+','+Math.round(((x>>8)&255)+(((y>>8)&255)-((x>>8)&255))*k)+','+Math.round((x&255)+((y&255)-(x&255))*k)+')';
  }
  function obala(d,k){ // где је обала на тој раздаљини: k је 0 за леву и 1 за десну
    var r=N.reka,i,u;
    if(d<=r[0][0])return r[0][1+k];
    for(i=1;i<r.length;i++)if(d<r[i][0]){u=(d-r[i-1][0])/(r[i][0]-r[i-1][0]);u=u*u*(3-2*u);return r[i-1][1+k]+(r[i][1+k]-r[i-1][1+k])*u;}
    return r[r.length-1][1+k];
  }
  function mestoNa(d){var m=N.d.mesta,i=m.length-1;while(i>0&&d<m[i].od)i--;return i;}
  function bojaReke(d){
    var b=N.d.boje,i;
    if(d<=b[0][0])return b[0][1];
    for(i=1;i<b.length;i++)if(d<b[i][0])return mesaj(b[i-1][1],b[i][1],(d-b[i-1][0])/(b[i][0]-b[i-1][0]));
    return b[b.length-1][1];
  }
  function brzina(){return Math.min(1.6,1+(krug-1)*.12);} // у сваком следећем кругу струја је мало бржа
  function puls(t){var f=(t%TAKT)/TAKT,a=(f-.05)/.06,b=(f-.215)/.07;return Math.exp(-a*a)+.6*Math.exp(-b*b);} // откуцај Пумпе: два замаха, па мир
  function prviPut(){return krug===1&&!P.pr[N.d.id];}
  function gde(ko){return ko===N?[N.x+2,YH+1]:[ko.x,ko.y];} // где је члан дружине: лик или помагач

  function ucitaj(i){
    var d=NIVOI[i],put=d.put.slice(),k,n;
    (d.kuglice||[]).forEach(function(q){for(k=q[0],n=0;k<=q[1];k+=q[2],n++)put.push([k,'kuglica',.5+.36*Math.sin(n*.62)]);});
    put.sort(function(a,b){return a[0]-b[0];});
    N={d:d,reka:reka(d),put:put,pi:0,t:0,s:0,v:0,tok:0,ig:0,x:W/2,tx:W/2,vx:0,tastT:0,n:1,pom:[],trag:[],ti:0,nal:[],stv:[],dar:[],natpisi:[],cestice:[],
      stanje:'tece',st:0,trep:0,jao:0,tres:0,baca:BACA,ruka:0,znT:9,zv:0,mesto:0,mestoT:9,otk:-1,bum:9,kug:false,ceka:false,crven:0,polako:0,
      pomerio:0,prvi:{},kugl:0,obl:0,slavi:0,dao:0,zvT:0,hopT:0};
    for(k=0;k<128;k++)N.trag.push(W/2);
    slikaZitelja(d.zitelj);(d.nalepnice||[]).forEach(function(q){slikaZitelja(q[2]);});
    slikaMesta(d.mesta[0].id);slikaMesta(d.mesta[d.mesta.length-1].id);
    kamera();
  }
  // Струја излази као уска цев испод слике места са ког се креће, а на крају се сузи и уђе под слику места у које се стиже.
  function reka(d){
    var r=d.reka.filter(function(q){return q[0]>=0&&q[0]<d.duzina-10;}),a=r[0],z=r[r.length-1],c2=W/2,od=-POLAZAK-SLIKA_H;
    return [[od+20,c2,c2],[od+70,c2-20,c2+20],[-POLAZAK+6,c2-20,c2+20],[-22,a[1],a[2]]].concat(r,
      [[d.duzina-6,z[1],z[2]],[d.duzina+USCE+4,c2-20,c2+20],[d.duzina+USCE+60,c2-20,c2+20],[d.duzina+USCE+110,c2,c2]]);
  }
  function putMesta(id){return '../../assets/img/telograd/mesto-'+id+'.webp';}
  function slikaMesta(id){
    if(slikeM[id])return;
    var s=new Image();s.onload=function(){if(!radi)crtaj();};s.src=putMesta(id);slikeM[id]=s;
  }
  // На поласку је лик више на пољу, па се иза њега види место са ког креће; кад струја крене, поглед се полако спусти.
  function kamera(){YH=YH0-(N?UVIS*(1-glatko((N.ig-.25)/2.4)):0);}
  function slikaZitelja(ime){
    var z=Igre.zitelj(ime);if(!z||slike[ime])return;
    var s=new Image();s.onload=function(){if(!radi)crtaj();};s.src=Igre.slika(z.br);slike[ime]=s;
  }

  /* ---------- један корак игре ---------- */
  function natpis(x,y,tekst,T,vel,boja){N.natpisi.push({x:x,y:y,tekst:tekst,t:0,T:T||.9,vel:vel||1,boja:boja||'#ffcc33'});}
  function prsni(x,y,boja,n){
    if(N.cestice.length>150)return;
    for(var i=0;i<n;i++){var a=Math.random()*6.283,v=40+Math.random()*70;N.cestice.push({x:x,y:y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-30,t:0,T:.35+Math.random()*.3,b:boja});}
  }
  function prsten(x,y,boja){if(N.cestice.length<170)N.cestice.push({x:x,y:y,t:0,T:.4,prsten:true,b:boja||'255,255,255'});}

  // Лик иде само лево-десно, за местом које му играч покаже, а помагачи плове за њим, сваки ред са малим закашњењем.
  function pokret(dt,upravlja){
    var lv=obala(N.s,0)+IVICA,ds=obala(N.s,1)-IVICA,staro=N.x,i,h,m,cx;
    if(upravlja&&tast.levo!==tast.desno){N.tastT=Math.min(1,N.tastT+dt*8);N.tx+=(tast.desno?1:-1)*TAST*(.35+.65*N.tastT)*dt;N.pomerio+=dt;}else N.tastT=0;
    N.tx=stegni(N.tx,lv,ds);
    N.x+=(N.tx-N.x)*(1-Math.exp(-dt*26));N.x=stegni(N.x,lv,ds);
    N.vx+=((N.x-staro)/dt-N.vx)*Math.min(1,dt*10);
    N.trag[N.ti&127]=N.x;N.ti++;
    for(i=0;i<N.pom.length;i++){h=N.pom[i];m=MESTA_POM[i];
      if(h.t<0&&h.t+dt>=0&&N.t-N.hopT>.05){N.hopT=N.t;Igre.zvuk('hop');}
      h.t+=dt;if(h.baci>0)h.baci-=dt;
      if(h.t<0){h.x=N.x+h.dx;continue;} // још није искочио из капије
      cx=N.trag[(N.ti-1-Math.round(m.kas*120))&127]+m.dx;
      cx=stegni(cx,obala(N.s-m.dy,0)+10,obala(N.s-m.dy,1)-10);
      h.x+=(cx-h.x)*(1-Math.exp(-dt*14));h.y+=(YH+m.dy-h.y)*(1-Math.exp(-dt*9));
      if(h.kug&&h.crven<1)h.crven=Math.min(1,h.crven+dt*2.6);
    }
    if(N.kug&&N.crven<1)N.crven=Math.min(1,N.crven+dt*2.6);
  }

  // Оно што наилази низ струју појави се мало изнад горње ивице поља.
  function naidje(){
    var q,o,i;
    while(N.pi<N.put.length&&N.put[N.pi][0]-N.s<YH+70){q=N.put[N.pi++];
      o={sta:q[1],d:q[0],u:q[2],x:0,y:0,r:0,t:0,f:N.pi*1.7,st:'ide'};
      if(o.sta==='uljez'){o.v=q[3];o.n0=o.treba=q[4];o.nal=[];o.r=q[3]===2?23:q[4]>5?14.5:11.5;o.u0=q[2];o.bljesak=0;}
      else if(o.sta==='grudva'){o.r=q[3];o.oblik=[];for(i=0;i<6;i++)o.oblik.push([sl(N.pi*13+i)*6.283,.3+sl(N.pi*7+i*3)*.22,.4+sl(N.pi*3+i*5)*.2]);}
      else if(o.sta==='kapija'){o.l=q[2];o.ds=q[3];o.u=0;}
      else if(o.sta==='zvezda')o.r=10;
      else if(o.sta==='kuglica'){o.r=6;o.sa=q[2]<.5?0:1;o.k=0;}
      if(prviPut()&&UPUTI[o.sta]&&!N.prvi[o.sta]){N.prvi[o.sta]=1;o.uput=UPUTI[o.sta];}
      mesto(o);N.stv.push(o);}
  }
  function mesto(o){ // где је то на пољу: раздаљина низ струју постаје висина, а место преко струје се мери од обале до обале
    var m=o.r+6,l=obala(o.d,0),r=obala(o.d,1),cilj,od;
    o.y=YH-(o.d-N.s);
    if(o.sta==='kapija'){o.xl=l;o.xd=r;o.x=(l+r)/2;}
    else if(o.sta==='kuglica'){ // куглица из балончића на обали уплови у струју
      o.k=glatko(1-(o.d-N.s-140)/190);cilj=l+m+o.u*(r-l-2*m);od=o.sa?r+8:l-8;o.x=od+(cilj-od)*o.k;}
    else o.x=l+m+o.u*(r-l-2*m);
  }

  // Ипсилонке: сваки члан дружине баци по једну. Свака иде на најближег уљеза пред собом коме још треба налепница.
  function baci(od,ceka){N.nal.push({od:od,ceka:ceka,ziv:false,x:0,y:0,put:0,cilj:null,u:0});}
  function bacaj(dt){
    var i,h;
    if(N.ruka>0)N.ruka=Math.max(0,N.ruka-dt);
    N.baca-=dt;if(N.baca>0)return;
    N.baca+=BACA;
    if(N.s>N.d.duzina-420&&!N.stv.some(function(o){return o.sta==='uljez'&&o.st==='ide';}))return; // пред циљем, кад уљеза више нема, нема шта да се лепи
    N.ruka=.24;baci(null,0);
    for(i=0;i<N.pom.length;i++){h=N.pom[i];if(h.t>.3)baci(h,.02+sl(i*3.7+N.pi+N.otk)*.2);}
  }
  function uLetu(o){var n=0,i;for(i=0;i<N.nal.length;i++)if(N.nal[i].cilj===o)n++;return n;}
  function nadjiCilj(q){
    var naj=null,mera=1e9,i,o,dx,dy,m;
    for(i=0;i<N.stv.length;i++){o=N.stv[i];
      if(o.sta!=='uljez'||o.st!=='ide')continue;
      dy=q.y-o.y;dx=Math.abs(o.x-q.x);
      if(dy<6||dy>DOMET||dx>30+o.r+dy*.2)continue;
      m=dy+dx*2;if(m<mera&&o.treba-uLetu(o)>0){mera=m;naj=o;}
    }
    q.cilj=naj;
  }
  function pogodak(q,o){ // Ипсилонка се залепила
    var n=o.nal.length;
    o.treba--;o.bljesak=.1;
    if(n<8)o.nal.push([Math.atan2(q.y-o.y,q.x-o.x)+(sl(n*2.3+o.f)-.5)*.9,.5+sl(n*3.1+o.f)*.38,(sl(n*5.7+o.f)-.5)*1.6]);
    if(N.t-N.zvT>.06){N.zvT=N.t;Igre.zvuk(o.treba%2?'perla':'perla2');}
    if(o.treba<=0){o.st='obel';o.t=0;o.nag=20+o.n0*5;poeni+=o.nag;N.obl++;crtajPoene();natpis(o.x,o.y-o.r-10,'+'+o.nag,.9);Igre.zvuk('nalepi');} // облепљен: Гутач га сада лако нађе
  }
  function ipsilonke(dt){
    var i,j,q,o,dx,dy,kraj;
    for(i=N.nal.length-1;i>=0;i--){q=N.nal[i];
      if(!q.ziv){q.ceka-=dt;if(q.ceka>0)continue;
        q.ziv=true;if(q.od){q.x=q.od.x+4;q.y=q.od.y-15;q.od.baci=.2;}else{q.x=N.x+10;q.y=YH-34;}
        q.u=sl(N.t*31+i)*6;nadjiCilj(q);}
      q.put+=LET*dt;q.y-=LET*dt;q.u+=dt*7;
      o=q.cilj;
      if(o){if(o.st!=='ide')q.cilj=null;else q.x+=stegni(o.x-q.x,-SKRECE*dt,SKRECE*dt);}
      kraj=false;
      for(j=0;j<N.stv.length;j++){o=N.stv[j];
        if(o.sta==='uljez'&&o.st==='ide'){dx=o.x-q.x;dy=o.y-q.y;if(dx*dx+dy*dy<kv(o.r+4)){pogodak(q,o);kraj=true;break;}}
        else if(o.sta==='grudva'){dx=o.x-q.x;dy=o.y-q.y;if(dx*dx+dy*dy<o.r*o.r*.72){prsten(q.x,q.y);kraj=true;break;}} // на грудву се Ипсилонка не лепи: свака пасује само на свог уљеза
      }
      if(kraj||q.put>DOMET||q.y<34)N.nal.splice(i,1);
    }
  }

  function bezKuglice(){ // први у дружини који још нема куглицу кисеоника: лик, па помагачи редом
    if(!N.kug&&!N.ceka)return N;
    for(var i=0;i<N.pom.length;i++)if(!N.pom[i].kug&&!N.pom[i].ceka&&N.pom[i].t>0)return N.pom[i];
    return null;
  }
  function uzmiKuglicu(o){ // куглица кисеоника оде зрнцу које је још нема, и оно поцрвени
    var ko=bezKuglice();
    o.uzeta=true;poeni+=10;N.kugl++;crtajPoene();
    if(ko){ko.ceka=true;N.dar.push({ko:ko,x0:o.x,y0:o.y,t:0,T:.22});}else prsten(o.x,o.y,'217,242,255');
    if(N.t-N.zvT>.05){N.zvT=N.t;Igre.zvuk(N.kugl%2?'kap':'perla2');}
  }
  function darovi(dt){ // куглице које лете ка зрнцима
    var i,q,p;
    for(i=N.dar.length-1;i>=0;i--){q=N.dar[i];q.t+=dt;
      if(q.t>=q.T){q.ko.kug=true;q.ko.ceka=false;N.dar.splice(i,1);p=gde(q.ko);prsten(p[0],p[1],'255,226,226');if(q.zvuk&&N.t-N.zvT>.05){N.zvT=N.t;Igre.zvuk(i%2?'perla':'perla2');}}}
  }

  function primeni(tekst,n){var z=tekst.charAt(0),b=+tekst.slice(1);return z==='+'?n+b:z==='×'?n*b:z==='−'?n-b:z==='÷'?Math.ceil(n/b):n;}
  function kapija(o){ // лик је прошао кроз једну од две табле: дружина се по њој повећа или смањи
    var tekst=o.strana?o.ds:o.l,pre=N.n,n=stegni(primeni(tekst,pre),1,MAKS),i,h;
    N.n=n;N.znT=0;
    for(i=N.pom.length;i<n-1;i++)N.pom.push({x:N.x,y:YH-4,dx:(sl(i*7.1+o.d)-.5)*50,t:-.05-(i-(pre-1))*.06,f:sl(i*3.3)*6,kug:false,ceka:false,crven:0,baci:0});
    while(N.pom.length>n-1){h=N.pom.pop();prsni(h.x,h.y,'#fff',5);}
    Igre.zvuk(n>=pre?'vrata':'tup');
    natpis(N.x,YH-78,tekst,1.2,1.7,'#fff');
    prsni(N.x,YH-34,tekst.charAt(0)==='×'?'#ffcc33':'#9fd0ff',12);
  }
  function udar(){ // судар са уљезом или грудвом: једно срце мање, па кратак предах
    srca--;N.trep=TREP;N.jao=.6;N.tres=.3;Igre.zvuk('jao');prsni(N.x,YH-18,'#fff',10);crtajStanje();
    if(srca<=0){N.stanje='kraj';N.st=0;tast.levo=tast.desno=false;}
  }

  function stvari(dt,ziva){ // све што плови ка лику; ziva: да ли лик то може да дотакне
    var i,j,o,h,dx,dy,q,hy=YH+2;
    for(i=N.stv.length-1;i>=0;i--){o=N.stv[i];o.t+=dt;
      if(o.sta==='uljez'){
        if(o.bljesak>0)o.bljesak-=dt;
        if(o.st==='ide'){o.d-=HOD_U[o.v]*brzina()*dt;if(o.v===1)o.u=stegni(o.u0+.3*Math.sin(o.t*2+o.f),0,1);}
        else if(o.st==='obel'){if(o.t>.3){o.st='gut';o.t=0;Igre.zvuk('mnjam');}}
        else if(o.t>(o.st==='gut'?.85:.4)){N.stv.splice(i,1);continue;}
      }else if(o.sta==='kapija'){if(o.st==='prosla'&&o.t>.6){N.stv.splice(i,1);continue;}}
      else if(o.uzeta){N.stv.splice(i,1);continue;}
      mesto(o);
      if(o.y>H+60){N.stv.splice(i,1);continue;}
      if(!ziva)continue;
      dx=o.x-N.x;dy=o.y-hy;
      if(o.sta==='uljez'){if(o.st==='ide'&&N.trep<=0&&dx*dx+dy*dy<kv(o.r*.78+11)){o.st='puf';o.t=0;udar();}}
      else if(o.sta==='grudva'){if(N.trep<=0&&dx*dx+dy*dy<kv(o.r*.8+11))udar();}
      else if(o.sta==='zvezda'){if(dx*dx+dy*dy<kv(28)){o.uzeta=true;N.zv++;poeni+=100;crtajPoene();Igre.zvuk('zvezda');natpis(o.x,o.y-14,'+100',.9);prsni(o.x,o.y,'#ffcc33',8);}}
      else if(o.sta==='kuglica'){
        if(o.k<.6)continue;
        q=dx*dx+dy*dy<kv(26);
        for(j=0;j<N.pom.length&&!q;j++){h=N.pom[j];if(h.t>0&&kv(o.x-h.x)+kv(o.y-h.y)<kv(14))q=true;}
        if(q)uzmiKuglicu(o);}
      else if(o.sta==='kapija'){if(o.st==='ide'&&N.s>=o.d){o.st='prosla';o.t=0;o.strana=N.x<o.x?0:1;kapija(o);}}
    }
  }

  function plovi(dt){
    var d=N.d,I=IZGLED[d.mesta[N.mesto].id],k;
    N.ig+=dt;
    if(N.trep>0)N.trep=Math.max(0,N.trep-dt);
    k=glatko(N.ig/1.4);                                         // на почетку струја лагано крене
    if(N.polako>0){N.polako=Math.max(0,N.polako-dt);k*=1-.6*N.polako;} // а после паузе се залети
    N.v=TOK*brzina()*k*(1+I.puls*puls(N.t));
    N.s+=N.v*dt;
    pokret(dt,true);naidje();bacaj(dt);ipsilonke(dt);stvari(dt,true);darovi(dt);
    while(N.mesto<d.mesta.length-1&&N.s>=d.mesta[N.mesto+1].od){N.mesto++;N.mestoT=0;}
    if(N.stanje==='tece'&&N.s>=d.duzina-PRISTAN){N.stanje='gotovo';N.st=0;tast.levo=tast.desno=false;}
  }
  function pristani(dt){ // зрнца стану пред циљем, свако које нема добије куглицу кисеоника, па сви славе
    var ko,p,strana;
    N.ig+=dt;
    N.v=stegni((N.d.duzina-STAJE-N.s)*1.8,0,TOK);N.s+=N.v*dt;
    N.tx+=(W/2-N.tx)*Math.min(1,dt*1.2);
    pokret(dt,false);ipsilonke(dt);stvari(dt,false);darovi(dt);
    if(!N.slavi){
      if(N.st>.6&&N.st-N.dao>.07){ko=bezKuglice();
        if(ko){N.dao=N.st;ko.ceka=true;p=gde(ko);strana=p[0]<W/2?0:1;N.dar.push({ko:ko,x0:obala(N.s+50,strana)+(strana?12:-12),y0:p[1]-70,t:0,T:.42,zvuk:true});}}
      if(N.st>1.2&&!bezKuglice()&&!N.dar.length&&N.crven>=.99){N.slavi=N.st;Igre.zvuk('predaja');}
    }else if(N.st-N.slavi>2.7)vrh();
  }
  function animacije(dt){ // оно што се помера и док се не игра
    var i,q;
    N.tok+=(faza==='igra'?N.v:TOK*.5)*dt;
    N.mestoT+=dt;N.bum+=dt;N.znT+=dt;
    if(N.tres>0)N.tres=Math.max(0,N.tres-dt);
    if(N.jao>0)N.jao=Math.max(0,N.jao-dt);
    for(i=N.natpisi.length-1;i>=0;i--){q=N.natpisi[i];q.t+=dt;if(q.t>=q.T)N.natpisi.splice(i,1);}
    for(i=N.cestice.length-1;i>=0;i--){q=N.cestice[i];q.t+=dt;if(q.t>=q.T){N.cestice.splice(i,1);continue;}if(!q.prsten){q.x+=q.vx*dt;q.y+=q.vy*dt;q.vy+=90*dt;}}
    i=Math.floor(N.t/TAKT);
    if(i!==N.otk){N.otk=i;N.bum=0;if(faza==='igra'&&N.stanje==='tece'&&N.d.mesta[N.mesto].id==='pumpa')Igre.zvuk('bubanj');} // Бубањ се чује док се плови кроз Пумпу
  }
  function korak(dt){
    N.t+=dt;N.st+=dt;
    kamera();
    animacije(dt);
    if(faza!=='igra')return;
    if(N.stanje==='tece')plovi(dt);
    else if(N.stanje==='gotovo')pristani(dt);
    else{N.v*=Math.pow(.04,dt);N.s+=N.v*dt;pokret(dt,false);ipsilonke(dt);stvari(dt,false);darovi(dt);if(N.st>1.2)krajIgre();} // остао је без срца: струја стане
  }

  /* ---------- цртање ---------- */
  var FONT='"Shantell Sans","Golos Text",sans-serif';
  var CRVENO=['#6d1320','#f04343','#d12a35','#a81d2a'],TAMNO=['#2c1038','#8d5390','#74397a','#57275f']; // зрнце са кисеоником и без њега: ивица, зрнце, удубљење и бок
  var ULJ=[['#86c94a','#2f5a14'],['#ff9a3d','#a3470a'],['#c58bf0','#63309a']];                           // уљези: луталица, шеталица и велики
  var KAPIJE={'+':['#3f7ae0','#fff'],'×':['#f2a900','#fffbe8'],'−':['#d0566a','#fff'],'÷':['#8a8fb0','#fff']};
  var ZASTAVICE=['#e47a9a','#c8283c','#e8681a','#f2b400','#2f9644','#2d63c8','#7a3db8'];
  var UKRAS=[];               // црте струје и зрнца у дубини: само украс који показује да се плови
  (function(){for(var i=0;i<36;i++)UKRAS.push({u:sl(i*1.9),f:sl(i*4.3),b:.36+sl(i*7.7)*.3,r:6+sl(i*2.9)*5,crta:i>=20});})();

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
  function nalepnica(g,s,x,y,r,sredina){ // житељ или место у кругу, као налепнице у игри „Ко где живи?”; sredina: од шире слике се узима средњи квадрат
    var o=r>12?1:.75,a;
    g.save();
    krug2(g,x,y,r+3.2*o);g.fillStyle='#171c44';g.fill();
    krug2(g,x,y,r+1.7*o);g.fillStyle='#fff';g.fill();
    krug2(g,x,y,r);g.fillStyle='#fdf3e3';g.fill();
    if(s&&s.complete&&s.naturalWidth){g.clip();
      if(sredina){a=s.naturalHeight;g.drawImage(s,(s.naturalWidth-a)/2,0,a,a,x-r,y-r,r*2,r*2);}else g.drawImage(s,x-r,y-r,r*2,r*2);}
    g.restore();
  }
  function zvezdica(g,x,y,t,f){
    var r=7.6+Math.sin(t*4+f)*.8;
    g.fillStyle='rgba(255,236,150,.4)';krug2(g,x,y,r+3.6);g.fill();
    g.fillStyle='#ffcc33';g.strokeStyle='#9a6200';g.lineWidth=1.3;g.lineJoin='round';zvezda(g,x,y,r,Math.sin(t*1.7+f)*.22);g.fill();g.stroke();
    g.fillStyle='#fff6cf';zvezda(g,x-.6,y-.8,r*.36,0);g.fill();
  }
  function ipsilonka(g,x,y,s,u){ // Ипсилонка: налепница у облику слова Y
    g.save();g.translate(x,y);g.rotate(u||0);g.scale(s,s);g.lineCap='round';g.lineJoin='round';
    g.beginPath();g.moveTo(-5.5,-6.5);g.lineTo(0,-.5);g.lineTo(5.5,-6.5);g.moveTo(0,-.5);g.lineTo(0,6.5);
    g.strokeStyle='#171c44';g.lineWidth=6.4;g.stroke();g.strokeStyle='#fff';g.lineWidth=4.4;g.stroke();g.strokeStyle='#2d9fd8';g.lineWidth=2.3;g.stroke();
    g.restore();
  }
  function kuglica(g,x,y,r){ // куглица кисеоника: светла и стакласта
    krug2(g,x,y,r);g.fillStyle='#d9f2ff';g.strokeStyle='#3b6c93';g.lineWidth=.9;g.fill();g.stroke();
    krug2(g,x-r*.3,y-r*.3,r*.28);g.fillStyle='#fff';g.fill();
  }
  function balon(g,x,y,r){ // балончић у Меховима: ружичаст и танак, као на мапи Телограда
    krug2(g,x,y,r);g.fillStyle='rgba(255,236,236,.96)';g.strokeStyle='#cf8f9a';g.lineWidth=1.1;g.fill();g.stroke();
    g.strokeStyle='rgba(255,255,255,.95)';g.lineWidth=1.3;g.lineCap='round';g.beginPath();g.arc(x,y,Math.max(.5,r*.6),3.6,4.6);g.stroke();
  }
  function zrnce(g,x,y,s,k,nag,kug){ // црвено зрнце одозго: округло, са удубљењем у средини. k: 0 тамно, без кисеоника; 1 светлоцрвено, са куглицом
    var b=k<=0?TAMNO:k>=1?CRVENO:[mesaj(TAMNO[0],CRVENO[0],k),mesaj(TAMNO[1],CRVENO[1],k),mesaj(TAMNO[2],CRVENO[2],k),mesaj(TAMNO[3],CRVENO[3],k)];
    g.save();g.translate(x,y);g.rotate(nag||0);g.scale(s,s);
    elipsa(g,0,4.2,18.6,13.6);g.fillStyle=b[3];g.strokeStyle=b[0];g.lineWidth=1.5;g.fill();g.stroke();
    elipsa(g,0,0,18.6,13.6);g.fillStyle=b[1];g.fill();g.stroke();
    elipsa(g,0,.6,9.8,6.1);g.fillStyle=b[2];g.fill();
    g.strokeStyle=k>.5?'rgba(255,216,204,.9)':'rgba(236,206,240,.6)';g.lineWidth=1.7;g.lineCap='round';g.beginPath();g.ellipse(0,0,15,10.2,0,3.45,4.55);g.stroke();
    if(kug)kuglica(g,12.4,-7.6,3.7);
    g.restore();
  }
  function telo(g,v,r,u,b){ // тело уљеза: свака врста има свој облик, исти као у Лавиринту Доњег града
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
  function gutac(g,x,y,r,t,st,sx){ // Гутач: велики, бео и мек. st: budan или jede; sx: на коју страну гледа
    var i,a,q;
    g.save();g.translate(x,y);g.lineJoin='round';g.lineCap='round';
    g.beginPath();for(i=0;i<=16;i++){a=i*Math.PI/8;q=r+Math.sin(a*3+t*5)*r*.06;g[i?'lineTo':'moveTo'](Math.cos(a)*q,Math.sin(a)*q*.94);}g.closePath();
    g.fillStyle='#fff';g.strokeStyle='#8f9ac8';g.lineWidth=1.5;g.fill();g.stroke();
    g.fillStyle='#e8455e';srce(g,0,r*.52,r*.15);g.fill(); // црвено срце, као на слици у атласу
    g.fillStyle='rgba(240,120,140,.45)';krug2(g,-r*.6,r*.02,r*.15);g.fill();krug2(g,r*.6,r*.02,r*.15);g.fill();
    g.strokeStyle='#171c44';g.fillStyle='#171c44';g.lineWidth=1.3;
    krug2(g,-r*.3+sx*r*.1,-r*.24,r*.115);g.fill();krug2(g,r*.3+sx*r*.1,-r*.24,r*.115);g.fill();
    if(st==='jede'){g.beginPath();g.ellipse(sx*r*.1,r*.1,r*.32,r*.1+Math.abs(Math.sin(t*13))*r*.22,0,0,7);g.fill();}
    else{g.beginPath();g.arc(sx*r*.1,-r*.02,r*.24,.15*Math.PI,.85*Math.PI);g.stroke();}
    g.restore();
  }
  function plocica(g,x,y,tekst,vel){ // мала табла са натписом; (x,y) је њена средина
    g.font='800 '+vel+'px '+FONT;
    var w=g.measureText(tekst).width+vel*1.2,h=vel*1.7;
    g.fillStyle='#fff8e6';g.strokeStyle='#171c44';g.lineWidth=1.4;g.lineJoin='round';zaobljen(g,x-w/2,y-h/2,w,h,h*.42);g.fill();g.stroke();
    g.fillStyle='#171c44';g.textAlign='center';g.textBaseline='middle';g.fillText(tekst,x,y+vel*.06);g.textBaseline='alphabetic';
  }
  function uStranu(k,x,a){return k?x+a:x-a;} // тачка на обали k, за a удаљена од ивице струје

  // Струја: боја се мења од места до места, а у дубини плове спорија зрнца и јуре црте струје.
  function crtajReku(g){
    var gr=g.createLinearGradient(0,0,0,H),k,i,q,y,d,l,r,x;
    for(k=0;k<=4;k++)gr.addColorStop(k/4,bojaReke(N.s+YH-H*k/4));
    g.fillStyle=gr;g.fillRect(-16,-2,W+32,H+4);
    g.lineCap='round';
    for(i=0;i<UKRAS.length;i++){q=UKRAS[i];
      if(q.crta){y=((q.f*(H+80)+N.tok*1.5)%(H+80))-40;d=N.s+YH-y;l=obala(d,0)+12;r=obala(d,1)-12;x=l+q.u*(r-l);
        g.strokeStyle='rgba(255,255,255,.09)';g.lineWidth=1.6;g.beginPath();g.moveTo(x,y);g.lineTo(x,y+14+q.r*2);g.stroke();}
      else{y=((q.f*(H+90)+N.tok*q.b)%(H+90))-45;d=N.s+YH-y;l=obala(d,0)+18;r=obala(d,1)-18;x=l+q.u*(r-l);
        g.fillStyle='rgba(255,255,255,.055)';elipsa(g,x,y,q.r*1.36,q.r);g.fill();
        g.fillStyle='rgba(40,0,20,.1)';elipsa(g,x,y+.5,q.r*.7,q.r*.45);g.fill();}
    }
  }

  // Обале се за сваку слику израчунају једном, на сваких 6 јединица висине, па се од тих тачака праве и тло и зид.
  var YI=[],XL=[],XD=[];
  function stisak(d){ // зид Пумпе се на сваки откуцај мало стегне
    var m=N.d.mesta,i=mestoNa(d),I=IZGLED[m[i].id];
    if(!I.stisak)return 0;
    return I.stisak*puls(N.t)*(i<m.length-1?stegni((m[i+1].od-d)/220,0,1):1);
  }
  function obaleNaEkranu(){
    var y,i=0,d,st;
    for(y=-12;y<=H+12;y+=6,i++){d=N.s+YH-y;st=stisak(d);YI[i]=y;XL[i]=obala(d,0)+st;XD[i]=obala(d,1)-st;}
    YI.length=XL.length=XD.length=i;
  }
  function stazaObale(g,k,i0,i1){var X=k?XD:XL,x0=k?W+18:-18,i;g.beginPath();g.moveTo(x0,YI[i0]);for(i=i0;i<=i1;i++)g.lineTo(X[i],YI[i]);g.lineTo(x0,YI[i1]);g.closePath();}
  function stazaIvice(g,k,i0,i1){var X=k?XD:XL,i;g.beginPath();for(i=i0;i<=i1;i++)g[i===i0?'moveTo':'lineTo'](X[i],YI[i]);}
  // Шта је на обали уз које место: tlo се црта испод зида, zid по зиду, а gore изнад свега, и преко ивице струје.
  var UKRASI={
    pumpa:{
      zid:function(g,k,od,dok,I){ // заковице на зиду Пумпе
        for(var j=Math.ceil((od-20)/58);j*58+20<dok;j++){var d=j*58+20,y=YH-(d-N.s),x=uStranu(k,obala(d,k)+(k?-1:1)*stisak(d),I.deb*.52);
          krug2(g,x,y,3);g.fillStyle='#7a1626';g.fill();krug2(g,x-.7,y-.8,1.1);g.fillStyle='#f8b2b8';g.fill();}
      }},
    linija:{
      tlo:function(g,k,od,dok,I){ // ћелије ткива поред цеви: свака са својим једром
        for(var j=Math.floor(od/30)-1;j*30<dok+12;j++){var d=j*30+sl(j*1.3+k*5)*18,y=YH-(d-N.s),x0=obala(d,k),sir=(k?W-x0:x0)-I.deb-12,r=4.5+sl(j*3.7+k)*5.5;
          if(sir<4)continue;
          var x=uStranu(k,x0,I.deb+7+sl(j*2.1+k*9)*sir);
          krug2(g,x,y,r);g.fillStyle='rgba(255,252,240,.5)';g.fill();g.strokeStyle='rgba(199,154,91,.45)';g.lineWidth=1;g.stroke();
          krug2(g,x+r*.2,y+r*.15,r*.3);g.fillStyle='rgba(199,154,91,.5)';g.fill();}
      },
      zid:function(g,k,od,dok,I){ // прстенови на цеви
        g.strokeStyle='rgba(44,63,134,.55)';g.lineWidth=1.6;g.lineCap='butt';
        for(var j=Math.ceil(od/52);j*52<dok;j++){var d=j*52,y=YH-(d-N.s),x=obala(d,k);g.beginPath();g.moveTo(x,y);g.lineTo(uStranu(k,x,I.deb+1),y);g.stroke();}
      }},
    mehovi:{
      gore:function(g,k,od,dok,I,t){ // две дворане пуне балончића: надимају се и спуштају, а међу њима седе Гутачи
        var j,i,d,y,x0,sir,r,x;
        for(j=Math.floor(od/17)-1;j*17<dok+22;j++)for(i=0;i<2;i++){
          d=j*17+sl(j*1.7+i*3.1+k*7)*14;if(d<od-4)continue;
          y=YH-(d-N.s);x0=obala(d,k);sir=k?W-x0:x0;r=6.5+sl(j*2.9+i*5.3+k)*8.5;
          x=uStranu(k,x0,r-5+sl(j*4.1+i*1.9+k*3)*Math.max(4,sir-r+12));
          balon(g,x,y,r*(1+.07*Math.sin(t*1.9+j*.21)));}
        for(j=Math.ceil((od-200)/380);j*380+200<dok+20;j++){if((j&1)!==k)continue;
          d=j*380+200;if(d<od+30)continue;
          y=YH-(d-N.s);gutac(g,uStranu(k,obala(d,k),19),y,10.5,t+j,'budan',k?-1:1);}
      }}
  };
  function crtajObale(g,t){
    var m=N.d.mesta,n=YI.length,i,k,I,U,od,dok,i0,i1,a,b,x,y,ja,jb,az,bz;
    for(i=0;i<m.length;i++){
      od=m[i].od;dok=i<m.length-1?m[i+1].od:1e9;
      i0=Math.max(0,Math.floor((YH-(dok-N.s)+12)/6));i1=Math.min(n-1,Math.ceil((YH-(od-N.s)+12)/6));
      if(i0>=i1)continue;
      I=IZGLED[m[i].id];U=UKRASI[m[i].id];a=Math.max(od,N.s+YH-YI[i1]);b=Math.min(dok,N.s+YH-YI[i0]);
      ja=i0;while(ja<i1&&XD[ja+1]-XL[ja+1]<1)ja++; // под сликом места струја је затворена: тамо нема зида, само тло
      jb=i1;while(jb>ja&&XD[jb-1]-XL[jb-1]<1)jb--;
      az=Math.max(a,N.s+YH-YI[jb]);bz=Math.min(b,N.s+YH-YI[ja]);
      for(k=0;k<2;k++){
        g.save();stazaObale(g,k,i0,i1);g.fillStyle=I.tlo;g.fill();g.clip();
        if(U.tlo)U.tlo(g,k,a,b,I,t);
        if(ja<jb){
          stazaIvice(g,k,ja,jb);g.lineJoin='round';g.lineCap='butt';
          g.strokeStyle=I.ivica;g.lineWidth=2*I.deb+3;g.stroke();g.strokeStyle=I.zid;g.lineWidth=2*I.deb;g.stroke();
          g.strokeStyle=I.sjaj;g.lineWidth=1.24*I.deb;g.stroke();g.strokeStyle=I.zid;g.lineWidth=.6*I.deb;g.stroke();
          if(U.zid&&az<bz)U.zid(g,k,az,bz,I,t);}
        g.restore();
        if(ja<jb){stazaIvice(g,k,ja,jb);g.strokeStyle=I.ivica;g.lineWidth=1.7;g.lineCap='round';g.lineJoin='round';g.stroke();}
        if(U.gore)U.gore(g,k,a,b,I,t);
      }
    }
    // прирубнице: где једно место прелази у друго, цев се наставља на цев
    for(i=1;i<m.length;i++){y=YH-(m[i].od-N.s);if(y<-20||y>H+20)continue;
      for(k=0;k<2;k++){x=obala(m[i].od,k);
        g.fillStyle='#cfd6ee';g.strokeStyle='#2c3f86';g.lineWidth=1.5;g.lineJoin='round';
        if(k)zaobljen(g,x-4,y-8,W+10-x,16,4);else zaobljen(g,-6,y-8,x+10,16,4);
        g.fill();g.stroke();
        g.fillStyle='rgba(255,255,255,.6)';g.fillRect(k?x:0,y-5.5,k?W-x:x,2.5);
        krug2(g,uStranu(k,x,7),y+1.5,2);g.fillStyle='#2c3f86';g.fill();krug2(g,uStranu(k,x,22),y+1.5,2);g.fill();}}
    if(N.d.bubanj)crtajBubanj(g,N.d.bubanj);
    (N.d.znaci||[]).forEach(function(q){putokaz(g,q[0],q[1],q[2]);});
    (N.d.nalepnice||[]).forEach(function(q){y=YH-(q[0]-N.s);if(y>-30&&y<H+30)nalepnica(g,slike[q[2]],uStranu(q[1],obala(q[0],q[1]),21),y,14);});
    crtajMesto(g,m[0],YH+POLAZAK+N.s,true);
    crtajMesto(g,m[m.length-1],YH-(N.d.duzina+USCE+SLIKA_H-N.s),false);
    crtajCilj(g,t);
  }
  // Место са ког се креће и место у које се стиже: слика са велике мапе Телограда, као велика налепница.
  // Струја излази испод једне и улази под другу. yg је горња ивица слике на пољу; табла са именом је тамо где је струја.
  function crtajMesto(g,M,yg,polazak){
    var s=slikeM[M.id],w=SLIKA_W,h=SLIKA_H,x=(W-w)/2;
    if(yg>H+24||yg+h<-24)return;
    g.save();
    g.fillStyle='rgba(40,0,20,.2)';zaobljen(g,x-4,yg,w+8,h+9,18);g.fill();
    zaobljen(g,x-5,yg-5,w+10,h+10,18);g.fillStyle='#171c44';g.fill();
    zaobljen(g,x-3.2,yg-3.2,w+6.4,h+6.4,16.4);g.fillStyle='#fff';g.fill();
    zaobljen(g,x,yg,w,h,13.5);g.fillStyle='#f3deb0';g.fill();
    if(s&&s.complete&&s.naturalWidth){g.clip();g.drawImage(s,x,yg,w,h);}
    g.restore();
    natpisMesta(g,W/2,polazak?yg-2:yg+h+2,M.ime,M.telo,13);
  }
  function natpisMesta(g,x,y,ime,telo,vel){ // табла са именом места и, ситније, делом тела; (x,y) је њена средина
    var t2=' ('+telo+')',f1='800 '+vel+'px '+FONT,f2='500 '+(vel*.88).toFixed(1)+'px '+FONT,w1,w,h=vel*2;
    g.font=f1;w1=g.measureText(ime).width;g.font=f2;w=w1+g.measureText(t2).width;
    g.fillStyle='#171c44';zaobljen(g,x-w/2-vel*.92,y-h/2,w+vel*1.84,h,vel*.77);g.fill();
    g.fillStyle='#fff8e6';zaobljen(g,x-w/2-vel*.77,y-h/2+2,w+vel*1.54,h-4,vel*.65);g.fill();
    g.textAlign='left';g.textBaseline='middle';
    g.fillStyle='#171c44';g.font=f1;g.fillText(ime,x-w/2,y+1);
    g.fillStyle='#4a5078';g.font=f2;g.fillText(t2,x-w/2+w1,y+1.4);
    g.textBaseline='alphabetic';
  }
  function crtajBubanj(g,d){ // Бубањ у зиду Пумпе: сам даје такт, два замаха на сваки откуцај
    var y=YH-(d-N.s),x=obala(d,0)-26,p=puls(N.t),b=N.bum,i,a,k;
    if(y<-50||y>H+50)return;
    g.save();g.translate(x,y);g.lineJoin='round';g.lineCap='round';
    krug2(g,0,0,21);g.fillStyle='#b5573a';g.strokeStyle='#3a1620';g.lineWidth=1.8;g.fill();g.stroke();
    krug2(g,0,0,16.5+p*1.2);g.fillStyle='#fff3d6';g.fill();g.stroke();
    g.lineWidth=1.1;for(i=0;i<8;i++){a=i*Math.PI/4+.39;g.beginPath();g.moveTo(Math.cos(a)*17.8,Math.sin(a)*17.8);g.lineTo(Math.cos(a)*20.6,Math.sin(a)*20.6);g.stroke();}
    if(b<.5){g.strokeStyle='rgba(181,87,58,'+(.6*(1-b/.5)).toFixed(3)+')';g.lineWidth=1.6;krug2(g,0,0,4+b*24);g.stroke();}
    [[-1,b<.12],[1,b>.3&&b<.46]].forEach(function(q){ // палице: лева удара на први, десна на други замах
      var kraj=q[1]?7:11;
      g.save();g.rotate(q[0]*(q[1]?.5:.95));
      g.strokeStyle='#3a1620';g.lineWidth=4.2;g.beginPath();g.moveTo(0,25);g.lineTo(0,kraj);g.stroke();
      g.strokeStyle='#e9c48a';g.lineWidth=2.4;g.beginPath();g.moveTo(0,25);g.lineTo(0,kraj);g.stroke();
      krug2(g,0,kraj-1,3);g.fillStyle='#fff';g.strokeStyle='#3a1620';g.lineWidth=1.2;g.fill();g.stroke();
      g.restore();});
    g.restore();
    plocica(g,x+5,y+33,'Бубањ',8.5);
    if(b<.8){k=b<.34?Math.min(1,.5+b/.08):Math.min(1.15,.7+(b-.34)/.08)*(b>.6?1-(b-.6)/.2:1);
      if(k>.02){g.save();g.translate(x+38,y-24);g.rotate(-.12);g.scale(k,k);g.font='800 14px '+FONT;g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';
        g.strokeStyle='#3a1620';g.lineWidth=3.4;g.strokeText(b<.34?'Бум':'Бум-бум',0,0);g.fillStyle='#fff3d6';g.fillText(b<.34?'Бум':'Бум-бум',0,0);g.restore();g.textBaseline='alphabetic';}}
  }
  function putokaz(g,d,k,tekst){ // путоказ на цеви: куда води струја
    var y=YH-(d-N.s),w,x;
    if(y<-30||y>H+30)return;
    g.font='800 9px '+FONT;w=g.measureText(tekst).width+21;
    x=stegni(uStranu(k,obala(d,k),5+w/2),w/2+2,W-w/2-2);
    g.lineJoin='round';g.lineCap='round';
    g.strokeStyle='#4a3520';g.lineWidth=3;g.beginPath();g.moveTo(x,y+2);g.lineTo(x,y+15);g.stroke();
    g.fillStyle='#fbeccb';g.lineWidth=1.4;zaobljen(g,x-w/2,y-9,w,15,3.5);g.fill();g.stroke();
    g.fillStyle='#171c44';g.textAlign='left';g.textBaseline='middle';g.fillText(tekst,x-w/2+5,y-1.2);g.textBaseline='alphabetic';
    g.strokeStyle='#c8283c';g.lineWidth=1.8;g.beginPath();g.moveTo(x+w/2-8,y+2.2);g.lineTo(x+w/2-8,y-5);g.moveTo(x+w/2-11,y-2.2);g.lineTo(x+w/2-8,y-5.4);g.lineTo(x+w/2-5,y-2.2);g.stroke();
  }
  function crtajCilj(g,t){ // циљ: конопац са заставицама између два стуба; иза њега је слика места у које се стиже
    var d=N.d.duzina,y=YH-(d-N.s),l,r,i,k,x,yy;
    if(y<-70||y>H+50)return;
    l=obala(d,0)-2;r=obala(d,1)+2;g.lineJoin='round';g.lineCap='round';
    [l,r].forEach(function(x){g.fillStyle='#fff';g.strokeStyle='#171c44';g.lineWidth=1.5;zaobljen(g,x-3.5,y-30,7,34,3);g.fill();g.stroke();krug2(g,x,y-32,5);g.fillStyle='#ffcc33';g.fill();g.stroke();});
    g.strokeStyle='#171c44';g.lineWidth=1.4;g.beginPath();g.moveTo(l,y-27);g.quadraticCurveTo((l+r)/2,y-13,r,y-27);g.stroke();
    for(i=1;i<14;i++){k=i/14;x=l+(r-l)*k;yy=y-27+28*k*(1-k);
      g.fillStyle=ZASTAVICE[i%7];g.strokeStyle='#171c44';g.lineWidth=1;g.beginPath();g.moveTo(x-4.5,yy);g.lineTo(x+4.5,yy);g.lineTo(x+Math.sin(t*4+i)*1.2,yy+9);g.closePath();g.fill();g.stroke();}
  }

  function crtajKapiju(g,o,t){ // две табле преко целе струје: лик прође кроз једну
    var y=o.y,xs=[o.xl,o.x,o.xd],i,x0,x1,w,tekst,b,k,a,tw;
    for(i=0;i<2;i++){
      x0=xs[i]+(i?5:8);x1=xs[i+1]-(i?8:5);w=x1-x0;tekst=i?o.ds:o.l;b=KAPIJE[tekst.charAt(0)]||KAPIJE['+'];k=1;a=.88;
      if(o.st==='prosla'){if(o.strana===i){k=1+o.t*1.2;a=.88*(1-o.t/.45);}else a=.88*(1-o.t/.25);}
      if(a<=.01)continue;
      g.save();g.globalAlpha=a;
      g.fillStyle=b[0];g.globalAlpha=a*.3;g.fillRect(x0,y-1,w,6);g.globalAlpha=a; // сенка табле на води
      g.translate((x0+x1)/2,y-18);g.scale(k,k);
      zaobljen(g,-w/2,-16,w,32,9);g.fillStyle=b[0];g.strokeStyle='#171c44';g.lineWidth=2;g.lineJoin='round';g.fill();g.stroke();
      g.fillStyle='rgba(255,255,255,.26)';zaobljen(g,-w/2+4,-13,w-8,9,4.5);g.fill();
      g.font='800 22px '+FONT;g.textAlign='center';g.textBaseline='middle';tw=g.measureText(tekst).width;
      g.strokeStyle='#171c44';g.lineWidth=3.6;g.strokeText(tekst,-8,1.5);g.fillStyle=b[1];g.fillText(tekst,-8,1.5);g.textBaseline='alphabetic';
      krug2(g,tw/2+3,1,5.6);g.fillStyle='#fff';g.strokeStyle='#171c44';g.lineWidth=1.3;g.fill();g.stroke(); // главица Обележивача: то се добија
      g.fillStyle='#171c44';krug2(g,tw/2+1.1,.2,.85);g.fill();krug2(g,tw/2+4.9,.2,.85);g.fill();g.fillStyle='#f2a0a8';krug2(g,tw/2+3,2,1.2);g.fill();
      g.restore();
    }
    for(i=0;i<3;i++){x0=xs[i]+(i===0?3:i===2?-3:0);a=y+Math.sin(t*3+i*2)*1; // плутаче које држе табле
      krug2(g,x0,a,5);g.fillStyle='#fff';g.strokeStyle='#171c44';g.lineWidth=1.4;g.fill();g.stroke();
      g.fillStyle='#e0412f';g.beginPath();g.arc(x0,a,3.9,Math.PI,0);g.closePath();g.fill();}
  }
  function crtajGrudvu(g,o,t){ // грудва мрвица: слепљене мрвице које струја носи. Ипсилонке се на њу не лепе.
    var r=o.r,i,q;
    g.save();g.translate(o.x,o.y);
    g.strokeStyle='rgba(255,255,255,.22)';g.lineWidth=1.7;g.lineCap='round';g.beginPath();g.arc(0,3,r+5+Math.sin(t*3+o.f)*1.2,Math.PI*1.14,Math.PI*1.86);g.stroke(); // струја се пред њом раздваја
    g.fillStyle='rgba(40,0,20,.2)';elipsa(g,0,r*.55,r*.95,r*.5);g.fill();
    g.rotate(Math.sin(t*.7+o.f)*.1);g.lineJoin='round';
    krug2(g,0,0,r*.74);g.fillStyle='#d9a45c';g.strokeStyle='#5f3d12';g.lineWidth=1.6;g.fill();g.stroke();
    for(i=0;i<o.oblik.length;i++){q=o.oblik[i];
      krug2(g,Math.cos(q[0])*r*.52,Math.sin(q[0])*r*.5,r*(q[1]+.16));g.fillStyle=i%2?'#e6b873':'#cf9649';g.fill();g.stroke();}
    krug2(g,-r*.08,-r*.06,r*.36);g.fillStyle='#e9c07f';g.fill();g.stroke();
    g.fillStyle='rgba(95,61,18,.4)';for(i=0;i<o.oblik.length;i++){q=o.oblik[i];krug2(g,Math.cos(q[0]+1)*r*q[2],Math.sin(q[0]+1)*r*q[2],r*.07);g.fill();}
    g.restore();
  }
  function crtajUljeza(g,o,t){
    var r=o.r,x=o.x,y=o.y+Math.sin(t*5+o.f)*1.3,b=ULJ[o.v],k,rr,i,q,bx,by;
    if(o.st==='puf'){k=o.t/.4;g.save();g.globalAlpha=Math.max(0,1-k);g.translate(x,y);g.scale(1+k*.6,1+k*.6);telo(g,o.v,r,0,b);g.restore();return;}
    if(o.st==='gut'){ // Гутач га је нашао и односи га
      k=o.t/.85;rr=Math.max(15,r*1.3)*(k<.22?k/.22:k<.62?1:Math.max(0,1-(k-.62)/.38));
      if(k<.3){g.save();g.translate(x,y);g.scale(1-k/.3,1-k/.3);telo(g,o.v,r,0,b);lice(g,r,0,.4,true);g.restore();}
      if(rr>1.5)gutac(g,x,y,rr,t,rr>9?'jede':'budan',0);
      return;}
    g.fillStyle='rgba(40,0,20,.2)';elipsa(g,x,y+r*.95,r*.8,r*.26);g.fill();
    g.save();g.translate(x,y);if(o.bljesak>0)g.scale(1.1,1.1);
    telo(g,o.v,r,Math.sin(t*1.3+o.f)*.25,b);lice(g,r,0,.5,o.st==='obel');
    for(i=0;i<o.nal.length;i++){q=o.nal[i];ipsilonka(g,Math.cos(q[0])*r*q[1],Math.sin(q[0])*r*q[1],.5,q[2]);}
    g.restore();
    if(o.st==='ide'){ // колико Ипсилонки му још треба
      bx=x+r*.8;by=y-r*.84;k=o.bljesak>0?1.2:1;
      krug2(g,bx,by,7.6*k);g.fillStyle='#fff';g.strokeStyle='#171c44';g.lineWidth=1.4;g.fill();g.stroke();
      g.fillStyle='#171c44';g.font='800 '+(o.treba>9?8.6:10)+'px '+FONT;g.textAlign='center';g.textBaseline='middle';g.fillText(o.treba,bx,by+.6);g.textBaseline='alphabetic';}
  }
  function crtajStvari(g,t){ // оно што плови ка лику, од даљег ка ближем
    var red=N.stv.slice().sort(function(a,b){return a.y-b.y;}),i,o,k;
    for(i=0;i<red.length;i++){o=red[i];
      if(o.y<-50)continue;
      if(o.sta==='uljez')crtajUljeza(g,o,t);
      else if(o.sta==='grudva')crtajGrudvu(g,o,t);
      else if(o.sta==='zvezda')zvezdica(g,o.x,o.y,t,o.f);
      else if(o.sta==='kuglica'){k=.5+.5*o.k;g.fillStyle='rgba(217,242,255,'+(.22+.1*Math.sin(t*6+o.f)).toFixed(3)+')';krug2(g,o.x,o.y,(o.r+3.6)*k);g.fill();kuglica(g,o.x,o.y+Math.sin(t*4+o.f)*.8,o.r*k);}
    }
  }
  function crtajUpute(g,t){ // кратак савет уз прву капију, првог уљеза и прву грудву
    var i,o,a,y;
    for(i=0;i<N.stv.length;i++){o=N.stv[i];if(!o.uput||o.st!=='ide'||o.y<44||o.y>YH-70)continue;
      a=Math.min(1,(o.y-44)/30,(YH-70-o.y)/30);y=o.y-(o.sta==='kapija'?46:o.r+20)+Math.sin(t*5)*1.5;
      if(y<50)continue;
      g.globalAlpha=Math.max(0,a);plocica(g,stegni(o.x,62,W-62),y,o.uput,10.5);g.globalAlpha=1;}
  }

  function pomagac(g,h,t){ // помагач: мали бели Обележивач на свом зрнцу. Док се плови види се отпозади, а на циљу се окрене.
    var s=h.t<.18?h.t/.18*1.2:h.t<.3?1.2-(h.t-.18)/.12*.2:1,y=h.y+Math.sin(t*5+h.f)*.9,l=!!N.slavi,sk=l?Math.abs(Math.sin(t*8+h.f))*5:0;
    g.save();g.translate(h.x,y);g.scale(s,s);
    g.fillStyle='rgba(40,0,20,.2)';elipsa(g,0,5.5,10,5.2);g.fill();
    zrnce(g,0,1,.56,h.crven,0,h.kug);
    g.translate(0,-1-sk);g.lineJoin='round';g.lineCap='round';
    if(h.baci>0||l){g.beginPath();g.moveTo(3,-7.5);g.lineTo(6.4,-13);if(l){g.moveTo(-3,-7.5);g.lineTo(-6.4,-13);} // рука која баца; на циљу су обе горе
      g.strokeStyle='#8f9ac8';g.lineWidth=3;g.stroke();g.strokeStyle='#fff';g.lineWidth=1.7;g.stroke();}
    g.fillStyle='#fff';g.strokeStyle='#8f9ac8';g.lineWidth=1.1;zaobljen(g,-3.7,-9.6,7.4,9.6,3.2);g.fill();g.stroke();
    if(l){g.fillStyle='#ecd9b0';zaobljen(g,-2.5,-6.6,5,5.6,1.5);g.fill();g.fillStyle='#e8455e';srce(g,0,-4,1.1);g.fill();}                      // кецеља са срцем, као на слици у атласу
    else{g.strokeStyle='#d9c08a';g.lineWidth=1.1;g.beginPath();g.moveTo(-2.4,-8.6);g.lineTo(2.4,-3.2);g.moveTo(2.4,-8.6);g.lineTo(-2.4,-3.2);g.stroke();} // трегери кецеље на леђима
    krug2(g,0,-13.4,4.8);g.fillStyle='#fff';g.strokeStyle='#8f9ac8';g.lineWidth=1.1;g.fill();g.stroke();
    if(l){g.fillStyle='#171c44';krug2(g,-1.7,-14,.75);g.fill();krug2(g,1.7,-14,.75);g.fill();g.fillStyle='#f2a0a8';krug2(g,0,-12.5,1.2);g.fill();}
    g.restore();
  }
  function crtajDruzinu(g,t){
    var x=N.x,y=YH+Math.sin(t*4.2)*.8,nag=stegni(N.vx/1000,-.2,.2),o={smer:1,hod:0,ledja:true,nagib:nag*.8},i,h,k;
    var trepce=N.trep>0&&N.stanje==='tece'&&Math.floor(N.trep*11)%2;
    if(N.v>20){g.strokeStyle='rgba(255,255,255,'+(.2+.1*Math.sin(t*9)).toFixed(3)+')';g.lineWidth=2;g.lineCap='round';g.beginPath();g.ellipse(x,y+2,29,21,0,Math.PI*1.13,Math.PI*1.87);g.stroke();} // талас пред зрнцем
    if(trepce)g.globalAlpha=.4;
    g.fillStyle='rgba(40,0,20,.22)';elipsa(g,x,y+11,22,12);g.fill();
    zrnce(g,x,y+2,1.2,N.crven,nag*.6,N.kug);
    if(N.slavi){o.ledja=false;o.poza='slavi';o.hod=t*2.2;o.nagib=0;}
    else if(N.jao>0||N.stanje==='kraj'){o.ledja=false;o.poza='osam';}
    else if(N.ruka>0){o.poza='mase';o.hod=.25;}
    g.save();g.translate(x,y+2);g.scale(1.06,1.06);Igre.lik(g,P.lik,0,0,o);g.restore();
    g.globalAlpha=1;
    for(i=0;i<N.pom.length;i++){h=N.pom[i];if(h.t>0)pomagac(g,h,t);}
    if(!N.slavi){ // број изнад главе: колико вас баца Ипсилонке
      k=N.znT<.4?1+.55*Math.sin(Math.PI*N.znT/.4):1;
      g.save();g.translate(x,y-58);g.scale(k,k);
      krug2(g,0,0,10.5);g.fillStyle='#ffcc33';g.strokeStyle='#171c44';g.lineWidth=1.8;g.fill();g.stroke();
      g.fillStyle='#171c44';g.font='800 '+(N.n>9?11.5:13)+'px '+FONT;g.textAlign='center';g.textBaseline='middle';g.fillText(N.n,0,.8);g.textBaseline='alphabetic';
      g.restore();}
  }
  function crtajIpsilonke(g){
    var i,q,a;
    for(i=0;i<N.nal.length;i++){q=N.nal[i];if(!q.ziv)continue;
      a=Math.min(1,(DOMET-q.put)/50,q.put/16+.35);if(a<=0)continue;
      g.globalAlpha=a;ipsilonka(g,q.x,q.y,.62,Math.sin(q.u)*.35);}
    g.globalAlpha=1;
  }
  function crtajSitnice(g,t){ // куглице у лету, честице и натписи
    var i,q,k,p,n,nw,nx,ny;
    for(i=0;i<N.dar.length;i++){q=N.dar[i];k=glatko(q.t/q.T);p=gde(q.ko);kuglica(g,q.x0+(p[0]+7-q.x0)*k,q.y0+(p[1]-6-q.y0)*k-Math.sin(Math.PI*k)*14,5-k*1.3);}
    for(i=0;i<N.cestice.length;i++){q=N.cestice[i];k=q.t/q.T;
      if(q.prsten){g.strokeStyle='rgba('+q.b+','+((1-k)*.95).toFixed(3)+')';g.lineWidth=1.8;krug2(g,q.x,q.y,4+k*10);g.stroke();}
      else{g.globalAlpha=Math.max(0,1-k);g.fillStyle=q.b;krug2(g,q.x,q.y,2.5*(1-k*.5));g.fill();g.globalAlpha=1;}}
    g.textAlign='center';g.lineJoin='round';
    for(i=0;i<N.natpisi.length;i++){n=N.natpisi[i];g.font='800 '+(13*n.vel).toFixed(1)+'px '+FONT;
      nw=g.measureText(n.tekst).width/2+6;nx=stegni(n.x,nw,W-nw);ny=Math.max(46,n.y)-Math.min(1,n.t/.9)*20;
      g.globalAlpha=Math.max(0,Math.min(1,(1-n.t/n.T)*3));
      g.strokeStyle='#171c44';g.lineWidth=3.2*Math.sqrt(n.vel);g.strokeText(n.tekst,nx,ny);g.fillStyle=n.boja;g.fillText(n.tekst,nx,ny);}
    g.globalAlpha=1;
  }

  function pilula(g,x,w){g.fillStyle='#171c44';zaobljen(g,x,8,w+4,24,7);g.fill();g.fillStyle='#fff8e6';zaobljen(g,x+2,10,w,20,5.5);g.fill();}
  function crtajVrh(g,t){ // бројачи и мала мапа пута изнад струје
    var d=N.d,m=d.mesta,x0=92,x1=304,y=20,i,k,x,a,gr,M;
    pilula(g,8,50);
    for(i=0;i<3;i++){g.globalAlpha=i<N.zv?1:.25;g.fillStyle=i<N.zv?'#ffcc33':'#8a8fb0';g.strokeStyle=i<N.zv?'#9a6200':'#4d5270';g.lineWidth=1.1;g.lineJoin='round';zvezda(g,21+i*14.5,20,6.2,0);g.fill();g.stroke();}
    g.globalAlpha=1;
    // мала мапа: од места са ког се кренуло до места у које се плови, и зрнце које показује докле се стигло
    g.lineCap='round';g.strokeStyle='#171c44';g.lineWidth=12;g.beginPath();g.moveTo(x0,y);g.lineTo(x1,y);g.stroke();
    g.strokeStyle='#fff8e6';g.lineWidth=9;g.beginPath();g.moveTo(x0,y);g.lineTo(x1,y);g.stroke();
    gr=g.createLinearGradient(x0,0,x1,0);for(i=0;i<=4;i++)gr.addColorStop(i/4,bojaReke(d.duzina*i/4));
    g.strokeStyle=gr;g.lineWidth=6;g.beginPath();g.moveTo(x0,y);g.lineTo(x1,y);g.stroke();
    g.fillStyle='#fff8e6';for(i=1;i<m.length;i++){krug2(g,x0+(x1-x0)*stegni(m[i].od/d.duzina,0,1),y,2);g.fill();}
    nalepnica(g,slikeM[m[0].id],x0-14,y,9.5,true);      // место са ког се кренуло
    k=stegni(N.s/(d.duzina-STAJE),0,1);x=x0+(x1-x0)*k;
    zrnce(g,x,y-.5,.5,N.crven,0,false);
    nalepnica(g,slikeM[m[m.length-1].id],336,24-(N.slavi?Math.abs(Math.sin(N.st*7))*5:0),15,true); // место у које се плови
    // име места поред ког се управо плови: кад се у њега уплови, на великој табли, а после тога ситно испод мале мапе
    M=m[N.mesto];k=YH-(d.duzina+USCE+SLIKA_H-N.s); // горња ивица слике одредишта: кад дође под врх поља, ситно име се склони, јер исто пише на слици
    if(!(faza==='igra'&&N.mestoT<3.4)){a=(faza==='igra'?Math.min(1,(N.mestoT-3.4)/.4):1)*Math.max(stegni((14-k-SLIKA_H)/16,0,1),stegni((k-52)/16,0,1));if(a>0){g.globalAlpha=a;plocica(g,(x0+x1)/2,42,M.ime,9.5);g.globalAlpha=1;}}
    else{k=N.mestoT;a=Math.min(1,k/.25,(3.4-k)/.4);
      g.save();g.globalAlpha=Math.max(0,a);natpisMesta(g,W/2,58-(1-glatko(k/.3))*14,M.ime,M.telo,13);g.restore();}
    // на почетку: како се управља
    if(faza==='igra'&&N.stanje==='tece'&&N.pomerio<.5&&N.ig>.7&&N.ig<14){
      k=Math.sin(t*4.5);a=Math.min(1,(N.ig-.7)/.4);g.globalAlpha=a;
      g.strokeStyle='#fff8e6';g.lineWidth=3.4;g.lineCap='round';g.lineJoin='round';
      [-1,1].forEach(function(s){var ux=N.x+s*(40+Math.max(0,k*s)*9);g.beginPath();g.moveTo(ux-s*5,YH-9);g.lineTo(ux+s*3,YH-1);g.lineTo(ux-s*5,YH+7);g.stroke();});
      plocica(g,stegni(N.x,74,W-74),YH+44,dodir?'Вуци лево-десно':'Стрелице или миш',10.5);
      g.globalAlpha=1;}
  }

  function slika(){
    var g=c,t=N.t,i,o;
    g.setTransform(raz,0,0,raz,0,0);
    g.globalAlpha=1;g.textBaseline='alphabetic';
    g.save();
    if(N.tres>0)g.translate(Math.sin(t*95)*N.tres*14,0);
    obaleNaEkranu();
    crtajReku(g);
    crtajObale(g,t);
    crtajStvari(g,t);
    crtajDruzinu(g,t);
    crtajIpsilonke(g);
    for(i=0;i<N.stv.length;i++){o=N.stv[i];if(o.sta==='kapija'&&o.y>-50)crtajKapiju(g,o,t);}
    crtajUpute(g,t);
    crtajSitnice(g,t);
    g.restore();
    crtajVrh(g,t);
  }
  function crtaj(){
    if(!N)return;
    try{slika();}catch(e){platno.width=platno.width;throw e;} // после грешке у цртежу платно се враћа на почетак, да заостали исечак не поквари следеће слике
  }

  /* ---------- ток игре ---------- */
  // Струја тече и иза табли (избор лика, увод, крај нивоа), а стане само у паузи и кад се игра не види.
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
    if(faza==='meni'){stanjeEl.innerHTML='<h1>Низ Црвену линију</h1>';return;}
    var s='';for(var i=0;i<SRCA;i++)s+='<i'+(i<srca?'':' class="nema"')+'></i>';
    stanjeEl.innerHTML='<button type="button" class="u-stani" aria-label="Пауза"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8.5 5.5v13M15.5 5.5v13"/></svg></button><span>Ниво <b>'+(nivo+1)+'</b></span><span class="u-srca" role="img" aria-label="Срца: '+srca+'">'+s+'</span><span>Поени: <b class="nl-poeni">'+poeni+'</b></span>';
  }
  function crtajPoene(){var b=stanjeEl.querySelector('.nl-poeni');if(b)b.textContent=poeni;}
  // Табле су исте као у игрици „Уз мердевине” (класе u-). Текст долеће део по део (.u-red), а прескакање је у два корака:
  // први размак, Ентер или додир табле покаже цео текст, а други води даље. Дугме на табли ради у било ком часу.
  var redBr=0,redSat=null,redTaster=-1e9,tablaOd=0;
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
  function imeNivoa(){var d=NIVOI[nivo];return (NIVOI.length>1?'Ниво '+(nivo+1):'Пробни ниво')+': <b>'+esc(d.ime)+'</b> ('+esc(d.telo)+')';}
  function meni(){
    faza='meni';crtajStanje();
    nivo=0;ucitaj(nivo);crtaj();pokreni();
    tabla('<h2>Низ Црвену линију</h2><p class="u-opis">Плови на црвеном зрнцу кроз Телоград. Ипсилонке лете саме, а ти само водиш зрнце.</p>'+
      // избор лика има своје питање изнад сличица, да се не превиди
      '<div class="nl-izbor"><span class="nl-ko" id="nl-ko">Ко плови?</span><div class="u-likovi" role="group" aria-labelledby="nl-ko">'+['plavka','mracko'].map(function(k){
        return '<button type="button" data-lik="'+k+'" aria-pressed="'+(P.lik===k)+'"><img src="'+likSlika(k)+'" alt="" width="240" height="240"><b>'+LIK[k].ime+'</b></button>';}).join('')+'</div></div>'+
      '<p class="t-sitno" id="nl-odakle">'+imeNivoa()+'</p>'+
      '<p class="t-sitno u-komande">'+(dodir?'Вуци прст лево-десно.':'Стрелице лево и десно, или миш.')+(P.naj?' Најбоље до сада: <b>'+P.naj+'</b>.':'')+'</p>'+
      '<div class="t-dugmad"><button type="button" class="dugme dugme-glavno" data-sta="nova">Крени</button></div>','meni');
  }
  function uvod(){
    faza='uvod';ucitaj(nivo);srca=SRCA;poeniNaPocetku=poeni;crtajStanje();crtaj();pokreni();
    var d=N.d,K=dodir?'Вуци прст лево-десно и води зрнце.':'Стрелицама или мишем води зрнце лево-десно.';
    tabla('<div class="nl-put" aria-hidden="true"><img src="'+putMesta(d.mesta[0].id)+'" alt="" width="600" height="400"><i></i><img src="'+putMesta(d.mesta[d.mesta.length-1].id)+'" alt="" width="600" height="400"></div>'+
      '<p class="u-nivo">'+(NIVOI.length>1?'Ниво '+(nivo+1):'Пробни ниво')+(krug>1?' · круг '+krug:'')+'</p><h2>'+esc(d.ime)+' <small>('+esc(d.telo)+')</small></h2>'+
      '<p class="u-redovi">'+d.uvod.map(function(r){return '<span class="u-red">'+esc(r.replace('%K',K))+'</span>';}).join(' ')+'</p>'+
      '<p class="t-sitno u-preskoci">'+(dodir?'Додир: прескочи':'Размак: прескочи')+'</p>'+
      '<div class="t-dugmad"><button type="button" class="dugme dugme-glavno" data-sta="igraj">Крени</button></div>','uvod');
  }
  function igraj(){
    var nastavak=faza==='pauza';
    clearTimeout(redSat);ploca.hidden=true;faza='igra';tast.levo=tast.desno=false;prst=null;
    if(nastavak)N.polako=1;
    crtajStanje();pokreni();
  }
  function pauza(){
    if(faza!=='igra')return;
    radi=false;faza='pauza';tast.levo=tast.desno=false;prst=null;
    tabla('<h2>Пауза</h2><div class="t-dugmad"><button type="button" class="dugme dugme-glavno" data-sta="nastavi">Настави</button><button type="button" class="dugme" data-sta="meni">Почетак</button></div>','pauza');
  }
  function rekord(){if(poeni>P.naj){P.naj=poeni;Igre.sacuvaj();return true;}return false;}
  function vrh(){ // стигло се: ко је житељ тог места, звездице и награда
    faza='vrh';
    var d=N.d,z=Igre.zitelj(d.zitelj),zv=N.zv,sve=zv>=3,bonus=300+srca*100+(sve?200:0)+N.n*10;
    poeni+=bonus;crtajStanje();
    var nov=z?Igre.upoznao(z):false,poslednji=nivo===NIVOI.length-1;
    P.pr[d.id]=1;if(sve)P.zv[d.id]=1;Igre.sacuvaj();
    rekord();Igre.zraci(polje);if(poslednji)Igre.zvuk('kraj');
    tabla('<div class="nl-stigli"><img class="nl-slika" src="'+putMesta(d.mesta[d.mesta.length-1].id)+'" alt="" width="600" height="400">'+
      (z?'<img class="u-zitelj" src="'+Igre.slika(z.br)+'" alt="" width="192" height="192">':'')+'</div>'+
      '<div class="u-redovi"><div class="u-red"><p class="u-nivo">'+esc(d.kraj)+'</p>'+
      (z?'<h2>'+esc(z.ime)+'</h2><p>'+esc(z.sta)+'</p>'+(nov?'<p class="t-nov">Ново у албуму</p>':''):'')+'</div>'+
      '<p class="t-sitno u-red">Звездице: '+zv+' од 3'+(sve?' (све!)':'')+' · Дружина: '+N.n+' · Награда: '+bonus+'</p></div>'+
      '<div class="t-dugmad"><button type="button" class="dugme dugme-glavno" data-sta="dalje">'+(poslednji?'Даље':'Следећи ниво')+'</button></div>','vrh');
  }
  function dalje(){
    if(nivo<NIVOI.length-1){nivo++;uvod();return;}
    faza='kraj';
    tabla('<h2>'+(NIVOI.length>1?'Цео пут је иза тебе!':'Пробни ниво је пређен!')+'</h2><div class="u-redovi"><p class="u-red">Поени: <b>'+poeni+'</b>.'+(poeni>=P.naj?' То ти је најбоље до сада!':' Најбоље до сада: '+P.naj+'.')+'</p>'+
      '<p class="t-sitno u-red">'+(NIVOI.length>1?'':'Остали нивои још нису направљени. ')+'У следећем кругу струја је бржа.</p></div>'+
      '<div class="t-dugmad"><button type="button" class="dugme dugme-glavno" data-sta="krug">Још један круг</button><button type="button" class="dugme" data-sta="meni">Почетак</button></div>','kraj');
  }
  function krajIgre(){
    faza='kraj';rekord();
    tabla('<h2>'+LIK[P.lik].ostao+' без срца</h2><p>Поени: <b>'+poeni+'</b>. Најбоље до сада: '+P.naj+'.</p>'+
      '<div class="t-dugmad"><button type="button" class="dugme dugme-glavno" data-sta="opet">Пробај поново</button><button type="button" class="dugme" data-sta="meni">Почетак</button></div>','kraj');
  }
  ploca.addEventListener('click',function(e){
    var b=e.target.closest('button');
    if(!b){if(performance.now()-tablaOd<400)return; // прст који је још на пољу не сме да прескочи таблу која се тек појавила
      if(redoviTeku())redoviSvi();else napred();return;}
    if(b.dataset.lik){P.lik=b.dataset.lik;Igre.sacuvaj();ploca.querySelectorAll('[data-lik]').forEach(function(x){x.setAttribute('aria-pressed',x===b);});crtaj();return;}
    var sta=b.dataset.sta;
    if(e.detail===0&&performance.now()-redTaster<600)return; // размак је већ обрађен на тастатури, па не сме да „кликне” и дугме
    if(sta==='nova'){nivo=0;krug=1;poeni=0;uvod();}
    else if(sta==='igraj')igraj();
    else if(sta==='nastavi')igraj();
    else if(sta==='meni')meni();
    else if(sta==='dalje')dalje();
    else if(sta==='krug'){krug++;nivo=0;uvod();}
    else if(sta==='opet'){poeni=poeniNaPocetku;uvod();}
  });
  stanjeEl.addEventListener('pointerdown',function(e){if(e.target.closest('.u-stani')){e.preventDefault();pauza();}});
  stanjeEl.addEventListener('click',function(e){if(e.target.closest('.u-stani'))pauza();});

  /* ---------- команде: тастатура, миш и прст ---------- */
  // Тастатура: стрелице или A и D (по месту тастера, па раде и са ћирилицом). Миш: зрнце иде за показивачем. Прст: зрнце се помера колико и прст, где год да је прст на пољу.
  var TASTERI={ArrowLeft:'levo',ArrowRight:'desno',KeyA:'levo',KeyD:'desno'},tastKad=0,prst=null;
  function upravljaSe(){return faza==='igra'&&N&&N.stanje==='tece';}
  function naX(e){var r=platno.getBoundingClientRect();return (e.clientX-r.left)/Math.max(1,r.width)*W;}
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
    if(s){e.preventDefault();tast[s]=true;tastKad=performance.now();}
    else if(e.key==='Escape'||e.code==='KeyP')pauza();
    else if(razmak||e.key==='ArrowUp'||e.key==='ArrowDown')e.preventDefault();
  });
  window.addEventListener('keyup',function(e){
    var s=TASTERI[e.code]||TASTERI[e.key];if(s)tast[s]=false;
    if((e.key===' '||e.key==='Spacebar'||e.key==='Enter')&&performance.now()-redTaster<600)e.preventDefault(); // да пуштање размака не „кликне” дугме
  });
  window.addEventListener('blur',function(){tast.levo=tast.desno=false;});
  document.addEventListener('visibilitychange',function(){
    if(document.hidden)pauza();
    else if(!prikaz.hidden&&N&&faza!=='pauza')pokreni();
  });
  teren.addEventListener('pointerdown',function(e){
    if(!upravljaSe()||e.target.closest('.u-ploca'))return;
    if(e.pointerType==='mouse'){if(e.button===0){N.tx=naX(e);N.pomerio+=.2;}return;}
    prst={id:e.pointerId,x:e.clientX};e.preventDefault();
  });
  window.addEventListener('pointermove',function(e){
    if(!upravljaSe())return;
    if(e.pointerType==='mouse'){ // миш води зрнце док је показивач над пољем; одмах после стрелица се не рачуна, да га случајан трзај не помери
      if(!teren.contains(e.target)||e.target.closest('.u-ploca')||performance.now()-tastKad<350)return;
      N.tx=naX(e);N.pomerio+=.04;return;}
    if(!prst||e.pointerId!==prst.id)return;
    var r=platno.getBoundingClientRect(),dx=(e.clientX-prst.x)/Math.max(1,r.width)*W;
    prst.x=e.clientX;N.tx=stegni(N.tx+dx*1.15,obala(N.s,0)+IVICA,obala(N.s,1)-IVICA);N.pomerio+=Math.abs(dx)/40;
  });
  function pusti(e){if(prst&&e.pointerId===prst.id)prst=null;}
  window.addEventListener('pointerup',pusti);window.addEventListener('pointercancel',pusti);
  platno.addEventListener('contextmenu',function(e){e.preventDefault();});
  // Савети за прст се покажу и на уређају који се није јавио као екран на додир.
  window.addEventListener('touchstart',function(){if(!dodir){dodir=true;teren.classList.add('dodir');}},{passive:true});
  teren.classList.toggle('dodir',dodir);

  /* ---------- мере ---------- */
  function meri(){
    if(prikaz.hidden)return;
    polje.style.width=polje.style.height='0px';
    var s=sto.getBoundingClientRect();
    H=stegni(Math.round(W*s.height/Math.max(1,s.width)/8)*8,VISINA[0],VISINA[1]);YH0=H-ODOZDO;kamera(); // на високом екрану поље је више, па се види даље низ струју
    var k=Math.min(s.width/W,s.height/H),w=Math.max(120,Math.floor(W*k)),h=Math.round(w*H/W);
    polje.style.width=w+'px';polje.style.height=h+'px';
    var dpr=Math.min(window.devicePixelRatio||1,2);
    platno.width=Math.round(w*dpr);platno.height=Math.round(h*dpr);raz=platno.width/W;
    crtaj();
  }
  Igre.igre.plovidba={otvori:function(){
    meri();
    if(faza==='meni'||!N)meni();else if(faza==='igra')pauza();else{crtaj();if(faza!=='pauza')pokreni();}
  },meri:meri};
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(function(){if(!radi)crtaj();});
})();

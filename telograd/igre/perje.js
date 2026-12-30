// Перје лети: орао крсташ једри изнад језера, а јато врана кружи изнад њега и хоће да га отера.
// Птице се обрушавају једна по једна. Орао их одува замахом крила: птица изгуби перо и одлети кући, нико не страда.
// Замах троши залихе (чува их Лептин), а у топлом ваздуху изнад ливаде и стене орао једри и залихе се пуне.
// Орлу се гледа преко леђа: он је доле и близу, јато је горе и даље. Поље је 360×540, а орао једри на висини OY.
// Ниво се додаје у низ NIVOI: сваки налет јата је списак прстенова у којима птице круже (talasi). Мере тежина су у MERE.
(function(){
  var $=Igre.$,esc=Igre.esc,P=Igre.pamti.perje;
  var prikaz=$('p-perje'),teren=$('pj-teren'),sto=$('pj-sto'),polje=$('pj-polje'),platno=$('pj-platno'),ploca=$('pj-ploca'),stanjeEl=$('pj-stanje');
  var c=platno.getContext('2d');
  var W=360,H=540,KORAK=1/120;
  var OY=438;                           // висина на којој орао једри
  var ZEMLJA=474;                       // одатле надоле су брда, шума и језеро
  var SRCA=3;
  var RUB=44;                           // орао не прилази ивици поља ближе од овога, да му се крило види
  var BRZ=270,BRZ_MIS=620;              // колико брзо орао клизи: на тастатури, и кад иде за мишем или прстом
  var LET=520;                          // колико брзо лети налет ветра
  var DOMET=46;                         // налет ветра настаје оволико изнад орла: птицу која је већ ближе одбија само окрет
  var OKRET=.6;                         // колико траје окрет
  var DUGME={x:W-31,y:H-31,r:23};       // дугме за окрет, нацртано у пољу
  var LIK={plavka:{ime:'Плавка'},mracko:{ime:'Мрачко'}};
  if(!LIK[P.lik])P.lik=LIK[Igre.pamti.merd.lik]?Igre.pamti.merd.lik:'plavka'; // исти лик као у игрици „Уз мердевине”, док се не изабере други
  P.pr=P.pr||{};P.zv=P.zv||{};P.nau=P.nau||{}; // по имену нивоа: пређен, и пређен са све три звездице; nau: који су савети већ научени

  /* ---------- тежине ---------- */
  // sn: колико залиха стаје; regen: колико се саме врате у секунди; term: колико се у секунди напуни у топлом ваздуху; termSir: пола ширине топлог стуба;
  // termT: [колико секунди стуб траје, колико га нема]; hlad: размак између два замаха; hitaca: колико налета ветра лети одједном; sir: пола ширине налета;
  // brz: колико брзо јато кружи; prvi: после колико секунди се обруши прва птица у првом налету; obrT: на колико секунди се нека птица обруши; obrMax: колико их се обрушава одједном; najava: колико дуго птица најављује обрушавање;
  // obrV: брзина обрушавања; prati: колико птица у паду још скреће за орлом; okHlad: на колико секунди орао може да се окрене;
  // gavT, gavV, gavPrati: вођа јата: на колико секунди се обруши, колико брзо пада и колико брзо се пре тога намешта изнад орла; zvPad: брзина којом пада звездица; zvPok: колико пута се звездица нуди у једном налету.
  var MERE=[
    {sn:14,regen:.8,term:8,termSir:40,termT:[10,1.2],hlad:.2,hitaca:4,sir:21,brz:1,prvi:5.5,obrT:[3.6,5.4],obrMax:1,najava:.85,obrV:130,prati:0,okHlad:4,gavT:[5,6.5],gavV:300,gavPrati:55,zvPad:44,zvPok:3},
    {sn:12,regen:.35,term:7,termSir:36,termT:[8,2.5],hlad:.2,hitaca:4,sir:18,brz:1.35,prvi:3.5,obrT:[1.8,3],obrMax:2,najava:.65,obrV:195,prati:35,okHlad:6,gavT:[3.6,4.8],gavV:400,gavPrati:95,zvPad:56,zvPok:2},
    {sn:8,regen:.15,term:6,termSir:32,termT:[6,4.5],hlad:.2,hitaca:4,sir:15,brz:1.7,prvi:2.5,obrT:[1,1.9],obrMax:3,najava:.5,obrV:250,prati:70,okHlad:8,gavT:[2.6,3.6],gavV:500,gavPrati:140,zvPad:70,zvPok:1}];
  var tez=0,U=P,M=MERE[0];
  function postaviTezinu(t){tez=t===1||t===2?t:0;M=MERE[tez];U=Igre.uspeh(P,tez);}
  postaviTezinu(P.tez);

  /* ---------- нивои ---------- */
  // talasi: сваки налет јата је списак прстенова. У прстену птице круже једна за другом: ptice је низ знакова (v сива врана, s сврака, . празно место),
  // rx и ry су полупречници прстена, cy његова висина, а w брзина кружења (са знаком минус кружи на другу страну).
  // vodja: {treba, cy}: гавран у средини јата, одлази тек кад изгуби толико пера. Кад он оде, оде и јато.
  // izvori: места са којих се диже топао ваздух. Изнад воде га нема.
  // tez: [измене за „Средње”, измене за „Тешко”].
  var NIVOI=[
    {id:'krstas',ime:'Орао над језером',telo:'орао крсташ',zitelj:'Чувар залиха Лептин',
     izvori:[{x:64},{x:294}],
     uvod:['Орао крсташ кружи изнад језера. Вране га се боје, па хоће да га отерају!',
       '%K Налет ветра одува врану: она изгуби перо и оде кући.',
       'Махање троши залихе. У топлом ваздуху орао једри и одмара се.'],
     kraj:'Јато је одустало, а орао опет кружи у миру!',
     tacno:'Тачно је: вране у јату стварно терају орла, а орао стварно једри на топлом ваздуху. Да их одува крилима и да јато има вођу, смислили смо ми.',
     talasi:[
       {prstenovi:[{ptice:'vvvvvvv',rx:112,ry:42,cy:150,w:.3}]},
       {prstenovi:[{ptice:'vvvvvvvv',rx:122,ry:50,cy:160,w:.3},{ptice:'sss',rx:50,ry:20,cy:150,w:-.5}]},
       {vodja:{treba:6,cy:116},prstenovi:[{ptice:'vvsvvsvvs',rx:108,ry:52,cy:156,w:.32}]}],
     tez:[{talasi:[
         {prstenovi:[{ptice:'vvvvvvvvvv',rx:122,ry:48,cy:156,w:.3}]},
         {prstenovi:[{ptice:'vvvvvvvvvv',rx:126,ry:54,cy:164,w:.3},{ptice:'ssss',rx:54,ry:22,cy:152,w:-.5}]},
         {vodja:{treba:9,cy:112},prstenovi:[{ptice:'vsvvsvvsvvsv',rx:118,ry:56,cy:158,w:.3}]}],
        uvod:['Орао крсташ кружи изнад језера. Вране га се боје, па хоће да га отерају!',
          '%K Налет ветра одува птицу: она изгуби перо и оде кући.',
          'Свраке се обрушавају цик-цак. Кад ти птица приђе сасвим близу, окрени се: %O']},
       {talasi:[
         {prstenovi:[{ptice:'vvvvvvvvvv',rx:126,ry:50,cy:160,w:.3},{ptice:'ssss',rx:56,ry:22,cy:150,w:-.5}]},
         {prstenovi:[{ptice:'vvsvvsvvsvvs',rx:128,ry:56,cy:166,w:.3},{ptice:'sssss',rx:58,ry:24,cy:152,w:-.5}]},
         {vodja:{treba:13,cy:108},prstenovi:[{ptice:'vsvsvsvsvsvsvs',rx:124,ry:58,cy:160,w:.3},{ptice:'vvvv',rx:50,ry:18,cy:176,w:-.55}]}],
        uvod:['Орао крсташ кружи изнад језера. Вране га се боје, па хоће да га отерају!',
          '%K Налет ветра одува птицу: она изгуби перо и оде кући.',
          'Пази: обрушавају се по три одједном, а топлог ваздуха понекад нема. Чувај залихе!']}]}
  ];
  function opisNivoa(i){
    var d=NIVOI[i],o={},t=tez&&d.tez&&d.tez[tez-1],k;
    for(k in d)o[k]=d[k];
    if(t)for(k in t)o[k]=t[k];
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
  // команде: тастери, држи ли се замах, кратак притисак, x ка ком орао иде (миш, прст), тражен окрет, и да ли орао сам маше кад има кога пред собом (прст)
  var K={levo:false,desno:false,puca:false,tap:0,cilj:null,okret:false,sam:false};

  function stegni(v,a,b){return v<a?a:v>b?b:v;}
  function glatko(u){return u*u*(3-2*u);}
  function izmedju(a,b){return a+(b-a)*sl();}
  var seme=1;
  function sl(){ // насумичан број од 0 до 1; за исто семе увек исти низ, да се ниво у проби може поновити
    seme=(seme+0x6D2B79F5)|0;var t=Math.imul(seme^(seme>>>15),1|seme);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296;
  }
  function krugBrze(){return Math.min(1.5,1+(krug-1)*.1);} // у сваком следећем кругу све је мало брже
  function duzina(x,y){return Math.sqrt(x*x+y*y);}

  function ucitaj(i,semeZa){
    var d=opisNivoa(i),j;
    seme=(semeZa||Math.floor(Math.random()*4294967296))|0;
    N={d:d,t:0,stanje:'predah',st:0,talas:-1,u:[],R:[],cx:W/2,n0:1,nal:[],natpisi:[],cestice:[],oblaci:[],
      p:{x:W/2,v:0,smer:1,hlad:0,zam:9,nr:0,osam:0,t:0,sn:M.sn,ok:0,okH:0,term:0,gl:0,punio:0,prazno:-9,umor:0},
      T:{i:0,k:0,st:'pauza',t:M.termT[1]-1.2,x:d.izvori[0].x},
      obrT:3,gavT:5,zvezda:null,zvT:false,zvUT:false,zvPok:0,zvCek:4,zv:0,razbeg:0,
      trese:0,blesak:0,niz:0,najNiz:0,oterano:0,uTalasu:0,ukTalas:1,zvukT:-9,savet:null,
      zamaha:0,pogodaka:0,okreta:0,udarci:{vrana:0,svraka:0,gavran:0}};
    for(j=0;j<4;j++)N.oblaci.push({x:sl()*W,y:70+j*74+sl()*26,s:.7+sl()*.7,v:4+sl()*5});
    pozadina=null;
    slikaZitelja(d.zitelj);
  }
  function slikaZitelja(ime){
    var z=Igre.zitelj(ime);if(!z||slike[ime])return;
    var s=new Image();s.onload=function(){if(!radi)crtaj();};s.src=Igre.slika(z.br);slike[ime]=s;
  }

  /* ---------- јато ---------- */
  // Прстен се види искоса, па је на слици елипса: птице у њеном доњем делу су ближе орлу, па су веће и ниже.
  function novaPtica(v,pr,a,n,odmah){
    return{v:v,pr:pr,a:a,x:0,y:-40,s:1,st:odmah?'krug':'ulaz',t:-n*.07,od:Math.cos(a)<0?0:1,hp:1,f:sl()*6,mah:sl()*6,trza:0,rot:0,zv:false,velik:0,gur:0,dx:0,ox:0,oxC:0};
  }
  function noviTalas(i,odmah){ // ново јато долеће преко брда и почиње да кружи
    var t=N.d.talasi[i],n=0;
    N.talas=i;N.u=N.u.filter(function(u){return u.st==='bezi';});
    N.R=t.prstenovi.map(function(r){return{rx:r.rx,ry:r.ry,cy:r.cy,w:r.w*M.brz*krugBrze(),a:sl()*6.283};});
    t.prstenovi.forEach(function(r,j){
      var m=r.ptice.length,k,v;
      for(k=0;k<m;k++){v='vs'.indexOf(r.ptice.charAt(k));if(v<0)continue;N.u.push(novaPtica(v,j,k*6.283/m,n,odmah));n++;}
    });
    if(t.vodja){var g=novaPtica(9,-1,0,n,odmah);g.velik=1;g.hp=g.treba=t.vodja.treba;g.cy=t.vodja.cy;g.t=-.5;g.px=W/2;N.u.push(g);n++;}
    N.n0=n;N.ukTalas=n;N.uTalasu=0;
    N.stanje='tece';N.st=0;N.obrT=i?izmedju(2.6,3.4):M.prvi;N.gavT=izmedju(4.5,5.5);N.zvT=false;N.zvUT=false;N.zvPok=0;N.zvCek=izmedju(3,5);N.razbeg=0;
    N.u.forEach(function(u){if(u.st==='krug')naMesto(u);});
    if(!odmah){natpis(W/2,250,'Налет '+(i+1),1.5,1);Igre.zvuk([[233,0,.1,.05],[196,.11,.12,.05],[233,.3,.1,.05],[196,.41,.14,.05]]);}
  }
  function ziv(u){return u.st!=='bezi';}       // још је ту: налет није готов док ту није нико
  function mesto(u){ // где је птици место у јату: [x, y, величина]
    if(u.velik)return[N.cx+Math.sin(N.t*.7)*26+u.ox,u.cy+Math.sin(N.t*1.3)*5,1];
    var R=N.R[u.pr],a=R.a+u.a,s=Math.sin(a);
    return[N.cx+Math.cos(a)*R.rx,R.cy+s*R.ry,.9+.14*s];
  }
  function naMesto(u){var m=mesto(u);u.x=m[0];u.y=m[1];u.s=m[2];}
  function meta(u){return u.st!=='bezi'&&u.y>40&&u.y<OY-DOMET+13;} // налет ветра може да је дохвати
  function polaSirine(u){return u.velik?23:11*u.s;}
  function kreniObr(u){ // птица се обрушава на место где је орао сада; орао се склони или је одува
    var p=N.p,d;
    u.st='obr';u.t=0;u.x0=u.x;u.y0=u.y;u.s0=u.s;u.px=u.x;u.py=u.y;
    u.tx=stegni(p.x,RUB,W-RUB);
    u.str=Math.abs(u.x-u.tx)<30?(sl()<.5?-1:1):(u.x<u.tx?-1:1);   // са које стране прави лук
    d=duzina(u.tx-u.x,OY-u.y);
    u.D=d*1.12/(M.obrV*krugBrze()*(u.v===1?1.15:1));
    Igre.zvuk(u.v===1?[[988,0,.05,.045],[784,.06,.05,.045],[988,.12,.05,.045]]:[[311,0,.09,.06],[233,.09,.14,.06]]);
  }
  function obrusavanja(dt){ // с времена на време нека птица изађе из јата и обруши се
    var n=0,L,u,ost=0,g=null;
    N.u.forEach(function(u){if(!ziv(u))return;if(u.velik){g=u;return;}ost++;if(u.st==='sprema'||u.st==='obr')n++;});
    N.obrT-=dt;
    if(N.obrT<=0){
      N.obrT=izmedju(M.obrT[0],M.obrT[1])*(.6+.4*ost/N.n0)/krugBrze(); // што их је мање, чешће нападају
      if(n<M.obrMax){
        L=N.u.filter(function(u){return u.st==='krug'&&!u.velik&&!u.zv;});
        if(L.length){u=L[Math.floor(sl()*L.length)];u.st='sprema';u.t=0;Igre.zvuk([[262,0,.08,.05],[208,.1,.12,.05]]);
          savet('okret',dodir?'Обрушава се! Склони се или додирни дугме':'Обрушава се! Склони се или притисни ↓',2.6);}
      }
    }
    if(g&&g.st==='krug'){
      N.gavT-=dt;
      if(N.gavT<=0){N.gavT=izmedju(M.gavT[0],M.gavT[1])/krugBrze();g.st='sprema';g.t=0;g.px=g.x;Igre.zvuk([[156,0,.14,.08],[131,.15,.2,.08]]);
        savet('okret',dodir?'Обрушава се! Склони се или додирни дугме':'Обрушава се! Склони се или притисни ↓',2.6);}
    }
  }
  function sudar(u){ // птица је стигла до орла
    var p=N.p;
    if(u.y<OY-20||u.y>OY+18||Math.abs(u.x-p.x)>(u.velik?27:20))return;
    if(p.ok>0){pogodi(u,true);return;}
    if(p.nr>0||N.stanje!=='tece')return;
    udar(u);
    if(!u.velik){u.st='vraca';u.t=0;u.x0=u.x;u.y0=u.y;}
  }
  function ptice(dt){
    var i,u,m,k,kk,q,x,y,a,R,p=N.p;
    for(i=0;i<N.R.length;i++)N.R[i].a+=N.R[i].w*dt;
    N.cx=W/2+Math.sin(N.t*.42)*20;
    for(i=N.u.length-1;i>=0;i--){u=N.u[i];
      u.mah+=dt*(u.st==='bezi'?17:u.velik?7:10);
      u.dx=u.lx===undefined?0:(u.x-u.lx)/dt;u.lx=u.x;                    // колико брзо иде у страну: по томе орао на додир процени кад да замахне
      if(u.velik)u.ox+=(u.oxC-u.ox)*Math.min(1,dt*5);
      if(u.trza>0)u.trza-=dt;
      if(u.gur>0)u.gur=Math.max(0,u.gur-dt*2.4);
      if(u.st==='krug')naMesto(u);
      else if(u.st==='sprema'){u.t+=dt;m=mesto(u);
        if(u.velik){ // вођа се прво намести изнад орла, па пада право доле
          u.px+=stegni(p.x-u.px,-M.gavPrati*dt,M.gavPrati*dt);u.x=u.px;u.y=m[1]-glatko(Math.min(1,u.t/.5))*14;
          if(u.t>=M.najava+.55){u.st='obr';u.t=0;u.vy=70;Igre.zvuk([[196,0,.1,.08],[147,.09,.12,.08],[110,.2,.22,.08]]);}
        }else{u.x=m[0];u.y=m[1];u.s=m[2];if(u.t>=M.najava)kreniObr(u);}
      }
      else if(u.st==='obr'){u.t+=dt;
        if(u.velik){u.vy=Math.min(M.gavV*krugBrze(),u.vy+760*dt);u.y+=u.vy*dt;sudar(u);
          if(u.y>H+40){u.st='ulaz';u.t=-.4;u.od=sl()<.5?0:1;}}
        else{
          k=u.t/u.D;
          if(k<.55&&M.prati)u.tx=stegni(u.tx+stegni(p.x-u.tx,-M.prati*dt,M.prati*dt),RUB,W-RUB);
          kk=Math.pow(Math.min(1,k),1.35);u.px=u.x;u.py=u.y;
          if(u.v===1){ // сврака: цик-цак
            x=u.x0+(u.tx-u.x0)*kk+Math.sin(kk*Math.PI*3)*42*(1-kk)*u.str;y=u.y0+(OY-u.y0)*kk;}
          else{ // врана: лук са стране
            q=u.x0+u.str*(56+Math.abs(u.tx-u.x0)*.3);a=u.y0+(OY-u.y0)*.5;
            x=(1-kk)*(1-kk)*u.x0+2*(1-kk)*kk*q+kk*kk*u.tx;y=(1-kk)*(1-kk)*u.y0+2*(1-kk)*kk*a+kk*kk*OY;}
          u.x=stegni(x,10,W-10);u.y=y;u.s=u.s0+(1.14-u.s0)*kk;
          sudar(u);
          if(u.st==='obr'&&k>=1){u.st='izlaz';u.vx=stegni((u.x-u.px)/dt,-160,160);u.vy=Math.max(120,(u.y-u.py)/dt);}
        }
      }
      else if(u.st==='izlaz'){u.vy+=140*dt;u.x+=u.vx*dt;u.y+=u.vy*dt;sudar(u); // промашила је орла: оде доле, па се са друге стране врати у јато
        if(u.st==='izlaz'&&(u.y>H+26||u.x<-26||u.x>W+26)){u.st='ulaz';u.t=-.3;u.od=u.x<W/2?0:1;}}
      else if(u.st==='ulaz'){u.t+=dt;ulet(u);}
      else if(u.st==='vraca'){u.t+=dt;q=Math.min(1,u.t/1.05);m=mesto(u);k=glatko(q);
        u.x=stegni(u.x0+(m[0]-u.x0)*k+Math.sin(q*Math.PI)*(u.x0<W/2?-1:1)*24,10,W-10);u.y=u.y0+(m[1]-u.y0)*k;u.s=u.s+(m[2]-u.s)*Math.min(1,dt*5);
        if(q>=1){u.st='krug';u.t=0;}}
      else if(u.st==='bezi'){u.t+=dt;u.vy-=60*dt;u.x+=u.vx*dt;u.y+=u.vy*dt;u.rot+=u.vr*dt*Math.max(0,1-u.t*1.4);
        if(u.t>1.8||u.y<-40||u.x<-40||u.x>W+40)N.u.splice(i,1);}
    }
  }
  function ulet(u){ // лет преко брда до места у јату
    var T=1.15,q=stegni(u.t/T,0,1),x0=u.od?W+34:-34,m=mesto(u),a=(1-q)*4.6*(u.od?-1:1),R=64*(1-q)*Math.min(1,q*3),k=glatko(q);
    if(u.t<0){u.x=x0;u.y=-40;u.s=.8;return;}
    u.x=x0+(m[0]-x0)*k+Math.sin(a)*R;u.y=-34+(m[1]+34)*k+(1-Math.cos(a))*R*.6;u.s=.8+(m[2]-.8)*k;
    if(q>=1){u.st='krug';u.t=0;}
  }

  /* ---------- замах крилима и налет ветра ---------- */
  function imaMete(){ // има ли пред орлом птице коју би налет дохватио
    var p=N.p,i,u,t,x,R,a;
    for(i=0;i<N.nal.length;i++)if(Math.abs(N.nal[i].x-p.x)<M.sir*.8)return false;           // један налет је већ на путу
    for(i=0;i<N.u.length;i++){u=N.u[i];if(!meta(u)||u.st==='ulaz')continue;                  // птица која тек долеће кривуда: њу орао не гађа сам
      t=Math.max(0,OY-DOMET-u.y)/LET;                                                         // док налет стигне до ње, птица се помери
      if(u.st==='sprema'&&!u.velik&&M.najava-u.t<t+.05)continue;                              // кренуће у обрушавање пре него што налет стигне
      if((u.st==='krug'||u.st==='sprema')&&!u.velik){R=N.R[u.pr];a=R.a+u.a+R.w*t;             // птица у прстену: зна се где ће бити
        t=Math.max(0,OY-DOMET-(R.cy+Math.sin(a)*R.ry))/LET;a=R.a+u.a+R.w*t;
        x=W/2+Math.sin((N.t+t)*.42)*20+Math.cos(a)*R.rx;}
      else x=u.x+u.dx*t*.9;
      if(Math.abs(x-p.x)<M.sir+polaSirine(u)-4)return true;}
    return false;
  }
  function zamahni(){
    var p=N.p;
    N.nal.push({x:p.x,y:OY-DOMET,t:0});p.hlad=M.hlad;p.zam=0;p.sn-=1;K.tap=0;N.zamaha++;
    Igre.zvuk([[330,0,.04,.04],[494,.03,.05,.04],[659,.06,.07,.03]]);
  }
  function perje(x,y,v,n){ // перје полети на све стране, па полако пада
    var B=BOJA_PT[v]||BOJA_ORLA,i;
    for(i=0;i<n;i++)N.cestice.push({x:x+izmedju(-5,5),y:y+izmedju(-4,4),vx:izmedju(-70,70),vy:izmedju(-90,-20),t:0,T:1.5+sl()*.7,pero:[i%2&&B.pero2?B.pero2:B.pero,B.iv],f:sl()*6,vr:izmedju(-6,6),vel:v===9?1.25:v===7?1.1:.9});
  }
  function pogodi(u,okretom){
    var k,c;
    u.hp-=okretom&&u.velik?2:1;u.trza=.25;N.pogodaka++;
    perje(u.x,u.y,u.v,u.velik?3:2);
    if(u.hp<=0){oteraj(u,okretom);return;}
    // вођа: перо мање, налет га одгурне навише и прекине му обрушавање
    u.gur=1;poeni+=5;crtajPoene();prsten(u.x,u.y);Igre.zvuk([[196,0,.06,.08],[262,.05,.08,.07]]);
    if(u.velik){k=N.p.x<u.x?1:-1;c=u.x+k*izmedju(55,85);if(c<50||c>W-50)c=u.x-k*izmedju(70,100);u.oxC=stegni(c-W/2,-88,88);} // вођа се измакне у страну, па га треба поново наћи
    if(u.st==='obr'||u.st==='sprema'){u.st='vraca';u.t=0;u.x0=u.x;u.y0=u.y;}
  }
  function oteraj(u,okretom){
    var bod,k;
    if(u.zv){u.zv=false;N.zvezda={x:u.x,y:u.y+8,x0:u.x,t:0};Igre.zvuk('zvezdaTu');}
    u.st='bezi';u.t=0;u.vx=(u.x<W/2?-1:1)*izmedju(90,170);u.vy=-izmedju(60,130);u.vr=izmedju(-9,9);u.gur=0;
    N.oterano++;N.uTalasu++;N.niz++;N.najNiz=Math.max(N.najNiz,N.niz);
    bod=u.velik?300:10*Math.max(1,Math.min(5,N.niz))+(okretom?10:0);
    poeni+=bod;crtajPoene();
    if(N.niz===5&&!u.velik)natpis(u.x,u.y-16,'Пет у низу! +'+bod,1.2);
    else natpis(u.x,u.y-16,(okretom?'Окрет! +':'+')+bod,.8);
    k=Math.pow(1.0595,Math.min(N.niz,12)*2);
    Igre.zvuk(u.velik?[[131,0,.14,.1],[196,.12,.12,.1],[262,.24,.3,.1]]:[[392*k,0,.05,.07],[587*k,.045,.08,.06]]);
    prsten(u.x,u.y);nauci('pogodak');
    if(u.velik){N.trese=.35;N.razbeg=.75;natpis(W/2,232,'Вођа је одустао!',1.7);}
  }
  function naleti(dt){
    var i,j,q,u,kraj,s=M.sir;
    for(i=N.nal.length-1;i>=0;i--){q=N.nal[i];q.t+=dt;q.y-=LET*dt;
      kraj=q.y<42;
      for(j=0;j<N.u.length&&!kraj;j++){u=N.u[j];if(!meta(u))continue;
        if(Math.abs(u.x-q.x)<s+polaSirine(u)&&Math.abs(u.y-q.y)<(u.velik?22:13)){pogodi(u,false);kraj=true;}}
      if(kraj)N.nal.splice(i,1);
    }
  }

  /* ---------- топао ваздух ---------- */
  // Сунце греје ливаду и стену, а оне ваздух изнад себе. Стуб топлог ваздуха се диже час са једног, час са другог места.
  function termika(dt){
    var T=N.T,I=N.d.izvori;
    T.t+=dt;
    if(T.st==='raste'){T.k=Math.min(1,T.k+dt/1);if(T.k>=1){T.st='traje';T.t=0;}}
    else if(T.st==='traje'){if(T.t>=M.termT[0])T.st='slabi';}
    else if(T.st==='slabi'){T.k=Math.max(0,T.k-dt/1.2);if(T.k<=0){T.st='pauza';T.t=0;T.i=(T.i+1)%I.length;}}
    else if(T.t>=M.termT[1]){T.st='raste';T.t=0;Igre.zvuk([[523,0,.12,.03],[659,.1,.12,.03],[784,.2,.2,.03]]);}
    T.x=I[T.i].x+Math.sin(N.t*.55+T.i*2)*8;
  }
  function uTermici(){return N.T.k>.45&&Math.abs(N.p.x-N.T.x)<M.termSir;}

  /* ---------- звездица ---------- */
  // У сваком налету једна птица носи звездицу. Кад је орао одува, звездица полако пада и треба је ухватити.
  function zvezdica(dt){
    var z=N.zvezda,p=N.p,L,u;
    if(!z){
      if(N.zvT||N.zvUT||N.zvPok>=M.zvPok||N.stanje!=='tece')return;
      N.zvCek-=dt;if(N.zvCek>0)return;
      L=N.u.filter(function(u){return u.velik&&ziv(u);});
      if(!L.length)L=N.u.filter(function(u){return u.st==='krug';});
      if(!L.length)return;
      u=L[Math.floor(sl()*L.length)];u.zv=true;N.zvT=true;N.zvPok++;
      Igre.zvuk([[1047,0,.06,.045],[1319,.08,.06,.045],[1568,.16,.1,.045]]);savet('zvezda',u.velik?'Вођа носи звездицу!':'Једна птица носи звездицу!',3);
      return;}
    z.t+=dt;z.y+=M.zvPad*dt;z.x=stegni(z.x0+Math.sin(z.t*1.8)*24,16,W-16);
    if(z.y>OY-26&&z.y<OY+24&&Math.abs(z.x-p.x)<31){N.zvezda=null;N.zvT=false;N.zvUT=true;N.zv++;poeni+=100;crtajPoene();Igre.zvuk('zvezda');natpis(p.x,OY-34,'+100',1);prsni(z.x,z.y,'#ffcc33',10);}
    else if(z.y>ZEMLJA+20){N.zvezda=null;N.zvT=false;N.zvCek=3.5;prsten(z.x,z.y);}
  }

  /* ---------- орао ---------- */
  function udar(u){
    var p=N.p;
    if(p.nr>0||N.stanje!=='tece')return;
    N.udarci[u.v===9?'gavran':u.v===1?'svraka':'vrana']++;srca--;p.nr=2.3;p.osam=.8;N.trese=.3;N.niz=0;Igre.zvuk('jao');natpis(p.x,OY-34,'Јао!',.9);crtajStanje();
    perje(p.x,OY-4,7,3);
    if(srca<=0){N.stanje='pad';N.st=0;N.nal=[];}
  }
  function okret(){ // орао се нагло окрене ка птици која му је пришла: она изгуби перо и оде
    var p=N.p;
    p.ok=OKRET;p.okH=M.okHlad;N.okreta++;nauci('okret');
    Igre.zvuk([[392,0,.05,.06],[523,.04,.05,.06],[784,.08,.06,.06],[1047,.13,.12,.05]]);
  }
  function igrac(dt){
    var p=N.p,z=(K.desno?1:0)-(K.levo?1:0),d,u,i,hoce,pre;
    p.t+=dt;p.hlad-=dt;p.zam+=dt;if(p.nr>0)p.nr-=dt;if(p.osam>0)p.osam-=dt;if(p.okH>0)p.okH-=dt;
    if(K.tap>0)K.tap-=dt;
    if(z){K.cilj=null;p.v+=stegni(z*BRZ-p.v,-3400*dt,3400*dt);}
    else if(K.cilj!==null){d=K.cilj-p.x;p.v=stegni(d*24,-BRZ_MIS,BRZ_MIS);}
    else p.v+=stegni(-p.v,-3000*dt,3000*dt);
    if(p.ok>0)p.v*=.55;
    p.x+=p.v*dt;
    if(p.x<RUB){p.x=RUB;if(p.v<0)p.v=0;}else if(p.x>W-RUB){p.x=W-RUB;if(p.v>0)p.v=0;}
    if(Math.abs(p.v)>30)p.smer=p.v>0?1:-1;
    // залихе: саме се враћају полако, а у топлом ваздуху брзо
    pre=p.sn;d=uTermici();p.term=stegni(p.term+(d?dt:-dt)/.35,0,1);
    p.sn=Math.min(M.sn,p.sn+(M.regen+(d?M.term:0))*dt);
    if(d&&p.sn>pre){p.punio+=p.sn-pre;if(p.punio>=3)nauci('term');
      if(p.sn<M.sn&&N.t-N.zvukT>.3){N.zvukT=N.t;Igre.zvuk([[440+p.sn/M.sn*440,0,.06,.025]]);}}
    if(N.stanje!=='tece')return;
    // окрет
    if(K.okret){K.okret=false;if(p.okH<=0&&p.ok<=0)okret();}
    if(p.ok>0){p.ok-=dt;
      for(i=0;i<N.u.length;i++){u=N.u[i];if((u.st==='obr'||u.st==='izlaz')&&duzina(u.x-p.x,u.y-OY)<(u.velik?60:46))pogodi(u,true);}
      if(p.ok<=0)p.nr=Math.max(p.nr,.25);
      return;}
    // замах
    hoce=K.tap>0||(K.puca&&(!K.sam||imaMete()));
    if(hoce&&p.hlad<=0&&p.sn>=1&&N.nal.length<M.hitaca){zamahni();nauci('zamah');}
    else if(hoce&&p.sn<1&&N.t-p.prazno>1.6){p.prazno=N.t;p.umor=.5;Igre.zvuk([[196,0,.07,.04],[147,.07,.12,.04]]);natpis(p.x,OY-36,'Нема снаге!',1);}
    if(p.umor>0)p.umor-=dt;
    // куда орао гледа: ка птици која се обрушава, иначе куда лети
    d=0;for(i=0;i<N.u.length;i++){u=N.u[i];if(u.st==='obr'||u.st==='sprema'){d=u.x<p.x?-1:1;break;}}
    if(!d&&Math.abs(p.v)>40)d=p.smer;
    p.gl+=stegni(d-p.gl,-dt*7,dt*7);
  }

  /* савети: сваки се покаже док се једном не изведе */
  function nauci(sta){if(P.nau[sta])return;P.nau[sta]=1;Igre.sacuvaj();if(N.savet&&N.savet.id===sta)N.savet=null;}
  function savet(id,tekst,T){
    if(P.nau[id]===1||(N.savet&&N.savet.id!==id&&N.savet.t<1.6))return;
    if(id==='okret'||id==='zvezda'){if(P.nau[id+'Br']>=(id==='okret'?4:2))return;P.nau[id+'Br']=(P.nau[id+'Br']||0)+1;}
    N.savet={id:id,tekst:tekst,t:0,T:T||99};
  }
  function saveti(dt){
    var p=N.p;
    if(N.savet){N.savet.t+=dt;if(N.savet.t>N.savet.T||(N.savet.id==='term'&&(p.sn>M.sn*.6||N.T.k<.3)))N.savet=null;return;}
    if(!P.nau.zamah&&N.t>1.4)savet('zamah',dodir?'Стави прст на екран и превлачи':'Притисни размак за замах крилима');
    else if(!P.nau.term&&p.sn<M.sn*.3&&N.T.k>.6&&!uTermici())savet('term','Залихе су при крају. У топао ваздух!',6);
  }

  /* ---------- један корак игре ---------- */
  function natpis(x,y,tekst,T,vel){N.natpisi.push({x:x,y:y,tekst:tekst,t:0,T:T||.9,vel:vel||0});}
  function prsni(x,y,boja,n){for(var i=0;i<n;i++){var a=i*6.283/n+sl()*.5;N.cestice.push({x:x,y:y,vx:Math.cos(a)*(26+sl()*24),vy:Math.sin(a)*(26+sl()*24),t:0,T:.4+sl()*.2,b:boja});}}
  function prsten(x,y){N.cestice.push({x:x,y:y,vx:0,vy:0,t:0,T:.35,prsten:true});}
  function animacije(dt){
    var i,q;
    for(i=N.natpisi.length-1;i>=0;i--){q=N.natpisi[i];q.t+=dt;if(q.t>=q.T)N.natpisi.splice(i,1);}
    for(i=N.cestice.length-1;i>=0;i--){q=N.cestice[i];q.t+=dt;
      if(q.pero){q.vx*=1-Math.min(1,dt*2.2);q.vy+=(34-q.vy)*Math.min(1,dt*2.4);q.x+=(q.vx+Math.sin(q.t*3.4+q.f)*26)*dt;q.y+=q.vy*dt;} // перо лелуја
      else{if(q.g)q.vy+=q.g*dt;q.x+=q.vx*dt;q.y+=q.vy*dt;}
      if(q.t>=q.T)N.cestice.splice(i,1);}
    for(i=0;i<N.oblaci.length;i++){q=N.oblaci[i];q.x+=q.v*dt;if(q.x>W+70*q.s)q.x=-70*q.s;}
    if(N.trese>0)N.trese-=dt;if(N.blesak>0)N.blesak-=dt;
  }
  function korak(dt){
    var i,u;
    N.t+=dt;animacije(dt);termika(dt);
    if(faza!=='igra'){ // иза табле јато мирно кружи
      for(i=0;i<N.R.length;i++)N.R[i].a+=N.R[i].w*dt;
      N.cx=W/2+Math.sin(N.t*.42)*20;
      N.u.forEach(function(u){u.mah+=dt*(u.velik?7:10);if(u.st==='ulaz'){u.t+=dt;ulet(u);}else if(u.st==='krug')naMesto(u);});
      return;}
    N.st+=dt;
    if(N.stanje==='pad'){N.p.osam=1;ptice(dt);if(N.st>=1.7)krajIgre();return;}
    igrac(dt);
    if(N.stanje==='gotovo'){ptice(dt);if(N.st>=3)vrh();return;}
    if(N.stanje==='predah'){
      ptice(dt);naleti(dt);
      if(N.st>=(N.talas<0?1.1:2.1))noviTalas(N.talas+1);
      return;}
    obrusavanja(dt);ptice(dt);if(N.stanje!=='tece')return;
    naleti(dt);zvezdica(dt);saveti(dt);
    if(N.razbeg>0){N.razbeg-=dt; // вођа је отишао: јато иде за њим
      if(N.razbeg<=0)N.u.forEach(function(u){if(!ziv(u))return;
        if(u.zv){u.zv=false;N.zvezda={x:u.x,y:u.y+8,x0:u.x,t:0};}
        u.st='bezi';u.t=0;u.vx=(u.x<W/2?-1:1)*izmedju(90,170);u.vy=-izmedju(60,130);u.vr=0;N.oterano++;N.uTalasu++;poeni+=10;perje(u.x,u.y,u.v,1);});
      if(N.razbeg<=0){crtajPoene();Igre.zvuk([[523,0,.08,.06],[659,.07,.08,.06],[784,.14,.08,.06],[1047,.21,.2,.06]]);}}
    if(!N.u.some(ziv)&&!N.zvezda&&N.razbeg<=0){ // јато је одустало
      N.savet=null;N.nal=[];
      if(N.talas>=N.d.talasi.length-1){N.stanje='gotovo';N.st=0;Igre.zvuk('par');}
      else{N.stanje='predah';N.st=0;natpis(W/2,230,'Јато је одустало!',1.6);Igre.zvuk('par');}
    }
  }

  /* ---------- цртање ---------- */
  var FONT='"Shantell Sans","Golos Text",sans-serif',NOC='#171c44';
  // боје птица: тело, тамни делови, ивица, перо које изгубе (и друго перо, ако их има две боје)
  var BOJA_PT={0:{telo:'#aeb4bf',tamno:'#262830',iv:'#12131a',pero:'#3a3d48',pero2:'#aeb4bf'},
    1:{telo:'#ffffff',tamno:'#1e2129',iv:'#101218',pero:'#ffffff',pero2:'#1f4f5c'},
    9:{telo:'#24252e',tamno:'#1b1c24',iv:'#0b0c11',pero:'#2c2e3b'}};
  var BOJA_ORLA={pero:'#4a3528',pero2:'#2e211b',iv:'#1a120f'};
  BOJA_PT[7]=BOJA_ORLA;

  function zaobljen(g,x,y,w,h,r){
    g.beginPath();g.moveTo(x+r,y);g.lineTo(x+w-r,y);g.quadraticCurveTo(x+w,y,x+w,y+r);g.lineTo(x+w,y+h-r);g.quadraticCurveTo(x+w,y+h,x+w-r,y+h);
    g.lineTo(x+r,y+h);g.quadraticCurveTo(x,y+h,x,y+h-r);g.lineTo(x,y+r);g.quadraticCurveTo(x,y,x+r,y);g.closePath();
  }
  // Полупречник мањи од нуле се црта као тачка: arc и ellipse за такав баце грешку.
  function krug2(g,x,y,r){g.beginPath();g.arc(x,y,r>0?r:0,0,7);}
  function elipsa(g,x,y,rx,ry,u){g.beginPath();g.ellipse(x,y,rx>0?rx:0,ry>0?ry:0,u||0,0,7);}
  function crta(g,x0,y0,x1,y1){g.beginPath();g.moveTo(x0,y0);g.lineTo(x1,y1);g.stroke();}
  function zvezda(g,x,y,r,u){ // звезда са четири крака, као на Плавкином џепу
    g.beginPath();
    for(var i=0;i<8;i++){var a=u+i*Math.PI/4,d=i%2?r*.42:r;g[i?'lineTo':'moveTo'](x+Math.cos(a)*d,y+Math.sin(a)*d);}
    g.closePath();
  }
  function nalepnica(g,s,x,y,r){ // житељ у кругу, као налепнице у игри „Ко где живи?”
    g.save();
    krug2(g,x,y,r+3.2);g.fillStyle=NOC;g.fill();krug2(g,x,y,r+1.7);g.fillStyle='#fff';g.fill();krug2(g,x,y,r);g.fillStyle='#fdf3e3';g.fill();
    if(s&&s.complete&&s.naturalWidth){g.clip();g.drawImage(s,x-r,y-r,r*2,r*2);}
    g.restore();
  }
  function zvezdicaCrtez(g,x,y,t,s){
    g.save();g.translate(x,y);g.scale(s||1,s||1);
    g.fillStyle='rgba(255,204,51,.35)';krug2(g,0,0,12+Math.sin(t*5)*1.2);g.fill();
    g.fillStyle='#ffcc33';g.strokeStyle='#9a6200';g.lineWidth=1.3;g.lineJoin='round';zvezda(g,0,0,9.4,Math.sin(t*2)*.3);g.fill();g.stroke();
    g.restore();
  }
  function peroCrtez(g,x,y,u,s,boja,ivica){ // перо: лист са бадрљицом
    g.save();g.translate(x,y);g.rotate(u);g.scale(s,s);g.lineJoin='round';g.lineCap='round';
    g.beginPath();g.moveTo(-7,0);g.bezierCurveTo(-3,-4.4,4,-4.6,8,-1);g.bezierCurveTo(4,3.4,-2,3.8,-7,0);g.closePath();
    g.fillStyle=boja;g.strokeStyle=ivica;g.lineWidth=1;g.fill();g.stroke();
    g.lineWidth=.9;crta(g,-10.5,.7,6.5,-.8);
    g.restore();
  }

  /* птице из јата, гледане спреда */
  // mah: од -1 (крила горе) до 1 (крила доле); ljut: обрве и отворен кљун, кад најављује обрушавање и кад се обрушава
  function pticaCrtez(g,v,mah,ljut){
    var B=BOJA_PT[v],w=mah,s,i,E,KLJ=v===9?'#565a6b':'#737888';
    g.lineJoin='round';g.lineCap='round';
    // реп
    g.fillStyle=v===1?'#1f4f5c':B.tamno;g.strokeStyle=B.iv;g.lineWidth=1.2;g.beginPath();
    if(v===1){g.moveTo(-2.6,5);g.lineTo(-3.4,20.5);g.quadraticCurveTo(0,23,3.4,20.5);g.lineTo(2.6,5);}
    else{g.moveTo(-4,5);g.lineTo(-5.8,13);g.quadraticCurveTo(0,15.6,5.8,13);g.lineTo(4,5);}
    g.closePath();g.fill();g.stroke();
    // крила
    for(s=-1;s<2;s+=2){
      E=[[19.5,-3+9.5*w],[15.7,-.5+7.7*w],[11.9,.9+5.7*w],[8,2.2+3.5*w],[3.5,3.2]];
      g.beginPath();g.moveTo(s*3.5,-3.6);g.quadraticCurveTo(s*11,-8.5+6*w,s*E[0][0],E[0][1]);
      for(i=0;i<4;i++)g.quadraticCurveTo(s*((E[i][0]+E[i+1][0])/2+1.3),(E[i][1]+E[i+1][1])/2+3.6,s*E[i+1][0],E[i+1][1]); // пера на задњој ивици
      g.closePath();
      g.fillStyle=B.tamno;g.strokeStyle=B.iv;g.lineWidth=1.2;g.fill();g.stroke();
      if(v===1){g.fillStyle='#fff';elipsa(g,s*8.4,-2.6+3.2*w,3.3,1.9,s*(.25+.4*w));g.fill();}                       // сврака има бело раме
      else if(v===9){g.strokeStyle='rgba(125,140,230,.5)';g.lineWidth=1;g.beginPath();g.moveTo(s*6,-3.4+1.4*w);g.quadraticCurveTo(s*11,-5.6+5*w,s*16,-2+8*w);g.stroke();} // гаврану се перје пресијава
    }
    // тело
    g.strokeStyle=B.iv;g.lineWidth=1.2;
    if(v===1){g.fillStyle=B.tamno;elipsa(g,0,1.4,6.2,7.4);g.fill();g.stroke();g.fillStyle='#fff';elipsa(g,0,3.8,4.9,4.6);g.fill();}
    else{g.fillStyle=B.telo;elipsa(g,0,1.5,6.5,7.6);g.fill();g.stroke();
      if(v===0){g.fillStyle=B.tamno;elipsa(g,0,-2.4,4.6,3.6);g.fill();}                                              // сива врана има црну кецељу
      else{g.fillStyle=B.tamno;g.beginPath();g.moveTo(-4,-2.6);g.lineTo(-2.6,.9);g.lineTo(-1.3,-1.2);g.lineTo(0,1.5);g.lineTo(1.3,-1.2);g.lineTo(2.6,.9);g.lineTo(4,-2.6);g.closePath();g.fill();g.strokeStyle='rgba(125,140,230,.45)';g.lineWidth=.8;g.stroke();}}
    // глава
    g.fillStyle=B.tamno;g.strokeStyle=B.iv;g.lineWidth=1.2;krug2(g,0,-6.8,5.3);g.fill();g.stroke();
    if(v===9){g.fillStyle='rgba(125,140,230,.35)';elipsa(g,-2,-9.6,2.2,1,-.5);g.fill();}
    // очи
    for(s=-1;s<2;s+=2){g.fillStyle='#fff';krug2(g,s*2.2,-7.7,1.85);g.fill();g.fillStyle='#14151b';krug2(g,s*2.05,-7.3,.95);g.fill();}
    if(ljut){g.strokeStyle=v===1?'#fff':'#e9ebf2';g.lineWidth=1.1;crta(g,-4.1,-10.6,-.9,-9.1);crta(g,4.1,-10.6,.9,-9.1);}
    // кљун
    g.fillStyle=KLJ;g.strokeStyle=B.iv;g.lineWidth=.8;
    if(ljut){g.fillStyle='#c8283c';elipsa(g,0,-3.5,2.1,2.5);g.fill();g.stroke();
      g.fillStyle=KLJ;g.beginPath();g.moveTo(-2.4,-6.4);g.lineTo(2.4,-6.4);g.lineTo(0,-3.9);g.closePath();g.fill();g.stroke();
      g.beginPath();g.moveTo(-1.7,-1.6);g.lineTo(1.7,-1.6);g.lineTo(0,.3);g.closePath();g.fill();g.stroke();}
    else{g.beginPath();g.moveTo(-2.4,-6.4);g.lineTo(2.4,-6.4);g.lineTo(0,-.9);g.closePath();g.fill();g.stroke();
      g.strokeStyle='rgba(255,255,255,.35)';g.lineWidth=.7;crta(g,-.9,-5.4,-.2,-2.6);}
  }
  var MAH=[-1,-.4,.35,1,.35,-.4];
  function sprajtPtice(v,k,ljut){ // цртеж се памти као сличица, да поље са тридесетак птица тече глатко
    var kljuc=v+'-'+k+'-'+(ljut?1:0),s=sprajt[kljuc],vel=v===9?1.8:1,d=60*vel;
    if(s&&s.raz===raz)return s;
    s=document.createElement('canvas');s.width=s.height=Math.max(1,Math.ceil(d*raz));s.raz=raz;s.d=d;
    var g=s.getContext('2d');g.setTransform(raz*vel,0,0,raz*vel,d/2*raz,d*.47*raz);pticaCrtez(g,v,MAH[k],ljut);
    sprajt[kljuc]=s;return s;
  }
  function crtajPticu(g,u,t){
    var ljut=u.st==='sprema'||u.st==='obr'||u.st==='izlaz',k,s,x=u.x,y=u.y-u.gur*10,sk=u.s,a=1;
    if(u.st==='obr'||u.st==='izlaz')k=0;                                  // у обрушавању су крила подигнута и мирна
    else k=Math.floor(u.mah)%6;
    if(u.st==='sprema')x+=Math.sin(u.t*52)*1.9;
    if(u.trza>0)x+=Math.sin(u.trza*70)*2;
    if(u.st==='bezi'){a=stegni(1.5-u.t,0,1);sk*=1-.25*Math.min(1,u.t);}
    s=sprajtPtice(u.v,k,ljut);
    g.save();g.translate(x,y);if(u.rot)g.rotate(u.rot);g.scale(sk,sk);g.globalAlpha=a;
    g.drawImage(s,-s.d/2,-s.d*.47,s.d,s.d);
    if(u.zv)zvezdicaCrtez(g,0,u.velik?31:17,t,u.velik?1:.82);              // звездицу носи у канџама
    g.restore();
    if(u.st==='sprema'){y-=(u.velik?30:17)*sk;g.font='800 17px '+FONT;g.textAlign='center';g.lineJoin='round';g.lineWidth=3.4;g.strokeStyle='#fff';g.strokeText('!',u.x,y);g.fillStyle='#d3122f';g.fillText('!',u.x,y);}
  }

  /* орао крсташ, гледан отпозади: светла глава и врат, као жута марама, и по једна бела мрља на сваком рамену */
  // m: од -1 (крила горе) до 1 (крила доле); okr: угао окрета око себе; gl: куда гледа, од -1 до 1
  function krilo(g,s,m,dole){
    var fi=-m*.42-.05,i,bx,by,a,L,P1='#2e211b',P2='#5b4030',IV='#1a120f';
    if(dole){P1='#4b382c';P2='#8a6c52';}
    g.save();g.translate(s*6,-7);g.scale(s,1);g.rotate(fi);g.lineJoin='round';g.lineCap='round';
    // летна пера: прсти на врху крила
    g.fillStyle=P1;g.strokeStyle=IV;g.lineWidth=1.1;
    for(i=5;i>=0;i--){bx=31+i*1.9;by=-3+i*1.5;a=-.62+i*.27-m*.16;L=15-i*.9;
      g.beginPath();g.moveTo(bx-2.4,by);g.quadraticCurveTo(bx+Math.cos(a)*L*.6-Math.sin(a)*2.6,by+Math.sin(a)*L*.6+Math.cos(a)*2.6-3,bx+Math.cos(a)*L,by+Math.sin(a)*L);
      g.quadraticCurveTo(bx+Math.cos(a)*L*.5+Math.sin(a)*2.4,by+Math.sin(a)*L*.5-Math.cos(a)*2.4+3,bx+2.2,by+2);g.closePath();g.fill();g.stroke();}
    // задња ивица са зупцима
    g.beginPath();g.moveTo(0,-1);g.lineTo(22,-5.4);g.lineTo(40,-3.4);g.lineTo(42,5);g.lineTo(37,8);g.lineTo(33.5,6.4);g.lineTo(30,9.4);g.lineTo(26,7.4);g.lineTo(22,10);g.lineTo(18,7.8);g.lineTo(14,10);g.lineTo(10,7.6);g.lineTo(6,9);g.lineTo(0,6.6);g.closePath();g.fill();g.stroke();
    // покровно перје уз предњу ивицу
    g.fillStyle=P2;g.beginPath();g.moveTo(-1,-2);g.quadraticCurveTo(14,-8.6,30,-6.2);g.lineTo(41,-3.8);g.lineTo(39.4,.4);g.quadraticCurveTo(22,2.8,-1,3.4);g.closePath();g.fill();g.stroke();
    g.strokeStyle='rgba(26,18,15,.5)';g.lineWidth=.8;for(i=1;i<5;i++)crta(g,i*7.6,-3-i*.5,i*7.6+1.4,2.2-i*.2);
    if(!dole){g.fillStyle='#fff';g.strokeStyle='rgba(26,18,15,.6)';g.lineWidth=.7;elipsa(g,4.6,.2,3.4,2.1,-.2);g.fill();g.stroke();} // бела мрља на рамену
    g.restore();
  }
  function crtajOrla(g,t){
    var p=N.p,x=p.x,y=OY,m,ok=0,sx=1,dole=false,treper=p.nr>0&&N.stanje==='tece'&&Math.floor(p.nr*11)%2,nag=stegni(p.v/300,-1,1)*.16,sk=1,o,gl=p.gl,q,k,i;
    // замах: крила горе, па снажно доле
    if(p.zam<.2){k=p.zam/.2;m=k<.3?-k/.3:-1+2*glatko((k-.3)/.7);m*=.95;}
    else m=Math.max(0,1-(p.zam-.2)/.18)*.95+Math.sin(t*2.2)*.05-p.term*.12+(p.sn<1.5?.14:0)+(p.umor>0?Math.sin(p.umor*38)*.12:0);
    if(N.stanje==='pad'){k=Math.min(1,N.st/1.6);x+=glatko(k)*(p.x<W/2?1:-1)*120;y-=glatko(k)*90;sk=1-.55*k;m=Math.sin(t*9)*.7;nag=(p.x<W/2?1:-1)*.3;g.globalAlpha=1-Math.max(0,k-.7)/.3;}
    else if(N.stanje==='gotovo'){k=N.st*2.3;x+=Math.sin(k)*30*Math.min(1,N.st);y-=N.st*24+Math.cos(k)*5;nag=Math.cos(k)*.3;sk=1-N.st*.05;m=-.1;}
    else y-=p.term*7+Math.sin(t*2.2)*1.4;
    if(p.ok>0){ok=(1-p.ok/OKRET)*Math.PI*2;sx=Math.cos(ok);dole=sx<0;if(Math.abs(sx)<.08)sx=sx<0?-.08:.08;m=-.2;}
    if(treper)g.globalAlpha=.45;
    g.save();g.translate(x,y);g.rotate(nag);g.scale(sk*Math.abs(sx),sk);
    g.lineJoin='round';g.lineCap='round';
    krilo(g,-1,m,dole);krilo(g,1,m,dole);
    // реп
    g.fillStyle=dole?'#7b6a5e':'#5d4c44';g.strokeStyle='#1a120f';g.lineWidth=1.1;
    g.beginPath();g.moveTo(-5,9);g.lineTo(-10.5,24);g.quadraticCurveTo(0,28.6,10.5,24);g.lineTo(5,9);g.closePath();g.fill();g.stroke();
    g.fillStyle='#2e211b';g.beginPath();g.moveTo(-9.6,21.4);g.lineTo(-10.5,24);g.quadraticCurveTo(0,28.6,10.5,24);g.lineTo(9.6,21.4);g.quadraticCurveTo(0,25.4,-9.6,21.4);g.closePath();g.fill();
    g.strokeStyle='rgba(26,18,15,.45)';g.lineWidth=.8;crta(g,-3,11,-5,24.6);crta(g,0,11,0,26);crta(g,3,11,5,24.6);
    // тело
    g.fillStyle=dole?'#6a5140':'#3d2b21';g.strokeStyle='#1a120f';g.lineWidth=1.2;elipsa(g,0,1,8.8,13.6);g.fill();g.stroke();
    if(dole){g.fillStyle='#f2c230';g.strokeStyle='#7a5a00';g.lineWidth=.9;for(i=-1;i<2;i+=2){g.beginPath();g.moveTo(i*3.4,6);g.lineTo(i*5.6,12.6);g.lineTo(i*3.4,11);g.lineTo(i*1.6,13);g.lineTo(i*1.4,6.4);g.closePath();g.fill();g.stroke();}} // канџе, кад се окрене на леђа
    g.restore();
    if(!dole){ // лик на леђима, леђима окренут нама; ноге су му у перју
      o={smer:p.smer,hod:0,ledja:true};
      if(p.osam>0)o.poza='osam';else if(N.stanje==='gotovo'){o.poza='slavi';o.hod=t*2.2;}else if(p.zam<.25)o.poza='skok';
      g.save();g.translate(x,y);g.rotate(nag);g.scale(sk*Math.abs(sx),sk);g.translate(0,12.5);g.scale(.47,.47);Igre.lik(g,P.lik,0,0,o);g.restore();
      g.save();g.translate(x,y);g.rotate(nag);g.scale(sk*Math.abs(sx),sk);
      g.fillStyle='#3d2b21';g.strokeStyle='#1a120f';g.lineWidth=1;g.beginPath();g.moveTo(-7.4,7);g.quadraticCurveTo(0,10.6,7.4,7);g.lineTo(6.4,13.4);g.quadraticCurveTo(0,16,-6.4,13.4);g.closePath();g.fill();g.stroke();
      g.restore();
    }
    // глава и врат: светли, као жута марама
    g.save();g.translate(x,y);g.rotate(nag);g.scale(sk*Math.abs(sx),sk);g.lineJoin='round';g.lineCap='round';
    g.fillStyle='#e6c684';g.strokeStyle='#1a120f';g.lineWidth=1.2;
    g.beginPath();g.moveTo(-6.6,-9.4);g.quadraticCurveTo(-7.4,-16,-6,-19);g.bezierCurveTo(-5.4,-27,5.4,-27,6,-19);g.quadraticCurveTo(7.4,-16,6.6,-9.4);g.quadraticCurveTo(3.6,-7.4,2,-9.6);g.lineTo(0,-7);g.lineTo(-2,-9.6);g.quadraticCurveTo(-3.6,-7.4,-6.6,-9.4);g.closePath();g.fill();g.stroke();
    g.strokeStyle='rgba(150,110,50,.55)';g.lineWidth=.8;crta(g,-2.6,-16,-3,-11.4);crta(g,2.6,-16,3,-11.4);crta(g,0,-17,0,-11);
    if(dole){ // у окрету се на трен види спреда: очи и кљун
      g.fillStyle='#1a120f';krug2(g,-2.7,-20.6,1.15);g.fill();krug2(g,2.7,-20.6,1.15);g.fill();g.strokeStyle='#1a120f';g.lineWidth=1;crta(g,-5,-23,-1.4,-21.8);crta(g,5,-23,1.4,-21.8);
      g.fillStyle='#f2c230';g.lineWidth=.9;g.beginPath();g.moveTo(-2.1,-19.6);g.lineTo(2.1,-19.6);g.quadraticCurveTo(1.6,-15.4,0,-13.6);g.quadraticCurveTo(-1.6,-15.4,-2.1,-19.6);g.closePath();g.fill();g.stroke();
      g.fillStyle='#3a3530';g.beginPath();g.moveTo(-1.2,-16.2);g.lineTo(1.2,-16.2);g.lineTo(0,-13.6);g.closePath();g.fill();}
    else if(Math.abs(gl)>.2){q=gl>0?1:-1;k=Math.abs(gl); // окренуо је главу: види се кљун и око
      g.fillStyle='#f2c230';g.strokeStyle='#1a120f';g.lineWidth=.9;
      g.beginPath();g.moveTo(q*4.6,-21.6);g.quadraticCurveTo(q*(6+5*k),-22,q*(6.4+5.4*k),-18.4);g.quadraticCurveTo(q*(6+4*k),-19.6,q*4.8,-18.6);g.closePath();g.fill();g.stroke();
      g.fillStyle='#3a3530';g.beginPath();g.moveTo(q*(5.8+3.6*k),-21.7);g.quadraticCurveTo(q*(6.4+5.6*k),-21.6,q*(6.4+5.4*k),-18.4);g.quadraticCurveTo(q*(6+4.4*k),-19.8,q*(5.6+3.2*k),-19.5);g.closePath();g.fill();
      g.fillStyle='#1a120f';krug2(g,q*3.4,-21.4,1.1);g.fill();g.strokeStyle='#1a120f';g.lineWidth=1;crta(g,q*1.6,-23.4,q*5,-22.6);}
    g.restore();
    g.globalAlpha=1;
    if(p.ok>0){ // окрет: вртлог око орла
      k=1-p.ok/OKRET;g.strokeStyle='rgba(255,255,255,'+(.9*(1-k)).toFixed(3)+')';g.lineWidth=3;g.lineCap='round';
      for(i=0;i<3;i++){g.beginPath();g.arc(p.x,OY,24+k*26,ok*1.5+i*2.1,ok*1.5+i*2.1+1.3);g.stroke();}}
  }

  /* небо, брда, стене и језеро */
  function crtajPozadinu(){
    pozadina=document.createElement('canvas');pozadina.width=platno.width;pozadina.height=platno.height;
    var g=pozadina.getContext('2d'),gr,i,x,y,I=N.d.izvori;
    g.setTransform(raz,0,0,raz,0,0);g.lineJoin='round';g.lineCap='round';
    gr=g.createLinearGradient(0,0,0,ZEMLJA+10);gr.addColorStop(0,'#86c5f1');gr.addColorStop(.55,'#bfe2f8');gr.addColorStop(1,'#f1f8ec');g.fillStyle=gr;g.fillRect(0,0,W,H);
    // сунце
    gr=g.createRadialGradient(300,92,6,300,92,70);gr.addColorStop(0,'rgba(255,246,200,.95)');gr.addColorStop(.3,'rgba(255,240,170,.5)');gr.addColorStop(1,'rgba(255,240,170,0)');g.fillStyle=gr;krug2(g,300,92,70);g.fill();
    g.fillStyle='#fff3b8';krug2(g,300,92,17);g.fill();
    // далека брда Фрушке горе
    g.fillStyle='#b9dcc0';g.beginPath();g.moveTo(0,ZEMLJA+2);g.bezierCurveTo(50,ZEMLJA-18,110,ZEMLJA-14,160,ZEMLJA-4);g.bezierCurveTo(215,ZEMLJA-20,290,ZEMLJA-22,W,ZEMLJA-6);g.lineTo(W,H);g.lineTo(0,H);g.closePath();g.fill();
    g.fillStyle='#8fc79a';g.beginPath();g.moveTo(0,ZEMLJA+12);g.bezierCurveTo(70,ZEMLJA-2,120,ZEMLJA+4,180,ZEMLJA+10);g.bezierCurveTo(250,ZEMLJA-4,310,ZEMLJA,W,ZEMLJA+8);g.lineTo(W,H);g.lineTo(0,H);g.closePath();g.fill();
    // шума: крошње једна до друге
    g.fillStyle='#5aa566';g.strokeStyle='#2f6e3f';g.lineWidth=1.2;g.beginPath();g.moveTo(0,H);g.lineTo(0,ZEMLJA+22);
    for(x=0;x<=W;x+=12)g.quadraticCurveTo(x+6,ZEMLJA+13+Math.sin(x*.7)*3,x+12,ZEMLJA+22+Math.sin(x*.31)*2.5);
    g.lineTo(W,H);g.closePath();g.fill();g.stroke();
    g.fillStyle='rgba(47,110,63,.35)';for(x=5;x<W;x+=17){krug2(g,x+Math.sin(x)*3,ZEMLJA+31+Math.cos(x*.6)*4,3.4);g.fill();}
    // ливада на сунцу (лево): са ње се диже топао ваздух
    x=I[0].x;g.fillStyle='#bfe07a';g.strokeStyle='#5e9440';g.lineWidth=1.2;elipsa(g,x,ZEMLJA+44,56,13);g.fill();g.stroke();
    g.strokeStyle='#6fa64a';g.lineWidth=1;for(i=-4;i<5;i++){crta(g,x+i*10,ZEMLJA+45+(i%2)*4,x+i*10+1.5,ZEMLJA+40+(i%2)*4);}
    [['#fff',-30,46],['#ffd84d',-12,40],['#fff',8,49],['#f39ab6',26,43],['#ffd84d',38,48]].forEach(function(q){g.fillStyle=q[0];krug2(g,x+q[1],ZEMLJA+q[2],1.7);g.fill();});
    // језеро у старом каменолому
    gr=g.createLinearGradient(0,ZEMLJA+36,0,H);gr.addColorStop(0,'#7fcdb0');gr.addColorStop(1,'#4fae96');
    g.fillStyle=gr;g.strokeStyle='#2f7f70';g.lineWidth=1.2;g.beginPath();g.moveTo(120,H);g.bezierCurveTo(126,ZEMLJA+40,150,ZEMLJA+34,196,ZEMLJA+35);g.bezierCurveTo(232,ZEMLJA+35,250,ZEMLJA+42,254,H);g.closePath();g.fill();g.stroke();
    g.strokeStyle='rgba(255,255,255,.6)';g.lineWidth=1.1;crta(g,150,ZEMLJA+48,172,ZEMLJA+48);crta(g,190,ZEMLJA+56,216,ZEMLJA+56);crta(g,160,ZEMLJA+62,176,ZEMLJA+62);
    // стена (десно): сива литица коју сунце греје
    x=I[1].x;g.fillStyle='#c9ccd4';g.strokeStyle='#6e7280';g.lineWidth=1.3;
    g.beginPath();g.moveTo(x-48,H);g.lineTo(x-44,ZEMLJA+34);g.lineTo(x-30,ZEMLJA+24);g.lineTo(x-8,ZEMLJA+27);g.lineTo(x+10,ZEMLJA+20);g.lineTo(x+34,ZEMLJA+25);g.lineTo(x+50,ZEMLJA+36);g.lineTo(x+54,H);g.closePath();g.fill();g.stroke();
    g.strokeStyle='rgba(110,114,128,.7)';g.lineWidth=1;crta(g,x-30,ZEMLJA+26,x-34,H);crta(g,x-8,ZEMLJA+29,x-12,ZEMLJA+56);crta(g,x+10,ZEMLJA+22,x+14,H);crta(g,x+34,ZEMLJA+27,x+30,ZEMLJA+58);
    g.fillStyle='rgba(255,255,255,.5)';g.beginPath();g.moveTo(x-28,ZEMLJA+27);g.lineTo(x-10,ZEMLJA+30);g.lineTo(x-14,ZEMLJA+46);g.lineTo(x-31,ZEMLJA+44);g.closePath();g.fill();
    g.fillStyle='#5aa566';g.strokeStyle='#2f6e3f';g.lineWidth=1;g.beginPath();g.moveTo(x-46,ZEMLJA+35);g.quadraticCurveTo(x-36,ZEMLJA+20,x-28,ZEMLJA+26);g.quadraticCurveTo(x-18,ZEMLJA+17,x-6,ZEMLJA+27);g.quadraticCurveTo(x+4,ZEMLJA+13,x+14,ZEMLJA+22);g.quadraticCurveTo(x+26,ZEMLJA+15,x+36,ZEMLJA+26);g.quadraticCurveTo(x+46,ZEMLJA+24,x+52,ZEMLJA+37);
    g.lineTo(x+34,ZEMLJA+29);g.lineTo(x+10,ZEMLJA+25);g.lineTo(x-8,ZEMLJA+31);g.lineTo(x-30,ZEMLJA+29);g.closePath();g.fill();g.stroke();
  }
  function crtajOblake(g){
    var i,q;
    for(i=0;i<N.oblaci.length;i++){q=N.oblaci[i];g.fillStyle='rgba(255,255,255,.62)';
      elipsa(g,q.x,q.y,34*q.s,9*q.s);g.fill();elipsa(g,q.x-12*q.s,q.y-6*q.s,15*q.s,9*q.s);g.fill();elipsa(g,q.x+9*q.s,q.y-8*q.s,18*q.s,11*q.s);g.fill();}
  }
  function crtajTermiku(g,t){ // стуб топлог ваздуха: трепери, а у њему се дижу пруге и семенке маслачка
    var T=N.T,k=T.k,x=T.x,s=M.termSir,i,y,a,gr,q,u=uTermici();
    if(k<=0)return;
    gr=g.createLinearGradient(0,70,0,ZEMLJA+40);gr.addColorStop(0,'rgba(255,214,110,0)');gr.addColorStop(.35,'rgba(255,214,110,'+(.2*k+(u?.1:0)).toFixed(3)+')');gr.addColorStop(1,'rgba(255,190,90,'+(.34*k).toFixed(3)+')');
    g.fillStyle=gr;g.beginPath();g.moveTo(x-s*.74,ZEMLJA+42);
    for(y=ZEMLJA+42;y>=70;y-=14)g.lineTo(x-s*(.74+.26*(ZEMLJA+42-y)/400)+Math.sin(y*.06+t*3)*3,y);
    for(y=70;y<=ZEMLJA+42;y+=14)g.lineTo(x+s*(.74+.26*(ZEMLJA+42-y)/400)+Math.sin(y*.06+t*3+2)*3,y);
    g.closePath();g.fill();
    g.lineCap='round';
    for(i=0;i<7;i++){q=(i*53.3)%(2*s)-s;y=ZEMLJA+30-((t*(52+i%3*14)+i*67)%400);a=k*.75*Math.min(1,(ZEMLJA+30-y)/40)*Math.min(1,(y-70)/90);
      if(a<=0)continue;g.strokeStyle='rgba(255,255,255,'+a.toFixed(3)+')';g.lineWidth=1.6+(i%3)*.6;
      g.beginPath();g.moveTo(x+q*.8,y);g.quadraticCurveTo(x+q*.8+Math.sin(t*3+i)*5,y-12,x+q*.8,y-24-(i%2)*8);g.stroke();}
    for(i=0;i<5;i++){q=(i*37.7)%(2*s)-s;y=ZEMLJA+20-((t*(30+i*5)+i*91)%390);a=k*Math.min(1,(y-80)/60);if(a<=0)continue; // семенке
      g.globalAlpha=a;g.strokeStyle='#fff';g.lineWidth=.9;q=x+q*.7+Math.sin(t*1.7+i*2)*6;
      crta(g,q,y,q,y+4);crta(g,q-2.4,y-2,q,y);crta(g,q+2.4,y-2,q,y);crta(g,q,y-3,q,y);g.globalAlpha=1;}
  }
  function pilula(g,x,w){g.fillStyle=NOC;zaobljen(g,x,6,w+4,24,7);g.fill();g.fillStyle='#fff8e6';zaobljen(g,x+2,8,w,20,5.5);g.fill();}
  function crtajDugme(g,t){ // дугме за окрет: пуни се док орао не буде спреман
    var p=N.p,D=DUGME,k=p.okH>0?1-p.okH/M.okHlad:1,spremno=k>=1&&p.ok<=0,a,i,blizu=false;
    if(spremno&&faza==='igra')for(i=0;i<N.u.length;i++)if((N.u[i].st==='obr'||N.u[i].st==='izlaz')&&duzina(N.u[i].x-p.x,N.u[i].y-OY)<130)blizu=true;
    g.save();g.translate(D.x,D.y);
    if(blizu){a=.5+.5*Math.sin(t*16);krug2(g,0,0,D.r+4+a*3);g.fillStyle='rgba(255,204,51,'+(.55+.35*a).toFixed(3)+')';g.fill();}
    if(spremno&&!Igre.mirno){a=1+.05*Math.sin(t*5);g.scale(a,a);}
    krug2(g,0,0,D.r);g.fillStyle=NOC;g.fill();krug2(g,0,0,D.r-2);g.fillStyle=spremno?'#fff8e6':'#c9cbd8';g.fill();
    if(!spremno){g.fillStyle='#fff8e6';g.beginPath();g.moveTo(0,0);g.arc(0,0,D.r-2,-Math.PI/2,-Math.PI/2+Math.PI*2*stegni(k,0,1));g.closePath();g.fill();}
    // знак: две стрелице у круг
    g.strokeStyle=spremno?'#c8283c':'#8a8fb0';g.fillStyle=g.strokeStyle;g.lineWidth=3;g.lineCap='round';g.lineJoin='round';
    for(i=0;i<2;i++){g.save();g.rotate(i*Math.PI);g.beginPath();g.arc(0,0,10.5,-2.5,-.45);g.stroke();
      g.beginPath();g.moveTo(12.6,-8.6);g.lineTo(11.4,-.6);g.lineTo(5,-5.6);g.closePath();g.fill();g.restore();}
    g.restore();
    if(!dodir){g.font='800 11px '+FONT;g.textAlign='center';g.fillStyle=NOC;g.fillText('↓',D.x-D.r-7,D.y+4);}
  }
  function crtaj(){
    if(!N)return;
    if(!pozadina||pozadina.width!==platno.width||pozadina.height!==platno.height)crtajPozadinu();
    var g=c,t=N.t,p=N.p,i,q,k,x,y,a,s,n,dx=0,dy=0;
    g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;
    if(N.trese>0&&!Igre.mirno){dx=Math.sin(t*91)*N.trese*7;dy=Math.cos(t*77)*N.trese*6;}
    if(dx||dy){g.fillStyle='#86c5f1';g.fillRect(0,0,platno.width,platno.height);}
    g.setTransform(raz,0,0,raz,dx*raz,dy*raz);
    g.drawImage(pozadina,0,0,W,H);
    crtajOblake(g);
    crtajTermiku(g,t);
    // птице: прво оне у даљем делу прстена, па вођа, па ближе, па оне које се обрушавају
    N.u.forEach(function(u){if(!u.velik&&(u.st==='krug'||u.st==='sprema'||u.st==='ulaz'||u.st==='vraca')&&u.s<.9)crtajPticu(g,u,t);});
    N.u.forEach(function(u){if(u.velik&&u.st!=='obr')crtajPticu(g,u,t);});
    N.u.forEach(function(u){if(!u.velik&&(u.st==='krug'||u.st==='sprema'||u.st==='ulaz'||u.st==='vraca')&&u.s>=.9)crtajPticu(g,u,t);});
    N.u.forEach(function(u){if(u.st==='bezi')crtajPticu(g,u,t);});
    // налети ветра
    g.lineCap='round';
    for(i=0;i<N.nal.length;i++){q=N.nal[i];s=M.sir*(.75+Math.min(.25,q.t*.9));a=Math.min(1,q.t*14);
      for(k=0;k<3;k++){g.strokeStyle='rgba(255,255,255,'+(a*(.95-k*.3)).toFixed(3)+')';g.lineWidth=3.2-k*.8;
        g.beginPath();g.moveTo(q.x-s*(1-k*.16),q.y+7+k*8);g.quadraticCurveTo(q.x,q.y-9+k*8,q.x+s*(1-k*.16),q.y+7+k*8);g.stroke();}
      g.strokeStyle='rgba(120,170,215,'+(a*.55).toFixed(3)+')';g.lineWidth=1;g.beginPath();g.moveTo(q.x-s,q.y+9);g.quadraticCurveTo(q.x,q.y-7,q.x+s,q.y+9);g.stroke();}
    if(N.zvezda){q=N.zvezda;zvezdicaCrtez(g,q.x,q.y,t,1);}
    crtajOrla(g,t);
    N.u.forEach(function(u){if(u.st==='obr'||u.st==='izlaz')crtajPticu(g,u,t);});
    for(i=0;i<N.cestice.length;i++){q=N.cestice[i];k=q.t/q.T;g.globalAlpha=Math.max(0,Math.min(1,(1-k)*2.5));
      if(q.prsten){g.strokeStyle='#fff';g.lineWidth=2;krug2(g,q.x,q.y,5+k*13);g.stroke();}
      else if(q.pero)peroCrtez(g,q.x,q.y,Math.sin(q.t*3.4+q.f)*.8+q.f,q.vel,q.pero[0],q.pero[1]);
      else{g.fillStyle=q.b;krug2(g,q.x,q.y,2.6*(1-k*.5));g.fill();}
      g.globalAlpha=1;}
    // стрелица ка топлом ваздуху, кад су залихе при крају
    if(faza==='igra'&&N.stanje==='tece'&&p.sn<M.sn*.3&&N.T.k>.5&&!uTermici()){s=N.T.x<p.x?-1:1;x=p.x+s*(58+Math.sin(t*7)*4);
      g.fillStyle='#e8681a';g.strokeStyle='#fff';g.lineWidth=2;g.lineJoin='round';g.beginPath();g.moveTo(x+s*9,OY);g.lineTo(x-s*3,OY-8);g.lineTo(x-s*3,OY+8);g.closePath();g.stroke();g.fill();}
    g.setTransform(raz,0,0,raz,0,0);
    if(N.blesak>0){g.fillStyle='rgba(255,255,255,'+(N.blesak*1.6).toFixed(3)+')';g.fillRect(0,0,W,H);}
    // бројачи
    g.textAlign='left';g.textBaseline='alphabetic';x=6;
    n='Налет '+Math.max(1,N.talas+1)+'/'+N.d.talasi.length;g.font='800 12.5px '+FONT;a=Math.max(68,Math.ceil(g.measureText(n).width)+15); // плочица је широка колико натпис тражи
    pilula(g,x,a);g.fillStyle=NOC;g.font='800 12.5px '+FONT;g.fillText(n,x+7,22.6);x+=a+10;
    pilula(g,x,50);
    for(i=0;i<3;i++){k=i<N.zv;g.globalAlpha=k?1:.25;g.fillStyle=k?'#ffcc33':'#8a8fb0';g.strokeStyle=k?'#9a6200':'#4d5270';g.lineWidth=1.1;g.lineJoin='round';zvezda(g,x+13+i*14.5,18,6.2,0);g.fill();g.stroke();}
    g.globalAlpha=1;x+=60;
    // залихе: колико орао још има снаге за замахе. Чува их Лептин.
    k=stegni(p.sn/M.sn,0,1);a=k<.3&&Math.floor(t*6)%2;
    g.fillStyle=NOC;zaobljen(g,x,8,W-x-36,20,7);g.fill();g.fillStyle='#fff8e6';zaobljen(g,x+2,10,W-x-40,16,5);g.fill();
    if(k>0){g.fillStyle=a?'#c8283c':k<.3?'#e8681a':'#f2b400';zaobljen(g,x+2,10,Math.max(10,(W-x-40)*k),16,5);g.fill();}
    g.fillStyle=NOC;g.font='800 10.5px '+FONT;g.fillText('залихе',x+8,22);
    nalepnica(g,slike[N.d.zitelj],338,18-(N.stanje==='gotovo'?Math.abs(Math.sin(N.st*7))*4:0),13);
    if(N.niz>1){n='у низу '+N.niz;g.font='800 12.5px '+FONT;a=g.measureText(n).width+10;g.fillStyle=NOC;zaobljen(g,6,34,a+4,22,7);g.fill();g.fillStyle='#fff8e6';zaobljen(g,8,36,a,18,5.5);g.fill();g.fillStyle='#b3261e';g.fillText(n,13,49.4);}
    for(i=0;i<N.u.length;i++)if(N.u[i].velik&&ziv(N.u[i])){q=N.u[i];y=36; // вођа јата: колико му је пера још остало
      g.fillStyle=NOC;zaobljen(g,W/2-52,y,104,13,6);g.fill();g.fillStyle='#fff8e6';zaobljen(g,W/2-50,y+2,100,9,4.5);g.fill();
      k=q.hp/q.treba;if(k>0){g.fillStyle='#3a3d48';zaobljen(g,W/2-50,y+2,Math.max(9,100*k),9,4.5);g.fill();}
      peroCrtez(g,W/2-60,y+6.5,-.5,.8,'#3a3d48','#12131a');}
    crtajDugme(g,t);
    // натписи
    g.textAlign='center';g.lineJoin='round';
    for(i=0;i<N.natpisi.length;i++){n=N.natpisi[i];k=n.vel?34:13.5;g.font='800 '+k+'px '+FONT;a=g.measureText(n.tekst).width/2+6;x=stegni(n.x,a,W-a);y=Math.max(64,n.y)-(n.vel?0:Math.min(1,n.t/.9)*18);
      g.globalAlpha=Math.min(1,(1-n.t/n.T)*3);
      if(n.vel){s=1+.5*Math.max(0,1-n.t/.18);g.save();g.translate(x,y);g.scale(s,s);x=y=0;}
      g.strokeStyle=NOC;g.lineWidth=n.vel?7:3.4;g.strokeText(n.tekst,x,y);g.fillStyle=n.vel?'#fff':'#ffcc33';g.fillText(n.tekst,x,y);if(n.vel)g.restore();}
    g.globalAlpha=1;
    if(N.stanje==='gotovo'&&faza==='igra'){g.font='800 30px '+FONT;k=Math.min(1,N.st*3);g.globalAlpha=k;g.strokeStyle=NOC;g.lineWidth=7;g.strokeText('Небо је мирно!',W/2,250);g.fillStyle='#fff';g.fillText('Небо је мирно!',W/2,250);g.globalAlpha=1;}
    if(N.savet&&faza==='igra'){n=N.savet.tekst;g.font='800 13.5px '+FONT;a=Math.min(W/2-6,g.measureText(n).width/2+13);y=346+Math.sin(t*4)*2; // савет
      g.globalAlpha=Math.min(1,N.savet.t*4);g.fillStyle=NOC;zaobljen(g,W/2-a-2,y-17,2*a+4,28,13);g.fill();g.fillStyle='#fff8e6';zaobljen(g,W/2-a,y-15,2*a,24,11);g.fill();g.fillStyle=NOC;g.fillText(n,W/2,y+2,2*a-14);g.globalAlpha=1;}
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
    if(faza==='meni'){stanjeEl.innerHTML='<h1>Перје лети</h1>';return;}
    var s='';for(var i=0;i<SRCA;i++)s+='<i'+(i<srca?'':' class="nema"')+'></i>';
    stanjeEl.innerHTML='<button type="button" class="u-stani" aria-label="Пауза"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8.5 5.5v13M15.5 5.5v13"/></svg></button><span>Ниво <b>'+(nivo+1)+'</b></span><span class="u-srca" role="img" aria-label="Срца: '+srca+'">'+s+'</span><span>Поени: <b class="pj-poeni">'+poeni+'</b></span>';
  }
  function crtajPoene(){var b=stanjeEl.querySelector('.pj-poeni');if(b)b.textContent=poeni;}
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
  function jedan(){return NIVOI.length===1;} // док је ниво један, нема кругова за избор нивоа
  function napred(){if(faza==='uvod')igraj();else if(faza==='vrh')dalje();}
  function likSlika(ko){return '../../assets/img/telograd/lik-'+ko+'.webp';}
  function meni(){
    faza='meni';crtajStanje();samBirao=false;
    if(odNivoa>NIVOI.length-1)odNivoa=0;
    izaberi();pokreni();
    tabla('<h2>Перје лети</h2><p class="u-opis">Јато врана хоће да отера орла крсташа. Одувај их замахом крила, а снагу скупи у топлом ваздуху!</p>'+
      // избор лика има своје питање изнад сличица, да се не превиди
      '<div class="pj-izbor"><span class="pj-ko" id="pj-ko">Ко лети са орлом?</span><div class="u-likovi" role="group" aria-labelledby="pj-ko">'+['plavka','mracko'].map(function(k){
        return '<button type="button" data-lik="'+k+'" aria-pressed="'+(P.lik===k)+'"><img src="'+likSlika(k)+'" alt="" width="240" height="240"><b>'+LIK[k].ime+'</b></button>';}).join('')+'</div></div>'+
      Igre.izborTezine(tez)+
      (jedan()?'':'<div class="u-nivoi" role="group" aria-label="Од ког нивоа?" style="--kol6:6;--kol4:6">'+krugovi()+'</div>')+
      '<p class="t-sitno" id="pj-odakle">'+odakle()+'</p>'+
      '<p class="t-sitno u-komande">'+(dodir?'Стави прст било где и превлачи: орао иде с њим.':'Стрелице и размак, или миш.')+'<span id="pj-naj">'+najbolje()+'</span></p>'+
      '<div class="t-dugmad"><button type="button" class="dugme dugme-glavno" data-sta="nova">Крени</button></div>','meni');
  }
  function izaberi(){nivo=odNivoa;ucitaj(nivo);noviTalas(0,true);crtaj();} // иза табле за избор кружи прво јато изабраног нивоа и тежине
  function krugovi(){
    return NIVOI.map(function(d,i){
      return '<button type="button" data-nivo="'+i+'" aria-pressed="'+(i===odNivoa)+'"'+(U.zv[d.id]?' class="presao sve"':U.pr[d.id]?' class="presao"':'')+' aria-label="Ниво '+(i+1)+', '+esc(d.ime)+(U.zv[d.id]?', пређен са свим звездицама':U.pr[d.id]?', пређен':'')+'">'+(i+1)+'</button>';}).join('');
  }
  function najbolje(){return U.naj?' Најбоље до сада: <b>'+U.naj+'</b>.':'';}
  function odakle(){var d=NIVOI[odNivoa],q=U.zv[d.id]?' · све звездице!':U.pr[d.id]?' · пређен':'';return(jedan()?'Пробни ниво':'Ниво '+(odNivoa+1))+': <b>'+esc(d.ime)+'</b> ('+esc(d.telo)+')'+q;}
  function uvod(){
    faza='uvod';ucitaj(nivo);srca=SRCA;poeniNaPocetku=poeni;crtajStanje();crtaj();pokreni();
    var d=N.d,Kom=dodir?'Превлачи прст: орао иде с њим и сам маше крилима.':'Стрелице воде орла, а размак је замах крилима. Може и мишем.',
      Okr=dodir?'додирни дугме у углу.':'притисни стрелицу надоле.';
    tabla('<p class="u-nivo">Ниво '+(nivo+1)+(tez?' · '+Igre.TEZINE[tez]:'')+(krug>1?' · круг '+krug:'')+'</p><h2>'+esc(d.ime)+' <small>('+esc(d.telo)+')</small></h2>'+
      '<p class="u-redovi">'+d.uvod.map(function(r){return '<span class="u-red">'+esc(r.replace('%K',Kom).replace('%O',Okr))+'</span>';}).join(' ')+'</p>'+
      '<p class="t-sitno u-preskoci">'+(dodir?'Додир: прескочи':'Размак: прескочи')+'</p>'+
      '<div class="t-dugmad"><button type="button" class="dugme dugme-glavno" data-sta="igraj">Крени</button></div>','uvod');
  }
  function igraj(){clearTimeout(redSat);ploca.hidden=true;faza='igra';pustiSve();crtajStanje();pokreni();}
  function pauza(){
    if(faza!=='igra')return;
    radi=false;faza='pauza';
    tabla('<h2>Пауза</h2><p class="u-koji">Ниво '+(nivo+1)+': '+esc(N.d.ime)+(tez?' · '+Igre.TEZINE[tez]:'')+(krug>1?' · круг '+krug:'')+'</p>'+
      '<div class="t-dugmad"><button type="button" class="dugme dugme-glavno" data-sta="nastavi">Настави</button><button type="button" class="dugme" data-sta="meni">'+(jedan()?'Избор тежине':'Избор нивоа')+'</button></div>','pauza');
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
      (z?'<h2>'+esc(z.ime)+'</h2><p>'+esc(z.sta)+' И орао чува залихе: док једри, скоро ништа не троши.</p>'+(nov?'<p class="t-nov">Ново у албуму</p>':''):'')+'</div>'+
      (d.tacno?'<p class="t-sitno u-red">'+esc(d.tacno)+'</p>':'')+
      '<p class="t-sitno u-red">Звездице: '+zv+' од 3'+(sve?' (све!)':'')+' · Поени: <b>'+poeni+'</b>'+(naj?', најбоље до сада!':'')+'</p></div>'+
      '<div class="t-dugmad">'+(jedan()?'<button type="button" class="dugme dugme-glavno" data-sta="krug">Још једном, брже</button><button type="button" class="dugme" data-sta="meni">Избор тежине</button>':
        '<button type="button" class="dugme dugme-glavno" data-sta="dalje">'+(poslednji?'Даље':'Следећи ниво')+'</button>')+'</div>','vrh');
  }
  function dalje(){
    if(jedan()){krug++;uvod();return;}
    if(nivo<NIVOI.length-1){nivo++;uvod();return;}
    faza='kraj';
    tabla('<h2>Цело небо је мирно!</h2><div class="u-redovi"><p class="u-red">Поени: <b>'+poeni+'</b>. Најбоље до сада: '+U.naj+'.</p>'+
      '<p class="t-sitno u-red">У следећем кругу јата су бржа.</p></div>'+
      '<div class="t-dugmad"><button type="button" class="dugme dugme-glavno" data-sta="krug">Још један круг</button><button type="button" class="dugme" data-sta="meni">Избор нивоа</button></div>','kraj');
  }
  function krajIgre(){
    faza='kraj';rekord();
    tabla('<h2>Јато је отерало орла</h2><p>Одлетео је иза брда да се одмори, па ће се вратити.</p><p>'+(N.talas<0?'':'Налет '+(N.talas+1)+' од '+N.d.talasi.length+' · ')+'Поени: <b>'+poeni+'</b>. Најбоље до сада: '+U.naj+'.</p>'+
      '<div class="t-dugmad"><button type="button" class="dugme dugme-glavno" data-sta="opet">Пробај поново</button><button type="button" class="dugme" data-sta="meni">'+(jedan()?'Избор тежине':'Избор нивоа')+'</button></div>','kraj');
  }
  ploca.addEventListener('click',function(e){
    var b=e.target.closest('button');
    if(!b){if(performance.now()-tablaOd<400)return; // прст који је још на пољу не сме да прескочи таблу која се тек појавила
      if(redoviTeku())redoviSvi();else if(faza==='uvod')napred();return;}
    if(b.dataset.lik){P.lik=b.dataset.lik;Igre.sacuvaj();ploca.querySelectorAll('[data-lik]').forEach(function(x){x.setAttribute('aria-pressed',x===b);});crtaj();return;}
    if(b.dataset.tezina){ // друга тежина: њене звездице, њено јато иза табле и њен први непређен ниво, осим ако је играч већ сам изабрао ниво
      if(+b.dataset.tezina===tez)return;
      P.tez=+b.dataset.tezina;postaviTezinu(P.tez);Igre.sacuvaj();
      if(!samBirao)odNivoa=prviNepredjen();
      ploca.querySelectorAll('[data-tezina]').forEach(function(x){x.setAttribute('aria-pressed',x===b);});
      if(!jedan())ploca.querySelector('.u-nivoi').innerHTML=krugovi();
      ploca.querySelector('#pj-naj').innerHTML=najbolje();izaberi();ploca.querySelector('#pj-odakle').innerHTML=odakle();uklopi();return;}
    if(b.dataset.nivo){odNivoa=+b.dataset.nivo;samBirao=true;ploca.querySelectorAll('[data-nivo]').forEach(function(x){x.setAttribute('aria-pressed',x===b);});
      izaberi();ploca.querySelector('#pj-odakle').innerHTML=odakle();return;}
    var sta=b.dataset.sta;
    if(e.detail===0&&performance.now()-redTaster<600)return; // размак је већ обрађен на тастатури, па не сме да „кликне” и дугме
    if(faza!=='meni'&&faza!=='uvod'&&faza!=='pauza'&&performance.now()-tablaOd<400)return; // замах у часу кад се ниво заврши не сме да притисне дугме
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
  function pustiSve(){K.levo=K.desno=K.puca=K.okret=K.sam=false;K.tap=0;K.cilj=null;prst=null;}
  var TASTERI={ArrowLeft:'levo',ArrowRight:'desno',KeyA:'levo',KeyD:'desno',ArrowUp:'puca',KeyW:'puca',ArrowDown:'okret',KeyS:'okret'}; // слова по месту на тастатури, па раде и са ћирилицом
  window.addEventListener('keydown',function(e){
    if(prikaz.hidden||e.ctrlKey||e.metaKey||e.altKey)return;
    var razmak=e.key===' '||e.key==='Spacebar',potvrda=razmak||e.key==='Enter';
    if((faza==='uvod'||faza==='vrh'||faza==='kraj')&&potvrda){
      var teku=redoviTeku();
      if(teku||faza==='uvod'){
        e.preventDefault();if(e.repeat)return;redTaster=performance.now();
        if(redTaster-tablaOd<400)return; // тастер којим се играло не сме да прескочи таблу која се тек појавила
        if(teku)redoviSvi();else napred();}
      else if(e.repeat||performance.now()-tablaOd<700)e.preventDefault(); // држао се размак за замах: табла се не прескаче њим
      return;}
    if(faza!=='igra'){if(faza==='pauza'&&(e.key==='Escape'||e.code==='KeyP'))igraj();return;}
    var s=TASTERI[e.code]||TASTERI[e.key]||(razmak?'puca':null);
    if(s==='okret'){e.preventDefault();if(!e.repeat)K.okret=true;}
    else if(s){e.preventDefault();if(s==='puca'&&!e.repeat)K.tap=.15;K[s]=true;K.sam=false;if(s==='levo'||s==='desno')K.cilj=null;}
    else if(e.key==='Escape'||e.code==='KeyP')pauza();
  });
  window.addEventListener('keyup',function(e){
    if((e.key===' '||e.key==='Spacebar'||e.key==='Enter')&&performance.now()-redTaster<600)e.preventDefault(); // да пуштање размака не „кликне” дугме
    var s=TASTERI[e.code]||TASTERI[e.key]||(e.key===' '||e.key==='Spacebar'?'puca':null);if(s&&s!=='okret')K[s]=false;
  });
  window.addEventListener('blur',pustiSve);
  document.addEventListener('visibilitychange',function(){
    if(document.hidden)pauza();
    else if(!prikaz.hidden&&N&&faza!=='pauza')pokreni();
  });
  // Прст може да стоји било где поред поља или на њему: орао се помера колико и прст, па га шака не заклања. Док је прст на екрану, орао сам маше кад има кога пред собом.
  // Други прст било где, или додир дугмета у углу поља, значи окрет. Миш: орао иде за показивачем, лево дугме је замах, а десно окрет.
  var prst=null;
  function xPolja(e){var r=platno.getBoundingClientRect();return(e.clientX-r.left)/r.width*W;}
  function naDugmetu(e){var r=platno.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*W,y=(e.clientY-r.top)/r.height*H;return duzina(x-DUGME.x,y-DUGME.y)<DUGME.r+9;}
  teren.addEventListener('pointerdown',function(e){
    if(faza!=='igra'||e.target.closest('.u-ploca'))return;
    if(naDugmetu(e)||(e.pointerType==='mouse'&&e.button===2)){e.preventDefault();K.okret=true;return;}
    if(e.pointerType==='mouse'){if(e.button!==0)return;K.cilj=stegni(xPolja(e),RUB,W-RUB);K.puca=true;K.sam=false;K.tap=.15;return;}
    e.preventDefault();
    if(prst){K.okret=true;return;}                        // други прст
    prst={id:e.pointerId,x:e.clientX,p:N.p.x,x0:e.clientX,t0:performance.now(),pom:0};K.cilj=N.p.x;K.puca=true;K.sam=true;
  });
  window.addEventListener('pointermove',function(e){
    if(faza!=='igra')return;
    if(e.pointerType==='mouse'){if(e.target.closest&&e.target.closest('#pj-teren'))K.cilj=stegni(xPolja(e),RUB,W-RUB);return;}
    if(!prst||e.pointerId!==prst.id)return;
    var r=platno.getBoundingClientRect(),x=prst.p+(e.clientX-prst.x)/r.width*W*1.25;
    prst.pom=Math.max(prst.pom,Math.abs(e.clientX-prst.x0));
    if(x<RUB||x>W-RUB){x=stegni(x,RUB,W-RUB);prst.x=e.clientX;prst.p=x;} // на ивици се мера помери, па кретање назад одмах води орла назад
    K.cilj=x;
  });
  function pusti(e){
    if(e.pointerType==='mouse'){if(e.button===0||e.type==='pointercancel')K.puca=false;return;}
    if(prst&&e.pointerId===prst.id){
      if(e.type==='pointerup'&&performance.now()-prst.t0<240&&prst.pom<10)K.tap=.15;   // кратак додир је један замах
      prst=null;K.puca=false;K.sam=false;K.cilj=null;}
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
  Igre.igre.perje={otvori:function(){
    meri();
    if(faza==='meni'||!N)meni();else if(faza==='igra')pauza();else{crtaj();if(faza!=='pauza')pokreni();}
  },meri:meri};
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(function(){if(!radi)crtaj();uklopi();});
})();

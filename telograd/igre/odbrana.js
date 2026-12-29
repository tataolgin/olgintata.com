// Одбрана Страже: Плавка или Мрачко возе Гутача и бране ћелије од чета уљеза које стижу са удахом.
// Игра је као стари „освајачи из свемира”: чета корача лево-десно у такту Бубња и спушта се ред по ред, а што их је мање, такт је бржи.
// Разлика је у томе што Ипсилонка уљеза не уклони, него га само облепи: он падне, а Гутач треба да га дохвати и прогута док још није скинуо налепницу.
// Поље је 360×540: горе ваздух, на висини TRAKA_Y трака од слузи са заклонима које Метлари гурају ка грлу, на висини TLO под, а испод њега ћелије.
// Ниво се додаје у низ NIVOI: чета сваког удаха се црта знацима (talasi). Мере тежина су у MERE.
(function(){
  var $=Igre.$,esc=Igre.esc,P=Igre.pamti.odbrana;
  var prikaz=$('p-odbrana'),teren=$('od-teren'),sto=$('od-sto'),polje=$('od-polje'),platno=$('od-platno'),ploca=$('od-ploca'),stanjeEl=$('od-stanje');
  var c=platno.getContext('2d');
  var W=360,H=540,KORAK=1/120;
  var TLO=494,TRAKA_Y=414,LINIJA=440;   // под, трака од слузи и висина испод које чета не сме да сиђе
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
  // roni: [на колико секунди уљез полети на лика, брзина, колико их одједном]; sefT: на колико секунди гађа велики уљез; pera: колико перца може да стигне по удаху; zvLezi: колико звездица чека на поду.
  var MERE=[
    {hitaca:3,hlad:.24,pomoc:75,takt:[.72,.22],korak:7,spust:11,kapMax:2,kapT:[1.7,2.8],kapV:120,cilja:.2,budi:11,doseg:52,rusi:6.5,traka:7,roni:[8.5,120,1],sefT:3.8,pera:2,zvLezi:8},
    {hitaca:2,hlad:.22,pomoc:30,takt:[.56,.15],korak:8,spust:14,kapMax:3,kapT:[1.3,2.4],kapV:140,cilja:.3,budi:6.5,doseg:46,rusi:9,traka:11,roni:[7.5,140,1],sefT:3.8,pera:1,zvLezi:6},
    {hitaca:2,hlad:.2,pomoc:0,takt:[.43,.1],korak:9,spust:17,kapMax:5,kapT:[.65,1.3],kapV:200,cilja:.5,budi:4.2,doseg:41,rusi:11,traka:15,roni:[4,200,1],sefT:2.4,pera:1,zvLezi:4.5}];
  var tez=0,U=P,M=MERE[0];
  function postaviTezinu(t){tez=t===1||t===2?t:0;M=MERE[tez];U=Igre.uspeh(P,tez);}
  postaviTezinu(P.tez);

  /* ---------- нивои ---------- */
  // talasi: сваки удах доноси једну чету. Ред је низ знакова: 1 зелени, 2 наранџасти (капљица му пада брже), 3 љубичасти са љуском (прва Ипсилонка скине љуску, друга се залепи), . празно место.
  // sef: {treba, r}: велики уљез изнад чете, пада тек кад се на њега залепи толико Ипсилонки.
  // odbrana: чиме се то место само брани кад Гутач ухвати перце. У носу је то кијање.
  // tez: [измене за „Средње”, измене за „Тешко”].
  var NIVOI=[
    {id:'nos',ime:'Ваздушна капија',telo:'нос',zitelj:'Метлари',boje:'nos',odbrana:'kija',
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
        uvod:['Уљези су ушли кроз Ваздушну капију, то јест кроз нос. Хоће у ћелије!','%K Облепљен уљез падне, а Гутач га прогута пре него што скине налепницу.','Пази: чета је брза, а понеки уљез полети право на тебе!']}]}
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

  /* заклони од слузи: сваки је мрежа зрнаца која се троше */
  var ZK=9,ZR=6,ZC=5.4,STITOVA=3,RAZMAK_ST=150;
  function noviStit(x){
    var z=[],r,k;
    for(r=0;r<ZR;r++){z.push([]);for(k=0;k<ZK;k++)z[r].push(r===0?k>1&&k<7:r===1?k>0&&k<8:true);}
    return{x:x,z:z,s:null,br:0,f:sl()*6};
  }
  function ucitaj(i,semeZa){
    var d=opisNivoa(i),j;
    seme=(semeZa||Math.floor(Math.random()*4294967296))|0;
    N={d:d,t:0,stanje:'predah',st:0,talas:-1,u:[],F:null,n0:1,ips:[],kapi:[],stit:[],traka:0,natpisi:[],cestice:[],
      p:{x:W/2,v:0,smer:1,hlad:0,baca:9,nr:0,osam:0,usta:0,zvace:0,sit:0,podrig:0,t:0},
      kapT:1.5,roniT:4,lopovT:0,lopovBr:0,zvezda:null,zvT:false,zv:0,pero:null,perT:0,perBr:0,kija:null,trese:0,blesak:0,niz:0,najNiz:0,pojeo:0,uTalasu:0,ukTalas:1,
      strah:0,vaz:0,vazP:0,zvukT:-9,savet:null,savT:0,bacio:0,pali:0,udarci:{kap:0,ronilac:0,prodor:0}};
    for(j=0;j<STITOVA;j++)N.stit.push(noviStit(-10+j*RAZMAK_ST+30));
    pozadina=null;
    slikaZitelja(d.zitelj);
  }
  function slikaZitelja(ime){
    var z=Igre.zitelj(ime);if(!z||slike[ime])return;
    var s=new Image();s.onload=function(){if(!radi)crtaj();};s.src=Igre.slika(z.br);slike[ime]=s;
  }
  function noviTalas(i,odmah){ // нова чета: улети са удахом кроз ноздрве и стане у строј
    var t=N.d.talasi[i],kol=0,n=0,y0=t.sef?142:78;
    N.talas=i;N.u=N.u.filter(function(u){return u.st==='odleti';});
    t.red.forEach(function(r){kol=Math.max(kol,r.length);});
    N.F={x:(W-(kol-1)*SX)/2,y:y0,y0:y0,px:(W-(kol-1)*SX)/2,py:y0,smer:sl()<.5?-1:1,t:0,T:1,br:0,poza:0,guraj:0,red:t.red.length};
    t.red.forEach(function(r,j){for(var k=0;k<r.length;k++){var v='123'.indexOf(r.charAt(k));if(v<0)continue;
      N.u.push({v:v,k:k,r:j,x:0,y:-30,st:odmah?'red':'ulaz',t:-n*.055,od:k<kol/2?0:1,ljuska:v===2?1:0,nal:[],treba:1,f:sl()*6,nad:0,trza:0,rot:0});n++;}});
    if(t.sef)N.u.push({v:9,k:-1,r:-1,x:W/2,y:-60,yb:84,w:0,st:odmah?'sef':'ulaz',t:-.3,od:0,ljuska:0,nal:[],treba:t.sef.treba,f:0,nad:0,trza:0,rot:0,r0:27,velik:1,gadja:M.sefT,griz:0,grizT:0});
    N.n0=n;N.ukTalas=n+(t.sef?1:0);N.uTalasu=0;
    N.stanje='tece';N.st=0;N.kapT=izmedju(1.6,2.4);N.roniT=M.roni[0]*.8+2;N.lopovT=izmedju(4.5,6.5);N.lopovBr=0;N.zvT=false;N.perBr=0;N.perT=0;
    N.u.forEach(function(u){postavi(u);if(u.st==='sef')sefMesto(u);});
    if(!odmah){natpis(W/2,250,'Удах '+(i+1),1.5,1);Igre.zvuk([[392,0,.12,.04],[330,.09,.12,.045],[262,.18,.14,.05],[196,.28,.26,.06]]);}
  }

  /* ---------- чета ---------- */
  function uStroju(u){return u.st==='red'||u.st==='sprema';}
  function ziv(u){return u.st!=='odleti'&&u.st!=='lopov';}   // још га има: удах није готов док ту није нико
  function FX(){var F=N.F,s=glatko(Math.min(1,F.t/Math.min(.15,F.T*.6)));return[F.px+(F.x-F.px)*s,F.py+(F.y-F.py)*s];}
  function mesto(u){var q=FX();return[q[0]+u.k*SX,q[1]+u.r*SY];}
  function postavi(u){if(uStroju(u)){var q=mesto(u);u.x=q[0];u.y=q[1];}}
  function takt(){ // што их је мање, Бубањ бије брже
    var n=0;N.u.forEach(function(u){if(ziv(u)&&!u.velik&&u.st!=='pada'&&u.st!=='lezi'&&u.st!=='hvata')n++;});
    return(M.takt[1]+(M.takt[0]-M.takt[1])*Math.pow(n/N.n0,.85))/krugBrze();
  }
  var BUBANJ=[196,175,165,147];
  function mars(dt){
    var F=N.F,T=F.T,mn=1e9,mx=-1e9,ima=false;
    if(F.guraj>0){var g=Math.min(F.guraj,230*dt);F.guraj-=g;if(F.y-g<F.y0){g=Math.max(0,F.y-F.y0);F.guraj=0;}F.y-=g;F.py-=g;}
    F.t+=dt;
    if(F.t<T)return;
    N.u.forEach(function(u){if(u.st==='ulaz'&&!u.velik)ima=true;});
    F.px=F.x;F.py=F.y;F.t=0;F.T=takt();F.poza^=1;F.br++;
    if(N.t-N.zvukT>.11){N.zvukT=N.t;Igre.zvuk([[BUBANJ[F.br%4],0,.1,.075]]);}
    if(ima)return; // док чета улеће, само тапка у месту
    N.u.forEach(function(u){if(uStroju(u)){mn=Math.min(mn,u.k);mx=Math.max(mx,u.k);}});
    if(mn>mx)return;
    if(F.x+(F.smer>0?mx:mn)*SX+F.smer*M.korak>W-RUB||F.x+(F.smer>0?mx:mn)*SX+F.smer*M.korak<RUB){F.y+=M.spust;F.smer=-F.smer;}
    else F.x+=F.smer*M.korak;
  }
  function slobodnoMesto(u){ // место у строју за уљеза који се враћа: своје, ако је још у пољу и празно, иначе најближе
    var F=N.F,naj=null,bod=1e9,k,r,x,b,zau={};
    N.u.forEach(function(q){if(q!==u&&!q.velik&&(uStroju(q)||q.st==='vraca'||q.st==='ulaz'||q.st==='roni'||q.st==='zalep'))zau[q.k+','+q.r]=1;});
    for(r=0;r<Math.max(F.red,3);r++)for(k=-9;k<16;k++){
      x=F.x+k*SX;if(x<RUB||x>W-RUB||zau[k+','+r])continue;
      b=Math.abs(k-u.k)+Math.abs(r-u.r)*1.5;if(b<bod){bod=b;naj=[k,r];}}
    if(naj){u.k=naj[0];u.r=naj[1];}
  }
  function vrati(u){u.st='vraca';u.t=0;u.x0=u.x;u.y0=u.y;u.rot=0;if(!u.velik)slobodnoMesto(u);}
  function sefMesto(u){u.x=W/2+Math.sin(u.w)*(W/2-62);u.y=u.yb+Math.sin(N.t*2.1)*3;}
  function najnizi(){var y=0;N.u.forEach(function(u){if(uStroju(u)||u.st==='sef')y=Math.max(y,u.y+(u.velik?u.r0-8:0));});return y;}

  /* ---------- Ипсилонке ---------- */
  function baci(){
    var p=N.p;
    N.ips.push({x:p.x+7*p.smer,y:426,vx:0,t:0});p.hlad=M.hlad;p.baca=0;K.tap=0;N.bacio++;
    Igre.zvuk([[740,0,.04,.04],[988,.03,.06,.035]]);
  }
  function pogodak(u,q){
    u.trza=.22;
    if(u.st==='lopov'){ // крадљивац испусти звездицу
      N.zvezda={x:u.x,y:u.y+4,vy:-30,st:'pada',t:0};N.zvT=true;Igre.zvuk('zvezdaTu');
    }
    if(u.ljuska>0){u.ljuska=0;Igre.zvuk([[330,0,.05,.07],[220,.04,.07,.06]]);
      [-1,1].forEach(function(s){N.cestice.push({x:u.x+s*5,y:u.y-7,vx:s*70,vy:-90,t:0,T:.7,ljuska:s,g:420});});
      prsten(q.x,q.y);return;}
    u.nal.push([stegni(q.x-u.x,-8,8)*(u.velik?2:.4)+(u.velik?izmedju(-9,9):0),u.velik?izmedju(-12,16):1,izmedju(-.5,.5)]);
    Igre.zvuk('nalepi');
    if(u.nal.length>=u.treba){
      u.st='pada';u.t=0;u.vy=-46;u.nad=0;u.x0=u.x;
      prsni(u.x,u.y,'#cfeeff',7);
      if(u.velik){N.trese=.3;poeni+=50;natpis(u.x,u.y-34,'Облепљен!',1.4);Igre.zvuk('budi');crtajPoene();}
    }else prsten(q.x,q.y);
  }
  function ipsilonke(dt){
    var i,j,q,u,naj,d,mx,my,kraj;
    for(i=N.ips.length-1;i>=0;i--){q=N.ips[i];q.t+=dt;q.y-=LET*dt;
      if(M.pomoc){naj=26;d=0; // Ипсилонка пасује на свог уљеза: на лакшим тежинама мало скрене ка њему
        for(j=0;j<N.u.length;j++){u=N.u[j];if(!meta(u)||u.y>q.y-6||u.y<q.y-170)continue;if(Math.abs(u.x-q.x)<naj){naj=Math.abs(u.x-q.x);d=u.x-q.x;}}
        if(naj>5)q.x+=stegni(d,-M.pomoc*dt,M.pomoc*dt);}
      kraj=q.y<30;
      for(j=0;j<N.u.length&&!kraj;j++){u=N.u[j];if(!meta(u))continue;
        mx=u.velik?u.r0+3:15;my=u.velik?u.r0:12;
        if(Math.abs(u.x-q.x)<mx&&Math.abs(u.y-q.y)<my){pogodak(u,q);kraj=true;}}
      for(j=N.kapi.length-1;j>=0&&!kraj;j--){u=N.kapi[j]; // Ипсилонка зауставља и капљицу
        if(Math.abs(u.x-q.x)<9&&Math.abs(u.y-q.y)<11){prsni(u.x,u.y,'#d9b8ff',6);N.kapi.splice(j,1);poeni+=5;crtajPoene();Igre.zvuk('kap');kraj=true;}}
      if(kraj)N.ips.splice(i,1);
    }
  }
  function meta(u){return u.y>34&&(uStroju(u)||u.st==='ulaz'||u.st==='roni'||u.st==='zalep'||u.st==='vraca'||u.st==='sef'||u.st==='lopov');}

  /* ---------- шта уљези раде ---------- */
  function prviUKoloni(){ // у свакој колони само најнижи може да баци капљицу
    var L={},R=[],k;
    N.u.forEach(function(u){if(u.st==='red'&&(!L[u.k]||L[u.k].r<u.r))L[u.k]=u;});
    for(k in L)R.push(L[k]);return R;
  }
  function kapni(x,y,vx,brza){N.kapi.push({x:x,y:y,vx:vx||0,vy:M.kapV*(brza?1.25:1)*(1+(krugBrze()-1)*.6),t:0,brza:brza});}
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
      else if(u.st==='sef'){[-1,0,1].concat(tez===2?[-2,2]:[]).forEach(function(s){kapni(u.x+s*10,u.y+u.r0,s*42,false);});Igre.zvuk([[294,0,.08,.06],[233,.06,.1,.06]]);}
    }
  }
  function ronjenje(dt){ // понеки уљез изађе из строја и полети на лика
    var n=0,L,i,u;
    N.u.forEach(function(u){if(u.st==='roni'||u.st==='sprema'||u.st==='zalep')n++;});
    N.roniT-=dt;
    if(N.roniT<=0&&(N.talas>0||tez===2)){N.roniT=M.roni[0]*izmedju(.75,1.25);
      if(n<M.roni[2]){L=N.u.filter(function(u){return u.st==='red'&&!u.ljuska;});
        if(L.length>1){u=L[Math.floor(sl()*L.length)];u.st='sprema';u.t=0;Igre.zvuk([[880,0,.05,.04],[880,.1,.05,.04]]);}}}
    for(i=0;i<N.u.length;i++){u=N.u[i];
      if(u.st==='sprema'){u.t+=dt;if(u.t>=.6){u.st='roni';u.t=0;u.tx=N.p.x;Igre.zvuk([[784,0,.09,.05],[587,.08,.1,.05],[392,.17,.16,.05]]);}}
      else if(u.st==='roni'){u.t+=dt;
        if(u.y<TRAKA_Y-30)u.tx+=stegni(N.p.x-u.tx,-60*dt,60*dt);
        u.y+=M.roni[1]*krugBrze()*dt;u.x=stegni(u.x+stegni(u.tx-u.x,-M.roni[1]*.62*dt,M.roni[1]*.62*dt)+Math.cos(u.t*6)*46*dt,18,W-18);u.rot=Math.sin(u.t*9)*.3;
        if(uSlizi(u.x,u.y+4,7)){u.st='zalep';u.t=0;Igre.zvuk([[196,0,.12,.07],[165,.09,.16,.06]]);natpis(u.x,u.y-16,'Залепио се!',.9);}
        else if(N.p.nr<=0&&Math.abs(u.x-N.p.x)<27&&u.y>TLO-52){udar('ronilac');vrati(u);}
        else if(u.y>TLO-12){prsten(u.x,TLO-6);vrati(u);}}
      else if(u.st==='zalep'){u.t+=dt;u.x+=M.traka*dt;u.rot=Math.sin(u.t*26)*.16;if(u.t>3||u.x>W-14)vrati(u);}
    }
  }
  function velikiUljez(u,dt){
    var sam=!N.u.some(function(q){return ziv(q)&&!q.velik;}),ljut=u.nal.length/u.treba;
    u.w+=dt*(.55+ljut*.5+(sam?.35:0)+tez*.14)*krugBrze();
    if(sam)u.yb+=dt*(6+tez*3.5);                              // остао је сам: спушта се
    if(N.F.guraj>0)u.yb=Math.max(84,u.yb-190*dt);
    sefMesto(u);
    u.gadja-=dt*(sam?1.25:1);
    if(u.gadja<=0){u.gadja=M.sefT*izmedju(.85,1.2);u.nad=.5;}
  }
  function lopov(dt){ // крадљивац носи звездицу преко врха поља; ако промакне, врати се
    var i,u,ima=false;
    for(i=N.u.length-1;i>=0;i--){u=N.u[i];if(u.st!=='lopov')continue;ima=true;
      u.t+=dt;u.x+=u.vx*dt;u.y=54+Math.sin(u.t*3.2)*5;
      if(u.x<-26||u.x>W+26){N.u.splice(i,1);N.lopovT=izmedju(6,8);}}
    if(ima||N.zvT||N.lopovBr>=4)return;
    N.lopovT-=dt;
    if(N.lopovT<=0&&N.u.some(ziv)){N.lopovBr++;i=sl()<.5?-1:1;
      N.u.push({v:8,k:0,r:0,x:i<0?W+20:-20,y:54,vx:i*(62+tez*22),st:'lopov',t:0,ljuska:0,nal:[],treba:1,f:0,nad:0,trza:0,rot:0});
      Igre.zvuk([[1047,0,.06,.045],[1319,.08,.06,.045],[1047,.16,.06,.045],[1319,.24,.06,.045]]);savet('lopov','Крадљивац носи звездицу!',3);}
  }

  /* ---------- заклони од слузи ---------- */
  function uSlizi(x,y,r){ // има ли на том месту слузи; враћа заклон
    for(var i=0;i<N.stit.length;i++){var s=N.stit[i],k=Math.floor((x-s.x)/ZC),j=Math.floor((y-(TRAKA_Y-ZR*ZC))/ZC);
      if(x<s.x-r||x>s.x+ZK*ZC+r||y<TRAKA_Y-ZR*ZC-r||y>TRAKA_Y+2)continue;
      for(var a=-1;a<2;a++)for(var b=0;b<2;b++)if(s.z[j+b]&&s.z[j+b][k+a])return s;}
    return null;
  }
  function odlomi(s,x,y,r){
    var j,k,n=0,cx,cy;
    for(j=0;j<ZR;j++)for(k=0;k<ZK;k++){if(!s.z[j][k])continue;cx=s.x+(k+.5)*ZC;cy=TRAKA_Y-(ZR-j-.5)*ZC;
      if(duzina(cx-x,cy-y)<r){s.z[j][k]=false;n++;}}
    if(n)s.s=null;return n;
  }
  function zakloni(dt){
    var i,s,duz=STITOVA*RAZMAK_ST,v=M.traka*dt;
    N.traka+=v;
    for(i=0;i<N.stit.length;i++){s=N.stit[i];s.x+=v;s.br+=dt;
      if(s.x>W+24)N.stit[i]=noviStit(s.x-duz);}                // на десном крају слуз оде ка грлу, а са леве стране Метлар догура нову
    N.u.forEach(function(u){if(!uStroju(u)||u.y+11<TRAKA_Y-ZR*ZC)return;N.stit.forEach(function(s){if(u.x>s.x-14&&u.x<s.x+ZK*ZC+14)odlomi(s,u.x,u.y+3,13);});});
  }

  /* ---------- капљице ---------- */
  function kapljice(dt){
    var i,q,s,p=N.p;
    for(i=N.kapi.length-1;i>=0;i--){q=N.kapi[i];q.t+=dt;q.y+=q.vy*dt;q.x+=q.vx*dt;
      s=uSlizi(q.x,q.y+4,2);
      if(s&&odlomi(s,q.x,q.y+4,M.rusi)){prsni(q.x,q.y,'#cfe07a',5);Igre.zvuk([[175,0,.06,.05]]);N.kapi.splice(i,1);continue;}
      if(p.nr<=0&&!N.kija&&Math.abs(q.x-p.x)<17&&q.y>440&&q.y<TLO-4){N.kapi.splice(i,1);udar('kap');return;} // udar склања и околне капљице, па се низ мења
      if(q.y>TLO-3||q.x<8||q.x>W-8){prsni(q.x,Math.min(q.y,TLO-3),'#d9b8ff',4);N.kapi.splice(i,1);}
    }
  }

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
    nauci('guta');
    if(u.velik){N.trese=.35;p.podrig=1.1;}
  }
  function nalepljeni(dt){
    var i,u,p=N.p,q,k,blizu=0;
    for(i=N.u.length-1;i>=0;i--){u=N.u[i];
      if(u.trza>0)u.trza-=dt;
      if(u.st==='pada'){u.t+=dt;
        u.vy=Math.min(u.velik?95:(tez===0?96:120),u.vy+230*dt);u.y+=u.vy*dt;u.rot=Math.sin(u.t*4+u.f)*.35;
        u.x=stegni(u.x+Math.sin(u.t*2.6+u.f)*9*dt,20,W-20);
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
        if(u.velik)k=[W/2+Math.sin(u.w)*(W/2-62),u.yb];else k=mesto(u);
        u.x=u.x0+(k[0]-u.x0)*glatko(q)+Math.sin(q*Math.PI)*(u.x0<W/2?-1:1)*26;u.x=stegni(u.x,16,W-16);u.y=u.y0+(k[1]-u.y0)*glatko(q);
        if(q>=1){u.st=u.velik?'sef':'red';u.t=0;}}
    }
    p.usta=stegni(p.usta+(blizu?dt:-dt)/.1,0,1);
  }
  function ulet(u){ // лет кроз ноздрву до места у строју
    var T=1.05,q=stegni(u.t/T,0,1),x0=u.od?W/2+66:W/2-66,m=u.velik?[W/2+Math.sin(u.w)*(W/2-62),u.yb]:mesto(u),a=(1-q)*5.2*(u.od?-1:1),R=70*(1-q)*Math.min(1,q*3);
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
    var q=N.pero,p=N.p,y;
    if(!q){
      N.perT+=dt;y=najnizi();
      if(N.perBr<M.pera&&!N.kija&&N.perT>9&&N.u.some(ziv)&&(N.uTalasu>=N.ukTalas*(.4+.3*N.perBr)||y>300)){
        N.perBr++;N.perT=0;N.pero={x:izmedju(70,W-70),y:-10,t:0,x0:0,st:'pada'};N.pero.x0=N.pero.x;Igre.zvuk([[1568,0,.09,.035],[1319,.1,.09,.035],[1568,.2,.14,.035]]);savet('pero','Ухвати перце!',4);}
      return;}
    q.t+=dt;
    if(q.st==='pada'){q.y+=(46+tez*8)*dt;q.x=stegni(q.x0+Math.sin(q.t*1.7)*38,20,W-20);if(q.y>=TLO-8){q.y=TLO-8;q.st='lezi';q.t2=0;}}
    else{q.t2+=dt;if(q.t2>7-tez*1.5){N.pero=null;return;}}
    if(q.y>436&&Math.abs(q.x-p.x)<36){N.pero=null;nauci('pero');N.kija={t:0,bum:false};Igre.zvuk([[330,0,.16,.07],[392,.22,.16,.07],[494,.5,.3,.08]]);}
  }
  var AH=1.05,APCIHA=1.15;     // колико траје „Ах... ах...” и колико дува
  function oduvaj(u){u.st='odleti';u.t=0;u.vx=izmedju(-110,110);u.vy=-izmedju(300,430);u.vr=izmedju(-14,14);u.nad=0;}
  function kijanje(dt){
    var q=N.kija,r,n=0,L=[];if(!q)return;
    q.t+=dt;
    if(!q.bum&&q.t>=AH){q.bum=true;N.trese=.75;N.blesak=.35;
      Igre.zvuk([[1244,0,.05,.1],[330,.03,.1,.12],[988,.05,.05,.08],[247,.08,.16,.12],[784,.1,.06,.07],[196,.16,.26,.11],[587,.18,.08,.05],[147,.28,.34,.09],[440,.3,.1,.035]]);
      N.kapi.forEach(function(k){prsni(k.x,k.y,'#d9b8ff',3);});N.kapi=[];
      // издувају се рониоци и најнижи ред, а ако је он скоро празан, и ред изнад њега
      N.u.forEach(function(u){if(uStroju(u)&&L.indexOf(u.r)<0)L.push(u.r);});L.sort(function(a,b){return b-a;});
      N.u.forEach(function(u){if(u.st==='roni'||u.st==='zalep'||(u.st==='vraca'&&!u.velik)){oduvaj(u);n++;}});
      while(n<4&&(r=L.shift())!==undefined)N.u.forEach(function(u){if(uStroju(u)&&u.r===r){oduvaj(u);n++;}});
      N.uTalasu+=n;N.pojeo+=n;poeni+=n*10;crtajPoene();if(n)natpis(W/2,300,'Избачено: '+n,1.4);
      N.F.guraj+=88;
      N.stit=N.stit.map(function(s){var z=noviStit(s.x);z.br=0;return z;}); // нова слуз
    }
    if(q.t>=AH+APCIHA)N.kija=null;
  }

  /* ---------- лик и Гутач ---------- */
  function udar(kako){
    var p=N.p;
    if(p.nr>0||N.stanje!=='tece'||N.kija)return;
    N.udarci[kako]++;srca--;p.nr=2.3;p.osam=.8;N.trese=.3;N.niz=0;Igre.zvuk('jao');natpis(p.x,414,'Јао!',.9);crtajStanje();
    N.kapi=N.kapi.filter(function(q){return Math.abs(q.x-p.x)>70||q.y<330;});
    if(srca<=0){N.stanje='pad';N.st=0;}
  }
  function prodor(){ // чета је сишла до ћелија: срце мање, а Метлари је одгурају горе
    N.udarci.prodor++;srca--;crtajStanje();N.trese=.5;N.niz=0;Igre.zvuk('jao');natpis(W/2,372,'Стигли су до ћелија!',1.6);
    N.kapi=[];N.p.nr=Math.max(N.p.nr,2);N.F.guraj=400;
    N.u.forEach(function(u){if(u.st==='sef')u.yb=84;});
    if(srca<=0){N.stanje='pad';N.st=0;}
  }
  function igrac(dt){
    var p=N.p,z=(K.desno?1:0)-(K.levo?1:0),d;
    p.t+=dt;p.hlad-=dt;p.baca+=dt;if(p.nr>0)p.nr-=dt;if(p.osam>0)p.osam-=dt;if(p.zvace>0)p.zvace-=dt;if(p.podrig>0){d=p.podrig;p.podrig-=dt;if(d>.6&&p.podrig<=.6)podrig();}
    if(K.tap>0)K.tap-=dt;
    if(z){K.cilj=null;p.v+=stegni(z*BRZ-p.v,-3400*dt,3400*dt);}
    else if(K.cilj!==null){d=K.cilj-p.x;p.v=stegni(d*24,-BRZ_MIS,BRZ_MIS);}
    else p.v+=stegni(-p.v,-3000*dt,3000*dt);
    p.x+=p.v*dt;
    if(p.x<34){p.x=34;if(p.v<0)p.v=0;}else if(p.x>W-34){p.x=W-34;if(p.v>0)p.v=0;}
    if(Math.abs(p.v)>30)p.smer=p.v>0?1:-1;
    if((K.puca||K.tap>0)&&p.hlad<=0&&N.ips.length<M.hitaca&&N.stanje==='tece'&&!N.kija){baci();nauci('baci');}
  }
  function podrig(){N.p.sit=0;natpis(N.p.x+22,430,'Бррр!',1.3);Igre.zvuk([[110,0,.1,.12],[87,.07,.1,.12],[104,.14,.1,.12],[78,.21,.22,.11]]);
    for(var i=0;i<4;i++)N.cestice.push({x:N.p.x+4,y:USTA_Y-4,vx:izmedju(4,26),vy:-izmedju(30,60),t:0,T:1.1,meh:izmedju(2.5,5)});}

  /* савети: сваки се покаже док се једном не изведе */
  function nauci(sta){if(P.nau[sta])return;P.nau[sta]=1;Igre.sacuvaj();if(N.savet&&N.savet.id===sta)N.savet=null;}
  function savet(id,tekst,T){if(P.nau[id]&&id!=='lopov')return;if(id==='lopov'){if(P.nau.lopov>2)return;P.nau.lopov=(P.nau.lopov||0)+1;}N.savet={id:id,tekst:tekst,t:0,T:T||99};}
  function saveti(dt){
    if(N.savet){N.savet.t+=dt;if(N.savet.t>N.savet.T)N.savet=null;return;}
    if(!P.nau.baci&&N.t>1.4)savet('baci',dodir?'Стави прст на екран и превлачи':'Држи размак да бацаш Ипсилонке');
    else if(!P.nau.guta&&N.u.some(function(u){return u.st==='pada'||u.st==='lezi';}))savet('guta','Одвези Гутача до уљеза!');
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
    // ваздух у носу: удах вуче надоле, издах и кијање нагоре
    q=N.kija?(N.kija.bum?-5:1.1):N.stanje==='predah'&&N.talas>=0&&N.st<1.3?-.8:N.u.some(function(u){return u.st==='ulaz';})?1.5:.08;
    N.vaz+=(q-N.vaz)*Math.min(1,dt*(N.kija&&N.kija.bum?22:5));N.vazP+=N.vaz*dt*250;
  }
  function korak(dt){
    var du,y,i;
    N.t+=dt;animacije(dt);
    if(faza!=='igra'){ // иза табле чета тапка у месту
      if(N.F){N.F.t+=dt;if(N.F.t>.6){N.F.t=0;N.F.px=N.F.x;N.F.py=N.F.y;N.F.T=.6;N.F.poza^=1;}}
      N.u.forEach(function(u){if(u.st==='sef'){u.w+=dt*.5;sefMesto(u);}else if(u.st==='ulaz'){u.t+=dt;ulet(u);}else postavi(u);});
      zakloni(dt);return;}
    N.st+=dt;
    if(N.stanje==='pad'){N.p.osam=1;if(N.st>=1.3)krajIgre();return;}
    igrac(dt);
    if(N.stanje==='gotovo'){nalepljeni(dt);zakloni(dt);zvezdica(dt);if(N.st>=2.9)vrh();return;}
    du=N.kija?dt*(N.kija.bum?1:.18):dt; // док нос вуче ваздух за кијање, уљези се успоре
    kijanje(dt);
    if(N.stanje==='predah'){
      nalepljeni(dt);zakloni(dt);kapljice(dt);zvezdica(dt);perce(dt);ipsilonke(dt);
      if(N.st>=(N.talas<0?1.1:2)&&!N.kija)noviTalas(N.talas+1);
      return;}
    mars(du);
    N.u.forEach(function(u){postavi(u);});
    for(i=0;i<N.u.length;i++)if(N.u[i].st==='sef')velikiUljez(N.u[i],du);
    if(!N.kija){bacanje(du);ronjenje(du);lopov(du);}
    if(N.stanje!=='tece')return;
    ipsilonke(dt);kapljice(du);if(N.stanje!=='tece')return;
    nalepljeni(dt);zvezdica(dt);perce(dt);zakloni(dt);saveti(dt);
    y=najnizi();N.strah=stegni((y-250)/120,0,1);
    if(y+11>=LINIJA){prodor();return;}
    if(!N.u.some(ziv)&&!N.kija){ // удах је одбијен
      N.u=N.u.filter(function(u){return u.st!=='lopov';});N.strah=0;N.savet=null;
      if(N.talas>=N.d.talasi.length-1){N.stanje='gotovo';N.st=0;N.kapi=[];N.ips=[];N.pero=null;N.p.podrig=1.25;Igre.zvuk('par');}
      else{N.stanje='predah';N.st=0;natpis(W/2,230,'Чета је прогутана!',1.6);Igre.zvuk('par');}
    }
  }

  /* ---------- цртање ---------- */
  var FONT='"Shantell Sans","Golos Text",sans-serif',NOC='#171c44';
  var BOJE={ // ваздух (горе, средина, доле), зид и његова ивица, одсјај, ћелије (две боје), ивица ћелија
    nos:{vaz:['#fff7ea','#ffe0d6','#f3a9ae'],zid:'#ee8598',ivica:'#7a2138',sjaj:'#ffd3da',cel:['#ffd0d3','#ffdfcf'],celIvica:'#a8415c'}};
  var BOJA_ULJ={0:['#86c94a','#2f5a14'],1:['#ff9a3d','#a3470a'],2:['#c58bf0','#63309a'],8:['#8fa6d8','#2b3a66'],9:['#3fb6ab','#0f4b4a']}; // прве три врсте су исти уљези као у осталим игрицама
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
  function uljezCrtez(g,v,poza,bled){ // уљез са ножицама, у две позе: са сваким откуцајем Бубња промени позу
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
    lice(g,r,b,bled);
  }
  function sprajtUljeza(v,poza,bled){ // цртеж се памти као сличица, да поље са тридесетак уљеза тече глатко
    var k=v+'-'+poza+'-'+(bled?1:0),s=sprajt[k];
    if(s&&s.raz===raz)return s;
    s=document.createElement('canvas');s.width=s.height=Math.max(1,Math.ceil(44*raz));s.raz=raz;
    var g=s.getContext('2d');g.setTransform(raz,0,0,raz,22*raz,22*raz);uljezCrtez(g,v,poza,bled);
    sprajt[k]=s;return s;
  }
  function ljuska(g){ // љуска као у ораха: прва Ипсилонка је скине
    g.lineJoin='round';g.lineCap='round';g.fillStyle='#c99a5b';g.strokeStyle='#5d3b17';g.lineWidth=1.5;
    g.beginPath();g.moveTo(-13.4,-1.5);g.bezierCurveTo(-13.4,-18.5,13.4,-18.5,13.4,-1.5);g.lineTo(8.9,-4.6);g.lineTo(4.5,-1.5);g.lineTo(0,-4.6);g.lineTo(-4.5,-1.5);g.lineTo(-8.9,-4.6);g.closePath();g.fill();g.stroke();
    g.strokeStyle='rgba(93,59,23,.55)';g.lineWidth=1.1;g.beginPath();g.moveTo(0,-14);g.quadraticCurveTo(-2,-9,0,-5.4);g.moveTo(-6,-12.4);g.quadraticCurveTo(-8,-9,-7,-5.6);g.moveTo(6,-12.4);g.quadraticCurveTo(8,-9,7,-5.6);g.stroke();
    g.fillStyle='rgba(255,240,210,.6)';g.beginPath();g.ellipse(-5,-11.4,3.2,1.3,-.5,0,7);g.fill();
  }
  function crtajVelikog(g,u,t){
    var r=u.r0,b=BOJA_ULJ[9],lj=u.nal.length/u.treba,bled=u.st==='pada'||u.st==='lezi'||u.st==='hvata',i,a,q,tr=u.trza>0?Math.sin(u.trza*70)*2.2:0,nad=u.nad?1+.1*Math.sin((.5-u.nad)*Math.PI):1;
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
    u.nal.forEach(function(q){ipsilonka(g,stegni(q[0],-r*.8,r*.8),q[1]*r/27,.95,q[2]);});
    g.restore();
  }
  function crtajUljeza(g,u,t){
    var bled=u.st==='pada'||u.st==='lezi'||u.st==='hvata',poza,s,k,y=u.y,x=u.x,sk=1;
    if(u.velik){crtajVelikog(g,u,t);
      if(u.st==='lezi'&&tez>0&&u.griz===0)obruc(g,u.x,u.y,u.r0+12,1-u.t/(M.budi*1.8));
      return;}
    poza=N.F?N.F.poza:0;
    if(u.st==='ulaz'||u.st==='roni'||u.st==='vraca'||u.st==='lopov'||u.st==='odleti')poza=Math.floor(t*9+u.f)%2;
    if(uStroju(u)&&N.F){k=Math.min(1,N.F.t/.16);y-=Math.sin(k*Math.PI)*2.4;} // сваки корак је мали поскок
    if(u.st==='sprema'){x+=Math.sin(u.t*50)*1.8;}
    if(u.trza>0)x+=Math.sin(u.trza*70)*1.6;
    if(u.nad>0)sk=1+.16*Math.sin(stegni((.36-u.nad)/.36,0,1)*Math.PI*.9);
    if(u.st==='lezi'){k=u.t/M.budi;u.rot=Math.sin(u.t*(3+k*16))*(.1+.28*k);} // на поду се све јаче отима
    if(u.st==='hvata')sk=1-.45*Math.max(0,u.h);
    g.save();g.translate(x,y);if(u.rot)g.rotate(u.rot);if(sk!==1)g.scale(sk,sk);
    s=sprajtUljeza(u.v,poza,bled);g.drawImage(s,-22,-22,44,44);
    if(u.nad>0){g.fillStyle='#4a0f22';krug2(g,0,5,2.6);g.fill();}
    if(u.ljuska)ljuska(g);
    if(bled)u.nal.forEach(function(q){k=u.st==='lezi'?stegni((u.t/M.budi-.5)*2,0,1):0;ipsilonka(g,q[0]+k*3,q[1]+2-k*3,1.02,q[2]+k*.9);});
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
    var skok=N.stanje==='gotovo'?Math.abs(Math.sin(N.st*7))*5:0,kih=N.kija?(N.kija.bum?0:Math.sin(Math.min(1,N.kija.t/AH)*Math.PI/2)*5):0;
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
      if(osam||(N.kija&&N.kija.bum&&N.kija.t<AH+.45)){crta(g,lx+s*11-2.2,ly-4-s*1.2,lx+s*11+2.2,ly-4+s*1.2);}
      else if(p.zvace>0||N.stanje==='gotovo'){g.beginPath();g.arc(lx+s*11,ly-2.6,2.9,1.12*Math.PI,1.88*Math.PI);g.stroke();} // задовољан
      else{krug2(g,lx+s*11+p.smer*.5,ly-3.4,uz?2.5:1.9);g.fill();if(!uz)crta(g,lx+s*11-3,ly-5.6,lx+s*11+3,ly-5.6);}  // поспан капак
      g.lineWidth=1.5;crta(g,lx+s*8.4,ly-10.4-(uz?1.5:0),lx+s*13.2,ly-9.4-(uz?1.5:0));g.lineWidth=1.7;});
    // уста
    if(N.kija&&N.kija.bum&&N.kija.t<AH+.5){g.fillStyle='#8c1c33';elipsa(g,lx,ly+11,5,4);g.fill();g.stroke();}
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
    var e=document.createElement('canvas'),g,j,k,x,y,w=ZK*ZC+16,h=ZR*ZC+14;
    e.width=Math.ceil(w*raz);e.height=Math.ceil(h*raz);e.raz=raz;g=e.getContext('2d');g.setTransform(raz,0,0,raz,8*raz,8*raz);
    function prodji(r,boja,dy){g.fillStyle=boja;g.beginPath();for(j=0;j<ZR;j++)for(k=0;k<ZK;k++)if(s.z[j][k]){x=(k+.5)*ZC;y=(j+.5)*ZC+(dy||0);g.moveTo(x+r,y);g.arc(x,y,r,0,7);}g.fill();}
    prodji(5.7,SLUZ[1]);prodji(4.2,SLUZ[0]);
    for(j=0;j<ZR;j++)for(k=0;k<ZK;k++){if(!s.z[j][k])continue;x=(k+.5)*ZC;y=(j+.5)*ZC;
      if(!(j&&s.z[j-1][k])){g.fillStyle='rgba(255,255,255,.75)';elipsa(g,x,y-1.6,2.5,1.1);g.fill();}
      else if((j*7+k*3)%5===0){g.fillStyle='rgba(255,255,255,.4)';krug2(g,x,y,1.3);g.fill();}}
    s.s=e;
  }
  function crtajTraku(g,t){
    var i,x,s,h;
    for(i=0;i<N.stit.length;i++){s=N.stit[i];if(!s.s||s.s.raz!==raz)slikaStita(s);
      h=Math.sin(t*3+s.f)*.8;g.drawImage(s.s,s.x-8,TRAKA_Y-ZR*ZC-8+h*.4,ZK*ZC+16,ZR*ZC+14);
      if(s.x>-20)metlar(g,s.x-19,TRAKA_Y+1,t+s.f);}
    // трака: провидна, са одсјајима који теку удесно, и трепље испод ње
    g.strokeStyle='rgba(125,145,48,.8)';g.lineWidth=1.3;g.lineCap='round';
    for(x=16;x<W-12;x+=7){h=Math.sin(t*5-x*.09)*2.6;g.beginPath();g.moveTo(x,TRAKA_Y+6);g.quadraticCurveTo(x+h*.4,TRAKA_Y+9,x+h,TRAKA_Y+12);g.stroke();}
    g.fillStyle='rgba(219,233,154,.94)';g.strokeStyle=SLUZ[1];g.lineWidth=1.4;zaobljen(g,8,TRAKA_Y,W-16,6.4,3);g.fill();g.stroke();
    g.fillStyle='rgba(255,255,255,.8)';for(i=0;i<9;i++){x=12+((i*41+N.traka*1.6)%(W-34));zaobljen(g,x,TRAKA_Y+1.5,11,1.5,.7);g.fill();}
  }
  function crtajCelije(g,t){ // ћелије испод пода: мирно спавају, а кад су уљези близу, уплаше се
    var b=BOJE[N.d.boje],i,x,y=TLO+7,sir=(W-16)/6,s=N.strah,z,q,q2;
    for(i=0;i<6;i++){x=8+i*sir+sir/2;z=s>.25?Math.sin(t*34+i)*s*1.3:0;q=y+16+Math.sin(t*1.6+i*1.1)*.8;
      g.save();g.translate(x+z,q);g.lineCap='round';g.strokeStyle='#6d2440';g.fillStyle='#6d2440';g.lineWidth=1.6;
      if(s>.25){[-1,1].forEach(function(k){g.fillStyle='#fff';krug2(g,k*7.5,-3,3.6);g.fill();g.lineWidth=1.1;g.stroke();g.fillStyle='#6d2440';krug2(g,k*7.5,-4.2,1.5);g.fill();});
        elipsa(g,0,5,3,2.2+s*1.4);g.fill();}
      else if(N.stanje==='gotovo'){[-1,1].forEach(function(k){g.beginPath();g.arc(k*7.5,-1.6,2.8,1.1*Math.PI,1.9*Math.PI);g.stroke();});g.beginPath();g.arc(0,1,5,.12*Math.PI,.88*Math.PI);g.closePath();g.fill();}
      else{q2=(t*.32+i*.37)%1<.9;[-1,1].forEach(function(k){if(q2){krug2(g,k*7.5,-2.8,1.5);g.fill();}else crta(g,k*7.5-2.2,-2.8,k*7.5+2.2,-2.8);});g.beginPath();g.arc(0,.6,3.6,.15*Math.PI,.85*Math.PI);g.stroke();}
      g.fillStyle='rgba(240,100,130,.4)';elipsa(g,-13,1.6,3.2,2);g.fill();elipsa(g,13,1.6,3.2,2);g.fill();
      g.fillStyle='#e7b93f';g.strokeStyle='#7a4a00';g.lineWidth=1;zaobljen(g,-3.4,10,6.8,7.6,2);g.fill();g.stroke();g.fillStyle='#4a2a05';krug2(g,0,12.8,1.2);g.fill();g.fillRect(-.6,13,1.2,2.8); // брава
      g.restore();}
  }
  function crtajPozadinu(){
    pozadina=document.createElement('canvas');pozadina.width=platno.width;pozadina.height=platno.height;
    var g=pozadina.getContext('2d'),b=BOJE[N.d.boje],gr,i,y,x,s,sir=(W-16)/6;
    g.setTransform(raz,0,0,raz,0,0);
    gr=g.createLinearGradient(0,0,0,H);gr.addColorStop(0,b.vaz[0]);gr.addColorStop(.5,b.vaz[1]);gr.addColorStop(1,b.vaz[2]);g.fillStyle=gr;g.fillRect(0,0,W,H);
    // меки набори у дубини
    [[-30,150,120,70],[W+30,205,130,80],[-24,320,110,64],[W+20,372,104,58]].forEach(function(q){
      gr=g.createRadialGradient(q[0],q[1],8,q[0],q[1],q[2]);gr.addColorStop(0,'rgba(232,120,140,.42)');gr.addColorStop(.8,'rgba(240,150,160,.26)');gr.addColorStop(1,'rgba(240,150,160,0)');
      g.fillStyle=gr;elipsa(g,q[0],q[1],q[2],q[3]);g.fill();});
    // ноздрве: кроз њих се види небо и пада светлост
    for(s=-1;s<2;s+=2){x=W/2+s*66;
      gr=g.createLinearGradient(0,20,0,400);gr.addColorStop(0,'rgba(255,255,255,.75)');gr.addColorStop(1,'rgba(255,255,255,0)');
      g.fillStyle=gr;g.beginPath();g.moveTo(x-44,16);g.lineTo(x+44,16);g.lineTo(x+66+s*14,400);g.lineTo(x-66+s*14,400);g.closePath();g.fill();}
    g.fillStyle=b.zid;g.strokeStyle=b.ivica;g.lineWidth=2;
    g.beginPath();g.moveTo(0,0);g.lineTo(0,46);g.bezierCurveTo(22,38,34,52,W/2-122,44);g.bezierCurveTo(W/2-100,40,W/2-40,40,W/2-14,44);g.quadraticCurveTo(W/2,62,W/2+14,44);g.bezierCurveTo(W/2+40,40,W/2+100,40,W/2+122,44);g.bezierCurveTo(W-34,52,W-22,38,W,46);g.lineTo(W,0);g.closePath();g.fill();g.stroke();
    for(s=-1;s<2;s+=2){x=W/2+s*66;
      gr=g.createLinearGradient(0,-10,0,44);gr.addColorStop(0,'#8fd0f5');gr.addColorStop(1,'#f3fbff');g.fillStyle=gr;g.strokeStyle=b.ivica;g.lineWidth=2;elipsa(g,x,18,50,27);g.fill();g.stroke();
      g.fillStyle='rgba(255,255,255,.95)';elipsa(g,x+s*16,16,15,6);g.fill();elipsa(g,x+s*6,20,12,5);g.fill();            // облак
      g.strokeStyle='#8d3c50';g.lineWidth=2;g.lineCap='round';                                                          // длачице
      for(i=0;i<7;i++){y=.35+i*.4;g.beginPath();g.moveTo(x+Math.cos(y)*50,18+Math.sin(y)*27);g.quadraticCurveTo(x+Math.cos(y)*42,18+Math.sin(y)*24+4,x+Math.cos(y)*36+3,18+Math.sin(y)*19+3);g.stroke();}
    }
    // зидови са стране
    for(s=0;s<2;s++){g.save();if(s){g.translate(W,0);g.scale(-1,1);}
      g.beginPath();g.moveTo(0,36);for(y=36;y<=TLO+8;y+=6)g.lineTo(9+Math.sin(y*.045+s*1.3)*3.4+Math.sin(y*.13)*1.2,y);g.lineTo(0,TLO+8);g.closePath();
      g.fillStyle=b.zid;g.fill();g.strokeStyle=b.ivica;g.lineWidth=2;g.beginPath();for(y=44;y<=TLO+8;y+=6)g[y===44?'moveTo':'lineTo'](9+Math.sin(y*.045+s*1.3)*3.4+Math.sin(y*.13)*1.2,y);g.stroke();
      g.strokeStyle=b.sjaj;g.lineWidth=1.6;g.beginPath();for(y=54;y<=TLO-6;y+=6)g[y===54?'moveTo':'lineTo'](4.6+Math.sin(y*.045+s*1.3)*3.2,y);g.stroke();
      g.restore();}
    // ћелије
    g.fillStyle=mesaj(b.celIvica,'#4a1230',.35);g.fillRect(0,TLO+4,W,H-TLO);
    for(i=0;i<6;i++){x=8+i*sir;g.fillStyle=b.cel[i%2];g.strokeStyle=b.celIvica;g.lineWidth=1.8;zaobljen(g,x+1.4,TLO+5,sir-2.8,H-TLO+12,13);g.fill();g.stroke();
      g.fillStyle='rgba(255,255,255,.55)';elipsa(g,x+15,TLO+11.5,7,2);g.fill();}
    // слој слузи на поду, по ком Гутач клизи
    gr=g.createLinearGradient(0,TLO-3,0,TLO+8);gr.addColorStop(0,'rgba(246,251,210,.96)');gr.addColorStop(1,'rgba(200,218,120,.85)');
    g.fillStyle=gr;g.beginPath();g.moveTo(4,TLO+7);g.lineTo(4,TLO);for(x=4;x<=W-4;x+=8)g.lineTo(x,TLO-1.5+Math.sin(x*.11)*1.1);g.lineTo(W-4,TLO+7);for(x=W-4;x>=4;x-=6)g.lineTo(x,TLO+6.5+Math.sin(x*.21)*1.8);g.closePath();g.fill();
    g.strokeStyle=SLUZ[1];g.lineWidth=1.2;g.stroke();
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
  function crtaj(){
    if(!N)return;
    if(!pozadina||pozadina.width!==platno.width||pozadina.height!==platno.height)crtajPozadinu();
    var g=c,t=N.t,p=N.p,i,q,k,x,y,a,s,n,dx=0,dy=0,zum=1;
    g.setTransform(1,0,0,1,0,0);
    if(N.trese>0&&!Igre.mirno){dx=Math.sin(t*91)*N.trese*7;dy=Math.cos(t*77)*N.trese*6;}
    if(N.kija&&!N.kija.bum&&!Igre.mirno)zum=1+.045*glatko(Math.min(1,N.kija.t/AH));
    if(dx||dy||zum!==1){g.fillStyle=BOJE[N.d.boje].zid;g.fillRect(0,0,platno.width,platno.height);}
    g.setTransform(raz*zum,0,0,raz*zum,(dx+W/2*(1-zum))*raz,(dy+H*.8*(1-zum))*raz);
    g.drawImage(pozadina,0,0,W,H);
    crtajVazduh(g,t);
    crtajCelije(g,t);
    if(N.strah>.3){k=(N.strah-.3)*(.35+.25*Math.sin(t*8));a=g.createLinearGradient(0,H,0,H-190);a.addColorStop(0,'rgba(226,30,66,'+k.toFixed(3)+')');a.addColorStop(1,'rgba(226,30,66,0)');g.fillStyle=a;g.fillRect(0,H-190,W,190);}
    // уљези који нису на поду иду иза траке, а облепљени, рониоци и Гутач испред ње
    N.u.forEach(function(u){if(u.st!=='pada'&&u.st!=='lezi'&&u.st!=='hvata'&&u.st!=='roni'&&u.st!=='zalep')crtajUljeza(g,u,t);});
    crtajTraku(g,t);
    N.u.forEach(function(u){if(u.st==='roni'||u.st==='zalep')crtajUljeza(g,u,t);});
    if(N.zvezda&&(N.zvezda.st==='pada'||N.zvezda.t<M.zvLezi-1.6||Math.floor(t*8)%2)){q=N.zvezda;zvezdicaCrtez(g,q.x,q.y,t,1);if(q.st==='lezi'){g.lineCap='butt';g.lineWidth=2.4;g.strokeStyle='#9a6200';g.beginPath();g.arc(q.x,q.y,14.5,-Math.PI/2,-Math.PI/2+Math.PI*2*stegni(1-q.t/M.zvLezi,0,1));g.stroke();}}
    N.u.forEach(function(u){if(u.st==='lezi')crtajUljeza(g,u,t);});
    crtajGutaca(g,t);
    N.u.forEach(function(u){if(u.st==='pada'||u.st==='hvata')crtajUljeza(g,u,t);});
    if(N.pero){q=N.pero;if(q.st==='pada'||q.t2<4||Math.floor(t*8)%2){g.fillStyle='rgba(255,255,255,'+(.4+.2*Math.sin(t*6)).toFixed(3)+')';krug2(g,q.x,q.y,19);g.fill();perceCrtez(g,q.x,q.y,q.st==='pada'?Math.cos(q.t*1.7)*.55:.1,1);}}
    for(i=0;i<N.ips.length;i++){q=N.ips[i];g.strokeStyle='rgba(255,255,255,.7)';g.lineWidth=2.4;g.lineCap='round';crta(g,q.x,q.y+11,q.x,q.y+22);ipsilonka(g,q.x,q.y,1,Math.sin(q.t*20)*.22);}
    for(i=0;i<N.kapi.length;i++){q=N.kapi[i];s=q.brza?1.1:1;x=q.x+Math.sin(q.t*13)*(q.brza?0:1.3);y=q.y; // капљица
      g.fillStyle=q.brza?'#ffb45c':'#b77cf0';g.strokeStyle=q.brza?'#7a2f00':'#48187c';g.lineWidth=1.6;g.lineJoin='round';
      g.beginPath();g.moveTo(x,y-9*s);g.bezierCurveTo(x+2,y-4,x+5.4*s,y-1,x+5*s,y+3);g.arc(x,y+2.6*s,5*s,0,Math.PI);g.bezierCurveTo(x-5.4*s,y-1,x-2,y-4,x,y-9*s);g.closePath();g.fill();g.stroke();
      g.fillStyle='rgba(255,255,255,.8)';krug2(g,x-1.7,y+1.6,1.3);g.fill();}
    for(i=0;i<N.cestice.length;i++){q=N.cestice[i];k=q.t/q.T;g.globalAlpha=Math.max(0,1-k);
      if(q.prsten){g.strokeStyle='#fff';g.lineWidth=2;krug2(g,q.x,q.y,5+k*13);g.stroke();}
      else if(q.ljuska){g.save();g.translate(q.x,q.y);g.rotate(q.t*9*q.ljuska);g.scale(.62,.62);g.translate(0,8);ljuska(g);g.restore();}
      else if(q.ips)ipsilonka(g,q.x,q.y,.8,q.t*9);
      else if(q.meh){krug2(g,q.x,q.y,q.meh*(1+k));g.strokeStyle='#5f9a4a';g.lineWidth=1.4;g.fillStyle='rgba(214,240,190,.8)';g.fill();g.stroke();}
      else{g.fillStyle=q.b;krug2(g,q.x,q.y,2.6*(1-k*.5));g.fill();}
      g.globalAlpha=1;}
    g.setTransform(raz,0,0,raz,0,0);
    if(N.blesak>0){g.fillStyle='rgba(255,255,255,'+(N.blesak*1.6).toFixed(3)+')';g.fillRect(0,0,W,H);}
    // бројачи
    g.textAlign='left';g.textBaseline='alphabetic';x=6;
    pilula(g,x,66);g.fillStyle=NOC;g.font='800 12.5px '+FONT;g.fillText('Удах '+Math.max(1,N.talas+1)+'/'+N.d.talasi.length,x+7,22.6);x+=76;
    pilula(g,x,50);
    for(i=0;i<3;i++){k=i<N.zv;g.globalAlpha=k?1:.25;g.fillStyle=k?'#ffcc33':'#8a8fb0';g.strokeStyle=k?'#9a6200':'#4d5270';g.lineWidth=1.1;g.lineJoin='round';zvezda(g,x+13+i*14.5,18,6.2,0);g.fill();g.stroke();}
    g.globalAlpha=1;x+=60;
    if(N.niz>1){n='у низу '+N.niz;pilula(g,x,g.measureText(n).width+10);g.fillStyle='#b3261e';g.fillText(n,x+7,22.6);}
    for(i=0;i<N.u.length;i++)if(N.u[i].st==='sef'||(N.u[i].velik&&N.u[i].st==='ulaz')){q=N.u[i];y=34; // велики уљез: колико је Ипсилонки већ на њему
      g.fillStyle=NOC;zaobljen(g,W/2-62,y,124,13,6);g.fill();g.fillStyle='#fff8e6';zaobljen(g,W/2-60,y+2,120,9,4.5);g.fill();
      k=q.nal.length/q.treba;if(k>0){g.fillStyle='#2d9fd8';zaobljen(g,W/2-60,y+2,Math.max(9,120*k),9,4.5);g.fill();}
      ipsilonka(g,W/2-68,y+6.5,.95,0);}
    nalepnica(g,slike[N.d.zitelj],338,18-(N.stanje==='gotovo'?Math.abs(Math.sin(N.st*7))*4:0),13);
    // натписи
    g.textAlign='center';g.lineJoin='round';
    for(i=0;i<N.natpisi.length;i++){n=N.natpisi[i];k=n.vel?34:13.5;g.font='800 '+k+'px '+FONT;a=g.measureText(n.tekst).width/2+6;x=stegni(n.x,a,W-a);y=Math.max(58,n.y)-(n.vel?0:Math.min(1,n.t/.9)*18);
      g.globalAlpha=Math.min(1,(1-n.t/n.T)*3);
      if(n.vel){s=1+.5*Math.max(0,1-n.t/.18);g.save();g.translate(x,y);g.scale(s,s);x=y=0;}
      g.strokeStyle=NOC;g.lineWidth=n.vel?7:3.4;g.strokeText(n.tekst,x,y);g.fillStyle=n.vel?'#fff':'#ffcc33';g.fillText(n.tekst,x,y);if(n.vel)g.restore();}
    g.globalAlpha=1;
    if(N.kija){q=N.kija; // Ах... ах... АПЋИХА!
      if(!q.bum){n=q.t<AH*.45?'Ах...':'Аах...';k=q.t<AH*.45?q.t:q.t-AH*.45;s=30+k*22;a=-.05;}
      else{n='АПЋИХА!';k=q.t-AH;s=62*(1+.35*Math.max(0,1-k/.16));a=-.07+Math.sin(k*60)*.02*Math.max(0,1-k*2);g.globalAlpha=stegni((APCIHA-k)*3,0,1);}
      g.save();g.translate(W/2,q.bum?262:300);g.rotate(a);g.font='800 '+s.toFixed(1)+'px '+FONT;g.strokeStyle=NOC;g.lineWidth=q.bum?11:7;g.strokeText(n,0,0);g.fillStyle=q.bum?'#ffcc33':'#fff';g.fillText(n,0,0);g.restore();g.globalAlpha=1;}
    if(N.savet&&faza==='igra'){n=N.savet.tekst;g.font='800 14px '+FONT;a=g.measureText(n).width/2+13;y=372+Math.sin(t*4)*2; // савет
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
  function jedan(){return NIVOI.length===1;} // док је ниво један, нема кругова за избор нивоа
  function napred(){if(faza==='uvod')igraj();else if(faza==='vrh')dalje();}
  function likSlika(ko){return '../../assets/img/telograd/lik-'+ko+'.webp';}
  function meni(){
    faza='meni';crtajStanje();samBirao=false;
    if(odNivoa>NIVOI.length-1)odNivoa=0;
    izaberi();pokreni();
    tabla('<h2>Одбрана Страже</h2><p class="u-opis">Уљези стижу са сваким удахом. Облепи их Ипсилонкама и нахрани Гутача!</p>'+
      // избор лика има своје питање изнад сличица, да се не превиди
      '<div class="od-izbor"><span class="od-ko" id="od-ko">Ко вози Гутача?</span><div class="u-likovi" role="group" aria-labelledby="od-ko">'+['plavka','mracko'].map(function(k){
        return '<button type="button" data-lik="'+k+'" aria-pressed="'+(P.lik===k)+'"><img src="'+likSlika(k)+'" alt="" width="240" height="240"><b>'+LIK[k].ime+'</b></button>';}).join('')+'</div></div>'+
      Igre.izborTezine(tez)+
      (jedan()?'':'<div class="u-nivoi" role="group" aria-label="Од ког нивоа?" style="--kol6:6;--kol4:6">'+krugovi()+'</div>')+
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
  function odakle(){var d=NIVOI[odNivoa],q=U.zv[d.id]?' · све звездице!':U.pr[d.id]?' · пређен':'';return(jedan()?'Пробни ниво':'Ниво '+(odNivoa+1))+': <b>'+esc(d.ime)+'</b> ('+esc(d.telo)+')'+q;}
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
      (z?'<h2>'+esc(z.ime)+'</h2><p>'+esc(z.sta)+'</p>'+(nov?'<p class="t-nov">Ново у албуму</p>':''):'')+'</div>'+
      '<p class="t-sitno u-red">Звездице: '+zv+' од 3'+(sve?' (све!)':'')+' · Поени: <b>'+poeni+'</b>'+(naj?', најбоље до сада!':'')+'</p></div>'+
      '<div class="t-dugmad">'+(jedan()?'<button type="button" class="dugme dugme-glavno" data-sta="krug">Још једном, брже</button><button type="button" class="dugme" data-sta="meni">Избор тежине</button>':
        '<button type="button" class="dugme dugme-glavno" data-sta="dalje">'+(poslednji?'Даље':'Следећи ниво')+'</button>')+'</div>','vrh');
  }
  function dalje(){
    if(jedan()){krug++;uvod();return;}
    if(nivo<NIVOI.length-1){nivo++;uvod();return;}
    faza='kraj';
    tabla('<h2>Цео Телоград је одбрањен!</h2><div class="u-svi">'+NIVOI.map(function(d){var z=Igre.zitelj(d.zitelj);return z?'<img src="'+Igre.slika(z.br)+'" alt="'+esc(z.ime)+'" title="'+esc(z.ime)+'" width="96" height="96">':'';}).join('')+'</div><div class="u-redovi"><p class="u-red">Поени: <b>'+poeni+'</b>. Најбоље до сада: '+U.naj+'.</p>'+
      '<p class="t-sitno u-red">У следећем кругу чете су брже.</p></div>'+
      '<div class="t-dugmad"><button type="button" class="dugme dugme-glavno" data-sta="krug">Још један круг</button><button type="button" class="dugme" data-sta="meni">Избор нивоа</button></div>','kraj');
  }
  function krajIgre(){
    faza='kraj';rekord();
    tabla('<h2>'+LIK[P.lik].ostao+' без срца</h2><p>'+(N.talas<0?'':'Удах '+(N.talas+1)+' од '+N.d.talasi.length+' · ')+'Поени: <b>'+poeni+'</b>. Најбоље до сада: '+U.naj+'.</p>'+
      '<div class="t-dugmad"><button type="button" class="dugme dugme-glavno" data-sta="opet">Пробај поново</button><button type="button" class="dugme" data-sta="meni">'+(jedan()?'Избор тежине':'Избор нивоа')+'</button></div>','kraj');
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
      if(!jedan())ploca.querySelector('.u-nivoi').innerHTML=krugovi();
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

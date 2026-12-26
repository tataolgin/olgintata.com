// Телоград слагалице: слика из Телограда исечена на делове од дебелог картона.
// Дете превуче део, а он шкљоцне кад је близу свог места. Нема сата и не може да се изгуби.
// Кад је слика сложена, она оживи: слојеви се издигну и прате миша или прст, а испод стоји једна реченица о слици.
// Шта игрица памти (докле се стигло и шта је сложено) остаје само у овом прегледачу, под својим кључем.
(function(){
  var $=Igre.$,esc=Igre.esc,mirno=Igre.mirno,PI=Math.PI;
  var prikaz=$('p-slagalice'),teren=$('sl-teren'),dno=$('sl-dno'),vrh=$('sl-vrh'),scena=$('sl-scena'),ploca=$('sl-ploca'),stEl=$('sl-stanje'),
      krajEl=$('sl-kraj'),lid=$('sl-lid'),savet=$('sl-savet'),linija=$('sl-linija');
  var cd=dno.getContext('2d'),cv=vrh.getContext('2d'),cs=scena.getContext('2d');
  var PUT='../../assets/img/telograd/slagalice/',ODNOS=4/3,VIS=1/ODNOS;

  // Слике. Свака је 4:3 и има три величине: <id>.webp (2400), <id>-m.webp (1200) и <id>-s.webp (480).
  // Слојеви за крај: [фајл, висина изнад тла, оквир у великим слојевима, оквир у мањим (-m)].
  // Слојеви су шири од слике за руб (удео ширине слике, са сваке стране), да се при нагињању не види крај.
  // Оквир је [x, y, ширина, висина] као удео целе слике са рубом, а висина слоја је удео ширине слике.
  var SLIKE=[{id:'pumpa',ime:'Велика пумпа',telo:'срце и плућа',
    recenica:'Велика пумпа гура крв кроз цео Телоград, а Бубањ у њеном зиду сам даје такт.',
    rub:.08,srce:[.5717,.4395],
    slojevi:[['tlo',-.02,[0,0,1,1],[0,0,1,1]],
      ['zgrade',.01,[0,0,1,.44811],[0,0,1,.44933]],
      ['mostovi',.02,[.13602,.27106,.23755,.25763],[.13506,.26984,.23946,.26007]],
      ['mehovi',.038,[.05125,.4011,.94875,.40904],[.05077,.40049,.94923,.41026]],
      ['kicma',.05,[0,.337,.17672,.663],[0,.33578,.1772,.66422]],
      ['pumpa',.076,[.35297,.33944,.45977,.44994],[.35249,.33822,.46073,.45177]],
      ['telo',.078,[.47414,.33944,.19253,.22283],[.47318,.33822,.19444,.22466]]]}];
  var TEZINE=[[6,3,2],[12,4,3],[24,6,4],[48,8,6],[64,8,8]]; // делова, колона, редова

  /* ---------- шта се памти ---------- */
  var KLJUC='telograd-slagalice',pam={slika:'pumpa',n:12,okr:false,igre:{},gotovo:{},savet:0};
  try{var staro=JSON.parse(localStorage.getItem(KLJUC));if(staro)Object.keys(pam).forEach(function(k){if(k in staro)pam[k]=staro[k];});}catch(e){}
  ['igre','gotovo'].forEach(function(k){if(!pam[k]||typeof pam[k]!=='object')pam[k]={};}); // оштећен запис не сме да заустави игру
  pam.okr=pam.okr===true;pam.savet=+pam.savet||0;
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
     Мере су у уделима ширине слике: слика је широка 1 и висока 3/4. Ивица између два дела има једно дугме (три криве),
     окренуто насумично на једну или другу страну. Исто семе увек даје исте делове, па се започета слагалица може наставити. */
  function iseci(G){
    var K=G.K,R=G.R,cw=G.cw=1/K,ch=G.ch=VIS/R,u=G.u=Math.min(cw,ch),rnd=slucaj(G.seme),c,r,V=[],Hr=[],d;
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
    var bw,bh;
    rubT=Math.max(7,Math.min(W,H)*.02);lezi=W>=H*1.08;
    if(lezi){bh=Math.min(H-2*rubT-16,W*.5/ODNOS,H*.76);bw=bh*ODNOS;T.x=(W-bw)/2;T.y=(H-bh)/2;}
    else{bw=Math.min(W-2*rubT-6,H*.46*ODNOS);T.x=(W-bw)/2;T.y=rubT+8;}
    // табла лежи на целим тачкама екрана, да сложени делови буду оштри
    T.w=Math.round(bw*g)/g;T.h=T.w*VIS;T.x=Math.round(T.x*g)/g;T.y=Math.round(T.y*g)/g;
  }
  function Q(){return T.w*g;} // тачака екрана по ширини слике
  function kojaSlika(){return PUT+G.sl.id+(T.w*g*1.05>1250?'':'-m')+'.webp';}
  function kuca(d){return[T.x+d.cx*T.w,T.y+d.cy*T.w];}
  function broj(){var n=0;G.delovi.forEach(function(d){if(d.tu)n++;});return n;}

  /* ---------- изглед дела ----------
     Лице: исечак слике, светла ивица горе лево и тамна доле десно (као притиснут картон) и благ сјај.
     Испод лица је бок картона, померен надоле, па део изгледа дебело. Светло увек долази одозго лево,
     зато окренут део има свој цртеж за сваки од четири положаја. */
  function lice(x,d,M){
    var S=G.img,IW=S.naturalWidth,m=G.mU,X0=Math.max(0,d.cx-G.cw/2-m),Y0=Math.max(0,d.cy-G.ch/2-m),X1=Math.min(1,d.cx+G.cw/2+m),Y1=Math.min(VIS,d.cy+G.ch/2+m),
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
    if(G.img){x.globalAlpha=.17;x.drawImage(G.img,0,0,T.w,T.h);x.globalAlpha=1;} // бледа слика показује шта где иде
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
    var t=TEZINE.filter(function(z){return z[0]===n;})[0],kl=kljuc(sl.id,n,okr),sac=nastavak?pam.igre[kl]:null,ova;
    if(nosim)pusti(true);
    krajZatvori();
    if(sac&&(!Array.isArray(sac.tu)||sac.tu.length>=n))sac=null;
    ova=G={sl:sl,n:n,K:t[1],R:t[2],okr:okr,kl:kl,seme:sac?sac.seme:Math.floor(Math.random()*2147483647),img:null,red:[],uvod:null,niz:0,zadnji:0,cista:0,gotova:false};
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
    setTimeout(function(){if(G&&!prikaz.hidden)slojevi(G.sl,velikiSlojevi(krajMere()),function(){});},1800); // слојеви за крај стижу у позадини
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
      if(stanje==='uvod')stanje='igra';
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
    if(G){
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
      if(prljavo&&G){prljavo=false;crtajDno();}
      crtajVrh();
      if(S.vidi)crtajScenu();
    }catch(e){ // један погрешан цртеж не сме да заустави игру
      greska(e);
      [cd,cv,cs].forEach(function(c){try{c.restore();}catch(_){}c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.globalCompositeOperation='source-over';c.shadowColor='rgba(0,0,0,0)';});
    }
  }
  function crtajDno(){
    var c=cd,i,d,cekaju=G.uvod&&G.uvod.novo&&!G.uvod.pusteno;
    c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.clearRect(0,0,dno.width,dno.height);
    if(S.krije)return;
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
    if(G&&!S.krije){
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
    if(stanje!=='igra'||nosim||(e.pointerType==='mouse'&&e.button!==0))return;
    var p=tacka(e),d=podPrstom(p.x,p.y,e.pointerType!=='mouse');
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
    if(!G)return;
    var p=tacka(e);
    if(nosim&&e.pointerId===nos.id){
      if(!nos.mrdnuo&&Math.hypot(p.x-nos.x0,p.y-nos.y0)>(nos.dodir?9:5))nos.mrdnuo=true;
      nos.px=p.x;nos.py=p.y;
      if(e.pointerType==='mouse'&&e.button===2&&(e.buttons&2))okreni(nosim); // десно дугме притиснуто док се део носи
      trazi();
    }else if(!nosim&&e.pointerType==='mouse')vrh.style.cursor=stanje==='igra'&&podPrstom(p.x,p.y,false)?'grab':'';
  });
  function krajNosenja(e){if(nosim&&e.pointerId===nos.id)pusti(e.type!=='pointerup');}
  vrh.addEventListener('pointerup',krajNosenja);vrh.addEventListener('pointercancel',krajNosenja);vrh.addEventListener('lostpointercapture',krajNosenja);
  vrh.addEventListener('contextmenu',function(e){e.preventDefault();});
  vrh.addEventListener('wheel',function(e){
    if(!nosim||!G.okr)return;
    e.preventDefault();var t=sat();if(t-nos.tocak>170){nos.tocak=t;okreni(nosim);}
  },{passive:false});
  window.addEventListener('blur',function(){if(nosim)pusti(true);});
  document.addEventListener('keydown',function(e){
    if(prikaz.hidden)return;
    var k=e.key;
    if(k==='Escape'||k==='Esc'){
      if(stanje==='igra'||stanje==='uvod'){if(nosim)pusti(true);meni();}
      else if(stanje==='meni'&&G&&G.img&&!G.gotova)nastavi();
      else if(stanje==='kraj'){krajZatvori();meni();}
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
    var mx=G.cw*T.w*.3,my=G.ch*T.w*.3,m=Math.min(G.cw,G.ch)*T.w*.3,x=ogr(d.x,m,W-m),y=ogr(d.y,m,H-m);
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
    if(!G||!G.img||stanje==='kraj'||stanje==='ucitava'){stEl.innerHTML='<h1>Слагалице</h1>';linija.style.width='0';return;}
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
    if(da&&G)lid.innerHTML='<img src="'+PUT+G.sl.id+'-m.webp" alt="Цела слика: '+esc(G.sl.ime)+'" width="1200" height="900"><span>Додирни слику да је склониш</span>';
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
  function krajMere(){ // где стоје оживела слика и табла са реченицом: на широком екрану табла је са стране
    var sa=W>H*1.45,mk=.075,kw=0,aw,ah,ww,cw,chh;
    if(sa){kw=ogr(W*.26,250,380);aw=W-kw-22;ah=H-8;}
    else{aw=W-10;ah=H-(krajEl.hidden?170:krajEl.offsetHeight)-20;}
    ww=Math.max(100,Math.min(aw/(1+2*mk),ah/(VIS+2*mk)));cw=ww*(1+2*mk);chh=ww*(VIS+2*mk);
    return{sa:sa,kw:kw,ww:ww,mg:ww*mk,cw:cw,ch:chh,x:sa?4+(aw-cw)/2:(W-cw)/2,y:sa?(H-chh)/2:Math.max(2,(ah-chh)/2),
      gs:Math.min(window.devicePixelRatio||1,gMax,Math.sqrt(5e6/(cw*chh)))};
  }
  function velikiSlojevi(m){return m.ww*m.gs>1000;} // мањи слојеви су рађени за слику широку 900 тачака, већи за 1800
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
    z=sl[ime]={L:[],ceka:[na],gotovo:false};ost=sl.slojevi.length;
    sl.slojevi.forEach(function(s,i){
      ucitaj(PUT+sl.id+'-'+s[0]+(veliki?'':'-m')+'.webp',function(img){
        var c;
        if(img)z.L[i]={f:s[0],z:s[1],o:s[veliki?2:3],img:img,sen:i&&s[0]!=='telo'?senkaSloja(img):null};else lose=true;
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
  function kraj(sl,igra,odakle){
    S.sl=sl;S.igra=igra;S.t=0;S.faza=igra?0:1;S.vidi=false;S.krije=false;S.poj=0;S.okv=0;S.nx=S.ny=0;S.L=null;S.t1=S.t2=0;S.otk=0;S.brOtk=0;S.puls=0;S.mis=-1e9;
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
    var t=TEZINE.filter(function(z){return z[0]>n&&(!mali()||z[0]<=24);})[0];
    return t?t[0]:0;
  }
  function krajTekst(){
    var sl=S.sl,ig=S.igra,h='<h2>'+esc(sl.ime)+'</h2><p>'+esc(sl.recenica)+'</p>',d='',teza;
    if(ig){
      teza=sledeca(ig.n);
      h+='<p class="t-sitno">Сложено: '+ig.n+' '+delova(ig.n)+(ig.okr?', са окретањем':'')+'.</p>';
      if(teza)d+='<button type="button" class="dugme dugme-glavno" data-sta="teza" data-n="'+teza+'">Сложи '+teza+' '+delova(teza)+'</button>';
      d+='<button type="button" class="dugme'+(teza?'':' dugme-glavno')+'" data-sta="opet">Још једном</button>';
    }
    d+='<button type="button" class="dugme'+(ig?'':' dugme-glavno')+'" data-sta="izbor">Избор</button>';
    krajEl.innerHTML=h+'<div class="t-dugmad">'+d+'</div>';
  }
  function krajMeri(){
    var m,sl=S.sl,vel;
    krajEl.className='sl-kraj'+(S.faza<3?' sl-ceka':'');krajEl.style.width='';
    if(W>H*1.45){krajEl.classList.add('sl-strana');krajEl.style.width=ogr(W*.26,250,380)+'px';}
    m=S.m=krajMere();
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
    S.mx=ogr((e.clientX-r.left-(m.x+m.cw/2))/(m.ww*.55),-1,1);S.my=ogr((e.clientY-r.top-(m.y+m.ch/2))/(m.ww*VIS*.55),-1,1);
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
        S.t2+=dt;sve=true;fw=m.ww*(1+2*sl.rub);fh=m.ww*(VIS+2*sl.rub);
        for(i=0;i<L.length;i++){
          l=L[i];
          if(mirno){l.h=1;l.v=0;l.kren=true;l.tk=1;continue;}
          if(S.t2<i*.24){sve=false;continue;}
          if(!l.kren){
            l.kren=true;
            if(i){zv(iskok(i-1));iskre(ogr(m.x+m.mg-sl.rub*m.ww+(l.o[0]+l.o[2]/2)*fw,m.x+m.mg,m.x+m.mg+m.ww),ogr(m.y+m.mg-sl.rub*m.ww+(l.o[1]+l.o[3]/2)*fh,m.y+m.mg,m.y+m.mg+m.ww*VIS),m.ww*.05,7);}
          }
          l.tk+=dt;l.v+=(120*(1-l.h)-11*l.v)*dt;l.h+=l.v*dt; // опруга: слој искочи, мало претера, па се смири
          if(Math.abs(1-l.h)>.004||Math.abs(l.v)>.03)sve=false;else{l.h=1;l.v=0;}
        }
        if(sve){S.faza=3;krajPokazi();}
      }
    }else{ // срце куца: два откуцаја у сваком такту, првих неколико се и чује
      S.otk+=dt;
      if(S.otk>=0&&!mirno){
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
    scena.style.transform='translate('+(o.x*(1-e)).toFixed(2)+'px,'+(o.y*(1-e)).toFixed(2)+'px) scale('+f.toFixed(4)+') perspective('+Math.round(m.ww*1.8)+'px) rotateX('+
      (S.nx*180/PI).toFixed(3)+'deg) rotateY('+(S.ny*180/PI).toFixed(3)+'deg)';
    // без кретања (подешавање уређаја) слика мирује, па петља стаје док миш не крене
    return !mirno||S.faza<3||sada-S.mis<2600||Math.abs(S.nx)>.0005||Math.abs(S.ny)>.0005;
  }
  function crtajScenu(){
    var x=cs,m=S.m,ww=m.ww,wh=ww*VIS,k=scena.width/m.cw,sl=S.sl,rb=sl.rub*ww,fw=ww+2*rb,fh=wh+2*rb,L=S.faza>=2?S.L:null,r=m.mg*.42,a=S.okv,
        tx=Math.tan(S.ny)*PAR*ww,ty=-Math.tan(S.nx)*PAR*ww,i,l,o,z,lx,ly,lw,lh,s,px,py,gr,gz,hr;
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
        if(l.f==='telo'){s*=1+.05*S.puls;py=ly+lh*.92;}
        lx+=z*tx;ly+=z*ty;px+=z*tx;py+=z*ty;
        if(s!==1)x.drawImage(l.img,px+(lx-px)*s,py+(ly-py)*s,lw*s,lh*s);else x.drawImage(l.img,lx,ly,lw,lh);
        if(l.f==='telo'&&S.puls>.01){ // срце засија кад куцне
          px=-rb+sl.srce[0]*fw+z*tx;py=-rb+sl.srce[1]*fh+z*ty;hr=Math.max(1,lw*.8);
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
    else{krajZatvori();meni();}
  });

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
  function meni(isti){ // isti: избор је већ на екрану, само се освежава
    var sl=izabrana(),tez=TEZINE.filter(function(t){return !mali()||t[0]<=24;}),n=pam.n,got=pam.gotovo[sl.id]||{},sac,uToku,h;
    if(!tez.some(function(t){return t[0]===n;}))n=pam.n=tez[tez.length-1][0];
    sac=pam.igre[kljuc(sl.id,n,pam.okr)];uToku=sac&&sac.tu&&sac.tu.length;
    stanje='meni';
    h='<h2>Слагалице</h2>'+
      '<div class="sl-kutija"><img src="'+PUT+sl.id+'-s.webp" alt="" width="480" height="360"><span><b>'+esc(sl.ime)+'</b><small>'+esc(sl.telo)+'</small></span></div>'+
      '<p class="sl-pitanje" id="sl-pitanje">Колико делова?</p><div class="sl-tezine" role="group" aria-labelledby="sl-pitanje">'+
      tez.map(function(t){
        var u=pam.igre[kljuc(sl.id,t[0],pam.okr)],zvz=got[t[0]]||got[t[0]+'o'],opis=t[0]+' '+delova(t[0])+(zvz?', сложено':'')+(u&&u.tu&&u.tu.length?', започето':'');
        return '<button type="button" data-n="'+t[0]+'" aria-pressed="'+(t[0]===n)+'" aria-label="'+opis+'" class="'+(zvz?'sl-zv':'')+(u&&u.tu&&u.tu.length?' sl-pola':'')+'">'+t[0]+'</button>';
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
    if(b.dataset.n){pam.n=+b.dataset.n;cuvaj();meni(true);f=ploca.querySelector('[data-n="'+pam.n+'"]');if(f)f.focus();}
    else if(sta==='okr'){pam.okr=!pam.okr;cuvaj();meni(true);f=ploca.querySelector('.sl-okr');if(f)f.focus();}
    else if(sta==='nastavi'){if(G&&G.img&&!G.gotova&&G.kl===kljuc(sl.id,pam.n,pam.okr))nastavi();else nova(sl,pam.n,pam.okr,true);}
    else if(sta==='kreni')nova(sl,pam.n,pam.okr,false);
    else if(sta==='gledaj'){if(nosim)pusti(true);kraj(sl,null,null);}
    else if(sta==='meni')meni();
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
    else G.delovi.forEach(function(d){if(d.tu)return;d.x=ogr(T.x+(d.x-st.x)/st.w*T.w,m,W-m);d.y=ogr(T.y+(d.y-st.y)/st.w*T.w,m,H-m);});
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
    else if(stanje==='meni')meni(true); // на мањем екрану има мање тежина
    prljavo=true;trazi();
  }
  function otvori(){
    if(nosim)pusti(true);
    krajZatvori();
    meri();
    meni();
    trazi();
  }
  // proba: поглед у стање игре за пробе (бот који слаже, провера цртежа).
  Igre.igre['slagalice']={otvori:otvori,meri:meri,proba:function(){return{G:G,T:T,S:S,stanje:stanje,greske:brojGresaka,W:W,H:H,g:g,gMax:gMax,pam:pam,ceka:ceka,nosim:nosim,pom:pom,isk:isk};}};
})();

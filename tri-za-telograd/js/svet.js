/* „Три за Телоград”: правила табле, без цртања. Ради и у прегледачу и у node-у.
   Табла је 7×6, а вожња може да јој да облик (niv.oblik: шест редова, тачка је место којег нема). Свака колона мора
   бити из једног комада, да сличице имају куда да падају.
   Потез је замена два суседа после које настану три иста у низу или четири иста у квадрату.
   И клик на моћну сличицу, potez(s,i,i), покрене њену моћ и троши потез. Сваки потез враћа списак корака
   (замена или клик, чишћење, пад…) по коме цртеж прави покрет. */
(function(g){
  'use strict';
  const W=7,H=6,N=W*H;
  // Врсте сличица: оно што граду треба.
  const VRSTE=['kis','sec','vod','kal','sve','hra','ips'];
  const PRAH=-1,VATRA=-2,GUTAC=-3;       // прашина (не спаја се), Ватрена кугла и Гутач (немају врсту)
  /* Други свет: мрежа на пољу (s.mreza[i]), врата на сличици (k.b) и ток (s.tok). Мрежа и врата могу да буду и оно што
     станици треба, па у плану имају своје ознаке. */
  const MREZA=-10,VRATA=-11;
  /* Трећи свет. Пакет (v PAKET): не спаја се, ништа га не уништи, пада кад нестане оно испод њега, а кад стигне на дно
     колоне, испоручен је. Две жеље: станица са два житеља (два реда у ko). Удах (s.dah): поља Мехова; сваки трећи потез
     обичне сличице на њима постану кисеоник. */
  const PAKET=-4;
  const RED=1,KOL=2,VIHOR=3,MVATRA=4,MGUTAC=5;   // моћи: Муња по реду, Муња по колони, Вихор, Ватрена кугла, Гутач
  const TOVAR=.5;                        // колики део потребе следеће станице стане у чамац као товар
  const POD={krst:true};                 // Гутач прогута и четири суседне (искључује се само за мерење)
  const PUMPA=36,PLUS=3;                 // колико вишка напуни Пумпу и колико потеза она да

  function rnd(s){s.seme=(s.seme+0x6D2B79F5)|0;let t=s.seme;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296;}
  function izbor(s,n){return Math.floor(rnd(s)*n);}
  const X=i=>i%W,Y=i=>(i-i%W)/W,I=(x,y)=>y*W+x;
  function susedi(a,b){const dx=Math.abs(X(a)-X(b)),dy=Math.abs(Y(a)-Y(b));return dx+dy===1;}
  function sused4(i){const r=[],x=X(i),y=Y(i);if(x>0)r.push(i-1);if(x<W-1)r.push(i+1);if(y>0)r.push(i-W);if(y<H-1)r.push(i+W);return r;}

  // ---- облик табле: која поља постоје и где свака колона почиње и завршава ----
  const PUNA=Array(H).fill('#'.repeat(W)),oblici=new Map();
  function oblikOd(redovi){
    redovi=redovi||PUNA;const kljuc=redovi.join('/');let o=oblici.get(kljuc);if(o)return o;
    o={ima:[],vrh:[],dno:[],polja:0};
    for(let i=0;i<N;i++){o.ima[i]=(redovi[Y(i)]||'')[X(i)]==='#';if(o.ima[i])o.polja++;}
    for(let x=0;x<W;x++){
      let a=-1,b=-1,n=0;for(let y=0;y<H;y++)if(o.ima[I(x,y)]){if(a<0)a=y;b=y;n++;}
      if(!n||n!==b-a+1)throw new Error('облик: колона '+(x+1)+' није из једног комада');
      o.vrh[x]=a;o.dno[x]=b;
    }
    oblici.set(kljuc,o);return o;
  }

  // ---- низови од три и више ----
  function nizovi(p){
    const r=[];
    for(let y=0;y<H;y++){let x=0;while(x<W){const a=p[I(x,y)];if(!a||a.v<0){x++;continue;}let k=x+1;while(k<W&&p[I(k,y)]&&p[I(k,y)].v===a.v)k++;
      if(k-x>=3){const polja=[];for(let q=x;q<k;q++)polja.push(I(q,y));r.push({v:a.v,polja,vod:true});}x=k;}}
    for(let x=0;x<W;x++){let y=0;while(y<H){const a=p[I(x,y)];if(!a||a.v<0){y++;continue;}let k=y+1;while(k<H&&p[I(x,k)]&&p[I(x,k)].v===a.v)k++;
      if(k-y>=3){const polja=[];for(let q=y;q<k;q++)polja.push(I(x,q));r.push({v:a.v,polja,vod:false});}y=k;}}
    return r;
  }
  // ---- четири исте у квадрату 2×2 ----
  function kvadrati(p){
    const r=[];
    for(let y=0;y<H-1;y++)for(let x=0;x<W-1;x++){const i=I(x,y),a=p[i];if(!a||a.v<0)continue;
      const polja=[i,i+1,i+W,i+W+1];if(polja.every(c=>p[c]&&p[c].v===a.v))r.push({v:a.v,polja,kv:true});}
    return r;
  }
  function imaSpoj(p){return nizovi(p).length>0||kvadrati(p).length>0;}
  function imaSpojKod(p,i){ // да ли поље i чини низ од три или квадрат
    const a=p[i];if(!a||a.v<0)return false;const x=X(i),y=Y(i),v=a.v;
    const isti=(xx,yy)=>{if(xx<0||yy<0||xx>=W||yy>=H)return false;const k=p[I(xx,yy)];return!!k&&k.v===v;};
    for(const dx of [-1,1])for(const dy of [-1,1])if(isti(x+dx,y)&&isti(x,y+dy)&&isti(x+dx,y+dy))return true;
    let l=0,d=0,gr=0,dl=0;
    for(let q=x-1;q>=0&&p[I(q,y)]&&p[I(q,y)].v===v;q--)l++;
    for(let q=x+1;q<W&&p[I(q,y)]&&p[I(q,y)].v===v;q++)d++;
    if(l+d>=2)return true;
    for(let q=y-1;q>=0&&p[I(x,q)]&&p[I(x,q)].v===v;q--)gr++;
    for(let q=y+1;q<H&&p[I(x,q)]&&p[I(x,q)].v===v;q++)dl++;
    return gr+dl>=2;
  }
  // Групе: низови и квадрати који деле поље су једна група (слова Г и Т, квадрат на крају низа…).
  // Свака група остави највише једну моћ, и то најјачу: пет у низу, па Г и Т, па четири у низу, па квадрат.
  function grupe(p,pomereni){
    const nz=nizovi(p).concat(kvadrati(p));if(!nz.length)return null;
    const rod=nz.map((_,i)=>i),nadji=i=>rod[i]===i?i:(rod[i]=nadji(rod[i]));
    const ciji={};
    nz.forEach((n,i)=>{for(const c of n.polja){if(c in ciji)rod[nadji(i)]=nadji(ciji[c]);else ciji[c]=i;}});
    const gr={};
    nz.forEach((n,i)=>{const k=nadji(i);(gr[k]=gr[k]||[]).push(n);});
    const r=[];
    for(const k in gr){
      const ns=gr[k].filter(n=>!n.kv),kv=gr[k].filter(n=>n.kv),skup=[];let naj=0,vod=false,usp=false,najNiz=null;
      for(const n of gr[k])for(const c of n.polja)if(!skup.includes(c))skup.push(c);
      for(const n of ns){if(n.polja.length>naj){naj=n.polja.length;najNiz=n;}if(n.vod)vod=true;else usp=true;}
      let m=0,gde=-1;
      if(naj>=5)m=MVATRA;else if(vod&&usp)m=VIHOR;else if(naj===4)m=najNiz.vod?RED:KOL;else if(kv.length)m=MGUTAC;
      if(m){
        if(pomereni)for(const c of pomereni)if(gde<0&&skup.includes(c))gde=c;
        if(gde<0){
          if(m===MGUTAC)gde=kv[0].polja[2];
          if(m===VIHOR){const hv=ns.filter(n=>n.vod),vv=ns.filter(n=>!n.vod);
            outer:for(const a of hv)for(const b of vv)for(const c of a.polja)if(b.polja.includes(c)){gde=c;break outer;}}
          if(gde<0)gde=najNiz.polja[Math.floor((najNiz.polja.length-1)/2)];
        }
      }
      if(m&&p[gde].b){const sl=(najNiz||kv[0]).polja.concat(skup).filter(c=>!p[c].b);if(sl.length)gde=sl[0];else m=0;}   // под вратима моћ не настаје
      r.push({v:gr[k][0].v,polja:skup,novi:m?{i:gde,m}:null});
    }
    return r;
  }

  // ---- нова табла ----
  function novKamen(s,v,m){return{id:s.idn++,v,m:m||0};}
  function slucajna(s){return s.vrste[izbor(s,s.vrste.length)];}
  function puni(s){
    for(let pok=0;pok<200;pok++){
      for(let i=0;i<N;i++){
        if(!s.obl.ima[i]){s.p[i]=null;continue;}
        let v,br=0;
        const ist=c=>s.p[c]&&s.p[c].v===v;
        do{v=slucajna(s);br++;}while(br<20&&((X(i)>=2&&ist(i-1)&&ist(i-2))||(Y(i)>=2&&ist(i-W)&&ist(i-2*W))||(X(i)>=1&&Y(i)>=1&&ist(i-1)&&ist(i-W)&&ist(i-W-1))));
        s.p[i]=novKamen(s,v);
      }
      if(!imaSpoj(s.p)&&sviPotezi(s).length>=3)return;
    }
  }
  // План вожње: шта коме треба, редом по станицама. Оно што треба СЛЕДЕЋОЈ станици чамац понесе као товар,
  // али највише tovar комада (пола потребе); остало се скупља тек кад чамац стигне. Све друго иде Пумпи.
  // Прашина (v:'prah', станица са ветром) не може у товар: нема је док је ветар не донесе.
  const brojVrste=v=>v==='prah'?PRAH:v==='mreza'?MREZA:v==='vrata'?VRATA:v==='paket'?PAKET:VRSTE.indexOf(v);
  const imeVrste=v=>v===PRAH?'prah':v===VATRA?'vatra':v===GUTAC?'gutac':v===MREZA?'mreza':v===VRATA?'vrata':v===PAKET?'paket':VRSTE[v];
  const poljaMustre=(s,m)=>{const r=[];for(let i=0;i<N;i++)if(s.obl.ima[i]&&(m[Y(i)]||'')[X(i)]==='#')r.push(i);return r;};
  function napraviPlan(niv){
    const plan=[];
    niv.stanice.forEach((st,k)=>{
      if(st.uljez)plan.push({stan:k,z:st.uljez.ime||'Уљез',v:VRSTE.indexOf('ips'),n:st.uljez.n,od:st.uljez.n,tovar:Math.floor(st.uljez.n*TOVAR),uljez:true});
      else for(const o of st.ko){
        // мрежа и врата: број се чита са мустре, да се никад не разиђе са таблом
        const v=brojVrste(o.v),n=v===MREZA||v===VRATA?(v===MREZA?st.mreza:st.vrata).join('').split('#').length-1:o.n;
        plan.push({stan:k,z:o.z,v,n,od:n,tovar:v<0?0:Math.floor(n*TOVAR),uljez:false});
      }
    });
    return plan;
  }
  // поља мустре, а где на њима није обична сличица, најближа обична (врата и пакети никад не падну на моћ или прашину)
  function naObicne(s,mustra){
    const hoce=poljaMustre(s,mustra),uzeta=new Set(),moze=i=>s.p[i]&&s.p[i].v>=0&&!s.p[i].m&&!s.p[i].b&&!uzeta.has(i);
    for(const h of hoce){let naj=-1,nd=1e9;for(let i=0;i<N;i++)if(moze(i)){const d=Math.abs(X(i)-X(h))+Math.abs(Y(i)-Y(h))+(i!==h&&hoce.includes(i)?.5:0);if(d<nd){nd=d;naj=i;}}
      if(naj>=0)uzeta.add(naj);}
    return Array.from(uzeta);
  }
  function postaviStanicu(s,k,K){
    const st=s.niv.stanice[k];s.stan=k;
    // оно што је од претходне станице остало: мрежа се склони, врата се отворе
    const otv=[];for(let i=0;i<N;i++){const q=s.p[i];if(q&&q.b){q.b=0;otv.push({i,id:q.id});}}
    if(otv.length)K.push({t:'otkljucaj',polja:otv});
    s.mreza=null;s.tok=st.tok||null;
    if(st.mreza){const polja=poljaMustre(s,st.mreza);s.mreza=new Array(N).fill(0);for(const i of polja)s.mreza[i]=1;K.push({t:'mreza',polja});}
    if(st.vrata){
      // врата стану на обичну сличицу; ако је на том месту моћ или прашина, на најближу обичну
      const polja=[];
      for(const i of naObicne(s,st.vrata)){s.p[i].b=1;polja.push({i,id:s.p[i].id});}
      if(polja.length)K.push({t:'vrata',polja});
    }
    if(s.tok)K.push({t:'tokPocni',tok:s.tok});
    s.paketi=0;
    if(st.paketi){
      const polja=[];
      for(const i of naObicne(s,st.paketi)){polja.push({i,id:s.p[i].id,bilo:s.p[i].v});s.p[i].v=PAKET;}
      s.paketi=polja.length;                                    // толико их је на табли у исто време, док их има
      if(polja.length)K.push({t:'paketi',polja});
    }
    s.dah=st.dah?{polja:poljaMustre(s,st.dah.gde),svakih:st.dah.svakih||3,sat:st.dah.svakih||3}:null;
    if(s.dah)K.push({t:'dahPocni',polja:s.dah.polja,sat:s.dah.sat,svakih:s.dah.svakih});
    s.uljez=st.uljez?{sat:st.uljez.sat,satOd:st.uljez.sat,prah:st.uljez.prah||3}:null;
    s.vetar=st.vetar||null;
  }
  // Ветар код Метлара: нанесе прашину на почетку, па опет кад је на табли остане мало. Увек је има за visak више него што
  // треба, да све не зависи од последње, забачене грудве; кад станица добије своје, Метлари остатак пометну (pometi).
  function zaprasi(s,n){
    const moze=[],polja=[];for(let i=0;i<N;i++){const k=s.p[i];if(k&&k.v>=0&&!k.m&&!k.b)moze.push(i);}
    for(let j=0;j<n&&moze.length;j++){const q=izbor(s,moze.length),i=moze.splice(q,1)[0],k=s.p[i];polja.push({i,id:k.id,bilo:k.v});k.v=PRAH;}
    return polja;
  }
  function duni(s,K){
    if(!s.vetar)return;const t=s.plan.find(t=>t.stan===s.stan&&t.v===PRAH);if(!t)return;
    const ima=s.p.filter(k=>k&&k.v===PRAH).length;
    const visak=s.vetar.visak||0,jos=t.n+visak-ima;
    if(jos>0&&ima<=visak){const polja=zaprasi(s,Math.min(s.vetar.po,jos));if(polja.length)K.push({t:'vetar',polja});}
  }
  function pometi(s,K){
    const polja=[];
    for(let i=0;i<N;i++){
      const k=s.p[i];if(!k||k.v!==PRAH)continue;
      const red=s.vrste.slice();for(let j=red.length-1;j>0;j--){const q=izbor(s,j+1),a=red[j];red[j]=red[q];red[q]=a;}
      for(const v of red){k.v=v;if(!imaSpojKod(s.p,i))break;k.v=PRAH;}
      if(k.v!==PRAH)polja.push({i,id:k.id,v:k.v});
    }
    if(polja.length)K.push({t:'pometi',polja});
  }
  function gotovaStanica(s,k){return s.plan.every(t=>t.stan!==k||t.n<=0);}
  function nova(niv,seme){
    const s={niv,W,H,obl:oblikOd(niv.oblik),p:new Array(N).fill(null),vrste:niv.vrste.map(k=>VRSTE.indexOf(k)),potezi:niv.potezi,potroseno:0,dodato:0,
      stan:0,plan:napraviPlan(niv),uljez:null,vetar:null,mreza:null,tok:null,paketi:0,dah:null,uvod:[],pumpa:0,pumpaPuna:niv.pumpa||PUMPA,seme:(seme==null?(Math.random()*4294967296)|0:seme|0),idn:1,kraj:null,zvezde:0,
      broj:{talasa:0,najTalas:0,moci:0,poVrsti:[0,0,0,0,0,0],klik:0}};
    puni(s);postaviStanicu(s,0,s.uvod);
    duni(s,s.uvod);if(!sviPotezi(s).length)mesaj(s,s.uvod);    // uvod: шта се деси пре првог потеза
    return s;
  }
  function kopija(s){
    const c=Object.assign({},s);
    c.p=s.p.map(k=>k?{id:k.id,v:k.v,m:k.m,b:k.b}:null);c.mreza=s.mreza?s.mreza.slice():null;c.plan=s.plan.map(t=>Object.assign({},t));
    c.uljez=s.uljez?Object.assign({},s.uljez):null;c.dah=s.dah?Object.assign({},s.dah):null;c.broj=Object.assign({},s.broj,{poVrsti:s.broj.poVrsti.slice()});
    return c;
  }

  // ---- потези ----
  function mozeZamena(s,a,b){
    if(a===b||a<0||b<0||a>=N||b>=N||!susedi(a,b))return false;
    const A=s.p[a],B=s.p[b];if(!A||!B||A.v===PRAH||B.v===PRAH||A.b||B.b)return false;
    if(A.v===VATRA||B.v===VATRA)return A.v!==PAKET&&B.v!==PAKET;      // пакет не гори
    if(A.m&&B.m)return true;
    if(A.v===B.v)return false;
    s.p[a]=B;s.p[b]=A;
    const r=imaSpojKod(s.p,a)||imaSpojKod(s.p,b);
    s.p[a]=A;s.p[b]=B;
    return r;
  }
  function mozeKlik(s,i){const k=s.p[i];return!!k&&!!k.m;}
  // Шта би клик на моћ i покренуо: поља која нестану у првом таласу (са ланцем других моћи) и Гутачеви циљеви.
  function dohvat(s,i){
    if(!mozeKlik(s,i)||s.kraj)return null;
    const r=potez(kopija(s),i,i);if(!r.ok)return null;const k=r.koraci.find(q=>q.t==='cisti');
    return{i,m:s.p[i].m,polja:k.uklonjeno.concat(k.vrata).filter(u=>u.i!==i).map(u=>u.i),ciljevi:k.efekti.filter(e=>e.vrsta==='gutac'&&e.cilj>=0).map(e=>e.cilj)};
  }
  function sviPotezi(s){ // замене [a,b] и клик на моћ [i,i]
    const r=[];
    for(let i=0;i<N;i++){if(mozeKlik(s,i))r.push([i,i]);if(X(i)<W-1&&mozeZamena(s,i,i+1))r.push([i,i+1]);if(Y(i)<H-1&&mozeZamena(s,i,i+W))r.push([i,i+W]);}
    return r;
  }

  function redPolja(y){const r=[];for(let x=0;x<W;x++)r.push(I(x,y));return r;}
  function kolPolja(x){const r=[];for(let y=0;y<H;y++)r.push(I(x,y));return r;}
  function okoPolja(i,d){const r=[],x0=X(i),y0=Y(i);for(let y=y0-d;y<=y0+d;y++)for(let x=x0-d;x<=x0+d;x++)if(x>=0&&y>=0&&x<W&&y<H)r.push(I(x,y));return r;}
  const trebaPaket=s=>s.plan.some(t=>t.stan===s.stan&&t.v===PAKET&&t.n>0);
  function podPaketom(s,i){for(let c=i-W;c>=0;c-=W)if(s.p[c]&&s.p[c].v===PAKET)return true;return false;}   // има ли пакета изнад поља i
  function najcesca(s,osim){
    const br={};let naj=-1,nv=null;
    for(let i=0;i<N;i++){const k=s.p[i];if(k&&k.v>=0&&!(osim&&osim.has(i))){br[k.v]=(br[k.v]||0)+1;}}
    // прво оно што станици треба: врста које највише има на мрежи или иза врата, па врста са плана
    const t0=s.plan.find(t=>t.stan===s.stan&&t.n>0&&(t.v===MREZA||t.v===VRATA));
    if(t0){const po={};let m=0,mv=null;for(let i=0;i<N;i++){const k=s.p[i];if(k&&k.v>=0&&!(osim&&osim.has(i))&&(t0.v===MREZA?s.mreza[i]:k.b)){po[k.v]=(po[k.v]||0)+1;if(po[k.v]>m){m=po[k.v];mv=k.v;}}}if(mv!=null)return mv;}
    if(trebaPaket(s)){const po={};let m=0,mv=null;for(let i=0;i<N;i++){const k=s.p[i];if(k&&k.v>=0&&!(osim&&osim.has(i))&&podPaketom(s,i)){po[k.v]=(po[k.v]||0)+1;if(po[k.v]>m){m=po[k.v];mv=k.v;}}}if(mv!=null)return mv;}
    for(const t of s.plan)if(t.stan>=s.stan&&t.n>0&&br[t.v])return t.v;
    for(const v in br)if(br[v]>naj){naj=br[v];nv=+v;}
    return nv;
  }
  function sveVrste(s,v){const r=[];for(let i=0;i<N;i++)if(s.p[i]&&s.p[i].v===v)r.push(i);return r;}
  /* Гутач сам бира најнезгоднију: прво сличицу која једина фали станици, па прашину, па ону која станици треба
     а нема друштва око себе, па товар за следећу станицу, па било коју. Моћи не дира. zauzeto: поља која већ нестају. */
  function ciljGutaca(s,zauzeto){
    const sada={},tovar={};
    for(const t of s.plan){if(t.n<=0)continue;if(t.stan===s.stan)sada[t.v]=(sada[t.v]||0)+t.n;else if(t.stan===s.stan+1&&t.od-t.n<t.tovar)tovar[t.v]=(tovar[t.v]||0)+t.tovar-(t.od-t.n);}
    for(const i of zauzeto.keys()){const k=s.p[i];if(k&&k.v>=0){if(sada[k.v]>0)sada[k.v]--;else if(tovar[k.v]>0)tovar[k.v]--;}}
    const pak=sada[PAKET]>0,radi=(i,k)=>sada[MREZA]>0&&s.mreza&&s.mreza[i]?1:sada[VRATA]>0&&k.b?1:0;      // поље са мрежом или врата која станици требају
    let naj=-1,nv=-1e9;
    for(let i=0;i<N;i++){
      const k=s.p[i];if(!k||k.m||k.v===PAKET||zauzeto.has(i))continue;
      let v;
      if(k.v===PRAH)v=600+5*sused4(i).filter(c=>s.p[c]&&s.p[c].v!==PRAH).length;
      else{const drustvo=okoPolja(i,2).filter(c=>c!==i&&s.p[c]&&s.p[c].v===k.v).length;
        v=(sada[k.v]===1?1000:sada[k.v]>0?400:tovar[k.v]>0?200:0)-drustvo*10;}
      if(POD.krst)for(const c of sused4(i)){const q=s.p[c];if(q&&!q.m&&q.v!==PAKET&&!zauzeto.has(c))v+=(pak&&podPaketom(s,c)?90:0)+(radi(c,q)?60:q.v===PRAH?40:sada[q.v]>0?25:tovar[q.v]>0?12:0);}
      if(radi(i,k))v+=450-20*sused4(i).filter(c=>s.p[c]&&radi(c,s.p[c])).length;
      if(pak&&podPaketom(s,i))v+=430;
      v+=Y(i);                                        // од једнаких бира нижу, да се више тога помери
      if(v>nv){nv=v;naj=i;}
    }
    return naj;
  }

  /* Чишћење једног таласа: групе, па задати почетак (спојене моћи, додир на Гутача), па ланац моћи.
     poc: {polja, efekti, udari:[[поље,моћ]], gutaci:[{iz,nosi,rod}], pokrenuti}. Сваки ефекат памти који га је ефекат
     изазвао (rod), а свако уклоњено поље који га је погодио (ef), па цртеж зна шта иде после чега. */
  function ocisti(s,gr,poc,talas,K){
    const brisi=new Map();            // поље -> {raz:'niz'|'moc'|'prah'|'gutac', ef}
    const efekti=[],novi=[];
    const dodaj=(i,raz,ef)=>{if(!brisi.has(i)&&s.p[i]&&s.p[i].v!==PAKET)brisi.set(i,{raz,ef});};
    const udari=(i,m,rod,v)=>{        // Муња или Вихор из поља i
      const polja=m===RED?redPolja(Y(i)):m===KOL?kolPolja(X(i)):okoPolja(i,1);
      const j=efekti.push({vrsta:m===RED?'red':m===KOL?'kol':'vihor',iz:i,v:v==null?-1:v,polja,rod})-1;
      for(const c of polja)dodaj(c,'moc',j);
    };
    const skoci=(i,nosi,rod)=>{       // Гутач из поља i; nosi: моћ коју понесе на циљ
      // прогута циљ и четири суседне; моћи не дира, да играчу не потроши Муњу или ватру
      const c=ciljGutaca(s,brisi),uz=c<0||!POD.krst?[]:sused4(c).filter(q=>s.p[q]&&!s.p[q].m&&s.p[q].v!==PAKET&&!brisi.has(q));
      const j=efekti.push({vrsta:'gutac',iz:i,cilj:c,nosi:nosi||0,v:c>=0?s.p[c].v:-1,polja:c>=0?[c].concat(uz):[],rod})-1;
      if(c<0)return;
      dodaj(c,'gutac',j);for(const q of uz)dodaj(q,'gutac',j);if(nosi)udari(c,nosi,j,s.p[c].v);
    };
    if(gr)for(const q of gr){for(const c of q.polja)dodaj(c,'niz',-1);if(q.novi){const m=q.novi.m;novi.push({i:q.novi.i,m,v:m===MVATRA?VATRA:m===MGUTAC?GUTAC:q.v});}}
    const pokrenuti=new Set(poc&&poc.pokrenuti||[]);
    if(poc){
      for(const c of poc.polja||[])dodaj(c,'moc',-1);
      for(const e of poc.efekti||[]){const j=efekti.push(Object.assign({rod:-1},e))-1;for(const c of e.polja)dodaj(c,'moc',j);}
      for(const [c,m] of poc.udari||[]){pokrenuti.add(c);udari(c,m,0,s.p[c].v);}
      for(const q of poc.gutaci||[])skoci(q.iz,q.nosi,q.rod==null?-1:q.rod);
    }
    // ланац: моћ која је погођена покреће своје дејство
    let ima=true;
    while(ima){
      ima=false;
      for(const [i,z] of Array.from(brisi)){
        const k=s.p[i];if(!k||!k.m||pokrenuti.has(i))continue;
        pokrenuti.add(i);ima=true;
        if(k.v===GUTAC)skoci(i,0,z.ef);
        else if(k.v===VATRA){
          const v=najcesca(s,new Set(brisi.keys()));
          if(v!=null){const polja=sveVrste(s,v),j=efekti.push({vrsta:'vatra',iz:i,v,polja,rod:z.ef})-1;for(const c of polja)dodaj(c,'moc',j);}
        }else udari(i,k.m,z.ef,k.v);
      }
    }
    // прашина уз спојене низове нестаје
    for(const [i,z] of Array.from(brisi))if(z.raz==='niz')for(const c of sused4(i))if(s.p[c]&&s.p[c].v===PRAH)dodaj(c,'prah',-1);
    const uklonjeno=[],mreza=[],vrata=[];
    const cilj=v=>{const t=s.plan.findIndex(t=>t.stan===s.stan&&t.v===v&&t.n>0);if(t>=0)s.plan[t].n--;return t>=0?t:-2;};
    for(const [i,z] of brisi){
      const k=s.p[i];
      if(k.b){k.b=0;vrata.push({i,id:k.id,ef:z.ef,kuda:cilj(VRATA)});continue;}      // закључана: отворе се врата, а сличица остаје
      if(s.mreza&&s.mreza[i]===1){s.mreza[i]=2;mreza.push({i,id:k.id,ef:z.ef,kuda:cilj(MREZA)});}
      let kuda=-2;            // -2 никуд, -1 Пумпи, иначе редни број у плану
      if(k.v===PRAH){const t=s.plan.findIndex(t=>t.stan===s.stan&&t.v===PRAH&&t.n>0);if(t>=0){s.plan[t].n--;kuda=t;}}
      else if(k.v>=0){
        let t=s.plan.findIndex(t=>t.stan===s.stan&&t.v===k.v&&t.n>0);
        if(t<0)t=s.plan.findIndex(t=>t.stan===s.stan+1&&t.v===k.v&&t.n>0&&t.od-t.n<t.tovar);
        if(t>=0){s.plan[t].n--;kuda=t;}else{s.pumpa++;kuda=-1;}
      }
      uklonjeno.push({i,id:k.id,v:k.v,m:k.m,raz:z.raz,ef:z.ef,kuda});
      s.p[i]=null;
    }
    const stvoreni=[];
    for(const n of novi){const k=novKamen(s,n.v,n.m);s.p[n.i]=k;stvoreni.push({i:n.i,id:k.id,v:k.v,m:k.m});s.broj.moci++;s.broj.poVrsti[n.m]++;}
    K.push({t:'cisti',talas,grupe:gr?gr.map(q=>({v:q.v,polja:q.polja.slice(),novi:q.novi})):[],efekti,uklonjeno,mreza,vrata,novi:stvoreni,
      plan:s.plan.map(t=>t.n),pumpa:s.pumpa});
  }
  // Колоне кроз које одозго улази нов пакет: док их станици треба више него што их је на табли.
  function noviPaketi(s){
    const t=s.paketi&&s.plan.find(t=>t.stan===s.stan&&t.v===PAKET);if(!t)return[];
    let fali=Math.min(s.paketi,t.n)-sveVrste(s,PAKET).length;if(fali<=0)return[];
    const kol=[];
    for(let x=0;x<W;x++){let rupa=0,pak=0;for(let y=s.obl.vrh[x];y<=s.obl.dno[x];y++){const k=s.p[I(x,y)];if(!k)rupa++;else if(k.v===PAKET)pak++;}if(rupa)kol.push({x,t:pak*10+rnd(s)});}
    return kol.sort((a,b)=>a.t-b.t).slice(0,fali).map(k=>k.x);
  }
  // Пакет на дну своје колоне је испоручен.
  function isporuci(s,K){
    if(!s.paketi)return false;
    const polja=[];
    for(let x=0;x<W;x++){const i=I(x,s.obl.dno[x]),k=s.p[i];if(!k||k.v!==PAKET)continue;
      const t=s.plan.findIndex(t=>t.stan===s.stan&&t.v===PAKET&&t.n>0);if(t>=0)s.plan[t].n--;polja.push({i,id:k.id,kuda:t});s.p[i]=null;}
    if(polja.length)K.push({t:'isporuka',polja,plan:s.plan.map(t=>t.n)});
    return polja.length>0;
  }
  function padni(s,K){
    const pomeraji=[],novi=[],ulaz=noviPaketi(s);
    for(let x=0;x<W;x++){
      const vrh=s.obl.vrh[x],dno=s.obl.dno[x];let pise=dno;
      for(let y=dno;y>=vrh;y--){const k=s.p[I(x,y)];if(!k)continue;if(y!==pise){s.p[I(x,pise)]=k;s.p[I(x,y)]=null;pomeraji.push({id:k.id,iz:I(x,y),u:I(x,pise)});}pise--;}
      const fali=pise-vrh+1;
      for(let y=pise;y>=vrh;y--){const k=novKamen(s,y===vrh&&ulaz.includes(x)?PAKET:slucajna(s));s.p[I(x,y)]=k;novi.push({id:k.id,v:k.v,m:0,u:I(x,y),iznad:fali});}
    }
    K.push({t:'pad',pomeraji,novi});
  }
  function mesaj(s,K){
    const mesta=[];for(let i=0;i<N;i++){const k=s.p[i];if(k&&k.v>=0&&!k.m&&!k.b)mesta.push(i);}
    const probaj=()=>{
      for(let pok=0;pok<300;pok++){
        const kam=mesta.map(i=>s.p[i]);
        if(pok>=150)for(const k of kam)k.v=slucajna(s);          // ако ни мешање не помаже, нове боје
        for(let j=kam.length-1;j>0;j--){const q=izbor(s,j+1),t=kam[j];kam[j]=kam[q];kam[q]=t;}
        mesta.forEach((i,j)=>{s.p[i]=kam[j];});
        if(!imaSpoj(s.p)&&sviPotezi(s).length>=1)return true;
      }
      return false;
    };
    if(!probaj()){ // прашина је затрпала таблу: одува се, да игра никад не остане без потеза
      for(let i=0;i<N;i++){const k=s.p[i];if(k&&k.v===PRAH){k.v=slucajna(s);mesta.push(i);}}
      probaj();
    }
    K.push({t:'mesaj',raspored:mesta.map(i=>({id:s.p[i].id,v:s.p[i].v,u:i}))});
  }
  function zvezde(s){if(s.dodato>0)return 1;const z=s.niv.zvezde;return s.potezi>=z[1]?3:s.potezi>=z[0]?2:1;}

  // После потеза: станице, уљезов сат, Пумпа, крај. besplatno: Гутачи који на крају скоче сами не померају уљезов сат.
  function posle(s,K,besplatno){
    let presao=false;
    while(gotovaStanica(s,s.stan)){
      const bio=s.stan,uljez=!!s.uljez;presao=true;
      if(s.vetar)pometi(s,K);
      if(bio+1>=s.niv.stanice.length){
        K.push({t:'stanica',stan:bio,uljez,poslednja:true});
        s.kraj='uspeh';s.zvezde=zvezde(s);K.push({t:'kraj',ishod:'uspeh',zvezde:s.zvezde,potezi:s.potezi});return;
      }
      K.push({t:'stanica',stan:bio,uljez,poslednja:false});
      const P=[];postaviStanicu(s,bio+1,P);
      if(P.length&&P[0].t==='otkljucaj')K.push(P.shift());
      K.push({t:'putuj',stan:s.stan,uljez:s.uljez?Object.assign({},s.uljez):null});for(const q of P)K.push(q);
    }
    if(!presao&&s.uljez&&!besplatno){
      s.uljez.sat--;
      if(s.uljez.sat<=0){
        const polja=zaprasi(s,s.uljez.prah);
        s.uljez.sat=s.uljez.satOd;
        K.push({t:'brlja',polja,sat:s.uljez.sat});
      }else K.push({t:'sat',sat:s.uljez.sat});
    }
    while(s.pumpa>=s.pumpaPuna){s.pumpa-=s.pumpaPuna;s.potezi+=PLUS;K.push({t:'pumpa',plus:PLUS,potezi:s.potezi,pumpa:s.pumpa});}
    if(s.potezi<=0){
      const g=s.p.findIndex(k=>k&&k.v===GUTAC);
      if(g>=0){K.push({t:'sami'});razresi(s,K,{polja:[g]},null);posle(s,K,true);return;}   // пре краја преостали Гутачи скоче сами
      s.kraj='nema';K.push({t:'kraj',ishod:'nema'});return;
    }
    duni(s,K);
    if(!sviPotezi(s).length)mesaj(s,K);
  }
  // Таласи: чишћење и пад док има шта да се споји. Враћа број таласа.
  function razresi(s,K,poc,pomereni){
    let talas=0;
    for(;;){
      let gr=null;
      if(!poc){gr=grupe(s.p,talas===0?pomereni:null);if(!gr){if(isporuci(s,K)){padni(s,K);continue;}break;}}
      talas++;
      ocisti(s,gr,poc,talas,K);poc=null;
      padni(s,K);
      if(talas>60)break;
    }
    s.broj.talasa+=talas;if(talas>s.broj.najTalas)s.broj.najTalas=talas;
    return talas;
  }

  /* Ток: после сваког потеза ред отплови за једно место, а сличица са краја изађе на почетак. Ако се при том нешто споји,
     то је поклон. Кад станица већ има све, чамац креће, па тока нема. */
  function otplovi(s,K){
    if(!s.tok||s.kraj||gotovaStanica(s,s.stan))return 0;
    for(const q of s.tok){
      const polja=redPolja(q.red).filter(i=>s.obl.ima[i]),n=polja.length,bilo=polja.map(i=>s.p[i]),pomeraji=[];
      bilo.forEach((k,j)=>{const u=(j+q.smer+n)%n;s.p[polja[u]]=k;pomeraji.push({id:k.id,iz:polja[j],u:polja[u],krug:Math.abs(u-j)>1});});
      K.push({t:'tok',red:q.red,smer:q.smer,pomeraji});
    }
    return razresi(s,K,null,null);
  }

  /* Удах: свака три потеза Мехови удахну и обичне сличице на њиховим пољима постану кисеоник. Шта се тада споји, поклон је. */
  function udahni(s,K){
    if(!s.dah||s.kraj||gotovaStanica(s,s.stan))return 0;
    if(--s.dah.sat>0){K.push({t:'dah',sat:s.dah.sat});return 0;}
    s.dah.sat=s.dah.svakih;const polja=[];
    for(const i of s.dah.polja){const k=s.p[i];if(k&&k.v>0&&!k.m&&!k.b){k.v=0;polja.push({i,id:k.id,v:0});}}
    K.push({t:'udah',polja,sat:s.dah.sat});
    return razresi(s,K,null,null);
  }

  function potez(s,a,b){
    if(s.kraj)return{ok:false};
    if(a===b){                               // клик на моћ: троши потез као и замена
      if(!mozeKlik(s,a))return{ok:false};
      s.potezi--;s.potroseno++;s.broj.klik++;
      const K=[{t:'klik',i:a,id:s.p[a].id,m:s.p[a].m,potezi:s.potezi}],talasa=razresi(s,K,{polja:[a]},null);otplovi(s,K);udahni(s,K);
      posle(s,K,false);
      return{ok:true,koraci:K,talasa,klik:true};
    }
    if(!mozeZamena(s,a,b))return{ok:false};
    const K=[],A=s.p[a],B=s.p[b];
    s.potezi--;s.potroseno++;
    s.p[a]=B;s.p[b]=A;                       // A је сада на b, B на a
    K.push({t:'zamena',a,b,ida:A.id,idb:B.id,potezi:s.potezi});
    const talasa=razresi(s,K,spojMoci(s,a,b),[b,a]);otplovi(s,K);udahni(s,K);
    posle(s,K,false);
    return{ok:true,koraci:K,talasa};
  }
  // Две моћи замењене једна са другом, или Ватрена кугла са било чим. После замене: A је на b, B на a.
  function spojMoci(s,a,b){
    const A=s.p[b],B=s.p[a],munja=m=>m===RED||m===KOL;
    if(A.v===VATRA&&B.v===VATRA){
      const sva=[];for(let i=0;i<N;i++)if(s.p[i])sva.push(i);
      return{efekti:[{vrsta:'sve',iz:b,v:VATRA,polja:sva}],pokrenuti:sva};
    }
    if(A.v===VATRA||B.v===VATRA){
      const gdeV=A.v===VATRA?b:a,gdeK=A.v===VATRA?a:b,d=s.p[gdeK];
      if(d.v===GUTAC){                       // изгори најпотребнија врста, а из ватре искочи до шест Гутача
        const v=najcesca(s),polja=v==null?[]:sveVrste(s,v);
        return{efekti:[{vrsta:'vatra',iz:gdeV,v:v==null?-1:v,polja:[gdeV,gdeK].concat(polja)}],gutaci:polja.slice(0,6).map(i=>({iz:i,rod:0})),pokrenuti:[a,b]};
      }
      const polja=sveVrste(s,d.v);
      return{efekti:[{vrsta:'vatra',iz:gdeV,v:d.v,polja:[gdeV].concat(polja)}],pokrenuti:[gdeV],
        udari:d.m?polja.slice(0,8).map((c,j)=>[c,d.m===VIHOR?VIHOR:j%2?RED:KOL]):[]};     // са Муњом или Вихором: свака из те врсте добије исту моћ
    }
    if(!A.m||!B.m)return null;
    if(A.v===GUTAC||B.v===GUTAC){
      if(A.v===B.v)return{polja:[a,b],gutaci:[{iz:b},{iz:a},{iz:b}],pokrenuti:[a,b]};    // два Гутача доведу и трећег
      const gde=A.v===GUTAC?b:a,nosi=A.v===GUTAC?B.m:A.m;
      return{polja:[a,b],gutaci:[{iz:gde,nosi}],pokrenuti:[a,b]};                        // Гутач однесе Муњу или Вихор на циљ
    }
    const x=X(b),y=Y(b);let polja,vrsta;
    if(munja(A.m)&&munja(B.m)){polja=redPolja(y).concat(kolPolja(x));vrsta='krst';}
    else if(A.m===VIHOR&&B.m===VIHOR){polja=okoPolja(b,2);vrsta='veliki';}
    else{polja=[];for(let q=-1;q<=1;q++){if(y+q>=0&&y+q<H)polja.push(...redPolja(y+q));if(x+q>=0&&x+q<W)polja.push(...kolPolja(x+q));}vrsta='krst3';}
    return{efekti:[{vrsta,iz:b,v:A.v,polja:Array.from(new Set(polja.concat([a,b])))}],pokrenuti:[a,b]};
  }
  function dodajPoteze(s,n){if(s.kraj!=='nema')return false;s.kraj=null;s.potezi+=n;s.dodato++;const K=[];duni(s,K);if(!sviPotezi(s).length)mesaj(s,K);return K;}

  // ---- савет: потез који највише доноси станици ----
  function vrednost(s,p,dubina){
    const c=kopija(s);c.seme=(c.seme^0x5bd1e995)|0;          // савет не зна шта ће пасти одозго
    const tez=t=>t.stan<s.stan?0:t.n*(t.stan===s.stan?3:1.6),pre=c.plan.reduce((z,t)=>z+tez(t),0);
    const r=potez(c,p[0],p[1]);if(!r.ok)return -1;
    let v=0;
    if(dubina==='prvi'){
      const k=r.koraci.find(q=>q.t==='cisti');
      if(trebaPaket(s)){ // колико ће се пакети спустити: замена сама, па све што нестане испод њих
        const p1=s.p.slice();if(p[0]!==p[1]){p1[p[0]]=s.p[p[1]];p1[p[1]]=s.p[p[0]];}
        for(let i=0;i<N;i++)if(p1[i]&&p1[i].v===PAKET){v+=2.2*(Y(i)-Y(s.p.findIndex(q=>q&&q.id===p1[i].id)));
          if(k){for(const u of k.uklonjeno)if(X(u.i)===X(i)&&u.i>i)v+=2.2;for(const u of k.novi)if(X(u.i)===X(i)&&u.i>i)v-=2.2;}}
      }
      if(k){for(const u of k.uklonjeno){if(u.kuda>=0)v+=s.plan[u.kuda].stan===s.stan?3:1.6;else if(u.kuda===-1)v+=.4;}for(const u of k.mreza.concat(k.vrata))if(u.kuda>=0)v+=3;v+=k.novi.length*2.5;}
      return v;
    }
    v=pre-c.plan.reduce((z,t)=>z+tez(t),0)+(c.kraj==='uspeh'?30:0);
    for(const k of r.koraci)if(k.t==='cisti')v+=k.novi.length*2.5+k.uklonjeno.length*.3;
    return v;
  }
  function savet(s,nacin){
    const ps=sviPotezi(s);if(!ps.length)return null;
    let naj=null,nv=-1;
    for(const p of ps){const v=vrednost(s,p,nacin||'prvi');if(v>nv){nv=v;naj=p;}}
    return naj;
  }

  g.TT={W,H,N,VRSTE,TOVAR,PUMPA,gotovaStanica,PRAH,VATRA,GUTAC,MREZA,VRATA,PAKET,imeVrste,RED,KOL,VIHOR,MVATRA,MGUTAC,PLUS,X,Y,I,nova,kopija,potez,mozeZamena,mozeKlik,dohvat,sviPotezi,POD,savet,vrednost,
    dodajPoteze,zvezde,nizovi,kvadrati,imaSpoj,ciljGutaca,susedi,rnd,oblikOd};
})(typeof window!=='undefined'?window:globalThis);

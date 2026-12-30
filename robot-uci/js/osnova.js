// Заједничко за игру „Робот учи”: памћење, звук, покрет. Звук, покрет и ход Робота су преузети из игре „Ружичин робот”
// (ruzicin-robot/js/osnova.js и pozornica.js на olgintata.com), да се две игре понашају исто.
// Све што игра памти остаје само у овом прегледачу. Ништа се никуда не шаље.
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const mirno=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;

const Pamti=(()=>{
  const K='robot-uci';
  const p={zvuk:true,zvezde:{},nivo:''};
  try{const s=JSON.parse(localStorage.getItem(K));
    if(s){if(typeof s.zvuk==='boolean')p.zvuk=s.zvuk;if(typeof s.nivo==='string')p.nivo=s.nivo.slice(0,40);
      if(s.zvezde&&typeof s.zvezde==='object'&&!Array.isArray(s.zvezde))for(const k in s.zvezde)if([1,2,3].includes(s.zvezde[k]))p.zvezde[k]=s.zvezde[k];}}catch(e){}
  p.sacuvaj=()=>{try{localStorage.setItem(K,JSON.stringify({zvuk:p.zvuk,zvezde:p.zvezde,nivo:p.nivo}));}catch(e){}};
  return p;
})();


/* ---------- звук ---------- */
// Прегледач ток звука прекине кад се уређај закључа, а resume() не помаже увек. Зато се после одсуства, на први додир, прави нов ток.
// (Поука из „Уз мердевине”, 26.12.2026.)
const Zvuk=(()=>{
  let ac=null,od=0,star=false,mera=null,dirnuto=0;const sat=()=>performance.now();
  function nov(){const s=ac;ac=new(window.AudioContext||window.webkitAudioContext)();od=sat();star=false;mera=null;if(s)setTimeout(()=>{try{const c=s.close();if(c&&c.catch)c.catch(()=>{});}catch(e){}},600);}
  function nastavi(){try{const r=ac.resume();if(r&&r.catch)r.catch(()=>{});}catch(e){}}
  function stoji(){const t=sat(),c=ac.currentTime;if(!mera){mera=[t,c];return false;}const pr=(t-mera[0])/1000;if(pr<.4)return false;const s=c-mera[1]<pr*.5;mera=[t,c];return s;}
  function probudi(){const t=sat(),dugo=t-dirnuto>30000;dirnuto=t;if(!Pamti.zvuk)return;
    try{if(!ac){nov();return;}if(t-od>1500&&(star||dugo||ac.state!=='running'||stoji()))nov();else if(ac.state!=='running')nastavi();}catch(e){}}
  ['pointerdown','pointerup','touchend','keydown','click'].forEach(d=>addEventListener(d,probudi,{capture:true,passive:true}));
  ['blur','pagehide','pageshow'].forEach(d=>addEventListener(d,()=>{star=true;}));document.addEventListener('visibilitychange',()=>{star=true;});
  function ton(f,kad,tr,j,do_,vrsta){const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+kad;o.type=vrsta||'triangle';o.frequency.setValueAtTime(f,t);if(do_)o.frequency.exponentialRampToValueAtTime(do_,t+tr);
    g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(j,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+tr);o.connect(g);g.connect(ac.destination);o.start(t);o.stop(t+tr+.02);}
  let sumB=null;
  function sum(kad,tr,j,f1,f2){ // шум кроз филтер: клизање, пљусак, окидач
    if(!sumB||sumB.sampleRate!==ac.sampleRate){sumB=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const d=sumB.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;}
    const s=ac.createBufferSource(),q=ac.createBiquadFilter(),g=ac.createGain(),t=ac.currentTime+kad;s.buffer=sumB;s.loop=true;q.type='bandpass';q.Q.value=1.2;q.frequency.setValueAtTime(f1,t);q.frequency.exponentialRampToValueAtTime(f2,t+tr);
    g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(j,t+.02);g.gain.exponentialRampToValueAtTime(.0001,t+tr);s.connect(q);q.connect(g);g.connect(ac.destination);s.start(t);s.stop(t+tr+.05);}
  const Z={
    bip:()=>{ton(880,0,.09,.07,0,'square');ton(1175,.13,.12,.07,0,'square');},gotovo:()=>{ton(1175,0,.08,.06,0,'square');ton(880,.1,.08,.06,0,'square');ton(1175,.2,.16,.07,0,'square');},
    karta:()=>ton(520,0,.07,.08,660),nazad:()=>ton(520,0,.07,.07,390),korak:()=>{ton(150,0,.05,.09,110);},skok:()=>{ton(260,0,.14,.09,560);},doskok:()=>{ton(120,0,.1,.14,70);},
    klizi:()=>{sum(0,1.5,.12,600,2600);ton(420,0,1.5,.05,1500,'sine');},bup:()=>{ton(140,0,.22,.22,52);sum(0,.12,.12,500,180);ton(988,.16,.3,.04);ton(1319,.24,.3,.03);},pljus:()=>{sum(0,.45,.2,900,320);ton(380,.05,.2,.05,160,'sine');},
    foto:()=>{sum(0,.05,.18,3200,2400);sum(.09,.06,.16,2200,1500);},vrata:()=>{ton(196,0,.3,.05,262,'sawtooth');ton(784,.3,.12,.06);},vezi:()=>{ton(494,0,.06,.07);ton(587,.09,.06,.07);ton(740,.18,.1,.07);},
    uzmi:()=>ton(330,0,.09,.08,440),spusti:()=>ton(240,0,.09,.1,170),pop:()=>{ton(300,0,.09,.14,900);sum(0,.05,.08,1800,900);},mazi:()=>{sum(0,.28,.07,700,1100);},tup:()=>ton(200,0,.07,.13,150),crta:()=>sum(0,.2,.05,2600,1900),
    mnjam:()=>{ton(294,0,.1,.09);ton(392,.12,.1,.09);ton(494,.24,.22,.1);},ha:()=>{[0,.13,.26].forEach((t,i)=>ton(620-i*50,t,.09,.06,480));},
    uspeh:()=>[523,659,784,1047].forEach((f,i)=>ton(f,i*.1,i===3?.5:.2,.11)),lampa:()=>{sum(0,.03,.1,2500,2000);ton(740,.03,.2,.04,988,'sine');},broj:i=>ton(523*Math.pow(2,[0,2,4,5,7,9,11,12][i%8]/12),0,.13,.09),
    kvar:()=>{ton(110,0,.18,.09,90,'sawtooth');ton(98,.22,.26,.09,70,'sawtooth');},kutija:()=>{ton(330,0,.09,.05,350,'sawtooth');ton(294,.1,.09,.05,310,'sawtooth');},sapat:()=>sum(0,.32,.05,1800,2600),ne:()=>{ton(294,0,.14,.06);ton(247,.12,.2,.06);}
  };
  function pusti(ime,x){if(!Pamti.zvuk)return;try{if(!ac)nov();if(ac.state!=='running'){nastavi();if(sat()-od>1500)return;}Z[ime](x);}catch(e){}}
  return pusti;
})();

/* ---------- додир одмах после превлачења ---------- */
// Chrome на телефону прогута додир који стигне у пола секунде после бржег превлачења (мисли да прст зауставља клизање стране).
// Ако за такав додир клик не дође, шаље се одавде; ако ипак закасни, не рачуна се двапут.
(()=>{
  let d=null,vuceno=-1e9,cekam=0,poslato=null;
  addEventListener('pointerdown',e=>{d=e.pointerType==='touch'&&e.isPrimary?{x:e.clientX,y:e.clientY,el:e.target,t:performance.now()}:null;},true);
  addEventListener('pointercancel',()=>{d=null;},true);
  addEventListener('pointerup',e=>{const w=d,sad=performance.now();d=null;if(!w||e.pointerType!=='touch')return;
    if(Math.hypot(e.clientX-w.x,e.clientY-w.y)>=9){vuceno=sad;return;}
    if(sad-vuceno<900&&sad-w.t<500)cekam=setTimeout(()=>{poslato={x:w.x,y:w.y,t:performance.now()};if(w.el.isConnected)w.el.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true,clientX:w.x,clientY:w.y}));},70);},true);
  addEventListener('click',e=>{if(!e.isTrusted)return;clearTimeout(cekam);
    if(poslato&&performance.now()-poslato.t<400&&Math.hypot(e.clientX-poslato.x,e.clientY-poslato.y)<12){e.stopImmediatePropagation();e.preventDefault();}},true);
})();

/* ---------- покрет ---------- */
// Један сат за све покрете. Следећи кадар се тражи и кад неки цртач падне (finally), па грешка не може да укочи игру.
const Film=(()=>{
  const zivi=new Set(),stalni=new Set();let radi=false,pre=0,oznaka=0;const F={brzina:1,osnovna:1,korak:1};
  const STOP=new Error('prekid');
  function kadar(t){
    const dt=Math.min(60,t-pre)*F.brzina*F.osnovna*F.korak;pre=t;
    try{[...zivi].forEach(a=>a(dt));stalni.forEach(f=>f(t));}
    catch(e){if(!F.greska){F.greska=e;console.error(e);}}
    finally{if(zivi.size||stalni.size)requestAnimationFrame(kadar);else radi=false;}
  }
  function pokreni(){if(!radi){radi=true;pre=performance.now();requestAnimationFrame(kadar);}}
  F.LAGANO=k=>k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;F.IZLAZ=k=>1-Math.pow(1-k,3);F.ULAZ=k=>k*k;F.RAVNO=k=>k;F.OPRUGA=k=>1+2.4*Math.pow(k-1,3)+1.4*Math.pow(k-1,2);
  // Упоредни покрет који нико не чека сме да се прекине без поруке о грешци (праве грешке пријављује кадар).
  F.traj=(ms,f,e=F.LAGANO)=>{const P=new Promise((da,ne)=>{const o=oznaka;let t=0;
    const a=dt=>{if(o!==oznaka){zivi.delete(a);ne(STOP);return;}t+=dt;const k=ms>0?Math.min(1,t/ms):1;try{if(f)f(e(k),k);}catch(x){zivi.delete(a);ne(x);throw x;}if(k>=1){zivi.delete(a);da();}};
    zivi.add(a);pokreni();});P.catch(()=>{});return P;};
  F.cekaj=ms=>F.traj(ms,null);
  F.stalno=f=>{stalni.add(f);pokreni();return()=>stalni.delete(f);};
  F.prekini=()=>{oznaka++;F.brzina=F.korak=1;};
  // Покреће радњу, а прекид (излазак из нивоа) није грешка.
  F.radnja=async f=>{try{await f();return true;}catch(e){if(e!==STOP){F.greska=F.greska||e;console.error(e);}return false;}};
  // Помери бројеве у објекту до задатих, уз цртање после сваког корака.
  F.ka=(o,cilj,ms,e,crtaj)=>{const od={};for(const k in cilj)od[k]=o[k];return F.traj(ms,k=>{for(const q in cilj)o[q]=od[q]+(cilj[q]-od[q])*k;crtaj();},e);};
  return F;
})();

const BOJE=['#e47a9a','#c8283c','#e8681a','#f2b400','#2f9644','#2d63c8','#7a3db8'];
function zraci(gde){if(mirno)return;const d=document.createElement('div');d.className='prasak';d.innerHTML=Array.from({length:14},(_,i)=>`<i style="--u:${i*360/14}deg;--b:${BOJE[i%7]};--k:${i%2*60}ms"></i>`).join('');gde.appendChild(d);setTimeout(()=>d.remove(),1700);}

// Покрети који важе у сваком нивоу: ход, скок, руке, трептање.
function Pokret(T,poz){
  const p=T.poza,ka=(c,ms=300,e)=>Film.ka(p,c,ms,e,T.crtaj);
  const m={ka};
  m.mir=(ms=260)=>ka({lx:-24,rx:24,ly:0,ry:0,lr:0,rr:0,lf:-1,rf:1,hlx:-68,hly:-122,hrx:68,hry:-122,gled:0,gledy:0,nagib:0,glava:0,kuk:0,r:0,sx:1,sy:1},ms);
  m.hod=async(x2,{v=.3,korak=62,raskorak=1,gib=1}={})=>{
    const x1=p.x,s=Math.sign(x2-x1)||1,D=Math.abs(x2-x1);if(D<6)return;
    const n=Math.max(1,Math.round(D/korak)),A=korak/2*raskorak;let zad=0;
    await ka({lf:s,rf:s,gled:s,gledy:0,nagib:s*3,lr:0,rr:0},150);
    const y0=p.y;
    await Film.traj(D/v,k=>{
      const put=k*n,env=Math.min(1,Math.min(put,n-put)*2);p.x=x1+(x2-x1)*k;
      const noga=(f,baza)=>{f=((f%1)+1)%1;if(f<.5)return[baza+s*env*(A-2*A*(f/.5)),0,0];const w=(f-.5)/.5;return[baza+s*env*(-A+2*A*w),-20*Math.sin(Math.PI*w)*env,-s*22*Math.sin(Math.PI*2*w)*env];};
      const[a,b,c]=noga(put/2+.25,-9),[d,e,f]=noga(put/2+.75,9);p.lx=a;p.ly=b;p.lr=c;p.rx=d;p.ry=e;p.rr=f;
      const z=Math.sin(put*Math.PI)*env;p.hlx=-58-s*z*20;p.hrx=58-s*z*20;p.hly=p.hry=-122;p.y=y0-Math.abs(Math.cos(put*Math.PI))*4*env*gib;p.glava=z*2.4;
      if(Math.floor(put+.5)>zad){zad=Math.floor(put+.5);m.naKorak?m.naKorak(p.x):Zvuk('korak');}
      T.crtaj();
    },Film.RAVNO);
    p.y=y0;await m.mir(160);
  };
  m.trepni=async()=>{p.kapci=1;T.crtaj();await Film.cekaj(120);p.kapci=0;T.crtaj();};
  m.protresi=async(ms=500,kol=5)=>{const x=p.x;await Film.traj(ms,(k,t)=>{p.x=x+Math.sin(t*Math.PI*8)*kol*(1-t);T.crtaj();},Film.RAVNO);p.x=x;T.crtaj();};
  m.skok=async(x2,h=70,ms=430)=>{const x1=p.x,y0=p.y;Zvuk('skok');await Film.traj(ms,(k,t)=>{p.x=x1+(x2-x1)*t;const q=4*t*(1-t);p.y=y0-h*q;p.senka=1-q*.5;p.kuk=t>.85?(t-.85)*90:0;p.hlx=-78-q*8;p.hrx=78+q*8;p.hly=p.hry=-130-q*50;T.crtaj();},Film.RAVNO);p.y=y0;p.senka=1;Zvuk('doskok');};
  m.slavi=async()=>{await ka({hlx:-84,hly:-262,hrx:84,hry:-262,gled:0,nagib:0},220);for(let i=0;i<2;i++){await ka({kuk:14},90);await ka({kuk:0},110);}};
  return m;
}

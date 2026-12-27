// Заједничко за све нивое: памћење, звук, покрет, албум незгода, завршна табла, прелазак са стране на страну.
// Све што игра памти остаје само у овом прегледачу. Ништа се никуда не шаље.
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const mirno=matchMedia('(prefers-reduced-motion: reduce)').matches;

const Pamti=(()=>{
  const K='hajde-da-se-igramo';
  const p={zvuk:true,album:[],predjeno:{},vece:{},obrnuto:{}};
  try{const s=JSON.parse(localStorage.getItem(K));
    if(s){if(typeof s.zvuk==='boolean')p.zvuk=s.zvuk;if(Array.isArray(s.album))p.album=s.album.filter(x=>typeof x==='string');
      ['predjeno','vece','obrnuto'].forEach(k=>{if(s[k]&&typeof s[k]==='object'&&!Array.isArray(s[k]))p[k]=s[k];});}}catch(e){}
  p.sacuvaj=()=>{try{localStorage.setItem(K,JSON.stringify({zvuk:p.zvuk,album:p.album,predjeno:p.predjeno,vece:p.vece,obrnuto:p.obrnuto}));}catch(e){}};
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

/* ---------- стране ---------- */
const Strane=(()=>{
  const igre={}; // hash -> {otvori(gde), zatvori()}
  let sad=null,odakle='',ovde='';
  const STALNE=['album','robot','obrnuto'];
  function prikazi(){
    Film.prekini();if(sad){try{sad.zatvori&&sad.zatvori();}catch(e){}sad=null;}
    $('kraj').hidden=true;$('velika').hidden=true;
    const h=location.hash.slice(1),ig=igre[h];
    if(h==='album'&&ovde!=='album')odakle=ovde;ovde=ig||STALNE.includes(h)?h:''; // из албума се враћа тамо одакле се дошло
    $('p-pocetak').hidden=!!ig||STALNE.includes(h);$('p-album').hidden=h!=='album';$('p-robot').hidden=h!=='robot'&&h!=='obrnuto';$('p-igra').hidden=!ig;
    document.body.dataset.strana=ig?ig.tema:STALNE.includes(h)?h:'pocetak';
    if(ig){sad=ig;const g=$('p-igra');g.innerHTML='';g.dataset.igra=h;ig.otvori(g);}
    else if(h==='album')Album.crtaj();else if(h==='robot'||h==='obrnuto')Nivoi.crtaj(h==='obrnuto');else Pocetak.crtaj();
    zvukDugmad();scrollTo(0,0);
  }
  function kreni(){addEventListener('hashchange',prikazi);addEventListener('resize',()=>{if(sad&&sad.meri)sad.meri();});prikazi();}
  return{igre,prikazi,kreni,get odakle(){return odakle;}};
})();
const IKONE={nazad:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 5 7.5 12l7 7"/></svg>',x:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>',
  zv:'<svg viewBox="0 0 24 24" aria-hidden="true"><path class="p" d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/><path d="M15.5 9a4.5 4.5 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/></svg>',
  nema:'<svg viewBox="0 0 24 24" aria-hidden="true"><path class="p" d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/><path d="M16 9.5l5 5M21 9.5l-5 5"/></svg>'};
function zvukDugmad(){document.querySelectorAll('.b-zvuk').forEach(b=>{b.innerHTML=Pamti.zvuk?IKONE.zv:IKONE.nema;b.setAttribute('aria-pressed',Pamti.zvuk);b.setAttribute('aria-label','Звук');b.title=Pamti.zvuk?'Искључи звук':'Укључи звук';});}
document.addEventListener('click',e=>{const b=e.target.closest('.b-zvuk');if(b){Pamti.zvuk=!Pamti.zvuk;Pamti.sacuvaj();zvukDugmad();Zvuk('bip');}});
function traka(naslov,desno='',nazad=''){return `<header class="traka"><a class="kr" href="#${nazad}" aria-label="Назад">${IKONE.nazad}</a><h1><span style="--n:${naslov.length}">${esc(naslov)}</span></h1><div class="desno">${desno}<button type="button" class="kr b-zvuk"></button></div></header>`;}

/* ---------- албум незгода ---------- */
const Album=(()=>{
  const sve=[];const RED=RobotSvet.red.map(n=>[n,RobotSvet.nivoi[n].ime]);
  RED.forEach(([n])=>RobotSvet.FOTO[n].forEach(([id,ime])=>sve.push({id,ime,nivo:n})));
  RobotSvet.FOTO.svuda.forEach(([id,ime])=>sve.push({id,ime,nivo:'svuda'}));
  const nadji=id=>sve.find(f=>f.id===id),imam=id=>Pamti.album.includes(id);
  function polaroid(id,kl=''){const f=nadji(id);return `<figure class="polaroid ${kl}">${Slike.foto(id)}<figcaption>${esc(f.ime)}</figcaption></figure>`;}
  function dodaj(id){if(!nadji(id)||imam(id))return false;Pamti.album.push(id);Pamti.sacuvaj();return true;}
  const broj=n=>{const s=sve.filter(f=>!n||f.nivo===n);return[s.filter(f=>imam(f.id)).length,s.length];};
  function crtaj(){
    const[a,b]=broj();let h=traka('Албум незгода','',Strane.odakle)+`<div class="al-telo"><p class="al-uvod">${a?a===b?'Свих '+b+' незгода је у албуму.':'Скупљено '+a+' од '+b+'. Свака нова незгода робота постане фотографија.':'Албум је празан. Кад се роботу нешто догоди, његов апарат то слика.'}</p>`;
    RED.concat([['svuda','Било где']]).forEach(([n,ime])=>{const[x,y]=broj(n);
      h+=`<section><h2>${ime} <small>${x} од ${y}</small></h2><div class="al-red">${sve.filter(f=>f.nivo===n).map(f=>imam(f.id)?`<button type="button" data-foto="${f.id}" aria-label="${esc(f.ime)}">${polaroid(f.id)}</button>`:'<div class="polaroid prazan"><div>?</div><figcaption>&nbsp;</figcaption></div>').join('')}</div></section>`;});
    $('p-album').innerHTML=h+'</div>';
  }
  document.addEventListener('click',e=>{const b=e.target.closest('[data-foto]');if(b){$('velika').innerHTML=`<div>${polaroid(b.dataset.foto)}</div>`;$('velika').hidden=false;Zvuk('foto');}
    else if(e.target.closest('#velika'))$('velika').hidden=true;});
  addEventListener('keydown',e=>{if(e.key==='Escape')$('velika').hidden=true;});
  return{dodaj,imam,broj,polaroid,crtaj,sve,nadji};
})();

/* ---------- завршна табла ---------- */
// Сваки ниво се завршава правом игром без екрана. Правило је у низу BEZ у robot.js.
function zavrsna({naslov,tekst,slika='',nove=[],dalje,bez}){
  const k=$('kraj');
  k.innerHTML=`<div class="kraj-tabla" role="dialog" aria-label="${esc(naslov)}"><button type="button" class="kr zatvori" aria-label="Затвори">${IKONE.x}</button>
    <div class="kraj-gore">${slika?`<div class="kraj-slika">${slika}</div>`:''}<div><h2>${naslov}</h2><p>${tekst}</p>${nove.length?`<div class="kraj-foto">${nove.slice(0,4).map(f=>Album.polaroid(f,'mali')).join('')}</div>`:''}</div></div>
    <div class="bez"><h3>Сад без екрана</h3><p>${bez.pravilo}</p>${bez.poziv?`<p class="poziv">${bez.poziv}</p>`:''}</div>
    <div class="kraj-dugmad"><button type="button" class="dugme" data-kraj="opet">Још једном</button>${dalje?`<a class="dugme glavno" href="#${dalje.kuda}">${dalje.ime}</a>`:'<a class="dugme glavno" href="#">На почетак</a>'}</div></div>`;
  k.hidden=false;zraci(k.querySelector('.kraj-tabla'));
  return new Promise(da=>{k.onclick=e=>{if(e.target.closest('[data-kraj]')||e.target.closest('.zatvori')){k.hidden=true;da(e.target.closest('.zatvori')?'zatvori':'opet');}};});
}

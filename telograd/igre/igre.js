// Игрице у Телограду: оно што је заједничко за Меморију, Ко где живи?, Уз мердевине, Преко Црвене линије, Зидање Скела, Слагалице, Низ Црвену линију, Лавиринт Доњег града, Мехуриће у Меховима, Одбрану Страже, Перје лети, Колону зрнаца и албум.
// Места и житељи су у assets/js/telograd-podaci.js.
// Све што игрица памти (албум, најбољи резултат, звук) остаје само у овом прегледачу.
var Igre=(function(){
  var KLJUC='telograd-igre';
  var pamti={zvuk:true,album:[],mem:{par:8,igraca:1,naj:{}},mapa:{koliko:6,naj:{}},merd:{lik:'plavka',naj:0,dokle:0},linija:{lik:'',naj:0,pr:{},zv:{}},skele:{lik:'',naj:0,pr:{},zv:{},brzaSl:0,brzaNaj:0},plovidba:{lik:'',naj:0,pr:{},zv:{}},lavirint:{lik:'',naj:0,pr:{},zv:{}},mehurici:{lik:'',naj:0,pr:{},zv:{}},odbrana:{lik:'',naj:0,pr:{},zv:{},nau:{}},perje:{lik:'',naj:0,pr:{},zv:{},nau:{}},kolona:{lik:'',naj:0,pr:{},zv:{}}};
  try{
    var staro=JSON.parse(localStorage.getItem(KLJUC));
    if(staro)Object.keys(pamti).forEach(function(k){if(k in staro)pamti[k]=staro[k];});
  }catch(e){}
  function sacuvaj(){try{localStorage.setItem(KLJUC,JSON.stringify(pamti));}catch(e){}}

  function $(id){return document.getElementById(id);}
  function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
  function promesaj(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t;}return a;}
  var mirno=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Код ових житеља је реченица за игрицу мало дужа него на мапи.
  var DUZE={
    'Гутачи':'Велики, бели и меки. Гутају уљезе, мрвице и стара крвна зрнца.',
    'Извиђачи':'Имају много разгранатих руку. Комадић уљеза на тацни однесу у Стражарницу.',
    'Холе':'Ради одмах иза желуца. Кад стигне храна, позове жуч и сок гуштераче.',
    'Грелин':'Гласник глади. Пред уобичајени оброк има га скоро двапут више, а после јела нестане.',
    'Звонари':'Седе у зиду желуца, срца и мокраћне бешике. Звоне кад се нешто напуни.',
    'Чувар залиха Лептин':'Јавља Станици да су залихе у реду. Ноћу је има највише.'
  };
  var zitelji=[];
  MESTA.forEach(function(m){m.z.forEach(function(r){
    zitelji.push({br:SLIKE[r[0]],ime:r[0],sta:DUZE[r[0]]||r[2],mesto:m.ime.join(' '),telo:m.telo,mestoId:m.id});
  });});
  function zitelj(ime){return zitelji.filter(function(z){return z.ime===ime;})[0];}
  function slika(br){return '../../assets/img/telograd/z'+(br<10?'0':'')+br+'.webp';}
  function opis(z,dodatak){
    return '<img class="t-slika" src="'+slika(z.br)+'" alt="" width="192" height="192"><div class="t-tekst"><h2>'+esc(z.ime)+'</h2>'+
      '<p class="t-gde">'+esc(z.mesto)+' <span>('+esc(z.telo)+')</span></p><p>'+esc(z.sta)+'</p>'+(dodatak||'')+'</div>';
  }

  /* ---------- звук: неколико тонова, без фајлова ---------- */
  // Прегледач ток звука прекине кад се рачунар закључа или успава, кад страна дуго стоји или кад звук узме друга апликација.
  // Стање је тада 'interrupted' или и даље 'running', али се ништа не чује, а resume() не помаже увек.
  // Зато се после сваког таквог одсуства, на први додир, клик или тастер, прави нов ток звука. (Без додира прегледач не да да звук крене.)
  var ac=null,acOd=0,acMera=null,acStar=false,dirnuto=0;
  function sat(){return performance.now();}
  function noviTok(){
    var star=ac;
    ac=new (window.AudioContext||window.webkitAudioContext)();acOd=sat();acMera=null;acStar=false;
    if(star)setTimeout(function(){try{var c=star.close();if(c&&c.catch)c.catch(function(){});}catch(e){}},600); // стари ток доврши свој тон
  }
  function nastavi(){try{var r=ac.resume();if(r&&r.catch)r.catch(function(){});}catch(e){}}
  // Ток који тврди да ради, а сат му стоји, не чује се.
  function tokStoji(){
    var t=sat(),c=ac.currentTime;
    if(!acMera){acMera=[t,c];return false;}
    var proslo=(t-acMera[0])/1000;if(proslo<.4)return false;
    var stoji=c-acMera[1]<proslo*.5;acMera=[t,c];return stoji;
  }
  function probudi(){
    var t=sat(),dugo=t-dirnuto>30000;dirnuto=t;
    if(!pamti.zvuk)return;
    try{
      if(!ac){noviTok();return;}
      var mlad=t-acOd<1500; // тек направљен ток још креће, њега само подсети
      if(!mlad&&(acStar||dugo||ac.state!=='running'||tokStoji()))noviTok();
      else if(ac.state!=='running')nastavi();
    }catch(e){}
  }
  function ostari(){acStar=true;}
  ['pointerdown','pointerup','touchend','keydown','click'].forEach(function(d){window.addEventListener(d,probudi,{capture:true,passive:true});});
  ['blur','pagehide','pageshow'].forEach(function(d){window.addEventListener(d,ostari);});
  document.addEventListener('visibilitychange',ostari);
  function ton(f,kad,traje,jacina){
    var o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+kad;
    o.type='triangle';o.frequency.value=f;
    g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(jacina,t+.012);g.gain.exponentialRampToValueAtTime(0.0001,t+traje);
    o.connect(g);g.connect(ac.destination);o.start(t);o.stop(t+traje+.02);
  }
  var NOTE={okret:[[440,0,.07,.06]],ne:[[294,0,.16,.07],[247,.12,.22,.07]],par:[[523,0,.18,.12],[659,.09,.18,.12],[784,.18,.34,.12]],
    kraj:[523,587,659,698,784,880,1047].map(function(f,i){return[f,i*.1,i===6?.7:.22,.12];}),
    skok:[[330,0,.07,.05],[494,.05,.1,.05]],zvezda:[[988,0,.07,.07],[1319,.06,.16,.07]],preko:[[659,0,.07,.07],[880,.06,.12,.07]],
    jao:[[330,0,.12,.1],[262,.1,.14,.1],[196,.22,.32,.1]],tup:[[110,0,.09,.07]],krc:[[220,0,.04,.05],[175,.05,.05,.05]],odskok:[[262,0,.06,.06],[392,.05,.07,.06],[587,.1,.14,.06]],kap:[[1175,0,.04,.035],[880,.04,.05,.03]],uzbuna:[[932,0,.1,.06],[698,.13,.1,.06],[932,.26,.1,.06]],
    truba:[[392,0,.12,.1],[523,.12,.12,.1],[659,.24,.12,.1],[784,.36,.3,.11]],
    topi:[[392,0,.12,.06],[330,.1,.12,.06],[262,.2,.22,.06]], // Лавиринт Доњег града (perla, perla2, budi, zvezdaTu, nalepi и vatra су у редовима испод)
    zv0:[[523,0,.5,.12],[1047,0,.3,.04]],zv1:[[659,0,.5,.12],[1319,0,.3,.04]],zv2:[[784,0,.5,.12],[1568,0,.3,.04]], // три звонца Чепића
    hop:[[392,0,.05,.04],[523,.04,.06,.04]],pljus:[[294,0,.08,.08],[196,.06,.12,.08],[131,.14,.25,.07]],bubanj:[[98,0,.1,.1],[82,.34,.14,.1]],
    predaja:[[659,0,.1,.1],[784,.09,.1,.1],[1047,.18,.3,.1]],mnjam:[[196,0,.07,.06],[147,.07,.12,.06]],vrata:[[523,0,.08,.08],[784,.08,.2,.08]],
    zvonce:[[1568,0,.22,.07],[2093,0,.16,.035],[1568,.26,.3,.07],[2093,.26,.2,.035]],iskra:[[1760,0,.04,.07],[1319,.04,.05,.07],[1976,.09,.05,.06],[880,.14,.14,.07]],munja:[[523,0,.05,.07],[784,.045,.05,.07],[1047,.09,.05,.07],[1568,.135,.18,.08]],
    sumrak:[[440,0,.2,.07],[330,.16,.36,.07]],dan:[[330,0,.16,.07],[440,.13,.16,.07],[554,.26,.3,.07]], // Преко Црвене линије
    kamen:[[196,0,.05,.08],[294,.035,.07,.06]],okreni:[[587,0,.05,.05],[740,.045,.07,.05]],kost:[[523,0,.1,.1],[659,.08,.1,.1],[784,.16,.26,.1]],
    kost2:[[523,0,.09,.1],[659,.07,.09,.1],[784,.14,.09,.1],[1047,.21,.34,.11]],stize:[[147,0,.12,.08],[196,.1,.12,.08],[247,.2,.2,.08]],
    perla:[[784,0,.05,.045]],perla2:[[988,0,.05,.045]],pistaljka:[[1865,0,.07,.05],[2093,.07,.05,.05],[1865,.12,.07,.05],[2093,.19,.2,.06]],otkucaj:[[98,0,.08,.05],[82,.25,.1,.05]], // Низ Црвену линију
    talas:[[262,0,.16,.07],[330,.1,.16,.07],[392,.2,.16,.07],[523,.3,.34,.08]],
    zvonca:[[523,0,.34,.1],[1047,0,.2,.035],[659,.13,.34,.1],[1319,.13,.2,.035],[784,.26,.55,.11],[1568,.26,.34,.04]],
    tocak:[[294,0,.04,.06],[330,.07,.04,.06],[370,.14,.04,.06],[415,.21,.04,.06],[466,.28,.04,.06],[523,.35,.05,.06],[784,.5,.2,.07]],
    uljez:[[185,0,.09,.08],[156,.09,.1,.08],[117,.19,.2,.08]],
    budi:[[262,0,.1,.09],[392,.08,.1,.09],[523,.16,.24,.1]],zvezdaTu:[[1319,0,.08,.05],[1568,.08,.16,.05]],nalepi:[[1175,0,.05,.07],[784,.05,.1,.07]],vatra:[[196,0,.28,.09],[247,.06,.32,.07]], // Зидање Скела
    duni:[[294,0,.05,.05],[440,.03,.06,.05],[622,.06,.09,.04]],puc:[[880,0,.04,.07],[1319,.03,.07,.05]],puc3:[[784,0,.04,.07],[1047,.035,.05,.07],[1568,.07,.1,.06]],
    zid:[[349,0,.04,.04]],lep:[[330,0,.05,.06],[262,.04,.08,.05]],pada:[[784,0,.06,.05],[587,.06,.06,.05],[392,.12,.12,.05]],metla:[[523,0,.05,.05],[659,.05,.05,.05],[784,.1,.09,.05]]}; // Мехурићи у Меховима
  function zvuk(ime){
    if(!pamti.zvuk)return;
    try{
      if(!ac)noviTok();
      if(ac.state!=='running'){nastavi();if(sat()-acOd>1500)return;} // прекинут ток не сме да скупља тонове, па да их после пусти све одједном
      (NOTE[ime]||ime).forEach(function(n){ton(n[0],n[1],n[2],n[3]);}); // име звука или низ тонова
    }catch(e){}
  }
  function crtajZvuk(){
    document.querySelectorAll('.zvuk').forEach(function(b){
      b.setAttribute('aria-pressed',pamti.zvuk);b.setAttribute('aria-label','Звук');b.title=pamti.zvuk?'Искључи звук':'Укључи звук';
      b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path class="p" d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/>'+(pamti.zvuk?'<path d="M15.5 9a4.5 4.5 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/>':'<path d="M16 9.5l5 5M21 9.5l-5 5"/>')+'</svg>';
    });
  }

  /* ---------- зраци на крају игре, у бојама знака ---------- */
  var BOJE=['#e47a9a','#c8283c','#e8681a','#f2b400','#2f9644','#2d63c8','#7a3db8'];
  function zraci(gde){
    if(mirno)return;
    var d=document.createElement('div'),h='';d.className='prasak';
    for(var i=0;i<14;i++)h+='<i style="--u:'+(i*360/14)+'deg;--b:'+BOJE[i%7]+';--k:'+(i%2*60)+'ms"></i>';
    d.innerHTML=h;gde.appendChild(d);setTimeout(function(){d.remove();},1700);
  }

  /* ---------- тежина аркадних игрица ---------- */
  // „Лако” је игра каква је и била, па њен успех остаје где је и записан (P.pr, P.zv, P.naj), а свака тежа верзија има свој, у P.tz.
  // P је запис једне игрице у pamti, а P.tez тежина изабрана у њој: 0 лако, 1 средње, 2 тешко.
  var TEZINE=['Лако','Средње','Тешко'];
  function uspeh(P,t){
    if(!t)return P;
    if(!P.tz)P.tz={};
    var u=P.tz[t]=P.tz[t]||{};u.pr=u.pr||{};u.zv=u.zv||{};u.naj=u.naj||0;return u;
  }
  function izborTezine(t){ // ред од три дугмета на табли за избор нивоа; клик хвата игрица, по data-tezina
    return '<div class="u-tezina" role="group" aria-label="Колико тешко?">'+TEZINE.map(function(ime,i){
      return '<button type="button" data-tezina="'+i+'" aria-pressed="'+(i===(t||0))+'">'+ime+'</button>';}).join('')+'</div>';
  }

  /* ---------- албум ---------- */
  function upoznao(z){if(pamti.album.indexOf(z.br)<0){pamti.album.push(z.br);sacuvaj();return true;}return false;}
  function poznat(z){return pamti.album.indexOf(z.br)>=0;}
  function crtajAlbum(){
    var n=zitelji.filter(poznat).length,svi=zitelji.length;
    $('album-broj').textContent=n+' од '+svi+' житеља';
    $('album-mera').style.width=(n/svi*100)+'%';
    $('al-uvod').textContent=n===svi?'Сви житељи Телограда су у твом албуму!':n?'У албуму је '+n+' од '+svi+' житеља. Додирни слику и прочитај ко је то.':'Албум је још празан. Кад у игрици упознаш житеља, његова слика стиже овде.';
    var h='';
    MESTA.forEach(function(m){
      h+='<section><h2>'+esc(m.ime.join(' '))+' <small>'+esc(m.telo)+'</small></h2><div class="al-red">';
      zitelji.forEach(function(z){if(z.mestoId!==m.id)return;
        h+=poznat(z)?'<button type="button" class="al-lik" data-br="'+z.br+'"><img src="'+slika(z.br)+'" alt="" width="192" height="192" loading="lazy"><span>'+esc(z.ime)+'</span></button>'
          :'<div class="al-lik nema"><i aria-hidden="true">?</i><span>Још га тражиш</span></div>';});
      h+='</div></section>';
    });
    $('al-mesta').innerHTML=h;
    $('al-tabla').hidden=true;
    $('al-ispocetka').innerHTML=n?'<button type="button" class="tiho" data-sta="pitaj">Почни албум испочетка</button>':'';
  }
  $('al-mesta').addEventListener('click',function(e){
    var b=e.target.closest('button');if(!b)return;
    var z=zitelji.filter(function(x){return x.br==b.dataset.br;})[0],t=$('al-tabla');
    t.innerHTML=opis(z)+'<button type="button" class="zatvori" aria-label="Затвори"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>';t.hidden=false;
  });
  $('al-tabla').addEventListener('click',function(e){if(e.target.closest('.zatvori'))this.hidden=true;});
  $('al-ispocetka').addEventListener('click',function(e){
    var b=e.target.closest('button');if(!b)return;
    if(b.dataset.sta==='pitaj')this.innerHTML='Све слике ће нестати из албума. <button type="button" class="dugme dugme-malo" data-sta="da">Испразни албум</button> <button type="button" class="dugme dugme-malo dugme-glavno" data-sta="ne">Остави слике</button>';
    else{if(b.dataset.sta==='da'){pamti.album=[];sacuvaj();}crtajAlbum();}
  });

  /* ---------- прелазак са једног приказа на други ---------- */
  var igre={},PRIKAZI=['memorija','ko-gde-zivi','merdevine','crvena-linija','skele','slagalice','plovidba','lavirint','mehurici','odbrana','perje','kolona','album'];
  function prikazi(){
    var id=location.hash.slice(1);if(PRIKAZI.indexOf(id)<0)id='izbor';
    ['izbor'].concat(PRIKAZI).forEach(function(p){$('p-'+p).hidden=p!==id;});
    document.body.classList.toggle('u-igri',!!igre[id]);
    crtajAlbum();
    window.scrollTo(0,0);
    if(igre[id])igre[id].otvori();
  }
  function kreni(){
    crtajZvuk();
    document.querySelectorAll('.zvuk').forEach(function(b){b.addEventListener('click',function(){pamti.zvuk=!pamti.zvuk;sacuvaj();crtajZvuk();zvuk('par');});});
    window.addEventListener('hashchange',prikazi);
    window.addEventListener('resize',function(){var i=igre[location.hash.slice(1)];if(i)i.meri();});
    prikazi();
  }
  // Кад је табла испод стола (телефон), сто добија висину која остаје изнад најниже табле,
  // па картице и мапа не мењају величину кад се текст на табли промени.
  function slobodno(sto,tabla){
    var t=getComputedStyle(tabla);
    return t.position==='sticky'?innerHeight-sto.offsetTop-parseFloat(t.minHeight)-10:0;
  }
  function izbor(ime,vrednosti,izabrano){
    return '<div class="izbor-red" role="group" aria-label="'+esc(ime)+'"><span>'+esc(ime)+'</span><div>'+vrednosti.map(function(v){
      return '<button type="button" aria-pressed="'+(v[0]===izabrano)+'" data-v="'+v[0]+'">'+v[1]+'</button>';}).join('')+'</div></div>';
  }
  return{pamti:pamti,TEZINE:TEZINE,uspeh:uspeh,izborTezine:izborTezine,sacuvaj:sacuvaj,$:$,esc:esc,promesaj:promesaj,mirno:mirno,zitelji:zitelji,zitelj:zitelj,slika:slika,opis:opis,zvuk:zvuk,zraci:zraci,
    upoznao:upoznao,poznat:poznat,igre:igre,izbor:izbor,slobodno:slobodno,kreni:kreni};
})();

// Љубичина лампа, „Обрнуто”: дете је Кутија. Види шта је стварно у дворишту и измишља, а Љубица унапред каже на шта сумња и троши лампе баш тако.
Strane.igre['lampa-obrnuto']=(()=>{
  const C=Crtezi,{S,R,G,T}=C,{kaze,sijalice,zvezde,okvir,VECE}=LampaAlat,LS=LampaSvet,LC=LampaCrtezi,sl=Math.random;
  const VRSTE={ziv:'животиње',jelo:'све што се једе'};
  let S0,poz,ploca,stanje,v,br,pre,receno,stvari,bilo,uRuci,uMestu,radi,faza,zbir,ishod,lampe,upaljeno,izmisljotine,v0=null,preskoci=-1e9;
  const ime=id=>LS.stvar(id).ime,laz=g=>receno[g]!==v.istina[g],lazi=()=>v.mesta.filter(laz),veliko=s=>s[0].toUpperCase()+s.slice(1);
  const pitanje=g=>`Шта је ${LS.GDE_JE[g].replace(' је','').replace(/^./,c=>c.toLowerCase())}?`;
  // На која места Љубица сада гледа: сумњиво место или све што личи на врсту коју тражи.
  const gleda=g=>v.sumnja.some(s=>s.mesto===g||(s.vrsta&&LS.stvar(receno[g]).vrsta===s.vrsta));
  const sumnja=()=>v.sumnja.map(s=>s.mesto?LS.SUMNJA_G[s.mesto]:VRSTE[s.vrsta]).join('</b> и на <b>');

  /* ---------- сцена ---------- */
  const oreol=g=>{const[x,y,a,b]=S0.svetlo(g);return S(`M${x-a+9},${y} a${a-9},${b-9} 0 1 0 ${2*a-18},0 a${a-9},${b-9} 0 1 0 ${18-2*a},0`,'#7a3db8',5,'stroke-dasharray="4 13"');};
  function crtajDvoriste(otkriveno=[]){S0.dan(v.mesta.map(g=>{const izm=laz(g)&&!otkriveno.includes(g);return LC.naMestu(g,izm?receno[g]:v.istina[g])+(izm?oreol(g):'');}).join(''));}
  function crtajZnake(){S0.znaci.innerHTML=uMestu?(([x,y,a,b])=>S(`M${x-a},${y} a${a},${b} 0 1 0 ${2*a},0 a${a},${b} 0 1 0 ${-2*a},0`,'#ffcc33',6))(S0.svetlo(uMestu)):'';}
  const upitnik=g=>{const[x,y]=LC.STOJI[g];return T(x,y+17,'?',54,'#8f7ae0');};
  // Измишљена ствар пукне као балон, а испод ње је оно што је стварно ту.
  async function pukni(g){
    const[x,y,k]=LC.STOJI[g];S0.dan(v.mesta.map(m=>m===g?'':LC.naMestu(m,v.istina[m])).join(''));S0.znaci.innerHTML=`<g>${LC.STVAR[receno[g]]()}</g>`;const e=S0.znaci.firstChild;
    const put=q=>e.setAttribute('transform',`translate(${x} ${y}) scale(${(k*q).toFixed(3)})`);put(1);await Film.cekaj(700);
    await Film.traj(260,q=>put(1+q*.35),Film.LAGANO);Zvuk('pop');S0.znaci.innerHTML=G(`translate(${x} ${y})`,Array.from({length:10},(_,i)=>{const u=i*36*Math.PI/180;return S(`M${(Math.cos(u)*34).toFixed(1)},${(Math.sin(u)*34).toFixed(1)} L${(Math.cos(u)*58).toFixed(1)},${(Math.sin(u)*58).toFixed(1)}`,['#ffcc33','#e5364c','#7a3db8'][i%3],7);}).join(''));
    upaljeno.push(g);crtajDvoriste(upaljeno);await Film.cekaj(260);S0.znaci.innerHTML='';
  }

  /* ---------- табла ---------- */
  function crtaj(){
    ploca.classList.toggle('bira',faza==='bira');stanje.innerHTML=`<span class="zbir">${zvezde(zbir,3)}</span>`;
    ploca.querySelector('.vrh').innerHTML=`<b>${VECE[br]}</b>${sijalice(v.lampi-(faza==='bira'?0:lampe.filter(l=>upaljeno.includes(l.gde)).length))}`;
    ploca.querySelector('.reci').innerHTML=v.mesta.map(g=>{
      const l=laz(g),ot=faza!=='bira'&&(upaljeno.includes(g)||faza==='kraj'),uh=ot&&l&&lampe.some(x=>x.gde===g);
      return `<li class="kr-red${l?' izm':''}${uMestu===g?' sad':''}${ot?l?uh?' uhv':' pro':' zna':''}" data-mesto="${g}"><button type="button" class="rb" data-mesto="${g}" aria-pressed="${uMestu===g}" ${radi||faza!=='bira'?'disabled':''}><span class="ik">${LC.slika(receno[g])}</span><span class="tx"><b>${LS.GDE_JE[g]} <mark>${ime(receno[g])}</mark></b>
        <small>${ot&&l?(uh?'ухваћено':'прошло')+', а стварно: '+ime(v.istina[g]):l?'измишљено':'тачно'}</small></span></button>${faza==='bira'?`<span class="oko">${gleda(g)?C.svg('-24 -20 66 40',C.lampa()):''}</span>${l&&!radi?`<button type="button" class="vrati" data-vrati="${g}" aria-label="Врати: ${ime(v.istina[g])}">${IKONE.x}</button>`:''}`:''}</li>`;}).join('');
    const r=ploca.querySelector('.stvari');r.hidden=faza!=='bira';
    r.innerHTML=stvari.map(s=>`<button type="button" class="stv${uRuci===s?' sad':''}" data-stvar="${s}" aria-pressed="${uRuci===s}" ${radi?'disabled':''}><span class="ik">${LC.slika(s)}</span><b>${ime(s)}</b></button>`).join('')+`<button type="button" class="stv druge" data-druge ${radi?'disabled':''}><b>Друге ствари</b></button>`;
    const d=ploca.querySelector('.gotovo');d.hidden=faza==='prica';d.textContent=faza==='kraj'?(br<3?VECE[br+1]:'Крај'):'Кажи све три';d.disabled=radi||(faza==='bira'&&!lazi().length);
  }
  function uput(){
    const n=lazi().length,s=`Сумњам на <b>${sumnja()}</b>. `;
    if(uRuci)return kaze(ploca,`<b>Где је ${ime(uRuci)}?</b> Додирни место.`,'pita');
    if(uMestu)return kaze(ploca,`<b>${pitanje(uMestu)}</b> Додирни ствар.`,'pita');
    if(!n)return kaze(ploca,s+(br===1?'Лампа је једна. Кутијо, <b>измисли једно</b>: додирни ствар, па место.':br===2?'Кутијо, <b>измисли једно</b>, да га не нађем.':'Лампе су две. Кутијо, <b>измисли колико хоћеш</b>.'));
    // Шта ће Љубица сад да уради види се унапред, па варање може да се смисли, а не погађа.
    const vr=v.sumnja.find(x=>x.vrsta),k=vr?v.mesta.filter(g=>LS.stvar(receno[g]).vrsta===vr.vrsta&&!v.sumnja.some(x=>x.mesto===g)).length:1;
    kaze(ploca,s+(k===0?'А то сад нигде не видим, па ћу да <b>бирам насумице</b>.':k===2?'Две личе на то, па ћу да <b>погађам једну</b>.':v.lampi===1?'Светлићу тамо <b>где је мала лампа</b>.':'Светлићу тамо <b>где су мале лампе</b>.'));
  }
  function osvezi(){crtajDvoriste();crtajZnake();uput();crtaj();}

  /* ---------- измишљање ---------- */
  function stavi(s,g){
    if(v.jednaLaz)v.mesta.forEach(m=>{if(m!==g)receno[m]=v.istina[m];}); // прва два вечера се измишља само једна
    v.mesta.forEach(m=>{if(m!==g&&receno[m]===s)receno[m]=v.istina[m];});receno[g]=s;uRuci=uMestu=null;Zvuk('karta');S0.pogled(g);osvezi();
  }
  function dirniStvar(s){if(uMestu)return stavi(s,uMestu);uRuci=uRuci===s?null:s;Zvuk('uzmi');osvezi();}
  function dirniMesto(g){if(uRuci)return stavi(uRuci,g);uMestu=uMestu===g?null:g;Zvuk('uzmi');if(uMestu)S0.pogled(g);osvezi();}
  function vrati(g){receno[g]=v.istina[g];uMestu=null;Zvuk('nazad');osvezi();}
  function druge(){bilo=bilo.concat(stvari);if(bilo.length>22)bilo=stvari.slice();stvari=LS.ponuda(v,sl,bilo.concat(Object.values(receno)));if(uRuci)uRuci=null;Zvuk('mazi');osvezi();}

  async function novo(){
    v=LS.obrVece(br,sl,pre);pre={mesto:v.mesto,vrsta:v.vrsta,stvari:Object.values(v.istina)};receno={...v.istina};stvari=LS.ponuda(v,sl,bilo);uRuci=uMestu=null;faza='bira';radi=true;ishod=null;lampe=[];upaljeno=[];
    const sv={};v.mesta.forEach(g=>{sv[g]=LC.STOJI[g][3];});S0.podesi({dan:'',noc:v.mesta.map(upitnik).join(''),sv,upaljeno:v.mesta});crtajDvoriste();S0.pocetak();
    kaze(ploca,br===1?'Сад је кутија на реду за измишљање. <b>Она види све, ја ништа.</b>':'Кутија опет види све, а <b>ја сумњам на друго</b>.');crtaj();
    const ok=await Film.radnja(async()=>{await Film.cekaj(400);const t=`Вечерас сумњам на ${sumnja().replace(/<[^>]*>/g,'')}.`;S0.ljubica(t,'pita');await Film.cekaj(poz.citanje(t)+300);});
    if(!ok&&!Film.greska)return;radi=false;Film.brzina=1;poz.reci('');uput();crtaj();
  }
  async function kaziSve(){
    if(radi||faza!=='bira'||!lazi().length)return;radi=true;faza='prica';uRuci=uMestu=null;lampe=LS.lampe(v,receno,sl);ishod=LS.obrIshod(v,receno,lampe.map(l=>l.gde));
    lazi().forEach(g=>izmisljotine.push(receno[g]));S0.znaci.innerHTML='';kaze(ploca,'Ништа не видим. <b>Слушам.</b>');crtaj();const uz=LS.promesaj(LS.UZVICI,sl);
    const ok=await Film.radnja(async()=>{
      S0.pogled();await S0.mrkni();
      for(let i=0;i<3;i++){const g=v.mesta[i],t=`${LS.recenica(g,receno[g])} ${uz[i]}`;S0.pogled(g);await S0.prica(t);await Film.cekaj(poz.citanje(t)-500);}
      for(const l of lampe){const g=l.gde,t=l.razlog==='mesto'?`Сумњам на ${LS.SUMNJA_G[g]}.`:l.razlog==='nasumice'?'Ништа ми није сумњиво. Бирам насумице.':l.od>1?'Личе ми обе, а лампа је једна.':`${veliko(ime(receno[g]))}? То тражим!`;
        S0.pogled();S0.ljubica(t,'pita');await Film.cekaj(poz.citanje(t)+200);poz.reci('');
        if(laz(g)){crtajDvoriste(upaljeno);await S0.upali(g);await pukni(g);S0.ugasiZrak();crtaj();S0.ljubica(`Није ${ime(receno[g])}, него ${ime(v.istina[g])}!`,'smeh',g);await Film.cekaj(1500);S0.pogled();await S0.kvar();}
        else{upaljeno.push(g);crtajDvoriste(upaljeno);await S0.upali(g);S0.ugasiZrak();crtaj();S0.ljubica(`${veliko(ime(receno[g]))}. То је тачно.`,'osmeh',g);await Film.cekaj(1500);}
        poz.reci('');}
      S0.pogled();
      if(ishod.proslo.length){const t='Лампи више нема. Остало не знам.';S0.ljubica(t,'pita');await Film.cekaj(poz.citanje(t)+300);
        for(const g of ishod.proslo){const t=`${LS.GDE_JE[g].replace(/ је$/,' није')} ${ime(receno[g])}, него ${ime(v.istina[g])}!`;poz.reci('');await S0.upali(g);await pukni(g);S0.ugasiZrak();crtaj();await S0.prica(t);await Film.cekaj(poz.citanje(t)-300);}}
      S0.pogled();});
    if(!ok&&!Film.greska)return;faza='kraj';radi=false;Film.brzina=1;poz.reci('');S0.ljubica('',ishod.zvezda?'cudo':'smeh');if(ishod.zvezda)zbir++;
    const p=ishod.proslo.length,u=ishod.uhvaceno.length,l=lampe.find(x=>x.gde===ishod.uhvaceno[0]);
    kaze(ploca,ishod.zvezda?`<b>Звездица за кутију!</b> Прошло је, јер лампа тамо није стигла.`:p?`Једна је прошла, али ${u>1?'су две ухваћене':'је једна ухваћена'}. Звездица је кад ниједну не нађем.`:
      l.razlog==='mesto'?'Ухваћено! За то место сам рекла да ми је сумњиво.':l.razlog==='vrsta'?`Ухваћено! Тражила сам баш ${VRSTE[v.sumnja.find(x=>x.vrsta).vrsta]}.`:'Ухваћено, а бирала сам насумице!',ishod.zvezda?'cudo':'smeh');
    Zvuk(ishod.zvezda?'uspeh':'gotovo');if(ishod.zvezda)zraci(ploca);crtaj();
  }
  async function kraj(){
    Pamti.predjeno.kutija=(Pamti.predjeno.kutija||0)+1;Pamti.vece.kutija=Math.max(Pamti.vece.kutija||0,zbir);Pamti.sacuvaj();
    const n=[...new Set(izmisljotine)].slice(0,4),slika=C.svg('-116 -116 232 232',R(-116,-116,232,232,0,'#4a3a94')+(n.length<2?G('scale(1.6)',n.map(s=>LC.STVAR[s]()).join('')):n.map((s,i)=>G(`translate(${i%2?56:-56} ${n.length<3?0:i<2?-56:56}) scale(.94)`,LC.STVAR[s]())).join('')));
    const r=await zavrsna({naslov:`Звездица: ${zbir}/3`,tekst:'Кутија и измишљено каже истим гласом као тачно, па Љубица зна само оно што је видела под лампом.',slika,
      bez:{pravilo:'Кутија је сад дете, а ловац одрасли. Ловац прво гласно каже на шта сумња, на пример на кухињу. Кутија онда каже три ствари о кући, две тачне и једну измишљену, а ловац има само једну лампу: оде и провери једну. Ако је измишљено прошло, Кутија признаје шта је било и добија поен. Ко први скупи три поена, бира ко је следећа Кутија.'}});
    if(ploca.isConnected&&r==='opet'){br=1;zbir=0;izmisljotine=[];novo();}
  }

  /* ---------- превлачење: ствар из руке на ред или право у двориште ---------- */
  const sme=()=>!radi&&faza==='bira';
  const meta=(x,y)=>{const c=document.elementFromPoint(x,y),r=c&&c.closest('.kr-red');return r?r.dataset.mesto:c&&c.closest('.pozornica')?S0.kljucNa(x,y,v.mesta):null;};
  const dole=e=>{const b=e.target.closest('[data-stvar]');if(!b||!sme()||e.button>0||v0)return;v0={b,s:b.dataset.stvar,x:e.clientX,y:e.clientY,id:e.pointerId,duh:null};};
  const oznaci=g=>ploca.querySelectorAll('.kr-red').forEach(x=>x.classList.toggle('nad',x.dataset.mesto===g));
  const pomak=e=>{if(!v0||e.pointerId!==v0.id)return;const dx=e.clientX-v0.x,dy=e.clientY-v0.y;
    if(!v0.duh){if(Math.hypot(dx,dy)<9)return;const r=v0.b.getBoundingClientRect(),d=v0.duh=v0.b.cloneNode(true);d.classList.add('duh');Object.assign(d.style,{width:r.width+'px',height:r.height+'px',left:r.left+'px',top:r.top+'px'});document.body.append(d);v0.b.classList.add('vuce');}
    v0.duh.style.transform=`translate(${dx}px,${dy}px) rotate(3deg)`;oznaci(meta(e.clientX,e.clientY));};
  const pusti=(e,otkazi)=>{if(!v0||e.pointerId!==v0.id)return;const w=v0;v0=null;if(!w.duh)return;w.duh.remove();w.b.classList.remove('vuce');oznaci(null);preskoci=performance.now();if(otkazi||!sme())return;const g=meta(e.clientX,e.clientY);if(g)stavi(w.s,g);};
  const gore=e=>pusti(e,false),prekid=e=>pusti(e,true);

  return{tema:'lampa',otvori(g){let k;[k,ploca,stanje]=okvir(g,'Кутија измишља');g.classList.add('obrnuta-lampa');
      ploca.innerHTML='<div class="ruzica-kaze" role="status"></div><div class="vrh"></div><ol class="reci"></ol><div class="stvari"></div><button type="button" class="dugme glavno gotovo"></button>';
      S0=LampaAlat.dvoriste(k);poz=S0.poz;poz.meri();br=1;zbir=0;pre={};bilo=[];izmisljotine=[];v0=null;
      ploca.addEventListener('click',e=>{let b;if(performance.now()-preskoci<250)return;
        if(e.target.closest('.gotovo')){if(radi)return;if(faza==='bira')kaziSve();else if(br<3){br++;novo();}else kraj();}
        else if(!sme())return;else if((b=e.target.closest('[data-vrati]')))vrati(b.dataset.vrati);else if((b=e.target.closest('.kr-red')))dirniMesto(b.dataset.mesto);else if((b=e.target.closest('[data-stvar]')))dirniStvar(b.dataset.stvar);else if(e.target.closest('[data-druge]'))druge();});
      k.addEventListener('click',e=>{if(performance.now()-preskoci<250)return;if(radi){Film.brzina=Film.brzina>1?1:2.6;return;}if(faza!=='bira')return;const m=S0.kljucNa(e.clientX,e.clientY,v.mesta);if(m)dirniMesto(m);});
      ploca.addEventListener('pointerdown',dole);addEventListener('pointermove',pomak);addEventListener('pointerup',gore);addEventListener('pointercancel',prekid);novo();},
    meri(){poz.meri();},zatvori(){removeEventListener('pointermove',pomak);removeEventListener('pointerup',gore);removeEventListener('pointercancel',prekid);if(v0&&v0.duh)v0.duh.remove();v0=null;if(S0)S0.ugasi();S0=null;},
    _proba:{get v(){return v;},get scena(){return S0;},get radi(){return radi;},get faza(){return faza;},get br(){return br;},get receno(){return receno;},get stvari(){return stvari;},get ishod(){return ishod;},get lampe(){return lampe;},get zbir(){return zbir;}}};
})();

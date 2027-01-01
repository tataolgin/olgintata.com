// „Ухвати дугу”: табла, миш, тастатура, звук и ток нивоа. Правила су у svet.js, цртежи у crtezi.js.
(()=>{
  const $=(s)=>document.querySelector(s);
  const C=Crtezi,M=20,POLJE=100; // ивица табле и величина поља у јединицама цртежа
  const sx=(x)=>M+x*POLJE+POLJE/2;
  const BROJ=Svet.NIVOI.length;
  let idx=0,nivo=null,stanje=[],ugao=[],potezi=0,gotovo=false,rez=null,sijali=new Set(),sat=null,satKraj=null;

  /* ---------- памћење (само звездице и звук; игра ради и без њега) ---------- */
  const KLJUC='uhvati-dugu';
  const Pamti={zv:{},zvuk:true,nivo:0};
  try{const p=JSON.parse(localStorage.getItem(KLJUC)||'null');if(p&&typeof p==='object'){if(p.zv&&typeof p.zv==='object')Pamti.zv=p.zv;if(p.zvuk===false)Pamti.zvuk=false;if(Number.isInteger(p.nivo)&&p.nivo>=0&&p.nivo<Svet.NIVOI.length)Pamti.nivo=p.nivo;}}catch(e){}
  const sacuvaj=()=>{try{localStorage.setItem(KLJUC,JSON.stringify(Pamti));}catch(e){}};

  /* ---------- звук ---------- */
  const Zvuk=(()=>{
    let ctx=null,poslT=-1,poslZid=0;
    function kontekst(){
      const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return null;
      const sad=performance.now();
      // После закључавања рачунара контекст уме да остане „укључен” а нем: време му стоји. Тада правимо нови.
      if(ctx){
        if(ctx.state==='closed')ctx=null;
        else if(ctx.state==='running'&&poslZid&&sad-poslZid>1500&&ctx.currentTime===poslT){try{ctx.close();}catch(e){}ctx=null;}
      }
      if(!ctx){try{ctx=new AC();}catch(e){return null;}}
      if(ctx.state!=='running'){try{const p=ctx.resume();if(p&&p.catch)p.catch(()=>{});}catch(e){}}
      poslT=ctx.currentTime;poslZid=sad;
      return ctx;
    }
    function ton(f,kad,traje,vrsta,jacina,f2){
      if(!Pamti.zvuk)return;const c=kontekst();if(!c)return;
      try{
        const t=c.currentTime+kad,o=c.createOscillator(),g=c.createGain();
        o.type=vrsta||'sine';o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+traje);
        g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(jacina||.14,t+.012);g.gain.exponentialRampToValueAtTime(0.0001,t+traje);
        o.connect(g);g.connect(c.destination);o.start(t);o.stop(t+traje+.03);
      }catch(e){}
    }
    const NOTA={crvena:523.25,narandzasta:587.33,zuta:659.25,zelena:698.46,plava:783.99,ljubicasta:880,bela:1046.5};
    return{
      probudi:kontekst,
      klik(){ton(560,0,.07,'triangle',.12,380);},
      dete(boja,kad=0){ton(NOTA[boja],kad,.5,'sine',.16);ton(NOTA[boja]*2,kad,.3,'sine',.05);},
      sviZajedno(kad=0){[523.25,659.25,783.99,1046.5].forEach(f=>ton(f,kad,.7,'sine',.07));},
      tudja(){ton(233,0,.18,'sine',.1,196);},
      kraj(){[523.25,659.25,783.99,1046.5].forEach((f,i)=>{ton(f,i*.11,.4,'triangle',.13);});}
    };
  })();

  /* ---------- цртање табле ---------- */
  function nacrtajTablu(){
    const W=nivo.s*POLJE+2*M,H=nivo.v*POLJE+2*M;
    let polja='',ploce='',delovi='';
    for(let y=0;y<nivo.v;y++)for(let x=0;x<nivo.s;x++)polja+=`<rect x="${M+x*POLJE+4}" y="${M+y*POLJE+4}" width="92" height="92" rx="14" fill="#43328a"/>`;
    nivo.delovi.forEach((d,i)=>{
      const t=`translate(${sx(d.x)} ${sx(d.y)})`;
      if(d.t==='ogledalo'&&d.okretno){
        ploce+=C.G(t,C.ploca);
        delovi+=`<g class="okretno" data-i="${i}" tabindex="0" role="button" aria-label="Огледало, ${d.y+1}. ред, ${d.x+1}. колона. Притисни да га окренеш." transform="${t}">`+
          `<rect x="-50" y="-50" width="100" height="100" fill="#fff" fill-opacity="0"/>`+
          `<circle class="prsten" r="48.5" fill="none" stroke="#fff" stroke-width="5" stroke-dasharray="8 6"/>`+
          `<g class="okret" style="transform:rotate(${ugao[i]}deg)">${C.ogledalo(true)}</g></g>`;
      }
      else if(d.t==='ogledalo')delovi+=C.G(t+` rotate(${d.o==='/'?-45:45})`,C.ogledalo(false));
      else if(d.t==='izvor')delovi+=C.G(t,C.izvor(d.smer));
      else if(d.t==='staklo')delovi+=C.G(t,C.staklo(d.boja));
      else if(d.t==='prizma')delovi+=C.G(t,C.prizma(d.smer,d.boje));
      else if(d.t==='zid')delovi+=C.G(t,C.zid);
      else if(d.t==='dete')delovi+=`<g transform="${t}"><g class="dete" data-ime="${d.ime}"></g></g>`;
    });
    $('#tabla').innerHTML=`<svg xmlns="${C.NS}" id="scena" viewBox="0 0 ${W} ${H}" stroke-linejoin="round" stroke-linecap="round" role="group" aria-label="Табла: ${nivo.ime}">`+
      `<rect x="2" y="2" width="${W-4}" height="${H-4}" rx="26" fill="#33246e" stroke="${C.L}" stroke-width="4"/>`+
      `<g>${polja}</g><g>${ploce}</g><g id="zraci"></g><g id="delovi">${delovi}</g></svg>`;
  }

  function osvezi(tiho){
    rez=Svet.zraci(nivo,stanje);
    // Делови у истом правцу и боји цртају се као једна линија, да се сјај не дуплира на саставима.
    const linije=[];
    rez.seg.forEach(s=>{const p=linije[linije.length-1];
      if(p&&p.boja===s.boja&&p.x2===s.x1&&p.y2===s.y1&&Math.sign(p.x2-p.x1)===Math.sign(s.x2-s.x1)&&Math.sign(p.y2-p.y1)===Math.sign(s.y2-s.y1)){p.x2=s.x2;p.y2=s.y2;}
      else linije.push({x1:s.x1,y1:s.y1,x2:s.x2,y2:s.y2,boja:s.boja});});
    const zr=$('#zraci');zr.innerHTML=linije.map(s=>C.zrak(sx(s.x1),sx(s.y1),sx(s.x2),sx(s.y2),s.boja)).join('');
    zr.classList.remove('novo');if(!tiho){void zr.getBoundingClientRect();zr.classList.add('novo');}
    let novi=0,spisak='';const mnogo=rez.deca.length>=4; // кад је деце много, у списку су само главе и имена
    rez.deca.forEach(d=>{
      const info=Svet.DECA[d.ime],st=d.sija?'sija':d.tudja?'tudja':'ceka',g=document.querySelector(`.dete[data-ime="${d.ime}"]`);
      if(g.dataset.st!==st){
        g.innerHTML=C.dete(d.ime,info.boja,st);g.dataset.st=st;g.classList.remove('novo');
        if(st==='sija'&&!tiho){void g.getBoundingClientRect();g.classList.add('novo');}
      }
      if(d.sija&&!sijali.has(d.ime)){if(!tiho){if(d.svi)Zvuk.sviZajedno(novi*.12+.15);else Zvuk.dete(info.boja,novi*.12);}novi++;}
      const tekst=d.sija?`${info.ime} сија!`:d.svi?`${info.ime} чека да сви засијају`:d.tudja?`${info.ime}: ово није ${Svet.BOJE[info.boja].zrak} зрак`:`${info.ime} чека ${Svet.BOJE[info.boja].zrak} зрак`;
      spisak+=`<span class="cip${d.sija?' sija':d.tudja?' tudja':''}" title="${tekst}">${C.glavica(d.ime,d.sija?'smeh':d.tudja?'pita':'osmeh')}<span class="tacka" style="background:${C.ZRAK[info.boja]}"></span><span class="ime">${tekst}</span><span class="kratko" aria-hidden="true">${info.ime}</span></span>`;
    });
    if(!tiho&&!novi&&rez.deca.some(d=>d.tudja&&!d.sija))Zvuk.tudja();
    sijali=new Set(rez.deca.filter(d=>d.sija).map(d=>d.ime));
    $('#spisak').innerHTML=spisak;$('#spisak').className='spisak'+(mnogo?' mnogo':rez.deca.length===3?' troje':'');
    $('#potezi').textContent='Потеза: '+potezi;
    if(rez.reseno&&!gotovo){gotovo=true;clearTimeout(satKraj);satKraj=setTimeout(prikaziKraj,tiho?0:1000);}
  }

  /* ---------- ток нивоа ---------- */
  function ucitaj(n,snimak){
    clearTimeout(sat);clearTimeout(satKraj);
    idx=Math.max(0,Math.min(Svet.NIVOI.length-1,n|0));nivo=Svet.NIVOI[idx];
    stanje=Svet.pocetno(nivo);potezi=0;gotovo=false;sijali=new Set();
    // Снимак враћа игру тамо где је стала (кад се страна сама освежи).
    if(snimak&&Array.isArray(snimak.s)&&snimak.s.length===stanje.length&&snimak.s.every((v,i)=>stanje[i]===null?v===null:(v==='/'||v==='\\'))){stanje=snimak.s.slice();potezi=snimak.p|0;}
    ugao=stanje.map(o=>o==='/'?-45:o==='\\'?45:0);
    $('#kraj').hidden=true;$('#izbor').hidden=true;$('#strana').inert=false;
    $('#uputstvo').innerHTML=`<span class="ime-nivoa">${idx+1}. ${nivo.ime}.</span> ${nivo.uputstvo}`;
    $('#otvori-izbor').textContent=`Ниво ${idx+1}/${BROJ}`;$('#otvori-izbor').setAttribute('aria-label',`Ниво ${idx+1} од ${BROJ}: ${nivo.ime}. Отвори избор нивоа.`);
    $('#preth').disabled=idx===0;$('#sled').disabled=idx===BROJ-1;
    if(Pamti.nivo!==idx){Pamti.nivo=idx;sacuvaj();}
    nacrtajTablu();osvezi(true);
    if(document.body.classList.contains('tastatura'))fokusPrvi();
    else if(document.activeElement&&document.activeElement.blur)document.activeElement.blur();
  }
  function okreni(i){
    if(gotovo||!nivo.delovi[i]||!nivo.delovi[i].okretno)return;
    stanje[i]=Svet.okreni(stanje[i]);ugao[i]+=90;potezi++;
    const g=document.querySelector(`.okretno[data-i="${i}"] .okret`);if(g)g.style.transform=`rotate(${ugao[i]}deg)`;
    Zvuk.klik();$('#potezi').textContent='Потеза: '+potezi;
    clearTimeout(sat);sat=setTimeout(()=>osvezi(false),150); // зрак се помери кад се огледало окрене
  }
  function prikaziKraj(){
    const z=Svet.zvezde(nivo,potezi),imena=rez.deca.map(d=>Svet.DECA[d.ime].ime),posl=idx===BROJ-1,sled=Svet.NIVOI[idx+1];
    if(!(Pamti.zv[nivo.id]>=z)){Pamti.zv[nivo.id]=z;sacuvaj();}
    $('#kraj-deca').innerHTML=rez.deca.map(d=>C.glavica(d.ime,'smeh')).join('');$('#kraj-deca').classList.toggle('mnogo',imena.length>=5);
    $('#kraj-naslov').textContent=posl?'Ухваћена је цела дуга!':'Браво!';
    $('#kraj-ko').textContent=imena.length===1?`${imena[0]} сија!`:imena.length>=5?'Сви сијају!':`${imena.slice(0,-1).join(', ')} и ${imena[imena.length-1]} сијају!`;
    $('#kraj-zvezde').innerHTML=[1,2,3].map(i=>C.zvezda(i<=z)).join('');
    $('#kraj-zvezde').setAttribute('aria-label',`Звездице: ${z} од 3. Потеза: ${potezi}.`);
    $('#kraj-pouka').textContent=nivo.pouka;
    const krajDela=posl||sled.deo!==nivo.deo;
    $('#kraj-jos').hidden=!krajDela;
    $('#kraj-jos').textContent=posl?`То су сва ${BROJ} нивоа.`:krajDela?`Готов је ${nivo.deo+1}. део, „${Svet.DELOVI_IGRE[nivo.deo]}”. Следи „${Svet.DELOVI_IGRE[sled.deo]}”.`:'';
    $('#dalje').textContent=posl?'Избор нивоа':'Следећи ниво';
    $('#kraj').hidden=false;$('#strana').inert=true;
    Zvuk.kraj();$('#dalje').focus();
  }

  /* ---------- избор нивоа ---------- */
  function otvoriIzbor(){
    let h='',zbir=0;
    Svet.DELOVI_IGRE.forEach((ime,d)=>{
      h+=`<section><h3>${d+1}. ${ime}</h3><div class="izbor-red">`;
      Svet.NIVOI.forEach((v,i)=>{if(v.deo!==d)return;const z=Pamti.zv[v.id]|0;zbir+=z;
        h+=`<button type="button" data-n="${i}" ${i===idx?'aria-current="true"':''} aria-label="Ниво ${i+1}: ${v.ime}${z?', звездица: '+z:''}"><span class="br">${i+1}</span><span class="zv">${[1,2,3].map(k=>C.zvezda(k<=z)).join('')}</span></button>`;});
      h+='</div></section>';});
    $('#izbor-lista').innerHTML=h;$('#izbor-zbir').textContent=`Звездице: ${zbir} од ${BROJ*3}`;
    $('#kraj').hidden=true;$('#izbor').hidden=false;$('#strana').inert=true;
    const b=$('#izbor-lista').querySelector('[aria-current]');if(b)b.focus();
  }
  function zatvoriIzbor(){$('#izbor').hidden=true;$('#strana').inert=false;if(document.body.classList.contains('tastatura'))fokusPrvi();}
  $('#otvori-izbor').addEventListener('click',otvoriIzbor);
  $('#izbor-zatvori').addEventListener('click',zatvoriIzbor);
  $('#izbor').addEventListener('click',(e)=>{if(e.target===$('#izbor'))zatvoriIzbor();});
  $('#izbor-lista').addEventListener('click',(e)=>{const b=e.target.closest('button');if(b)ucitaj(+b.dataset.n);});
  $('#preth').addEventListener('click',()=>{if(idx>0)ucitaj(idx-1);});
  $('#sled').addEventListener('click',()=>{if(idx<BROJ-1)ucitaj(idx+1);});

  /* ---------- тастатура ---------- */
  const okretni=()=>[...document.querySelectorAll('.okretno')];
  const mesto=(g)=>nivo.delovi[+g.dataset.i];
  function fokusPrvi(){
    const sve=okretni().sort((a,b)=>mesto(a).y-mesto(b).y||mesto(a).x-mesto(b).x);
    if(sve[0])sve[0].focus({preventScroll:true});
  }
  function pomeri(smer){
    const sad=document.activeElement&&document.activeElement.closest?document.activeElement.closest('.okretno'):null;
    if(!sad){fokusPrvi();return;}
    const a=mesto(sad),[dx,dy]=Svet.SMER[smer];let naj=null,najR=1e9;
    okretni().forEach(g=>{
      if(g===sad)return;const b=mesto(g),uz=(b.x-a.x)*dx+(b.y-a.y)*dy,popreko=Math.abs((b.x-a.x)*dy)+Math.abs((b.y-a.y)*dx);
      if(uz<=0)return;const r=uz+popreko*2;if(r<najR){najR=r;naj=g;}
    });
    if(naj)naj.focus({preventScroll:true});
  }
  document.addEventListener('keydown',(e)=>{
    if(e.altKey||e.ctrlKey||e.metaKey)return;
    const k=e.key,smer={ArrowRight:'d',ArrowLeft:'l',ArrowUp:'g',ArrowDown:'n'}[k];
    if(!$('#izbor').hidden){ // у избору нивоа стрелице шетају по мрежи, Esc затвара
      if(k==='Escape'){e.preventDefault();zatvoriIzbor();return;}
      if(smer){e.preventDefault();const sva=[...$('#izbor-lista').querySelectorAll('button')],i=sva.indexOf(document.activeElement);
        if(i<0){sva[idx].focus();return;}
        const j=i+{d:1,l:-1,g:-6,n:6}[smer];if(j>=0&&j<sva.length)sva[j].focus();else if(smer==='n')$('#izbor-zatvori').focus();}
      return;
    }
    if(!$('#kraj').hidden){ // на завршној табли стрелице бирају дугме
      if(smer==='d'||smer==='l'){e.preventDefault();(document.activeElement===$('#dalje')?$('#jos'):$('#dalje')).focus();}
      return;
    }
    if(smer){e.preventDefault();document.body.classList.add('tastatura');pomeri(smer);return;}
    if(k===' '||k==='Enter'||k==='Spacebar'){
      const a=document.activeElement;
      if(a&&a.closest&&a.closest('button,a'))return; // дугме и веза раде сами
      e.preventDefault();if(e.repeat)return;
      document.body.classList.add('tastatura');
      const g=a&&a.closest?a.closest('.okretno'):null;
      if(g)okreni(+g.dataset.i);else fokusPrvi();
    }
  });
  document.addEventListener('pointerdown',()=>{document.body.classList.remove('tastatura');Zvuk.probudi();},true);

  /* ---------- миш и додир ---------- */
  $('#tabla').addEventListener('click',(e)=>{const g=e.target.closest&&e.target.closest('.okretno');if(g)okreni(+g.dataset.i);});
  $('#ispocetka').addEventListener('click',()=>ucitaj(idx));
  $('#jos').addEventListener('click',()=>ucitaj(idx));
  $('#dalje').addEventListener('click',()=>{if(idx===BROJ-1)otvoriIzbor();else ucitaj(idx+1);});
  function dugmeZvuk(){$('#zvuk').textContent=Pamti.zvuk?'Звук: да':'Звук: не';$('#zvuk').setAttribute('aria-pressed',Pamti.zvuk?'true':'false');}
  $('#zvuk').addEventListener('click',()=>{Pamti.zvuk=!Pamti.zvuk;sacuvaj();dugmeZvuk();if(Pamti.zvuk)Zvuk.klik();});
  dugmeZvuk();

  /* ---------- почетак ---------- */
  ucitaj(Pamti.nivo); // наставља тамо где се стало
  // за провере ботом, само на локалној адреси
  if(/^(localhost|127\.)/.test(location.hostname))window.__proba={get stanje(){return{idx,stanje:stanje.slice(),potezi,gotovo,reseno:!!(rez&&rez.reseno)};},ucitaj,otvoriIzbor};
})();

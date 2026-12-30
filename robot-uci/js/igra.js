// Ток игре „Робот учи”: полица, примери, Роботово правило, па проба на вратима.
// Правила су у svet.js, нивои у nivoi.js, цртежи у crtezi.js и slike.js. Овде је само оно што се види и кликће.
(()=>{
  const S=UciSvet,C=Crtezi;
  const ODECA={noge:['carape','patike'],vezane:'svaka'};
  let N=null,izabrano=[],skriveno=[],stanje='uci',receno='',staroPravilo='',brojac=0,neuspeha=0,otkriveno=false,izborOtvoren=false;
  let ucitelj=null; // Робот поред полице: {T,M}
  const broj=()=>S.NIVOI.indexOf(N);
  const primeri=()=>S.primeri(N,izabrano); // Робот верује налепници, и кад она није тачна
  const kljucPravila=p=>p?Object.keys(p).sort().map(o=>o+':'+p[o]).join(','):'';
  const Nv=()=>S.saPovezom(N,skriveno); // ниво како га Робот види са повезом
  const KATANAC='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7.5 11V8a4.5 4.5 0 0 1 9 0v3" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/><rect x="4.5" y="10.5" width="15" height="11" rx="2.5" fill="#ffd34d" stroke="currentColor" stroke-width="2.2"/></svg>';
  const kaze=da=>N.lazne.length?`Налепница каже: ${da?'долази':'не долази'}`:da?'Долази':'Не долази'; // опис налепнице за читач екрана
  const krije=()=>N.cuti&&!otkriveno; // Ћутљиви Робот не говори правило док га Ружица не открије
  const svgEl=(vb,x='')=>{const s=document.createElementNS(C.NS,'svg');s.setAttribute('viewBox',vb);s.setAttribute('stroke-linejoin','round');s.setAttribute('stroke-linecap','round');s.setAttribute('aria-hidden','true');if(x)s.setAttribute('preserveAspectRatio',x);return s;};
  const sloj=(svg,h='')=>{const g=document.createElementNS(C.NS,'g');g.innerHTML=h;svg.append(g);return g;};
  function robot(){const T=C.Tata();T.obuci(ODECA);T.d.aparat.style.display='none';return T;}
  const zv3=z=>`<span class="zv3">${[0,1,2].map(j=>Slike.zvezda(j<z)).join('')}</span>`;

  /* ---------- горња трака и избор нивоа ---------- */
  function crtajNivoe(){
    const zbir=S.NIVOI.reduce((a,n)=>a+(Pamti.zvezde[n.id]|0),0);
    $('nivoi-dugme').innerHTML=`<span>Ниво ${broj()+1} од ${S.NIVOI.length}</span><small>${Slike.zvezda(true)}${zbir}</small>`;
    $('nivoi-dugme').setAttribute('aria-label',`Ниво ${broj()+1} од ${S.NIVOI.length}, ${N.ime}. Скупљено звездица: ${zbir}. Отвори избор нивоа.`);
    $('izbor-lista').innerHTML=S.DELOVI.map((ime,d)=>!S.NIVOI.some(n=>n.deo===d)?'':`<section><h3>${d+1}. ${esc(ime)}</h3><div class="izbor-red">${S.NIVOI.map((n,i)=>{if(n.deo!==d)return'';const z=Pamti.zvezde[n.id]|0;
      return `<button type="button" data-nivo="${i}" aria-current="${n===N}" aria-label="Ниво ${i+1}: ${esc(n.ime)}${z?`, ${z} од 3 звездице`:''}" title="${esc(n.ime)}">${i+1}${zv3(z)}</button>`;}).join('')}</div></section>`).join('');
  }
  function otvoriIzbor(){
    if(stanje==='kraj')return;izborOtvoren=true;crtajNivoe();$('izbor').hidden=false;
    const b=$('izbor-lista').querySelector('[aria-current=true]')||$('izbor-lista').querySelector('button');if(b)b.focus();
  }
  function zatvoriIzbor(vrati){
    if(!izborOtvoren)return;izborOtvoren=false;$('izbor').hidden=true;
    if(vrati)$('nivoi-dugme').focus();
  }
  function zvukDugme(){const b=$('zvuk');b.textContent=Pamti.zvuk?'Звук: да':'Звук: не';b.setAttribute('aria-pressed',Pamti.zvuk);}

  /* ---------- учење ---------- */
  function otvori(i,stari=[],povezi=[]){
    Film.prekini();N=S.NIVOI[i]||S.NIVOI[0];stanje='uci';receno='';staroPravilo='';neuspeha=0;otkriveno=false;
    // примери које је Роботу већ неко дао увек су код њега, испред осталих
    izabrano=N.zadati.concat(stari.filter((x,j)=>Number.isInteger(x)&&x>=0&&x<N.polica.length&&stari.indexOf(x)===j&&!N.zadati.includes(x))).slice(0,N.mesta);
    skriveno=(Array.isArray(povezi)?povezi:[]).filter((o,j)=>N.red.includes(o)&&povezi.indexOf(o)===j).slice(0,N.povez);
    zatvoriIzbor(false);$('kraj').hidden=true;$('proba').hidden=true;$('sto').hidden=false;$('pomoc').hidden=false;
    if(Pamti.nivo!==N.id){Pamti.nivo=N.id;Pamti.sacuvaj();}
    crtajNivoe();
    $('pozivnica').innerHTML=`${Slike.koverta()}<span>Позивница: на журку долазе ${N.osim?`сви осим <b>${esc(S.recimaOsim(N.cilj))}</b>`:`само <b>${esc(S.recima(N.cilj))}</b>`}.</span><span class="ime">${esc(N.ime)}</span>`;
    $('lice').innerHTML=C.svg('-60 -66 120 142',C.poprsje('ruzica','osmeh'));
    $('uvod').textContent=N.uvod;
    crtajRed();
    $('karte').innerHTML=N.polica.map((c,j)=>{const da=S.nalepnica(N,j),zad=N.zadati.includes(j);
      return `<button type="button" class="karta${zad?' zadata':''}" data-i="${j}" aria-pressed="false" aria-label="${esc(S.opis(c))}. ${kaze(da)}.${zad?' Већ је код Робота и ту остаје.':''}">${Slike.kartica(c)}<span class="nal">${Slike.nalepnica(da)}</span><span class="kod">${zad?'већ код Робота':'код Робота'}</span></button>`;}).join('');
    // Ружица и Робот поред полице
    const svg=svgEl('0 0 400 300','xMidYMax meet');$('likovi').innerHTML='';$('likovi').append(svg);
    sloj(svg,C.E(200,286,190,13,'#7a3db8',0,'opacity=".25"')+C.G('translate(96 160) scale(.68)',C.dete('ruzica','osmeh','uzTelo')));
    const T=robot(),g=sloj(svg);g.setAttribute('transform','translate(286 290) scale(.68)');g.append(T.g);T.stani({gled:-1});
    ucitelj={T,M:Pokret(T)};
    osvezi(true);uklopi();
  }
  // Ред изнад примера: како Робот гледа. У нивоима са повезом свака ствар је дугме које је искључује.
  function crtajRed(){
    const r=$('red');r.classList.toggle('cipovi',!!N.povez);
    if(!N.povez){r.textContent=N.nacin==='sve'?'Темељни Робот памти све што је примерима исто.':`${N.cuti?'Ћутљиви Робот':'Робот'} гледа редом: ${S.redRecima(N)}.`;return;}
    r.innerHTML=`<span>${N.nacin==='sve'?'Памти:':'Гледа редом:'}</span>`+N.red.map(o=>{const s=skriveno.includes(o);
      return `<button type="button" class="cip" data-osobina="${o}" aria-pressed="${s}" aria-label="${S.IME[o]}: Робот ${s?'не гледа, има повез. Кликни да опет гледа':'гледа. Кликни да му ставиш повез'}.">${S.IME[o]}</button>`;}).join('');
  }
  function povez(o){
    if(stanje!=='uci'||izborOtvoren||!N.povez||!N.red.includes(o))return;
    const k=skriveno.indexOf(o);
    if(k>=0){skriveno.splice(k,1);Zvuk('nazad');}
    else{
      if(skriveno.length>=N.povez){
        if(N.povez===1)skriveno=[]; // један повез се само премешта
        else{$('uvod').textContent='Робот сме да носи највише два повеза. Прво скини један.';Zvuk('ne');return;}}
      skriveno.push(o);Zvuk('karta');}
    crtajRed();osvezi();
    const b=document.querySelector(`#red .cip[data-osobina="${o}"]`);if(b)b.focus();
  }
  // Шта пише у облачићу. Ћутљиви Робот каже само да ли му се правило променило.
  function oblacic(m,tiho){
    const k=kljucPravila(m.pravilo);let pre=m.pre,tekst=m.tekst;
    if(m.pravilo&&krije()){pre='';tekst=tiho||!staroPravilo?'Смислио сам правило. Али га не говорим!':k!==staroPravilo?'Сад имам друго правило. Не говорим које!':'Правило ми је остало исто.';}
    else if(m.pravilo&&N.cuti)pre='Добро, рећи ћу.';
    staroPravilo=k;return{pre,tekst};
  }
  function osvezi(tiho){
    document.querySelectorAll('#karte .karta').forEach(b=>b.setAttribute('aria-pressed',izabrano.includes(+b.dataset.i)));
    $('primeri-naslov').textContent=`Примери за Робота: ${izabrano.length} од ${N.mesta}`;
    $('mesta').innerHTML=izabrano.map(i=>{const c=N.polica[i],da=S.nalepnica(N,i);
      return N.zadati.includes(i)?`<button type="button" class="mala zadata" data-i="${i}" aria-label="Овај пример је већ код Робота и ту остаје: ${esc(S.opis(c))}. ${kaze(da)}.">${Slike.kartica(c)}<span class="nal">${Slike.nalepnica(da)}</span><span class="kat">${KATANAC}</span></button>`
        :`<button type="button" class="mala" data-i="${i}" aria-label="Врати на полицу: ${esc(S.opis(c))}. ${kaze(da)}.">${Slike.kartica(c)}<span class="nal">${Slike.nalepnica(da)}</span></button>`;}).join('')+
      `<span class="prazno">${Slike.prazna()}</span>`.repeat(N.mesta-izabrano.length);
    const m=S.misli(primeri(),Nv()),o=$('oblak'),pre=staroPravilo,r=oblacic(m,tiho),novo=kljucPravila(m.pravilo)!==pre||r.tekst!==receno;
    o.innerHTML=(r.pre?`<small>${esc(r.pre)}</small>`:'')+`<b>${esc(r.tekst)}</b>`;o.classList.toggle('dugo',r.tekst.length>56);
    $('vrata').disabled=!m.pravilo;
    if(m.stanje==='zbunjen'&&!tiho)$('uvod').textContent=N.lazne.length?'Робот се збунио, јер се примери не слажу. Нека налепница није тачна: упореди примере са позивницом.':'Робот се збунио: са тим повезом не види шта је примерима исто. Скини му повез.';
    if(novo&&!tiho){o.classList.remove('novo');void o.offsetWidth;o.classList.add('novo');if(m.pravilo){Zvuk('bip');aha();}}
    receno=r.tekst;
  }
  // Робот дигне руку кад смисли ново правило.
  function aha(){if(!ucitelj||stanje!=='uci')return;const{M}=ucitelj,moj=++brojac;
    Film.radnja(async()=>{await M.ka({hrx:62,hry:-300,glava:-5},150);await Film.cekaj(430);if(moj===brojac)await M.ka({hrx:68,hry:-122,glava:0},220);});}
  function izaberi(i){
    if(stanje!=='uci'||izborOtvoren||!N.polica[i])return;
    const k=izabrano.indexOf(i);
    if(N.zadati.includes(i)){$('uvod').textContent='Тај пример је Роботу дао неко пре тебе, па остаје код Робота. Додај му нове примере са полице.';Zvuk('ne');return;}
    if(k>=0){izabrano.splice(k,1);Zvuk('nazad');}
    else if(izabrano.length>=N.mesta){
      $('uvod').textContent=`Робот памти највише ${N.mesta} примера. Кликни на неки пример да га вратиш на полицу.`;
      const p=$('karte');p.classList.remove('puno');void p.offsetWidth;p.classList.add('puno');Zvuk('ne');return;}
    else{izabrano.push(i);Zvuk('karta');}
    osvezi();
  }
  // Шта Ружица каже после неуспеха на вратима: шта је Робот запамтио и какав пример му фали.
  function savet(p){
    const laz=izabrano.filter(i=>N.lazne.includes(i)); // пример са погрешном налепницом квари свако учење
    if(laz.length)return neuspeha>=2?`Погледај поново ${S.opis(N.polica[laz[0]]).replace(': ',' (')}). Да ли му је налепница тачна?`:'Робот је научио из погрешне налепнице. Упореди сваки свој пример са позивницом.';
    const pokriven=skriveno.find(o=>o in N.cilj);
    if(pokriven)return`Робот не гледа ${S.KOGA[pokriven]}, а то пише на позивници. Скини му тај повез.`;
    if(krije())return`Робот не каже правило. Погледај све које је ${N.osim?'вратио':'пустио'}: шта им је исто? То је запамтио.`;
    // „такви” су они које правило описује: гости, а у нивоима „сви осим” они који не долазе
    const visak=N.red.filter(o=>o in p&&N.cilj[o]!==p[o]),drugaciji=o=>N.polica.some((c,i)=>!izabrano.includes(i)&&!N.lazne.includes(i)&&S.odgovara(N.cilj,c)&&c[o]!==p[o]);
    const misli=`${N.cuti?'Робот ми је шапнуо правило:':'Робот мисли да'} ${S.pravilo(N,p)}.`;
    // оно што је исто свим гостима на полици пример не може да избрише; ту помаже само повез
    const zalepljeno=N.povez?visak.find(o=>!N.polica.some(c=>S.odgovara(N.cilj,c)&&c[o]!==p[o])):null;
    if(zalepljeno)return`${N.nacin==='sve'?'Темељни Робот је запамтио и оно што је исто свим гостима на полици.':misli+' Такви су сви гости на полици, па примери ту не помажу.'} Реци му да не гледа ${S.KOGA[zalepljeno]}: кликни на ту реч изнад примера.`;
    if(N.nacin==='sve'){const o=visak.find(drugaciji)||visak[0];
      return `Темељни Робот је запамтио све што је твојим примерима исто. ${izabrano.length>=N.mesta?'Врати неки пример, па покажи':'Покажи му'} госта који се разликује ${S.PO[o]}.`;}
    if(visak.length){const o=visak[0];
      if(N.osim)return drugaciji(o)?`${misli} Покажи му чудовиште које не долази, а није такво.`:`${misli} Покажи му ${S.jedno({[o]:p[o]})} које долази.`;
      return drugaciji(o)?`${misli} Покажи му госта који није такав.`:`${misli} Покажи му ${S.jedno({[o]:p[o]})} које не долази.`;}
    return `${N.cuti?misli+' То је':'Робот је запамтио'} само део правила. Покажи му ${S.jedno(p)} које ${N.osim?'':'не '}долази.`;
  }
  // Кад све стаје на један екран, картице на полици добију највећу величину која стаје у свој простор.
  function uklopi(){
    const k=$('karte');if(!N||!k)return;const n=N.polica.length;
    const staje=typeof matchMedia==='function'&&matchMedia('(min-width:820px) and (min-height:540px)').matches;
    let kol,kw='';
    if(!staje)kol=n>8&&k.clientWidth>=440?5:4;
    else{const m=raspored(k.clientWidth,k.clientHeight-5,n);kol=m.kol;kw=m.w+'px';}
    if(k.style.getPropertyValue('--kol')!==String(kol))k.style.setProperty('--kol',kol);
    if(k.style.getPropertyValue('--kw')!==kw){if(kw)k.style.setProperty('--kw',kw);else k.style.removeProperty('--kw');}
    const l=$('likovi');if(l)l.style.visibility=staje&&l.clientHeight>0&&l.clientHeight<48?'hidden':''; // у сасвим ниском прозору ликови би били тачкице
  }
  // Највећа картица (ширина) кад n картица треба да стане у W пута H, са размаком 8.
  function raspored(W,H,n){
    const R=8,A=272/190;let naj={kol:Math.min(4,n),w:0};
    for(let c=2;c<=n;c++){const r=Math.ceil(n/c),w=Math.floor(Math.min((W-R*(c-1))/c,((H-R*(r-1))/r-4)/A));if(w>naj.w)naj={kol:c,w};}
    naj.w=Math.max(56,Math.min(naj.w,200));return naj;
  }

  /* ---------- врата ---------- */
  async function otvoriVrata(){
    const m=S.misli(primeri(),Nv());if(stanje!=='uci'||izborOtvoren||!m.pravilo)return;
    stanje='proba';Film.prekini();
    const v=S.vrata(N,m.pravilo),SC=Slike.SCENA,Y=SC.pod,K=.7;
    $('sto').hidden=true;$('pomoc').hidden=true;$('proba').hidden=false;
    $('proba-pravilo').innerHTML=krije()?'Робот ћути.<b>Гледај кога пушта, а кога враћа.</b>':`Робот мисли:<b>${esc(m.tekst)}</b>`;
    $('gosti').innerHTML='';$('proba-tekst').textContent='Испод сваког госта пише шта је Робот одлучио. Зелен знак значи да је погодио, а црвен да је погрешио.';
    $('jos-primera').hidden=true;const brze=$('brze');brze.hidden=false;brze.textContent='Брже';brze.focus();
    const svg=svgEl(`0 0 ${SC.w} ${SC.h}`,'xMidYMid meet');$('scena').innerHTML='';$('scena').append(svg);
    sloj(svg,Slike.soba());
    const rG=sloj(svg),gG=sloj(svg),tG=sloj(svg),pG=sloj(svg),oR=sloj(svg),oT=sloj(svg);
    const ruz=(izraz,ruke='uzTelo')=>{rG.innerHTML=C.G('translate(64 239) scale(.72)',C.dete('ruzica',izraz,ruke));};
    const T=robot(),M=Pokret(T),X0=410/K,Y0=Y/K;tG.setAttribute('transform',`scale(${K})`);tG.append(T.g);T.stani({x:X0,y:Y0,gled:-1});
    const mesto=(x,y,s,vid=1)=>{gG.setAttribute('transform',`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s.toFixed(3)})`);gG.setAttribute('opacity',vid.toFixed(2));};
    const kazeRobot=t=>{oT.innerHTML=t?Slike.oblak(T.poza.x*K-14,104,t,{desno:474}):'';};
    const kazeRuzica=t=>{oR.innerHTML=t?Slike.oblak(84,188,t,{najvise:16,desno:292}):'';};
    const citanje=t=>700+t.length*46;
    ruz('osmeh');Zvuk('vrata');

    async function gost(x){
      const u=x.uljez,jeRobot=u&&u.id==='robot',jeRuzica=u&&u.id==='ruzica',lik=jeRobot||jeRuzica,s=.78;
      if(!lik){
        gG.innerHTML=u?Slike.stvar(u.id):Slike.cud(x.c);mesto(-120,Y,s);
        await Film.traj(560,(k,t)=>mesto(-120+370*k,Y-Math.abs(Math.sin(t*Math.PI*3))*10,s),Film.IZLAZ);Zvuk('doskok');
      }
      // Робот одлучи по свом правилу.
      const kaze=u?u.kaze:x.pusta?'Уђи!':'Ти не!';
      kazeRobot(kaze);Zvuk(x.pusta?'bip':'kutija');
      await M.ka(x.pusta?{hrx:112,hry:-214,gled:lik?0:-1}:{hlx:-104,hly:-232},170);
      await Film.cekaj(320);
      // Ружица зна позивницу.
      pG.innerHTML=Slike.pecat(jeRobot?330:jeRuzica?150:312,jeRobot?150:jeRuzica?262:166,x.tacno);
      let rec='';
      if(x.tacno){ruz('smeh');Zvuk('karta');}
      else{rec=jeRuzica?'Ја нисам чудовиште!':jeRobot?'Роботе, врати се!':u?'То није чудовиште!':x.pusta?'Не! То чудовиште не долази.':'Чекај! Оно долази.';
        ruz('cudo',jeRuzica?'uzTelo':'uvis');kazeRuzica(rec);Zvuk('ne');}
      upisi(x);
      await Film.cekaj(x.tacno?650:Math.max(citanje(kaze),citanje(rec)));
      kazeRobot('');kazeRuzica('');pG.innerHTML='';
      // Гост уђе или оде.
      if(jeRobot){await M.mir(120);await M.hod(SC.vrataX/K,{v:.5});await Film.traj(260,k=>tG.setAttribute('opacity',(1-k).toFixed(2)));Zvuk('ha');await Film.cekaj(500);
        T.stani({x:X0,y:Y0,gled:-1});await Film.traj(220,k=>tG.setAttribute('opacity',k.toFixed(2)));}
      else if(!jeRuzica){
        if(x.pusta)await Film.traj(460,k=>mesto(250+(SC.vrataX-250)*k,Y-28*k,s*(1-.3*k),k<.75?1:1-(k-.75)*4),Film.ULAZ);
        else await Film.traj(460,(k,t)=>mesto(250-370*k,Y-Math.abs(Math.sin(t*Math.PI*3))*8,s),Film.ULAZ);
        gG.innerHTML='';
      }
      ruz('osmeh');await M.mir(140);T.poza.gled=-1;T.crtaj();
    }
    function upisi(x){
      const li=document.createElement('li');if(!x.tacno)li.className='gr';
      const ko=x.uljez?x.uljez.ime:S.opis(x.c);
      li.innerHTML=`${x.uljez?Slike.sitno(x.uljez.id):Slike.kartica(x.c)}<span class="zn">${Slike.nalepnica(x.tacno)}</span><b class="od" aria-hidden="true">${x.pusta?'улази':'не улази'}</b><span class="sakriveno">${esc(ko)}: Робот ${x.pusta?'пушта':'враћа'}, ${x.tacno?'тачно':'грешка'}.</span>`;
      $('gosti').append(li);
    }
    Film.brzina=mirno?4:1;
    const dosao=await Film.radnja(async()=>{await Film.cekaj(350);for(const x of v.red)await gost(x);});
    if(!dosao||stanje!=='proba')return; // ниво је у међувремену промењен
    Film.brzina=1;brze.hidden=true;
    if(v.uspeh){
      $('proba-tekst').textContent=N.cuti?`Робот није погрешио ниједном. Његово правило је било право: ${S.pravilo(N,m.pravilo)}.`:'Робот није погрешио ниједном. Научио је правило са позивнице!';
      kazeRobot('Знам правило!');Zvuk('uspeh');
      await Film.radnja(async()=>{await M.slavi();await Film.cekaj(500);});
      if(stanje==='proba')kraj();
    }else{
      const n=v.usli+v.ostali,u=v.red.find(x=>x.uljez);
      neuspeha++;if(N.cuti&&neuspeha>=2)otkriveno=true;
      $('proba-tekst').textContent=`Робот је погрешио ${n===1?'једном':n+' пута'}.${u?' '+u.uljez.posle:''} Његово правило није оно са позивнице.`;
      Zvuk('ha');const b=$('jos-primera');b.hidden=false;if(!izborOtvoren)b.focus();
    }
  }
  function nazad(){
    if(stanje!=='proba')return;
    const m=S.misli(primeri(),Nv());Film.prekini();stanje='uci';
    $('proba').hidden=true;$('sto').hidden=false;$('pomoc').hidden=false;
    if(m.pravilo&&!S.isto(m.pravilo,N.cilj))$('uvod').textContent=savet(m.pravilo);
    if(ucitelj)ucitelj.T.stani({gled:-1});
    osvezi(true);uklopi();
    const b=document.querySelector('#karte .karta');if(b&&!izborOtvoren)b.focus();
  }

  /* ---------- крај нивоа ---------- */
  function kraj(){
    const n=izabrano.length,z=S.zvezde(N,n),zadnji=broj()===S.NIVOI.length-1;
    stanje='kraj';zatvoriIzbor(false);
    if(z>(Pamti.zvezde[N.id]|0)){Pamti.zvezde[N.id]=z;Pamti.sacuvaj();}
    crtajNivoe();
    $('kraj-slika').innerHTML=C.svg('-60 -66 120 142',C.poprsje('ruzica','smeh'));
    $('kraj-naslov').textContent=zadnji?'Све журке су успеле!':z===3?'Браво!':'Успело је!';
    $('kraj-zvezde').innerHTML=[0,1,2].map(j=>Slike.zvezda(j<z)).join('');$('kraj-zvezde').setAttribute('aria-label',`${z} од 3 звездице`);
    $('kraj-broj').textContent=`Робот је научио правило из ${n} примера.`+(z===3?' Са мање не може.':` Може и из ${N.par}.`);
    $('kraj-pouka').textContent=N.pouka;$('kraj-bez').textContent=N.bez;
    $('dalje').textContent=zadnji?'Избор нивоа':'Следећи ниво';
    $('kraj').hidden=false;zraci($('kraj').querySelector('.kraj-tabla'));$('dalje').focus();
  }

  /* ---------- миш, додир, тастатура ---------- */
  document.addEventListener('click',e=>{
    const t=e.target.closest('button');
    if(!t){if(e.target.id==='izbor')zatvoriIzbor(true);return;} // клик поред табле затвара избор
    if(t.dataset.nivo!==undefined){otvori(+t.dataset.nivo);Zvuk('karta');const b=document.querySelector('#karte .karta');if(b)b.focus();return;}
    if(t.classList.contains('cip')){povez(t.dataset.osobina);return;}
    if(t.classList.contains('karta')){izaberi(+t.dataset.i);return;}
    if(t.classList.contains('mala')){const i=+t.dataset.i;izaberi(i);const b=document.querySelector(`#karte .karta[data-i="${i}"]`);if(b)b.focus();return;}
    switch(t.id){
      case'nivoi-dugme':otvoriIzbor();break;
      case'izbor-zatvori':zatvoriIzbor(true);break;
      case'vrata':otvoriVrata();break;
      case'brze':Film.brzina=Film.brzina>1.5&&!mirno?1:5;t.textContent=Film.brzina>1.5?'Спорије':'Брже';break;
      case'jos-primera':nazad();break;
      case'ispocetka':otvori(broj());Zvuk('nazad');break;
      case'zvuk':Pamti.zvuk=!Pamti.zvuk;Pamti.sacuvaj();zvukDugme();Zvuk('bip');break;
      case'jos':otvori(broj());break;
      case'dalje':if(broj()===S.NIVOI.length-1){otvori(broj());otvoriIzbor();}else otvori(broj()+1);break;
    }
  });
  // Tab остаје међу дугмадима отворене табле.
  function uTabli(e,dugmad){const k=dugmad.indexOf(document.activeElement);e.preventDefault();dugmad[(k+(e.shiftKey?dugmad.length-1:1)+dugmad.length)%dugmad.length].focus();}
  document.addEventListener('keydown',e=>{
    if(e.altKey||e.ctrlKey||e.metaKey)return;
    if(izborOtvoren){
      const d=[...$('izbor').querySelectorAll('button')],i=d.indexOf(document.activeElement),nivoa=d.length-1;
      if(e.key==='Escape')zatvoriIzbor(true);
      else if(e.key==='Tab')uTabli(e,d);
      else if(i>=0&&i<nivoa&&['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End'].includes(e.key)){
        const j={ArrowLeft:i-1,ArrowRight:i+1,ArrowUp:i-6,ArrowDown:i+6,Home:0,End:nivoa-1}[e.key];e.preventDefault();if(d[j]&&j<nivoa)d[j].focus();}
      return;}
    if(stanje==='kraj'){
      if(e.key==='Escape')otvori(broj(),izabrano,skriveno);
      else if(e.key==='Tab')uTabli(e,[$('jos'),$('dalje')]);
      return;}
    if(stanje==='proba'){if(e.key==='Escape'&&!$('jos-primera').hidden)nazad();return;}
    const karta=e.target.closest&&e.target.closest('#karte .karta');
    if(e.key==='Enter'&&(karta||e.target===document.body||!e.target.closest('button'))){ // Enter отвара врата и кад је фокус на картици
      e.preventDefault();if(!$('vrata').disabled)otvoriVrata();return;}
    if(karta&&['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End'].includes(e.key)){
      const sve=[...document.querySelectorAll('#karte .karta')],i=sve.indexOf(karta),vrh=sve[0].offsetTop,kol=sve.filter(b=>b.offsetTop===vrh).length||sve.length;
      const j={ArrowLeft:i-1,ArrowRight:i+1,ArrowUp:i-kol,ArrowDown:i+kol,Home:0,End:sve.length-1}[e.key];
      e.preventDefault();if(sve[j])sve[j].focus();return;}
    if(!karta&&(e.key==='ArrowDown'||e.key==='ArrowRight')&&(e.target===document.body)){const b=document.querySelector('#karte .karta');if(b){e.preventDefault();b.focus();}}
  });
  addEventListener('resize',uklopi);
  if('ResizeObserver'in window)new ResizeObserver(uklopi).observe($('karte'));
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(uklopi).catch(()=>{});

  /* ---------- почетак ---------- */
  // Наставља се од нивоа који је последњи отворен.
  zvukDugme();otvori(Math.max(0,S.NIVOI.findIndex(n=>n.id===Pamti.nivo)));
  // За проверу ботом, само на локалној адреси.
  if(/^(localhost|127\.0\.0\.1|)$/.test(location.hostname))window.__proba={raspored,otvori:i=>otvori(i),savet:p=>savet(p),stanje:()=>({nivo:N.id,izabrano:izabrano.slice(),skriveno:skriveno.slice(),stanje,izbor:izborOtvoren,otkriveno})};
})();

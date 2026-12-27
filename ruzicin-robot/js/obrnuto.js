// „Обрнуто”: робот изведе тајно упутство без речи, а дете погађа шта је писало. По три круга у сваком нивоу.
(()=>{
  const{RUZICA,okvir,nosDugme,slikanje,tabla,TABLA,izvedi,pocni,brzaNaDodir}=RobotAlat,O=RobotSvet.obrnuto;
  const RECI=['','једну','две','три','четири','пет'];
  const kartica=n=>`${RECI[n]} картиц${n===1?'у':n<5?'е':'а'}`,recenica=n=>`${RECI[n]} реченице`;
  // „Сад без екрана” за обрнуте нивое: увек неко изводи тајно упутство, а неко погађа шта је писало.
  const BEZ={
    patike:{pravilo:'Један у себи прочита тајно упутство од три реченице, на пример „Обуј патике, обуј чарапе, изађи”, и изведе га без речи. Други гледа, па редом каже шта је писало. Кад погоди, мењате се.',poziv:'Чарапе преко патика стварно вреди видети.'},
    limunada:{pravilo:'Напишите на папириће: „Узми чашу”, „Сипај воду”, „Исцеди лимун”, „Додај шећер”. Један извуче два, никоме их не покаже и изведе их празних руку. Други погађа шта је писало и којим редом.',poziv:'На крају направите праву лимунаду.'},
    hleb:{pravilo:'Један празних руку глуми како се прави хлеб са намазом, али један корак прескочи. Други каже који корак фали и где треба да стоји. Ко погоди, следећи глуми.',poziv:'Награда је прави хлеб са намазом.'},
    zmurke:{pravilo:'Ко тражи, пре игре напише тајно упутство за себе и ради тачно по њему, макар и жмурио до краја. Кад сви изађу, погађају шта је писало, а шта је фалило.',poziv:'Следеће упутство пише онај ко је погодио.'},
    tajna:{pravilo:'Један добије тајну реченицу, на пример „Ако пита, реци „Чекај торту””, и на свако питање одговара само онако како у њој пише. Остали питају шта хоће, па погађају реченицу.',poziv:'Ко погоди, пише следећу.'},
    soba:{pravilo:'Један размести пет ствари по тајном правилу, на пример „меко иде на столицу, а тврдо под сто”. Други гледа где шта стоји и погађа правило. Онда све врати на место, па смишља своје.',poziv:'На крају је соба опет спремљена.'},
    lopta:{pravilo:'Један на папиру нацрта пут по соби и пређе га корак по корак. Други гледа и записује кораке и окрете. На крају упоредите два папира, па мењате улоге.',poziv:'Пробајте и са путем око стола.'},
    papagaj:{pravilo:'Један измисли тајно правило за понављање, на пример „понављам само последњу реч” или „на питања ћутим”. Остали причају са њим, а он се правила држи до краја. Ко га погоди, смишља следеће.',poziv:'Три погрешна погађања, па правило иде на видело.'},
    cudoviste:{pravilo:'Један нацрта чудовиште по три тајне реченице, а све остало измисли. Други гледа цртеж и погађа које три реченице су биле на папиру. На крају се папир окрене, па мењате улоге.',poziv:'Цртеж се потпише и остаје на зиду.'},
    zalivanje:{pravilo:'Један смисли плес од три покрета и у тајности запише колико пута се понавља. Онда га одигра до краја. Други каже шта је писало: који покрети, којим редом и колико пута.',poziv:'Кад погоди, играте заједно.'},
    izlet:{pravilo:'Свако извуче по један тајни задатак за постављање стола и уради га ћутке. Кад сви стану, погађате шта је коме писало и шта нико није добио да уради.',poziv:'Кад сте само двоје, свако ради по два задатка.'},
    cestitka:{pravilo:'Један напише тајно упутство за честитку и нацрта је по њему. Други види само честитку и пише упутство по ком би настала иста таква. На крају упоредите два папира.',poziv:'Која год честитка је лепша, некоме се стварно да.'}
  };
  const dalje=id=>{const r=RobotSvet.red,d=r[r.indexOf(id)+1];return d?{kuda:'obrnuto-'+d,ime:RobotSvet.nivoi[d].ime}:{kuda:'obrnuto',ime:'Сви нивои'};};
  const ZV='<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 3l5.2 10.9 12 1.5-8.8 8.2 2.3 11.8L20 29.6 9.3 35.4l2.3-11.8L2.8 15.4l12-1.5z"/></svg>';
  const UPITNIK='<figure class="polaroid"><div class="tajna-foto">?</div><figcaption>Незгода</figcaption></figure>';

  // Заједнички ток: три круга, звездица за погођено из првог пута, завршна табла. Ниво даје: spremi(krug) прави тајну и пусти робота.
  function tok(id,g,k,novi){
    const t={krug:0,rez:[],nove:[],promasaja:0};const z=document.createElement('div');z.className='krugovi';z.setAttribute('role','img');k.append(z);
    const crtaj=()=>{z.innerHTML=[0,1,2].map(i=>`<i class="${t.rez[i]===1?'puna':t.rez[i]===0?'prosla':''}${i===t.krug&&t.rez[i]==null?' sada':''}">${ZV}</i>`).join('');z.setAttribute('aria-label',`Тајна ${Math.min(t.krug+1,O.KRUGOVA)} од ${O.KRUGOVA}`);};
    t.kreni=()=>{t.krug=0;t.rez=[];t.nove=[];t.promasaja=0;crtaj();novi();};
    t.pogodjeno=()=>{t.rez[t.krug]=t.promasaja?0:1;crtaj();Zvuk('uspeh');if(!mirno)z.children[t.krug].classList.add('skok');};
    // Враћа true кад се иде на следећу тајну.
    t.dalje=async slika=>{
      if(t.krug<O.KRUGOVA-1){t.krug++;t.promasaja=0;crtaj();novi();return;}
      const n=t.rez.reduce((a,b)=>a+b,0),[a,b]=Album.broj(id);Pamti.obrnuto[id]=Math.max(n,Pamti.obrnuto[id]||0);Pamti.sacuvaj();
      const r=await zavrsna({naslov:n===3?'Све три, из прве!':'Све три тајне!',tekst:`Из првог пута: ${n} од 3. Фотографија у албуму: ${a} од ${b}.`,slika,nove:t.nove,dalje:dalje(id),bez:BEZ[id]});
      if(g.isConnected&&!g.hidden&&r==='opet')t.kreni();
    };
    return t;
  }
  const govor=ploca=>(t,i='osmeh')=>{ploca.querySelector('.ruzica-kaze').innerHTML=`<span class="lice">${RUZICA(i)}</span><p>${t}</p>`;};
  const natpisDugmeta=(ploca,faza,krug)=>{ploca.querySelector('.gt').textContent=faza!=='pogodjeno'?'Готово!':krug<O.KRUGOVA-1?'Следећа тајна':'Све три!';ploca.querySelector('.nosic').hidden=faza==='pogodjeno';};

  /* ---------- нивои са картицама ---------- */
  function karte(id,scena){
    const N=RobotSvet.nivoi[id];let S0=null,poz,nos,ploca,tab,T,tajno,ishod,faza,pre=[],kaze,opet,dug=0;
    const radi=()=>faza==='gleda'||faza==='proba',broj=()=>tajno.filter(Boolean).length;
    function posle(){
      ploca.querySelector('.gotovo').disabled=radi();opet.hidden=faza!=='bira';natpisDugmeta(ploca,faza,T.krug);
      ploca.classList.toggle('radi',faza==='proba'||faza==='pogodjeno');nos.pokazi(faza==='bira');}
    const redni=k=>{if(k.mesto==null)return k.tekst;if(N.grupe||k.karta!==tajno[k.mesto])return'…';return(tajno.slice(0,k.mesto).filter(Boolean).length+1)+'.';};
    async function gledaj(){
      if(radi())return;faza='gleda';tab.crtaj();S0.pocni();const glasno=T.promasaja>1;
      kaze(glasno?'Робот сад говори шта ради. <b>Слушај га.</b>':`Тајно упутство има ${kartica(broj())}. <b>Гледај шта робот ради.</b>`);
      const ceo=await Film.radnja(async()=>{
        await pocni(S0);await izvedi(S0,ploca,ishod.koraci,{nemo:glasno?null:redni,fotka:async()=>{Zvuk('foto');poz.blicni();poz.foto(UPITNIK);await Film.cekaj(520);}});
        Zvuk('gotovo');poz.reci('');await Film.cekaj(350);});
      if(!ceo&&!Film.greska)return;Film.brzina=1;faza='bira';if(!ploca.isConnected)return;
      kaze(T.promasaja?'Шта је писало? <b>Промени картице.</b>':N.grupe?`Шта је коме писало? <b>Сложи ${kartica(broj())}.</b>`:'Шта је писало? <b>Сложи картице истим редом.</b>');tab.crtaj();
    }
    function nova(){
      if(N.lopte)N.koja=T.krug;tajno=O.tajna(id,T.krug,{imam:Album.imam,pre});pre.push(tajno);if(pre.length>6)pre.shift();ishod=RobotSvet.pusti(N,tajno);
      tab.u=Array(tajno.length).fill(null);faza='';gledaj();
    }
    async function pokreni(){
      if(radi())return;if(faza==='pogodjeno'){if(performance.now()-dug>350)T.dalje(Slike.cilj[id]());return;}
      const u=tab.u.slice(),n=u.filter(Boolean).length;
      if(n!==broj()){Zvuk('ne');tab.odbij();kaze(`Тајно упутство има ${kartica(broj())}, а овде ${n===0?'нема ниједне':n===1?'је једна':'их је '+['','','две','три','четири','пет','шест'][n]}.`,'pita');return;}
      faza='proba';tab.otkazi();tab.crtaj();S0.pocni();kaze('Робот сад ради по твом упутству.');
      const moje=RobotSvet.pusti(N,u),r=O.uporedi(id,ishod.koraci,moje.koraci),slikaj=slikanje(poz,S0.T,id,T.nove,true);let istih=0;
      const mesto=i=>ploca.querySelector(`.mesto[data-mesto="${moje.koraci[i].mesto}"]`),oznaci=(m,k)=>{const e=ploca.querySelector(`.mesto[data-mesto="${m}"]`);if(e)e.classList.add(k);};
      const ceo=await Film.radnja(async()=>{
        await pocni(S0);
        await izvedi(S0,ploca,moje.koraci,{fotka:r.isto?slikaj:null,posle:async i=>{
          const li=mesto(i);if(r.razlika!=null&&i>=r.razlika){if(li)li.classList.add('nije');Zvuk('kvar');await S0.m.protresi(300,4);return false;}
          if(li&&r.mesta.includes(moje.koraci[i].mesto)){li.classList.add('tacno');Zvuk('broj',istih++);}}});
        poz.reci('');if(r.isto){Zvuk('gotovo');await S0.m.slavi();}await Film.cekaj(300);});
      if(!ceo&&!Film.greska)return;Film.brzina=1;if(!ploca.isConnected)return;
      if(r.isto){faza='pogodjeno';dug=performance.now();T.pogodjeno();kaze(u.join()===tajno.join()?'<b>Погођено!</b> Писало је баш то.':'<b>Погођено!</b> Другим речима, а робот је урадио исто.','smeh');tab.crtaj();r.mesta.forEach(m=>oznaci(m,'tacno'));return;}
      T.promasaja++;faza='bira';tab.crtaj();r.mesta.forEach(m=>oznaci(m,'tacno'));if(r.razlika!=null)oznaci(moje.koraci[r.razlika].mesto,'nije');
      const m=r.mesta.length,do_=['Већ прва картица даје нешто друго.','Прва картица је тачна.','Прве две картице су тачне.','Прве три картице су тачне.','Четири картице су тачне.'][m]||'Почетак је тачан.';
      kaze((N.grupe?(m?'Зелене картице су тачне.':'Ово није исто.'):do_)+(T.promasaja===2?' <b>Гледај опет: робот ће сад да говори.</b>':' <b>Промени остало или гледај опет.</b>'),'pita');
      if(T.promasaja===2)opet.classList.add('zove');
    }
    return{tema:'robot',
      otvori(g){let k;[k,ploca]=okvir(g,N,'obrnuto');ploca.classList.toggle('sa-trakama',!!N.grupe);ploca.innerHTML=TABLA;ploca.querySelector('.red').classList.toggle('trake',!!N.grupe);
        S0=scena(k);poz=S0.poz;nos=nosDugme(poz,S0.T,pokreni);poz.meri();kaze=govor(ploca);faza='';T=tok(id,g,k,nova);
        const o=document.createElement('button');o.type='button';o.className='opet';o.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12a7 7 0 1 0 2.4-5.3M5 4v4.4h4.4"/></svg><b>Гледај опет</b>';k.append(o);opet=o;o.addEventListener('click',()=>{o.classList.remove('zove');gledaj();});
        tab=tabla(ploca,N,{mesta:N.grupe?N.mesta:O.kartica(id)[0],zakljucano:()=>faza==='proba'||faza==='pogodjeno',posle,gotovo:pokreni});brzaNaDodir(k,radi);T.kreni();},
      meri(){poz.meri();},zatvori(){if(tab)tab.ugasi();if(nos)nos.ugasi();if(S0)S0.ugasi();S0=null;faza='';},
      _proba:{get tajno(){return tajno;},get faza(){return faza;},get radi(){return radi();},get krug(){return T.krug;},get rez(){return T.rez;},get scena(){return S0;},postavi(u){tab.u=u.slice();tab.crtaj();},tajna(u){tajno=u;ishod=RobotSvet.pusti(N,u);tab.u=Array(u.length).fill(null);faza='bira';return gledaj();},gledaj,pokreni}};
  }
  const SC={patike:'hodnik',hleb:'kuhinja'};
  RobotSvet.red.filter(id=>RobotSvet.nivoi[id].karte&&id!=='cestitka').forEach(id=>{Strane.igre['obrnuto-'+id]=karte(id,k=>RobotScene[SC[id]||id](k));});

  /* ---------- чудовиште ---------- */
  // Види се цртеж, а погађа се шта је писало. Што робот измисли и што је недоречено, увек црта исто, па може да се научи.
  Strane.igre['obrnuto-cudoviste']=(()=>{
    const N=RobotSvet.nivoi.cudoviste,C=O.cudoviste;let S0=null,poz,nos,ploca,T,kaze,faza,tajno,uzor,receno,red,tab,n,dug=0;
    const oso=id=>N.OSOBINE.find(o=>o.id===id),izjava=(o,v)=>v==='magla'?o.magla:o.izjave.find(x=>x[0]===v)[1],radi=()=>faza==='gleda'||faza==='proba';
    const nabroj=l=>l.length>1?l.slice(0,-1).join(', ')+' и '+l[l.length-1]:l[0];
    function crtaj(ozn={}){
      const mir=faza==='bira';
      ploca.querySelector('.opis').innerHTML=red.map(id=>`<li class="cip ${ozn[id]||''}"><button type="button" data-skini="${id}" ${mir?'':'disabled'}><span class="ik">${Slike.osoba(id,receno[id])}</span><b>${esc(izjava(oso(id),receno[id]))}</b></button></li>`).join('')+Array.from({length:Math.max(0,n-red.length)},(_,i)=>`<li class="cip prazno"><i>${red.length+i+1}</i></li>`).join('');
      const d=ploca.querySelector('.izbor'),pun=red.length>=n;
      if(tab){const o=oso(tab);d.className='izbor cetiri';d.innerHTML=[...o.izjave,['magla',o.magla]].map(([v,t])=>`<button type="button" class="karta" data-v="${v}" aria-pressed="${receno[tab]===v}"><span class="ik">${Slike.osoba(tab,v)}</span><b>${esc(t)}</b></button>`).join('');}
      else{d.className='izbor sest';d.innerHTML=N.OSOBINE.map(o=>`<button type="button" class="karta" data-tab="${o.id}" ${!mir||(pun&&!receno[o.id])?'disabled':''}><span class="ik">${Slike.osobina(o.id)}</span><b>${o.ime}</b></button>`).join('');}
      ploca.querySelector('.gotovo').disabled=radi()||!!tab;natpisDugmeta(ploca,faza,T.krug);ploca.classList.toggle('radi',faza==='proba');nos.pokazi(mir&&!tab);
    }
    const poziv=()=>kaze(red.length>=n?'Све је ту. <b>Притисни роботу нос.</b>':`Робот је добио <b>${recenica(n)}</b>, а остало је измислио. Шта је писало?`);
    async function nova(){
      n=C.koliko[T.krug];tajno=C.tajna(T.krug);uzor=C.nacrtaj(tajno).crtez;receno={};red=[];tab=null;faza='gleda';const u=ploca.querySelector('.uzor');u.innerHTML='<div class="tajna-foto">?</div><figcaption>Робот црта</figcaption>';
      S0.pocni();kaze(`Робот је добио ${recenica(n)} о чудовишту. <b>Гледај шта црта.</b>`);crtaj();poz.poslikaj=null;
      const ceo=await Film.radnja(async()=>{await pocni(S0);poz.reci('');await S0.crtaj(uzor,[],()=>{});Zvuk('gotovo');await Film.cekaj(300);});
      if(!ceo&&!Film.greska)return;Film.brzina=1;if(!ploca.isConnected)return;u.innerHTML=Slike.cudo(uzor)+'<figcaption>Роботов цртеж</figcaption>';faza='bira';poziv();crtaj();
    }
    async function pokreni(){
      if(radi()||tab)return;if(faza==='pogodjeno'){if(performance.now()-dug>350)T.dalje(Slike.cudo(uzor));return;}
      if(red.length!==n){Zvuk('ne');kaze(`Робот је добио <b>${recenica(n)}</b>, а овде ${red.length?'их је мање':'нема ниједне'}.`,'pita');return;}
      faza='proba';crtaj();kaze('Робот сад црта по твом упутству.');const moje=C.nacrtaj(receno),raz=N.uporedi(uzor,moje.crtez).filter(x=>!x.isto).map(x=>x.id),isto=!raz.length,slikaj=slikanje(poz,S0.T,'cudoviste',T.nove,true);
      poz.poslikaj=isto?async sta=>{if(moje.redovi.some(r=>r.sta===sta&&receno[r.osobina]==='magla'))await slikaj(sta);}:null;
      const ceo=await Film.radnja(async()=>{await pocni(S0);S0.naZid(uzor);await S0.crtaj(moje.crtez,moje.redovi.filter(r=>receno[r.osobina]==='magla'||raz.includes(r.osobina)),t=>poz.reci(t));poz.reci('');if(isto){Zvuk('gotovo');await S0.m.slavi();}else Zvuk('kvar');await Film.cekaj(250);});
      if(!ceo&&!Film.greska)return;Film.brzina=1;if(!ploca.isConnected)return;
      const ozn={};red.forEach(id=>{ozn[id]=raz.includes(id)?'nije':'tacno';});
      if(isto){faza='pogodjeno';dug=performance.now();T.pogodjeno();kaze('<b>Погођено!</b> Цртежи су исти.','smeh');crtaj(ozn);return;}
      T.promasaja++;faza='bira';const fali=Object.keys(tajno).filter(id=>receno[id]!==tajno[id]);
      kaze(`Није исто: ${nabroj(raz.map(id=>oso(id).ime.toLowerCase()))}. `+(T.promasaja>1&&fali.length?`<b>На папиру пише „${esc(izjava(oso(fali[0]),tajno[fali[0]]))}”.</b>`:'<b>Упореди цртеже и промени реченице.</b>'),'pita');crtaj(ozn);
    }
    function klik(e){
      if(e.target.closest('.gotovo')){pokreni();return;}if(faza!=='bira')return;let b;
      if((b=e.target.closest('[data-tab]'))&&!b.disabled){tab=b.dataset.tab;Zvuk('karta');kaze(`<b>${oso(tab).ime}:</b> шта је писало?`);crtaj();return;}
      if((b=e.target.closest('[data-v]'))){receno[tab]=b.dataset.v;if(!red.includes(tab))red.push(tab);tab=null;Zvuk('karta');poziv();crtaj();return;}
      if((b=e.target.closest('[data-skini]'))){delete receno[b.dataset.skini];red=red.filter(x=>x!==b.dataset.skini);tab=null;Zvuk('nazad');poziv();crtaj();return;}
      if(tab&&!e.target.closest('.izbor')){tab=null;Zvuk('nazad');poziv();crtaj();}
    }
    return{tema:'robot',
      otvori(g){let k;[k,ploca]=okvir(g,N,'obrnuto');ploca.innerHTML='<div class="ruzica-kaze" role="status"></div><div class="opis-red"><figure class="uzor"></figure><ol class="opis"></ol></div><div class="izbor"></div><button type="button" class="dugme glavno gotovo"><span class="nosic"></span><span class="gt">Готово!</span></button>';
        S0=RobotScene.atelje(k);poz=S0.poz;poz.meri();nos=nosDugme(poz,S0.T,pokreni);kaze=govor(ploca);ploca.addEventListener('click',klik);brzaNaDodir(k,radi);T=tok('cudoviste',g,k,nova);T.kreni();},
      meri(){poz.meri();},zatvori(){if(nos)nos.ugasi();if(S0)S0.ugasi();S0=null;faza='';},
      _proba:{get tajno(){return tajno;},get faza(){return faza;},get radi(){return radi();},get krug(){return T.krug;},get rez(){return T.rez;},postavi(r){receno=Object.assign({},r);red=Object.keys(r);tab=null;crtaj();},pokreni}};
  })();

  /* ---------- честитка ---------- */
  Strane.igre['obrnuto-cestitka']=(()=>{
    const N=RobotSvet.nivoi.cestitka,C=O.cestitka;let S0=null,poz,nos,ploca,T,kaze,faza,rec,tajno,ishod,pre=[],mala,dug=0;
    const radi=()=>faza==='gleda'||faza==='proba';
    function posle(){ploca.querySelectorAll('.gotovo').forEach(b=>b.disabled=radi());ploca.querySelector('.svoje').disabled=faza!=='bira';natpisDugmeta(ploca,faza,T.krug);ploca.classList.toggle('radi',faza!=='bira');nos.pokazi(faza==='bira');}
    async function nova(){
      tajno=C.tajna(T.krug,{pre});pre.push(tajno);if(pre.length>2)pre.shift();ishod=N.pusti(tajno.reci,tajno.natpis);faza='gleda';mala.hidden=true;S0.pocni();rec.postavi([],[],C.karte(tajno));
      kaze('Робот прави честитку по тајном упутству. <b>Гледај шта црта.</b>');await CestitkaAlat.font();
      const ceo=await Film.radnja(async()=>{await pocni(S0);poz.reci('');await CestitkaAlat.pisi(S0,ishod,{nemo:true});Zvuk('gotovo');await S0.m.mir(240);await Film.cekaj(300);});
      if(!ceo&&!Film.greska)return;Film.brzina=1;if(!ploca.isConnected)return;mala.innerHTML=Cestitka.cela(ishod.stanje);mala.hidden=false;faza='bira';poziv();rec.crtaj();
    }
    const poziv=()=>kaze('Каква реченица је направила ову честитку? <b>Сложи је.</b> Речи за натпис се обележе додиром.');
    async function pokreni(){
      if(radi()||document.querySelector('.pisanje'))return;if(faza==='pogodjeno'){if(performance.now()-dug>350)T.dalje(Cestitka.cela(ishod.stanje));return;}
      if(!rec.reci.length){Zvuk('ne');kaze('Реченица је празна, а тајна честитка није.','pita');return;}
      faza='proba';rec.crtaj();S0.pocni();kaze('Робот сад ради по твојој реченици.');const moje=N.pusti(rec.reci,rec.natpis),r=C.uporedi(ishod.stanje,moje.stanje),slikaj=slikanje(poz,S0.T,'cestitka',T.nove,true);
      const ceo=await Film.radnja(async()=>{await pocni(S0);await CestitkaAlat.pisi(S0,moje,{crtaj:rec.crtaj,slikaj:r.isto?slikaj:async()=>{}});rec.crtaj();poz.reci('');if(r.isto){Zvuk('gotovo');await S0.m.slavi();}else{Zvuk('kvar');await S0.m.mir(240);}await Film.cekaj(250);});
      if(!ceo&&!Film.greska)return;Film.brzina=1;if(!ploca.isConnected)return;
      if(r.isto){faza='pogodjeno';dug=performance.now();T.pogodjeno();kaze('<b>Погођено!</b> Честитке су исте.','smeh');rec.crtaj();return;}
      T.promasaja++;faza='bira';const sad=' '+rec.reci.join(' ')+' ',fali=[tajno.nat,...tajno.dodaci].find(d=>!sad.includes(' '+d+' '));
      kaze(T.promasaja>1&&fali?`Није још исто. <b>У тајном упутству пише „${esc(fali)}”.</b>`:C.vidi(ishod.stanje,moje.stanje),'pita');rec.crtaj();
    }
    return{tema:'robot',
      otvori(g){let k;[k,ploca]=okvir(g,N,'obrnuto');ploca.classList.add('sa-recenicom');ploca.innerHTML=CestitkaAlat.TABLA;S0=CestitkaAlat.scena(k);poz=S0.poz;poz.meri();nos=nosDugme(poz,S0.T,pokreni);kaze=govor(ploca);
        mala=document.createElement('button');mala.type='button';mala.className='tajna-cestitka';mala.hidden=true;mala.setAttribute('aria-label','Тајна честитка, увећај');k.append(mala);
        mala.addEventListener('click',()=>{$('velika').innerHTML=`<div class="velika-cestitka">${Cestitka.cela(ishod.stanje)}</div>`;$('velika').hidden=false;Zvuk('karta');});
        T=tok('cestitka',g,k,nova);rec=CestitkaAlat.recenica(ploca,{kaze,zakljucano:()=>faza!=='bira',gotovo:pokreni,posle});brzaNaDodir(k,radi);T.kreni();},
      meri(){poz.meri();},zatvori(){if(rec)rec.zatvori();if(nos)nos.ugasi();if(S0)S0.ugasi();S0=null;faza='';},
      _proba:{get tajno(){return tajno;},get faza(){return faza;},get radi(){return radi();},get krug(){return T.krug;},get rez(){return T.rez;},postavi(t,n){rec.postavi(t,n);},pokreni}};
  })();
})();

// Ружичин робот: табла са картицама (Патике, Хлеб и намаз) и опис чудовишта.
(()=>{
  const RUZICA=i=>Crtezi.svg('-62 -72 124 124',Crtezi.glava('ruzica',i,false));
  // „Сад без екрана”: правила игре уживо, за сваки ниво посебно.
  const BEZ={
    patike:{pravilo:'Један је Робот, а други Командир: он држи руке иза леђа и само говори. Робот обува чарапе и патике тачно онако како чује, док не заврши или не чује „Стани!”, а кад реченица може да се разуме на два начина, бира смешнији. Кад Командир каже „Готово!”, мењате се и радите исти посао.',poziv:'Сад нека твој тата буде робот.'},
    limunada:{pravilo:'На сто ставите чашу, бокал воде, пола лимуна и шећер са кашичицом. Командир држи руке иза леђа и говори, а Робот ради само оно што чује: „Сипај воду” без речи о чаши значи да пита длан. На „Стоп!” стаје. На крају се проба лимунада, каква год да је.',poziv:'Сад нека твој тата буде робот. Крпа нека буде при руци.'},
    hleb:{pravilo:'Један је Робот, а други Командир: он држи руке иза леђа и само говори. Посао је хлеб са намазом, већ исечен, а Робот ради тачно оно што чује и од два значења бира смешније. Кад Командир каже „Готово!”, мењате се и радите исти посао.',poziv:'Сад нека твој тата буде робот. Сто се после брише заједно.'},
    zmurke:{pravilo:'Играјте праве жмурке, само што је онај ко тражи Робот. Командир му говори корак по корак: кад да зажмури, докле да броји, кад да отвори очи. Што није речено, Робот не ради. После сваког тражења улоге се мењају.',poziv:'Ко се сакрио, не сме да се смеје.'},
    soba:{pravilo:'Изаберите десет ствари са пода. Командир каже шта иде где, а Робот носи тачно то и тачно тамо. „Склони” без места значи да Робот сам бира место, и то најсмешније. На „Стоп!” стаје, а Командир каже исту ствар боље. После пет ствари мењате улоге.',poziv:'На крају је соба стварно спремљена.'},
    lopta:{pravilo:'Ставите лопту негде у соби. Командир води Робота само речима: „напред два корака”, „окрени се лево”, „подигни”. Ако број није речен, Робот иде док не дотакне зид, па стане и чека. Кад дође до лопте, мењате се, а лопта иде на ново место.',poziv:'Пробајте и са Командиром који жмури и памти собу.'},
    cudoviste:{pravilo:'Седите леђа уз леђа: Сликар нацрта чудовиште док Близанац изброји до двадесет, па га опише, а Близанац ћути и црта. Онда Близанац дода цртеж преко рамена, а Сликар, који свој и даље крије, каже једну ствар да задржи и једну да промени; тако највише три пута. На крају ставите цртеже један до другог и избројте шта је исто: ако је све, вичете „Близанци!”, па се мењате.'},
    zalivanje:{pravilo:'Командир смисли кратак плес од три покрета, па дода „понови још два пута”. Робот игра и броји наглас. Онда Командир каже само „понови”, без броја: Робот игра док му неко не притисне нос. После тога улоге се мењају.',poziv:'Кад се одморите, залијте право цвеће. Свако по једном.'},
    tajna:{pravilo:'Командир сакрије неку ствар и каже Роботу шта да уради кад га неко од укућана нешто пита. Робот тачно то и ради, ни мање ни више. Ако му је речено само шта не сме да каже, каже баш то. Кад тајна процури, Командир исту реченицу каже боље, па мењате улоге.',poziv:'На крају се сакривено нађе и врати на место.'},
    papagaj:{pravilo:'Робот понавља сваку Командирову реч, гласно и без изузетка. Командир мора унапред да му каже на коју реч престаје. Ако заборави, свако „Доста!” и „Престани!” Робот само понови. Кад Командир нађе излаз, мењате улоге.',poziv:'Ко се први насмеје, следећи је робот.'},
    izlet:{pravilo:'Призма има тајни задатак и дели га на траке, по један мали посао на свакој. Помагачи раде само своју траку, ћуте и не знају шта заједно праве. На крају погађају шта је био задатак, а Призма тражи рупе: за све што је фалило дописује нову траку. Следећи пут је Призма неко други.',poziv:'Кад рупа више нема, излет се стварно одржи, макар на тепиху.'},
    cestitka:{pravilo:'Командир напише цело упутство за честитку на папир, преда га и ућути. Робот чита и црта тачно оно што пише, ништа не пита и бира смешније значење. Кад заврши, упоредите честитку са оним што је Командир замислио, па мењате улоге.',poziv:'Ону која је најсмешнија стварно некоме дајте.'}
  };
  const KRAJ={patike:'Тата је спреман',limunada:'Лимунада!',hleb:'Маша једе',zmurke:'Пу за Машу!',soba:'Соба је спремна',lopta:'Лопта је ту',zalivanje:'Све цвета',izlet:'Излет може да почне',tajna:'Изненађење!',papagaj:'Песмица и поклон',cestitka:'Честитка је готова'};
  const dalje={};RobotSvet.red.forEach((n,i)=>{const d=RobotSvet.red[i+1];dalje[n]=d?{kuda:'robot-'+d,ime:RobotSvet.nivoi[d].ime}:{kuda:'obrnuto',ime:'Обрнуто'};});
  const alDugme=n=>{const[a,b]=Album.broj(n);return `<a class="al-dugme" href="#album" aria-label="Албум незгода, ${a} од ${b}">${Crtezi.svg('0 0 40 32',Crtezi.R(3,6,34,23,4,'#f3e8cf',2.6)+Crtezi.R(12,2,12,6,2,'#3a3f4a',2)+Crtezi.K(20,18,7.5,'#3a3f4a',2)+Crtezi.K(20,18,3,'#8fa6bd')+Crtezi.K(8,12,2,'#e5364c'))}<b>${a}/${b}</b></a>`;};
  function okvir(g,N,nazad='robot'){
    g.className='igra tema-robot'+(N.id==='cudoviste'?' ima-uzor':'')+(nazad==='obrnuto'?' obrnuto':'');
    g.innerHTML=traka(N.ime,`<span class="al-mesto">${alDugme(N.id)}</span>`,nazad)+'<div class="pozornica"></div><div class="ploca"></div>';
    return[g.querySelector('.pozornica'),g.querySelector('.ploca')];
  }
  // Нос је дугме: стоји преко црвеног носа на кутији.
  function nosDugme(poz,T,kad){
    const b=document.createElement('button');b.type='button';b.className='nos';b.setAttribute('aria-label','Нос робота: готово');poz.svg.parentElement.parentElement.append(b);b.addEventListener('click',kad);
    const pr=Film.stalno(t=>{if(b.hidden)return;const p=T.poza,[x,y]=poz.kaEkranu(...(T.nosXY?T.nosXY():[p.x,p.y-273+p.kuk]));b.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-50%)`;if(!mirno){p.nos=1+.13*Math.max(0,Math.sin(t/260));T.crtaj();}});
    return{pokazi(da){b.hidden=!da;if(!da){T.poza.nos=1;T.crtaj();}},ugasi:pr};
  }
  // uvek: покаже фотографију и кад је већ у албуму.
  function slikanje(poz,T,nivo,nove,uvek=false){return async id=>{
    if(Album.dodaj(id))nove.push(id);else if(!uvek)return;
    T.d.blic.setAttribute('opacity',1);Zvuk('foto');poz.blicni();poz.foto(Album.polaroid(id));await Film.cekaj(260);T.d.blic.setAttribute('opacity',0);
    const m=document.querySelector('.al-mesto');if(m)m.innerHTML=alDugme(nivo);await Film.cekaj(500);
  };}

  /* ---------- табла са картицама ---------- */
  // Ред за упутство и картице испод њега: додир ставља и скида, превлачење мења место. Служи и обичним и обрнутим нивоима.
  // o.mesta: колико места има ред; o.zakljucano(): да ли се сад не дира; o.pre(): пре сваке измене; o.gotovo(): дугме „Готово!”.
  function tabla(ploca,N,o){
    let u=Array(o.mesta||N.mesta).fill(null),v=null,preskoci=-1e9;
    const karta=(k,mesto)=>{const x=N.karte.find(c=>c.id===k);return `<button type="button" class="karta" data-k="${k}"${mesto!=null?` data-mesto="${mesto}"`:''}><span class="ik">${Slike.karta(k,N.id)}</span><b>${esc(x.tekst)}</b></button>`;};
    const mestoH=(k,i,tag,br)=>`<${tag} data-mesto="${i}" class="mesto${k?' puno':''}">${k?karta(k,i):`<i>${br}</i>`}</${tag}>`;
    function crtaj(){
      const po=N.grupe?u.length/N.grupe.length:0; // Излет: сваки помагач има своју траку
      const red=ploca.querySelector('.red');red.style.setProperty('--mesta',u.length);
      red.innerHTML=N.grupe?N.grupe.map((ko,g)=>`<li class="trakica" style="--b:${RobotScene.BOJAK[ko]}"><b>${N.IMEP[ko]}</b><div>${u.slice(g*po,g*po+po).map((k,j)=>mestoH(k,g*po+j,'div',j+1)).join('')}</div></li>`).join(''):u.map((k,i)=>mestoH(k,i,'li',i+1)).join('');
      ploca.querySelector('.ruka').innerHTML=N.karte.map(c=>!N.visekratne&&u.includes(c.id)?'<div class="karta rupa"></div>':karta(c.id)).join('');
      if(o.posle)o.posle();
    }
    function stavi(k,mesto,od){ // картица k на место; ако је била у реду, замени се са оном која је ту
      if(o.pre)o.pre();if(od==null&&!N.visekratne)od=u.indexOf(k);if(od==null)od=-1;
      if(mesto==null){mesto=u.indexOf(null);if(mesto<0){Zvuk('ne');odbij();return;}}
      if(od===mesto)return;const tu=u[mesto];u[mesto]=k;if(od>=0)u[od]=tu;Zvuk('karta');crtaj();
    }
    function odbij(){ploca.querySelector('.red').classList.add('pun');setTimeout(()=>{const r=ploca.querySelector('.red');if(r)r.classList.remove('pun');},400);}
    function skini(mesto){if(o.pre)o.pre();u[mesto]=null;Zvuk('nazad');crtaj();}
    const dole=e=>{const b=e.target.closest('.karta[data-k]');if(!b||o.zakljucano()||e.button>0)return;v={b,k:b.dataset.k,m:b.dataset.mesto,x:e.clientX,y:e.clientY,id:e.pointerId,duh:null};};
    const kraj=(e,otkazi)=>{if(!v||e.pointerId!==v.id)return;const w=v;v=null;
      if(!w.duh)return;w.duh.remove();w.b.classList.remove('vuce');ploca.querySelectorAll('.nad').forEach(x=>x.classList.remove('nad'));preskoci=performance.now();
      if(otkazi)return;const c=document.elementFromPoint(e.clientX,e.clientY),li=c&&c.closest('.mesto');if(li)stavi(w.k,+li.dataset.mesto,w.m!=null?+w.m:null);else if(w.m!=null&&!(c&&c.closest('.red')))skini(+w.m);};
    const naPomak=e=>{if(!v||e.pointerId!==v.id)return;const dx=e.clientX-v.x,dy=e.clientY-v.y;
      if(!v.duh){if(Math.hypot(dx,dy)<9)return;const r=v.b.getBoundingClientRect();v.duh=v.b.cloneNode(true);v.duh.classList.add('duh');v.duh.style.width=r.width+'px';v.duh.style.height=r.height+'px';v.duh.style.left=r.left+'px';v.duh.style.top=r.top+'px';document.body.append(v.duh);v.b.classList.add('vuce');}
      v.duh.style.transform=`translate(${dx}px,${dy}px) rotate(3deg)`;ploca.querySelectorAll('.nad').forEach(x=>x.classList.remove('nad'));const c=document.elementFromPoint(e.clientX,e.clientY),li=c&&c.closest('.mesto');if(li)li.classList.add('nad');};
    const naKraj=e=>kraj(e,false),naPrekid=e=>kraj(e,true);
    ploca.addEventListener('pointerdown',dole);addEventListener('pointermove',naPomak);addEventListener('pointerup',naKraj);addEventListener('pointercancel',naPrekid);
    ploca.addEventListener('click',e=>{if(e.target.closest('.gotovo')){o.gotovo();return;}
      const b=e.target.closest('.karta[data-k]');if(!b||o.zakljucano()||performance.now()-preskoci<250)return;if(b.dataset.mesto!=null)skini(+b.dataset.mesto);else stavi(b.dataset.k);});
    return{crtaj,odbij,get u(){return u;},set u(x){u=x;},
      otkazi(){if(v&&v.duh){v.duh.remove();v.b.classList.remove('vuce');}v=null;}, // робот креће док се картица вуче
      ugasi(){removeEventListener('pointermove',naPomak);removeEventListener('pointerup',naKraj);removeEventListener('pointercancel',naPrekid);if(v&&v.duh)v.duh.remove();v=null;}};
  }
  const TABLA='<div class="ruzica-kaze" role="status"></div><ol class="red"></ol><div class="ruka"></div><button type="button" class="dugme glavno gotovo"><span class="nosic"></span><span class="gt">Готово!</span></button>';
  // Робот изводи кораке редом. o.nemo(k): шта пише у облачићу кад робот ћути; o.fotka(id): слика незгоде; o.posle(i): после корака, false прекида.
  async function izvedi(S0,ploca,koraci,o={}){
    const poz=S0.poz,bez=()=>ploca.querySelectorAll('.sad').forEach(x=>x.classList.remove('sad'));
    for(let i=0;i<koraci.length;i++){
      const k=koraci[i],nem=!!o.nemo,li=ploca.querySelector(`.mesto[data-mesto="${k.mesto}"]`),t=nem?o.nemo(k):k.tekst;bez();if(li)li.classList.add('sad');
      Film.korak=k.brzo||1;if(k.rec&&S0.kaze){poz.reci('');await S0.kaze(nem&&k.mesto!=null?'…':k.rec,k);}
      poz.reci(t);await Promise.all([S0.radnje[k.karta](k),Film.cekaj(nem&&k.mesto!=null?1100:poz.citanje(t))]);S0.uskladi(k.stanje);Film.korak=1;
      if(k.foto){if(S0.naFoto)S0.naFoto();Zvuk('ha');}
      if(k.posle){if(!nem)poz.reci(k.posle);await Film.cekaj(nem?700:poz.citanje(k.posle));}
      if(k.foto&&o.fotka)await o.fotka(k.foto);
      if(o.posle&&await o.posle(i)===false)break;
    }
    bez();
  }
  const pocni=async S0=>{const p=S0.T.poza;Zvuk('bip');S0.poz.reci('Би-бип.');p.nos=.8;S0.T.crtaj();await Film.cekaj(120);p.nos=1;S0.T.crtaj();await S0.m.trepni();await Film.cekaj(260);};
  const nistaNePise=async S0=>{S0.poz.reci('Ништа не пише. Радим ништа.');await S0.m.ka({hlx:-88,hly:-170,hrx:88,hry:-170,glava:10},300);await Film.cekaj(1200);};
  function kartas(id,scena){
    let S0=null,ploca,poz,nos,tab,radi=false,prljavo=false,pokusaj=0;
    const N=RobotSvet.nivoi[id];
    const posle=()=>{ploca.querySelector('.gotovo').disabled=radi;ploca.classList.toggle('radi',radi);};
    function kaze(t,izraz='osmeh'){ploca.querySelector('.ruzica-kaze').innerHTML=`<span class="lice">${RUZICA(izraz)}</span><p>${t}</p>`;}
    function osvezi(){if(prljavo){prljavo=false;S0.pocni();zadatak();nos.pokazi(true);}}
    const zadatak=()=>kaze(`<b>Задатак:</b> ${esc(N.zadatak)}`);
    async function pokreni(){
      if(radi)return;radi=true;tab.otkazi();pokusaj++;if(prljavo){prljavo=false;S0.pocni();}
      nos.pokazi(false);tab.crtaj();const nove=[];const slikaj=slikanje(poz,S0.T,id,nove);
      const ishod=RobotSvet.pusti(N,tab.u);
      const ceo=await Film.radnja(async()=>{
        await pocni(S0);
        if(!ishod.koraci.length){await nistaNePise(S0);await slikaj('nista');await S0.m.mir();}
        await izvedi(S0,ploca,ishod.koraci,{fotka:slikaj});
        Zvuk('gotovo');poz.reci('Готово.');await S0.kraj(ishod.uspeh);await Film.cekaj(ishod.uspeh?500:650);
      });
      if(!ceo&&!Film.greska)return; // изашло се из нивоа
      Film.brzina=1;radi=false;prljavo=true;if(!ploca.isConnected)return;tab.crtaj();poz.reci('');
      if(ishod.uspeh){
        Zvuk('uspeh');Pamti.predjeno[id]=(Pamti.predjeno[id]||0)+1;Pamti.sacuvaj();kaze('Тачно тако. Робот је урадио све што пише.','smeh');
        const[a,b]=Album.broj(id);
        const r=await zavrsna({naslov:KRAJ[id],tekst:`${pokusaj===1?'Из првог пута.':'Из '+pokusaj+'. пута.'} Фотографија у албуму: ${a} од ${b}. ${a<b?'Остале се добијају другачијим упутством.':'Албум за овај ниво је пун.'}`,slika:Slike.cilj[id](),nove,dalje:dalje[id],bez:BEZ[id]});
        pokusaj=0;if(ploca.isConnected&&r==='opet'){if(N.lopte)N.koja++;tab.u=Array(N.mesta).fill(null);prljavo=true;osvezi();tab.crtaj();}
      }else{kaze(esc(ishod.vidi)+(N.savet&&pokusaj>3&&pokusaj%2===0?` <b>${esc(N.savet)}</b>`:' <b>Промени једну картицу.</b>'),ishod.fotke.length?'smeh':'pita');nos.pokazi(true);}
    }
    return{tema:'robot',
      otvori(g){
        if(N.lopte)N.koja=Pamti.predjeno[id]||0;
        let k;[k,ploca]=okvir(g,N);ploca.classList.toggle('sa-trakama',!!N.grupe);radi=false;prljavo=false;pokusaj=0;
        ploca.innerHTML=TABLA;ploca.querySelector('.red').classList.toggle('trake',!!N.grupe);
        S0=scena(k);poz=S0.poz;nos=nosDugme(poz,S0.T,pokreni);poz.meri();nos.pokazi(true);
        tab=tabla(ploca,N,{zakljucano:()=>radi,pre:osvezi,posle,gotovo:pokreni});tab.u=N.pocetak.slice();
        if(id==='patike'&&!Pamti.predjeno.patike)kaze(esc(N.zadatak)+' Нешто сам већ сложила. <b>Притисни роботу нос.</b>');else zadatak();
        tab.crtaj();brzaNaDodir(k,()=>radi);
      },
      meri(){poz.meri();},
      zatvori(){if(tab)tab.ugasi();if(nos)nos.ugasi();if(S0)S0.ugasi();radi=false;S0=null;},
      _proba:{postavi(u){tab.u=u.concat(Array(N.mesta)).slice(0,N.mesta).map(x=>x||null);tab.crtaj();},pokreni,get scena(){return S0;},get radi(){return radi;}}};
  }
  // Додир на сцену док робот ради убрзава га, а други додир враћа обичну брзину.
  const brzaNaDodir=(k,radi)=>k.addEventListener('click',e=>{if(radi()&&!e.target.closest('.nos,button'))Film.brzina=Film.brzina>1?1:2.6;});
  Strane.igre['robot-patike']=kartas('patike',k=>RobotScene.hodnik(k));
  Strane.igre['robot-hleb']=kartas('hleb',k=>RobotScene.kuhinja(k));
  ['limunada','lopta','zmurke','zalivanje','soba','izlet','tajna','papagaj'].forEach(n=>{Strane.igre['robot-'+n]=kartas(n,k=>RobotScene[n](k));});
  window.RobotAlat={RUZICA,okvir,nosDugme,slikanje,BEZ,KRAJ,dalje,alDugme,tabla,TABLA,izvedi,pocni,nistaNePise,brzaNaDodir};

  /* ---------- чудовиште ---------- */
  Strane.igre['robot-cudoviste']=(()=>{
    const N=RobotSvet.nivoi.cudoviste;let S0,poz,ploca,nos,uzor,receno,red,faza,krug,ispravki,tab,crtez,radi=false,nove=[],menja=null;
    const izjava=(o,v)=>v==='magla'?o.magla:o.izjave.find(x=>x[0]===v)[1];
    const oso=id=>N.OSOBINE.find(o=>o.id===id);
    function kaze(t,i='osmeh'){ploca.querySelector('.ruzica-kaze').innerHTML=`<span class="lice">${RUZICA(i)}</span><p>${t}</p>`;}
    function crtaj(){
      const prvi=faza==='opis';
      ploca.querySelector('.opis').innerHTML=red.map(id=>`<li class="cip${menja===id?' sad':''}"><button type="button" data-skini="${id}" ${prvi&&!radi?'':'disabled'}><span class="ik">${Slike.osoba(id,receno[id])}</span><b>${esc(izjava(oso(id),receno[id]))}</b></button></li>`).join('')+(prvi?Array.from({length:Math.max(0,N.prvo-red.length)},(_,i)=>`<li class="cip prazno"><i>${red.length+i+1}</i></li>`).join(''):'');
      const d=ploca.querySelector('.izbor');
      const pun=prvi&&red.length>=N.prvo,nema=!prvi&&!ispravki;
      if(tab){const o=oso(tab);d.className='izbor cetiri';d.innerHTML=o.izjave.map(([v,t])=>`<button type="button" class="karta" data-v="${v}" aria-pressed="${receno[tab]===v}"><span class="ik">${Slike.osoba(tab,v)}</span><b>${esc(t)}</b></button>`).join('')+`<button type="button" class="karta" data-v="magla" aria-pressed="${receno[tab]==='magla'}"><span class="ik">${Slike.osoba(tab,'magla')}</span><b>${esc(o.magla)}</b></button>`;}
      else{d.className='izbor sest';d.innerHTML=N.OSOBINE.map(o=>`<button type="button" class="karta" data-tab="${o.id}" ${radi||nema||(pun&&!receno[o.id])?'disabled':''}><span class="ik">${Slike.osobina(o.id)}</span><b>${o.ime}</b></button>`).join('');}
      const g=ploca.querySelector('.gotovo'),u=ploca.querySelector('.uporedi');
      g.hidden=!prvi;g.disabled=radi||!!tab;u.hidden=prvi;u.disabled=radi||!!tab;ploca.classList.toggle('radi',radi);
      nos.pokazi(prvi&&!radi&&!tab);
    }
    const uput=()=>{
      if(faza==='opis')kaze(red.length>=N.prvo?'Четири реченице су ту. <b>Притисни роботу нос.</b>':`<b>${esc(N.zadatak)}</b> Прво су на реду четири реченице.`);
      else if(ispravki)kaze(`Робот је нацртао. <b>Промени једну ствар</b> или упореди цртеже. Још ${['','једна исправка','две исправке','три исправке'][ispravki]}.`);else kaze('Исправки више нема. <b>Упореди цртеже.</b>');
    };
    async function crtajMonstruma(){
      radi=true;crtaj();const d=N.nacrtaj(receno,krug++);
      const ceo=await Film.radnja(async()=>{
        Zvuk('bip');poz.reci(menja?'Задржавам што је речено. Мењам: '+oso(menja).ime.toLowerCase()+'.':'Би-бип. Цртам што пише.');await S0.m.trepni();await Film.cekaj(menja?1500:800);
        if(crtez)S0.naZid(crtez);
        await S0.crtaj(d.crtez,d.redovi,t=>poz.reci(t));Zvuk('gotovo');poz.reci('Готово.');await S0.m.ka({hrx:80,hry:-230},200);await Film.cekaj(700);await S0.m.mir();
      });
      if(!ceo&&!Film.greska)return;Film.brzina=1;radi=false;menja=null;crtez=d.crtez;if(!ploca.isConnected)return;poz.reci('');faza='posle';uput();crtaj();
    }
    async function uporedi(){
      const r=N.uporedi(uzor,crtez),isto=r.filter(x=>x.isto).length,svi=isto===r.length;radi=true;crtaj();
      const p=$('uporedjenje')||document.createElement('div');p.id='uporedjenje';p.className='uporedjenje';
      p.innerHTML=`<div class="par"><figure>${Slike.cudo(uzor)}<figcaption>Твоје</figcaption></figure><figure>${Slike.cudo(crtez)}<figcaption>Роботово</figcaption></figure></div><ul>${r.map(x=>`<li>${x.ime}</li>`).join('')}</ul>`;
      ploca.closest('.igra').append(p);
      const ceo=await Film.radnja(async()=>{await Film.cekaj(700);const li=[...p.querySelectorAll('li')];let n=0;for(let i=0;i<r.length;i++){li[i].classList.add(r[i].isto?'da':'ne');if(r[i].isto)Zvuk('broj',n++);else Zvuk('tup');await Film.cekaj(430);}await Film.cekaj(500);});
      if(!ceo){p.remove();return;}
      if(svi){if(Album.dodaj('blizanci'))nove.push('blizanci');Zvuk('uspeh');}Pamti.predjeno.cudoviste=(Pamti.predjeno.cudoviste||0)+1;Pamti.sacuvaj();
      const[a,b]=Album.broj('cudoviste');
      const x=await zavrsna({naslov:svi?'Близанци!':`Исто: ${isto} од ${r.length}`,tekst:(svi?'Оба чудовишта су иста. ':'Остало је робот измислио или је речено другачије. ')+`Фотографија у албуму: ${a} од ${b}.`,slika:Slike.cudo(svi?uzor:crtez),nove:nove.slice(-4),dalje:dalje.cudoviste,bez:BEZ.cudoviste});
      p.remove();radi=false;if(!ploca.isConnected)return;if(x==='opet')nova();else{crtaj();}
    }
    function nova(){
      const pre=uzor&&JSON.stringify(uzor);do{uzor=N.uzor(Math.random);}while(JSON.stringify(uzor)===pre);receno={};red=[];faza='opis';krug=Math.floor(Math.random()*4);ispravki=N.ispravki;tab=null;crtez=null;menja=null;nove=[];radi=false;
      ploca.querySelector('.uzor').innerHTML=Slike.cudo(uzor)+'<figcaption>Ово видиш само ти</figcaption>';S0.pocni();uput();crtaj();
    }
    function klik(e){
      if(radi)return;let b;
      if(e.target.closest('.gotovo')){pokreni();return;}
      if(e.target.closest('.uporedi')){uporedi();return;}
      if((b=e.target.closest('[data-tab]'))&&!b.disabled){tab=b.dataset.tab;Zvuk('karta');kaze(`<b>${oso(tab).ime}:</b> шта ћеш рећи роботу?`);crtaj();return;}
      if((b=e.target.closest('[data-v]'))){const v=b.dataset.v,id=tab;tab=null;const isto=receno[id]===v;
        if(faza==='opis'){receno[id]=v;if(!red.includes(id))red.push(id);Zvuk('karta');uput();crtaj();}
        else if(isto){Zvuk('nazad');uput();crtaj();}
        else{receno[id]=v;if(!red.includes(id))red.push(id);ispravki--;menja=id;Zvuk('karta');crtajMonstruma();}return;}
      if((b=e.target.closest('[data-skini]'))&&faza==='opis'){delete receno[b.dataset.skini];red=red.filter(x=>x!==b.dataset.skini);tab=null;Zvuk('nazad');uput();crtaj();return;}
      if(tab&&!e.target.closest('.izbor')){tab=null;Zvuk('nazad');uput();crtaj();}
    }
    function pokreni(){if(radi||faza!=='opis'||tab)return;crtajMonstruma();}
    return{tema:'robot',
      otvori(g){let k;[k,ploca]=okvir(g,N);
        ploca.innerHTML='<div class="ruzica-kaze" role="status"></div><div class="opis-red"><figure class="uzor"></figure><ol class="opis"></ol></div><div class="izbor"></div><button type="button" class="dugme glavno gotovo"><span class="nosic"></span>Готово!</button><button type="button" class="dugme glavno uporedi" hidden>Упореди цртеже</button>';
        S0=RobotScene.atelje(k);poz=S0.poz;poz.meri();nos=nosDugme(poz,S0.T,pokreni);poz.poslikaj=slikanje(poz,S0.T,'cudoviste',nove=[]);
        const sl=id=>slikanje(poz,S0.T,'cudoviste',nove)(id);poz.poslikaj=sl;
        ploca.addEventListener('click',klik);k.addEventListener('click',e=>{if(radi&&!e.target.closest('.nos'))Film.brzina=Film.brzina>1?1:2.6;});nova();},
      meri(){poz.meri();},zatvori(){if(nos)nos.ugasi();if(S0)S0.ugasi();S0=null;radi=false;},
      _proba:{get uzor(){return uzor;},get faza(){return faza;},get radi(){return radi;},get crtez(){return crtez;}}};
  })();
})();

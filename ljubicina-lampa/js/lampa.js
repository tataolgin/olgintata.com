// Љубичина лампа: „Три ствари о дворишту” и „Где се покварило?”. Двориште и заједнички делови табле служе и нивоу „Обрнуто” (lampa-obrnuto.js).
const LampaAlat=(()=>{
  const C=Crtezi,{P,O,S,K,E,R,G,L,T}=C;
  const LJUBICA=i=>C.svg('-62 -72 124 124',C.glava('ljubica',i));
  const niz=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
  const kaze=(pl,t,i='osmeh')=>{pl.querySelector('.ruzica-kaze').innerHTML=`<span class="lice">${LJUBICA(i)}</span><p>${t}</p>`;};
  const sijalice=n=>`<span class="lampe" aria-label="Лампи: ${n}">${[0,1,2].map(i=>i<n?C.svg('-24 -20 66 40',C.lampa()):'').join('')}</span>`;
  const zvezde=(n,od)=>`<span class="zvezde" aria-label="${n} од ${od} звездица">${niz(od,i=>`<svg viewBox="0 0 24 24" class="${i<n?'puna':''}"><path d="M12 2.6l2.9 6 6.6.9-4.8 4.6 1.2 6.5-5.9-3.2-5.9 3.2 1.2-6.5L2.5 9.5l6.6-.9z"/></svg>`)}</span>`;
  function okvir(g,ime){g.className='igra tema-lampa';g.innerHTML=traka(ime,'<span class="stanje"></span>')+'<div class="pozornica"></div><div class="ploca"></div>';return[g.querySelector('.pozornica'),g.querySelector('.ploca'),g.querySelector('.stanje')];}
  const snop=(x,y,cx,cy,rx,ry)=>{const a=Math.atan2(cy-y,cx-x),n=[-Math.sin(a),Math.cos(a)],r=Math.sqrt((rx*n[0])**2+(ry*n[1])**2);
    return P(`M${x+n[0]*7},${y+n[1]*7} L${cx+n[0]*r},${cy+n[1]*r} L${cx-n[0]*r},${cy-n[1]*r} L${x-n[0]*7},${y-n[1]*7}Z`,'#fff3a8','opacity=".22"');};
  const uHex=(x,y,cx,cy)=>Math.atan2(cy-y,cx-x)*180/Math.PI;
  const VECE=['','Прво вече','Друго вече','Треће вече'];

  /* ---------- двориште: ноћни слој, дневни слој који се види само под лампом, Љубица и кутија ---------- */
  function dvoriste(kutija){
    const poz=Pozornica(kutija,{sirina:940,najmanje:800,ceo:510}),{GDE,TACKE,POMAK,predmet,noc}=LampaCrtezi;
    const podloga=(b)=>P(`M-700,404 L-10,404 Q200,384 470,402 T960,396 L1700,396 L1700,520 L-700,520Z`,b.trava)+
      R(652,130,1050,280,0,b.zid)+P('M622,140 L776,96 L1700,96 L1700,150 L622,150Z',b.krov)+P('M622,146 L700,16 L1700,16 L1700,146Z',b.krov,b.lin)+
      R(846,190,64,72,4,b.prozor,0,b.lin)+R(1050,190,64,72,4,b.prozor,0,b.lin)+(b.lin?S('M878,190 V262 M846,226 H910',L,3):'')+
      S('M250,150 Q446,164 652,142',b.zica,3)+
      R(136,250,30,160,6,b.stablo,0,b.lin)+P('M150,52 C214,46 268,104 262,170 C272,236 214,276 150,266 C84,276 30,236 40,168 C34,102 86,44 150,52Z',b.krosnja,b.lin)+
      R(500,340,112,76,4,b.kucica,0,b.lin)+P('M484,346 L556,290 L628,346Z',b.kkrov,b.lin)+P('M522,414 V376 Q522,352 552,352 Q582,352 582,376 V414Z',b.rupa,b.lin)+
      P('M640,420 Q652,384 690,384 Q726,384 738,420Z',b.brezuljak,b.lin)+
      P('M196,420 C176,392 196,362 226,366 C236,338 276,332 290,350 C316,332 356,346 350,370 C382,376 384,408 366,420Z',b.zbun,b.lin);
    poz.sloj(`<defs><linearGradient id="sumrak" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a1d66"/><stop offset=".6" stop-color="#6b4aa8"/><stop offset="1" stop-color="#e58a86"/></linearGradient><clipPath id="svetlo"></clipPath></defs>
      ${R(-700,-600,2400,540,0,'#2a1d66')}${R(-700,-80,2400,500,0,'url(#sumrak)')}${[[60,-40],[210,-20],[330,20],[430,-46],[540,30],[640,-30],[560,-54],[880,-50],[20,20],[300,60],[-60,60],[-150,-10],[-230,90],[-330,30],[1010,-40],[1120,-10],[1230,-56]].map(([x,y],i)=>K(x,y,i%3?2.2:3.2,'#fff3c4')).join('')}${K(500,40,26,'#fff3c4')}${K(512,34,24,'#33247a')}
      ${P('M-700,310 Q-400,360 -10,330 Q160,270 340,320 T720,300 T960,320 L960,410 L-700,410Z','#3a2b7c')}`);
    const nocS=poz.sloj(),danS=poz.sloj();danS.setAttribute('clip-path','url(#svetlo)');
    const mere=poz.sloj(),zrak=poz.sloj(),likovi=poz.sloj(),kutS=poz.sloj(),znaci=poz.sloj();
    const clip=poz.svg.querySelector('#svetlo'),LX=422,LY=292,KX=144;let v=null,raz=0,govornik='kutija',svetla={},osvetljeno=[];
    poz.glava(()=>govornik==='kutija'?[KX,344]:[LX,LY-60]);
    const nocB={trava:'#251a5c',zid:'#1d1448',krov:'#140d38',prozor:'#ffd76a',zica:'#140d38',stablo:'#140d38',krosnja:'#1d1448',kucica:'#1a1144',kkrov:'#140d38',rupa:'#0d0828',brezuljak:'#1c1348',zbun:'#1a1144',lin:''};
    const danB={trava:'#7cc065',zid:'#f8e2bd',krov:'#c8503c',prozor:'#bfe8f2',zica:L,stablo:'#8a5a36',krosnja:'#5cab50',kucica:'#c98a4e',kkrov:'#c8283c',rupa:'#4a2f28',brezuljak:'#6aa851',zbun:'#4e9a45',lin:`stroke="${L}" stroke-width="3"`};
    function crtajLjubicu(cilj,izraz='osmeh'){
      const s=cilj&&cilj[0]<LX?-1:1,hx=LX+s*62*.95,hy=LY+56*.95,u=cilj?uHex(hx,hy,cilj[0],cilj[1]):s*-20;
      likovi.innerHTML=G(`translate(${LX} ${LY}) scale(.95)`,C.dete('ljubica',izraz,s>0?'lampaD':'lampaL'))+G(`translate(${hx} ${hy}) rotate(${u.toFixed(1)})${s<0?' scale(1 -1)':''}`,C.lampa());
      return[hx+Math.cos(u*Math.PI/180)*32,hy+Math.sin(u*Math.PI/180)*32];
    }
    const crtajKutiju=(gori,kvar)=>{kutS.innerHTML=G(`translate(${KX} 492) scale(.92)`,C.kutijaM(gori,kvar));};
    const krugovi=(k=()=>1)=>{clip.innerHTML=osvetljeno.map(id=>{const[x,y,a,b]=svetla[id],q=k(id);return `<ellipse cx="${x}" cy="${y}" rx="${(a*q).toFixed(1)}" ry="${(b*q).toFixed(1)}"/>`;}).join('');};
    const dan=h=>{danS.innerHTML=R(-10,-80,960,600,0,'#fff0b0')+podloga(danB)+h;};
    // Шта стоји у дворишту: dan и noc су цртежи, sv су места светла, upaljeno је већ осветљено.
    function podesi({dan:d,noc:n,sv,upaljeno=[]}){svetla=sv;osvetljeno=upaljeno.slice();nocS.innerHTML=podloga(nocB)+n;dan(d);krugovi();mere.innerHTML='';zrak.innerHTML='';znaci.innerHTML='';}
    const pocetak=()=>{crtajLjubicu(null);crtajKutiju(false);poz.gledaj(470,true);poz.ocisti();};
    function postavi(vv,sl){
      v=vv;raz=Math.floor(sl()*30);const s=LampaSvet.MESTA.map(g=>v.svet[g]);
      podesi({dan:s.map(x=>predmet(x.id,x.istina,raz)).join(''),noc:s.map(x=>noc(x.id,x.istina,raz)).join(''),sv:GDE});pocetak();
    }
    async function upali(id){
      const g=svetla[id];poz.gledaj(g[0],false,g[1]);const[lx,ly]=crtajLjubicu(g);Zvuk('lampa');if(!osvetljeno.includes(id))osvetljeno.push(id);
      await Film.traj(420,k=>{krugovi(x=>x===id?k:1);zrak.innerHTML=snop(lx,ly,g[0],g[1],g[2]*k,g[3]*k);},Film.IZLAZ);
    }
    // Сва светла се гасе: двориште опет падне у мрак.
    async function mrkni(){Zvuk('nazad');await Film.traj(420,k=>krugovi(()=>1-k),Film.ULAZ);osvetljeno=[];krugovi();}
    const broj=(x,y,n,k=1)=>G(`translate(${x} ${y}) scale(${k})`,K(0,0,15,'#2d63c8',2.6)+T(0,7,n,20,'#fff'));
    async function posvetli(id,brzo){
      await upali(id);const istina=v.svet[LampaSvet.mesto(id).gde].istina;
      if(TACKE[id]){const t=TACKE[id],[px,py]=POMAK[id]||[0,0],laz=istina?-1:raz%t.length;let n=0; // броји наглас, а подметнути комад прецрта
        for(let i=0;i<t.length;i++){const x=t[i][0]+px,y=t[i][1]+py;if(i===laz){const d=`M${x-9},${y-9} l18,18 M${x+9},${y-9} l-18,18`;mere.insertAdjacentHTML('beforeend',S(d,'#fff',11)+S(d,'#e5364c',6));Zvuk('ne');await Film.cekaj(brzo?200:520);}
          else{n++;mere.insertAdjacentHTML('beforeend',broj(x,y,n,t.length>4&&id!=='ptice'?.82:1));Zvuk('broj',n-1);await Film.cekaj(brzo?90:300);}}}
      else if(id==='suncokret'){const d=istina?[[688,384,160],[760,420,140]]:[[688,384,140],[760,420,160]];for(const[x,y,h]of d){const s0=document.createElementNS(C.NS,'g');mere.append(s0);
          await Film.traj(brzo?250:600,k=>{const q=h*k;s0.innerHTML=S(`M${x+26},${y} V${(y-q).toFixed(1)} M${x+20},${y} h12 M${x+20},${(y-q).toFixed(1)} h12`,L,8)+S(`M${x+26},${y} V${(y-q).toFixed(1)} M${x+20},${y} h12 M${x+20},${(y-q).toFixed(1)} h12`,'#ffcc33',4)+R(x+6,y-h/2-15,42,26,8,'#fffdf6',2.6)+T(x+27,y-h/2+4,Math.round(q),18);});Zvuk('broj',h/20-6);}}
      else{Zvuk('pop');await Film.cekaj(brzo?250:500);}
      zrak.innerHTML='';
    }
    async function prica(t,brzo){govornik='kutija';poz.reci(t,'iz-kutije');for(let k=0;k<(brzo?2:4);k++){crtajKutiju(true);Zvuk('kutija');await Film.cekaj(150);crtajKutiju(false);await Film.cekaj(120);}}
    async function kvar(){govornik='kutija';poz.reci('Квар! Квар!','iz-kutije');Zvuk('kvar');crtajKutiju(true,true);const e=kutS.firstChild;await Film.traj(900,(q,t)=>e.setAttribute('transform',`translate(${(KX+Math.sin(t*60)*7*(1-t)).toFixed(1)} 492) scale(.92) rotate(${(Math.sin(t*44)*7*(1-t)).toFixed(1)})`),Film.RAVNO);crtajKutiju(false);}
    // Које је осветљиво место на задатој тачки екрана.
    function kljucNa(cx,cy,od=Object.keys(svetla)){const r=kutija.getBoundingClientRect();if(cx<r.left||cx>r.right||cy<r.top||cy>r.bottom)return null;const x=(cx-r.left)/poz.k+poz.x0,y=(cy-r.top)/poz.k+poz.y0;return od.find(id=>{const[a,b,c,d]=svetla[id];return((x-a)/c)**2+((y-b)/d)**2<1;})||null;}
    return{poz,postavi,podesi,pocetak,dan,upali,mrkni,posvetli,prica,kvar,kljucNa,znaci,ugasiZrak(){zrak.innerHTML='';},svetlo:id=>svetla[id],
      ljubica(t,i,cilj){govornik='ljubica';crtajLjubicu(cilj?svetla[cilj]:null,i||'osmeh');poz.reci(t);},pogled(id){if(id)poz.gledaj(svetla[id][0],false,svetla[id][1]);else poz.gledaj(470);},osvetljeno:()=>osvetljeno,ugasi(){poz.ugasi();}};
  }
  return{LJUBICA,niz,kaze,sijalice,zvezde,okvir,snop,uHex,VECE,dvoriste};
})();
(()=>{
  const C=Crtezi,{P,O,S,K,E,R,G,L,T}=C,{niz,kaze,sijalice,zvezde,okvir,snop,uHex,VECE}=LampaAlat;

  /* ================= Три ствари о дворишту ================= */
  Strane.igre['lampa-dvoriste']=(()=>{
    let S0,poz,ploca,stanje,v,br,prov,lampi,radi,faza,zbir,pricano,greska,ishod,iPresude,vidjeno=0;const sl=Math.random,SVE=LampaSvet.TVRDNJE.length;
    // Које су тврдње већ биле, најстарије прво: памти се и кад се игра затвори, па следећи пут стигну нове.
    const videne=()=>(Array.isArray(Pamti.vece.tvrdnje)?Pamti.vece.tvrdnje:[]).filter(LampaSvet.mesto);
    const ZNAK={ist:'<i class="zn da"><svg viewBox="0 0 24 24"><path d="M5 12.500l4.700 4.700L19.500 7"/></svg></i>',laz:'<i class="zn ne"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg></i>'};
    const nadjena=()=>v.jednaLaz&&v.tvrdnje.some(t=>!t.istina&&prov.includes(t.id));
    function red(t,i){
      if(i>=pricano)return'<li class="tv ceka"></li>';
      const p=prov.includes(t.id),m=LampaSvet.mesto(t.id),kl=t.istina?'ist':'laz';
      if(faza==='kraj')return `<li class="tv ${kl}">${ZNAK[kl]}<div><p>${esc(t.istina?m.da:m.ne)}</p><small>${iPresude===i&&!v.jednaLaz?{posteno:'Лампа овде није стигла. „Не знам још” је прави одговор.',pogodak:'Погођено, а није се знало.',kvar:'Без лампе се то није могло знати.'}[ishod]:t.istina?'Кутија је овде била у праву.':'Ово је кутија измислила.'}</small></div></li>`;
      const dug=(o,ime,x='')=>`<button type="button" data-i="${i}" data-o="${o}" ${radi?'disabled':''} ${x}>${ime}</button>`;
      // Прво вече се само проверава: дугме „Измишљено!” стигне тек уз тврдњу коју је лампа ухватила. Друго вече је ту одмах, јер се закључује.
      const odg=faza!=='igra'?'':v.jednaLaz?(p?t.istina:br===1)?'':dug('laz','Измишљено!',p?'class="zove"':''):!p&&lampi<1?dug('da','Тачно')+dug('ne','Измишљено')+dug('neznam','Не знам<span> још</span>'):'';
      return `<li class="tv${p?' prov '+kl:''}${i>=vidjeno?' novo':''}"><button type="button" class="svetli${br===1&&lampi===v.lampi&&!radi?' zove':''}" data-lampa="${t.id}" ${radi||p||lampi<1?'disabled':''} aria-label="Провери лампом: ${esc(t.tekst)}">${p?ZNAK[kl]:C.svg('-24 -20 66 40',C.lampa(lampi<1?'#cfc4a8':'#ffcc33'))}</button>
        <div><p>„${esc(t.tekst)}${p?'”':`<span class="uz"> ${esc(t.uzvik)}</span>”`}${p?` <mark>${esc(t.istina?m.da:m.ne)}</mark>`:''}</p>${odg?`<div class="odg" role="group">${odg}</div>`:''}</div></li>`;
    }
    function crtaj(){
      stanje.innerHTML=`<span class="zbir">${zvezde(zbir,3)}</span>`;
      ploca.querySelector('.vrh').innerHTML=`<b>${VECE[br]}</b>${sijalice(lampi)}`;
      ploca.querySelector('.tvrdnje').innerHTML=v.tvrdnje.map(red).join('');
      vidjeno=pricano;const g=ploca.querySelector('.gotovo');g.textContent=br<3?VECE[br+1]:'Крај';g.hidden=faza!=='kraj';
    }
    function uput(){
      if(!v.jednaLaz)return kaze(ploca,lampi<1?'Лампи више нема. <b>Шта је са овом у мраку?</b>':`Вечерас се не зна колико је измислила, <b>а можда и ништа</b>. ${lampi===2?'Лампе су две.':'Још једна лампа.'}`);
      if(nadjena())return kaze(ploca,'Кутија каже једно, а лампа показује друго. Додирни <b>„Измишљено!”</b>','smeh');
      const tacne=v.tvrdnje.filter(t=>t.istina&&prov.includes(t.id)).length;
      if(tacne===2)return kaze(ploca,'Две су тачне. <b>Која је онда измишљена?</b>','smeh');
      if(br===1)return kaze(ploca,prov.length?'Ова је тачна. <b>Провери следећу.</b>':'Две су тачне, а <b>једну је кутија измислила</b>. Додирни лампу и провери.');
      kaze(ploca,prov.length?'Ова је тачна. Остале су две тврдње и <b>једна лампа</b>.':'Опет је једна измишљена, али <b>лампе су две</b>.');
    }
    async function novo(){
      v=LampaSvet.vece(br,sl,videne());Pamti.vece.tvrdnje=videne().concat(v.tvrdnje.map(t=>t.id)).slice(-SVE);Pamti.sacuvaj();
      prov=[];lampi=v.lampi;faza='igra';radi=true;pricano=0;vidjeno=0;greska=false;ishod=null;iPresude=null;S0.postavi(v,sl);kaze(ploca,'Кутија каже три ствари о дворишту. <b>Слушај.</b>');crtaj();
      const ok=await Film.radnja(async()=>{await Film.cekaj(500);for(let i=0;i<3;i++){const t=v.tvrdnje[i];S0.pogled(t.id);pricano=i+1;crtaj();await S0.prica(`${t.tekst} ${t.uzvik}`);await Film.cekaj(poz.citanje(t.tekst+t.uzvik)-500);}S0.pogled();});
      if(!ok&&!Film.greska)return;pricano=3;radi=false;Film.brzina=1;poz.reci('');uput();crtaj();
    }
    const pokazi=async(t,brzo)=>{const m=LampaSvet.mesto(t.id);await S0.posvetli(t.id,brzo);if(!prov.includes(t.id))prov.push(t.id);crtaj();S0.ljubica(t.istina?m.da:!brzo&&m.vise||m.ne,t.istina?'osmeh':'smeh');await Film.cekaj(brzo?1300:poz.citanje(m.ne)+300);};
    async function proveri(id){
      if(radi||faza!=='igra'||prov.includes(id)||lampi<1)return;radi=true;lampi--;poz.reci('');crtaj();
      const ok=await Film.radnja(async()=>{await pokazi(v.tvrdnje.find(t=>t.id===id));S0.pogled();});
      if(!ok&&!Film.greska)return;radi=false;Film.brzina=1;poz.reci('');uput();crtaj();
    }
    // Прва два вечера: један додир и одлука је донета. Ако је оптужена тачна тврдња, светло се упали и тражи се даље, само без звездице.
    async function optuzi(i){
      if(radi||faza!=='igra')return;const t=v.tvrdnje[i],o=LampaSvet.optuzi(v,prov,i),gledano=prov.includes(t.id);radi=true;crtaj();
      if(!o.tacno){greska=true;
        const ok=await Film.radnja(async()=>{await S0.prica('Ха! То је тачно.');await Film.cekaj(700);poz.reci('');await pokazi(t);S0.pogled();});
        if(!ok&&!Film.greska)return;radi=false;Film.brzina=1;poz.reci('');uput();crtaj();return;}
      const zv=o.zvezda&&!greska;ishod=greska?'kasnije':!o.zna?'pogodak':gledano?'vidjeno':'zakljuceno';
      await razresi(zv);
    }
    // Треће вече: лампи више нема, а једна тврдња је остала у мраку.
    async function presudi(i,o){if(radi||faza!=='igra'||lampi>0||prov.includes(v.tvrdnje[i].id))return;radi=true;crtaj();const r=LampaSvet.presudi(v,i,o);ishod=r.ishod;iPresude=i;await razresi(r.zvezda);}
    async function razresi(zv){
      faza='otkriva';kaze(ploca,'Сад лампа иде свуда, па се види све.');crtaj();
      const ok=await Film.radnja(async()=>{for(const t of v.tvrdnje.filter(t=>!prov.includes(t.id))){await pokazi(t,true);poz.reci('');}
        S0.pogled();if(v.tvrdnje.some(t=>!t.istina))await S0.kvar();else{await S0.prica('Вечерас је све било тачно!');await Film.cekaj(900);}});
      if(!ok&&!Film.greska)return;if(zv)zbir++;faza='kraj';radi=false;Film.brzina=1;poz.reci('');
      kaze(ploca,(zv?'<b>Звездица!</b> ':'')+{vidjeno:'Прво провера, па онда одлука.',zakljuceno:'Две су биле тачне, па се за трећу зна и без лампе.',pogodak:v.jednaLaz?'Погођено, без провере. Звездица је за оно што се зна.':'Погођено, без провере. Звездица је за „Не знам још”.',kasnije:'Нађена је. За звездицу прво провери, па онда кажи.',posteno:'Без провере се не зна, и то је у реду рећи.',kvar:'Лампа тамо није стигла. За звездицу је „Не знам још”.'}[ishod],zv?'smeh':'osmeh');Zvuk(zv?'uspeh':'gotovo');if(zv)zraci(ploca);crtaj();
    }
    async function kraj(){
      Pamti.predjeno.dvoriste=(Pamti.predjeno.dvoriste||0)+1;Pamti.vece.dvoriste=Math.max(Math.min(3,Pamti.vece.dvoriste||0),zbir);Pamti.sacuvaj();
      const r=await zavrsna({naslov:`Звездица: ${zbir}/3`,tekst:'Кутија и тачно и измишљено каже истим гласом. Зато је звездица за оно што је проверено и за „Не знам још” кад лампа није стигла.',slika:C.svg('-80 -156 160 170',R(-80,-156,160,170,0,'#4a3a94')+C.kutijaM(true)),
        dalje:{kuda:'lampa-sapat',ime:'Где се покварило?'},bez:{pravilo:'Кутија се сакрије и кутијским гласом каже три ствари о кући које могу одмах да се провере; две су тачне, а једну је измислила. Ловац викне „Лампа!”, каже у коју сумња и оде да провери: изброји, измери, отвори. Ако та ствар није тачна, Кутија се тресе: „Квар! Квар!”; ако јесте, Кутија каже која је измишљена, а онда се мењате.'}});
      if(ploca.isConnected&&r==='opet'){br=1;zbir=0;novo();}
    }
    return{tema:'lampa',otvori(g){let k;[k,ploca,stanje]=okvir(g,'Три ствари о дворишту');ploca.innerHTML='<div class="ruzica-kaze" role="status"></div><div class="vrh"></div><ol class="tvrdnje"></ol><button type="button" class="dugme glavno gotovo" hidden></button>';
        S0=LampaAlat.dvoriste(k);poz=S0.poz;poz.meri();br=1;zbir=0;
        ploca.addEventListener('click',e=>{let b;if(e.target.closest('.gotovo')){if(radi||faza!=='kraj')return;if(br<3){br++;novo();}else kraj();}else if((b=e.target.closest('[data-lampa]'))&&!b.disabled)proveri(b.dataset.lampa);else if((b=e.target.closest('[data-o]'))&&!b.disabled){if(b.dataset.o==='laz')optuzi(+b.dataset.i);else presudi(+b.dataset.i,b.dataset.o);}});
        k.addEventListener('click',e=>{if(radi){Film.brzina=Film.brzina>1?1:2.6;return;}if(faza!=='igra')return;const id=S0.kljucNa(e.clientX,e.clientY,v.tvrdnje.map(t=>t.id));if(id)proveri(id);});novo();},
      meri(){poz.meri();},zatvori(){if(S0)S0.ugasi();S0=null;},_proba:{get v(){return v;},get scena(){return S0;},get radi(){return radi;},get faza(){return faza;},get br(){return br;},get prov(){return prov;},get lampi(){return lampi;},get zbir(){return zbir;},get ishod(){return ishod;}}};
  })();

  /* ================= Где се покварило? ================= */
  const MESTA=[[168,372],[78,232],[136,88],[292,24],[472,24],[628,88],[686,232],[596,372]];
  function kolo(kutija){
    const poz=Pozornica(kutija,{sirina:764,najmanje:764,ceo:570});
    poz.sloj(`<defs><radialGradient id="poljana"><stop offset="0" stop-color="#5c4bb0"/><stop offset="1" stop-color="#2b1f66"/></radialGradient><clipPath id="bista"><rect x="-72" y="-90" width="144" height="152"/></clipPath></defs>${R(-900,-600,2564,1120,0,'#2b1f66')}${E(382,240,470,330,'url(#poljana)')}
      ${niz(26,i=>{const a=i*137.5*Math.PI/180,r=60+i*14,x=382+Math.cos(a)*r,y=230+Math.sin(a)*r*.72;return S(`M${x.toFixed(0)},${y.toFixed(0)} q-2,-9 -7,-12 M${x.toFixed(0)},${y.toFixed(0)} q1,-11 5,-14`,'#7a68cf',3);})}${[[40,-30],[230,-50],[380,-54],[560,-46],[730,-20],[30,470],[730,470]].map(([x,y])=>K(x,y,4,'#e8ff8a')+K(x,y,10,'#e8ff8a',0,'opacity=".25"')).join('')}`);
    const strele=poz.sloj(),zrak=poz.sloj(),deca=poz.sloj(),ljub=poz.sloj(),veze=poz.sloj(),buka=poz.sloj();
    let k=null,znam={},izbor=null,govori=null;const LX=382,LY=196;
    poz.glava(()=>govori==null?[LX,LY-58]:[MESTA[govori][0],MESTA[govori][1]-62]);
    const sred=i=>[[198,286],[198,176],[214,34],[382,40],[550,34],[566,176],[566,286]][i-1];
    function crtajDecu(izrazi={}){deca.innerHTML=LampaSvet.KRUG.map((ime,i)=>{const[x,y]=MESTA[i],z=znam[i];return `<g data-dete="${i}" transform="translate(${x} ${y})">${z?K(0,4,66,z==='isto'?'#8fdc8a':'#ff9b5c',4):K(0,4,60,'#43348c')}<g clip-path="url(#bista)">${C.poprsje(ime,izrazi[i]||(z==='kvar'?'cudo':'osmeh'))}</g>${R(-50,48,100,28,14,'#fffdf6',2.6)}${T(0,69,LampaSvet.IME[ime],21)}</g>`;}).join('');}
    function crtajVeze(akt){strele.innerHTML=MESTA.slice(1).map((b,j)=>{const a=MESTA[j],[sx,sy]=sred(j+1);return S(`M${a[0]},${a[1]} Q${sx},${sy} ${b[0]},${b[1]}`,'#a996f2',5,'stroke-dasharray="3 13"');}).join('');
      veze.innerHTML=akt===false?'':MESTA.slice(1).map((b,j)=>{const[x,y]=sred(j+1),s=izbor===j+1;return `<g data-veza="${j+1}" transform="translate(${x.toFixed(1)} ${y.toFixed(1)})">${K(0,0,38,'#000',0,'opacity="0"')}${K(0,0,s?27:22,s?'#ffcc33':'#fffdf6',3)}${T(0,s?10:8,'?',s?30:24)}</g>`;}).join('');}
    function crtajLjub(i,izraz){const c=i==null?null:MESTA[i],s=c&&c[0]<LX?-1:1,hx=LX+s*62*.86,hy=LY+56*.86,u=c?uHex(hx,hy,c[0],c[1]):-15;ljub.innerHTML=G(`translate(${LX} ${LY}) scale(.86)`,C.dete('ljubica',izraz||'osmeh',s>0?'lampaD':'lampaL'))+G(`translate(${hx} ${hy}) rotate(${u.toFixed(1)})${s<0?' scale(1 -1)':''}`,C.lampa());return[hx+Math.cos(u*Math.PI/180)*32,hy+Math.sin(u*Math.PI/180)*32];}
    const ime=i=>LampaSvet.KRUG[i];
    return{poz,
      postavi(kk){k=kk;znam={0:'isto',7:'kvar'};izbor=null;govori=null;zrak.innerHTML='';buka.innerHTML='';crtajDecu();crtajVeze();crtajLjub(null);poz.gledaj(382,true);poz.ocisti();},
      async kaze(i,t,p='osmeh'){govori=i;crtajDecu({[i]:p});poz.reci(t);await Film.cekaj(poz.citanje(t));},tiho(){govori=null;poz.reci('');crtajDecu();},
      async saputanje(){for(let i=1;i<8;i++){crtajDecu({[i-1]:'sapuce',[i]:'cudo'});Zvuk('sapat');strele.children[i-1]&&strele.children[i-1].setAttribute('stroke','#fff3a8');await Film.cekaj(230);}crtajDecu();crtajVeze();},
      async posvetli(i){const[lx,ly]=crtajLjub(i);Zvuk('lampa');await Film.traj(360,q=>{zrak.innerHTML=snop(lx,ly,MESTA[i][0],MESTA[i][1],64*q,64*q);},Film.IZLAZ);znam[i]=k.cuo[i]===k.papir?'isto':'kvar';crtajDecu();},
      ugasiLampu(){zrak.innerHTML='';crtajLjub(null);},
      biraj(j){izbor=j;crtajVeze();},
      async otkrij(){for(let i=1;i<7;i++){znam[i]=k.cuo[i]===k.papir?'isto':'kvar';crtajDecu();Zvuk('broj',i);await Film.cekaj(130);}crtajVeze(false);
        const[x,y]=sred(k.mesto),b={pas:()=>G('scale(1.1)',O('M-30,24 Q-34,-20 0,-24 Q34,-20 30,24 Q0,38 -30,24Z','#c98a4e',3)+O('M-28,-14 Q-46,-6 -40,20 Q-28,18 -24,-4Z','#8a5230',3)+O('M28,-14 Q46,-6 40,20 Q28,18 24,-4Z','#8a5230',3)+K(-11,-2,4,L)+K(11,-2,4,L)+E(0,9,7,5,'#3a2320')+O('M-9,17 Q0,20 9,17 Q8,32 0,32 Q-8,32 -9,17Z','#8a2433',2.6)),
          kamion:()=>R(-44,-22,56,38,5,'#2d63c8',3)+O('M12,-10 H32 L44,4 V16 H12Z','#ffcc33',3)+R(18,-5,14,10,2,'#bfe8f2',2)+K(-26,18,10,'#3a3f4a',3)+K(26,18,10,'#3a3f4a',3),
          kijanje:()=>C.svg('0 0 10 10','')&&P('M0,-34 L9,-13 L31,-20 L18,-2 L34,14 L12,12 L4,34 L-6,13 L-28,22 L-18,3 L-36,-10 L-13,-12Z','#ffcc33',`stroke="${L}" stroke-width="3"`)+T(0,7,'АПЋ!',18),
          bubanj:()=>O('M-32,-8 L-28,24 Q0,34 28,24 L32,-8Z','#e5364c',3)+E(0,-9,32,10,'#fff3d6',3)+S('M-26,0 L-14,26 L0,3 L14,26 L26,0','#ffcc33',3)+S('M-20,-40 L-6,-12 M24,-42 L8,-12',L,5)}[k.buka[0]];
        buka.innerHTML=`<g><g>${K(0,0,46,'#fffdf6',4)}${b()}</g></g>`;const e=buka.firstChild;Zvuk('bup');await Film.traj(420,q=>e.setAttribute('transform',`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${(q*1.05).toFixed(3)})`),Film.OPRUGA);},
      tacka(cx,cy){ // шта је додирнуто: дете или место између двоје
        const r=kutija.getBoundingClientRect(),x=(cx-r.left)/poz.k+poz.x0,y=(cy-r.top)/poz.k+poz.y0;let n=null,d=1e9;
        for(let j=1;j<8;j++){const[a,b]=sred(j),q=Math.hypot(x-a,y-b);if(q<44&&q<d){d=q;n={veza:j};}}MESTA.forEach(([a,b],i)=>{const q=Math.hypot(x-a,y-b-8)-14;if(q<60&&q<d){d=q;n={dete:i};}});return n;},
      tackaDeteta:i=>poz.kaEkranu(...MESTA[i]),tackaVeze:j=>poz.kaEkranu(...sred(j)),ugasi(){poz.ugasi();}};
  }
  Strane.igre['lampa-sapat']=(()=>{
    let S0,poz,ploca,stanje,k,br,upaljeno,izbor,radi,faza,nadjeno,lampi,videno=[];const sl=Math.random,I=LampaSvet.IME,Gn=LampaSvet.GEN;
    const N=LampaSvet.RECENICE.length,bile=()=>(Array.isArray(Pamti.vece.recenice)?Pamti.vece.recenice:[]).filter(i=>Number.isInteger(i)&&i>=0&&i<N); // које су реченице већ биле
    const ime=i=>I[LampaSvet.KRUG[i]],gen=i=>Gn[LampaSvet.KRUG[i]];
    function crtaj(){
      stanje.innerHTML=`<span class="zbir">${zvezde(1,1)}${nadjeno}/3</span>`;ploca.querySelector('.vrh').innerHTML=`<b>${['','Прва реченица','Друга реченица','Трећа реченица'][br]}</b>${sijalice(k.lampi-upaljeno.length)}`;
      const red=[0].concat(upaljeno.slice().sort((a,b)=>a-b),[7]);
      const novi=red.filter(i=>!videno.includes(i));videno=red;ploca.querySelector('.culo').innerHTML=red.map(i=>`<li class="${k.cuo[i]===k.papir?'isto':'kvar'}${novi.includes(i)?' novo':''}">${C.svg('-54 -62 108 112',C.glava(LampaSvet.KRUG[i]))}<span><small>${i===0?'На папиру':ime(i)+' чује'}</small>${esc(k.cuo[i])}</span></li>`).join('');
      const g=ploca.querySelector('.gotovo');g.textContent=faza==='kraj'?(br<3?'Следећа реченица':'Крај'):izbor?'Овде се покварило':'Готово!';g.disabled=radi||(faza!=='kraj'&&!izbor);
    }
    const uput=()=>kaze(ploca,izbor?`Између ${gen(izbor-1)} и ${gen(izbor)}. <b>Је ли то место?</b>`:upaljeno.length>=k.lampi?'Лампе су потрошене. <b>Додирни упитник на месту где се покварило.</b>':upaljeno.length?'Осветли још неког или <b>додирни упитник</b> на месту где се покварило.':`${br===3?'Ова се покварила двапут. <b>Нађи прво место.</b> ':''}<b>Додирни дете</b> и лампа показује шта је чуло. Лампе су три.`);
    async function novo(){
      k=LampaSvet.krug(br,sl,bile());Pamti.vece.recenice=bile().concat(k.indeks).slice(-N);Pamti.sacuvaj();videno=[];upaljeno=[];izbor=null;radi=true;faza='igra';S0.postavi(k);uput();crtaj();
      const ok=await Film.radnja(async()=>{await Film.cekaj(400);await S0.kaze(0,k.papir,'smeh');S0.tiho();await S0.saputanje();await S0.kaze(7,k.cuo[7],'pita');S0.tiho();});
      if(!ok&&!Film.greska)return;radi=false;Film.brzina=1;crtaj();
    }
    async function osvetli(i){
      if(radi||i===0||i===7||upaljeno.includes(i)){if(!radi&&(i===0||i===7||upaljeno.includes(i))){Zvuk('nazad');radi=true;const ok=await Film.radnja(async()=>{await S0.kaze(i,k.cuo[i]);S0.tiho();});if(ok)radi=false;}return;}
      if(upaljeno.length>=k.lampi){Zvuk('ne');return;}
      radi=true;crtaj();const ok=await Film.radnja(async()=>{await S0.posvetli(i);upaljeno.push(i);crtaj();await S0.kaze(i,k.cuo[i],k.cuo[i]===k.papir?'smeh':'cudo');S0.tiho();S0.ugasiLampu();});
      if(!ok&&!Film.greska)return;radi=false;Film.brzina=1;uput();crtaj();
    }
    async function gotovo(){
      if(radi)return;if(faza==='kraj'){if(br<3){br++;novo();}else kraj();return;}if(!izbor)return;
      radi=true;crtaj();const tacno=izbor===k.mesto;
      const ok=await Film.radnja(async()=>{await S0.otkrij();await Film.cekaj(500);});if(!ok&&!Film.greska)return;
      if(tacno)nadjeno++;lampi+=upaljeno.length;faza='kraj';radi=false;Film.brzina=1;Zvuk(tacno?'uspeh':'gotovo');
      // Да ли се место знало из онога што је осветљено, или је погођено.
      const zna=(k.mesto===1||upaljeno.includes(k.mesto-1))&&(k.mesto===7||upaljeno.includes(k.mesto));
      kaze(ploca,`${tacno?zna?'Нађено!':'Погођено!':'Било је између '+gen(k.mesto-1)+' и '+gen(k.mesto)+'.'} Баш ту је ${k.buka[1]}, па се реч није добро чула.`,tacno?'smeh':'osmeh');crtaj();
    }
    async function kraj(){
      Pamti.predjeno.sapat=(Pamti.predjeno.sapat||0)+1;Pamti.vece.sapat=Math.max(Pamti.vece.sapat||0,nadjeno);Pamti.sacuvaj();
      const r=await zavrsna({naslov:`Нађено: ${nadjeno} од 3`,tekst:'Кад прва лампа иде на средину круга, пола места одмах отпада. Тако су три лампе увек довољне.',slika:C.svg('-80 -90 160 170',R(-80,-90,160,170,0,'#4a3a94')+C.poprsje('mracko','pita')+T(48,-48,'?',44,'#ffcc33')),
        dalje:{kuda:'lampa-obrnuto',ime:'Обрнуто'},bez:{pravilo:'Први запише реченицу од пет речи и шапне је суседу, само једном; тако иде у круг. Последњи је каже гласно, а први прочита папир: ако је стигла цела, сви сте победили и следећа је за једну реч дужа. Ако није, идете уназад и свако каже шта је чуо, док не нађете место где се покварила; следећи пут почиње сусед.'}});
      if(ploca.isConnected&&r==='opet'){br=1;nadjeno=0;lampi=0;novo();}
    }
    return{tema:'lampa',otvori(g){let kk;[kk,ploca,stanje]=okvir(g,'Где се покварило?');g.classList.add('sapat');ploca.innerHTML='<div class="ruzica-kaze" role="status"></div><div class="vrh"></div><ol class="culo"></ol><button type="button" class="dugme glavno gotovo">Готово!</button>';
        S0=kolo(kk);poz=S0.poz;poz.meri();br=1;nadjeno=0;lampi=0;
        ploca.addEventListener('click',e=>{if(e.target.closest('.gotovo'))gotovo();});
        kk.addEventListener('click',e=>{if(radi){Film.brzina=Film.brzina>1?1:2.6;return;}if(faza==='kraj')return;const t=S0.tacka(e.clientX,e.clientY);if(!t)return;if(t.veza){izbor=izbor===t.veza?null:t.veza;S0.biraj(izbor);Zvuk('karta');uput();crtaj();}else osvetli(t.dete);});novo();},
      meri(){poz.meri();},zatvori(){if(S0)S0.ugasi();S0=null;},_proba:{get k(){return k;},get radi(){return radi;},get faza(){return faza;},get br(){return br;},get scena(){return S0;},get upaljeno(){return upaljeno;},get nadjeno(){return nadjeno;}}};
  })();
})();

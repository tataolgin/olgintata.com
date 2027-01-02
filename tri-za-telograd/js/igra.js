/* „Три за Телоград”: ток игре, команде, звук, мапа нивоа и табле. */
(function(){
  'use strict';
  const TT=window.TT,TN=window.TN,TC=window.TC,TK=window.TK,TM=window.TM;
  const $=id=>document.getElementById(id);
  const KLJUC='tri-za-telograd';
  const Pamti={zvuk:true,zv:{},klik:0,izgled:''};      // klik: колико је пута дете кликом покренуло посебну сличицу
  try{const p=JSON.parse(localStorage.getItem(KLJUC)||'{}');if(p.zvuk===false)Pamti.zvuk=false;if(p.izgled==='kugle'||p.izgled==='predmeti')Pamti.izgled=p.izgled;if(p.klik>0)Pamti.klik=Math.min(9,Math.floor(+p.klik)||0);if(p.zv&&typeof p.zv==='object')for(const k in p.zv){const n=+p.zv[k];if(n>=1&&n<=3)Pamti.zv[k]=n;}}catch(e){}
  function snimi(){try{localStorage.setItem(KLJUC,JSON.stringify(Pamti));}catch(e){}}

  // ---------- звук: тонови без фајлова ----------
  const Zvuk=(()=>{
    let ctx=null,sum=null,poslT=-1,poslZid=0,poslStiglo=0,poslPad=0;
    function kontekst(){
      const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return null;
      const sad=performance.now();
      // После закључавања рачунара контекст уме да остане „укључен” а нем: време му стоји. Тада правимо нови.
      if(ctx){
        if(ctx.state==='closed')ctx=null;
        else if(ctx.state==='running'&&poslZid&&sad-poslZid>1500&&ctx.currentTime===poslT){try{ctx.close();}catch(e){}ctx=null;sum=null;}
      }
      if(!ctx){try{ctx=new AC();}catch(e){return null;}sum=null;}
      if(ctx.state!=='running'){try{const p=ctx.resume();if(p&&p.catch)p.catch(()=>{});}catch(e){}}
      poslT=ctx.currentTime;poslZid=sad;return ctx;
    }
    function ton(f,kad,traje,vrsta,jacina,f2){
      if(!Pamti.zvuk)return;const c=kontekst();if(!c)return;
      try{
        const t=c.currentTime+kad,o=c.createOscillator(),g=c.createGain();
        o.type=vrsta||'sine';o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+traje);
        g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(jacina||.12,t+.012);g.gain.exponentialRampToValueAtTime(0.0001,t+traje);
        o.connect(g);g.connect(c.destination);o.start(t);o.stop(t+traje+.03);
      }catch(e){}
    }
    function sus(kad,traje,f,jacina,f2,q){ // шум кроз филтер: удар, фијук
      if(!Pamti.zvuk)return;const c=kontekst();if(!c)return;
      try{
        if(!sum){sum=c.createBuffer(1,c.sampleRate*.6,c.sampleRate);const d=sum.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;}
        const t=c.currentTime+kad,b=c.createBufferSource(),fl=c.createBiquadFilter(),g=c.createGain();
        b.buffer=sum;fl.type='bandpass';fl.Q.value=q||1.2;fl.frequency.setValueAtTime(f,t);if(f2)fl.frequency.exponentialRampToValueAtTime(f2,t+traje);
        g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(jacina||.1,t+.015);g.gain.exponentialRampToValueAtTime(0.0001,t+traje);
        b.connect(fl);fl.connect(g);g.connect(c.destination);b.start(t);b.stop(t+traje+.05);
      }catch(e){}
    }
    const LESTVICA=[523,587,659,784,880,1047,1175,1319,1568,1760];
    return{
      probudi:kontekst,
      klik(){ton(620,0,.06,'triangle',.09,440);},
      izaberi(){ton(740,0,.05,'sine',.08,880);},
      zamena(){sus(0,.12,900,.05,2200,.8);ton(480,0,.08,'sine',.05,640);},
      ne(){ton(220,0,.13,'triangle',.09,160);ton(180,.09,.14,'triangle',.08,130);},
      spoj(talas){const f=LESTVICA[Math.min(talas-1,LESTVICA.length-1)];ton(f,0,.18,'triangle',.12);ton(f*1.5,.05,.22,'sine',.07);ton(f*2,.1,.2,'sine',.04);},
      stvorena(m){const n=m===5?[784,988,1319,1568]:m===4?[523,784,1047,1568,2093]:[1047,1319,1568,2093];n.forEach((f,i)=>ton(f,i*.05,.17,'sine',.08));
        if(m===4)sus(0,.5,300,.1,1500,.6);else if(m===3)sus(0,.4,500,.07,2600,2.5);else if(m<3)sus(0,.12,5200,.07,2600,.8);},
      munja(){sus(0,.1,6000,.16,2200,.7);sus(.05,.34,3200,.09,900,.6);ton(1700,0,.14,'sawtooth',.05,160);ton(95,.03,.3,'triangle',.16,45);},
      vihor(){sus(0,.34,320,.13,2600,2.2);sus(.3,.26,2600,.12,260,1.4);ton(180,0,.42,'sine',.07,620);ton(140,.42,.2,'sine',.14,50);},
      vatra(){sus(0,.55,260,.2,1100,.5);sus(.1,.5,1400,.08,500,.8);ton(70,0,.5,'triangle',.18,42);[0,.07,.14,.21].forEach((k,i)=>sus(.16+k,.16,900+i*220,.08,300,1));},
      skok(){ton(240,0,.1,'sine',.1,170);ton(300,.1,.3,'sine',.12,760);},
      ham(){sus(0,.09,520,.16,180,.9);ton(190,0,.12,'triangle',.16,95);ton(120,.1,.14,'sine',.12,180);ton(880,.2,.12,'sine',.05,1175);},
      pad(){const s=performance.now();if(s-poslPad<70)return;poslPad=s;ton(210,0,.05,'sine',.05,150);},
      stiglo(){const s=performance.now();if(s-poslStiglo<55)return;poslStiglo=s;ton(1500+Math.random()*500,0,.05,'sine',.035);},
      stanica(){[659,784,1047,1319].forEach((f,i)=>ton(f,i*.09,.26,'triangle',.11));},
      am(){ton(300,.45,.18,'sawtooth',.08,120);sus(.5,.16,300,.14,120,.8);[784,1047,1319].forEach((f,i)=>ton(f,.75+i*.09,.26,'triangle',.1));},
      putuj(){sus(0,.9,500,.06,1500,.6);ton(392,.1,.2,'sine',.05,523);},
      zvonce(){ton(1319,0,.25,'sine',.08);ton(1760,.1,.35,'sine',.07);},
      pumpa(){ton(90,0,.16,'sine',.22,55);ton(90,.2,.18,'sine',.2,50);[784,988,1175].forEach((f,i)=>ton(f,.32+i*.07,.24,'triangle',.09));},
      sat(n){ton(n<=1?520:400,0,.07,'square',.04);if(n<=1)ton(520,.11,.07,'square',.04);},
      brlja(){sus(0,.4,400,.16,140,.6);ton(160,0,.3,'sawtooth',.05,80);},
      vetar(){sus(0,.55,380,.13,1500,1.6);sus(.35,.6,1300,.11,300,1.8);},
      metla(n){for(let i=0;i<Math.min(4,n||2);i++)sus(i*.13,.12,2400,.08,4200,.7);ton(1047,.3,.2,'sine',.06);ton(1568,.4,.25,'sine',.05);},
      mreza(){for(let i=0;i<5;i++){sus(i*.07,.07,1800+i*300,.05,3200,1.5);ton(523+i*88,i*.07,.12,'triangle',.05);}},
      vrata(){[0,.11,.22].forEach(k=>{sus(k,.07,2600,.08,900,1.4);ton(330,k,.08,'square',.03,240);});},
      otkljucaj(){sus(0,.05,3800,.1,1800,2);ton(988,.05,.12,'triangle',.09);ton(1480,.13,.2,'sine',.08);},
      tok(){sus(0,.32,420,.06,1100,1.3);},
      paketi(){[0,.1,.2].forEach((k,i)=>{ton(200+i*40,k,.1,'triangle',.12,130);sus(k,.06,700,.07,300,1);});ton(880,.3,.2,'sine',.05);},
      isporuka(n){ton(260,0,.14,'triangle',.13,120);sus(.02,.12,500,.1,200,.9);for(let i=0;i<Math.min(3,n||1);i++)[784,1047,1568].forEach((f,j)=>ton(f,.14+i*.1+j*.07,.24,'triangle',.08));},
      dah(n){sus(0,.16,n<=1?900:600,.05,n<=1?1500:900,2);ton(n<=1?740:590,0,.08,'sine',.04);},
      udah(){sus(0,.5,300,.13,1700,1.4);[523,659,880,1175].forEach((f,i)=>ton(f,.12+i*.07,.24,'sine',.07));},
      puf(){sus(0,.12,700,.07,300,.8);},
      mesaj(){sus(0,.5,800,.07,2400,.7);},
      vatromet(){sus(0,.22,1600,.06,500,.9);ton(1568+Math.random()*400,0,.15,'sine',.04);},
      pobeda(){[523,659,784,1047,784,1047,1319].forEach((f,i)=>ton(f,i*.12,.34,'triangle',.12));},
      zvezda(i){ton([880,1109,1319][i]||1319,0,.3,'sine',.11);ton(([880,1109,1319][i]||1319)*2,.03,.3,'sine',.05);},
      nema(){ton(392,0,.25,'triangle',.09,330);ton(294,.22,.4,'triangle',.09,247);}
    };
  })();

  // ---------- слике ----------
  const slike={mapa:new Image(),plavka:new Image(),mracko:new Image(),z:{}};
  slike.mapa.src='slike/mapa.webp';slike.plavka.src='slike/plavka.webp';slike.mracko.src='slike/mracko.webp';
  for(const ime in TN.ZITELJI){const n=TN.ZITELJI[ime].s;if(!slike.z[n]){const im=new Image();im.src='slike/z'+String(n).padStart(2,'0')+'.webp';slike.z[n]=im;}}

  const platno=$('platno'),crt=TC.napravi(platno,slike);
  let s=null,niv=null,tabla='mapa',izabran=-1,kursor=-1,vuce=null,savet=null,mir=0,ceka=false,vreme=0,trazenSavet=false,potezaOvde=0,pregled=null,staOd=null;
  const indeks=id=>TN.NIVOI.findIndex(n=>n.id===id);
  function sledeciNivo(){for(const n of TN.NIVOI)if(!Pamti.zv[n.id])return n;return null;}
  function uzivo(t){$('uzivo').textContent=t;}

  // ---------- игра ----------
  function pokreni(n){
    niv=n;s=TT.nova(niv);izabran=-1;kursor=-1;vuce=null;savet=null;trazenSavet=false;potezaOvde=0;mir=performance.now();
    crt.novaIgra(s,niv);$('nivo-ime').textContent=niv.id+'. '+niv.ime;
    otvori(null);velicina();
    const st=niv.stanice[0];uzivo('Вожња '+niv.id+', '+niv.ime+'. Прва станица: '+TN.MESTA[st.mesto].ime+'.');
  }
  function probaj(a,b){
    if(!s||s.kraj||crt.zauzet()||tabla!==null)return false;
    if(a===b?!TT.mozeKlik(s,a):!TT.susedi(a,b))return false;
    const r=TT.potez(s,a,b);
    izabran=-1;vuce=null;
    if(!r.ok){crt.odbij(a,b);Zvuk.ne();mir=performance.now();return false;}
    if(r.klik&&Pamti.klik<9){Pamti.klik++;snimi();}
    crt.pusti(r.koraci);savet=null;trazenSavet=false;potezaOvde++;mir=performance.now();
    return true;
  }
  crt.na=(sta,a,b)=>{
    switch(sta){
      case 'zamena':Zvuk.zamena();break;
      case 'klik-moc':Zvuk.izaberi();break;
      case 'spoj':Zvuk.spoj(a);break;
      case 'moc':if(a==='red'||a==='kol'||a==='krst'||a==='krst3')Zvuk.munja();else if(a==='vatra'||a==='sve')Zvuk.vatra();else if(a==='gutac')Zvuk.skok();else Zvuk.vihor();break;
      case 'am':Zvuk.ham();break;
      case 'stvorena':Zvuk.stvorena(a);uzivo(TM.MOC[a].ime+' је на табли.');break;
      case 'pad':Zvuk.pad();break;
      case 'stiglo':Zvuk.stiglo();break;
      case 'stanica':if(a==='uljez'){Zvuk.am();uzivo('Гутачи су прогутали уљеза.');}else{Zvuk.stanica();const st=niv.stanice[b];uzivo(st.ko.map(o=>o.z).join(' и ')+': стигло је све.');}break;
      case 'putuj':Zvuk.putuj();break;
      case 'stigao':{Zvuk.zvonce();const st=niv.stanice[a];uzivo('Станица '+TN.MESTA[st.mesto].ime+'. '+(st.uljez?'Уљез! Треба '+st.uljez.n+' Ипсилонки.':st.ko.map(o=>o.z+': треба '+o.n+', '+TN.KAMEN[o.v].ime+'.').join(' ')));break;}
      case 'pumpa':Zvuk.pumpa();break;
      case 'tovar-pun':Zvuk.zvonce();break;
      case 'sat':Zvuk.sat(a);break;
      case 'brlja':Zvuk.brlja();break;
      case 'vetar':Zvuk.vetar();uzivo('Ветар је нанео прашину.');break;
      case 'pometi':Zvuk.metla(4);break;
      case 'puf':Zvuk.puf();break;
      case 'mreza':Zvuk.mreza();uzivo('Зидари су исплели мрежу. Споји сличице преко ње.');break;
      case 'vrata':Zvuk.vrata();uzivo('Неке сличице су иза врата. Доведи им две исте.');break;
      case 'otkljucaj':Zvuk.otkljucaj();break;
      case 'tok-pocni':Zvuk.vetar();uzivo('Ред сада плови после сваког потеза.');break;
      case 'tok':Zvuk.tok();break;
      case 'paketi':Zvuk.paketi();uzivo('На табли су пакети. Споји сличице испод пакета да сиђе до дна.');break;
      case 'isporuka':Zvuk.isporuka(a);uzivo(a>1?'Пакети су испоручени.':'Пакет је испоручен.');break;
      case 'dah-pocni':Zvuk.udah();uzivo('Мехови дишу. Сваки '+(a===3?'трећи':a+'.')+' потез сличице у мехурићима постану кисеоник.');break;
      case 'dah':Zvuk.dah(a);break;
      case 'udah':Zvuk.udah();break;
      case 'mesaj':Zvuk.mesaj();break;
      case 'prasak-mali':Zvuk.vatromet();break;
      case 'kraj-pocetak':if(a==='uspeh')Zvuk.pobeda();else Zvuk.nema();break;
      case 'kraj':if(a==='uspeh')krajUspeh(b);else krajNema();break;
      case 'slobodno':mir=performance.now();break;
    }
  };

  // ---------- табле ----------
  const TABLE=['mapa','kartica','sta','kraj','nema','izlaz'];
  function otvori(id){
    tabla=id;for(const t of TABLE)$(t).hidden=!(t===id||(t==='mapa'&&(id==='kartica'||id==='sta'&&staOd==='mapa')));
    if(id&&id!=='mapa'){const k=$(id).querySelector('.glavno');if(k)setTimeout(()=>{try{k.focus({preventScroll:true});}catch(e){}},40);uklopi();}
    if(id===null)setTimeout(()=>{try{platno.focus({preventScroll:true});}catch(e){}},40);
  }
  // Табла мора да стане на екран: стежемо је корак по корак док не стане.
  function uklopi(){
    if(!tabla||tabla==='mapa')return;const k=$(tabla).querySelector('.kutija');if(!k)return;
    for(let i=1;i<=4;i++)k.classList.remove('s'+i);
    for(let i=1;i<=4&&k.scrollHeight>k.clientHeight+1;i++)k.classList.add('s'+i);
  }
  function zvezdice(el,z,sija){
    el.textContent='';for(let i=0;i<3;i++){const e=document.createElement('span');e.textContent='★';if(i>=z)e.className='nema';else if(sija)e.className='sija';el.append(e);}
    el.setAttribute('aria-label',z+' од 3 звездице');
  }
  function slicica(v,px){const c=document.createElement('canvas');c.width=c.height=px*2;const g=c.getContext('2d'),crt_=()=>{g.clearRect(0,0,c.width,c.height);TK.stavi(g,v,px,px,px*1.52,1);};crt_();c.ponovo=crt_;if(!TK.spremno)TK.kadSpremno(crt_);return c;}
  // Рецепт на картици: од чега настаје моћ коју ова вожња показује. Слика се креће.
  const RECEPT={gutac:{m:5,v:'hra',p:[[0,0],[1,0],[0,1],[1,1]]},munja:{m:1,v:'vod',p:[[0,0],[1,0],[2,0],[3,0]]},vihor:{m:3,v:'kis',p:[[0,0],[1,0],[2,0],[1,1],[1,2]]},vatra:{m:4,v:'sve',p:[[0,0],[1,0],[2,0],[3,0],[4,0]]},
    // две моћи: par су саме моћи, а sta каже шта се после види на малој табли
    dvaGutaca:{par:[[5,'gutac'],[5,'gutac']],sta:'gutaci'},dveMunje:{par:[[1,'sec'],[2,'kis']],sta:'krst'},gutacNosi:{par:[[1,'hra'],[5,'gutac']],sta:'nosi'},
    munjaVihor:{par:[[1,'kal'],[3,'hra']],sta:'krst3'},vatraMunja:{par:[[4,'vatra'],[2,'kal']],sta:'munje'},dveVatre:{par:[[4,'vatra'],[4,'vatra']],sta:'sve'}};
  const plocica=(g,x,y,v)=>{g.fillStyle='#2c2377';g.beginPath();if(g.roundRect)g.roundRect(x-v/2+1,y-v/2+1,v-2,v-2,v*.22);else g.rect(x-v/2+1,y-v/2+1,v-2,v-2);g.fill();};
  const strelica=(g,x,y)=>{g.strokeStyle='#b25a00';g.lineWidth=4;g.lineCap='round';g.lineJoin='round';g.beginPath();g.moveTo(x-11,y);g.lineTo(x+9,y);g.moveTo(x+2,y-7);g.lineTo(x+10,y);g.lineTo(x+2,y+7);g.stroke();};
  // Две моћи једна поред друге, па стрелица, па мала табла ове вожње на којој се види докле заједно стигну.
  function crtajPar(g,r,t,dpr,obl){
    const H=72,v=44,e=Math.max(0,Math.sin(t*.0042))*5,k={g,c:38,dpr,mirno:false},ciklus=(t%2600)/2600,sad=Math.min(1,Math.max(0,(ciklus-.12)/.42)),gasi=ciklus>.86?1-(ciklus-.86)/.14:1;
    plocica(g,33,H/2,v);plocica(g,33+v,H/2,v);
    TM.mocna(k,r.par[1][0],r.par[1][1],{x:33+v-e,y:H/2,sk:1,a:1,t,id:2});TM.mocna(k,r.par[0][0],r.par[0][1],{x:33+e,y:H/2,sk:1,a:1,t,id:1});
    strelica(g,122+Math.sin(t*.005)*2,H/2);
    const c=11,x0=148,y0=(H-TT.H*c)/2,ima=i=>obl.ima[i],X=TT.X,Y=TT.Y,sr=TT.I(3,2),S=i=>[x0+(X(i)+.5)*c,y0+(Y(i)+.5)*c];
    const cilj=[TT.I(1,2),TT.I(5,3),TT.I(3,4)],istih=[TT.I(1,3),TT.I(4,2),TT.I(5,4)];
    const polje=i=>{ // [кад засија (0–1), боја]
      const dx=Math.abs(X(i)-3),dy=Math.abs(Y(i)-2),d=Math.max(dx,dy)/4.2;
      if(r.sta==='krst')return dx===0||dy===0?[d,'#6fd0ff']:null;
      if(r.sta==='krst3')return dx<=1||dy<=1?[d,dx<=1&&dy<=1?'#5cf0bd':'#6fd0ff']:null;
      if(r.sta==='sve')return[Math.hypot(dx,dy)/4.6,'#ffb13d'];
      if(r.sta==='nosi')return Y(i)===3?[.35+Math.abs(X(i)-5)/9,'#6fd0ff']:null;
      if(r.sta==='munje'){for(let j=0;j<istih.length;j++)if(j%2?X(i)===X(istih[j]):Y(i)===Y(istih[j]))return[.2+(Math.abs(X(i)-X(istih[j]))+Math.abs(Y(i)-Y(istih[j])))/9,'#6fd0ff'];return null;}
      return null;};
    for(let i=0;i<TT.N;i++){if(!ima(i))continue;const [x,y]=S(i),q=polje(i),s=q?Math.min(1,Math.max(0,(sad-q[0]*.8)*5))*gasi:0;
      g.fillStyle='#2c2377';g.fillRect(x-c/2+.5,y-c/2+.5,c-1,c-1);if(s>0){g.globalAlpha=s;g.fillStyle=q[1];g.fillRect(x-c/2+.5,y-c/2+.5,c-1,c-1);g.globalAlpha=1;}}
    const mali={g,c:20,dpr,mirno:true},gut=(i,a)=>{const [x,y]=S(i);g.globalAlpha=a;TM.kadar(mali,'gutac',a<1?13:0,TM.SIR.gutac,x,y-(1-a)*9,.85+.25*a);g.globalAlpha=1;};
    if(r.sta==='gutaci')cilj.forEach((i,j)=>gut(i,Math.min(1,Math.max(0,sad*3.4-j*.8))*gasi));
    if(r.sta==='nosi')gut(TT.I(5,3),Math.min(1,sad*3)*gasi);
    if(r.sta==='munje')for(const i of istih){const [x,y]=S(i);TK.stavi(g,'kal',x,y,c*1.25,dpr);}
  }
  /* Нова ствар на табли, у малом: мрежа се попуни, врата се отворе, ред отплови. Исто служи и у „Шта је шта”. */
  function crtajPolje(g,sta,t,dpr,W,H){
    const y=H/2,p=(t%3000)/3000,glava=(z,x,yy,r)=>{const im=slike.z[TN.ZITELJI[z].s];g.fillStyle='#ffe9c0';g.beginPath();g.arc(x,yy,r,0,7);g.fill();if(im&&im.complete&&im.naturalWidth){g.save();g.beginPath();g.arc(x,yy,r,0,7);g.clip();g.drawImage(im,x-r,yy-r,2*r,2*r);g.restore();}g.strokeStyle='#ff9d2e';g.lineWidth=2.5;g.beginPath();g.arc(x,yy,r,0,7);g.stroke();};
    const meko=(a,b)=>{const q=Math.min(1,Math.max(0,(p-a)/(b-a)));return q*q*(3-2*q);};
    if(sta==='paket'){ // ред испод пакета се споји, пакет сиђе до дна и оде житељу
      const c=Math.min(22,(H-8)/3),n=3,siroko=W>120,x0=siroko?16:(W-n*c)/2,y0=(H-3*c)/2-2,puc=meko(.2,.32),pad=meko(.34,.5),izl=meko(.6,.72),nov=p>.9?(p-.9)/.1:0;
      for(let i=0;i<n;i++)for(let j=0;j<3;j++)plocica(g,x0+(i+.5)*c,y0+(j+.5)*c,c);
      TP.staza(g,x0+1.5*c,y0+c*(1+2*pad),y0+3*c,c,t);
      const gore=['kis','','kal'],dno=['sve','vod','sec'];
      for(let i=0;i<n;i++){const x=x0+(i+.5)*c;
        if(i!==1)TK.stavi(g,gore[i],x,y0+(.5+pad)*c,c*.84,dpr);
        if(puc<1)TK.stavi(g,'hra',x,y0+1.5*c,c*.84*(1-puc),dpr);if(nov>0)TK.stavi(g,'hra',x,y0+1.5*c,c*.84*nov,dpr);
        if(i!==1)TK.stavi(g,dno[i],x,y0+2.5*c,c*.84,dpr);}
      if(izl<1){g.globalAlpha=1-izl;TK.stavi(g,'paket',x0+1.5*c,y0+(.5+2*pad+izl*.8)*c,c*.95,dpr);g.globalAlpha=1;}
      if(nov>0){g.globalAlpha=nov;TK.stavi(g,'paket',x0+1.5*c,y0+.5*c,c*.95,dpr);g.globalAlpha=1;}
      TP.izlaz(g,x0+1.5*c,y0+3*c+1,c*1.3,t);
      if(siroko){strelica(g,112+Math.sin(t*.005)*2,y);glava('Ига',168,y,25);const a=p>.9?1-nov:meko(.66,.78);if(a>0){g.globalAlpha=a;TK.stavi(g,'paket',199,y+13,29,dpr);g.globalAlpha=1;}}
      return;
    }
    if(sta==='dah'){ // прстен се пуни три пута, па сличица у мехурићу постане кисеоник
      const siroko=W>120,c=siroko?44:Math.min(W,H)*.9,n=siroko?3:1,x0=(W-n*c)/2,k=Math.min(3,Math.floor(p/.2)),uz=p>=.6?Math.min(1,(p-.6)/.16):1,d={svakih:3,sat:p>=.6?(p>.76?3:0):3-k,t0:0,tT:t-(p-k*.2)*3000,uT:p>=.6&&p<.76?t-uz*560:0};
      const vr=p>.93?1-(p-.93)/.07:1,kis=p>=.66&&p<.96,puc=siroko?meko(.82,.92):0;
      for(let i=0;i<n;i++){const x=x0+(i+.5)*c,sred=!siroko||i===1;plocica(g,x,y,c);if(sred)TP.mehur(g,c,x,y,false,d,t,t);
        const sk=p>.93&&siroko?1-vr:1-puc;if(sk>.02)TK.stavi(g,sred&&!kis?'hra':'kis',x,y,c*.84*(siroko?sk:1),dpr);
        if(sred)TP.mehur(g,c,x,y,true,d,t,t);}
      return;
    }
    if(sta==='zelje'){ // два житеља чекају у исто време, сваки своје
      const siroko=W>120,par=siroko?[['Инсулин','sec',62],['Црвена зрнца','kis',168]]:[['Инсулин','sec',18],['Црвена зрнца','kis',44]],r=siroko?25:15;
      par.forEach(([z_,v,x],j)=>{const a=meko(.12+j*.3,.3+j*.3),e=p>.94?0:a;glava(z_,x,siroko?y:y-8,r);
        g.strokeStyle='#35d068';g.lineWidth=siroko?5:3.5;g.lineCap='round';if(e>0){g.beginPath();g.arc(x,siroko?y:y-8,r+(siroko?4:2),-Math.PI/2,-Math.PI/2+Math.PI*2*e);g.stroke();}
        TK.stavi(g,v,siroko?x+25:x,siroko?y+20:y+18,siroko?26:19,dpr);});
      return;
    }
    if(sta==='tok'){
      const c=Math.min(42,H*.6),n=Math.max(3,Math.floor((W-14)/c)),x0=(W-n*c)/2,R=['kal','hra','kis','sve','sec'],kor=Math.floor(t/1100),e=Math.min(1,Math.max(0,(t%1100)/1100*2.2-1.2)),f=e*e*(3-2*e);
      TP.tok(g,x0,x0+n*c,y,c,1,t);g.save();g.beginPath();g.rect(x0,0,n*c,H);g.clip();
      for(let i=-1;i<n;i++)TK.stavi(g,R[(((i-kor)%5)+5)%5],x0+(i+.5+f)*c,y,c*.84,dpr);g.restore();return;
    }
    const siroko=W>120,c=siroko?34:Math.min(W,H)*.9,v=sta==='mreza'?'kal':'sec',x0=siroko?14:(W-c)/2;
    const gotovo=Math.min(1,Math.max(0,(p-.45)*5)),vr=p>.93?1-(p-.93)/.07:1;
    if(!siroko){ // мала сличица: сама мрежа или сама врата са шећером иза њих
      plocica(g,W/2,y,c);if(sta==='mreza'){TP.mreza(g,c,dpr,W/2,y);}else{TK.stavi(g,v,W/2,y,c*.86,dpr);TP.vrata(g,c,dpr,W/2,y,1,Math.min(1,Math.max(0,(p-.6)*4))*(p<.95?1:0));}return;
    }
    for(let i=0;i<3;i++){const x=x0+(i+.5)*c;plocica(g,x,y,c);if(sta==='mreza')TP.mreza(g,c,dpr,x,y);TK.stavi(g,v,x,y,c*.84,dpr);if(sta==='vrata'&&i===2)TP.vrata(g,c,dpr,x,y,1,0);}
    strelica(g,136+Math.sin(t*.005)*2,y);
    const C=sta==='mreza'?22:48;g.globalAlpha=vr;
    if(sta==='mreza')for(let i=0;i<3;i++){const x=166+i*C-4,s=Math.min(1,Math.max(0,gotovo*3-i));plocica(g,x,y,C);if(s>0)TP.popunjeno(g,C,x,y,s);if(s<1)TP.mreza(g,C,dpr,x,y,1,1-s);}
    else{plocica(g,190,y,C);TK.stavi(g,v,190,y,C*.84,dpr);if(gotovo<1)TP.vrata(g,C,dpr,190,y,1,gotovo);}
    g.globalAlpha=1;
  }
  function crtajRecept(moc,t){
    const c=$('kartica-recept'),r=RECEPT[moc],dpr=Math.min(window.devicePixelRatio||1,2),W=230,H=72;
    if(c.width!==W*dpr){c.width=W*dpr;c.height=H*dpr;}
    const g=c.getContext('2d');g.setTransform(dpr,0,0,dpr,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';g.clearRect(0,0,W,H);
    if(!r){crtajPolje(g,moc,t,dpr,W,H);return;}
    if(r.par){crtajPar(g,r,t,dpr,TT.oblikOd(karticaNivo.oblik));return;}
    const kol=Math.max(...r.p.map(q=>q[0]))+1,red=Math.max(...r.p.map(q=>q[1]))+1,v=Math.min(30,(H-8)/red,118/kol),x0=64-kol*v/2,y0=H/2-red*v/2;
    for(const q of r.p){const x=x0+(q[0]+.5)*v,y=y0+(q[1]+.5)*v;plocica(g,x,y,v);TK.stavi(g,r.v,x,y,v*.84,dpr);}
    strelica(g,142+Math.sin(t*.005)*2,H/2);
    g.fillStyle='#241a66';g.beginPath();if(g.roundRect)g.roundRect(160,4,64,64,15);else g.rect(160,4,64,64);g.fill();
    TM.mocna({g,c:moc==='munja'?36:46,dpr,mirno:false},r.m,r.v,{x:192,y:moc==='vatra'?36:38,sk:1,a:1,t,id:1});
  }
  function uljezSlicica(){ // мали уљез за картицу и мапу
    const c=document.createElement('canvas');c.width=c.height=96;c.className='uljez';const g=c.getContext('2d');g.translate(48,50);
    g.fillStyle='#5d8f2c';g.strokeStyle='#2f4d14';g.lineWidth=3;g.lineJoin='round';g.beginPath();
    for(let i=0;i<11;i++){const a=i*Math.PI*2/11,b=a+Math.PI/11;g.lineTo(Math.cos(a)*42,Math.sin(a)*42);g.lineTo(Math.cos(b)*30,Math.sin(b)*30);}g.closePath();g.fill();g.stroke();
    const gr=g.createRadialGradient(-10,-12,3,0,0,32);gr.addColorStop(0,'#c6e56c');gr.addColorStop(.6,'#8bbf3f');gr.addColorStop(1,'#5d8f2c');g.fillStyle=gr;g.beginPath();g.arc(0,0,31,0,Math.PI*2);g.fill();g.stroke();
    g.fillStyle='#fff';g.beginPath();g.arc(-10,-4,7,0,7);g.arc(10,-4,7,0,7);g.fill();g.fillStyle='#1d2b10';g.beginPath();g.arc(-9,-3,3.2,0,7);g.arc(9,-3,3.2,0,7);g.fill();
    g.strokeStyle='#1d2b10';g.lineWidth=3;g.lineCap='round';g.beginPath();g.moveTo(-18,-15);g.lineTo(-5,-11);g.moveTo(18,-15);g.lineTo(5,-11);g.moveTo(-9,13);g.quadraticCurveTo(0,7,9,13);g.stroke();
    return c;
  }
  // ---------- „Шта је шта” ----------
  const staMoci=[],staPolja=[];
  function napraviSta(){
    const glava=(z)=>{const sp=document.createElement('span'),im=document.createElement('img');im.src='slike/z'+String(TN.ZITELJI[z].s).padStart(2,'0')+'.webp';im.alt='';im.loading='lazy';sp.append(im,z);return sp;};
    for(const q of TN.STA){
      const li=document.createElement('li'),d=document.createElement('div'),b=document.createElement('b'),o=document.createElement('p'),ko=document.createElement('div'),sl=slicica(q.v,31);
      sl.className='sl';b.textContent=q.ime;o.textContent=q.o;ko.className='ko';ko.append(q.glagol?q.glagol+':':q.ko.length>1?'треба им:':q.v==='ips'?'помаже им:':'треба им:');for(const z of q.ko)ko.append(glava(z));
      d.append(b,o,ko);li.append(sl,d);$('sta-lista').append(li);
    }
    for(const q of TN.MOCI){
      const li=document.createElement('li'),d=document.createElement('div'),b=document.createElement('b'),od=document.createElement('small'),o=document.createElement('p'),c=document.createElement('canvas');
      c.className='sl';c.width=c.height=124;b.textContent=q.ime;od.textContent=q.od;b.append(od);o.textContent=q.o;d.append(b,o);li.append(c,d);$('sta-moci').append(li);staMoci.push([c,q]);
    }
    for(const q of TN.TABLA){
      const li=document.createElement('li'),d=document.createElement('div'),b=document.createElement('b'),o=document.createElement('p'),c=document.createElement('canvas');
      c.className='sl';c.width=c.height=124;b.textContent=q.ime;o.textContent=q.o;d.append(b,o);li.append(c,d);$('sta-tabla').append(li);staPolja.push([c,q]);
    }
  }
  function crtajSta(t){const mirno=!!(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    staMoci.forEach(([c,q],i)=>{const g=c.getContext('2d');g.setTransform(2,0,0,2,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';g.clearRect(0,0,62,62);
      TM.mocna({g,c:q.m===1?34:44,dpr:2,mirno},q.m,q.v,{x:31,y:q.m===4?30:32,sk:1,a:1,t,id:i+1});});
    for(const [c,q] of staPolja){const g=c.getContext('2d');g.setTransform(2,0,0,2,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';g.clearRect(0,0,62,62);crtajPolje(g,q.v,mirno?0:t,2,62,62);}}
  function sta(od){staOd=od;for(const c of $('sta-lista').querySelectorAll('canvas'))c.ponovo(); // изглед је можда промењен
    otvori('sta');$('sta-klizi').scrollTop=0;Zvuk.klik();}
  function zatvoriSta(){const od=staOd;staOd=null;otvori(od==='mapa'?'mapa':null);mir=performance.now();}

  let karticaNivo=null;
  function kartica(n){
    karticaNivo=n;$('kartica-naslov').textContent=n.id+'. '+n.ime;
    const z=Pamti.zv[n.id]||0;zvezdice($('kartica-zvezde'),z,false);$('kartica-zvezde').hidden=!z;
    const ol=$('kartica-voznja');ol.textContent='';
    for(const st of n.stanice){
      const li=document.createElement('li'),opis=document.createElement('span'),malo=document.createElement('small');
      malo.textContent=TN.MESTA[st.mesto].ime;
      if(st.uljez){li.append(uljezSlicica());opis.append('Уљез',malo);li.append(opis,slicica('ips',30));const b=document.createElement('b');b.textContent=st.uljez.n;li.append(b);}
      else st.ko.forEach((o,j)=>{ // две жеље стану у исту картицу, једна до друге
        const d=st.ko.length>1?document.createElement('div'):li,im=document.createElement('img'),b=document.createElement('b'),op=j?document.createElement('span'):opis;
        im.src='slike/z'+String(TN.ZITELJI[o.z].s).padStart(2,'0')+'.webp';im.alt='';op.append(o.z);op.append(j?malo.cloneNode(true):malo);b.textContent=o.n;d.append(im,op,slicica(o.v,30),b);
        if(d!==li){li.className='dva';li.append(d);}});
      ol.append(li);
    }
    $('kartica-uvod').textContent=n.uvod;$('kartica-recept').hidden=!(n.moc||n.pokazi);
    $('kartica-potezi').textContent='Имаш '+n.potezi+' потеза. За три звездице треба да остане '+n.zvezde[1]+'.';
    otvori('kartica');Zvuk.klik();
  }
  function krajUspeh(z){
    const staro=Pamti.zv[niv.id]||0;if(z>staro){Pamti.zv[niv.id]=z;snimi();}
    $('kraj-naslov').textContent=z===3?'Сјајна вожња!':z===2?'Браво!':'Стигли смо!';
    zvezdice($('kraj-zvezde'),z,true);for(let i=0;i<z;i++)setTimeout(()=>{if(tabla==='kraj')Zvuk.zvezda(i);},120+i*220);
    $('kraj-ko').textContent=s.dodato?'Стигло је све, уз додатне потезе.':'Сви су добили шта им треба. Преостало потеза: '+s.potezi+'.'+(z<3?' За '+(z===2?'три':'две')+' звездице треба да остане '+niv.zvezde[z-1]+'.':'');
    if(!TN.NIVOI[indeks(niv.id)+1])$('kraj-ko').textContent+=' Ово је била последња вожња на мапи.';
    const zad=niv.stanice[niv.stanice.length-1],ko=zad.uljez?zad.guta:zad.prica||zad.ko[0].z,zit=TN.ZITELJI[ko];
    const prvi=niv.stanice[0],ko1=prvi.uljez?null:prvi.prica||prvi.ko[0].z;
    $('kraj-pouka').textContent=(ko1&&ko1!==ko?ko1+': '+TN.ZITELJI[ko1].o+' ':'')+ko+': '+zit.o;
    const sl=TN.NIVOI[indeks(niv.id)+1];$('kraj-dalje').hidden=!sl;$('kraj-dalje').classList.toggle('glavno',!!sl);$('kraj-jos').classList.toggle('glavno',!sl);
    otvori('kraj');osveziMapu();
  }
  function krajNema(){
    const fali=s.plan.filter(t=>t.n>0),uk=fali.reduce((z,t)=>z+t.n,0);
    $('nema-fali').textContent='Фали још '+uk+'.';
    const d=$('nema-slicice');d.textContent='';
    const zbir={};for(const t of fali)zbir[t.v]=(zbir[t.v]||0)+t.n;
    for(const v in zbir){const sp=document.createElement('span');sp.append(slicica(TT.imeVrste(+v),40),String(zbir[v]));d.append(sp);}
    otvori('nema');
  }

  // ---------- мапа нивоа ----------
  /* Сваки свет је дванаест вожњи на истој мапи Телограда. Светови су у TN.SVETOVI, па мапа поднесе било који број вожњи. */
  let svet=0;
  const svetOd=id=>Math.max(0,TN.SVETOVI.findIndex(q=>id>=q.od&&id<=q.do)),uSvetu=()=>TN.NIVOI.filter(n=>n.id>=TN.SVETOVI[svet].od&&n.id<=TN.SVETOVI[svet].do);
  function naRedu(){const u=uSvetu(),sl=sledeciNivo();return sl&&u.includes(sl)?sl:u.find(n=>!Pamti.zv[n.id])||u[0];}   // вожња на коју мапа пада погледом
  function naSvet(k){svet=Math.max(0,Math.min(TN.SVETOVI.length-1,k));napraviMapu();osveziMapu();mapaVelicina();}
  function napraviMapu(){
    const M=$('mapa-slika'),NIV=uSvetu();for(const b of M.querySelectorAll('.cvor'))b.remove();$('mapa-put').textContent='';
    for(const n of NIV){
      const b=document.createElement('button');b.type='button';b.className='cvor'+(n.cvor[0]<.2?' levo':n.cvor[0]>.8?' desno':'');b.dataset.id=n.id;b.style.left=(n.cvor[0]*100)+'%';b.style.top=(n.cvor[1]*100)+'%';
      const br=document.createElement('span');br.textContent=n.id;const zv=document.createElement('span');zv.className='zv';const ime=document.createElement('span');ime.className='ime';ime.textContent=n.ime;
      b.append(br,zv,ime);b.addEventListener('click',()=>kartica(n));M.append(b);
    }
    // путања кроз чворове
    const t=NIV.map(n=>[n.cvor[0]*1000,n.cvor[1]*1339]);let d='M'+t[0][0]+' '+t[0][1];
    for(let i=0;i<t.length-1;i++){const p0=t[Math.max(0,i-1)],p1=t[i],p2=t[i+1],p3=t[Math.min(t.length-1,i+2)];
      d+=' C'+(p1[0]+(p2[0]-p0[0])/6).toFixed(1)+' '+(p1[1]+(p2[1]-p0[1])/6).toFixed(1)+' '+(p2[0]-(p3[0]-p1[0])/6).toFixed(1)+' '+(p2[1]-(p3[1]-p1[1])/6).toFixed(1)+' '+p2[0].toFixed(1)+' '+p2[1].toFixed(1);}
    const NS='http://www.w3.org/2000/svg',svg=$('mapa-put');
    for(const [boja,sir,crt_] of [['rgba(58,43,90,.75)',16,''],['#fff6e0',8,'2 20']]){const p=document.createElementNS(NS,'path');p.setAttribute('d',d);p.setAttribute('fill','none');p.setAttribute('stroke',boja);p.setAttribute('stroke-width',sir);p.setAttribute('stroke-linecap','round');if(crt_)p.setAttribute('stroke-dasharray',crt_);p.setAttribute('vector-effect','none');svg.append(p);}
  }
  function osveziMapu(){
    const sl=sledeciNivo(),W=TN.SVETOVI[svet],zv_=uSvetu().reduce((z,n)=>z+(Pamti.zv[n.id]||0),0);
    $('svetovi').hidden=TN.SVETOVI.length<2;$('svet-ime').textContent='Свет '+(svet+1)+': '+W.ime;$('svet-opis').textContent='вожње '+W.od+'–'+W.do+' · ★ '+zv_+' од '+(W.do-W.od+1)*3;
    $('svet-pre').disabled=svet===0;$('svet-sled').disabled=svet===TN.SVETOVI.length-1;$('svet-sled').classList.toggle('zove',!!sl&&svetOd(sl.id)>svet);
    for(const b of $('mapa-slika').querySelectorAll('.cvor')){
      const id=+b.dataset.id,z=Pamti.zv[id]||0,zv=b.querySelector('.zv');
      b.classList.toggle('presao',z>0);b.classList.toggle('sledeci',!!sl&&sl.id===id);
      zv.textContent='';if(z)for(let i=0;i<3;i++){const e=document.createElement('span');e.textContent='★';if(i>=z)e.className='nema';zv.append(e);}
      const n=TN.NIVOI[indeks(id)];b.setAttribute('aria-label','Вожња '+id+', '+n.ime+(z?', '+z+' од 3 звездице':'')+(sl&&sl.id===id?', следећа':''));
    }
  }
  function mapaVelicina(){ // мапа стаје цела кад је прозор усправан; иначе клизи
    const k=$('mapa-klizi'),r=k.getBoundingClientRect();if(!r.height)return;
    const poVisini=Math.floor((r.height-6)*1600/2143);
    $('mapa-slika').style.setProperty('--sir',(window.innerHeight>=window.innerWidth*1.05?Math.max(240,poVisini):Math.max(Math.min(440,Math.floor(r.width-8)),poVisini))+'px');
    const M=$('mapa-slika');M.classList.toggle('tesno',M.getBoundingClientRect().width<350); // на малој мапи име носи само следећа вожња
    if(window.innerHeight<window.innerWidth*1.05&&poVisini<440){const sl=naRedu(),b=$('mapa-slika').querySelector('.cvor[data-id="'+sl.id+'"]');if(b)k.scrollTop=Math.max(0,b.offsetTop-r.height/2);}
  }
  function naMapu(){
    const sled=sledeciNivo(),zad=niv&&niv.id||1,k=svetOd(!s?(sled||TN.NIVOI[0]).id:s.kraj==='uspeh'?Math.min(zad+1,TN.NIVOI[TN.NIVOI.length-1].id):zad);if(k!==svet){svet=k;napraviMapu();}   // на почетку свет прве непређене вожње; после успеха свет следеће, иначе онај из ког долазиш
    otvori('mapa');osveziMapu();mapaVelicina();const sl=naRedu(),b=$('mapa-slika').querySelector('.cvor[data-id="'+sl.id+'"]');if(b)setTimeout(()=>{try{b.focus({preventScroll:true});}catch(e){}},40);}

  // ---------- слика по слика ----------
  // Положен телефон: дугмад стоје изнад призора, у левом ступцу платна, па табла добија целу висину и ширину.
  const LEZI=window.matchMedia?window.matchMedia('(orientation:landscape) and (max-height:520px)'):null;
  function velicina(){
    const r=$('polje').getBoundingClientRect(),lezi=!!(LEZI&&LEZI.matches),v=document.querySelector('.vrh');
    crt.velicina(Math.max(160,r.width),Math.max(160,r.height),lezi?{gore:$('izgled').hidden?40:77}:null);
    const V=crt.R.vrh;
    if(lezi&&V&&V.h){const st=$('strana').getBoundingClientRect();v.style.left=(r.left-st.left+V.x)+'px';v.style.top=(r.top-st.top+V.y)+'px';v.style.width=V.w+'px';}
    else{v.style.left='';v.style.top='';v.style.width='';}
  }
  function slika(sad){
    ceka=false;
    try{
      vreme=sad;
      if(s&&tabla!=='mapa'&&tabla!=='kartica'&&!(tabla==='sta'&&staOd==='mapa')){
        // савет после мировања: два каменчића се примичу један другом
        if(!s.kraj&&!crt.zauzet()&&tabla===null){
          const cekaj=niv.id===1&&potezaOvde<2?1600:trazenSavet?0:7000;
          if(!savet&&performance.now()-mir>cekaj)savet=TT.savet(s,'prvi');
        }else savet=null;
        const mirna=!s.kraj&&tabla===null&&!crt.zauzet();let balon=null;
        // изабрана посебна сличица: докле стиже. Рачуна се једном, кад се изабере.
        if(mirna&&izabran>=0&&TT.mozeKlik(s,izabran)){if(!pregled||pregled.i!==izabran||pregled.p!==s.potroseno)pregled=Object.assign(TT.dohvat(s,izabran),{p:s.potroseno});}else pregled=null;
        if(pregled){if(Pamti.klik<3)balon={i:izabran,tekst:'Још једном!'};}
        else if(mirna&&!Pamti.klik&&izabran<0&&performance.now()-mir>700){const i=s.p.findIndex(k=>k&&k.m);if(i>=0)balon={i,tekst:'Додирни ме!'};}
        const vuceSe=vuce&&Math.abs(vuce.dx)+Math.abs(vuce.dy)>.1;
        crt.crtaj(sad,{izabran,kursor,savet:pregled?null:savet,vuce,pregled:vuceSe?null:pregled,balon:vuceSe?null:balon,ruka:savet&&!pregled&&(niv.id===1&&potezaOvde<2||balon&&savet[0]===savet[1])?savet:null});
      }
      if(tabla==='mapa'||tabla==='kartica')TK.zagrevaj(4);
      if(tabla==='kartica'&&karticaNivo&&(karticaNivo.moc||karticaNivo.pokazi))crtajRecept(karticaNivo.moc||karticaNivo.pokazi,sad);
      if(tabla==='sta')crtajSta(sad);
    }catch(e){if(window.console)console.error(e);}
    finally{trazi();}
  }
  function trazi(){if(ceka)return;ceka=true;requestAnimationFrame(slika);}
  document.addEventListener('visibilitychange',()=>{mir=performance.now();});

  // ---------- команде: додир и миш ----------
  let dole=null;
  function izaberi(i){izabran=i;if(TT.mozeKlik(s,i))uzivo(TM.MOC[s.p[i].m].ime+'. Још једном да се покрене.');}
  function mesto(e){const r=platno.getBoundingClientRect();return{x:e.clientX-r.left,y:e.clientY-r.top};}
  platno.addEventListener('pointerdown',e=>{
    if(tabla!==null||!s||s.kraj)return;e.preventDefault();Zvuk.probudi();
    if(crt.zauzet())return;
    const m=mesto(e),i=crt.poljeNa(m.x,m.y);kursor=-1;
    if(i<0){izabran=-1;return;}
    /* Посебна сличица: први додир је изабере и покаже докле стиже, други је покрене. Тако је дете не потроши случајно, а
       и даље може да је превуче или споји са суседом. Ако замена са њом не би ништа дала, додир је само изабере. */
    if(izabran>=0&&izabran!==i&&TT.susedi(izabran,i)&&(TT.mozeZamena(s,izabran,i)||!TT.mozeKlik(s,i))){probaj(izabran,i);dole=null;return;}
    if(!s.p[i]||s.p[i].v===TT.PRAH||s.p[i].b){izabran=-1;if(s.p[i]&&s.p[i].b){crt.zakljucana(i);uzivo('Врата су закључана. Доведи јој две исте.');}Zvuk.ne();return;}
    const pali=izabran===i&&TT.mozeKlik(s,i);if(!pali)izaberi(i);
    dole={i,x:m.x,y:m.y,id:e.pointerId,pali};Zvuk.izaberi();mir=performance.now();
    try{platno.setPointerCapture(e.pointerId);}catch(_){}
  });
  platno.addEventListener('pointermove',e=>{
    if(!dole||e.pointerId!==dole.id||crt.zauzet()){return;}
    const m=mesto(e),c=crt.R.tab.c,dx=m.x-dole.x,dy=m.y-dole.y,ax=Math.abs(dx),ay=Math.abs(dy);
    const vod=ax>=ay,pom=Math.max(-1,Math.min(1,(vod?dx:dy)/c));
    vuce={i:dole.i,dx:vod?pom*.5:0,dy:vod?0:pom*.5};
    if(Math.max(ax,ay)>c*.42){
      const x=TT.X(dole.i)+(vod?Math.sign(dx):0),y=TT.Y(dole.i)+(vod?0:Math.sign(dy)),od=dole.i;dole=null;vuce=null;
      if(x>=0&&y>=0&&x<TT.W&&y<TT.H)probaj(od,TT.I(x,y));else izabran=-1;
    }
  });
  const pusti=e=>{if(dole&&e.pointerId===dole.id){const i=dole.i,pali=dole.pali;dole=null;vuce=null;if(pali&&e.type==='pointerup'&&tabla===null&&s&&!s.kraj&&!crt.zauzet())probaj(i,i);}};
  platno.addEventListener('pointerup',pusti);platno.addEventListener('pointercancel',pusti);
  platno.addEventListener('contextmenu',e=>e.preventDefault());

  // ---------- команде: тастатура ----------
  const SMER={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0],KeyW:[0,-1],KeyS:[0,1],KeyA:[-1,0],KeyD:[1,0]};
  document.addEventListener('keydown',e=>{
    if(e.ctrlKey||e.metaKey||e.altKey)return;
    if(e.code==='Escape'){
      if(tabla==='kartica'){otvori('mapa');e.preventDefault();}
      else if(tabla==='sta'){zatvoriSta();e.preventDefault();}
      else if(tabla==='izlaz'){otvori(null);e.preventDefault();}
      else if(tabla===null&&s&&!s.kraj){otvori('izlaz');e.preventDefault();}
      return;
    }
    if(tabla!==null||!s||s.kraj)return;
    if(e.target&&e.target.tagName==='BUTTON')return;
    const d=SMER[e.code];
    if(d){
      e.preventDefault();Zvuk.probudi();if(crt.zauzet())return;
      if(kursor<0){kursor=izabran>=0?izabran:TT.I(3,2);return;}
      let x=TT.X(kursor),y=TT.Y(kursor),cilj=-1;
      for(;;){x+=d[0];y+=d[1];if(x<0||y<0||x>=TT.W||y>=TT.H)break;if(s.obl.ima[TT.I(x,y)]){cilj=TT.I(x,y);break;}}
      if(cilj<0)return;
      if(izabran===kursor){if(probaj(kursor,cilj)){kursor=cilj;}else izabran=-1;}
      else kursor=cilj;
      mir=performance.now();
    }else if(e.code==='Space'||e.code==='Enter'||e.code==='NumpadEnter'){
      e.preventDefault();Zvuk.probudi();if(crt.zauzet())return;
      if(kursor<0){kursor=TT.I(3,2);return;}
      if(izabran===kursor){if(TT.mozeKlik(s,kursor))probaj(kursor,kursor);else izabran=-1;}
      else if(izabran>=0&&TT.susedi(izabran,kursor)&&(TT.mozeZamena(s,izabran,kursor)||!TT.mozeKlik(s,kursor)))probaj(izabran,kursor);
      else if(s.p[kursor]&&s.p[kursor].b){izabran=-1;crt.zakljucana(kursor);Zvuk.ne();}
      else if(s.p[kursor]&&s.p[kursor].v!==TT.PRAH){izaberi(kursor);Zvuk.izaberi();}
    }
  });

  // ---------- дугмад ----------
  // Поређење два изгледа сличица на истој табли; гаси се у kamen.js (IZGLED.bira).
  function dugmeIzgled(){for(const b of $('izgled').querySelectorAll('button')){b.setAttribute('aria-pressed',b.dataset.v===TK.izgled?'true':'false');b.disabled=b.dataset.v==='kugle'&&!TK.kugleSpremne;}}
  if(TK.IZGLED.bira){
    $('izgled').hidden=false;if(Pamti.izgled)TK.postaviIzgled(Pamti.izgled);dugmeIzgled();
    TK.kadSpremno(()=>TK.ucitajKugle(()=>{dugmeIzgled();velicina();}));
    $('izgled').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.dataset.v===TK.izgled)return;
      TK.postaviIzgled(b.dataset.v);Pamti.izgled=TK.izgled;snimi();dugmeIzgled();velicina();mir=performance.now();Zvuk.klik();});
  }
  function dugmeZvuk(){for(const id of ['zvuk','zvuk2']){$(id).textContent='Звук: '+(Pamti.zvuk?'да':'не');$(id).setAttribute('aria-pressed',Pamti.zvuk?'true':'false');}}
  for(const id of ['zvuk','zvuk2'])$(id).addEventListener('click',()=>{Pamti.zvuk=!Pamti.zvuk;snimi();dugmeZvuk();Zvuk.klik();});
  $('na-mapu').addEventListener('click',()=>{Zvuk.klik();if(tabla===null&&s&&!s.kraj&&s.potroseno>0)otvori('izlaz');else if(tabla===null)naMapu();});
  $('savet').addEventListener('click',()=>{Zvuk.klik();if(tabla===null&&s&&!s.kraj&&!crt.zauzet()){trazenSavet=true;savet=TT.savet(s,'prvi');izabran=-1;}});
  $('svet-pre').addEventListener('click',()=>{Zvuk.klik();naSvet(svet-1);});
  $('svet-sled').addEventListener('click',()=>{Zvuk.klik();naSvet(svet+1);});
  $('sta-mapa').addEventListener('click',()=>sta('mapa'));
  $('sta-igra').addEventListener('click',()=>{if(tabla===null&&s&&!s.kraj)sta('igra');});
  $('sta-nazad').addEventListener('click',()=>{Zvuk.klik();zatvoriSta();});
  $('sta').addEventListener('click',e=>{if(e.target===$('sta'))zatvoriSta();});
  $('izlaz-da').addEventListener('click',()=>{Zvuk.klik();naMapu();});
  $('izlaz-ne').addEventListener('click',()=>{Zvuk.klik();otvori(null);});
  $('kartica-nazad').addEventListener('click',()=>{Zvuk.klik();otvori('mapa');});
  $('kartica-kreni').addEventListener('click',()=>{Zvuk.probudi();Zvuk.klik();if(karticaNivo)pokreni(karticaNivo);});
  $('kraj-mapa').addEventListener('click',()=>{Zvuk.klik();naMapu();});
  $('kraj-jos').addEventListener('click',()=>{Zvuk.klik();pokreni(niv);});
  $('kraj-dalje').addEventListener('click',()=>{Zvuk.klik();const sl=TN.NIVOI[indeks(niv.id)+1];if(sl){if(svetOd(sl.id)!==svet)naSvet(svetOd(sl.id));kartica(sl);}});
  $('nema-mapa').addEventListener('click',()=>{Zvuk.klik();naMapu();});
  $('nema-ispocetka').addEventListener('click',()=>{Zvuk.klik();pokreni(niv);});
  $('nema-jos').addEventListener('click',()=>{Zvuk.klik();const k=TT.dodajPoteze(s,5);if(k){crt.uskladi();if(k.length)crt.pusti(k);otvori(null);mir=performance.now();}});
  $('kartica').addEventListener('click',e=>{if(e.target===$('kartica')){otvori('mapa');}});

  window.addEventListener('resize',()=>{velicina();uklopi();mapaVelicina();});
  if(window.ResizeObserver)new ResizeObserver(()=>{velicina();}).observe($('polje'));
  napraviMapu();napraviSta();dugmeZvuk();velicina();naMapu();trazi();
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>{velicina();uklopi();mapaVelicina();});
  slike.mapa.addEventListener('load',mapaVelicina);

  // за провере ботом, само на локалној адреси
  if(/^(localhost|127\.)/.test(location.hostname))window.__proba={get s(){return s;},get niv(){return niv;},TT,TN,crt,get tabla(){return tabla;},get vreme(){return vreme;},pokreni,probaj,kartica,naMapu,naSvet,sta,Pamti,get svet(){return svet;},
    get izabran(){return izabran;},get pregled(){return pregled;},get kursor(){return kursor;},get savet(){return savet;}};
})();

/* „Три за Телоград”: сличице. Израђене су унапред као 3D модели (alat/3d/, Blender) и сложене у листове по кадровима.
   Овде се кадар једном смањи на тачну величину, па се после само лепи на таблу. */
(function(){
  'use strict';
  const TAU=Math.PI*2;
  // боје за честице, прстенове и сјај: светла, средња, тамна, ивица, сјај
  const BOJE={
    kis:['#d8fff8','#2fd6cc','#0a9aa6','#056a86','#9ff5ec'],
    sec:['#fff6e2','#ffb24a','#f07a10','#a24a00','#ffdca6'],
    vod:['#cfe2ff','#3f8cff','#1f4fd8','#10247c','#8fbaff'],
    kal:['#ffffff','#e9ecff','#aab4ee','#5a66c8','#ffffff'],
    sve:['#fffbd0','#ffd93a','#ffae00','#b36a00','#fff08a'],
    hra:['#ffb0a0','#f2473f','#b3152a','#6d0a1a','#ff8f80'],
    ips:['#ecd1ff','#a04df5','#6a2bd0','#3d1585','#d0a2ff'],
    mreza:['#fff8e6','#ffe2a8','#d9a860','#8a5a20','#fff0cc'],
    vrata:['#dfe5ff','#8f9af0','#4a54b8','#2b2f78','#ffdf80'],
    paket:['#ffe2b4','#f0a552','#c4742a','#6b3510','#ffd59a'],
    prah:['#b9ac9c','#8f8274','#6b5f54','#40372f','#c9bcae']
  };
  // исто, за изглед „У кугли” (из alat/3d/kugle3.py boje); остало је заједничко
  const BOJE_KUGLE=Object.assign({},BOJE,{hra:['#ffc6cc','#e42546','#8e082f','#52021f','#fe6d7d'],sec:['#ffd8b4','#ff7f1e','#e45400','#762600','#ffb46f'],sve:['#fff6a8','#ffed4e','#f4cf00','#9c7400','#fffbb6'],kis:['#c4ffed','#2fdfb0','#069e7e','#045245','#8efad9'],vod:['#cbe2ff','#328cff','#0c4fe0','#052279','#7dc0ff'],ips:['#f4dcff','#ce6bfa','#962ad8','#4a0a80','#eab2ff']});
  const boje=()=>izgled==='kugle'&&kugleSpremne?BOJE_KUGLE:BOJE;
  // Листови: колона и редова. Седам сличица има по девет кадрова окрета (0 лево, 4 мирно, 8 десно).
  const LIST={kis:[3,3],sec:[3,3],vod:[3,3],kal:[3,3],sve:[3,3],hra:[3,3],ips:[3,3],prah:[1,1],mreza:[1,1],vrata:[1,1],paket:[1,1],
    gutac:[5,4],vatra:[5,4],plamen:[5,2],munja:[3,4],vihor:[6,4],spirala:[1,1]};
  /* ИЗГЛЕД СЛИЧИЦА, на једном месту. 'predmeti' су slike/k-*.webp, 'kugle' (знак у кугли) slike/b-*.webp.
     Кад остане само један: osnovni постави на изабрани, bira на false (дугме нестане, други сет се не учитава). */
  const IZGLED={osnovni:'predmeti',bira:true},PAR=['kis','sec','vod','kal','sve','hra','ips'];
  let izgled=IZGLED.osnovni,kugleSpremne=false;
  const MIR=4,ODNOS=1.295;               // мирни кадар; ширина кадра према пречнику сличице
  const slike={},cekaju=[];let ostalo=0;
  function ucitaj(ime,put,gotova){ // лист се распакује ван главне нити кад прегледач то уме, да игра не штуцне кад се моћ први пут појави
    const im=new Image(),q={izv:null};slike[ime]=q;
    im.onload=()=>{const ima=b=>{q.izv=b;gotova();};if(window.createImageBitmap)createImageBitmap(im).then(ima,()=>ima(im));else ima(im);};
    im.onerror=gotova;im.src='slike/'+put+'.webp';
  }
  for(const ime in LIST)if(IZGLED.osnovni!=='kugle'||!PAR.includes(ime)||IZGLED.bira){ostalo++;ucitaj(ime,'k-'+ime,gotova);}
  const kugle=[];let kugli=0;
  function ucitajKugle(f){ // други сет стиже тек кад је први ту, да не успори почетак
    if(kugleSpremne){f&&f();return;}if(f)kugle.push(f);if(kugli)return;kugli=PAR.length;
    for(const v of PAR)ucitaj('b-'+v,'b-'+v,()=>{if(--kugli===0){kugleSpremne=PAR.every(q=>slike['b-'+q].izv);for(const h of kugle.splice(0))h();}});
  }
  function postaviIzgled(v){izgled=v==='kugle'?'kugle':'predmeti';if(izgled==='kugle')ucitajKugle();}
  function gotova(){if(--ostalo===0)for(const f of cekaju.splice(0))f();}
  if(IZGLED.osnovni==='kugle'){ostalo++;ucitajKugle(gotova);}
  function kadSpremno(f){if(ostalo)cekaju.push(f);else f();}

  // Остава смањених кадрова; најдуже некоришћени испадају кад се напуни.
  const ostava=new Map(),GRANICA=14e6;let tacaka=0;
  function platno(w,h){const c=document.createElement('canvas');c.width=Math.max(1,w);c.height=Math.max(1,h);return c;}
  function okvir(ime,i,pw,senka){
    const L=LIST[ime];if(izgled==='kugle'&&kugleSpremne&&slike['b-'+ime])ime='b-'+ime;
    const im=slike[ime]&&slike[ime].izv;if(!im)return null;
    pw=Math.max(6,Math.round(pw));const kljuc=ime+i+(senka?'s':'-')+pw;
    let c=ostava.get(kljuc);if(c){ostava.delete(kljuc);ostava.set(kljuc,c);return c;}
    const w=im.width/L[0],h=im.height/L[1];
    let izv=im,x=(i%L[0])*w,y=Math.floor(i/L[0])*h,cw=w,ch=h;
    while(cw>=pw*2&&cw>24){ // смањивање по пола, да ситне сличице остану глатке и тамо где прегледач сам то не ради
      const n=platno(Math.round(cw/2),Math.round(ch/2)),q=n.getContext('2d');q.imageSmoothingQuality='high';q.drawImage(izv,x,y,cw,ch,0,0,n.width,n.height);
      izv=n;x=y=0;cw=n.width;ch=n.height;
    }
    c=platno(pw,Math.round(pw*h/w));const q=c.getContext('2d');q.imageSmoothingQuality='high';
    if(senka){q.shadowColor='rgba(6,2,34,.6)';q.shadowBlur=pw*.06;q.shadowOffsetY=pw*.042;}
    q.drawImage(izv,x,y,cw,ch,0,0,c.width,c.height);
    ostava.set(kljuc,c);tacaka+=c.width*c.height;
    while(tacaka>GRANICA&&ostava.size>1){const [k,s]=ostava.entries().next().value;ostava.delete(k);tacaka-=s.width*s.height;}
    return c;
  }
  // Загревање: кадрови који ће требати припреме се унапред, по мало у свакој слици. Spisak: [ime, kadrova, širina, senka].
  let red=[];
  function zagrej(spisak){red=[];for(const [ime,n,pw,senka] of spisak)for(let i=0;i<n;i++)red.push([ime,i,pw,senka]);}
  function zagrevaj(ms){if(!red.length||ostalo)return;const t0=performance.now();while(red.length&&performance.now()-t0<ms){const k=red.shift();okvir(k[0],k[1],k[2],k[3]);}}
  // Нацртај сличицу пречника d са средином у (x,y). Величине се заокруже навише, да летећа сличица не тражи сваки пут нову.
  const VEL=[12,16,20,24,28,32,40,48,56,64,80,96,112,128,160,192,224,256];
  function stavi(g,v,x,y,d,dpr,i){
    const w=d*ODNOS,p=w*(dpr||1),c=okvir(v,i==null?(LIST[v]&&LIST[v][0]===3?MIR:0):i,VEL.find(n=>n>=p)||256,false);
    if(!c){rezerva(g,v,x,y,d/2);return;}
    g.drawImage(c,x-w/2,y-w/2,w,w);
  }
  function rezerva(g,v,x,y,r){ // док слика не стигне
    const b=boje()[v]||BOJE.kal,gr=g.createRadialGradient(x-r*.3,y-r*.4,r*.1,x,y,r);gr.addColorStop(0,b[0]);gr.addColorStop(.6,b[1]);gr.addColorStop(1,b[2]);
    g.fillStyle=gr;g.beginPath();g.arc(x,y,r*.95,0,TAU);g.fill();
  }
  function zvezdica(g,x,y,r,boja){g.save();g.translate(x,y);g.fillStyle=boja||'#fff';g.beginPath();
    for(let i=0;i<4;i++){const a=i*TAU/4;g.lineTo(Math.cos(a)*r,Math.sin(a)*r);g.lineTo(Math.cos(a+TAU/8)*r*.28,Math.sin(a+TAU/8)*r*.28);}g.closePath();g.fill();g.restore();}
  window.TK={get BOJE(){return boje();},LIST,MIR,ODNOS,okvir,stavi,rezerva,zvezdica,kadSpremno,zagrej,zagrevaj,IZGLED,postaviIzgled,ucitajKugle,get izgled(){return izgled;},get kugleSpremne(){return kugleSpremne;},get spremno(){return ostalo===0;},ostava};
})();

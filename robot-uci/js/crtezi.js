// Сви цртежи у игри. Ликови су цртани кодом, по листовима ликова из сликовница.
const Crtezi=(()=>{
  const NS='http://www.w3.org/2000/svg',L='#4b2e2b'; // боја линије
  const P=(d,f,x='')=>`<path d="${d}" fill="${f}" ${x}/>`;                         // облик без линије
  const O=(d,f,w=3,x='')=>`<path d="${d}" fill="${f}" stroke="${L}" stroke-width="${w}" ${x}/>`; // облик са линијом
  const S=(d,b=L,w=3,x='')=>`<path d="${d}" fill="none" stroke="${b}" stroke-width="${w}" ${x}/>`; // само линија
  const K=(x,y,r,f,w=0,e='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${w?`stroke="${L}" stroke-width="${w}"`:''} ${e}/>`;
  const E=(x,y,a,b,f,w=0,e='')=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}" ${w?`stroke="${L}" stroke-width="${w}"`:''} ${e}/>`;
  const R=(x,y,w,h,r,f,l=0,e='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" ${l?`stroke="${L}" stroke-width="${l}"`:''} ${e}/>`;
  const T=(x,y,t,v,f=L,e='')=>`<text x="${x}" y="${y}" font-size="${v}" fill="${f}" text-anchor="middle" font-family="Shantell Sans,sans-serif" font-weight="800" ${e}>${t}</text>`;
  const G=(t,h,x='')=>`<g transform="${t}" ${x}>${h}</g>`;
  const svg=(vb,h,x='')=>`<svg xmlns="${NS}" viewBox="${vb}" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true" ${x}>${h}</svg>`;

  /* ---------- стопала, чарапе, патике ---------- */
  // Стопало гледа удесно: зглоб је у (0,0), под је на y=20.
  const KOZA='#f7bf9f',KOZA2='#eea384',CARAPA='#fdf3e3',PRUGA='#d8384a';
  const stopaloBoso=O('M-10,-8 L-12,12 Q-12,20 -3,20 L30,20 Q38,19 36,12 Q33,7 22,6 Q12,4 11,-8Z',KOZA)+S('M27,20 v-5 M21,20 v-4',KOZA2,2);
  const prugeCarape=(m)=>`<g clip-path="url(#k-${m})">`;
  const oblikCarape='M-12,-20 L-13,12 Q-13,20 -4,20 L30,20 Q38,19 35,11 Q31,6 20,5 Q12,3 12,-20Z';
  const oblikPreko='M-15,-22 L-20,10 Q-21,24 -9,24 L38,24 Q50,23 46,11 Q41,2 27,0 Q16,-3 15,-22Z';
  const carapa=(d,s=1)=>O(d,CARAPA)+S(s===1?'M-11,-13 H11 M-12,-5 H11 M-12,3 H13':'M-14,-14 H14 M-16,-5 H17 M-18,4 H25',PRUGA,4)+P(s===1?'M24,7 Q38,10 34,18 L25,19Z':'M31,3 Q48,8 43,22 L32,23Z',PRUGA)+
    P(s===1?'M-12,11 Q-11,19 -4,19 L-1,19 L-3,10Z':'M-19,11 Q-18,22 -8,22 L-3,22 L-6,10Z',PRUGA)+S(d,L,3);
  const djon=S('M-15,20 H38',L,9)+S('M-14,20 H37','#fdf8ef',4.5);
  const patika=(pertle)=>djon+O('M-13,-9 Q-16,6 -14,16 L38,16 Q41,6 27,2 Q15,-2 11,-9 Q-1,-5 -13,-9Z','#a8693f')+P('M-13,8 Q8,12 38,13 L38,16 L-14,16Z','#8a5230')+
    S('M10,-3 L19,-6 M15,0 L24,-3 M21,2 L29,0','#fdf8ef',3)+
    (pertle==='masna'?O('M20,-6 Q8,-20 6,-10 Q8,-4 20,-6 Q32,-21 35,-11 Q32,-4 20,-6Z','#fdf8ef',2)+S('M20,-6 L14,3 M20,-6 L28,3','#fdf8ef',3)+K(20,-6,3,'#fdf8ef',2)
     :pertle==='lose'?S('M20,-5 Q30,-16 36,-4 Q41,10 52,17 M18,-4 Q4,-12 8,6 Q12,18 26,21',L,5.5)+S('M20,-5 Q30,-16 36,-4 Q41,10 52,17 M18,-4 Q4,-12 8,6 Q12,18 26,21','#fdf8ef',3):'');
  const masnaNaCarapi=O('M0,-12 Q-20,-30 -22,-15 Q-20,-3 0,-12 Q20,-31 22,-15 Q20,-3 0,-12Z','#fdf8ef',2.5)+S('M0,-12 L-9,2 M0,-12 L10,2','#fdf8ef',4)+K(0,-12,4.5,'#fdf8ef',2.5);
  // noge: слојеви изнутра ка споља, vezane: null, svaka, zajedno, preko
  function stopalo(noge,vezane){
    const p=noge.includes('patike'),c=noge.includes('carape'),preko=c&&p&&noge[1]==='carape';
    if(preko)return carapa(oblikPreko,2)+(vezane==='preko'?masnaNaCarapi:'');
    if(p)return(c?carapa(oblikCarape):stopaloBoso)+patika(vezane==='svaka'?'masna':vezane==='zajedno'?'':'lose');
    return c?carapa(oblikCarape):stopaloBoso;
  }

  /* ---------- Машин тата, робот ---------- */
  const HLACE='#dcc08e',HLACE2='#c4a46f',KOSULJA='#a9d3f2',KOSULJA2='#83b8e0',KARTON='#d9a565',KARTON2='#bd8747',KARTON3='#efc68b';
  const saka=G('',O('M-9,-6 Q-14,4 -9,11 Q-1,18 8,12 Q13,6 9,-6Z',KOZA,2.6)+S('M-3,14 L-2,8 M4,14 L3,8',KOZA2,2));
  const kutija=(cvoruga)=>
    // антене од варјаче и жице, кутија, лице
    S('M-34,-50 L-44,-84',L,8)+S('M-34,-50 L-44,-84','#e2b47c',4)+E(-46,-92,9,13,'#e2b47c',3,'transform="rotate(-15 -46 -92)"')+
    S('M34,-50 q10,-8 4,-15 t6,-14 t2,-12',L,6)+S('M34,-50 q10,-8 4,-15 t6,-14 t2,-12','#9fb3c8',3)+K(46,-94,9,'#ffcc33',3)+
    O(cvoruga?'M-62,-46 L20,-52 L44,-38 L62,-48 L64,56 L-60,58Z':'M-62,-50 L62,-52 L64,56 L-60,58Z',KARTON,3.4)+P('M44,-51 L62,-52 L64,56 L50,56Z',KARTON2)+
    P('M-60,-48 L60,-50 L60,-42 L-60,-39Z',KARTON3)+S('M-24,-50 L-22,-40 M26,-51 L25,-42',KARTON2,2.5)+(cvoruga?S('M18,-51 L36,-26 L44,-38 M36,-26 L52,-20',L,2.6):'')+
    P('M-61,40 L-34,40 L-34,57 L-60,58Z','#efe1c4','opacity=".8"')+S('M-61,40 L-34,40 L-34,57',KARTON2,2);
  // Делови лица који се померају кад робот гледа лево или десно.
  const liceKutije=()=>
    `<g data-d="oci">${R(-41,-26,32,30,9,'#fffdf6',3)}${R(9,-26,32,30,9,'#fffdf6',3)}<g data-d="zenice">${K(-25,-11,7.5,'#5b382c')}${K(25,-11,7.5,'#5b382c')}${K(-22,-14,2.4,'#fff')}${K(28,-14,2.4,'#fff')}</g>
     <g data-d="kapci" opacity="0">${R(-41,-26,32,30,9,KARTON,3)}${R(9,-26,32,30,9,KARTON,3)}${S('M-36,-10 H-14 M14,-10 H36')}</g></g>`+
    `<g data-d="usta">${R(-27,30,54,17,5,'#5a3a33',3)}${S('M-14,31 V46 M0,31 V46 M14,31 V46','#fffdf6',2.5)}</g>`+
    `<g data-d="nos">${K(0,14,15.5,'#b51f33',3)}${K(0,11.5,13,'#e5364c')}${E(-4,7,5,3,'#ff97a4')}</g>`;

  // odvojene:true даје руке у посебној групи (g2), да ствари на столу дођу између тела и руку.
  function Tata(odvojene){
    const g=document.createElementNS(NS,'g');g.setAttribute('class','tata');
    g.innerHTML=`<ellipse data-d="senka" cx="0" cy="4" rx="62" ry="9" fill="#2b1650" opacity=".18"/><g data-d="sve">
      <g data-d="ledjaL"></g><g data-d="ledjaD"></g>
      <path data-d="nogaLl" fill="none" stroke="${L}" stroke-width="36"/><path data-d="nogaDl" fill="none" stroke="${L}" stroke-width="36"/>
      <g data-d="stL"></g><g data-d="stD"></g><path data-d="cvor" fill="none" stroke="${L}" stroke-width="5"/><path data-d="cvor2" fill="none" stroke="#fdf8ef" stroke-width="2.6"/>
      <path data-d="nogaL" fill="none" stroke="${HLACE}" stroke-width="30"/><path data-d="nogaD" fill="none" stroke="${HLACE}" stroke-width="30"/>
      <path data-d="rubL" fill="none" stroke="${HLACE2}" stroke-width="30" stroke-linecap="butt"/><path data-d="rubD" fill="none" stroke="${HLACE2}" stroke-width="30" stroke-linecap="butt"/>
      <g data-d="trup">
        ${O('M-37,-14 L37,-14 L38,16 Q0,24 -38,16Z',HLACE,3)}
        ${O('M-22,-108 Q-46,-104 -54,-84 L-44,-62 L-44,2 Q0,9 44,2 L44,-62 L54,-84 Q46,-104 22,-108 Q0,-100 -22,-108Z',KOSULJA,3)}
        ${P('M27,-90 L42,-62 L42,1 Q32,4 24,4 Z',KOSULJA2,'opacity=".55"')}${S('M0,-98 V5',KOSULJA2,2.5)}
        ${O('M-24,-110 L-5,-98 L-17,-84 L-32,-100Z',KOSULJA,2.6)}${O('M24,-110 L5,-98 L17,-84 L32,-100Z',KOSULJA,2.6)}
        <g data-d="dzep">${R(14,-74,22,24,4,KOSULJA,2.2)}${P('M25,-56 C14,-64 18,-72 25,-66 C32,-72 36,-64 25,-56Z','#d8384a')}</g>
        <g data-d="preko"></g><g data-d="aparat">${S('M-20,-100 Q-18,-66 -14,-54 M20,-100 Q18,-66 14,-54','#3d4b5c',4)}${R(-22,-56,44,26,5,'#f3e8cf',2.6)}${R(-20,-34,40,11,3,'#3a3f4a',2.6)}${K(3,-44,9,'#3a3f4a',2.4)}${K(3,-44,4,'#8fa6bd')}${K(-14,-46,3,'#e5364c')}<g data-d="blic" opacity="0">${P('M3,-86 L10,-60 L36,-66 L16,-48 L36,-28 L10,-34 L3,-8 L-4,-34 L-30,-28 L-10,-48 L-30,-66 L-4,-60Z','#fff7c2')}</g></g>
      </g>
      <path data-d="rukaLl" fill="none" stroke="${L}" stroke-width="22"/><path data-d="rukaL" fill="none" stroke="${KOZA}" stroke-width="16.5"/><path data-d="rukavLl" fill="none" stroke="${L}" stroke-width="31" stroke-linecap="butt"/><path data-d="rukavL" fill="none" stroke="${KOSULJA}" stroke-width="25.5" stroke-linecap="butt"/>
      <path data-d="rukaDl" fill="none" stroke="${L}" stroke-width="22"/><path data-d="rukaD" fill="none" stroke="${KOZA}" stroke-width="16.5"/><path data-d="rukavDl" fill="none" stroke="${L}" stroke-width="31" stroke-linecap="butt"/><path data-d="rukavD" fill="none" stroke="${KOSULJA}" stroke-width="25.5" stroke-linecap="butt"/>
      <g data-d="glava">${R(-13,48,26,24,8,KOZA2,3)}<g data-d="kut"></g><g data-d="lice">${liceKutije()}</g><g data-d="dodatak"></g></g>
      <g data-d="teret"></g><g data-d="predmetL"></g><g data-d="predmetD"></g>
      <g data-d="sakaL">${saka}</g><g data-d="sakaD">${saka}</g>
    </g>`;
    const d={};g.querySelectorAll('[data-d]').forEach(e=>d[e.dataset.d]=e);
    let g2=null;
    if(odvojene){g2=document.createElementNS(NS,'g');d.sve2=document.createElementNS(NS,'g');g2.append(d.sve2);
      ['rukaLl','rukaL','rukavLl','rukavL','rukaDl','rukaD','rukavDl','rukavD','teret','predmetL','predmetD','sakaL','sakaD'].forEach(k=>d.sve2.append(d[k]));}
    // Поза: све мере су од тачке на поду између стопала. Лево је лево на слици.
    const MIR={x:0,y:0,r:0,px:0,py:-118,kuk:0,nagib:0,glava:0,gled:0,gledy:0,sx:1,sy:1,lx:-24,ly:0,lr:0,lf:-1,rx:24,ry:0,rr:0,rf:1,hlx:-68,hly:-122,hrx:68,hry:-122,kapci:0,senka:1,nos:1,lakL:1,lakD:-1,oci:1};
    const poza=Object.assign({},MIR);let odeca={noge:[],vezane:null},cvoruga=null;
    const n=v=>Math.round(v*10)/10;
    // Два дела удова између зглоба и врха: лакат или колено се сами савију на страну s.
    function zglob(ax,ay,bx,by,a,b,s){
      let dx=bx-ax,dy=by-ay,D=Math.hypot(dx,dy)||.01;const m=a+b-.5;
      if(D>m){bx=ax+dx/D*m;by=ay+dy/D*m;dx=bx-ax;dy=by-ay;D=m;}
      const k=(a*a-b*b+D*D)/(2*D),h=Math.sqrt(Math.max(0,a*a-k*k))*s;
      return{kx:ax+dx/D*k-dy/D*h,ky:ay+dy/D*k+dx/D*h,bx,by};
    }
    function crtaj(){
      const p=poza,rad=p.nagib*Math.PI/180,kx=0,ky=-119+p.kuk,c=Math.cos(rad),s=Math.sin(rad);
      const uz=(x,y)=>[kx+x*c-y*s,ky+x*s+y*c]; // тачка на трупу
      g.setAttribute('transform',`translate(${n(p.x)} ${n(p.y)})`);
      const okret=`rotate(${n(p.r)} ${n(p.px)} ${n(p.py)}) scale(${n(p.sx*100)/100} ${n(p.sy*100)/100})`;d.sve.setAttribute('transform',okret);
      if(g2){g2.setAttribute('transform',`translate(${n(p.x)} ${n(p.y)})`);d.sve2.setAttribute('transform',okret);}
      d.senka.setAttribute('opacity',.18*p.senka);
      [['L',-19,p.lx,p.ly,p.lr,p.lf,1],['D',19,p.rx,p.ry,p.rr,p.rf,-1]].forEach(([u,hx,fx,fy,fr,ff,sm])=>{
        const z=zglob(hx,ky+6,fx,fy-20,48,46,sm*(ff<0===(u==='L')?1:-1)),put=`M${n(hx)},${n(ky+6)} L${n(z.kx)},${n(z.ky)} L${n(z.bx)},${n(z.by-6)}`;
        d['noga'+u].setAttribute('d',put);d['noga'+u+'l'].setAttribute('d',put);
        const ux=z.bx-z.kx,uy=z.by-z.ky,q=Math.hypot(ux,uy)||1;d['rub'+u].setAttribute('d',`M${n(z.bx-ux/q*2)},${n(z.by-6-uy/q*2)} L${n(z.bx+ux/q*8)},${n(z.by-6+uy/q*8)}`);
        d['st'+u].setAttribute('transform',`translate(${n(z.bx)} ${n(z.by)}) rotate(${n(fr)}) scale(${n(ff*100)/100} 1)`);
        z.tx=z.bx;z.ty=z.by;p['_'+u]=[z.bx,z.by];
      });
      const vez=odeca.vezane==='zajedno'&&odeca.noge.includes('patike')&&odeca.noge[odeca.noge.length-1]==='patike';
      const cv=vez?`M${n(p._L[0]+p.lf*18)},${n(p._L[1]-4)} Q${n((p._L[0]+p._D[0])/2)},${n((p._L[1]+p._D[1])/2+16)} ${n(p._D[0]+p.rf*18)},${n(p._D[1]-4)}`:'M0,0';
      d.cvor.setAttribute('d',cv);d.cvor2.setAttribute('d',cv);d.cvor.style.display=d.cvor2.style.display=vez?'':'none';
      d.trup.setAttribute('transform',`translate(${n(kx)} ${n(ky)}) rotate(${n(p.nagib)})`);
      [['L',-44,p.hlx,p.hly,p.lakL],['D',44,p.hrx,p.hry,p.lakD]].forEach(([u,sx,hx,hy,lak])=>{
        const[ax,ay]=uz(sx,-88),z=zglob(ax,ay,hx,hy,44,46,lak),put=`M${n(ax)},${n(ay)} L${n(z.kx)},${n(z.ky)} L${n(z.bx)},${n(z.by)}`;
        d['ruka'+u].setAttribute('d',put);d['ruka'+u+'l'].setAttribute('d',put);
        const ux=z.kx-ax,uy=z.ky-ay,r1=`M${n(ax-ux*.12)},${n(ay-uy*.12)} L${n(ax+ux*.72)},${n(ay+uy*.72)}`;d['rukav'+u].setAttribute('d',r1);
        const dd=.72+2.6/(Math.hypot(ux,uy)||1);d['rukav'+u+'l'].setAttribute('d',`M${n(ax-ux*.12)},${n(ay-uy*.12)} L${n(ax+ux*dd)},${n(ay+uy*dd)}`);
        const ugao=Math.atan2(z.by-z.ky,z.bx-z.kx)*180/Math.PI-90;
        d['saka'+u].setAttribute('transform',`translate(${n(z.bx)} ${n(z.by)}) rotate(${n(ugao)})${u==='L'?' scale(-1 1)':''}`);
        d['predmet'+u].setAttribute('transform',`translate(${n(z.bx)} ${n(z.by)})`);
      });
      d.teret.setAttribute('transform',`translate(${n((p.hlx+p.hrx)/2)} ${n((p.hly+p.hry)/2)})`);
      const[gx,gy]=uz(0,-168);
      d.glava.setAttribute('transform',`translate(${n(gx)} ${n(gy)}) rotate(${n(p.nagib*.7+p.glava)})`);
      d.oci.setAttribute('transform',`translate(${n(p.gled*9)} ${n(-11*(1-p.oci))}) scale(${n(p.oci*100)/100})`);d.zenice.setAttribute('transform',`translate(${n(p.gled*6)} ${n(p.gledy*6)})`);
      d.nos.setAttribute('transform',`translate(${n(p.gled*13)} 0) translate(0 14) scale(${n(p.nos*100)/100}) translate(0 -14)`);d.usta.setAttribute('transform',`translate(${n(p.gled*10)} 0)`);
      d.kapci.setAttribute('opacity',p.kapci>.5?1:0);
    }
    function obuci(o){odeca=o;const h=stopalo(o.noge,o.vezane);d.stL.innerHTML=h;d.stD.innerHTML=h;crtaj();}
    function lupi(da){if(cvoruga!==da){cvoruga=da;d.kut.innerHTML=kutija(da);}}
    lupi(false);obuci(odeca);
    // Окренут леђима: нема лица ни апарата.
    function ledja(da){['lice','aparat','dzep'].forEach(k=>d[k].style.display=da?'none':'');}
    return{g,g2,d,poza,MIR,crtaj,obuci,lupi,ledja,
      stani(x={}){Object.assign(poza,MIR,x);crtaj();return this;},
      drzi(u,h){(u==='T'?d.teret:d['predmet'+u]).innerHTML=h||'';}};
  }

  /* ---------- деца ---------- */
  // Глава: средиште у (0,0), полупречник око 46.
  const KOSE={
    ruzica:{b:'#8f1f35',s:'#6f1429',v:'#b8324b',oci:'#7a3b2a',kr:'#b23a4f',ko:'#8d2b40'},zarko:{b:'#f0762a',s:'#cf5a16',v:'#ff9a4f',oci:'#8a4a25',kr:'#f08b34',ko:'#b8651f'},
    zlatko:{b:'#f7bf3a',s:'#dd9c1c',v:'#ffdc7a',oci:'#8a5a25',kr:'#e7a02a',ko:'#a8741c'},travka:{b:'#2f8a5a',s:'#1f6b44',v:'#57b07c',oci:'#4a7a3a',kr:'#5fa03f',ko:'#4a8230'},
    plavka:{b:'#2c4a86',s:'#1e3565',v:'#4c70b4',oci:'#2f93a8',kr:'#7fa6d6',ko:'#5578a8'},ljubica:{b:'#6b3aa0',s:'#4f2680',v:'#8f5cc4',oci:'#7a3b5a',kr:'#8a5ab0',ko:'#6d4292'},
    belka:{b:'#fbfaf7',s:'#d9dce6',v:'#ffffff',oci:'#8a7aa8',kr:'#fdfdfb',ko:'#dcdfe8'},mracko:{b:'#23242c',s:'#121319',v:'#4a4d5c',oci:'#3a6a5a',kr:'#2b2d38',ko:'#1b1c24'},
    masa:{b:'#a96a33',s:'#86501f',v:'#cc8f52',oci:'#6b4a2c',kr:'#f2e7d2',ko:'#d9a03a'}};
  const DUGA='M-50,-6 C-60,34 -66,66 -52,96 C-40,106 -28,92 -18,98 C-8,104 8,104 18,98 C28,92 40,106 52,96 C66,66 60,34 50,-6 C52,-62 -52,-62 -50,-6Z';
  const PAZ='M-50,-4 C-58,22 -56,40 -46,50 C-30,58 30,58 46,50 C56,40 58,22 50,-4 C52,-62 -52,-62 -50,-4Z';
  const KRATKA='M-46,4 C-54,-20 -50,-58 0,-56 C50,-58 54,-20 46,4Z';
  const SISKE={ // коса испред лица
    ruzica:'M-44,2 C-48,-34 -30,-52 0,-52 C30,-52 48,-34 44,2 C40,-12 34,-22 24,-28 C6,-14 -18,-12 -30,-16 C-38,-12 -42,-6 -44,2Z',
    zarko:'M-46,2 C-54,-34 -34,-60 -4,-58 C10,-66 26,-58 24,-54 C44,-48 52,-26 46,2 C43,-8 40,-16 35,-20 C28,-14 20,-14 14,-20 C6,-12 -8,-12 -14,-20 C-22,-12 -32,-12 -36,-16 C-42,-10 -45,-4 -46,2Z',
    zlatko:'M-46,4 C-56,-30 -38,-58 -6,-56 C2,-64 14,-60 12,-56 C40,-58 56,-30 46,4 C44,-6 42,-12 36,-14 C32,-8 24,-10 22,-16 C14,-8 4,-8 0,-16 C-6,-8 -16,-8 -20,-16 C-26,-8 -34,-8 -36,-14 C-42,-10 -45,-4 -46,4Z',
    travka:'M-46,14 C-54,-32 -34,-56 0,-55 C34,-56 54,-32 46,14 C42,-4 38,-14 32,-20 C14,-10 -4,-14 -12,-22 C-20,-12 -32,-12 -36,-10 C-42,-4 -45,4 -46,14Z',
    plavka:'M-45,8 C-52,-34 -32,-55 0,-54 C32,-55 52,-34 45,8 C42,-8 36,-20 26,-30 C16,-18 2,-14 -8,-16 C-22,-14 -34,-16 -38,-10 C-42,-4 -44,2 -45,8Z',
    ljubica:'M-46,8 C-53,-34 -33,-56 0,-55 C33,-56 53,-34 46,8 C42,-10 36,-20 28,-26 C20,-16 6,-18 -2,-28 C-10,-16 -28,-12 -36,-12 C-42,-4 -45,2 -46,8Z',
    belka:'M-46,10 C-53,-34 -33,-56 0,-55 C33,-56 53,-34 46,10 C43,-6 38,-16 30,-18 C20,-14 10,-14 4,-20 C-6,-12 -20,-12 -28,-17 C-38,-12 -44,-2 -46,10Z',
    mracko:'M-46,2 C-56,-28 -40,-54 -14,-55 L-10,-66 L2,-57 L16,-64 L18,-54 C42,-50 54,-26 46,2 C43,-8 40,-14 36,-16 L28,-8 L20,-18 L10,-8 L0,-19 L-12,-8 L-20,-18 L-32,-8 L-37,-14 C-42,-8 -45,-4 -46,2Z',
    masa:'M-45,10 C-52,-32 -32,-55 0,-54 C32,-55 52,-32 45,10 C42,-6 36,-18 26,-28 C14,-38 4,-42 -2,-44 C-6,-32 -22,-18 -36,-12 C-42,-6 -44,2 -45,10Z'};
  const pletenica=(x,k)=>[0,1,2,3].map(i=>E(x+i*1.5*Math.sign(x),44+i*17,11-i*1.2,12,k.b,2.6)+S(`M${x-6},${41+i*17} q7,8 12,2`,k.s,2)).join('')+R(x-1+5*Math.sign(x)-6,107,12,8,3,'#d8384a',2)+O(`M${x+5*Math.sign(x)-6},114 q-3,14 6,16 q9,-2 6,-16Z`,k.b,2.4);
  function kosaIza(ime){
    const k=KOSE[ime],z=ime==='ruzica'||ime==='plavka'||ime==='ljubica'?DUGA:ime==='travka'||ime==='belka'?PAZ:ime==='masa'?'M-48,-4 C-54,20 -52,34 -44,42 L44,42 C52,34 54,20 48,-4 C50,-60 -50,-60 -48,-4Z':KRATKA;
    return O(z,k.b,3)+(z===DUGA?S('M-50,30 Q-54,60 -46,86 M50,30 Q54,60 46,86 M-38,44 Q-42,66 -34,88 M38,44 Q42,66 34,88',k.s,3):'');
  }
  function glava(ime,izraz='osmeh',bezKose){
    const k=KOSE[ime],oko=(x)=>izraz==='smeh'?S(`M${x-9},2 q9,-11 18,0`,L,3.6):izraz==='spava'?S(`M${x-9},0 q9,8 18,0`,L,3.6):izraz==='kiselo'?S(x<0?`M${x-9},-6 L${x+7},1 L${x-9},8`:`M${x+9},-6 L${x-7},1 L${x+9},8`,L,3.6):E(x,1,9.5,izraz==='cudo'?12:10.5,'#fffdfa',2.2)+K(x+(izraz==='levo'?-3:izraz==='desno'?3:0),2,6,k.oci)+K(x+(izraz==='levo'?-3:izraz==='desno'?3:0),2,3,'#2a1a1a')+K(x+2,-1,2.2,'#fff');
    const usta={osmeh:S('M-11,21 Q0,31 11,21',L,3),smeh:O('M-14,18 Q0,22 14,18 Q12,36 0,36 Q-12,36 -14,18Z','#8a2433',2.8)+P('M-7,31 Q0,27 7,31 Q3,35 0,35 Q-3,35 -7,31Z','#f0808a'),
      cudo:E(0,25,6,8,'#8a2433',2.6),mirno:S('M-8,24 H8',L,3),spava:S('M-7,23 Q0,28 7,23',L,3),levo:S('M-9,22 Q0,29 9,22',L,3),desno:S('M-9,22 Q0,29 9,22',L,3),sapuce:E(4,24,5,4,'#8a2433',2.4),pita:S('M-8,25 Q-2,20 8,23',L,3),kiselo:S('M-12,27 q4,-7 8,0 t8,0 t8,0',L,3.2)}[izraz]||'';
    return (bezKose?'':kosaIza(ime))+
      (ime==='masa'?pletenica(-42,k)+pletenica(42,k):'')+
      E(-43,6,8,10,KOZA2,2.6)+E(43,6,8,10,KOZA2,2.6)+O('M-42,-6 C-44,26 -26,44 0,44 C26,44 44,26 42,-6 C40,-40 -40,-40 -42,-6Z','#fbcfb2',3)+
      E(-27,17,8.5,5.5,'#f58f7c',0,'opacity=".6"')+E(27,17,8.5,5.5,'#f58f7c',0,'opacity=".6"')+(ime==='masa'?[[-32,12],[-26,9],[-21,13],[32,12],[26,9],[21,13],[-3,8],[4,9]].map(a=>K(a[0],a[1],1.4,'#c4764e')).join(''):'')+
      oko(-17)+oko(17)+S('M-26,-15 Q-18,-20 -10,-16 M10,-16 Q18,-20 26,-15',ime==='belka'?'#b9b3bd':k.s,3.2)+S('M-2,12 Q1,15 4,12',KOZA2,3)+usta+
      O(SISKE[ime],k.b,3)+S('M-26,-40 Q-10,-49 8,-47',k.v,4.5,'opacity=".8"')+
      (ime==='ruzica'?O('M22,-46 C14,-62 -2,-60 4,-48 C6,-40 16,-42 22,-46 C26,-62 46,-62 42,-48 C40,-38 28,-42 22,-46Z','#2b1d2b',2.6)+K(22,-47,5,'#46303f',2):'')+
      (ime==='ljubica'?[0,72,144,216,288].map(a=>E(-38,-39,6,9,'#b57be0',2,`transform="rotate(${a} -38 -31)"`)).join('')+K(-38,-31,4.5,'#ffd35c',2):'');
  }
  // Цело дете: глава 0,0; стопала су на y=190.
  function dete(ime,izraz='osmeh',ruke='uzTelo',mestoGlave){ // mestoGlave: цртеж уместо главе (кутија)
    const k=KOSE[ime],sukna=['ruzica','travka','plavka','ljubica'].includes(ime),pant=ime==='masa';
    const noge=pant?O('M-26,100 L-30,168 L-8,168 L0,122 L8,168 L30,168 L26,100Z','#8f6238',3)+R(-32,160,26,11,3,'#a98a66',2.6)+R(6,160,26,11,3,'#a98a66',2.6)+R(-26,128,15,17,3,'#8a8f52',2)+O('M-30,171 L-10,171 L-9,190 L-38,190 Q-40,180 -30,176Z','#9a4f28',3)+O('M30,171 L10,171 L9,190 L38,190 Q40,180 30,176Z','#9a4f28',3)
      :R(-21,128,15,52,6,sukna&&ime!=='travka'?'#fdfbf6':KOZA,3)+R(6,128,15,52,6,sukna&&ime!=='travka'?'#fdfbf6':KOZA,3)+O('M-20,174 L-6,174 Q-4,190 -10,190 L-32,190 Q-34,182 -20,178Z',KOZA,3)+O('M20,174 L6,174 Q4,190 10,190 L32,190 Q34,182 20,178Z',KOZA,3);
    const trup=sukna?O('M-22,40 Q-30,46 -32,66 L-42,138 Q0,150 42,138 L32,66 Q30,46 22,40 Q0,48 -22,40Z',k.kr,3)+(ime==='ruzica'?S('M-30,88 L-36,136 M-18,90 L-21,141 M-6,91 L-7,143 M6,91 L7,143 M18,90 L21,141 M30,88 L36,136',k.ko,3)+S('M-31,84 Q0,92 31,84',k.ko,4)
        :ime==='plavka'?S('M-33,72 Q0,80 33,72 M-35,88 Q0,96 35,88 M-38,104 Q0,112 38,104 M-40,120 Q0,128 40,120','#fdfbf6',4)+P('M17,60 L20,67 L27,69 L20,72 L17,79 L14,72 L7,69 L14,67Z','#ffcc33'):S('M-30,86 Q0,94 30,86',k.ko,4))+
        O('M-20,40 Q-10,50 0,46 Q10,50 20,40 Q12,58 0,50 Q-12,58 -20,40Z',ime==='plavka'?'#fdfbf6':k.kr,2.6)
      :pant?O('M-20,40 L-26,104 L26,104 L20,40Z','#dda33c',3)+O('M-20,40 Q-34,46 -36,66 L-38,108 L-14,108 L-10,52Z','#f4ead6',3)+O('M20,40 Q34,46 36,66 L38,108 L14,108 L10,52Z','#f4ead6',3)+K(18,70,2.6,'#8a5a34')+K(20,86,2.6,'#8a5a34')
      :O('M-22,98 L-28,136 L-3,136 L0,116 L3,136 L28,136 L22,98Z',ime==='belka'?'#f4f4f2':k.ko,3)+O('M-20,40 Q-32,46 -34,66 L-30,106 Q0,112 30,106 L34,66 Q32,46 20,40 Q0,50 -20,40Z',k.kr,3)+(ime==='zarko'?S('M-32,66 Q0,74 32,66 M-31,80 Q0,88 31,80 M-30,94 Q0,102 30,94','#ffc37a',5):ime==='mracko'?[[-14,66],[8,60],[18,82],[-6,88],[-20,96],[4,100]].map(a=>P(`M${a[0]},${a[1]-3.5} l1.2,2.4 l2.4,1.1 l-2.4,1.1 l-1.2,2.4 l-1.2,-2.4 l-2.4,-1.1 l2.4,-1.1Z`,'#ffe9a8')).join(''):'');
    const rukav=pant?'#f4ead6':k.kr,R1=(a,b,c,d2,e,f)=>S(`M${a},${b} Q${c},${d2} ${e},${f}`,L,19)+S(`M${a},${b} Q${c},${d2} ${e},${f}`,rukav,13.5)+K(e,f,8.5,'#fbcfb2',2.6);
    const r={uzTelo:R1(-29,60,-44,84,-42,110)+R1(29,60,44,84,42,110),izaLedja:'',cekaju:R1(-29,60,-52,74,-40,62-12)+R1(29,60,52,74,40,62-12),uvis:R1(-29,58,-54,44,-60,16)+R1(29,58,54,44,60,16),lampaD:R1(-29,60,-44,84,-42,110)+R1(29,60,46,72,62,56),lampaL:R1(29,60,44,84,42,110)+R1(-29,60,-46,72,-62,56)}[ruke]||'';
    const iza=ruke==='izaLedja'?S('M-28,58 Q-50,82 -30,100 M28,58 Q50,82 30,100',L,19)+S('M-28,58 Q-50,82 -30,100 M28,58 Q50,82 30,100',rukav,13.5):'';
    return E(0,192,44,7,'#2b1650',0,'opacity=".18"')+kosaIza(ime)+iza+noge+R(-9,34,18,14,4,KOZA2,2.6)+trup+r+`<g class="glava">${mestoGlave||glava(ime,izraz,true)}</g>`;
  }

  /* ---------- кухиња ---------- */
  const vekna=(namaz)=>E(0,2,84,8,'#2b1650',0,'opacity=".15"')+O('M-80,0 Q-90,-40 -64,-58 Q-40,-70 0,-68 Q44,-70 66,-57 Q90,-40 80,0Z','#c98542',3)+P('M-76,-4 Q-84,-36 -61,-52 Q-38,-63 0,-61 Q42,-63 62,-51 Q74,-42 77,-26 Q40,-44 0,-44 Q-50,-42 -72,-14Z','#e0a45c')+
    S('M-42,-64 Q-34,-36 -40,-2 M-18,-67 Q-10,-36 -16,-2 M6,-68 Q14,-36 8,-2 M30,-67 Q38,-36 32,-2 M54,-62 Q60,-36 55,-2','#9c5f28',2.6)+
    (namaz?O('M-84,-26 Q-92,-58 -62,-68 Q-30,-80 0,-77 Q48,-80 70,-66 Q92,-52 83,-22 Q74,-14 70,-26 Q62,-8 54,-26 Q44,-2 36,-26 Q24,-12 16,-28 Q4,-4 -8,-28 Q-20,-10 -30,-28 Q-42,2 -52,-26 Q-64,-8 -70,-26 Q-78,-14 -84,-26Z','#6b3a1e',3)+S('M-58,-58 Q-30,-68 0,-66','#a8673c',5):'');
  const kriska=(namaz)=>E(0,2,62,7,'#2b1650',0,'opacity=".15"')+O('M-56,-8 L-56,-2 Q0,8 56,-2 L56,-8Z','#a8662e',3)+O('M-56,-8 Q-62,-22 -40,-25 Q0,-32 40,-25 Q62,-22 56,-8 Q0,2 -56,-8Z','#f6dca8',3)+
    (namaz?O('M-46,-11 Q-52,-22 -30,-23 Q0,-31 32,-23 Q52,-20 46,-11 Q38,-3 28,-7 Q14,2 0,-4 Q-16,2 -28,-6 Q-40,-3 -46,-11Z','#6b3a1e',2.6)+S('M-26,-19 Q0,-25 20,-20','#a8673c',4):P('M-30,-16 h4 v3 h-4Z M10,-20 h5 v3 h-5Z M-6,-11 h4 v2 h-4Z M26,-13 h4 v2 h-4Z','#e2bd7c'));
  const poklopac=(namaz)=>R(-31,-13,62,15,4,'#d8384a',3)+S('M-20,-12 V1 M-8,-12 V1 M4,-12 V1 M16,-12 V1','#b0202f',2.4)+(namaz?O('M-30,-12 Q-28,-24 -8,-21 Q10,-27 28,-18 Q34,-10 26,-9 Q20,-1 14,-10 Q2,2 -6,-9 Q-18,0 -30,-12Z','#6b3a1e',2.4):'');
  const tegla=(o)=>E(0,2,40,6,'#2b1650',0,'opacity=".15"')+(o.namaz?O('M-41,-6 Q-48,-40 -38,-70 L38,-70 Q48,-40 41,-6 Q30,2 22,-6 Q12,8 0,-4 Q-14,8 -24,-4 Q-34,4 -41,-6Z','#6b3a1e',3):'')+
    O('M-34,-4 Q-34,0 -28,0 L28,0 Q34,0 34,-4 L34,-58 Q34,-66 26,-70 L-26,-70 Q-34,-66 -34,-58Z',o.namaz?'#5c3018':'#7a4526',3)+(o.namaz?'':P('M-29,-56 Q-29,-63 -23,-65 L-17,-65 L-17,-5 L-29,-5Z','#a06a45','opacity=".8"'))+
    R(-31,-48,62,28,4,'#fff4dc',2.6)+T(0,-29,'НАМАЗ',15,'#4b2e2b')+(o.namaz?O('M-33,-50 Q-20,-58 -6,-48 Q4,-30 14,-44 Q24,-54 33,-46 L33,-60 L-33,-60Z','#6b3a1e',2.4):'')+
    (o.otvorena?E(0,-71,27,6,'#4a2713',3)+E(0,-70,20,3.4,'#8a5230'):G('translate(0 -71)',poklopac(o.poklopac)));
  const kasika=(namaz)=>S('M0,0 L0,-52',L,9)+S('M0,0 L0,-52','#c9d3de',4.5)+E(0,-64,11,15,'#dbe3ea',3)+(namaz?E(0,-66,8.5,11,'#6b3a1e',2):E(-2,-66,4,7,'#f4f8fb'));
  const tacna=E(0,8,98,9,'#2b1650',0,'opacity=".15"')+O('M-94,-4 Q-96,8 -80,8 L80,8 Q96,8 94,-4Z','#c4a06a',3)+E(0,-4,94,10,'#e8cf9e',3)+E(0,-4,80,6.5,'#d9bb82');
  const VIS={vekna:62,kriska:16,tegla:84};
  function gomila(g,st){let y=-6;return g.map(x=>{const h=x.v==='vekna'?vekna(x.namaz):x.v==='kriska'?kriska(x.namaz):tegla({namaz:x.namaz,otvorena:st.otvorena,poklopac:st.poklopacNamazan});const r=G(`translate(0 ${y})`,h);y-=VIS[x.v];return r;}).join('');}

  /* ---------- чудовиште ---------- */
  // Стоји на y=0, високо око 210. Исти цртач прави и дететов узор и роботов цртеж.
  let broj=0;
  function cudoviste(o,sken){
    const id='c'+(++broj),B={zelena:['#7cc46a','#5aa34c'],ljubicasta:['#a883dc','#8860c0'],narandzasta:['#ff9d4d','#e67c2a'],karo:['#fff','#e5364c'],tufne:['#ffe27a','#2d63c8']}[o.boja]||['#ddd','#bbb'];
    const T1='M-62,-62 C-74,-150 -44,-186 0,-186 C44,-186 74,-150 62,-62 C58,-34 -58,-34 -62,-62Z';
    const sara=o.boja==='karo'?`<pattern id="${id}" width="30" height="30" patternUnits="userSpaceOnUse"><rect width="30" height="30" fill="#fff"/><rect width="15" height="30" fill="#e5364c" opacity=".55"/><rect width="30" height="15" fill="#e5364c" opacity=".55"/></pattern>`
      :o.boja==='tufne'?`<pattern id="${id}" width="34" height="34" patternUnits="userSpaceOnUse"><rect width="34" height="34" fill="#ffe27a"/><circle cx="9" cy="9" r="6.5" fill="#2d63c8"/><circle cx="26" cy="26" r="6.5" fill="#d8384a"/></pattern>`:'';
    const boja=sara?`url(#${id})`:B[0],nogaB=sara?B[1]:B[1];
    const noga=(x,s)=>O(`M${x-8},-52 L${x-8},-12 Q${x-8+(s<0?-12:0)},0 ${x-8+(s<0?-10:0)},0 L${x+8+(s>0?10:0)},0 Q${x+8+(s>0?12:0)},-12 ${x+8},-12 L${x+8},-52Z`,nogaB,3);
    const noge={dve:()=>noga(-26,-1)+noga(26,1),cetiri:()=>[-46,-17,17,46].map(x=>noga(x,x)).join(''),sest:()=>[-52,-32,-11,11,32,52].map(x=>noga(x,x)).join(''),deset:()=>[-58,-46,-33,-20,-7,7,20,33,46,58].map(x=>O(`M${x-5},-50 L${x-5},-6 Q${x-8},0 ${x},0 Q${x+8},0 ${x+5},-6 L${x+5},-50Z`,nogaB,2.4)+O(`M${x-6},-7 h12 v7 h-14Z`,'#a8693f',2)).join(''),
      tockovi:()=>S('M-36,-50 V-20 M36,-50 V-20',L,9)+[-36,36].map(x=>K(x,-20,20,'#4a4f5c',3)+K(x,-20,9,'#d5dce4',2.6)+S(`M${x-8},-20 H${x+8} M${x},-28 V-12`,L,2)).join(''),
      opruge:()=>[-30,30].map(x=>S(`M${x-14},-50 L${x+14},-42 L${x-14},-34 L${x+14},-26 L${x-14},-18 L${x+14},-10`,L,8)+S(`M${x-14},-50 L${x+14},-42 L${x-14},-34 L${x+14},-26 L${x-14},-18 L${x+14},-10`,'#c9d3de',4)+R(x-20,-9,40,9,4,'#d8384a',3)).join('')}[o.noge];
    const oko=(x,y,r)=>K(x,y,r,'#fffdfa',3)+K(x,y+1,r*.5,'#2a1a1a')+K(x+r*.18,y-r*.18,r*.18,'#fff');
    const oci={jedno:()=>oko(0,-134,24),dva:()=>oko(-22,-134,17)+oko(22,-134,17),tri:()=>oko(-32,-130,14)+oko(0,-142,14)+oko(32,-130,14),sedam:()=>[[-40,-118],[-34,-142],[-14,-156],[12,-156],[33,-142],[41,-118],[0,-132]].map(a=>oko(a[0],a[1],10.5)).join(''),
      naocare:()=>S('M-58,-142 L58,-142',L,6)+O('M-52,-146 L-6,-146 Q-6,-116 -28,-114 Q-52,-116 -52,-146Z','#23242c',3)+O('M52,-146 L6,-146 Q6,-116 28,-114 Q52,-116 52,-146Z','#23242c',3)+S('M-44,-139 L-34,-124 M14,-139 L24,-124','#8fa6bd',4)}[o.oci];
    const nj='#f2817c',nos={bez:()=>'',okrugao:()=>K(0,-104,9.5,nj,3)+E(-3,-107,3,2,'#ffc4bd'),dugacak:()=>S('M0,-112 Q4,-86 24,-84 Q36,-82 34,-94',L,17)+S('M0,-112 Q4,-86 24,-84 Q36,-82 34,-94',nj,11),
      trinosa:()=>[-24,0,24].map(x=>K(x,-104,9.5,nj,3)+E(x-3,-107,3,2,'#ffc4bd')).join(''),
      slavina:()=>O('M-9,-116 L-9,-98 Q-9,-92 2,-92 L22,-92 Q26,-92 26,-86 L26,-80 L38,-80 L38,-92 Q36,-106 22,-106 L9,-106 L9,-116Z','#b9c6d3',3)+S('M0,-116 V-124 M-13,-125 H13',L,7)+S('M-13,-125 H13','#e5364c',4)+O('M32,-74 q-6,9 0,12 q6,-3 0,-12Z','#58b4e8',2)}[o.nos];
    const usta={osmeh:()=>S('M-26,-80 Q0,-54 26,-80',L,5),jezik:()=>S('M-24,-78 Q0,-66 24,-78',L,5)+O('M-9,-72 L-9,-54 Q0,-42 9,-54 L9,-72Z','#f0607a',3)+S('M0,-70 V-55','#c43d57',2),zubi:()=>O('M-28,-82 Q0,-74 28,-82 Q22,-54 0,-54 Q-22,-54 -28,-82Z','#7a2030',3)+O('M-14,-79 l10,2 l-1,10 l-8,0Z','#fffdfa',2.4)+O('M14,-79 l-10,2 l1,10 l8,0Z','#fffdfa',2.4),
      cibzar:()=>S('M-34,-72 H34',L,11)+S('M-34,-72 H34','#c9d3de',6)+S('M-34,-72 H34',L,6,'stroke-dasharray="2 6" stroke-linecap="butt"')+O('M20,-78 h12 v20 q-6,6 -12,0Z','#ffcc33',2.6),
      truba:()=>O('M-12,-78 L16,-78 L46,-94 L46,-46 L16,-62 L-12,-62Z','#ffcc33',3)+E(46,-70,7,24,'#e0a020',3)+S('M0,-78 V-86 M9,-78 V-86',L,4)}[o.usta];
    const gl={rogovi:()=>O('M-44,-160 Q-70,-184 -56,-214 Q-46,-192 -24,-180Z','#f6e3b8',3)+O('M44,-160 Q70,-184 56,-214 Q46,-192 24,-180Z','#f6e3b8',3),antene:()=>S('M-18,-182 Q-22,-206 -36,-212 M18,-182 Q22,-206 36,-212',L,5)+K(-37,-214,8.5,'#ff7aa8',3)+K(37,-214,8.5,'#ff7aa8',3),
      kosa:()=>O('M-46,-160 L-60,-186 L-40,-184 L-42,-212 L-18,-196 L-4,-222 L12,-198 L36,-214 L36,-186 L60,-188 L46,-160 Q0,-178 -46,-160Z','#5a3a8a',3),
      patika:()=>G('translate(-14 -210) scale(1.35)',patika('lose')),
      saksija:()=>S('M0,-214 V-236 M0,-226 Q-14,-228 -16,-238',"#3f8a3a",5)+[0,72,144,216,288].map(a=>E(0,-249,6,10,'#ff7aa8',2.4,`transform="rotate(${a} 0 -242)"`)).join('')+K(0,-242,5.5,'#ffcc33',2)+O('M-26,-212 L26,-212 L19,-182 L-19,-182Z','#c4683c',3)+R(-30,-219,60,11,3,'#d87c4c',3)}[o.glava];
    const ruka=s=>S(`M${s*58},-104 Q${s*84},-96 ${s*82},-122`,L,17)+S(`M${s*58},-104 Q${s*84},-96 ${s*82},-122`,nogaB,11);
    const deo={noge:noge&&noge(),telo:`<defs>${sara}</defs>`+ruka(-1)+ruka(1)+O(T1,boja,3.6)+(sara?'':P('M36,-172 C64,-150 66,-100 56,-52 C48,-42 30,-40 16,-39 C48,-70 50,-130 36,-172Z',B[1],'opacity=".55"')+E(-26,-166,14,6,'#fff',0,'opacity=".35" transform="rotate(-24 -26 -166)"')),glava:gl&&gl(),oci:oci&&oci(),nos:nos&&nos(),usta:usta&&usta()};
    if(sken)return deo; // за цртање део по део
    return['noge','glava','telo','oci','usta','nos'].map(k=>deo[k]||'').join('');
  }
  const poprsje=(ime,izraz)=>kosaIza(ime)+O('M-42,72 Q-44,44 -16,38 L16,38 Q44,44 42,72Z',KOSE[ime].kr,3)+(ime==='plavka'||ime==='zarko'?S('M-40,56 Q0,66 40,56',ime==='plavka'?'#fdfbf6':'#ffc37a',5):ime==='masa'?O('M-14,40 L-12,72 L12,72 L14,40Z','#dda33c',2.4):'')+`<g class="glava">${glava(ime,izraz,true)}</g>`;
  // батеријска лампа, гледа удесно, рука је у (0,0)
  const lampa=(b='#ffcc33')=>R(-18,-8,34,16,5,b,3)+O('M16,-9 L32,-16 L32,16 L16,9Z','#e8a81a',3)+E(33,0,5,16,'#fffbe0',2.6)+R(-6,-12,12,6,3,'#e5364c',2);
  // Магична кутија: дрвена, са два бројчаника уместо очију и решетком уместо уста; дно у (0,0)
  const kutijaM=(gori,kvar)=>E(0,2,64,8,'#120a33',0,'opacity=".35"')+S('M34,-104 q18,-14 10,-30',L,6)+S('M34,-104 q18,-14 10,-30','#e8c25a',3)+K(43,-140,9,gori?'#fff3b8':'#e5364c',3)+
    R(-56,-104,112,104,14,'#1f9d94',3.6)+P('M30,-102 L42,-102 Q54,-102 54,-90 L54,-14 Q54,-2 42,-2 L30,-2Z','#15807a')+R(-46,-94,92,44,10,'#fff1cf',3)+
    [-22,22].map(x=>K(x,-72,16,kvar?'#ff9b8a':gori?'#fff7b0':'#ffe08a',3)+(kvar?S(`M${x-6},-78 l12,12 M${x+6},-78 l-12,12`,L,4):S(`M${x},-72 l${gori?7:0},-9`,L,4)+K(x,-72,3.4,L))).join('')+
    R(-34,-42,68,26,8,gori?'#ffcc33':'#5a3a33',3)+S('M-22,-41 V-17 M-11,-41 V-17 M0,-41 V-17 M11,-41 V-17 M22,-41 V-17',gori?'#e8681a':'#8a6a5a',3)+[[-47,-10],[47,-10],[-47,-46],[47,-46]].map(a=>P(`M${a[0]},${a[1]-5} l1.6,3.4 l3.4,1.6 l-3.4,1.6 l-1.6,3.4 l-1.6,-3.4 l-3.4,-1.6 l3.4,-1.6Z`,'#ffcc33')).join('');
  return{poprsje,lampa,kutijaM,NS,L,P,O,S,K,E,R,T,G,svg,stopalo,stopaloBoso,patika,carapa:carapa(oblikCarape),masnaNaCarapi,Tata,glava,dete,KOSE,vekna,kriska,tegla,kasika,tacna,gomila,poklopac,VIS,cudoviste};
})();

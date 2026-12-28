// Честитка: дете само састави реченицу, обележи шта је натпис, а робот је прочита дословно. Правила су у cestitka-svet.js.
const Cestitka=(()=>{
  const C=Crtezi,{P,O,S,K,E,R,G,L,niz}=C,W=296,H=344;
  const BOJA={crvena:'#d8384a',plava:'#2d63c8',zelena:'#2f9644',zuta:'#e8b400',narandzasta:'#f0762a',ljubicasta:'#7a3db8',roze:'#ef7fae',braon:'#8a5230',crna:'#23242c',siva:'#8a8f9c',zlatna:'#d9a520',bela:'#fffef9'};
  const DUGA=['#d8384a','#f0762a','#e8b400','#2f9644','#2d63c8','#7a3db8'];
  const lice=(x,y,r=1)=>K(x-7*r,y,2.4*r,L)+K(x+7*r,y,2.4*r,L)+S(`M${x-6*r},${y+7*r} q${6*r},${6*r} ${12*r},0`,L,2.4);
  // Мали цртежи, сваки у квадрату од −50 до 50. b је боја коју је дете рекло.
  const CRT={
    torta:b=>O('M-40,44 V8 Q-40,0 -32,0 H32 Q40,0 40,8 V44Z',b||'#ffb3cf',3)+P('M-40,14 q10,14 20,0 t20,0 t20,0 t20,0 V6 Q40,0 32,0 H-32 Q-40,0 -40,6Z','#fff',`stroke="${L}" stroke-width="2.4"`)+O('M-26,0 V-18 Q-26,-22 -20,-22 H20 Q26,-22 26,-18 V0Z',b||'#ff8fb8',3)+[-14,0,14].map((x,i)=>R(x-2.6,-38,5.2,16,1,DUGA[i*2],2)+O(`M${x},-50 q-5,7 0,10 q5,-3 0,-10Z`,'#ffcc33',1.8)).join('')+S('M-48,45 H48',L,4),
    srce:b=>O('M0,40 C-62,0 -44,-44 -16,-38 Q-4,-35 0,-20 Q4,-35 16,-38 C44,-44 62,0 0,40Z',b||'#e5364c',3)+S('M-26,-22 q-8,6 -5,16','#fff',4,'opacity=".7"'),
    cvet:b=>S('M0,0 V46',L,8)+S('M0,0 V46','#3f9a42',4)+E(14,30,12,6,'#5cb050',2.4,'transform="rotate(-30 14 30)"')+niz(6,i=>E(0,-34,11,15,b||'#ff7aa8',2.6,`transform="rotate(${i*60} 0 -14)"`))+K(0,-14,10,'#ffcc33',2.6),
    balon:b=>S('M0,14 q8,12 0,20 t0,16',L,2.6)+O('M0,14 C-34,2 -34,-48 0,-48 C34,-48 34,2 0,14Z',b||'#e5364c',3)+P('M-5,14 L5,14 L0,20Z',b||'#e5364c',`stroke="${L}" stroke-width="2.4"`)+S('M-14,-34 q-6,6 -6,14','#fff',4,'opacity=".8"'),
    macka:()=>G('translate(0 44) scale(1.05)',C.macka()),
    pas:b=>O('M-30,-22 Q-46,-20 -44,10 Q-34,14 -28,0Z',b||'#8a5230',3)+O('M30,-22 Q46,-20 44,10 Q34,14 28,0Z',b||'#8a5230',3)+O('M-32,-6 Q-32,-42 0,-42 Q32,-42 32,-6 Q32,38 0,38 Q-32,38 -32,-6Z',b||'#d9a565',3)+E(0,14,17,14,'#fff3dc',2.4)+K(-13,-10,4,L)+K(13,-10,4,L)+E(0,7,6.5,5,L)+S('M0,12 V18 M-8,20 q8,6 16,0',L,2.6)+O('M-4,23 v8 q4,6 8,0 v-8Z','#f0607a',2),
    sunce:b=>niz(10,i=>S('M0,-32 V-46',L,8,`transform="rotate(${i*36})"`)+S('M0,-32 V-46',b||'#f2b400',4.5,`transform="rotate(${i*36})"`))+K(0,0,26,b||'#ffcc33',3)+lice(0,-3,1.1),
    kuca:b=>R(-32,-6,64,50,2,b||'#ffe0a8',3)+O('M-44,-4 L0,-44 L44,-4Z',b?'#8a5230':'#d8384a',3)+R(-10,14,20,30,2,'#1f9d94',2.6)+R(14,6,13,13,1,'#8fd0f5',2.4)+R(-27,6,13,13,1,'#8fd0f5',2.4)+R(18,-42,10,20,1,'#a8693f',2.6),
    zvezda:b=>O('M0,-46 L13,-15 L46,-13 L20,8 L29,42 L0,23 L-29,42 L-20,8 L-46,-13 L-13,-15Z',b||'#ffcc33',3)+lice(0,-2,.9),
    lopta:b=>b?K(0,0,38,b,3)+S('M-38,0 Q0,18 38,0 M0,-38 Q18,0 0,38',L,2.6):G('translate(0 40) scale(2)',C.lopta),
    duga:()=>DUGA.map((b,i)=>S(`M${-46+i*5},26 a${46-i*5},${46-i*5} 0 0 1 ${92-i*10},0`,b,5.6,'stroke-linecap="butt"')).join('')+E(-34,28,14,9,'#fff',2.6)+E(34,28,14,9,'#fff',2.6),
    riba:b=>O('M22,0 L46,-20 Q40,0 46,20Z',b||'#ff9d3a',3)+O('M-44,0 Q-16,-34 26,0 Q-16,34 -44,0Z',b||'#ff9d3a',3)+K(-24,-5,4,L)+S('M-8,-13 q8,13 0,26 M6,-9 q6,9 0,18',L,2.6),
    cudoviste:()=>G('translate(0 46) scale(.42)',C.cudoviste({boja:'zelena',oci:'tri',nos:'okrugao',usta:'zubi',glava:'rogovi',noge:'cetiri'})),
    zmaj:b=>O('M-8,-6 L-40,-34 L-34,-8 L-46,0 L-18,14Z',b?'#ffcc33':'#ffb84d',3)+S('M14,30 Q44,40 40,14',L,13)+S('M14,30 Q44,40 40,14',b||'#5cb050',7.5)+P('M40,6 L32,18 L48,18Z','#e5364c',`stroke="${L}" stroke-width="2.4"`)+O('M-20,44 Q-26,6 -8,-2 Q18,-6 24,20 Q26,38 16,44Z',b||'#5cb050',3)+O('M-26,-2 Q-34,-34 -10,-42 Q14,-46 18,-24 L36,-22 Q42,-8 24,-4 Q0,6 -26,-2Z',b||'#5cb050',3)+K(-2,-27,5.5,'#fff',2.4)+K(0,-27,2.4,L)+S('M8,-11 H28',L,2.6)+O('M40,-18 q14,-6 10,6 q-4,6 -12,2Z','#ff9d3a',2)+S('M-24,-34 l-8,-8 M-12,-41 l-3,-9',L,4),
    robot:()=>G('translate(0 8) scale(.62)',C.kutijaDete('#d9a565')+K(0,8,11,'#e5364c',3)),masa:()=>G('scale(.84)',C.glava('masa','smeh')),
    drvo:b=>G('translate(0 47) scale(.38)',C.drvo(b||'#4e9a45')),
    leptir:b=>O('M0,0 C-14,-40 -48,-36 -42,-8 C-40,4 -16,8 0,0 C-20,6 -34,22 -24,34 C-12,42 -2,20 0,0Z',b||'#8f6bdc',3)+O('M0,0 C14,-40 48,-36 42,-8 C40,4 16,8 0,0 C20,6 34,22 24,34 C12,42 2,20 0,0Z',b||'#8f6bdc',3)+K(-26,-16,6,'#ffcc33',2)+K(26,-16,6,'#ffcc33',2)+S('M0,-16 V26',L,7)+S('M0,-16 Q-6,-34 -14,-36 M0,-16 Q6,-34 14,-36',L,2.6),
    auto:b=>O('M-46,22 V4 Q-46,-4 -36,-6 L-24,-26 H16 L30,-6 Q46,-4 46,6 V22Z',b||'#2d63c8',3)+P('M-19,-20 H-4 V-6 H-27Z M2,-20 H13 L22,-6 H2Z','#d6f0fb',`stroke="${L}" stroke-width="2.4"`)+[-24,24].map(x=>K(x,23,11,'#3a3f4a',3)+K(x,23,4,'#fff')).join(''),
    poklon:b=>R(-34,-10,68,52,3,b||'#58b4e8',3)+R(-40,-22,80,16,3,b||'#7cc8ec',3)+R(-7,-22,14,64,0,'#e5364c',2.4)+O('M0,-22 Q-30,-48 -30,-30 Q-26,-18 0,-22Z','#e5364c',2.6)+O('M0,-22 Q30,-48 30,-30 Q26,-18 0,-22Z','#e5364c',2.6),
    patika:()=>G('translate(-22 6) scale(1.7)',C.patika('masna')),kruna:b=>O('M-42,28 L-46,-24 L-22,-2 L0,-36 L22,-2 L46,-24 L42,28Z',b||'#ffcc33',3)+S('M-41,16 H41',L,2.6)+[['#e5364c',0],['#2d63c8',-24],['#2f9644',24]].map(a=>K(a[1],6,5,a[0],2)).join('')+[-46,0,46].map((x,i)=>K(x,i===1?-38:-26,5,'#fff',2.4)).join(''),
    jabuka:b=>O('M0,-18 C-44,-36 -48,40 -12,42 Q0,38 12,42 C48,40 44,-36 0,-18Z',b||'#e5364c',3)+S('M0,-18 Q0,-34 8,-42',L,4)+E(17,-34,13,6,'#5cb050',2.4,'transform="rotate(-20 17 -34)"')+S('M-24,-6 q-6,8 -4,18','#fff',4,'opacity=".7"'),
    sladoled:b=>O('M-20,2 L0,48 L20,2Z','#e2a869',3)+S('M-12,12 L8,28 M12,12 L-8,28','#b57a45',2.4)+K(-12,-8,16,b||'#ff9fc4',3)+K(12,-8,16,b||'#fff3dc',3)+K(0,-28,16,b||'#8a5230',3)+K(0,-46,4.6,'#e5364c',2),
    mesec:b=>O('M14,-42 A44,44 0 1 0 14,42 A34,34 0 0 1 14,-42Z',b||'#ffe27a',3)+K(-14,-4,3,L)+S('M-10,14 q6,2 10,-4',L,2.6),
    brod:b=>S('M0,12 V-44',L,4)+O('M4,-42 L38,4 H4Z','#fff',3)+O('M-4,-32 L-28,4 H-4Z',b||'#ffcc33',3)+O('M-44,10 H44 L30,36 H-30Z',b||'#d8384a',3)+S('M-48,42 q8,-7 16,0 t16,0 t16,0 t16,0 t16,0 t16,0','#58b4e8',4),
    raketa:b=>O('M-16,20 L-34,40 L-14,34Z','#d8384a',3)+O('M16,20 L34,40 L14,34Z','#d8384a',3)+O('M-10,34 Q0,58 10,34Z','#ff9d3a',2.6)+O('M0,-48 Q24,-22 16,34 H-16 Q-24,-22 0,-48Z',b||'#fff',3)+K(0,-10,9,'#8fd0f5',3)+S('M-17,16 H17',L,2.6),
    sveca:b=>R(-10,-10,20,54,3,b||'#ffb3cf',3)+S('M-10,8 L10,-2 M-10,26 L10,16','#fff',4)+S('M0,-10 V-18',L,3)+O('M0,-46 Q-14,-26 0,-18 Q14,-26 0,-46Z','#ffcc33',2.6),
    zec:b=>[-13,13].map(x=>E(x,-30,8.5,20,b||'#e8e2ee',3,`transform="rotate(${x} ${x} -30)"`)+E(x,-30,3.6,13,'#ffb3cf',0,`transform="rotate(${x} ${x} -30)"`)).join('')+E(0,12,31,28,b||'#e8e2ee',3)+K(-11,6,3.6,L)+K(11,6,3.6,L)+P('M-4,14 h8 l-4,5Z','#f0607a')+S('M0,19 V24 M-8,25 q8,6 16,0',L,2.4)+R(-5,27,10,9,1,'#fff',2),
    devojcica:()=>G('scale(.84)',C.glava('ruzica','osmeh')),decak:()=>G('scale(.84)',C.glava('zarko','osmeh')),
    nesto:b=>S('M-40,10 C-60,-40 10,-60 20,-20 C30,20 -30,30 -20,0 C-10,-30 50,-30 44,14 C40,44 -20,50 -30,30 C-36,16 10,-4 24,10',b||'#7a3db8',5),
    kutija:(b,r)=>O('M-38,-16 L-22,-34 H44 L30,-16Z','#efc68b',3)+R(-38,-16,68,56,2,b||'#d9a565',3)+O('M30,-16 L44,-34 V22 L30,40Z','#bd8747',3)+[-20,-2,14].map(x=>K(x,2,4.2,L)).join('')+(r?C.T(-4,30,r.length>9?r.slice(0,8)+'…':r,Math.min(17,100/Math.max(4,Math.min(9,r.length))),L):'')
  };

  /* ---------- натпис ---------- */
  const cx=document.createElement('canvas').getContext('2d');
  const sir=(t,f)=>{cx.font='800 100px "Shantell Sans","Comic Sans MS",sans-serif';return cx.measureText(t).width*f/100;};
  function prelomi(t,w,f){const r=[''];t.split(' ').forEach(x=>{const p=r[r.length-1],n=p?p+' '+x:x;if(p&&sir(n,f)>w)r.push(x);else r[r.length-1]=n;});return r;}
  function slozi(pasusi,w,h,naj,najm=9){for(let f=naj;f>=najm;f-=1.5){const r=pasusi.flatMap(p=>prelomi(p,w,f));if(r.length*f*1.14<=h&&r.every(x=>sir(x,f)<=w))return{f,r};}
    const r=pasusi.flatMap(p=>prelomi(p,w,najm));return{f:najm,r,s:Math.min(1,...r.map(x=>w/sir(x,najm)))};}
  // Врти се кроз речи: свака добија своју цикцак црту, да се види да је нешто писано, а да се не прочита.
  const zvrljka=(t,x,y,f)=>{let X=x-sir(t,f)/2;return t.split(' ').map((r,i)=>{const w=Math.max(12,sir(r,f)),n=Math.max(3,Math.round(r.length*1.3));let d=`M${X.toFixed(1)},${y-f*.2}`;for(let q=1;q<=n;q++)d+=` L${(X+w*q/n).toFixed(1)},${(y-f*(q%2?.75-(q*i%3)*.1:.05)).toFixed(1)}`;X+=w+f*.35;return d;});};
  let br=0;
  // Цела честитка: слика од 296 × 344. Враћа и редове, да рука зна куда да иде.
  function slika(s,{mesto=[18,18,W-36],sakrij=false}={}){
    const n=s.natpis,id='ce'+(++br),ima=s.crtezi.length>0;let t='',redovi=[],h='';
    if(n&&n.t&&n.puta>0){
      let tx=n.slova==='velika'||n.slova==='ogromna'?n.t.toLocaleUpperCase('sr'):n.slova==='mala'||n.slova==='sitna'?n.t.toLocaleLowerCase('sr'):n.t;
      if(n.unazad)tx=[...tx].reverse().join('');if(n.polako)tx=[...tx].join(' ').replace(/ {3}/g,'   ');
      const[mx,my,w]=mesto,vis=n.zid?170:ima?150:290,k=Math.min(n.puta,n.puta>3?30:3),pas=Array(k).fill(tx);
      const Q=n.slova==='ogromna'?{f:128,r:prelomi(tx,w*1.6,128)}:n.slova==='sitna'?{f:6.5,r:[pas.join(' · ').slice(0,90)]}:slozi(pas,w,n.puta>3&&!(ima&&n.puta<=12)?320:vis,n.zid?44:52,n.puta>3?7:9);
      const vh=Q.r.length*Q.f*1.14,y0=my+(n.slova==='ogromna'?Q.f*.35:Math.max(0,((n.puta>3&&!(ima&&n.puta<=12)?310:vis)-vh)/2)),X=mx+w/2;
      const boja=n.boja==='bela'?'#fffefb':BOJA[n.boja]||(n.zid?'#7a3db8':L);
      redovi=Q.r.map((r,i)=>({x:X,y:y0+Q.f*(.86+i*1.14),w:Math.min(W+30,sir(r,Q.f)),f:Q.f,t:r}));
      t=redovi.map((r,i)=>{
        let u;if(n.brzo)u=zvrljka(r.t,r.x,r.y,r.f).map(d=>S(d,n.boja==='sarena'?DUGA[i%6]:boja,Math.max(2,r.f*.09))).join('');
        else{const sad=n.boja==='sarena'?[...r.t].map((c,q)=>`<tspan fill="${DUGA[q%6]}">${esc(c)}</tspan>`).join(''):esc(r.t);
          u=`<text x="${r.x.toFixed(1)}" y="${r.y.toFixed(1)}" font-size="${r.f}" fill="${boja}" text-anchor="middle" xml:space="preserve" font-family="Shantell Sans,Comic Sans MS,sans-serif" font-weight="800"${n.boja==='bela'?' stroke="#e9e2d2" stroke-width=".7"':''}${Q.s?` textLength="${(r.w*Q.s).toFixed(0)}" lengthAdjust="spacingAndGlyphs"`:''}>${sad}</text>`;}
        return `<clipPath id="${id}-${i}"><rect data-rez="${i}" x="${(r.x-r.w/2-8).toFixed(1)}" y="${(r.y-r.f*1.2).toFixed(1)}" width="${sakrij?0:(r.w+16).toFixed(1)}" height="${(r.f*1.8).toFixed(1)}"/></clipPath><g clip-path="url(#${id}-${i})">${u}</g>`;}).join('');
      if(n.naopako)t=`<g transform="rotate(180 ${X} ${(y0+vh/2).toFixed(1)})">${t}</g>`;
      if(n.lepo)t+=`<g data-lepo="1"${sakrij?' opacity="0"':''}>`+redovi.slice(0,6).flatMap(r=>[-1,1].map(q=>G(`translate(${Math.max(mx+4,Math.min(mx+w-4,r.x+q*(r.w/2+6))).toFixed(1)} ${(r.y-r.f*.7).toFixed(1)}) rotate(${q*12}) scale(.72)`,`<g style="--b:1">${C.masnaNaCarapi.replace(/#fdf8ef/g,'#ff7aa8')}</g>`))).join('')+'</g>';
    }
    // цртежи: доле, а ако их је много или су огромни, преко целог листа
    const mnogo=s.crtezi.some(c=>c.broj>12),st=[];s.crtezi.forEach((c,i)=>{for(let q=0;q<Math.min(c.broj,60);q++)st.push([c,i,q]);});
    const mali=st.filter(x=>x[0].vel<=3),[ax,ay,aw,ah]=mnogo?[6,6,W-12,H-12]:n&&n.t&&!n.zid?[14,176,W-28,156]:[14,40,W-28,260];
    let kol=1;while(Math.ceil(mali.length/kol)*(aw/kol)>ah&&kol<12)kol++;const red=Math.max(1,Math.ceil(mali.length/kol)),cel=Math.min(aw/kol,ah/red);
    const crt=s.crtezi.map(()=>'');
    mali.forEach(([c,i,q],j)=>{const r=Math.floor(j/kol),u=Math.min(kol,mali.length-r*kol),x=ax+aw/2+((j%kol)-(u-1)/2)*Math.min(aw/kol,cel*1.25),y=ay+ah/2+(r-(red-1)/2)*(ah/red);crt[i]+=G(`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${((j*37)%13)-6}) scale(${(cel/108*(c.vel>1?1.18:c.vel)).toFixed(3)})`,CRT[c.sta](c.boja==='sarena'?DUGA[j%6]:BOJA[c.boja],c.rec));});
    s.crtezi.forEach((c,i)=>{if(c.vel>3&&c.broj>0)crt[i]+=G(`translate(${W/2} ${H/2}) scale(3.2)`,CRT[c.sta](c.boja==='sarena'?DUGA[0]:BOJA[c.boja],c.rec));});
    h=crt.map((x,i)=>`<g data-c="${i}"${sakrij?' opacity="0"':''}>${x}</g>`).join('');
    const isec=x=>`<clipPath id="${id}-l"><rect x="2" y="2" width="${W-4}" height="${H-4}"/></clipPath><g clip-path="url(#${id}-l)">${x}</g>`;
    return{list:isec((n&&n.zid?'':t)+h),zid:n&&n.zid?t:'',redovi};
  }
  const papir=R(0,0,W,H,3,'#fffdf6',3);
  const cela=s=>C.svg(`-8 -8 ${W+16} ${H+16}`,papir+slika(s).list);

  /* ---------- фотографије, сличице, циљ ---------- */
  const N=RobotSvet.nivoi.cestitka,stanje=(t,oz='')=>{const r=N.reci(t),o=N.reci(oz).map(x=>r.indexOf(x));return N.pusti(r,o).stanje;};
  const naZidu=(t,oz,dod='')=>()=>{const s=stanje(t,oz);return Slike.poz('#f28c8c',G('translate(45 10) rotate(-2) scale(.53)',S('M40,344 L20,400 M256,344 L276,400',L,12)+R(-12,-10,W+24,H+22,4,'#c98a55',4)+papir+slika(s).list)+dod,'');};
  const SR='срећан рођендан';
  Object.assign(Slike.F,{
    'ce-sve':naZidu(SR+' великим словима'),'ce-bela':naZidu(SR+' белом бојом',SR,C.T(168,60,'?',44,'#7a3db8','stroke="#fff" stroke-width="6" paint-order="stroke"')),'ce-ogromna':naZidu(SR+' огромним словима',SR),
    'ce-sitna':naZidu(SR+' ситним словима',SR,K(100,96,30,'#bfe8fa',0,'opacity=".5"')+K(100,96,30,'none',5)+S('M122,118 L150,146',L,12)+S('M122,118 L150,146','#e8901a',6)),
    'ce-naopako':naZidu(SR+' наопачке великим словима',SR),'ce-unazad':naZidu(SR+' уназад великим словима',SR),'ce-puta':naZidu('волим те три пута великим словима','волим те'),'ce-lepo':naZidu(SR+' лепо',SR),
    'ce-zid':()=>Slike.poz('#f28c8c',G('translate(104 34) scale(.36)',S('M40,344 L20,420 M256,344 L276,420',L,14)+R(-14,-12,W+28,H+24,4,'#c98a55',6)+R(0,0,W,H,3,'#fffdf6',4))+C.T(56,60,'СРЕЋАН',22,'#7a3db8','transform="rotate(-6 56 60)"')+C.T(58,92,'РОЂЕН',22,'#7a3db8','transform="rotate(-6 58 92)"')+C.T(60,124,'ДАН',22,'#7a3db8','transform="rotate(-6 60 124)"'),'#8a5a9a'),
    'ce-brzo':naZidu(SR+' брзо',SR),'ce-molim':()=>Slike.poz('#f28c8c',G('translate(100 118)',G('scale(.98)',Slike.tata({y:286,senka:0,hlx:-20,hly:-200,hrx:20,hry:-200})))+G('translate(158 40) scale(.6)',CRT.srce())+G('translate(36 52) scale(.44)',CRT.srce()),''),
    'ce-nesto':naZidu(SR+' и нацртај нешто',SR),'ce-kutija':naZidu(SR+' и нацртај жирафу',SR),'ce-mnogo':naZidu(SR+' и нацртај сто балона',SR),'ce-preko':naZidu(SR+' и нацртај огромног змаја',SR)
  });
  Slike.cilj.cestitka=()=>cela(stanje(SR+' великим шареним словима и нацртај торту',SR));
  return{slika,cela,CRT,DUGA,BOJA,stanje,W,H};
})();

const CestitkaAlat=(()=>{
  const N=RobotSvet.nivoi.cestitka,LISTX=412,LISTY=40,kes={};
  const ikona=t=>{const s=Cestitka.stanje('Аа '+t,'Аа'),c=s.crtezi[0],n=s.natpis;
    if(c&&(c.sta==='nesto'||c.sta==='kutija'))return Crtezi.svg('-62 -52 124 104',Crtezi.R(-40,-34,80,70,6,'#fff',3)+Crtezi.T(0,18,'?',50,'#7a3db8'));
    if(c)return Crtezi.svg('-62 -52 124 104',Array.from({length:Math.min(c.broj,3)},(_,i)=>Crtezi.G(`translate(${c.broj>1?(i-1)*34:0} ${i%2*8}) scale(${c.broj>1?.7:c.vel>3?1.2:.95})`,Cestitka.CRT[c.sta]())).join(''));
    if(!s.naredbi||n.molim)return Crtezi.svg('0 0 100 80',Crtezi.O('M10,12 H90 V56 H52 L38,72 V56 H10Z','#fff',3)+[30,50,70].map(x=>Crtezi.K(x,34,5,Crtezi.L)).join(''));
    if(n.zid)return Crtezi.svg('0 0 100 80',[0,1,2,3].map(r=>[0,1,2,3].map(q=>Crtezi.R(-8+q*30+r%2*-14,8+r*16,28,14,2,'#f28c8c',2.4)).join('')).join('')+Crtezi.T(50,54,'Аа',34,'#7a3db8','stroke="#fff" stroke-width="6" paint-order="stroke"'));
    const slova=t=>[...t].map((x,i)=>`<tspan fill="${n.boja==='sarena'?Cestitka.DUGA[i]:n.boja==='bela'?'#fff':Crtezi.L}">${x}</tspan>`).join(''),abv=n.slova==='velika'?'АБВ':'Абв',tx=(y,v,o='')=>`<text x="50" y="${y}" font-size="${v}" text-anchor="middle" font-family="Shantell Sans" font-weight="800" ${n.boja==='bela'?`stroke="${Crtezi.L}" stroke-width="2.6" paint-order="stroke"`:''} ${o}>${slova(n.unazad?'вбА':abv)}</text>`;
    return Crtezi.svg('0 0 100 80',n.puta>1?[24,48,72].map(y=>tx(y,24)).join(''):n.brzo?Crtezi.S('M8,50 L18,24 L26,52 L36,26 L44,54 L54,24 L62,50 L72,28 L80,52 L92,26',Crtezi.L,4.5):tx(n.slova==='ogromna'?72:56,n.slova==='ogromna'?66:n.slova==='sitna'?17:44,n.naopako?'transform="rotate(180 50 41)"':'')+(n.unazad?Crtezi.S('M78,70 H24 M24,70 l9,-7 M24,70 l9,7','#e5364c',4.5):'')+(n.lepo?[14,86].map(x=>Crtezi.G(`translate(${x} 24) scale(.8)`,Crtezi.masnaNaCarapi.replace(/#fdf8ef/g,'#ff7aa8'))).join(''):''));};

  const TABLA='<div class="ruzica-kaze" role="status"></div><div class="recenica" role="group" aria-label="Упутство за робота"></div><div class="ruka"></div><div class="dva"><button type="button" class="dugme svoje"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20l1-5L16 4l4 4L9 19z"/></svg>Своје речи</button><button type="button" class="dugme glavno gotovo"><span class="nosic"></span><span class="gt">Готово!</span></button></div>';
  // Реченица која се слаже од готових делова или пише; додиром на реч обележава се натпис.
  // o.karte: делови реченице; o.zakljucano(); o.pre(): пре сваке измене; o.gotovo(); o.kaze(t,izraz)
  function recenica(ploca,o){
    const PO=5;let reci=[],natpis=[],strana=0,karte=o.karte||N.karte;
    function crtaj(sad=[]){
      const r=ploca.querySelector('.recenica');
      r.innerHTML=`<b class="napisi">Напиши</b>`+reci.map((w,i)=>{const o=natpis.includes(i);return `<button type="button" class="rec${o?' ozn':''}${o&&!natpis.includes(i-1)?' poc':''}${o&&!natpis.includes(i+1)?' kr1':''}${sad.includes(i)?' sad':''}" data-r="${i}" aria-pressed="${o}">${esc(w)}</button>`;}).join(' ')+(reci.length?'<button type="button" class="obrisi" aria-label="Обриши последњу реч"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6h11v12H9l-6-6zM12 9.5l5 5M17 9.5l-5 5"/></svg></button>':'');
      r.classList.toggle('duga',reci.join(' ').length>46);r.classList.toggle('jako-duga',reci.join(' ').length>70);
      const k=karte.slice(strana*PO,strana*PO+PO);
      ploca.querySelector('.ruka').innerHTML=k.map(t=>`<button type="button" class="karta" data-f="${esc(t)}"><span class="ik">${kes[t]||(kes[t]=ikona(t))}</span><b>${esc(t)}</b></button>`).join('')+`<button type="button" class="karta druge"><span class="ik">${Crtezi.svg('0 0 100 80',[0,1,2].map(i=>Crtezi.R(22+i*9,8+i*8,42,46,6,['#fff','#ffe6bd','#ffcc33'][i],3)).join(''))}</span><b>Друге речи</b></button>`;
      if(o.posle)o.posle();
    }
    function dodaj(t){const n=N.reci(t);if([...reci,...n].join(' ').length>N.NAJVISE){Zvuk('ne');o.kaze('Реченица је пуна. <b>Обриши неку реч.</b>','pita');return;}if(o.pre)o.pre();reci=reci.concat(n);Zvuk('karta');crtaj();const r=ploca.querySelector('.recenica');r.scrollTop=1e4;}
    function pisanje(){
      if(o.pre)o.pre();const g=ploca.closest('.igra'),d=document.createElement('div');d.className='pisanje';d.innerHTML=`<form role="dialog" aria-label="Своје речи"><label for="ce-t">Напиши</label><textarea id="ce-t" rows="3" maxlength="${N.NAJVISE}" spellcheck="false" autocapitalize="off"></textarea><p>Може ћирилицом и латиницом.</p><div><button type="button" class="dugme otkazi">Откажи</button><button type="submit" class="dugme glavno">У реду</button></div></form>`;
      g.append(d);const t=d.querySelector('textarea');t.value=reci.join(' ');t.focus();t.setSelectionRange(t.value.length,t.value.length);Zvuk('karta');
      const zatvori=()=>{d.remove();};
      const uzmi=()=>{const n=N.reci(t.value.slice(0,N.NAJVISE));let k=0;while(k<n.length&&k<reci.length&&n[k]===reci[k])k++;natpis=natpis.filter(i=>i<k);reci=n;zatvori();Zvuk('karta');crtaj();};
      d.addEventListener('submit',e=>{e.preventDefault();uzmi();});d.addEventListener('click',e=>{if(e.target===d||e.target.closest('.otkazi')){zatvori();Zvuk('nazad');}});
      d.addEventListener('keydown',e=>{if(e.key==='Escape'){e.stopPropagation();zatvori();}else if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();uzmi();}});
    }
    ploca.addEventListener('click',e=>{if(e.target.closest('.gotovo')){o.gotovo();return;}if(o.zakljucano())return;let b;
      if(e.target.closest('.svoje')){pisanje();return;}if(e.target.closest('.druge')){strana=(strana+1)%Math.ceil(karte.length/PO);Zvuk('karta');crtaj();return;}
      if(e.target.closest('.obrisi')){if(o.pre)o.pre();reci.pop();natpis=natpis.filter(i=>i<reci.length);Zvuk('nazad');crtaj();return;}
      if((b=e.target.closest('[data-f]'))){dodaj(b.dataset.f);return;}
      if((b=e.target.closest('[data-r]'))){if(o.pre)o.pre();const i=+b.dataset.r;natpis=natpis.includes(i)?natpis.filter(x=>x!==i):natpis.concat(i).sort((a,b)=>a-b);Zvuk('karta');crtaj();const n=ploca.querySelector(`[data-r="${i}"]`);if(n)n.focus({preventScroll:true});}});
    return{crtaj,postavi(r,n=[],k){reci=r;natpis=n;if(k){karte=k;strana=0;}crtaj();},get reci(){return reci;},get natpis(){return natpis;},
      zatvori(){const d=document.querySelector('.pisanje');if(d)d.remove();}};
  }

  const scena=k=>{const S0=RobotScene.atelje(k,{dole:330,najmanje:600}),pocS=S0.pocni;S0.pocni=()=>{pocS();S0.poz.gledaj(450,true);};S0.poz.gledaj(450,true);return S0;};
  // Робот пише и црта по исходу из RobotSvet. o.nemo: ћути и прескаче оно што само каже; o.crtaj(reci): које се речи сад извршавају; o.slikaj(id)
  async function pisi(S0,is,o={}){
    const{T,m,list,zid,poz}=S0,p=T.poza;
    const n=is.stanje.natpis,X0=n.zid?124:LISTX,Y0=n.zid?24:LISTY,sl=Cestitka.slika(is.stanje,{mesto:n.zid?[0,6,262]:undefined,sakrij:true});
    list.innerHTML=Crtezi.G(`translate(${LISTX} ${LISTY})`,sl.list);zid.innerHTML=sl.zid?Crtezi.G(`translate(${X0} ${Y0})`,sl.zid):'';
    const olovka=()=>T.drzi(n.zid?'L':'D',Crtezi.G(n.zid?'rotate(140)':'rotate(-140)',Crtezi.S('M0,-6 V26',Crtezi.L,11)+Crtezi.S('M0,-6 V26',Cestitka.BOJA[n.boja]||'#7a3db8',7)+Crtezi.P('M-4,26 L4,26 L0,36Z',Cestitka.BOJA[n.boja]||'#7a3db8')));
    const ruka=(x,y)=>n.zid?{hlx:Math.max(-150,x-p.x),hly:y-p.y}:{hrx:Math.min(150,x-p.x),hry:y-p.y};
    for(const k of is.koraci){
      if(o.nemo&&k.v==='gle'&&k.foto!=='ce-lepo')continue;
      if(o.crtaj)o.crtaj(k.reci);if(!o.nemo)poz.reci(k.tekst);const cit=Film.cekaj(o.nemo?0:poz.citanje(k.tekst.replace(/[„”]/g,'')));
      if(k.v==='pisi'){
        const st=n.zid?512:330;poz.gledaj(n.zid?330:450);if(Math.abs(p.x-st)>14)await m.hod(st);olovka();await m.ka({gled:n.zid?-1:1,lf:n.zid?-1:-1,rf:1},120);
        const rez=[...(n.zid?zid:list).querySelectorAll('[data-rez]')];
        for(let i=0;i<sl.redovi.length;i++){const r=sl.redovi[i],e=rez[i],pun=r.w+16;await m.ka(Object.assign({nagib:n.zid?-5:5},ruka(X0+r.x-r.w/2,Y0+r.y-r.f*.3)),i?90:180);
          let z=0;const ms=n.brzo?200:Math.max(160,Math.min(1200,r.t.length*(n.polako?130:62))*(sl.redovi.length>6?.35:1));
          await Film.traj(ms,t=>{e.setAttribute('width',(pun*t).toFixed(1));Object.assign(p,ruka(X0+r.x-r.w/2+pun*t,Y0+r.y-r.f*(.3+.25*Math.sin(t*r.t.length*2.2))));if(t*ms>z){z+=230;Zvuk('crta');}T.crtaj();},Film.RAVNO);}
        await m.ka({hrx:66,hry:-150,hlx:-66,hly:-150,nagib:0,gled:0},180);
      }else if(k.v==='crtaj'){
        const e=list.querySelector(`[data-c="${k.c}"]`),kom=[...e.children],kol=kom.length;poz.gledaj(450);if(Math.abs(p.x-330)>14)await m.hod(330);olovka();await m.ka({gled:1},100);e.setAttribute('opacity',1);kom.forEach(x=>x.setAttribute('opacity',0));
        for(let i=0;i<kol;i++){const x=kom[i].getAttribute('transform').match(/translate\(([-\d.]+) ([-\d.]+)\)/),cx=LISTX+ +x[1],cy=LISTY+ +x[2],brz=kol>12;
          if(!brz||i%6===0){Zvuk('crta');await m.ka(Object.assign({nagib:5},ruka(cx-18,cy-10)),brz?60:150);}
          if(!brz)for(let q=0;q<2;q++){await m.ka(ruka(cx+(q?-16:18),cy+(q?12:-8)),110);if(!q){Zvuk('crta');kom[i].setAttribute('opacity',.5);}}
          kom[i].setAttribute('opacity',1);if(brz)await Film.cekaj(24);}
        await m.ka({hrx:66,hry:-150,nagib:0,gled:0},180);
      }else{const lep=(n.zid?zid:list).querySelector('[data-lepo]');if(k.foto==='ce-lepo'&&lep){olovka();await m.ka(Object.assign({gled:n.zid?-1:1},ruka(X0+90,Y0+60)),200);Zvuk('vezi');lep.setAttribute('opacity',1);await m.ka({hrx:66,hry:-150,hlx:-66,hly:-150,gled:0},200);}
        else if(k.foto==='ce-naopako')await m.ka({glava:26,nagib:12},260);else if(k.foto==='ce-sitna')await m.ka({gled:1,nagib:12,glava:8,hrx:60,hry:-200},260);else await m.ka({gled:n.zid?-.7:.7,glava:4},200);}
      await cit;if(k.foto&&!o.nemo){Zvuk('ha');await o.slikaj(k.foto);}
      await m.ka({glava:0,nagib:0},120);
    }
    const lep=S0.list.parentNode.querySelector('[data-lepo]');if(lep)lep.setAttribute('opacity',1);
    T.drzi('D','');T.drzi('L','');
  }
  const font=async()=>{if(document.fonts&&document.fonts.load)try{await document.fonts.load('800 40px "Shantell Sans"','Жђ');}catch(e){}};
  return{TABLA,recenica,scena,pisi,font};
})();
Strane.igre['robot-cestitka']=(()=>{
  const N=RobotSvet.nivoi.cestitka,{RUZICA,okvir,nosDugme,slikanje,BEZ,KRAJ,dalje,pocni,nistaNePise,brzaNaDodir}=RobotAlat;
  let S0,poz,ploca,nos,rec,radi=false,prljavo=false,pokusaj=0;
  const kaze=(t,i='osmeh')=>{ploca.querySelector('.ruzica-kaze').innerHTML=`<span class="lice">${RUZICA(i)}</span><p>${t}</p>`;};
  const zadatak=()=>kaze(`<b>Задатак:</b> ${esc(N.zadatak)}`);
  function osvezi(){if(prljavo){prljavo=false;S0.pocni();zadatak();nos.pokazi(true);}}
  async function pokreni(){
    if(radi||document.querySelector('.pisanje'))return;radi=true;pokusaj++;if(prljavo){prljavo=false;S0.pocni();}
    nos.pokazi(false);rec.crtaj();const nove=[],slikaj=slikanje(poz,S0.T,'cestitka',nove),is=N.pusti(rec.reci,rec.natpis),m=S0.m;await CestitkaAlat.font();
    const ceo=await Film.radnja(async()=>{
      await pocni(S0);
      if(!is.koraci.length){await nistaNePise(S0);await slikaj('nista');await m.mir();}
      else await CestitkaAlat.pisi(S0,is,{crtaj:rec.crtaj,slikaj});
      rec.crtaj();Zvuk('gotovo');poz.reci('Готово.');if(is.uspeh)await m.slavi();else await m.mir(300);await Film.cekaj(is.uspeh?500:600);
    });
    if(!ceo&&!Film.greska)return;
    Film.brzina=1;radi=false;prljavo=true;if(!ploca.isConnected)return;rec.crtaj();poz.reci('');
    if(is.uspeh){
      Zvuk('uspeh');Pamti.predjeno.cestitka=(Pamti.predjeno.cestitka||0)+1;Pamti.sacuvaj();kaze('Тачно тако. Робот је урадио све што пише.','smeh');const[a,b]=Album.broj('cestitka');
      const r=await zavrsna({naslov:KRAJ.cestitka,tekst:`${pokusaj===1?'Из првог пута.':'Из '+pokusaj+'. пута.'} Фотографија у албуму: ${a} од ${b}. ${a<b?'Остале се добијају другачијим речима.':'Албум за овај ниво је пун.'}`,slika:Cestitka.cela(is.stanje),nove,dalje:dalje.cestitka,bez:BEZ.cestitka});
      pokusaj=0;if(ploca.isConnected&&r==='opet'){prljavo=true;osvezi();rec.postavi([],[]);kaze('Нови лист. <b>Смисли шта ће да пише.</b>');}
    }else{kaze(is.vidi,is.fotke.length?'smeh':'pita');nos.pokazi(true);}
  }
  return{tema:'robot',
    otvori(g){let k;[k,ploca]=okvir(g,N);radi=false;prljavo=false;pokusaj=0;ploca.classList.add('sa-recenicom');
      ploca.innerHTML=CestitkaAlat.TABLA;S0=CestitkaAlat.scena(k);poz=S0.poz;poz.meri();nos=nosDugme(poz,S0.T,pokreni);nos.pokazi(true);
      if(!Pamti.predjeno.cestitka)kaze(esc(N.zadatak)+' Почетак сам већ написала. <b>Притисни роботу нос.</b>');else zadatak();
      rec=CestitkaAlat.recenica(ploca,{kaze,pre:osvezi,zakljucano:()=>radi,gotovo:pokreni,posle(){ploca.querySelectorAll('.gotovo,.svoje').forEach(b=>b.disabled=radi);ploca.classList.toggle('radi',radi);}});
      rec.postavi(N.reci(N.pocetak));brzaNaDodir(k,()=>radi);},
    meri(){poz.meri();},zatvori(){if(rec)rec.zatvori();if(nos)nos.ugasi();if(S0)S0.ugasi();S0=null;radi=false;},
    _proba:{postavi(t,oz=[]){rec.postavi(Array.isArray(t)?t.filter(Boolean):N.reci(t),oz);},pokreni,get scena(){return S0;},get radi(){return radi;}}};
})();

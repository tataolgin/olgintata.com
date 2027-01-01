// „Ухвати дугу”: сви цртежи, векторски. Деца су преузета из игара „Ружичин робот” и „Љубичина лампа”
// (исти цртач главе и косе), да Породица Зракић свуда изгледа исто. Остало су делови табле.
const Crtezi=(()=>{
  const NS='http://www.w3.org/2000/svg',L='#4b2e2b'; // боја линије
  const P=(d,f,x='')=>`<path d="${d}" fill="${f}" ${x}/>`;                         // облик без линије
  const O=(d,f,w=3,x='')=>`<path d="${d}" fill="${f}" stroke="${L}" stroke-width="${w}" ${x}/>`; // облик са линијом
  const S=(d,b=L,w=3,x='')=>`<path d="${d}" fill="none" stroke="${b}" stroke-width="${w}" ${x}/>`; // само линија
  const K=(x,y,r,f,w=0,e='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${w?`stroke="${L}" stroke-width="${w}"`:''} ${e}/>`;
  const E=(x,y,a,b,f,w=0,e='')=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}" ${w?`stroke="${L}" stroke-width="${w}"`:''} ${e}/>`;
  const R=(x,y,w,h,r,f,l=0,e='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" ${l?`stroke="${L}" stroke-width="${l}"`:''} ${e}/>`;
  const G=(t,h,x='')=>`<g transform="${t}" ${x}>${h}</g>`;
  const svg=(vb,h,x='')=>`<svg xmlns="${NS}" viewBox="${vb}" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true" ${x}>${h}</svg>`;

  /* ---------- деца (исто као у осталим играма) ---------- */
  // Глава: средиште у (0,0), полупречник око 46.
  const KOZA2='#eea384';
  const KOSE={
    ruzica:{b:'#8f1f35',s:'#6f1429',v:'#b8324b',oci:'#7a3b2a',kr:'#b23a4f',ko:'#8d2b40'},zarko:{b:'#f0762a',s:'#cf5a16',v:'#ff9a4f',oci:'#8a4a25',kr:'#f08b34',ko:'#b8651f'},
    zlatko:{b:'#f7bf3a',s:'#dd9c1c',v:'#ffdc7a',oci:'#8a5a25',kr:'#e7a02a',ko:'#a8741c'},travka:{b:'#2f8a5a',s:'#1f6b44',v:'#57b07c',oci:'#4a7a3a',kr:'#5fa03f',ko:'#4a8230'},
    plavka:{b:'#2c4a86',s:'#1e3565',v:'#4c70b4',oci:'#2f93a8',kr:'#7fa6d6',ko:'#5578a8'},ljubica:{b:'#6b3aa0',s:'#4f2680',v:'#8f5cc4',oci:'#7a3b5a',kr:'#8a5ab0',ko:'#6d4292'},
    belka:{b:'#fbfaf7',s:'#d9dce6',v:'#ffffff',oci:'#8a7aa8',kr:'#fdfdfb',ko:'#dcdfe8'},mracko:{b:'#23242c',s:'#121319',v:'#4a4d5c',oci:'#3a6a5a',kr:'#2b2d38',ko:'#1b1c24'}};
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
    mracko:'M-46,2 C-56,-28 -40,-54 -14,-55 L-10,-66 L2,-57 L16,-64 L18,-54 C42,-50 54,-26 46,2 C43,-8 40,-14 36,-16 L28,-8 L20,-18 L10,-8 L0,-19 L-12,-8 L-20,-18 L-32,-8 L-37,-14 C-42,-8 -45,-4 -46,2Z'};
  function kosaIza(ime){
    const k=KOSE[ime],z=ime==='ruzica'||ime==='plavka'||ime==='ljubica'?DUGA:ime==='travka'||ime==='belka'?PAZ:KRATKA;
    return O(z,k.b,3)+(z===DUGA?S('M-50,30 Q-54,60 -46,86 M50,30 Q54,60 46,86 M-38,44 Q-42,66 -34,88 M38,44 Q42,66 34,88',k.s,3):'');
  }
  function glava(ime,izraz='osmeh',bezKose){
    const k=KOSE[ime],oko=(x)=>izraz==='smeh'?S(`M${x-9},2 q9,-11 18,0`,L,3.6):izraz==='spava'?S(`M${x-9},0 q9,8 18,0`,L,3.6):E(x,1,9.5,izraz==='cudo'?12:10.5,'#fffdfa',2.2)+K(x,2,6,k.oci)+K(x,2,3,'#2a1a1a')+K(x+2,-1,2.2,'#fff');
    const usta={osmeh:S('M-11,21 Q0,31 11,21',L,3),smeh:O('M-14,18 Q0,22 14,18 Q12,36 0,36 Q-12,36 -14,18Z','#8a2433',2.8)+P('M-7,31 Q0,27 7,31 Q3,35 0,35 Q-3,35 -7,31Z','#f0808a'),
      cudo:E(0,25,6,8,'#8a2433',2.6),mirno:S('M-8,24 H8',L,3),spava:S('M-7,23 Q0,28 7,23',L,3),pita:S('M-8,25 Q-2,20 8,23',L,3)}[izraz]||'';
    return (bezKose?'':kosaIza(ime))+
      E(-43,6,8,10,KOZA2,2.6)+E(43,6,8,10,KOZA2,2.6)+O('M-42,-6 C-44,26 -26,44 0,44 C26,44 44,26 42,-6 C40,-40 -40,-40 -42,-6Z','#fbcfb2',3)+
      E(-27,17,8.5,5.5,'#f58f7c',0,'opacity=".6"')+E(27,17,8.5,5.5,'#f58f7c',0,'opacity=".6"')+
      oko(-17)+oko(17)+S('M-26,-15 Q-18,-20 -10,-16 M10,-16 Q18,-20 26,-15',ime==='belka'?'#b9b3bd':k.s,3.2)+S('M-2,12 Q1,15 4,12',KOZA2,3)+usta+
      O(SISKE[ime],k.b,3)+S('M-26,-40 Q-10,-49 8,-47',k.v,4.5,'opacity=".8"')+
      (ime==='ruzica'?O('M22,-46 C14,-62 -2,-60 4,-48 C6,-40 16,-42 22,-46 C26,-62 46,-62 42,-48 C40,-38 28,-42 22,-46Z','#2b1d2b',2.6)+K(22,-47,5,'#46303f',2):'')+
      (ime==='ljubica'?[0,72,144,216,288].map(a=>E(-38,-39,6,9,'#b57be0',2,`transform="rotate(${a} -38 -31)"`)).join('')+K(-38,-31,4.5,'#ffd35c',2):'');
  }
  const poprsje=(ime,izraz)=>kosaIza(ime)+O('M-42,72 Q-44,44 -16,38 L16,38 Q44,44 42,72Z',KOSE[ime].kr,3)+(ime==='plavka'||ime==='zarko'?S('M-40,56 Q0,66 40,56',ime==='plavka'?'#fdfbf6':'#ffc37a',5):'')+`<g class="glava">${glava(ime,izraz,true)}</g>`;

  /* ---------- светло ---------- */
  // Боје зрака су боје са знака „Олгин тата” (зраци сунца).
  const ZRAK={bela:'#fffbe8',crvena:'#ef3b3b',narandzasta:'#ff7a1a',zuta:'#ffd21f',zelena:'#2fb36b',plava:'#2d7ff0',ljubicasta:'#8b46e0'};
  const SJAJ={bela:'#fff3b0',crvena:'#ff8a8a',narandzasta:'#ffb27a',zuta:'#ffe98a',zelena:'#86e0ac',plava:'#8ab8ff',ljubicasta:'#c39bff'};
  const SVETLA={bela:'#fff8cf',crvena:'#ffd0d0',narandzasta:'#ffdcbd',zuta:'#fff2ae',zelena:'#c9f0d8',plava:'#cbe0ff',ljubicasta:'#e2d2ff'};
  const zrak=(x1,y1,x2,y2,boja)=>{
    const l=`x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke-linecap="round"`;
    return `<line ${l} stroke="${SJAJ[boja]}" stroke-width="22" opacity=".28"/><line ${l} stroke="${ZRAK[boja]}" stroke-width="10"/>`+
      `<line ${l} stroke="#fff" stroke-width="3.4" opacity="${boja==='bela'?.95:.7}"/>`;};

  /* ---------- делови табле: средиште поља је (0,0), поље је 100×100 ---------- */
  const UGAO={d:0,n:90,l:180,g:270};
  const KORAK={d:[1,0],l:[-1,0],g:[0,-1],n:[0,1]},LEVO={d:'g',g:'l',l:'n',n:'d'},DESNO={d:'n',n:'l',l:'g',g:'d'};
  // Лампа из које излази бели зрак; нацртана да светли удесно.
  const izvor=(smer)=>G(`rotate(${UGAO[smer]})`,
    K(0,0,43,'#fff3b0',0,'opacity=".22"')+R(-45,-15,22,30,6,'#b9c6d3',3)+S('M-37,-14 V14 M-30,-14 V14','#8fa0b3',2.4)+
    O('M-26,-17 Q-10,-30 8,-27 A27,27 0 1 1 8,27 Q-10,30 -26,17Z','#fff6c4',3)+S('M-8,-7 q8,7 0,14 M-14,-9 V9','#e8a81a',3)+E(14,-12,8,5,'#fff',0,'opacity=".85" transform="rotate(-30 14 -12)"'));
  // Плоча на којој се огледало окреће (иде испод зрака).
  const ploca=K(0,0,45,'#5a48aa')+`<circle r="45" fill="none" stroke="#a99bea" stroke-width="3" stroke-dasharray="3 9" stroke-linecap="round"/>`+
    S('M-33,-24 A41,41 0 0 1 -24,-33','#d9d0ff',4)+P('M-19,-40 L-27,-27 L-33,-38Z','#d9d0ff')+S('M33,24 A41,41 0 0 1 24,33','#d9d0ff',4)+P('M19,40 L27,27 L33,38Z','#d9d0ff');
  // Огледало, нацртано водоравно; окреће га група у којој стоји.
  const ogledalo=(okretno)=>R(-42,-9,84,18,7,okretno?'#c98542':'#8d93a3',3)+R(-36,-4.5,72,9,4,'#dff3fc')+S('M-28,-1 H-8 M0,-1 H6','#fff',2.6)+
    (okretno?K(0,0,6,'#ffcc33',2.6):K(-36,0,3.2,'#4b4f5c')+K(36,0,3.2,'#4b4f5c'));
  const staklo=(boja)=>`<circle r="35" fill="${ZRAK[boja]}" fill-opacity=".8"/><circle r="35" fill="none" stroke="#c98542" stroke-width="9"/>`+
    `<circle r="39.5" fill="none" stroke="${L}" stroke-width="3"/><circle r="30.5" fill="none" stroke="${L}" stroke-width="2.4"/>`+S('M-18,-14 Q-10,-23 2,-24','#fff',4,'opacity=".8"');
  // Призма: тачке показују која боја излази на коју страну кад бели зрак уђе из смера smer.
  const prizma=(smer,boje)=>{
    const t=(s,b)=>K(KORAK[s][0]*39,KORAK[s][1]*39,8.5,ZRAK[b],2.6);
    return O('M0,-38 L35,24 L-35,24Z','#eef8ff',3,'fill-opacity=".9"')+P('M0,-30 L8,-16 L-8,-16Z','#fff','opacity=".9"')+
      S('M-14,12 L-4,-6','#ef3b3b',3.4)+S('M-6,14 L2,-4','#ffd21f',3.4)+S('M2,14 L10,-2','#2fb36b',3.4)+S('M10,14 L15,4','#2d7ff0',3.4)+
      t(LEVO[smer],boje[0])+t(smer,boje[1])+t(DESNO[smer],boje[2]);};
  const zid=R(-46,-46,92,92,10,'#8a6a5a',3)+S('M-46,-15 H46 M-46,16 H46 M-10,-46 V-15 M18,-15 V16 M-18,16 V46','#6b4f42',3);
  const iskra=(x,y,v,b)=>P(`M${x},${y-v} l${v*.3},${v*.7} l${v*.7},${v*.3} l${-v*.7},${v*.3} l${-v*.3},${v*.7} l${-v*.3},${-v*.7} l${-v*.7},${-v*.3} l${v*.7},${-v*.3}Z`,b,'class="iskra"');
  // Дете у свом прозору. stanje: ceka, sija, tudja (стигла је туђа боја).
  const dete=(ime,boja,stanje)=>{
    const sija=stanje==='sija';
    return R(-45,-45,90,90,18,sija?SVETLA[boja]:'#d9d2ee',3)+
      (sija?`<rect x="-45" y="-45" width="90" height="90" rx="18" fill="none" stroke="${ZRAK[boja]}" stroke-width="7" opacity=".9"/>`
           :`<rect x="-39" y="-39" width="78" height="78" rx="13" fill="none" stroke="${boja==='bela'?'#ffffff':ZRAK[boja]}" stroke-width="4" stroke-dasharray="2 9" stroke-linecap="round"/>`)+
      G('translate(0 -7) scale(.5)',poprsje(ime,sija?'smeh':stanje==='tudja'?'pita':'osmeh'))+
      (sija?iskra(-40,-40,9,'#fff')+iskra(41,-36,7,ZRAK[boja]==='#fffbe8'?'#ffd21f':ZRAK[boja])+iskra(38,40,8,'#fff'):'');};
  const zvezda=(puna)=>svg('-12 -12 24 24',`<path d="M0,-10 L2.9,-3.4 L10,-2.8 L4.6,2 L6.2,9 L0,5.3 L-6.2,9 L-4.6,2 L-10,-2.8 L-2.9,-3.4Z" fill="${puna?'#ffcc33':'#f3e6d2'}" stroke="${L}" stroke-width="1.6"/>`);
  const glavica=(ime,izraz)=>svg('-70 -66 140 176',kosaIza(ime)+glava(ime,izraz,true));

  return{NS,L,P,O,S,K,E,R,G,svg,KOSE,glava,poprsje,kosaIza,ZRAK,SJAJ,SVETLA,zrak,izvor,ploca,ogledalo,staklo,prizma,zid,dete,zvezda,glavica};
})();
if(typeof module!=='undefined')module.exports=Crtezi;

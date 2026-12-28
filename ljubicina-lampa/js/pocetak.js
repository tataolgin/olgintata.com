// Почетак: плакат игре и њена три дела.
const Pocetak=(()=>{
  const{P,K,E,R,G}=Crtezi;let plakat=null;
  const ZVEZDE=[[60,60],[160,24],[300,70],[420,20],[560,80],[610,16],[230,130],[-60,90],[700,60],[-180,30],[-300,110],[-420,40],[-560,90],[820,100],[940,30],[1060,80],[1180,24],[90,-60],[250,-110],[390,-70],[540,-130],[20,-170],[330,-200],[640,-90],[-140,-90],[780,-60],[-330,-60],[960,-110]];
  // Двориште је нацртано шире и више од оквира, па слика попуни сваки екран без сечења Љубице и кутије.
  const slika=()=>plakat||(plakat=Crtezi.svg('56 0 626 460',`<defs><linearGradient id="pl-nebo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a1d66"/><stop offset=".7" stop-color="#6b4aa8"/><stop offset="1" stop-color="#e58a86"/></linearGradient></defs>${R(-3000,-900,6700,902,0,'#2a1d66')}${R(-3000,0,6700,360,0,'url(#pl-nebo)')}
    ${ZVEZDE.map(([x,y],i)=>K(x,y,i%2?3:4.4,'#fff3c4')).join('')}
    ${P('M-3000,330 Q-1700,240 -700,318 Q-260,262 60,318 Q240,350 420,296 Q800,240 1240,330 Q2300,250 3700,330 L3700,900 L-3000,900Z','#33256f')}${P('M-3000,392 Q-1200,366 100,386 Q400,372 700,386 Q1900,366 3700,392 L3700,900 L-3000,900Z','#241a54')}
    ${P('M286,268 L540,196 L572,424 L300,284Z','#fff3a8','opacity=".5"')}${E(520,322,128,122,'#fff0b0')}
    ${G('translate(520 420) scale(1.42)',Crtezi.kutijaM(true))}
    ${G('translate(196 168) scale(1.2)',Crtezi.dete('ljubica','smeh','lampaD'))}${G('translate(270 236) rotate(12) scale(1.25)',Crtezi.lampa())}`,'preserveAspectRatio="xMidYMax meet"'));
  // Сваки део има три вечери или три реченице, па и три звездице.
  const deo=(h,ime,k)=>`<a class="dugme" href="#${h}">${ime}<small>★ ${Math.max(0,Math.min(3,Math.floor(Pamti.vece[k])||0))}/3</small></a>`;
  function crtaj(){
    $('p-pocetak').innerHTML=`<header class="traka poc"><a class="kr" href="../telograd/igre/" aria-label="Све игрице" title="Све игрице">${IKONE.nazad}</a><h1><span style="--n:15">Љубичина лампа</span></h1><div class="desno"><button type="button" class="kr b-zvuk"></button></div></header>
    <div class="plakati jedan"><section class="plakat pl-lampa"><div class="pl-slika">${slika()}</div><div class="pl-telo"><p>Кутија све говори истим гласом. Провери лампом шта је тачно.</p><nav>${deo('lampa-dvoriste','Три ствари','dvoriste')}${deo('lampa-sapat','Где се покварило?','sapat')}${deo('lampa-obrnuto','Обрнуто','kutija')}</nav></div></section></div>`;
  }
  return{crtaj};
})();
Strane.kreni();

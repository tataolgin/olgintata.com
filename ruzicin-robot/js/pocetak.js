// Почетак: плакат игре, избор између „Сложи упутство” и „Обрнуто” и албум незгода.
const Pocetak=(()=>{
  const{S,R,E,G}=Crtezi;const niz=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
  let plakat=null;
  // Соба је нацртана шире и више од оквира, па слика попуни сваки екран без сечења ликова.
  const slika=()=>plakat||(plakat=Crtezi.svg('0 0 640 460',`${R(-1600,-900,3840,1300,0,'#ffc79a')}${niz(48,i=>R(-1600+i*80,-900,40,1260,0,'#ffbb88'))}${R(-1600,300,3840,500,0,'#c98a55')}${R(-1600,288,3840,16,0,'#fff1dd')}${niz(9,i=>S(`M-1600,${330+i*30} H2240`,'#ae7241',3))}
    ${E(330,412,300,30,'#7a3db8')}${E(330,412,268,23,'#9b63d3')}${E(330,412,200,14,'#ffcc33')}
    ${G('translate(92 168) scale(1.18)',Crtezi.dete('ruzica','smeh','izaLedja'))}
    ${S('M190,250 H262 M176,300 H244 M196,350 H258','#fff',9)}
    ${G('translate(400 408) scale(1.03)',Slike.tata({lf:1,rf:1,lx:6,rx:48,lr:-14,rr:-22,nagib:-18,gled:1,hlx:-64,hly:-246,hrx:92,hry:-236},{noge:['patike','carape'],vezane:null}))}`,'preserveAspectRatio="xMidYMax meet"'));
  function crtaj(){
    const n=RobotSvet.red.length;
    $('p-pocetak').innerHTML=`<header class="traka poc"><a class="kr" href="../telograd/igre/" aria-label="Све игрице" title="Све игрице">${IKONE.nazad}</a><h1><span style="--n:14">Ружичин робот</span></h1><div class="desno">${RobotAlat.alDugme()}<button type="button" class="kr b-zvuk"></button></div></header>
    <div class="plakati jedan"><section class="plakat pl-robot"><div class="pl-slika">${slika()}</div><div class="pl-telo"><p>Сложи упутство, а робот ради тачно оно што пише.</p><nav><a class="dugme" href="#robot">Сложи<small>★ ${Nivoi.predjeno()}/${n}</small></a><a class="dugme" href="#obrnuto">Обрнуто<small>★ ${Nivoi.proslo()}/${n}</small></a></nav></div></section></div>`;
  }
  return{crtaj};
})();
Strane.kreni();

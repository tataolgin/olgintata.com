// Позорница: насликана сцена, камера која прати робота, облачић са речима и блиц.
// dole: кад је сцена нижа од овога (у тачкама екрана), облачић иде испод робота, да не поклопи оно што се пише.
// nize: колико сцена сме да се види и испод дна кад је екран висок.
// ceo: најмања висина сцене која мора да се види; кад не стаје, позадина се шири у страну, а ништа важно се не сече.
function Pozornica(kutija,{sirina,visina=570,dno:DNO=500,najmanje=0,ceo=0,nize=0,dole=0}){
  const C=Crtezi;
  kutija.innerHTML='<div class="sv"></div><div class="oblak" hidden></div><div class="blic" hidden></div><div class="fotke"></div>';
  const svg=document.createElementNS(C.NS,'svg');svg.setAttribute('stroke-linejoin','round');svg.setAttribute('stroke-linecap','round');svg.setAttribute('aria-hidden','true');svg.setAttribute('preserveAspectRatio','xMidYMax slice');
  kutija.firstChild.append(svg);
  const obl=kutija.querySelector('.oblak'),blic=kutija.querySelector('.blic'),fot=kutija.querySelector('.fotke');
  let W=1,H=1,vw=sirina,vh=visina,cam=0,cilj=0,visC=1e4,visK=1e4,dno=DNO,glava=()=>[0,0];
  const o={svg,x0:0,y0:0,k:1};
  o.sloj=(h='',x='')=>{const g=document.createElementNS(C.NS,'g');g.innerHTML=h;if(x)g.setAttribute('class',x);svg.append(g);return g;};
  o.meri=()=>{W=kutija.clientWidth||1;H=kutija.clientHeight||1;vh=visina;vw=vh*W/H;if(vw>sirina){vw=sirina;vh=vw*H/W;}if(vw<najmanje){vw=najmanje;vh=vw*H/W;}if(vh<ceo){vh=ceo;vw=vh*W/H;}dno=DNO+Math.min(nize,Math.max(0,vh-visina)*.3);o.kadar(true);};
  // Кад сцена не стаје по висини (усправан телефон), камера се диже до онога што се гледа; без y остаје на поду.
  o.gledaj=(x,odmah,y=1e4)=>{cilj=x;visC=y;if(odmah)o.kadar(true);};
  o.kadar=odmah=>{
    const m=x=>vw>sirina?sirina/2:Math.max(vw/2,Math.min(sirina-vw/2,x));
    cam=odmah||mirno?m(cilj):cam+(m(cilj)-cam)*.12;
    const pod=dno-vh,n=Math.max(Math.min(dno-visina,pod),Math.min(pod,visC-vh*.42));if(visK>pod)visK=pod;visK=odmah||mirno?n:visK+(n-visK)*.12;
    o.x0=cam-vw/2;o.y0=visK;o.k=W/vw;svg.setAttribute('viewBox',`${o.x0.toFixed(1)} ${o.y0.toFixed(1)} ${vw.toFixed(1)} ${vh.toFixed(1)}`);
    if(!obl.hidden)smesti();
  };
  o.kaEkranu=(x,y)=>[(x-o.x0)*o.k,(y-o.y0)*o.k];
  o.glava=f=>{glava=f;};
  function smesti(){
    const[gx,gy]=o.kaEkranu(...glava()),w=obl.offsetWidth,h=obl.offsetHeight,x=Math.max(8,Math.min(W-w-8,gx-w/2)),ispod=H<dole,y=ispod?H-h-6:Math.max(6,Math.min(gy-h-14,H-h-8));obl.classList.toggle('ispod',ispod);
    obl.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;obl.style.setProperty('--rep',Math.max(18,Math.min(w-18,gx-x)).toFixed(1)+'px');
  }
  o.reci=(t,kl='')=>{if(!t){obl.hidden=true;return;}obl.className='oblak '+kl;obl.textContent=t;obl.hidden=false;smesti();};
  // Време да се реченица прочита; дете од шест година чита спорије од одраслог.
  o.citanje=t=>650+t.length*42;
  o.blicni=()=>{blic.hidden=false;blic.classList.remove('sad');void blic.offsetWidth;blic.classList.add('sad');};
  o.foto=(h)=>{const d=document.createElement('div');d.className='pala';d.style.setProperty('--n',fot.children.length);d.innerHTML=h;fot.append(d);};
  o.ocisti=()=>{fot.innerHTML='';blic.hidden=true;o.reci('');};
  const ugasiFilm=Film.stalno(()=>o.kadar(false));
  // Табла испод сцене мења висину кад добије садржај, па се мери сама позорница, а не прозор.
  const posmatrac='ResizeObserver'in window?new ResizeObserver(()=>{if(kutija.clientWidth!==W||kutija.clientHeight!==H)o.meri();}):null;
  if(posmatrac)posmatrac.observe(kutija);
  o.ugasi=()=>{ugasiFilm();if(posmatrac)posmatrac.disconnect();};
  return o;
}
// Покрети који важе у сваком нивоу: ход, скок, руке, трептање.
function Pokret(T,poz){
  const p=T.poza,ka=(c,ms=300,e)=>Film.ka(p,c,ms,e,T.crtaj);
  const m={ka};
  m.mir=(ms=260)=>ka({lx:-24,rx:24,ly:0,ry:0,lr:0,rr:0,lf:-1,rf:1,hlx:-68,hly:-122,hrx:68,hry:-122,gled:0,gledy:0,nagib:0,glava:0,kuk:0,r:0,sx:1,sy:1},ms);
  m.hod=async(x2,{v=.3,korak=62,raskorak=1,gib=1}={})=>{
    const x1=p.x,s=Math.sign(x2-x1)||1,D=Math.abs(x2-x1);if(D<6)return;
    const n=Math.max(1,Math.round(D/korak)),A=korak/2*raskorak;let zad=0;
    await ka({lf:s,rf:s,gled:s,gledy:0,nagib:s*3,lr:0,rr:0},150);
    const y0=p.y;
    await Film.traj(D/v,k=>{
      const put=k*n,env=Math.min(1,Math.min(put,n-put)*2);p.x=x1+(x2-x1)*k;
      const noga=(f,baza)=>{f=((f%1)+1)%1;if(f<.5)return[baza+s*env*(A-2*A*(f/.5)),0,0];const w=(f-.5)/.5;return[baza+s*env*(-A+2*A*w),-20*Math.sin(Math.PI*w)*env,-s*22*Math.sin(Math.PI*2*w)*env];};
      const[a,b,c]=noga(put/2+.25,-9),[d,e,f]=noga(put/2+.75,9);p.lx=a;p.ly=b;p.lr=c;p.rx=d;p.ry=e;p.rr=f;
      const z=Math.sin(put*Math.PI)*env;p.hlx=-58-s*z*20;p.hrx=58-s*z*20;p.hly=p.hry=-122;p.y=y0-Math.abs(Math.cos(put*Math.PI))*4*env*gib;p.glava=z*2.4;
      if(Math.floor(put+.5)>zad){zad=Math.floor(put+.5);m.naKorak?m.naKorak(p.x):Zvuk('korak');}
      T.crtaj();
    },Film.RAVNO);
    p.y=y0;await m.mir(160);
  };
  m.trepni=async()=>{p.kapci=1;T.crtaj();await Film.cekaj(120);p.kapci=0;T.crtaj();};
  m.protresi=async(ms=500,kol=5)=>{const x=p.x;await Film.traj(ms,(k,t)=>{p.x=x+Math.sin(t*Math.PI*8)*kol*(1-t);T.crtaj();},Film.RAVNO);p.x=x;T.crtaj();};
  m.skok=async(x2,h=70,ms=430)=>{const x1=p.x,y0=p.y;Zvuk('skok');await Film.traj(ms,(k,t)=>{p.x=x1+(x2-x1)*t;const q=4*t*(1-t);p.y=y0-h*q;p.senka=1-q*.5;p.kuk=t>.85?(t-.85)*90:0;p.hlx=-78-q*8;p.hrx=78+q*8;p.hly=p.hry=-130-q*50;T.crtaj();},Film.RAVNO);p.y=y0;p.senka=1;Zvuk('doskok');};
  m.slavi=async()=>{await ka({hlx:-84,hly:-262,hrx:84,hry:-262,gled:0,nagib:0},220);for(let i=0;i<2;i++){await ka({kuk:14},90);await ka({kuk:0},110);}};
  return m;
}

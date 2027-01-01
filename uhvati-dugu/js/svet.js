// „Ухвати дугу”: сама правила игре, без цртања. Ради и у прегледачу и у Node-у.
// Нови ниво се додаје у nivoi.js; после тога пусти alat/bot.js.
const Svet=(()=>{
  // Смерови: d десно, l лево, g горе, n наниже.
  const SMER={d:[1,0],l:[-1,0],g:[0,-1],n:[0,1]};
  // Огледало стоји косо: '/' или '\'.
  const ODBIJ={'/':{d:'g',g:'d',l:'n',n:'l'},'\\':{d:'n',n:'d',l:'g',g:'l'}};
  // Скретање гледано у правцу кретања зрака.
  const LEVO={d:'g',g:'l',l:'n',n:'d'},DESNO={d:'n',n:'l',l:'g',g:'d'};
  // Свако дете чека зрак своје боје. Имена и боје су из Породице Зракић.
  const DECA={
    belka:{ime:'Белка',boja:'bela'},ruzica:{ime:'Ружица',boja:'crvena'},zarko:{ime:'Жарко',boja:'narandzasta'},
    zlatko:{ime:'Златко',boja:'zuta'},travka:{ime:'Травка',boja:'zelena'},plavka:{ime:'Плавка',boja:'plava'},ljubica:{ime:'Љубица',boja:'ljubicasta'}};
  // Како се боја каже у реченици: „бели зрак”, „није бела”.
  const BOJE={
    bela:{zrak:'бели',nije:'бела'},crvena:{zrak:'црвени',nije:'црвена'},narandzasta:{zrak:'наранџасти',nije:'наранџаста'},
    zuta:{zrak:'жути',nije:'жута'},zelena:{zrak:'зелени',nije:'зелена'},plava:{zrak:'плави',nije:'плава'},ljubicasta:{zrak:'љубичасти',nije:'љубичаста'}};

  const DELOVI_IGRE=['Огледала','Обојена стакла','Призма','Цела дуга'];
  // Нивои су записани као мапе у nivoi.js; овде се читају у списак делова:
  // izvor (smer), ogledalo (o, okretno), staklo (boja), prizma (smer из ког зрак долази, boje: лево, право, десно), dete (ime, svi), zid.
  const SLOVO_DETE={W:'belka',R:'ruzica',O:'zarko',Y:'zlatko',G:'travka',B:'plavka',V:'ljubica'};
  const SLOVO_BOJA={R:'crvena',O:'narandzasta',Y:'zuta',G:'zelena',B:'plava',V:'ljubicasta'};
  const ZNAK_SMER={'>':'d','<':'l','^':'g','v':'n'};
  function citaj(n){
    const redovi=n.mapa.trim().split('\n').map(r=>r.trim().split(/\s+/)),delovi=[];let pi=0;
    redovi.forEach((r,y)=>{
      if(r.length!==redovi[0].length)throw new Error(n.id+': ред '+(y+1)+' није исте дужине');
      r.forEach((t,x)=>{const a=t[0],b=t[1];
        if(t==='..')return;
        if(t==='##')delovi.push({t:'zid',x,y});
        else if(a==='L'&&ZNAK_SMER[b])delovi.push({t:'izvor',x,y,smer:ZNAK_SMER[b]});
        else if((a==='o'||a==='f')&&(b==='/'||b==='\\'))delovi.push({t:'ogledalo',x,y,o:b,okretno:a==='o'});
        else if(a==='s'&&SLOVO_BOJA[b])delovi.push({t:'staklo',x,y,boja:SLOVO_BOJA[b]});
        else if(a==='p'&&ZNAK_SMER[b]){const tri=(n.prizme||[])[pi++];if(!tri||tri.length!==3)throw new Error(n.id+': призма без три боје');
          delovi.push({t:'prizma',x,y,smer:ZNAK_SMER[b],boje:[...tri].map(c=>SLOVO_BOJA[c])});}
        else if(t==='dS')delovi.push({t:'dete',x,y,ime:'belka',svi:true});
        else if(a==='d'&&SLOVO_DETE[b])delovi.push({t:'dete',x,y,ime:SLOVO_DETE[b]});
        else throw new Error(n.id+': непознат део „'+t+'” у реду '+(y+1));
      });});
    return{id:n.id,deo:n.deo,ime:n.ime,par:n.par,uputstvo:n.uputstvo,pouka:n.pouka,s:redovi[0].length,v:redovi.length,delovi};
  }
  const NIVOI=(typeof Nivoi!=='undefined'?Nivoi:require('./nivoi.js')).map(citaj);

  const pocetno=(nivo)=>nivo.delovi.map(d=>d.t==='ogledalo'?d.o:null);
  const okretni=(nivo)=>nivo.delovi.map((d,i)=>d.t==='ogledalo'&&d.okretno?i:-1).filter(i=>i>=0);
  const okreni=(o)=>o==='/'?'\\':'/';

  // Пут светла за дато стање огледала. Враћа делове зрака (у пољима: 0,0 је средина горњег левог поља),
  // шта је стигло до ког детета и да ли је ниво решен.
  function zraci(nivo,stanje){
    const mapa=new Map();nivo.delovi.forEach((d,i)=>mapa.set(d.x+','+d.y,i));
    const seg=[],pogoci={},vidjeno=new Set(),red=[],ulazi=[]; // ulazi: из ког смера је бели зрак ушао у коју призму
    nivo.delovi.forEach(d=>{if(d.t==='dete')pogoci[d.ime]=[];});
    nivo.delovi.forEach(d=>{if(d.t==='izvor')red.push({x:d.x,y:d.y,smer:d.smer,boja:'bela'});});
    let koraka=0;
    while(red.length&&koraka++<2000){
      let {x,y,smer,boja}=red.shift();
      for(;;){
        const k=x+','+y+','+smer+','+boja;if(vidjeno.has(k))break;vidjeno.add(k);
        const [dx,dy]=SMER[smer],nx=x+dx,ny=y+dy;
        if(nx<0||ny<0||nx>=nivo.s||ny>=nivo.v){seg.push({x1:x,y1:y,x2:x+dx*.5,y2:y+dy*.5,boja,kraj:'ivica'});break;}
        const i=mapa.get(nx+','+ny),d=i===undefined?null:nivo.delovi[i];
        if(!d){seg.push({x1:x,y1:y,x2:nx,y2:ny,boja});x=nx;y=ny;continue;}
        if(d.t==='zid'||d.t==='izvor'){seg.push({x1:x,y1:y,x2:x+dx*.56,y2:y+dy*.56,boja,kraj:'zid'});break;}
        if(d.t==='dete'){seg.push({x1:x,y1:y,x2:x+dx*.58,y2:y+dy*.58,boja,kraj:'dete'});if(!pogoci[d.ime].includes(boja))pogoci[d.ime].push(boja);break;}
        seg.push({x1:x,y1:y,x2:nx,y2:ny,boja});x=nx;y=ny;
        if(d.t==='ogledalo'){smer=ODBIJ[stanje[i]][smer];continue;}
        if(d.t==='staklo'){if(boja==='bela'){boja=d.boja;continue;}if(boja===d.boja)continue;break;} // туђа боја не пролази
        if(d.t==='prizma'){
          if(boja!=='bela')continue; // једна боја нема шта да се раздвоји
          ulazi.push({i,smer});
          red.push({x,y,smer:LEVO[smer],boja:d.boje[0]},{x,y,smer,boja:d.boje[1]},{x,y,smer:DESNO[smer],boja:d.boje[2]});break;}
      }
    }
    const deca=nivo.delovi.filter(d=>d.t==='dete').map(d=>{
      const svoja=DECA[d.ime].boja,p=pogoci[d.ime];
      return{ime:d.ime,svi:!!d.svi,sija:p.includes(svoja),tudja:p.find(b=>b!==svoja)||null};});
    // „Кад светле сви заједно, то је она”: таква Белка засија кад сва остала деца сијају.
    const ostali=deca.filter(d=>!d.svi);
    deca.forEach(d=>{if(d.svi&&ostali.length&&ostali.every(o=>o.sija))d.sija=true;});
    return{seg,pogoci,deca,ulazi,reseno:deca.length>0&&deca.every(d=>d.sija)};
  }
  const zvezde=(nivo,potezi)=>potezi<=nivo.par?3:potezi<=nivo.par+2?2:1;

  return{SMER,ODBIJ,LEVO,DESNO,DECA,BOJE,DELOVI_IGRE,NIVOI,citaj,pocetno,okretni,okreni,zraci,zvezde};
})();
if(typeof module!=='undefined')module.exports=Svet;

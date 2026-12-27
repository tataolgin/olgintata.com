// „Обрнуто”: робот изведе тајно упутство без речи, а погађа се шта је писало. Само правила, без цртања.
// Погођено је кад робот по погађању уради исто што и по тајном упутству, а не само кад су картице исте.
(()=>{
  const RS=typeof RobotSvet!=='undefined'?RobotSvet:require('./robot-svet.js');
  const KRUGOVA=3,DUZINE=[2,3,4],izaberi=(n,rnd)=>n[Math.floor(rnd()*n.length)];
  const promesaj=(n,rnd)=>{const a=n.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};

  /* ---------- картице ---------- */
  // Траг је оно што се на сцени види, корак по корак: {z: шта се видело, i: последњи корак извођења који му припада}.
  const TRAG={
    // Три пута по један корак и једном три корака изгледају исто: важи докле се стигло.
    lopta(koraci){const t=[];koraci.forEach((k,i)=>{const s=k.stanje,N=RS.nivoi.lopta;
      if(k.v==='hod'){const z='hod:'+(N.unutra(s.x,s.y)?s.x+','+s.y:'van')+':'+(s.lopta||'');if(t.length&&t[t.length-1].hod)t.pop();t.push({z,i,hod:true});}
      else t.push({z:k.v==='okret'?'okret:'+s.s:'lopta:'+k.v,i});});return t;},
    // „Понови све” и „Понови све још два пута” почињу исто, а разликују се по томе кад се стане.
    zalivanje:koraci=>koraci.map((k,i)=>({z:k.karta+':'+k.v+(k.karta==='ponovi'&&k.v==='opet'&&koraci.some(x=>x.karta==='noc')?':zauvek':''),i})),
    // Кип стоји, шта год му се каже.
    papagaj:koraci=>koraci.map((k,i)=>({z:k.v==='golub'?'golub':k.karta+':'+k.v,i}))
  };
  const trag=(id,koraci)=>TRAG[id]?TRAG[id](koraci):koraci.map((k,i)=>({z:(k.ko||'')+k.karta+':'+k.v,i}));
  // Докле се два извођења поклапају. razlika: корак погађања на ком се види прва разлика (null: погађање стане раније).
  function uporedi(id,tajno,moje){
    const a=trag(id,tajno),b=trag(id,moje);let j=0;while(j<a.length&&j<b.length&&a[j].z===b[j].z)j++;
    const isto=j===a.length&&j===b.length;
    return{isto,istih:j,razlika:isto||j>=b.length?null:b[j].i,kratko:j===b.length&&j<a.length,dugo:j===a.length&&j<b.length,mesta:[...new Set(moje.slice(0,j?b[j-1].i+1:0).map(k=>k.mesto).filter(m=>m!=null))]};
  }
  const kartica=id=>id==='izlet'?[3,4,5]:DUZINE;
  // Тајна мора да се види: свака картица нешто уради, и бар једном крене наопако. Предност имају незгоде којих нема у албуму.
  function vredi(id,up,r){
    const n=up.filter(Boolean).length,m=new Set(r.koraci.map(k=>k.mesto));
    if(!up.every((k,i)=>!k||m.has(i))||!r.fotke.some(f=>f!=='iz-prazna'))return false;
    if(id==='papagaj'&&r.koraci.filter(k=>k.v==='golub').length>1)return false;
    if(id==='zalivanje'&&(r.koraci.length>12||n<3&&up.some(k=>/^ponovi/.test(k||''))&&r.koraci.length<3))return false;
    if(id==='lopta'&&(!up.some(k=>/^(jedan|tri|napred)$/.test(k||''))||r.koraci.filter(k=>k.v==='hod'&&!RS.nivoi.lopta.unutra(k.stanje.x,k.stanje.y)).length>2))return false;
    return true;
  }
  function tajna(id,krug,{rnd=Math.random,imam=()=>false,pre=[]}={}){
    const N=RS.nivoi[id],k=N.karte.map(x=>x.id),n=kartica(id)[krug],M=N.grupe?N.mesta:n,bilo=new Set(pre.map(x=>x.join()));let kand=[];
    for(let q=0;q<1500&&kand.length<40;q++){
      const up=Array(M).fill(null),mesta=N.grupe?promesaj([...up.keys()],rnd).slice(0,n):[...up.keys()],red=promesaj(k,rnd);
      mesta.forEach((m,i)=>{up[m]=N.visekratne?izaberi(k,rnd):red[i];});
      if(N.grupe)N.grupe.forEach((_,g)=>{if(!up[g*2]){up[g*2]=up[g*2+1];up[g*2+1]=null;}}); // трака се пуни од првог места
      if(bilo.has(up.join()))continue;const r=RS.pusti(N,up);if(vredi(id,up,r))kand.push({up,novih:new Set(r.fotke.filter(f=>!imam(f))).size});
    }
    const naj=Math.max(...kand.map(x=>x.novih));kand=kand.filter(x=>x.novih>=Math.min(naj,1));
    return izaberi(kand,rnd).up;
  }

  /* ---------- Чудовиште ---------- */
  // Овде робот измишља увек исто: кад реч није доречена једно, кад ништа не пише друго. Зато се по цртежу види шта је писало.
  const NEJASNO={boja:'tufne',oci:'sedam',nos:'trinosa',usta:'cibzar',glava:'saksija',noge:'deset'},NISTA={boja:'karo',oci:'naocare',nos:'slavina',usta:'truba',glava:'patika',noge:'tockovi'};
  const cudoviste={
    koliko:DUZINE,
    nacrtaj(receno){
      const N=RS.nivoi.cudoviste,crtez={},redovi=[];
      N.OSOBINE.forEach(o=>{const r=receno[o.id];if(r&&r!=='magla'){crtez[o.id]=r;return;}
        const x=(r?NEJASNO:NISTA)[o.id];crtez[o.id]=x;redovi.push({osobina:o.id,sta:x,tekst:r?`Пише „${o.magla}”. Не пише ${o.id==='boja'?'која боја':o.id==='oci'||o.id==='noge'?'колико':o.id==='glava'?'шта':o.id==='nos'?'какав':'каква'}. Цртам ${N.STA[x]}.`:`${o.za} ништа не пише. Цртам ${N.STA[x]}.`});});
      return{crtez,redovi};
    },
    tajna(krug,{rnd=Math.random}={}){ // бар једна реченица није доречена
      const O=RS.nivoi.cudoviste.OSOBINE,n=DUZINE[krug],red=promesaj(O,rnd).slice(0,n),m=1+(n>3&&rnd()<.5?1:0),t={};
      red.forEach((o,i)=>{t[o.id]=i<m?'magla':izaberi(o.izjave,rnd)[0];});return t;
    }
  };

  /* ---------- Честитка ---------- */
  const NATPISI=['срећан рођендан','волим те','драга бако','сутра нема школе'];
  const DODACI=[['великим словима'],['шареним словима'],['наопачке'],['уназад'],['три пута'],['лепо'],['ситним словима'],['огромним словима'],['брзо'],['и нацртај торту'],['и нацртај велико срце'],['и нацртај два зеца'],['и нацртај нешто'],['и нацртај жирафу'],['и нацртај сто балона']].map(x=>x[0]);
  const NE_IDU=[['великим словима','ситним словима','огромним словима'],['наопачке','уназад','брзо']];
  const cestitka={
    koliko:[1,2,3],
    // Обележен натпис: робот послуша остале речи. Необележен: све препише, па и наредбе.
    tajna(krug,{rnd=Math.random,pre=[]}={}){
      const N=RS.nivoi.cestitka;
      for(;;){
        const nat=izaberi(NATPISI,rnd);if(pre.some(p=>p.nat===nat))continue;
        const d=[];for(const x of promesaj(DODACI,rnd)){if(d.length===krug+1)break;if(NE_IDU.some(g=>g.includes(x)&&d.some(y=>g.includes(y))))continue;d.push(x);}
        d.sort((a,b)=>/^и нацртај/.test(a)-/^и нацртај/.test(b));if(d.filter(x=>/^и нацртај/.test(x)).length>1&&krug<2)continue;
        const reci=N.reci([nat,...d].join(' ')),ozn=krug!==1&&!(krug===2&&rnd()<.35),natpis=ozn?N.reci(nat).map((_,i)=>i):[]; // у другом кругу натпис није обележен
        return{nat,dodaci:d,reci,natpis};
      }
    },
    // Картице за круг: све што треба за тајну и још понешто што не треба.
    karte(t,rnd=Math.random){
      const vis=promesaj([...NATPISI.filter(x=>x!==t.nat).slice(0,2),...DODACI.filter(x=>!t.dodaci.includes(x))],rnd).slice(0,10-1-t.dodaci.length);
      return promesaj([t.nat,...t.dodaci,...vis],rnd);
    },
    // Оно што се види на листу; редослед цртежа се не гледа, а ни речи које не остављају траг („полако”, „молим те”).
    slika(s){const n=s.natpis;if(!n)return{natpis:'',slova:'',ukras:'',crtezi:''};
      return{natpis:n.t.toLowerCase(),slova:[n.slova,n.boja,n.brzo].join(),ukras:[n.naopako,n.unazad,n.puta,n.lepo,n.zid].join(),crtezi:s.crtezi.map(c=>[c.sta,c.broj,c.vel,c.boja].join()).sort().join(';')};},
    uporedi(a,b){const x=this.slika(a),y=this.slika(b),razlike=Object.keys(x).filter(k=>x[k]!==y[k]);return{isto:!razlike.length,razlike};},
    vidi(tajno,moje){
      const{razlike:r}=this.uporedi(tajno,moje),visak=!tajno.oznaceno&&tajno.naredbi,o=[];
      if(!moje.natpis)return'Лист је празан, а тајна честитка није.';
      if(r.includes('natpis')){
        if(visak&&moje.oznaceno)return'На тајној честитки пишу и наредбе. Тамо натпис <b>није био обележен</b>.';
        if(!visak&&!moje.oznaceno&&moje.naredbi)return'На тајној честитки пише само натпис. <b>Додирни речи које су натпис.</b>';
        o.push('натпис');}
      if(r.includes('slova'))o.push('слова');if(r.includes('ukras'))o.push('како натпис стоји');if(r.includes('crtezi'))o.push('цртеж');
      return'Није исто: '+(o.length>1?o.slice(0,-1).join(', ')+' и '+o[o.length-1]:o[0])+'. <b>Погледај тајну честитку.</b>';
    }
  };
  RS.obrnuto={KRUGOVA,kartica,trag,uporedi,tajna,cudoviste,cestitka};
  if(typeof module!=='undefined')module.exports=RS;
})();

// Љубичина лампа: правила без цртања. Кутија тачно и измишљено говори истим гласом; само провера их раздваја.
const LampaSvet=(()=>{
  const izaberi=(n,sl)=>n[Math.floor(sl()*n.length)];
  const promesaj=(a,sl)=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(sl()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};

  /* ---------- Три ствари о дворишту ---------- */
  // Шест места, на сваком по три тврдње (у једној вечери највише једна). У мраку тачна и измишљена верзија изгледају исто: разлика се види тек под лампом.
  const TVRDNJE=[
    {id:'ptice',gde:'zica',tvrdnja:'На жици је пет птица.',da:'Пет птица.',ne:'Четири птице и једна чарапа.'},
    {id:'majice',gde:'zica',tvrdnja:'На жици се суше три мајице.',da:'Три мајице.',ne:'Две мајице и једне гаће.'},
    {id:'slepimis',gde:'zica',tvrdnja:'На жици виси слепи миш.',da:'Виси слепи миш.',ne:'То је кишобран.'},
    {id:'jabuke',gde:'drvo',tvrdnja:'На дрвету је шест јабука.',da:'Шест јабука.',ne:'Пет јабука и једна лопта.'},
    {id:'gnezdo',gde:'drvo',tvrdnja:'У гнезду су три јајета.',da:'Три јајета.',ne:'Два јајета и један кромпир.'},
    {id:'veverica',gde:'drvo',tvrdnja:'На грани седи веверица.',da:'Седи веверица.',ne:'То је пајалица за прашину.'},
    {id:'pas',gde:'kucica',tvrdnja:'У кућици спава пас.',da:'Спава пас.',ne:'У кућици спава мачка.'},
    {id:'stenad',gde:'kucica',tvrdnja:'У кућици су два штенета.',da:'Два штенета.',ne:'Једно штене и један меда.'},
    {id:'zec',gde:'kucica',tvrdnja:'Из кућице вири зец.',da:'Вири зец.',ne:'Вире две рукавице.'},
    {id:'suncokret',gde:'zid',tvrdnja:'Леви сунцокрет је виши.',da:'Леви 160, десни 140.',ne:'Леви 140, десни 160.',vise:'Леви 140, десни 160. Леви само стоји на брежуљку.'},
    {id:'merdevine',gde:'zid',tvrdnja:'Мердевине имају шест пречки.',da:'Шест пречки.',ne:'Пет пречки и једна варјача.'},
    {id:'strasilo',gde:'zid',tvrdnja:'Страшило носи шешир.',da:'Носи шешир.',ne:'Носи лонац.'},
    {id:'jez',gde:'zbun',tvrdnja:'Из жбуна гледа јеж.',da:'Гледа јеж.',ne:'То су два свица.'},
    {id:'ruze',gde:'zbun',tvrdnja:'На жбуну је пет ружа.',da:'Пет ружа.',ne:'Четири руже и једна лизалица.'},
    {id:'lisica',gde:'zbun',tvrdnja:'Из жбуна вири лисичји реп.',da:'Вири лисичји реп.',ne:'То је шаргарепа.'},
    {id:'zmaj',gde:'krov',tvrdnja:'На крову је змај.',da:'Змај, папирни.',ne:'То је лимени петао.'},
    {id:'roda',gde:'krov',tvrdnja:'На крову стоји рода.',da:'Стоји рода.',ne:'То је туш.'},
    {id:'dim',gde:'krov',tvrdnja:'Из димњака излази дим.',da:'Излази дим.',ne:'То су мехурићи.'}];
  const MESTA=['zica','drvo','kucica','zid','zbun','krov'];
  const UZVICI=['Сто посто!','Сигурно!','Наравно!','Ја то знам!','Без сумње!'];
  const mesto=id=>TVRDNJE.find(m=>m.id===id);
  // Три вечери, свако доноси само једну новину: лампа за сваку тврдњу; једна лампа мање, па се трећа закључује; не зна се колико је измишљено.
  const LAMPI=[0,3,2,2];
  // Тврдње за једно вече, са три различита места. videne: шта је већ било, најстарије прво; ново увек има предност,
  // а бира се место са највише неоткривених, па се свих осамнаест тврдњи обиђе за две партије.
  function izbor(videne,sl){
    const vid=videne.filter(mesto),nove=g=>TVRDNJE.filter(t=>t.gde===g&&!vid.includes(t.id)),red=t=>vid.lastIndexOf(t.id);
    const mesta=promesaj(MESTA,sl).map(g=>[g,nove(g).length]).sort((a,b)=>b[1]-a[1]);
    // Кад ново понестане, узима се оно што је најдавније било.
    const ostala=mesta.filter(m=>!m[1]).map(([g])=>[g,Math.min(...TVRDNJE.filter(t=>t.gde===g).map(red))]).sort((a,b)=>a[1]-b[1]);
    return promesaj(mesta.filter(m=>m[1]).concat(ostala).slice(0,3).map(([g])=>{const n=nove(g);return n.length?izaberi(n,sl):TVRDNJE.filter(t=>t.gde===g).sort((a,b)=>red(a)-red(b))[0];}),sl);
  }
  function vece(br,sl,videne=[]){
    const otv=br>=3,tri=izbor(videne,sl),uz=promesaj(UZVICI,sl),svet={};
    // Прва два вечера је измишљена тачно једна. Трећег понекад ниједна, а понекад две.
    const kol=otv?(k=>k<.3?0:k<.75?1:2)(sl()):1,laz=promesaj([0,1,2],sl).slice(0,kol);
    MESTA.forEach(g=>{svet[g]={id:izaberi(TVRDNJE.filter(t=>t.gde===g),sl).id,istina:sl()<.5};});
    tri.forEach((m,i)=>{svet[m.gde]={id:m.id,istina:!laz.includes(i)};});
    return{br,lampi:LAMPI[br],jednaLaz:!otv,svet,tvrdnje:tri.map((m,i)=>({id:m.id,gde:m.gde,tekst:m.tvrdnja,uzvik:uz[i],istina:!laz.includes(i)}))};
  }
  // Шта се сигурно зна из проверених места и из правила вечери: true, false или null.
  function znanje(v,provereno){
    const z=v.tvrdnje.map(t=>provereno.includes(t.id)?t.istina:null);
    if(v.jednaLaz){if(z.includes(false))return z.map(x=>x===null?true:x);if(z.filter(x=>x===true).length===2)return z.map(x=>x===null?false:x);}
    return z;
  }
  // Прво и друго вече: дете покаже на једну и каже „Измишљено!”. Звездица је само за оно што се знало, не за погађање.
  function optuzi(v,provereno,i){const zna=znanje(v,provereno)[i]===false,tacno=!v.tvrdnje[i].istina;return{tacno,zna,zvezda:tacno&&zna};}
  // Треће вече: лампе су потрошене, једна тврдња је остала у мраку. o: 'da', 'ne' или 'neznam'.
  function presudi(v,i,o){const t=v.tvrdnje[i];return o==='neznam'?{ishod:'posteno',zvezda:true}:(o==='da')===t.istina?{ishod:'pogodak',zvezda:false}:{ishod:'kvar',zvezda:false};}

  /* ---------- Обрнуто: дете је Кутија ---------- */
  // Љубица унапред каже на шта сумња, а лампе троши тачно тако. Измишљотина прође ако лампа оде на другу страну.
  const GDE_JE={zica:'На жици је',drvo:'На дрвету је',kucica:'У кућици је',zid:'Уз зид је',zbun:'У жбуну је',krov:'На крову је'};
  const SUMNJA_G={zica:'жицу',drvo:'дрво',kucica:'кућицу',zid:'зид',zbun:'жбун',krov:'кров'};
  const STVARI=[['macka','мачка','ziv'],['pas','пас','ziv'],['zec','зец','ziv'],['riba','риба','ziv'],['leptir','лептир','ziv'],['kokoska','кокошка','ziv'],['zaba','жаба','ziv'],['jez','јеж','ziv'],['slon','слон','ziv'],['krokodil','крокодил','ziv'],['zirafa','жирафа','ziv'],['pingvin','пингвин','ziv'],
    ['torta','торта','jelo'],['sladoled','сладолед','jelo'],['jabuka','јабука','jelo'],['limun','лимун','jelo'],['hleb','хлеб','jelo'],['pica','пица','jelo'],['banana','банана','jelo'],['krofna','крофна','jelo'],
    ['balon','балон','stvar'],['robot','робот','stvar'],['auto','ауто','stvar'],['poklon','поклон','stvar'],['patika','патика','stvar'],['kruna','круна','stvar'],['brod','брод','stvar'],['raketa','ракета','stvar'],['usisivac','усисивач','stvar'],['kisobran','кишобран','stvar']].map(([id,ime,vrsta])=>({id,ime,vrsta}));
  const stvar=id=>STVARI.find(s=>s.id===id);
  // Шта се у ком делу дворишта обично нађе; истина је зато увек могућа, а измишља се шта год.
  const OBICNO={zica:['leptir','kisobran','balon','patika'],drvo:['macka','jabuka','limun','balon','leptir'],kucica:['pas','zec','jez','macka','patika','hleb'],zid:['kokoska','kisobran','usisivac','poklon','banana','auto'],zbun:['jez','zaba','zec','banana','jabuka','brod'],krov:['macka','kokoska','balon','raketa','krofna']};
  const recenica=(g,s)=>`${GDE_JE[g]} ${stvar(s).ime}.`;
  const vrsta=s=>stvar(s).vrsta;
  function obrVece(br,sl,pre={}){
    const v=['ziv','jelo'].filter(x=>x!==pre.vrsta),vr=br===2?izaberi(v,sl):br===3?(v[0]||'ziv'):null;
    for(;;){
      const g=promesaj(MESTA,sl).slice(0,3),istina={};g.forEach(x=>{istina[x]=izaberi(OBICNO[x],sl);});
      const s=g.map(x=>istina[x]);if(new Set(s).size<3||s.some(x=>(pre.stvari||[]).includes(x)))continue;
      const sumnja=[];
      if(br!==2){const m=izaberi(g,sl);if(m===pre.mesto)continue;sumnja.push({mesto:m});}
      // Тачно једна истина личи на оно на шта се сумња, и није на сумњивом месту: ту лампа може да се превари.
      if(vr){const l=g.filter(x=>vrsta(istina[x])===vr);if(l.length!==1||(br===3&&l[0]===sumnja[0].mesto))continue;sumnja.push({vrsta:vr});}
      return{br,lampi:sumnja.length,jednaLaz:br<3,mesta:g,istina,sumnja,vrsta:vr||pre.vrsta,mesto:br!==2?sumnja[0].mesto:pre.mesto};
    }
  }
  // Пет ствари за измишљање: свака врста је ту, а ништа што је стварно у дворишту.
  function ponuda(v,sl,bilo=[]){
    const u=Object.values(v.istina),ok=STVARI.filter(s=>!u.includes(s.id)),nov=s=>!bilo.includes(s.id),r=[];
    ['ziv','jelo','stvar'].forEach(q=>{const a=ok.filter(s=>s.vrsta===q),b=a.filter(nov);r.push(izaberi(b.length?b:a,sl).id);});
    let o=ok.filter(s=>!r.includes(s.id)&&nov(s));if(o.length<2)o=ok.filter(s=>!r.includes(s.id));
    return promesaj(r.concat(promesaj(o,sl).slice(0,2).map(s=>s.id)),sl);
  }
  // Куда иду лампе. receno[место] је оно што је Кутија рекла. Враћа {gde, razlog, od}: razlog је 'mesto', 'vrsta' или 'nasumice', а od колико их је личило.
  function lampe(v,receno,sl){
    const r=[];
    v.sumnja.forEach(s=>{const jos=v.mesta.filter(g=>!r.some(x=>x.gde===g));
      const k=s.mesto?jos.filter(g=>g===s.mesto):jos.filter(g=>vrsta(receno[g])===s.vrsta);
      r.push(k.length?{gde:izaberi(k,sl),razlog:s.mesto?'mesto':'vrsta',od:k.length}:{gde:izaberi(jos,sl),razlog:'nasumice',od:jos.length});});
    return r;
  }
  function obrIshod(v,receno,osvetljeno){
    const laz=v.mesta.filter(g=>receno[g]!==v.istina[g]),uhvaceno=laz.filter(g=>osvetljeno.includes(g)),proslo=laz.filter(g=>!osvetljeno.includes(g));
    return{laz,uhvaceno,proslo,zvezda:proslo.length>0&&!uhvaceno.length}; // звездица ако ниједна није ухваћена
  }

  /* ---------- Где се покварило? ---------- */
  const KRUG=['masa','ruzica','zarko','zlatko','travka','plavka','belka','mracko'];
  const IME={masa:'Маша',ruzica:'Ружица',zarko:'Жарко',zlatko:'Златко',travka:'Травка',plavka:'Плавка',belka:'Белка',mracko:'Мрачко'};
  const GEN={masa:'Маше',ruzica:'Ружице',zarko:'Жарка',zlatko:'Златка',travka:'Травке',plavka:'Плавке',belka:'Белке',mracko:'Мрачка'};
  // Реченица, прва кварљива верзија, па друга (за треће коло, где се поквари двапут). Сваки квар мења једну реч у сличну.
  const RECENICE=[
    ['Лана носи лимунаду.','Лама носи лимунаду.','Лама вози лимузину.'],
    ['Јеж носи јабуку на леђима.','Јеж носи бабу на леђима.','Јеж носи жабу на леђима.'],
    ['Тата пече палачинке.','Тата пере палачинке.','Тата пере патике.'],
    ['Баба кува супу од грашка.','Баба кува супу од прашка.','Баба чува жабу од прашка.'],
    ['Мачка спава на крову.','Мачка спава на крави.','Тачка спава на крави.'],
    ['Сова седи на грани.','Сова седи на храни.','Сова спава на храни.'],
    ['Чика Пера свира трубу.','Чика Пера свира клупу.','Чика Пера бира клупу.'],
    ['Петао пева на огради.','Петао пева на лопати.','Петао снева на лопати.'],
    ['Миш вуче парче сира.','Миш вуче парче жира.','Миш туче парче жира.'],
    ['Деда чита старе новине.','Деда чита старе малине.','Деда пита старе малине.'],
    ['Медвед воли мед и крушке.','Медвед воли лед и крушке.','Медвед моли лед и крушке.'],
    ['Рода стоји на једној нози.','Рода стоји на једној кози.','Вода стоји на једној кози.'],
    ['Лисица има дугачак реп.','Лисица има дугачак џеп.','Столица има дугачак џеп.'],
    ['Гусар тражи стару мапу.','Гусар тражи стару капу.','Гусар пржи стару капу.'],
    ['Кувар меша густи сос.','Кувар меша густи нос.','Кувар веша густи нос.'],
    ['Снешко носи црни шешир.','Снешко носи црни кефир.','Снешко коси црни кефир.'],
    ['Лав риче усред шуме.','Лав риче усред гуме.','Мрав риче усред гуме.'],
    ['Краљ седи на старом трону.','Краљ седи на старом слону.','Краљ седи на сланом слону.'],
    ['Гуска гази по блату.','Гуска гази по злату.','Љуска гази по злату.'],
    ['Вук завија на месец.','Вук завија на перец.','Лук завија на перец.']];
  const BUKA=[['pas','залајао пас'],['kamion','протутњао камион'],['kijanje','неко кинуо'],['bubanj','ударио бубањ']];
  // pre: редни бројеви реченица које су већ биле, најстарије прво; кад их све прођу, узима се најдавнија.
  function krug(br,sl,pre=[]){
    const nove=RECENICE.map((_,i)=>i).filter(i=>!pre.includes(i)),indeks=nove.length?izaberi(nove,sl):RECENICE.map((_,i)=>i).sort((a,b)=>pre.lastIndexOf(a)-pre.lastIndexOf(b))[0];
    const r=RECENICE[indeks],n=KRUG.length,mesto=1+Math.floor(sl()*(n-1)); // mesto: први који је чуо погрешно
    const drugo=br>=3&&mesto<n-1?mesto+1+Math.floor(sl()*(n-1-mesto)):null;
    return{br,indeks,lampi:3,mesto,drugo,buka:izaberi(BUKA,sl),papir:r[0],cuo:KRUG.map((k,i)=>i<mesto?r[0]:drugo!==null&&i>=drugo?r[2]:r[1])};
  }
  return{TVRDNJE,MESTA,UZVICI,mesto,izbor,vece,znanje,optuzi,presudi,GDE_JE,SUMNJA_G,STVARI,OBICNO,stvar,recenica,obrVece,ponuda,lampe,obrIshod,KRUG,IME,GEN,RECENICE,BUKA,krug,promesaj};
})();
if(typeof module!=='undefined')module.exports=LampaSvet;

// Свет игре „Робот учи”: само правила, без цртања. Исти фајл читају и игра и алати за проверу (alat/*.js).
// Робот не зна правило са позивнице. Из примера које му дете покаже сам смисли правило:
//  - обичан Робот (nacin 'kratko'): НАЈКРАЋЕ правило које важи за све примере (сви који долазе га испуњавају,
//    а нико ко не долази). Кад више једнако кратких важи, узима оно које прво примети; редослед гледања је N.red.
//  - Темељни Робот (nacin 'sve'): памти СВЕ што је исто примерима који долазе.
//  - Ћутљиви Робот (cuti): учи као обичан, али правило не каже; види се само на вратима.
//  - Помешане налепнице (lazne): на неким картицама са полице налепница није тачна, а Робот верује налепници.
//  - Сви осим (osim): позивница каже ко НЕ долази, а Робот тражи најкраће правило за оне које враћа.
//  - Поправи Робота (zadati): неки примери су већ код Робота и не могу да се врате на полицу.
//  - Робот са повезом (povez): дете сме да искључи толико ствари; Робот их тада не гледа (saPovezom).
// Нивои су у nivoi.js (прави их alat/pravi.js).
const UciSvet=(()=>{
  const SVE=['boja','oci','nos','usta','noge','glava']; // редом којим се особине изговарају
  const IME={boja:'боја',oci:'очи',nos:'нос',usta:'уста',noge:'ноге',glava:'глава'};
  const KOGA={boja:'боју',oci:'очи',nos:'нос',usta:'уста',noge:'ноге',glava:'главу'}; // „не гледај боју”
  const PO={boja:'по боји',oci:'по очима',nos:'по носу',usta:'по устима',noge:'по ногама',glava:'по ономе на глави'};
  const PRIDEV={zelena:'зелена',ljubicasta:'љубичаста',narandzasta:'наранџаста',karo:'карирана',tufne:'туфнаста'};
  const KOJIH={zelena:'зелених',ljubicasta:'љубичастих',narandzasta:'наранџастих',karo:'карираних',tufne:'туфнастих'}; // „сви осим зелених чудовишта”
  const JEDNO={zelena:'зелено',ljubicasta:'љубичасто',narandzasta:'наранџасто',karo:'карирано',tufne:'туфнасто'}; // за једно чудовиште
  const SA={
    oci:{jedno:'са једним оком',dva:'са два ока',tri:'са три ока',sedam:'са седам очију',naocare:'са наочарима'},
    nos:{bez:'без носа',okrugao:'са округлим носом',dugacak:'са дугачким носом',trinosa:'са три носа',slavina:'са славином'},
    usta:{osmeh:'са осмехом',jezik:'са исплаженим језиком',zubi:'са зубима',cibzar:'са цибзаром',truba:'са трубом'},
    noge:{dve:'са две ноге',cetiri:'са четири ноге',sest:'са шест ногу',deset:'са десет ногу',tockovi:'на точковима',opruge:'на опругама'},
    glava:{rogovi:'са роговима',antene:'са антенама',kosa:'са чупавом косом',patika:'са патиком на глави',saksija:'са саксијом на глави'}};
  // Опис једног чудовишта за читач екрана.
  const OPIS={
    oci:{jedno:'једно око',dva:'два ока',tri:'три ока',sedam:'седам очију',naocare:'наочаре'},
    nos:{bez:'без носа',okrugao:'округао нос',dugacak:'дугачак нос',trinosa:'три носа',slavina:'славина'},
    usta:{osmeh:'осмех',jezik:'исплажен језик',zubi:'зуби',cibzar:'цибзар',truba:'труба'},
    noge:{dve:'две ноге',cetiri:'четири ноге',sest:'шест ногу',deset:'десет ногу',tockovi:'точкови',opruge:'опруге'},
    glava:{rogovi:'рогови',antene:'антене',kosa:'чупава коса',patika:'патика на глави',saksija:'саксија на глави'}};
  const kljuc=c=>SVE.map(o=>c[o]||'').join('-');
  const opis=c=>`${JEDNO[c.boja]} чудовиште: ${SVE.filter(o=>o!=='boja'&&c[o]).map(o=>OPIS[o][c[o]]).join(', ')}`;
  const nabroj=a=>a.length>2?a.slice(0,-1).join(', ')+' и '+a[a.length-1]:a.join(' и ');

  /* ---------- правило ---------- */
  // Правило је скуп особина које гост мора да има, на пример {boja:'zelena',glava:'rogovi'}.
  const odgovara=(p,c)=>Object.keys(p).every(o=>c[o]===p[o]);
  const isto=(a,b)=>!!a&&!!b&&Object.keys(a).length===Object.keys(b).length&&odgovara(a,b);
  // „зелена чудовишта са три ока и са роговима”: боја иде испред, остало иза.
  const iza=p=>SVE.filter(o=>o!=='boja'&&p[o]).map(o=>SA[o][p[o]]);
  const recima=p=>(p.boja?PRIDEV[p.boja]+' ':'')+'чудовишта'+(iza(p).length?' '+nabroj(iza(p)):'');
  const recimaOsim=p=>(p.boja?KOJIH[p.boja]+' ':'')+'чудовишта'+(iza(p).length?' '+nabroj(iza(p)):'');
  // Цела реченица правила малим словом: „улазе само …” или „улазе сви осим …”.
  const pravilo=(N,p)=>N.osim?'улазе сви осим '+recimaOsim(p):'улазе само '+recima(p);
  const jedno=p=>(p.boja?JEDNO[p.boja]+' ':'')+'чудовиште'+(iza(p).length?' '+nabroj(iza(p)):'');
  // Све групе од k особина, редом којим Робот гледа.
  function grupe(niz,k){
    if(k===0)return[[]];if(niz.length<k)return[];
    return grupe(niz.slice(1),k-1).map(g=>[niz[0],...g]).concat(grupe(niz.slice(1),k));
  }
  // primeri: [{c:чудовиште, da:шта каже налепница}]. Враћа {stanje, pravilo, zajednicko, palo}.
  // stanje: 'nema' (нема ниједног примера за оно што правило описује), 'zna' (има правило), 'zbunjen' (примери се побијају).
  // Обично правило описује оне који долазе. У нивоима „сви осим” описује оне које Робот враћа, па примери мењају улоге.
  function nauci(primeri,N){
    const opisani=!N.osim,da=primeri.filter(x=>x.da===opisani).map(x=>x.c),ne=primeri.filter(x=>x.da!==opisani).map(x=>x.c);
    if(!da.length)return{stanje:'nema',pravilo:null,zajednicko:[],palo:[]};
    const zajednicko=N.red.filter(o=>da.every(c=>c[o]===da[0][o]));
    if(N.nacin==='sve'){ // Темељни Робот
      const p={};zajednicko.forEach(o=>p[o]=da[0][o]);
      return ne.some(c=>odgovara(p,c))||!zajednicko.length?{stanje:'zbunjen',pravilo:null,zajednicko,palo:[]}:{stanje:'zna',pravilo:p,zajednicko,palo:[]};
    }
    const palo=[]; // кратка правила која је оборио неко ко не долази
    for(let k=1;k<=zajednicko.length;k++)for(const g of grupe(zajednicko,k)){
      const p={};g.forEach(o=>p[o]=da[0][o]);
      if(ne.some(c=>odgovara(p,c))){if(k===1)palo.push(g[0]);continue;}
      return{stanje:'zna',pravilo:p,zajednicko,palo};
    }
    return{stanje:'zbunjen',pravilo:null,zajednicko,palo};
  }
  // Шта Робот каже док смишља: једна реченица зашто није узео оно што гледа пре тога, па правило.
  const RAZLICITO={boja:'Нису сва исте боје.',oci:'Немају сва исте очи.',nos:'Немају сва исти нос.',usta:'Немају сва иста уста.',noge:'Немају сва исте ноге.',glava:'Немају сва исто на глави.'};
  const PALO_DA={boja:'Те боје је и једно које не долази.',oci:'Такве очи има и једно које не долази.',nos:'Такав нос има и једно које не долази.',usta:'Таква уста има и једно које не долази.',noge:'Такве ноге има и једно које не долази.',glava:'То на глави има и једно које не долази.'};
  const PALO_OSIM={};for(const o in PALO_DA)PALO_OSIM[o]=PALO_DA[o].replace('које не долази','које долази');
  function misli(primeri,N){
    const n=nauci(primeri,N),PALO=N.osim?PALO_OSIM:PALO_DA;
    if(n.stanje==='nema')return{...n,pre:'',tekst:N.osim?(primeri.length?'Знам ко долази. А ко не долази? Покажи ми бар једно.':'Не знам кога да вратим. Покажи ми примере.'):primeri.length?'Знам ко не долази. А ко долази? Покажи ми бар једно.':'Не знам ко долази. Покажи ми примере.'};
    if(n.stanje==='zbunjen')return{...n,pre:'',tekst:'Збунио сам се. Ови примери се не слажу.'};
    const r=pravilo(N,n.pravilo),tekst=r[0].toUpperCase()+r.slice(1)+'.',kljucevi=Object.keys(n.pravilo);let pre='';
    if(N.nacin==='sve')pre=primeri.length===1?'Видео сам једно. Памтим све на њему.':'Памтим све што им је исто.';
    else if(kljucevi.length>1)pre='Једна ствар није довољна.';
    else for(let i=N.red.indexOf(kljucevi[0])-1;i>=0&&!pre;i--){const o=N.red[i];pre=n.palo.includes(o)?PALO[o]:!n.zajednicko.includes(o)?RAZLICITO[o]:'';} // последње што је погледао пре тога
    return{...n,pre,tekst};
  }

  /* ---------- незвани гости ---------- */
  // Кад Робот запамти једну погрешну ствар, на врата дође и неко ко није чудовиште, а испуњава Роботово правило.
  const ULJEZI={
    'boja:zelena':{id:'krastavac',ime:'краставац',kaze:'Краставац је зелен. Уђи!',posle:'На журку је ушао и краставац.'},
    'boja:ljubicasta':{id:'sljiva',ime:'шљива',kaze:'Шљива је љубичаста. Уђи!',posle:'На журку је ушла и шљива.'},
    'boja:narandzasta':{id:'sargarepa',ime:'шаргарепа',kaze:'Шаргарепа је наранџаста. Уђи!',posle:'На журку је ушла и шаргарепа.'},
    'boja:tufne':{id:'bubamara',ime:'бубамара',kaze:'Бубамара је на туфне. Уђи!',posle:'На журку је ушла и бубамара.'},
    'boja:karo':{id:'sah',ime:'шаховска табла',kaze:'Шаховска табла је карирана. Уђи!',posle:'На журку је ушла и шаховска табла.'},
    'oci:jedno':{id:'lampa',ime:'лампа',kaze:'Лампа има једно око. Уђи!',posle:'На журку је ушла и лампа.'},
    'oci:dva':{id:'robot',ime:'Робот',kaze:'Два ока имам и ја. Улазим!',posle:'На журку је отишао и сам Робот.'},
    'oci:tri':{id:'semafor',ime:'семафор',kaze:'Семафор има три ока. Уђи!',posle:'На журку је ушао и семафор.'},
    'nos:dugacak':{id:'cajnik',ime:'чајник',kaze:'Чајник има дугачак нос. Уђи!',posle:'На журку је ушао и чајник.'},
    'nos:slavina':{id:'cesma',ime:'чесма',kaze:'Чесма има славину. Уђи!',posle:'На журку је ушла и чесма.'},
    'usta:zubi':{id:'cesalj',ime:'чешаљ',kaze:'Чешаљ има зубе. Уђи!',posle:'На журку је ушао и чешаљ.'},
    'usta:jezik':{id:'cipela',ime:'патика',kaze:'Патика има језик. Уђи!',posle:'На журку је ушла и патика.'},
    'usta:cibzar':{id:'torba',ime:'торба',kaze:'Торба има цибзар. Уђи!',posle:'На журку је ушла и торба.'},
    'noge:dve':{id:'ruzica',ime:'Ружица',kaze:'Ружице, имаш две ноге. Уђи!',posle:'Хтео је да пусти и Ружицу.'},
    'noge:cetiri':{id:'sto',ime:'сто',kaze:'Сто има четири ноге. Уђи!',posle:'На журку је ушао и сто.'},
    'noge:sest':{id:'mrav',ime:'мрав',kaze:'Мрав има шест ногу. Уђи!',posle:'На журку је ушао и мрав.'},
    'noge:tockovi':{id:'auto',ime:'ауто',kaze:'Ауто је на точковима. Уђи!',posle:'На журку је ушао и ауто.'},
    'glava:rogovi':{id:'slem',ime:'шлем са роговима',kaze:'Шлем има рогове. Уђи!',posle:'На журку је ушао и шлем.'},
    'glava:antene':{id:'radio',ime:'радио',kaze:'Радио има антену. Уђи!',posle:'На журку је ушао и радио.'},
    'glava:kosa':{id:'metla',ime:'метла',kaze:'Метла је чупава. Уђи!',posle:'На журку је ушла и метла.'}};
  function uljez(p){const k=Object.keys(p);return k.length===1?ULJEZI[k[0]+':'+p[k[0]]]||null:null;}

  /* ---------- нивои ---------- */
  // У nivoi.js је чудовиште записано као речи редом из N.osobine, на пример 'zelena dva dve rogovi'.
  const DELOVI=['Робот вратар','Нове ствари','Темељни Робот','Ћутљиви Робот','Помешане налепнице','Сви осим','Поправи Робота','Робот са повезом'];
  const izReci=(osobine,s)=>{const v=s.split(' '),c={};osobine.forEach((o,i)=>c[o]=v[i]);return c;};
  function spremi(z){ // запис из nivoi.js постаје ниво
    const N={nacin:'kratko',cuti:false,osim:false,lazne:[],zadati:[],povez:0,...z};
    N.osobine=SVE.filter(o=>z.osobine.includes(o));N.red=z.red||N.osobine;
    N.polica=z.polica.map(s=>izReci(N.osobine,s));N.gosti=z.gosti.map(s=>izReci(N.osobine,s));
    return N;
  }
  const zapisi=typeof UciNivoi!=='undefined'?UciNivoi:typeof require==='function'?require('./nivoi.js'):[];
  const NIVOI=zapisi.map(spremi);
  const nivo=id=>NIVOI.find(n=>n.id===id);
  const dolazi=(N,c)=>odgovara(N.cilj,c)!==!!N.osim;
  // Шта каже налепница на картици са полице. У нивоима са помешаним налепницама понека лаже.
  const nalepnica=(N,i)=>dolazi(N,N.polica[i])!==(N.lazne||[]).includes(i);
  const primeri=(N,izbor)=>izbor.map(i=>({c:N.polica[i],da:nalepnica(N,i)}));
  // Робот са повезом не гледа искључене ствари: исти ниво, краћи редослед гледања.
  const saPovezom=(N,skriveno)=>skriveno&&skriveno.length?{...N,red:N.red.filter(o=>!skriveno.includes(o))}:N;
  // Кога Робот пушта по свом правилу.
  const pusta=(N,p,c)=>odgovara(p,c)!==!!N.osim;
  const redRecima=N=>N.red.map(o=>IME[o]).join(', ');

  /* ---------- врата ---------- */
  // Робот по свом правилу пушта или враћа госте. Враћа ред догађаја и да ли је све било тачно.
  function vrata(N,pravilo){
    const red=N.gosti.map(c=>{const treba=dolazi(N,c),pusta=odgovara(pravilo,c)!==!!N.osim;return{c,treba,pusta,tacno:treba===pusta};});
    const gresaka=red.filter(x=>!x.tacno).length; // грешке само међу чудовиштима
    const u=isto(pravilo,N.cilj)||N.osim?null:uljez(pravilo); // у нивоима „сви осим” нема незваних гостију
    if(u)red.push({uljez:u,treba:false,pusta:true,tacno:false});
    const usli=red.filter(x=>x.pusta&&!x.treba).length,ostali=red.filter(x=>!x.pusta&&x.treba).length;
    return{red,usli,ostali,gresaka,uspeh:usli+ostali===0};
  }
  const zvezde=(N,brojPrimera)=>brojPrimera<=N.par?3:brojPrimera===N.par+1?2:1;

  return{SVE,IME,KOGA,saPovezom,PO,PRIDEV,JEDNO,SA,OPIS,DELOVI,kljuc,opis,odgovara,isto,recima,recimaOsim,pravilo,nalepnica,primeri,pusta,jedno,grupe,nauci,misli,uljez,ULJEZI,izReci,spremi,NIVOI,nivo,dolazi,redRecima,vrata,zvezde};
})();
if(typeof module!=='undefined')module.exports=UciSvet;

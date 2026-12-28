// Свет робота: само правила, без цртања. Робот ради тачно оно што пише, са стварима онаквим какве су у том тренутку.
// Ниједан исход није унапред написан за цело упутство: свака картица гледа само стање света, па мења стање.
// Исти фајл чита и игра и бот који проба сва могућа упутства (alat/bot.js).
const RobotSvet=(()=>{

  /* ---------- Патике ---------- */
  const patike={
    id:'patike',ime:'Патике',mesta:5,
    zadatak:'Тата напољу, у чарапама и везаним патикама.',
    karte:[
      {id:'carape',tekst:'Обуј чарапе'},{id:'patike',tekst:'Обуј патике'},{id:'pertle',tekst:'Вежи пертле'},
      {id:'vrata',tekst:'Отвори врата'},{id:'izadji',tekst:'Изађи'}],
    // Прво упутство је Ружичино и намерно је погрешно: дете одмах види шта робот ради са редом.
    pocetak:['patike','carape','vrata','izadji',null],
    svet:()=>({noge:[],vezane:null,vrata:false,napolju:false,kodVrata:false,cvoruga:false}),
    korak:{
      carape(s){
        if(s.napolju)return{v:'vazduh',sta:'carape',tekst:'Чарапе су остале унутра. Обувам ваздух.',foto:'vazduh'};
        const preko=s.noge.includes('patike');s.noge.push('carape');
        return preko?{v:'preko',tekst:'Обувам чарапе. Преко патика.'}:{v:'obicno',tekst:'Обувам чарапе.'};
      },
      patike(s){
        if(s.napolju)return{v:'vazduh',sta:'patike',tekst:'Патике су остале унутра. Обувам ваздух.',foto:'vazduh'};
        s.noge.push('patike');
        return s.vezane==='zajedno'?{v:'zajedno',tekst:'Обувам патике. Везане су једна за другу.'}
          :s.noge[0]==='carape'?{v:'obicno',tekst:'Обувам патике.'}:{v:'bose',tekst:'Обувам патике. На босе ноге.'};
      },
      pertle(s){
        const naNogama=s.noge.includes('patike');
        if(!naNogama&&s.napolju)return{v:'trava',tekst:'Пертле су остале унутра. Вежем траву.',foto:'trava'};
        if(!naNogama){s.vezane='zajedno';return{v:'zajedno',tekst:'Вежем пертле. Леву за десну.',foto:'zajedno'};}
        if(s.noge[s.noge.length-1]==='carape'){s.vezane='preko';return{v:'preko',tekst:'Пертле се не виде. Вежем чарапе.',foto:'masna'};}
        s.vezane='svaka';return{v:'svaka',tekst:'Вежем пертле.'};
      },
      vrata(s){s.vrata=true;return{v:'obicno',tekst:'Отварам врата.'};},
      izadji(s){
        if(!s.vrata){s.kodVrata=true;s.cvoruga=true;return{v:'bup',tekst:'Излазим. Врата су затворена.',foto:'bup'};}
        s.napolju=true;
        const gore=s.noge[s.noge.length-1],obe=s.noge.length===2;
        if(!gore)return{v:'bos',tekst:'Излазим. Бос.',foto:'bos'};
        if(gore==='carape'&&obe)return{v:'klizanje',tekst:'Излазим.',posle:'Чарапе клизе. Стижем брзо.',foto:'klizac'};
        if(gore==='carape')return{v:'bara',tekst:'Излазим.',posle:'Чарапе пију воду.',foto:'bara'};
        if(s.vezane==='zajedno')return{v:'kengur',tekst:'Излазим. Обема ногама одједном.',foto:'kengur'};
        if(!s.vezane)return{v:'spoticanje',tekst:'Излазим.',posle:'Стао сам себи на пертлу.',foto:'spoticanje'};
        if(!obe)return{v:'zulj',tekst:'Излазим. Шљап, шљап.',foto:'zulj'};
        return{v:'obicno',tekst:'Излазим.'};
      }
    },
    uspeh:s=>s.napolju&&s.noge.join()==='carape,patike'&&s.vezane==='svaka',
    // Шта Ружица види на крају. То је опис слике, не савет и не прекор.
    vidi(s){
      if(!s.napolju)return s.kodVrata&&s.vrata?'Врата су сад отворена, а тата је унутра.':s.kodVrata?'Тата је ударио у врата и остао унутра.':'Тата је још у ходнику.';
      if(!s.noge.length)return'Тата је напољу, бос.';
      if(s.noge.join()==='patike,carape')return'Тата је напољу. Чарапе су му преко патика.';
      if(s.noge.join()==='carape')return'Тата је напољу. Патике нису.';
      if(s.noge.join()==='patike')return'Тата је напољу. Чарапе нису.';
      return s.vezane==='zajedno'?'Тата је напољу. Лева патика је везана за десну.':'Тата је напољу. Пертле су му одвезане.';
    }
  };

  /* ---------- Хлеб и намаз ---------- */
  // Послужавник је гомила: шта се кад стави, стоји преко онога што је већ ту.
  const ima=(g,v)=>g.some(x=>x.v===v);
  const vrh=g=>g[g.length-1];
  const hleb={
    id:'hleb',ime:'Хлеб и намаз',mesta:5,
    zadatak:'Маша добија једну кришку са намазом.',
    karte:[
      {id:'hleb',tekst:'Узми хлеб'},{id:'kriska',tekst:'Узми једну кришку'},{id:'otvori',tekst:'Отвори теглу'},
      {id:'stavi',tekst:'Стави намаз на хлеб'},{id:'razmazi',tekst:'Размажи кашиком'},{id:'daj',tekst:'Дај Маши'}],
    pocetak:[null,null,null,null,null],
    // vekna: где је векна (sto, tacna, masa), tegla: где је тегла (sto, vekna = на векни која је на столу, tacna, masa)
    svet:()=>({tacna:[],masa:null,vekna:'sto',tegla:'sto',otvorena:false,stoNamazan:false,poklopacNamazan:false}),
    korak:{
      hleb(s){
        const sa=s.tegla==='vekna';s.vekna='tacna';s.tacna.push({v:'vekna',namaz:false});
        if(sa){s.tegla='tacna';s.tacna.push({v:'tegla',namaz:false});}
        return{v:sa?'saTeglom':'obicno',tekst:sa?'Узимам хлеб. Цео, са теглом.':'Узимам хлеб. Цео.'};
      },
      kriska(s){
        const od=s.vekna;s.tacna.push({v:'kriska',namaz:false});
        return od==='masa'?{v:'odMase',tekst:'Хлеб је код Маше. Узимам кришку од Маше.',foto:'odMase'}:{v:od,tekst:'Узимам једну кришку.'};
      },
      otvori(s){s.otvorena=true;return{v:s.tegla,tekst:s.tegla==='masa'?'Отварам теглу. Код Маше.':'Отварам теглу.'};},
      stavi(s){
        const t={v:'tegla',namaz:false};
        if(ima(s.tacna,'vekna')||ima(s.tacna,'kriska')){s.tegla='tacna';s.tacna.push(t);
          return{v:'tacna',tekst:'Стављам намаз на хлеб. Целу теглу.',foto:s.tacna.length>2?'kula':'tegla'};}
        if(s.masa&&(ima(s.masa,'vekna')||ima(s.masa,'kriska'))){s.tegla='masa';s.masa.push(t);
          return{v:'masa',tekst:'Хлеб је код Маше. Стављам теглу код Маше.',foto:'tegla'};}
        s.tegla='vekna';return{v:'vekna',tekst:'Стављам намаз на хлеб. Целу теглу.',foto:'tegla'};
      },
      razmazi(s){
        if(!s.otvorena){s.poklopacNamazan=true;return{v:'poklopac',tekst:'Тегла је затворена. Мажем поклопац.',foto:'bubanj'};}
        const g=vrh(s.tacna);
        if(!g){s.stoNamazan=true;return{v:'sto',tekst:'Не пише по чему. Мажем сто.',foto:'sto'};}
        g.namaz=true;
        if(g.v==='kriska')return{v:'kriska',tekst:'Мажем кашиком.'};
        if(g.v==='vekna')return{v:'vekna',tekst:'Мажем хлеб. Цео.',foto:'veknaNamaz'};
        return{v:'tegla',tekst:'На врху је тегла. Мажем теглу. Споља.',foto:'teglaNamaz'};
      },
      daj(s){
        const g=s.tacna;s.masa=g;s.tacna=[];
        if(ima(g,'vekna'))s.vekna='masa';
        if(ima(g,'tegla'))s.tegla='masa';
        if(!g.length)return{v:'prazno',tekst:'Дајем Маши послужавник. Празан.',foto:'prazno'};
        const f=g.length>1?null:g[0].v==='kriska'&&!g[0].namaz?'suvo':g[0].v==='vekna'?'celaVekna':null;
        return{v:'puno',tekst:'Дајем Маши.',foto:f};
      }
    },
    uspeh:s=>!!s.masa&&s.masa.length===1&&s.masa[0].v==='kriska'&&s.masa[0].namaz,
    vidi(s){
      const m=s.masa;
      if(!m)return s.tacna.length?'Маша још чека. Храна је код робота.':'Маша још чека.';
      if(!m.length)return'Маша има празан послужавник.';
      const st=m.map(x=>({vekna:'цео хлеб',kriska:'кришку',tegla:'теглу'}[x.v])+(x.namaz?(x.v==='tegla'?' намазану споља':' са намазом'):''));
      return'Маша има '+(st.length>1?st.slice(0,-1).join(', ')+' и '+st[st.length-1]:st[0]+(m[0].v==='kriska'&&!m[0].namaz?' без намаза':''))+'.';
    }
  };

  // Већина нивоа ради картицу по картицу. Ниво са понављањем или са више помагача има своје pusti. naKraju: шта се деси кад картица више нема.
  function pusti(nivo,uputstvo){
    let s,koraci;const snimi=o=>JSON.parse(JSON.stringify(o));
    if(nivo.pusti)({koraci,stanje:s}=nivo.pusti(uputstvo));
    else{
      s=nivo.svet();koraci=[];
      uputstvo.forEach((k,i)=>{if(!k)return;const o=nivo.korak[k](s);koraci.push(Object.assign({karta:k,mesto:i,stanje:snimi(s)},o));});
      const z=koraci.length&&nivo.naKraju&&nivo.naKraju(s);if(z)koraci.push(Object.assign({mesto:null,stanje:snimi(s)},z));
    }
    const fotke=koraci.map(k=>k.foto).filter(Boolean);
    if(!koraci.length)fotke.push('nista');
    return{koraci,stanje:s,uspeh:nivo.uspeh(s),vidi:nivo.vidi(s),fotke};
  }

  /* ---------- Чудовиште ---------- */
  // Свака особина има изјаве које дете може да изговори. Последња у низу је нејасна: тачна је, али не каже довољно.
  // izmisli: шта робот нацрта кад није речено; nejasno: шта нацрта кад је речено нејасно.
  const OSOBINE=[
    {id:'boja',ime:'Боја',za:'За боју',izjave:[['zelena','Зелено је'],['ljubicasta','Љубичасто је'],['narandzasta','Наранџасто је']],magla:'Лепе је боје',
      izmisli:['karo','tufne'],nejasno:['karo','tufne']},
    {id:'oci',ime:'Очи',za:'За очи',izjave:[['jedno','Има једно око'],['dva','Има два ока'],['tri','Има три ока']],magla:'Има очи',
      izmisli:['sedam','naocare'],nejasno:['sedam']},
    {id:'nos',ime:'Нос',za:'За нос',izjave:[['bez','Нема нос'],['okrugao','Нос је округао'],['dugacak','Нос је дугачак']],magla:'Има нос',
      izmisli:['trinosa','slavina'],nejasno:['slavina','trinosa']},
    {id:'usta',ime:'Уста',za:'За уста',izjave:[['osmeh','Смеје се'],['jezik','Плази језик'],['zubi','Има два зуба']],magla:'Има уста',
      izmisli:['cibzar','truba'],nejasno:['truba','cibzar']},
    {id:'glava',ime:'Глава',za:'За главу',izjave:[['rogovi','Има рогове'],['antene','Има антене'],['kosa','Коса му је чупава']],magla:'Има нешто на глави',
      izmisli:['patika','saksija'],nejasno:['patika','saksija']},
    {id:'noge',ime:'Ноге',za:'За ноге',izjave:[['dve','Има две ноге'],['cetiri','Има четири ноге'],['sest','Има шест ногу']],magla:'Има ноге',
      izmisli:['tockovi','opruge'],nejasno:['deset']}];
  const STA={karo:'каро',tufne:'туфне',sedam:'седам очију',naocare:'наочаре за сунце',trinosa:'три носа',slavina:'славину',cibzar:'рајсфершлус',truba:'трубу',
    patika:'патику',saksija:'саксију',tockovi:'точкове',opruge:'опруге',deset:'десет ногу'};
  const cudoviste={
    id:'cudoviste',ime:'Чудовиште',prvo:4,ispravki:3,OSOBINE,STA,
    zadatak:'Робот не види твоје чудовиште. Опиши му га.',
    uzor(sl){const u={};OSOBINE.forEach(o=>u[o.id]=o.izjave[Math.floor(sl()*o.izjave.length)][0]);return u;},
    // receno: {osobina: вредност или 'magla'}; krug: редни број цртања, да измишљотина сваки пут буде друга
    nacrtaj(receno,krug){
      const crtez={},redovi=[];
      OSOBINE.forEach((o,i)=>{
        const r=receno[o.id];
        if(r&&r!=='magla'){crtez[o.id]=r;return;}
        const niz=r?o.nejasno:o.izmisli,x=niz[(krug+i)%niz.length];crtez[o.id]=x;
        redovi.push({osobina:o.id,sta:x,tekst:r?'Пише „'+o.magla+'”. Не пише '+(o.id==='boja'?'која боја':o.id==='oci'||o.id==='noge'?'колико':o.id==='glava'?'шта':o.id==='nos'?'какав':'каква')+'. Цртам '+STA[x]+'.'
          :o.za+' ништа не пише. Цртам '+STA[x]+'.'});
      });
      return{crtez,redovi};
    },
    uporedi:(uzor,crtez)=>OSOBINE.map(o=>({id:o.id,ime:o.ime,isto:uzor[o.id]===crtez[o.id]}))
  };

  /* ---------- фотографије незгода ---------- */
  const FOTO={
    patike:[['klizac','Тата клизач'],['bup','Буп!'],['kengur','Тата кенгур'],['spoticanje','Преко пертли'],['bara','Чарапе пију воду'],['bos','Без ичега'],['zulj','Шљап, шљап'],
      ['zajedno','Лева за десну'],['masna','Чарапе на машну'],['trava','Трава на машну'],['vazduh','Чарапе од ваздуха']],
    hleb:[['tegla','Намаз на хлебу'],['kula','Кула'],['celaVekna','Једна кришка?'],['veknaNamaz','Намазан цео хлеб'],['teglaNamaz','Намазана тегла'],['sto','Намазан сто'],
      ['bubanj','Затворена тегла'],['prazno','Празан послужавник'],['suvo','Суво'],['odMase','Позајмљено']],
    cudoviste:[['trinosa','Три носа'],['slavina','Кијавица'],['patika','Капа број 43'],['saksija','Залиј ме'],['sedam','Седам очију'],['naocare','Превише сунца'],['cibzar','Уста на зип'],
      ['truba','Гласно чудовиште'],['tockovi','Спреман за пут'],['opruge','Хоп!'],['deset','Десет патика, молим'],['karo','Као столњак'],['tufne','Туфне'],['blizanci','Близанци!']],
    svuda:[['nista','Ништа']]
  };
  return{nivoi:{patike,hleb,cudoviste},red:['patike','limunada','hleb','zmurke','tajna','soba','lopta','papagaj','cudoviste','zalivanje','izlet','cestitka'],pusti,FOTO};
})();
if(typeof module!=='undefined')module.exports=RobotSvet;

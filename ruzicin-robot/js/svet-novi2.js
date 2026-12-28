// Два нивоа по идејама из 27.12.2026: Тајна (шта се не сме рећи) и Папагај (кад престати). Само правила, без цртања.
(()=>{
  const RS=typeof RobotSvet!=='undefined'?RobotSvet:require('./robot-svet.js');

  /* ---------- Тајна ---------- */
  // Робот не уме да чува тајну ако му се каже само шта НЕ сме. Уме ако му се каже шта да уради.
  const tajna={
    id:'tajna',ime:'Тајна',mesta:5,
    zadatak:'Маша дође, а умотан поклон остане тајна до торте.',
    karte:[
      {id:'negovori',tekst:'Не одај тајну'},{id:'zovi',tekst:'Позови Машу'},{id:'zamotaj',tekst:'Умотај поклон'},
      {id:'normalno',tekst:'Понашај се нормално'},{id:'reci',tekst:'Ако пита, реци „Чекај торту”'},{id:'sakrij',tekst:'Сакриј поклон'}],
    pocetak:[null,null,null,null,null],
    // gde: ruke, orman; masa: nema, tu; zna: null или како је сазнала
    svet:()=>({gde:'ruke',zam:false,ormanZam:false,pravilo:false,normalno:false,masa:'nema',zna:null,torta:false,kraj:null}),
    korak:{
      zamotaj(s){
        if(s.gde==='orman'){s.ormanZam=true;return{v:'orman',tekst:'Поклон је у орману. Умотавам орман.',foto:'ta-orman'};}
        s.zam=true;return s.masa==='tu'?{v:'prst',tekst:'Умотавам поклон. Маша држи прст на машни.',foto:'ta-prst'}:{v:'obicno',tekst:'Умотавам поклон.'};
      },
      sakrij(s){
        s.gde='orman';
        if(s.masa==='tu')return{v:'gleda',tekst:'Кријем поклон у орман. Маша гледа.',foto:'ta-gleda'};
        return{v:'obicno',tekst:s.zam?'Кријем поклон у орман.':'Кријем поклон у орман. Није умотан.'};
      },
      negovori(s){
        const bila=s.masa==='tu',o=s.gde==='orman';s.masa='tu';s.zna='rekao';
        return{v:bila?'tu':'dovodi',tekst:bila?'Идем да Маши не одам тајну.':'Тражим Машу, да јој не одам тајну.',posle:o?'Не смем да одам да је поклон у орману.':'Не смем да одам да је ово поклон.',foto:o?'ta-uormanu':'ta-nesmem'};
      },
      reci(s){
        if(s.masa==='nema'){s.pravilo=true;return{v:'pravilo',tekst:'Важи. Кад Маша пита, кажем: чекај торту.'};}
        s.torta=true;return{v:'torta',tekst:'Чекај торту.',posle:'Маша пита коју торту.',foto:'ta-kojutortu'};
      },
      normalno(s){
        s.normalno=true;if(s.masa==='nema')return{v:'obicno',tekst:'Понашам се нормално. Врло нормално.'};
        s.zna=s.zna||'sumnja';return{v:'tu',tekst:'Понашам се нормално.',posle:s.gde==='orman'?'Нема ничега у орману.':'Ништа не држим.',foto:'ta-nista'};
      },
      zovi(s){
        if(s.masa==='tu')return{v:'vec',tekst:'МАШО! Већ стоји поред мене.',foto:'ta-glasno'};
        s.masa='tu';const z='Машо, дођи!';
        if(s.ormanZam){s.zna='masna';return{v:'orman',tekst:z,posle:'Орман има машну. Маша га одмах види.'};}
        if(s.gde==='ruke'){s.zna='videla';return s.zam?{v:'masna',tekst:z,posle:'Маша пита за кога је машна.',foto:'ta-masna'}:{v:'gola',tekst:z,posle:'Маша види лопту. Каже хвала.',foto:'ta-gola'};}
        if(s.normalno){s.zna='sumnja';return{v:'zvizdi',tekst:z,posle:'Све је нормално. Не гледај орман.',foto:'ta-zvizdi'};}
        if(s.pravilo)return{v:'dobro',tekst:z,posle:'Маша пита шта радим. Чекај торту.'};
        s.zna='rekao';return{v:'iskreno',tekst:z,posle:'Маша пита шта радим. Кријем поклон.',foto:'ta-iskreno'};
      }
    },
    naKraju(s){
      if(s.masa==='nema'){s.kraj='niko';return{karta:'torta',v:'niko',tekst:'Торта је ту. Машу нико није звао.',foto:'ta-niko'};}
      if(s.zna||s.torta)return null;
      s.kraj=s.zam?'dobro':'neumotan';return{karta:'torta',v:s.kraj,tekst:'Стигла је торта. Сад дајем поклон.',foto:s.zam?null:'ta-neumotan'};
    },
    uspeh:s=>s.kraj==='dobro',
    vidi(s){
      if(s.kraj==='niko')return'Торта чека, а Маша није дошла.';
      if(s.kraj==='neumotan')return'Тајна је сачувана, а поклон није умотан.';
      return s.zna==='rekao'?'Маша зна за поклон. Рекао јој је робот.':s.zna==='videla'?(s.zam?'Маша је видела машну пре торте.':'Маша је видела поклон пре торте.'):s.zna==='masna'?'Маша је видела умотан орман.':s.zna==='sumnja'?'Маша већ отвара орман, да види шта није ту.':'Маша не зна за поклон, али сад зна за торту.';
    },
    savet:'Робот уме да чува тајну ако му кажеш шта да ради, а не шта да не каже.'
  };

  /* ---------- Папагај ---------- */
  // „Понављај за мном” понавља све, и наредбе. Правило за крај мора да дође пре понављања.
  const pesma='Еци, пеци, пец.';
  const papagaj={
    id:'papagaj',ime:'Папагај',mesta:5,
    zadatak:'Робот понови песмицу за Машом, престане и поклони се.',
    karte:[
      {id:'ponavljaj',tekst:'Понављај за Машом'},{id:'pesma',tekst:'„Еци, пеци, пец”'},{id:'dosta',tekst:'„Доста!”'},
      {id:'pokloni',tekst:'„Поклони се”'},{id:'tiho',tekst:'„Сад тихо”'},{id:'pravilo',tekst:'На „Доста” престани'}],
    pocetak:[null,null,null,null,null],
    svet:()=>({jeka:false,pravilo:false,stao:false,tiho:false,pesma:null,poklon:false,kip:false,kraj:null}),
    korak:{
      pravilo(s){
        if(s.kip)return papagaj.stoji();if(s.jeka)return{v:'jeka',rec:'На „Доста” престани.',tekst:'На „Доста” престани.',foto:'pa-pravilo'};
        s.pravilo=true;return{v:'pravilo',tekst:'Важи. На „Доста” престајем.'};
      },
      ponavljaj(s){if(s.kip)return papagaj.stoji();s.jeka=true;return{v:'ukljuci',tekst:s.tiho?'Понављам. Шапатом.':'Понављам све што чујем.'};},
      pesma(s){
        if(s.kip)return papagaj.stoji();
        if(s.jeka){s.pesma=s.tiho?'tiho':'glasno';return s.tiho?{v:'sapat',rec:pesma,tekst:'еци, пеци, пец.',foto:'pa-sapat'}:{v:'pesma',rec:pesma,tekst:pesma};}
        s.pesma=s.pesma||'zec';return{v:'zec',rec:pesma,tekst:'Ја сам мали зец.',foto:'pa-zec'};
      },
      dosta(s){
        if(s.jeka&&s.pravilo){s.jeka=false;s.stao=true;return{v:'stao',rec:'Доста!',tekst:'Доста је. Престајем.'};}
        if(s.jeka)return{v:'dosta',rec:'Доста!',tekst:'Доста!',foto:'pa-dosta'};
        s.kip=true;return{v:'kip',rec:'Доста!',tekst:'Доста. Престајем са свиме.',foto:'pa-kip'};
      },
      pokloni(s){
        if(s.kip)return papagaj.stoji();if(s.jeka)return{v:'masa',rec:'Поклони се.',tekst:'Поклони се.',posle:'Маша се поклонила.',foto:'pa-masa'};
        if(s.pesma){s.poklon=true;return{v:'obicno',rec:'Поклони се.',tekst:'Клањам се.'};}
        return{v:'rano',rec:'Поклони се.',tekst:'Клањам се. Још ништа нисам извео.',foto:'pa-rano'};
      },
      tiho(s){
        if(s.kip)return papagaj.stoji();if(s.jeka)return{v:'glasno',rec:'Сад тихо.',tekst:'САД ТИХО!',foto:'pa-tiho'};
        s.tiho=true;return{v:'tiho',rec:'Сад тихо.',tekst:'Шапућем.'};
      }
    },
    stoji:()=>({v:'golub',tekst:'Речено је доста. Стојим.',foto:'pa-golub'}),
    naKraju(s){
      if(!s.jeka)return null;
      if(s.pesma){s.kraj='noc';return{karta:'noc',v:'noc',rec:'Лаку ноћ.',tekst:'Лаку ноћ. Лаку ноћ. Лаку ноћ.',foto:'pa-noc'};}
      s.kraj='mjau';return{karta:'mjau',v:'mjau',rec:'Мјау.',tekst:'Мјау.',foto:'pa-mjau'};
    },
    uspeh:s=>s.pesma==='glasno'&&s.stao&&s.poklon,
    vidi(s){
      if(s.kraj==='noc')return'Песмица је готова, а робот и даље понавља.';if(s.kraj==='mjau')return'Робот сад понавља за мачком.';
      if(s.kip)return'Робот стоји као кип.';if(s.pesma==='tiho')return'Песмицу нико није чуо.';if(s.pesma==='zec')return'Робот није поновио песмицу. Послушао ју је.';
      if(s.pesma)return'Песмица је била лепа, а поклона нема.';if(s.stao)return'Робот је престао пре него што је почела песмица.';return'Маша још чека песмицу.';
    },
    savet:'Робот мора да зна кад да престане пре него што почне да понавља.'
  };

  Object.assign(RS.nivoi,{tajna,papagaj});
  RS.FOTO.tajna=[['ta-nesmem','Не смем да кажем'],['ta-uormanu','Чува тајну'],['ta-gola','Изненађење, рано'],['ta-masna','За кога је машна?'],['ta-iskreno','Искрен одговор'],['ta-zvizdi','Врло нормално'],['ta-nista','Ништа не држим'],['ta-orman','Умотан орман'],
    ['ta-gleda','Крије, а она гледа'],['ta-prst','Помаже око машне'],['ta-kojutortu','Коју торту?'],['ta-glasno','Машо!'],['ta-niko','Торта без Маше'],['ta-neumotan','Тајна без папира']];
  RS.FOTO.papagaj=[['pa-pravilo','Поновио и правило'],['pa-dosta','Доста! Доста!'],['pa-masa','Поклонила се Маша'],['pa-tiho','САД ТИХО!'],['pa-sapat','Неко шапуће?'],['pa-zec','Мали зец'],['pa-kip','Кип'],['pa-golub','Кип и голуб'],['pa-rano','Поклон на почетку'],['pa-mjau','Мјау'],['pa-noc','Лаку ноћ, лаку ноћ']];
  if(typeof module!=='undefined')module.exports=RS;
})();

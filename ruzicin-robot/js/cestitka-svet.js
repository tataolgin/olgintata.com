// Честитка: робот чује целу реченицу после „Напиши”. Дете може да обележи које речи су натпис; ако не обележи, робот пише све што чује и ради све што уме.
// Разуме ћирилицу, латиницу и ошишану латиницу. Само правила, без цртања.
(()=>{
  const RS=typeof RobotSvet!=='undefined'?RobotSvet:require('./robot-svet.js');
  const CL={а:'a',б:'b',в:'v',г:'g',д:'d',ђ:'dj',е:'e',ж:'z',з:'z',и:'i',ј:'j',к:'k',л:'l',љ:'lj',м:'m',н:'n',њ:'nj',о:'o',п:'p',р:'r',с:'s',т:'t',ћ:'c',у:'u',ф:'f',х:'h',ц:'c',ч:'c',џ:'dz',ш:'s'};
  const uprosti=r=>r.toLowerCase().replace(/[а-џ]/g,c=>CL[c]||c).replace(/đ/g,'dj').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]/g,'');
  // Шта робот уме да нацрта: почетак речи (без падежа).
  const CRTEZI=[['torta','tort|kolac|kolace'],['srce','src'],['cvet','cvet|cvjet|cvec|ruza|ruzu|ruze|lala|lalu|lale'],['balon','balon'],['macka','mack|macak|macor|maca$|macu$|mace$'],['pas','pas$|ps[aeiu]|kuc[aeiu]$|kucenc|kucic[aeu]$'],['sunce','sunc'],['kuca','kuc'],['zvezda','zvezd|zvijezd'],
    ['lopta','lopt'],['duga','dug[aeu]'],['riba','rib'],['cudoviste','cudovi'],['zmaj','zmaj'],['robot','robot'],['masa','mas[aeiu]$'],['drvo','drv|jelk'],['leptir','leptir'],['auto','aut|kola$|kolima$'],['poklon','poklon'],['patika','patik|cipel'],['kruna','krun'],['jabuka','jabuk'],
    ['sladoled','sladoled'],['mesec','mesec|mjesec'],['brod','brod|camac|camc'],['raketa','raket'],['sveca','svec'],['zec','zec|zek'],['devojcica','devojcic|curic|sestr|mam[aeiou]|bak[aeiou]$|baba|babu|princez'],['decak','decak|brat|tat[aeiou]|dek[aeiou]$|dec[aeu]$']].map(([k,r])=>[k,new RegExp('^('+r+')')]);
  const BOJE=[['crvena','crven'],['plava','plav'],['zelena','zelen'],['zuta','zut'],['narandzasta','narandz|narandj|oranz'],['ljubicasta','ljubic'],['roze','roz[aeou]|pink|ruzicast'],['braon','braon|smedj'],['crna','crn'],['siva','siv'],['zlatna','zlatn'],['bela','bel[aeiou]|bijel'],['sarena','saren']].map(([k,r])=>[k,new RegExp('^('+r+')')]);
  const BROJ={jedan:1,jednu:1,jedno:1,jedna:1,dva:2,dve:2,dvije:2,tri:3,cetiri:4,pet:5,sest:6,sedam:7,osam:8,devet:9,deset:10,dvadeset:20,trideset:30,pedeset:50,sto:100,hiljadu:1000,hiljada:1000,milion:1e6,milijardu:1e9};
  const broj=r=>BROJ[r]!=null?BROJ[r]:/^\d{1,9}$/.test(r)?+r:null;
  const prazna=new Set(['i','a','pa','onda','na','u','sa','s','za','da','to','te','od','uz','pored','kraj','ispod','iznad','ispred','iza','pre','posle','jos','sve','slova','slovima','bojom','boje','bojama','boju','natpis','listu','list','papiru','papir','cestitku','cestitki','dole','gore','sredini','napisi','lepu','lep','lepi','lijepu','malo','nju','njega','njih','je','ili','samo','neka','su','budu']);
  const nadji=(t,r)=>{const x=t.find(([,q])=>q.test(r));return x&&x[0];};

  // Да ли придев описује слова: „великим словима”, „великим шареним словима”, „слова нека буду велика”.
  const PRIDEV=r=>/^(velik|krupn|mal[aieou]|ogromn|dzinovsk|najvec|gigant|sitn|sicusn|najmanj|majusn)/.test(r)||!!nadji(BOJE,r);
  function oSlovima(u,k,iza){let j=k+1;while(j<u.length&&(PRIDEV(u[j])||u[j]==='i'))j++;if(/^slov/.test(u[j]||''))return true;if(!iza)return false;
    j=k-1;while(j>=0&&(PRIDEV(u[j])||/^(su|budu|neka|da|i)$/.test(u[j])))j--;return /^slov/.test(u[j]||'');}

  function razumi(reci,naslov){ // reci: [{r, i}], naslov: да ли су ово само наредбе (натпис је обележен)
    const o={slova:null,boja:null,naopako:false,unazad:false,puta:1,lepo:false,zid:false,brzo:false,polako:false,molim:false},crt=[],nep=[],nar=[];
    let crta=null,vel=1,bo=null,br=null;const u=reci.map(x=>uprosti(x.r));
    const isprazni=()=>{vel=1;bo=null;br=null;};
    for(let k=0;k<u.length;k++){
      const r=u[k],s=u[k+1]||'',i=reci[k].i,slova=oSlovima(u,k,!crta),boja=/^boj/.test(s);let j=true;
      if(!r){continue;}
      if(/^nacrta|^crtaj/.test(r)){if(crta)crta.kraj();crta={i,ima:false,kraj(){if(!this.ima)crt.push({sta:'nesto',broj:1,vel:1,boja:null,reci:[this.i]});}};isprazni();}
      else if(slova&&/^(velik|krupn)/.test(r)){o.slova='velika';if(/^slov/.test(s)){nar.push(k+1);k++;}}else if(slova&&/^mal/.test(r)){o.slova='mala';if(/^slov/.test(s)){nar.push(k+1);k++;}}
      else if(slova&&/^(ogromn|dzinovsk|najvec|gigant)/.test(r)){o.slova='ogromna';if(/^slov/.test(s)){nar.push(k+1);k++;}}else if(slova&&/^(sitn|sicusn|najmanj|majusn)/.test(r)){o.slova='sitna';if(/^slov/.test(s)){nar.push(k+1);k++;}}
      else if((slova||boja||!crta)&&nadji(BOJE,r)){o.boja=nadji(BOJE,r);if(boja||/^slov/.test(s)){nar.push(k+1);k++;}}
      else if(broj(r)!=null&&/^put[a]?$/.test(s)){o.puta=broj(r);nar.push(k+1);k++;}
      else if(/^(naopac|naopak|naglav)/.test(r))o.naopako=true;else if(/^(unazad|unatrag|obrnut|otpozadi)/.test(r))o.unazad=true;
      else if(/^(lepo|lijepo|lepse|ljepse|najlepse|ukrasen|svecano)$/.test(r))o.lepo=true;else if(/^zid/.test(r))o.zid=true;else if(/^(brzo|brze|najbrze)$/.test(r))o.brzo=true;else if(/^(polako|sporo)$/.test(r))o.polako=true;
      else if(/^(molim|hvala)$/.test(r))o.molim=true;
      else if(crta){ // кућа и куца се у ошишаној латиници пишу исто; ту робот црта кућу
        if(broj(r)!=null)br=broj(r);else if(/^velik/.test(r))vel=1.45;else if(/^(ogrom|dzinovsk|najvec|gigant)/.test(r))vel=4;else if(/^(mal|sitn|najmanj)/.test(r)&&r!=='malo')vel=.6;else if(nadji(BOJE,r))bo=nadji(BOJE,r);
        else if(/^(nesto|bilo|ista)$/.test(r)){crta.ima=true;crt.push({sta:'nesto',broj:br||1,vel,boja:bo,reci:[crta.i,i]});isprazni();}
        else if(prazna.has(r))j=false;
        else{const sir=reci[k].r.toLowerCase(),n=/^kuc/.test(r)?(/ц|^kuca?n/.test(sir)?'pas':'kuca'):nadji(CRTEZI,r);crta.ima=true;crt.push({sta:n||'kutija',rec:reci[k].r.replace(/[^\p{L}\p{N}]/gu,''),broj:br||1,vel,boja:bo,reci:[crta.i,i]});isprazni();}
      }
      else if(prazna.has(r))j=false;
      else{j=false;if(naslov)nep.push({r:reci[k].r,i});}
      if(j)nar.push(k);
    }
    if(crta)crta.kraj();
    return{o,crt,nep,naredbi:[...new Set(nar)].map(k=>reci[k].i)};
  }
  const IMEB={bela:'Бело',crvena:'Црвено',plava:'Плаво',zelena:'Зелено',zuta:'Жуто',narandzasta:'Наранџасто',ljubicasta:'Љубичасто',roze:'Розе',braon:'Браон',crna:'Црно',siva:'Сиво',zlatna:'Златно',sarena:'Шарено'};
  const IMEC={torta:'торту',srce:'срце',cvet:'цвет',balon:'балон',macka:'мачку',pas:'пса',sunce:'сунце',kuca:'кућу',zvezda:'звезду',lopta:'лопту',duga:'дугу',riba:'рибу',cudoviste:'чудовиште',zmaj:'змаја',robot:'робота. То сам ја',masa:'Машу',drvo:'дрво',leptir:'лептира',auto:'ауто',poklon:'поклон',patika:'патику',kruna:'круну',jabuka:'јабуку',sladoled:'сладолед',mesec:'месец',brod:'брод',raketa:'ракету',sveca:'свећу',zec:'зеца',devojcica:'девојчицу',decak:'дечака'};

  const cestitka={
    id:'cestitka',ime:'Честитка',NAJVISE:90,
    zadatak:'Смисли натпис. Нека буде великим словима и са једним цртежом.',
    pocetak:'срећан рођендан великим словима',
    karte:['и нацртај торту','шареним словима','лепо','наопачке','три пута','и нацртај велико срце','огромним словима','уназад','на зиду','драга бако','и нацртај нешто','белом бојом','ситним словима','и нацртај сто балона','молим те','сутра нема школе','брзо','и нацртај огромног змаја','волим те','и нацртај жирафу'],
    reci:t=>t.trim().split(/\s+/).filter(Boolean),
    // reci: низ речи; natpis: скуп редних бројева речи које су натпис (празан: није обележено)
    pusti(reci,natpis=[]){
      const ozn=natpis.length>0,sve=reci.map((r,i)=>({r,i})),koraci=[];
      const R=razumi(ozn?sve.filter(x=>!natpis.includes(x.i)):sve,ozn),{o,crt,nep,naredbi}=R;
      const t=(ozn?natpis.slice().sort((a,b)=>a-b).map(i=>reci[i]):reci).join(' ');
      const s={natpis:null,crtezi:[],o,oznaceno:ozn,naredbi:naredbi.length};
      const snimi=k=>koraci.push(Object.assign({stanje:JSON.parse(JSON.stringify(s)),reci:[]},k));
      if(!reci.length)return{koraci,stanje:s,uspeh:false,vidi:'Ништа не пише, па је и честитка празна.',fotke:['nista']};
      s.natpis={t,slova:o.slova||'obicna',boja:o.boja,naopako:o.naopako,unazad:o.unazad,puta:o.puta,lepo:o.lepo,zid:o.zid,brzo:o.brzo,polako:o.polako};
      const pisem=ozn?'Пишем натпис.':naredbi.length?'Не знам докле иде натпис. Пишем све што чујем.':'Пишем.';
      snimi({v:'pisi',tekst:pisem,reci:ozn?natpis:reci.map((_,i)=>i),foto:!ozn&&naredbi.length?'ce-sve':null});
      const gle=(tekst,foto)=>snimi({v:'gle',tekst,foto});
      if(o.slova==='ogromna')gle('Огромна слова. Лист је мали.','ce-ogromna');if(o.slova==='sitna')gle('Ситна слова. Ту су, само прићи.','ce-sitna');
      if(o.boja==='bela')gle('Бело на белом. Мени се свиђа.','ce-bela');else if(o.boja)gle(IMEB[o.boja]+', како пише.',null);
      if(o.naopako)gle('Наопачке. Сад сви стоје на глави.','ce-naopako');if(o.unazad)gle('Уназад. Чита се од краја.','ce-unazad');
      if(o.puta>1)gle(o.puta>3?'Толико пута. Рука ми се дими.':'Више пута исто. Тако пише.','ce-puta');if(o.lepo)gle('Лепо. Стављам машне.','ce-lepo');
      if(o.zid)gle('На зиду. Лист остаје чист.','ce-zid');if(o.brzo)gle('Брзо. Не могу ни ја да прочитам.','ce-brzo');if(o.polako)gle('По-ла-ко.',null);
      if(o.molim)gle('Хвала на лепим речима.','ce-molim');
      crt.forEach(c=>{
        s.crtezi.push(c);const sta=c.sta,b=c.broj;
        const osn=sta==='nesto'?'Цртам нешто. Не пише шта.':sta==='kutija'?`Не знам шта је „${c.rec}”. Цртам кутију, а то је унутра.`:b===0?'Цртам нула комада. Готово.':b>1?`Цртам. Комада: ${b>999?'превише':b}.`:`Цртам ${IMEC[sta]}.`;
        snimi({v:'crtaj',c:s.crtezi.length-1,tekst:osn,reci:c.reci,foto:sta==='nesto'?'ce-nesto':sta==='kutija'?'ce-kutija':b>12?'ce-mnogo':c.vel>3?'ce-preko':null});
      });
      if(nep.length)snimi({v:'gle',tekst:`„${nep.slice(0,3).map(x=>x.r).join(' ')}” није натпис, а не знам шта је. Прескачем.`,reci:nep.map(x=>x.i),foto:null});
      const uspeh=this.uspeh(s);
      return{koraci,stanje:s,uspeh,vidi:uspeh?'':this.vidi(s),fotke:koraci.map(k=>k.foto).filter(Boolean)};
    },
    dobriCrtezi:s=>s.crtezi.filter(c=>c.sta!=='nesto'&&c.sta!=='kutija'&&c.broj>0),
    uspeh(s){const n=s.natpis;return!!n&&(s.oznaceno||!s.naredbi)&&n.slova==='velika'&&n.boja!=='bela'&&!n.naopako&&!n.unazad&&!n.zid&&!n.brzo&&n.puta<=3&&n.puta>0&&this.dobriCrtezi(s).length>0&&!s.crtezi.some(c=>c.vel>3);},
    vidi(s){
      const n=s.natpis;
      if(!s.oznaceno&&s.naredbi)return'На честитки пише и оно што је била наредба. <b>Додирни речи које су натпис.</b>';
      if(n.zid)return'Натпис је на зиду, а честитка је празна.';if(n.boja==='bela')return'Натпис је ту, само се не види.';if(n.slova==='ogromna')return'Натпис не стаје на честитку.';if(n.slova==='sitna')return'Натпис може да прочита само мрав.';
      if(n.naopako)return'Натпис стоји наопачке.';if(n.unazad)return'Натпис се чита од краја.';if(n.brzo)return'Натпис нико не може да прочита.';if(n.puta<1)return'Нула пута значи да натписа нема.';if(n.puta>3)return'Од натписа се не види честитка.';
      if(s.crtezi.some(c=>c.vel>3))return'Цртеж је прекрио натпис.';
      const mala=n.slova!=='velika',nema=!this.dobriCrtezi(s).length;
      return mala&&nema?'Натпис је ту. Нису сва слова велика, а нема ни цртежа.':mala?'Слова нису велика. То роботу нико није рекао.':s.crtezi.length?'Натпис је ту, а на цртежу је нешто што нико не препознаје.':'Натпис је ту, а цртежа нема.';
    }
  };
  RS.nivoi.cestitka=cestitka;
  RS.FOTO.cestitka=[['ce-sve','Написао је све'],['ce-bela','Бело на белом'],['ce-ogromna','Не стаје'],['ce-sitna','Где пише?'],['ce-naopako','На глави'],['ce-unazad','Од краја'],['ce-puta','Исто, исто, исто'],['ce-lepo','Лепо, са машнама'],['ce-zid','На зиду'],['ce-brzo','Брз рукопис'],['ce-molim','Молим, молим'],['ce-nesto','Нацртано нешто'],['ce-kutija','Унутра је'],['ce-mnogo','Мало превише'],['ce-preko','Преко свега']];
  if(typeof module!=='undefined')module.exports=RS;
})();

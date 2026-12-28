// Свет робота, нови нивои: Лимунада, Лопта, Излет, Жмурке, Заливање, Спремање собе. Само правила, без цртања.
// Исти договор као у robot-svet.js: свака картица гледа стање света, па га мења; ниједан исход није написан за цело упутство.
(()=>{
  const RS=typeof RobotSvet!=='undefined'?RobotSvet:require('./robot-svet.js');
  const veliko=t=>t[0].toUpperCase()+t.slice(1);
  const nabroj=n=>n.length>1?n.slice(0,-1).join(', ')+' и '+n[n.length-1]:n[0]||'';

  /* ---------- Лимунада ---------- */
  // Чаша је корак који се подразумева: робот сипа и кад чаше нема.
  const limunada={
    id:'limunada',ime:'Лимунада',mesta:5,
    zadatak:'Маша добија чашу лимунаде.',
    karte:[
      {id:'voda',tekst:'Сипај воду'},{id:'limun',tekst:'Исцеди лимун'},{id:'casa',tekst:'Узми чашу'},
      {id:'secer',tekst:'Додај шећер'},{id:'kasicica',tekst:'Додај кашичицу шећера'},{id:'daj',tekst:'Дај Маши'}],
    pocetak:[null,null,null,null,null],
    // casa: где је чаша (null = на полици, sto, masa); u: шта је у чаши; sto: шта је на столу
    svet:()=>({casa:null,u:[],sto:[],oko:false,sneg:false,ruka:false}),
    korak:{
      casa(s){s.casa='sto';return{v:'obicno',tekst:s.sto.length?'Узимам чашу. Сад је ту.':'Узимам чашу.'};},
      limun(s){
        if(!s.casa){s.sto.push('limun');s.oko=true;return{v:'oko',tekst:'Не пише у шта. Цедим лимун.',posle:'У своје око.',foto:'li-oko'};}
        s.u.push('limun');return s.casa==='masa'?{v:'masa',tekst:'Чаша је код Маше. Цедим издалека.',foto:'li-izdaleka'}:{v:'casa',tekst:'Цедим лимун у чашу.'};
      },
      voda(s){
        if(!s.casa){s.sto.push('voda');return{v:'sto',tekst:'Не пише у шта. Сипам воду.',foto:'li-poplava'};}
        const pun=s.u.includes('secer');s.u.push('voda');
        if(s.casa==='masa')return{v:'masa',tekst:'Чаша је код Маше. Сипам издалека.',foto:'li-izdaleka'};
        return pun?{v:'preko',tekst:'Чаша је пуна шећера. Сипам преко.',foto:'li-preko'}:{v:'casa',tekst:'Сипам воду у чашу.'};
      },
      secer(s){
        if(!s.casa){s.sto.push('secer');return{v:'sto',tekst:'Не пише колико. Додајем шећер. Цео.',foto:'li-planina'};}
        s.u.push('secer');
        if(s.casa==='masa'){s.sneg=true;return{v:'masa',tekst:'Чаша је код Маше. Додајем шећер. Цео.',foto:'li-sneg'};}
        return{v:'casa',tekst:'Не пише колико. Додајем шећер. Цео.',foto:'li-brdo'};
      },
      kasicica(s){
        if(!s.casa){s.sto.push('kasicica');return{v:'sto',tekst:'Додајем кашичицу шећера. На сто.',foto:'li-mravi'};}
        s.u.push('kasicica');return{v:s.casa==='masa'?'masa':'casa',tekst:s.casa==='masa'?'Чаша је код Маше. Додајем кашичицу шећера.':'Додајем кашичицу шећера.'};
      },
      daj(s){
        if(!s.casa){s.ruka=true;return{v:'ruka',tekst:'Дајем Маши. Не пише шта. Дајем руку.',foto:'li-ruka'};}
        s.casa='masa';const i=x=>s.u.includes(x),sl=i('secer')||i('kasicica');
        const foto=!s.u.length?'li-prazna':i('limun')&&!sl?'li-kiselo':i('secer')?null:!i('limun')?(sl?'li-slatko':'li-voda'):!i('voda')?'li-gutljaj':null;
        return{v:'casa',tekst:'Дајем Маши.',foto};
      }
    },
    uspeh:s=>s.casa==='masa'&&['limun','voda','kasicica'].every(x=>s.u.includes(x))&&!s.u.includes('secer'),
    vidi(s){
      if(s.casa!=='masa')return s.casa?'Чаша је код робота. Маша још чека.':s.sto.length?'На столу има свега, а чаше нема.':s.ruka?'Маша и робот су се руковали.':'Маша још чека.';
      if(!s.u.length)return'Маша има празну чашу.';
      const im={limun:'лимун',voda:'вода',secer:'врећа шећера',kasicica:'кашичица шећера'};
      return'У Машиној чаши је '+nabroj([...new Set(s.u)].map(x=>im[x]))+'.';
    }
  };

  /* ---------- Лопта ---------- */
  // Двориште је мрежа 6 × 4. Робот зна само напред и окрет, а „напред” без броја нема крај.
  const SM=[[1,0],[0,1],[-1,0],[0,-1]];
  const lopta={
    id:'lopta',ime:'Лопта',mesta:5,visekratne:true,sirina:6,dubina:4,
    zadatak:'Робот дође до лопте и подигне је.',
    karte:[
      {id:'jedan',tekst:'Напред један корак'},{id:'tri',tekst:'Напред три корака'},{id:'napred',tekst:'Напред'},
      {id:'levo',tekst:'Окрени се лево'},{id:'desno',tekst:'Окрени се десно'},{id:'lopta',tekst:'Подигни лопту'}],
    pocetak:[null,null,null,null,null],
    stvari:{'1,1':'ves','2,2':'bara','4,1':'zbun','1,3':'patuljak','3,0':'drvo'},
    lopte:[[3,2],[3,1],[4,3],[5,2]],koja:0,
    svet(){return{x:0,y:2,s:0,lopta:this.lopte[this.koja%this.lopte.length].slice(),ima:null,kosulja:false,grana:false,bilo:false,okreti:''};},
    unutra(x,y){return x>=0&&y>=0&&x<this.sirina&&y<this.dubina;},
    // Иде n корака (n=null: док не изађе са слике) и бележи шта се на ком пољу догодило.
    hodaj(s,n){
      const[dx,dy]=SM[s.s],put=[],bio=this.unutra(s.x,s.y);let foto=null,ostalo=n==null?(bio?99:14):n,usao=false;s.okreti='';
      const daj=f=>{foto=foto||f;};
      while(ostalo-->0){
        const x=s.x+dx,y=s.y+dy,sta=this.unutra(x,y)?this.stvari[x+','+y]:null;
        if(sta==='drvo'){put.push({x:s.x,y:s.y,sta:'drvo',tx:x,ty:y});daj('lo-drvo');break;}
        const pre=this.unutra(s.x,s.y);s.x=x;s.y=y;const u=this.unutra(x,y),k={x,y,sta:sta||null};
        if(u&&!pre){usao=true;k.usao=true;}
        if(u&&s.lopta&&s.lopta[0]===x&&s.lopta[1]===y&&(ostalo>0)){
          const nx=x+dx,ny=y+dy;if(this.unutra(nx,ny)&&this.stvari[nx+','+ny]!=='drvo'){s.lopta=[nx,ny];k.sut=[nx,ny];daj('lo-sut');}}
        if(sta==='ves'){s.kosulja=true;daj('lo-kosulja');}if(sta==='bara')daj('lo-bara');if(sta==='zbun'){s.grana=true;daj('lo-zbun');}
        put.push(k);
        if(!u&&pre){s.bilo=true;if(n==null)break;}
        if(!u&&!pre&&n==null&&put.length>5&&!usao)break;
      }
      const van=!this.unutra(s.x,s.y);
      return{put,van,usao,foto:usao&&!van?'lo-povratak':van&&bio&&!foto?'lo-van':foto,vanFoto:van&&bio};
    },
    korak:{
      jedan(s){const r=lopta.hodaj(s,1);return{v:'hod',put:r.put,tekst:'Напред. Један корак.',foto:r.foto,posle:r.van?'Није писало да станем код ограде.':null};},
      tri(s){const r=lopta.hodaj(s,3);return{v:'hod',put:r.put,tekst:'Напред. Три корака.',foto:r.foto,posle:r.vanFoto?'Ограда није писала.':null};},
      napred(s){const r=lopta.hodaj(s,null);return{v:'hod',put:r.put,tekst:'Напред. Не пише докле.',foto:r.foto,posle:r.vanFoto?'Нисам више на слици.':null};},
      levo(s){return lopta.okret(s,3,'Л','Окрећем се лево.');},
      desno(s){return lopta.okret(s,1,'Д','Окрећем се десно.');},
      lopta(s){
        s.okreti='';const u=lopta.unutra(s.x,s.y);
        if(!u){s.ima='kokoska';return{v:'van',tekst:'Нисам на слици. Подижем шта има.',foto:'lo-kokoska'};}
        if(s.lopta&&s.lopta[0]===s.x&&s.lopta[1]===s.y){s.lopta=null;s.ima='lopta';return{v:'lopta',tekst:'Подижем лопту.'};}
        const sta=lopta.stvari[s.x+','+s.y];
        const d={ves:['carapa','Овде нема лопте. Подижем чарапу.','lo-carapa'],bara:['zaba','Овде нема лопте. Подижем жабу.','lo-zaba'],zbun:['jez','Овде нема лопте. Подижем јежа.','lo-jez'],
          patuljak:['patuljak','Овде нема лопте. Подижем патуљка.','lo-patuljak']}[sta]||['vazduh','Овде нема лопте. Подижем ваздух.','lo-vazduh'];
        if(s.ima!=='lopta')s.ima=d[0];return{v:d[0],tekst:d[1],foto:d[2]};
      }
    },
    okret(s,d,zn,tekst){
      s.s=(s.s+d)%4;s.okreti+=zn;const u=this.unutra(s.x,s.y),z=s.okreti.slice(-4);
      if(!u)return{v:'okret',tekst:tekst+' Негде.'};
      return{v:'okret',tekst,foto:z==='ЛЛЛЛ'||z==='ДДДД'?'lo-vrteska':z==='ЛДЛД'||z==='ДЛДЛ'?'lo-ples':null};
    },
    uspeh:s=>s.ima==='lopta'&&lopta.unutra(s.x,s.y),
    vidi(s){
      const im={lopta:'лопту',kokoska:'кокошку',carapa:'чарапу',zaba:'жабу',jez:'јежа',patuljak:'патуљка',vazduh:'ваздух'};
      if(!lopta.unutra(s.x,s.y))return s.ima==='lopta'?'Робот је отишао са слике, са лоптом.':'Робот је отишао са слике. Лопта је остала.';
      if(s.ima)return'Робот држи '+im[s.ima]+'. Лопта је и даље у трави.';
      return s.lopta&&s.lopta[0]===s.x&&s.lopta[1]===s.y?'Робот стоји код лопте.':'Лопта је и даље у трави.';
    }
  };

  /* ---------- Жмурке ---------- */
  const zmurke={
    id:'zmurke',ime:'Жмурке',mesta:5,
    zadatak:'Робот жмури, изброји, па нађе Машу и каже „Пу за Машу”.',
    karte:[
      {id:'trazi',tekst:'Тражи Машу'},{id:'deset',tekst:'Кажи десет'},{id:'zazmuri',tekst:'Зажмури'},
      {id:'pu',tekst:'Кажи „Пу за Машу”'},{id:'broji',tekst:'Броји до десет'},{id:'otvori',tekst:'Отвори очи'}],
    pocetak:[null,null,null,null,null],
    // masa: tu (стоји крај робота), pola (кренула да се крије), skrivena, nadjena
    svet:()=>({oci:true,masa:'tu',video:false,posteno:false,uhvatio:null,pu:false,spava:false}),
    korak:{
      zazmuri(s){s.oci=false;return{v:'obicno',tekst:'Жмурим.'};},
      broji(s){
        s.masa='skrivena';s.pu=false;s.uhvatio=null;s.video=s.oci;s.posteno=!s.oci;
        return s.oci?{v:'viri',tekst:'Један, два, три. Очи су ми отворене.',posle:'Десет. Видео сам све.',foto:'zm-viri'}:{v:'obicno',tekst:'Један, два, три, четири, пет...',posle:'Девет, десет.'};
      },
      deset(s){if(s.masa==='tu'){s.masa='pola';return{v:'pola',tekst:'Десет.',foto:'zm-deset'};}return{v:'obicno',tekst:'Десет.'};},
      otvori(s){if(s.oci)return{v:'jos',tekst:'Очи су већ отворене. Отварам још.',foto:'zm-buljenje'};s.oci=true;return{v:'obicno',tekst:'Отварам очи.'};},
      trazi(s){
        if(!s.oci){s.uhvatio='ves';return{v:'ves',tekst:'Тражим Машу. Жмурим.',posle:'Нашао сам нешто мекано.',foto:'zm-ves'};}
        const m=s.masa;s.masa='nadjena';s.uhvatio=null;
        if(m==='tu'){s.posteno=false;return{v:'tu',tekst:'Тражим Машу. Ено је.',foto:'zm-tu'};}
        if(m==='pola'){s.posteno=false;return{v:'pola',tekst:'Тражим Машу. Није стигла да се сакрије.',foto:'zm-pola'};}
        return s.video?{v:'zna',tekst:'Тражим Машу. Знам где је.'}:{v:'trazi',tekst:'Тражим Машу.',posle:'Ту је!'};
      },
      pu(s){
        if(s.uhvatio)return{v:'ves',tekst:'Пу за Машу!',foto:'zm-puves'};
        if(s.masa==='nadjena'){s.pu=true;return{v:'dobro',tekst:'Пу за Машу!'};}
        if(s.masa==='skrivena')return{v:'niko',tekst:'Пу за Машу!',foto:'zm-niko'};
        return{v:'vec',tekst:'Пу за Машу!',foto:'zm-vec'};
      }
    },
    naKraju(s){if(!s.oci){s.spava=true;return{karta:'spava',v:'spava',tekst:'Не пише да отворим очи.',foto:'zm-spava'};}return null;},
    uspeh:s=>s.oci&&s.posteno&&s.masa==='nadjena'&&s.pu,
    vidi(s){
      if(s.spava)return s.masa==='skrivena'?'Маша чека иза дрвета, а робот је заспао.':s.uhvatio?'Робот је заспао са чаршавом.':'Робот је заспао.';
      if(s.uhvatio)return'Робот је ухватио чаршав. Маша се смеје иза дрвета.';
      if(s.masa==='skrivena')return'Маша још чека иза дрвета.';
      if(s.masa==='nadjena')return!s.posteno?(s.video?'Робот је све време гледао где иде Маша.':'Маша није ни стигла да се сакрије.'):'Маша је нађена, а „Пу за Машу” није речено.';
      return'Маша стоји ту и чека.';
    }
  };

  /* ---------- Заливање ---------- */
  // Понављање ради све што пише изнад њега. Без броја нема краја.
  const zalivanje={
    id:'zalivanje',ime:'Заливање',mesta:5,PUNA:3,
    zadatak:'Три саксије, свака заливена једном.',
    karte:[
      {id:'zalij',tekst:'Залиј цвет'},{id:'zalivaj',tekst:'Заливај'},{id:'napuni',tekst:'Напуни канту'},
      {id:'ponovi',tekst:'Понови све'},{id:'ponovi2',tekst:'Понови све још два пута'},{id:'dalje',tekst:'Иди до следећег'}],
    pocetak:[null,null,null,null,null],
    // gde: 0, 1, 2 су саксије, 3 је Маша, 4 је мачка, 5 је ван слике
    svet:()=>({voda:0,gde:0,cv:[0,0,0],plovi:[false,false,false],masa:0,macka:0,noc:false}),
    korak:{
      napuni(s){if(s.voda>=3)return{v:'preko',tekst:'Канта је пуна. Пуним је и даље.',foto:'za-preliva'};s.voda=3;return{v:'obicno',tekst:'Пуним канту.'};},
      zalij(s){
        const g=s.gde;if(!s.voda)return{v:'prazno',tekst:'Канта је празна. Заливам ваздухом.',foto:'za-prazna'};
        s.voda--;
        if(g<3){if(s.plovi[g])return{v:'nema',tekst:'Саксија је отпловила. Заливам под.'};s.cv[g]++;return s.cv[g]===1?{v:'obicno',tekst:'Заливам цвет.'}:{v:'opet',tekst:'Заливам цвет. Опет.',foto:'za-ribica'};}
        if(g===3){s.masa++;return{v:'masa',tekst:'Следећа је Маша. Заливам Машу.',foto:'za-masa'};}
        if(g===4){s.macka++;return{v:'macka',tekst:'Следећа је мачка. Заливам мачку.',foto:'za-macka'};}
        return{v:'van',tekst:'Заливам нешто. Не видим се.'};
      },
      zalivaj(s){
        const g=s.gde;if(!s.voda)return{v:'prazno',tekst:'Канта је празна. Заливам и даље.',foto:'za-prazna'};
        const n=s.voda;s.voda=0;
        if(g<3){s.cv[g]+=n;if(s.cv[g]>=3&&!s.plovi[g]){s.plovi[g]=true;return{v:'plovi',tekst:'Не пише докле. Заливам.',posle:'Саксија је отпловила.',foto:'za-plovi'};}return{v:'opet',tekst:'Не пише докле. Заливам до краја.',foto:s.cv[g]>1?'za-ribica':null};}
        if(g===3){s.masa+=n;return{v:'masaPlovi',tekst:'Не пише докле. Заливам Машу.',foto:n>1?'za-masaplovi':'za-masa'};}
        if(g===4){s.macka+=n;return{v:'macka',tekst:'Не пише докле. Заливам мачку.',foto:'za-macka'};}
        return{v:'van',tekst:'Заливам нешто. Не видим се.'};
      },
      dalje(s){
        s.gde++;const g=s.gde;
        if(g<3)return{v:'obicno',tekst:'Идем до следећег.'};
        if(g===3)return{v:'obicno',tekst:'Следећег цвета нема. Следећа је Маша.'};
        if(g===4)return{v:'obicno',tekst:'Следећа је мачка.'};
        return{v:'van',tekst:'Идем даље.',foto:'za-ode'};
      }
    },
    pusti(up){
      const s=this.svet(),koraci=[],pre=[];let stao=false;const snimi=(k,i,o)=>koraci.push(Object.assign({karta:k,mesto:i,stanje:JSON.parse(JSON.stringify(s))},o));
      up.forEach((k,i)=>{
        if(!k||stao)return;
        if(k==='ponovi'||k==='ponovi2'){
          if(!pre.length){snimi('ponovi',i,{v:'nista',tekst:'Изнад мене ништа не пише. Понављам ништа.',foto:'za-nicega'});return;}
          const zauvek=k==='ponovi',blok=pre.slice(),kr=zauvek?Math.max(2,Math.ceil(7/blok.length)):2;
          snimi('ponovi',i,{v:'opet',tekst:zauvek?'Не пише колико пута. Понављам све.':'Понављам све. Још два пута.'});
          for(let q=0;q<kr;q++)blok.forEach(([b,m])=>{const o=this.korak[b](s);snimi(b,m,Object.assign(o,{brzo:zauvek?2.6:1.5}));pre.push([b,m]);});
          if(zauvek){s.noc=true;stao=true;snimi('noc',i,{v:'noc',tekst:'Понављам и даље.',posle:'Ружица ми је притиснула нос.',foto:'za-vecno'});}
          return;
        }
        snimi(k,i,this.korak[k](s));pre.push([k,i]);
      });
      return{koraci,stanje:s};
    },
    uspeh:s=>s.cv.join()==='1,1,1'&&!s.plovi.includes(true)&&!s.masa&&!s.macka&&!s.noc,
    vidi(s){
      if(s.noc)return'Пала је ноћ. Робот би и даље понављао.';
      if(s.plovi.includes(true))return'Једна саксија је отпловила низ степенице.';
      const d=[];const n=s.cv.filter(x=>x===1).length,m=s.cv.filter(x=>x>1).length,z=s.cv.filter(x=>!x).length;
      if(n)d.push(n===3?'све саксије су заливене':n===1?'једна саксија је заливена':'две саксије су заливене');
      if(m)d.push(m===1?'у једној плива рибица':'у '+(m===2?'две':'три')+' плива рибица');
      if(z)d.push(z===3?'ниједан цвет није заливен':z===1?'један цвет је сув':'два цвета су сува');
      if(s.masa)d.push('Маша је мокра');if(s.macka)d.push('мачка је мокра');
      return veliko(nabroj(d))+'.';
    }
  };

  /* ---------- Спремање собе ---------- */
  const soba={
    id:'soba',ime:'Спремање собе',mesta:5,
    zadatak:'Играчке у сандуку, књиге на полици, чарапе у корпи, под усисан.',
    karte:[
      {id:'sve',tekst:'Склони све са пода'},{id:'usisaj',tekst:'Усисај под'},{id:'kutija',tekst:'Стави играчке у кутију'},
      {id:'knjige',tekst:'Стави књиге на полицу'},{id:'sanduk',tekst:'Стави играчке у сандук'},{id:'carape',tekst:'Стави чарапе у корпу'}],
    pocetak:[null,null,null,null,null],
    // где је шта: pod, gomila (на кревету), glava (кутија на глави), sanduk, polica, korpa, usisivac
    svet:()=>({igracke:'pod',knjige:'pod',carape:'pod',tepih:'pod',stolica:'pod',masa:'pod',prasina:true,usisivac:'cosak'}),
    // Кад се робот сагне, играчке из кутије на глави испадну.
    ispadne(s){if(s.igracke!=='glava')return null;s.igracke='pod';return true;},
    korak:{
      sve(s){
        const isp=soba.ispadne(s),d=['igracke','knjige','carape','stolica','masa','tepih'].filter(x=>s[x]==='pod');d.forEach(x=>{s[x]='gomila';});
        return{v:'sve',sta:d,isp,tekst:'Склањам све са пода. И столицу. И Машу. И тепих.',foto:d.length>3?'so-sve':'so-masa'};
      },
      kutija(s){
        const o=s.igracke;if(o==='usisivac')return{v:'nema',tekst:'Играчке су у усисивачу. Стављам ништа у кутију.',foto:'so-nista'};
        s.igracke='glava';return{v:'glava',od:o,tekst:o==='sanduk'?'Вадим играчке из сандука. Кутија ми је на глави.':'Кутија. Имам једну на глави.',foto:'so-glava'};
      },
      sanduk(s){
        const o=s.igracke;
        if(o==='usisivac'){s.igracke='sanduk';s.usisivac='sanduk';return{v:'usisivac',tekst:'Играчке су у усисивачу. Усисивач иде у сандук.',foto:'so-ussanduk'};}
        s.igracke='sanduk';return{v:'obicno',od:o,tekst:o==='glava'?'Вадим играчке из главе. Стављам их у сандук.':'Стављам играчке у сандук.'};
      },
      knjige(s){const isp=soba.ispadne(s),o=s.knjige;s.knjige='polica';return{v:'obicno',od:o,isp,tekst:isp?'Сагињем се по књиге. Играчке испадају.':'Стављам књиге на полицу.',foto:isp?'so-ispale':null};},
      carape(s){
        const isp=soba.ispadne(s),o=s.carape;s.carape='korpa';
        if(o==='usisivac'){s.usisivac='korpa';return{v:'usisivac',isp,tekst:'Чарапе су у усисивачу. Усисивач иде у корпу.',foto:'so-uskorpa'};}
        return{v:'obicno',od:o,isp,tekst:isp?'Сагињем се по чарапе. Играчке испадају.':'Стављам чарапе у корпу.',foto:isp?'so-ispale':null};
      },
      usisaj(s){
        const isp=soba.ispadne(s);
        if(s.knjige==='pod')return{v:'zapusen',isp,tekst:'Усисавам под.',posle:'Усисивач кашље. У њему је књига.',foto:'so-zapusen'};
        const d=['igracke','carape'].filter(x=>s[x]==='pod');d.forEach(x=>{s[x]='usisivac';});s.prasina=false;
        return d.length?{v:'pun',sta:d,isp,tekst:'Усисавам под. И све што је на њему.',foto:d.includes('igracke')?'so-tezak':'so-usisao'}:{v:'obicno',isp,tekst:'Усисавам под.'};
      }
    },
    uspeh:s=>s.igracke==='sanduk'&&s.knjige==='polica'&&s.carape==='korpa'&&!s.prasina&&['tepih','stolica','masa'].every(x=>s[x]==='pod')&&s.usisivac==='cosak',
    vidi(s){
      if(s.masa==='gomila')return'Маша, столица и тепих су на кревету.';
      if(s.igracke==='glava')return'Играчке су у кутији на глави.';
      const u=[];if(s.igracke==='usisivac')u.push('играчке');if(s.carape==='usisivac')u.push('чарапе');if(u.length)return veliko(nabroj(u))+' су у усисивачу.';
      if(s.usisivac==='sanduk')return'У сандуку је усисивач, пун играчака.';if(s.usisivac==='korpa')return'У корпи је усисивач, пун чарапа.';
      const d=[];if(s.igracke==='pod')d.push('играчке');if(s.knjige==='pod')d.push('књиге');if(s.carape==='pod')d.push('чарапе');
      return d.length?'На поду су још '+nabroj(d)+'.':'Све је на свом месту, а под није усисан.';
    }
  };

  /* ---------- Излет ---------- */
  // Три помагача, свако са својом траком од две картице. Нико не зна шта пише на туђој.
  const KO=['zarko','zlatko','travka'];
  const IMEP={zarko:'Жарко',zlatko:'Златко',travka:'Травка'};
  const izlet={
    id:'izlet',ime:'Излет',mesta:6,visekratne:true,grupe:KO,IMEP,
    zadatak:'На ливади треба ћебе, хлеб и вода. Свако ради само своју траку.',
    karte:[
      {id:'cebe',tekst:'Понеси ћебе'},{id:'hleb',tekst:'Понеси хлеб'},{id:'voda',tekst:'Понеси воду'},
      {id:'flasa',tekst:'Понеси пуну флашу'},{id:'treba',tekst:'Понеси шта треба'},{id:'sve',tekst:'Понеси све'}],
    pocetak:[null,null,null,null,null,null],
    // nosi: шта ко носи; gde: kuca, vrata (заглављен), livada
    svet:()=>({nosi:{zarko:[],zlatko:[],travka:[]},gde:{zarko:'kuca',zlatko:'kuca',travka:'kuca'},vrata:null,kraj:null}),
    uzmi(s,ko,k){
      const n=s.nosi[ko];
      if(k==='cebe'){n.push('cebe');return n.filter(x=>x==='cebe').length>1?{v:'cebe',tekst:'Још једно ћебе. Сад ништа не видим.',foto:'iz-duh'}:{v:'cebe',tekst:'Носим ћебе.'};}
      if(k==='hleb'){n.push('hleb');return{v:'hleb',tekst:n.filter(x=>x==='hleb').length>1?'Носим још један хлеб.':'Носим хлеб.'};}
      if(k==='flasa'){n.push('flasa');return{v:'flasa',tekst:'Носим пуну флашу.'};}
      if(k==='voda'){n.push('voda');return{v:'voda',tekst:'Не пише у чему. Носим воду у рукама.'};}
      if(k==='treba'){n.push('hleb');return{v:'hleb',tekst:n.length>1?'Не пише шта треба. Мислим да треба и хлеб.':'Не пише шта треба. Мислим да треба хлеб.'};}
      n.push('sve');return{v:'sve',tekst:'Носим све.',foto:'iz-sve'};
    },
    pusti(up){
      const s=this.svet(),koraci=[];const snimi=(karta,i,ko,o)=>koraci.push(Object.assign({karta,mesto:i,ko,stanje:JSON.parse(JSON.stringify(s))},o));
      if(!up.some(Boolean))return{koraci,stanje:s};
      KO.forEach((ko,g)=>{
        const moje=[0,1].map(j=>[up[g*2+j],g*2+j]).filter(x=>x[0]);
        if(!moje.length){snimi('stoji',g*2,ko,{v:'stoji',tekst:'На мојој траци ништа не пише. Стојим.',foto:'iz-prazna'});return;}
        moje.forEach(([k,i])=>snimi('uzmi',i,ko,this.uzmi(s,ko,k)));
        const n=s.nosi[ko],zadnje=moje[moje.length-1][1];
        if(s.vrata){snimi('idi',zadnje,ko,{v:'guzva',tekst:'Капија је заузета. Чекам.',foto:'iz-guzva'});return;}
        if(n.includes('sve')){s.vrata=ko;s.gde[ko]='vrata';snimi('idi',zadnje,ko,{v:'zaglavljen',tekst:'Излазим. Не могу ни напред ни назад.'});return;}
        s.gde[ko]='livada';if(n.includes('voda')){s.nosi[ko]=n.filter(x=>x!=='voda');snimi('idi',zadnje,ko,{v:'curi',tekst:'Излазим. Кап, кап, кап.',posle:'Воде више нема.',foto:'iz-ruke'});}
        else snimi('idi',zadnje,ko,{v:'obicno',tekst:'Излазим.'});
      });
      const na=KO.filter(k=>s.gde[k]==='livada'),st=na.flatMap(k=>s.nosi[k]),i=x=>st.includes(x),hl=st.filter(x=>x==='hleb').length;
      if(na.length){
        s.kraj=!i('cebe')?'mravi':!i('hleb')?'gladni':!i('flasa')?(hl>2?'hlebovi':'zedni'):hl>2?'hlebovi':na.length<3?'fali':'dobro';
        const t={mravi:['Сви смо ту. Ћебе није писало.','iz-mravi'],gladni:['Сви смо ту. Јело није писало.','iz-gladni'],hlebovi:['Сви смо ту. Свако је понео хлеб.','iz-hlebovi'],zedni:['Сви смо ту. Вода није стигла.','iz-zedni'],fali:['Све је ту, а неко фали.',null],dobro:['Све је ту.',null]}[s.kraj];
        const jedan=na.length===1&&['mravi','gladni','zedni'].includes(s.kraj);
        snimi('livada',null,na[0],{v:s.kraj,tekst:jedan?t[0].replace('Сви смо ту.','На ливади сам.'):na.length===2?t[0].replace('Сви смо ту.','Нас двоје је ту.'):t[0],foto:t[1]});
      }
      return{koraci,stanje:s};
    },
    uspeh:s=>s.kraj==='dobro',
    vidi(s){
      if(s.vrata)return IMEP[s.vrata]+' стоји на капији и носи све.';
      const na=KO.filter(k=>s.gde[k]==='livada'),st=na.flatMap(k=>s.nosi[k]),fali=[['cebe','ћебета'],['hleb','хлеба'],['flasa','воде']].filter(x=>!st.includes(x[0])).map(x=>x[1]);
      if(!na.length)return'На ливади нема никога.';
      if(fali.length)return'На ливади нема '+(fali.length>1?fali.slice(0,-1).join(', ')+' ни '+fali[fali.length-1]:fali[0])+'.';
      if(na.length<3){const k=KO.filter(k=>s.gde[k]==='kuca');return nabroj(k.map(x=>IMEP[x]))+(k.length>1?' су остали код куће.':' стоји код куће.');}
      return'Хлеба има за три излета.';
    }
  };

  const FOTO={
    limunada:[['li-poplava','Вода без чаше'],['li-oko','Лимун у око'],['li-planina','Планина шећера'],['li-mravi','Части мраве'],['li-brdo','Чаша шећера'],['li-preko','Прелило се'],['li-izdaleka','Издалека'],
      ['li-sneg','Пао је снег'],['li-ruka','Драго ми је'],['li-prazna','Празна чаша'],['li-voda','Лимунада без лимуна'],['li-kiselo','Кисело!'],['li-slatko','Слатка вода'],['li-gutljaj','Један гутљај']],
    lopta:[['lo-van','Изашао са слике'],['lo-kosulja','Туђа кошуља'],['lo-povratak','Ево ме опет'],['lo-kokoska','Кокошка није лопта'],['lo-bara','Кроз бару'],['lo-zbun','Кроз жбун'],['lo-drvo','Дрво није писало'],
      ['lo-sut','Шут!'],['lo-vrteska','Вртешка'],['lo-ples','Лево, десно, лево'],['lo-zaba','Жаба није лопта'],['lo-jez','Јеж није лопта'],['lo-patuljak','Тежак патуљак'],['lo-carapa','Чарапа није лопта'],['lo-vazduh','Лопта од ваздуха']],
    zmurke:[['zm-viri','Видео сам све'],['zm-deset','Најкраће бројање'],['zm-buljenje','Отворене још више'],['zm-ves','Ухваћен чаршав'],['zm-tu','Нађена за секунд'],['zm-pola','Није стигла'],
      ['zm-puves','Пу за чаршав'],['zm-niko','Пу за никога'],['zm-vec','Пу? Већ?'],['zm-spava','Заспао']],
    zalivanje:[['za-plovi','Саксија плови'],['za-ribica','Рибица у саксији'],['za-prazna','Кишица од ваздуха'],['za-preliva','Пуна пунцата'],['za-masa','Маша је процветала'],['za-masaplovi','Маша плови'],['za-macka','Мокра мачка'],
      ['za-ode','Отишао даље'],['za-vecno','Још понавља'],['za-nicega','Понављање ничега']],
    soba:[['so-sve','Све са пода'],['so-masa','И Маша је склоњена'],['so-glava','Пуна глава играчака'],['so-ispale','Испало из главе'],['so-zapusen','Усисивач кашље'],['so-tezak','Тежак усисивач'],['so-usisao','Где су чарапе?'],
      ['so-ussanduk','Усисивач у сандуку'],['so-uskorpa','Усисивач у корпи'],['so-nista','Ништа у кутији']],
    izlet:[['iz-hlebovi','Свако понео хлеб'],['iz-ruke','Вода у рукама'],['iz-sve','Понео је све'],['iz-guzva','Гужва на капији'],['iz-duh','Два ћебета'],['iz-prazna','Празна трака'],['iz-mravi','Мрави први'],['iz-gladni','Ћебе за ручак'],['iz-zedni','Сува уста']]
  };
  // После неколико покушаја Ружица каже нешто одређеније.
  limunada.savet='Робот не зна где да сипа. Шта му прво треба?';lopta.savet='Преброј поља до лопте.';zmurke.savet='Ради као кад се стварно играш жмурки, од почетка.';
  zalivanje.savet='Сложи посао за једну саксију, па испод стави понављање са бројем.';soba.savet='Свака ствар има своје место. Усисивач иде последњи.';izlet.savet='Свака трака треба да каже тачно шта и у чему.';
  Object.assign(RS.nivoi,{limunada,lopta,zmurke,zalivanje,soba,izlet});Object.assign(RS.FOTO,FOTO);
  if(typeof module!=='undefined')module.exports=RS;
})();

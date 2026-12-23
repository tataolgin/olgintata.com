// Ко где живи?: дете чита траг, нађе место на мапи и одведе житеља кући.
// Мапа је чиста мапа из књиге 11 (assets/img/telograd/mapa.webp).
(function(){
  var $=Igre.$,esc=Igre.esc,P=Igre.pamti.mapa;
  var mapa=$('k-mapa'),mestaEl=$('k-mesta'),nalepnice=$('k-nalepnice'),prsteni=$('k-prsteni'),natpis=$('k-natpis'),oblak=$('k-oblak'),
      tabla=$('k-tabla'),stanjeEl=$('k-stanje'),sto=$('k-sto');

  // Места на мапи. oblici: [x, y, полупречник по ширини, полупречник по висини], x и y у процентима мапе,
  // оба полупречника у процентима ширине мапе. nal: где стаје налепница кад житељ стигне кући.
  var MAPA={
    kapija:{ime:'Капија и Перон',opis:'Капија је зеница, отвор кроз који светлост улази у око. Иза ње је Перон, мрежњача, где светлост постаје сигнал.',oblici:[[50,10.5,12,11],[76.5,10.5,10,10]],nal:[36,17]},
    nos:{ime:'Ваздушна капија',opis:'Ваздушна капија је нос. Кроз њега ваздух улази у тело.',oblici:[[12.5,25,8,7]],nal:[11,20]},
    atelje:{ime:'Атеље',opis:'Атеље је део мозга у потиљку. Ту мозак слаже слику коју видиш.',oblici:[[27,24,7,7]],nal:[27,20]},
    ulica:{ime:'Улица дугих руку',opis:'Улица дугих руку је у мозгу. Ту су нервне ћелије, повезане дугим наставцима.',oblici:[[59,24,5,5],[75,22,4.5,4]]},
    strazarnice:{ime:'Стражарница',opis:'Стражарнице су лимфни чворови. Кад смо болесни, отекну, јер се у њима скупља стража.',oblici:[[50,23.5,4.5,5],[21,42.5,4.5,5],[74,65,4,5]],nal:[55.5,20.5]},
    leptir:{ime:'Лептир-кула',opis:'Лептир-кула је штитна жлезда. Налази се у врату и стварно има облик лептира.',oblici:[[46,29.5,4.5,4.5]],nal:[41,27]},
    stanica:{ime:'Главна станица',opis:'Главна станица је хипоталамус, мали део мозга, као бадем. Пази на сан, глад, жеђ и топлоту.',oblici:[[33,33,6,11],[25.5,37.5,4.5,6],[39.5,33.5,4,7]],nal:[25,30]},
    posta:{ime:'Главна пошта',opis:'Главна пошта је хипофиза, жлезда мала као зрно грашка. Виси испод Станице и шаље писма по граду.',oblici:[[49.5,35.5,5,6],[50.8,29.5,2,3]],nal:[54.5,33.5]},
    siska:{ime:'Шишарка-кула',opis:'Шишарка-кула је епифиза, жлезда у мозгу. Велика је као зрно пиринча.',oblici:[[62.5,36.5,7.5,8.5]],nal:[69,32]},
    gornji:{ime:'Горњи град',opis:'Горњи град је мозак. Ту се мисли и памти. Од свих органа мозак троши највише шећера.',oblici:[[84,37.5,8.5,6]],nal:[84,32.5]},
    ograda:{ime:'Ограда Горњег града',opis:'Ограда Горњег града чува мозак. Пропушта шећер, воду и кисеоник, а многе друге ствари зауставља.',oblici:[[73,41,4,5],[82,45.5,5,4.5],[92,46,5,4],[71.5,36,2.5,4],[80,31,3.5,3]]},
    raskrsce:{ime:'Велико раскршће',opis:'На Великом раскршћу се укрштају видни живци из оба ока.',oblici:[[38.5,41.5,4,3]]},
    pumpa:{ime:'Велика пумпа',opis:'Велика пумпа је срце. Свој такт даје сама, Бубњем у свом зиду.',oblici:[[50,44,5,4.5],[50.5,48,7,4]],nal:[56.5,40.7]},
    mehovi:{ime:'Мехови',opis:'Мехови су плућа. Ту крв узима кисеоник, који стиже са сваким удахом.',oblici:[[35.5,46.8,6,5.5],[65.5,47,6,6]],nal:[69,42.5]},
    misici:{ime:'Мишићи',opis:'Мишићи су зграде од црвених цигала. Због њих се крећеш.',oblici:[[8,45,6,7],[14,43,4,7]]},
    slezina:{ime:'Слезина',opis:'Слезина је орган у горњем делу трбуха, са леве стране, мек као сунђер.',oblici:[[17.5,53,6,5]],nal:[13,51]},
    ostrvca:{ime:'Острвца',opis:'Острвца су ситне радионице у гуштерачи. Ту се пази на шећер у крви.',oblici:[[52.5,54.7,11.5,6]],nal:[62.5,53]},
    radionica:{ime:'Велика радионица',opis:'Велика радионица је јетра, највећа жлезда у телу. Има стотину послова.',oblici:[[78.5,55.2,8.5,6.5]],nal:[70.5,52]},
    kicma:{ime:'Кичма',opis:'Кичма је кичмени стуб. Сложена је од пршљенова, а између њих су јастучићи.',oblici:[[32,51,4,4],[32,57,4.5,6],[32,64,4.5,6],[31,69.5,4,4]]},
    magacini:{ime:'Магацини',opis:'Магацини су масно ткиво. У њему тело чува гориво за касније и топлину.',oblici:[[10,57.5,3.5,4],[10,62,4,4],[7,66.5,3.5,3.5],[92,61.5,3.5,4],[94,66.5,4,4.5],[96.5,70,3,3]],nal:[11,59.5]},
    mlin:{ime:'Млин',opis:'Млин је желудац. Меша и меље храну у кашу, а онда је мало по мало пушта у црева.',oblici:[[56.5,65.5,7.5,6.5],[67.5,65.7,4,5]],nal:[62.5,62.5]},
    holeova:{ime:'Холеова радионица',opis:'Холеова радионица је први део танког црева, одмах иза желуца.',oblici:[[89,73.5,5,5]],nal:[86,69.8]},
    novcici:{ime:'Капија за новчиће',opis:'Капија за новчиће је у зиду танког црева. Кроз њу калцијум из хране улази у крв.',oblici:[[76.5,78,6,6]]},
    most:{ime:'Мост',opis:'На Мосту се мењају смене гласника. Мост смо измислили ми.',oblici:[[68,74,6.5,5.5]]},
    kule:{ime:'Надбубрежне куле',opis:'Надбубрежне куле су надбубрежне жлезде. Седе на бубрезима као шешири.',oblici:[[19.5,62.5,4,6.5],[42.5,68.5,4,6.5]],nal:[25,64]},
    brda:{ime:'Бубрежна брда',opis:'Бубрежна брда су бубрези. Чисте крв и праве мокраћу.',oblici:[[19.5,71.3,8,6],[39,78,11,7]],nal:[29,74]},
    rezervoar:{ime:'Резервоар',opis:'Резервоар је мокраћна бешика. Ту се скупља мокраћа.',oblici:[[58.5,83.8,7,6]]},
    skele:{ime:'Скеле',opis:'Скеле су кости. Носе цело тело и чувају калцијум.',oblici:[[14.5,81,5,5],[15.5,87,5.5,6],[16,92.5,3.5,3.5],[85.5,81,5,5],[85,87.5,5.5,6],[83,93,3.5,3.5]],nal:[21.5,83]},
    donji:{ime:'Доњи град',opis:'Доњи град су црева, најдужи део Телограда. Ту се храна разлаже и кроз ресице улази у крв.',oblici:[[60,91.5,10,5.5],[29,87,7,4],[28.5,92,6,4.5],[44,92.5,6,5],[49.5,87,3.5,3.5],[68,85.5,4,3.5],[76,85.5,4,3.5],[76,92,4,4.5],[64,97,5,3],[43,98,6,2.5]],nal:[47.5,90]},
    linija:{ime:'Црвена линија',opis:'Црвена линија је крв. Обиђе цело тело отприлике за један минут.',oblici:[[86,20,4,2.5],[80.5,23,3.5,3.5],[77,26.5,5,2.5],[67,28.3,5,2],[57.5,30,4.5,2],[10,35.5,3.5,2],[16,38,3.5,3],[20,47,3,1.5],[25.5,55,2.5,3],[25,59,2.5,2],[38.5,54,2,3],[42,61.5,5,2],[69,60.5,7,1.8],[78.5,62,4,2.5],[84,65.5,3.5,4],[82,70.5,3.5,2.5],[87,77.5,3,1.5]],nal:[82,65]}
  };

  // Житељи који траже кућу. gde: место на мапи (или више њих), trag: шта пише на картици.
  var TRAGOVI=[
    ['Светломери','kapija','Меримо колико је јако светло и то јављамо Мајстору Такту. Живимо тамо где светлост улази у град.'],
    ['Чепићи','kapija','Има нас три тима: Црвени, Зелени и Плави. Од наших звонаца мозак слаже све боје. Тражи круг пун шарених капа.'],
    ['Штапићи','kapija','Видимо у полумраку, али само светло и тамно. Живимо иза великог зеленог ока.'],
    ['Метлари','nos','Метлицама гурамо траку од слузи ка грлу, да ваздух буде чист. Живимо у великом ружичастом носу.'],
    ['Сликари','atelje','Сликамо све боје које видиш. Тражи собу са високим прозорима и платном на сталку.'],
    ['Чувари полица','gornji','Слажемо слике свега што се десило. Тражи собу пуну полица, иза високог зида.'],
    ['Деда Допамин','gornji ulica','Гледам унапред и радујем се са тобом кад се надаш нечем лепом. Живим у Горњем граду, иза високог зида.'],
    ['Мајстор Такт','stanica','Ја сам сат у мозгу. Свим гласницима кажем када је дан, а када ноћ. Тражи кулу са два сата.'],
    ['Пробачи','stanica','Осетимо колико је крв слана, па Маша зна да је жедна. Радимо у великој згради на којој је сат.'],
    ['Стари поштар','posta','Дремам за шалтером и чекам да стигне налог. Тражи кућу из чијег крова расте зелена петељка.'],
    ['Сомато','posta','Ја сам хормон раста. Излазим у таласима, највише кад дубоко спаваш. Тражи кућу из чијег крова расте зелена петељка.'],
    ['Рампаџија','posta stanica','Спуштам и дижем рампу пред Сомата, па он излази у таласима. Тражи кућу из чијег крова расте зелена петељка.'],
    ['Вазопресин','posta stanica','Ја сам чувар воде. Ноћу ме има више. Тражи кућу из чијег крова расте зелена петељка.'],
    ['Окситоцин','posta stanica','Ја сам гласник повезивања и помажем кад се загрлимо. Тражи кућу из чијег крова расте зелена петељка.'],
    ['Мелатонин','siska','Ја сам гласник ноћи. Јављам целом телу да је ноћ. Тражи кулу која личи на велику шишарку.'],
    ['Ложач Тиро','leptir','Чувам ватру у граду. Од мене зависи колико брзо ради цео град. Тражи кулу са лептировим крилима.'],
    ['Чувар Калцитонин','leptir','Кад калцијума у крви има превише, кажем Рударима да стану. Тражи кулу са лептировим крилима.'],
    ['Благајник Паратхормон','leptir','Кад у крви понестане калцијума, позајмим га из костију и оставим листић. Живим одмах иза куле са лептировим крилима.','Одмах иза Лептир-куле су Четири зрна, четири мале жлезде у врату. Научници их зову паратироидне жлезде.'],
    ['Трубачи','strazarnice','Трубом позовемо стражу и кажемо јој шта да ради. Тражи кућицу са заставицом на којој је срце.'],
    ['Памтиша','strazarnice','У свој албум лепим сваког уљеза кога стража сретне. Тражи кућицу са заставицом на којој је срце.'],
    ['Обележивачи и Ипсилонке','strazarnice','Правимо налепнице у облику слова Y и њима обележавамо уљезе. Тражи кућицу са заставицом на којој је срце.'],
    ['Извиђачи','strazarnice','Имамо много разгранатих руку. Комадић уљеза носимо на тацни у кућицу са заставицом на којој је срце.'],
    ['Гутачи','slezina strazarnice','Велики смо, бели и меки. Стара црвена зрнца склањамо у кућу која личи на сунђер пун рупа.'],
    ['Велика пумпа','pumpa','Гурам крв кроз цео град, дању и ноћу. Тражи ме у средини града, са траком на челу.'],
    ['Црвена зрнца','linija','Носимо кисеоник по целом телу. Тражи дугачку црвену реку којом пловимо.'],
    ['Мехови','mehovi','Ми смо две дворане пуне балончића. Код нас зрнца узимају кисеоник. Тражи два велика ружичаста грозда.'],
    ['Чувар оставе','radionica','Слажем шећер у тегле, за касније. Тражи тамну зграду са димњацима. У њеном прозору се виде тегле.'],
    ['Ига','radionica','Носим грађу на крајеве костију, где дете расте. Крећем из тамне зграде са димњацима.'],
    ['Инсулин','ostrvca','Ја сам кључар. Отварам ћелијама врата за шећер. Живим на острву у зеленом мору.'],
    ['Достављачица Глукагон','ostrvca','Кад шећера у крви има мало, носим цедуљу за оставу. Живим на острву у зеленом мору, одмах поред Инсулина.'],
    ['Чувар залиха Лептин','magacini','Јављам Станици да су залихе у реду. Тражи округле оставе у којима светле златне капи.'],
    ['Грелин','mlin','Ја сам гласник глади. Тражи кућицу на чијем крову стоји висок шешир.'],
    ['Холе','holeova','Радим одмах иза желуца. Кад стигне храна, подигнем заставицу. Тражи кућицу са зеленом заставицом.'],
    ['Капетан Кортизол','kule','Ујутру будим град. Тражи камену кулу са црвеном лампом на врху.'],
    ['Адреналин','kule','Ја сам гласник узбуне. За неколико откуцаја срца стигнем свуда у граду. Тражи камену кулу са црвеном лампом на врху.'],
    ['Норадреналин','kule','Ја сам Адреналинова сестра, са бројем 2 на мајици. Тражи камену кулу са црвеном лампом на врху.'],
    ['Алдостерон','kule','Ја сам чувар соли. Радим полако, али дуго. Живим на највишем спрату камене куле са црвеном лампом.'],
    ['Бубрићи','brda','Процедимо крв и скоро све вратимо назад. Живимо у брду са великим округлим прозором.'],
    ['Становници Доњег града','donji','Седимо на клупама и чувамо место од уљеза. Тражи жути зид, сасвим доле.'],
    ['Радници на зиду','donji','Дугачке ланце из хране расклапамо у шарене перле. Радимо сасвим доле, где су кривудави тунели.'],
    ['Серотонин','donji','Ја сам Мелатонинова старија сестра. Помажем да се стрпљиво сачека. Живим сасвим доле, где су кривудави тунели.'],
    ['Сити гласници','donji','Јављамо Станици да је било доста хране. Крећемо сасвим одоздо, из кривудавих тунела.'],
    ['Градитељи','skele','Због нас расту руке и ноге. Тражи велику кост око које стоје скеле.'],
    ['Рудари','skele','Стружемо кост и вадимо из ње калцијум. Тражи велику кост око које стоје скеле.'],
    ['Зидари','skele','Исплетемо мрежу, па на њу слажемо калцијум. Тражи велику кост око које стоје скеле.'],
    ['Мала зрнца у сржи','skele','Ми смо млада црвена зрнца. Рађамо се у средини велике кости око које стоје скеле.']
  ].map(function(t){return{z:Igre.zitelj(t[0]),gde:t[1].split(' '),trag:t[2],opis:t[3]};});
  // Кратка игра иде само на места која се лако виде и на малом екрану.
  var LAKA=['kapija','nos','atelje','stanica','siska','pumpa','mehovi','radionica','ostrvca','skele','kule','brda','leptir','donji','gornji'];

  var red=[],na=0,greske=0,izPrve=0,rezim='podesi',sirina=0,visina=0,vuce=null,oblakSat=null;

  /* ---------- место испод прста ---------- */
  function razmak(o,x,y){
    // 1 је ивица облика. Мали облици су бар 22 пиксела широки, да их прст погоди.
    var rx=Math.max(22,o[2]/100*sirina),ry=Math.max(22,(o[3]||o[2])/100*sirina);
    var dx=(x-o[0]/100*sirina)/rx,dy=(y-o[1]/100*visina)/ry;
    return Math.sqrt(dx*dx+dy*dy);
  }
  function mestoNa(x,y){
    var naj=null,d=1.15;
    function probaj(id){MAPA[id].oblici.forEach(function(o){var r=razmak(o,x,y);if(r<d){d=r;naj={id:id,o:o};}});}
    // Тачно место има предност кад се два места преклапају.
    if(rezim==='igra'){d=1;red[na].gde.forEach(probaj);if(naj)return naj;d=1.15;}
    Object.keys(MAPA).forEach(probaj);
    return naj;
  }
  function tacka(e){var r=mapa.getBoundingClientRect();return{x:e.clientX-r.left,y:e.clientY-r.top};}

  function prsten(o,vrsta){
    var i=document.createElement('i');i.className=vrsta;
    i.style.cssText='left:'+o[0]+'%;top:'+o[1]+'%;width:'+Math.max(34,o[2]*2/100*sirina)+'px;height:'+Math.max(34,(o[3]||o[2])*2/100*sirina)+'px';
    prsteni.appendChild(i);return i;
  }
  function skloni(vrsta){prsteni.querySelectorAll('.'+vrsta).forEach(function(i){i.remove();});}
  function pokaziIme(m){
    skloni('gledam');
    if(!m){natpis.hidden=true;return;}
    prsten(m.o,'gledam');
    natpis.textContent=MAPA[m.id].ime;natpis.hidden=false;
    var x=m.o[0]/100*sirina,w=natpis.offsetWidth,gore=m.o[1]/100*visina-Math.max(17,(m.o[3]||m.o[2])/100*sirina)-natpis.offsetHeight-(vuce&&vuce.prst?74:8);
    natpis.style.left=Math.max(4,Math.min(sirina-w-4,x-w/2))+'px';
    natpis.style.top=(gore<4?m.o[1]/100*visina+Math.max(17,(m.o[3]||m.o[2])/100*sirina)+8:gore)+'px';
  }

  /* ---------- облачић: шта је место на које је дете кликнуло ---------- */
  function reci(id,y){
    clearTimeout(oblakSat);
    oblak.innerHTML='<b>Овде је '+esc(MAPA[id].ime)+'.</b> '+esc(MAPA[id].opis);
    oblak.hidden=false;oblak.className='oblak'+(y>visina/2?' gore':'');
    oblakSat=setTimeout(cuti,7000);
  }
  function cuti(){clearTimeout(oblakSat);oblak.hidden=true;}

  /* ---------- ток игре ---------- */
  function podesi(){
    rezim='podesi';cuti();skloni('pomoc');nalepnice.innerHTML='';
    stanjeEl.innerHTML='<h1>Ко где живи?</h1>';
    tabla.className='tabla podesi';
    tabla.innerHTML='<p class="t-prica">Житељи су се разишли по граду. Прочитај траг и одведи свакога кући.</p>'+
      Igre.izbor('Житеља',[[6,'6'],[12,'12'],[22,'22']],P.koliko)+'<button type="button" class="dugme dugme-glavno" data-sta="kreni">Крени</button>';
    meri();
  }
  function kreni(){
    var poMestu={};
    Igre.promesaj(TRAGOVI).forEach(function(t){
      var m=t.gde[0];if(P.koliko===6&&LAKA.indexOf(m)<0)return;
      // За свако место један житељ, радије онај ког још нема у албуму.
      if(!poMestu[m]||(Igre.poznat(poMestu[m].z)&&!Igre.poznat(t.z)))poMestu[m]=t;
    });
    red=Igre.promesaj(Object.keys(poMestu)).slice(0,P.koliko).map(function(m){return poMestu[m];});
    na=0;izPrve=0;nalepnice.innerHTML='';new Image().src=Igre.slika(red[0].z.br);
    sledeci();
  }
  function sledeci(){
    rezim='igra';greske=0;cuti();skloni('pomoc');
    var t=red[na];
    crtajStanje();
    tabla.className='tabla trag';
    tabla.innerHTML='<button type="button" class="vuci" aria-label="'+esc(t.z.ime)+'. Превуци ме на мапу, или изабери место на мапи."><img src="'+Igre.slika(t.z.br)+'" alt="" width="192" height="192" draggable="false"></button>'+
      '<div class="t-tekst"><h2>'+esc(t.z.ime)+'</h2><p>'+esc(t.trag)+'</p></div><button type="button" class="pomozi" data-sta="pomoc">Помози ми</button>';
    if(na===0){oblak.innerHTML='<b>Превуци слику на мапу</b> или додирни место на мапи.';oblak.className='oblak uputstvo';oblak.hidden=false;oblakSat=setTimeout(cuti,7000);}
    if(red[na+1])new Image().src=Igre.slika(red[na+1].z.br);
    meri();
  }
  function crtajStanje(){
    var kuci=na+(rezim==='igra'?0:1);
    stanjeEl.innerHTML='<span>Код куће: <b>'+Math.min(kuci,red.length)+' од '+red.length+'</b></span><span>Из прве: <b>'+izPrve+'</b></span>';
  }
  function pomozi(){
    skloni('pomoc');greske=Math.max(greske,1);
    // Код реке је облика много, па светли само неколико њих.
    var o=MAPA[red[na].gde[0]].oblici;if(o.length>6)o=red[na].gde[0]==='linija'?[o[2],o[4],o[6],o[14]]:[o[0]];
    o.forEach(function(x){prsten(x,'pomoc');});
    if(mapa.getBoundingClientRect().top<0||mapa.getBoundingClientRect().bottom>innerHeight)mapa.scrollIntoView({block:'start',behavior:Igre.mirno?'auto':'smooth'});
  }
  function pogodi(m,y){
    if(rezim!=='igra'||!m)return false;
    var t=red[na];
    if(t.gde.indexOf(m.id)<0){
      greske++;Igre.zvuk('ne');reci(m.id,y);
      if(greske>=2)pomozi();
      return false;
    }
    if(!greske)izPrve++;
    rezim='nasao';cuti();skloni('pomoc');pokaziIme(null);
    var nal=MAPA[t.gde[0]].nal,s=document.createElement('button');
    s.type='button';s.className='nalepnica';s.dataset.br=t.z.br;s.setAttribute('aria-label',t.z.ime+', код куће');
    s.style.left=nal[0]+'%';s.style.top=nal[1]+'%';s.innerHTML='<img src="'+Igre.slika(t.z.br)+'" alt="" draggable="false">';
    nalepnice.appendChild(s);
    var nov=Igre.upoznao(t.z);
    Igre.zvuk('par');crtajStanje();
    var M=MAPA[t.gde[0]];
    tabla.className='tabla nasao';
    tabla.innerHTML='<img class="t-slika" src="'+Igre.slika(t.z.br)+'" alt="" width="192" height="192"><div class="t-tekst"><h2>Тако је! '+esc(M.ime)+'</h2><p>'+esc(t.opis||M.opis)+'</p>'+
      '</div><div class="t-dugmad">'+(nov?'<span class="t-nov">Ново у албуму</span>':'')+'<button type="button" class="dugme dugme-glavno" data-sta="dalje">'+(na+1<red.length?'Следећи':'Заврши')+'</button></div>';
    meri();
    return true;
  }
  function dalje(){
    if(rezim!=='nasao')return;
    if(na+1<red.length){na++;sledeci();return;}
    rezim='kraj';
    var pre=P.naj[P.koliko]||0;
    if(izPrve>pre){P.naj[P.koliko]=izPrve;Igre.sacuvaj();}
    crtajStanje();Igre.zvuk('kraj');Igre.zraci(sto);
    tabla.className='tabla kraj';
    tabla.innerHTML='<div class="t-tekst"><h2>Сви су код куће!</h2><p>Из прве: '+izPrve+' од '+red.length+'. '+(izPrve===red.length?'То је савршен резултат!':!pre?'Следећи пут пробај да погодиш још више.':izPrve>pre?'То ти је најбоље до сада!':'Најбоље до сада: '+Math.max(pre,izPrve)+'.')+'</p>'+
      '<p class="t-sitno">Додирни било које место на мапи и прочитај шта је то у телу.</p></div><div class="t-dugmad"><button type="button" class="dugme dugme-glavno" data-sta="kreni">Играј поново</button><button type="button" class="dugme" data-sta="podesi">Промени игру</button></div>';
    meri();
  }

  /* ---------- додир и миш на мапи ---------- */
  mapa.addEventListener('click',function(e){
    if(e.target.closest('.oblak')){cuti();return;}
    var n=e.target.closest('.nalepnica'),m;
    if(n&&rezim==='kraj'){
      var z=Igre.zitelji.filter(function(x){return x.br==n.dataset.br;})[0];
      clearTimeout(oblakSat);oblak.innerHTML='<b>'+esc(z.ime)+'.</b> '+esc(z.sta);oblak.hidden=false;oblak.className='oblak'+(tacka(e).y>visina/2?' gore':'');oblakSat=setTimeout(cuti,7000);return;
    }
    var b=e.target.closest('[data-mesto]'),t=tacka(e);
    if(b&&e.detail===0){m={id:b.dataset.mesto,o:MAPA[b.dataset.mesto].oblici[0]};t={x:0,y:m.o[1]/100*visina};} // тастатура
    else m=mestoNa(t.x,t.y);
    if(!m){cuti();return;}
    if(rezim==='igra')pogodi(m,t.y);
    else if(rezim!=='nasao'){reci(m.id,t.y);skloni('gledam');prsten(m.o,'gledam');}
  });
  mapa.addEventListener('pointermove',function(e){if(e.pointerType!=='mouse'||vuce||rezim==='nasao')return;var t=tacka(e);pokaziIme(mestoNa(t.x,t.y));});
  mapa.addEventListener('pointerleave',function(e){if(e.pointerType==='mouse'&&!vuce)pokaziIme(null);});

  /* ---------- превлачење слике на мапу ---------- */
  tabla.addEventListener('pointerdown',function(e){
    var v=e.target.closest('.vuci');if(!v||rezim!=='igra'||vuce||e.button>0)return;
    e.preventDefault();
    try{v.setPointerCapture(e.pointerId);}catch(x){}
    var d=document.createElement('div');d.className='cioda';d.innerHTML='<img src="'+Igre.slika(red[na].z.br)+'" alt="">';
    vuce={el:d,od:v,id:e.pointerId,x0:e.clientX,y0:e.clientY,x:e.clientX,y:e.clientY,krenuo:false,prst:e.pointerType!=='mouse'};
  });
  // Без овога прегледач брз замах прстом схвати као померање стране и прогута следећи додир.
  tabla.addEventListener('touchstart',function(e){if(e.target.closest('.vuci'))e.preventDefault();},{passive:false});
  function vrh(){return{clientX:vuce.x,clientY:vuce.y-(vuce.prst?16:0)};} // врх чиоде је мало изнад прста
  function pomeri(){
    var v=vrh();vuce.el.style.transform='translate('+v.clientX+'px,'+v.clientY+'px)';
    var t=tacka(v);pokaziIme(t.x>=0&&t.y>=0&&t.x<=sirina&&t.y<=visina?mestoNa(t.x,t.y):null);
  }
  function klizi(){ // кад је мапа виша од екрана, страна се помера док дете вуче слику ка ивици
    if(!vuce||!vuce.krenuo)return;
    var dno=getComputedStyle(tabla).position==='sticky'?tabla.getBoundingClientRect().top:innerHeight,k=vuce.y<70?-7:vuce.y>dno-34&&vuce.y<dno?7:0;
    if(k){var pre=scrollY;scrollBy(0,k);if(scrollY!==pre)pomeri();}
    requestAnimationFrame(klizi);
  }
  tabla.addEventListener('pointermove',function(e){
    if(!vuce||e.pointerId!==vuce.id)return;
    vuce.x=e.clientX;vuce.y=e.clientY;
    if(!vuce.krenuo){
      if(Math.hypot(vuce.x-vuce.x0,vuce.y-vuce.y0)<6)return;
      vuce.krenuo=true;cuti();document.body.appendChild(vuce.el);vuce.od.classList.add('prazno');requestAnimationFrame(klizi);
    }
    pomeri();
  });
  function pusti(e){
    if(!vuce||e.pointerId!==vuce.id)return;
    var v=vuce,t=tacka(vrh()),uMapi=t.x>=0&&t.y>=0&&t.x<=sirina&&t.y<=visina;
    v.el.remove();v.od.classList.remove('prazno');vuce=null;pokaziIme(null);
    if(!v.krenuo){Igre.zvuk('okret');v.od.classList.remove('mrdni');void v.od.offsetWidth;v.od.classList.add('mrdni');return;}
    if(e.type==='pointerup'&&uMapi)setTimeout(function(){pogodi(mestoNa(t.x,t.y),t.y);},0); // табла се мења тек кад се додир заврши
  }
  tabla.addEventListener('pointerup',pusti);tabla.addEventListener('pointercancel',pusti);

  tabla.addEventListener('click',function(e){
    var b=e.target.closest('button');if(!b)return;
    if(b.closest('.izbor-red')){P.koliko=+b.dataset.v;Igre.sacuvaj();podesi();return;}
    var s=b.dataset.sta;
    if(s==='kreni')kreni();else if(s==='dalje')dalje();else if(s==='podesi')podesi();else if(s==='pomoc')pomozi();
  });

  /* ---------- величина мапе ---------- */
  function meri(){
    if($('p-ko-gde-zivi').hidden)return;
    mapa.style.width='1px'; // да мере стола не зависе од претходне величине
    var s=sto.getBoundingClientRect(),v=Igre.slobodno(sto,tabla)||s.height,odnos=1607/1200,w=Math.min(s.width,Math.max(v/odnos,240));
    mapa.style.width=Math.floor(w)+'px';
    sirina=mapa.clientWidth;visina=mapa.clientHeight;
  }

  // Дугмад за тастатуру и читаче екрана; миш и прст иду преко mestoNa.
  mestaEl.innerHTML=Object.keys(MAPA).map(function(id){var o=MAPA[id].oblici[0];
    return '<button type="button" data-mesto="'+id+'" aria-label="'+esc(MAPA[id].ime)+'" style="left:'+o[0]+'%;top:'+o[1]+'%;width:'+o[2]*2+'%;aspect-ratio:'+o[2]+'/'+(o[3]||o[2])+'"></button>';}).join('');

  Igre.igre['ko-gde-zivi']={otvori:function(){if(rezim==='podesi')podesi();else meri();},meri:meri,mapa:MAPA,tragovi:TRAGOVI};
})();

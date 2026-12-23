// Меморија: дете тражи парове, а кад нађе пар, упозна житеља.
(function(){
  var $=Igre.$,esc=Igre.esc,P=Igre.pamti.mem;
  var karteEl=$('m-karte'),tabla=$('m-tabla'),stanjeEl=$('m-stanje'),sto=$('m-sto');
  var IGRACI=[{ime:'Плавка',slika:'plavka',pobeda:'Победила је Плавка!'},{ime:'Мрачко',slika:'mracko',pobeda:'Победио је Мрачко!'}];
  // Житељи који личе једни на друге: у истој игри их је мало, да парови буду јасни.
  var SLICNI=[{ko:[16,24,25,26,28,31,32],najvise:{6:1,8:2,12:3}},{ko:[35,36],najvise:{6:1,8:1,12:2}},{ko:[9,42,40],najvise:{6:1,8:2,12:3}}];
  var spil=[],otvorene=[],nadjeno=0,potezi=0,naPotezu=0,poeni=[0,0],cekanje=null,uToku=false,gotovo=false,sviNadjeni=false;

  function izaberi(koliko){
    // Прво долазе житељи који још нису у албуму.
    var red=Igre.promesaj(Igre.zitelji.filter(function(z){return !Igre.poznat(z);})).concat(Igre.promesaj(Igre.zitelji.filter(Igre.poznat)));
    var uzeti=[],broj=SLICNI.map(function(){return 0;});
    red.forEach(function(z){
      if(uzeti.length>=koliko)return;
      for(var i=0;i<SLICNI.length;i++)if(SLICNI[i].ko.indexOf(z.br)>=0){if(broj[i]>=SLICNI[i].najvise[koliko])return;broj[i]++;}
      uzeti.push(z);
    });
    red.forEach(function(z){if(uzeti.length<koliko&&uzeti.indexOf(z)<0)uzeti.push(z);});
    return uzeti;
  }

  function podesi(){
    uToku=false;gotovo=false;clearTimeout(cekanje);
    stanjeEl.innerHTML='<h1>Меморија</h1>';
    // Док се бира, на столу леже затворене картице, да се види колико их је.
    spil=[];for(var i=0;i<P.par*2;i++)spil.push(null);
    crtajKarte();karteEl.classList.add('ceka');
    tabla.className='tabla podesi';
    tabla.innerHTML=Igre.izbor('Парова',[[6,'6'],[8,'8'],[12,'12']],P.par)+Igre.izbor('Играча',[[1,'Један'],[2,'Двоје']],P.igraca)+
      '<button type="button" class="dugme dugme-glavno" data-sta="podeli">Подели картице</button>';
    meri();
  }
  function podeli(){
    clearTimeout(cekanje);
    var z=izaberi(P.par);
    z.forEach(function(x){new Image().src=Igre.slika(x.br);});
    spil=Igre.promesaj(z.concat(z));
    otvorene=[];nadjeno=0;potezi=0;naPotezu=0;poeni=[0,0];uToku=true;gotovo=false;sviNadjeni=false;
    karteEl.classList.remove('ceka');crtajKarte();crtajStanje();
    tabla.className='tabla';
    tabla.innerHTML='<div class="t-tekst"><h2>Отвори две картице</h2><p>'+(P.igraca===2?'Први пут отвара Плавка. Ко нађе пар, игра поново.':'Кад нађеш пар, овде ћеш прочитати ко је то.')+'</p></div>';
    meri();
  }
  function crtajKarte(){
    karteEl.innerHTML=spil.map(function(z,i){
      return '<button type="button" class="karta" data-i="'+i+'" style="--r:'+i+'"'+(z?'':' disabled tabindex="-1"')+' aria-label="Картица '+(i+1)+', затворена"><span class="obrt"><span class="ledja"></span><span class="lice">'+
        (z?'<img src="'+Igre.slika(z.br)+'" alt="" width="192" height="192" draggable="false">':'')+'</span></span></button>';}).join('');
  }
  function crtajStanje(){
    if(P.igraca===2)stanjeEl.innerHTML=IGRACI.map(function(g,i){
      return '<span class="igrac'+(i===naPotezu&&!gotovo?' na-potezu':'')+'"><img src="../../assets/img/telograd/lik-'+g.slika+'.webp" alt="" width="240" height="240"><b>'+g.ime+'</b> <span class="poeni">'+poeni[i]+'</span></span>';}).join('');
    else stanjeEl.innerHTML='<span>Потеза: <b>'+potezi+'</b></span><span>Парова: <b>'+nadjeno+' од '+P.par+'</b></span>';
  }
  function karta(i){return karteEl.children[i];}
  function okreni(i,otvori){
    var k=karta(i);k.classList.toggle('otvorena',otvori);
    k.setAttribute('aria-label','Картица '+(i+1)+', '+(otvori?spil[i].ime:'затворена'));
  }
  function vrati(){clearTimeout(cekanje);cekanje=null;otvorene.forEach(function(i){okreni(i,false);});otvorene=[];}

  function klik(i){
    var z=spil[i],k=karta(i);
    if(k.classList.contains('nadjena')){upoznaj(z);return;}
    if(!uToku||otvorene.indexOf(i)>=0&&otvorene.length<2)return;
    if(otvorene.length===2)vrati(); // ко је брз, не мора да чека да се картице саме врате
    otvorene.push(i);okreni(i,true);Igre.zvuk('okret');
    if(otvorene.length<2)return;
    potezi++;
    var a=otvorene[0],b=otvorene[1];
    if(spil[a]===spil[b]){
      nadjeno++;poeni[naPotezu]++;otvorene=[];
      var nov=Igre.upoznao(z),kraj=nadjeno===P.par;
      crtajStanje();
      setTimeout(function(){
        [a,b].forEach(function(j){var c=karta(j);if(c){c.classList.add('nadjena');c.setAttribute('aria-label',z.ime+', нађен пар. Прочитај поново.');}});
        sviNadjeni=kraj;Igre.zvuk('par');upoznaj(z,nov);
      },Igre.mirno?0:380);
    }else{
      if(P.igraca===2){
        naPotezu=1-naPotezu;
        // Док ниједан пар није нађен, табла каже ко је на реду. После тога на њој стоји житељ, да може да се прочита до краја.
        if(!nadjeno)tabla.innerHTML='<div class="t-tekst"><h2>Сад отвара '+IGRACI[naPotezu].ime+'</h2><p>Запамти где је која слика. Ко нађе пар, игра поново.</p></div>';
      }
      crtajStanje();
      cekanje=setTimeout(vrati,1500);
    }
  }
  function upoznaj(z,nov){
    tabla.className='tabla lik'+(gotovo?' posle':'');
    tabla.innerHTML=Igre.opis(z,nov?'<p class="t-nov">Ново у албуму</p>':'')+(gotovo?krajDugmad():sviNadjeni?'<div class="t-dugmad"><button type="button" class="dugme dugme-glavno" data-sta="zavrsi">Заврши</button></div>':'');
  }
  function krajDugmad(){return '<div class="t-dugmad"><button type="button" class="dugme dugme-glavno" data-sta="podeli">Играј поново</button><button type="button" class="dugme" data-sta="podesi">Промени игру</button></div>';}
  function zavrsi(){
    if(!uToku)return;
    uToku=false;gotovo=true;crtajStanje();Igre.zvuk('kraj');Igre.zraci(sto);
    var h;
    if(P.igraca===2){
      var r=poeni[0]-poeni[1];
      h='<h2>'+(r?IGRACI[r>0?0:1].pobeda:'Нерешено је!')+'</h2><p>Плавка је нашла парова: '+poeni[0]+', а Мрачко: '+poeni[1]+'.</p>';
    }else{
      var pre=P.naj[P.par];
      if(!pre||potezi<pre){P.naj[P.par]=potezi;Igre.sacuvaj();}
      h='<h2>Сви парови су нађени!</h2><p>Потеза: '+potezi+'. '+(!pre?'Следећи пут пробај са мање потеза.':potezi<pre?'То ти је најбоље до сада!':'Најбоље до сада: '+Math.min(pre,potezi)+'.')+'</p>';
    }
    tabla.className='tabla kraj';
    tabla.innerHTML='<div class="t-tekst">'+h+'<p class="t-sitno">Додирни картицу и поново прочитај ко је то.</p></div>'+krajDugmad();
    meri();
  }

  // Распоред картица: онолико колона колико даје највеће картице на овом екрану. Пуни редови имају малу предност.
  function meri(){
    if($('p-memorija').hidden)return;
    karteEl.style.setProperty('--k','1px'); // да мере стола не зависе од претходних картица
    var n=spil.length,s=sto.getBoundingClientRect(),visina=Igre.slobodno(sto,tabla)||s.height,g=innerWidth<600?7:12,naj=0,kol=4;
    for(var c=2;c<=n;c++){if(n%c&&c-n%c>1)continue;var r=Math.ceil(n/c),v=Math.min((s.width-(c-1)*g)/c,(visina-(r-1)*g)/r);if(n%c)v*=.93;if(v>naj){naj=v;kol=c;}}
    karteEl.style.setProperty('--kol',kol);karteEl.style.setProperty('--k',Math.max(52,Math.min(172,Math.floor(naj)))+'px');karteEl.style.setProperty('--g',g+'px');
  }

  karteEl.addEventListener('click',function(e){var k=e.target.closest('.karta');if(k&&!k.disabled)klik(+k.dataset.i);});
  tabla.addEventListener('click',function(e){
    var b=e.target.closest('button');if(!b)return;
    var red=b.closest('.izbor-red');
    if(red){P[red.getAttribute('aria-label')==='Парова'?'par':'igraca']=+b.dataset.v;Igre.sacuvaj();podesi();}
    else if(b.dataset.sta==='podeli')podeli();
    else if(b.dataset.sta==='podesi')podesi();
    else if(b.dataset.sta==='zavrsi')zavrsi();
  });
  Igre.igre.memorija={otvori:function(){if(!uToku&&!gotovo)podesi();else meri();},meri:meri};
})();

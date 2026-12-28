// Избор нивоа за „Ружичин робот”: све је одмах отворено, звездица значи да је ниво пређен.
// Два дела: „Упутства” (пише се шта робот ради) и „Обрнуто” (види се шта је урадио, а погађа шта је писало).
const Nivoi=(()=>{
  const ZV='<path d="M20 3l5.2 10.9 12 1.5-8.8 8.2 2.3 11.8L20 29.6 9.3 35.4l2.3-11.8L2.8 15.4l12-1.5z"/>',ZVEZDA=`<svg class="nk-zv" viewBox="0 0 40 40" aria-hidden="true">${ZV}</svg>`;
  const APARAT=()=>Crtezi.svg('0 0 40 32',Crtezi.R(3,6,34,23,4,'#f3e8cf',2.6)+Crtezi.R(12,2,12,6,2,'#3a3f4a',2)+Crtezi.K(20,18,7.5,'#3a3f4a',2)+Crtezi.K(20,18,3,'#8fa6bd'));
  const proslo=()=>RobotSvet.red.filter(id=>id in Pamti.obrnuto).length,predjeno=()=>RobotSvet.red.filter(id=>Pamti.predjeno[id]).length;
  function kartica(id){const N=RobotSvet.nivoi[id],pre=!!Pamti.predjeno[id],[a,b]=Album.broj(id);
    return `<a class="nk" href="#robot-${id}" aria-label="${N.ime}${pre?', пређено':''}, фотографија ${a} од ${b}"><span class="nk-sl">${Slike.cilj[id]()}</span>${pre?ZVEZDA:''}<b>${N.ime}</b><small>${APARAT()}${a}/${b}</small></a>`;}
  function obrnuta(id){const N=RobotSvet.nivoi[id],ima=id in Pamti.obrnuto,n=Pamti.obrnuto[id]|0;
    return `<a class="nk nk-o" href="#obrnuto-${id}" aria-label="Обрнуто: ${N.ime}${ima?`, пређено, из првог пута ${n} од 3`:''}"><span class="nk-sl">${Slike.cilj[id]()}</span><i class="nk-sta">?</i><b>${N.ime}</b><small class="${ima?'ima':''}">${[0,1,2].map(i=>`<svg class="${i<n?'puna':''}" viewBox="0 0 40 40" aria-hidden="true">${ZV}</svg>`).join('')}</small></a>`;}
  function crtaj(obr){
    const red=RobotSvet.red,deo=(h,ime,n,sad)=>`<a href="#${h}"${sad?' aria-current="page"':''}>${ime}<small>★ ${n}/${red.length}</small></a>`;
    $('p-robot').className=obr?'je-obrnuto':'';
    $('p-robot').innerHTML=traka('Ружичин робот',RobotAlat.alDugme())+`<div class="deo"><nav class="delovi" aria-label="Две игре">${deo('robot','Сложи',predjeno(),!obr)}${deo('obrnuto','Обрнуто',proslo(),obr)}</nav><p>${obr?'Робот је добио тајно упутство. Погоди шта је писало.':'Сложи упутство. Робот ради тачно оно што пише.'}</p></div><nav class="nivoi" aria-label="Нивои">${red.map(obr?obrnuta:kartica).join('')}</nav>`;
  }
  return{crtaj,predjeno,proslo};
})();

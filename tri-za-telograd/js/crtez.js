/* „Три за Телоград”: цртеж и покрет. Горе је призор (мапа Телограда, река, чамац, житељ), у средини трака са потезима и товаром,
   доле табла. Правила су у svet.js: оданде стиже списак корака, а овде се сваки корак претвара у покрет. */
(function(){
  'use strict';
  const TT=window.TT,TN=window.TN,TK=window.TK,TM=window.TM,TP=window.TP;
  const TAU=Math.PI*2,W=TT.W,H=TT.H;
  const lerp=(a,b,t)=>a+(b-a)*t,stegni=(v,a,b)=>Math.max(a,Math.min(b,v));
  const meko=t=>1-Math.pow(1-t,3);
  const tamoAmo=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
  const skok=t=>{const c=1.70158;return 1+(c+1)*Math.pow(t-1,3)+c*Math.pow(t-1,2);};
  const SLOVA='"Shantell Sans","Golos Text",system-ui,sans-serif',TEKST='"Golos Text",system-ui,sans-serif';
  const REC=['','','Лепо!','Одлично!','Сјајно!','Чудесно!','Невероватно!'];

  function zaobljen(g,x,y,w,h,r){r=Math.max(0,Math.min(r,w/2,h/2));g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath();}
  function krug(g,x,y,r){g.beginPath();g.arc(x,y,Math.max(0,r),0,TAU);}
  function prelomi(g,tekst,sirina){
    const reci=tekst.split(' '),redovi=[];let red='';
    for(const r of reci){const p=red?red+' '+r:r;if(g.measureText(p).width>sirina&&red){redovi.push(red);red=r;}else red=p;}
    if(red)redovi.push(red);return redovi;
  }

  function napravi(platno,slike){
    const g=platno.getContext('2d');
    let w=320,h=480,dpr=1,R=null,podloga=null,gore=0;
    let s=null,niv=null;
    const kam=new Map();
    let red=[],tek=null,sad=0;
    let cestice=[],zetoni=[],natpisi=[],efekti=[];
    const P={potezi:0,plan:[],pumpa:0,pumpaPuna:36,stan:0,sat:0,satOd:3,mreza:null,tok:null,tokT:0,dah:null,pak:0};
    const kamera={x:.5,y:.5,z:1,odx:.5,ody:.5,odz:1,dox:.5,doy:.5,doz:1,p:1};
    const scn={lik:1,likDo:1,likOd:1,likT:0,likTraje:1,slavi:0,vozi:0,reka:0,uljezTres:0,guta:0,traka:null,kucaj:0,brojPop:[],uljezPao:false,cipPop:{},tovarPun:{},pumpaPop:0,poteziPop:0,poteziBoja:0,sjajT:0};
    let tres=0,manjePokreta=false,poslSad=0;
    const api={na:null};
    const javi=(sta,a,b)=>{if(api.na)try{api.na(sta,a,b);}catch(e){}};
    try{manjePokreta=window.matchMedia('(prefers-reduced-motion: reduce)').matches;}catch(e){}

    // ---------- распоред ----------
    function raspored(){
      const pad=Math.max(5,Math.min(12,Math.round(Math.min(w,h)*.018))),okv=Math.round(stegni(Math.min(w,h)*.012,4,9));
      let tab,hud,scena,vrh=null;
      if(h>=w*1.02){
        const hudH=stegni(Math.round(w*.135),40,66);
        let c=Math.floor(Math.min((w-2*pad-2*okv)/W,(h-3*pad-hudH-12-Math.max(96,h*.2)-2*okv)/H));c=Math.max(18,c);
        const bw=W*c+2*okv,bh=H*c+2*okv;
        let sh=h-2*pad-bh-hudH-12;const najv=Math.round(w*.92);let gore=pad;
        if(sh>najv){gore+=Math.round((sh-najv)/2);sh=najv;}
        scena={x:pad,y:gore,w:w-2*pad,h:sh};
        hud={x:pad,y:scena.y+sh+6,w:w-2*pad,h:hudH};
        tab={x:Math.round((w-bw)/2),y:hud.y+hudH+6,w:bw,h:bh,c,okv};
      }else{
        const hudH=stegni(Math.round(h*.15),40,64);
        let c=Math.floor(Math.min((h-2*pad-2*okv)/H,(w-2*pad-10)*.54/W));c=Math.max(18,c);
        const bw=W*c+2*okv,bh=H*c+2*okv;
        const levo=Math.max(120,Math.min(w-2*pad-bw-10,Math.round(bw*1.3)));
        const uk=levo+10+bw,x0=Math.max(pad,Math.round((w-uk)/2)),y0=Math.round((h-bh)/2);
        tab={x:x0+levo+10,y:y0,w:bw,h:bh,c,okv};
        scena={x:x0,y:y0+gore,w:levo,h:bh-hudH-6-gore};
        hud={x:x0,y:y0+bh-hudH,w:levo,h:hudH};
        vrh={x:x0,y:y0,w:levo,h:gore};
      }
      R={pad,tab,hud,scena,vrh};podloga=null;
      const pw=x=>tab.c*x*dpr,Z=TM.SIR;
      TK.zagrej(TT.VRSTE.map(v=>[v,9,pw(1.14),true]).concat([['prah',1,pw(1.14),true],['mreza',1,pw(.99)],['vrata',1,pw(1.15)],['paket',1,pw(1.14),true],['gutac',20,pw(Z.gutac)],['munja',12,pw(Z.munja)],['vihor',24,pw(Z.vihor)],['vatra',20,pw(Z.vatra)],['plamen',10,pw(1.25)],['spirala',1,pw(3.6)],['spirala',1,pw(2.6)]]));
      // тачке у призору
      const S=scena,m=Math.min(S.w,S.h*1.5);
      R.lik={x:S.x+S.w*.745,y:S.y+S.h*.335,r:stegni(Math.min(S.h*.235,S.w*.15),20,84)};
      R.camac={x:S.x+S.w*.225,y:S.y+S.h*.835,v:stegni(Math.min(S.h*.36,S.w*.23),26,112)};
      R.m=m;
      R.hudT={srce:{x:hud.x+hud.h*.55,y:hud.y+hud.h*.5,r:hud.h*.34},cip:{}};
    }
    function velicina(sw,sh,o){ // o.gore: колико места изнад призора остаје за дугмад (положен телефон)
      gore=o&&o.gore?o.gore:0;
      w=Math.max(120,Math.round(sw));h=Math.max(120,Math.round(sh));dpr=Math.min(window.devicePixelRatio||1,2);
      platno.width=Math.round(w*dpr);platno.height=Math.round(h*dpr);platno.style.width=w+'px';platno.style.height=h+'px';
      raspored();
    }
    const sredina=i=>({x:R.tab.x+R.tab.okv+(TT.X(i)+.5)*R.tab.c,y:R.tab.y+R.tab.okv+(TT.Y(i)+.5)*R.tab.c});
    function poljeNa(px,py){const t=R.tab,x=Math.floor((px-t.x-t.okv)/t.c),y=Math.floor((py-t.y-t.okv)/t.c);return(x<0||y<0||x>=W||y>=H||(s&&!s.obl.ima[TT.I(x,y)]))?-1:TT.I(x,y);}
    /* Обрис табле у облику: темена редом у смеру казаљке, сва померена за d упоље. (x0,y0) је горњи леви угао мреже. */
    function obris(d,x0,y0){
      const o=s?s.obl:TT.oblikOd(null),c=R.tab.c,V=[];
      for(let x=0;x<W;x++)V.push([x,o.vrh[x]],[x+1,o.vrh[x]]);
      for(let x=W-1;x>=0;x--)V.push([x+1,o.dno[x]+1],[x,o.dno[x]+1]);
      for(let i=0;V.length>4&&i<V.length;){ // два иста темена, или средње од три на истој правој, испадају
        const a=V[(i+V.length-1)%V.length],b=V[i],q=V[(i+1)%V.length];
        if((a[0]===b[0]&&b[0]===q[0])||(a[1]===b[1]&&b[1]===q[1])){V.splice(i,1);i=Math.max(0,i-2);}else i++;
      }
      return V.map((b,i)=>{const a=V[(i+V.length-1)%V.length],q=V[(i+1)%V.length],ux=Math.sign(b[0]-a[0]),uy=Math.sign(b[1]-a[1]),ix=Math.sign(q[0]-b[0]),iy=Math.sign(q[1]-b[1]);
        return[x0+b[0]*c+(uy+iy)*d,y0+b[1]*c-(ux+ix)*d];});
    }
    function putanja(g,V,r){ // затворена линија кроз темена, са заобљеним угловима
      const n=V.length,sr=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2],m=sr(V[n-1],V[0]);
      g.beginPath();g.moveTo(m[0],m[1]);
      for(let i=0;i<n;i++){const a=V[(i+n-1)%n],b=V[i],q=V[(i+1)%n],rr=Math.min(r,Math.hypot(b[0]-a[0],b[1]-a[1])/2,Math.hypot(q[0]-b[0],q[1]-b[1])/2);g.arcTo(b[0],b[1],q[0],q[1],rr);}
      g.closePath();
    }

    // ---------- нова игра ----------
    const vrstaIme=TT.imeVrste;
    function novaIgra(stanje,nivo){
      s=stanje;niv=nivo;podloga=null;kam.clear();red=[];tek=null;cestice=[];zetoni=[];natpisi=[];efekti=[];
      for(let i=0;i<TT.N;i++){const k=s.p[i];if(k)kam.set(k.id,{id:k.id,v:k.v,m:k.m,x:TT.X(i),y:TT.Y(i),s:1,a:1,r:0,dx:0,dy:0});}
      P.potezi=s.potezi;P.plan=s.plan.map(t=>t.n);P.pumpa=s.pumpa;P.pumpaPuna=s.pumpaPuna;P.stan=s.stan;P.sat=s.uljez?s.uljez.sat:0;P.satOd=s.uljez?s.uljez.satOd:3;
      const m=TN.MESTA[niv.stanice[0].mesto];
      Object.assign(kamera,{x:m.x,y:m.y,z:m.z,p:1});
      Object.assign(scn,{lik:0,likOd:0,likDo:1,likT:sad+250,likTraje:520,slavi:0,vozi:0,uljezTres:0,guta:0,traka:null,uljezPao:false,cipPop:{},tovarPun:{},pumpaPop:0,poteziPop:0});
      // улазак табле: каменчићи падају одозго
      for(const k of kam.values())k.ulaz={t0:sad+120+k.x*45+(H-1-k.y)*38,iz:k.y-H-1};
      P.mreza=null;P.tok=null;P.dah=null;P.pak=0;
      if(s.uvod.length){ // ветар на првој станици: сличице прво падну чисте, па их тек онда запраши
        for(const q of s.uvod)if(q.t==='vetar'||q.t==='paketi')for(const p of q.polja){const k=kam.get(p.id);if(k)k.v=p.bilo;}
        pusti([{t:'cekaj',traje:1000}].concat(s.uvod));
      }
    }
    function uskladi(){ // после корака: табла на екрану мора бити иста као у стању
      if(!s)return;
      const zivi=new Set();
      for(let i=0;i<TT.N;i++){const k=s.p[i];if(!k)continue;zivi.add(k.id);let q=kam.get(k.id);
        if(!q){q={id:k.id,s:1,a:1,r:0,dx:0,dy:0};kam.set(k.id,q);}
        q.v=k.v;q.m=k.m;q.x=TT.X(i);q.y=TT.Y(i);q.s=1;q.a=1;q.r=0;q.anim=null;q.b=k.b?1:0;q.bT=0;q.otv=0;}
      P.mreza=s.mreza?s.mreza.map(m=>m?{st:m,t0:0,t1:0}:null):null;P.tok=s.tok;P.pak=s.paketi||0;
      if(!s.dah)P.dah=null;else{if(!P.dah)P.dah={t0:0,tT:0,uT:0};Object.assign(P.dah,{polja:s.dah.polja,svakih:s.dah.svakih,sat:s.dah.sat});}
      for(const id of Array.from(kam.keys()))if(!zivi.has(id))kam.delete(id);
      P.potezi=s.potezi;P.pumpa=s.pumpa;P.stan=s.stan;
      if(!zetoni.length)P.plan=s.plan.map(t=>t.n);
    }

    // ---------- кораци ----------
    function pusti(koraci){for(const k of koraci)red.push(k);}
    function zauzet(){return !!tek||red.length>0;}
    function ciljZetona(kuda){
      if(kuda===-1)return{x:R.hudT.srce.x,y:R.hudT.srce.y,r:R.hudT.srce.r};
      const t=s.plan[kuda];
      if(t.stan===P.stan){const b=(R.baloni&&R.baloni[kuda])||R.balon||{x:R.lik.x,y:R.lik.y};return{x:b.x,y:b.y,r:R.lik.r*.5};}
      const c=R.hudT.cip[t.stan]||R.hudT.srce;return{x:c.x,y:c.y,r:c.r};
    }
    // Честице. oblik: kap, mehur, kocka, krh, zv, puf или ништа (светлећа тачка).
    const OBLIK={kis:'mehur',sec:'kocka',vod:'kap',kal:'krh',sve:'zv',hra:'kap',ips:'krh',prah:'puf'};
    function iskre(x,y,boja,n,jacina,oblik){
      if(manjePokreta)n=Math.ceil(n/3);
      for(let i=0;i<n;i++){const a=Math.random()*TAU,b=(.5+Math.random())*(jacina||1)*R.tab.c*.0042,puf=oblik==='puf';
        cestice.push({x,y,vx:Math.cos(a)*b*(puf?.45:1),vy:Math.sin(a)*b*(puf?.45:1)-R.tab.c*(oblik==='mehur'?.0022:.0012),g:oblik==='mehur'||puf?-R.tab.c*.000001:null,t0:sad,traje:(puf?520:380)+Math.random()*320,boja,
          r:R.tab.c*(puf?.13+Math.random()*.12:.05+Math.random()*.07),oblik:oblik||(Math.random()<.5?'zv':''),vrti:Math.random()*6});}
      if(cestice.length>500)cestice.splice(0,cestice.length-500);
    }
    function konfete(x,y,n){
      const boje=['#ffcc33','#ff6b6b','#62c6ff','#a865f5','#6fdc7a','#fff'];
      for(let i=0;i<(manjePokreta?6:n);i++){const a=-Math.PI/2+(Math.random()-.5)*2.4,b=R.m*(.0012+Math.random()*.0016);
        cestice.push({x,y,vx:Math.cos(a)*b,vy:Math.sin(a)*b,g:R.m*.0000034,t0:sad,traje:900+Math.random()*700,boja:boje[i%boje.length],r:R.m*(.008+Math.random()*.01),kvadrat:true,vrti:Math.random()*6});}
    }
    function natpis(tekst,x,y,vel,boja,traje){natpisi.push({tekst,x,y,vel,boja:boja||'#fff',t0:sad,traje:traje||900});}

    function pocni(k){
      k.t0=sad;
      const c=R.tab.c;
      switch(k.t){
        case 'zamena':{
          k.traje=170;const A=kam.get(k.ida),B=kam.get(k.idb);
          if(A)A.anim={vrsta:'idi',t0:sad,traje:170,x0:A.x,y0:A.y,x1:TT.X(k.b),y1:TT.Y(k.b)};
          if(B)B.anim={vrsta:'idi',t0:sad,traje:170,x0:B.x,y0:B.y,x1:TT.X(k.a),y1:TT.Y(k.a)};
          P.potezi=k.potezi;scn.poteziPop=sad;javi('zamena');break;}
        case 'klik':{k.traje=130;const q=kam.get(k.id);if(q)q.anim={vrsta:'okini',t0:sad,traje:130};P.potezi=k.potezi;scn.poteziPop=sad;javi('klik-moc',k.m);break;}
        case 'cisti':pocniCiscenje(k);break;
        case 'sami':k.traje=520;natpis('Гутачи помажу!',R.tab.x+R.tab.w/2,R.tab.y+R.tab.h*.4,c*.5,TM.MOC[5].boja,1100);break;
        case 'pad':{
          let najd=0;
          for(const m of k.pomeraji){const q=kam.get(m.id);if(!q)continue;const d=TT.Y(m.u)-TT.Y(m.iz),tr=130+95*Math.sqrt(d);q.anim={vrsta:'pad',t0:sad,traje:tr,y0:TT.Y(m.iz),y1:TT.Y(m.u)};q.x=TT.X(m.u);najd=Math.max(najd,tr);}
          for(const n of k.novi){const d=n.iznad,tr=130+95*Math.sqrt(d);const q={id:n.id,v:n.v,m:n.m,x:TT.X(n.u),y:TT.Y(n.u)-d,s:1,a:1,r:0,dx:0,dy:0,anim:{vrsta:'pad',t0:sad+40,traje:tr,y0:TT.Y(n.u)-d,y1:TT.Y(n.u)}};kam.set(n.id,q);najd=Math.max(najd,tr+40);}
          k.traje=najd+30;k.zvuk=false;break;}
        case 'mesaj':{
          k.traje=620;for(const m of k.raspored){const q=kam.get(m.id);if(!q)continue;q.anim={vrsta:'mesaj',t0:sad,traje:600,x0:q.x,y0:q.y,x1:TT.X(m.u),y1:TT.Y(m.u),v1:m.v};}
          natpis('Мешам!',R.tab.x+R.tab.w/2,R.tab.y+R.tab.h/2,c*.6,'#fff',800);javi('mesaj');break;}
        case 'sat':k.traje=140;P.sat=k.sat;scn.uljezTres=sad;javi('sat',k.sat);break;
        case 'brlja':{
          k.traje=760;scn.uljezTres=sad;
          for(const p of k.polja){const o=sredina(p.i),d=Math.hypot(o.x-R.lik.x,o.y-R.lik.y);
            zetoni.push({v:'prah',x0:R.lik.x,y0:R.lik.y,x1:o.x,y1:o.y,cx:(o.x+R.lik.x)/2+(Math.random()-.5)*d*.5,cy:Math.min(o.y,R.lik.y)-d*.12,t0:sad+80+Math.random()*120,traje:430,kuda:-9,id:p.id,vel:.7,trag:[]});}
          natpis('Прашина!',R.scena.x+R.scena.w*.36,R.scena.y+R.scena.h*.45,stegni(R.lik.r*.5,14,30),'#fff1dc',1000);javi('brlja');break;}
        case 'vetar':{
          k.traje=980;const T=R.tab;
          efekti.push({vrsta:'vetar',t0:sad,traje:1050,x0:T.x,x1:T.x+T.w,y0:T.y,y1:T.y+T.h,gore:true});
          for(const p of k.polja){const o=sredina(p.i),x0=T.x-c*(.8+Math.random()),y0=o.y+(Math.random()-.5)*c*3,d=o.x-x0;
            zetoni.push({v:'prah',x0,y0,x1:o.x,y1:o.y,cx:x0+d*.5,cy:Math.min(y0,o.y)-c*(.6+Math.random()),t0:sad+120+d*.55,traje:380+d*.35,kuda:-9,id:p.id,vel:.7,trag:[]});}
          natpis('Ветар!',T.x+T.w/2,T.y+T.h*.45,c*.66,'#fff1dc',950);javi('vetar');break;}
        case 'pometi':{ // станица је добила своје: Метлари очисте и остатак
          k.traje=430+k.polja.length*70;
          k.polja.forEach((p,j)=>{const q=kam.get(p.id),o=sredina(p.i);if(!q)return;q.anim={vrsta:'pometi',t0:sad+j*70,traje:380,v1:p.v};efekti.push({vrsta:'iskre',t0:sad+j*70+120,traje:1,x:o.x,y:o.y,boja:'#cdbfae',n:9,jac:1.5,oblik:'puf'});});
          javi('pometi');break;}
        case 'cekaj':break;
        case 'mreza':{ // Зидари исплету мрежу, поље по поље од средине
          P.mreza=new Array(TT.N).fill(null);let naj=0;
          for(const i of k.polja){const d=60*Math.hypot(TT.X(i)-3,TT.Y(i)-2.5);naj=Math.max(naj,d);P.mreza[i]={st:1,t0:sad+d,t1:0};}
          k.traje=naj+420;natpis('Мрежа!',R.tab.x+R.tab.w/2,R.tab.y+R.tab.h*.45,c*.62,'#fff0cc',950);javi('mreza');break;}
        case 'vrata':{
          k.polja.forEach((p,j)=>{const q=kam.get(p.id);if(q){q.b=1;q.bT=sad+j*55;q.otv=0;}});
          k.traje=k.polja.length*55+380;natpis('Врата!',R.tab.x+R.tab.w/2,R.tab.y+R.tab.h*.45,c*.62,'#ffdf80',950);javi('vrata');break;}
        case 'otkljucaj':k.traje=380;for(const p of k.polja){const q=kam.get(p.id);if(q)q.otv=sad;}javi('otkljucaj');break;
        case 'tokPocni':k.traje=620;P.tok=k.tok;P.tokT=sad;natpis('Река тече!',R.tab.x+R.tab.w/2,R.tab.y+R.tab.h*.45,c*.58,'#ffc2c2',1000);javi('tok-pocni');break;
        case 'paketi':{ // обичне сличице се претворе у пакете
          k.traje=620+k.polja.length*60;P.pak=k.polja.length;
          k.polja.forEach((p,j)=>{const q=kam.get(p.id),o=sredina(p.i);if(q){q.v=TT.PAKET;q.anim={vrsta:'rodi',t0:sad+j*60,traje:380};}
            efekti.push({vrsta:'iskre',t0:sad+j*60+120,traje:1,x:o.x,y:o.y,boja:'#ffd59a',n:10,jac:1.5,oblik:'zv'});});
          natpis(k.polja.length>1?'Пакети!':'Пакет!',R.tab.x+R.tab.w/2,R.tab.y+R.tab.h*.45,c*.62,'#ffd59a',1000);javi('paketi');break;}
        case 'isporuka':{ // са дна табле испадне и одлети житељу
          k.traje=420;
          k.polja.forEach((p,j)=>{const q=kam.get(p.id),o=sredina(p.i);if(q)q.anim={vrsta:'izadji',t0:sad+j*60,traje:300};
            efekti.push({vrsta:'iskre',t0:sad+j*60+180,traje:1,x:o.x,y:o.y+c*.5,boja:'#ffd59a',n:12,jac:1.6,oblik:'zv'});
            if(p.kuda>=0){const cilj=ciljZetona(p.kuda),d=Math.hypot(cilj.x-o.x,cilj.y-o.y),st=o.x<R.tab.x+R.tab.w/2?-1:1;
              zetoni.push({v:'paket',x0:o.x,y0:o.y+c*.6,x1:cilj.x,y1:cilj.y,cx:(o.x+cilj.x)/2+st*d*.35,cy:(o.y+cilj.y)/2,t0:sad+j*60+200,traje:760,kuda:p.kuda,vel:.72,trag:[]});}});
          javi('isporuka',k.polja.length);break;}
        case 'dahPocni':k.traje=700;P.dah={polja:k.polja,svakih:k.svakih,sat:k.sat,t0:sad,tT:0,uT:0};natpis('Мехови дишу!',R.tab.x+R.tab.w/2,R.tab.y+R.tab.h*.45,c*.55,'#9ff5ec',1000);javi('dah-pocni',k.svakih);break;
        case 'dah':k.traje=150;if(P.dah){P.dah.sat=k.sat;P.dah.tT=sad;}javi('dah',k.sat);break;
        case 'udah':{
          k.traje=620;if(P.dah){P.dah.sat=0;P.dah.uT=sad;for(const i of P.dah.polja){const o=sredina(i);efekti.push({vrsta:'iskre',t0:sad+230,traje:1,x:o.x,y:o.y,boja:'#9ff5ec',n:8,jac:1.3,oblik:'mehur'});}}
          for(const p of k.polja){const q=kam.get(p.id);if(q)q.anim={vrsta:'udahni',t0:sad,traje:540,v1:p.v};}
          natpis('Удах!',R.tab.x+R.tab.w/2,R.tab.y+R.tab.h*.6,c*.66,'#9ff5ec',950);javi('udah');break;}
        case 'tok':{
          k.traje=360;
          for(const m of k.pomeraji){const q=kam.get(m.id);if(!q)continue;q.anim={vrsta:m.krug?'krug':'plovi',t0:sad,traje:340,x0:TT.X(m.iz),x1:TT.X(m.u),smer:k.smer};}
          if(!k.zvuk){k.zvuk=true;javi('tok');}break;}
        case 'stanica':{
          k.traje=k.uljez?1250:k.poslednja?900:780;
          const st=niv.stanice[k.stan];scn.slavi=sad;
          s.plan.forEach((t,i)=>{if(t.stan===k.stan)P.plan[i]=0;});
          if(k.uljez){scn.guta=sad;scn.uljezPao=true;const z=TN.ZITELJI[st.guta];scn.traka={ime:st.guta,tekst:z?z.o:'',t0:sad+1150,traje:4600};}
          else{const ko=st.prica||st.ko[0].z,z=TN.ZITELJI[ko];scn.traka={ime:ko,tekst:z?z.o:'',t0:sad+150,traje:4600};konfete(R.lik.x,R.lik.y-R.lik.r*.4,26);}
          P.tok=null;P.dah=null;P.pak=0;scn.cipPop[k.stan]=sad;javi('stanica',k.uljez?'uljez':'zitelj',k.stan);break;}
        case 'putuj':{
          P.mreza=null;k.traje=1500;const m=TN.MESTA[niv.stanice[k.stan].mesto];
          Object.assign(kamera,{odx:kamera.x,ody:kamera.y,odz:kamera.z,dox:m.x,doy:m.y,doz:m.z,p:0});
          Object.assign(scn,{likOd:scn.lik,likDo:0,likT:sad,likTraje:260,vozi:sad});k.stigao=false;
          javi('putuj');break;}
        case 'pumpa':{
          k.traje=520;P.potezi=k.potezi;P.pumpa=P.pumpaPuna;scn.pumpaPop=sad;scn.poteziPop=sad;scn.poteziBoja=sad;
          const t=R.hudT.srce;natpis('+'+k.plus+' потеза',t.x+t.r*2.2,t.y-t.r*1.3,R.hud.h*.42,'#7dffa0',1300);
          for(let i=0;i<10;i++)iskre(t.x,t.y,'#ff9a9a',1,1.4);javi('pumpa');break;}
        case 'kraj':{
          k.traje=k.ishod==='uspeh'?1500:650;
          if(k.ishod==='uspeh'){for(let i=0;i<5;i++)efekti.push({vrsta:'vatromet',t0:sad+i*230,traje:1,x:R.scena.x+R.scena.w*(.2+.6*Math.random()),y:R.scena.y+R.scena.h*(.2+.4*Math.random())});scn.slavi=sad;}
          javi('kraj-pocetak',k.ishod);break;}
        default:k.traje=0;
      }
    }
    /* Чишћење: сваки ефекат почне кад га његов изазивач стигне (rod), а свако поље нестане кад га његов ефекат погоди (ef).
       Тако се види ланац: муња погоди вихор, вихор усиса ватру, ватра крене… */
    function pocniCiscenje(k){
      const c=R.tab.c,E=k.efekti,t0=[],skokT=[],T=R.tab,tab={x0:T.x+T.okv,y0:T.y+T.okv,x1:T.x+T.okv+W*c,y1:T.y+T.okv+H*c};
      const raz=(i,j)=>{const a=sredina(i),b=sredina(j);return Math.hypot(a.x-b.x,a.y-b.y)/c;};
      const pogodak=(j,i)=>{ // за колико ms од почетка корака ефекат j стигне до поља i
        const e=E[j],d=raz(e.iz,i);
        if(e.vrsta==='red'||e.vrsta==='kol'||e.vrsta==='krst')return t0[j]+70+d*22;
        if(e.vrsta==='krst3')return t0[j]+190+d*24;
        if(e.vrsta==='vihor'||e.vrsta==='veliki')return t0[j]+60+d*36;
        if(e.vrsta==='vatra'){const r=e.polja.indexOf(i);return d<.1?t0[j]:t0[j]+150+Math.min(r,14)*36+300;}
        if(e.vrsta==='sve')return t0[j]+90+d*75;
        if(e.vrsta==='gutac')return t0[j]+110+skokT[j]+(i===e.cilj?0:70+Math.max(0,e.polja.indexOf(i))*34);   // прво циљ, па усиса и суседне
        return t0[j];
      };
      const zakazi=(t,sta,a)=>efekti.push({vrsta:'javi',t0:sad+t,traje:1,sta,a});
      const potres=(t,j)=>efekti.push({vrsta:'potres',t0:sad+t,traje:1,j});
      const prstenak=(t,x,y,boja,r)=>efekti.push({vrsta:'krug',t0:sad+t,traje:420,x,y,boja,r:r*c});
      let kraj=250;const pre={};
      E.forEach((e,j)=>{
        const o=sredina(e.iz),kljuc=e.rod+'|'+e.iz;pre[kljuc]=(pre[kljuc]||0)+1;
        t0[j]=(e.rod<0?0:pogodak(e.rod,e.iz)+30)+(e.vrsta==='gutac'?(pre[kljuc]-1)*150:0);
        const t=t0[j];
        if(e.vrsta==='red'||e.vrsta==='kol'||e.vrsta==='krst'||e.vrsta==='krst3'){
          const pravci=[],jos=e.vrsta==='krst3'?[-1,0,1]:[0];
          for(const q of jos){const y=o.y+q*c,x=o.x+q*c,ix=TT.X(e.iz)+q,iy=TT.Y(e.iz)+q;
            if(e.vrsta!=='kol'&&iy>=0&&iy<H){let a=W,b=-1;for(let j=0;j<W;j++)if(s.obl.ima[TT.I(j,iy)]){a=Math.min(a,j);b=j;}pravci.push({vod:true,y,a0:tab.x0+a*c,a1:tab.x0+(b+1)*c});}
            if(e.vrsta!=='red'&&ix>=0&&ix<W)pravci.push({vod:false,x,a0:tab.y0+s.obl.vrh[ix]*c,a1:tab.y0+(s.obl.dno[ix]+1)*c});}
          const kas=e.vrsta==='krst3'?120:0;
          if(kas)efekti.push({vrsta:'vihor',t0:sad+t,traje:520,iz:o,r:1.7});
          efekti.push({vrsta:'munja',t0:sad+t+kas,traje:430,iz:o,pravci,tab});potres(t+60+kas,e.vrsta==='krst3'?9:e.vrsta==='krst'?7:5);
          kraj=Math.max(kraj,t+kas+330);
        }else if(e.vrsta==='vihor'||e.vrsta==='veliki'){
          const r=e.vrsta==='veliki'?2.9:1.8,tr=e.vrsta==='veliki'?680:540;
          efekti.push({vrsta:'vihor',t0:sad+t,traje:tr,iz:o,r});efekti.push({vrsta:'vihorNapred',t0:sad+t,traje:tr,iz:o,r,gore:true});
          prstenak(t+tr*.8,o.x,o.y,'#9dffdc',r*.9);potres(t+tr*.8,e.vrsta==='veliki'?9:6);kraj=Math.max(kraj,t+tr-20);
        }else if(e.vrsta==='vatra'){
          const zrna=e.polja.map((i,r)=>{const q=sredina(i);return{i,x:q.x,y:q.y,t0:150+Math.min(r,14)*36,traje:300};}).filter(z=>z.i!==e.iz);
          const gasi=zrna.length?zrna[zrna.length-1].t0+60:200;
          efekti.push({vrsta:'vatra',t0:sad+t,traje:gasi+330,iz:o,zrna,gasi});
          efekti.push({vrsta:'plane',t0:sad+t+gasi,traje:380,x:o.x,y:o.y,sk:1.5});prstenak(t+gasi,o.x,o.y,'#ffb04a',1.5);potres(t+gasi,8);kraj=Math.max(kraj,t+gasi+180);
        }else if(e.vrsta==='sve'){
          efekti.push({vrsta:'talas',t0:sad+t,traje:90+(W+H)*.62*75,iz:o});efekti.push({vrsta:'plane',t0:sad+t,traje:500,x:o.x,y:o.y,sk:2.4});potres(t+40,12);potres(t+260,12);
        }else if(e.vrsta==='gutac'){
          const cilj=e.cilj>=0?sredina(e.cilj):null,d=e.cilj>=0?raz(e.iz,e.cilj):0;skokT[j]=cilj?430+Math.min(8,d)*30:260;
          efekti.push({vrsta:'gutac',t0:sad+t,traje:110+skokT[j]+(e.polja.length>1?620:460),iz:o,cilj,skok:skokT[j],nosi:e.nosi,jos:e.polja.length-1,gore:true});
          const sl=t+110+skokT[j];zakazi(sl-20,'am');potres(sl,4);
          if(cilj){prstenak(sl,cilj.x,cilj.y+c*.1,'#ffd7e8',.95);efekti.push({vrsta:'natpis',t0:sad+sl+30,traje:1,tekst:'Ам!',x:cilj.x+(cilj.x>R.tab.x+R.tab.w*.6?-1:1)*c*.62,y:cilj.y-c*.35,vel:c*.36,boja:'#fff',kol:650});}
          kraj=Math.max(kraj,sl+(e.polja.length>1?350:190));
        }
        zakazi(t,'moc',e.vrsta);
      });
      // група која рађа моћ: сличице се слију у поље где ће се моћ појавити
      const slije=new Map();for(const q of k.grupe)if(q.novi)for(const i of q.polja)slije.set(i,q.novi.i);
      let j=0;
      for(const u of k.uklonjeno){
        const q=kam.get(u.id),o=sredina(u.i),ime=vrstaIme(u.v),e=u.ef>=0?E[u.ef]:null,kad=e?Math.max(0,pogodak(u.ef,u.i)):0;
        const boja=TK.BOJE[ime]?TK.BOJE[ime][4]:'#fff',cvece=(t,n,jac)=>efekti.push({vrsta:'iskre',t0:sad+t,traje:1,x:o.x,y:o.y,boja,n,jac,oblik:OBLIK[ime]});
        let nestane=kad+120;
        if(q){
          if(u.v===TT.GUTAC||u.v===TT.VATRA){const n=E.findIndex(x=>x.iz===u.i&&(u.v===TT.GUTAC?x.vrsta==='gutac':x.vrsta==='vatra'||x.vrsta==='sve'));q.anim={vrsta:'nestani',t0:sad+(n>=0?t0[n]:kad),traje:1};}   // од тог тренутка их црта ефекат
          else if(!e){
            if(slije.has(u.i)){const s=slije.get(u.i);q.anim={vrsta:'slij',t0:sad,traje:210,x1:TT.X(s),y1:TT.Y(s)};}
            else{q.anim={vrsta:'puc',t0:sad,traje:250};cvece(30,7,1);}
          }else if(e.vrsta==='vihor'||e.vrsta==='veliki'){
            const tr=e.vrsta==='veliki'?560:430;q.anim={vrsta:'vrtlog',t0:sad+kad,traje:Math.max(160,t0[u.ef]+tr-kad),cx:TT.X(e.iz),cy:TT.Y(e.iz)};nestane=t0[u.ef]+tr-60;
            if(u.i===e.iz)q.anim={vrsta:'puc',t0:sad+t0[u.ef]+80,traje:300};
          }else if(e.vrsta==='vatra'||e.vrsta==='sve'){q.anim={vrsta:'plamti',t0:sad+kad,traje:260};efekti.push({vrsta:'plane',t0:sad+kad,traje:360,x:o.x,y:o.y,faza:u.i%10});efekti.push({vrsta:'iskre',t0:sad+kad+40,traje:1,x:o.x,y:o.y,boja:'#ffb04a',n:4,jac:1.2});cvece(kad+60,3,1);}
          else if(e.vrsta==='gutac'&&u.i!==e.cilj){q.anim={vrsta:'usisan',t0:sad+kad-90,traje:210,cx:TT.X(e.cilj),cy:TT.Y(e.cilj)};nestane=kad+60;}
          else if(e.vrsta==='gutac'){q.anim={vrsta:'progutan',t0:sad+kad-70,traje:130};nestane=kad;}
          else{q.anim={vrsta:'munjom',t0:sad+kad,traje:250};cvece(kad+70,5,1.3);efekti.push({vrsta:'iskre',t0:sad+kad+40,traje:1,x:o.x,y:o.y,boja:'#bfeaff',n:3,jac:1.6});}
        }
        kraj=Math.max(kraj,nestane+130);
        if(u.kuda>=-1&&(u.v>=0||u.v===TT.PRAH)){
          const cilj=ciljZetona(u.kuda),vis=u.kuda===-1;
          const ugao=Math.atan2(cilj.y-o.y,cilj.x-o.x)+(Math.random()<.5?1:-1)*(0.5+Math.random()*.6),d=Math.hypot(cilj.x-o.x,cilj.y-o.y);
          zetoni.push({v:ime,x0:o.x,y0:o.y,x1:cilj.x+(Math.random()-.5)*cilj.r*.5,y1:cilj.y+(Math.random()-.5)*cilj.r*.5,cx:o.x+Math.cos(ugao)*d*.45,cy:o.y+Math.sin(ugao)*d*.45,
            t0:sad+(e?nestane:130)+(e?(j%6)*14:j*26)+(e&&e.vrsta==='gutac'?330:0),traje:vis?460:520+Math.random()*120,kuda:u.kuda,vel:vis?.34:.56,trag:[],okr:Math.random()*6});
          j++;
        }
      }
      // мрежа се попуни, врата се отворе: сваки у тренутку кад га његов ефекат погоди
      const leti=(u,ime,kad)=>{if(u.kuda<0)return;const o=sredina(u.i),cilj=ciljZetona(u.kuda),d=Math.hypot(cilj.x-o.x,cilj.y-o.y);
        zetoni.push({v:ime,x0:o.x,y0:o.y,x1:cilj.x,y1:cilj.y,cx:(o.x+cilj.x)/2+(Math.random()-.5)*d*.5,cy:Math.min(o.y,cilj.y)-d*.12,t0:sad+kad,traje:560+Math.random()*120,kuda:u.kuda,vel:.5,trag:[]});};
      k.mreza.forEach((u,n)=>{const kad=(u.ef>=0?Math.max(0,pogodak(u.ef,u.i)):60)+n*18,o=sredina(u.i);if(P.mreza&&P.mreza[u.i])Object.assign(P.mreza[u.i],{st:2,t1:sad+kad});
        efekti.push({vrsta:'iskre',t0:sad+kad,traje:1,x:o.x,y:o.y,boja:'#fff0cc',n:5,jac:1,oblik:'zv'});leti(u,'mreza',kad+90);kraj=Math.max(kraj,kad+260);});
      k.vrata.forEach((u,n)=>{const kad=(u.ef>=0?Math.max(0,pogodak(u.ef,u.i)):70)+n*40,o=sredina(u.i),q=kam.get(u.id);if(q)q.otv=sad+kad;
        efekti.push({vrsta:'iskre',t0:sad+kad,traje:1,x:o.x,y:o.y,boja:'#ffdf80',n:9,jac:1.3,oblik:'zv'});zakazi(kad,'otkljucaj');leti(u,'vrata',kad+120);kraj=Math.max(kraj,kad+380);});
      for(const n of k.novi){const o=sredina(n.i),M=TM.MOC[n.m],kad=190;
        kam.set(n.id,{id:n.id,v:n.v,m:n.m,x:TT.X(n.i),y:TT.Y(n.i),s:0,a:1,r:0,dx:0,dy:0,anim:{vrsta:'rodi',t0:sad+kad,traje:360}});
        efekti.push({vrsta:'nastanak',t0:sad+kad,traje:520,x:o.x,y:o.y,m:n.m});
        const vel=stegni(c*.44,17,46);g.font='800 '+vel+'px '+SLOVA;const pola=g.measureText(M.ime+'!').width*.56;
        efekti.push({vrsta:'natpis',t0:sad+kad+40,traje:1,tekst:M.ime+'!',x:stegni(o.x,pola+2,w-pola-2),y:Math.max(o.y-c*.55,vel),vel,boja:M.boja,kol:1150});
        kraj=Math.max(kraj,kad+400);}
      if(k.novi.length)zakazi(190,'stvorena',k.novi[0].m);
      if(k.talas>=2){const t=R.tab;natpis('×'+k.talas+(REC[Math.min(k.talas,REC.length-1)]?' '+REC[Math.min(k.talas,REC.length-1)]:''),t.x+t.w/2,t.y+t.h*.42,c*(.5+Math.min(k.talas,6)*.045),'#ffe03a',950);}
      k.traje=kraj;javi('spoj',k.talas,k.uklonjeno.length);
    }
    function zavrsi(k){
      switch(k.t){
        case 'zamena':{const A=kam.get(k.ida),B=kam.get(k.idb);if(A){A.x=TT.X(k.b);A.y=TT.Y(k.b);A.anim=null;}if(B){B.x=TT.X(k.a);B.y=TT.Y(k.a);B.anim=null;}break;}
        case 'cisti':for(const u of k.uklonjeno)kam.delete(u.id);for(const n of k.novi){const q=kam.get(n.id);if(q){q.s=1;if(!q.anim||q.anim.vrsta!=='rodi')q.anim=null;}}break;
        case 'pad':for(const m of k.pomeraji){const q=kam.get(m.id);if(q){q.y=TT.Y(m.u);q.anim=null;q.sletT=sad;}}for(const n of k.novi){const q=kam.get(n.id);if(q){q.y=TT.Y(n.u);q.anim=null;q.sletT=sad;}}javi('pad');break;
        case 'mesaj':for(const m of k.raspored){const q=kam.get(m.id);if(q){q.x=TT.X(m.u);q.y=TT.Y(m.u);q.v=m.v;q.r=0;q.anim=null;}}break;
        case 'brlja':case 'vetar':for(const p of k.polja){const q=kam.get(p.id);if(q&&q.v!==TT.PRAH){q.v=TT.PRAH;q.m=0;}}if(k.t==='brlja')P.sat=k.sat;break;
        case 'pometi':for(const p of k.polja){const q=kam.get(p.id);if(q){q.v=p.v;q.anim=null;}}break;
        case 'isporuka':for(const p of k.polja)kam.delete(p.id);break;
        case 'udah':for(const p of k.polja){const q=kam.get(p.id);if(q){q.v=p.v;q.anim=null;}}if(P.dah)P.dah.sat=k.sat;break;
        case 'putuj':{kamera.p=1;kamera.x=kamera.dox;kamera.y=kamera.doy;kamera.z=kamera.doz;stigni(k);break;}
        case 'tok':for(const m of k.pomeraji){const q=kam.get(m.id);if(q){q.x=TT.X(m.u);q.anim=null;}}break;
        case 'pumpa':P.pumpa=k.pumpa;break;
        case 'kraj':javi('kraj',k.ishod,k.zvezde);break;
      }
    }
    function stigni(k){
      if(k.stigao)return;k.stigao=true;P.stan=k.stan;scn.uljezPao=false;scn.guta=0;
      if(k.uljez){P.sat=k.uljez.sat;P.satOd=k.uljez.satOd;}
      Object.assign(scn,{likOd:0,likDo:1,likT:sad,likTraje:480});
      // истовар: товар из чамца иде житељу
      s.plan.forEach((t,i)=>{if(t.stan!==k.stan)return;const imao=t.od-P.plan[i];if(imao>0){scn.brojPop.push({i,od:t.od,doo:P.plan[i],t0:sad+300,traje:Math.min(900,200+imao*60)});
        const c=R.hudT.cip[k.stan];if(c)for(let j=0;j<Math.min(imao,8);j++)zetoni.push({v:vrstaIme(t.v),x0:c.x,y0:c.y,x1:R.lik.x-R.lik.r*1.5,y1:R.lik.y,cx:(c.x+R.lik.x)/2,cy:Math.min(c.y,R.lik.y)-R.scena.h*.3,t0:sad+300+j*70,traje:520,kuda:-8,vel:.5,trag:[]});}});
      javi('stigao',k.stan);
    }
    function korak(){
      // ток корака
      let krug_=0;
      while(krug_++<20){
        if(!tek){if(!red.length)break;tek=red.shift();pocni(tek);}
        if(tek.t==='putuj'){
          const p=stegni((sad-tek.t0)/tek.traje,0,1),e=tamoAmo(p);
          kamera.p=p;kamera.x=lerp(kamera.odx,kamera.dox,e);kamera.y=lerp(kamera.ody,kamera.doy,e);kamera.z=lerp(kamera.odz,kamera.doz,e)*(1-.22*Math.sin(Math.PI*p));
          if(p>.72&&!tek.stigao)stigni(tek);
        }
        if(sad-tek.t0>=tek.traje){zavrsi(tek);tek=null;if(!red.length){uskladi();javi('slobodno');}continue;}
        break;
      }
    }
    function odbij(a,b){ // замена која не даје низ: каменчићи се примакну и врате
      const A=s.p[a]&&kam.get(s.p[a].id),B=s.p[b]&&kam.get(s.p[b].id);
      if(A)A.anim={vrsta:'odbij',t0:sad,traje:300,kx:TT.X(b)-TT.X(a),ky:TT.Y(b)-TT.Y(a)};
      if(B)B.anim={vrsta:'odbij',t0:sad,traje:300,kx:TT.X(a)-TT.X(b),ky:TT.Y(a)-TT.Y(b)};
    }

    function zakljucana(i){const k=s.p[i],q=k&&kam.get(k.id);if(q&&!q.anim)q.anim={vrsta:'tresi',t0:sad,traje:320};}   // додир на врата

    // ---------- призор ----------
    function crtajMapu(S,t){
      const im=slike.mapa;
      if(!im||!im.complete||!im.naturalWidth){const gr=g.createLinearGradient(0,S.y,0,S.y+S.h);gr.addColorStop(0,'#e9c58c');gr.addColorStop(1,'#a9713f');g.fillStyle=gr;g.fillRect(S.x,S.y,S.w,S.h);return;}
      const MW=im.naturalWidth,MH=im.naturalHeight;
      let vw=MW*.42/kamera.z,vh=vw*S.h/S.w;
      if(vh>MH*.96){vh=MH*.96;vw=vh*S.w/S.h;}
      if(vw>MW*.98){vw=MW*.98;vh=vw*S.h/S.w;}
      const pl=manjePokreta?0:1;
      let sx=kamera.x*MW-vw*.29+Math.sin(t*.00023)*MW*.006*pl,sy=kamera.y*MH-vh*.45+Math.cos(t*.00019)*MH*.004*pl;
      sx=stegni(sx,0,MW-vw);sy=stegni(sy,0,MH-vh);
      g.imageSmoothingQuality='high';
      g.drawImage(im,sx,sy,vw,vh,S.x,S.y,S.w,S.h);
    }
    function glava(ko,x,y,vis,nag){
      const im=slike[ko],M=ko==='plavka'?{w:169,h:130,bx:85.5,by:96}:{w:115,h:110,bx:57,by:108};
      if(!im||!im.complete||!im.naturalWidth){g.fillStyle=ko==='plavka'?'#2f55ad':'#1b1b26';krug(g,x,y-vis*.5,vis*.45);g.fill();return;}
      const k=vis/M.h;g.save();g.translate(x,y);g.rotate(nag||0);g.drawImage(im,0,0,M.w,M.h,-M.bx*k,-M.by*k,M.w*k,M.h*k);g.restore();
    }
    function trup(ko,x,y,v){ // рамена испод главе
      g.save();g.translate(x,y);
      const sw=v*.36,sh=v*.3;
      g.beginPath();g.moveTo(-sw,sh);g.quadraticCurveTo(-sw,0,-sw*.45,-sh*.1);g.lineTo(sw*.45,-sh*.1);g.quadraticCurveTo(sw,0,sw,sh);g.closePath();
      if(ko==='plavka'){g.fillStyle='#5b8cc9';g.fill();g.save();g.clip();g.fillStyle='#eef4ff';for(let i=0;i<4;i++)g.fillRect(-sw,sh*(.18+i*.26),2*sw,sh*.1);g.restore();
        g.fillStyle='#fff';g.beginPath();g.ellipse(-sw*.2,sh*.02,sw*.24,sh*.16,.3,0,TAU);g.ellipse(sw*.2,sh*.02,sw*.24,sh*.16,-.3,0,TAU);g.fill();}
      else{g.fillStyle='#2a2730';g.fill();TK.zvezdica(g,-sw*.3,sh*.5,sw*.16,'#fff');TK.zvezdica(g,sw*.35,sh*.62,sw*.12,'#fff');}
      g.strokeStyle='rgba(30,20,50,.6)';g.lineWidth=Math.max(1,v*.012);g.stroke();
      g.restore();
    }
    function talas(S,y0,amp,duz,faza,boja,ivica){
      g.beginPath();g.moveTo(S.x,S.y+S.h+2);
      for(let x=0;x<=S.w+8;x+=8)g.lineTo(S.x+x,y0+Math.sin((x/duz)*TAU+faza)*amp+Math.sin((x/duz)*TAU*2.3+faza*1.7)*amp*.35);
      g.lineTo(S.x+S.w,S.y+S.h+2);g.closePath();g.fillStyle=boja;g.fill();
      if(ivica){g.beginPath();for(let x=0;x<=S.w+8;x+=8){const yy=y0+Math.sin((x/duz)*TAU+faza)*amp+Math.sin((x/duz)*TAU*2.3+faza*1.7)*amp*.35;if(x===0)g.moveTo(S.x+x,yy);else g.lineTo(S.x+x,yy);}g.strokeStyle=ivica;g.lineWidth=Math.max(1.5,S.h*.012);g.stroke();}
    }
    function crtajCamac(t,vozi){
      const C=R.camac,v=C.v,lj=Math.sin(t*.0021)*v*.035,nag=Math.sin(t*.0017)*.035-vozi*.11,slavi=scn.slavi&&sad-scn.slavi<900?Math.abs(Math.sin((sad-scn.slavi)*.012))*v*.12*(1-(sad-scn.slavi)/900):0;
      g.save();g.translate(C.x,C.y+lj-slavi);g.rotate(nag);
      const rx=v*.86,ry=v*.27;
      // сенка на води
      g.fillStyle='rgba(80,0,10,.35)';g.beginPath();g.ellipse(0,ry*.9,rx*.96,ry*.5,0,0,TAU);g.fill();
      // задња ивица чамца
      let gr=g.createLinearGradient(0,-ry,0,ry);gr.addColorStop(0,'#ff8e7e');gr.addColorStop(.5,'#e3413a');gr.addColorStop(1,'#a51a22');
      g.fillStyle=gr;g.strokeStyle='#6d0a1a';g.lineWidth=Math.max(1.5,v*.03);g.beginPath();g.ellipse(0,0,rx,ry,0,0,TAU);g.fill();g.stroke();
      g.fillStyle='#8f1520';g.beginPath();g.ellipse(0,-ry*.08,rx*.7,ry*.52,0,0,TAU);g.fill();
      // детективи
      const gv=v*.62;
      trup('plavka',-rx*.3,-ry*.66,v);glava('plavka',-rx*.3,-ry*.56,gv,Math.sin(t*.0013)*.04);
      trup('mracko',rx*.3,-ry*.66,v);glava('mracko',rx*.3,-ry*.56,gv*.86,Math.sin(t*.0015+1)*.04);
      // предња ивица преко њих
      g.save();g.beginPath();g.rect(-rx*1.1,0,rx*2.2,ry*1.3);g.clip();
      g.fillStyle=gr;g.beginPath();g.ellipse(0,0,rx,ry,0,0,TAU);g.fill();g.stroke();
      g.fillStyle='rgba(255,255,255,.35)';g.beginPath();g.ellipse(-rx*.3,ry*.42,rx*.42,ry*.13,0,0,TAU);g.fill();
      g.restore();
      // срце на чамцу
      g.fillStyle='#ffd7d0';const q=v*.07;g.beginPath();g.moveTo(0,ry*.72);g.bezierCurveTo(-q*2.2,ry*.72-q*1.8,-q*.9,ry*.72-q*3.2,0,ry*.72-q*1.9);g.bezierCurveTo(q*.9,ry*.72-q*3.2,q*2.2,ry*.72-q*1.8,0,ry*.72);g.fill();
      g.restore();
      if(vozi>.05&&!manjePokreta&&Math.random()<.6)cestice.push({x:C.x-rx*.9,y:C.y+ry*.5,vx:-v*.0025*(.5+Math.random()),vy:-v*.0016*Math.random(),g:v*.000006,t0:sad,traje:420,boja:'#ffd0c8',r:v*.03});
    }
    function medaljon(im,x,y,r,prsten){
      g.save();
      g.shadowColor='rgba(20,8,40,.5)';g.shadowBlur=r*.3;g.shadowOffsetY=r*.12;g.fillStyle='#fff';krug(g,x,y,r+r*.13);g.fill();g.restore();
      const gr=g.createLinearGradient(x,y-r,x,y+r);gr.addColorStop(0,'#fff1b8');gr.addColorStop(.5,'#ffcc33');gr.addColorStop(1,'#e89a00');
      g.fillStyle=prsten||gr;krug(g,x,y,r+r*.13);g.fill();
      g.fillStyle='#fffaf0';krug(g,x,y,r+r*.04);g.fill();
      g.save();krug(g,x,y,r);g.clip();
      if(im&&im.complete&&im.naturalWidth)g.drawImage(im,x-r,y-r,2*r,2*r);else{g.fillStyle='#fff6e0';g.fillRect(x-r,y-r,2*r,2*r);}
      const q=g.createRadialGradient(x,y,r*.7,x,y,r);q.addColorStop(0,'rgba(90,50,20,0)');q.addColorStop(1,'rgba(90,50,20,.22)');g.fillStyle=q;g.fillRect(x-r,y-r,2*r,2*r);
      g.restore();
    }
    function kvacica(x,y,r){
      g.save();g.fillStyle='#35b85a';g.strokeStyle='#fff';g.lineWidth=r*.16;krug(g,x,y,r);g.fill();g.stroke();
      g.strokeStyle='#fff';g.lineWidth=r*.28;g.lineCap='round';g.lineJoin='round';g.beginPath();g.moveTo(x-r*.42,y+r*.02);g.lineTo(x-r*.1,y+r*.36);g.lineTo(x+r*.46,y-r*.32);g.stroke();g.restore();
    }
    function plocica(tekst,x,y,vel,boja,slovaBoja,najs){ // пилула са текстом, (x,y) је средина
      g.font='700 '+vel+'px '+SLOVA;let sir=g.measureText(tekst).width;
      if(najs&&sir>najs){vel=Math.max(9,vel*najs/sir);g.font='700 '+vel+'px '+SLOVA;sir=g.measureText(tekst).width;}
      const ww=sir+vel*1.1,hh=vel*1.55;
      g.save();g.shadowColor='rgba(20,8,40,.35)';g.shadowBlur=vel*.3;g.shadowOffsetY=vel*.12;g.fillStyle=boja;zaobljen(g,x-ww/2,y-hh/2,ww,hh,hh/2);g.fill();g.restore();
      g.fillStyle=slovaBoja;g.textAlign='center';g.textBaseline='middle';g.fillText(tekst,x,y+vel*.04);
      return{w:ww,h:hh};
    }
    function crtajUljeza(x,y,r,t,nalepljeno,od){
      const tr=scn.uljezTres&&sad-scn.uljezTres<400?(1-(sad-scn.uljezTres)/400):0;
      g.save();g.translate(x+Math.sin(t*.05)*tr*r*.12,y+Math.sin(t*.003)*r*.04);
      const dise=1+Math.sin(t*.004)*.03;g.scale(dise,2-dise);
      // бодље
      g.fillStyle='#5d8f2c';g.strokeStyle='#2f4d14';g.lineWidth=Math.max(1.5,r*.05);g.lineJoin='round';
      g.beginPath();const n=11;
      for(let i=0;i<n;i++){const a=i*TAU/n+Math.sin(t*.002+i)*.05,b=a+TAU/n/2;g.lineTo(Math.cos(a)*r*1.22,Math.sin(a)*r*1.22);g.lineTo(Math.cos(b)*r*.86,Math.sin(b)*r*.86);}
      g.closePath();g.fill();g.stroke();
      const gr=g.createRadialGradient(-r*.3,-r*.35,r*.1,0,0,r);gr.addColorStop(0,'#c6e56c');gr.addColorStop(.6,'#8bbf3f');gr.addColorStop(1,'#5d8f2c');
      g.fillStyle=gr;krug(g,0,0,r*.9);g.fill();g.stroke();
      // налепнице
      const mesta=[[-.5,-.45],[.45,-.5],[-.62,.12],[.6,.1],[-.2,.58],[.28,.55],[0,-.68],[-.42,.42],[.5,.4],[.1,.2],[-.15,-.2],[.32,-.12],[-.68,-.18],[.7,-.2],[0,.72],[-.3,-.62],[.25,-.68],[.05,.45]];
      const kol=Math.round(mesta.length*stegni(nalepljeno/Math.max(1,od),0,1));
      for(let i=0;i<kol;i++){const m=mesta[i];g.save();g.translate(m[0]*r*.78,m[1]*r*.78);g.rotate((i*1.7)%1.2-.6);const a=r*.17;
        g.fillStyle='#a865f5';g.strokeStyle='#3d1585';g.lineWidth=Math.max(1,r*.03);zaobljen(g,-a,-a,2*a,2*a,a*.4);g.fill();g.stroke();
        g.strokeStyle='#fff';g.lineWidth=a*.36;g.lineCap='round';g.beginPath();g.moveTo(-a*.45,-a*.5);g.lineTo(0,0);g.lineTo(a*.45,-a*.5);g.moveTo(0,0);g.lineTo(0,a*.55);g.stroke();g.restore();}
      // лице
      const ljut=kol<mesta.length*.6;
      g.fillStyle='#fff';krug(g,-r*.3,-r*.12,r*.2);g.fill();krug(g,r*.3,-r*.12,r*.2);g.fill();
      g.fillStyle='#1d2b10';krug(g,-r*.27,-r*.1,r*.09);g.fill();krug(g,r*.27,-r*.1,r*.09);g.fill();
      g.strokeStyle='#1d2b10';g.lineWidth=r*.08;g.lineCap='round';g.beginPath();
      if(ljut){g.moveTo(-r*.52,-r*.42);g.lineTo(-r*.14,-r*.3);g.moveTo(r*.52,-r*.42);g.lineTo(r*.14,-r*.3);}else{g.moveTo(-r*.5,-r*.32);g.lineTo(-r*.14,-r*.4);g.moveTo(r*.5,-r*.32);g.lineTo(r*.14,-r*.4);}
      g.stroke();
      g.beginPath();if(ljut){g.moveTo(-r*.26,r*.36);g.quadraticCurveTo(0,r*.2,r*.26,r*.36);}else{g.moveTo(-r*.2,r*.3);g.quadraticCurveTo(0,r*.44,r*.2,r*.3);}g.stroke();
      g.restore();
    }
    /* Две жеље: два житеља један поред другог, сваки са својим прстеном, картицом и бројем. */
    function dvaZitelja(st,moji,x,y,r,sk){
      const S=R.scena,r2=r*.72,puno=R.lik.r,raz=Math.max(puno*1.92,Math.min(S.w*.26,92)),sred=Math.min(x-puno*.22,S.x+S.w-3-raz);R.balon=null;R.baloni={};
      st.ko.forEach((k,j)=>{
        const i0=moji[j],pl=s.plan[i0],n=prikazN(i0),udeo=pl.od?1-n/pl.od:1,xx=sred+(j?.5:-.5)*raz,z=TN.ZITELJI[k.z],v=vrstaIme(pl.v);
        g.lineWidth=r2*.13;g.strokeStyle='rgba(30,16,60,.45)';krug(g,xx,y,r2*1.27);g.stroke();
        if(udeo>0){g.strokeStyle=udeo>=1?'#35d068':TK.BOJE[v][1];g.lineCap='round';g.beginPath();g.arc(xx,y,r2*1.27,-Math.PI/2,-Math.PI/2+TAU*stegni(udeo,0,1));g.stroke();}
        medaljon(slike.z[z.s],xx,y,r2);
        if(udeo>=1&&sk>.9)kvacica(xx+r2*.82,y-r2*.82,r2*.3);
        if(sk<=.5)return;
        const sir=raz-puno*.06,ic=stegni(puno*.58,18,44),pad=sir*.05;let nv=stegni(puno*.27,9.5,17),red;
        for(;;nv-=.5){g.font='700 '+nv+'px '+SLOVA;red=prelomi(g,k.z,sir-pad*2);if(nv<=8||red.length<=2&&red.every(q=>g.measureText(q).width<=sir-pad*2))break;}
        const ch=red.length*nv*1.15+nv*.45+ic*1.1,cy=Math.min(R.lik.y+r2*1.27+puno*.17,S.y+S.h-ch-3),cx=stegni(xx-sir/2,S.x+3,S.x+S.w-sir-3);
        const pop=scn.balonPop&&scn.ciji===i0&&sad-scn.balonPop<180?1+Math.sin((sad-scn.balonPop)/180*Math.PI)*.07:1;
        g.save();g.globalAlpha=stegni((sk-.5)*2,0,1);g.translate(cx+sir/2,cy+ch/2);g.scale(pop,pop);g.translate(-sir/2,-ch/2);
        g.shadowColor='rgba(20,8,40,.45)';g.shadowBlur=ch*.16;g.shadowOffsetY=ch*.06;g.fillStyle='#fff6e0';zaobljen(g,0,0,sir,ch,Math.min(ch*.28,nv*1.1));g.fill();g.shadowColor='transparent';
        g.strokeStyle='#ffcc33';g.lineWidth=Math.max(1.5,nv*.13);g.stroke();
        g.fillStyle='#3a2b5a';g.textAlign='center';g.textBaseline='middle';red.forEach((q,m)=>g.fillText(q,sir/2,nv*.85+m*nv*1.15));
        const yy=ch-ic*.58;
        if(n<=0){TK.stavi(g,v,sir/2-ic*.62,yy,ic,dpr);kvacica(sir/2+ic*.55,yy,ic*.4);R.baloni[i0]={x:cx+sir/2-ic*.62,y:cy+yy};}
        else{const tx=String(n);g.font='800 '+ic*.95+'px '+SLOVA;const tw=g.measureText(tx).width,x0=sir/2-(ic*1.22+tw)/2;
          TK.stavi(g,v,x0+ic/2,yy,ic,dpr);g.fillStyle='#3a2b5a';g.textAlign='left';g.fillText(tx,x0+ic*1.22,yy+ic*.05);R.baloni[i0]={x:cx+x0+ic/2,y:cy+yy};}
        g.restore();
      });
    }
    function crtajLika(t){R.baloni=null;
      const st=niv.stanice[P.stan],L=R.lik;
      // величина при доласку и одласку
      const lp=stegni((sad-scn.likT)/scn.likTraje,0,1);scn.lik=scn.likDo>scn.likOd?lerp(scn.likOd,scn.likDo,skok(lp)):lerp(scn.likOd,scn.likDo,meko(lp));
      const sk=Math.max(0,scn.lik);if(sk<.02){R.balon=null;return;}
      const slavi=scn.slavi&&sad-scn.slavi<800?Math.sin((sad-scn.slavi)/800*Math.PI)*.12:0;
      const r=L.r*sk*(1+slavi),x=L.x,y=L.y+Math.sin(t*.0016)*L.r*.04-slavi*L.r;
      const moji=[];s.plan.forEach((p,i)=>{if(p.stan===P.stan)moji.push(i);});
      let uk=0,ost=0;for(const i of moji){uk+=s.plan[i].od;ost+=prikazN(i);}
      const udeo=uk?1-ost/uk:1;
      g.save();
      if(st.uljez){
        const gt=scn.guta?stegni((sad-scn.guta)/1100,0,1):0;
        const us=gt>.45?Math.max(0,1-(gt-.45)/.3):1;
        if(us>0)crtajUljeza(x,y,r*us,t,uk-ost,uk);
        // помоћник
        const pz=TN.ZITELJI[st.pomaze],pr=r*.5;
        if(pz&&!gt)medaljon(slike.z[pz.s],x-r*1.55,y+r*.5,pr);
        if(gt>0){ // Гутач дође слева, прогута уљеза и остане на његовом месту
          const gz=TN.ZITELJI[st.guta],ras=skok(stegni(gt/.35,0,1)),ide=tamoAmo(stegni((gt-.35)/.4,0,1));
          const gr_=r*ras*(gt>.5&&gt<.85?1+Math.sin((gt-.5)/.35*Math.PI)*.12:1);
          medaljon(slike.z[gz.s],x-r*1.5*(1-ide),y,gr_);
          if(gt>.5&&gt<.98){g.font='800 '+r*.6+'px '+SLOVA;g.textAlign='center';g.textBaseline='middle';g.lineWidth=r*.12;g.strokeStyle='#3a2b5a';g.fillStyle='#fff';g.save();g.translate(x-r*1.5,y+r*.78);g.rotate(-.12);g.strokeText('Ам!',0,0);g.fillText('Ам!',0,0);g.restore();}}
        // сат до прашине
        if(!gt&&!scn.uljezPao){const br=r*.36,bx=Math.min(x+r*1.05,R.scena.x+R.scena.w-br*1.25),by=Math.max(y-r*.8,R.scena.y+br*1.3),pul=P.sat<=1?1+Math.sin(t*.012)*.1:1;
          g.save();g.translate(bx,by);g.scale(pul,pul);TK.stavi(g,'prah',0,0,br*2.1,dpr);
          g.font='800 '+br*1.25+'px '+SLOVA;g.textAlign='center';g.textBaseline='middle';g.lineWidth=br*.3;g.strokeStyle='#2b241f';g.fillStyle=P.sat<=1?'#ffb199':'#fff';g.strokeText(String(Math.max(0,P.sat)),0,br*.1);g.fillText(String(Math.max(0,P.sat)),0,br*.1);g.restore();}
      }else{
        if(st.ko.length>1){g.restore();dvaZitelja(st,moji,x,y,r,sk);return;}
        const z=TN.ZITELJI[st.ko[0].z];
        // прстен напретка
        g.lineWidth=r*.13;g.strokeStyle='rgba(30,16,60,.45)';krug(g,x,y,r*1.27);g.stroke();
        if(udeo>0){g.strokeStyle=udeo>=1?'#35d068':TK.BOJE[vrstaIme(s.plan[moji[0]].v)][1];g.lineCap='round';g.beginPath();g.arc(x,y,r*1.27,-Math.PI/2,-Math.PI/2+TAU*stegni(udeo,0,1));g.stroke();}
        medaljon(slike.z[z.s],x,y,r);
        if(udeo>=1&&sk>.9)kvacica(x+r*.82,y-r*.82,r*.3);
      }
      g.restore();
      // картица испод лика: име и шта му треба
      const ime=st.uljez?(scn.guta?st.guta:'Уљез'):st.ko[0].z;
      const ima=moji.length&&!scn.uljezPao;
      if(sk<=.5){R.balon=null;return;}
      const n1=stegni(L.r*.33,10,19),ic=stegni(L.r*.64,20,48),pad=n1*.55;
      g.font='700 '+n1+'px '+SLOVA;let nv=n1,ns=g.measureText(ime).width;const najs=R.scena.w*.47;
      if(ns>najs){nv=Math.max(8.5,n1*najs/ns);g.font='700 '+nv+'px '+SLOVA;ns=g.measureText(ime).width;}
      const cw=Math.max(ns+pad*2.6,ic*2.9),ch=n1*1.55+(ima?ic*1.12:0)+pad*.6;
      let cx=stegni(x-cw/2,R.scena.x+4,R.scena.x+R.scena.w-cw-4),cy=L.y+L.r*1.2;
      cy=Math.min(cy,R.scena.y+R.scena.h-ch-4);
      const i0=ima?moji[0]:-1,n=ima?prikazN(i0):0,v=ima?vrstaIme(s.plan[i0].v):null;
      R.balon=ima?{x:cx+cw/2-ic*.62,y:cy+n1*1.5+ic*.54}:null;
      const pop=scn.balonPop&&sad-scn.balonPop<180?1+Math.sin((sad-scn.balonPop)/180*Math.PI)*.07:1;
      g.save();g.globalAlpha=stegni((sk-.5)*2,0,1);g.translate(cx+cw/2,cy+ch/2);g.scale(pop,pop);g.translate(-cw/2,-ch/2);
      g.shadowColor='rgba(20,8,40,.45)';g.shadowBlur=ch*.16;g.shadowOffsetY=ch*.06;g.fillStyle='#fff6e0';zaobljen(g,0,0,cw,ch,Math.min(ch*.32,n1*1.1));g.fill();g.shadowColor='transparent';
      g.strokeStyle='#ffcc33';g.lineWidth=Math.max(1.5,n1*.13);g.stroke();
      g.fillStyle='#3a2b5a';g.font='700 '+nv+'px '+SLOVA;g.textAlign='center';g.textBaseline='middle';g.fillText(ime,cw/2,n1*.92);
      if(ima){
        const yy=n1*1.5+ic*.54;
        if(n<=0){TK.stavi(g,v,cw/2-ic*.62,yy,ic,dpr);kvacica(cw/2+ic*.55,yy,ic*.4);}
        else{const tx=String(n);g.font='800 '+ic*.95+'px '+SLOVA;const tw=g.measureText(tx).width,uk2=ic+ic*.22+tw,x0=cw/2-uk2/2;
          TK.stavi(g,v,x0+ic/2,yy,ic,dpr);g.fillStyle='#3a2b5a';g.textAlign='left';g.fillText(tx,x0+ic*1.22,yy+ic*.05);R.balon={x:cx+x0+ic/2,y:cy+yy};}
      }
      g.restore();
    }
    function prikazN(i){ // број у балону: током истовара одбројава
      for(const b of scn.brojPop)if(b.i===i){const p=stegni((sad-b.t0)/b.traje,0,1);if(p<1)return Math.round(lerp(b.od,Math.max(b.doo,P.plan[i]),p));}
      return P.plan[i];
    }
    function trakaVidljiva(){const T=scn.traka;if(!T)return 0;const p=(sad-T.t0)/T.traje;if(p<0||p>=1)return 0;return stegni(Math.min(p*T.traje/220,(1-p)*T.traje/350),0,1);}
    function crtajTraku(S){
      const T=scn.traka;if(!T)return;const p=(sad-T.t0)/T.traje;if(p<0)return;if(p>=1){scn.traka=null;return;}
      const a=trakaVidljiva();
      const vel=stegni(S.w*.034,11,16.5),dve=!niv.stanice[P.stan].uljez&&niv.stanice[P.stan].ko.length>1,slob=R.lik.x-R.lik.r*(dve?2.15:1.45)-S.x-12,naj=Math.min(S.w-16,Math.max(slob,dve?130:150));g.font='800 '+vel*1.05+'px '+SLOVA;const sir=Math.min(S.w-16,Math.max(naj,g.measureText(T.ime).width+vel*1.6));
      g.save();g.globalAlpha=a;
      g.font='500 '+vel+'px '+TEKST;const redovi=prelomi(g,T.tekst,sir-vel*1.5);
      const hh=vel*1.5+redovi.length*vel*1.26+vel*.65,x0=S.x+8,y0=S.y+8-(1-meko(a))*10;
      g.shadowColor='rgba(20,8,40,.5)';g.shadowBlur=10;g.shadowOffsetY=3;g.fillStyle='#fff6e0';zaobljen(g,x0,y0,sir,hh,Math.min(14,vel));g.fill();g.shadowColor='transparent';
      g.strokeStyle='#ffcc33';g.lineWidth=2.5;g.stroke();
      g.textAlign='left';g.textBaseline='top';g.fillStyle='#b25a00';g.font='800 '+vel*1.05+'px '+SLOVA;g.fillText(T.ime,x0+vel*.75,y0+vel*.45);
      g.fillStyle='#3a2b5a';g.font='500 '+vel+'px '+TEKST;redovi.forEach((r,i)=>g.fillText(r,x0+vel*.75,y0+vel*1.85+i*vel*1.26));
      g.restore();
    }
    function crtajScenu(t){
      const S=R.scena,rr=Math.min(18,S.h*.08);
      const vozi=scn.vozi&&tek&&tek.t==='putuj'?Math.sin(stegni((sad-tek.t0)/tek.traje,0,1)*Math.PI):0;
      scn.reka+=(sad-poslSad)*(.0009+vozi*.0075);
      g.save();zaobljen(g,S.x,S.y,S.w,S.h,rr);g.clip();
      crtajMapu(S,t);
      // сумрак одозго и одоздо, да се натписи и река лепо виде
      let gr=g.createLinearGradient(0,S.y,0,S.y+S.h*.3);gr.addColorStop(0,'rgba(40,18,60,.5)');gr.addColorStop(1,'rgba(40,18,60,0)');g.fillStyle=gr;g.fillRect(S.x,S.y,S.w,S.h*.3);
      gr=g.createRadialGradient(S.x+S.w/2,S.y+S.h*.45,S.h*.3,S.x+S.w/2,S.y+S.h*.45,Math.max(S.w,S.h)*.8);gr.addColorStop(0,'rgba(40,18,60,0)');gr.addColorStop(1,'rgba(40,18,60,.42)');g.fillStyle=gr;g.fillRect(S.x,S.y,S.w,S.h);
      // светлуцаве трунке
      if(!manjePokreta)for(let i=0;i<14;i++){const px=S.x+((i*97.3+t*.006*(1+i%3))%S.w),py=S.y+S.h*.75-((i*53.1+t*.004*(1+i%4))%(S.h*.7)),a=.25+.25*Math.sin(t*.002+i);g.fillStyle='rgba(255,240,190,'+a+')';krug(g,px,py,1.2+(i%3)*.7);g.fill();}
      // река
      const y0=S.y+S.h*.82,amp=S.h*.018,duz=Math.max(120,S.w*.5),f=scn.reka;
      talas(S,y0-S.h*.035,amp,duz*1.3,f*.7+1,'#8f1b25',null);
      talas(S,y0,amp*1.2,duz,f,'#c2303a','rgba(255,170,150,.55)');
      crtajCamac(t,vozi);
      talas(S,y0+S.h*.075,amp*1.3,duz*.8,f*1.3+2,'#e2514d','rgba(255,210,190,.7)');
      // зрнца која плове
      for(let i=0;i<3;i++){const px=S.x+S.w-((f*S.w*.09+i*S.w*.41)%(S.w*1.2))+S.w*.1,py=y0+S.h*.13+Math.sin(f+i*2)*S.h*.012,zr=S.h*.022;g.fillStyle='#ffb3a6';g.beginPath();g.ellipse(px,py,zr*1.5,zr,0,0,TAU);g.fill();g.fillStyle='#e2514d';g.beginPath();g.ellipse(px,py,zr*.7,zr*.4,0,0,TAU);g.fill();}
      crtajLika(t);
      // место (склони се док трака са реченицом стоји)
      const trA=trakaVidljiva();
      if(trA<1){g.save();g.globalAlpha=1-trA;
      const st=niv.stanice[P.stan],m=TN.MESTA[st.mesto],vel=stegni(S.h*.075,11,17);
      g.font='700 '+vel+'px '+SLOVA;const sir=g.measureText(m.ime).width+vel*2.1,hh=vel*1.7;
      g.fillStyle='rgba(30,16,60,.72)';zaobljen(g,S.x+8,S.y+8,sir,hh,hh/2);g.fill();
      g.fillStyle='#ffcc33';krug(g,S.x+8+vel*.85,S.y+8+hh*.45,vel*.32);g.fill();g.beginPath();g.moveTo(S.x+8+vel*.58,S.y+8+hh*.56);g.lineTo(S.x+8+vel*.85,S.y+8+hh*.9);g.lineTo(S.x+8+vel*1.12,S.y+8+hh*.56);g.fill();
      g.fillStyle='#1e103c';krug(g,S.x+8+vel*.85,S.y+8+hh*.45,vel*.12);g.fill();
      g.fillStyle='#fff';g.textAlign='left';g.textBaseline='middle';g.fillText(m.ime,S.x+8+vel*1.55,S.y+8+hh*.54);
      g.restore();}
      crtajTraku(S);
      g.restore();
      // оквир
      g.strokeStyle='rgba(255,240,200,.85)';g.lineWidth=2.5;zaobljen(g,S.x+1,S.y+1,S.w-2,S.h-2,rr);g.stroke();
    }

    // ---------- трака: потези, Пумпа, товар ----------
    function srce(x,y,r,boja){g.beginPath();g.moveTo(x,y+r*.9);g.bezierCurveTo(x-r*1.5,y-r*.1,x-r*.75,y-r*1.25,x,y-r*.45);g.bezierCurveTo(x+r*.75,y-r*1.25,x+r*1.5,y-r*.1,x,y+r*.9);g.closePath();g.fillStyle=boja;g.fill();}
    function crtajHud(t){
      const U=R.hud,hh=U.h;
      g.fillStyle='rgba(20,12,62,.72)';zaobljen(g,U.x,U.y,U.w,hh,hh*.32);g.fill();
      g.strokeStyle='rgba(150,135,255,.5)';g.lineWidth=1.5;g.stroke();
      // Пумпа: срце са прстеном
      const sr=hh*.34,sx=U.x+hh*.55,sy=U.y+hh*.5;
      R.hudT={srce:{x:sx,y:sy,r:sr},cip:{}};
      const puni=stegni(P.pumpa/P.pumpaPuna,0,1);
      g.lineWidth=hh*.075;g.strokeStyle='rgba(255,255,255,.16)';krug(g,sx,sy,sr*1.16);g.stroke();
      if(puni>0){g.strokeStyle='#ff7d8a';g.lineCap='round';g.beginPath();g.arc(sx,sy,sr*1.16,-Math.PI/2,-Math.PI/2+TAU*puni);g.stroke();}
      const ot=(t%1100)/1100,kuc=1+(ot<.12?Math.sin(ot/.12*Math.PI)*.1:ot>.2&&ot<.32?Math.sin((ot-.2)/.12*Math.PI)*.07:0)+(scn.pumpaPop&&sad-scn.pumpaPop<500?Math.sin((sad-scn.pumpaPop)/500*Math.PI)*.45:0);
      srce(sx,sy-sr*.02,sr*.62*kuc,'#ff4d63');g.fillStyle='rgba(255,255,255,.6)';g.beginPath();g.ellipse(sx-sr*.28*kuc,sy-sr*.3*kuc,sr*.14,sr*.08,-.6,0,TAU);g.fill();
      // потези
      const pp=scn.poteziPop&&sad-scn.poteziPop<220?1+Math.sin((sad-scn.poteziPop)/220*Math.PI)*.22:1,malo=P.potezi<=3;
      const zel=scn.poteziBoja&&sad-scn.poteziBoja<900;
      g.save();g.translate(sx+sr*1.5+hh*.36,sy);g.scale(pp,pp);
      g.font='800 '+hh*.62+'px '+SLOVA;g.textAlign='center';g.textBaseline='middle';g.fillStyle=zel?'#7dffa0':malo?'#ff9d7a':'#fff';
      g.fillText(String(Math.max(0,P.potezi)),0,-hh*.06);
      g.font='600 '+Math.max(8.5,hh*.2)+'px '+TEKST;g.fillStyle='rgba(255,255,255,.72)';g.fillText('потези',0,hh*.31);
      g.restore();
      // станице вожње
      const n=niv.stanice.length,slob=U.w-hh*2.75;let cr=hh*.3,razmak=Math.min(cr*2+hh*.62,(slob-cr*2.4)/Math.max(1,n-1));
      if(razmak<cr*3.1){cr=stegni(razmak/3.1,5,hh*.3);razmak=(slob-cr*2.4)/Math.max(1,n-1);}
      const sitno=cr<hh*.22,x1=U.x+U.w-cr*2.1,x0=x1-(n-1)*razmak,cy=U.y+hh*(sitno?.5:.47);
      g.strokeStyle='rgba(255,255,255,.3)';g.lineWidth=2;g.setLineDash([3,5]);g.beginPath();g.moveTo(x0,cy);g.lineTo(x1,cy);g.stroke();g.setLineDash([]);
      for(let k=0;k<n;k++){
        const st=niv.stanice[k],x=x0+k*razmak,gotovo=k<P.stan||(s.kraj==='uspeh'&&k===P.stan&&!zauzet()),sada=k===P.stan&&!gotovo;
        let uk=0,ost=0,vr=0,tv=0;const zelje=[];s.plan.forEach((p,i)=>{if(p.stan===k){uk+=p.od;ost+=P.plan[i];vr=p.v;tv+=p.tovar;zelje.push({v:p.v,n:P.plan[i],pun:p.tovar>0&&p.od-P.plan[i]>=p.tovar});}});
        const sledeca=k===P.stan+1&&!gotovo&&s.kraj!=='uspeh',pun=sledeca&&tv>0&&uk-ost>=tv;
        const pop=scn.cipPop[k]&&sad-scn.cipPop[k]<260?1+Math.sin((sad-scn.cipPop[k])/260*Math.PI)*.22:1,r=cr*pop*(sada?1.1:1);
        R.hudT.cip[k]={x,y:cy,r:cr};
        if(sada){g.fillStyle='rgba(255,204,51,.28)';krug(g,x,cy,r*1.45+Math.sin(t*.005)*r*.08);g.fill();}
        g.fillStyle='#fffaf0';krug(g,x,cy,r*1.12);g.fill();
        g.save();krug(g,x,cy,r);g.clip();
        if(st.uljez){g.fillStyle='#e8f3d2';g.fillRect(x-r,cy-r,2*r,2*r);g.restore();g.save();crtajUljeza(x,cy+r*.05,r*.68,0,gotovo?99:0,1);}
        else st.ko.forEach((o,j)=>{const z=TN.ZITELJI[o.z],im=slike.z[z.s],ima=im&&im.complete&&im.naturalWidth;
          if(st.ko.length>1){const L=x-r+j*r;g.fillStyle='#ffe9c0';g.fillRect(L,cy-r,r,2*r);if(ima)g.drawImage(im,im.naturalWidth*.22,im.naturalHeight*.04,im.naturalWidth*.56,im.naturalHeight*.96,L,cy-r*.93,r,r*1.72);if(j){g.fillStyle='#fffaf0';g.fillRect(x-r*.05,cy-r,r*.1,2*r);}}
          else if(ima)g.drawImage(im,x-r,cy-r,2*r,2*r);else{g.fillStyle='#ffe9c0';g.fillRect(x-r,cy-r,2*r,2*r);}});
        g.restore();
        if(gotovo){g.fillStyle='rgba(30,120,60,.35)';krug(g,x,cy,r);g.fill();}
        // прстен: колико је скупљено
        const udeo=uk?1-ost/uk:1;
        g.lineWidth=cr*.2;g.strokeStyle=sada?'#ffcc33':'rgba(255,255,255,.4)';krug(g,x,cy,r*1.12);g.stroke();
        if(sledeca&&uk){g.strokeStyle='rgba(255,255,255,.9)';g.lineCap='butt';g.beginPath();g.arc(x,cy,r*1.12,-Math.PI/2,-Math.PI/2+TAU*tv/uk);g.stroke();}
        if(udeo>0&&!gotovo){g.strokeStyle=TK.BOJE[vrstaIme(vr)][1];g.lineCap='round';g.beginPath();g.arc(x,cy,r*1.12,-Math.PI/2,-Math.PI/2+TAU*stegni(udeo,0,1));g.stroke();}
        if(gotovo)kvacica(x+r*.78,cy+r*.72,cr*.4);
        else if(!sitno||sada||sledeca){ // шта и колико још (на уској траци само за ову и следећу станицу)
          zelje.forEach((q,j)=>{
            const dve=zelje.length>1,bv=cr*(dve?.54:.62),bx=x+r*.95,by=cy+r*(dve?(j?.82:-.28):.8);
            TK.stavi(g,vrstaIme(q.v),bx-bv*.55,by,bv*1.5,dpr);
            g.font='800 '+bv*1.25+'px '+SLOVA;g.textAlign='left';g.textBaseline='middle';g.lineWidth=bv*.42;g.strokeStyle='#1e103c';g.lineJoin='round';g.fillStyle=q.n<=0?'#7dffa0':sledeca&&q.pun?'#ffd84a':'#fff';
            const tx=q.n<=0?'✓':String(q.n);g.strokeText(tx,bx+bv*.12,by+bv*.06);g.fillText(tx,bx+bv*.12,by+bv*.06);
          });
        }
      }
    }

    // ---------- табла ----------
    function napraviPodlogu(){
      const T=R.tab,c=document.createElement('canvas');c.width=Math.round(T.w*dpr)+Math.round(24*dpr);c.height=Math.round(T.h*dpr)+Math.round(24*dpr);
      const q=c.getContext('2d');q.scale(dpr,dpr);q.translate(12,12);
      const rr=T.okv*2.4,spolja=obris(T.okv,T.okv,T.okv),unutra=obris(T.okv-3,T.okv,T.okv),O=s?s.obl:TT.oblikOd(null);
      q.save();q.shadowColor='rgba(120,100,255,.55)';q.shadowBlur=12;q.fillStyle='#1a1248';putanja(q,spolja,rr);q.fill();q.restore();
      const gr=q.createLinearGradient(0,0,0,T.h);gr.addColorStop(0,'#33278a');gr.addColorStop(1,'#1c1454');q.fillStyle=gr;putanja(q,spolja,rr);q.fill();
      q.strokeStyle='rgba(170,155,255,.75)';q.lineWidth=2;q.stroke();
      q.strokeStyle='rgba(255,255,255,.12)';q.lineWidth=1;putanja(q,unutra,rr-2);q.stroke();
      for(let y=0;y<H;y++)for(let x=0;x<W;x++){if(!O.ima[TT.I(x,y)])continue; // удубљено поље: тамније горе, са осветљеном доњом ивицом
        const X0=T.okv+x*T.c+1.5,Y0=T.okv+y*T.c+1.5,v=T.c-3,rp=T.c*.22;
        q.save();zaobljen(q,X0,Y0,v,v,rp);const u=q.createLinearGradient(0,Y0,0,Y0+v);u.addColorStop(0,(x+y)%2?'#17104a':'#1c1455');u.addColorStop(1,(x+y)%2?'#2c2377':'#342a88');q.fillStyle=u;q.fill();q.clip();
        q.shadowColor='rgba(4,0,28,.85)';q.shadowBlur=T.c*.1*dpr;q.shadowOffsetY=T.c*.055*dpr;q.strokeStyle='#120b3c';q.lineWidth=2;zaobljen(q,X0-1,Y0-1,v+2,v+2,rp+1);q.stroke();q.restore();
        q.strokeStyle='rgba(165,150,255,.28)';q.lineWidth=1;q.beginPath();q.moveTo(X0+rp,Y0+v+.5);q.lineTo(X0+v-rp,Y0+v+.5);q.stroke();
      }
      podloga=c;
    }
    const KON={g,c:0,dpr:1,mirno:false,sad:0,tab:null};   // оно што цртежима моћи треба
    function kontekst(){const T=R.tab;KON.c=T.c;KON.dpr=dpr;KON.mirno=manjePokreta;KON.sad=sad;KON.tab={x0:T.x+T.okv,y0:T.y+T.okv,x1:T.x+T.okv+W*T.c,y1:T.y+T.okv+H*T.c};return KON;}
    function crtajKamen(q,t,T,o){
      const c=T.c;let x=q.x,y=q.y,sk=q.s,a=q.a,rot=q.r||0,sy=1,okr=0,beli=0,zar=0;
      const A=q.anim,ja=o&&o.i>=0;
      if(q.ulaz){const p=stegni((sad-q.ulaz.t0)/380,0,1);if(p<=0)return;y=lerp(q.ulaz.iz,q.y,1-Math.pow(1-p,2.2));if(p>=1)q.ulaz=null;}
      if(A){const cek=sad<A.t0,p=stegni((sad-A.t0)/A.traje,0,1);
        if(A.vrsta==='idi'){const e=tamoAmo(p);x=lerp(A.x0,A.x1,e);y=lerp(A.y0,A.y1,e);sk=1+Math.sin(p*Math.PI)*.12;okr=Math.sign(A.x1-A.x0)*Math.sin(p*Math.PI)*4;}
        else if(A.vrsta==='plovi'){x=lerp(A.x0,A.x1,tamoAmo(p));sy=1-Math.sin(p*Math.PI)*.05;}
        else if(A.vrsta==='krug'){const e=tamoAmo(p);if(e<.5){x=A.x0+A.smer*e;a=1-e*1.9;}else{x=A.x1-A.smer*(1-e);a=1-(1-e)*1.9;}}
        else if(A.vrsta==='tresi'){x+=Math.sin(p*Math.PI*5)*.07*(1-p);if(p>=1)q.anim=null;}
        else if(A.vrsta==='rodi'){sk=cek?0:skok(p);if(p>=1)q.anim=null;}
        else if(A.vrsta==='okini')sk=1-.2*Math.sin(p*Math.PI);
        else if(A.vrsta==='pad'){const pp=cek?0:p;y=lerp(A.y0,A.y1,pp*pp);}
        else if(A.vrsta==='odbij'){const e=Math.sin(p*Math.PI)*.3;x+=A.kx*e;y+=A.ky*e;okr=A.kx*Math.sin(p*Math.PI)*3;if(p>=1)q.anim=null;}
        else if(A.vrsta==='pometi'){if(!cek){x+=p<.5?p*.5:(1-p)*.3;sk=p<.5?1-p*1.7:skok((p-.5)*2)*(p>.52?1:0);rot=p<.5?p*2.4:0;if(p>=.5)q.v=A.v1;}}
        else if(A.vrsta==='udahni'){if(!cek){sk=p<.45?1+p*.5:p<.5?1.22:skok((p-.5)*2)*(p>.52?1:.3);beli=p<.5?p*1.6:Math.max(0,1-(p-.5)*4);if(p>=.45)q.v=A.v1;}}
        else if(A.vrsta==='izadji'){if(!cek){y+=1.15*p*p;sk=1-.15*p;}}
        else if(A.vrsta==='mesaj'){const e=tamoAmo(p);x=lerp(A.x0,A.x1,e);y=lerp(A.y0,A.y1,e);rot=e*TAU;sk=1-Math.sin(p*Math.PI)*.3;if(p>.5&&q.v!==A.v1)q.v=A.v1;}
        else if(!cek){
          if(A.vrsta==='puc'){sk=p<.35?1+p/.35*.22:1.22*(1-(p-.35)/.65);a=p<.35?1:1-(p-.35)/.65;beli=p<.35?p/.35*.75:.75;}
          else if(A.vrsta==='slij'){const e=p*p*(3-2*p);x=lerp(x,A.x1,e);y=lerp(y,A.y1,e);sk=1+Math.sin(p*Math.PI)*.1-.45*e*e;a=p>.85?1-(p-.85)/.15:1;beli=e*.8;}
          else if(A.vrsta==='munjom'){if(p<.34){x+=(Math.random()-.5)*.12;y+=(Math.random()-.5)*.08;sk=1.06;beli=1;}else{const e=(p-.34)/.66;sk=1.16*(1-e);a=1-e*e;beli=1;}}
          else if(A.vrsta==='vrtlog'){const e=p*p*(2-p),dx=x-A.cx,dy=y-A.cy,d=Math.hypot(dx,dy)*(1-e),u=Math.atan2(dy,dx)+e*4.2;x=A.cx+Math.cos(u)*d;y=A.cy+Math.sin(u)*d;sk=1-.78*e;rot=e*5;a=p>.85?1-(p-.85)/.15:1;}
          else if(A.vrsta==='plamti'){zar=Math.min(1,p*3.2);sk=p<.3?1+p*.35:1.1*(1-(p-.3)/.7);a=p>.55?1-(p-.55)/.45:1;}
          else if(A.vrsta==='progutan'){const e=p*p;sk=1-e;y-=.14*e;}
          else if(A.vrsta==='usisan'){const e=p*p*(1.6-.6*p);x=lerp(x,A.cx,e);y=lerp(y,A.cy-.06,e);sk=1-.8*e;rot=(A.cx-q.x)*e*1.6;a=p>.8?1-(p-.8)/.2:1;}
          else if(A.vrsta==='nestani')return;
        }
      }
      if(q.sletT){const p=(sad-q.sletT)/200;if(p<1){sy=1-Math.sin(p*Math.PI)*.12;}else q.sletT=0;}
      if(!A&&ja){
        if(o.savet&&(o.savet[0]===o.i||o.savet[1]===o.i)){
          if(o.savet[0]===o.savet[1])sk*=1+.12*Math.max(0,Math.sin(t*.008));
          else{const dr=o.savet[0]===o.i?o.savet[1]:o.savet[0],kx=TT.X(dr)-TT.X(o.i),ky=TT.Y(dr)-TT.Y(o.i),e=Math.max(0,Math.sin(t*.006))*.13;x+=kx*e;y+=ky*e;sk*=1+e*.5;okr+=kx*e*22;}
        }
        if(o.vuce&&o.vuce.i===o.i){x+=o.vuce.dx;y+=o.vuce.dy;sk*=1.12;okr+=o.vuce.dx*8;}
        else if(o.domet&&o.domet.has(o.i))sk*=1+.045*Math.sin(t*.009);
        else if(o.izabran===o.i){sk*=1.08;y-=.03;if(!manjePokreta)okr+=Math.sin(t*.0075)*3.4;}
        else if(!manjePokreta){ // на неколико секунди преко табле пређе талас: сличице се редом окрену и покажу да су праве
          const per=7200,p=(t%per)/per;if(p<.3){const d=q.x+q.y-((p/.3)*(W+H+5)-4);if(Math.abs(d)<2.4)okr+=Math.sin(d/2.4*Math.PI)*4*(1-Math.abs(d)/2.4*.3);}
        }
      }
      if(sk<=0.01||a<=0.01)return;
      const px=T.x+T.okv+(x+.5)*c,py=T.y+T.okv+(y+.5)*c+(1-sy)*c*.2,ime=vrstaIme(q.v);
      if(q.m){TM.mocna(kontekst(),q.m,ime,{x:px,y:py,sk,a,t,id:q.id,okret:okr});
        if(beli>0){g.save();g.globalCompositeOperation='lighter';TM.svetli(g,'255,255,255',px,py,c*.7*sk,beli*a);g.restore();}return;}
      if(q.v===TT.PRAH){rot+=Math.sin(t*.0016+q.id)*.07;sk*=1+Math.sin(t*.0031+q.id*2)*.025;}
      if(q.v===TT.PAKET&&!A&&!manjePokreta)rot+=Math.sin(t*.0021+q.id*1.7)*.045;
      const im=TK.okvir(ime,q.v===TT.PRAH||q.v===TT.PAKET?0:stegni(TK.MIR+Math.round(okr),0,8),c*1.14*dpr,true);
      g.save();g.globalAlpha=a;
      if(!im)TK.rezerva(g,ime,px,py,c*.42*sk);
      else{
        const ww=c*1.14*sk;g.translate(px,py);if(rot)g.rotate(rot);if(sy!==1)g.scale(1+(1-sy)*.6,sy);
        g.drawImage(im,-ww/2,-ww/2,ww,ww);
        if(beli>0){g.globalCompositeOperation='lighter';g.globalAlpha=a*beli*.75;g.drawImage(im,-ww/2,-ww/2,ww,ww);}
        if(zar>0){g.globalCompositeOperation='lighter';TM.svetli(g,'255,110,20',0,0,c*.62*sk,zar*a);TM.svetli(g,'255,220,120',0,0,c*.34*sk,zar*a*.8);}
      }
      g.restore();
      if(q.b){ // врата испред сличице
        const pj=q.bT?stegni((sad-q.bT)/320,0,1):1,o=q.otv?stegni((sad-q.otv)/340,0,1):0;
        if(o>=1){q.b=0;q.otv=0;}else if(pj>0)TP.vrata(g,c,dpr,px,py,pj<1?skok(pj):1,o,a);
      }
    }
    function crtajTablu(t,o){
      const T=R.tab,c=T.c;
      if(!podloga)napraviPodlogu();
      let tx=0,ty=0;if(tres>.2&&!manjePokreta){tx=(Math.random()-.5)*tres;ty=(Math.random()-.5)*tres;}
      g.save();g.translate(tx,ty);
      g.drawImage(podloga,T.x-12,T.y-12,podloga.width/dpr,podloga.height/dpr);
      if(P.tok)for(const q of P.tok){const y=T.y+T.okv+(q.red+.5)*c,a=stegni((sad-P.tokT)/400,0,1);let x0=W,x1=-1;for(let x=0;x<W;x++)if(s.obl.ima[TT.I(x,q.red)]){x0=Math.min(x0,x);x1=x+1;}
        TP.tok(g,T.x+T.okv+x0*c+1,T.x+T.okv+x1*c-1,y,c,q.smer,manjePokreta?0:t,a);}
      if(P.mreza)for(let i=0;i<TT.N;i++){const m=P.mreza[i];if(!m)continue;const o=sredina(i),pj=m.t0?stegni((sad-m.t0)/300,0,1):1,gt=m.st===2?(m.t1?stegni((sad-m.t1)/300,0,1):1):0;
        if(gt>0)TP.popunjeno(g,c,o.x,o.y,gt);if(gt<1&&pj>0)TP.mreza(g,c,dpr,o.x,o.y,(pj<1?skok(pj):1)*(1+gt*.15),1-gt);}
      if(P.dah)for(const i of P.dah.polja){const o=sredina(i);TP.mehur(g,c,o.x,o.y,false,P.dah,sad,manjePokreta?0:t);}
      if(P.pak)for(const q of kam.values())if(q.v===TT.PAKET&&!q.ulaz&&(!q.anim||q.anim.vrsta==='pad')){ // од пакета до дна колоне: светла стаза
        const x=T.x+T.okv+(q.x+.5)*c;TP.staza(g,x,T.y+T.okv+(q.y+.6)*c,T.y+T.okv+(s.obl.dno[Math.round(q.x)]+1)*c,c,manjePokreta?0:t);}
      // изабрана моћ: поља до којих стиже светле њеном бојом
      const pg=zauzet()?null:o.pregled,domet=pg?new Set(pg.polja):null;
      if(pg){const rgb=TM.MOC[pg.m].rgb,pu=.5+.5*Math.sin(t*.009);
        for(const i of pg.polja){const p=sredina(i);g.fillStyle='rgba('+rgb+','+(.36+.2*pu)+')';zaobljen(g,p.x-c*.47,p.y-c*.47,c*.94,c*.94,c*.2);g.fill();g.strokeStyle='rgba('+rgb+',.95)';g.lineWidth=Math.max(1.5,c*.035);g.stroke();}}
      // изабрано поље и показивач тастатуре
      if(o.izabran>=0&&!zauzet()){const p=sredina(o.izabran),pu=1+Math.sin(t*.008)*.04;g.strokeStyle='#fff';g.lineWidth=3;g.shadowColor='rgba(255,255,255,.8)';g.shadowBlur=10;zaobljen(g,p.x-c*.48*pu,p.y-c*.48*pu,c*.96*pu,c*.96*pu,c*.22);g.stroke();g.shadowColor='transparent';g.shadowBlur=0;}
      if(o.kursor>=0){const p=sredina(o.kursor);g.strokeStyle='#ffcc33';g.lineWidth=2.5;g.setLineDash([6,5]);g.lineDashOffset=-t*.02;zaobljen(g,p.x-c*.47,p.y-c*.47,c*.94,c*.94,c*.22);g.stroke();g.setLineDash([]);}
      g.save();putanja(g,obris(1,T.x+T.okv,T.y+T.okv),c*.18);g.clip();
      // редом: мирни, па они који се мичу
      const sl=[],gore=[],mocne=[];
      const poPolju=new Map();if(s)for(let i=0;i<TT.N;i++){const k=s.p[i];if(k)poPolju.set(k.id,i);}
      for(const q of kam.values()){const i=poPolju.has(q.id)?poPolju.get(q.id):-1;(q.m?mocne:(q.anim&&q.anim.vrsta!=='pad')||(o.vuce&&o.vuce.i===i)||o.izabran===i?gore:sl).push([q,i]);}
      const oz={i:-1,savet:zauzet()?null:o.savet,vuce:o.vuce,izabran:zauzet()?-1:o.izabran,domet};
      for(const [q,i] of sl){oz.i=i;crtajKamen(q,t,T,oz);}
      crtajEfekte(false);
      for(const [q,i] of gore){oz.i=i;crtajKamen(q,t,T,oz);}
      g.restore();
      for(const [q,i] of mocne){oz.i=i;crtajKamen(q,t,T,oz);}      // пламен, муња и вихор смеју преко ивице свог поља
      if(P.dah)for(const i of P.dah.polja){const o=sredina(i);TP.mehur(g,c,o.x,o.y,true,P.dah,sad,manjePokreta?0:t);}
      if(P.pak)for(let x=0;x<W;x++)TP.izlaz(g,T.x+T.okv+(x+.5)*c,T.y+T.okv+(s.obl.dno[x]+1)*c+T.okv*.5,c,manjePokreta?0:t+x*90);
      if(P.tok)for(const q of P.tok){const y=T.y+T.okv+(q.red+.5)*c;TP.strela(g,q.smer>0?T.x+T.w-T.okv*.4:T.x+T.okv*.4,y,c,q.smer,manjePokreta?0:t);}
      if(pg)for(const i of pg.ciljevi){ // куда ће Гутач скочити
        const p=sredina(i),r=c*(.47+.03*Math.sin(t*.009));g.save();g.translate(p.x,p.y);g.rotate(t*.0012);g.lineCap='round';g.setLineDash([r*.9,r*.67]);
        g.strokeStyle='rgba(40,16,70,.85)';g.lineWidth=c*.13;krug(g,0,0,r);g.stroke();g.strokeStyle='#ffd7e8';g.lineWidth=c*.07;krug(g,0,0,r);g.stroke();g.restore();}
      g.restore();
    }

    // ---------- ефекти, жетони, честице, натписи ----------
    // Вихор и мрак иза њега иду испод сличица које усисава (gore=false), све остало преко табле.
    function crtajEfekte(gore){
      const c=R.tab.c,ost=[],k=kontekst(),svi=efekti;
      if(!gore){for(const e of svi)if(e.vrsta==='vihor'&&sad>=e.t0&&sad<e.t0+e.traje){g.save();TM.EF.vihor(k,e,sad-e.t0);g.restore();}return;}
      efekti=[];
      for(const e of svi){
        if(sad<e.t0){ost.push(e);continue;}
        if(e.vrsta==='iskre'){iskre(e.x,e.y,e.boja,e.n,e.jac,e.oblik);continue;}
        if(e.vrsta==='javi'){javi(e.sta,e.a);continue;}
        if(e.vrsta==='potres'){tres=Math.max(tres,e.j);continue;}
        if(e.vrsta==='natpis'){natpis(e.tekst,e.x,e.y,e.vel,e.boja,e.kol);continue;}
        if(e.vrsta==='vatromet'){konfete(e.x,e.y,22);efekti.push({vrsta:'krug',t0:sad,traje:500,x:e.x,y:e.y,boja:'#fff',r:R.m*.16});javi('prasak-mali');continue;}
        const p=(sad-e.t0)/e.traje;if(p>=1)continue;ost.push(e);
        if(e.vrsta==='vihor')continue;
        g.save();
        if(e.vrsta==='krug'){g.globalCompositeOperation='lighter';g.strokeStyle=e.boja;g.globalAlpha=1-p;g.lineWidth=Math.max(1,c*.09*(1-p));krug(g,e.x,e.y,e.r*meko(p));g.stroke();}
        else if(TM.EF[e.vrsta])TM.EF[e.vrsta](k,e,sad-e.t0);
        g.restore();
      }
      efekti=ost.concat(efekti);
    }
    function crtajZetone(){
      const ost=[],c=R.tab.c;
      for(const z of zetoni){
        if(sad<z.t0){ost.push(z);continue;}
        const p=(sad-z.t0)/z.traje;
        if(p>=1){ // стигао
          if(z.kuda>=0){if(P.plan[z.kuda]>s.plan[z.kuda].n)P.plan[z.kuda]--;const t=s.plan[z.kuda];if(t.stan===P.stan){scn.balonPop=sad;scn.ciji=z.kuda;}else{scn.cipPop[t.stan]=sad;if(t.od-P.plan[z.kuda]>=t.tovar&&!scn.tovarPun[t.stan]){scn.tovarPun[t.stan]=true;const cp=R.hudT.cip[t.stan];if(cp)natpis('Товар је пун',Math.min(cp.x,R.hud.x+R.hud.w-R.hud.h*1.5),R.hud.y-R.hud.h*.12,stegni(R.hud.h*.34,12,20),'#ffd84a',1500);javi('tovar-pun');}}javi('stiglo',z.kuda);iskre(z.x1,z.y1,TK.BOJE[z.v][4],2,.7);}
          else if(z.kuda===-1){if(P.pumpa<s.pumpa)P.pumpa++;scn.srceT=sad;}
          else if(z.kuda===-9){const q=kam.get(z.id);if(q){q.v=TT.PRAH;q.m=0;q.sletT=sad;}iskre(z.x1,z.y1,'#cdbfae',6,1,'puf');javi('puf');}
          else if(z.kuda===-8){scn.balonPop=sad;}
          continue;
        }
        ost.push(z);
        const e=tamoAmo(p),u=1-e,x=u*u*z.x0+2*u*e*z.cx+e*e*z.x1,y=u*u*z.y0+2*u*e*z.cy+e*e*z.y1;
        z.trag.push(x,y);if(z.trag.length>10)z.trag.splice(0,2);
        const boja=TK.BOJE[z.v]?TK.BOJE[z.v][4]:'#fff',vel=c*lerp(.8,z.vel,meko(p));
        g.save();g.globalCompositeOperation='lighter';
        for(let i=0;i<z.trag.length;i+=2){const a=(i/z.trag.length)*.35;g.globalAlpha=a;g.fillStyle=boja;krug(g,z.trag[i],z.trag[i+1],vel*.28*(i/z.trag.length+.3));g.fill();}
        g.restore();
        g.save();g.globalAlpha=z.kuda===-1?.8:1;TK.stavi(g,z.v,x,y,vel,dpr,TK.LIST[z.v][0]===1?0:TK.MIR+Math.round(Math.sin(sad*.012+(z.okr||0))*4));g.restore();
      }
      zetoni=ost;
    }
    function crtajCestice(){
      const ost=[],dt=Math.min(50,sad-poslSad);
      g.save();
      for(const q of cestice){
        const p=(sad-q.t0)/q.traje;if(p>=1)continue;ost.push(q);
        q.x+=q.vx*dt;q.y+=q.vy*dt;q.vy+=(q.g!=null?q.g:R.tab.c*.0000075)*dt;
        g.globalAlpha=1-p*p;
        if(q.kvadrat){g.save();g.translate(q.x,q.y);g.rotate(q.vrti+p*9);g.fillStyle=q.boja;g.fillRect(-q.r,-q.r*.6,q.r*2,q.r*1.2);g.restore();}
        else if(q.oblik==='zv'){g.globalCompositeOperation='lighter';TK.zvezdica(g,q.x,q.y,q.r*1.6*(1-p*.5),q.boja);}
        else if(q.oblik==='puf'){g.globalAlpha=.5*(1-p);g.fillStyle=q.boja;krug(g,q.x,q.y,q.r*(1+p*1.2));g.fill();}
        else if(q.oblik==='mehur'){g.strokeStyle=q.boja;g.lineWidth=Math.max(1,q.r*.28);krug(g,q.x,q.y,q.r*(1+p*.3));g.stroke();g.fillStyle='rgba(255,255,255,.85)';krug(g,q.x-q.r*.35,q.y-q.r*.35,q.r*.24);g.fill();}
        else if(q.oblik==='kap'){const u=Math.atan2(q.vy,q.vx);g.save();g.translate(q.x,q.y);g.rotate(u);g.fillStyle=q.boja;g.beginPath();g.ellipse(0,0,q.r*1.25*(1-p*.4),q.r*.72*(1-p*.4),0,0,TAU);g.fill();g.restore();}
        else if(q.oblik==='kocka'||q.oblik==='krh'){g.save();g.translate(q.x,q.y);g.rotate(q.vrti+p*7);g.fillStyle=q.boja;const r=q.r*(1-p*.4);if(q.oblik==='kocka')g.fillRect(-r*.8,-r*.8,r*1.6,r*1.6);else{g.beginPath();g.moveTo(-r,r*.7);g.lineTo(r*.9,r*.5);g.lineTo(r*.1,-r);g.closePath();g.fill();}g.restore();}
        else{g.globalCompositeOperation='lighter';g.fillStyle=q.boja;krug(g,q.x,q.y,q.r*(1-p*.5));g.fill();}
        g.globalCompositeOperation='source-over';
      }
      g.restore();cestice=ost;
    }
    function crtajNatpise(){
      const ost=[];
      for(const n of natpisi){
        const p=(sad-n.t0)/n.traje;if(p>=1)continue;ost.push(n);
        const sk=p<.18?skok(p/.18):1,a=p>.7?1-(p-.7)/.3:1;
        g.save();g.globalAlpha=a;g.translate(n.x,n.y-p*n.vel*.9);g.scale(sk,sk);
        g.font='800 '+n.vel+'px '+SLOVA;g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';
        g.lineWidth=n.vel*.22;g.strokeStyle='rgba(30,16,60,.9)';g.strokeText(n.tekst,0,0);g.fillStyle=n.boja;g.fillText(n.tekst,0,0);
        g.restore();
      }
      natpisi=ost;
    }
    function ruka(a,b,t){ // рука која показује први потез, или додир кад су a и b исто поље
      const A=sredina(a),B=sredina(b),c=R.tab.c,p=(t%1700)/1700,lup=a===b?Math.max(0,Math.sin(t*.0074))*.14:0,e=p<.25?0:p<.7?tamoAmo((p-.25)/.45):1,x=lerp(A.x,B.x,e),y=lerp(A.y,B.y,e),al=p>.85?1-(p-.85)/.15:Math.min(1,p*8);
      g.save();g.globalAlpha=al;g.translate(x+c*(.12+lup),y+c*(.18+lup));g.rotate(-.35);
      g.fillStyle='#fff';g.strokeStyle='#3a2b5a';g.lineWidth=Math.max(1.5,c*.05);g.lineJoin='round';
      zaobljen(g,-c*.09,-c*.42,c*.18,c*.5,c*.09);g.stroke();zaobljen(g,-c*.2,-c*.05,c*.46,c*.42,c*.14);g.stroke();zaobljen(g,-c*.09,-c*.42,c*.18,c*.5,c*.09);g.fill();zaobljen(g,-c*.2,-c*.05,c*.46,c*.42,c*.14);g.fill();
      g.restore();
    }

    function balon(i,tx,t){ // „Додирни ме!” изнад посебне сличице, док дете не научи да је покрене
      const o=sredina(i),c=R.tab.c,vel=stegni(c*.27,12,22);g.save();g.font='700 '+vel+'px '+SLOVA;
      const ww=g.measureText(tx).width+vel*1.2,hh=vel*1.7,gore=o.y-c*.62-hh>R.tab.y-hh*.35,x=stegni(o.x-ww/2,4,w-ww-4),y=(gore?o.y-c*.62-hh:o.y+c*.6)+Math.sin(t*.006)*2;
      g.shadowColor='rgba(10,4,40,.6)';g.shadowBlur=8;g.shadowOffsetY=3;g.fillStyle='#fff6e0';zaobljen(g,x,y,ww,hh,hh*.45);g.fill();
      g.beginPath();const vy=gore?y+hh-1:y+1,s=gore?1:-1;g.moveTo(o.x-vel*.4,vy);g.lineTo(o.x,vy+s*vel*.55);g.lineTo(o.x+vel*.4,vy);g.closePath();g.fill();
      g.shadowColor='transparent';g.fillStyle='#3a2b5a';g.textAlign='center';g.textBaseline='middle';g.fillText(tx,x+ww/2,y+hh*.53);g.restore();
    }

    // ---------- цела слика ----------
    function crtaj(t,o){
      o=o||{};sad=t;if(!poslSad)poslSad=t;
      if(!R)raspored();
      if(s)korak();
      tres*=.86;
      g.setTransform(dpr,0,0,dpr,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';
      g.clearRect(0,0,w,h);
      if(!s){poslSad=t;return;}
      crtajScenu(t);crtajHud(t);
      crtajTablu(t,{izabran:o.izabran==null?-1:o.izabran,kursor:o.kursor==null?-1:o.kursor,savet:o.savet||null,vuce:o.vuce||null,pregled:o.pregled||null});
      crtajEfekte(true);crtajCestice();crtajZetone();crtajNatpise();
      if(o.balon&&!zauzet())balon(o.balon.i,o.balon.tekst,t);
      if(o.ruka&&!zauzet())ruka(o.ruka[0],o.ruka[1],t);
      TK.zagrevaj(zauzet()?1:4);
      scn.brojPop=scn.brojPop.filter(b=>sad<b.t0+b.traje);
      if(!zauzet()&&!zetoni.length){for(let i=0;i<s.plan.length;i++)P.plan[i]=s.plan[i].n;P.pumpa=s.pumpa;}
      poslSad=t;
    }
    Object.assign(api,{velicina,crtaj,novaIgra,pusti,zauzet,poljeNa,odbij,zakljucana,uskladi,sredina,mreza:()=>P.mreza?P.mreza.map(m=>m?m.st:0):null,
      stanje(){return{red:red.length,tek:tek?tek.t:null,zetona:zetoni.length,cestica:cestice.length,efekata:efekti.length};}});
    // распоред се мења са величином прозора, па се чита тек кад затреба (Object.assign би преписао тренутну вредност)
    Object.defineProperty(api,'R',{get(){return R;}});Object.defineProperty(api,'P',{get(){return P;}});Object.defineProperty(api,'kam',{get(){return kam;}});
    return api;
  }
  window.TC={napravi};
})();

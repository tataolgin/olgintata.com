/* „Три за Телоград”: моћи. Како изгледају док чекају на табли и шта се види кад се покрену.
   1 и 2: Муња (четири у низу), 3: Вихор (слова Г и Т), 4: Ватрена кугла (пет у низу), 5: Гутач (четири у квадрату). */
(function(){
  'use strict';
  const TK=window.TK,TAU=Math.PI*2;
  const stegni=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t,meko=t=>1-Math.pow(1-t,3);
  const MUNJA={ime:'Муња',rgb:'60,180,255',boja:'#9fe8ff'};
  const MOC={1:MUNJA,2:MUNJA,3:{ime:'Вихор',rgb:'30,235,165',boja:'#9dffdc'},4:{ime:'Ватрена кугла',rgb:'255,120,24',boja:'#ffcf70'},5:{ime:'Гутач',rgb:'255,170,210',boja:'#ffe3f0'}};
  // ширине кадрова у пољима
  const SIR={vatra:1.34,munja:1.92,vihor:1.42,gutac:1.18};

  const sjajevi={};
  function svetli(g,rgb,x,y,r,a){ // мека светлост; већ мора да буде укључено сабирање („lighter”)
    if(a<=.01||r<=0)return;
    let c=sjajevi[rgb];
    if(!c){c=sjajevi[rgb]=document.createElement('canvas');c.width=c.height=128;const q=c.getContext('2d'),gr=q.createRadialGradient(64,64,0,64,64,64);
      gr.addColorStop(0,'rgba('+rgb+',.95)');gr.addColorStop(.35,'rgba('+rgb+',.5)');gr.addColorStop(.7,'rgba('+rgb+',.13)');gr.addColorStop(1,'rgba('+rgb+',0)');q.fillStyle=gr;q.fillRect(0,0,128,128);}
    g.globalAlpha=stegni(a,0,1);g.drawImage(c,x-r,y-r,2*r,2*r);
  }
  // Кадар i листа ime, ширине sir (у пољима), око тачке (x,y). k: {g,c,dpr}
  function kadar(k,ime,i,sir,x,y,sk,ugao,sx,sy){
    const im=TK.okvir(ime,i,k.c*sir*k.dpr,false);if(!im)return false;
    const g=k.g,w=k.c*sir*(sk==null?1:sk),h=w*im.height/im.width;
    if(ugao||sx!=null){g.save();g.translate(x,y);if(ugao)g.rotate(ugao);if(sx!=null)g.scale(sx,sy);g.drawImage(im,-w/2,-h/2,w,h);g.restore();}
    else g.drawImage(im,x-w/2,y-h/2,w,h);
    return true;
  }
  /* Моћна сличица на табли. k: {g,c,dpr,mirno}; o: {x,y,sk,a,t,id,okret}. ime је врста сличице (за Муњу и Вихор). */
  function mocna(k,m,ime,o){
    const g=k.g,c=k.c,sk=o.sk==null?1:o.sk,a=o.a==null?1:o.a,t=o.t+(o.id||0)*137,sp=k.mirno?5:1,x=o.x,y=o.y,M=MOC[m],R=c*sk;
    g.save();
    g.globalCompositeOperation='lighter';svetli(g,M.rgb,x,y,R*(m===4?1.05:.86),a*((m===5?.34:.5)+.1*Math.sin(t*.005)));
    g.globalCompositeOperation='source-over';g.globalAlpha=a;
    const okr=stegni(4+Math.round(o.okret||0),0,8);
    if(m===1||m===2){
      kadar(k,ime,okr,1.0,x,y,sk);
      g.globalCompositeOperation='lighter';
      kadar(k,'munja',(Math.floor(t/(84*sp))*7+(o.id||0)*5)%12,SIR.munja,x,y,sk,m===2?Math.PI/2:0);
    }else if(m===3){
      const i=Math.floor(t/(44*sp))%12;
      kadar(k,'vihor',i,SIR.vihor,x,y,sk);
      kadar(k,ime,stegni(4+Math.round(Math.sin(t*.0045/sp)*3),0,8),.93,x,y+Math.sin(t*.005/sp)*c*.02,sk);
      kadar(k,'vihor',12+i,SIR.vihor,x,y,sk);
      g.globalCompositeOperation='lighter';g.globalAlpha=a*.45;kadar(k,'vihor',12+i,SIR.vihor,x,y,sk*1.03);
    }else if(m===4){
      kadar(k,'vatra',Math.floor(t/(48*sp))%20,SIR.vatra,x,y+c*.02*sk,sk);
      g.globalCompositeOperation='lighter';svetli(g,'255,190,80',x,y+R*.14,R*.5,a*(.16+.1*Math.sin(t*.021)));
    }else if(m===5){
      // прстен који зове на додир
      const p=(t%1500)/1500;g.globalCompositeOperation='lighter';g.globalAlpha=a*(1-p)*.8;g.strokeStyle='#ffc4de';g.lineWidth=c*.05;g.beginPath();g.ellipse(x,y+R*.36,R*(.3+p*.26),R*(.1+p*.09),0,0,TAU);g.stroke();
      g.globalCompositeOperation='source-over';g.globalAlpha=a*.4;g.fillStyle='#0a0430';g.beginPath();g.ellipse(x,y+R*.42,R*.27,R*.075,0,0,TAU);g.fill();
      g.globalAlpha=a;const h=k.mirno?0:Math.abs(Math.sin(t*.0042))*c*.07;
      const st=k.mirno?0:Math.max(0,1-h/(c*.02))*.05;
      if(!kadar(k,'gutac',Math.floor(t/(115*sp))%12,SIR.gutac,x,y-h*sk-R*.02,sk,0,1+st,1-st))TK.rezerva(g,'kal',x,y,c*.4*sk);
    }
    g.restore();
  }

  // ---------- кад се моћ покрене ----------
  function slucajno(seme){let r=(Math.abs(Math.floor(seme))%2147483646)+1;return()=>{r=(r*16807)%2147483647;return r/2147483647;};}
  function crta(g,T,w,boja,a){g.globalAlpha=a;g.strokeStyle=boja;g.lineWidth=w;g.beginPath();g.moveTo(T[0],T[1]);for(let i=2;i<T.length;i+=2)g.lineTo(T[i],T[i+1]);g.stroke();}
  // изломљена муња од (x0,y0) до (x1,y1): бело језгро, око њега плави сјај, са понеким огранком
  function bolt(g,x0,y0,x1,y1,c,seme,a,deb){
    const L=Math.hypot(x1-x0,y1-y0);if(L<2||a<=.01)return;
    const r=slucajno(seme),n=Math.max(2,Math.round(L/(c*.25))),ux=(x1-x0)/L,uy=(y1-y0)/L,T=[];
    for(let i=0;i<=n;i++){const u=i/n,o=i===0?0:(r()-.5)*c*.36;T.push(x0+(x1-x0)*u-uy*o,y0+(y1-y0)*u+ux*o);}
    g.lineJoin='round';g.lineCap='round';
    for(const [w,b,al] of [[.46,'#1660ff',.2],[.24,'#3fb0ff',.36],[.11,'#a5ecff',.75],[.045,'#ffffff',1]])crta(g,T,c*w*deb,b,a*al);
    for(let q=0;q<Math.min(4,n/3);q++){const i=Math.floor(r()*n)*2,s=r()<.5?-1:1,d=c*(.25+r()*.3),G=[T[i],T[i+1]];let gx=T[i],gy=T[i+1];
      for(let j=0;j<3;j++){gx+=(ux*.6-uy*s*(.5+r()*.6))*d/3;gy+=(uy*.6+ux*s*(.5+r()*.6))*d/3;G.push(gx,gy);}
      crta(g,G,c*.1*deb,'#49b6ff',a*.4);crta(g,G,c*.03*deb,'#ffffff',a*.8);}
  }
  const EF={
    // Муња: из поља iz на обе стране, дуж реда (vod) или колоне, од a0 до a1. e: {iz,pravci:[{vod,y|x,a0,a1}]}
    munja(k,e,s){
      const g=k.g,c=k.c,T=k.tab,p=s/e.traje;g.globalCompositeOperation='lighter';
      svetli(g,'150,225,255',e.iz.x,e.iz.y,c*(1+.6*p),(1-p)*1.1);
      const ost=p<.55?1:1-(p-.55)/.45,mrda=Math.floor(k.sad/(k.mirno?240:78)),front=(s-45)*c/22;
      if(front<=0)return;
      e.pravci.forEach((q,j)=>{
        const vod=q.vod,gde=vod?q.y:q.x,sr=vod?e.iz.x:e.iz.y,a0=q.a0!=null?q.a0:vod?T.x0:T.y0,a1=q.a1!=null?q.a1:vod?T.x1:T.y1;
        const od=Math.max(a0-c*.2,sr-front),dok=Math.min(a1+c*.2,sr+front);
        // сноп испод муње
        const sir=c*.95*(1-p*.5),gr=vod?g.createLinearGradient(0,gde-sir/2,0,gde+sir/2):g.createLinearGradient(gde-sir/2,0,gde+sir/2,0);
        gr.addColorStop(0,'rgba(30,110,255,0)');gr.addColorStop(.5,'rgba(90,190,255,.75)');gr.addColorStop(1,'rgba(30,110,255,0)');
        g.globalAlpha=ost*.75;g.fillStyle=gr;if(vod)g.fillRect(od,gde-sir/2,dok-od,sir);else g.fillRect(gde-sir/2,od,sir,dok-od);
        for(let b=0;b<2;b++){const seme=mrda*7919+b*104729+j*1299709;
          if(vod){bolt(g,sr,gde,dok,gde,c,seme+3,ost,b?.7:1.1);bolt(g,sr,gde,od,gde,c,seme+11,ost,b?.7:1.1);}
          else{bolt(g,gde,sr,gde,dok,c,seme+3,ost,b?.7:1.1);bolt(g,gde,sr,gde,od,c,seme+11,ost,b?.7:1.1);}}
        for(const kr of [od,dok]){if(vod)svetli(g,'190,235,255',kr,gde,c*.5,ost);else svetli(g,'190,235,255',gde,kr,c*.5,ost);}
      });
    },
    // Вихор: усисава све око себе. e: {iz,r (у пољима)}
    vihor(k,e,s){
      const g=k.g,c=k.c,p=s/e.traje,r=e.r*c,ras=p<.26?meko(p/.26):p>.74?1-(p-.74)/.26*.8:1,al=p>.84?1-(p-.84)/.16:1,x=e.iz.x,y=e.iz.y;
      const gr=g.createRadialGradient(x,y,0,x,y,r*ras+1);gr.addColorStop(0,'rgba(2,30,44,.72)');gr.addColorStop(.7,'rgba(2,30,44,.4)');gr.addColorStop(1,'rgba(2,30,44,0)');
      g.globalAlpha=al;g.fillStyle=gr;g.beginPath();g.arc(x,y,r*ras+1,0,TAU);g.fill();
      g.globalCompositeOperation='lighter';
      const u=-s*(k.mirno?.004:.017);
      g.globalAlpha=al*.95;kadar(k,'spirala',0,e.r*2,x,y,ras,u);
      g.globalAlpha=al*.55;kadar(k,'spirala',0,e.r*2,x,y,ras*.62,u*1.5+1);
      svetli(g,'120,255,210',x,y,r*.5*ras,al*.8);
    },
    vihorNapred(k,e,s){ // траке ветра испред усисаних сличица
      const p=s/e.traje,ras=p<.26?meko(p/.26):p>.74?1-(p-.74)/.26*.85:1,al=p>.84?1-(p-.84)/.16:1,i=Math.floor(s/30)%12,g=k.g;
      g.globalAlpha=al;kadar(k,'vihor',12+i,SIR.vihor,e.iz.x,e.iz.y,e.r*1.22*ras);
      g.globalCompositeOperation='lighter';g.globalAlpha=al*.6;kadar(k,'vihor',12+(i+6)%12,SIR.vihor,e.iz.x,e.iz.y,e.r*.8*ras);
    },
    // Ватрена кугла: набубри, па избаци по једну ватру на сваку сличицу исте врсте. e: {iz,zrna:[{x,y,t0,traje}],gasi}
    vatra(k,e,s){
      const g=k.g,c=k.c;
      if(s<e.gasi){const q=s/e.gasi,sk=1+.34*meko(Math.min(1,q*3))+.05*Math.sin(s*.05);
        g.globalCompositeOperation='lighter';svetli(g,'255,130,30',e.iz.x,e.iz.y,c*1.7*sk,.75);g.globalCompositeOperation='source-over';g.globalAlpha=1;
        kadar(k,'vatra',Math.floor(k.sad/40)%20,SIR.vatra,e.iz.x,e.iz.y,sk);}
      e.zrna.forEach((z,j)=>{
        const u=(s-z.t0)/z.traje;if(u<0||u>=1)return;
        const x0=e.iz.x,y0=e.iz.y,dx=z.x-x0,dy=z.y-y0,sav=(j%2?1:-1)*.24,cx=x0+dx*.5-dy*sav,cy=y0+dy*.5+dx*sav;
        const T=q=>{const w=1-q;return[w*w*x0+2*w*q*cx+q*q*z.x,w*w*y0+2*w*q*cy+q*q*z.y];};
        const v=Math.pow(u,1.25),[x,y]=T(v),vx=2*(1-v)*(cx-x0)+2*v*(z.x-cx),vy=2*(1-v)*(cy-y0)+2*v*(z.y-cy),L=Math.hypot(vx,vy)||1;
        g.globalCompositeOperation='lighter';
        for(let i=6;i>0;i--){const q=v-i*.055;if(q<0)continue;const [tx,ty]=T(q);svetli(g,i>3?'255,70,10':'255,150,40',tx,ty,c*(.34-i*.03),.6-i*.07);}
        svetli(g,'255,160,50',x,y,c*.6,.6);
        g.globalCompositeOperation='source-over';g.globalAlpha=1;
        kadar(k,'vatra',(Math.floor(k.sad/36)+j*3)%20,SIR.vatra,x,y,.62,Math.atan2(-vx/L,vy/L));
      });
    },
    // Ветар: беле траке са коврџом пређу преко табле слева надесно. e: {x0,x1,y0,y1}
    vetar(k,e,s){
      const g=k.g,c=k.c,p=s/e.traje,n=k.mirno?4:9;g.lineCap='round';g.strokeStyle='#fff';
      for(let i=0;i<n;i++){
        const r=slucajno(i*7919+13);r();const kas=r()*.38,y=lerp(e.y0,e.y1,(i+.25+r()*.5)/n),duz=c*(1.7+r()*1.7),deb=c*(.05+r()*.05),q=(p-kas)/.6;if(q<=0||q>=1)continue;
        const gl=lerp(e.x0-c,e.x1+c*2,q),Y=x=>y+Math.sin(x/c*1.1+i*2)*c*.15;
        g.globalAlpha=Math.sin(q*Math.PI)*.8;g.lineWidth=deb;g.beginPath();for(let j=0;j<=14;j++){const x=gl-duz*(1-j/14);if(j)g.lineTo(x,Y(x));else g.moveTo(x,Y(x));}
        if(i%2===0)g.arc(gl,Y(gl)-c*.2,c*.2,Math.PI*.5,-Math.PI*.85,true);
        g.stroke();
      }
    },
    // пламен на пољу које је погођено
    plane(k,e,s){
      const g=k.g,p=s/e.traje,sk=e.sk||1;
      g.globalCompositeOperation='lighter';svetli(g,'255,140,40',e.x,e.y,k.c*.8*sk*(1+.3*p),(1-p)*.9);
      g.globalCompositeOperation='source-over';g.globalAlpha=1-p*p;
      kadar(k,'plamen',Math.floor(s/34+(e.faza||0))%10,1.25,e.x,e.y-k.c*(.06+.2*p)*sk,sk*(.75+.5*meko(p)));
    },
    // Ватра и ватра: талас пламена преко целе табле. e: {iz,R}
    talas(k,e,s){
      const g=k.g,c=k.c,p=s/e.traje,r=c*.6+(s-90)*c/75;if(r<=0)return;
      g.globalCompositeOperation='lighter';svetli(g,'255,120,30',e.iz.x,e.iz.y,r*1.25,.55*(1-p));
      for(const [w,b,a] of [[1.5,'255,70,10',.35],[.8,'255,150,40',.6],[.28,'255,245,200',.95]]){g.globalAlpha=a*(1-p*p);g.strokeStyle='rgb('+b+')';g.lineWidth=c*w;g.beginPath();g.arc(e.iz.x,e.iz.y,r,0,TAU);g.stroke();}
    },
    /* Гутач: чучне, скочи на циљ, прогута га, па оде. e: {iz,cilj,skok (ms),nosi} */
    gutac(k,e,s){
      const g=k.g,c=k.c,CUC=110,A=e.iz,B=e.cilj||e.iz,d=Math.hypot(B.x-A.x,B.y-A.y);
      let x=A.x,y=A.y,tlo=A.y,sk=1,sx=1,sy=1,ug=0,i=0,a=1,vis=0;
      if(s<CUC){const q=Math.sin(s/CUC*Math.PI/2);sy=1-.24*q;sx=1+.18*q;y+=c*.09*q;i=0;}
      else if(s<CUC+e.skok){
        const q=(s-CUC)/e.skok,luk=Math.sin(Math.PI*q);vis=luk*(c*1.05+d*.26);
        x=lerp(A.x,B.x,q);tlo=lerp(A.y,B.y,q);y=tlo-vis;sk=1+.5*luk;ug=(B.x-A.x)/(d+c)*.32*Math.cos(Math.PI*q);
        const ist=q<.16?1-q/.16:0;sy=1+.16*ist;sx=1-.1*ist;i=q<.4?12:q<.58?13:q<.76?14:15;
      }else{
        const z=s-CUC-e.skok,kraj=e.traje-CUC-e.skok,q=z/kraj;x=B.x;y=tlo=B.y;
        // кад гута и суседне, прво прогута циљ, па поново отвори уста док му остале не улете
        i=e.jos>0?(z<50?16:z<250?15:z<310?16:z<380?17:z<450?18:19):z<90?16:z<170?17:z<250?18:z<330?17:19;sk=1.14;
        if(q<.22){const w=Math.sin(q/.22*Math.PI);sy=1-.16*w;sx=1+.14*w;}
        if(q>.66){const w=(q-.66)/.34;vis=c*.5*w;y-=vis;sk=1.14*(1-w*w);a=1-w*w*w;}
      }
      // сенка на табли
      g.globalAlpha=.42*a*(1-stegni(vis/(c*3),0,.7));g.fillStyle='#0a0430';g.beginPath();g.ellipse(x,tlo+c*.42,c*.3*(1+vis/(c*6)),c*.09,0,0,TAU);g.fill();
      g.globalCompositeOperation='lighter';svetli(g,MOC[5].rgb,x,y,c*.95*sk,.4*a);
      if(e.nosi===3&&s<CUC+e.skok){g.globalCompositeOperation='source-over';g.globalAlpha=1;kadar(k,'vihor',Math.floor(s/36)%12,SIR.vihor,x,y,sk*1.1);}
      g.globalCompositeOperation='source-over';g.globalAlpha=a;kadar(k,'gutac',i,SIR.gutac,x,y,sk,ug,sx,sy);
      if(s<CUC+e.skok&&e.nosi){
        if(e.nosi===3)kadar(k,'vihor',12+Math.floor(s/36)%12,SIR.vihor,x,y,sk*1.1);
        else{g.globalCompositeOperation='lighter';kadar(k,'munja',(Math.floor(s/60)*7)%12,SIR.munja,x,y,sk,e.nosi===2?Math.PI/2:0);}
      }
    },
    // настанак: блесак у боји моћи
    nastanak(k,e,s){
      const g=k.g,c=k.c,p=s/e.traje,M=MOC[e.m];g.globalCompositeOperation='lighter';
      svetli(g,'255,255,255',e.x,e.y,c*(.5+1.1*meko(p)),(1-p)*(1-p));svetli(g,M.rgb,e.x,e.y,c*(.8+1.5*meko(p)),1-p);
      if(e.m===3){g.globalAlpha=1-p;kadar(k,'spirala',0,2.6,e.x,e.y,.3+.9*meko(p),-s*.014);}
      if(e.m<3){const r=c*(.5+1.1*meko(p)),n=5,b=Math.floor(s/50);for(let i=0;i<n;i++){const u=i*TAU/n+b*.7;bolt(g,e.x+Math.cos(u)*c*.25,e.y+Math.sin(u)*c*.25,e.x+Math.cos(u)*r,e.y+Math.sin(u)*r,c,b*131+i*977+5,1-p,.6);}}
      g.strokeStyle='rgb('+M.rgb+')';g.globalAlpha=1-p;g.lineWidth=c*.16*(1-p)+1;g.beginPath();g.arc(e.x,e.y,c*(.35+1.1*meko(p)),0,TAU);g.stroke();
      if(e.m===4){g.globalCompositeOperation='source-over';g.globalAlpha=1-p*p;kadar(k,'plamen',Math.floor(s/34)%10,1.9,e.x,e.y-c*.25*p,.8+.6*meko(p));}
    }
  };
  window.TM={MOC,SIR,EF,mocna,kadar,svetli,bolt};
})();

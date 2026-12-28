// Низ Црвену линију: нивои 13 до 32, места поред којих се у њима плови и новина сваког нивоа. Игра и првих 12 нивоа су у plovidba.js,
// који овај фајл позове једном (Igre.plovidbaNovine) и преда му А: своје мере, стање и помоћне цртеже.
// Сваки ниво има једну новину. Она је или нова ствар на путу (VRSTE) или правило које важи цео ниво (NOVINE), а најчешће обоје.
// Осим рампе (16) и уљеза који упада са стране (26), новина само помаже: кад се промаши, срце остаје.
// Чињенице у текстовима су из атласа (књига 11). Звонца, капије, вожња жицом и слично су слика за игру, а не чињеница.
Igre.plovidbaNovine=function(A){
  var W=A.W,TOK=A.TOK,M=A.M,redom=A.redom;
  var stegni=A.stegni,glatko=A.glatko,kv=A.kv,sl=A.sl,obala=A.obala,uStranu=A.uStranu,niz=A.niz;
  var natpis=A.natpis,prsni=A.prsni,prsten=A.prsten,zaobljen=A.zaobljen,krug2=A.krug2,elipsa=A.elipsa,zvezda=A.zvezda,srce=A.srce,mehur=A.mehur,plocica=A.plocica,brojka=A.brojka;
  var TAMNA='#171c44';        // боја ивица, иста као у целој игри
  function zvuk(z){Igre.zvuk(z);}
  function vreme(o){return (o.d-A.N.s)/(TOK*A.brzina());} // за колико секунди зрнце стиже до те ствари, кад струја тече обично
  var RASTE=1.2;              // 29: на колико секунди мехур стрпљења порасте за један
  var STIZE=2.6;              // 30: колико секунди гласник трчи до врха поља
  var MASU=['Мехови','Бубрићи','Адреналин','Инсулин','Памтиша','Мелатонин','Чепићи','Мајстор Такт','Метлари','Гутачи','Грелин','Ига','Капетан Кортизол','Серотонин']; // 32: ко маше са обала
  function prviPut(){return A.krug===1&&!A.P.pr[A.N.d.id]&&!A.U.pr[A.N.d.id];}
  function savet(tekst){if(prviPut())natpis(W/2,122,tekst,2.6,1.05,'#fff');} // кратак савет уз новину која није ствар на путу
  function savet2(tekst){if(prviPut())natpis(W/2,160,tekst,2.8,1.05,'#fff');}
  function font(g,v){g.font='800 '+v+'px '+A.FONT;}
  function slovo(g,tekst,x,y,v,boja,ivica){ // натпис са тамном ивицом, у средини
    font(g,v);g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';
    if(ivica){g.strokeStyle=TAMNA;g.lineWidth=ivica;g.strokeText(tekst,x,y);}
    g.fillStyle=boja;g.fillText(tekst,x,y);g.textBaseline='alphabetic';
  }

  /* ---------- места ---------- */
  function mestoM(id,ime,telo,slika){M[slika||id]={id:id,slika:slika,ime:ime,telo:telo};}
  mestoM('kapija','Капија','зеница');mestoM('peron','Перон','мрежњача');mestoM('pruga','Брза пруга','видни живац');mestoM('atelje','Атеље','потиљак мозга');
  mestoM('stanica','Главна станица','хипоталамус');mestoM('posta','Главна пошта','хипофиза');mestoM('nos','Ваздушна капија','нос');mestoM('straza','Стражарница','лимфни чвор','straza3');
  mestoM('slezina','Слезина','слезина');mestoM('mlin','Млин','желудац');mestoM('hole','Холеова радионица','почетак црева');mestoM('magacini','Магацини','масно ткиво');
  mestoM('skele','Скеле','кости');mestoM('zid','Градски зид','кожа');mestoM('kicma','Кичма','кичма');mestoM('uzbuna','Узбунска пруга','живци');
  M.slezina.telo='';M.kicma.telo=''; // исто име и у телу и на мапи

  var IZGLED={
    kapija:{tlo:'#c5dc9c',deb:11,ivica:'#4d5230',zid:'#9a9a72',sjaj:'#d8d6ae',puls:.06},
    peron:{tlo:'#fbe6b4',deb:9,ivica:'#8a6a2a',zid:'#e6bf6a',sjaj:'#fdeab8',puls:.06},
    pruga:{tlo:'#f8e8c4',deb:8,ivica:'#7a6a4a',zid:'#e2c894',sjaj:'#faeccb',puls:.06},
    atelje:{tlo:'#efe7da',deb:9,ivica:'#6e6a72',zid:'#cfcac6',sjaj:'#ffffff',puls:.06},
    stanica:{tlo:'#d39a70',deb:10,ivica:'#5c2c1a',zid:'#a8593a',sjaj:'#dca07c',puls:.08},
    posta:{tlo:'#f0d9ac',deb:9,ivica:'#5a3a1c',zid:'#a87c4c',sjaj:'#dcb98a',puls:.08},
    nos:{tlo:'#e9b3c0',deb:9,ivica:'#8a4a60',zid:'#d98aa0',sjaj:'#f8d0da',puls:.08},
    slezina:{tlo:'#a35a5e',deb:10,ivica:'#4a1c26',zid:'#7c3640',sjaj:'#bd7a80',puls:.08},
    mlin:{tlo:'#e8c08a',deb:10,ivica:'#6e4420',zid:'#c48a4c',sjaj:'#f0d0a0',puls:.08},
    hole:{tlo:'#f4dfb4',deb:9,ivica:'#5e4a2c',zid:'#b89a6c',sjaj:'#ead6b0',puls:.08},
    magacini:{tlo:'#e6b56a',deb:9,ivica:'#7a4a1c',zid:'#d0903e',sjaj:'#f6d296',puls:.06},
    skele:{tlo:'#f3ead6',deb:9,ivica:'#6e4a2a',zid:'#b98a5a',sjaj:'#e6caa2',puls:.06},
    zid:{tlo:'#a8785a',deb:12,ivica:'#3e2218',zid:'#7c4e38',sjaj:'#b08468',puls:.06},
    kicma:{tlo:'#f6d9a2',deb:9,ivica:'#8a5a2a',zid:'#e8a84e',sjaj:'#fbdc9c',puls:.06},
    uzbuna:{tlo:'#f7dca8',deb:9,ivica:'#8a5a2a',zid:'#ef9d3c',sjaj:'#ffd894',puls:.08}
  };
  function list(g,x,y,r,u){g.beginPath();g.ellipse(x,y,r,r*.5,u,0,7);g.fill();g.stroke();}
  function sine(g,k,od,dok,x0,boja,prag){ // пруга дуж обале: две шине и прагови; x0: колико је од ивице струје
    var j,y,x;
    g.lineCap='butt';g.strokeStyle=prag;g.lineWidth=3;g.beginPath();
    for(j=Math.floor(od/13);j*13<dok+13;j++){y=A.YH-(j*13-A.N.s);x=uStranu(k,obala(j*13,k),x0);g.moveTo(x,y);g.lineTo(uStranu(k,x,17),y);}g.stroke();
    [3,14].forEach(function(dx){g.beginPath();for(j=Math.floor(od/18)-1;j*18<dok+36;j++){y=A.YH-(j*18-A.N.s);x=uStranu(k,obala(j*18,k),x0+dx);g[j===Math.floor(od/18)-1?'moveTo':'lineTo'](x,y);}
      g.strokeStyle='rgba(23,28,68,.5)';g.lineWidth=4;g.stroke();g.strokeStyle=boja;g.lineWidth=2.4;g.stroke();});
  }
  var UKRASI={
    kapija:{
      tlo:function(g,k,od,dok,I){ // камен и лишће око Капије, као на мапи
        niz(k,od,dok,30,function(d,y,x0,j){var x=uStranu(k,x0,I.deb+9+sl(j*2.3+k*3)*32),r=5+sl(j*3.1+k)*4;
          g.strokeStyle='#4a6a2c';g.lineWidth=1.1;g.fillStyle=j%3?'#7fae4e':'#9cc768';list(g,x,y,r*1.3,sl(j)*3);list(g,x+r,y+r*.9,r,sl(j)*3+1.4);});
        niz(k,od,dok,120,function(d,y,x0,j){var x=uStranu(k,x0,I.deb+26); // мала Капија: шарена дужица са зеницом
          krug2(g,x,y,12);g.fillStyle='#e9c65a';g.strokeStyle='#4d5230';g.lineWidth=1.6;g.fill();g.stroke();krug2(g,x,y,8.6);g.fillStyle='#9cc84a';g.fill();
          elipsa(g,x,y,2.8,6.6);g.fillStyle='#3a2a18';g.fill();krug2(g,x+3,y-4,1.8);g.fillStyle='#fff';g.fill();});
      }},
    peron:{
      tlo:function(g,k,od,dok,I){ // Чепићи на Перону: капе у три боје
        niz(k,od,dok,27,function(d,y,x0,j){cepic(g,uStranu(k,x0,I.deb+9+sl(j*2.3+k*3)*24),y,((j%3)+3)%3,.9);});
      }},
    pruga:{
      tlo:function(g,k,od,dok,I){sine(g,k,od,dok,I.deb+4,'#7cc4ea','rgba(150,120,80,.65)');}},
    atelje:{
      tlo:function(g,k,od,dok,I){ // мрље боје и сликарски ногари
        var B=['#e8455e','#2d9fd8','#f2b400','#55b86a','#9a6ad8'];
        niz(k,od,dok,24,function(d,y,x0,j){krug2(g,uStranu(k,x0,I.deb+5+sl(j*2.3+k*3)*40),y,2.4+sl(j*3.1+k)*3);g.fillStyle=B[((j%5)+5)%5];g.globalAlpha=.75;g.fill();g.globalAlpha=1;});
        niz(k,od,dok,104,function(d,y,x0,j){var x=uStranu(k,x0,I.deb+22);
          g.strokeStyle='#7a5230';g.lineWidth=2.2;g.lineCap='round';g.beginPath();g.moveTo(x-8,y+14);g.lineTo(x-3,y-12);g.moveTo(x+8,y+14);g.lineTo(x+3,y-12);g.stroke();
          g.fillStyle='#fffdf6';g.strokeStyle='#5a3a1c';g.lineWidth=1.4;zaobljen(g,x-10,y-10,20,16,2);g.fill();g.stroke();
          g.fillStyle=B[((j%5)+5)%5];krug2(g,x-3,y-3,3);g.fill();g.fillStyle=B[(((j+2)%5)+5)%5];krug2(g,x+4,y-1,2.4);g.fill();});
      }},
    stanica:{
      tlo:function(g,k,od,dok,I){ // цигле Станице и њени сатови
        var j,i,y,x,a=k?W-104:-6;
        g.strokeStyle='rgba(92,44,26,.35)';g.lineWidth=1;g.beginPath();
        for(j=Math.floor(od/12)-1;j*12<dok+12;j++){y=A.YH-(j*12-A.N.s);g.moveTo(a,y);g.lineTo(a+110,y);for(i=0;i<6;i++){x=a+i*20+(j&1?10:0);g.moveTo(x,y);g.lineTo(x,y-12);}}g.stroke();
        niz(k,od,dok,96,function(d,y,x0,j){var x=uStranu(k,x0,I.deb+20),u=j*1.3;
          krug2(g,x,y,11);g.fillStyle='#fffdf2';g.strokeStyle='#5c2c1a';g.lineWidth=2;g.fill();g.stroke();
          g.lineWidth=1.5;g.lineCap='round';g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.sin(u)*7,y-Math.cos(u)*7);g.moveTo(x,y);g.lineTo(x+Math.sin(u*3)*4.6,y-Math.cos(u*3)*4.6);g.stroke();});
      }},
    posta:{
      tlo:function(g,k,od,dok,I){ // писма у сандучићима Поште
        niz(k,od,dok,40,function(d,y,x0,j){pismo(g,uStranu(k,x0,I.deb+14+sl(j*2.3+k*3)*20),y,1,(sl(j)-.5)*.7);});
        niz(k,od,dok,150,function(d,y,x0,j){var x=uStranu(k,x0,I.deb+30);
          krug2(g,x,y,13);g.fillStyle='#9c7044';g.strokeStyle='#4a2c14';g.lineWidth=1.5;g.fill();g.stroke();krug2(g,x,y,8);g.fillStyle='#c79a63';g.fill();g.stroke();});
      }},
    nos:{
      tlo:function(g,k,od,dok,I,t){ // метлице Метлара: све машу у истом ритму
        niz(k,od,dok,17,function(d,y,x0,j){var x=uStranu(k,x0,I.deb+3+sl(j*2.3+k*3)*26),u=Math.sin(t*3+j*.5)*.5,s=k?1:-1;
          g.strokeStyle='#f7dfe6';g.lineWidth=2.6;g.lineCap='round';g.beginPath();g.moveTo(x+s*8,y);g.quadraticCurveTo(x+s*3,y,x-s*3,y-6*u);g.stroke();
          krug2(g,x-s*3,y-6*u,2.2);g.fillStyle='#fff';g.fill();});
      }},
    slezina:{
      tlo:function(g,k,od,dok,I){ // мека као сунђер: рупице
        niz(k,od,dok,19,function(d,y,x0,j){var r=3+sl(j*3.1+k)*6,x=uStranu(k,x0,I.deb+r+sl(j*2.3+k*3)*34);
          elipsa(g,x,y,r,r*.8);g.fillStyle='#6a2a34';g.fill();elipsa(g,x,y+r*.18,r*.78,r*.56);g.fillStyle='#8a424a';g.fill();});
      }},
    mlin:{
      tlo:function(g,k,od,dok,I){ // каша се врти у круг
        niz(k,od,dok,46,function(d,y,x0,j){var x=uStranu(k,x0,I.deb+22+sl(j*2.3+k*3)*12),i,a;
          krug2(g,x,y,14);g.fillStyle='#f2d49a';g.strokeStyle='rgba(110,68,32,.55)';g.lineWidth=1.3;g.fill();g.stroke();
          g.beginPath();for(i=0;i<=22;i++){a=i*.5+j;g[i?'lineTo':'moveTo'](x+Math.cos(a)*i*.52,y+Math.sin(a)*i*.52);}g.strokeStyle='rgba(168,104,44,.8)';g.lineWidth=1.5;g.stroke();});
      }},
    hole:{
      tlo:function(g,k,od,dok,I){ // жбуње и зелена заставица
        niz(k,od,dok,38,function(d,y,x0,j){var x=uStranu(k,x0,I.deb+8+sl(j*2.3+k*3)*34),r=5+sl(j*3.1+k)*4;
          krug2(g,x,y,r);g.fillStyle='#8aa84a';g.strokeStyle='rgba(70,84,34,.6)';g.lineWidth=1.1;g.fill();g.stroke();});
        niz(k,od,dok,130,function(d,y,x0,j){zastavica(g,uStranu(k,x0,I.deb+20),y,1.1,'#3fa047');});
      }},
    magacini:{
      tlo:function(g,k,od,dok,I){ // ћелије масног ткива: у свакој је гориво, нацртано као пламичак
        niz(k,od,dok,29,function(d,y,x0,j){var r=11+sl(j*3.1+k)*4,x=uStranu(k,x0,I.deb+r-2+sl(j*2.3+k*3)*24);
          krug2(g,x,y,r);g.fillStyle='#eec07a';g.strokeStyle='#9a6428';g.lineWidth=1.4;g.fill();g.stroke();krug2(g,x,y,r*.66);g.fillStyle='#dc9c4a';g.fill();
          plamicak(g,x,y+r*.1,r*.052);});
      }},
    skele:{
      tlo:function(g,k,od,dok,I){ // скеле од дрвета и наслагани слојеви
        niz(k,od,dok,52,function(d,y,x0,j){var a=uStranu(k,x0,I.deb+2),b=uStranu(k,x0,I.deb+48);
          g.strokeStyle='#8a5c34';g.lineWidth=4;g.lineCap='butt';g.beginPath();g.moveTo(a,y);g.lineTo(b,y);g.moveTo(uStranu(k,x0,I.deb+10),y);g.lineTo(uStranu(k,x0,I.deb+34),y-50);g.stroke();
          for(var i=0;i<1+((j%3)+3)%3;i++){elipsa(g,uStranu(k,x0,I.deb+20),y-5-i*4,7,2.8);g.fillStyle='#f3d79a';g.strokeStyle='#7a5a24';g.lineWidth=1;g.fill();g.stroke();}});
      }},
    zid:{
      tlo:function(g,k,od,dok,I){ // дебели слојеви Градског зида
        for(var i=0;i<6;i++){g.beginPath();
          for(var j=Math.floor(od/16)-1,p=j;j*16<dok+32;j++){var y=A.YH-(j*16-A.N.s),x=uStranu(k,obala(j*16,k),I.deb+7+i*9+Math.sin(j*.45+i*1.7)*3);g[j===p?'moveTo':'lineTo'](x,y);}
          g.strokeStyle=i%2?'rgba(62,34,24,.55)':'rgba(214,170,138,.4)';g.lineWidth=2;g.stroke();}
      }},
    kicma:{
      tlo:function(g,k,od,dok,I){ // пршљенови Кичме
        niz(k,od,dok,34,function(d,y,x0,j){prsljen(g,uStranu(k,x0,I.deb+24),y,1);});
      }},
    uzbuna:{
      tlo:function(g,k,od,dok,I){sine(g,k,od,dok,I.deb+4,'#ff9a3d','rgba(138,90,42,.55)');}}
  };

  /* ---------- мали цртежи ---------- */
  var TIM=[['#e8455e','#8a1c30'],['#4fb562','#1f6a30'],['#3f7ae0','#1c3f8a']];       // Црвени, Зелени и Плави тим Чепића
  function cepic(g,x,y,b,s){ // Чепић одозго: купаста капа
    g.fillStyle=TIM[b][0];g.strokeStyle=TIM[b][1];g.lineWidth=1.2;g.lineJoin='round';
    krug2(g,x,y+3*s,5.6*s);g.fill();g.stroke();g.beginPath();g.moveTo(x-4.6*s,y);g.lineTo(x,y-11*s);g.lineTo(x+4.6*s,y);g.closePath();g.fill();g.stroke();
    g.fillStyle='rgba(255,255,255,.75)';krug2(g,x-1.6*s,y-3*s,.9*s);g.fill();krug2(g,x+1.4*s,y+3*s,.9*s);g.fill();
  }
  function zvono(g,x,y,s,boja,ivica,u){ // звонце са дршком; u: колико се њише
    g.save();g.translate(x,y-7*s);g.rotate(u||0);g.scale(s,s);g.lineJoin='round';g.lineCap='round';
    g.strokeStyle=ivica;g.fillStyle='#b98850';g.lineWidth=1.2;zaobljen(g,-1.7,-4.4,3.4,6,1.5);g.fill();g.stroke();
    krug2(g,0,13.4,2);g.fillStyle='#fff6cf';g.fill();g.stroke();
    g.beginPath();g.moveTo(-7.6,12);g.quadraticCurveTo(-4.6,9,-4.4,4.6);g.quadraticCurveTo(-4,.8,0,.8);g.quadraticCurveTo(4,.8,4.4,4.6);g.quadraticCurveTo(4.6,9,7.6,12);g.closePath();
    g.fillStyle=boja;g.fill();g.stroke();g.strokeStyle='rgba(255,255,255,.75)';g.lineWidth=1.4;g.beginPath();g.moveTo(-2.2,4);g.lineTo(-3,8.6);g.stroke();
    g.restore();
  }
  function pismo(g,x,y,s,u){ // коверта
    g.save();g.translate(x,y);g.rotate(u||0);g.scale(s,s);g.lineJoin='round';
    zaobljen(g,-8,-5.4,16,10.8,1.6);g.fillStyle='#fffdf4';g.strokeStyle='#7a5a34';g.lineWidth=1.1;g.fill();g.stroke();
    g.beginPath();g.moveTo(-7.6,-5);g.lineTo(0,1);g.lineTo(7.6,-5);g.stroke();g.fillStyle='#e8455e';srce(g,0,.6,1.7);g.fill();g.restore();
  }
  function zastavica(g,x,y,s,boja){
    g.lineJoin='round';g.lineCap='round';g.strokeStyle='#4a3520';g.lineWidth=2*s;g.beginPath();g.moveTo(x,y+12*s);g.lineTo(x,y-12*s);g.stroke();
    g.fillStyle=boja;g.lineWidth=1.2;g.beginPath();g.moveTo(x,y-12*s);g.quadraticCurveTo(x+6*s,y-15*s,x+13*s,y-11*s);g.lineTo(x+13*s,y-2*s);g.quadraticCurveTo(x+6*s,y-6*s,x,y-3*s);g.closePath();g.fill();g.stroke();
  }
  function plamicak(g,x,y,s){
    g.beginPath();g.moveTo(x,y-9*s);g.bezierCurveTo(x+7*s,y-2*s,x+6*s,y+7*s,x,y+7.5*s);g.bezierCurveTo(x-6*s,y+7*s,x-7*s,y-1*s,x,y-9*s);g.closePath();g.fillStyle='#ffb52e';g.strokeStyle='#a85a10';g.lineWidth=1;g.fill();g.stroke();
  }
  function prsljen(g,x,y,s){
    g.fillStyle='#f6ead0';g.strokeStyle='#8a6a40';g.lineWidth=1.4;g.lineJoin='round';
    zaobljen(g,x-20*s,y-4.5*s,40*s,9*s,4.5*s);g.fill();g.stroke();zaobljen(g,x-10*s,y-9*s,20*s,18*s,6*s);g.fill();g.stroke();
    krug2(g,x,y,3.4*s);g.fillStyle='#e8a84e';g.fill();g.stroke();
  }
  function sunce(g,x,y,r,t){ // сунце са зрацима
    var i,a;g.save();g.translate(x,y);g.rotate((t||0)*.4);g.strokeStyle='#e08a00';g.lineWidth=r*.28;g.lineCap='round';g.beginPath();
    for(i=0;i<8;i++){a=i*Math.PI/4;g.moveTo(Math.cos(a)*r*1.3,Math.sin(a)*r*1.3);g.lineTo(Math.cos(a)*r*1.62,Math.sin(a)*r*1.62);}g.stroke();
    krug2(g,0,0,r);g.fillStyle='#ffcc33';g.strokeStyle='#9a6200';g.lineWidth=1.2;g.fill();g.stroke();g.restore();
  }
  function mesec(g,x,y,r){ // млад месец
    g.beginPath();g.arc(x,y,r*1.15,.9,5.05);g.quadraticCurveTo(x-r*.35,y+r*.1,x+Math.cos(.9)*r*1.15,y+Math.sin(.9)*r*1.15);g.closePath();
    g.fillStyle='#fff3c4';g.strokeStyle='#4a4f8a';g.lineWidth=1.2;g.lineJoin='round';g.fill();g.stroke();
  }
  function virus(g,o,r,t,uplasen){ // вирус кијавице: ситна лопта од троуглова
    var i,a,b,u=t*.6+(o.f||0);
    g.save();g.rotate(u);g.lineJoin='round';g.strokeStyle='#1f5a66';g.lineWidth=1.1;
    g.fillStyle='#e8657a';for(i=0;i<8;i++){a=i*.785;b=a+.39;g.beginPath();g.moveTo(Math.cos(a)*r*.8,Math.sin(a)*r*.8);g.lineTo(Math.cos(b)*r*1.28,Math.sin(b)*r*1.28);g.lineTo(Math.cos(a+.785)*r*.8,Math.sin(a+.785)*r*.8);g.closePath();g.fill();g.stroke();}
    krug2(g,0,0,r*.9);g.fillStyle='#5cc0c8';g.fill();g.stroke();
    g.strokeStyle='rgba(31,90,102,.45)';g.lineWidth=.9;g.beginPath();for(i=0;i<3;i++){a=i*2.094;g.moveTo(Math.cos(a)*r*.86,Math.sin(a)*r*.86);g.lineTo(Math.cos(a+2.094)*r*.86,Math.sin(a+2.094)*r*.86);}g.stroke();
    g.restore();A.lice(g,r*1.05,0,.4,uplasen);
  }
  function izvidjac(g,x,y,s,ruke,t,tacna){ // Извиђач: бео троугао са много разгранатих руку; ruke: 0 спуштене, 1 дигнуте; tacna: носи комадић на тацни
    var i,a,q,x1,y1;
    g.save();g.translate(x,y);g.scale(s,s);g.lineCap='round';g.lineJoin='round';
    [['#6b6f94',3.4],['#fff',1.7]].forEach(function(b){g.strokeStyle=b[0];g.lineWidth=b[1];g.beginPath();
      for(i=0;i<8;i++){q=i<4?-1:1;a=(.25+(i%4)*.3)*(1-ruke)+(-.95+(i%4)*.34)*ruke+Math.sin(t*(ruke?14:4)+i)*.1; // угао руке од бока
        x1=q*Math.cos(a)*11;y1=Math.sin(a)*11-1;g.moveTo(q*4,-1+(i%4)*1.6);g.lineTo(x1,y1);g.lineTo(x1+q*Math.cos(a-.5)*6,y1+Math.sin(a-.5)*6);g.moveTo(x1,y1);g.lineTo(x1+q*Math.cos(a+.5)*5,y1+Math.sin(a+.5)*5);}
      g.stroke();});
    g.beginPath();g.moveTo(0,-11);g.quadraticCurveTo(12,7,9.5,9.5);g.quadraticCurveTo(0,12,-9.5,9.5);g.quadraticCurveTo(-12,7,0,-11);g.closePath();g.fillStyle='#fff';g.strokeStyle='#6b6f94';g.lineWidth=1.4;g.fill();g.stroke();
    g.fillStyle=TAMNA;krug2(g,-2.6,1,1.1);g.fill();krug2(g,2.6,1,1.1);g.fill();
    g.strokeStyle=TAMNA;g.lineWidth=1;g.beginPath();if(ruke>.5){krug2(g,0,5,1.7);g.fill();}else{g.arc(0,3,2.6,.3,2.8);g.stroke();}
    g.fillStyle='#e8455e';srce(g,4.6,6,1.5);g.fill();
    if(tacna){elipsa(g,14,-7,7,2.4);g.fillStyle='#cfd6ee';g.strokeStyle='#4d5270';g.lineWidth=1.1;g.fill();g.stroke();komad(g,14,-11,.7);}
    g.restore();
  }
  function komad(g,x,y,s){ // комадић вируса: један троугао
    g.beginPath();g.moveTo(x,y-7*s);g.lineTo(x+7*s,y+5*s);g.lineTo(x-7*s,y+5*s);g.closePath();g.fillStyle='#e8657a';g.strokeStyle='#8a1c30';g.lineWidth=1.3;g.lineJoin='round';g.fill();g.stroke();
    krug2(g,x,y+1*s,1.8*s);g.fillStyle='#5cc0c8';g.fill();g.stroke();
  }
  var JELO=['доручак','ручак','вечера'];
  function jelo(g,v,x,y,s){ // доручак (јаје), ручак (чинија) и вечера (хлеб)
    g.save();g.translate(x,y);g.scale(s,s);g.lineJoin='round';g.strokeStyle='#6e4420';g.lineWidth=1.2;
    if(v===0){elipsa(g,0,0,7,5.6);g.fillStyle='#fffdf4';g.fill();g.stroke();krug2(g,.6,-.3,2.6);g.fillStyle='#ffb52e';g.fill();g.stroke();}
    else if(v===1){g.beginPath();g.arc(0,-1,7,0,Math.PI);g.closePath();g.fillStyle='#e07a4a';g.fill();g.stroke();elipsa(g,0,-1,7,2.2);g.fillStyle='#f6d98a';g.fill();g.stroke();}
    else{zaobljen(g,-7,-4.6,14,9.4,4);g.fillStyle='#e2a85a';g.fill();g.stroke();g.beginPath();g.moveTo(-3,-2.6);g.lineTo(-1.6,.4);g.moveTo(1,-2.6);g.lineTo(2.4,.4);g.stroke();}
    g.restore();
  }
  function rucica(g,x,y,s,u){ // Холеова ручица: полуга са зеленом куглом
    g.save();g.translate(x,y);g.scale(s,s);g.lineCap='round';g.lineJoin='round';
    zaobljen(g,-7,3,14,6,2.4);g.fillStyle='#8f9ac8';g.strokeStyle=TAMNA;g.lineWidth=1.3;g.fill();g.stroke();
    g.save();g.translate(0,4);g.rotate(u);g.strokeStyle=TAMNA;g.lineWidth=4.2;g.beginPath();g.moveTo(0,0);g.lineTo(0,-10);g.stroke();g.strokeStyle='#e0b040';g.lineWidth=2.2;g.stroke();
    krug2(g,0,-11.4,3.6);g.fillStyle='#3fa047';g.strokeStyle=TAMNA;g.lineWidth=1.3;g.fill();g.stroke();g.restore();g.restore();
  }
  var PERLE=['#e8455e','#f2b400','#3fb553','#2d9fd8','#9a6ad8','#ff8a3d'];
  function perla(g,x,y,r,b){krug2(g,x,y,r);g.fillStyle=b;g.strokeStyle='rgba(23,28,68,.8)';g.lineWidth=1.2;g.fill();g.stroke();krug2(g,x-r*.3,y-r*.35,r*.26);g.fillStyle='rgba(255,255,255,.85)';g.fill();}
  function buric(g,x,y,s){ // буре са горивом
    g.save();g.translate(x,y);g.scale(s,s);g.lineJoin='round';g.strokeStyle='#5a3414';g.lineWidth=1.4;
    g.beginPath();g.moveTo(-6.5,-9);g.quadraticCurveTo(-10.5,0,-6.5,9);g.lineTo(6.5,9);g.quadraticCurveTo(10.5,0,6.5,-9);g.closePath();g.fillStyle='#c98a48';g.fill();g.stroke();
    g.beginPath();g.moveTo(-2.4,-9);g.quadraticCurveTo(-4,0,-2.4,9);g.moveTo(2.4,-9);g.quadraticCurveTo(4,0,2.4,9);g.lineWidth=.8;g.stroke();
    g.strokeStyle='#6b6f94';g.lineWidth=2;g.beginPath();g.moveTo(-8,-5);g.lineTo(8,-5);g.moveTo(-8,5);g.lineTo(8,5);g.stroke();
    krug2(g,0,0,4.6);g.fillStyle='#fff8e6';g.strokeStyle='#5a3414';g.lineWidth=1;g.fill();g.stroke();plamicak(g,0,.4,.42);g.restore();
  }
  function cedulja(g,x,y,s,u){ // Глукагонова цедуља: на њој је нацртана коцкица шећера
    g.save();g.translate(x,y);g.rotate(u||0);g.scale(s,s);g.lineJoin='round';
    zaobljen(g,-7.5,-9,15,18,2);g.fillStyle='#fffdf2';g.strokeStyle='#7a5a34';g.lineWidth=1.2;g.fill();g.stroke();
    A.kockica(g,0,-3,3.4,.15);g.strokeStyle='#8f9ac8';g.lineWidth=1.3;g.beginPath();g.moveTo(-4.6,3.4);g.lineTo(4.6,3.4);g.moveTo(-4.6,6.2);g.lineTo(2,6.2);g.stroke();g.restore();
  }
  function paket(g,x,y,s,u){ // Игин пакет: сандучић са грађом
    g.save();g.translate(x,y);g.rotate(u||0);g.scale(s,s);g.lineJoin='round';g.strokeStyle='#6e4a2a';g.lineWidth=1.3;
    g.fillStyle='#e8702a';for(var i=0;i<3;i++){krug2(g,-5+i*5,-5.4,3);g.fill();g.stroke();}
    zaobljen(g,-9,-4,18,12,2);g.fillStyle='#fbf3e0';g.fill();g.stroke();g.beginPath();g.moveTo(-9,0);g.lineTo(9,0);g.moveTo(-9,4);g.lineTo(9,4);g.lineWidth=1;g.stroke();
    g.fillStyle='#e8455e';srce(g,0,1.8,2.2);g.fill();g.restore();
  }
  function pospanko(g,x,y,s,t,f){ // поспано зрнце: затворених очију
    A.zrnce(g,x,y,s,1,Math.sin(t*1.2+f)*.1,false);
    g.strokeStyle='#5a0d1c';g.lineWidth=1.5;g.lineCap='round';g.beginPath();g.arc(x-6*s,y-1.5,2.7*s,.25,2.9);g.moveTo(x+8.6*s,y-.8);g.arc(x+6*s,y-1.5,2.7*s,.25,2.9);g.stroke();
    krug2(g,x,y+5*s,1.4*s);g.fillStyle='#5a0d1c';g.fill();
    var k=(t*.6+f)%1;g.globalAlpha=Math.sin(Math.PI*k);slovo(g,'z',x+15*s+k*6,y-10*s-k*12,8+k*5,'#fff',2.4);g.globalAlpha=1;
  }
  function varnica(g,x,y,r,u,boja){ // искра са осам кракова
    g.beginPath();for(var i=0;i<16;i++){var a=u+i*Math.PI/8,d=i%2?r*.5:i%4?r*.8:r*1.15;g[i?'lineTo':'moveTo'](x+Math.cos(a)*d,y+Math.sin(a)*d);}g.closePath();
    g.fillStyle=boja||'#ff9a3d';g.strokeStyle='#8a3a00';g.lineWidth=1.2;g.lineJoin='round';g.fill();g.stroke();krug2(g,x,y,r*.38);g.fillStyle='#fff6cf';g.fill();
  }
  function glasnik(g,x,y,s,t){ // Сити гласник: савијена цев са ножицама, носи коверту
    var k=Math.sin(t*16);
    g.save();g.translate(x,y);g.scale(s,s);g.lineCap='round';g.lineJoin='round';
    g.strokeStyle='#8a5a34';g.lineWidth=4.4;g.beginPath();g.moveTo(-3,8);g.lineTo(-3,13+k*2);g.moveTo(3,8);g.lineTo(3,13-k*2);g.stroke();
    [['#8a5a34',9.6],['#f4c79c',7.2]].forEach(function(b){g.strokeStyle=b[0];g.lineWidth=b[1];g.beginPath();g.moveTo(-6.5,-11);g.quadraticCurveTo(-7,5,0,5);g.quadraticCurveTo(7,5,6.5,-11);g.stroke();});
    g.strokeStyle='#8a5a34';g.lineWidth=1;g.fillStyle='#e0a878';elipsa(g,-6.5,-13,3.6,1.7);g.fill();g.stroke();elipsa(g,6.5,-13,3.6,1.7);g.fill();g.stroke();
    g.fillStyle=TAMNA;krug2(g,-2.2,3.6,.9);g.fill();krug2(g,2.2,3.6,.9);g.fill();
    pismo(g,0,9.4,.72,k*.06);g.restore();
  }
  function klupko(g,x,y,r){ // Окситоцинино клупче црвеног конца
    krug2(g,x,y,r);g.fillStyle='#d8233c';g.strokeStyle='#7a0f22';g.lineWidth=1.2;g.fill();g.stroke();g.strokeStyle='rgba(255,190,190,.8)';g.lineWidth=.9;
    g.beginPath();g.ellipse(x,y,r*.85,r*.4,.6,0,7);g.stroke();g.beginPath();g.ellipse(x,y,r*.85,r*.4,-.7,0,7);g.stroke();
  }
  function srdasce(g,x,y,v){srce(g,x,y,v);g.lineJoin='round';g.strokeStyle='#fff';g.lineWidth=4;g.stroke();g.strokeStyle='#a3162e';g.lineWidth=1.4;g.stroke();g.fillStyle='#ff5a78';g.fill();krug2(g,x-v*.42,y-v*.35,v*.18);g.fillStyle='rgba(255,255,255,.85)';g.fill();}

  // Исто правило као грудва мрвица (удар односи срце, Ипсилонка се не лепи), а другачији изглед.
  var GRUDVE={
    prah:function(g,o,t){ // прашина: сиво, меко паперје
      var i,a,r=o.r;g.save();g.translate(o.x,o.y);g.rotate(Math.sin(t+o.f)*.2);
      g.fillStyle='rgba(40,0,20,.18)';elipsa(g,0,r*.6,r*.9,r*.4);g.fill();
      g.strokeStyle='#6e6a76';g.lineWidth=1.2;g.lineCap='round';g.beginPath();for(i=0;i<11;i++){a=i*.571+o.f;g.moveTo(Math.cos(a)*r*.6,Math.sin(a)*r*.6);g.quadraticCurveTo(Math.cos(a+.2)*r*.95,Math.sin(a+.2)*r*.95,Math.cos(a+.5)*r*1.12,Math.sin(a+.5)*r*1.12);}g.stroke();
      g.fillStyle='#aaa6b2';for(i=0;i<5;i++){a=i*1.257+o.f;krug2(g,Math.cos(a)*r*.42,Math.sin(a)*r*.4,r*.46);g.fill();}
      g.strokeStyle='rgba(110,106,118,.8)';g.lineWidth=1;for(i=0;i<5;i++){a=i*1.257+o.f;g.beginPath();g.arc(Math.cos(a)*r*.42,Math.sin(a)*r*.4,r*.46,a-1,a+1);g.stroke();}
      g.fillStyle='#c6c2cd';krug2(g,-r*.1,-r*.12,r*.42);g.fill();g.restore();
    },
    polen:function(g,o,t){ // полен: жута лоптица са квржицама
      var i,a,r=o.r;g.save();g.translate(o.x,o.y);g.rotate(t*.3+o.f);g.strokeStyle='#8a5c00';g.lineWidth=1.2;
      g.fillStyle='#ffd94a';for(i=0;i<10;i++){a=i*.628;krug2(g,Math.cos(a)*r*.86,Math.sin(a)*r*.86,r*.21);g.fill();g.stroke();}
      krug2(g,0,0,r*.82);g.fillStyle='#f6bf26';g.fill();g.stroke();g.fillStyle='rgba(138,92,0,.35)';for(i=0;i<6;i++){a=i*1.05+.4;krug2(g,Math.cos(a)*r*.45,Math.sin(a)*r*.45,r*.13);g.fill();}
      krug2(g,-r*.25,-r*.3,r*.2);g.fillStyle='rgba(255,255,255,.6)';g.fill();g.restore();
    },
    staro:function(g,o,t){ // старо, истрошено зрнце: бледо и смежурано
      var i,a,r=o.r,q;g.save();g.translate(o.x,o.y);g.fillStyle='rgba(40,0,20,.18)';elipsa(g,0,r*.6,r*.95,r*.4);g.fill();
      g.rotate(Math.sin(t*.8+o.f)*.12+sl(o.f)-.5);g.lineJoin='round';g.beginPath();for(i=0;i<=18;i++){a=i*.349;q=r*(1+.07*Math.sin(a*4+o.f)+.05*Math.sin(a*7));g[i?'lineTo':'moveTo'](Math.cos(a)*q*1.12,Math.sin(a)*q*.84);}g.closePath();
      g.fillStyle='#c9a2a4';g.strokeStyle='#6a4a52';g.lineWidth=1.5;g.fill();g.stroke();elipsa(g,0,0,r*.56,r*.36);g.fillStyle='#b08a90';g.fill();
      g.strokeStyle='rgba(106,74,82,.8)';g.lineWidth=1.1;g.lineCap='round';g.beginPath();g.moveTo(-r*.9,-r*.2);g.lineTo(-r*.62,-r*.1);g.moveTo(r*.86,r*.24);g.lineTo(r*.6,r*.1);g.moveTo(-r*.2,r*.72);g.lineTo(-r*.1,r*.48);g.stroke();
      g.beginPath();g.moveTo(-r*.36,-r*.02);g.lineTo(-r*.12,-r*.02);g.moveTo(r*.12,-r*.02);g.lineTo(r*.36,-r*.02);g.moveTo(-r*.12,r*.2);g.quadraticCurveTo(0,r*.12,r*.12,r*.2);g.stroke();g.restore(); // уморно лице
    },
    kasa:function(g,o,t){ // мека грудва каше
      var r=o.r,x=o.x,y=o.y+Math.sin(t*2+o.f)*1;
      g.fillStyle='rgba(40,0,20,.18)';elipsa(g,x,y+r*.6,r*.95,r*.4);g.fill();
      g.strokeStyle='#9a6a30';g.lineWidth=1.4;elipsa(g,x,y,r*1.08,r*.94);g.fillStyle='#f0cf8e';g.fill();g.stroke();
      elipsa(g,x-r*.2,y-r*.25,r*.55,r*.36);g.fillStyle='#fbe6b8';g.fill();krug2(g,x+r*.45,y+r*.3,r*.16);g.fillStyle='#cf9a50';g.fill();krug2(g,x-r*.35,y+r*.45,r*.12);g.fill();
    }
  };

  /* ---------- нове ствари на путу ---------- */
  // napravi(o,q): из реда у put. korak(o,dt,ziva): false значи да ствари више нема. ispod и crtaj: цртање испод и изнад осталих ствари.
  // kroz(o): зрнце је стигло до ње (важи преко целе струје). uzmi(o): зрнце ју је дотакло. prosao(o): отишла је доле, а није узета.
  var VRSTE={
    zvonce:{r:13,savet:32,napravi:function(o,q){o.b=q[3];o.put=q[4]||0;},        // 13: звонце једног тима Чепића, црта се у NOVINE.boje, преко сивог света
      uzmi:function(o){var N=A.N,q=N.q;
        A.pojacaj(1,o.x,o.y);A.poeni(50);zvuk('zv'+o.b);prsni(o.x,o.y,TIM[o.b][0],16);
        if(!q.ima[o.b]){q.ima[o.b]=true;q.pre=q.sad;q.n++;q.sad=BOJE_NAZAD[q.n];q.talas=0;q.boja=TIM[o.b][0];natpis(W/2,118,['Црвени','Зелени','Плави'][o.b]+' тим!',1.8,1.2,'#fff');}},
      prosao:function(o){if(!A.N.q.ima[o.b]&&o.put<2)A.ubaci([A.N.s+A.YH+760,'zvonce',o.u<.5?.7:.3,o.b,o.put+1]);}}, // пропуштено звонце дође поново још два пута
    rampa:{savet:46,napravi:function(o,q){o.k=q[2];o.puta=q[3];o.u=0;o.sija=0;}, // 16: рампа преко целе струје, једна половина је спуштена (k: 0 лева, 1 десна)
      mesto:function(o,l,r){o.xl=l;o.xd=r;o.x=(l+r)/2;},
      korak:function(o,dt){var v=vreme(o);
        if(o.u0===undefined)o.u0=o.k; // u0: 0 спуштена лева, 1 спуштена десна; помера се полако
        if(o.puta>0&&o.st==='ide'){if(v<PREBACI[o.puta-1]+.6&&o.sija<=0){o.sija=.6;zvuk('okret');}}
        if(o.sija>0){o.sija-=dt;if(o.sija<=0){o.puta--;o.k=1-o.k;zvuk('vrata');}}
        o.u0+=stegni(o.k-o.u0,-dt*4,dt*4);},
      kroz:function(o){var N=A.N,l=N.x<o.x?0:1;
        if(l!==o.k||Math.abs(N.x-o.x)<5){A.poeni(40);zvuk('preko');natpis(N.x,A.YH-76,'+40',.9);
          for(var i=0;i<7;i++)N.q.somati.push({x:(l?o.x+o.xd:o.xl+o.x)/2+(sl(i*3.1+o.f)-.5)*70,d:o.d-20-sl(i*1.7+o.f)*40,t:-i*.07});} // кроз подигнуту половину крене талас Сомата
        else if(N.trep<=0&&N.stit<=0)A.udar();},
      crtaj:function(g,o,t){var i,k,y=o.y,L=(o.xd-o.xl)/2+3,s,u,sp,x0;
        for(k=0;k<2;k++){s=k?-1:1;x0=k?o.xd+5:o.xl-5;sp=k?o.u0:1-o.u0;u=(1-glatko(sp))*1.36; // sp: колико је та половина спуштена
          g.save();g.translate(x0+2*s,y+7);g.rotate(-u*s);g.fillStyle='rgba(40,0,20,.2)';g.fillRect(s>0?0:-L,-3,L,7);g.restore();
          g.save();g.translate(x0,y);if(o.sija>0)g.rotate(Math.sin(t*60)*.02);g.rotate(-u*s);g.scale(s,1);
          zaobljen(g,0,-5,L,10,4);g.fillStyle='#fff';g.strokeStyle=TAMNA;g.lineWidth=1.8;g.fill();g.stroke();
          g.save();g.clip();g.fillStyle='#e0412f';for(i=0;i<L;i+=26){g.beginPath();g.moveTo(i+6,-6);g.lineTo(i+19,-6);g.lineTo(i+13,6);g.lineTo(i,6);g.closePath();g.fill();}g.restore();
          g.restore();
          zaobljen(g,x0-8,y-11,16,24,4);g.fillStyle='#8fb4dc';g.strokeStyle=TAMNA;g.lineWidth=1.6;g.fill();g.stroke(); // кућиште са лампом: црвена је спуштена, зелена подигнута
          krug2(g,x0,y-2,4.4);g.fillStyle=o.sija>0?(Math.floor(t*12)%2?'#ffcc33':'#8a6a14'):sp>.5?'#e0412f':'#3fb553';g.fill();g.stroke();}
        if(o.st==='ide'&&o.sija<=0){x0=o.k?(o.xl+o.x)/2:(o.x+o.xd)/2;g.strokeStyle='rgba(255,255,255,'+(.5+.4*Math.sin(t*6)).toFixed(3)+')';g.lineWidth=3.2;g.lineCap='round';g.lineJoin='round'; // стрелице показују подигнуту половину
          for(i=0;i<2;i++){g.beginPath();g.moveTo(x0-10,y+14+i*12);g.lineTo(x0,y+4+i*12);g.lineTo(x0+10,y+14+i*12);g.stroke();}}
      }},
    traka:{napravi:function(o,q){o.smer=q[2];o.L=q[3]||76;},savet:54,             // 17: трака од слузи, носи у страну све што је на њој (smer: 1 десно, −1 лево)
      mesto:function(o,l,r){o.xl=l;o.xd=r;o.x=(l+r)/2;},
      ispod:function(g,o,t){var y0=o.y-o.L/2,y1=o.y+o.L/2,x,i,n=9,a=o.xl-4,b=o.xd+4,s=o.smer,p=(t*46)%34;
        g.save();g.beginPath();g.moveTo(a,y0);for(i=1;i<=n;i++)g.quadraticCurveTo(a+(b-a)*(i-.5)/n,y0+(i%2?-5:5)+Math.sin(t*3+i)*1.5,a+(b-a)*i/n,y0);
        g.lineTo(b,y1);for(i=n-1;i>=0;i--)g.quadraticCurveTo(a+(b-a)*(i+.5)/n,y1+(i%2?5:-5)+Math.sin(t*3+i)*1.5,a+(b-a)*i/n,y1);g.closePath();
        g.fillStyle='rgba(214,244,188,.8)';g.strokeStyle='rgba(120,164,92,.95)';g.lineWidth=2;g.fill();g.stroke();g.clip();
        g.strokeStyle='rgba(255,255,255,.6)';g.lineWidth=2.6;g.lineCap='round';
        for(i=0;i<3;i++){x=o.y-o.L*.3+i*o.L*.3;g.beginPath();for(var j=0;j<4;j++){var x2=((j*74+i*31+s*t*46)%(b-a+60)+(b-a+60))%(b-a+60)+a-30;g.moveTo(x2,x);g.lineTo(x2+22,x+2);}g.stroke();} // одсјаји клизе низ траку
        g.strokeStyle='#5d8a3e';g.lineWidth=4;g.lineJoin='round';
        for(x=a-34;x<b+34;x+=34){var X=x+s*p;g.beginPath();g.moveTo(X-s*5,o.y-9);g.lineTo(X+s*5,o.y);g.lineTo(X-s*5,o.y+9);g.stroke();}
        g.restore();
        for(i=0;i<5;i++){x=o.xl+(o.xd-o.xl)*(i+.5)/5;metlar(g,x,y0-5,s,t*4+i);} // Метлари са метлицама
      }}
    ,komadic:{r:13,savet:32,                                                         // 18: комадић вируса; долази поново док се не узме или док машине не крену
      uzmi:function(o){var q=A.N.q;A.poeni(50);zvuk('predaja');prsni(o.x,o.y,'#e8657a',14);q.trci=0;if(!q.faza){q.faza=1;q.sat=0;q.dan=0;q.traje=8;}},
      prosao:function(o){if(!A.N.q.faza)A.ubaci([A.N.s+A.YH+300,'komadic',o.u<.5?.7:.3]);},
      crtaj:function(g,o,t){mehur(g,o.x,o.y,14,t,o.f,'232,101,122');komad(g,o.x,o.y+.5,1);}},
    pratilac:{r:16,savet:36,dodir:32,                                               // 19: Гутач који плива испред зрнца
      uzmi:function(o){A.N.q.g={t:GUTA,x:o.x,y:o.y-A.YH};A.poeni(30);zvuk('budi');natpis(o.x,A.YH-128,'Гутач!',1.2,1.25,'#fff');prsni(o.x,o.y,'#fff',12);},
      crtaj:function(g,o,t){g.fillStyle='rgba(255,255,255,'+(.3+.12*Math.sin(t*6)).toFixed(3)+')';krug2(g,o.x,o.y,26+Math.sin(t*4)*1.5);g.fill();A.gutac(g,o.x,o.y+Math.sin(t*3)*1.5,18,t,'budan',0);}},
    grelin:{r:13,savet:32,napravi:function(o,q){o.v=q[3];},                          // 20: Грелиново звонце; v: доручак, ручак или вечера
      uzmi:function(o){var q=A.N.q;q.nosi=true;q.ima[o.v]=true;q.t=0;A.poeni(50);zvuk('zvonce');natpis(o.x,o.y-20,JELO[o.v].charAt(0).toUpperCase()+JELO[o.v].slice(1)+'!',1.3,1.25,'#ffe066');prsni(o.x,o.y,'#ffcc33',14);},
      crtaj:function(g,o,t){mehur(g,o.x,o.y,14,t,o.f,'255,204,51');zvono(g,o.x,o.y,.95,'#f2b400','#7a5200',Math.sin(t*9+o.f)*.3);krug2(g,o.x+13,o.y-12,8.4);g.fillStyle='#fff';g.strokeStyle=TAMNA;g.lineWidth=1.3;g.fill();g.stroke();jelo(g,o.v,o.x+13,o.y-12,.8);}},
    rucica:{r:13,savet:32,                                                          // 21: Холеова ручица
      uzmi:function(o){A.N.q.t=SPORO;A.poeni(30);zvuk('okreni');natpis(o.x,o.y-20,'Полако…',1.4,1.25,'#c8f0a0');prsni(o.x,o.y,'#8fd46a',12);},
      crtaj:function(g,o,t){mehur(g,o.x,o.y,14,t,o.f,'143,212,106');rucica(g,o.x,o.y+1,.9,Math.sin(t*3+o.f)*.5);}},
    lanac:{savet:58,napravi:function(o,q){o.n=q[2];o.k=q[3];o.L=130;o.fx=0;},        // 22: ланац из хране; n: колика дружина треба да га расклопи, k: уз коју обалу је пролаз
      mesto:function(o,l,r){o.xl=l;o.xd=r;o.x=(l+r)/2;o.z=o.k?l-4:r+4;o.e=o.k?r-54:l+54;}, // z: где је везан за обалу, e: где се завршава, па почиње пролаз
      naX:function(o,x){return o.d-50+110*(x-o.z)/(o.e-o.z);},                         // на којој је раздаљини ланац изнад те тачке: коса линија, па зрнце склизне ка пролазу
      korak:function(o,dt,ziva){var N=A.N,p,x,q=N.q;
        if(o.st==='puklo')return o.t<.9;
        if(!ziva||o.st!=='ide')return true;
        p=(N.s+16-(o.d-50))/110;if(p<0)return true;
        if((N.x-o.e)*(o.k?1:-1)>4){if(p>1.5)o.st='prosla';return true;}                 // већ је у пролазу
        if(N.s+16<this.naX(o,N.x))return true;
        if(N.n>=o.n){ // дружина је довољно велика: ланац се расклопи у перле
          o.st='puklo';o.t=0;q.perle+=o.n;q.lanaca++;q.kad=N.t;A.poeni(o.n*10);zvuk('predaja');A.pojacaj(2,N.x,A.YH-60);return true;}
        x=o.z+(o.e-o.z)*Math.min(1,p)+(p>=1?(o.k?28:-28):0);                            // није: зрнце склизне низ ланац до пролаза
        if((x-N.x)*(o.k?1:-1)>0){N.x+=stegni(x-N.x,-420*dt,420*dt);N.tx=N.x;}
        if(!o.rec){o.rec=1;zvuk('odskok');natpis(N.x,A.YH-84,'Треба '+o.n+'!',1.4,1.15,'#fff');}
        return true;},
      crtaj:function(g,o,t){var i,n=o.n,k,x,y,a,m=Math.max(9,Math.min(20,o.n+6)),dosta=A.N.n>=o.n,yl=function(x){return A.YH-(VRSTE.lanac.naX(o,x)-A.N.s);};
        if(o.st==='puklo'){k=o.t/.9;for(i=0;i<Math.min(24,n);i++){x=o.z+(o.e-o.z)*(i+.5)/n;y=yl(x);a=glatko(k*1.25-i*.01);perla(g,x+(26-x)*a+Math.sin(i*2.4)*30*Math.sin(Math.PI*a),y+(48-y)*a-Math.sin(Math.PI*a)*24,6*(1-.45*a),PERLE[i%6]);}return;} // перле одлете у бројач
        g.lineCap='round';g.strokeStyle='rgba(40,0,20,.2)';g.lineWidth=9;g.beginPath();g.moveTo(o.z,yl(o.z)+6);g.lineTo(o.e,yl(o.e)+6);g.stroke();
        g.strokeStyle='#5a3a1c';g.lineWidth=5;g.beginPath();g.moveTo(o.z,yl(o.z));g.lineTo(o.e,yl(o.e));g.stroke();
        for(i=0;i<=m;i++){x=o.z+(o.e-o.z)*i/m;perla(g,x,yl(x)+Math.sin(t*3+i)*.8,7,dosta?PERLE[i%6]:i%2?'#c9b8a0':'#b3a08a');}
        krug2(g,o.e,yl(o.e),5);g.fillStyle='#fff';g.strokeStyle=TAMNA;g.lineWidth=1.5;g.fill();g.stroke();
        x=(o.z+o.e)/2;y=yl(x);k=dosta?1+.06*Math.sin(t*7):1;krug2(g,x,y,15*k);g.fillStyle=dosta?'#fff':'#e6e1da';g.strokeStyle=TAMNA;g.lineWidth=2;g.fill();g.stroke();if(dosta){g.strokeStyle='#3fb553';g.lineWidth=2.6;krug2(g,x,y,12.4*k);g.stroke();}
        font(g,14*k);g.textAlign='center';g.textBaseline='middle';g.fillStyle=dosta?'#1f6a30':'#6b5a4a';g.fillText(o.n,x,y+.8);g.textBaseline='alphabetic';
        if(o.st==='ide'&&!dosta){x=(o.e+(o.k?o.xd:o.xl))/2;y=yl(o.e);g.strokeStyle='rgba(255,255,255,'+(.5+.4*Math.sin(t*6)).toFixed(3)+')';g.lineWidth=3;g.lineJoin='round';for(i=0;i<2;i++){g.beginPath();g.moveTo(x-8,y+12+i*11);g.lineTo(x,y+4+i*11);g.lineTo(x+8,y+12+i*11);g.stroke();}}
      }}
    ,bure:{r:13,savet:32,                                                           // 23: буре са залихом чува срце
      uzmi:function(o){var q=A.N.q;A.poeni(30);if(q.bure<2){q.bure++;q.kad=A.N.t;zvuk('predaja');natpis(o.x,o.y-20,'Залиха!',1.2,1.2,'#ffd9a0');}else{A.poeni(50);natpis(o.x,o.y-20,'+50',1);zvuk('zvezda');}prsni(o.x,o.y,'#ffb52e',12);},
      crtaj:function(g,o,t){mehur(g,o.x,o.y,14.5,t,o.f,'255,181,46');buric(g,o.x,o.y+Math.sin(t*4+o.f)*.6,.88);}},
    cedulja:{r:13,savet:32,                                                         // 24: Глукагонова цедуља; Чувар оставе отвори оставу и шећер се врати
      uzmi:function(o){var N=A.N,q=N.q,i,k=o.x<W/2?0:1;q.pun=true;A.poeni(50);zvuk('predaja');natpis(W/2,A.YH-104,'Остава отворена!',1.5,1.1,'#fff');
        q.ostava={k:k,d:N.s+130,t:0};for(i=0;i<9;i++)q.leti.push({t:-i*.05,k:k});},
      crtaj:function(g,o,t){mehur(g,o.x,o.y,14,t,o.f,'255,255,255');cedulja(g,o.x,o.y+.5,.86,Math.sin(t*3+o.f)*.12);}},
    paket:{r:13,savet:32,                                                           // 25: пакет грађе; од сваког кост порасте за један подеок
      uzmi:function(o){var q=A.N.q;q.n++;q.t=0;A.poeni(30);zvuk(q.n%4?'kost':'kost2');natpis(o.x+(o.x<W/2?46:-46),A.YH-44,q.n+'. слој',.9,1,'#fff');prsni(o.x,o.y,'#f3d79a',8);},
      crtaj:function(g,o,t){mehur(g,o.x,o.y,14,t,o.f,'243,215,154');paket(g,o.x,o.y+1,.84,Math.sin(t*3+o.f)*.1);}},
    upad:{savet:44,napravi:function(o,q){o.k=q[2];o.rano=q[3]||260;},               // 26: место где уљез упада са обале k; rano: на којој раздаљини га Извиђач најави
      mesto:function(o,l,r){o.x=o.k?r+20:l-20;},
      korak:function(o,dt,ziva){var N=A.N,p=o.d-N.s;if(!ziva)return true;
        if(!o.digao&&p<o.rano){o.digao=N.t;zvuk('uzbuna');}
        if(!o.usao&&p<=60){o.usao=N.t;A.ubaci([o.d,'uljez',o.k?1.3:-.3,0,2,'upad',o.k]);zvuk('skok');}
        return true;},
      crtaj:function(g,o,t){var N=A.N,b=o.digao&&!o.usao,x=o.k?W-24:24,y=A.YH-62,k,gr;
        izvidjac(g,o.x,o.y+(b?Math.abs(Math.sin(t*12))*-3:0),1.05,o.digao&&(!o.usao||N.t-o.usao<1)?1:0,t);
        if(b){k=.5+.5*Math.sin(t*16);x=obala(N.s+60,o.k);gr=g.createLinearGradient(x,0,W/2,0); // са те стране упада: сија све до средине струје
          gr.addColorStop(0,'rgba(255,224,130,'+(.35+.35*k).toFixed(3)+')');gr.addColorStop(1,'rgba(255,224,130,0)');g.fillStyle=gr;g.beginPath();g.moveTo(x,y-50);g.lineTo(W/2,y-16);g.lineTo(W/2,y+16);g.lineTo(x,y+50);g.closePath();g.fill();x+=o.k?-24:24;
          krug2(g,x,y,15+k*2);g.fillStyle='#e8455e';g.strokeStyle='#fff';g.lineWidth=2.4;g.fill();g.stroke();slovo(g,'!',x,y+1,21,'#fff',0);}}},
    pospan:{r:14,dodir:33,savet:32,                                                 // 27: поспано зрнце; кога зрнце додирне, пробуди се
      uzmi:function(o){var N=A.N,q=N.q;A.poeni(10);A.pojacaj(1,o.x,o.y);q.budni++;if(N.t-q.kad>5){q.kad=N.t;zvuk('pistaljka');}else zvuk(q.budni%2?'skok':'odskok');prsten(o.x,o.y,'255,236,150');},
      crtaj:function(g,o,t){pospanko(g,o.x,o.y,.92,t,o.f%1);}}
    ,zica:{dodir:32,savet:36, // 28: жица Узбунске пруге; [d,'zica',место почетка,место краја,дужина,колико помагача чека на крају]
      napravi:function(o,q){o.r=12;o.u0=q[2];o.u1=q[3];o.duz=q[4];o.L=2*q[4];o.daj=q[5];o.isk=[];for(var k=70;k<o.duz-40;k+=62)o.isk.push(k);},
      x:function(o,k){var u=stegni(k/o.duz,0,1),l=obala(o.d+k,0),r=obala(o.d+k,1);return l+28+stegni(o.u0+(o.u1-o.u0)*glatko(u)+.16*Math.sin(u*9.425),0,1)*(r-l-56);},
      mesto:function(o){o.x=this.x(o,0);},
      uzmi:function(o){var q=A.N.q;o.uzeta=false;o.st='voz';q.z=o;q.n++;zvuk('munja');prsni(o.x,o.y,'#ff9a3d',14);natpis(W/2,118,'Држи се!',1.2,1.35,'#ffe066');},
      ispod:function(g,o,t){var od=stegni(A.N.s-A.H+A.YH-20-o.d,0,o.duz),dok=stegni(A.N.s+A.YH+30-o.d,0,o.duz),k,x,y,i,V=this; // od, dok: део жице који се види
        if(dok-od<4)return;
        function put(){g.beginPath();for(k=od;;k=Math.min(dok,k+11)){g[k===od?'moveTo':'lineTo'](V.x(o,k),A.YH-(o.d+k-A.N.s));if(k>=dok)break;}g.stroke();}
        g.save();if(o.st==='ide'&&o.y>A.YH+34||o.st==='kraj')g.globalAlpha=.45;
        g.lineCap='round';g.lineJoin='round';g.save();g.translate(3,7);g.strokeStyle='rgba(40,0,20,.25)';g.lineWidth=5;put();g.restore();
        g.strokeStyle=TAMNA;g.lineWidth=6.4;put();g.strokeStyle='#ff9a3d';g.lineWidth=4;put();
        g.strokeStyle='#fff3b0';g.lineWidth=1.8;g.setLineDash([10,16]);g.lineDashOffset=od-t*150;put();g.setLineDash([]);
        g.strokeStyle=TAMNA;g.lineWidth=1.4;for(k=Math.ceil(od/124)*124;k<dok;k+=124){if(!k)continue;zaobljen(g,this.x(o,k)-7,A.YH-(o.d+k-A.N.s)-3,14,6,3);g.fillStyle='#fff8e6';g.fill();g.stroke();} // држачи жице
        for(i=0;i<o.isk.length;i++){k=o.isk[i];if(k<od||k>dok)continue;varnica(g,this.x(o,k),A.YH-(o.d+k-A.N.s),5.4,t*3+i,'#ffe066');}
        if(o.duz<=dok){x=this.x(o,o.duz);y=A.YH-(o.d+o.duz-A.N.s);krug2(g,x,y,9);g.fillStyle='#fff8e6';g.strokeStyle=TAMNA;g.lineWidth=1.6;g.fill();g.stroke();slovo(g,'+'+o.daj,x,y+.6,10,TAMNA);}
        g.restore();},
      crtaj:function(g,o,t){if(o.st!=='ide')return;g.fillStyle='rgba(255,224,130,'+(.28+.14*Math.sin(t*8)).toFixed(3)+')';krug2(g,o.x,o.y,21+Math.sin(t*8)*2);g.fill();varnica(g,o.x,o.y,13+Math.sin(t*8),t*1.4);}},
    strpljenje:{dodir:33, // 29: мехур стрпљења; [кад се појави,'strpljenje',докле расте]. Чека у висини зрнца, уз супротну обалу
      napravi:function(o,q){o.max=q[2];o.od=q[0];o.n=1;o.z=0;o.zl=0;o.pk=0;o.sk=0;o.k=0;o.st='ceka';o.r=20;},
      korak:function(o,dt,ziva){var N=A.N;
        if(o.st==='ceka'){if(!ziva)return false;if(N.s<o.od)return true;o.st='ide';o.k=N.x<W/2?1:0;zvuk('kap');savet('Не дирај га још, нек порасте!');}
        if(!ziva)return false;
        o.d=N.s+4;o.z+=dt;if(o.sk>0)o.sk-=dt;
        if(o.n<o.max&&o.z>=o.n*RASTE){o.n++;o.sk=.3;zvuk(o.n===o.max?'zvonce':'perla');}
        if(o.n===o.max){o.zl+=dt;if(o.zl>=3)o.pk=Math.min(1,o.pk+dt/.6);}},
      mesto:function(o,l,r){o.x=o.k?r-24:l+24;if(o.pk)o.x+=(A.N.x-o.x)*glatko(o.pk);},
      uzmi:function(o){var N=A.N,q=N.q,z=o.n===o.max;q.svi++;
        A.pojacaj(o.n,o.x,o.y-8);A.poeni(z?100:20);prsni(o.x,o.y,z?'#ffcc33':'#9fe6e0',z?18:9);
        if(z){q.n++;zvuk('budi');natpis(W/2,118,'Вредело је чекати!',1.7,1.2,'#ffe066');}else zvuk('hop');},
      crtaj:function(g,o,t){if(o.st==='ceka')return;var z=o.n===o.max,r=(14+o.n*1.9)*(o.z<.3?glatko(o.z/.3)*1.1:1)*(o.sk>0?1+.35*Math.sin(Math.PI*o.sk/.3):1),i,k,y=o.y-8+Math.sin(t*2.4)*2;
        if(z){g.strokeStyle='rgba(255,224,102,.85)';g.lineWidth=2.4;g.lineCap='round';g.beginPath();for(i=0;i<10;i++){k=i*.6283+t*.8;g.moveTo(o.x+Math.cos(k)*(r+4),y+Math.sin(k)*(r+4));g.lineTo(o.x+Math.cos(k)*(r+9+Math.sin(t*7+i)*2),y+Math.sin(k)*(r+9+Math.sin(t*7+i)*2));}g.stroke();}
        krug2(g,o.x,y,r);g.fillStyle=z?'rgba(255,204,51,.92)':'rgba(178,240,232,.94)';g.strokeStyle=z?'#9a6200':'#2f8f8a';g.lineWidth=1.8;g.fill();g.stroke();
        g.strokeStyle='rgba(255,255,255,.9)';g.lineWidth=2.2;g.lineCap='round';g.beginPath();g.arc(o.x,y,r*.74,3.5,4.4);g.stroke();
        slovo(g,'+'+o.n,o.x,y+1,12+o.n*.9,TAMNA);
        if(!z){g.strokeStyle='#2f8f8a';g.lineWidth=3;g.beginPath();g.arc(o.x,y,r+4,-Math.PI/2,-Math.PI/2+6.283*stegni(o.z/((o.max-1)*RASTE),0,1));g.stroke();}}}, // обруч: колико још расте
    zalogaj:{r:9,dodir:27,savet:30, // 30: до ДОСТА даје помагача, а после тога је зрнце од њега тромо
      napravi:function(o,q){o.v=Math.floor(sl(q[0]*.37+q[2]*9)*3);},
      uzmi:function(o){var N=A.N,q=N.q;
        if(q.dosta){q.posle++;q.trom=3;zvuk('tup');natpis(o.x,o.y-20,'Уф, пуно!',1.2,1.05,'#ffd9a0');return;}
        q.n++;q.kad=N.t;A.pojacaj(1,o.x,o.y);A.poeni(10);zvuk('mnjam');},
      crtaj:function(g,o,t){var q=A.N.q,y=o.y+Math.sin(t*3+o.f)*1.5;
        if(q.dosta){g.globalAlpha=.62;jelo(g,o.v,o.x,y,1.45);g.globalAlpha=1;g.strokeStyle='#fff';g.lineWidth=4.6;g.lineCap='round';g.beginPath();g.moveTo(o.x-6,y-6);g.lineTo(o.x+6,y+6);g.moveTo(o.x+6,y-6);g.lineTo(o.x-6,y+6);g.stroke();g.strokeStyle='#d0304a';g.lineWidth=2.4;g.stroke();}
        else{g.fillStyle='rgba(255,236,150,.4)';krug2(g,o.x,y,16+Math.sin(t*4+o.f));g.fill();jelo(g,o.v,o.x,y,1.5);}}},
    srdasce:{r:9,savet:28, // 31: ситно срце; купи га и онај други, на својој страни
      uzmi:function(o){var N=A.N,q=N.q;q.srca++;A.poeni(10);prsten(o.x,o.y,'255,190,200');zvuk(q.srca%2?'perla':'perla2');if(q.srca%4===0)A.pojacaj(1,o.x,o.y);},
      crtaj:function(g,o,t){srdasce(g,o.x,o.y+Math.sin(t*3+o.f)*1.5,8+Math.sin(t*5+o.f)*.6);}}
  };
  var GUTA=8,SPORO=5;           // колико секунди Гутач плива испред зрнца, и колико траје Холеова ручица
  var BOJE_NAZAD=[0,.34,.67,1]; // колико боје свет има са 0, 1, 2 и 3 звонца
  var PREBACI=[1.9,3.3];        // колико секунди пре зрнца се рампа пребаци: последњи пут, и претпоследњи
  function metlar(g,x,y,s,u){ // Метлар: бео, са четком на глави и метлицом
    var m=Math.sin(u)*4;
    g.lineCap='round';g.lineJoin='round';g.strokeStyle='#8a7a6a';g.lineWidth=1.6;g.beginPath();g.moveTo(x+s*2,y);g.lineTo(x+s*7+m,y+9);g.stroke();
    g.strokeStyle='#e8b8c4';g.lineWidth=2;g.beginPath();for(var i=-1;i<2;i++){g.moveTo(x+s*7+m,y+9);g.lineTo(x+s*7+m+i*3,y+15);}g.stroke();
    zaobljen(g,x-4,y-8,8,15,4);g.fillStyle='#fff';g.strokeStyle='#8f9ac8';g.lineWidth=1.2;g.fill();g.stroke();
    g.strokeStyle='#e8b8c4';g.lineWidth=1.6;g.beginPath();for(i=-1;i<2;i++){g.moveTo(x+i*2.4,y-8);g.lineTo(x+i*3,y-12);}g.stroke();
    g.fillStyle=TAMNA;krug2(g,x-1.5,y-3,.8);g.fill();krug2(g,x+1.5,y-3,.8);g.fill();g.fillStyle='#e8455e';srce(g,x,y+2,1);g.fill();
  }

  /* ---------- правила која важе цео ниво ---------- */
  var NOVINE={
    boje:{ // 13: свет је сив, а свако ново звонце врати део боја. Око зрнца је увек мало боје.
      pocni:function(){A.N.q={ima:[false,false,false],n:0,pre:0,sad:0,talas:9,boja:'#fff'};},
      korak:function(dt){A.N.q.talas+=dt;},
      preko:function(g,t){var N=A.N,q=N.q,x=N.x,y=A.YH-12,R=780,wr=q.talas*620,au=1-q.sad,az=1-q.pre,gr,i,o,k;
        if(au>0||wr<R){
          g.save();g.globalCompositeOperation='saturation';
          if(g.globalCompositeOperation==='saturation'){ // прегледач који то не уме приказује свет у боји
            gr=g.createRadialGradient(x,y,0,x,y,R);gr.addColorStop(0,'rgba(128,128,128,0)');gr.addColorStop(52/R,'rgba(128,128,128,0)');gr.addColorStop(118/R,'rgba(128,128,128,'+au+')');
            if(wr<R-60){k=Math.max(120,wr);gr.addColorStop(k/R,'rgba(128,128,128,'+au+')');gr.addColorStop(Math.min(1,(k+50)/R),'rgba(128,128,128,'+az+')');gr.addColorStop(1,'rgba(128,128,128,'+az+')');}
            else gr.addColorStop(1,'rgba(128,128,128,'+au+')');
            g.fillStyle=gr;g.fillRect(-20,-4,W+40,A.H+8);}
          g.restore();
          if(wr<R){g.strokeStyle=q.boja;g.globalAlpha=Math.max(0,1-wr/R)*.8;g.lineWidth=7;krug2(g,x,y,wr);g.stroke();g.globalAlpha=1;}}
        for(i=0;i<N.stv.length;i++){o=N.stv[i];if(o.sta!=='zvonce'||o.y<-40||o.y>A.H+30)continue;
          mehur(g,o.x,o.y,14,t,o.f,['232,69,94','79,181,98','63,122,224'][o.b]);zvono(g,o.x,o.y,.92,TIM[o.b][0],TIM[o.b][1],Math.sin(t*9+o.f)*.3);}},
      levo:function(g,t,a){for(var i=0;i<3;i++){g.globalAlpha=a*(A.N.q.ima[i]?1:.28);zvono(g,20+i*14.5,48,.62,A.N.q.ima[i]?TIM[i][0]:'#8a8fb0',A.N.q.ima[i]?TIM[i][1]:'#4d5270',0);}},
      kraj:function(){return 'Звонца: '+A.N.q.n+' од 3';},
      slika:function(){return 'filter:saturate('+A.N.q.sad+')';}},
    rupa:{ // 14: место на пољу где се ништа не види (слепа мрља). d.rupe: [одакле, докле, место преко струје]
      pocni:function(){A.N.q={k:0,u:.5,bilo:0};},
      korak:function(dt,ziva){var N=A.N,q=N.q,i,r=null,L=N.d.rupe;
        for(i=0;i<L.length;i++)if(ziva&&N.s>=L[i][0]&&N.s<L[i][1]){r=L[i];if(q.i!==i){q.i=i;q.u=L[i][2];zvuk('sumrak');if(!i)savet('Рупа! Прати шта у њу уђе.');}}
        q.k=stegni(q.k+(r?dt:-dt)*1.6,0,1);},
      preko:function(g,t){var N=A.N,q=N.q,k=glatko(q.k),y=A.H*.38,d=N.s+A.YH-y,l,r,x;
        if(k<=.02)return;
        l=obala(d,0);r=obala(d,1);x=l+84+q.u*(r-l-168);
        g.save();elipsa(g,x,y,75*k,55*k);g.clip();A.crtajReku(g);g.restore(); // мозак сам допуни: види се само празна струја
        g.setLineDash([7,7]);g.lineDashOffset=-t*14;g.strokeStyle='rgba(255,255,255,.62)';g.lineWidth=2;g.lineCap='butt';elipsa(g,x,y,75*k,55*k);g.stroke();g.setLineDash([]);g.lineDashOffset=0;}},
    sat:{ // 15: дан и ноћ се смењују, а капије са сунцем и месецом раде само у своје доба. d.doba: раздаљине на којима се доба мења
      pocni:function(){A.N.q={noc:0,k:0,mena:9};},
      korak:function(dt){var N=A.N,q=N.q,D=N.d.doba,i,n=0;
        for(i=0;i<D.length&&N.s>=D[i];i++)n=1-n;
        q.sled=i<D.length?D[i]:N.d.duzina;q.od=i?D[i-1]:0;
        if(n!==q.noc){q.noc=n;q.mena=0;zvuk(n?'sumrak':'dan');natpis(W/2,122,n?'Пада ноћ':'Свиће дан',1.6,1.1,'#fff');}
        q.mena+=dt;q.k=stegni(q.k+(n?dt:-dt),0,1);},
      spava:function(o,i){return !!o.op&&(o.op.sunce===i)===(o.noc!==undefined?!!o.noc:!!A.N.q.noc);}, // сунчана капија спава ноћу, месечева дању
      kapija:function(o,tekst){if(!o.op)return tekst;
        var s=this.spava(o,o.strana);o.noc=A.N.q.noc;
        if(!s)return tekst;
        zvuk('okret');natpis(A.N.x,A.YH-78,'Ова капија спава',1.3,1,'#fff');return '';},
      tablaKapije:function(o,i,tekst){if(!o.op)return null;var s=this.spava(o,i),dan=o.op.sunce===i,t=A.N.t;
        return {spava:s,znak:function(g,x,y){krug2(g,x,y,10);g.fillStyle=dan?'#bfe3ff':'#3a3f86';g.strokeStyle=TAMNA;g.lineWidth=1.5;g.fill();g.stroke();
          if(dan)sunce(g,x,y,4.6,t);else mesec(g,x+.5,y,5.4);
          if(s&&o.st==='ide')slovo(g,'z',x+17,y-3+Math.sin(t*3)*1.5,11,'#fff',2.6);}};},
      iznad:function(g,t){var k=glatko(A.N.q.k),i,x,y;if(k<=.01)return;
        g.fillStyle='rgba(22,28,96,'+(.38*k).toFixed(3)+')';g.fillRect(-20,-4,W+40,A.H+8);
        g.fillStyle='#fff6cf';for(i=0;i<16;i++){x=sl(i*3.3)<.5?sl(i*1.7)*44:W-sl(i*1.7)*44;y=(sl(i*5.1)*A.H+A.N.s*.12)%A.H;g.globalAlpha=k*(.45+.4*Math.sin(t*3+i));krug2(g,x,y,1.4);g.fill();}g.globalAlpha=1;},
      naVrhu:function(g,t){var N=A.N,q=N.q,x=W/2,y=88,p=stegni((q.sled-N.s)/Math.max(1,q.sled-q.od),0,1),z=q.sled-N.s<170&&q.sled<N.d.duzina,u=z?Math.sin(t*40)*.12:0,k=glatko(q.k);
        var a=(A.faza==='igra'||A.faza==='pauza'?1:0)*stegni((N.d.duzina-330-N.s)/60,0,1);if(a<=0)return; // пред циљем се склони, да не покрије слику места
        g.save();g.globalAlpha=a;g.translate(x,y);g.rotate(u);if(q.mena<.5)g.scale(1+.3*Math.sin(Math.PI*q.mena/.5),1+.3*Math.sin(Math.PI*q.mena/.5));
        g.strokeStyle=TAMNA;g.lineWidth=1.6;g.lineCap='round';g.fillStyle='#e0412f'; // будилник Мајстора Такта
        [-1,1].forEach(function(s){g.beginPath();g.moveTo(s*9,13);g.lineTo(s*13,18);g.stroke();krug2(g,s*11,-14,5.4);g.fill();g.stroke();});
        krug2(g,0,0,17.5);g.fill();g.stroke();krug2(g,0,0,14);g.fillStyle=A.mesaj('#cfeaff','#2c3180',k);g.fill();g.stroke();
        if(k<.5)sunce(g,0,0,5.4,t);else mesec(g,.8,0,6.6);
        g.strokeStyle='#ffcc33';g.lineWidth=3;g.beginPath();g.arc(0,0,15.6,-Math.PI/2,-Math.PI/2+6.283*p);g.stroke(); // колико је до следеће промене
        g.restore();}},
    rampe:{
      pocni:function(){A.N.q={somati:[]};},
      korak:function(dt){var q=A.N.q,i,z;for(i=q.somati.length-1;i>=0;i--){z=q.somati[i];z.t+=dt;if(z.t>0)z.d+=(A.N.v+150)*dt;if(z.t>3)q.somati.splice(i,1);}},
      iznad:function(g,t){A.N.q.somati.forEach(function(z,i){if(z.t<=0)return;var y=A.YH-(z.d-A.N.s);if(y<-30)return;
        g.save();g.translate(z.x+Math.sin(t*5+i)*4,y);g.globalAlpha=Math.min(1,z.t*4);g.fillStyle='#fff';g.strokeStyle='#7a5a34';g.lineWidth=1.2;                    // мали Сомато: плава чуперка и бела кецеља са два срца
        elipsa(g,0,3,7,8);g.fill();g.stroke();krug2(g,0,-7,5);g.fillStyle='#fbdcc0';g.fill();g.stroke();g.beginPath();g.arc(0,-8,5,Math.PI,0);g.closePath();g.fillStyle='#f2b83a';g.fill();
        g.fillStyle='#e8455e';srce(g,-2,3,1.7);g.fill();srce(g,2.4,4,1.7);g.fill();g.restore();});}},
    trake:{ // 17: прашину, полен и уљезе трака носи до обале, а зрнце само мало занесе
      pocni:function(){A.N.q={odneto:0};},
      korak:function(dt,ziva){var N=A.N,i,o;if(!ziva)return;
        for(i=0;i<N.stv.length;i++){o=N.stv[i];if(o.sta==='traka'&&Math.abs(o.d-N.s)<o.L/2)N.tx+=o.smer*45*dt;}},
      stvar:function(o,dt){var N=A.N,i,b,v;
        if(o.sta!=='grudva'&&(o.sta!=='uljez'||o.st!=='ide'))return false;
        for(i=0;i<N.stv.length;i++){b=N.stv[i];if(b.sta!=='traka'||Math.abs(o.d-b.d)>b.L/2+4)continue;
          if(o.y<-10)return true;
          v=b.smer*62*A.brzina()*dt/(b.xd-b.xl);o.u+=v;if(o.u0!==undefined)o.u0+=v;
          if(o.sta==='uljez'&&o.v===1&&(o.u0<0||o.u0>1))o.u=o.u0;
          if((o.u0!==undefined?o.u0:o.u)<-.12||(o.u0!==undefined?o.u0:o.u)>1.12){N.q.odneto++;N.q.kad=N.t;A.poeni(5);if(o.sta==='uljez'){o.st='puf';o.t=.2;}else o.uzeta=true;}
          return true;} // залепљено за траку никоме не може ништа
        return false;},
      levo:function(g){var N=A.N,k=N.t-(N.q.kad||-9)<.25?1.15:1;g.save();g.translate(20,48);g.scale(.72,.72);metlar(g,0,-1,1,N.t*3);g.restore();font(g,11.5*k);g.fillStyle=TAMNA;g.textAlign='center';g.textBaseline='middle';g.fillText(N.q.odneto,45,48.8);g.textBaseline='alphabetic';},
      kraj:function(){return 'Трака однела: '+A.N.q.odneto;}}
    ,virus:{ // 18: на нов вирус Ипсилонке прво не пасују; faza: 0 нема комадића, 1 машине се спремају, 2 машине раде
      pocni:function(){A.N.q={faza:0,sat:0,dan:0,traje:8,trci:9,n:0};A.slikaZitelja('Извиђачи');},
      tempo:function(){return A.N.q.faza===2?4:1;},
      novo:function(o){if(o.sta==='uljez'&&o.v===4){o.r=10;o.odbija=A.N.q.faza<2;}},
      korak:function(dt,ziva){var N=A.N,q=N.q,i,n;q.trci+=dt;
        if(!q.faza&&ziva&&N.s>N.d.duzina*.3){q.faza=1;q.sat=0;q.dan=0;q.traje=3;} // без комадића машине крену касније, али крену
        if(q.faza===1){q.sat+=dt;n=Math.floor(q.sat/q.traje)+1;
          if(n>3){q.faza=2;q.sat=0;for(i=0;i<N.stv.length;i++)N.stv[i].odbija=false;zvuk('truba');natpis(W/2,124,'Машине раде!',2.2,1.45,'#ffe066');prsni(W/2,120,'#ffcc33',16);}
          else if(n!==q.dan){q.dan=n;zvuk('zv'+(n-1));}}
        else if(q.faza===2)q.sat+=dt;
        n=0;for(i=0;i<N.stv.length;i++)if(N.stv[i].v===4&&N.stv[i].st==='obel'&&!N.stv[i].br){N.stv[i].br=1;q.n++;}},
      iznad:function(g,t){var q=A.N.q,k=q.trci/2.6,y,d; // Извиђач носи комадић у Стражарницу
        if(k>=1)return;y=A.YH-10-(A.YH+50)*k;d=A.N.s+A.YH-y;izvidjac(g,obala(d,1)+22,y+Math.sin(t*16)*2,.95,0,t*3,true);},
      naVrhu:function(g,t){var q=A.N.q,k,a;if(q.faza!==1||A.faza!=='igra')return;
        k=stegni((q.sat-(q.dan-1)*q.traje)/q.traje,0,1);a=q.sat-(q.dan-1)*q.traje;
        g.save();g.translate(W/2,86);if(a<.4)g.scale(1+.2*Math.sin(Math.PI*a/.4),1+.2*Math.sin(Math.PI*a/.4));
        g.fillStyle=TAMNA;zaobljen(g,-62,-17,124,34,10);g.fill();g.fillStyle='#fff8e6';zaobljen(g,-60,-15,120,30,8.4);g.fill();
        g.save();g.translate(-43,0);g.rotate(t*2);g.fillStyle='#8f9ac8';g.strokeStyle=TAMNA;g.lineWidth=1.2;g.beginPath();for(var i=0;i<16;i++){a=i*.3927;g[i?'lineTo':'moveTo'](Math.cos(a)*(i%4<2?9.5:7),Math.sin(a)*(i%4<2?9.5:7));}g.closePath();g.fill();g.stroke();krug2(g,0,0,3);g.fillStyle='#fff8e6';g.fill();g.stroke();g.restore(); // зупчаник машине
        slovo(g,q.dan+'. дан',9,-3,13.5,TAMNA);
        g.fillStyle='#d9d3c4';zaobljen(g,-26,7,70,4.4,2.2);g.fill();g.fillStyle='#3fb553';if(k>.05){zaobljen(g,-26,7,70*k,4.4,2.2);g.fill();}
        g.restore();},
      levo:function(g,t,a){var q=A.N.q;g.save();g.translate(21,48);g.globalAlpha=a*(q.faza===2?1:.45);virus(g,{f:0},7,t,false);g.restore();brojka(g,q.n,44,48);},
      kraj:function(){return 'Облепљених вируса: '+A.N.q.n;}},
    gutac:{ // 19: Гутач плива испред зрнца и гута грудве и стара зрнца
      pocni:function(){A.N.q={g:null,pojeo:0,jede:0,kad:-9};},
      korak:function(dt){var N=A.N,q=N.q,g=q.g;if(q.jede>0)q.jede-=dt;if(q.ode){q.ode.t+=dt;if(q.ode.t>.7)q.ode=null;}if(!g)return;
        g.t-=dt;g.x+=(N.x-g.x)*(1-Math.exp(-dt*9));g.y+=(-96-g.y)*(1-Math.exp(-dt*6));
        if(g.t<=0){q.g=null;q.ode={x:g.x,t:0};}
      },
      stvar:function(o,dt){var N=A.N,q=N.q,g=q.g;
        if(o.sta!=='grudva')return false;
        if(o.jt!==undefined){o.jt+=dt;if(o.jt>.28)o.uzeta=true;return true;}
        if(!g||kv(o.x-g.x)+kv(o.y-A.YH-g.y)>kv(46+o.r*.25))return false;
        o.jt=0;q.jede=.45;q.pojeo++;A.poeni(15);if(N.t-q.kad>.12){q.kad=N.t;zvuk('mnjam');}
        return true;},
      druzina:function(g,t){var q=A.N.q,z=q.g,a;
        if(q.ode){g.save();g.globalAlpha=Math.max(0,1-q.ode.t/.7);A.gutac(g,q.ode.x+(q.ode.x<W/2?-1:1)*q.ode.t*150,A.YH-96,20,t,'budan',0);g.restore();}
        if(!z)return;a=A.YH+z.y;
        g.fillStyle='rgba(255,255,255,.14)';krug2(g,z.x,a,46);g.fill();
        A.gutac(g,z.x,a+Math.sin(t*4)*1.5,21,t,q.jede>0?'jede':'budan',0);
        g.strokeStyle='rgba(23,28,68,.35)';g.lineWidth=4;krug2(g,z.x,a,26);g.stroke();g.strokeStyle=z.t<2&&Math.floor(t*8)%2?'#ff8a3d':'#ffcc33';g.lineWidth=2.6;g.lineCap='round';g.beginPath();g.arc(z.x,a,26,-Math.PI/2,-Math.PI/2+6.283*z.t/GUTA);g.stroke();}, // колико још остаје
      levo:function(g,t){A.gutac(g,21,48,7.6,t,'budan',0);brojka(g,A.N.q.pojeo,44,48);},
      kraj:function(){return 'Гутач појео: '+A.N.q.pojeo;}},
    grelin:{ // 20: ко носи звонце, томе следећа капија даје двапут више
      pocni:function(){A.N.q={nosi:false,ima:[false,false,false],t:9};},
      korak:function(dt){A.N.q.t+=dt;},
      sledeca:function(){var n=null;A.N.stv.forEach(function(o){if(o.sta==='kapija'&&o.st==='ide'&&(!n||o.d<n.d))n=o;});return n;},
      duplo:function(tekst){return tekst.charAt(0)==='+'?'+'+2*tekst.slice(1):tekst;},
      kapija:function(o,tekst){var q=A.N.q;if(!q.nosi)return tekst;q.nosi=false;o.duplo=true;zvuk('zvonce');return this.duplo(tekst);},
      tablaKapije:function(o,i,tekst){if(!o.duplo&&!(A.N.q.nosi&&o===this.sledeca()))return null;return {tekst:this.duplo(tekst),zlatna:true};},
      druzina:function(g,t){var N=A.N,q=N.q,k;if(!q.nosi||N.slavi)return;k=q.t<.3?1+.5*Math.sin(Math.PI*q.t/.3):1;
        g.save();g.translate(N.x-27,A.YH-56);g.scale(k,k);krug2(g,0,0,11.5);g.fillStyle='#fff8e6';g.strokeStyle=TAMNA;g.lineWidth=1.6;g.fill();g.stroke();zvono(g,0,0,.78,'#f2b400','#7a5200',Math.sin(t*10)*.35);g.restore();},
      levo:function(g,t,a){for(var i=0;i<3;i++){g.globalAlpha=a*(A.N.q.ima[i]?1:.28);jelo(g,i,20+i*14.5,48,.84);}},
      kraj:function(){return 'Звонца: '+A.N.q.ima.filter(Boolean).length+' од 3';}},
    rucica:{ // 21: Холеова ручица успори струју, а Ипсилонке лете као и пре
      pocni:function(){A.N.q={t:0,k:0};},
      korak:function(dt){var q=A.N.q;q.t=Math.max(0,q.t-dt);q.k+=stegni((q.t>0?1:0)-q.k,-dt*2.5,dt*2.5);},
      tok:function(){return 1-.5*glatko(A.N.q.k);},
      druzina:function(g,t){var N=A.N,q=N.q,x,y;if(q.t<=0||N.slavi)return;x=N.x-27;y=A.YH-56;
        krug2(g,x,y,11.5);g.fillStyle='#fff8e6';g.strokeStyle=TAMNA;g.lineWidth=1.6;g.fill();g.stroke();rucica(g,x,y+.6,.72,.7);
        g.strokeStyle='#3fa047';g.lineWidth=3;g.lineCap='round';g.beginPath();g.arc(x,y,14.6,-Math.PI/2,-Math.PI/2+6.283*q.t/SPORO);g.stroke();},
      iznad:function(g,t){var k=A.N.q.k;if(k<=.01)return;g.fillStyle='rgba(143,212,106,'+(.13*k).toFixed(3)+')';g.fillRect(-20,-4,W+40,A.H+8);}},
    lanci:{ // 22: ланци из хране расклапају се у перле
      pocni:function(){A.N.q={perle:0,lanaca:0,kad:-9};},
      levo:function(g,t){var q=A.N.q,k=t-q.kad;perla(g,17,51,4.4,PERLE[0]);perla(g,25,50,4.4,PERLE[1]);perla(g,21,44.5,4.4,PERLE[3]);k=k>.6&&k<.9?1.25:1;font(g,11.5*k);g.fillStyle=TAMNA;g.textAlign='center';g.textBaseline='middle';g.fillText(q.perle,44,48.8);g.textBaseline='alphabetic';},
      kraj:function(){return 'Ланци: '+A.N.q.lanaca+' од '+A.N.ima.lanac+' · Перле: '+A.N.q.perle;}}
    ,bure:{ // 23: буре прими ударац уместо срца
      pocni:function(){A.N.q={bure:0,kad:-9,spas:0};},
      udar:function(){var N=A.N,q=N.q;if(!q.bure)return false;
        q.bure--;q.spas++;N.tres=.18;zvuk('pljus');prsni(N.x,A.YH-12,'#c98a48',16);natpis(N.x,A.YH-84,'Буре је сачувало срце!',1.6,1,'#ffd9a0');return true;},
      druzina:function(g,t){var N=A.N,q=N.q,i,k=N.t-q.kad<.3?1+.5*Math.sin(Math.PI*(N.t-q.kad)/.3):1;for(i=0;i<q.bure;i++)buric(g,N.x+(i?27:-27),A.YH+4+Math.sin(t*4.2+i)*1,.72*(i===q.bure-1?k:1));},
      levo:function(g,t,a){for(var i=0;i<2;i++){g.globalAlpha=a*(i<A.N.q.bure?1:.25);buric(g,23+i*20,48,.72);}},
      kraj:function(){return 'Сачувана срца: '+A.N.q.spas;}},
    secer:{ // 24: шећер пада, па дружина баца спорије; цедуља га врати
      pocni:function(){A.N.q={s:1,pun:false,leti:[],ostava:null};},
      tempo:function(){var s=A.N.q.s;return s>=.5?1:1/(1+.8*(1-2*s));},
      korak:function(dt,ziva){var q=A.N.q,i;
        if(q.pun){q.s=Math.min(1,q.s+dt*1.3);if(q.s>=1)q.pun=false;}else if(ziva)q.s=Math.max(0,q.s-dt/22);
        for(i=q.leti.length-1;i>=0;i--){q.leti[i].t+=dt;if(q.leti[i].t>.75)q.leti.splice(i,1);}
        if(q.ostava){q.ostava.t+=dt;if(q.ostava.t>2.4)q.ostava=null;}},
      iznad:function(g,t){var N=A.N,o=N.q.ostava,x,y,a,i;if(!o)return; // остава на обали: тегла се отвори
        y=A.YH-(o.d-N.s);x=uStranu(o.k,obala(o.d,o.k),24);a=Math.min(1,o.t/.2,(2.4-o.t)/.4);g.globalAlpha=a;g.lineJoin='round';
        g.fillStyle='rgba(222,240,255,.95)';g.strokeStyle=TAMNA;g.lineWidth=1.6;zaobljen(g,x-14,y-14,28,32,7);g.fill();g.stroke();
        for(i=0;i<5;i++)A.kockica(g,x-7+(i%3)*7,y+11-Math.floor(i/3)*7,3.2,i*.3);
        g.save();g.translate(x+(o.k?14:-14),y-15);g.rotate((o.k?1:-1)*.9*Math.min(1,o.t*4));g.fillStyle='#b98850';zaobljen(g,o.k?-30:0,-5,30,6,2);g.fill();g.stroke();g.restore();g.globalAlpha=1;},
      naVrhu:function(g,t){var N=A.N;N.q.leti.forEach(function(q,i){if(q.t<0)return;var k=glatko(q.t/.75),x0=q.k?W-26:26,y0=A.YH-110;
        A.kockica(g,x0+(36-x0)*k,y0+(48-y0)*k-Math.sin(Math.PI*k)*40,4.4,q.t*8+i);});},
      levo:function(g,t){var s=A.N.q.s,z=s<.25&&Math.floor(t*5)%2;A.kockica(g,19,48,4.4,0);
        g.fillStyle='#d9d3c4';zaobljen(g,28,44,28,8,4);g.fill();if(s>.06){g.fillStyle=s>.5?'#3fb553':z?'#ffb0a0':s>.25?'#f2a900':'#e0412f';zaobljen(g,28,44,Math.max(8,28*s),8,4);g.fill();}
        g.strokeStyle=TAMNA;g.lineWidth=1.2;zaobljen(g,28,44,28,8,4);g.stroke();}},
    kost:{ // 25: метар уз десну ивицу, и кост која расте
      pocni:function(){A.N.q={n:0,k:0,t:9};},
      korak:function(dt){var q=A.N.q;q.t+=dt;q.k+=(q.n-q.k)*Math.min(1,dt*7);},
      naVrhu:function(g,t){var N=A.N,q=N.q,x=W-19,y1=A.H*.9,p=14,i,y,a=stegni((N.ig-.4)/.5,0,1),v=N.slavi?1+.05*Math.sin(t*8):1;if(a<=0)return;
        g.save();g.globalAlpha=a;g.translate(x,y1);g.scale(v,v);g.translate(-x,-y1);
        g.fillStyle=TAMNA;zaobljen(g,x-16,y1-13*p-10,32,13*p+38,9);g.fill();g.fillStyle='#fff8e6';zaobljen(g,x-14,y1-13*p-8,28,13*p+34,7.4);g.fill();
        g.strokeStyle='#8a6a40';g.lineWidth=1.3;g.lineCap='butt';g.beginPath();for(i=0;i<=12;i++){y=y1-i*p;g.moveTo(x-13,y);g.lineTo(x-(i%4?9:6),y);}g.stroke();
        for(i=4;i<=12;i+=4){font(g,7.5);g.fillStyle='#8a6a40';g.textAlign='right';g.textBaseline='middle';g.fillText(i,x+13.4,y1-i*p);}g.textBaseline='alphabetic';
        g.fillStyle='#fdf6e4';g.strokeStyle='#7a5a24';g.lineWidth=1.4;g.lineJoin='round'; // стара кост, а изнад ње нови слојеви
        krug2(g,x-6.5,y1+17,4.6);g.fill();g.stroke();krug2(g,x+1.5,y1+17,4.6);g.fill();g.stroke();zaobljen(g,x-7,y1,9,17,3);g.fill();g.stroke();g.fillRect(x-6.4,y1+9,7.8,7);
        for(i=0;i<Math.ceil(q.k);i++){y=y1-Math.min(i,q.k)*p;elipsa(g,x-2.5,y-p*.45,6.6,p*.42);g.fillStyle=i===q.n-1&&q.t<.6?'#ffe066':'#f3d79a';g.fill();g.stroke();}
        krug2(g,x-6.5,y1-q.k*p-4,4);g.fillStyle='#fdf6e4';g.fill();g.stroke();krug2(g,x+1.5,y1-q.k*p-4,4);g.fill();g.stroke();
        g.restore();},
      kraj:function(){return 'Кост порасла за '+A.N.q.n+' од 12';}},
    upadi:{ // 26: уљез који је ускочио остаје у својој половини струје
      pocni:function(){A.N.q={};},
      novo:function(o,q){if(q[5]==='upad'){o.upad={k:q[6],t:0};o.dalje=0;}},
      stvar:function(o,dt){var u=o.upad,c;if(!u||o.st!=='ide')return false;
        u.t+=dt;c=(u.k?.76:.24)+(u.k?-1:1)*.09*Math.sin((u.t-.45)*2.2)*(u.t>.45?1:0);
        o.u=o.u0=u.t<.45?(u.k?1.3:-.3)+(c-(u.k?1.3:-.3))*glatko(u.t/.45):c;
        o.d+=A.N.v*dt*.62;return false;}},
    budjenje:{ // 27: свитање; кога зрнце додирне, пробуди се
      pocni:function(){A.N.q={budni:0,kad:-9};},
      iznad:function(g,t){var N=A.N,k=stegni(N.s/(N.d.duzina*.82),0,1),a=.46*(1-glatko(k)),gr;if(a<=.01)return;
        gr=g.createLinearGradient(0,0,0,A.H);gr.addColorStop(0,A.mesaj('#18205e','#ff9a4a',stegni(k*1.6-.2,0,1)));gr.addColorStop(1,A.mesaj('#141a4c','#8a3a7a',stegni(k*1.4,0,1)));
        g.globalAlpha=a;g.fillStyle=gr;g.fillRect(-20,-4,W+40,A.H+8);g.globalAlpha=1;},
      levo:function(g,t){A.zrnce(g,21,48,.5,1,0,false);brojka(g,A.N.q.budni,44,48);},
      kraj:function(){return 'Пробуђених зрнаца: '+A.N.q.budni;}}
    ,zica:{ // 28: ко ухвати почетак жице, вози се њом до краја и ништа му не може
      pocni:function(){A.N.q={z:null,k:0,n:0};},
      tok:function(){return 1+1.6*A.N.q.k;},
      korak:function(dt,ziva){var N=A.N,q=N.q,o=q.z,k;
        q.k+=stegni((o?1:0)-q.k,-dt*5,dt*4);
        if(!o)return;
        k=N.s-o.d;
        if(!ziva||k>=o.duz){q.z=null;o.st='kraj';N.stit=ziva?1:0;if(ziva){A.pojacaj(o.daj,N.x,A.YH-70);A.poeni(50);zvuk('stize');prsten(N.x,A.YH,'255,224,130');}return;}
        N.tx=VRSTE.zica.x(o,k);N.stit=.3;
        while(o.isk.length&&o.isk[0]<=k+8){o.isk.shift();A.poeni(10);zvuk(o.isk.length%2?'perla':'perla2');prsni(N.x,A.YH-6,'#ffe066',3);}},
      iznad:function(g,t){var k=A.N.q.k,i,x,y;if(k<=.02)return; // брзина: беле црте поред зрнца
        g.strokeStyle='rgba(255,255,255,'+(.42*k).toFixed(3)+')';g.lineWidth=2;g.lineCap='round';g.beginPath();
        for(i=0;i<16;i++){x=56+sl(i*3.7)*248;y=(sl(i*5.3)*A.H+t*(900+sl(i)*500))%(A.H+90)-60;g.moveTo(x,y);g.lineTo(x,y+34+sl(i*2.1)*30);}g.stroke();},
      druzina:function(g,t){var N=A.N,q=N.q,o=q.z,k,x,y;
        if(N.stit>0&&(o||N.stanje==='tece')){g.strokeStyle='rgba(255,224,102,'+(.55+.35*Math.sin(t*22)).toFixed(3)+')';g.lineWidth=3;elipsa(g,N.x,A.YH-10,31,36);g.stroke();}
        if(!o)return;k=N.s-o.d+36;x=VRSTE.zica.x(o,k);y=A.YH-36; // дршка са каишем, иста као код Норадреналина
        g.lineCap='round';g.strokeStyle=TAMNA;g.lineWidth=4.6;g.beginPath();g.moveTo(N.x+10,A.YH-24);g.lineTo(x,y);g.stroke();g.strokeStyle='#b06a34';g.lineWidth=2.4;g.stroke();
        g.strokeStyle=TAMNA;g.lineWidth=4;g.beginPath();g.arc(x,y-3,5,.4,4.4);g.stroke();
        for(k=0;k<3;k++)varnica(g,x+(sl(Math.floor(t*30)+k*3)-.5)*22,y+sl(Math.floor(t*30)*1.3+k)*16,3,t*9+k,'#ffe066');},
      levo:function(g,t){var N=A.N;varnica(g,20,48,6.4,N.q.z?t*6:.2);font(g,11);g.fillStyle=TAMNA;g.textAlign='center';g.textBaseline='middle';g.fillText(N.q.n+'/'+N.ima.zica,43,48.8);g.textBaseline='alphabetic';},
      kraj:function(){return 'Вожње жицом: '+A.N.q.n+' од '+A.N.ima.zica;}},
    strpljenje:{ // 29: мехур који расте док га зрнце не додирне
      pocni:function(){A.N.q={n:0,svi:0};},
      levo:function(g,t){krug2(g,21,48,7);g.fillStyle='#ffcc33';g.strokeStyle='#9a6200';g.lineWidth=1.3;g.fill();g.stroke();g.strokeStyle='rgba(255,255,255,.9)';g.lineWidth=1.6;g.beginPath();g.arc(21,48,4.6,3.5,4.6);g.stroke();brojka(g,A.N.q.n+'/'+A.N.ima.strpljenje,43,48);},
      kraj:function(){return 'Дочекани мехури: '+A.N.q.n+' од '+A.N.ima.strpljenje;}},
    dosta:{ // 30: три гласника јаве Станици да је доста: на 4, 8 и 12 залогаја, а најкасније на 60% пута
      pocni:function(){A.N.q={n:0,posle:0,trom:0,dosta:false,posl:[],stiglo:0,kad:-9,od:0};},
      skretanje:function(){return A.N.q.trom>0?.5:1;},
      korak:function(dt,ziva){var N=A.N,q=N.q,i,p=N.s/N.d.duzina,n=Math.max(Math.floor(q.n/4),p>.575?3:p>.54?2:p>.5?1:0);
        if(q.trom>0)q.trom=Math.max(0,q.trom-dt);
        if(ziva&&q.posl.length<Math.min(3,n)&&(!q.posl.length||q.posl[q.posl.length-1].t>.9)){q.posl.push({t:0});zvuk('hop');}
        for(i=0;i<q.posl.length;i++){if(q.posl[i].t<STIZE&&q.posl[i].t+dt>=STIZE){q.stiglo++;q.od=0;zvuk('zv'+i);
            if(i===2){q.dosta=true;zvuk('truba');savet2('Сада заобиђи залогаје!');}}
          q.posl[i].t+=dt;}
        q.od+=dt;},
      iznad:function(g,t){A.N.q.posl.forEach(function(z,i){if(z.t>=STIZE)return;var k=z.t/STIZE,y=A.YH+30-(A.YH+80)*k; // гласник трчи уз обалу ка Станици
        glasnik(g,obala(A.N.s+A.YH-y,1)+24,y,[1.35,1.05,.78][i],t+i);});},
      naVrhu:function(g,t){var N=A.N,q=N.q,i,x,a=(A.faza==='igra'||A.faza==='pauza'?1:0)*stegni((N.d.duzina-330-N.s)/60,0,1),k;if(a<=0||!q.posl.length)return;
        g.save();g.globalAlpha=a;g.translate(W/2,90);k=q.dosta?1+1.3*(1-glatko((q.od-.5)/.5)):q.od<.4&&q.stiglo?1+.2*Math.sin(Math.PI*q.od/.4):1;g.scale(k,k); // печат ДОСТА удари велик, па се смањи
        if(q.dosta){g.rotate(-.05);g.fillStyle='#fff';zaobljen(g,-38,-13,76,26,7);g.fill();g.strokeStyle='#d0304a';g.lineWidth=3;zaobljen(g,-35.5,-10.5,71,21,5);g.stroke();slovo(g,'ДОСТА',0,1,15,'#d0304a');}
        else{g.fillStyle=TAMNA;zaobljen(g,-46,-15,92,30,9);g.fill();g.fillStyle='#fff8e6';zaobljen(g,-44,-13,88,26,7.4);g.fill();
          for(i=0;i<3;i++){x=[-27,3,28][i];g.globalAlpha=a*(i<q.stiglo?1:.25);pismo(g,x,0,[1.35,1.05,.78][i],0);}}
        g.restore();},
      druzina:function(g,t){var N=A.N,q=N.q,x,y;if(q.trom<=0||N.slavi)return;x=N.x-27;y=A.YH-56;
        krug2(g,x,y,11.5);g.fillStyle='#fff8e6';g.strokeStyle=TAMNA;g.lineWidth=1.6;g.fill();g.stroke();jelo(g,1,x,y,1);
        g.strokeStyle='#d0304a';g.lineWidth=3;g.lineCap='round';g.beginPath();g.arc(x,y,14.6,-Math.PI/2,-Math.PI/2+6.283*q.trom/3);g.stroke();},
      levo:function(g,t){var q=A.N.q,s=Math.min(1,q.n/12),k=A.N.t-q.kad<.25?1.2:1;jelo(g,1,19,48,.8*k);
        g.fillStyle='#d9d3c4';zaobljen(g,28,44,28,8,4);g.fill();if(s>0){g.fillStyle=q.dosta?'#d0304a':'#3fb553';zaobljen(g,28,44,Math.max(8,28*s),8,4);g.fill();}
        g.strokeStyle=TAMNA;g.lineWidth=1.2;zaobljen(g,28,44,28,8,4);g.stroke();},
      kraj:function(){return 'Залогаји после ДОСТА: '+A.N.q.posle;}},
    zagrljaj:{ // 31: други лик плови као огледало, везан црвеним концем
      pocni:function(){A.N.q={sat:0,ceka:10,sija:false,zagr:0,n:0,srca:0,fx:W/2+34,str:1,hv:0,let:[]};},
      korak:function(dt,ziva){var N=A.N,q=N.q,i,o,dx,x=N.stanje==='tece'?W-N.x:W/2+q.str*36;
        if(Math.abs(q.fx-N.x)>10&&q.zagr<=0)q.str=q.fx>N.x?1:-1;
        if(q.zagr>0){q.zagr=Math.max(0,q.zagr-dt);x=N.x+q.str*23;if(!q.zagr)N.poza=null;}
        dx=q.fx;q.fx+=(x-q.fx)*(1-Math.exp(-dt*(q.zagr>0?14:24)));q.hv+=((q.fx-dx)/dt-q.hv)*Math.min(1,dt*10);
        for(i=q.let.length-1;i>=0;i--){q.let[i].t+=dt;if(q.let[i].t>1.1)q.let.splice(i,1);} // срдаца која полете при загрљају
        if(!ziva)return;
        for(i=0;i<N.stv.length;i++){o=N.stv[i];if(o.uzeta||o.st!=='ide'||kv(o.x-q.fx)+kv(o.y-A.YH-2)>kv(28))continue; // и други лик купи, на својој страни
          if(o.sta==='zvezda')A.uzmiZvezdu(o);else if(o.sta==='srdasce'){o.uzeta=true;VRSTE.srdasce.uzmi(o);}}
        q.sat+=dt;
        if(!q.sija&&q.sat>=q.ceka){q.sija=true;zvuk('zvezdaTu');if(!q.n)savet('Конац сија! Загрљај на средини.');}
        if(q.sija&&Math.abs(N.x-W/2)<20){q.sija=false;q.sat=0;q.ceka=14;q.zagr=.95;q.n++;N.stit=1.25;N.poza='grli';N.smer=q.str;zvuk('budi');
          for(i=0;i<9;i++)q.let.push({x:W/2,vx:(sl(i*3.3+q.n)-.5)*90,t:-i*.05,s:3+sl(i*1.9)*3});
          if(A.dodajSrce())natpis(W/2,A.YH-92,'Срце се вратило!',1.7,1.3,'#ffd0d8');else A.pojacaj(2,W/2,A.YH-86);}},
      iznad:function(g,t){var N=A.N,q=N.q,r=Math.abs(q.fx-N.x),gr=q.zagr>0||N.stanje!=='tece',y=A.YH+Math.sin(t*4.2+1)*.8-(gr?0:30*Math.max(0,1-r/40)),nag=stegni(q.hv/1000,-.2,.2);
        g.fillStyle='rgba(40,0,20,.22)';elipsa(g,q.fx,y+11,22,12);g.fill();A.zrnce(g,q.fx,y+2,1.2,1,nag*.6,false);
        g.save();g.translate(q.fx,y+2);g.scale(1.06,1.06);Igre.lik(g,A.P.lik==='plavka'?'mracko':'plavka',0,0,N.slavi?{smer:1,poza:'slavi',hod:t*2.2,ledja:false,nagib:0}:q.zagr>0?{smer:-q.str,poza:'grli',hod:0,ledja:false,nagib:0}:{smer:1,hod:0,ledja:true,nagib:nag*.8});g.restore();},
      druzina:function(g,t){var N=A.N,q=N.q,x0=N.x,x1=q.fx,s=x1>x0?1:-1,y=A.YH-12,m=(x0+x1)/2,r=Math.abs(x1-x0),yk=y+10+Math.min(20,r*.12)+Math.sin(t*3)*3,k;
        if(r>30&&N.stanje==='tece'&&q.zagr<=0){g.lineCap='round';
          function konac(){g.beginPath();g.moveTo(x0+s*9,y);g.quadraticCurveTo(m,yk+14,x1-s*9,y);g.stroke();}
          if(q.sija){g.strokeStyle='rgba(255,224,102,'+(.5+.3*Math.sin(t*8)).toFixed(3)+')';g.lineWidth=11;konac();}
          g.strokeStyle='#fff';g.lineWidth=6.6;konac();g.strokeStyle='#d8102e';g.lineWidth=4;konac();g.setLineDash([3,5]);g.strokeStyle='#ff8a9a';g.lineWidth=1.3;konac();g.setLineDash([]);
          if(q.sija){k=8+Math.sin(t*8)*1.6;srdasce(g,m,(y+yk+14)/2,k);if(r>90){g.strokeStyle='#fff';g.lineWidth=2.6;g.lineJoin='round';[-1,1].forEach(function(u){var x=m+u*(24+Math.sin(t*6)*3);g.beginPath();g.moveTo(x+u*5,y-1);g.lineTo(x,y+4);g.lineTo(x+u*5,y+9);g.stroke();});}}} // стрелице: ка средини
        for(k=0;k<q.let.length;k++){var z=q.let[k];if(z.t<0||z.t>1.1)continue;g.globalAlpha=1-z.t/1.1;srdasce(g,z.x+z.vx*z.t,A.YH-46-z.t*70,z.s);g.globalAlpha=1;}},
      levo:function(g,t,a){klupko(g,21,48,6.8);brojka(g,A.N.q.n,44,48);},
      kraj:function(){return 'Загрљаји: '+A.N.q.n;}},
    takt:{ // 32: све иде у такту Бубња (d.takt секунди између два откуцаја)
      pocni:function(){A.N.q={v:1,put:-1,u:9};MASU.forEach(A.slikaZitelja);},
      tempo:function(){return 4;},                                     // у плотуну сви баце скоро у истом часу
      tok:function(){return A.N.q.v;},
      korak:function(dt,ziva){var N=A.N,q=N.q,T=N.d.takt,f=N.t%T,n=Math.floor(N.t/T)*2+(f<.25?0:1);
        q.u=f;q.v+=((f<.22?1.7:.76)-q.v)*Math.min(1,dt*32);
        if(n!==q.put){q.put=n;N.baca=0;}else N.baca=Math.max(N.baca,.05);}, // туп-туп: два плотуна на сваки откуцај
      iznad:function(g,t){var N=A.N,d=N.d.duzina,i,y,x,k,s,od=d*.85; // пред циљем са обала машу житељи из ранијих нивоа
        for(i=0;i<MASU.length;i++){k=od+i*(d+60-od)/MASU.length;y=A.YH-(k-N.s);if(y<-30||y>A.H+30)continue;
          s=i%2;x=uStranu(s,obala(k,s),25);y-=Math.max(0,1-N.q.u/.3)*7;
          k=s?-1:1;g.strokeStyle=TAMNA;g.lineWidth=5.4;g.lineCap='round';g.beginPath();g.moveTo(x+k*12,y-10);g.lineTo(x+k*21,y-20-Math.sin(t*12+i)*5);g.stroke();krug2(g,x+k*21,y-21-Math.sin(t*12+i)*5,5);g.fillStyle='#fbdcc0';g.strokeStyle=TAMNA;g.lineWidth=1.4;g.fill();g.stroke();g.strokeStyle='#fbdcc0';g.lineWidth=2.8;g.beginPath();g.moveTo(x+k*12,y-10);g.lineTo(x+k*20,y-19-Math.sin(t*12+i)*5);g.stroke(); // рука која маше
          g.save();g.translate(x,y);g.rotate(Math.sin(t*6+i)*.16);A.nalepnica(g,A.slike[MASU[i]],0,0,16.5);g.restore();}},
      preko:function(g,t){var u=A.N.q.u,k=Math.exp(-u*7)+.6*Math.exp(-Math.abs(u-.25)*14),gr;if(k<.04||A.faza!=='igra')return; // ивица поља засија на сваки откуцај
        [0,1].forEach(function(s){gr=g.createLinearGradient(s?W:0,0,s?W-46:46,0);gr.addColorStop(0,'rgba(255,214,120,'+Math.min(.62,.5*k).toFixed(3)+')');gr.addColorStop(1,'rgba(255,214,120,0)');g.fillStyle=gr;g.fillRect(s?W-46:0,-4,46,A.H+8);});},
      levo:function(g,t){var u=A.N.q.u,k=1+.35*Math.max(0,1-u/.2);g.fillStyle='#e8455e';g.strokeStyle='#7a0f22';g.lineWidth=1.2;srce(g,21,48,6.4*k);g.fill();g.stroke();brojka(g,Math.floor(A.N.q.put/2)+1,44,48);},
      kraj:function(){return 'Откуцаја Бубња: '+(Math.floor(A.N.q.put/2)+1);}}
  };
  var UPUTI={zvonce:'Узми звонце!',doba:'Гледај сат!',rampa:'Прођи где је подигнута!',traka:'Трака носи у страну!'
    ,komadic:'Узми комадић!',virus:'Заобиђи вирус!',pratilac:'Узми Гутача!',grelin:'Узми звонце!',rucica:'Узми ручицу!',lanac:'Расклопи ланац!',staro:'Заобиђи старо зрнце!'
    ,bure:'Узми буре!',cedulja:'Узми цедуљу!',paket:'Скупљај пакете!',upad:'Пређи на другу страну!',pospan:'Пробуди га!'
    ,zica:'Ухвати се за жицу!',zalogaj:'Узми залогај!',srdasce:'Скупљајте срца!'
  };

  /* ---------- нивои 13 до 32 ---------- */
  // Исти запис као у NIVOI (plovidba.js), уз novina: кључ у NOVINE. Место преко струје код уљеза, грудви и поспаних зрнаца може бити и низ: [d,'uljez',[.2,.8],0,4] су два уљеза, један поред другог.
  // Грудва може да има и изглед (GRUDVE): [d,'grudva',место,полупречник,'prah'].
  function siri(put){
    var r=[];put.forEach(function(q){if((q[1]==='uljez'||q[1]==='grudva'||q[1]==='pospan'||q[1]==='zalogaj'||q[1]==='srdasce')&&q[2] instanceof Array)q[2].forEach(function(u){r.push([q[0],q[1],u].concat(q.slice(3)));});else r.push(q);});
    return r;
  }
  function par(d,v,s){return [d,'kapija',v,v,{vid:'doba',sunce:s}];} // 15: две капије са истим бројем; s: на којој је страни сунце
  function jato(d,redova,kolona){ // 18: јато вируса, у редовима који су померени један према другом
    var r=[],i,j;for(i=0;i<redova;i++)for(j=0;j<kolona-(i&1);j++)r.push([d+i*40,'uljez',.08+.84*(j+(i&1)*.5)/(kolona-1),4,1]);return r;
  }
  function kasa(d,sredine){ // 21: густо поље каше; sredine: где је пролаз у сваком реду
    var r=[];sredine.forEach(function(c,i){for(var u=.03+(i&1)*.05;u<1;u+=.17)if(Math.abs(u-c)>.27)r.push([d+i*82,'grudva',u,13,'kasa']);});return r;
  }
  function naZici(z,k){ // 28: звездица која виси на жици z, на делу k њене дужине
    var u=stegni(z[2]+(z[3]-z[2])*glatko(k)+.16*Math.sin(k*9.425),0,1);return [z[0]+z[4]*k,'zvezda',.05+.9*u];
  }
  var Z28=[[1400,'zica',.5,.3,720,2],[3400,'zica',.25,.7,800,3],[5600,'zica',.75,.35,840,3],[7700,'zica',.2,.45,820,4],[10000,'zica',.7,.45,900,5]]; // жице у нивоу 28
  var NIVOI=[
    {id:'gornji-peron',ime:'Од Горњег града до Капије и Перона',telo:'мозак и око',zitelj:'Чепићи',crveni:true,novina:'boje',
     uvod:['Светлост улази кроз Капију и пада на Перон, где живе Чепићи.',
       'Свет је сив док не зазвоне сва три тима. Покупи црвено, зелено и плаво звонце!'],
     kraj:'Сва три тима Чепића су зазвонила и мозак је сложио све боје!',
     duzina:10000,
     reka:[[0,44,316],[700,50,310],[900,64,296],[1700,56,302],[2400,66,294],[3300,58,300],[3800,52,308],[4200,48,312],[5400,56,304],[6700,50,310],[6950,46,314],[8300,54,306],[9900,48,312]],
     mesta:redom('gornji','linija',800,'kapija',3850,'peron',6950),
     boje:[[0,'#c8272f'],[10000,'#c8272f']],
     znaci:[[1250,1,'Перон'],[3400,0,'Капија'],[6500,1,'Перон']],
     nalepnice:[[1700,0,'Чепићи'],[7250,1,'Чепићи'],[8900,0,'Чепићи']],
     put:[
       [300,'zvezda',.85],
       [560,'kapija','+2','+3'],
       [860,'uljez',[.3,.7],0,3],
       [1500,'zvonce',.5,0],
       [1950,'kapija','×2','+3'],
       [2250,'uljez',[.2,.8],0,4],[2310,'uljez',.5,1,8],
       [2620,'grudva',.3,20],[2770,'grudva',.72,20],
       [3050,'zvezda',.12],
       [3300,'kapija','+3','+4'],
       [3560,'uljez',[.25,.5,.75],0,5],
       [4350,'zvonce',.25,1],
       [4700,'kapija','+5','+3'],
       [4980,'uljez',.5,2,40],[5080,'uljez',[.15,.85],0,7],
       [5400,'grudva',.22,20],[5550,'grudva',.78,20],
       [5850,'uljez',[.2,.5,.8],0,6],
       [6200,'kapija','×2','+5'],
       [6480,'zvezda',.9],
       [6700,'grudva',[.08,.92],21],
       [7300,'zvonce',.75,2],
       [7600,'kapija','+4','×2'],
       [7880,'uljez',[.3,.7],2,45],[7990,'uljez',[.1,.5,.9],0,8],
       [8300,'grudva',.28,20],[8450,'grudva',.72,20],
       [8700,'zvezda',.5],
       [8950,'uljez',[.15,.5,.85],1,12],
       [9250,'kapija','+5','+3'],
       [9500,'grudva',.24,20],
       [9700,'uljez',[.3,.7],0,8]
     ]},
    {id:'peron-atelje',ime:'Од Перона до Атељеа',telo:'око и мозак',zitelj:'Сликари',crveni:true,novina:'rupa',
     rupe:[[1150,2050,.5],[2950,3850,.05],[4550,5450,.95],[6100,7000,.5],[7700,8750,.25]],
     uvod:['Сигнал из ока јури Брзом пругом у Атеље, где се слаже слика.',
       'На Перону је рупа у којој се ништа не види. Што уђе у њу, нестане, па изађе ниже. Прати куда је ишло!'],
     kraj:'Слика је сложена, а рупу је мозак сам допунио!',
     duzina:10050,
     reka:[[0,48,312],[800,50,310],[1100,58,302],[2400,54,306],[3400,60,300],[4600,54,306],[5700,58,302],[6500,50,310],[6800,46,314],[8400,52,308],[9950,48,312]],
     mesta:redom('peron','pruga',900,'atelje',6700),
     boje:[[0,'#c8272f'],[10050,'#bd2430']],
     znaci:[[2300,0,'Атеље'],[4300,1,'Атеље'],[6300,0,'Атеље']],
     nalepnice:[[450,1,'Чепићи'],[7150,0,'Сликари'],[9200,1,'Сликари']],
     put:[
       [300,'zvezda',.15],
       [560,'kapija','+2','+3'],
       [860,'uljez',[.3,.7],0,3],
       [1520,'zvezda',.5],
       [1860,'kapija','+3','×2'],
       [2150,'uljez',[.2,.5,.8],0,4],
       [2420,'grudva',.28,20],[2580,'grudva',.74,20],
       [2820,'kapija','+4','+3'],
       [3200,'grudva',.15,20],[3340,'uljez',[.35,.7],0,5],[3520,'grudva',.1,20],[3700,'uljez',.2,2,34],[3880,'zvezda',.1],
       [4150,'kapija','×2','+4'],
       [4420,'uljez',.5,1,9],
       [4800,'grudva',.85,20],[4920,'uljez',[.25,.7],0,6],[5100,'grudva',.92,20],[5300,'uljez',.82,2,42],
       [5720,'kapija','+5','+3'],
       [5950,'uljez',[.2,.8],0,7],
       [6340,'grudva',.5,18],[6500,'uljez',[.15,.85],0,7],[6660,'grudva',.32,18],[6830,'grudva',.68,18],
       [7200,'kapija','+5','×2'],
       [7430,'zvezda',.86],
       [7950,'grudva',.28,20],[8080,'uljez',[.4,.72],0,8],[8250,'grudva',.22,20],[8380,'grudva',.62,18],[8580,'uljez',.3,2,52],[8700,'uljez',.76,0,10],
       [8960,'kapija','+5','+3'],
       [9260,'uljez',[.1,.37,.63,.9],0,9],
       [9540,'grudva',.24,20],[9700,'grudva',.78,20]
     ]},
    {id:'atelje-stanica',ime:'Од Атељеа до Главне станице',telo:'мозак и хипоталамус',zitelj:'Мајстор Такт',crveni:true,novina:'sat',
     doba:[1950,3250,4650,6340,7340,8480],
     uvod:['На Главној станици је Мајстор Такт, сат који свима каже кад је дан, а кад ноћ.',
       'Дању помагаче даје капија са сунцем, ноћу капија са месецом. Гледај сат!'],
     kraj:'Мајстор Такт је навијен: цео град зна да ли је дан или ноћ!',
     duzina:10000,
     reka:[[0,48,312],[700,50,310],[900,64,296],[1700,56,302],[2500,66,294],[3500,58,300],[4400,64,296],[5600,56,304],[6400,50,310],[6700,46,314],[8300,52,308],[9900,48,312]],
     mesta:redom('atelje','linija',800,'stanica',6500),
     boje:[[0,'#bd2430'],[10000,'#c0242e']],
     znaci:[[1750,1,'Главна станица'],[4300,0,'Главна станица'],[6200,1,'Главна станица']],
     nalepnice:[[400,0,'Сликари'],[7000,1,'Мајстор Такт'],[9150,0,'Мајстор Такт']],
     put:[
       [300,'zvezda',.5],
       [560,'kapija','+2','+3'],
       [830,'uljez',[.3,.7],0,3],
       par(1350,'+3',0),
       [1640,'uljez',.5,1,6],
       [2050,'grudva',.2,20],[2210,'grudva',.8,20],
       [2390,'uljez',[.2,.8],0,5],
       par(2680,'+3',0),
       [2930,'zvezda',.12],
       [3130,'uljez',.5,2,34],
       [3420,'grudva',.22,20],[3560,'grudva',.78,20],
       par(3830,'×2',1),
       [4100,'uljez',[.2,.5,.8],0,6],
       [4400,'grudva',.16,19],
       [4700,'uljez',[.35,.65],0,6],
       [4950,'grudva',.75,20],
       par(5270,'+4',1),
       [5520,'zvezda',.88],
       [5750,'uljez',.5,2,45],[5850,'uljez',[.15,.85],0,8],
       [6120,'grudva',.25,20],[6260,'grudva',.7,20],
       par(6790,'+5',0),
       [7050,'uljez',[.2,.5,.8],1,11],
       [7380,'grudva',[.1,.9],21],
       par(7830,'+5',1),
       [8100,'uljez',[.3,.7],2,44],[8210,'uljez',.5,0,8],
       [8460,'grudva',.25,20],
       [8680,'zvezda',.5],
       par(8950,'+6',0),
       [9230,'uljez',[.1,.37,.63,.9],0,8],
       [9500,'grudva',.84,20],[9700,'uljez',[.3,.7],0,6]
     ]},
    {id:'stanica-posta',ime:'Од Главне станице до Главне поште',telo:'хипоталамус и хипофиза',zitelj:'Рампаџија',crveni:true,novina:'rampe',
     uvod:['У Главној пошти Рампаџија спушта и диже рампу пред Сомата, па Сомато излази у таласима.',
       'Рампа се спушта час лево, час десно. Прођи тамо где је подигнута!'],
     kraj:'Рампа је подигнута и талас Сомата је кренуо у град!',
     duzina:10000,
     reka:[[0,48,312],[800,50,310],[1100,62,298],[2000,56,302],[2900,64,296],[3800,58,300],[4800,62,298],[5700,54,306],[6050,46,314],[7600,52,308],[9900,48,312]],
     mesta:redom('stanica','linija',900,'posta',5880),
     boje:[[0,'#c0242e'],[10000,'#b8222e']],
     znaci:[[1650,0,'Главна пошта'],[4100,1,'Главна пошта'],[5650,0,'Главна пошта']],
     nalepnice:[[450,1,'Мајстор Такт'],[1520,1,'Рампаџија'],[6420,0,'Рампаџија'],[8120,1,'Сомато']],
     put:[
       [300,'zvezda',.85],
       [560,'kapija','+2','+3'],
       [830,'uljez',[.3,.7],0,3],
       [1400,'rampa',1,0],
       [1800,'kapija','+3','×2'],
       [2080,'uljez',[.2,.5,.8],0,4],
       [2500,'rampa',0,1],
       [2720,'zvezda',.15],
       [3000,'kapija','+4','+3'],
       [3260,'uljez',.5,1,9],[3370,'uljez',[.2,.8],0,5],
       [3700,'rampa',1,1],
       [3960,'grudva',.3,19],
       [4250,'kapija','×2','+4'],
       [4500,'uljez',.5,2,38],[4600,'uljez',[.15,.85],0,7],
       [4920,'rampa',0,1],
       [5170,'zvezda',.86],[5290,'grudva',.25,20],
       [5520,'kapija','+5','+3'],
       [5780,'uljez',[.2,.5,.8],0,7],[5980,'grudva',.72,20],
       [6350,'rampa',1,1],
       [6600,'uljez',[.35,.65],1,11],
       [6880,'kapija','+5','×2'],
       [7120,'grudva',.28,20],
       [7450,'rampa',0,1],
       [7680,'uljez',[.3,.7],2,44],[7780,'uljez',[.1,.5,.9],0,8],
       [8050,'kapija','×2','+5'],
       [8270,'zvezda',.5],
       [8560,'rampa',1,2],
       [8800,'uljez',[.1,.37,.63,.9],0,9],
       [9030,'grudva',.3,19],
       [9400,'rampa',0,2],
       [9660,'uljez',[.3,.7],0,8]
     ]},
    {id:'posta-nos',ime:'Од Главне поште до Ваздушне капије',telo:'хипофиза и нос',zitelj:'Метлари',crveni:true,novina:'trake',
     uvod:['У Ваздушној капији Метлари метлицама гурају траку од слузи ка грлу.',
       'Трака носи у страну све што на њу падне: прашину, полен и уљезе однесе, а зрнце само мало занесе.'],
     kraj:'Метлари су траком однели прашину, полен и уљезе. Нос је чист!',
     duzina:10000,
     reka:[[0,48,312],[700,50,310],[900,64,296],[1700,56,302],[2500,66,294],[3200,60,298],[3560,50,310],[3800,72,288],[3900,72,288],[3975,50,310],[4700,50,310],[4900,62,298],[5700,54,306],[6000,46,314],[8000,52,308],[9900,48,312]],
     mesta:redom('posta','linija',800,'pumpa',3520,'linija',4800,'nos',5900),
     boje:[[0,'#b8222e'],[3600,'#b3202d'],[5200,'#c0242e'],[10000,'#c8272f']],
     bubanj:3850,
     znaci:[[1700,0,'Ваздушна капија'],[3000,1,'Велика пумпа'],[5400,0,'Ваздушна капија']],
     nalepnice:[[420,0,'Рампаџија'],[3850,1,'Велика пумпа'],[6100,1,'Метлари'],[8600,0,'Метлари']],
     put:[
       [300,'zvezda',.2],
       [560,'kapija','+2','+3'],
       [830,'uljez',[.3,.7],0,3],
       [1400,'traka',1],[1400,'grudva',[.1,.3,.5,.7,.9],15,'prah'],
       [1780,'kapija','+3','×2'],
       [2060,'uljez',[.25,.75],0,4],
       [2380,'traka',-1],[2385,'uljez',[.1,.3,.5,.7,.9],0,6],
       [2620,'grudva',.22,17,'polen'],[2740,'grudva',.82,17,'polen'],
       [2960,'kapija','+4','+3'],
       [3230,'traka',1],[3215,'grudva',[.2,.5,.8],15,'prah'],[3245,'grudva',[.05,.35,.65,.95],14,'polen'],
       [3440,'zvezda',.9],
       [3700,'uljez',.5,2,36],
       [4080,'kapija','×2','+4'],
       [4380,'traka',-1],[4385,'uljez',[.15,.5,.85],1,11],[4365,'grudva',[.3,.7],16,'prah'],
       [4620,'grudva',.18,18,'polen'],[4760,'grudva',.82,18,'polen'],
       [4960,'uljez',[.2,.5,.8],0,7],
       [5180,'kapija','+5','+3'],
       [5430,'traka',1],[5420,'grudva',[.1,.3,.5,.7,.9],16,'prah'],
       [5640,'uljez',[.3,.7],0,8],[5760,'zvezda',.12],
       [6260,'kapija','+5','×2'],
       [6520,'traka',-1],[6505,'grudva',[.1,.3,.5,.7,.9],15,'polen'],[6540,'uljez',[.25,.65],2,60],
       [6800,'grudva',.14,18,'polen'],[6930,'grudva',.84,18,'prah'],
       [7130,'uljez',[.15,.5,.85],1,12],
       [7380,'traka',1],[7360,'grudva',[.1,.4,.7],16,'prah'],[7395,'grudva',[.25,.55,.85],15,'polen'],
       [7640,'kapija','+5','+4'],
       [7870,'grudva',.16,18,'prah'],[7980,'grudva',.8,18,'polen'],
       [8200,'traka',-1],[8205,'uljez',[.1,.3,.5,.7,.9],0,12],
       [8430,'zvezda',.5],
       [8620,'uljez',.5,2,50],
       [8880,'traka',1],[8865,'grudva',[.1,.3,.5,.7,.9],15,'polen'],[8900,'grudva',[.2,.4,.6,.8],14,'prah'],
       [9120,'uljez',[.3,.7],0,10],
       [9330,'kapija','+4','+5'],
       [9580,'traka',-1],[9580,'grudva',[.1,.3,.5,.7,.9],15,'prah'],
       [9780,'uljez',[.25,.75],0,8]
     ]}
    ,{id:'nos-straza',ime:'Од Ваздушне капије до Стражарнице',telo:'нос и лимфни чвор',zitelj:'Обележивачи и Ипсилонке',crveni:true,novina:'virus',
     uvod:['У Стражарници Обележивачи за машинама праве Ипсилонке. Вирус кијавице је нов и на њега се још не лепе.',
       'Покупи његов комадић и заобилази га док машине не прораде!'],
     kraj:'Машине Обележивача су прорадиле: хиљаде Ипсилонки у секунди!',
     duzina:10000,
     reka:[[0,48,312],[700,50,310],[900,64,296],[1700,56,302],[2500,66,294],[3500,58,300],[4500,64,296],[5700,56,304],[6350,50,310],[6600,46,314],[8300,52,308],[9900,48,312]],
     mesta:redom('nos','linija',800,'straza3',6380),
     boje:[[0,'#c8272f'],[10000,'#b8222e']],
     znaci:[[1700,1,'Стражарница'],[4300,0,'Стражарница'],[6050,1,'Стражарница']],
     nalepnice:[[430,1,'Метлари'],[6700,0,'Обележивачи и Ипсилонке'],[8900,1,'Обележивачи и Ипсилонке']],
     put:[
       [300,'zvezda',.8],
       [560,'kapija','+2','+3'],
       [830,'uljez',[.3,.7],0,3],
       [1040,'uljez',[.06,.94],4,1],
       [1330,'komadic',.5],
       [1740,'kapija','+3','×2'],
       [2000,'uljez',.6,0,4],[2070,'uljez',.15,4,1],
       [2300,'grudva',.78,20],
       [2500,'uljez',.4,4,1],[2640,'uljez',[.2,.8],0,5],
       [2880,'zvezda',.9],
       [3050,'uljez',.3,4,1],[3260,'uljez',.72,4,1],
       [3480,'kapija','+3','+4'],
       [3960,'uljez',.5,4,1]].concat(jato(4000,4,5),[
       [4400,'kapija','+4','+3'],
       [4660,'grudva',.2,20],[4790,'grudva',.8,20]],jato(5000,4,6),[
       [5360,'zvezda',.1],
       [5580,'kapija','+5','+3'],
       [5850,'uljez',.5,2,40],[5950,'uljez',[.15,.85],0,7],
       [6260,'grudva',.75,19]],jato(6800,5,6),[
       [7220,'kapija','×2','+5'],
       [7480,'uljez',[.3,.7],2,42],
       [7700,'grudva',.18,20],[7830,'grudva',.82,20]],jato(8050,5,6),[
       [8440,'zvezda',.5],
       [8650,'kapija','+5','+4'],
       [8900,'uljez',[.2,.8],1,12]],jato(9080,4,6),[
       [9420,'grudva',.24,20]],jato(9600,3,6))
    },
    {id:'straza-slezina',ime:'Од Стражарнице до Слезине',telo:'лимфни чвор и слезина',zitelj:'Гутачи',crveni:true,novina:'gutac',
     uvod:['Слезина је мека као сунђер. Ту Гутачи склањају стара, истрошена зрнца.',
       'Покупи Гутача и он ће пливати испред тебе и гутати грудве мрвица и стара зрнца!'],
     kraj:'Гутачи су склонили стара зрнца. У Слезини је опет чисто!',
     duzina:10000,
     reka:[[0,48,312],[700,50,310],[900,64,296],[1700,56,302],[2500,66,294],[3500,58,300],[4500,62,298],[5700,56,304],[6300,50,310],[6600,46,314],[8300,52,308],[9900,48,312]],
     mesta:redom('straza3','linija',800,'slezina',6450),
     boje:[[0,'#b8222e'],[10000,'#a81d2e']],
     znaci:[[1650,0,'Слезина'],[4200,1,'Слезина'],[6100,0,'Слезина']],
     nalepnice:[[430,0,'Обележивачи и Ипсилонке'],[6750,1,'Гутачи'],[9000,0,'Гутачи']],
     put:[
       [300,'zvezda',.2],
       [560,'kapija','+2','+3'],
       [830,'uljez',[.3,.7],0,3],
       [1330,'pratilac',.5],
       [1580,'grudva',[.15,.85],15,'staro'],[1700,'grudva',.5,16,'staro'],[1820,'grudva',[.2,.8],15,'staro'],
       [2020,'kapija','+3','×2'],
       [2280,'uljez',[.2,.8],0,5],[2340,'uljez',.5,1,8],
       [2560,'grudva',.82,19],
       [2760,'pratilac',.25],
       [2960,'grudva',[.08,.36,.92],15,'staro'],[3070,'grudva',[.08,.64,.92],16],[3180,'grudva',[.1,.38,.92],15,'staro'],[3290,'grudva',[.12,.66],16],
       [3480,'zvezda',.5],
       [3700,'kapija','+4','+3'],
       [3960,'uljez',.5,2,36],[4060,'uljez',[.15,.85],0,6],
       [4330,'pratilac',.75],
       [4530,'grudva',[.08,.62,.92],16],[4640,'grudva',[.08,.36,.92],15,'staro'],[4750,'grudva',[.1,.64,.9],16],[4860,'grudva',[.34,.92],15,'staro'],
       [5040,'zvezda',.1],
       [5240,'kapija','×2','+4'],
       [5500,'uljez',[.2,.5,.8],0,7],
       [5740,'grudva',.18,16,'staro'],[5860,'grudva',.84,16,'staro'],
       [6080,'kapija','+5','+3'],
       [6310,'uljez',[.35,.65],1,11],
       [6900,'pratilac',.5],
       [7100,'grudva',[.08,.36,.92],16,'staro'],[7210,'grudva',[.08,.62,.92],16],[7320,'grudva',[.1,.92],15,'staro'],[7430,'grudva',[.08,.38,.92],16],[7540,'grudva',[.1,.66,.92],15,'staro'],
       [7760,'kapija','+5','×2'],
       [8010,'uljez',[.3,.7],2,45],
       [8230,'zvezda',.88],
       [8440,'pratilac',.25],
       [8640,'grudva',[.08,.62,.92],16],[8750,'grudva',[.08,.34,.92],15,'staro'],[8860,'grudva',[.08,.92],16],[8970,'grudva',[.08,.66,.92],15,'staro'],[9080,'grudva',[.1,.38,.92],16],
       [9290,'kapija','+4','+5'],
       [9540,'uljez',[.1,.37,.63,.9],0,9]
     ]},
    {id:'slezina-mlin',ime:'Од Слезине до Млина',telo:'слезина и желудац',zitelj:'Грелин',crveni:true,novina:'grelin',
     uvod:['У Млину живи Грелин, гласник глади. Пред оброк га има скоро двапут више.',
       'Узми Грелиново звонце и следећа капија даје двапут више помагача!'],
     kraj:'Доручак, ручак и вечера! Млин меље, а Грелин може да се одмори.',
     duzina:10000,
     reka:[[0,48,312],[700,50,310],[900,64,296],[1700,56,302],[2500,66,294],[3500,58,300],[4500,64,296],[5700,56,304],[6350,50,310],[6600,46,314],[8300,52,308],[9900,48,312]],
     mesta:redom('slezina','linija',800,'mlin',6480),
     boje:[[0,'#a81d2e'],[10000,'#b3202d']],
     znaci:[[1650,1,'Млин'],[4250,0,'Млин'],[6100,1,'Млин']],
     nalepnice:[[430,1,'Гутачи'],[6800,0,'Грелин'],[9050,1,'Грелин']],
     put:[
       [300,'zvezda',.85],
       [560,'kapija','+1','+2'],
       [830,'uljez',[.3,.7],0,2],
       [1380,'grelin',.5,0],
       [1640,'uljez',.5,0,3],
       [2080,'kapija','+2','+3'],
       [2340,'uljez',[.2,.5,.8],0,4],
       [2620,'grudva',.25,20],[2760,'grudva',.75,20],
       [3020,'zvezda',.12],
       [3260,'kapija','+3','+2'],
       [3520,'uljez',.5,1,8],[3620,'uljez',[.2,.8],0,5],
       [3900,'grudva',.8,20],[4030,'grudva',.28,20],
       [4360,'grelin',.75,1],
       [4620,'uljez',[.3,.7],0,6],[4720,'uljez',.5,2,34],
       [5060,'kapija','+3','+4'],
       [5320,'uljez',[.2,.8],1,10],
       [5560,'grudva',.22,20],[5700,'grudva',.78,20],
       [5920,'zvezda',.88],
       [6180,'kapija','+3','+2'],
       [6420,'uljez',.5,2,42],
       [6980,'uljez',[.15,.5,.85],0,8],
       [7240,'grudva',[.08,.92],21],[7380,'grudva',.35,19],
       [7660,'grelin',.25,2],
       [7920,'uljez',[.3,.7],2,42],[8030,'uljez',[.1,.5,.9],0,8],
       [8380,'kapija','+5','+6'],
       [8620,'zvezda',.5],
       [8840,'uljez',[.2,.5,.8],1,12],
       [9100,'grudva',.28,20],
       [9340,'kapija','+5','+4'],
       [9600,'uljez',[.1,.37,.63,.9],0,8]
     ]},
    {id:'mlin-hole',ime:'Од Млина до Холеове радионице',telo:'желудац и почетак црева',zitelj:'Холе',crveni:true,novina:'rucica',
     uvod:['Одмах иза Млина ради Холе. Кад стигне храна, позове жуч и закочи Млин.',
       'Каша је густа. Узми Холеову ручицу и струја ће накратко успорити!'],
     kraj:'Холе је закочио Млин: каша стиже полако, мало по мало.',
     duzina:8950,
     reka:[[0,48,312],[700,50,310],[900,60,300],[1700,54,306],[2500,60,300],[3500,54,306],[4500,58,302],[5400,52,308],[5650,46,314],[7400,50,310],[8850,48,312]],
     mesta:redom('mlin','linija',800,'hole',5520),
     boje:[[0,'#b3202d'],[8950,'#ad1f2e']],
     znaci:[[1900,0,'Холеова радионица'],[3700,1,'Холеова радионица'],[5250,0,'Холеова радионица']],
     nalepnice:[[430,0,'Грелин'],[5800,1,'Холе'],[7900,0,'Холе']],
     put:[
       [300,'zvezda',.85],
       [560,'kapija','+2','+3'],
       [830,'uljez',[.3,.7],0,3],
       [1330,'rucica',.5]].concat(kasa(1530,[.5,.42,.34]),[
       [1930,'kapija','+3','×2'],
       [2180,'uljez',[.2,.5,.8],0,4],
       [2420,'zvezda',.12],
       [2640,'rucica',.55]],kasa(2840,[.6,.48,.36,.3]),[
       [3300,'kapija','+4','+3'],
       [3550,'uljez',.5,2,36],[3650,'uljez',[.15,.85],0,6],
       [3930,'rucica',.35]],kasa(4130,[.32,.42,.55,.66,.6]),[
       [4680,'kapija','×2','+4'],
       [4930,'uljez',[.25,.75],1,10],
       [5170,'zvezda',.9],
       [5380,'uljez',.5,2,40],
       [6000,'kapija','+5','+3'],
       [6230,'rucica',.5]],kasa(6430,[.5,.6,.7,.6,.46]),[
       [6980,'kapija','+5','×2'],
       [7220,'uljez',[.1,.37,.63,.9],0,8],
       [7460,'rucica',.3]],kasa(7660,[.3,.4,.54,.68,.58,.44]),[
       [8270,'zvezda',.5],
       [8460,'kapija','+4','+5'],
       [8680,'uljez',[.3,.7],0,7]])
    },
    {id:'hole-donji',ime:'Од Холеове радионице до Доњег града',telo:'почетак црева и црева',zitelj:'Радници на зиду',crveni:true,novina:'lanci',
     uvod:['У Доњем граду Радници на зиду расклапају дугачке ланце из хране у шарене перле.',
       'Ланац има број. Ако је дружина бар толика, расклопиће се: покупи перле!'],
     kraj:'Ланци су расклопљени, а шарене перле су кроз ресице ушле у крв!',
     duzina:10000,
     reka:[[0,48,312],[700,50,310],[900,62,298],[1700,54,306],[2500,62,298],[3500,56,304],[4500,60,300],[5400,54,306],[5650,46,314],[7600,50,310],[9900,48,312]],
     mesta:redom('hole','linija',800,'donji',5520),
     boje:[[0,'#ad1f2e'],[10000,'#a81d2e']],
     znaci:[[1750,1,'Доњи град'],[3700,0,'Доњи град'],[5250,1,'Доњи град']],
     nalepnice:[[430,1,'Холе'],[5800,0,'Радници на зиду'],[8300,1,'Радници на зиду']],
     put:[
       [300,'zvezda',.5],
       [560,'kapija','+1','+3'],
       [830,'uljez',[.3,.7],0,2],
       [1420,'lanac',2,1],
       [1780,'kapija','+3','+1'],
       [2030,'uljez',[.2,.5,.8],0,4],
       [2280,'grudva',.25,19],[2400,'zvezda',.88],
       [2680,'lanac',8,0],
       [3040,'kapija','+2','+4'],
       [3300,'uljez',.5,1,9],[3390,'uljez',[.2,.8],0,5],
       [3630,'grudva',.75,20],
       [3930,'lanac',12,1],
       [4300,'kapija','+4','+2'],
       [4560,'uljez',.5,2,40],[4660,'uljez',[.15,.85],0,7],
       [4900,'grudva',.22,20],[5030,'zvezda',.12],
       [5320,'lanac',15,0],
       [5960,'kapija','+3','+5'],
       [6210,'uljez',[.2,.5,.8],0,8],
       [6450,'grudva',.24,20],[6580,'grudva',.76,20],
       [6880,'lanac',18,1],
       [7240,'kapija','×2','+5'],
       [7490,'uljez',[.3,.7],2,44],[7600,'uljez',[.1,.5,.9],0,8],
       [7850,'grudva',[.1,.9],21],[7980,'zvezda',.5],
       [8200,'kapija','+5','+4'],
       [8560,'lanac',21,0],
       [8880,'uljez',[.15,.5,.85],1,12],
       [9130,'grudva',.3,19],
       [9360,'kapija','+4','+5'],
       [9620,'uljez',[.1,.37,.63,.9],0,8]
     ]}
    ,{id:'donji-magacini',ime:'Од Доњег града до Магацина',telo:'црева и масно ткиво',zitelj:'Чувар залиха Лептин',crveni:true,novina:'bure',
     uvod:['У Магацинима тело чува гориво за касније, а Чувар залиха Лептин јавља Станици да су залихе у реду.',
       'Узми буре са залихом: кад у нешто удариш, потроши се буре, а срце остане!'],
     kraj:'Залихе су у реду, јавља Лептин Станици!',
     duzina:10000,
     reka:[[0,46,314],[1700,50,310],[2050,46,314],[3300,50,310],[3680,50,310],[3950,72,288],[4050,72,288],[4130,50,310],[4650,50,310],[4900,62,298],[6300,54,306],[6700,46,314],[8300,52,308],[9900,48,312]],
     mesta:redom('donji','radionica',2000,'pumpa',3650,'linija',4750,'magacini',6550),
     boje:[[0,'#a81d2e'],[3600,'#b3202d'],[5200,'#c0242e'],[10000,'#b8222e']],
     bubanj:4000,
     znaci:[[1650,1,'Велика радионица'],[3250,0,'Велика пумпа'],[6200,1,'Магацини']],
     nalepnice:[[700,0,'Радници на зиду'],[2300,1,'Чувар оставе'],[4000,1,'Велика пумпа'],[6900,0,'Чувар залиха Лептин'],[9000,1,'Чувар залиха Лептин']],
     put:[
       [300,'zvezda',.2],
       [560,'kapija','+2','+3'],
       [830,'uljez',[.3,.7],0,3],
       [1360,'bure',.5],
       [1620,'grudva',.3,20],[1740,'grudva',.7,20],
       [1950,'kapija','+3','×2'],
       [2420,'uljez',[.2,.5,.8],0,4],
       [2680,'grudva',[.15,.6],20],[2800,'grudva',[.4,.88],20],
       [3000,'zvezda',.5],
       [3230,'kapija','+4','+3'],
       [3480,'bure',.25],
       [4120,'uljez',.5,2,36],[4260,'grudva',[.1,.9],19],[4400,'grudva',.5,18],
       [4640,'kapija','×2','+4'],
       [5150,'uljez',[.2,.5,.8],1,9],
       [5400,'grudva',.16,19],[5530,'grudva',.86,19],
       [5760,'kapija','+5','+3'],
       [5990,'bure',.75],[6120,'zvezda',.12],
       [6330,'uljez',[.15,.4,.65,.9],0,7],
       [6960,'grudva',[.12,.88],19],[7090,'grudva',.5,18],[7220,'grudva',[.08,.92],19],
       [7440,'kapija','+5','×2'],
       [7700,'uljez',[.3,.7],2,45],[7810,'uljez',[.1,.5,.9],0,8],
       [8060,'bure',.5],
       [8250,'grudva',[.1,.42,.9],20],[8380,'grudva',[.1,.62,.9],20],[8510,'zvezda',.88],
       [8720,'uljez',[.2,.5,.8],1,12],
       [8980,'kapija','+4','+5'],
       [9230,'grudva',[.2,.8],19],[9360,'grudva',[.08,.92],20],
       [9620,'uljez',[.1,.37,.63,.9],0,9]
     ]},
    {id:'magacini-radionica',ime:'Од Магацина до Велике радионице',telo:'масно ткиво и јетра',zitelj:'Достављачица Глукагон',crveni:true,novina:'secer',
     uvod:['Кад шећер у крви падне, Достављачица Глукагон носи цедуљу у Велику радионицу.',
       'Шећер пада и дружина баца спорије. Узми цедуљу: Чувар оставе отвори оставу!'],
     kraj:'Чувар оставе је отворио оставу: шећера опет има за цео град!',
     duzina:10000,
     reka:[[0,48,312],[700,50,310],[900,64,296],[1700,56,302],[2600,64,296],[3150,56,304],[3400,50,310],[3700,72,288],[3800,72,288],[3880,50,310],[4500,50,310],[4750,62,298],[6200,54,306],[6550,46,314],[8300,50,310],[9900,48,312]],
     mesta:redom('magacini','linija',800,'pumpa',3380,'linija',4600,'radionica',6400),
     boje:[[0,'#b8222e'],[3400,'#b3202d'],[5000,'#c0242e'],[10000,'#b3202d']],
     bubanj:3750,
     znaci:[[1700,0,'Велика радионица'],[3000,1,'Велика пумпа'],[6050,0,'Велика радионица']],
     nalepnice:[[430,1,'Чувар залиха Лептин'],[3750,1,'Велика пумпа'],[6750,1,'Достављачица Глукагон'],[8900,0,'Чувар оставе']],
     put:[
       [300,'zvezda',.8],
       [560,'kapija','+2','+3'],
       [830,'uljez',[.3,.7],0,3],
       [1420,'cedulja',.5],
       [1700,'uljez',.5,0,4],
       [1950,'kapija','+3','×2'],
       [2210,'uljez',[.2,.5,.8],0,5],
       [2470,'grudva',.25,20],[2610,'grudva',.78,20],
       [2840,'uljez',.5,1,8],
       [3040,'cedulja',.25],
       [3280,'kapija','+4','+3'],
       [3760,'uljez',[.3,.7],0,6],[3880,'zvezda',.5],
       [4090,'uljez',.5,2,36],
       [4350,'kapija','×2','+4'],
       [4590,'cedulja',.75],
       [4960,'uljez',[.15,.5,.85],0,8],[5060,'uljez',[.3,.7],1,10],
       [5320,'grudva',.2,20],[5450,'grudva',.88,20],
       [5680,'kapija','+5','+3'],
       [5930,'zvezda',.1],
       [6120,'cedulja',.5],
       [6340,'uljez',.5,2,44],
       [6860,'uljez',[.2,.8],2,32],[6970,'uljez',[.1,.5,.9],0,8],
       [7220,'grudva',.16,20],
       [7440,'kapija','+5','×2'],
       [7680,'cedulja',.3],
       [7900,'uljez',[.1,.3,.5,.7,.9],0,9],[8020,'uljez',[.3,.7],2,45],
       [8270,'zvezda',.86],[8420,'grudva',.24,20],[8550,'grudva',.76,20],
       [8780,'kapija','+4','+5'],
       [9020,'cedulja',.6],
       [9260,'uljez',[.15,.5,.85],1,12],[9400,'uljez',.5,2,50],
       [9650,'uljez',[.25,.75],0,8]
     ]},
    {id:'radionica-skele',ime:'Од Велике радионице до Скела',telo:'јетра и кости',zitelj:'Ига',crveni:true,novina:'kost',
     uvod:['Игу прави Велика радионица, по налогу Сомата. Она носи грађу на крајеве костију, где дете расте.',
       'Скупљај пакете: од сваког кост порасте за један подеок!'],
     kraj:'Градитељи су дозидали нове слојеве: кост је порасла!',
     duzina:10000,
     reka:[[0,48,312],[700,50,310],[900,64,296],[1700,56,302],[2600,64,296],[3150,56,304],[3400,50,310],[3700,72,288],[3800,72,288],[3880,50,310],[4500,50,310],[4750,62,298],[6200,54,306],[6550,48,312],[8300,52,308],[9900,48,312]],
     mesta:redom('radionica','linija',800,'pumpa',3380,'linija',4600,'skele',6400),
     boje:[[0,'#b3202d'],[4600,'#c0242e'],[10000,'#c8272f']],
     bubanj:3750,
     znaci:[[1700,0,'Скеле'],[3000,1,'Велика пумпа'],[6050,0,'Скеле']],
     nalepnice:[[430,0,'Достављачица Глукагон'],[3750,1,'Велика пумпа'],[6750,0,'Ига'],[8900,0,'Градитељи']],
     put:[
       [300,'zvezda',.15],
       [560,'kapija','+2','+3'],
       [830,'uljez',[.3,.7],0,3],
       [1360,'paket',.5],[1440,'paket',.64],[1520,'paket',.72],
       [1800,'kapija','+3','×2'],
       [2060,'uljez',[.2,.5,.8],0,4],
       [2320,'grudva',.3,20],[2460,'grudva',.74,20],
       [2680,'paket',.75],[2760,'paket',.88],
       [3000,'zvezda',.12],
       [3220,'kapija','+4','+3'],
       [3480,'uljez',.5,1,9],[3580,'uljez',[.2,.8],0,5],
       [3830,'grudva',.7,20],[4080,'paket',.25],[4160,'paket',.12],
       [4400,'kapija','×2','+4'],
       [4660,'uljez',.5,2,38],[4760,'uljez',[.15,.85],0,7],
       [5030,'grudva',.24,20],[5170,'grudva',.7,20],
       [5400,'paket',.9],[5480,'paket',.8],
       [5710,'kapija','+5','+3'],
       [5960,'uljez',[.2,.5,.8],1,10],
       [6220,'zvezda',.5],
       [6900,'grudva',[.1,.9],21],
       [7130,'kapija','+5','×2'],
       [7390,'uljez',[.3,.7],2,45],[7500,'uljez',[.1,.5,.9],0,8],
       [7770,'grudva',.3,20],[7900,'grudva',.7,20],
       [8120,'paket',.14],[8200,'paket',.28],[8280,'paket',.44],
       [8540,'kapija','+4','+5'],
       [8800,'uljez',[.15,.5,.85],1,12],
       [9060,'grudva',.24,20],[9200,'zvezda',.88],
       [9430,'uljez',[.1,.37,.63,.9],0,9],
       [9680,'grudva',.2,19]
     ]},
    {id:'skele-zid',ime:'Од Скела до Градског зида',telo:'кости и кожа',zitelj:'Извиђачи',crveni:true,novina:'upadi',
     uvod:['Градски зид чува Телоград од свега што је напољу, а на њему седе Извиђачи.',
       'Кад Извиђач дигне све руке, са те стране упада уљез. Пређи на другу страну!'],
     kraj:'Извиђачи су све видели на време!',
     duzina:10000,
     reka:[[0,48,312],[700,50,310],[900,62,298],[1700,56,304],[2600,62,298],[3150,56,304],[3400,50,310],[3700,72,288],[3800,72,288],[3880,50,310],[4500,50,310],[4750,60,300],[6200,54,306],[6550,50,310],[8300,54,306],[9900,50,310]],
     mesta:redom('skele','linija',800,'pumpa',3380,'linija',4600,'zid',6400),
     boje:[[0,'#c8272f'],[3400,'#b3202d'],[5000,'#c0242e'],[10000,'#b8222e']],
     bubanj:3750,
     znaci:[[1650,1,'Градски зид'],[3000,1,'Велика пумпа'],[6050,0,'Градски зид']],
     nalepnice:[[430,1,'Ига'],[3750,1,'Велика пумпа'],[9300,0,'Извиђачи']],
     put:[
       [300,'zvezda',.85],
       [560,'kapija','+2','+3'],
       [830,'uljez',[.3,.7],0,3],
       [1420,'upad',0,370],
       [1840,'kapija','+3','×2'],
       [2250,'upad',1,370],
       [2620,'uljez',[.2,.5,.8],0,5],
       [2850,'zvezda',.15],
       [3080,'kapija','+4','+3'],
       [3330,'uljez',.5,1,9],
       [3620,'grudva',.75,20],
       [3900,'upad',0],
       [4250,'kapija','×2','+4'],
       [4500,'uljez',.5,2,38],[4600,'uljez',[.15,.85],0,7],
       [4960,'upad',1],
       [5250,'grudva',.75,20],[5370,'zvezda',.9],
       [5590,'kapija','+5','+3'],
       [5850,'uljez',[.2,.5,.8],0,8],
       [6100,'grudva',.25,20],
       [6850,'upad',1],
       [7130,'kapija','+5','×2'],
       [7420,'upad',0],
       [7700,'uljez',[.3,.7],2,45],[7800,'uljez',.5,0,8],
       [8130,'upad',0],
       [8400,'kapija','+4','+5'],
       [8680,'upad',1],
       [8920,'zvezda',.5],[9080,'grudva',[.1,.9],20],
       [9360,'upad',0],
       [9660,'uljez',[.1,.37,.63,.9],0,8]
     ]},
    {id:'zid-kule',ime:'Од Градског зида до Надбубрежних кула',telo:'кожа и надбубрежне жлезде',zitelj:'Капетан Кортизол',crveni:true,novina:'budjenje',
     uvod:['Свиће. Капетан Кортизол ујутру буди град и подиже шећер у крви.',
       'Поспана зрнца плутају преко пута. Не заобилази их: додирни их и пробуди нове помагаче!'],
     kraj:'Цео град је будан: добро јутро, Телограде!',
     duzina:10000,
     reka:[[0,50,310],[700,52,308],[900,64,296],[1700,56,302],[2600,66,294],[3600,56,304],[4700,64,296],[5900,54,306],[6300,46,314],[8300,52,308],[9900,48,312]],
     mesta:redom('zid','linija',800,'kule',6150),
     boje:[[0,'#8a1c38'],[4000,'#a81d2e'],[8000,'#c8272f'],[10000,'#c8272f']],
     znaci:[[1650,0,'Надбубрежне куле'],[3700,1,'Надбубрежне куле'],[5800,0,'Надбубрежне куле']],
     nalepnice:[[430,0,'Извиђачи'],[2400,1,'Капетан Кортизол'],[6500,1,'Капетан Кортизол'],[8700,0,'Капетан Кортизол']],
     put:[
       [300,'zvezda',.5],
       [620,'uljez',[.3,.7],0,1],
       [1360,'pospan',.5],[1460,'pospan',.36],[1560,'pospan',.3],[1660,'pospan',.36],
       [1920,'uljez',[.25,.75],0,3],
       [2160,'pospan',[.2,.5,.8]],
       [2380,'grudva',.5,19],
       [2560,'pospan',.8],[2650,'pospan',.68],[2740,'pospan',.54],
       [2980,'zvezda',.12],
       [3180,'uljez',.5,1,9],[3280,'uljez',[.2,.8],0,5],
       [3540,'pospan',[.2,.5,.8]],
       [3740,'grudva',.25,20],[3860,'grudva',.75,20],
       [4060,'pospan',.5],[4150,'pospan',.36],[4240,'pospan',.24],
       [4500,'kapija','+3','+4'],
       [4760,'uljez',.5,2,40],[4860,'uljez',[.15,.85],0,7],
       [5120,'pospan',.2],[5210,'pospan',.32],[5300,'pospan',.46],[5390,'pospan',.6],
       [5620,'grudva',.24,20],[5760,'zvezda',.88],
       [5980,'uljez',[.2,.5,.8],1,10],
       [6600,'pospan',[.2,.5,.8]],
       [6800,'grudva',[.08,.92],20],
       [7000,'pospan',.76],[7090,'pospan',.62],[7180,'pospan',.48],
       [7420,'uljez',[.3,.7],2,42],[7530,'uljez',[.1,.5,.9],0,8],
       [7800,'pospan',[.25,.75]],
       [8000,'grudva',.5,20],
       [8200,'pospan',.3],[8290,'pospan',.2],[8380,'pospan',.3],
       [8620,'kapija','+5','+4'],
       [8880,'uljez',[.15,.5,.85],1,12],
       [9120,'zvezda',.5],
       [9300,'pospan',[.2,.5,.8]],
       [9560,'uljez',[.1,.37,.63,.9],0,8]
     ]}
    ,{id:'kule-kicma',ime:'Од Надбубрежних кула до Кичме',telo:'надбубрежне жлезде и кичма',zitelj:'Норадреналин',crveni:true,novina:'zica',
     uvod:['Низ Кичму иде Узбунска пруга. На њеним жицама највише ради Норадреналин, Адреналинова сестра.',
       'Ухвати се за почетак жице: зрнце пројури и ништа му не може!'],
     kraj:'Узбуна је стигла низ Кичму, брже од сваког писма!',
     duzina:12000,
     reka:[[0,46,314],[700,50,310],[900,62,298],[2300,54,306],[3300,58,302],[4400,50,310],[5500,58,302],[6700,50,310],[7600,56,304],[8700,48,312],[10000,54,306],[11900,48,312]],
     mesta:redom('kule','uzbuna',800,'kicma',8720),
     boje:[[0,'#c8272f'],[12000,'#bd2430']],
     znaci:[[2300,0,'Кичма'],[5150,1,'Кичма'],[8400,0,'Кичма']],
     nalepnice:[[430,1,'Капетан Кортизол'],[4600,1,'Норадреналин'],[9250,0,'Норадреналин']],
     put:[
       [300,'zvezda',.5],
       [560,'kapija','+2','+3'],
       [830,'uljez',[.3,.7],0,3],
       Z28[0],
       [1590,'grudva',.12,19],[1760,'grudva',.86,19],[1930,'grudva',.7,19],
       [2420,'kapija','+3','×2'],
       [2680,'uljez',[.2,.5,.8],0,4],
       [2930,'grudva',.26,20],[3070,'grudva',.76,20],
       Z28[1],naZici(Z28[1],.5),
       [3560,'grudva',.86,19],[3700,'uljez',.78,0,7],[3850,'grudva',.1,19],[4030,'grudva',.35,19],
       [4460,'kapija','+4','+3'],
       [4720,'uljez',.5,1,9],[4820,'uljez',[.2,.8],0,6],
       [5090,'grudva',.22,20],[5230,'grudva',.78,20],
       Z28[2],
       [5760,'grudva',.2,19],[5900,'uljez',.25,2,38],[6080,'grudva',.86,19],[6260,'grudva',.75,19],
       [6720,'kapija','×2','+4'],
       [6960,'zvezda',.88],
       [7200,'uljez',.5,2,42],[7310,'uljez',[.15,.85],0,8],
       Z28[3],
       [7860,'grudva',.8,19],[8000,'uljez',[.65,.9],0,8],[8180,'grudva',.88,19],[8360,'grudva',.12,19],
       [9100,'kapija','+5','+3'],
       [9360,'uljez',[.3,.7],2,42],[9470,'uljez',.5,0,8],
       [9740,'grudva',[.1,.9],20],
       Z28[4],naZici(Z28[4],.62),
       [10170,'grudva',.2,19],[10320,'uljez',.15,2,46],[10500,'grudva',.88,19],[10690,'grudva',.14,19],
       [11180,'kapija','+4','×2'],
       [11440,'uljez',[.15,.5,.85],1,12],
       [11700,'uljez',[.1,.37,.63,.9],0,9]
     ]},
    {id:'kicma-donji',ime:'Од Кичме до Доњег града',telo:'кичма и црева',zitelj:'Серотонин',crveni:true,novina:'strpljenje',
     uvod:['Серотонин помаже да се сачека. Скоро сав се прави у Доњем граду.',
       'Мехур поред зрнца расте: +1, +2, +3… Што га касније додирнеш, више помагача даје!'],
     kraj:'Ко је умео да сачека, стигао је са највећом дружином!',
     duzina:10000,
     reka:[[0,46,314],[700,48,312],[900,54,306],[3150,52,308],[3400,48,312],[3700,60,300],[3800,60,300],[3900,48,312],[4500,48,312],[4750,54,306],[6200,50,310],[6500,46,314],[8300,50,310],[9900,46,314]],
     mesta:redom('kicma','linija',800,'pumpa',3440,'linija',4640,'donji',6480),
     boje:[[0,'#bd2430'],[3400,'#b3202d'],[5000,'#c0242e'],[10000,'#a81d2e']],
     bubanj:3800,
     znaci:[[2050,0,'Доњи град'],[3150,1,'Велика пумпа'],[6200,0,'Доњи град']],
     nalepnice:[[430,0,'Норадреналин'],[3800,1,'Велика пумпа'],[6800,1,'Серотонин'],[9300,0,'Становници Доњег града']],
     put:[
       [300,'zvezda',.85],
       [560,'kapija','+2','+3'],
       [830,'uljez',[.3,.7],0,3],
       [1250,'strpljenje',4],
       [1580,'grudva',.5,16],[1780,'uljez',.5,0,4],
       [2060,'kapija','+3','×2'],
       [2320,'uljez',[.2,.5,.8],0,5],
       [2560,'strpljenje',5],
       [2850,'grudva',[.07,.93],19],[3060,'uljez',.5,0,6],[3240,'grudva',.5,16],
       [3500,'zvezda',.5],
       [3720,'kapija','+4','+3'],
       [3980,'strpljenje',5],
       [4230,'uljez',.5,2,34],[4430,'grudva',[.07,.93],19],[4640,'grudva',.5,18],
       [4860,'kapija','×2','+4'],
       [5120,'uljez',[.2,.5,.8],1,9],
       [5360,'strpljenje',6],
       [5640,'uljez',[.32,.68],0,6],[5950,'grudva',[.07,.93],19],[6130,'uljez',.5,0,9],
       [6360,'zvezda',.12],
       [6660,'uljez',[.2,.8],0,8],
       [6900,'strpljenje',6],
       [7130,'grudva',.5,16],[7310,'grudva',[.07,.93],19],[7490,'uljez',.5,2,42],[7680,'grudva',.5,18],
       [7920,'kapija','+5','×2'],
       [8170,'uljez',[.15,.5,.85],1,10],
       [8400,'strpljenje',6],
       [8620,'grudva',[.07,.93],19],[8760,'zvezda',.5],[8920,'uljez',.5,0,10],[9100,'grudva',.5,18],
       [9390,'kapija','+4','+5'],
       [9640,'uljez',[.1,.37,.63,.9],0,9]
     ]},
    {id:'donji-stanica',ime:'Од Доњег града до Главне станице',telo:'црева и хипоталамус',zitelj:'Сити гласници',crveni:true,novina:'dosta',
     uvod:['Кад храна стигне до њих, Сити гласници крену ка Станици да јаве да је доста.',
       'Залогаји дају помагаче док не стигне коверта ДОСТА. После тога их заобилази!'],
     kraj:'Станица је примила сва три гласника: доста је!',
     duzina:10000,
     reka:[[0,46,314],[1600,50,310],[1950,46,314],[3250,50,310],[3600,50,310],[3900,72,288],[4000,72,288],[4080,50,310],[4600,50,310],[4850,60,300],[6200,54,306],[6550,48,312],[8300,54,306],[9900,48,312]],
     mesta:redom('donji','radionica',1900,'pumpa',3580,'linija',4700,'stanica',6600),
     boje:[[0,'#a81d2e'],[3600,'#b3202d'],[5200,'#c0242e'],[10000,'#c0242e']],
     bubanj:3950,
     znaci:[[1600,1,'Велика радионица'],[3250,0,'Велика пумпа'],[6250,1,'Главна станица']],
     nalepnice:[[430,1,'Серотонин'],[2350,0,'Чувар оставе'],[3950,1,'Велика пумпа'],[7050,0,'Сити гласници'],[9100,1,'Мајстор Такт']],
     put:[
       [300,'zvezda',.2],
       [560,'kapija','+2','+3'],
       [830,'uljez',[.3,.7],0,3],
       [1230,'zalogaj',.5],[1310,'zalogaj',.38],[1390,'zalogaj',.3],
       [1650,'kapija','+3','×2'],
       [2130,'uljez',[.2,.5,.8],0,4],
       [2400,'zalogaj',.8],[2480,'zalogaj',.7],[2560,'zalogaj',.56],
       [2780,'grudva',.28,20],[2910,'grudva',.76,20],
       [3070,'zvezda',.5],
       [3280,'kapija','+4','+3'],
       [3530,'uljez',.5,1,8],[3630,'uljez',[.2,.8],0,5],
       [3940,'zalogaj',.2],[4020,'zalogaj',.32],[4100,'zalogaj',.46],
       [4330,'uljez',.5,2,36],
       [4580,'kapija','×2','+4'],
       [4830,'grudva',.5,18],[5020,'zalogaj',.86],[5100,'zalogaj',.74],[5180,'zalogaj',.6],
       [5400,'grudva',.22,20],[5520,'grudva',.8,20],
       [5680,'zalogaj',.32],[5760,'zalogaj',.44],
       [5960,'kapija','+5','+3'],
       [6250,'zalogaj',[.15,.85]],[6400,'zvezda',.86],[6480,'zalogaj',.4],
       [6980,'zalogaj',[.1,.45]],[7070,'zalogaj',[.2,.55]],
       [7300,'uljez',[.2,.8],0,8],
       [7540,'kapija','+5','×2'],
       [7790,'zalogaj',[.2,.8]],[7790,'grudva',.5,17],[7940,'zalogaj',.5],
       [8080,'zvezda',.12],
       [8330,'uljez',[.3,.7],2,44],[8440,'uljez',.5,0,8],
       [8700,'grudva',.5,18],[8850,'zalogaj',.36],
       [9070,'kapija','+4','+5'],
       [9320,'zalogaj',[.1,.9]],[9440,'zalogaj',.56],
       [9680,'uljez',[.1,.37,.63,.9],0,8]
     ]},
    {id:'stanica-posta2',ime:'Од Главне станице до Главне поште, удвоје',telo:'хипоталамус и хипофиза',zitelj:'Окситоцин',crveni:true,novina:'zagrljaj',
     uvod:['Окситоцин је гласник повезивања. Прави се на Станици, а пушта је Пошта.',
       'Друго зрнце плови као твоје огледало. Кад конац засија, сретните се на средини: загрљај враћа срце!'],
     kraj:'Окситоцин је стигла у град: свима је топло и споља и изнутра!',
     duzina:10000,
     reka:[[0,48,312],[800,46,314],[1000,52,308],[2100,48,312],[3000,54,306],[4000,48,312],[5000,54,306],[5700,48,312],[6050,44,316],[8000,50,310],[9900,48,312]],
     mesta:redom('stanica','linija',900,'posta',5880),
     boje:[[0,'#c0242e'],[10000,'#b8222e']],
     znaci:[[1700,0,'Главна пошта'],[4250,1,'Главна пошта'],[5650,0,'Главна пошта']],
     nalepnice:[[430,1,'Сити гласници'],[2500,1,'Окситоцин'],[6450,0,'Окситоцин'],[8450,1,'Рампаџија']],
     put:[
       [300,'zvezda',.85],
       [560,'kapija','+2','+3'],
       [830,'uljez',[.3,.7],0,3],
       [1420,'srdasce',.2],[1490,'srdasce',.25],[1560,'srdasce',.2],
       [1740,'kapija','+3','×2'],
       [1980,'uljez',[.2,.5,.8],0,4],
       [2240,'grudva',.84,20],[2320,'srdasce',.84],[2390,'srdasce',.74],[2470,'grudva',.7,20],
       [2680,'grudva',.5,18],[2820,'grudva',.12,20],[2900,'zvezda',.16],[2980,'grudva',.28,20],
       [3240,'kapija','+4','+3'],
       [3500,'uljez',.5,1,9],[3600,'uljez',[.2,.8],0,5],
       [3860,'grudva',.9,20],[3940,'srdasce',.86],[4010,'srdasce',.78],[4090,'grudva',.7,20],
       [4380,'uljez',.5,2,38],
       [4640,'kapija','×2','+4'],
       [4900,'uljez',[.15,.85],0,7],[5010,'grudva',.55,18],
       [5170,'grudva',.1,20],[5250,'srdasce',.15],[5320,'srdasce',.26],[5400,'grudva',.32,20],
       [5660,'kapija','+5','+3'],
       [6340,'uljez',[.2,.5,.8],1,10],
       [6620,'grudva',.92,20],[6690,'grudva',.68,19],[6770,'zvezda',.86],[6850,'grudva',.76,19],
       [7080,'srdasce',.25],[7150,'srdasce',.18],[7220,'srdasce',.25],[7300,'grudva',.55,18],
       [7440,'kapija','+5','×2'],
       [7700,'uljez',[.3,.7],2,44],[7810,'uljez',.5,0,8],
       [8060,'grudva',.12,20],[8140,'srdasce',.17],[8210,'srdasce',.28],[8290,'grudva',.34,20],
       [8530,'kapija','+4','+5'],
       [8790,'uljez',[.15,.5,.85],1,12],
       [9020,'zvezda',.5],[9080,'grudva',.4,18],
       [9200,'grudva',.88,20],[9280,'srdasce',.84],[9350,'srdasce',.74],
       [9640,'uljez',[.1,.37,.63,.9],0,9]
     ]},
    {id:'posta-pumpa',ime:'Од Главне поште до Велике пумпе',telo:'хипофиза и срце',zitelj:'Велика пумпа',crveni:true,novina:'takt',takt:.86,
     uvod:['Круг се затвара: Црвена линија обиђе цело тело за око један минут и врати се у Велику пумпу.',
       'Бубањ даје такт: на сваки откуцај струја повуче јаче, а дружина баци све одједном!'],
     kraj:'Обишли смо цео Телоград! Велика пумпа већ шаље зрнца у Мехове, на нови круг.',
     duzina:10000,
     reka:[[0,48,312],[700,50,310],[900,62,298],[1800,54,306],[2700,62,298],[3700,54,306],[4600,60,300],[5700,52,308],[6100,48,312],[7200,56,304],[8300,52,308],[9900,50,310]],
     mesta:redom('posta','linija',800,'pumpa',6060),
     boje:[[0,'#b8222e'],[5800,'#b3202d'],[10000,'#a81d2e']],
     bubanj:6950,
     znaci:[[1700,1,'Велика пумпа'],[3700,0,'Велика пумпа'],[5750,1,'Велика пумпа']],
     nalepnice:[[430,0,'Окситоцин'],[6950,1,'Велика пумпа']],
     put:[
       [300,'zvezda',.5],
       [560,'kapija','+2','+3'],
       [830,'uljez',[.3,.7],0,4],
       [1270,'uljez',.5,1,8],
       [1520,'grudva',.26,20],[1660,'grudva',.76,20],
       [1880,'kapija','+3','×2'],
       [2140,'uljez',[.2,.5,.8],0,5],[2250,'uljez',[.35,.65],0,5],
       [2500,'zvezda',.12],
       [2720,'grudva',[.12,.88],20],[2860,'grudva',.5,18],
       [3080,'kapija','+4','+3'],
       [3340,'uljez',.5,2,36],
       [3580,'uljez',[.15,.85],1,9],
       [3850,'grudva',.24,20],[3990,'grudva',.76,20],
       [4210,'kapija','×2','+4'],
       [4480,'uljez',[.1,.37,.63,.9],0,7],
       [4750,'grudva',.18,20],[4880,'grudva',.82,20],
       [5120,'uljez',.5,2,46],
       [5380,'kapija','+5','+3'],
       [5640,'uljez',[.2,.5,.8],1,11],
       [5880,'zvezda',.88],
       [6560,'grudva',[.1,.9],20],
       [6780,'kapija','+5','×2'],
       [7050,'uljez',[.3,.7],2,46],[7160,'uljez',[.1,.5,.9],0,9],
       [7440,'grudva',.22,20],[7580,'grudva',.78,20],
       [7820,'uljez',[.15,.5,.85],1,13],
       [8080,'kapija','+4','+5'],
       [8340,'uljez',.5,2,60],
       [8620,'grudva',[.08,.92],19],
       [8860,'zvezda',.5],
       [9120,'uljez',[.1,.3,.5,.7,.9],0,10],
       [9400,'kapija','×2','+5'],
       [9660,'uljez',[.3,.7],0,12]
     ]}
  ];
  NIVOI.forEach(function(d){d.put=siri(d.put);});

  // Цела мапа са путем кроз свих 32 нивоа, за таблу на самом крају. Тачке су средине слика места, у мерама велике мапе (1792 × 2400).
  var PUT=[[855,1100],[1112,1082],[196,1100],[364,1728],[761,1690],[1345,1560],[946,1332],[1044,2205],[1408,1315],[902,546],[840,722],[1116,886],[1500,967],[1368,254],[490,575],[575,836],[881,896],[224,605],[391,1030],[311,1296],
    [1015,1586],[1590,1762],[1044,2205],[176,1471],[1408,1315],[1546,2043],[1630,490],[761,1690],[560,1351],[1044,2205],[575,836],[881,896],[855,1100]];
  function mapa(){
    var d='M'+PUT[0].join(' '),i,a,b,c,e; // глатка крива кроз све тачке
    for(i=0;i<PUT.length-1;i++){a=PUT[i?i-1:0];b=PUT[i];c=PUT[i+1];e=PUT[i+2]||c;
      d+='C'+[b[0]+(c[0]-a[0])/7,b[1]+(c[1]-a[1])/7,c[0]-(e[0]-b[0])/7,c[1]-(e[1]-b[1])/7,c[0],c[1]].map(Math.round).join(' ');}
    return '<div class="nl-mapa" role="img" aria-label="Мапа Телограда са целим путем"><img src="../../assets/img/telograd/mapa-s.webp" alt="" width="720" height="964">'+
      '<svg viewBox="0 0 1792 2400" aria-hidden="true"><path class="sjaj" pathLength="1" d="'+d+'"/><path pathLength="1" d="'+d+'"/>'+
      PUT.map(function(t){return '<circle cx="'+t[0]+'" cy="'+t[1]+'" r="27"/>';}).join('')+
      (Igre.mirno?'':'<g class="zrnce"><ellipse rx="62" ry="44"/><ellipse class="udub" rx="32" ry="19"/><animateMotion dur="16s" fill="freeze" path="'+d+'"/></g>')+'</svg></div>'; // зрнце још једном обиђе цео пут
  }
  return {nivoi:NIVOI,izgled:IZGLED,ukrasi:UKRASI,uputi:UPUTI,vrste:VRSTE,novine:NOVINE,grudve:GRUDVE,mapa:mapa,virus:function(g,o,r,t,u){virus(g,o,r,t,u);}};
};

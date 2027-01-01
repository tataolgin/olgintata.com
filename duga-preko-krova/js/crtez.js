// „Дуга преко крова”: цртање. Све се црта у јединицама света; платно је пре позива већ увећано.
// m је колико је ноћ (0 дан, 1 ноћ) и глатко се мења при замени лика, па се и боје мешају.
(function (root) {
  'use strict';
  var T = 24, PI = Math.PI;
  function zaobljen(g, x, y, w, h, r) {
    g.beginPath(); g.moveTo(x + r, y); g.lineTo(x + w - r, y); g.quadraticCurveTo(x + w, y, x + w, y + r); g.lineTo(x + w, y + h - r); g.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    g.lineTo(x + r, y + h); g.quadraticCurveTo(x, y + h, x, y + h - r); g.lineTo(x, y + r); g.quadraticCurveTo(x, y, x + r, y); g.closePath();
  }
  // круг и елипса не смеју да добију полупречник мањи од нуле: arc за то баца грешку и зауставио би цртеж
  function krug2(g, x, y, r) { g.beginPath(); g.arc(x, y, r > 0 ? r : 0, 0, 7); }
  function elipsa(g, x, y, a, b, u) { g.beginPath(); g.ellipse(x, y, a > 0 ? a : 0, b > 0 ? b : 0, u || 0, 0, 7); }
  function zvezda(g, x, y, r, u) { // звезда са четири крака, као на Плавкином џепу
    g.beginPath();
    for (var i = 0; i < 8; i++) { var a = u + i * PI / 4, d = i % 2 ? r * .42 : r; g[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * d, y + Math.sin(a) * d); }
    g.closePath();
  }
  function sjaj(g, x, y, r, boja, a) { if (a <= 0) return; g.fillStyle = 'rgba(' + boja + ',' + (a * .16).toFixed(3) + ')'; krug2(g, x, y, r); g.fill(); g.fillStyle = 'rgba(' + boja + ',' + (a * .3).toFixed(3) + ')'; krug2(g, x, y, r * .55); g.fill(); }

  // Главе су исечене из цртежа ликова из књига (исте сличице као у „Уз мердевине”): спреда, ударен и отпозади.
  var GLAVE = { plavka: { w: 169, h: 130, bx: 85.5, by: 95.5, iza: true }, mracko: { w: 115, h: 110, bx: 57, by: 108.5 } }, GLAVA_K = .2, BRADA = -20;
  if (typeof Image !== 'undefined') Object.keys(GLAVE).forEach(function (k) { var G = GLAVE[k]; G.s = new Image(); G.s.onload = function () { G.ok = true; if (Crtez.kadStigne) Crtez.kadStigne(); }; G.s.src = 'slike/glava-' + k + '.webp'; });
  // Лик: (x,y) је место где стоје стопала. Одећа је као у књигама. Преузето из „Уз мердевине”.
  function crtajLika(g,ko,x,y,o){
    var plavka=ko==='plavka',s=o.smer||1,poza=o.poza,a=Math.sin((o.hod||0)*Math.PI*2);
    var kosa=plavka?'#2f55ad':'#1b1b26',kosaTamna=plavka?'#1b3276':'#000',koza=plavka?'#fcc89c':'#f1dacd',ivica='#2a2238';
    var majica=plavka?'#5b8cc9':'#2a2730',rukav=majica;
    var G=GLAVE[ko],slicica=G&&G.ok;
    if(!slicica){koza='#f9d6b0';}
    var nl=0,nd=0,dl=0,dd=0,ruL=[-6.6,-11.5],ruD=[6.6,-11.5],ledja=o.ledja===undefined?poza==='penje':o.ledja; // ledja: лик се види отпозади
    if(poza==='hoda'){nl=a*3.4;nd=-a*3.4;ruL=[-6.6-a*2.6,-11.8];ruD=[6.6+a*2.6,-11.8];}
    else if(poza==='skok'){nl=-2.2;nd=2.2;dl=dd=-2.2;ruL=[-9.5,-24.5];ruD=[9.5,-24.5];}
    else if(poza==='penje'){dl=a>0?-2.6:0;dd=a>0?0:-2.6;ruL=[-7,a>0?-27:-22];ruD=[7,a>0?-22:-27];}
    else if(poza==='slavi'){ruL=[-10,-26-Math.abs(a)*2];ruD=[10,-26-Math.abs(a)*2];}
    else if(poza==='osam'){ruL=[-9.5,-15];ruD=[9.5,-15];nl=-2;nd=2;}
    else if(poza==='nosi'){ruL=[-9.6,-27];ruD=[9.6,-27];}                              // придржава оно што носи на глави
    else if(poza==='mase'){ruD=[10.4,-26.5-a*2.2];}                                    // маше једном руком
    else if(poza==='grli'){if(s>0){ruD=[12,-17];ruL=[2,-14.5];}else{ruL=[-12,-17];ruD=[-2,-14.5];}} // загрљај: руке ка ономе ко је са те стране
    g.save();g.translate(x,y);
    if(o.nagib){g.translate(0,-17);g.rotate(o.nagib);g.translate(0,17);}
    g.lineJoin=g.lineCap='round';
    function crta(x0,y0,x1,y1){g.beginPath();g.moveTo(x0,y0);g.lineTo(x1,y1);g.stroke();}
    function glava(koja,doBrade){ // сличица главе; doBrade: само део изнад браде, да коса која пада низ леђа остане иза тела
      g.save();
      if(doBrade){g.beginPath();g.rect(-30,-70,60,70+BRADA+.15);g.clip();}
      if(s<0&&koja<2)g.scale(-1,1);
      g.drawImage(G.s,koja*G.w,0,G.w,G.h,-G.bx*GLAVA_K,BRADA-G.by*GLAVA_K,G.w*GLAVA_K,G.h*GLAVA_K);
      g.restore();
    }
    if(slicica){if(G.iza&&!ledja)glava(poza==='osam'?1:0,false);}
    else{
      // коса иза главе (цртеж, док се сличица не учита)
      if(plavka){
        g.fillStyle=kosa;g.strokeStyle=kosaTamna;g.lineWidth=1.1;
        g.beginPath();g.moveTo(-9.6,-30);g.bezierCurveTo(-11.5,-40.5,11.5,-40.5,9.6,-30);g.bezierCurveTo(11.4,-24,11,-19,9.2,-15.6);g.lineTo(5.4,-17);g.lineTo(-5.4,-17);g.lineTo(-9.2,-15.6);g.bezierCurveTo(-11,-19,-11.4,-24,-9.6,-30);g.closePath();g.fill();g.stroke();
      }
    }
    // ноге и боса стопала
    [[-2.7,nl,dl],[2.7,nd,dd]].forEach(function(n){
      var x1=n[0]+n[1],y1=-2.2+n[2];
      g.strokeStyle=ivica;g.lineWidth=4.2;crta(n[0],-9,x1,y1);
      g.strokeStyle=koza;g.lineWidth=2.8;crta(n[0],-9,x1,y1);
      if(plavka){g.strokeStyle='#fdfdf8';g.lineWidth=2.9;g.lineCap='butt';crta(n[0],-9,n[0]+n[1]*.58,-9+(y1+9)*.58);g.lineCap='round';} // беле хеланке до испод колена
      g.fillStyle=koza;g.strokeStyle=ivica;g.lineWidth=.8;g.beginPath();g.ellipse(x1+(ledja?0:s*.8),-1.3+n[2],2.6,1.5,0,0,7);g.fill();g.stroke();
    });
    // труп
    if(plavka){ // туника на пруге, шира при дну
      var tunika=function(){g.beginPath();g.moveTo(-4.4,-20.8);g.lineTo(4.4,-20.8);g.quadraticCurveTo(5.9,-20.6,6,-18.6);g.lineTo(7.2,-8.8);g.quadraticCurveTo(7.3,-7.2,5.8,-7.2);g.lineTo(-5.8,-7.2);g.quadraticCurveTo(-7.3,-7.2,-7.2,-8.8);g.lineTo(-6,-18.6);g.quadraticCurveTo(-5.9,-20.6,-4.4,-20.8);g.closePath();};
      g.fillStyle=majica;g.strokeStyle=ivica;g.lineWidth=1.05;tunika();g.fill();g.stroke();
      g.save();tunika();g.clip();
      g.strokeStyle='#d3e5f8';g.lineWidth=.9;[-18.4,-16,-13.6,-11.2,-8.8].forEach(function(yy){crta(-8,yy,8,yy);});
      g.restore();
      if(!ledja){
        g.fillStyle='#4a78b6';g.strokeStyle='#2c4a80';g.lineWidth=.5;zaobljen(g,.7,-17.6,3.8,3.9,.8);g.fill();g.stroke(); // џеп са звездом: увек на Плавкиној левој страни, као на цртежу, у ком год смеру да иде
        g.fillStyle='#ffcc33';g.strokeStyle='#b97f00';g.lineWidth=.4;zvezda(g,2.6,-15.6,1.6,0);g.fill();g.stroke();
        g.fillStyle='#fff';g.strokeStyle=ivica;g.lineWidth=.7;[-1,1].forEach(function(q){g.beginPath();g.ellipse(q*2,-19.9,2.2,1.5,q*.35,0,7);g.fill();g.stroke();}); // бела крагна
      }
    }else{ // црна мајица са звездицама и тамноплави шортс
      g.fillStyle='#3c4664';g.strokeStyle=ivica;g.lineWidth=1.05;zaobljen(g,-5.7,-11.6,11.4,5.6,1.8);g.fill();g.stroke();
      g.lineWidth=.8;crta(0,-8.2,0,-6.2);
      g.fillStyle=majica;g.lineWidth=1.05;zaobljen(g,-5.6,-20.6,11.2,10.8,3.6);g.fill();g.stroke();
      if(!ledja){g.fillStyle='#fff';[[-2.4,-15.6,1.5],[2.6,-12.6,1.2],[2.2,-17.4,.9]].forEach(function(z){zvezda(g,z[0],z[1],z[2],0);g.fill();});}
    }
    // глава
    if(slicica)glava(ledja?2:poza==='osam'?1:0,!ledja&&G.iza);
    else{
      g.fillStyle=ledja?kosa:koza;g.strokeStyle=ledja?kosaTamna:ivica;g.lineWidth=1.3;g.beginPath();g.ellipse(0,-28.6,8.5,8,0,0,7);g.fill();g.stroke();
      if(!ledja){
        g.fillStyle='rgba(240,120,110,.5)';krug2(g,-5.2+s*.7,-25.9,1.8);g.fill();krug2(g,5.2+s*.7,-25.9,1.8);g.fill();
        if(poza==='osam'){g.strokeStyle=ivica;g.lineWidth=1;[-3.2,3.2].forEach(function(ex){g.beginPath();g.moveTo(ex-1.3,-29.6);g.lineTo(ex+1.3,-27.2);g.moveTo(ex+1.3,-29.6);g.lineTo(ex-1.3,-27.2);g.stroke();});
          g.beginPath();g.ellipse(0,-23.8,1.5,1.1,0,0,7);g.stroke();}
        else{g.fillStyle=plavka?'#1d3c86':'#1b1b26';krug2(g,-3.2+s*1.1,-28.2,1.25);g.fill();krug2(g,3.2+s*1.1,-28.2,1.25);g.fill();
          g.strokeStyle='#8a3b32';g.lineWidth=1;g.beginPath();g.arc(s*1.1,-25.4,2.3,.25*Math.PI,.75*Math.PI);g.stroke();}
      }
      // коса на челу
      g.fillStyle=kosa;g.strokeStyle=kosaTamna;g.lineWidth=1;
      if(plavka){
        if(ledja){g.beginPath();g.moveTo(-8.6,-29);g.bezierCurveTo(-10,-21,-9.6,-18,-8.4,-15.6);g.lineTo(8.4,-15.6);g.bezierCurveTo(9.6,-18,10,-21,8.6,-29);g.closePath();g.fill();
          g.strokeStyle=kosaTamna;g.lineWidth=.9;g.beginPath();g.moveTo(-3,-33);g.quadraticCurveTo(-4,-24,-3.4,-16.5);g.moveTo(3,-33);g.quadraticCurveTo(4,-24,3.4,-16.5);g.stroke();}
        else{g.beginPath();g.moveTo(-8.9,-27.6);g.bezierCurveTo(-10.6,-39,10.6,-39,8.9,-27.6);g.quadraticCurveTo(8.2,-31.6,5.4,-32.8);g.quadraticCurveTo(2.2,-30.2,-.6,-32.6);g.quadraticCurveTo(-3.6,-30,-6,-32.4);g.quadraticCurveTo(-8.2,-31.2,-8.9,-27.6);g.closePath();g.fill();g.stroke();}
      }else{
        g.beginPath();g.moveTo(-8.9,-27.8);g.lineTo(-10.2,-33);g.lineTo(-7.4,-34.6);g.lineTo(-7.2,-38.2);g.lineTo(-3.6,-36.8);g.lineTo(-1.2,-40);g.lineTo(1.6,-37.2);g.lineTo(5.2,-39);g.lineTo(6.4,-35.4);g.lineTo(9.8,-34);g.lineTo(8.9,-27.8);
        if(ledja){g.bezierCurveTo(9,-21.5,4,-20.4,0,-20.4);g.bezierCurveTo(-4,-20.4,-9,-21.5,-8.9,-27.8);}
        else{g.quadraticCurveTo(7,-31.4,4,-31.6);g.quadraticCurveTo(1,-29.6,-2,-31.8);g.quadraticCurveTo(-6,-31,-8.9,-27.8);}
        g.closePath();g.fill();g.stroke();
        if(ledja){g.fillStyle=koza;g.strokeStyle=ivica;g.lineWidth=.9;krug2(g,-8.6,-26.6,1.6);g.fill();g.stroke();krug2(g,8.6,-26.6,1.6);g.fill();g.stroke();}
      }
    }
    // руке: кратак рукав, па гола рука. Цртају се последње, да се виде и кад су подигнуте поред главе.
    [[ruL,-5],[ruD,5]].forEach(function(q){
      var r=q[0],sx=q[1],mx=sx+(r[0]-sx)*.4,my=-18.3+(r[1]+18.3)*.4;
      g.strokeStyle=ivica;g.lineWidth=3.7;crta(sx,-18.3,r[0],r[1]);
      g.strokeStyle=koza;g.lineWidth=2.5;crta(sx,-18.3,r[0],r[1]);
      g.strokeStyle=rukav;g.lineWidth=2.7;crta(sx,-18.3,mx,my);
      if(plavka){g.strokeStyle='#fdfdf8';g.lineCap='butt';crta(sx+(r[0]-sx)*.36,-18.3+(r[1]+18.3)*.36,sx+(r[0]-sx)*.5,-18.3+(r[1]+18.3)*.5);g.lineCap='round';} // бела манжетна
      g.fillStyle=koza;g.strokeStyle=ivica;g.lineWidth=.8;krug2(g,r[0],r[1],1.8);g.fill();g.stroke();
    });
    g.restore();
  }

  // ---------- боје: дан и ноћ ----------
  var DAN = { nebo1: [124, 196, 245], nebo2: [222, 243, 255], brdo1: [176, 224, 176], brdo2: [134, 204, 134], trava: [98, 182, 74], travaT: [62, 140, 56], zemlja: [178, 122, 72], zemljaT: [148, 98, 56],
    voda: [96, 184, 234], voda2: [200, 236, 252], stablo: [128, 86, 52], krosnja: [84, 170, 84], krosnja2: [116, 194, 100], oblak: [255, 255, 255], list: [70, 160, 70], drvo: [202, 152, 96], drvoT: [120, 80, 46], linija: [75, 46, 43] };
  var NOC = { nebo1: [14, 18, 54], nebo2: [46, 52, 114], brdo1: [34, 44, 94], brdo2: [26, 36, 78], trava: [40, 98, 96], travaT: [24, 66, 72], zemlja: [70, 60, 98], zemljaT: [52, 44, 78],
    voda: [28, 42, 102], voda2: [86, 106, 176], stablo: [54, 44, 74], krosnja: [30, 72, 84], krosnja2: [42, 88, 96], oblak: [62, 68, 124], list: [34, 86, 88], drvo: [98, 80, 96], drvoT: [50, 40, 62], linija: [20, 16, 40] };
  // трећи свет: дан је предвечерје, сунце је ниско, а небо златно и наранџасто
  var VECE = { nebo1: [112, 132, 214], nebo2: [255, 196, 128], brdo1: [232, 168, 138], brdo2: [196, 142, 112], trava: [120, 172, 70], travaT: [80, 130, 52], zemlja: [186, 120, 74], zemljaT: [150, 94, 56],
    voda: [132, 166, 226], voda2: [255, 218, 176], stablo: [124, 80, 50], krosnja: [96, 152, 70], krosnja2: [150, 178, 84], oblak: [255, 216, 190], list: [74, 150, 64], drvo: [206, 150, 96], drvoT: [120, 78, 46], linija: [75, 46, 43] };
  // четврти свет: јесен, небо је бледо, а трава и крошње жуте и наранџасте
  var JESEN = { nebo1: [120, 176, 222], nebo2: [250, 234, 204], brdo1: [226, 210, 154], brdo2: [192, 180, 116], trava: [178, 172, 74], travaT: [130, 118, 48], zemlja: [170, 114, 72], zemljaT: [138, 90, 56],
    voda: [98, 162, 202], voda2: [212, 234, 240], stablo: [118, 80, 52], krosnja: [220, 122, 50], krosnja2: [242, 178, 66], oblak: [255, 255, 255], list: [148, 152, 62], drvo: [204, 152, 96], drvoT: [118, 78, 46], linija: [75, 46, 43], bor: [82, 134, 88], bor2: [108, 156, 96] };
  // пети свет: крај зиме. Небо је бледо, трава сува, брда под снегом. Снег на тлу се црта само тамо где у игри нешто значи (g.sneg).
  var ZIMA = { nebo1: [134, 184, 226], nebo2: [244, 238, 240], brdo1: [234, 241, 250], brdo2: [204, 220, 236], trava: [156, 164, 108], travaT: [112, 116, 74], zemlja: [150, 116, 92], zemljaT: [122, 92, 74],
    voda: [70, 132, 178], voda2: [204, 230, 244], stablo: [112, 84, 68], krosnja: [186, 176, 120], krosnja2: [214, 206, 150], oblak: [255, 255, 255], list: [104, 160, 82], drvo: [196, 150, 100], drvoT: [112, 78, 52], linija: [75, 46, 43], bor: [62, 116, 94], bor2: [84, 138, 108], sneg: [252, 254, 255], snegT: [196, 214, 234] };
  // шести свет: дан је рано јутро над крововима. trava је цреп, zemlja је зид, а dalje су куће у позадини.
  var ZORA = { nebo1: [138, 160, 226], nebo2: [255, 212, 190], brdo1: [206, 184, 214], brdo2: [178, 156, 196], trava: [208, 98, 74], travaT: [158, 64, 52], zemlja: [240, 218, 184], zemljaT: [214, 188, 152],
    voda: [122, 164, 218], voda2: [255, 222, 208], stablo: [118, 80, 60], krosnja: [110, 156, 96], krosnja2: [140, 180, 110], oblak: [255, 236, 230], list: [84, 150, 80], drvo: [206, 154, 104], drvoT: [120, 78, 50], linija: [75, 46, 43], dalje: [198, 170, 196], daljeT: [168, 136, 170] };
  // седми свет: цветна башта у пролеће, све је светлије и зеленије
  var BASTA = { nebo1: [112, 196, 240], nebo2: [234, 248, 222], brdo1: [198, 232, 158], brdo2: [150, 210, 118], trava: [112, 198, 72], travaT: [70, 152, 54], zemlja: [160, 108, 68], zemljaT: [128, 84, 52],
    voda: [96, 190, 232], voda2: [206, 240, 250], stablo: [130, 88, 54], krosnja: [88, 178, 84], krosnja2: [136, 206, 96], oblak: [255, 255, 255], list: [66, 164, 70], drvo: [204, 154, 98], drvoT: [120, 80, 46], linija: [75, 46, 43] };
  // соба у осмом свету: под и намештај су дрво
  var SOBA = { nebo1: [250, 236, 212], nebo2: [240, 216, 184], brdo1: [236, 214, 184], brdo2: [226, 200, 166], trava: [226, 170, 110], travaT: [170, 116, 70], zemlja: [196, 140, 88], zemljaT: [172, 118, 72],
    voda: [96, 184, 234], voda2: [200, 236, 252], stablo: [128, 86, 52], krosnja: [84, 170, 84], krosnja2: [116, 194, 100], oblak: [255, 255, 255], list: [70, 160, 70], drvo: [222, 176, 120], drvoT: [150, 104, 62], linija: [75, 46, 43] };
  var NOC6 = { trava: [126, 62, 92], travaT: [84, 40, 72], zemlja: [78, 70, 122], zemljaT: [60, 54, 100] };
  NOC.dalje = [40, 40, 92]; NOC.daljeT = [28, 28, 70]; DAN.dalje = VECE.dalje = JESEN.dalje = ZIMA.dalje = BASTA.dalje = SOBA.dalje = ZORA.dalje; DAN.daljeT = VECE.daljeT = JESEN.daljeT = ZIMA.daljeT = BASTA.daljeT = SOBA.daljeT = ZORA.daljeT; ZORA.sneg = ZIMA.sneg; ZORA.snegT = ZIMA.snegT; ZORA.bor = ZORA.krosnja; ZORA.bor2 = ZORA.krosnja2;
  DAN.sneg = VECE.sneg = JESEN.sneg = BASTA.sneg = ZIMA.sneg; DAN.snegT = VECE.snegT = JESEN.snegT = BASTA.snegT = ZIMA.snegT; BASTA.bor = BASTA.krosnja; BASTA.bor2 = BASTA.krosnja2; SOBA.sneg = ZIMA.sneg; SOBA.snegT = ZIMA.snegT; SOBA.bor = SOBA.krosnja; SOBA.bor2 = SOBA.krosnja2; NOC.sneg = [176, 190, 236]; NOC.snegT = [122, 138, 196];
  DAN.bor = DAN.krosnja; DAN.bor2 = DAN.krosnja2; VECE.bor = VECE.krosnja; VECE.bor2 = VECE.krosnja2; NOC.bor = NOC.krosnja; NOC.bor2 = NOC.krosnja2;
  var P = {}, Pm = -1, Pv = false, Ps = 0;
  function paleta(m, svet) {
    svet = svet >= 2 && svet <= 6 || svet === 8 ? svet : 0; if (m === Pm && svet === Ps) return P; Pm = m; Ps = svet; Pv = svet === 2;
    var D = svet === 2 ? VECE : svet === 3 ? JESEN : svet === 4 ? ZIMA : svet === 5 ? ZORA : svet === 6 ? BASTA : svet === 8 ? SOBA : DAN;
    for (var k in DAN) { var a = D[k], b = svet === 5 && NOC6[k] || NOC[k]; P[k] = 'rgb(' + Math.round(a[0] + (b[0] - a[0]) * m) + ',' + Math.round(a[1] + (b[1] - a[1]) * m) + ',' + Math.round(a[2] + (b[2] - a[2]) * m) + ')'; }
    return P;
  }
  function slucaj(i) { var x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }

  function pozadina(g, N, kam, m, t) {
    var w = kam.w, h = kam.h, i, x, gr = g.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, P.nebo1); gr.addColorStop(1, P.nebo2); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    if (m > 0.02) { // звезде и месец
      for (i = 0; i < 46; i++) { var zx = (slucaj(i) * (w + 80) - kam.x * .04) % (w + 80); if (zx < 0) zx += w + 80; var tr = .55 + .45 * Math.sin(t * 2 + i * 1.7);
        g.fillStyle = 'rgba(255,255,240,' + (m * tr * (.5 + .5 * slucaj(i + 99))).toFixed(3) + ')'; krug2(g, zx - 40, slucaj(i + 50) * h * .62, .6 + slucaj(i + 7) * .9); g.fill(); }
      var my = 44 + (1 - m) * 90; sjaj(g, w * .78, my, 30, '255,250,220', m); g.fillStyle = 'rgba(255,250,226,' + m.toFixed(3) + ')'; krug2(g, w * .78, my, 13); g.fill();
      g.fillStyle = P.nebo1; krug2(g, w * .78 + 6, my - 3, 11); g.fill();
    }
    if (m < 0.98) { // сунце; пред вече је ниско, веће и наранџасто
      var sy = Pv ? h * .5 + m * 60 : 40 + m * 110, a = 1 - m, sb = Pv ? '255,156,72' : '255,214,84'; sjaj(g, w * .2, sy, Pv ? 62 : 44, Pv ? '255,190,120' : '255,236,150', a * 1.4);
      g.fillStyle = 'rgba(' + sb + ',' + a.toFixed(3) + ')'; krug2(g, w * .2, sy, Pv ? 21 : 17); g.fill();
      g.strokeStyle = 'rgba(' + sb + ',' + (a * (Pv ? 0 : .8)).toFixed(3) + ')'; g.lineWidth = 2.4; g.lineCap = 'round';
      for (i = 0; i < 10; i++) { var u = i * PI / 5 + t * .12; g.beginPath(); g.moveTo(w * .2 + Math.cos(u) * 21, sy + Math.sin(u) * 21); g.lineTo(w * .2 + Math.cos(u) * 27, sy + Math.sin(u) * 27); g.stroke(); }
    }
    g.fillStyle = P.oblak; // облаци
    for (i = 0; i < 5; i++) { x = ((i * 190 + 60 - kam.x * .12 + t * 3) % (w + 200)); if (x < 0) x += w + 200; x -= 100; var y = 34 + (i * 37) % 70;
      g.globalAlpha = .85 - m * .45; elipsa(g, x, y, 30, 10); g.fill(); elipsa(g, x + 20, y - 7, 20, 10); g.fill(); elipsa(g, x - 18, y - 4, 16, 8); g.fill(); }
    g.globalAlpha = 1;
    [[.22, P.brdo1, h * .62, 26, .013, .031], [.42, P.brdo2, h * .74, 18, .019, .043]].forEach(function (b) { // брда
      g.fillStyle = b[1]; g.beginPath(); g.moveTo(0, h);
      for (x = 0; x <= w + 12; x += 12) { var X = x + kam.x * b[0]; g.lineTo(x, b[2] - kam.y * b[0] * .5 + Math.sin(X * b[4]) * b[3] + Math.sin(X * b[5] + 2) * b[3] * .5); }
      g.lineTo(w + 12, h); g.closePath(); g.fill();
    });
  }

  function teren(g, N, kam) {
    var c0 = Math.max(0, Math.floor(kam.x / T) - 1), c1 = Math.min(N.w - 1, Math.floor((kam.x + kam.w) / T) + 1), c, r, q;
    for (c = c0; c <= c1; c++) {
      r = 0;
      while (r < N.h) {
        if (!N.polja[r * N.w + c]) { r++; continue; }
        q = r; while (q < N.h && N.polja[q * N.w + c]) q++;
        g.fillStyle = P.zemlja; g.fillRect(c * T - .3, r * T, T + .6, (q - r) * T + (q === N.h ? 80 : 0));
        g.fillStyle = P.zemljaT;
        for (var k = r; k < q; k++) { var z = slucaj(c * 13 + k * 7); if (z < .4) { elipsa(g, c * T + 5 + z * 30, k * T + 8 + slucaj(c + k * 3) * 10, 2.6, 1.8); g.fill(); } }
        if (r > 0 && N.polja[(r - 1) * N.w + c] === 0 || r === 0) {
          g.fillStyle = P.trava; g.fillRect(c * T - .3, r * T - 2, T + .6, 8);
          g.fillStyle = P.travaT; g.fillRect(c * T - .3, r * T + 5, T + .6, 1.6);
          g.fillStyle = P.trava; if (!N.opis.soba) for (var i = 0; i < 3; i++) { var tx = c * T + 3 + i * 8 + slucaj(c * 3 + i) * 3; g.beginPath(); g.moveTo(tx - 2, r * T - 1); g.lineTo(tx, r * T - 5 - slucaj(c + i) * 3); g.lineTo(tx + 2, r * T - 1); g.fill(); }
        }
        r = q;
      }
    }
  }
  function voda(g, N, kam, m, t) {
    N.voda.forEach(function (v) {
      var y0 = v.y === undefined ? N.dnoY - 20 : v.y;
      if (v.x1 < kam.x - 10 || v.x0 > kam.x + kam.w + 10) return;
      g.fillStyle = P.voda; g.fillRect(v.x0, y0, v.x1 - v.x0, v.h || 150);
      g.strokeStyle = P.voda2; g.lineWidth = 1.6; g.beginPath();
      for (var x = v.x0; x <= v.x1; x += 4) { var y = y0 + Math.sin(x * .09 + t * 2.2) * 1.4; if (x === v.x0) g.moveTo(x, y); else g.lineTo(x, y); }
      g.stroke();
      g.globalAlpha = .5; for (x = v.x0 + 14; x < v.x1 - 10; x += 34) { g.beginPath(); g.moveTo(x, y0 + 10 + (x % 3) * 4); g.lineTo(x + 10, y0 + 10 + (x % 3) * 4); g.stroke(); } g.globalAlpha = 1;
    });
  }

  function drvo(g, d, m) {
    var v = d.v === 2 ? 1.25 : 1;
    g.fillStyle = P.stablo; g.fillRect(d.x - 3.5 * v, d.y - 34 * v, 7 * v, 34 * v);
    g.fillStyle = P.krosnja; krug2(g, d.x, d.y - 50 * v, 21 * v); g.fill(); krug2(g, d.x - 15 * v, d.y - 38 * v, 14 * v); g.fill(); krug2(g, d.x + 15 * v, d.y - 39 * v, 15 * v); g.fill();
    g.fillStyle = P.krosnja2; krug2(g, d.x - 5 * v, d.y - 56 * v, 10 * v); g.fill(); krug2(g, d.x + 11 * v, d.y - 45 * v, 7 * v); g.fill();
    if (d.voce) { // воћка: јабука, крушка или шљива
      g.fillStyle = VOCE[d.voce] || VOCE.jabuka; g.globalAlpha = 1 - m * .4;
      [[-14, -40], [-3, -53], [9, -45], [16, -33], [-9, -29], [3, -37], [-19, -50]].forEach(function (k, i) { if (d.voce === 'kruska') elipsa(g, d.x + k[0] * v, d.y + k[1] * v, 2.2 * v, 3 * v); else krug2(g, d.x + k[0] * v, d.y + k[1] * v, (d.voce === 'sljiva' ? 2.1 : 2.7) * v); g.fill(); });
      g.globalAlpha = 1;
    }
  }
  var VOCE = { jabuka: '#e5364c', kruska: '#f2cf3a', sljiva: '#5566c8' };
  function trska(g, d) {
    g.lineCap = 'round';
    [[-5, 26, -3], [1, 35, 1], [7, 22, 3]].forEach(function (k) {
      g.strokeStyle = P.list; g.lineWidth = 1.6; g.beginPath(); g.moveTo(d.x + k[0], d.y); g.quadraticCurveTo(d.x + k[0] + k[2], d.y - k[1] * .6, d.x + k[0] + k[2], d.y - k[1]); g.stroke();
      g.fillStyle = P.drvoT; zaobljen(g, d.x + k[0] + k[2] - 1.9, d.y - k[1] - 3, 3.8, 9.5, 1.9); g.fill(); });
  }
  // велика врба на другој обали језера
  function vrba(g, d, t) {
    var x = d.x, y = d.y, i;
    g.fillStyle = P.stablo; g.beginPath(); g.moveTo(x - 10, y); g.quadraticCurveTo(x - 5, y - 40, x - 7, y - 80); g.lineTo(x + 7, y - 80); g.quadraticCurveTo(x + 5, y - 40, x + 11, y); g.closePath(); g.fill();
    g.fillStyle = P.krosnja; krug2(g, x, y - 96, 36); g.fill(); krug2(g, x - 30, y - 82, 23); g.fill(); krug2(g, x + 30, y - 82, 23); g.fill();
    g.fillStyle = P.krosnja2; krug2(g, x - 8, y - 106, 15); g.fill();
    g.lineCap = 'round'; g.lineWidth = 2.6;
    for (i = -6; i <= 6; i++) { var hx = x + i * 8.5, nj = Math.sin(t * 1.2 + i * .9) * 3.5; g.strokeStyle = i % 2 ? P.krosnja2 : P.krosnja;
      g.beginPath(); g.moveTo(hx, y - 78 + Math.abs(i) * 2.5); g.quadraticCurveTo(hx + nj * .4, y - 54, hx + nj, y - 22 - (i % 2 ? 9 : 0) - Math.abs(i) * 2.2); g.stroke(); }
  }
  // жбун рибизле: ноћу издалека личи на медведа, а кад му се приђе види се да је и даље само жбун
  function zbun(g, d, m, blizu) {
    g.fillStyle = P.krosnja; krug2(g, d.x - 11, d.y - 10, 12); g.fill(); krug2(g, d.x + 11, d.y - 10, 12); g.fill(); krug2(g, d.x, d.y - 18, 15); g.fill();
    var a = m * (1 - blizu);
    if (a > .02) { g.globalAlpha = a; g.fillStyle = P.krosnja; krug2(g, d.x - 9, d.y - 33, 5.5); g.fill(); krug2(g, d.x + 9, d.y - 33, 5.5); g.fill();
      g.fillStyle = '#fff6c8'; krug2(g, d.x - 5, d.y - 22, 1.5); g.fill(); krug2(g, d.x + 5, d.y - 22, 1.5); g.fill(); g.globalAlpha = 1; }
    g.fillStyle = m > .5 ? '#7c3a5c' : '#d8324a'; [[-12, -12], [-4, -22], [6, -9], [13, -15], [1, -15], [-8, -5]].forEach(function (b) { krug2(g, d.x + b[0], d.y + b[1], 1.7); g.fill(); });
  }
  var CVET = ['#ff7fa8', '#ffd23e', '#b98cff'];
  function cvet(g, d, m) {
    if (d.boja === 3) { visibabaCvet(g, d.x, d.y, 17, d.x, m); return; }
    g.strokeStyle = P.list; g.lineWidth = 1.6; g.beginPath(); g.moveTo(d.x, d.y); g.lineTo(d.x, d.y - 15); g.stroke();
    g.fillStyle = P.list; elipsa(g, d.x + 3.5, d.y - 6, 3.6, 1.6, -.5); g.fill();
    g.globalAlpha = 1 - m * .45; g.fillStyle = CVET[d.boja % 3];
    for (var i = 0; i < 5; i++) { krug2(g, d.x + Math.cos(i * 1.257) * 3.4, d.y - 17 + Math.sin(i * 1.257) * 3.4, 2.5); g.fill(); }
    g.fillStyle = '#fff3b0'; krug2(g, d.x, d.y - 17, 1.9); g.fill(); g.globalAlpha = 1;
  }
  // кућа-лампа породице Зракић
  function kuca(g, d, m) {
    var x = d.x, y = d.y;
    g.fillStyle = m > .5 ? '#6d5a7c' : '#f6e3bd'; g.strokeStyle = P.linija; g.lineWidth = 1.6; zaobljen(g, x - 26, y - 44, 52, 44, 4); g.fill(); g.stroke();
    g.fillStyle = m > .5 ? '#8c3f55' : '#e5364c'; g.beginPath(); g.moveTo(x - 36, y - 42); g.quadraticCurveTo(x - 22, y - 82, x, y - 86); g.quadraticCurveTo(x + 22, y - 82, x + 36, y - 42); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = P.drvoT; zaobljen(g, x - 4, y - 94, 8, 9, 2); g.fill(); g.stroke();
    sjaj(g, x + 10, y - 26, 26, '255,226,130', .5 + m * .9);
    g.fillStyle = '#ffe58a'; zaobljen(g, x + 2, y - 34, 16, 16, 3); g.fill(); g.stroke(); g.beginPath(); g.moveTo(x + 10, y - 34); g.lineTo(x + 10, y - 18); g.moveTo(x + 2, y - 26); g.lineTo(x + 18, y - 26); g.stroke();
    g.fillStyle = P.drvoT; zaobljen(g, x - 20, y - 26, 13, 26, 3); g.fill(); g.stroke();
  }
  function zrak(g, p, m, t, podOblakom) {
    var a = 1 - m, u = p.komad ? 0 : 2;
    if (podOblakom) { // под облаком зрака нема; остаје блед траг да се зна где ће бити кад облак прође
      if (a > .05) { g.globalAlpha = a * .5; g.strokeStyle = '#fff3b0'; g.lineWidth = 1.6; g.lineCap = 'round'; g.setLineDash([4, 5]);
        g.beginPath(); g.moveTo(p.x0 + 2, p.y0 + 2); g.lineTo(p.x1 - 2, p.y1 + 2); g.stroke(); g.setLineDash([]); g.globalAlpha = 1; }
      a = 0;
    }
    if (m > .3) { // ноћу остаје блед траг зрака, да се зна где ће мост бити кад сване
      g.globalAlpha = (m - .3) / .7 * .34; g.strokeStyle = '#cfd6ff'; g.lineWidth = 1.6; g.lineCap = 'round'; g.setLineDash([5, 6]);
      g.beginPath(); g.moveTo(p.x0 + 2, p.y0 + 2); g.lineTo(p.x1 - 2, p.y1 + 2); g.stroke(); g.setLineDash([]); g.globalAlpha = 1;
    }
    if (a < .02) return;
    g.globalAlpha = a; g.fillStyle = 'rgba(255,228,130,.2)';
    g.beginPath(); g.moveTo(p.x0, p.y0); g.lineTo(p.x1, p.y1); g.lineTo(p.x1 + 70, p.y1 - 330); g.lineTo(p.x0 + 70, p.y0 - 330); g.closePath(); g.fill();
    g.lineCap = p.komad ? 'butt' : 'round'; g.strokeStyle = 'rgba(255,214,84,.95)'; g.lineWidth = 5; g.beginPath(); g.moveTo(p.x0 + u, p.y0 + 2); g.lineTo(p.x1 - u, p.y1 + 2); g.stroke();
    g.strokeStyle = '#fffbe0'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(p.x0 + u, p.y0 + 1); g.lineTo(p.x1 - u, p.y1 + 1); g.stroke();
    var d = p.x1 - p.x0, n = Math.max(1, Math.round(d / 40)); g.fillStyle = '#fffdf0';
    for (var i = 0; i < n; i++) { var f = ((i / n) + t * (p.klizi ? .35 : .12)) % 1, x = p.x0 + f * d, y = p.y0 + f * (p.y1 - p.y0); zvezda(g, x, y - 3 - Math.sin(f * 9) * 2, 2.4, t * 2 + i); g.fill(); }
    g.globalAlpha = 1;
  }
  function daska(g, p) {
    g.fillStyle = P.drvo; g.strokeStyle = P.drvoT; g.lineWidth = 1.2; zaobljen(g, p.x0, p.y0, p.x1 - p.x0, 6, 2); g.fill(); g.stroke();
    g.beginPath(); for (var x = p.x0 + 12; x < p.x1 - 4; x += 16) { g.moveTo(x, p.y0 + 1); g.lineTo(x, p.y0 + 5); } g.stroke();
  }
  function svici(g, p, m, t, radi, lako) {
    var i, x, y, f = [[5, -4], [12, 2], [19, -3]];
    if (radi && m > .05) { g.fillStyle = 'rgba(232,255,140,' + (m * .28).toFixed(3) + ')'; zaobljen(g, p.x0 + 1, p.y0 - 1, T - 2, 4, 2); g.fill(); }
    for (i = 0; i < 3; i++) {
      x = p.x0 + f[i][0] + Math.sin(t * 1.3 + p.x0 * .7 + i * 2.1) * 2.2; y = p.y0 + f[i][1] + Math.cos(t * 1.7 + p.x0 * .3 + i * 1.3) * 1.8;
      if (radi && m > .05) { var tr = .7 + .3 * Math.sin(t * 5 + i * 2 + p.x0); sjaj(g, x, y, 7.5, '236,255,130', m * tr * 1.5); g.fillStyle = 'rgba(248,255,190,' + (m * tr).toFixed(3) + ')'; krug2(g, x, y, 1.7); g.fill(); }
      else { g.fillStyle = m > .5 ? 'rgba(170,180,200,.3)' : 'rgba(70,92,56,' + ((lako ? .5 : .36) * (1 - m)).toFixed(3) + ')'; krug2(g, x, y, lako ? 1.3 : 1.1); g.fill(); } // дању се свици једва виде, али се виде
    }
  }
  function kola(g, N, s, d, m, t, lako) {
    var i, z = d.zv, noc = s.lik === 'mracko', red = [0, 1, 2, 3, 4, 5, 6, 3];
    var akt = d.delovi.map(function (j) { return noc && root.Svet.aktivna(N, s, N.povrsi[j]); }), ima = akt.some(function (x) { return x; });
    if (!ima) { if (lako && m < .5) { g.fillStyle = 'rgba(120,140,170,' + (.35 * (1 - m)).toFixed(3) + ')'; for (i = 0; i < 7; i++) { krug2(g, z[i][0], z[i][1], 1.4); g.fill(); } } return; }
    g.lineCap = 'round';
    g.strokeStyle = 'rgba(210,225,255,' + (m * .35).toFixed(3) + ')'; g.lineWidth = 1; g.beginPath(); g.moveTo(z[4][0], z[4][1]); g.lineTo(z[5][0], z[5][1]); g.lineTo(z[6][0], z[6][1]); g.lineTo(z[3][0], z[3][1]); g.stroke();
    for (i = 0; i < 4; i++) { if (!akt[i]) continue; g.strokeStyle = 'rgba(190,215,255,' + (m * .3).toFixed(3) + ')'; g.lineWidth = 6; g.beginPath(); g.moveTo(z[i][0], z[i][1] + 2); g.lineTo(z[i + 1][0], z[i + 1][1] + 2); g.stroke();
      g.strokeStyle = 'rgba(255,255,255,' + (m * .95).toFixed(3) + ')'; g.lineWidth = 2; g.beginPath(); g.moveTo(z[i][0], z[i][1] + 1); g.lineTo(z[i + 1][0], z[i + 1][1] + 1); g.stroke(); }
    for (i = 0; i < 7; i++) { var tr = .8 + .2 * Math.sin(t * 3 + i * 1.9); sjaj(g, z[i][0], z[i][1], 10, '220,232,255', m * tr * 1.5); g.fillStyle = 'rgba(255,255,255,' + m.toFixed(3) + ')'; zvezda(g, z[i][0], z[i][1], 5.2 * tr, PI / 4 + t * .3); g.fill(); }
  }
  // сунцокрет: глава се окреће за сунцем, m је колико је окренута назад
  function suncokret(g, c, m, t, lice) {
    var hx = c.x + 27 - 54 * m, y = c.y, i;
    g.strokeStyle = P.list; g.lineWidth = 3.2; g.lineCap = 'round'; g.beginPath(); g.moveTo(c.x, c.yTla); g.quadraticCurveTo(c.x, y + 14, hx - (hx - c.x) * .25, y + 6); g.stroke();
    g.fillStyle = P.list; for (i = 0; i < Math.floor((c.yTla - y) / 28); i++) { var ly = c.yTla - 16 - i * 28, st = i % 2 ? 1 : -1; elipsa(g, c.x + st * 8, ly, 8, 3.4, st * -.45); g.fill(); }
    g.fillStyle = m > .6 ? '#c9a63a' : '#ffcc33'; g.strokeStyle = m > .6 ? '#6a5320' : '#b97f00'; g.lineWidth = .7;
    for (i = 0; i < 12; i++) { var u = i * PI / 6; elipsa(g, hx + Math.cos(u) * 15, y + 4 + Math.sin(u) * 6, 5.2, 2.6, u); g.fill(); g.stroke(); }
    g.fillStyle = m > .6 ? '#4a3524' : '#7a4a1e'; elipsa(g, hx, y + 4, 12.5, 5); g.fill();
    g.fillStyle = 'rgba(255,255,255,.16)'; elipsa(g, hx - 3, y + 3, 7, 2.2); g.fill();
    if (lice) { g.fillStyle = '#2a1a10'; krug2(g, hx - 4, y + 3, 1.1); g.fill(); krug2(g, hx + 4, y + 3, 1.1); g.fill(); g.strokeStyle = '#2a1a10'; g.lineWidth = .9; g.beginPath(); g.arc(hx, y + 4, 3.2, .2 * PI, .8 * PI); g.stroke(); }
  }
  function pcela(g, x, y, t, spava, smer) {
    g.save(); g.translate(x, y); if (smer < 0) g.scale(-1, 1);
    if (!spava) { g.fillStyle = 'rgba(255,255,255,.75)'; var w = Math.sin(t * 60) * .5; elipsa(g, -1, -5, 4.6, 2.4, -.6 + w); g.fill(); elipsa(g, 3, -5, 4.2, 2.2, .5 - w); g.fill(); }
    else { g.fillStyle = 'rgba(255,255,255,.55)'; elipsa(g, 0, -3.4, 4.4, 1.6, 0); g.fill(); }
    g.fillStyle = '#ffcb2e'; g.strokeStyle = '#3a2a18'; g.lineWidth = .9; elipsa(g, 0, 0, 6.2, 4.4); g.fill(); g.stroke();
    g.save(); elipsa(g, 0, 0, 6.2, 4.4); g.clip(); g.fillStyle = '#3a2a18'; g.fillRect(-2.6, -5, 1.8, 10); g.fillRect(.8, -5, 1.8, 10); g.restore();
    g.fillStyle = '#3a2a18'; if (spava) { g.fillRect(3.4, -.9, 2, .7); } else { krug2(g, 4.2, -1, .8); g.fill(); }
    g.restore();
    if (spava) { g.fillStyle = 'rgba(255,255,255,.8)'; g.font = '700 6px "Golos Text",sans-serif'; g.fillText('z', x + 6, y - 6 - Math.sin(t * 2) * 1.5); g.fillText('z', x + 10, y - 11 - Math.sin(t * 2 + 1) * 1.5); }
  }
  function lampa(g, l, gori, t) {
    g.strokeStyle = P.drvoT; g.lineWidth = 2.4; g.lineCap = 'round'; g.beginPath(); g.moveTo(l.x, l.y); g.lineTo(l.x, l.y - 24); g.stroke();
    if (gori) sjaj(g, l.x, l.y - 30, 20 + Math.sin(t * 4) * 1.5, '255,90,90', 1.6);
    g.fillStyle = gori ? '#ff4a5a' : '#a8707a'; g.strokeStyle = P.linija; g.lineWidth = 1.1; zaobljen(g, l.x - 5.5, l.y - 37, 11, 13, 3); g.fill(); g.stroke();
    g.fillStyle = gori ? '#fff1c4' : '#d8c0c0'; zaobljen(g, l.x - 2.6, l.y - 34, 5.2, 7, 1.6); g.fill();
    g.fillStyle = P.drvoT; g.fillRect(l.x - 4, l.y - 40, 8, 3); g.fillRect(l.x - 3, l.y - 25, 6, 2);
  }
  function ekran(g, e, ugasen, m, t) {
    if (!ugasen && m > .02) { var gr = g.createRadialGradient(e.x, e.y - 12, 4, e.x, e.y - 12, e.R); gr.addColorStop(0, 'rgba(110,180,255,' + (.5 * m).toFixed(3) + ')'); gr.addColorStop(.7, 'rgba(90,160,255,' + (.26 * m).toFixed(3) + ')'); gr.addColorStop(1, 'rgba(90,160,255,0)'); g.fillStyle = gr; krug2(g, e.x, e.y - 12, e.R); g.fill();
      g.strokeStyle = 'rgba(150,200,255,' + (.5 * m).toFixed(3) + ')'; g.lineWidth = 1; g.setLineDash([4, 5]); krug2(g, e.x, e.y - 12, e.R); g.stroke(); g.setLineDash([]); }
    g.save(); g.translate(e.x, e.y); g.rotate(-.14);
    g.fillStyle = '#39344a'; g.strokeStyle = '#1b1830'; g.lineWidth = 1; zaobljen(g, -9, -17, 18, 14, 2.2); g.fill(); g.stroke();
    g.fillStyle = ugasen ? '#14121e' : (Math.sin(t * 9) > .6 ? '#bfe4ff' : '#7fc6ff'); zaobljen(g, -7, -15, 14, 10, 1.2); g.fill();
    g.strokeStyle = '#1b1830'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(4, -4); g.lineTo(9, 0); g.stroke();
    g.restore();
    if (!ugasen) sjaj(g, e.x, e.y - 11, 14, '120,190,255', .9);
  }
  function znak(g, z, t) {
    g.strokeStyle = P.drvoT; g.lineWidth = 2.6; g.lineCap = 'round'; g.beginPath(); g.moveTo(z.x, z.y); g.lineTo(z.x, z.y - 30); g.stroke();
    var y = z.y - 42 + Math.sin(t * 2.4 + z.x) * 1.2;
    g.fillStyle = z.lik === 'plavka' ? '#cfe6ff' : '#2b2a4a'; g.strokeStyle = z.lik === 'plavka' ? '#2f55ad' : '#e8e4ff'; g.lineWidth = 1.8; krug2(g, z.x, y, 12.5); g.fill(); g.stroke();
    var G = GLAVE[z.lik];
    if (G && G.ok) { var k = .13; g.drawImage(G.s, 0, 0, G.w, G.h, z.x - G.bx * k, y + 6.5 - G.by * k, G.w * k, G.h * k); }
    else { g.fillStyle = z.lik === 'plavka' ? '#2f55ad' : '#e8e4ff'; krug2(g, z.x, y, 5); g.fill(); }
  }
  function zvezdica(g, z, m, t, ima) {
    var y = z.y + Math.sin(t * 2.6 + z.x * .2) * 2, a = ima ? 1 : .22, r = 8.5;
    g.globalAlpha = a;
    if (ima) sjaj(g, z.x, y, 15, z.kad === 2 ? '200,220,255' : '255,220,110', 1.3);
    g.fillStyle = z.kad === 2 ? '#e8f0ff' : '#ffd23e'; g.strokeStyle = z.kad === 2 ? '#6b7fc8' : '#b97f00'; g.lineWidth = 1.1; zvezda(g, z.x, y, r, t * .9); g.fill(); g.stroke();
    if (z.kad === 1) { g.strokeStyle = '#ff9a2e'; g.lineWidth = 1.2; for (var i = 0; i < 8; i++) { var u = i * PI / 4 + t; g.beginPath(); g.moveTo(z.x + Math.cos(u) * 11, y + Math.sin(u) * 11); g.lineTo(z.x + Math.cos(u) * 13.5, y + Math.sin(u) * 13.5); g.stroke(); } }
    if (z.kad === 2) { g.fillStyle = '#fff'; krug2(g, z.x + 9, y - 8, 1.2); g.fill(); krug2(g, z.x - 10, y + 6, .9); g.fill(); }
    g.globalAlpha = 1;
  }
  function jez(g, x, y, smer, spava, hod, t, lokvanj) {
    if (lokvanj) { g.fillStyle = '#4fae5c'; elipsa(g, x, y + 1, 15, 3.6); g.fill(); g.fillStyle = '#3c9150'; g.beginPath(); g.moveTo(x, y + 1); g.lineTo(x + 15, y - 1); g.lineTo(x + 15, y + 3); g.fill(); }
    g.save(); g.translate(x, y); if (smer < 0) g.scale(-1, 1);
    var bod = '#6b4a32', bodT = '#4a3020';
    if (spava) {
      g.fillStyle = bod; g.strokeStyle = bodT; g.lineWidth = 1; g.beginPath(); for (var i = 0; i <= 12; i++) { var u = PI + i * PI / 12, r = i % 2 ? 11.5 : 8.6; g.lineTo(Math.cos(u) * r, Math.sin(u) * r * .92); } g.closePath(); g.fill(); g.stroke();
      g.fillStyle = '#e9c9a0'; elipsa(g, 5.5, -2.2, 3.6, 2.2); g.fill(); g.strokeStyle = bodT; g.lineWidth = .8; g.beginPath(); g.moveTo(4.4, -2.6); g.lineTo(6.6, -2.6); g.stroke();
    } else {
      var n = hod ? Math.sin(t * 16) * 1.6 : 0;
      g.strokeStyle = bodT; g.lineWidth = 1.8; g.lineCap = 'round'; g.beginPath(); g.moveTo(-5, -2); g.lineTo(-5 + n, 0); g.moveTo(3, -2); g.lineTo(3 - n, 0); g.stroke();
      g.fillStyle = '#e9c9a0'; g.strokeStyle = bodT; g.lineWidth = .9; g.beginPath(); g.moveTo(4, -9); g.quadraticCurveTo(12, -8, 14.5, -3.4); g.quadraticCurveTo(10, -1, 3, -1.6); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = bod; g.beginPath(); g.moveTo(-11, -1.6); for (i = 0; i <= 10; i++) { u = PI + i * PI / 10 * .86; r = i % 2 ? 13 : 9.6; g.lineTo(-1.5 + Math.cos(u) * r, -2 + Math.sin(u) * r * .95); } g.lineTo(6, -2); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = '#20140c'; krug2(g, 9.4, -5.6, 1); g.fill(); krug2(g, 14.4, -3.6, 1.2); g.fill();
    }
    g.restore();
    if (spava) { g.fillStyle = 'rgba(255,255,255,.85)'; g.font = '700 7px "Golos Text",sans-serif'; g.fillText('z', x + 9, y - 12 - Math.sin(t * 2) * 1.5); g.fillText('z', x + 14, y - 19 - Math.sin(t * 2 + 1) * 1.5); }
  }
  function sova(g, x, y, t, m) {
    g.fillStyle = P.stablo; zaobljen(g, x - 20, y - 23, 40, 5, 2); g.fill(); g.fillRect(x - 3, y - 20, 6, 20);
    var by = y - 23;
    g.fillStyle = '#8a6240'; g.strokeStyle = '#4a3020'; g.lineWidth = 1.1; elipsa(g, x, by - 13, 10.5, 13); g.fill(); g.stroke();
    g.fillStyle = '#d9b98c'; elipsa(g, x, by - 9, 6.2, 8); g.fill();
    g.fillStyle = '#8a6240'; g.beginPath(); g.moveTo(x - 9, by - 22); g.lineTo(x - 7, by - 29); g.lineTo(x - 3, by - 24); g.fill(); g.beginPath(); g.moveTo(x + 9, by - 22); g.lineTo(x + 7, by - 29); g.lineTo(x + 3, by - 24); g.fill();
    var tr = (t % 4) < .14 ? .15 : 1;
    g.fillStyle = '#fff8dc'; g.strokeStyle = '#4a3020'; g.lineWidth = .9; elipsa(g, x - 4.4, by - 18, 4.3, 4.3 * tr); g.fill(); g.stroke(); elipsa(g, x + 4.4, by - 18, 4.3, 4.3 * tr); g.fill(); g.stroke();
    g.fillStyle = '#20140c'; krug2(g, x - 4.4, by - 18, 1.9 * tr + m * .8 * tr); g.fill(); krug2(g, x + 4.4, by - 18, 1.9 * tr + m * .8 * tr); g.fill();
    g.fillStyle = '#f0a030'; g.beginPath(); g.moveTo(x - 1.6, by - 14.5); g.lineTo(x + 1.6, by - 14.5); g.lineTo(x, by - 11.5); g.fill();
    g.strokeStyle = '#f0a030'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(x - 3, by); g.lineTo(x - 3, by + 2); g.moveTo(x + 3, by); g.lineTo(x + 3, by + 2); g.stroke();
  }
  // ---------- други свет: воћњак и језеро ----------
  function mes(a, b, m) { return Math.round(a[0] + (b[0] - a[0]) * m) + ',' + Math.round(a[1] + (b[1] - a[1]) * m) + ',' + Math.round(a[2] + (b[2] - a[2]) * m); }
  // месечева стаза: ноћу светла трака на води. Дању и под облаком остаје само блед траг.
  function mesecina(g, p, m, t, radi, lako) {
    var i, x;
    if (radi && m > .05) {
      g.fillStyle = 'rgba(255,248,214,' + (m * .15).toFixed(3) + ')'; g.fillRect(p.x0, p.y0 + 2, T, 22);
      g.strokeStyle = 'rgba(255,251,230,' + (m * .95).toFixed(3) + ')'; g.lineWidth = 2.6; g.lineCap = 'butt';
      g.beginPath(); g.moveTo(p.x0, p.y0 + 1.5); g.lineTo(p.x1, p.y0 + 1.5); g.stroke();
      g.fillStyle = '#fffbe6';
      for (i = 0; i < 3; i++) { var f = .5 + .5 * Math.sin(t * 3 + p.x0 * .31 + i * 2.1); g.globalAlpha = m * (.3 + .5 * f); x = p.x0 + 6 + i * 6 + Math.sin(t * 1.1 + i + p.x0) * 2.5; elipsa(g, x, p.y0 + 7 + i * 4.5, 5 - i, 1); g.fill(); }
      g.globalAlpha = 1;
    } else {
      g.fillStyle = m > .5 ? 'rgba(190,198,235,.3)' : 'rgba(255,255,255,' + ((lako ? .6 : .42) * (1 - m)).toFixed(3) + ')';
      for (i = 0; i < 2; i++) { elipsa(g, p.x0 + 6.5 + i * 11, p.y0 + 2.5, 3.2, .9); g.fill(); }
    }
  }
  // локвањ: лист на води, са цветом који се ноћу затвори
  function lokvanj(g, p, m) {
    var x = (p.x0 + p.x1) / 2, y = p.y0 + 3;
    g.fillStyle = 'rgb(' + mes([79, 174, 92], [40, 104, 96], m) + ')'; g.strokeStyle = 'rgb(' + mes([47, 125, 63], [20, 60, 62], m) + ')'; g.lineWidth = 1;
    g.beginPath(); g.ellipse(x, y, 17.5, 4.8, 0, .3, 6.0); g.lineTo(x + 3, y); g.closePath(); g.fill(); g.stroke();
    if (Math.round(p.x0 / 5) % 2 === 0) {
      g.fillStyle = 'rgb(' + mes([255, 255, 255], [196, 190, 226], m) + ')'; g.strokeStyle = 'rgb(' + mes([230, 140, 170], [110, 96, 150], m) + ')'; g.lineWidth = .7;
      var sir = 2.6 * (1 - m * .7);
      [-1, 0, 1].forEach(function (k) { elipsa(g, x - 8 + k * sir * 1.3, y - 4.5, 2, 4.2, k * .5 * (1 - m * .8)); g.fill(); g.stroke(); });
    }
  }
  // пасуљ: семе у хумци, а кад никне стабљика са листовима. Дању су листови раширени (степенице), ноћу спуштени.
  function pasulj(g, N, b, nikao, m, t, lako) {
    var x = b.x, y = b.y, yy;
    g.fillStyle = P.zemljaT; elipsa(g, x, y - 1, 12, 4.6); g.fill();
    if (!nikao) {
      if (lako) { g.strokeStyle = 'rgba(60,140,70,.4)'; g.lineWidth = 1.4; g.setLineDash([3, 5]); g.beginPath(); g.moveTo(x, y - 10); g.lineTo(x, y - b.vis - 6); g.stroke(); g.setLineDash([]); }
      if (m > .3) sjaj(g, x, y - 6, 10, '190,255,170', m * (.6 + .4 * Math.sin(t * 4 + x)));
      g.fillStyle = '#f3e6c8'; g.strokeStyle = P.linija; g.lineWidth = .9; elipsa(g, x, y - 5.5, 4.8, 3.3, -.35); g.fill(); g.stroke();
      g.fillStyle = '#b9895a'; elipsa(g, x + .9, y - 5.1, 1.4, .8, -.35); g.fill();
      return;
    }
    var vrh = y - b.vis - 9;
    g.strokeStyle = P.list; g.lineWidth = 3; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(x, y - 2);
    for (yy = y - 12; yy > vrh; yy -= 10) g.lineTo(x + Math.sin((y - yy) * .09) * 2.2, yy);
    g.lineTo(x, vrh); g.stroke();
    g.lineWidth = 1.6; g.beginPath(); g.arc(x + 4, vrh, 4, PI, PI * 2.7); g.stroke();
    b.listovi.forEach(function (j) {
      var p = N.povrsi[j], st = p.strana;
      g.save(); g.translate(x, p.y0 + 3); g.rotate(st * m * 1.2);
      g.fillStyle = 'rgb(' + mes([98, 196, 86], [34, 92, 88], m) + ')'; g.strokeStyle = P.travaT; g.lineWidth = 1;
      g.beginPath(); g.moveTo(st * 2, 0); g.quadraticCurveTo(st * 22, -7, st * 43, -1.5); g.quadraticCurveTo(st * 24, 9, st * 2, 0); g.closePath(); g.fill(); g.stroke();
      g.beginPath(); g.moveTo(st * 5, 0); g.lineTo(st * 38, -.8); g.stroke();
      g.restore();
    });
  }
  // облак са сенком: под њим нема ни сунчевог зрака, ни месечине, ни Великих кола
  function oblak(g, o, cx, m, dno, vrh) {
    var w = o.w, a = w / 2, y = Math.max(o.y, vrh + 30), i, // облак је увек у видном пољу, и кад је лик ниско на води
        n = Math.max(3, Math.round(w / 28)), ivica = Math.min(.2, 7 / w);
    var b = mes([60, 70, 120], [4, 6, 26], m) + ',', jak = (.13 + m * .2).toFixed(3), gr = g.createLinearGradient(cx - a, 0, cx + a, 0);
    gr.addColorStop(0, 'rgba(' + b + '0)'); gr.addColorStop(ivica, 'rgba(' + b + jak + ')'); gr.addColorStop(1 - ivica, 'rgba(' + b + jak + ')'); gr.addColorStop(1, 'rgba(' + b + '0)');
    g.fillStyle = gr; g.fillRect(cx - a, y + 4, w, dno - y);
    g.fillStyle = 'rgb(' + mes([240, 243, 249], [92, 98, 152], m) + ')';
    elipsa(g, cx, y, a, 10); g.fill();
    for (i = 0; i < n; i++) { elipsa(g, cx - a + (i + .5) * (w / n), y - 6 - (i % 2) * 5, w / n * .72, 11 + 5 * slucaj(i * 7 + w)); g.fill(); }
    g.fillStyle = 'rgba(' + mes([150, 164, 196], [36, 40, 84], m) + ',.6)'; elipsa(g, cx, y + 5.5, a * .84, 4.2); g.fill();
  }
  function cvrcak(g, x, y, t, m) {
    g.strokeStyle = P.list; g.lineWidth = 2; g.lineCap = 'round';
    g.beginPath(); g.moveTo(x - 8, y); g.quadraticCurveTo(x - 10, y - 14, x - 4, y - 25); g.moveTo(x + 10, y); g.quadraticCurveTo(x + 13, y - 10, x + 9, y - 19); g.moveTo(x + 1, y); g.quadraticCurveTo(x - 1, y - 6, x + 4, y - 10); g.stroke();
    var by = y - 9 + Math.sin(t * 9) * .4;
    g.strokeStyle = '#3a2c1c'; g.lineWidth = 1.3; g.lineJoin = 'round';
    g.beginPath(); g.moveTo(x - 4, by); g.lineTo(x - 9, by - 9); g.lineTo(x - 12, by + 8.5); g.stroke();
    g.beginPath(); g.moveTo(x + 1, by + 2); g.lineTo(x, by + 8.5); g.moveTo(x + 5, by + 2); g.lineTo(x + 6.5, by + 8.5); g.stroke();
    g.fillStyle = '#6b5136'; g.lineWidth = 1; elipsa(g, x, by, 9, 4.2, -.08); g.fill(); g.stroke();
    g.fillStyle = '#8f7150'; elipsa(g, x - 1.5, by - 1.6, 6.5, 2.2, -.1); g.fill();
    g.fillStyle = '#6b5136'; krug2(g, x + 9, by - 1.5, 4.2); g.fill(); g.stroke();
    g.fillStyle = '#fff'; krug2(g, x + 10.4, by - 2.4, 1.6); g.fill(); g.fillStyle = '#20140c'; krug2(g, x + 10.8, by - 2.4, .85); g.fill();
    g.strokeStyle = '#3a2c1c'; g.lineWidth = .8; g.beginPath(); g.moveTo(x + 10, by - 5.4); g.quadraticCurveTo(x + 15, by - 15, x + 21, by - 13); g.moveTo(x + 11.5, by - 5); g.quadraticCurveTo(x + 18, by - 10, x + 22, by - 6); g.stroke();
    g.beginPath(); g.arc(x + 10.6, by - .4, 1.7, .15 * PI, .8 * PI); g.stroke();
    var f = (t * .8) % 1, ny = by - 16 - f * 12;
    g.globalAlpha = 1 - f; g.fillStyle = m > .5 ? '#fff' : '#4b2e2b'; elipsa(g, x - 3, ny, 2.3, 1.7, -.4); g.fill(); g.fillRect(x - 1.2, ny - 8, 1, 8); g.fillRect(x - 1.2, ny - 8, 4, 1.5); g.globalAlpha = 1;
  }
  function zaba(g, x, y, t, m) {
    lokvanj(g, { x0: x - 21, x1: x + 22, y0: y - 6 }, m);
    var by = y - 14 - Math.max(0, Math.sin(t * 2.2)) * 1.4;
    g.fillStyle = '#5cb85a'; g.strokeStyle = '#2f6b33'; g.lineWidth = 1.1;
    elipsa(g, x - 10.5, y - 6.5, 6, 3.2, .3); g.fill(); g.stroke(); elipsa(g, x + 10.5, y - 6.5, 6, 3.2, -.3); g.fill(); g.stroke();
    elipsa(g, x, by, 12, 9); g.fill(); g.stroke();
    g.fillStyle = '#d9f0b4'; elipsa(g, x, by + 3.6, 7.5, 4.6); g.fill();
    g.fillStyle = '#5cb85a'; krug2(g, x - 6, by - 8, 4.5); g.fill(); g.stroke(); krug2(g, x + 6, by - 8, 4.5); g.fill(); g.stroke();
    g.fillStyle = '#fff'; krug2(g, x - 6, by - 8.4, 2.9); g.fill(); krug2(g, x + 6, by - 8.4, 2.9); g.fill();
    g.fillStyle = '#20140c'; krug2(g, x - 5.6, by - 8.2, 1.3 + m * .5); g.fill(); krug2(g, x + 6.4, by - 8.2, 1.3 + m * .5); g.fill();
    g.strokeStyle = '#2f6b33'; g.lineWidth = 1.2; g.beginPath(); g.arc(x, by - 3.6, 6.5, .12 * PI, .88 * PI); g.stroke();
    g.fillStyle = 'rgba(255,140,120,.5)'; krug2(g, x - 8.8, by - 1.4, 1.6); g.fill(); krug2(g, x + 8.8, by - 1.4, 1.6); g.fill();
  }
  function slepimis(g, x, y, t, m) {
    g.fillStyle = P.stablo; g.fillRect(x + 14, y - 54, 5, 54); zaobljen(g, x - 21, y - 56, 43, 5, 2); g.fill();
    g.save(); g.translate(x, y - 51); g.rotate(Math.sin(t * 1.6) * .06);
    g.strokeStyle = '#2c2233'; g.lineWidth = 1.2; g.lineJoin = 'round'; g.beginPath(); g.moveTo(-3, 0); g.lineTo(-3, 5); g.moveTo(3, 0); g.lineTo(3, 5); g.stroke();
    g.fillStyle = '#5a4666'; g.lineWidth = 1.1;
    g.beginPath(); g.moveTo(-3, 4); g.quadraticCurveTo(-14, 12, -8.5, 27); g.lineTo(-4, 22); g.lineTo(0, 28); g.lineTo(4, 22); g.lineTo(8.5, 27); g.quadraticCurveTo(14, 12, 3, 4); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#7d658c'; elipsa(g, 0, 14, 5.4, 9); g.fill();
    g.fillStyle = '#6a5478';
    g.beginPath(); g.moveTo(-5.6, 31); g.lineTo(-8, 40); g.lineTo(-1.6, 35); g.closePath(); g.fill(); g.stroke(); g.beginPath(); g.moveTo(5.6, 31); g.lineTo(8, 40); g.lineTo(1.6, 35); g.closePath(); g.fill(); g.stroke();
    krug2(g, 0, 29, 6.6); g.fill(); g.stroke();
    var tr = (t % 3.4) < .14 ? .15 : 1;
    g.fillStyle = '#fff'; elipsa(g, -2.5, 29.8, 1.8, 1.8 * tr); g.fill(); elipsa(g, 2.5, 29.8, 1.8, 1.8 * tr); g.fill();
    g.fillStyle = '#20140c'; krug2(g, -2.5, 30, .95 * tr); g.fill(); krug2(g, 2.5, 30, .95 * tr); g.fill();
    g.strokeStyle = '#2c2233'; g.lineWidth = .8; g.beginPath(); g.arc(0, 26.8, 2.3, 1.15 * PI, 1.85 * PI); g.stroke();
    g.restore();
  }
  // Пуфница: мала бела куца, мека као облачић
  function pufnica(g, x, y, t, m) {
    var boja = 'rgb(' + mes([255, 255, 255], [214, 212, 234], m) + ')', kr = [[-8, -10, 8], [0, -12, 9], [8, -10, 8], [-3, -6, 7], [5, -6, 7]];
    g.strokeStyle = '#8f8a9a'; g.lineWidth = 1.1; g.fillStyle = boja;
    g.save(); g.translate(x - 13, y - 15); g.rotate(-.7 + Math.sin(t * 11) * .45); elipsa(g, -5, 0, 6.5, 3.6); g.fill(); g.stroke(); g.restore();
    zaobljen(g, x - 10, y - 5, 5.5, 5, 2); g.fill(); g.stroke(); zaobljen(g, x + 4.5, y - 5, 5.5, 5, 2); g.fill(); g.stroke();
    kr.forEach(function (k) { krug2(g, x + k[0], y + k[1], k[2]); g.fill(); g.stroke(); });
    kr.forEach(function (k) { krug2(g, x + k[0], y + k[1], k[2] - .9); g.fill(); });
    var hx = x + 11, hy = y - 23 + Math.sin(t * 3) * .6;
    krug2(g, hx - 6.5, hy + 1.5, 4.4); g.fill(); g.stroke();
    krug2(g, hx, hy, 8); g.fill(); g.stroke(); krug2(g, hx + 6, hy + 2.6, 4.6); g.fill(); g.stroke(); krug2(g, hx + 1, hy + .4, 7.2); g.fill();
    g.fillStyle = '#ff8fa3'; zaobljen(g, hx + 5, hy + 5.4, 3.2, 4.2, 1.5); g.fill();
    g.fillStyle = '#20140c'; krug2(g, hx + 1.2, hy - 1.6, 1.3); g.fill(); krug2(g, hx + 6, hy - 2, 1.2); g.fill(); krug2(g, hx + 9.8, hy + 1.6, 1.7); g.fill();
    g.fillStyle = '#ffd23e'; g.strokeStyle = '#b97f00'; g.lineWidth = 1; krug2(g, x + 28, y - 5, 5); g.fill(); g.stroke();
  }
  // ---------- трећи свет ----------
  function bor(g, d) {
    var v = d.v === 3 ? 2 : d.v === 2 ? 1.3 : 1, i;
    g.fillStyle = P.stablo; g.fillRect(d.x - 3 * v, d.y - 16 * v, 6 * v, 16 * v);
    for (i = 0; i < 3; i++) { var by = d.y - 12 * v - i * 17 * v, bw = (21 - i * 5) * v; g.fillStyle = i % 2 ? P.bor2 : P.bor; g.beginPath(); g.moveTo(d.x - bw, by); g.lineTo(d.x, by - 26 * v); g.lineTo(d.x + bw, by); g.closePath(); g.fill(); }
  }
  function stena(g, d) {
    var v = d.v === 2 ? 1.5 : 1; g.fillStyle = P.zemljaT; g.beginPath(); g.moveTo(d.x - 16 * v, d.y); g.lineTo(d.x - 11 * v, d.y - 13 * v); g.lineTo(d.x - 1 * v, d.y - 19 * v); g.lineTo(d.x + 11 * v, d.y - 12 * v); g.lineTo(d.x + 16 * v, d.y); g.closePath(); g.fill();
    g.fillStyle = 'rgba(255,255,255,.16)'; g.beginPath(); g.moveTo(d.x - 9 * v, d.y - 11 * v); g.lineTo(d.x - 1 * v, d.y - 17 * v); g.lineTo(d.x + 3 * v, d.y - 12 * v); g.closePath(); g.fill();
  }
  // велика крошња кроз коју пролази зрак шетач: стабло силази иза тла, а грање се њише на ветру
  function krosnja(g, d, t) {
    var nj = Math.sin(t * 1.1 + d.x * .01) * 3, k = 1.3;
    g.fillStyle = P.stablo; g.fillRect(d.sx - 5, d.y + 6, 10, 420);
    g.strokeStyle = P.stablo; g.lineWidth = 8; g.lineCap = 'round'; g.beginPath(); g.moveTo(d.sx, d.y + 30); g.quadraticCurveTo(d.sx + (d.x - d.sx) * .3, d.y + 4, d.x - 20, d.y - 6); g.stroke();
    g.fillStyle = P.krosnja; [[-58, -18, 26], [-22, -34, 25], [20, -30, 26], [58, -18, 22], [-34, -2, 19], [6, -6, 20], [42, -2, 16], [-78, -6, 15]].forEach(function (c, i) { krug2(g, d.x + c[0] * k + nj * (1 + i * .12), d.y + c[1] * k, c[2] * k); g.fill(); });
    g.fillStyle = P.krosnja2; [[-40, -30, 11], [8, -38, 11], [44, -24, 9], [-10, -14, 8]].forEach(function (c, i) { krug2(g, d.x + c[0] * k + nj * (1.1 + i * .15), d.y + c[1] * k, c[2] * k); g.fill(); });
  }
  function fenjer(g, d, m, t) {
    g.strokeStyle = P.drvoT; g.lineWidth = 2.6; g.lineCap = 'round'; g.beginPath(); g.moveTo(d.x, d.y); g.lineTo(d.x, d.y - 40); g.stroke();
    if (m > .05) sjaj(g, d.x, d.y - 47, 26 + Math.sin(t * 3) * 1.5, '255,224,130', m * 1.6);
    g.fillStyle = P.drvoT; g.fillRect(d.x - 6, d.y - 42, 12, 2.4); g.beginPath(); g.moveTo(d.x - 7, d.y - 53); g.lineTo(d.x, d.y - 59); g.lineTo(d.x + 7, d.y - 53); g.closePath(); g.fill();
    g.fillStyle = 'rgb(' + mes([232, 226, 204], [255, 232, 140], m) + ')'; g.strokeStyle = P.linija; g.lineWidth = 1; zaobljen(g, d.x - 5, d.y - 53, 10, 11, 1.5); g.fill(); g.stroke();
  }
  // рој свитаца: ноћу светла стаза која лети, дању једва видљиве тачке
  function roj(g, p, m, t, radi, lako) {
    var w = p.x1 - p.x0, n = Math.round(w / 6), i, x, y;
    if (radi && m > .05) { g.fillStyle = 'rgba(232,255,140,' + (m * .3).toFixed(3) + ')'; zaobljen(g, p.x0 + 1, p.y0 - 1, w - 2, 4.5, 2.2); g.fill(); sjaj(g, (p.x0 + p.x1) / 2, p.y0, w * .55, '236,255,130', m * .7); }
    for (i = 0; i < n; i++) {
      x = p.x0 + 3 + (w - 6) * (i + .5) / n + Math.sin(t * 1.9 + i * 2.3) * 2.6; y = p.y0 + ((i * 7) % 5) - 6 + Math.cos(t * 2.3 + i * 1.7) * 2.4;
      if (radi && m > .05) { var tr = .65 + .35 * Math.sin(t * 5 + i * 2.1); sjaj(g, x, y, 7, '236,255,130', m * tr * 1.4); g.fillStyle = 'rgba(248,255,190,' + (m * tr).toFixed(3) + ')'; krug2(g, x, y, 1.6); g.fill(); }
      else { g.fillStyle = m > .5 ? 'rgba(170,180,200,.3)' : 'rgba(70,92,56,' + ((lako ? .5 : .36) * (1 - m)).toFixed(3) + ')'; krug2(g, x, y, lako ? 1.3 : 1.1); g.fill(); }
    }
  }
  function nocniLeptir(g, x, y, t, spava, smer) {
    g.save(); g.translate(x, y); if (smer < 0) g.scale(-1, 1);
    var w = spava ? .15 : .55 + Math.sin(t * 34) * .45;
    g.fillStyle = '#b9a88c'; g.strokeStyle = '#5a4a3a'; g.lineWidth = .8;
    g.beginPath(); g.moveTo(0, -1); g.lineTo(-9, -1 - 9 * w); g.lineTo(-10, 3); g.lineTo(-2, 3); g.closePath(); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(0, -1); g.lineTo(9, -1 - 9 * w); g.lineTo(10, 3); g.lineTo(2, 3); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#8a775c'; krug2(g, -6, -1 - 3 * w, 1.5); g.fill(); krug2(g, 6, -1 - 3 * w, 1.5); g.fill();
    g.fillStyle = '#6f5c46'; elipsa(g, 0, 1, 2.4, 5); g.fill(); g.stroke();
    g.strokeStyle = '#5a4a3a'; g.lineWidth = .7; g.beginPath(); g.moveTo(-.8, -3.6); g.lineTo(-3.4, -8); g.moveTo(.8, -3.6); g.lineTo(3.4, -8); g.stroke();
    g.restore();
    if (spava) { g.fillStyle = 'rgba(90,70,60,.8)'; g.font = '700 6px "Golos Text",sans-serif'; g.fillText('z', x + 7, y - 7 - Math.sin(t * 2) * 1.5); g.fillText('z', x + 11, y - 12 - Math.sin(t * 2 + 1) * 1.5); }
  }
  function zec(g, x, y, t, m) {
    var b = 'rgb(' + mes([176, 146, 112], [120, 112, 140], m) + ')', b2 = 'rgb(' + mes([222, 204, 178], [170, 164, 190], m) + ')', uh = Math.sin(t * 2.2) * .12;
    g.strokeStyle = P.linija; g.lineWidth = 1; g.fillStyle = b2; krug2(g, x - 12, y - 8, 4.4); g.fill(); g.stroke();
    g.fillStyle = b; elipsa(g, x - 2, y - 10, 12, 9.5, -.15); g.fill(); g.stroke();
    elipsa(g, x + 5, y - 3, 5.5, 3); g.fill(); g.stroke(); elipsa(g, x - 6, y - 2.6, 6.5, 2.8); g.fill(); g.stroke();
    g.save(); g.translate(x + 7, y - 26); g.rotate(-.25 + uh); elipsa(g, 0, -9, 3, 10); g.fill(); g.stroke(); g.fillStyle = '#e9a9a0'; elipsa(g, 0, -9, 1.3, 7); g.fill(); g.restore();
    g.fillStyle = b; g.save(); g.translate(x + 12, y - 25); g.rotate(.2 - uh); elipsa(g, 0, -9, 3, 10); g.fill(); g.stroke(); g.fillStyle = '#e9a9a0'; elipsa(g, 0, -9, 1.3, 7); g.fill(); g.restore();
    g.fillStyle = b; krug2(g, x + 9, y - 21, 7.2); g.fill(); g.stroke();
    g.fillStyle = b2; elipsa(g, x + 13, y - 18.6, 3.6, 2.8); g.fill();
    g.fillStyle = '#20140c'; krug2(g, x + 10.6, y - 23, 1.4); g.fill(); g.fillStyle = '#d8707a'; krug2(g, x + 15.6, y - 19.6, 1.1); g.fill();
    g.strokeStyle = 'rgba(60,40,30,.6)'; g.lineWidth = .6; g.beginPath(); g.moveTo(x + 15, y - 18.6); g.lineTo(x + 21, y - 20); g.moveTo(x + 15, y - 18); g.lineTo(x + 21, y - 17); g.stroke();
  }
  function slavuj(g, x, y, t, m) {
    // грана на којој пева
    g.strokeStyle = P.stablo; g.lineWidth = 3.2; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - 4, y); g.lineTo(x - 4, y - 18); g.quadraticCurveTo(x - 3, y - 24, x + 16, y - 26); g.stroke();
    g.fillStyle = P.list; elipsa(g, x + 17, y - 29, 5, 2.4, -.5); g.fill(); elipsa(g, x - 9, y - 12, 5, 2.4, .5); g.fill();
    var by = y - 33 + Math.sin(t * 7) * .5, b = 'rgb(' + mes([150, 112, 78], [112, 100, 128], m) + ')';
    g.strokeStyle = P.linija; g.lineWidth = 1; g.fillStyle = b;
    g.beginPath(); g.moveTo(x - 4, by + 1); g.lineTo(x - 15, by + 6); g.lineTo(x - 5, by + 5); g.closePath(); g.fill(); g.stroke();
    elipsa(g, x + 2, by, 8, 6, -.2); g.fill(); g.stroke();
    g.fillStyle = 'rgb(' + mes([226, 208, 184], [176, 170, 196], m) + ')'; elipsa(g, x + 4, by + 2, 5, 3.6, -.2); g.fill();
    g.fillStyle = b; krug2(g, x + 9, by - 6, 5); g.fill(); g.stroke();
    g.fillStyle = '#e0a030'; var kl = .5 + .5 * Math.sin(t * 9); g.beginPath(); g.moveTo(x + 13, by - 7); g.lineTo(x + 19, by - 8.5 - kl * 1.6); g.lineTo(x + 13.6, by - 5.4); g.closePath(); g.fill(); g.beginPath(); g.moveTo(x + 13.6, by - 5.6); g.lineTo(x + 18.6, by - 5.4 + kl * 1.4); g.lineTo(x + 13, by - 4.2); g.closePath(); g.fill();
    g.fillStyle = '#20140c'; krug2(g, x + 10.4, by - 7, 1.1); g.fill();
    g.strokeStyle = '#5a3c2a'; g.lineWidth = .9; g.beginPath(); g.moveTo(x + 1, by + 5.6); g.lineTo(x + 1, by + 8.6); g.moveTo(x + 5, by + 5); g.lineTo(x + 5, by + 8); g.stroke();
    for (var i = 0; i < 2; i++) { var f = (t * .7 + i * .5) % 1, nx = x + 22 + i * 7 + f * 4, ny = by - 12 - f * 14; g.globalAlpha = 1 - f; g.fillStyle = m > .5 ? '#fff' : '#4b2e2b'; elipsa(g, nx, ny, 2.2, 1.6, -.4); g.fill(); g.fillRect(nx + 1.3, ny - 8, 1, 8); g.globalAlpha = 1; }
  }
  function leptirPrijatelj(g, x, y, t, m) {
    fenjer(g, { x: x - 6, y: y }, Math.max(m, .35), t);
    g.save(); g.translate(x + 12, y - 30 + Math.sin(t * 2.4) * 2.5); g.scale(1.9, 1.9); nocniLeptir(g, 0, 0, t * .22, false, 1);
    g.fillStyle = '#20140c'; krug2(g, -1, -2.6, .5); g.fill(); krug2(g, 1, -2.6, .5); g.fill(); g.restore();
  }
  function srna(g, x, y, t, m) {
    var b = 'rgb(' + mes([190, 128, 78], [124, 108, 136], m) + ')', b2 = 'rgb(' + mes([238, 222, 198], [182, 176, 200], m) + ')', gl = Math.sin(t * 1.3) * 1.2;
    g.strokeStyle = P.linija; g.lineWidth = 1; g.lineCap = 'round';
    g.fillStyle = b; [[-11, 0], [-6, 0], [7, 0], [11, 0]].forEach(function (n) { zaobljen(g, x + n[0] - 1.6, y - 17, 3.2, 17, 1.4); g.fill(); g.stroke(); });
    g.fillStyle = '#3a2a20'; [[-11, 0], [-6, 0], [7, 0], [11, 0]].forEach(function (n) { g.fillRect(x + n[0] - 1.6, y - 2.4, 3.2, 2.4); });
    g.fillStyle = b; elipsa(g, x, y - 22, 15, 8.5); g.fill(); g.stroke();
    g.fillStyle = b2; krug2(g, x - 14, y - 23, 3.6); g.fill(); elipsa(g, x + 1, y - 17.6, 9, 3); g.fill();
    g.fillStyle = b; g.beginPath(); g.moveTo(x + 8, y - 27); g.lineTo(x + 13, y - 40 + gl); g.lineTo(x + 19, y - 40 + gl); g.lineTo(x + 15, y - 22); g.closePath(); g.fill(); g.stroke();
    g.save(); g.translate(x + 13, y - 47 + gl); g.rotate(-.5); elipsa(g, 0, -4, 2.4, 6); g.fill(); g.stroke(); g.restore();
    g.save(); g.translate(x + 19, y - 47 + gl); g.rotate(.35); elipsa(g, 0, -4, 2.4, 6); g.fill(); g.stroke(); g.restore();
    elipsa(g, x + 18, y - 42 + gl, 7, 5.4, .25); g.fill(); g.stroke();
    g.fillStyle = b2; elipsa(g, x + 22.6, y - 40 + gl, 3, 2.4, .25); g.fill();
    g.fillStyle = '#20140c'; krug2(g, x + 18.6, y - 43.6 + gl, 1.4); g.fill(); krug2(g, x + 25, y - 40 + gl, 1.2); g.fill();
    g.fillStyle = 'rgba(255,255,255,.75)'; [[-6, -25], [-1, -27], [4, -24], [-9, -21]].forEach(function (k) { krug2(g, x + k[0], y + k[1], 1.1); g.fill(); });
  }
  // ---------- четврти свет: ветар ----------
  // Линије ветра и лишће. pomak је пут који је ветар прешао (igra.js га сабира), па се при замени све заустави и крене назад.
  // Цртају се само тамо где ветар дува, да се види и где је заветрина.
  var LISCE = ['#e07a2c', '#f0b040', '#c8482c', '#d99a2e'];
  function vetar(g, N, kam, m, t, pomak) {
    var W = kam.w + 100, H = kam.h + 20, i, x, y, k, st = m < .5 ? 1 : -1, jak = Math.abs(1 - 2 * m), S = root.Svet;
    function mod(a, b) { a %= b; return a < 0 ? a + b : a; }
    function duva(x, y) { return S.vetarGde(N, x, y) > 0 && !S.cvrsto(N, Math.floor(x / T), Math.floor(y / T)); }
    g.lineCap = 'round'; g.lineWidth = 1.7;
    for (i = 0; i < 11; i++) {
      x = kam.x - 50 + mod(slucaj(i + 3) * W + pomak * (1.5 + slucaj(i + 20) * .6) - kam.x, W); y = kam.y - 10 + mod(slucaj(i + 61) * H + i * H / 11 - kam.y, H);
      if (!duva(x, y)) continue; k = 26 + slucaj(i + 40) * 26;
      g.strokeStyle = 'rgba(' + mes([255, 255, 255], [178, 190, 240], m) + ',' + (.62 * jak * (1 - m * .3)).toFixed(3) + ')';
      g.beginPath(); g.moveTo(x - st * k, y + Math.sin(t * 2 + i) * 1.5); g.quadraticCurveTo(x - st * k * .5, y - 3, x, y);
      if (i % 3 === 0) { g.quadraticCurveTo(x + st * 9, y + 1, x + st * 9, y - 5); g.quadraticCurveTo(x + st * 8, y - 9, x + st * 4, y - 7); }
      g.stroke();
    }
    for (i = 0; i < 16; i++) {
      x = kam.x - 50 + mod(slucaj(i + 200) * W + pomak * (.8 + slucaj(i + 230) * .5) - kam.x, W); y = kam.y - 10 + mod(slucaj(i + 260) * H + i * H / 16 + Math.sin(t * 1.7 + i * 1.9) * 9 - kam.y, H);
      if (!duva(x, y)) continue;
      g.save(); g.translate(x, y); g.rotate(pomak * .03 + i); g.globalAlpha = .95 - m * .3; g.fillStyle = m > .5 ? ['#9a7a86', '#8f8aa8', '#a06a78', '#8a84a0'][i % 4] : LISCE[i % 4];
      g.beginPath(); g.moveTo(-4.4, 0); g.quadraticCurveTo(0, -3.6, 4.4, 0); g.quadraticCurveTo(0, 3.6, -4.4, 0); g.fill(); g.restore();
    }
    g.globalAlpha = 1;
  }
  // ветроказ: пругаста кеса на мотки, показује куда ветар дува
  function vetrokaz(g, d, m, t) {
    var y = d.y - 50, st = 1 - 2 * m, i, a, b, L = 31;
    g.strokeStyle = P.drvoT; g.lineWidth = 2.8; g.lineCap = 'round'; g.beginPath(); g.moveTo(d.x, d.y); g.lineTo(d.x, y - 6); g.stroke();
    g.strokeStyle = P.linija; g.lineWidth = .9;
    function tac(f) { return [d.x + st * f * L, y + (1 - Math.abs(st)) * f * 20 + Math.sin(t * 6 - f * 4) * 1.8 * f]; }
    for (i = 0; i < 5; i++) { a = tac(i / 5); b = tac((i + 1) / 5); var ra = 6.4 - i * .8, rb = 6.4 - (i + 1) * .8;
      g.fillStyle = i % 2 ? '#fff6ea' : '#e5364c'; g.beginPath(); g.moveTo(a[0], a[1] - ra); g.lineTo(b[0], b[1] - rb); g.lineTo(b[0], b[1] + rb); g.lineTo(a[0], a[1] + ra); g.closePath(); g.fill(); g.stroke(); }
    g.fillStyle = '#ffcc33'; krug2(g, d.x, y - 8, 2.6); g.fill(); g.stroke();
  }
  function stog(g, d, m) {
    var i, x, w = d.x1 - d.x0;
    g.fillStyle = 'rgb(' + mes([240, 200, 92], [122, 108, 120], m) + ')'; g.strokeStyle = 'rgb(' + mes([176, 128, 40], [70, 60, 90], m) + ')'; g.lineWidth = 1.2;
    zaobljen(g, d.x0 - 1, d.y - 1, w + 2, d.h + 1, 6); g.fill(); g.stroke();
    g.lineWidth = 1; g.beginPath(); for (i = 0; i < w / 5; i++) { x = d.x0 + 4 + i * 5; var y0 = d.y + 3 + slucaj(i + d.x0) * (d.h - 12); g.moveTo(x, y0); g.lineTo(x + 2 - slucaj(i) * 4, y0 + 7); } g.stroke();
    g.strokeStyle = 'rgb(' + mes([200, 90, 60], [110, 66, 96], m) + ')'; g.lineWidth = 2; g.beginPath(); g.moveTo(d.x0 + w * .28, d.y - 1); g.lineTo(d.x0 + w * .28, d.y + d.h); g.moveTo(d.x0 + w * .72, d.y - 1); g.lineTo(d.x0 + w * .72, d.y + d.h); g.stroke();
  }
  // змај: раван одозго (по њему се стоји), а доле шиљат; канап иде до кочића. Бледа испрекидана линија је пут на другу страну.
  var ZMAJ = [['#e5364c', '#ffcc33'], ['#3f7fd0', '#fff3d6'], ['#5aa84e', '#ffd84a'], ['#8a5cc8', '#ffb35a']];
  function zmaj(g, N, p, s, m, t) {
    var k = p.zm, cx = (p.x0 + p.x1) / 2, y = p.y0, w = k.w, b = ZMAJ[k.i % 4], i, na = s.lik === 'mracko' ? 1 : -1, tlo = root.Svet.cvrsto(N, Math.floor(k.x / T), Math.floor((k.y + 2) / T));
    g.strokeStyle = 'rgba(' + mes([110, 84, 96], [214, 216, 255], m) + ',.42)'; g.lineWidth = 1.5; g.lineCap = 'round'; g.setLineDash([2, 7]);
    g.beginPath(); for (i = 0; i <= 24; i++) { var u = k.u * (s.luk + (na - s.luk) * i / 24); g[i ? 'lineTo' : 'moveTo'](k.x + k.d * Math.sin(u), k.y - k.d * Math.cos(u)); } g.stroke(); g.setLineDash([5, 5]);
    if (Math.abs(na - s.luk) > .3) { var ex = k.x + k.d * Math.sin(k.u * na), ey = k.y - k.d * Math.cos(k.u); g.beginPath(); g.moveTo(ex - w / 2, ey + 1); g.lineTo(ex + w / 2, ey + 1); g.stroke(); }
    g.setLineDash([]);
    g.strokeStyle = P.drvoT; g.lineWidth = 4; g.beginPath(); g.moveTo(k.x, tlo ? k.y + 3 : N.dnoY); g.lineTo(k.x, k.y - 11); g.stroke();
    g.strokeStyle = 'rgba(' + mes([90, 70, 70], [210, 210, 240], m) + ',.9)'; g.lineWidth = 1.3; g.beginPath(); g.moveTo(k.x, k.y - 9); g.quadraticCurveTo((k.x + cx) / 2, (k.y + y) / 2 + 9, cx, y + 21); g.stroke();
    var vet = 1 - 2 * m; // репови вијоре низ ветар
    [p.x0 + 7, p.x1 - 7].forEach(function (rx, j) { g.strokeStyle = b[j ? 0 : 1]; g.lineWidth = 2.6; g.beginPath(); g.moveTo(rx, y + 6);
      for (i = 1; i <= 6; i++) g.lineTo(rx + vet * i * 2.6 + Math.sin(t * 5 - i * .9 + j) * 2.6, y + 6 + i * 4.6); g.stroke(); });
    g.lineJoin = 'round'; g.strokeStyle = P.linija; g.lineWidth = 1.3;
    g.fillStyle = b[0]; g.beginPath(); g.moveTo(p.x0, y); g.lineTo(p.x1, y); g.lineTo(p.x1 - 5, y + 7); g.lineTo(cx, y + 23); g.lineTo(p.x0 + 5, y + 7); g.closePath(); g.fill();
    g.fillStyle = b[1]; g.beginPath(); g.moveTo(cx - w * .24, y); g.lineTo(cx + w * .24, y); g.lineTo(cx, y + 23); g.closePath(); g.fill();
    if (m > .05) { g.fillStyle = 'rgba(24,22,70,' + (m * .32).toFixed(3) + ')'; g.beginPath(); g.moveTo(p.x0, y); g.lineTo(p.x1, y); g.lineTo(p.x1 - 5, y + 7); g.lineTo(cx, y + 23); g.lineTo(p.x0 + 5, y + 7); g.closePath(); g.fill(); }
    g.beginPath(); g.moveTo(p.x0, y); g.lineTo(p.x1, y); g.lineTo(p.x1 - 5, y + 7); g.lineTo(cx, y + 23); g.lineTo(p.x0 + 5, y + 7); g.closePath(); g.stroke();
    g.strokeStyle = '#fffdf0'; g.lineWidth = 2.6; g.beginPath(); g.moveTo(p.x0 + 2, y + 1.2); g.lineTo(p.x1 - 2, y + 1.2); g.stroke();
  }
  // падобран семена маслачка: танке длачице око средине
  function padobran(g, x, y, r, m, puna) {
    var i, n = puna ? 26 : 13, u;
    g.fillStyle = 'rgba(' + mes([255, 255, 255], [214, 220, 255], m) + ',' + (puna ? .5 : .34) + ')'; if (puna) { krug2(g, x, y, r); g.fill(); } else { g.beginPath(); g.arc(x, y, r, PI, 2 * PI); g.quadraticCurveTo(x, y - r * .35, x - r, y); g.fill(); }
    g.lineCap = 'round'; g.lineWidth = 1; g.strokeStyle = 'rgb(' + mes([150, 144, 158], [226, 230, 255], m) + ')'; g.beginPath();
    for (i = 0; i < n; i++) { u = puna ? i / n * 2 * PI : PI + (i + .5) / n * PI; g.moveTo(x, y); g.lineTo(x + Math.cos(u) * r, y + Math.sin(u) * r); } g.stroke();
    g.fillStyle = '#fff'; for (i = 0; i < n; i++) { u = puna ? i / n * 2 * PI : PI + (i + .5) / n * PI; krug2(g, x + Math.cos(u) * r, y + Math.sin(u) * r, 1.5); g.fill(); }
  }
  function maslacak(g, d, raste, m, t) {
    var x = d.x, y = d.y, nj = (1 - 2 * m) * 4 + Math.sin(t * 2.4 + x) * 1.6, vx = x + nj, vy = y - 42, f = raste > 0 ? 1 - raste / root.Svet.LEB.raste : 1;
    g.fillStyle = P.list; [[-13, -.35], [-8, -.9], [9, .9], [14, .35]].forEach(function (l) { g.save(); g.translate(x, y - 1); g.rotate(l[1]); elipsa(g, l[0] * .7, -1.5, 9, 2.6, 0); g.fill(); g.restore(); });
    g.strokeStyle = P.list; g.lineWidth = 2.6; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x, y - 24, vx, vy); g.stroke();
    if (f === 1) sjaj(g, vx, vy, 26, '255,255,235', .7 + .3 * Math.sin(t * 3));
    if (f > .25) padobran(g, vx, vy, 4 + 12 * f, m, true);
    g.fillStyle = 'rgb(' + mes([176, 140, 84], [120, 108, 130], m) + ')'; krug2(g, vx, vy, 3.6); g.fill();
  }
  // пахуља коју лик држи док лебди
  function pahulja(g, x, y, m, t) {
    var nj = Math.sin(t * 2.6) * 2;
    g.strokeStyle = 'rgb(' + mes([150, 144, 158], [226, 230, 255], m) + ')'; g.lineWidth = 1.6; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y - 40); g.lineTo(x + nj, y - 58); g.stroke();
    padobran(g, x + nj, y - 57, 21, m, false);
    g.strokeStyle = 'rgb(' + mes([150, 144, 158], [226, 230, 255], m) + ')'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(x - 9.5, y - 24); g.lineTo(x, y - 42); g.lineTo(x + 9.5, y - 24); g.stroke();
    g.fillStyle = '#a07040'; elipsa(g, x, y - 41, 1.9, 3.4); g.fill();
  }
  function vetruska(g, x, y, t, m) { // лебди у месту и маше крилима
    var by = y - 46 + Math.sin(t * 2) * 2, w = Math.sin(t * 15) * .32, b = 'rgb(' + mes([196, 116, 66], [130, 92, 116], m) + ')', b2 = 'rgb(' + mes([246, 224, 190], [184, 176, 200], m) + ')', s = 'rgb(' + mes([132, 146, 168], [104, 112, 152], m) + ')';
    g.strokeStyle = P.linija; g.lineWidth = 1; g.lineJoin = 'round';
    g.save(); g.translate(x, by); g.scale(1.15, 1.15);
    g.fillStyle = s; g.beginPath(); g.moveTo(6, 4); g.lineTo(17, 17); g.lineTo(12, 20); g.lineTo(7, 20); g.lineTo(1, 7); g.closePath(); g.fill(); g.stroke();
    g.strokeStyle = '#3a2c30'; g.lineWidth = 2; g.beginPath(); g.moveTo(16, 16); g.lineTo(7, 19.4); g.stroke(); g.strokeStyle = P.linija; g.lineWidth = 1;
    [-1, 1].forEach(function (k) { g.save(); g.translate(k * 3, -1); g.rotate(k * (-.35 + w)); g.fillStyle = b; g.beginPath(); g.moveTo(0, -3); g.quadraticCurveTo(k * 14, -10, k * 27, -4); g.lineTo(k * 24, 0); g.lineTo(k * 20, 1); g.lineTo(k * 16, 3.4); g.lineTo(k * 11, 4.4); g.lineTo(0, 5); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = '#5a4048'; g.beginPath(); g.moveTo(k * 17, -7); g.lineTo(k * 27, -4); g.lineTo(k * 24, 0); g.lineTo(k * 19, .8); g.closePath(); g.fill(); g.restore(); });
    g.fillStyle = b2; elipsa(g, 1, 4, 5.6, 9, -.25); g.fill(); g.stroke();
    g.fillStyle = '#8a5a3c'; [[-1, 2], [2.4, 4], [0, 7], [3.4, 8.4]].forEach(function (q) { krug2(g, q[0], q[1], .9); g.fill(); });
    g.fillStyle = s; krug2(g, -2.6, -7, 5.4); g.fill(); g.stroke(); g.fillStyle = b2; elipsa(g, -4, -4.8, 3, 2.2); g.fill();
    g.fillStyle = '#e8b23a'; g.beginPath(); g.moveTo(-7.4, -7.4); g.quadraticCurveTo(-11.4, -7, -10, -3.4); g.lineTo(-7, -5); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#ffd84a'; krug2(g, -4, -8, 1.9); g.fill(); g.fillStyle = '#20140c'; krug2(g, -4.1, -8, 1.2); g.fill();
    g.restore();
  }
  function paucic(g, x, y, t, m) { // паучић на свиленој нити коју носи ветар
    var nj = (1 - 2 * m) * 7 + Math.sin(t * 1.7) * 3, px = x + nj, py = y - 25 + Math.sin(t * 2.3) * 1.2;
    g.fillStyle = P.stablo; g.fillRect(x - 21, y - 66, 4.4, 66); zaobljen(g, x - 23, y - 68, 32, 4.4, 2); g.fill(); g.fillStyle = P.krosnja2; elipsa(g, x + 9, y - 69, 6, 3, -.3); g.fill(); g.fillStyle = P.krosnja; elipsa(g, x - 25, y - 61, 6, 3, .6); g.fill();
    g.strokeStyle = 'rgba(' + mes([140, 132, 150], [230, 232, 255], m) + ',.9)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x + 2, y - 64); g.quadraticCurveTo(x + 1, y - 46, px, py - 8); g.stroke();
    g.strokeStyle = '#4a3428'; g.lineWidth = 1.5; g.lineCap = g.lineJoin = 'round';
    [-1, 1].forEach(function (k) { for (var i = 0; i < 4; i++) { var a = -7 + i * 4.4, u = Math.sin(t * 5 + i + k) * .9; g.beginPath(); g.moveTo(px + k * 5, py + a * .35); g.lineTo(px + k * 12, py + a - 3 + u); g.lineTo(px + k * 15.4, py + a + 4 + u); g.stroke(); } });
    g.fillStyle = 'rgb(' + mes([150, 104, 74], [116, 96, 128], m) + ')'; g.strokeStyle = P.linija; g.lineWidth = 1.1; krug2(g, px, py, 9); g.fill(); g.stroke();
    g.fillStyle = 'rgba(255,240,210,.5)'; elipsa(g, px, py - 4.6, 4, 1.8); g.fill();
    g.fillStyle = '#fff'; krug2(g, px - 3.2, py + .4, 2.7); g.fill(); krug2(g, px + 3.2, py + .4, 2.7); g.fill(); g.fillStyle = '#20140c'; krug2(g, px - 2.8, py + .8, 1.4); g.fill(); krug2(g, px + 3.6, py + .8, 1.4); g.fill();
    g.strokeStyle = '#3a2418'; g.lineWidth = .9; g.beginPath(); g.arc(px, py + 3.4, 2.6, .15 * PI, .85 * PI); g.stroke();
  }
  function lasta(g, x, y, t, m) {
    g.strokeStyle = P.stablo; g.lineWidth = 3.4; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - 20, y); g.lineTo(x - 20, y - 26); g.quadraticCurveTo(x - 18, y - 31, x + 20, y - 31); g.stroke();
    var by = y - 41 + Math.sin(t * 3) * .5, b = 'rgb(' + mes([44, 66, 128], [58, 66, 124], m) + ')', b2 = 'rgb(' + mes([252, 244, 230], [196, 194, 220], m) + ')';
    g.strokeStyle = P.linija; g.lineWidth = 1; g.lineJoin = 'round'; g.fillStyle = b;
    g.beginPath(); g.moveTo(x - 4, by); g.lineTo(x - 25, by + 15); g.lineTo(x - 11, by + 8.6); g.lineTo(x - 21, by + 21); g.lineTo(x + 1, by + 7); g.closePath(); g.fill(); g.stroke(); // рачваст реп
    g.fillStyle = b2; elipsa(g, x + 3, by + 1, 11, 8, -.5); g.fill(); g.stroke();
    g.fillStyle = b; g.beginPath(); g.moveTo(x + 8, by - 8); g.quadraticCurveTo(x - 6, by - 8, x - 17, by + 10); g.quadraticCurveTo(x - 2, by + 8, x + 6, by - 1); g.closePath(); g.fill(); g.stroke();
    krug2(g, x + 11, by - 8, 6.6); g.fill(); g.stroke();
    g.fillStyle = '#c8482c'; g.beginPath(); g.arc(x + 11.6, by - 7.4, 5.4, -.1 * PI, .62 * PI); g.closePath(); g.fill();
    g.fillStyle = '#3a3030'; g.beginPath(); g.moveTo(x + 16.6, by - 9.4); g.lineTo(x + 22, by - 7.4); g.lineTo(x + 16.6, by - 6); g.closePath(); g.fill();
    g.fillStyle = '#fff'; krug2(g, x + 13, by - 10, 1.9); g.fill(); g.fillStyle = '#20140c'; krug2(g, x + 13.4, by - 10, 1.1); g.fill();
    g.strokeStyle = '#5a3c2a'; g.lineWidth = 1.1; g.beginPath(); g.moveTo(x + 2, by + 8); g.lineTo(x + 2, by + 10); g.moveTo(x + 6, by + 7); g.lineTo(x + 6, by + 10); g.stroke();
  }
  function roda(g, x, y, t, m) {
    var b = 'rgb(' + mes([255, 255, 255], [208, 208, 232], m) + ')', gl = Math.sin(t * 1.2) * 1.4, by = y - 34;
    g.strokeStyle = '#d8442e'; g.lineWidth = 2.2; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(x + 1, by + 6); g.lineTo(x + 1, y - 1); g.lineTo(x + 6, y - .6); g.moveTo(x - 4, by + 6); g.lineTo(x - 10, y - 15); g.lineTo(x - 1, y - 14); g.stroke();
    g.strokeStyle = P.linija; g.lineWidth = 1.1; g.fillStyle = '#2c2836'; g.beginPath(); g.moveTo(x - 6, by - 4); g.lineTo(x - 23, by + 7); g.lineTo(x - 5, by + 7); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = b; elipsa(g, x - 1, by, 13, 8.4, -.2); g.fill(); g.stroke();
    g.fillStyle = '#2c2836'; g.beginPath(); g.moveTo(x - 1, by + 1); g.quadraticCurveTo(x - 11, by - 1, x - 20, by + 6); g.quadraticCurveTo(x - 8, by + 8, x + 1, by + 5); g.closePath(); g.fill();
    g.fillStyle = b; g.beginPath(); g.moveTo(x + 5, by - 5); g.quadraticCurveTo(x + 13, by - 14, x + 7, by - 26 + gl); g.lineTo(x + 13, by - 28 + gl); g.quadraticCurveTo(x + 20, by - 12, x + 10, by + 4); g.closePath(); g.fill(); g.stroke();
    krug2(g, x + 11, by - 29 + gl, 5.6); g.fill(); g.stroke();
    g.fillStyle = '#d8442e'; g.beginPath(); g.moveTo(x + 15.6, by - 31.6 + gl); g.lineTo(x + 36, by - 25 + gl); g.lineTo(x + 15.4, by - 26 + gl); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#20140c'; krug2(g, x + 12.6, by - 30.4 + gl, 1.4); g.fill();
  }
  // ---------- пети свет: крај зиме ----------
  function snezniVrh(g, d) { // бела капа на бору
    var v = d.v === 3 ? 2 : d.v === 2 ? 1.3 : 1, i; g.fillStyle = P.sneg;
    for (i = 0; i < 3; i++) { var by = d.y - 12 * v - i * 17 * v, bw = (21 - i * 5) * v, k = i === 2 ? .62 : .4;
      g.beginPath(); g.moveTo(d.x, by - 26 * v); g.lineTo(d.x + bw * k, by - 26 * v * (1 - k)); g.quadraticCurveTo(d.x + bw * k * .6, by - 26 * v * (1 - k) - 1, d.x + bw * k * .4, by - 26 * v * (1 - k) + 4); g.quadraticCurveTo(d.x + 1, by - 26 * v * (1 - k) - 1, d.x - bw * k * .4, by - 26 * v * (1 - k) + 4); g.lineTo(d.x - bw * k, by - 26 * v * (1 - k)); g.closePath(); g.fill(); }
  }
  function sneg(g, q) {
    var x, w; g.fillStyle = P.sneg; g.beginPath(); g.moveTo(q.x0 - 2, q.y + 7); g.quadraticCurveTo(q.x0 - 1, q.y - 3, q.x0 + 8, q.y - 3);
    for (x = q.x0 + 8; x < q.x1 - 8; x += 14) { w = Math.min(14, q.x1 - 8 - x); g.quadraticCurveTo(x + w / 2, q.y - 5 - slucaj(x) * 2, x + w, q.y - 3); }
    g.quadraticCurveTo(q.x1 + 1, q.y - 3, q.x1 + 2, q.y + 7);
    for (x = q.x1; x > q.x0; x -= 12) g.quadraticCurveTo(x - 6, q.y + 10 + slucaj(x + 3) * 5, Math.max(q.x0 - 2, x - 12), q.y + 7);
    g.closePath(); g.fill(); g.strokeStyle = P.snegT; g.lineWidth = 1.2; g.beginPath(); for (x = q.x0 + 10; x < q.x1 - 10; x += 21) { g.moveTo(x, q.y + 2); g.lineTo(x + 8, q.y + 2); } g.stroke();
  }
  // пукотине: v од 0 (цело) до 1 (пред попуштање); исте су за исто место
  function pukotine(g, x0, x1, y, h, v, sem) {
    if (v <= .05) return; var n = Math.max(2, Math.round((x1 - x0) / 26)), i; g.strokeStyle = 'rgba(60,96,150,' + (.35 + v * .5).toFixed(2) + ')'; g.lineWidth = .8 + v * .7; g.beginPath();
    for (i = 0; i < n * v; i++) { var x = x0 + (x1 - x0) * ((i * .618 + .2) % 1), k = 5 + v * 8 * slucaj(i + sem); g.moveTo(x, y + 1); g.lineTo(x + 3, y + h * .45); g.lineTo(x - 2, y + h - 1); g.moveTo(x + 3, y + h * .45); g.lineTo(x + 3 + k, y + h * .7); g.moveTo(x, y + 1); g.lineTo(x - k, y + h * .5); } g.stroke();
  }
  function plocaLeda(g, x0, x1, y, d, drzi, m, t, preostalo, sem) { // d: дебљина 0–1; preostalo: секунди до попуштања (дању)
    var nosi = d > drzi, v = nosi ? (d - drzi) / (1 - drzi) : d / drzi, h = nosi ? 6 + 6 * v : 2 + 2 * v, i, dr = 0;
    if (nosi && m < .5 && preostalo < .8) dr = Math.sin(t * 70) * 1.2 * (1 - preostalo / .8);
    if (!nosi) { // танак лед: провидан и светлуца, не носи
      g.fillStyle = 'rgba(210,236,255,' + (.10 + .3 * v).toFixed(3) + ')'; g.fillRect(x0, y, x1 - x0, h); g.strokeStyle = 'rgba(255,255,255,' + (.2 + .5 * v).toFixed(3) + ')'; g.lineWidth = 1; g.setLineDash([4, 6]); g.beginPath(); g.moveTo(x0 + 2, y + .5); g.lineTo(x1 - 2, y + .5); g.stroke(); g.setLineDash([]);
      if (v > .1) for (i = x0 + 9; i < x1; i += 23) { var bl = Math.sin(t * 3 + i); if (bl > .4) { g.fillStyle = 'rgba(255,255,255,' + (v * bl).toFixed(2) + ')'; zvezda(g, i, y + 1, 2.6, 0); g.fill(); } }
      return;
    }
    g.save(); g.translate(dr, Math.abs(dr) * .5);
    g.fillStyle = 'rgba(' + mes([150, 200, 236], [112, 140, 206], m) + ',' + (.5 + .5 * v).toFixed(2) + ')'; zaobljen(g, x0 + .5, y, x1 - x0 - 1, h, 3); g.fill();
    g.fillStyle = 'rgba(' + mes([252, 254, 255], [214, 226, 255], m) + ',' + (.72 + .28 * v).toFixed(2) + ')'; zaobljen(g, x0 + .5, y - .5, x1 - x0 - 1, 3 + 3 * v, 2.4); g.fill();
    if (m < .5) pukotine(g, x0 + 4, x1 - 4, y, h, 1 - v, sem); else { g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 1; g.beginPath(); for (i = x0 + 10; i < x1 - 8; i += 26) { g.moveTo(i, y + 2.4); g.lineTo(i + 7, y + 2.4); } g.stroke(); }
    if (m < .5) for (i = x0 + 12; i < x1 - 4; i += 31) { var k = (t * 1.3 + slucaj(i)) % 1; g.fillStyle = 'rgba(120,190,236,' + (1 - k).toFixed(2) + ')'; elipsa(g, i, y + h + 1 + k * 7, 1.1, 1.9); g.fill(); } // капље
    g.restore();
  }
  function ledeniceDole(g, x0, x1, y, m) { if (m < .3) return; g.fillStyle = 'rgba(214,232,255,' + (m * .9).toFixed(2) + ')'; for (var x = x0 + 4, i = 0; x < x1 - 3; x += 7, i++) { var h = 5 + slucaj(i + Math.round(x1 - x0)) * 6; g.beginPath(); g.moveTo(x - 2, y); g.lineTo(x + 2, y); g.lineTo(x, y + h); g.closePath(); g.fill(); } }
  function santa(g, N, q, p, s, m, t) {
    if (p.x1 - p.x0 < 1) return; var d = p.deb < 0 ? 1 : s.deb[p.deb], x0 = p.cela, x1 = p.cela + q.sir, njih = m < .5 ? Math.sin(t * 2.4 + x0 * .02) * .7 : 0; if (d <= 0) return;
    g.save(); g.beginPath(); g.rect(q.x0 - 1, q.y - 40, q.x1 - q.x0 + 2, 80); g.clip(); g.translate(0, njih);
    if (p.deb >= 0) plocaLeda(g, x0, x1, q.y, d, N.led.drzi, m, t, (d - N.led.drzi) * N.led.topi, p.i);
    else { g.fillStyle = 'rgb(' + mes([150, 200, 236], [112, 140, 206], m) + ')'; zaobljen(g, x0 + 1, q.y, q.sir - 2, 12, 4); g.fill(); g.fillStyle = 'rgb(' + mes([252, 254, 255], [214, 226, 255], m) + ')'; zaobljen(g, x0 + 1, q.y - .5, q.sir - 2, 6.5, 3); g.fill(); }
    if (d > (N.led ? N.led.drzi : 0)) { ledeniceDole(g, x0 + 2, x1 - 2, q.y + 10, m); if (m < .5) { g.strokeStyle = P.voda2; g.lineWidth = 1.4; var st = q.brz > 0 ? 1 : -1, r = st > 0 ? x0 : x1; g.beginPath(); g.moveTo(r - st * 3, q.y + 5); g.lineTo(r - st * 13, q.y + 6); g.moveTo(r - st * 5, q.y + 10); g.lineTo(r - st * 18, q.y + 11); g.stroke(); } } // траг у води
    g.restore();
  }
  function tocak(g, N, q, m, t) {
    var i, p, x = q.x, y = q.y, u = 0, dno = N.voda.length ? q.y + q.R + T + 30 : y; p = N.povrsi[q.prva]; u = Math.atan2((p.x0 + p.x1) / 2 - x, y - p.y0);
    g.strokeStyle = P.drvoT; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 20, dno); g.moveTo(x, y); g.lineTo(x + 20, dno); g.stroke();
    g.strokeStyle = P.drvo; g.lineWidth = 5; krug2(g, x, y, q.R - 13); g.stroke(); g.strokeStyle = P.drvoT; g.lineWidth = 1.2; krug2(g, x, y, q.R - 10); g.stroke(); krug2(g, x, y, q.R - 16); g.stroke();
    for (i = 0; i < q.n; i++) { var a = u + i * 2 * PI / q.n; p = N.povrsi[q.prva + i]; g.strokeStyle = P.drvoT; g.lineWidth = 3.6; g.beginPath(); g.moveTo(x, y); g.lineTo((p.x0 + p.x1) / 2, p.y0 + 4); g.stroke(); }
    for (i = 0; i < q.n; i++) { p = N.povrsi[q.prva + i]; g.fillStyle = P.drvo; g.strokeStyle = P.drvoT; g.lineWidth = 1.4; zaobljen(g, p.x0, p.y0, q.sir, 7, 2.4); g.fill(); g.stroke(); g.beginPath(); g.moveTo(p.x0 + q.sir * .33, p.y0 + 1); g.lineTo(p.x0 + q.sir * .33, p.y0 + 6); g.moveTo(p.x0 + q.sir * .67, p.y0 + 1); g.lineTo(p.x0 + q.sir * .67, p.y0 + 6); g.lineWidth = .8; g.stroke();
      if (m > .3) { g.fillStyle = 'rgba(224,238,255,' + (m * .85).toFixed(2) + ')'; g.fillRect(p.x0 + 1, p.y0 - .6, q.sir - 2, 2.2); ledeniceDole(g, p.x0 + 3, p.x1 - 3, p.y0 + 7, m); }
      else { var k = (t * 1.6 + i * .37) % 1; g.fillStyle = 'rgba(150,206,240,' + (.9 - k * .9).toFixed(2) + ')'; elipsa(g, p.x0 + 6, p.y0 + 9 + k * 16, 1.3, 2.4); g.fill(); elipsa(g, p.x1 - 8, p.y0 + 9 + ((k + .5) % 1) * 16, 1.3, 2.4); g.fill(); } }
    g.fillStyle = P.drvo; g.strokeStyle = P.drvoT; g.lineWidth = 2; krug2(g, x, y, 8); g.fill(); g.stroke(); g.fillStyle = P.drvoT; krug2(g, x, y, 3); g.fill();
    if (m < .5) for (i = 0; i < 6; i++) { var z = (t * 1.4 + slucaj(i)) % 1; g.fillStyle = 'rgba(232,246,255,' + (.8 - z * .8).toFixed(2) + ')'; krug2(g, x - 26 + i * 10 + z * 6, y + q.R + 24 - Math.sin(z * PI) * 13, 1.8); g.fill(); }
  }
  function mlin(g, d, m) { // воденица: камен доле, дрво горе, сламнат кров
    var x = d.x, y = d.y, i;
    g.fillStyle = 'rgb(' + mes([178, 172, 168], [84, 80, 112], m) + ')'; g.strokeStyle = P.linija; g.lineWidth = 1.5; zaobljen(g, x - 40, y - 30, 80, 30, 3); g.fill(); g.stroke();
    g.fillStyle = 'rgba(60,50,60,.2)'; for (i = 0; i < 9; i++) { zaobljen(g, x - 35 + (i % 5) * 15 + (i > 4 ? 7 : 0), y - (i > 4 ? 13 : 25), 10, 7, 2); g.fill(); }
    g.fillStyle = P.drvo; zaobljen(g, x - 37, y - 60, 74, 31, 2); g.fill(); g.stroke(); g.strokeStyle = P.drvoT; g.lineWidth = .9; g.beginPath(); for (i = 1; i < 7; i++) { g.moveTo(x - 37 + i * 10.6, y - 59); g.lineTo(x - 37 + i * 10.6, y - 30); } g.stroke();
    g.strokeStyle = P.linija; g.lineWidth = 1.5; g.fillStyle = 'rgb(' + mes([196, 158, 92], [92, 78, 104], m) + ')'; g.beginPath(); g.moveTo(x - 48, y - 57); g.lineTo(x - 22, y - 92); g.lineTo(x + 22, y - 92); g.lineTo(x + 48, y - 57); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = P.sneg; g.beginPath(); g.moveTo(x - 29, y - 83); g.lineTo(x - 22, y - 93); g.lineTo(x + 22, y - 93); g.lineTo(x + 29, y - 83); g.quadraticCurveTo(x + 18, y - 78, x + 9, y - 84); g.quadraticCurveTo(x, y - 77, x - 10, y - 84); g.quadraticCurveTo(x - 20, y - 78, x - 29, y - 83); g.fill();
    sjaj(g, x + 14, y - 46, 20, '255,226,130', .4 + m); g.fillStyle = '#ffe58a'; zaobljen(g, x + 7, y - 53, 14, 14, 2); g.fill(); g.stroke(); g.fillStyle = P.drvoT; zaobljen(g, x - 25, y - 50, 16, 50, 3); g.fill(); g.stroke();
  }
  // хлад: сенка борова, само дању
  function hlad(g, q, kam, m, tlo) {
    if (m > .95) return;
    if (q.x1 - q.x0 < 200) { // под једним бором: сенка на тлу
      var cx = (q.x0 + q.x1) / 2, w = (q.x1 - q.x0) / 2; g.fillStyle = 'rgba(24,40,70,' + (.4 * (1 - m)).toFixed(3) + ')'; elipsa(g, cx, tlo + 2, w, 7); g.fill(); elipsa(g, cx, tlo + 2, w * .7, 4.5); g.fill(); return;
    } var gr = g.createLinearGradient(q.x0 - 14, 0, q.x1 + 14, 0), a = (.26 * (1 - m)).toFixed(3), z = 14 / (q.x1 - q.x0 + 28);
    gr.addColorStop(0, 'rgba(30,50,96,0)'); gr.addColorStop(Math.min(.49, z * 2), 'rgba(30,50,96,' + a + ')'); gr.addColorStop(Math.max(.51, 1 - z * 2), 'rgba(30,50,96,' + a + ')'); gr.addColorStop(1, 'rgba(30,50,96,0)'); g.fillStyle = gr; g.fillRect(q.x0 - 14, kam.y - 10, q.x1 - q.x0 + 28, kam.h + 20);
  }
  function granje(g, q, kam, t) { // боре се наднеле над воду: гране са врха слике, да се види одакле хлад
    for (var x = q.x0 + 6, i = 0; x < q.x1; x += 30, i++) { if (x < kam.x - 40 || x > kam.x + kam.w + 40) continue; var y = kam.y - 6, d = 40 + slucaj(i + 3) * 26, n = Math.sin(t * .8 + i) * 2; g.fillStyle = i % 2 ? P.bor2 : P.bor; g.beginPath(); g.moveTo(x - 26, y); g.lineTo(x + n, y + d); g.lineTo(x + 26, y); g.closePath(); g.fill(); g.fillStyle = P.sneg; g.beginPath(); g.moveTo(x - 24, y); g.quadraticCurveTo(x, y + 15, x + 24, y); g.fill(); }
  }
  function kapija(g, d, m) {
    if (!d.vis) { g.fillStyle = P.drvo; g.strokeStyle = P.drvoT; g.lineWidth = 1.5; krug2(g, d.x, d.y - 6, 7); g.fill(); g.stroke(); g.lineWidth = .9; krug2(g, d.x, d.y - 6, 4.2); g.stroke(); krug2(g, d.x, d.y - 6, 1.7); g.stroke(); return; } // балван
    var x = d.x, y = d.y, v = d.vis, i; g.fillStyle = 'rgb(' + mes([176, 170, 172], [86, 82, 118], m) + ')'; g.strokeStyle = P.linija; g.lineWidth = 1.5;
    g.beginPath(); g.moveTo(x - 38, y); g.lineTo(x - 38, y - v - 6); g.quadraticCurveTo(x - 30, y - v - 24, x, y - v - 24); g.quadraticCurveTo(x + 30, y - v - 24, x + 38, y - v - 6); g.lineTo(x + 38, y); g.lineTo(x + 25, y); g.lineTo(x + 25, y - v + 12); g.quadraticCurveTo(x + 22, y - v, x, y - v); g.quadraticCurveTo(x - 22, y - v, x - 25, y - v + 12); g.lineTo(x - 25, y); g.closePath(); g.fill(); g.stroke();
    g.strokeStyle = 'rgba(60,50,70,.35)'; g.lineWidth = 1; g.beginPath(); for (i = -3; i <= 3; i++) { g.moveTo(x + i * 7, y - v - 1); g.lineTo(x + i * 10, y - v - 22); } for (i = 1; i < 3; i++) { g.moveTo(x - 38, y - i * 14); g.lineTo(x - 25, y - i * 14); g.moveTo(x + 25, y - i * 14); g.lineTo(x + 38, y - i * 14); } g.stroke();
    g.fillStyle = P.sneg; g.beginPath(); g.moveTo(x - 33, y - v - 14); g.quadraticCurveTo(x, y - v - 36, x + 33, y - v - 14); g.quadraticCurveTo(x, y - v - 25, x - 33, y - v - 14); g.fill();
  }
  function grudva(g, N, s, i, m, t) {
    var j = i * 4, x = s.gr[j], y = s.gr[j + 1], r = s.gr[j + 2]; if (!r) return; var cy = y - r, u = x / r, S = root.Svet, k;
    var na = S.naSnegu(N, x, y), hl = S.uHladu(N, x), topi = m < .5 && !na && !hl && r > N.gr.min + .1;
    if (topi) { g.fillStyle = 'rgba(70,110,150,.35)'; elipsa(g, x - r * .3, y + 1.5, r * 1.4, 2.4); g.fill(); }
    g.fillStyle = 'rgb(' + mes([250, 253, 255], [196, 210, 248], m) + ')'; g.strokeStyle = 'rgb(' + mes([138, 172, 210], [92, 108, 170], m) + ')'; g.lineWidth = 1.6; krug2(g, x, cy, r); g.fill(); g.stroke();
    g.fillStyle = 'rgba(' + mes([176, 206, 236], [128, 148, 214], m) + ',.6)'; g.beginPath(); g.arc(x, cy, r - 1, .1 * PI, .9 * PI); g.quadraticCurveTo(x, cy + r * .75, x + (r - 1) * Math.cos(.1 * PI), cy + (r - 1) * Math.sin(.1 * PI)); g.fill();
    g.strokeStyle = 'rgba(' + mes([150, 184, 220], [110, 126, 190], m) + ',.9)'; g.lineWidth = 1.3; g.beginPath(); for (k = 0; k < 3; k++) { var a = u + k * 2.1; g.moveTo(x + Math.cos(a) * r * .8, cy + Math.sin(a) * r * .8); g.quadraticCurveTo(x + Math.cos(a + .7) * r * .75, cy + Math.sin(a + .7) * r * .75, x + Math.cos(a + 1.1) * r * .35, cy + Math.sin(a + 1.1) * r * .35); } g.stroke(); // намотаји се окрећу
    if (topi) for (k = 0; k < 3; k++) { var z = (t * 1.5 + k * .33) % 1; g.fillStyle = 'rgba(110,180,230,' + (1 - z).toFixed(2) + ')'; elipsa(g, x + (k - 1) * r * .7, cy + r * (.3 + z * .7), 1.4, 2.4); g.fill(); }
    if (m > .4) { g.strokeStyle = 'rgba(255,255,255,' + m.toFixed(2) + ')'; g.lineWidth = 2; g.beginPath(); g.arc(x, cy, r * .72, 1.15 * PI, 1.45 * PI); g.stroke(); g.fillStyle = '#fff'; zvezda(g, x + r * .45, cy - r * .45, 3, 0); g.fill(); }
  }
  function saran(g, x, y, t, m) { // рупа у леду, а из ње вири шаран
    var by = y - 13 + Math.sin(t * 2) * 1.6, b = 'rgb(' + mes([226, 160, 66], [138, 110, 130], m) + ')';
    g.fillStyle = 'rgb(' + mes([214, 236, 250], [150, 170, 226], m) + ')'; elipsa(g, x, y - 1, 27, 7); g.fill(); g.fillStyle = 'rgb(' + mes([70, 140, 196], [30, 46, 106], m) + ')'; elipsa(g, x, y - 1, 20, 4.6); g.fill();
    g.save(); g.beginPath(); g.rect(x - 40, y - 70, 80, 70); g.clip(); g.strokeStyle = P.linija; g.lineWidth = 1.2; g.lineJoin = 'round'; g.fillStyle = 'rgb(' + mes([196, 104, 46], [112, 84, 116], m) + ')'; g.beginPath(); g.moveTo(x - 9, by - 17); g.lineTo(x - 22, by - 14); g.lineTo(x - 20, by - 6); g.lineTo(x - 23, by); g.lineTo(x - 13, by + 6); g.closePath(); g.fill(); g.stroke(); g.beginPath(); g.moveTo(x + 11, by - 4); g.lineTo(x + 23, by - 2 + Math.sin(t * 5) * 2); g.lineTo(x + 13, by + 6); g.closePath(); g.fill(); g.stroke(); g.fillStyle = b;
    g.beginPath(); g.moveTo(x - 12, y + 6); g.quadraticCurveTo(x - 15, by - 12, x - 3, by - 24); g.quadraticCurveTo(x + 4, by - 28, x + 9, by - 22); g.quadraticCurveTo(x + 17, by - 8, x + 12, y + 6); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = 'rgba(255,240,200,.55)'; g.beginPath(); g.moveTo(x + 4, y + 4); g.quadraticCurveTo(x + 14, by - 6, x + 8, by - 18); g.quadraticCurveTo(x + 2, by - 6, x + 1, y + 4); g.fill();
    g.strokeStyle = 'rgba(130,80,30,.5)'; g.lineWidth = 1; g.beginPath(); [[-6, 2], [-1, 6], [-7, 9], [0, -1]].forEach(function (q) { g.moveTo(x + q[0] - 3, by + q[1]); g.quadraticCurveTo(x + q[0], by + q[1] + 3.4, x + q[0] + 3, by + q[1]); }); g.stroke(); g.restore();
    g.fillStyle = '#fff'; krug2(g, x + 1.6, by - 14, 3.5); g.fill(); g.fillStyle = '#20140c'; krug2(g, x + 2.6, by - 14, 1.9); g.fill();
    g.strokeStyle = '#7a4a1e'; g.lineWidth = 1.3; g.beginPath(); g.arc(x + 6, by - 20.4, 3, .1 * PI, .8 * PI); g.stroke(); g.lineWidth = 1; g.beginPath(); g.moveTo(x + 9.6, by - 19); g.quadraticCurveTo(x + 14, by - 17, x + 13, by - 12); g.stroke();
    g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 1; [0, 1].forEach(function (k) { var z = (t * .5 + k * .5) % 1; krug2(g, x + 15 + k * 3, by - 22 - z * 16, 1.6 + z); g.stroke(); });
  }
  // Снешко: глава је полупречника gl (0 док је нема). mere: [најмања, највећа] глава, цртају се тачкасто док је чека.
  function snesko(g, x, y, t, m, gl, mere) {
    var b = 'rgb(' + mes([252, 254, 255], [200, 212, 248], m) + ')', l = 'rgb(' + mes([138, 172, 210], [92, 108, 170], m) + ')', vr = y - 61;
    g.strokeStyle = '#7a4a2a'; g.lineWidth = 2.6; g.lineCap = 'round'; [-1, 1].forEach(function (k) { var ma = k > 0 && gl ? Math.sin(t * 6) * 5 : 0; g.beginPath(); g.moveTo(x + k * 13, y - 46); g.lineTo(x + k * 30, y - 58 - ma); g.lineTo(x + k * 34, y - 66 - ma); g.moveTo(x + k * 30, y - 58 - ma); g.lineTo(x + k * 37, y - 58 - ma); g.stroke(); });
    g.fillStyle = b; g.strokeStyle = l; g.lineWidth = 1.5; krug2(g, x, y - 18, 20); g.fill(); g.stroke(); krug2(g, x, y - 46, 16); g.fill(); g.stroke();
    g.fillStyle = '#3a3040'; [-52, -45, -38].forEach(function (q) { krug2(g, x + 1, y + q, 1.9); g.fill(); });
    if (gl) { var cy = vr - gl * .8, k = gl / 16; g.fillStyle = b; g.strokeStyle = l; krug2(g, x, cy, gl); g.fill(); g.stroke();
      g.fillStyle = '#20140c'; krug2(g, x - 5 * k, cy - 3 * k, 2); g.fill(); krug2(g, x + 5 * k, cy - 3 * k, 2); g.fill(); g.strokeStyle = '#20140c'; g.lineWidth = 1.4; g.beginPath(); g.arc(x, cy + 2 * k, 6.4 * k, .15 * PI, .85 * PI); g.stroke();
      g.fillStyle = '#f08a24'; g.beginPath(); g.moveTo(x - 1.5, cy - 1); g.lineTo(x - 15 * k, cy + 2.6 * k); g.lineTo(x - 1.5, cy + 3); g.closePath(); g.fill();
      g.fillStyle = '#2f55ad'; g.strokeStyle = P.linija; g.lineWidth = 1.2; zaobljen(g, x - 11 * k, cy - gl - 13, 22 * k, 16, 2); g.fill(); g.stroke(); zaobljen(g, x - 17 * k, cy - gl * .88, 34 * k, 4.4, 2); g.fill(); g.stroke();
      g.strokeStyle = '#e5364c'; g.lineWidth = 5; g.beginPath(); g.moveTo(x - 11, vr + 2); g.quadraticCurveTo(x, vr + 7, x + 11, vr + 2); g.moveTo(x + 7, vr + 4); g.lineTo(x + 9, vr + 16); g.stroke();
    } else if (mere) { g.lineWidth = 1.8; g.setLineDash([3, 4]); g.strokeStyle = 'rgb(' + mes([47, 85, 173], [214, 222, 255], m) + ')'; mere.forEach(function (r) { krug2(g, x, vr - r * .8, r); g.stroke(); }); g.setLineDash([]);
      g.fillStyle = '#2f55ad'; g.strokeStyle = P.linija; g.lineWidth = 1.2; zaobljen(g, x + 25, y - 80, 16, 12, 2); g.fill(); g.stroke(); zaobljen(g, x + 21, y - 70, 24, 4, 2); g.fill(); g.stroke(); } // шешир чека на руци
  }
  function vodenkos(g, x, y, t, m) { // мрка птица беле прсасте кецеље, клања се на камену
    var kl = Math.max(0, Math.sin(t * 4)) * 3, by = y - 21 + kl, b = 'rgb(' + mes([92, 66, 54], [70, 60, 92], m) + ')';
    g.fillStyle = 'rgb(' + mes([150, 154, 164], [78, 82, 122], m) + ')'; g.strokeStyle = P.linija; g.lineWidth = 1.1; g.beginPath(); g.moveTo(x - 20, y); g.quadraticCurveTo(x - 17, y - 9, x - 3, y - 10); g.quadraticCurveTo(x + 15, y - 10, x + 19, y); g.closePath(); g.fill(); g.stroke();
    g.strokeStyle = '#4a3a34'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x - 3, by + 7); g.lineTo(x - 4, y - 9); g.moveTo(x + 3, by + 7); g.lineTo(x + 4, y - 9); g.stroke();
    g.strokeStyle = P.linija; g.lineWidth = 1.1; g.fillStyle = b; g.beginPath(); g.moveTo(x - 8, by - 2); g.lineTo(x - 20, by - 9); g.lineTo(x - 17, by - 2); g.lineTo(x - 8, by + 5); g.closePath(); g.fill(); g.stroke();
    elipsa(g, x, by, 13, 9.6, -.12); g.fill(); g.stroke(); krug2(g, x + 9, by - 9, 7.4); g.fill(); g.stroke();
    g.fillStyle = 'rgb(' + mes([255, 253, 246], [212, 212, 236], m) + ')'; g.beginPath(); g.moveTo(x + 15.4, by - 6); g.quadraticCurveTo(x + 17, by + 2, x + 9, by + 6); g.quadraticCurveTo(x + 2, by + 1, x + 5, by - 4.4); g.quadraticCurveTo(x + 10, by - 2, x + 15.4, by - 6); g.fill();
    g.fillStyle = 'rgba(40,24,20,.35)'; g.beginPath(); g.moveTo(x + 2, by - 3); g.quadraticCurveTo(x - 9, by - 6, x - 14, by + 2); g.quadraticCurveTo(x - 5, by + 6, x + 2, by + 1); g.closePath(); g.fill();
    g.fillStyle = '#3a3030'; g.beginPath(); g.moveTo(x + 15.6, by - 11); g.lineTo(x + 23, by - 8.6); g.lineTo(x + 15.6, by - 7.4); g.closePath(); g.fill(); g.fillStyle = '#fff'; krug2(g, x + 11, by - 10.6, 2); g.fill(); g.fillStyle = '#20140c'; krug2(g, x + 11.5, by - 10.6, 1.2); g.fill();
  }
  function visibabaCvet(g, x, y, h, t, m, lice) {
    var n = Math.sin(t * 1.8 + x) * 1.5, vx = x + 8 + n, vy = y - h;
    g.strokeStyle = P.list; g.lineWidth = lice ? 2.6 : 1.8; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x - 3, vy - 6, x + 3, vy - 6); g.quadraticCurveTo(vx, vy - 7, vx, vy); g.stroke();
    var k = lice ? 1.7 : 1; g.fillStyle = 'rgb(' + mes([255, 255, 255], [210, 214, 244], m) + ')'; g.strokeStyle = 'rgb(' + mes([150, 176, 200], [96, 104, 160], m) + ')'; g.lineWidth = 1;
    [-1, 1, 0].forEach(function (q) { g.save(); g.translate(vx, vy); g.rotate(-q * .5); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(-5 * k, 6 * k, 0, 12.5 * k); g.quadraticCurveTo(5 * k, 6 * k, 0, 0); g.fill(); g.stroke(); g.restore(); });
    g.fillStyle = P.list; elipsa(g, vx, vy, 2.6 * k, 2.1 * k); g.fill();
    if (lice) { g.fillStyle = '#20140c'; krug2(g, vx - 2.4, vy + 10, 1.2); g.fill(); krug2(g, vx + 2.4, vy + 10, 1.2); g.fill(); g.strokeStyle = '#20140c'; g.lineWidth = 1; g.beginPath(); g.arc(vx, vy + 11.6, 2.4, .15 * PI, .85 * PI); g.stroke(); }
  }
  function visibaba(g, x, y, t, m) {
    g.fillStyle = P.sneg; g.beginPath(); g.moveTo(x - 26, y + 1); g.quadraticCurveTo(x - 14, y - 9, x, y - 7); g.quadraticCurveTo(x + 16, y - 9, x + 27, y + 1); g.closePath(); g.fill();
    g.strokeStyle = P.list; g.lineWidth = 4; g.lineCap = 'round'; [[-7, -13, 22], [5, 9, 24], [-1, -4, 27]].forEach(function (q) { g.beginPath(); g.moveTo(x + q[0], y - 4); g.quadraticCurveTo(x + q[0], y - q[2] * .6, x + q[1], y - q[2]); g.stroke(); });
    visibabaCvet(g, x - 14, y - 5, 19, t, m); visibabaCvet(g, x + 13, y - 5, 16, t + 1, m); visibabaCvet(g, x - 2, y - 5, 37, t, m, true);
  }
  // ---------- шести свет: кровови ноћу ----------
  var KAPAK = ['#e5364c', '#2f7de1', '#35a35a', '#9a5cd0'];
  function krovovi(g, N, kam) {
    var c0 = Math.max(0, Math.floor(kam.x / T) - 1), c1 = Math.min(N.w - 1, Math.floor((kam.x + kam.w) / T) + 1), c, r, q, k, i;
    function puno(c, r) { return c >= 0 && c < N.w && r >= 0 && r < N.h && N.polja[r * N.w + c]; }
    for (c = c0; c <= c1; c++) for (r = 0; r < N.h;) {
      if (!puno(c, r)) { r++; continue; }
      q = r; while (q < N.h && puno(c, q)) q++;
      g.fillStyle = P.zemlja; g.fillRect(c * T - .3, r * T, T + .6, (q - r) * T + (q === N.h ? 80 : 0));
      g.strokeStyle = P.zemljaT; g.lineWidth = 1; g.beginPath(); for (k = r; k < q; k++) { i = (k * 7 + c * 3) % 5; if (i < 2) { g.moveTo(c * T + 3 + i * 6, k * T + 15); g.lineTo(c * T + 12 + i * 6, k * T + 15); } } g.stroke();
      if (q === N.h && q - r > 2 && c % 4 === 1 && puno(c - 1, r + 1) && puno(c + 1, r + 1)) { g.fillStyle = P.zemljaT; zaobljen(g, c * T + 4, (r + 1) * T + 6, 16, 18, 3); g.fill(); g.fillStyle = 'rgba(30,26,60,.55)'; zaobljen(g, c * T + 6, (r + 1) * T + 8, 12, 14, 2); g.fill(); } // тамни прозори: у њима неко спава
      g.fillStyle = P.linija; g.globalAlpha = .55; for (k = r; k < q; k++) { if (!puno(c - 1, k)) g.fillRect(c * T - .3, k * T, 1.4, T); if (!puno(c + 1, k)) g.fillRect((c + 1) * T - 1.1, k * T, 1.4, T); } g.globalAlpha = 1;
      if (r === 0 || !puno(c, r - 1)) { // цреп
        g.fillStyle = P.trava; g.fillRect(c * T - .3, r * T - 1, T + .6, 5); g.strokeStyle = P.travaT; g.lineWidth = 1;
        for (i = 0; i < 3; i++) { g.beginPath(); g.arc(c * T + 4 + i * 8, r * T + 4, 4, 0, PI); g.closePath(); g.fill(); g.beginPath(); g.arc(c * T + 4 + i * 8, r * T + 4, 4, 0, PI); g.stroke(); }
        g.fillStyle = 'rgba(255,255,255,.22)'; g.fillRect(c * T - .3, r * T - 1, T + .6, 1.4);
      }
      r = q;
    }
  }
  function soba(g, d) { // унутрашњост куће: тамнији зид иза лика
    g.fillStyle = P.zemljaT; g.fillRect(d.x0, d.y0, d.x1 - d.x0, d.y1 - d.y0); g.fillStyle = 'rgba(40,24,50,.34)'; g.fillRect(d.x0, d.y0, d.x1 - d.x0, d.y1 - d.y0);
    g.strokeStyle = 'rgba(40,24,50,.3)'; g.lineWidth = 1; g.beginPath(); for (var x = d.x0 + T; x < d.x1; x += T) { g.moveTo(x, d.y0); g.lineTo(x, d.y1); } g.stroke();
  }
  function dimnjak(g, d) { // зидани димњак у позадини, испред њега се пролази
    g.fillStyle = P.dalje; g.fillRect(d.x0, d.y0, d.x1 - d.x0, d.y1 - d.y0); g.strokeStyle = P.daljeT; g.lineWidth = 1; g.beginPath();
    for (var y = d.y0 + 8, i = 0; y < d.y1; y += 8, i++) { g.moveTo(d.x0, y); g.lineTo(d.x1, y); for (var x = d.x0 + (i % 2 ? 6 : 12); x < d.x1; x += 12) { g.moveTo(x, y - 8); g.lineTo(x, y); } } g.stroke();
  }
  // кућа у даљини чији прозор светли; светло је правоугаоник јасних ивица у ком се Мрачкове очи заслепе
  function prozorKuca(g, N, q, sija, m, t) {
    var x = q.x, y = q.y, w = 34; g.fillStyle = P.dalje; g.fillRect(x - w, y - 20, 2 * w, N.H - y + 100); g.fillStyle = P.daljeT; g.beginPath(); g.moveTo(x - w - 7, y - 18); g.lineTo(x, y - 46); g.lineTo(x + w + 7, y - 18); g.closePath(); g.fill();
    var tr = sija === 1 ? 1 : sija === 2 ? (Math.sin(t * 34) > 0 ? .75 : .1) : 0;
    g.fillStyle = 'rgb(' + mes([70, 62, 104], [255, 226, 130], tr) + ')'; g.strokeStyle = P.linija; g.lineWidth = 1.6; zaobljen(g, x - 11, y - 12, 22, 22, 3); g.fill(); g.stroke(); g.beginPath(); g.moveTo(x, y - 12); g.lineTo(x, y + 10); g.moveTo(x - 11, y - 1); g.lineTo(x + 11, y - 1); g.stroke();
    if (tr) sjaj(g, x, y, 26, '255,226,130', (.3 + m) * tr);
  }
  function prozorSnop(g, q, sija, m, t) {
    var a = (sija === 1 ? 1 : sija === 2 ? (Math.sin(t * 34) > 0 ? .3 : 0) : 0) * (.3 + .7 * m), w = q.x1 - q.x0, h = q.y1 - q.y0;
    if (a > 0) { g.fillStyle = 'rgba(255,214,110,' + (a * .34).toFixed(3) + ')'; if (q.y + 8 < q.y0) { g.beginPath(); g.moveTo(q.x - 9, q.y + 8); g.lineTo(q.x + 9, q.y + 8); g.lineTo(q.x1, q.y0); g.lineTo(q.x0, q.y0); g.closePath(); g.globalAlpha = .6; g.fill(); g.globalAlpha = 1; } g.fillRect(q.x0, q.y0, w, h); }
    g.strokeStyle = 'rgba(255,226,140,' + (sija === 1 ? .8 * (.3 + .7 * m) : .3 * m).toFixed(3) + ')'; g.lineWidth = 1.4; if (sija !== 1) g.setLineDash([4, 6]); g.strokeRect(q.x0, q.y0, w, h); g.setLineDash([]);
  }
  // сјајна линија по којој се хода, испод звезда
  function traka(g, x0, y0, x1, y1, a, boja) { g.lineCap = 'round'; g.strokeStyle = 'rgba(' + boja + ',' + (a * .3).toFixed(3) + ')'; g.lineWidth = 6; g.beginPath(); g.moveTo(x0 + 2, y0 + 2); g.lineTo(x1 - 2, y1 + 2); g.stroke(); g.strokeStyle = 'rgba(255,255,255,' + (a * .9).toFixed(3) + ')'; g.lineWidth = 1.8; g.beginPath(); g.moveTo(x0 + 2, y0 + 1); g.lineTo(x1 - 2, y1 + 1); g.stroke(); }
  // плоча од звезде: сјајна је пуна, а слаба је обрис који се пуни како се очи навикавају
  function plocaZvezde(g, N, p, s, m, t, lako) {
    var S = root.Svet, x = (p.x0 + p.x1) / 2, y = p.y0, noc = s.lik === 'mracko', r = p.jac === 1 ? 5.4 : p.jac === 2 ? 4.6 : 3.6, tr = .85 + .15 * Math.sin(t * 3 + x * .3);
    if (m < 1) { g.fillStyle = 'rgba(92,84,150,' + ((p.jac === 1 ? .5 : .32) * (lako ? 1.2 : 1) * (1 - m)).toFixed(3) + ')'; zvezda(g, x, y + 1, r * .7, PI / 4); g.fill(); }
    if (m < .05) return;
    if (S.aktivna(N, s, p)) {
      var tresti = p.jac > 1 && s.jos > 0 && s.oci < S.pragOciju(N, p.jac) ? .35 + .3 * Math.sin(t * 40) : 1; traka(g, p.x0 - 1, y, p.x1 + 1, y, m * tresti, p.jac === 1 ? '190,215,255' : '206,190,255');
      sjaj(g, x, y + 1, 8, '220,232,255', m * tr * tresti * 1.2); g.fillStyle = 'rgba(255,255,255,' + (m * tresti).toFixed(3) + ')'; zvezda(g, x, y + 1, r * tr, PI / 4 + t * .3); g.fill();
    } else {
      var f = noc && N.oci ? Math.min(1, s.oci / S.pragOciju(N, p.jac)) : 0; g.fillStyle = 'rgba(214,206,255,' + (m * f * .55).toFixed(3) + ')'; zvezda(g, x, y + 1, r * (.35 + .65 * f), PI / 4); g.fill();
      g.strokeStyle = 'rgba(196,190,240,' + (m * (.34 + .4 * f)).toFixed(3) + ')'; g.lineWidth = 1; zvezda(g, x, y + 1, r, PI / 4); g.stroke();
    }
  }
  // небо које се окреће: бледе тачке стоје тамо где ће звезде бити следеће ноћи. okret: 1 на почетку дана, па до 0 док звезде доклизе по луку
  function nebeskiKrug(g, N, s, m, t, okret, lako) {
    var H = N.hub, u = okret * okret * (3 - 2 * okret) * PI / 2, co = Math.cos(u), si = Math.sin(u), i, tr;
    N.kruzi.forEach(function (q, j) {
      var a = q.mesta[s.nebo], dx = a.x - H.x, dy = a.y - H.y, x = H.x + dx * co - dy * si, y = H.y + dx * si + dy * co, R = Math.sqrt(dx * dx + dy * dy), ug = Math.atan2(y - H.y, x - H.x);
      g.strokeStyle = 'rgba(' + mes([120, 100, 160], [200, 214, 255], m) + ',.5)'; g.lineWidth = 1.2; g.setLineDash([2, 5]); g.beginPath(); g.arc(H.x, H.y, R, ug, ug + .5 + okret * .8); g.stroke(); g.setLineDash([]); // траг: одакле је звезда дошла
      if (a.van && !okret) return;
      if (m < 1) { g.globalAlpha = 1 - m; g.fillStyle = 'rgba(92,84,150,' + (lako ? .75 : .6) + ')'; [-15, 0, 15].forEach(function (k) { zvezda(g, x + k, y + 1, k ? 3 : 4.6, PI / 4); g.fill(); }); g.globalAlpha = 1; }
      if (m > .05) { traka(g, x - T, y, x + T, y, m, '190,215,255'); [-15, 0, 15].forEach(function (k, n) { tr = .85 + .15 * Math.sin(t * 3 + j + n * 2); sjaj(g, x + k, y + 1, k ? 5 : 9, '220,232,255', m * tr); g.fillStyle = 'rgba(255,255,255,' + m.toFixed(3) + ')'; zvezda(g, x + k, y + 1, (k ? 3.4 : 5.6) * tr, PI / 4 + t * .3); g.fill(); }); }
    });
    if (m > .05) { traka(g, H.x - T, H.y, H.x + T, H.y, m, '255,236,170'); sjaj(g, H.x, H.y, 22, '255,240,190', m * 1.4); }
    g.fillStyle = 'rgb(' + mes([176, 156, 196], [255, 252, 226], m) + ')'; g.strokeStyle = 'rgb(' + mes([120, 100, 150], [210, 180, 90], m) + ')'; g.lineWidth = 1; zvezda(g, H.x, H.y + 1, 10.5, 0); g.fill(); g.stroke();
    for (i = 0; i < 4; i++) { var v = -PI / 2 - i * PI / 2; g.fillStyle = i === s.nebo ? '#ffcc33' : 'rgba(' + mes([120, 100, 150], [200, 206, 255], m) + ',.6)'; krug2(g, H.x + Math.cos(v) * 19, H.y + Math.sin(v) * 19, i === s.nebo ? 3 : 1.8); g.fill(); } // бројчаник: четири подеока, жути је садашњи корак
  }
  function kumovaSlama(g, q, m) {
    if (m < .05) return; var dx = q.x1 - q.x0, dy = q.y1 - q.y0, i; g.lineCap = 'round';
    [[64, .07], [40, .08], [18, .1]].forEach(function (k) { g.strokeStyle = 'rgba(206,204,255,' + (k[1] * m).toFixed(3) + ')'; g.lineWidth = k[0]; g.beginPath(); g.moveTo(q.x0, q.y0); g.lineTo(q.x1, q.y1); g.stroke(); });
    for (i = 0; i < 130; i++) { var f = slucaj(i + 400), o = (slucaj(i + 700) + slucaj(i + 900) - 1) * 44; g.fillStyle = 'rgba(255,255,255,' + (m * (.2 + .5 * slucaj(i))).toFixed(3) + ')'; krug2(g, q.x0 + dx * f, q.y0 + dy * f + o, .5 + slucaj(i + 30) * .8); g.fill(); }
  }
  // сазвежђе: испрекидана црта каже шта се са чим спаја; кад су обе звезде упаљене, црта се исцрта и постане мост. ef.linije памти кад је која почела.
  function sazvezdje(g, N, s, m, t, ef) {
    N.crte.forEach(function (i) {
      var p = N.povrsi[i], ima = (s.upal & p.m) === p.m, L = ef.linije || (ef.linije = {}); if (ima && L[i] === undefined) L[i] = t; var f = ima ? Math.min(1, (t - L[i]) / .5) : 0;
      if (f < 1 || m < 1) { g.strokeStyle = 'rgba(' + mes([104, 92, 160], [190, 196, 250], m) + ',' + (ima ? .7 * (1 - m) + .1 : .5) + ')'; g.lineWidth = 1.6; g.setLineDash(ima ? [9, 4] : [3, 6]); g.beginPath(); g.moveTo(p.x0, p.y0 + 1); g.lineTo(p.x1, p.y1 + 1); g.stroke(); g.setLineDash([]); }
      if (f > 0 && m > .05) traka(g, p.x0, p.y0, p.x0 + (p.x1 - p.x0) * f, p.y0 + (p.y1 - p.y0) * f, m, '190,215,255');
    });
    N.tacke.forEach(function (q, i) {
      var on = s.upal >> i & 1, tr = .85 + .15 * Math.sin(t * 3 + i * 1.9);
      if (on) { sjaj(g, q.x, q.y, 14, '255,240,190', (.25 + m) * tr); g.fillStyle = 'rgb(' + mes([214, 186, 110], [255, 252, 226], m) + ')'; g.strokeStyle = 'rgb(' + mes([150, 118, 60], [214, 184, 96], m) + ')'; g.lineWidth = 1; zvezda(g, q.x, q.y, 8.5 * tr, PI / 4); g.fill(); g.stroke(); }
      else { g.strokeStyle = 'rgba(' + mes([104, 92, 160], [226, 226, 255], m) + ',.9)'; g.lineWidth = 1.6; krug2(g, q.x, q.y, 6 + Math.sin(t * 3 + i) * .8); g.stroke(); zvezda(g, q.x, q.y, 3.4, PI / 4); g.stroke(); }
    });
  }
  // јутарњи зрак: светли појас кроз прозоре, до зида или затвореног капка. ef.zraci памти докле је цртеж стигао, да зрак видљиво потече.
  function jutarnji(g, N, j, kraj, m, t, ef, dt) {
    var Z = ef.zraci || (ef.zraci = []), x0 = j.c0 * T, y = j.q * T, cilj = kraj * T; if (Z[j.i] === undefined) Z[j.i] = cilj; Z[j.i] = Z[j.i] < cilj ? Math.min(cilj, Z[j.i] + 520 * dt) : cilj; var x1 = Z[j.i], a = 1 - m, i;
    if (m > .3) { g.globalAlpha = (m - .3) / .7 * .4; g.strokeStyle = '#cfd6ff'; g.lineWidth = 1.6; g.setLineDash([5, 6]); g.beginPath(); g.moveTo(x0, y + T + 2); g.lineTo(x1, y + T + 2); g.stroke(); g.setLineDash([]); g.globalAlpha = 1; }
    if (a < .02) return; g.globalAlpha = a;
    var gr = g.createLinearGradient(0, y, 0, y + T); gr.addColorStop(0, 'rgba(255,226,130,.12)'); gr.addColorStop(1, 'rgba(255,214,96,.5)'); g.fillStyle = gr; g.fillRect(x0, y + 1, x1 - x0, T);
    g.lineCap = 'butt'; g.strokeStyle = 'rgba(255,206,70,.95)'; g.lineWidth = 5; g.beginPath(); g.moveTo(x0, y + T + 2); g.lineTo(x1, y + T + 2); g.stroke(); g.strokeStyle = '#fffbe0'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x0, y + T + 1); g.lineTo(x1, y + T + 1); g.stroke();
    g.fillStyle = '#fffdf0'; for (i = x0 + (t * 34) % 60; i < x1; i += 60) { zvezda(g, i, y + 12 + Math.sin(i * .05 + t) * 5, 2.2, t * 2 + i); g.fill(); }
    sjaj(g, x1 - 2, y + T / 2, 13, '255,240,170', 1.6); g.globalAlpha = 1;
  }
  function kapci(g, N, s, m, x0, x1) {
    N.kapci.forEach(function (k, i) {
      var bit = s.kap >> i & 1, x = k.c * T, b = KAPAK[i % 4], j; if (x < x0 || x > x1) return;
      function krilo(r, vis, zatv) { var y = r * T; g.strokeStyle = P.linija; g.lineWidth = 1.2;
        if (zatv) { g.fillStyle = b; zaobljen(g, x + 6, y + .5, 13, vis * T - 1, 2); g.fill(); g.stroke(); g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 1.4; g.beginPath(); for (j = 5; j < vis * T - 3; j += 5) { g.moveTo(x + 9, y + j); g.lineTo(x + 16, y + j); } g.stroke(); }
        else { g.fillStyle = b; g.globalAlpha = .9; zaobljen(g, x + 6, y - 3, 13, 5, 2); g.fill(); g.stroke(); g.globalAlpha = 1; } }
      if (k.par !== undefined) { g.fillStyle = 'rgba(60,40,60,.35)'; g.fillRect(x + 11, k.par * T, 3, (k.q - k.par + 1) * T); krilo(bit ? k.q : k.par, 1, false); krilo(bit ? k.par : k.q, 1, true); }
      else if (k.vrata) krilo(k.q - 1, 2, !bit); else krilo(k.q, 1, !bit);
    });
    N.kapci.forEach(function (k, i) { var bit = s.kap >> i & 1, b = KAPAK[i % 4]; k.rucke.forEach(function (u) {
      if (u.x < x0 || u.x > x1) return; g.lineCap = 'round';
      if (!u.uze) { g.strokeStyle = P.linija; g.lineWidth = 4.4; var n = bit ? .7 : -.7, rx = u.x + Math.sin(n) * 13, ry = u.y - 17 - Math.cos(n) * 13; g.beginPath(); g.moveTo(u.x, u.y - 17); g.lineTo(rx, ry); g.stroke(); g.fillStyle = b; g.lineWidth = 1.2; krug2(g, rx, ry, 4.6); g.fill(); g.stroke(); g.fillStyle = P.drvo; zaobljen(g, u.x - 6, u.y - 20, 12, 20, 3); g.fill(); g.stroke(); return; }
      var y = u.y - 2 * T, vuce = s.uze && Math.abs(s.x - u.x) < 22 ? 5 : 0; g.strokeStyle = '#e8d2a0'; g.lineWidth = 2.2; g.beginPath(); g.moveTo(u.x, y - T); g.lineTo(u.x, y - 6 + vuce); g.stroke();
      g.strokeStyle = P.linija; g.lineWidth = 5; krug2(g, u.x, y - 1 + vuce, 5); g.stroke(); g.strokeStyle = b; g.lineWidth = 3; krug2(g, u.x, y - 1 + vuce, 5); g.stroke();
      if (k.par !== undefined) { var tx = u.x + 11, ty = y - 18; g.fillStyle = P.drvo; g.strokeStyle = P.linija; g.lineWidth = 1; zaobljen(g, tx, ty, 13, 22, 2); g.fill(); g.stroke(); [0, 1].forEach(function (r) { g.fillStyle = (r === 0) === !!bit ? b : '#ffe58a'; g.fillRect(tx + 3, ty + 3 + r * 9, 7, 7); g.strokeRect(tx + 3, ty + 3 + r * 9, 7, 7); }); } // таблица: који је прозор затворен (боја капка), а који отворен (жуто)
    }); });
  }
  function kisa(g, N, m, t) {
    var q = N.kisa, x, i, vrh = 0, dno = N.duga ? 8 * T : N.H; g.fillStyle = 'rgba(' + mes([196, 196, 220], [80, 84, 140], m) + ',.95)';
    [[0, 14, 20], [26, 10, 24], [54, 13, 22], [84, 10, 25], [112, 15, 19]].forEach(function (c) { elipsa(g, q.x0 + c[0], vrh + c[1], c[2] + 6, c[2] * .7); g.fill(); });
    g.strokeStyle = 'rgba(' + mes([110, 150, 210], [150, 170, 230], m) + ',.6)'; g.lineWidth = 1.2; g.beginPath(); for (i = 0; i < 46; i++) { x = q.x0 + slucaj(i + 5) * (q.x1 - q.x0); var y = 26 + ((slucaj(i + 60) + t * 1.3) % 1) * (dno - 34); g.moveTo(x, y); g.lineTo(x - 2, y + 8); } g.stroke();
  }
  function lukDuge(g, N, s, m, t, ef) {
    if (!root.Svet.dugaIma(N, s.kap)) { ef.dugaT = undefined; return; } if (ef.dugaT === undefined) ef.dugaT = t; var f = Math.min(1, (t - ef.dugaT - .5) / .9), D = N.duga.delovi, a = (1 - m) * .92 + .08, i, j; if (f <= 0) return;
    ['#ef4456', '#ff9a2e', '#ffd83e', '#62c456', '#3fb6e8', '#3f6ad8', '#9a5cd0'].forEach(function (b, k) { g.globalAlpha = a; g.strokeStyle = b; g.lineWidth = 3.6; g.lineCap = 'butt'; g.lineJoin = 'round'; g.beginPath(); for (j = 0; j < Math.ceil(D.length * f); j++) { var p = N.povrsi[D[j]]; if (!j) g.moveTo(p.x0 + k * 1.6, p.y0 + 2 + k * 3.2); g.lineTo(p.x1 + k * 1.6, p.y1 + 2 + k * 3.2); } g.stroke(); });
    g.globalAlpha = 1;
  }
  // Мрачкове очи се навикавају: прстен око ока се пуни, а кад је пун, слабе звезде држе
  function okoMere(g, N, s, m) {
    if (s.lik !== 'mracko' || s.oci >= N.oci.navika + .5) return; var f = Math.min(1, s.oci / N.oci.navika), x = s.x, y = s.y - 56; g.globalAlpha = m * (s.oci > N.oci.navika ? 1 - (s.oci - N.oci.navika) * 2 : 1);
    g.fillStyle = 'rgba(20,18,50,.75)'; krug2(g, x, y, 9.5); g.fill(); g.lineCap = 'round'; g.strokeStyle = 'rgba(200,200,255,.35)'; g.lineWidth = 2.4; krug2(g, x, y, 9.5); g.stroke(); g.strokeStyle = '#ffd23e'; g.beginPath(); g.arc(x, y, 9.5, -PI / 2, -PI / 2 + f * 2 * PI); g.stroke();
    g.fillStyle = '#fff'; elipsa(g, x, y, 5.6, 1.2 + 2.8 * f); g.fill(); g.fillStyle = '#1b1b36'; krug2(g, x, y, 1 + 1.7 * f); g.fill(); g.globalAlpha = 1;
  }
  function macka(g, x, y, t, m) {
    var b = 'rgb(' + mes([72, 66, 84], [54, 50, 92], m) + ')', rep = Math.sin(t * 2) * 6; g.strokeStyle = P.linija; g.lineWidth = 7.4; g.lineCap = 'round'; function r() { g.beginPath(); g.moveTo(x - 9, y - 5); g.quadraticCurveTo(x - 24, y - 4, x - 21 + rep * .3, y - 20); g.quadraticCurveTo(x - 20, y - 27, x - 25 + rep, y - 31); g.stroke(); } r(); g.strokeStyle = b; g.lineWidth = 5.2; r();
    g.fillStyle = b; g.strokeStyle = P.linija; g.lineWidth = 1.1; g.beginPath(); g.moveTo(x - 12, y); g.quadraticCurveTo(x - 14, y - 22, x + 1, y - 27); g.quadraticCurveTo(x + 13, y - 20, x + 11, y); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#fff6ea'; g.beginPath(); g.moveTo(x + 1, y - 21); g.quadraticCurveTo(x + 10, y - 13, x + 6, y - 6); g.quadraticCurveTo(x + 1, y - 8, x + 1, y - 21); g.fill(); g.fillStyle = b; elipsa(g, x + 2, y - 2.4, 4.4, 2.6); g.fill(); g.stroke(); elipsa(g, x + 9, y - 2.4, 4.4, 2.6); g.fill(); g.stroke();
    [-1, 1].forEach(function (k) { g.fillStyle = b; g.beginPath(); g.moveTo(x + 3 + k * 9.6, y - 35); g.lineTo(x + 3 + k * 9, y - 47); g.lineTo(x + 3 + k * 2, y - 40.6); g.closePath(); g.fill(); g.stroke(); });
    elipsa(g, x + 3, y - 33, 11, 9.4); g.fill(); g.stroke();
    var tr = Math.sin(t * .9) > .96 ? .15 : 1; [-1, 1].forEach(function (k) { if (m > .4) sjaj(g, x + 3 + k * 4.5, y - 34, 5, '190,255,120', m); g.fillStyle = '#c8f06a'; elipsa(g, x + 3 + k * 4.5, y - 34, 2.7, 3 * tr); g.fill(); g.fillStyle = '#14101c'; elipsa(g, x + 3 + k * 4.5, y - 34, .9 + m * 1.1, 2.5 * tr); g.fill(); });
    g.fillStyle = '#ff9aa8'; krug2(g, x + 3, y - 30, 1.3); g.fill(); g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = .8; g.beginPath(); [-1, 1].forEach(function (k) { [0, 2.4].forEach(function (d) { g.moveTo(x + 3 + k * 5, y - 29.6 + d * .6); g.lineTo(x + 3 + k * 15, y - 31 + d * 1.6); }); }); g.stroke();
  }
  function meda(g, x, y, t, m) { // мали медвед са неба: плав, а на њему звезде Малих кола
    var b = 'rgb(' + mes([112, 128, 206], [78, 92, 178], m) + ')', b2 = 'rgb(' + mes([152, 166, 230], [116, 130, 214], m) + ')', ma = Math.sin(t * 5) * 5; sjaj(g, x, y - 24, 30, '200,214,255', .3 + m); g.strokeStyle = P.linija; g.lineWidth = 1.1; g.fillStyle = b;
    g.beginPath(); g.lineWidth = 1.1; elipsa(g, x + 14, y - 27 - ma * .5, 4, 8, .7 + ma * .04); g.fill(); g.stroke(); elipsa(g, x - 13, y - 17, 4, 7, .5); g.fill(); g.stroke(); elipsa(g, x, y - 14, 13, 14); g.fill(); g.stroke(); elipsa(g, x - 8, y - 3.4, 6, 4); g.fill(); g.stroke(); elipsa(g, x + 8, y - 3.4, 6, 4); g.fill(); g.stroke();
    krug2(g, x - 9, y - 43, 4.6); g.fill(); g.stroke(); krug2(g, x + 9, y - 43, 4.6); g.fill(); g.stroke(); elipsa(g, x, y - 35, 12, 10.4); g.fill(); g.stroke(); g.fillStyle = b2; elipsa(g, x, y - 31.4, 5.6, 4.2); g.fill(); g.fillStyle = '#1b1830'; elipsa(g, x, y - 33.4, 2, 1.4); g.fill(); krug2(g, x - 4.8, y - 37, 1.4); g.fill(); krug2(g, x + 4.8, y - 37, 1.4); g.fill(); g.strokeStyle = '#1b1830'; g.lineWidth = 1; g.beginPath(); g.arc(x, y - 32, 2.6, .15 * PI, .85 * PI); g.stroke();
    var z = [[-8, -21], [-3, -17], [2, -14], [7, -16], [8, -9], [2, -7]]; g.strokeStyle = 'rgba(255,255,255,.65)'; g.lineWidth = .8; g.beginPath(); z.forEach(function (q, i) { if (i) g.lineTo(x + q[0], y + q[1]); else g.moveTo(x + q[0], y + q[1]); }); g.lineTo(x + 2, y - 14); g.stroke(); g.fillStyle = '#fffbe0'; z.forEach(function (q, i) { zvezda(g, x + q[0], y + q[1], (i ? 2 : 3.2) * (.85 + .15 * Math.sin(t * 3 + i)), PI / 4); g.fill(); });
  }
  function labud(g, x, y, t, m) {
    var b = 'rgb(' + mes([255, 255, 252], [218, 222, 248], m) + ')', kr = Math.sin(t * 2.4) * 2; g.fillStyle = b; g.strokeStyle = P.linija; g.lineWidth = 1.1; g.lineCap = 'round';
    g.beginPath(); g.moveTo(x - 23, y - 15 - kr * .4); g.quadraticCurveTo(x - 10, y - 25, x + 6, y - 17); g.quadraticCurveTo(x + 14, y - 10, x + 9, y - 3); g.quadraticCurveTo(x - 4, y + 1, x - 14, y - 4); g.quadraticCurveTo(x - 20, y - 8, x - 23, y - 15 - kr * .4); g.closePath(); g.fill(); g.stroke();
    function v() { g.beginPath(); g.moveTo(x + 7, y - 11); g.bezierCurveTo(x + 19, y - 21, x - 1, y - 32, x + 7, y - 42); g.quadraticCurveTo(x + 9, y - 44, x + 12, y - 43); g.stroke(); } g.strokeStyle = P.linija; g.lineWidth = 8.2; v(); g.strokeStyle = b; g.lineWidth = 6; v(); g.fillStyle = b; g.strokeStyle = P.linija; g.lineWidth = 1.1; elipsa(g, x + 11, y - 43, 5.6, 4.6, .2); g.fill(); g.stroke(); g.fillStyle = b; krug2(g, x + 8, y - 40, 2.8); g.fill();
    g.fillStyle = '#ff9a2e'; g.beginPath(); g.moveTo(x + 15.4, y - 45); g.lineTo(x + 24, y - 40); g.lineTo(x + 15, y - 39.6); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#20140c'; g.beginPath(); g.moveTo(x + 13, y - 45); g.lineTo(x + 17, y - 44); g.lineTo(x + 15.4, y - 41); g.closePath(); g.fill(); krug2(g, x + 11.4, y - 44, 1.2); g.fill();
    g.fillStyle = b; g.strokeStyle = 'rgba(110,120,160,.8)'; g.lineWidth = 1; [0, 1, 2].forEach(function (k) { g.beginPath(); g.moveTo(x + 4 - k * 2, y - 14 + k * 2.6); g.quadraticCurveTo(x - 9, y - 24 - kr + k * 5, x - 21 + k * 4, y - 20 - kr + k * 5); g.quadraticCurveTo(x - 10, y - 6 + k, x + 4 - k * 2, y - 14 + k * 2.6); g.fill(); g.stroke(); });
  }
  function petao(g, x, y, t, m) {
    var ku = Math.max(0, Math.sin(t * 1.6)), gl = -ku * 3, b = 'rgb(' + mes([214, 104, 48], [130, 74, 96], m) + ')'; g.strokeStyle = P.linija; g.lineWidth = 1.1; g.lineCap = 'round';
    [['#2f7a5c', -30, -34], ['#3f5ab8', -28, -26], ['#8a3fa0', -25, -18]].forEach(function (q) { g.fillStyle = q[0]; g.beginPath(); g.moveTo(x - 6, y - 14); g.quadraticCurveTo(x - 16, y + q[2] - 8, x + q[1], y + q[2] + 6); g.quadraticCurveTo(x - 20, y + q[2] + 6, x - 8, y - 8); g.closePath(); g.fill(); g.stroke(); });
    g.strokeStyle = '#e0a030'; g.lineWidth = 2; g.beginPath(); [-3, 4].forEach(function (k) { g.moveTo(x + k, y - 8); g.lineTo(x + k, y); g.moveTo(x + k - 3, y); g.lineTo(x + k + 4, y); }); g.stroke();
    g.strokeStyle = P.linija; g.lineWidth = 1.1; g.fillStyle = b; elipsa(g, x, y - 15, 12, 9.6, -.3); g.fill(); g.stroke(); g.fillStyle = 'rgb(' + mes([244, 180, 70], [168, 128, 110], m) + ')'; g.beginPath(); g.moveTo(x + 2, y - 11); g.quadraticCurveTo(x + 3, y - 28, x + 5, y - 37 + gl); g.lineTo(x + 14, y - 35 + gl); g.quadraticCurveTo(x + 15, y - 20, x + 13, y - 12); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#e5364c'; [[4, -44, 3.2], [8.5, -46.6, 3.6], [13, -44.4, 3]].forEach(function (q) { krug2(g, x + q[0], y + q[1] + gl, q[2]); g.fill(); g.stroke(); }); g.fillStyle = 'rgb(' + mes([250, 196, 92], [184, 144, 120], m) + ')'; krug2(g, x + 9, y - 38 + gl, 6.6); g.fill(); g.stroke();
    g.fillStyle = '#ffb22e'; g.beginPath(); g.moveTo(x + 15, y - 41 + gl); g.lineTo(x + 23, y - 39 + gl - ku * 3); g.lineTo(x + 15, y - 37.4 + gl); g.closePath(); g.fill(); g.stroke(); if (ku > .3) { g.beginPath(); g.moveTo(x + 15, y - 37 + gl); g.lineTo(x + 21, y - 35 + gl); g.lineTo(x + 14, y - 34.6 + gl); g.closePath(); g.fill(); g.stroke(); }
    g.fillStyle = '#e5364c'; elipsa(g, x + 14, y - 32 + gl, 2.2, 3.6); g.fill(); g.stroke(); g.fillStyle = '#20140c'; krug2(g, x + 11, y - 39.6 + gl, 1.4); g.fill(); g.fillStyle = 'rgba(80,30,20,.3)'; g.beginPath(); g.moveTo(x + 3, y - 19); g.quadraticCurveTo(x - 9, y - 21, x - 11, y - 12); g.quadraticCurveTo(x - 2, y - 8, x + 3, y - 19); g.fill();
  }
  // пријатељ који чека на циљу (и у албуму)
  // ---------- осми свет: око Земље ----------
  // соба: зид са тапетом и прозори кроз које се види дан или ноћ
  function pozadinaSoba(g, N, kam, m, t) {
    var w = kam.w, h = kam.h, x, y, i, gr = g.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, 'rgb(' + mes([250, 236, 212], [44, 46, 92], m) + ')'); gr.addColorStop(1, 'rgb(' + mes([240, 216, 184], [30, 32, 70], m) + ')'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(' + mes([226, 190, 150], [72, 76, 132], m) + ',.5)'; // тапета: ситни ромбови
    var ox = -((kam.x * .6) % 48), oy = -((kam.y * .6) % 48);
    for (y = oy - 48; y < h + 48; y += 24) for (x = ox - 48 + ((Math.round((y - oy) / 24) & 1) ? 24 : 0); x < w + 48; x += 48) { g.beginPath(); g.moveTo(x, y - 3); g.lineTo(x + 3, y); g.lineTo(x, y + 3); g.lineTo(x - 3, y); g.closePath(); g.fill(); }
    for (i = -1; i < 6; i++) { // прозори, на сваких 430 јединица зида
      var px = i * 430 + 150 - kam.x * .6, py = 52 - kam.y * .6; if (px < -120 || px > w + 20) continue;
      g.fillStyle = 'rgb(' + mes([134, 204, 248], [18, 22, 60], m) + ')'; g.strokeStyle = 'rgb(' + mes([150, 104, 66], [60, 50, 84], m) + ')'; g.lineWidth = 5; zaobljen(g, px, py, 92, 112, 6); g.fill();
      if (m < .98) { g.fillStyle = 'rgba(255,214,84,' + (1 - m).toFixed(2) + ')'; krug2(g, px + 64, py + 30, 12); g.fill(); g.fillStyle = 'rgba(255,255,255,' + (.9 * (1 - m)).toFixed(2) + ')'; elipsa(g, px + 28, py + 58, 16, 6); g.fill(); elipsa(g, px + 40, py + 53, 11, 6); g.fill(); }
      if (m > .02) { g.fillStyle = 'rgba(255,250,226,' + m.toFixed(2) + ')'; krug2(g, px + 62, py + 32, 11); g.fill(); g.fillStyle = 'rgb(' + mes([134, 204, 248], [18, 22, 60], m) + ')'; krug2(g, px + 67, py + 29, 9.4); g.fill();
        g.fillStyle = 'rgba(255,255,240,' + (m * .8).toFixed(2) + ')'; [[18, 22], [34, 70], [52, 88], [76, 74], [22, 96]].forEach(function (q, j) { krug2(g, px + q[0], py + q[1], .9 + (j % 2) * .5); g.fill(); }); }
      zaobljen(g, px, py, 92, 112, 6); g.stroke(); g.lineWidth = 3; g.beginPath(); g.moveTo(px + 46, py); g.lineTo(px + 46, py + 112); g.moveTo(px, py + 56); g.lineTo(px + 92, py + 56); g.stroke();
      g.fillStyle = 'rgba(' + mes([232, 120, 110], [96, 70, 130], m) + ',.9)'; g.beginPath(); g.moveTo(px - 10, py - 8); g.lineTo(px + 18, py - 8); g.quadraticCurveTo(px + 10, py + 60, px - 10, py + 118); g.closePath(); g.fill(); g.beginPath(); g.moveTo(px + 102, py - 8); g.lineTo(px + 74, py - 8); g.quadraticCurveTo(px + 82, py + 60, px + 102, py + 118); g.closePath(); g.fill();
    }
  }
  // налепница која светли: nal је колико је пуна (0–1). Дању се види блед обрис који се пуни, ноћу сија и држи.
  function nalepnica(g, p, nal, noc, m, t, lako) {
    var w = p.x1 - p.x0, n = Math.max(2, Math.round(w / 22)), y = p.y0, i, drzi = nal > root.Svet.NAL.prag, tr = noc && nal < .36 ? (Math.sin(t * 22) > 0 ? 1 : .35) : 1;
    if (m > .3 && drzi) { g.fillStyle = 'rgba(190,255,140,' + (.16 * nal * tr * m).toFixed(3) + ')'; zaobljen(g, p.x0 - 6, y - 14, w + 12, 26, 12); g.fill(); }
    // степеник: танка трака. Ноћу светли, дању је само испрекидана црта.
    if (m > .5 && drzi) { g.fillStyle = 'rgba(214,255,150,' + ((.35 + .6 * nal) * tr).toFixed(2) + ')'; zaobljen(g, p.x0, y - 1, w, 4, 2); g.fill(); }
    else { g.strokeStyle = 'rgba(' + mes([150, 130, 90], [150, 160, 210], m) + ',.55)'; g.lineWidth = 1.4; g.setLineDash([3, 4]); g.beginPath(); g.moveTo(p.x0, y + 1); g.lineTo(p.x1, y + 1); g.stroke(); g.setLineDash([]); }
    for (i = 0; i < n; i++) { var x = p.x0 + (i + .5) * w / n, yy = y - 7 + (i % 2 ? 2 : -1), r = i % 2 ? 6.2 : 7.6;
      g.fillStyle = 'rgba(' + mes([236, 240, 196], [70, 84, 96], m) + ',' + (m > .5 ? .5 : .95) + ')'; g.strokeStyle = 'rgba(' + mes([170, 176, 110], [96, 112, 120], m) + ',.9)'; g.lineWidth = .9; zvezda(g, x, yy, r, i * .4); g.fill(); g.stroke();
      if (nal > 0.02) { g.globalAlpha = Math.min(1, nal * 1.1) * tr * (m > .5 ? 1 : .8); g.fillStyle = m > .5 ? '#d6ff8c' : '#c6ec6a'; zvezda(g, x, yy, r * (m > .5 ? 1 : .35 + .6 * nal), i * .4); g.fill(); g.globalAlpha = 1; }
      if (m > .5 && drzi) { g.fillStyle = 'rgba(255,255,255,' + (.7 * nal * tr).toFixed(2) + ')'; krug2(g, x, yy, 1.6); g.fill(); } }
    if (lako && m < .5 && nal < 1) { g.fillStyle = 'rgba(255,214,84,.8)'; for (i = 0; i < 2; i++) { var f = (t * 1.2 + i * .5) % 1; krug2(g, p.x0 + w * (.25 + i * .5), y - 26 + f * 16, 1.6 * (1 - f) + .6); g.fill(); } }
  }
  function konjic(g, x, y, t, m) { // дрвени коњић за љуљање
    var lj = Math.sin(t * 2.2) * .13, b = 'rgb(' + mes([214, 150, 92], [120, 100, 150], m) + ')', bT = 'rgb(' + mes([160, 100, 56], [84, 66, 112], m) + ')', gr = 'rgb(' + mes([232, 86, 86], [140, 80, 150], m) + ')';
    g.save(); g.translate(x, y); g.rotate(lj); g.strokeStyle = P.linija; g.lineWidth = 1;
    g.lineWidth = 4.6; g.strokeStyle = P.linija; g.beginPath(); g.moveTo(-24, -5); g.quadraticCurveTo(0, 5, 24, -5); g.stroke(); g.lineWidth = 3; g.strokeStyle = gr; g.beginPath(); g.moveTo(-24, -5); g.quadraticCurveTo(0, 5, 24, -5); g.stroke();
    g.strokeStyle = P.linija; g.lineWidth = 1; g.fillStyle = bT; [[-12, -1], [11, -1]].forEach(function (n) { zaobljen(g, n[0] - 2, -19, 4, 19 + n[1], 1.6); g.fill(); g.stroke(); });
    g.fillStyle = b; zaobljen(g, -16, -30, 30, 14, 7); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(8, -26); g.quadraticCurveTo(12, -44, 19, -47); g.quadraticCurveTo(27, -47, 29, -38); g.quadraticCurveTo(24, -35, 20, -35); g.quadraticCurveTo(18, -27, 14, -19); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = bT; g.beginPath(); g.moveTo(18, -48); g.lineTo(20, -53); g.lineTo(23, -47); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = gr; g.beginPath(); g.moveTo(9, -27); g.quadraticCurveTo(10, -42, 17, -47); g.quadraticCurveTo(12, -36, 13, -25); g.closePath(); g.fill(); zaobljen(g, -8, -32, 13, 6, 2.4); g.fill(); g.stroke();
    g.strokeStyle = gr; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.moveTo(-16, -26); g.quadraticCurveTo(-24, -24, -23, -14); g.stroke();
    g.fillStyle = '#1a1420'; krug2(g, 22.4, -42, 1.3); g.fill();
    g.restore();
  }
  // поток: вода до висине v, камење које вири кад је вода ниска, сплав
  function kamenR(g, N, K, m) {
    g.fillStyle = 'rgb(' + mes([150, 152, 160], [84, 88, 128], m) + ')'; g.strokeStyle = P.linija; g.lineWidth = 1; var a = K.x0 - 4, b = K.x1 + 4, y = K.y;
    g.beginPath(); g.moveTo(a - 6, N.H + 30); g.quadraticCurveTo(a - 2, y + 6, a + 8, y + 1); g.quadraticCurveTo((a + b) / 2, y - 3, b - 8, y + 1); g.quadraticCurveTo(b + 2, y + 6, b + 6, N.H + 30); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = 'rgba(255,255,255,.28)'; elipsa(g, (a + b) / 2 - 5, y + 5, (b - a) * .22, 2.2); g.fill();
  }
  function reka(g, N, R, v, noc, m, t, lako) {
    var x;
    N.stene.forEach(function (K) { if (K.x1 > R.x0 && K.x0 < R.x1) kamenR(g, N, K, m); });
    g.globalAlpha = .86; g.fillStyle = P.voda; g.fillRect(R.x0, v, R.x1 - R.x0, N.H - v + 90); g.globalAlpha = 1;
    g.strokeStyle = P.voda2; g.lineWidth = 1.8; g.beginPath(); for (x = R.x0; x <= R.x1; x += 4) { var y = v + Math.sin(x * .09 - t * 3.2) * 1.5; if (x === R.x0) g.moveTo(x, y); else g.lineTo(x, y); } g.stroke();
    g.globalAlpha = .45; for (x = R.x0 + 10; x < R.x1 - 12; x += 38) { var pom = (t * 26 + x) % 38; g.beginPath(); g.moveTo(x + pom, v + 9 + (x % 3) * 5); g.lineTo(x + pom + 9, v + 9 + (x % 3) * 5); g.stroke(); } g.globalAlpha = 1;
    // мерка на обали: докле вода стиже дању и ноћу, и стрелица куда сада иде
    if (lako) { var cilj = noc ? R.yN : R.yV; if (Math.abs(cilj - v) > 1) { g.fillStyle = noc ? 'rgba(206,196,255,.8)' : 'rgba(255,226,90,.85)'; var sm = cilj < v ? -1 : 1; for (x = R.x0 + 60; x < R.x1; x += 140) { var yy = v - 12 * sm + Math.sin(t * 8) * 2; g.beginPath(); g.moveTo(x, yy + sm * 7); g.lineTo(x - 5, yy); g.lineTo(x + 5, yy); g.closePath(); g.fill(); } } }
  }
  function splav(g, p, m, t) {
    var w = p.x1 - p.x0, y = p.y0 + Math.sin(t * 3) * .5, i, n = 5, b = 'rgb(' + mes([190, 136, 82], [112, 92, 120], m) + ')', bT = 'rgb(' + mes([140, 94, 54], [76, 60, 92], m) + ')';
    g.strokeStyle = P.linija; g.lineWidth = 1;
    for (i = 0; i < n; i++) { g.fillStyle = i % 2 ? b : bT; zaobljen(g, p.x0 + i * w / n, y, w / n + .6, 8.5, 3.6); g.fill(); g.stroke(); }
    g.fillStyle = 'rgba(255,255,255,.22)'; zaobljen(g, p.x0 + 2, y + 1.2, w - 4, 1.6, .8); g.fill();
    g.strokeStyle = '#e8dcc0'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(p.x0 + w * .2, y); g.lineTo(p.x0 + w * .2, y + 8.5); g.moveTo(p.x0 + w * .8, y); g.lineTo(p.x0 + w * .8, y + 8.5); g.stroke();
  }
  function vidra(g, x, y, t, m) { // видра стоји на задњим ногама и држи камичак
    var b = 'rgb(' + mes([134, 92, 62], [86, 72, 116], m) + ')', sv = 'rgb(' + mes([226, 200, 170], [160, 150, 200], m) + ')', nj = Math.sin(t * 2.4) * 1.5;
    g.strokeStyle = P.linija; g.lineWidth = 6.4; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - 6, y - 4); g.quadraticCurveTo(x - 22, y - 2, x - 26, y - 12 + nj); g.stroke(); g.strokeStyle = b; g.lineWidth = 4.8; g.beginPath(); g.moveTo(x - 6, y - 4); g.quadraticCurveTo(x - 22, y - 2, x - 26, y - 12 + nj); g.stroke();
    g.strokeStyle = P.linija; g.lineWidth = 1; g.fillStyle = b; elipsa(g, x - 5, y - 2, 5, 2.6); g.fill(); g.stroke(); elipsa(g, x + 6, y - 2, 5, 2.6); g.fill(); g.stroke();
    elipsa(g, x, y - 18, 10, 17); g.fill(); g.stroke(); g.fillStyle = sv; elipsa(g, x + 1.5, y - 16, 6, 12); g.fill();
    g.fillStyle = b; krug2(g, x + 1, y - 38, 9); g.fill(); g.stroke(); krug2(g, x - 6, y - 45, 2.6); g.fill(); g.stroke(); krug2(g, x + 8, y - 45, 2.6); g.fill(); g.stroke();
    g.fillStyle = sv; elipsa(g, x + 2.5, y - 35, 6, 4.6); g.fill();
    g.fillStyle = '#1a1420'; krug2(g, x - 2, y - 40, 1.2); g.fill(); krug2(g, x + 5.6, y - 40, 1.2); g.fill(); elipsa(g, x + 2.5, y - 36.6, 1.9, 1.3); g.fill();
    g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = .6; g.beginPath(); [-1, 1].forEach(function (k) { g.moveTo(x + 2.5 + k * 3, y - 34.6); g.lineTo(x + 2.5 + k * 10, y - 35.6); g.moveTo(x + 2.5 + k * 3, y - 33.6); g.lineTo(x + 2.5 + k * 9.6, y - 32.4); }); g.stroke();
    g.strokeStyle = P.linija; g.lineWidth = 1; g.fillStyle = b; elipsa(g, x - 3, y - 22, 5, 2.4, .5); g.fill(); g.stroke(); elipsa(g, x + 6, y - 22, 5, 2.4, -.5); g.fill(); g.stroke();
    g.fillStyle = 'rgb(' + mes([170, 174, 184], [120, 126, 170], m) + ')'; krug2(g, x + 1.5, y - 23.4, 3.2); g.fill(); g.stroke();
  }
  // плоча са звездом и мост који она отвара
  function ploca(g, q, prit, m, t) {
    var y = q.y, d = prit ? 1 : 3.6;
    if (prit) sjaj(g, q.x, y - 4, 20, '255,226,120', .8);
    g.fillStyle = 'rgb(' + mes([120, 112, 124], [70, 70, 112], m) + ')'; g.strokeStyle = P.linija; g.lineWidth = 1; zaobljen(g, q.x - 22, y - 2, 44, 5, 2); g.fill(); g.stroke();
    g.fillStyle = prit ? '#ffd23e' : 'rgb(' + mes([196, 188, 200], [120, 122, 170], m) + ')'; zaobljen(g, q.x - 19, y - 2 - d, 38, d + 2, 2); g.fill(); g.stroke();
    g.fillStyle = prit ? '#fff6c8' : 'rgba(255,210,62,.85)'; zvezda(g, q.x, y - 8 - d - (prit ? 0 : Math.sin(t * 3) * 1.4), prit ? 4 : 5.4, t * (prit ? 2 : .6)); g.fill();
  }
  function most(g, p, ima, m, t) {
    var w = p.x1 - p.x0, n = Math.max(1, Math.round(w / 12)), i, y = p.y0;
    if (!ima) { g.strokeStyle = 'rgba(' + mes([120, 80, 46], [190, 186, 240], m) + ',.5)'; g.lineWidth = 1.4; g.setLineDash([4, 4]); zaobljen(g, p.x0 + 1, y, w - 2, 6, 2); g.stroke(); g.setLineDash([]);
      g.fillStyle = 'rgba(255,210,62,.5)'; zvezda(g, p.x0 + w / 2, y + 3, 3, 0); g.fill(); return; }
    g.strokeStyle = P.linija; g.lineWidth = 1; for (i = 0; i < n; i++) { g.fillStyle = i % 2 ? P.drvo : P.drvoT; zaobljen(g, p.x0 + i * w / n, y, w / n + .5, 6.4, 1.6); g.fill(); g.stroke(); }
    g.fillStyle = 'rgba(255,220,100,' + (.55 + .3 * Math.sin(t * 4)).toFixed(2) + ')'; for (i = 0; i < n; i += 2) { zvezda(g, p.x0 + (i + .5) * w / n, y - 4, 2.4, t); g.fill(); }
  }
  function vecernjaca(g, x, y, t, m) { // клупа за сусрет и прва звезда изнад ње
    g.strokeStyle = P.linija; g.lineWidth = 1; g.fillStyle = P.drvoT; [[-17, 0], [15, 0]].forEach(function (n) { zaobljen(g, x + n[0], y - 12, 3.4, 12, 1); g.fill(); g.stroke(); zaobljen(g, x + n[0], y - 26, 3.4, 10, 1); g.fill(); g.stroke(); });
    g.fillStyle = P.drvo; zaobljen(g, x - 22, y - 15, 44, 5, 2); g.fill(); g.stroke(); zaobljen(g, x - 21, y - 27, 42, 4.4, 2); g.fill(); g.stroke(); zaobljen(g, x - 21, y - 21, 42, 3.4, 1.6); g.fill(); g.stroke();
    var zy = y - 86 + Math.sin(t * 1.6) * 2, s = .85 + .15 * Math.sin(t * 5); sjaj(g, x, zy, 26 * s, '255,244,200', 1); g.fillStyle = '#fffbe6'; zvezda(g, x, zy, 9 * s, 0); g.fill(); g.fillStyle = '#fff'; zvezda(g, x, zy, 4.4, PI / 4); g.fill();
  }
  function kivi(g, x, y, t, m) { // киви: округла смеђа птица дугог кљуна, без крила и репа
    var b = 'rgb(' + mes([150, 110, 78], [104, 88, 124], m) + ')', bT = 'rgb(' + mes([112, 78, 54], [74, 60, 96], m) + ')', kl = Math.sin(t * 3) > .5 ? 5 : 0;
    g.strokeStyle = '#c8a070'; g.lineWidth = 2.2; g.lineCap = 'round'; [[-5, 0], [6, 0]].forEach(function (n) { g.beginPath(); g.moveTo(x + n[0], y - 10); g.lineTo(x + n[0], y - 1); g.lineTo(x + n[0] + 5, y - 1); g.stroke(); });
    g.strokeStyle = P.linija; g.lineWidth = 1; g.fillStyle = b; elipsa(g, x, y - 18, 16, 13); g.fill(); g.stroke();
    g.strokeStyle = bT; g.lineWidth = 1; for (var i = 0; i < 9; i++) { var u = i * .7 + 1; g.beginPath(); g.moveTo(x - 10 + i * 2.6, y - 24 + (i % 3) * 5); g.lineTo(x - 12 + i * 2.6, y - 19 + (i % 3) * 5); g.stroke(); }
    g.strokeStyle = P.linija; g.fillStyle = b; krug2(g, x + 13, y - 30 + kl, 7.4); g.fill(); g.stroke();
    g.strokeStyle = '#e6d2a8'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(x + 19, y - 29 + kl); g.quadraticCurveTo(x + 30, y - 26 + kl, x + 35, y - 14 + kl); g.stroke();
    g.fillStyle = '#1a1420'; krug2(g, x + 15, y - 32 + kl, 1.3); g.fill(); g.fillStyle = '#fff'; krug2(g, x + 15.4, y - 32.4 + kl, .4); g.fill();
  }
  // две стране Земље: горе дан и Плавка, доле (наопачке) ноћ и Мрачко. Обе стране деле исте мере; средином иде танка кора Земље.
  function nacrtajDvo(g, N, s, kam, ef) {
    var t = ef.t, W = kam.w, H = kam.h, M = H / 2, zy = 6 * T, noc = s.lik === 'mracko', S = root.Svet, x0 = kam.x - 60, x1 = kam.x + W + 60, i, pola;
    var blok = false, pg = noc ? N.poljaG : N.poljaD, c, q; // да ли би онај други стајао у зиду
    for (c = Math.floor((s.x - S.POLA) / T); c <= Math.floor((s.x + S.POLA) / T); c++) for (q = Math.floor((s.y - S.VIS) / T); q <= Math.floor((s.y - 1) / T); q++) if (c < 0 || c >= N.w || q >= 0 && q < N.h && pg[q * N.w + c] === 1) blok = true;
    var poza = s.kraj ? 'slavi' : s.nepov > 62 ? 'osam' : !s.tlo ? 'skok' : Math.abs(s.vx) > 12 ? 'hoda' : '';
    for (pola = 0; pola < 2; pola++) {
      var m = pola, lik = pola ? 'mracko' : 'plavka', moj = lik === s.lik, gr;
      paleta(m, 0);
      g.save(); g.beginPath(); g.rect(0, pola ? M : 0, W, M); g.clip();
      gr = g.createLinearGradient(0, pola ? H : 0, 0, M); gr.addColorStop(0, P.nebo1); gr.addColorStop(1, P.nebo2); g.fillStyle = gr; g.fillRect(0, pola ? M : 0, W, M);
      if (!pola) { sjaj(g, W * .2, 30, 34, '255,236,150', 1.2); g.fillStyle = 'rgb(255,214,84)'; krug2(g, W * .2, 30, 13); g.fill();
        g.fillStyle = P.oblak; for (i = 0; i < 4; i++) { var ox = ((i * 210 + 90 - kam.x * .12 + t * 3) % (W + 200)); if (ox < 0) ox += W + 200; ox -= 100; var oy = 22 + (i * 23) % 40; g.globalAlpha = .85; elipsa(g, ox, oy, 26, 8); g.fill(); elipsa(g, ox + 17, oy - 6, 17, 8); g.fill(); g.globalAlpha = 1; } }
      else { for (i = 0; i < 40; i++) { var zx = (slucaj(i) * (W + 80) - kam.x * .04) % (W + 80); if (zx < 0) zx += W + 80; g.fillStyle = 'rgba(255,255,240,' + ((.55 + .45 * Math.sin(t * 2 + i * 1.7)) * (.5 + .5 * slucaj(i + 99))).toFixed(3) + ')'; krug2(g, zx - 40, H - slucaj(i + 50) * M * .8, .6 + slucaj(i + 7) * .9); g.fill(); }
        sjaj(g, W * .78, H - 30, 26, '255,250,220', 1); g.fillStyle = 'rgb(255,250,226)'; krug2(g, W * .78, H - 30, 11); g.fill(); g.fillStyle = P.nebo1; krug2(g, W * .78 + 5, H - 27, 9.4); g.fill(); }
      if (pola) { g.translate(-kam.x, M + 12 + zy); g.scale(1, -1); } else g.translate(-kam.x, M - 12 - zy);
      N.polja = pola ? N.poljaD : N.poljaG;
      N.ukrasi.forEach(function (d) { if (d.str !== lik || d.x < x0 || d.x > x1) return; if (d.vrsta === 'drvo') drvo(g, d, m); });
      N.povrsi.forEach(function (p) { if (p.x1 < x0 || p.x0 > x1) return; if (p.vrsta === 'zrak' && !pola) zrak(g, p, 0, t, false); else if (p.vrsta === 'svici' && pola) svici(g, p, 1, t, true, false); else if (p.vrsta === 'daska' && p.str === lik) daska(g, p); });
      teren(g, N, { x: kam.x, w: W });
      N.ukrasi.forEach(function (d) { if (d.str !== lik || d.x < x0 || d.x > x1) return; if (d.vrsta === 'zbun') zbun(g, d, m, 0); else if (d.vrsta === 'cvet') cvet(g, d, m); });
      N.lampe.forEach(function (l, j) { if (l.str === lik && l.x > x0 && l.x < x1) lampa(g, l, j <= s.lampa, t); });
      N.znaci.forEach(function (z) { if (z.str === lik && z.x > x0 && z.x < x1) znak(g, z, t); });
      N.zvezde.forEach(function (z, j) { if (s.zvezde >> j & 1 || z.x < x0 || z.x > x1 || z.str !== lik) return; zvezdica(g, z, m, t, moj); });
      if (N.cilj.str === lik && N.cilj.x > x0 && N.cilj.x < x1) prijatelj(g, N.cilj.ko, N.cilj.x + 22, N.cilj.y, t, m);
      N.pcele.forEach(function (b) { if (b.str !== lik) return; var pq = S.pcelaGde(b, s.t, noc); if (pq.x > x0 && pq.x < x1) (b.nocna ? nocniLeptir : pcela)(g, pq.x, pq.y, t, pq.spava, 1); });
      if (moj) { if (!(s.nepov > 0 && Math.floor(s.nepov / 5) % 2 === 0 && !s.mrtav)) { if (pola) sjaj(g, s.x, s.y - 20, 26, '200,205,255', .9); crtajLika(g, s.lik, s.x, s.y + .5, { smer: s.smer, poza: poza, hod: ef.hod, nagib: 0 }); }
        if (ef.cestice) ef.cestice.forEach(function (cc) { var a = Math.max(0, cc.z / cc.z0); g.globalAlpha = a; if (cc.v === 'krug') { g.strokeStyle = cc.b; g.lineWidth = 2.2 * a + .4; krug2(g, cc.x, cc.y, cc.r); g.stroke(); } else if (cc.v === 'zv') { g.fillStyle = cc.b; zvezda(g, cc.x, cc.y, cc.r * (.5 + a * .5), cc.z * .2); g.fill(); } else { g.fillStyle = cc.b; krug2(g, cc.x, cc.y, cc.r * a + .3); g.fill(); } g.globalAlpha = 1; }); }
      else if (!s.kraj) { // сенка оног другог: где би стајао после замене
        g.globalAlpha = blok ? .22 : .42 + .1 * Math.sin(t * 4); crtajLika(g, lik, s.x, s.y + .5, { smer: s.smer, poza: s.tlo ? '' : 'skok', hod: 0, nagib: 0 }); g.globalAlpha = 1;
        if (blok) { g.strokeStyle = 'rgba(232,60,76,.9)'; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.moveTo(s.x - 8, s.y - 26); g.lineTo(s.x + 8, s.y - 10); g.moveTo(s.x + 8, s.y - 26); g.lineTo(s.x - 8, s.y - 10); g.stroke(); } }
      g.restore();
    }
    N.polja = noc ? N.poljaD : N.poljaG; paleta(noc ? 1 : 0, 0);
    // кора Земље: танка трака на средини, преко ивица две стране
    g.fillStyle = 'rgba(60,36,30,.55)'; g.fillRect(0, M - .8, W, 1.6);
  }
  // ---------- седми свет: цветна башта ----------
  // цвет који баца: затворен пупољак држи лика, а кад се отвори, баци га увис. Жути се отвара дању, бели ноћу.
  function bacac(g, b, m, t, lako) {
    var otv = b.dan ? 1 - m : m, x = b.x, y = b.y, h = b.yTla - y, nj = Math.sin(t * 1.6 + x) * 1.2;
    g.strokeStyle = P.list; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, b.yTla); g.quadraticCurveTo(x + 5, b.yTla - h * .5, x, y + 7); g.stroke();
    g.fillStyle = P.list; g.strokeStyle = P.linija; g.lineWidth = .8;
    for (var k = 0, n = Math.max(1, Math.round(h / 34)); k < n; k++) { var ly = b.yTla - (k + .45) * h / n, st = k % 2 ? 1 : -1; g.save(); g.translate(x + st * 2, ly); g.rotate(st * (.5 + nj * .04)); elipsa(g, st * 9, 0, 9.5, 3.6); g.fill(); g.stroke(); g.restore(); }
    var lat = b.dan ? ['#ffd83e', '#ffb81e', '#c8781e'] : ['#fbf6ff', '#d8c8ff', '#8a78c8'], sred = b.dan ? '#f08a1e' : '#ffe9a0';
    g.save(); g.translate(x, y + 8);
    if (otv > .5 && m > .2 && !b.dan) sjaj(g, 0, -10, 22, '226,214,255', m * otv);
    g.fillStyle = P.list; g.strokeStyle = P.linija; g.lineWidth = .9; g.beginPath(); g.moveTo(-9, 0); g.quadraticCurveTo(0, 7, 9, 0); g.quadraticCurveTo(0, -4, -9, 0); g.fill(); g.stroke(); // чашица
    g.lineWidth = 1; g.strokeStyle = lat[2];
    for (var i = 0; i < 5; i++) { var q = (i - 2) / 2, u = q * (.16 + otv * 1.12), d = 15 + otv * 5, w = 6.6 - otv * .8; // латице: скупљене праве раван пупољак, раширене лепезу
      g.save(); g.rotate(u); g.fillStyle = lat[i % 2 ? 1 : 0]; g.beginPath(); g.moveTo(0, 1); g.bezierCurveTo(-w, -d * .35, -w * (1 - otv * .3), -d * (.96 - otv * .1), 0, -d * (otv > .5 ? 1 : .56)); g.bezierCurveTo(w * (1 - otv * .3), -d * (.96 - otv * .1), w, -d * .35, 0, 1); g.fill(); g.stroke(); g.restore(); }
    if (otv < .5) { g.fillStyle = lat[0]; g.strokeStyle = lat[2]; zaobljen(g, -20, -9.4, 40, 4.6, 2.3); g.fill(); g.stroke(); g.fillStyle = 'rgba(255,255,255,.5)'; zaobljen(g, -16, -8.6, 32, 1.4, .7); g.fill(); } // раван врх пупољка: место где се стоји
    else { g.fillStyle = sred; krug2(g, 0, -4, 3.4); g.fill(); }
    g.restore();
    if (lako && otv < .5) { var a = .5 + .3 * Math.sin(t * 4); g.fillStyle = b.dan ? 'rgba(255,224,90,' + a.toFixed(2) + ')' : 'rgba(214,200,255,' + a.toFixed(2) + ')'; g.beginPath(); g.moveTo(x, y - 44 - Math.sin(t * 4) * 3); g.lineTo(x - 6, y - 34 - Math.sin(t * 4) * 3); g.lineTo(x + 6, y - 34 - Math.sin(t * 4) * 3); g.closePath(); g.fill(); }
  }
  function list7(g, x, y, u, d, boja) { g.save(); g.translate(x, y); g.rotate(u); g.fillStyle = boja || P.krosnja2; g.strokeStyle = P.linija; g.lineWidth = .7; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(d * .5, -d * .42, d, 0); g.quadraticCurveTo(d * .5, d * .42, 0, 0); g.fill(); g.stroke(); g.beginPath(); g.moveTo(1, 0); g.lineTo(d - 2, 0); g.globalAlpha = .5; g.stroke(); g.globalAlpha = 1; g.restore(); }
  // гранчица гусенице: под лишћем је сигурно, а голи делови (тамо лети птица) су светла, огуљена кора без лишћа
  function grancica(g, N, G, m, t) {
    var y = G.y, x0 = G.x0 - 34, x1 = G.x1 + 30, i, x;
    g.strokeStyle = P.linija; g.lineWidth = 8.4; g.lineCap = 'round'; g.beginPath(); g.moveTo(x0, y + 5); g.quadraticCurveTo((x0 + x1) / 2, y - 1, x1, y + 3); g.stroke();
    g.strokeStyle = P.stablo; g.lineWidth = 6.6; g.beginPath(); g.moveTo(x0, y + 5); g.quadraticCurveTo((x0 + x1) / 2, y - 1, x1, y + 3); g.stroke();
    function gola(x) { for (var k = 0; k < N.ptice.length; k++) { var B = N.ptice[k]; if (Math.abs(B.y - (y - 4.5 * T)) < 3 * T && x > B.x0 - 2 && x < B.x1 + 2) return true; } return false; }
    N.ptice.forEach(function (B) { if (Math.abs(B.y - (y - 4.5 * T)) >= 3 * T) return; g.strokeStyle = 'rgba(255,240,210,' + (.55 - m * .25).toFixed(2) + ')'; g.lineWidth = 3; g.beginPath(); g.moveTo(B.x0 + 4, y + .5); g.lineTo(B.x1 - 4, y + .5); g.stroke(); });
    var od = null; for (x = G.x0 - 18; x < G.x1 + 31; x += 13) { var gl = x >= G.x1 + 18 || gola(x); if (!gl && od === null) od = x; if (gl && od !== null) { g.strokeStyle = P.stablo; g.lineWidth = 2.6; g.beginPath(); g.moveTo(od - 6, y - 62); g.quadraticCurveTo((od + x) / 2, y - 70, x - 4, y - 63); g.stroke(); od = null; } } // танка грана која држи кров од лишћа
    for (x = G.x0 - 18, i = 0; x < G.x1 + 18; x += 13, i++) { if (gola(x)) continue; var nj = Math.sin(t * 1.4 + i) * .08;
      list7(g, x, y + 4, .9 + slucaj(i) * .5 + nj, 12 + slucaj(i + 7) * 5, i % 3 ? P.krosnja : P.krosnja2); // лишће виси испод гране
      list7(g, x + 5, y - 58 - slucaj(i + 3) * 8, .35 - slucaj(i + 9) * .9 + nj, 15 + slucaj(i + 5) * 6, i % 2 ? P.krosnja : P.krosnja2); list7(g, x - 2, y - 70 - slucaj(i + 11) * 9, -.2 + slucaj(i + 2) * .8 - nj, 14 + slucaj(i + 1) * 6, i % 2 ? P.krosnja2 : P.krosnja); } // кров од лишћа изнад главе
  }
  function gusenica(g, G, r, l, bezi, noc, m, t) {
    var y = G.y - 4.5, n = 7, k, zb = Math.max(0, 1 - (l - 30) / 40), b1 = 'rgb(' + mes([142, 206, 74], [92, 156, 124], m) + ')', b2 = 'rgb(' + mes([104, 172, 52], [64, 122, 104], m) + ')';
    g.strokeStyle = P.linija; g.lineWidth = .9;
    for (k = 0; k < n; k++) { var f = k / (n - 1), x = r + 5 + f * (l - 10), hy = y - Math.sin(f * PI) * zb * 3.2 + (bezi ? Math.sin(t * 40 + k) * .8 : 0); g.fillStyle = k % 2 ? b2 : b1; elipsa(g, x, hy, Math.max(3.4, (l - 10) / (n - 1) * .62 + 1.6), 4.7); g.fill(); g.stroke(); }
    g.fillStyle = '#5a4a2a'; [r + 4, r + 8, r + l - 9, r + l - 5].forEach(function (q) { g.fillRect(q - .7, y + 3.4, 1.4, 2.2); }); // ноге само на почетку и на крају
    var hx = r + l - 3; g.fillStyle = b1; krug2(g, hx, y - .6, 5.4); g.fill(); g.stroke();
    g.strokeStyle = P.linija; g.lineWidth = .8; g.beginPath(); g.moveTo(hx + 1, y - 5.4); g.lineTo(hx + 3, y - 9); g.moveTo(hx - 1.5, y - 5.6); g.lineTo(hx - 1, y - 9.2); g.stroke();
    if (bezi) { g.fillStyle = '#fff'; krug2(g, hx + 1.6, y - 1.4, 2.1); g.fill(); g.fillStyle = '#2a2030'; krug2(g, hx + 1.9, y - 1.4, .9); g.fill(); }
    else if (noc && l <= 30.5) { g.strokeStyle = '#2a2030'; g.beginPath(); g.arc(hx + 1.6, y - 1.2, 1.5, .1 * PI, .9 * PI); g.stroke(); }
    else { g.fillStyle = '#2a2030'; krug2(g, hx + 1.8, y - 1.6, 1.2); g.fill(); g.fillStyle = '#fff'; krug2(g, hx + 2.2, y - 2, .4); g.fill(); }
    g.strokeStyle = '#2a2030'; g.lineWidth = .7; g.beginPath(); if (bezi) g.arc(hx + 2.4, y + 2.6, 1.1, 0, 7); else g.arc(hx + 2, y + .8, 1.6, .15 * PI, .75 * PI); g.stroke();
  }
  // птица над голим делом гране: пре прелета сенка и узвичник, у лету птица и њен поглед
  function pticaNad(g, N, B, q, m, t, lako) {
    var yG = B.y + 4.5 * T, sir = B.x1 - B.x0;
    if (q.opom) { var a = .5 + .5 * Math.sin(t * 14); g.fillStyle = 'rgba(40,30,60,' + (.1 + a * .1).toFixed(2) + ')'; g.fillRect(B.x0, B.y + 14, sir, yG - B.y - 14);
      g.fillStyle = 'rgba(255,214,70,' + (.6 + a * .4).toFixed(2) + ')'; g.strokeStyle = '#7a4a10'; g.lineWidth = 1; zaobljen(g, B.x0 + sir / 2 - 3, B.y - 12, 6, 14, 3); g.fill(); g.stroke(); krug2(g, B.x0 + sir / 2, B.y + 7, 3); g.fill(); g.stroke(); }
    if (!q.leti) return;
    if (q.gleda) { g.fillStyle = 'rgba(255,236,150,' + (.2 - m * .06).toFixed(2) + ')'; g.beginPath(); g.moveTo(q.x, B.y + 6); g.lineTo(q.x - 34, yG + 2); g.lineTo(q.x + 34, yG + 2); g.closePath(); g.fill(); }
    g.save(); g.translate(q.x, B.y + Math.sin(t * 9) * 2);
    var tl = 'rgb(' + mes([92, 118, 168], [70, 84, 150], m) + ')', w = Math.sin(t * 16) * .7;
    g.strokeStyle = P.linija; g.lineWidth = 1; g.fillStyle = tl;
    g.beginPath(); g.moveTo(-9, -1); g.lineTo(-20, -5); g.lineTo(-18, 3); g.closePath(); g.fill(); g.stroke(); // реп
    elipsa(g, 0, 0, 12, 7.4); g.fill(); g.stroke();
    g.fillStyle = '#f2e6d2'; elipsa(g, 2, 3, 7.5, 3.6); g.fill();
    g.fillStyle = tl; krug2(g, 10, -4.5, 5.6); g.fill(); g.stroke();
    g.fillStyle = '#f0a020'; g.beginPath(); g.moveTo(15, -5.4); g.lineTo(22, -3.2); g.lineTo(15, -1.6); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#fff'; krug2(g, 11.6, -5.4, 2); g.fill(); g.fillStyle = '#1a1420'; krug2(g, 12, -4.8, 1.1); g.fill();
    g.fillStyle = 'rgb(' + mes([64, 88, 140], [50, 62, 124], m) + ')'; g.save(); g.translate(-2, -3); g.rotate(-.5 + w); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(-8, -16, -18, -13); g.quadraticCurveTo(-9, -4, 0, 2); g.closePath(); g.fill(); g.stroke(); g.restore();
    g.restore();
  }
  // овца: дању шета и пасе, ноћу спава и мека је као душек
  function ovca(g, O, x, smer, spava, m, t, lako) {
    var y = O.y, k, vuna = 'rgb(' + mes([255, 252, 244], [206, 210, 246], m) + ')', sen = 'rgb(' + mes([226, 218, 204], [150, 156, 214], m) + ')', lice = 'rgb(' + mes([74, 62, 66], [52, 46, 84], m) + ')', hod = spava ? 0 : Math.sin(t * 9 + x * .2);
    g.save(); g.translate(x, y); if (smer < 0) g.scale(-1, 1);
    if (spava && m > .3) sjaj(g, 0, -14, 30, '214,220,255', m * .7);
    g.fillStyle = lice; if (!spava) [[-9, hod], [-4, -hod], [5, -hod], [10, hod]].forEach(function (n) { zaobljen(g, n[0] - 1.4 + n[1] * 1.6, -7, 2.8, 7, 1.2); g.fill(); });
    var by = spava ? -10 : -13, kr = [[-13, 0, 7.5], [-6, -5, 8.5], [3, -6, 8.5], [11, -3, 7.5], [13, 3, 6], [-14, 4, 6], [-4, 4, 8], [5, 4, 8]];
    g.strokeStyle = P.linija; g.lineWidth = 1.8; kr.forEach(function (c) { krug2(g, c[0], by + c[1], c[2]); g.stroke(); });
    g.fillStyle = vuna; kr.forEach(function (c) { krug2(g, c[0], by + c[1], c[2]); g.fill(); });
    g.fillStyle = sen; [[-8, 5, 4], [2, 6, 4.5], [10, 5, 3.4]].forEach(function (c) { krug2(g, c[0], by + c[1], c[2]); g.fill(); });
    if (spava) { g.fillStyle = 'rgba(255,255,255,.55)'; zaobljen(g, -17, -21.2, 34, 2.2, 1.1); g.fill(); } // раван врх: на њега се скаче
    var gx = 17, gy = spava ? -8 : -16 + (Math.sin(t * 2.2 + x) > .55 ? 7 : 0); // глава; дању повремено пасе
    g.fillStyle = lice; g.strokeStyle = P.linija; g.lineWidth = .9; elipsa(g, gx, gy, 5.4, 6.4, -.25); g.fill(); g.stroke(); elipsa(g, gx - 5, gy - 4, 3.6, 1.7, .5); g.fill();
    g.fillStyle = vuna; krug2(g, gx - 1.6, gy - 6, 3.2); g.fill();
    if (spava) { g.strokeStyle = '#fff'; g.lineWidth = .8; g.beginPath(); g.arc(gx + 1.2, gy - .4, 1.5, .1 * PI, .9 * PI); g.stroke(); }
    else { g.fillStyle = '#fff'; krug2(g, gx + 1.4, gy - 1, 1.5); g.fill(); g.fillStyle = '#1a1420'; krug2(g, gx + 1.8, gy - 1, .8); g.fill(); }
    g.restore();
    if (spava) { g.fillStyle = 'rgba(255,255,255,.85)'; g.font = '700 7px "Golos Text",sans-serif'; g.fillText('z', x + smer * 20 - 2, y - 22 - Math.sin(t * 2) * 1.5); g.fillText('z', x + smer * 25 - 2, y - 29 - Math.sin(t * 2 + 1) * 1.5); }
    else if (lako) { g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 1.4; g.setLineDash([3, 4]); g.beginPath(); g.moveTo(O.x0 - 19, y - 2); g.lineTo(O.x1 + 19, y - 2); g.stroke(); g.setLineDash([]); }
  }
  // пузавица: саксија, стабљика која памти куда је расла, листови-степенице и врх на ком се стоји
  function loza(g, N, Lz, a, stoji, noc, m, t, lako) {
    var x = Lz.x, y = Lz.y, k, zel = 'rgb(' + mes([84, 170, 70], [52, 118, 108], m) + ')', zelT = 'rgb(' + mes([52, 128, 52], [34, 84, 88], m) + ')';
    g.lineCap = 'round'; g.lineJoin = 'round';
    function put() { var px = Lz.x, py = Lz.yTla - 10; g.beginPath(); g.moveTo(px, py); py = Lz.y + 3; g.lineTo(px, py); for (k = 0; k < a.length; k++) { if (a[k] > 0) px += a[k]; else py += a[k]; g.lineTo(px, py); } x = px; y = py - 3; }
    g.strokeStyle = P.linija; g.lineWidth = 7; put(); g.stroke(); g.strokeStyle = zel; g.lineWidth = 5.2; put(); g.stroke();
    g.strokeStyle = 'rgba(255,255,255,.22)'; g.lineWidth = 1.2; put(); g.stroke();
    Lz.lis.forEach(function (j) { var p = N.povrsi[j]; if (p.x0 < -900) return; var st = p.str > 0 ? 1 : -1, lx = st > 0 ? p.x0 - 3 : p.x1 + 3; g.save(); g.translate(lx, p.y0 + 2.5); if (st < 0) g.scale(-1, 1);
      g.fillStyle = zel; g.strokeStyle = P.linija; g.lineWidth = .9; g.beginPath(); g.moveTo(0, 1.5); g.quadraticCurveTo(10, -4.5, 25, -2.5); g.quadraticCurveTo(17, 6.5, 0, 1.5); g.fill(); g.stroke(); g.strokeStyle = zelT; g.beginPath(); g.moveTo(2, 1); g.lineTo(21, -1.6); g.stroke(); g.restore(); });
    // саксија
    var sy = Lz.yTla, cr = 'rgb(' + mes([214, 122, 74], [116, 84, 124], m) + ')', crT = 'rgb(' + mes([176, 92, 54], [88, 62, 100], m) + ')';
    g.fillStyle = cr; g.strokeStyle = P.linija; g.lineWidth = 1; g.beginPath(); g.moveTo(Lz.x - 11, sy - 14); g.lineTo(Lz.x + 11, sy - 14); g.lineTo(Lz.x + 8, sy); g.lineTo(Lz.x - 8, sy); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = crT; zaobljen(g, Lz.x - 13, sy - 18, 26, 5.4, 1.6); g.fill(); g.stroke();
    // врх: два листа чине раван степеник, а пупољак показује куда ће да расте
    var u = noc ? -PI / 2 : 0, raste = stoji ? Math.sin(t * 12) * .8 : 0;
    g.fillStyle = zel; g.strokeStyle = P.linija; g.lineWidth = 1;
    [-1, 1].forEach(function (st) { g.save(); g.translate(x, y + 2.5); g.scale(st, 1); g.beginPath(); g.moveTo(0, 2); g.quadraticCurveTo(9, -5, 19, -2.6); g.quadraticCurveTo(12, 7, 0, 2); g.fill(); g.stroke(); g.restore(); });
    g.fillStyle = 'rgba(255,255,255,.4)'; zaobljen(g, x - 15, y - .4, 30, 1.5, .7); g.fill();
    g.save(); g.translate(x + (noc ? 0 : 17), y + (noc ? -3 : 1)); g.rotate(u);
    g.fillStyle = noc ? 'rgb(' + mes([190, 232, 120], [176, 200, 255], m) + ')' : '#c8ee7a'; g.strokeStyle = P.linija; g.beginPath(); g.moveTo(-2, -3.4); g.quadraticCurveTo(8 + raste, -4.4, 11 + raste, 0); g.quadraticCurveTo(8 + raste, 4.4, -2, 3.4); g.closePath(); g.fill(); g.stroke(); g.restore();
    if (lako || stoji) { var aa = stoji ? .55 + .3 * Math.sin(t * 8) : .45, dx = noc ? 0 : 1, dy = noc ? -1 : 0, bx = x + dx * 34, byy = y - 6 + dy * 26; // стрелица: куда расте с ликом који је сада на реду
      g.fillStyle = noc ? 'rgba(206,196,255,' + aa.toFixed(2) + ')' : 'rgba(255,226,90,' + aa.toFixed(2) + ')'; g.beginPath(); g.moveTo(bx + dx * 8, byy + dy * 8); g.lineTo(bx - dy * 6 - dx * 2, byy - dx * 6 - dy * 2); g.lineTo(bx + dy * 6 - dx * 2, byy + dx * 6 - dy * 2); g.closePath(); g.fill(); }
  }
  // пријатељи седмог света
  function bumbar(g, x, y, t, m) {
    cvet(g, { x: x - 14, y: y, boja: 1 }, m); cvet(g, { x: x + 15, y: y, boja: 0 }, m);
    g.save(); g.translate(x, y - 30 + Math.sin(t * 3) * 3); var w = Math.sin(t * 50) * .45;
    g.fillStyle = 'rgba(255,255,255,.8)'; g.strokeStyle = 'rgba(90,90,120,.5)'; g.lineWidth = .6; elipsa(g, -3, -9, 8, 4.4, -.7 + w); g.fill(); g.stroke(); elipsa(g, 5, -9, 7, 4, .5 - w); g.fill(); g.stroke();
    g.fillStyle = '#2a2026'; g.strokeStyle = '#1a1418'; g.lineWidth = 1; elipsa(g, 0, 0, 13, 10); g.fill(); g.stroke();
    g.save(); elipsa(g, 0, 0, 13, 10); g.clip(); g.fillStyle = '#ffc42e'; g.fillRect(-8, -11, 6, 22); g.fillRect(3, -11, 5.5, 22); g.fillStyle = '#fff6e0'; g.fillRect(-14, -11, 4, 22); g.restore();
    g.fillStyle = '#fff'; krug2(g, 8.6, -2.6, 2.4); g.fill(); g.fillStyle = '#1a1418'; krug2(g, 9.2, -2.4, 1.2); g.fill();
    g.strokeStyle = '#1a1418'; g.lineWidth = .8; g.beginPath(); g.arc(8.4, 2.4, 2.2, .1 * PI, .8 * PI); g.stroke(); g.beginPath(); g.moveTo(9, -8.6); g.quadraticCurveTo(13, -14, 15, -12.5); g.moveTo(6, -9.4); g.quadraticCurveTo(8, -15.5, 11, -15); g.stroke();
    g.restore();
  }
  function merac(g, x, y, t, m) { // гусеница мерач на гранчици, скупљена у лук, па испружена
    var f = (Math.sin(t * 2.4) + 1) / 2, l = 26 + f * 26, r = x - l / 2, k, n = 8, b1 = 'rgb(' + mes([142, 206, 74], [92, 156, 124], m) + ')', b2 = 'rgb(' + mes([104, 172, 52], [64, 122, 104], m) + ')';
    g.strokeStyle = P.linija; g.lineWidth = 7.4; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - 34, y - 4); g.lineTo(x + 36, y - 6); g.stroke(); g.strokeStyle = P.stablo; g.lineWidth = 5.6; g.beginPath(); g.moveTo(x - 34, y - 4); g.lineTo(x + 36, y - 6); g.stroke();
    list7(g, x - 30, y - 6, -1.1, 14, P.krosnja2); list7(g, x + 33, y - 8, -.7, 15, P.krosnja);
    g.strokeStyle = P.linija; g.lineWidth = .9;
    for (k = 0; k < n; k++) { var q = k / (n - 1); g.fillStyle = k % 2 ? b2 : b1; elipsa(g, r + q * l, y - 12 - Math.sin(q * PI) * (1 - f) * 15, 4.4, 5); g.fill(); g.stroke(); }
    var hx = r + l + 2, hy = y - 14; g.fillStyle = b1; krug2(g, hx, hy, 6.4); g.fill(); g.stroke();
    g.fillStyle = '#fff'; krug2(g, hx + 2, hy - 1.4, 2.2); g.fill(); g.fillStyle = '#1a1420'; krug2(g, hx + 2.6, hy - 1.2, 1.1); g.fill();
    g.strokeStyle = '#1a1420'; g.lineWidth = .8; g.beginPath(); g.arc(hx + 1.6, hy + 1.6, 2.2, .1 * PI, .8 * PI); g.stroke(); g.beginPath(); g.moveTo(hx + 1, hy - 6); g.lineTo(hx + 3, hy - 10.5); g.moveTo(hx - 2, hy - 6); g.lineTo(hx - 2, hy - 10.5); g.stroke();
  }
  function jagnje(g, x, y, t, m) {
    var sk = Math.abs(Math.sin(t * 3.2)) * 5, vuna = 'rgb(' + mes([255, 252, 244], [214, 216, 248], m) + ')', lice = 'rgb(' + mes([246, 208, 196], [170, 150, 206], m) + ')';
    g.save(); g.translate(x, y - sk);
    g.fillStyle = lice; g.strokeStyle = P.linija; g.lineWidth = .9; [-8, -3, 4, 9].forEach(function (n, i) { zaobljen(g, n - 1.5, -9, 3, 9 + (i % 2 ? sk * .2 : 0), 1.3); g.fill(); g.stroke(); });
    var kr = [[-10, -16, 7], [-3, -20, 8], [6, -19, 7.5], [11, -14, 6.5], [-4, -12, 8], [5, -12, 7.5]];
    g.lineWidth = 1.8; kr.forEach(function (c) { krug2(g, c[0], c[1], c[2]); g.stroke(); }); g.fillStyle = vuna; kr.forEach(function (c) { krug2(g, c[0], c[1], c[2]); g.fill(); });
    g.fillStyle = lice; g.lineWidth = .9; elipsa(g, 15, -24, 6, 6.6, -.2); g.fill(); g.stroke(); elipsa(g, 9.4, -27, 4, 1.9, .5); g.fill(); g.stroke(); elipsa(g, 20, -28, 4, 1.9, -.6); g.fill(); g.stroke();
    g.fillStyle = vuna; krug2(g, 14, -30, 3.6); g.fill();
    g.fillStyle = '#1a1420'; krug2(g, 13.6, -24.6, 1.1); g.fill(); krug2(g, 17.8, -24.8, 1.1); g.fill(); g.fillStyle = '#ff9aa8'; krug2(g, 16, -21.6, 1.2); g.fill();
    g.strokeStyle = '#1a1420'; g.lineWidth = .7; g.beginPath(); g.arc(16, -20.6, 1.8, .15 * PI, .85 * PI); g.stroke();
    g.restore();
  }
  function guster(g, x, y, t, m) { // зелени гуштер се сунча на камену
    var b = 'rgb(' + mes([96, 186, 90], [64, 128, 120], m) + ')', bT = 'rgb(' + mes([58, 140, 66], [40, 92, 96], m) + ')', rep = Math.sin(t * 2) * 4;
    g.fillStyle = 'rgb(' + mes([176, 170, 160], [96, 96, 136], m) + ')'; g.strokeStyle = P.linija; g.lineWidth = 1; g.beginPath(); g.moveTo(x - 26, y); g.quadraticCurveTo(x - 24, y - 15, x - 6, y - 16); g.quadraticCurveTo(x + 18, y - 19, x + 26, y); g.closePath(); g.fill(); g.stroke();
    g.strokeStyle = P.linija; g.lineWidth = 6.6; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - 30, y - 6 + rep); g.quadraticCurveTo(x - 20, y - 24, x - 4, y - 21); g.stroke(); g.strokeStyle = b; g.lineWidth = 4.8; g.beginPath(); g.moveTo(x - 30, y - 6 + rep); g.quadraticCurveTo(x - 20, y - 24, x - 4, y - 21); g.stroke();
    g.strokeStyle = bT; g.lineWidth = 2.6; [[-4, -19, -9, -13], [8, -20, 13, -13]].forEach(function (n) { g.beginPath(); g.moveTo(x + n[0], y + n[1]); g.lineTo(x + n[2], y + n[3]); g.stroke(); });
    g.fillStyle = b; g.strokeStyle = P.linija; g.lineWidth = 1; elipsa(g, x + 3, y - 22, 11, 5.4, -.08); g.fill(); g.stroke();
    g.fillStyle = bT; [[-3, -24], [2, -25], [7, -24.5]].forEach(function (q) { krug2(g, x + q[0], y + q[1], 1.2); g.fill(); });
    g.fillStyle = b; g.beginPath(); g.moveTo(x + 11, y - 27); g.quadraticCurveTo(x + 22, y - 31, x + 25, y - 25); g.quadraticCurveTo(x + 21, y - 20, x + 11, y - 20); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#fff'; krug2(g, x + 18.6, y - 27, 2.2); g.fill(); g.fillStyle = '#1a1420'; krug2(g, x + 19.2, y - 26.8, 1.1); g.fill();
    g.strokeStyle = '#1a1420'; g.lineWidth = .7; g.beginPath(); g.moveTo(x + 18, y - 22.6); g.quadraticCurveTo(x + 21.5, y - 21.6, x + 24.4, y - 23.6); g.stroke();
  }
  function prijatelj(g, ko, x, y, t, m) {
    if (ko === 'konjic') return konjic(g, x, y, t, m); if (ko === 'vidra') return vidra(g, x, y, t, m); if (ko === 'kivi') return kivi(g, x, y, t, m); if (ko === 'vecernjaca') return vecernjaca(g, x - 22, y, t, m);
    if (ko === 'bumbar') return bumbar(g, x, y, t, m); if (ko === 'merac') return merac(g, x, y, t, m); if (ko === 'jagnje') return jagnje(g, x, y, t, m); if (ko === 'guster') return guster(g, x, y, t, m);
    if (ko === 'smesko') { suncokretSpreda(g, x, y, t); }
    else if (ko === 'medena') { cvet(g, { x: x - 12, y: y, boja: 0 }, m); cvet(g, { x: x + 12, y: y, boja: 2 }, m); g.save(); g.translate(x, y - 34 + Math.sin(t * 3) * 3); g.scale(1.7, 1.7); pcela(g, 0, 0, t, false, 1);
      g.strokeStyle = '#3a2a18'; g.lineWidth = .6; g.beginPath(); g.arc(4.4, .6, 1.3, .1 * PI, .8 * PI); g.stroke(); g.restore(); }
    else if (ko === 'sova') sova(g, x, y, t, m);
    else if (ko === 'cvrcak') cvrcak(g, x, y, t, m);
    else if (ko === 'zaba') zaba(g, x, y, t, m);
    else if (ko === 'slepimis') slepimis(g, x, y, t, m);
    else if (ko === 'pufnica') pufnica(g, x, y, t, m);
    else if (ko === 'zec') zec(g, x, y, t, m);
    else if (ko === 'slavuj') slavuj(g, x, y, t, m);
    else if (ko === 'leptir') leptirPrijatelj(g, x, y, t, m);
    else if (ko === 'srna') srna(g, x, y, t, m);
    else if (ko === 'vetruska') vetruska(g, x, y, t, m);
    else if (ko === 'paucic') paucic(g, x, y, t, m);
    else if (ko === 'lasta') lasta(g, x, y, t, m);
    else if (ko === 'roda') roda(g, x, y, t, m);
    else if (ko === 'saran') saran(g, x, y, t, m);
    else if (ko === 'snesko') snesko(g, x, y, t, m, 16);
    else if (ko === 'vodenkos') vodenkos(g, x, y, t, m);
    else if (ko === 'visibaba') visibaba(g, x, y, t, m);
    else if (ko === 'macka') macka(g, x, y, t, m);
    else if (ko === 'meda') meda(g, x, y, t, m);
    else if (ko === 'labud') labud(g, x, y, t, m);
    else if (ko === 'petao') petao(g, x, y, t, m);
    else { g.strokeStyle = P.drvoT; g.lineWidth = 2.6; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - 30); g.stroke(); g.fillStyle = P.drvo; g.strokeStyle = P.drvoT; g.lineWidth = 1.2; zaobljen(g, x - 13, y - 44, 26, 16, 3); g.fill(); g.stroke();
      g.fillStyle = '#6b4a32'; g.beginPath(); g.arc(x - 1, y - 33, 6, PI, 0); g.closePath(); g.fill(); g.fillStyle = '#e9c9a0'; elipsa(g, x + 6, y - 35, 3, 2); g.fill(); }
  }
  function suncokretSpreda(g, x, y, t) {
    var hy = y - 46 + Math.sin(t * 2) * 1.5, i;
    g.strokeStyle = P.list; g.lineWidth = 3.4; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 3, y - 22, x, hy + 10); g.stroke();
    g.fillStyle = P.list; elipsa(g, x - 9, y - 14, 9, 3.8, .5); g.fill(); elipsa(g, x + 9, y - 24, 9, 3.8, -.5); g.fill();
    g.fillStyle = '#ffcc33'; g.strokeStyle = '#b97f00'; g.lineWidth = .8;
    for (i = 0; i < 14; i++) { var u = i * PI / 7 + Math.sin(t) * .05; elipsa(g, x + Math.cos(u) * 16, hy + Math.sin(u) * 16, 6.4, 3, u); g.fill(); g.stroke(); }
    g.fillStyle = '#7a4a1e'; krug2(g, x, hy, 12.5); g.fill();
    g.fillStyle = '#2a1a10'; krug2(g, x - 4.4, hy - 2.4, 1.5); g.fill(); krug2(g, x + 4.4, hy - 2.4, 1.5); g.fill();
    g.strokeStyle = '#2a1a10'; g.lineWidth = 1.3; g.beginPath(); g.arc(x, hy + .6, 5.4, .15 * PI, .85 * PI); g.stroke();
    g.fillStyle = 'rgba(255,140,120,.55)'; krug2(g, x - 7.6, hy + 2.2, 1.9); g.fill(); krug2(g, x + 7.6, hy + 2.2, 1.9); g.fill();
  }
  // мала светлост: дете које није на реду иде за ликом
  function svetlost(g, x, y, ko, t) {
    if (ko === 'plavka') { sjaj(g, x, y, 11, '110,170,255', 1.5); g.fillStyle = '#dcebff'; krug2(g, x, y, 3.2); g.fill(); g.fillStyle = '#5b8cc9'; krug2(g, x, y, 2); g.fill(); }
    else { sjaj(g, x, y, 10, '150,140,220', 1.1); g.fillStyle = '#1b1b36'; g.strokeStyle = '#d8d2ff'; g.lineWidth = .9; krug2(g, x, y, 3.4); g.fill(); g.stroke(); g.fillStyle = '#fff'; zvezda(g, x + .6, y - .4, 1.7, t * 2); g.fill(); }
  }

  // ---------- цела слика ----------
  // ef: { m, t, hod, cestice, pratilac:{x,y}, slavi }
  function nacrtaj(g, N, s, kam, ef) {
    var m = ef.m, t = ef.t, i, noc = s.lik === 'mracko', lako = N.tez === 'L', x0 = kam.x - 60, x1 = kam.x + kam.w + 60;
    if (N.dvo) return nacrtajDvo(g, N, s, kam, ef);
    paleta(Math.round(m * 20) / 20, N.opis.soba ? 8 : N.opis.sumrak ? 2 : N.opis.svet);
    if (N.opis.soba) pozadinaSoba(g, N, kam, m, t); else pozadina(g, N, kam, m, t);
    if (N.zmajevi.length) root.Svet.postaviZmajeve(N, s.luk, s.luk);
    var peti = N.opis.svet === 4; if (peti) root.Svet.namesti(N, s);
    if (N.basta) root.Svet.postaviBastu(N, s);
    if (N.svet8) root.Svet.postaviOsmi(N, s);
    var sesti = N.opis.svet === 5, dtS = Math.min(.1, Math.max(0, t - (ef.tStaro === undefined ? t : ef.tStaro))); ef.tStaro = t;
    g.save(); g.translate(-kam.x, -kam.y);
    if (sesti) {
      if (N.slama) kumovaSlama(g, N.slama, m);
      N.prozori.forEach(function (q) { if (q.x > x0 - 60 && q.x < x1 + 60) prozorKuca(g, N, q, root.Svet.prozorSija(N, q, s.t), m, t); });
      N.ukrasi.forEach(function (d) { if (d.vrsta === 'dimnjak') dimnjak(g, d); else if (d.vrsta === 'soba') soba(g, d); });
    }
    N.ukrasi.forEach(function (d) { if (d.vrsta === 'kola' || d.x < x0 - 60 || d.x > x1 + 60) return; if (d.vrsta === 'kuca') kuca(g, d, m); else if (d.vrsta === 'drvo') drvo(g, d, m); else if (d.vrsta === 'vrba') vrba(g, d, t); else if (d.vrsta === 'bor') { bor(g, d); if (peti) snezniVrh(g, d); } else if (d.vrsta === 'mlin') mlin(g, d, m); else if (d.vrsta === 'krosnja') krosnja(g, d, t); });
    var ob = N.oblaci.length > 0, S = root.Svet;
    N.povrsi.forEach(function (p) { if (p.vrsta === 'zrak' && p.x1 > x0 - 80 && p.x0 < x1) zrak(g, p, m, t, ob && S.podOblakom(N, s.t, (p.x0 + p.x1) / 2, s)); });
    N.ukrasi.forEach(function (d) { if (d.vrsta !== 'tunel' || d.x1 < x0 || d.x0 > x1) return; g.fillStyle = P.zemljaT; g.fillRect(d.x0, d.y, d.x1 - d.x0, T); g.fillStyle = 'rgba(20,12,30,.45)'; g.fillRect(d.x0, d.y, d.x1 - d.x0, T);
      g.fillStyle = P.drvoT; g.fillRect(d.x0, d.y, 3, T); g.fillRect(d.x1 - 3, d.y, 3, T); for (var x = d.x0 + 24; x < d.x1 - 6; x += 24) g.fillRect(x - 1, d.y, 2, T); });
    N.tockovi.forEach(function (q) { if (q.x + q.R + 40 > x0 && q.x - q.R - 40 < x1) tocak(g, N, q, m, t); });
    if (sesti) krovovi(g, N, kam); else teren(g, N, kam);
    voda(g, N, kam, m, t);
    N.reke.forEach(function (R, j) { if (R.x1 > x0 && R.x0 < x1) { reka(g, N, R, s.rk[j * 2 + 1], noc, m, t, lako); splav(g, N.povrsi[R.p], m, t); } });
    N.ploce.forEach(function (q, j) { if (q.x > x0 && q.x < x1) ploca(g, q, S.pritisnuta(N, s, j), m, t); });
    if (sesti) {
      if (N.kisa && N.kisa.x1 > x0 && N.kisa.x0 < x1) kisa(g, N, m, t);
      N.jutra.forEach(function (j) { jutarnji(g, N, j, S.krajZraka(N, s.kap, j.i), m, t, ef, dtS); });
      if (N.duga) lukDuge(g, N, s, m, t, ef);
      if (N.kapci.length) kapci(g, N, s, m, x0, x1);
      if (N.hub) nebeskiKrug(g, N, s, m, t, ef.okret || 0, lako);
      if (N.tacke.length) sazvezdje(g, N, s, m, t, ef);
      N.povrsi.forEach(function (p) { if (p.vrsta === 'zvezdica' && p.x1 > x0 && p.x0 < x1) plocaZvezde(g, N, p, s, m, t, lako); });
      N.prozori.forEach(function (q) { if (q.x1 > x0 && q.x0 < x1) prozorSnop(g, q, S.prozorSija(N, q, s.t), m, t); });
    }
    if (peti) {
      N.snegovi.forEach(function (q) { if (q.x1 > x0 && q.x0 < x1) sneg(g, q); });
      N.ledovi.forEach(function (i) { var p = N.povrsi[i]; if (p.x1 > x0 && p.x0 < x1) plocaLeda(g, p.x0, p.x1, p.y0, s.led, N.led.drzi, m, t, (s.led - N.led.drzi) * N.led.topi, i); });
      N.sante.forEach(function (q) { for (var k = 0; k < q.n; k++) santa(g, N, q, N.povrsi[q.prva + k], s, m, t); });
      N.hladovi.forEach(function (q) { if (q.x1 > x0 && q.x0 < x1) { if (q.x1 - q.x0 > 200) granje(g, q, kam, t); hlad(g, q, kam, m, q.y < 0 ? N.cilj.y : q.y); } });
      N.kapije.forEach(function (d) { if (d.x > x0 && d.x < x1) kapija(g, d, m); });
    }
    N.ukrasi.forEach(function (d) { if (d.vrsta === 'kola' || d.x < x0 || d.x > x1) return; if (d.vrsta === 'zbun') zbun(g, d, m, Math.max(0, Math.min(1, 1.6 - Math.abs(s.x - d.x) / 70))); else if (d.vrsta === 'cvet') cvet(g, d, m); else if (d.vrsta === 'trska') trska(g, d); else if (d.vrsta === 'stena') stena(g, d); else if (d.vrsta === 'fenjer') fenjer(g, d, m, t); else if (d.vrsta === 'vetrokaz') vetrokaz(g, d, m, t); else if (d.vrsta === 'stog') stog(g, d, m); });
    N.maslacci.forEach(function (d) { if (!d.trag) return; if (!d.pt) d.pt = S.trag(N, d); // „Лако”: пут пахуље, жуте тачке су Плавкин део, а љубичасте Мрачков
      d.pt.forEach(function (q) { if (q.x < x0 || q.x > x1) return; g.fillStyle = q.noc ? 'rgba(' + mes([104, 88, 176], [196, 186, 255], m) + ',.7)' : 'rgba(' + mes([255, 250, 214], [255, 224, 130], m) + ',.85)'; krug2(g, q.x, q.y, 2.3); g.fill(); }); });
    N.maslacci.forEach(function (d, j) { if (d.x > x0 && d.x < x1) maslacak(g, d, s.mas[j], m, t); });
    N.zmajevi.forEach(function (j) { var p = N.povrsi[j]; if (p.zm.x + p.zm.d + 60 > x0 && p.zm.x - p.zm.d - 60 < x1) zmaj(g, N, p, s, m, t); });
    N.ekrani.forEach(function (e, j) { if (e.x + e.R > x0 && e.x - e.R < x1) ekran(g, e, s.ekrani >> j & 1, m, t); });
    N.povrsi.forEach(function (p) { if (p.x1 < x0 || p.x0 > x1) return; if (p.vrsta === 'daska') daska(g, p); else if (p.vrsta === 'svici') svici(g, p, m, t, noc ? root.Svet.aktivna(N, s, p) : true, lako);
      else if (p.vrsta === 'nalepnica') nalepnica(g, p, s.nal, noc, m, t, lako); else if (p.vrsta === 'most') most(g, p, S.aktivna(N, s, p), m, t);
      else if (p.vrsta === 'roj') roj(g, p, m, t, noc ? root.Svet.aktivna(N, s, p) : true, lako);
      else if (p.vrsta === 'lokvanj') lokvanj(g, p, m); else if (p.vrsta === 'mesec') mesecina(g, p, m, t, !(ob && S.podOblakom(N, s.t, (p.x0 + p.x1) / 2, s)), lako); });
    if (N.bacaci.length) N.bacaci.forEach(function (b) { if (b.x > x0 && b.x < x1) bacac(g, b, m, t, lako); });
    N.gusenice.forEach(function (G, j) { if (G.x1 + 40 < x0 || G.x0 - 40 > x1) return; grancica(g, N, G, m, t); gusenica(g, G, s.gus[j * 4], s.gus[j * 4 + 1], s.gus[j * 4 + 3], noc, m, t); });
    N.ptice.forEach(function (B) { if (B.x1 + 60 > x0 && B.x0 - 60 < x1) pticaNad(g, N, B, S.pticaGde(B, s.t), m, t, lako); });
    N.ovce.forEach(function (O, j) { var ox = s.ov[j * 2]; if (ox > x0 && ox < x1) ovca(g, O, ox, s.ov[j * 2 + 1], noc, m, t, lako); });
    N.loze.forEach(function (Lz, j) { var q = N.povrsi[Lz.vrh]; if (Math.min(Lz.x, q.x0) - 40 < x1 && Math.max(Lz.x, q.x1) + 40 > x0) loza(g, N, Lz, s.lz[j], s.tlo && s.pov === Lz.vrh, noc, m, t, lako); });
    N.semena.forEach(function (b, j) { if (b.x > x0 - 50 && b.x < x1 + 50) pasulj(g, N, b, s.seme >> j & 1, m, t, lako); });
    N.ukrasi.forEach(function (d) { if (d.vrsta === 'kola' && d.zv[4][0] > x0 && d.zv[0][0] < x1) kola(g, N, s, d, m, t, lako); });
    N.suncokreti.forEach(function (c) { if (c.x > x0 && c.x < x1) suncokret(g, c, m, t, false); });
    N.lampe.forEach(function (l, j) { if (l.x > x0 && l.x < x1) lampa(g, l, j <= s.lampa, t); });
    N.znaci.forEach(function (z) { if (z.x > x0 && z.x < x1) znak(g, z, t); });
    N.zvezde.forEach(function (z, j) { if (s.zvezde >> j & 1 || z.x < x0 || z.x > x1) return; zvezdica(g, z, m, t, !(z.kad === 1 && noc || z.kad === 2 && (!noc || root.Svet.uPlavom(N, s, z.x, z.y)))); });
    if (N.cilj.glava) { if (N.cilj.x > x0 - 40 && N.cilj.x < x1) snesko(g, N.cilj.x + 34, N.cilj.y, t, m, s.glava, N.cilj.glava); }
    else if (N.cilj.x > x0 && N.cilj.x < x1) prijatelj(g, N.cilj.ko, N.cilj.x + (N.cilj.ko === 'jez' ? 0 : 22), N.cilj.y, t, m);
    if (N.jez) { var J = N.jez, spava = !noc || root.Svet.uPlavom(N, s, s.jx, J.y - 8); jez(g, s.jx, J.y, s.jsmer, spava && !s.jstig, s.jhod, t, !root.Svet.cvrsto(N, Math.floor(s.jx / T), Math.floor((J.y + 1) / T)) && !(noc && !spava));
      if (s.jstig) { g.fillStyle = '#ff6b8a'; var hy = J.y - 24 - (t * 14 % 12); g.globalAlpha = 1 - (t * 14 % 12) / 12; srce(g, s.jx, hy, 3.4); g.globalAlpha = 1; } }
    for (i = 0; i < N.grudve.length; i++) if (s.gr[i * 4] > x0 && s.gr[i * 4] < x1) grudva(g, N, s, i, m, t);
    N.pcele.forEach(function (b) { var q = root.Svet.pcelaGde(b, s.t, noc); if (q.x > x0 && q.x < x1) (b.nocna ? nocniLeptir : pcela)(g, q.x, q.y, t, q.spava, Math.cos(2 * PI * (s.t / 60) / b.per + b.faza) >= 0 ? 1 : -1); });
    N.oblaci.forEach(function (o) { var cx = S.oblakGde(o, s.t, s); if (cx + o.w / 2 > x0 - 20 && cx - o.w / 2 < x1 + 20) oblak(g, o, cx, m, N.H + 60, kam.y); });
    if (N.vetrovi.length) vetar(g, N, kam, m, t, ef.vet || 0);
    if (ef.pratilac) svetlost(g, ef.pratilac.x, ef.pratilac.y, noc ? 'plavka' : 'mracko', t);
    if (N.dvoje) { var dr = noc ? 'plavka' : 'mracko'; g.globalAlpha = .92; crtajLika(g, dr, s.ox, s.oy + .5, { smer: s.ox < N.cilj.x ? 1 : -1, poza: s.kraj ? 'slavi' : '', hod: 0, nagib: 0 }); g.globalAlpha = 1; }
    // лик
    if (!(s.nepov > 0 && Math.floor(s.nepov / 5) % 2 === 0 && !s.mrtav)) {
      if (m > .3) sjaj(g, s.x, s.y - 20, 26, '200,205,255', m * .9);
      var poza = s.kraj ? 'slavi' : s.nepov > 62 ? 'osam' : !s.tlo ? 'skok' : s.gura > 0 ? 'hoda' : (s.pov >= 0 && N.povrsi[s.pov].klizi) ? 'slavi' : Math.abs(s.vx) > 12 ? 'hoda' : '';
      if (s.leb) pahulja(g, s.x, s.y, m, t);
      crtajLika(g, s.lik, s.x, s.y + .5, { smer: s.smer, poza: poza, hod: ef.hod, nagib: s.tlo && s.pov >= 0 && N.povrsi[s.pov].klizi ? Math.atan(N.povrsi[s.pov].nagib) * .5 : 0 });
    }
    if (N.oci) okoMere(g, N, s, m);
    if (ef.cestice) ef.cestice.forEach(function (c) {
      var a = Math.max(0, c.z / c.z0); g.globalAlpha = a;
      if (c.v === 'krug') { g.strokeStyle = c.b; g.lineWidth = 2.2 * a + .4; krug2(g, c.x, c.y, c.r); g.stroke(); }
      else if (c.v === 'zv') { g.fillStyle = c.b; zvezda(g, c.x, c.y, c.r * (.5 + a * .5), c.z * .2); g.fill(); }
      else { g.fillStyle = c.b; krug2(g, c.x, c.y, c.r * a + .3); g.fill(); }
      g.globalAlpha = 1;
    });
    g.restore();
  }
  function srce(g, x, y, r) { g.beginPath(); g.moveTo(x, y + r); g.bezierCurveTo(x - r * 2, y - r * .4, x - r * .9, y - r * 1.7, x, y - r * .5); g.bezierCurveTo(x + r * .9, y - r * 1.7, x + r * 2, y - r * .4, x, y + r); g.fill(); }

  var Crtez = { nacrtaj: nacrtaj, lik: crtajLika, prijatelj: prijatelj, paleta: paleta, jez: jez, srce: srce, zvezda: zvezda, GLAVE: GLAVE, kadStigne: null };
  root.Crtez = Crtez;
})(typeof window !== 'undefined' ? window : this);

// „Свако на свој начин”, Четврти успон, нивои 41, 42 и 44: цртежи за јастуке од снега, лед са бојама, дугу око Белке, балон и полице које памте боју.
// ef.c7 памти оно што постоји само на слици: колико је који јастук још угнут, кад је дуга око Белке синула и које полице трепере.
(function (root) {
  'use strict';
  var DUGA = ['#e5364c', '#ff9a2e', '#ffd23e', '#62b64a', '#3fa9dd', '#4a5fd0', '#9a6cff'];
  root.Crtez7 = function (A) {
    var T = A.T, PI = Math.PI, LIN = A.LIN, krug = A.krug2, el = A.elipsa, zao = A.zaobljen, crta = A.crta, slucaj = A.slucaj, sjaj = A.sjaj, S = root.Svet;

    // ---------- 41: јастуци, лед са бојама, дуга око Белке ----------
    function jastuk(g, p, s, ef, t) { // пун снежни јастук: мек, обао, са шавовима; под Белком се угне
      var w = p.x1 - p.x0, u = ef.c7.jast[p.i] || 0, na = s.tlo && s.pov === p.i, d = na ? 3 : 0, q = u > 0 ? Math.sin(u * .7) * u * .28 : 0, y = p.y + d * .5 - q, H = 12 - d * .5, i, n = Math.max(1, Math.round(w / 44));
      g.lineJoin = g.lineCap = 'round'; sjaj(g, (p.x0 + p.x1) / 2, p.y + 4, w * .45 + 10, '220,236,255', .55);
      var gr = g.createLinearGradient(0, p.y - 3, 0, p.y + 13); gr.addColorStop(0, '#ffffff'); gr.addColorStop(.55, '#eef4ff'); gr.addColorStop(1, '#b9cdeb'); g.fillStyle = gr; g.strokeStyle = LIN; g.lineWidth = 1.5;
      g.beginPath(); g.moveTo(p.x0 + 4, y + H); g.quadraticCurveTo(p.x0 - 4, y + H * .5, p.x0 + 3, y + 1); for (i = 0; i < n; i++) { var a = p.x0 + 3 + (w - 6) * i / n, b = p.x0 + 3 + (w - 6) * (i + 1) / n; g.quadraticCurveTo((a + b) / 2, y - 3.4 + d, b, y + 1); } g.quadraticCurveTo(p.x1 + 4, y + H * .5, p.x1 - 4, y + H); g.closePath(); g.fill(); g.stroke();
      g.strokeStyle = 'rgba(110,140,190,.75)'; g.lineWidth = 1; for (i = 1; i < n; i++) { var x = p.x0 + 3 + (w - 6) * i / n; g.beginPath(); g.moveTo(x, y + 1); g.quadraticCurveTo(x - 2, y + H * .5, x, y + H - 1); g.stroke(); }
      for (i = 0; i < n; i++) { x = p.x0 + 3 + (w - 6) * (i + .5) / n; g.strokeStyle = '#5b86c8'; g.lineWidth = 1.7; g.beginPath(); g.moveTo(x - 5, y + 8.4); g.lineTo(x, y + 4.4); g.lineTo(x + 5, y + 8.4); g.stroke(); } // стрелица нагоре: одавде се одбија
    }
    function kapak(g, K, kp, svetli, traje, s, ef, t) { // ледени поклопац: на њему је онолико пруга колико боја треба
      var w = K.x1 - K.x0, h = K.y1 - K.y0, i, x, dosta = s.bo >= K.n, sir = Math.min(11, (w - 10) / K.n), poc = (K.x0 + K.x1) / 2 - sir * K.n / 2; g.lineJoin = g.lineCap = 'round';
      if (kp) { // пробијен: види се где је био; на „Тешко” се ивице полако хватају
        g.strokeStyle = 'rgba(70,130,190,.6)'; g.lineWidth = 1.2; g.setLineDash([3, 6]); g.strokeRect(K.x0 + 1, K.y0 + 1, w - 2, h - 2); g.setLineDash([]);
        var k = kp > 0 ? 1 - kp / traje : .1, dd = w / 2 * Math.max(.06, k * .92); g.fillStyle = 'rgba(200,236,252,.9)'; g.strokeStyle = '#2f6ea8'; [[K.x0, 1], [K.x1, -1]].forEach(function (z) { g.beginPath(); g.moveTo(z[0], K.y0); g.lineTo(z[0] + z[1] * dd, K.y0 + 2); g.lineTo(z[0] + z[1] * dd * .7, K.y0 + h * .5); g.lineTo(z[0] + z[1] * dd * .95, K.y1 - 1); g.lineTo(z[0], K.y1); g.closePath(); g.fill(); g.stroke(); });
        return; }
      var tr = ef.c7.tvrd > 0 ? Math.sin(ef.c7.tvrd * 2.2) * ef.c7.tvrd * .12 : 0; g.save(); g.translate(0, tr);
      if (dosta) sjaj(g, (K.x0 + K.x1) / 2, (K.y0 + K.y1) / 2, w * .6 + 12, '255,244,190', 1);
      var gr = g.createLinearGradient(0, K.y0, 0, K.y1); gr.addColorStop(0, '#f3fcff'); gr.addColorStop(.4, '#c2e9fa'); gr.addColorStop(1, '#7cc4ea'); g.fillStyle = gr; g.strokeStyle = '#1f5c94'; g.lineWidth = 1.7; zao(g, K.x0 + .8, K.y0 + .8, w - 1.6, h - 1.6, 3); g.fill(); g.stroke();
      g.strokeStyle = 'rgba(255,255,255,.95)'; g.lineWidth = 1.6; crta(g, K.x0 + 5, K.y0 + 3.4, K.x0 + w * .4, K.y0 + 3.4);
      var vv = Math.min(h - 6, 15); for (i = 0; i < K.n; i++) { x = poc + i * sir; var ima = i < s.bo; g.globalAlpha = ima ? 1 : .55; g.fillStyle = DUGA[i]; g.strokeStyle = '#123f6b'; g.lineWidth = ima ? 1.3 : .8; zao(g, x + 1.2, K.y1 - 3 - vv, sir - 2.4, vv, 2); g.fill(); g.stroke(); if (ima) { g.fillStyle = 'rgba(255,255,255,.75)'; el(g, x + sir * .36, K.y1 - vv + .5, 1.1, 2.4); g.fill(); } } g.globalAlpha = 1;
      if (dosta) { g.strokeStyle = '#fffbe0'; g.lineWidth = 2; g.globalAlpha = .6 + .4 * Math.sin(t * 14); zao(g, K.x0 - 1, K.y0 - 1, w + 2, h + 2, 4); g.stroke(); g.globalAlpha = 1; }
      g.fillStyle = '#d9f2ff'; g.strokeStyle = '#1f5c94'; g.lineWidth = 1; for (x = K.x0 + 5; x < K.x1 - 3; x += 9) { var l = 3 + slucaj(x) * 5; g.beginPath(); g.moveTo(x - 2, K.y1 - 1); g.lineTo(x + 2, K.y1 - 1); g.lineTo(x, K.y1 + l); g.closePath(); g.fill(); g.stroke(); }
      g.restore();
    }
    function bojeOkoBelke(g, s, ef, t) { // седам боја у луку око Белке: упаљене су оне које је скупила одскоком
      var i, cx = s.x, cy = s.y - 17, R = 25 + (ef.c7.sinula > 0 ? ef.c7.sinula * .25 : 0); if (!s.bo && s.tlo && !ef.ucinio) return;
      for (i = 0; i < 7; i++) { var u = -PI * .5 + (i - 3) * .47, x = cx + Math.cos(u) * R, y = cy + Math.sin(u) * R, ima = i < s.bo; g.fillStyle = ima ? DUGA[i] : 'rgba(255,255,255,.35)'; g.strokeStyle = ima ? LIN : 'rgba(60,60,90,.45)'; g.lineWidth = 1; if (ima) { g.fillStyle = 'rgba(255,255,255,.85)'; krug(g, x, y, 5.4); g.fill(); g.fillStyle = DUGA[i]; } krug(g, x, y, ima ? 4 : 2.3); g.fill(); g.stroke(); }
    }

    // ---------- 42: балон и гране ----------
    // купола је широка 2 * 31 и иде од 44 до 100 изнад пода корпе: тачно оно што трње погађа
    function balon(g, N, s, j, t) {
      var x = s.oa[j], y = s.ob[j], na = s.tlo && s.pov >= 0 && N.povrsi[s.pov].bq === j, topao = na && s.lik === 'zarko', hladan = na && s.lik === 'belka', nag = Math.max(-1, Math.min(1, s.oc[j] / 42)), i;
      g.save(); g.lineJoin = g.lineCap = 'round';
      g.strokeStyle = LIN; g.lineWidth = 1.5; [-19, 19].forEach(function (k) { crta(g, x + k, y - 1, x + k * .74, y - 49); }); g.lineWidth = 1; [-8, 8].forEach(function (k) { crta(g, x + k * 2, y - 14, x + k * .9, y - 46); });
      if (hladan) { g.fillStyle = '#fff'; g.strokeStyle = '#6fa8dc'; g.lineWidth = .9; [-1, 1].forEach(function (k) { for (i = 0; i < 3; i++) { krug(g, x + k * (18.4 - i * 1.6), y - 11 - i * 12, 2.2); g.fill(); g.stroke(); } }); }
      if (topao) sjaj(g, x, y - 72, 44, '255,170,60', .9);
      var gr = g.createRadialGradient(x - 9, y - 82, 4, x, y - 72, 36); gr.addColorStop(0, hladan ? '#d9ecff' : '#ffe9b0'); gr.addColorStop(1, hladan ? '#5f9fdc' : '#ff9a3e'); g.fillStyle = gr; g.strokeStyle = LIN; g.lineWidth = 1.8;
      function kupola() { g.beginPath(); g.moveTo(x - 13, y - 44.8); g.bezierCurveTo(x - 25, y - 53, x - 30.4, y - 62, x - 30.4, y - 72); g.bezierCurveTo(x - 30.4, y - 109, x + 30.4, y - 109, x + 30.4, y - 72); g.bezierCurveTo(x + 30.4, y - 62, x + 25, y - 53, x + 13, y - 44.8); g.closePath(); }
      kupola(); g.fill(); g.save(); g.clip(); ['#e5364c', '#ffd23e', '#4a8fe0'].forEach(function (b, i) { g.fillStyle = b; g.globalAlpha = hladan ? .55 : .9; var a = [-20, 0, 20][i]; g.beginPath(); g.moveTo(x + a * .5 - 3.4, y - 44); g.quadraticCurveTo(x + a * 1.25 - 7, y - 74, x + a * .2 - 2, y - 101); g.lineTo(x + a * .2 + 2, y - 101); g.quadraticCurveTo(x + a * 1.25 + 7, y - 74, x + a * .5 + 3.4, y - 44); g.closePath(); g.fill(); }); g.globalAlpha = 1; g.fillStyle = 'rgba(255,255,255,.5)'; el(g, x - 16, y - 84, 4, 9, .5); g.fill(); g.restore(); kupola(); g.stroke();
      g.fillStyle = '#8a4a2a'; g.lineWidth = 1.2; zao(g, x - 14, y - 47, 28, 4, 1.6); g.fill(); g.stroke();
      if (topao) { var pl = 7 + Math.sin(t * 17) * 1.6; g.fillStyle = '#ff7a2e'; g.beginPath(); g.moveTo(x - 4.4, y - 41); g.quadraticCurveTo(x - 5, y - 45, x + Math.sin(t * 11), y - 43 - pl); g.quadraticCurveTo(x + 5, y - 45, x + 4.4, y - 41); g.closePath(); g.fill(); g.fillStyle = '#ffe27a'; el(g, x, y - 43, 2, 3); g.fill(); }
      // корпа иза детета
      g.save(); g.translate(x, y); g.rotate(nag * .05); g.fillStyle = '#8a5a30'; g.strokeStyle = LIN; g.lineWidth = 1.3; zao(g, -21, -11, 42, 12, 2); g.fill(); g.stroke(); g.restore();
      // куда иде: стрелица испод корпе
      if (na) { g.fillStyle = topao ? '#ff8a2e' : '#4a8fe0'; g.strokeStyle = '#fff'; g.lineWidth = 1.4; var sm = topao ? -1 : 1, yy = y + 20 + Math.sin(t * 6) * 1.6; g.beginPath(); g.moveTo(x, yy + sm * 6); g.lineTo(x - 6, yy - sm * 2); g.lineTo(x + 6, yy - sm * 2); g.closePath(); g.stroke(); g.fill();
        if (Math.abs(nag) > .15) { var q = nag > 0 ? 1 : -1; yy = y + 3; g.beginPath(); g.moveTo(x + q * 33, yy); g.lineTo(x + q * 26, yy - 5); g.lineTo(x + q * 26, yy + 5); g.closePath(); g.stroke(); g.fill(); } }
      g.restore();
    }
    function korpaNapred(g, N, s, j) { // предња страна корпе иде преко ногу
      var x = s.oa[j], y = s.ob[j], nag = Math.max(-1, Math.min(1, s.oc[j] / 42)), i; g.save(); g.translate(x, y); g.rotate(nag * .05); g.lineJoin = 'round'; g.fillStyle = '#c98a4a'; g.strokeStyle = LIN; g.lineWidth = 1.5; g.beginPath(); g.moveTo(-21, -7); g.lineTo(21, -7); g.lineTo(18.6, 7.4); g.lineTo(-18.6, 7.4); g.closePath(); g.fill(); g.stroke();
      g.strokeStyle = 'rgba(90,50,24,.7)'; g.lineWidth = 1; for (i = -2; i <= 2; i++) crta(g, i * 7.4, -5, i * 6.8, 6.4); crta(g, -19.6, .6, 19.6, .6); g.fillStyle = '#e2ab6a'; g.strokeStyle = LIN; g.lineWidth = 1.2; zao(g, -22, -9.4, 44, 4, 2); g.fill(); g.stroke(); g.restore();
    }
    function grana(g, N, R, trnje, t) { // грана пуна трња: положена расте са ивице, усправна виси
      var w = R.x1 - R.x0, h = R.y1 - R.y0, x, y, i; g.lineCap = g.lineJoin = 'round'; trnje(g, R.x0, R.x1, R.y0, R.y1, false, t);
      if (w > h) { y = (R.y0 + R.y1) / 2; [[8.6, LIN], [6.2, '#7a5038']].forEach(function (b) { g.strokeStyle = b[1]; g.lineWidth = b[0]; g.beginPath(); g.moveTo(R.x0 + 4, y); for (x = R.x0 + 4; x < R.x1 - 4; x += 12) g.quadraticCurveTo(x + 6, y + (slucaj(x) - .5) * 9, Math.min(R.x1 - 4, x + 12), y); g.stroke(); }); }
      else { x = (R.x0 + R.x1) / 2; [[8.6, LIN], [6.2, '#7a5038']].forEach(function (b) { g.strokeStyle = b[1]; g.lineWidth = b[0]; g.beginPath(); g.moveTo(x, R.y0 + 4); for (y = R.y0 + 4; y < R.y1 - 4; y += 12) g.quadraticCurveTo(x + (slucaj(y) - .5) * 9, y + 6, x, Math.min(R.y1 - 4, y + 12)); g.stroke(); }); }
      g.fillStyle = '#ffdfe2'; g.strokeStyle = '#2c1620'; g.lineWidth = 1; var n = Math.round((w + h) / 9);
      for (i = 0; i < n; i++) { var k = i % 2 ? 1 : -1, z = (i + .5) / n; g.beginPath(); if (w > h) { x = R.x0 + z * w; g.moveTo(x - 3, y + k * 3); g.lineTo(x + 3, y + k * 3); g.lineTo(x + 1, y + k * 11.6); } else { y = R.y0 + z * h; g.moveTo(x + k * 3, y - 3); g.lineTo(x + k * 3, y + 3); g.lineTo(x + k * Math.min(16, w / 2 - .4), y + 1); } g.closePath(); g.fill(); g.stroke(); if (w > h) y = (R.y0 + R.y1) / 2; }
    }

    // ---------- 44: полице које памте боју ----------
    function list(g, x, y, r) { g.beginPath(); g.moveTo(x - r, y + r * .5); g.quadraticCurveTo(x - r * .7, y - r, x + r, y - r * .8); g.quadraticCurveTo(x + r * .9, y + r * .8, x - r, y + r * .5); g.closePath(); }
    function znakKo(g, ko, x, y, r, boja) { // лист за Травку, сунце за Златка: облик говори и без боје
      g.lineJoin = g.lineCap = 'round';
      if (ko === 'travka') { g.fillStyle = boja ? '#4fae3c' : '#d8d4dc'; g.strokeStyle = LIN; g.lineWidth = 1.2; list(g, x, y, r); g.fill(); g.stroke(); g.lineWidth = 1; crta(g, x - r * 1.35, y + r * .95, x + r * .5, y - r * .4); }
      else { g.strokeStyle = LIN; g.lineWidth = 2.9; for (var p = 0; p < 2; p++) { for (var i = 0; i < 8; i++) { var u = i * PI / 4; crta(g, x + Math.cos(u) * r * .85, y + Math.sin(u) * r * .85, x + Math.cos(u) * r * 1.3, y + Math.sin(u) * r * 1.3); } g.strokeStyle = boja ? '#ffb81f' : '#d8d4dc'; g.lineWidth = 1.5; } g.fillStyle = boja ? '#ffd23e' : '#d8d4dc'; g.strokeStyle = LIN; g.lineWidth = 1.2; krug(g, x, y, r * .62); g.fill(); g.stroke(); }
    }
    function bojna(g, p, F, ima, s, ef, t) { // ima: ко је последњи стајао. Кад је право дете, полица цвета; кад није, остаје у жутом или у зеленом и знак је сив
      var w = p.x1 - p.x0, dobro = ima === F.ko, x, i, y = p.y, cx = (p.x0 + p.x1) / 2, mig = s.fali > 0 && !dobro; g.lineJoin = g.lineCap = 'round';
      if (dobro) sjaj(g, cx, y + 5, w * .5 + 12, F.ko === 'travka' ? '130,230,110' : '255,215,80', .8);
      g.fillStyle = dobro ? (F.ko === 'travka' ? '#5a3f2a' : '#a9742a') : '#8f8a96'; g.strokeStyle = LIN; g.lineWidth = 1.4; zao(g, p.x0, y, w, 11, 4); g.fill(); g.stroke();
      g.fillStyle = dobro ? (F.ko === 'travka' ? '#5fc24a' : '#ffd23e') : ima === 'zlatko' ? '#e6cf7e' : '#a5c79a'; zao(g, p.x0 + .7, y + .7, w - 1.4, 5, 2.4); g.fill();
      if (dobro) for (i = 0; i < w / 12; i++) { x = p.x0 + 6 + i * 12 + slucaj(i + p.x0) * 3; if (F.ko === 'travka') { g.strokeStyle = '#2f8a34'; g.lineWidth = 1.5; crta(g, x, y + 1, x + Math.sin(t * 2 + i) * 1.4 - 1.6, y - 5); crta(g, x + 2, y + 1, x + 3.4 + Math.sin(t * 2 + i) * 1.2, y - 4); } else { g.strokeStyle = '#2f8a34'; g.lineWidth = 1; crta(g, x, y + 1, x, y - 3); g.fillStyle = '#ffb81f'; g.strokeStyle = '#a86a00'; g.lineWidth = .7; krug(g, x, y - 4, 2.3); g.fill(); g.stroke(); } }
      // знак виси о канапу испод полице
      var r = 8.4, ny = y + 25; g.strokeStyle = LIN; g.lineWidth = 1.1; crta(g, cx - 5, y + 11, cx - 5, ny - 8); crta(g, cx + 5, y + 11, cx + 5, ny - 8);
      if (mig) { g.strokeStyle = '#e5364c'; g.lineWidth = 2.4; g.globalAlpha = .5 + .5 * Math.sin(t * 13); krug(g, cx, ny, 14.6); g.stroke(); g.globalAlpha = 1; }
      g.fillStyle = dobro ? '#fffdf0' : '#fff'; g.strokeStyle = LIN; g.lineWidth = 1.4; krug(g, cx, ny, 11.4); g.fill(); g.stroke(); znakKo(g, F.ko, cx, ny, r * .8, dobro);
      if (dobro) { g.strokeStyle = '#fff'; g.lineWidth = 4; g.beginPath(); g.moveTo(cx + 6, ny + 7); g.lineTo(cx + 9, ny + 10); g.lineTo(cx + 15, ny + 3); g.stroke(); g.strokeStyle = '#2f9a3a'; g.lineWidth = 2.2; g.stroke(); }
    }
    function brojac(g, N, s, w, vrh, t) { // на дну слике, јер горе стоји савет: по један знак за сваку полицу, редом одоздо нагоре
      var n = N.farbe.length, k = Math.min(1, (w - 24) / (n * 21 + 10)), W = (n * 21 + 10) * k, x0 = (w - W) / 2; g.save(); g.translate(x0, vrh); g.scale(k, k); g.fillStyle = 'rgba(255,255,255,.88)'; g.strokeStyle = LIN; g.lineWidth = 1.2; zao(g, 0, 0, n * 21 + 10, 23, 11); g.fill(); g.stroke();
      N.farbe.forEach(function (F, i) { var ima = s.fa[i] === F.ko, x = 15.5 + i * 21; g.globalAlpha = ima ? 1 : .8; znakKo(g, F.ko, x, 11.5, 6, ima); g.globalAlpha = 1; }); g.restore();
    }

    // ---------- пријатељи ----------
    function oko(g, x, y, r) { g.fillStyle = '#2a1a16'; krug(g, x, y, r); g.fill(); g.fillStyle = '#fff'; krug(g, x + r * .3, y - r * .35, r * .38); g.fill(); }
    function prijatelj(g, ko, x, y, t) {
      var q = Math.sin(t * 2.4), i; g.lineJoin = g.lineCap = 'round'; g.strokeStyle = LIN; g.lineWidth = 1.3;
      if (ko === 'lisica') { // седи, реп јој иде око ногу
        g.fillStyle = '#fff'; g.save(); g.translate(x - 8, y - 6); g.rotate(q * .12); g.beginPath(); g.moveTo(2, 4); g.bezierCurveTo(-18, 8, -22, -12, -13, -22); g.bezierCurveTo(-10, -12, -2, -10, 4, -4); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#d5e4f5'; g.beginPath(); g.moveTo(-13, -21); g.quadraticCurveTo(-17, -14, -15.6, -9); g.quadraticCurveTo(-11, -10, -9.6, -13); g.closePath(); g.fill(); g.restore();
        g.fillStyle = '#fff'; g.beginPath(); g.moveTo(x - 9, y - .6); g.quadraticCurveTo(x - 11, y - 18, x - 1, y - 24); g.quadraticCurveTo(x + 10, y - 20, x + 9, y - .6); g.closePath(); g.fill(); g.stroke(); g.lineWidth = 1; crta(g, x + 2, y - 9, x + 2, y - 1); g.lineWidth = 1.3;
        [-1, 1].forEach(function (k) { g.fillStyle = '#fff'; g.beginPath(); g.moveTo(x + 1 + k * 10, y - 32); g.lineTo(x + 1 + k * 10.4, y - 44); g.lineTo(x + 1 + k * 2, y - 37); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#ffc4cf'; g.beginPath(); g.moveTo(x + 1 + k * 8.4, y - 34); g.lineTo(x + 1 + k * 8.8, y - 40); g.lineTo(x + 1 + k * 4.4, y - 36.4); g.closePath(); g.fill(); });
        g.fillStyle = '#fff'; g.beginPath(); g.moveTo(x + 1, y - 38); g.bezierCurveTo(x + 14, y - 38, x + 15, y - 28, x + 8, y - 24); g.quadraticCurveTo(x + 3, y - 18, x + 1, y - 18); g.quadraticCurveTo(x - 1, y - 18, x - 6, y - 24); g.bezierCurveTo(x - 13, y - 28, x - 12, y - 38, x + 1, y - 38); g.closePath(); g.fill(); g.stroke(); oko(g, x - 4, y - 29, 1.8); oko(g, x + 6, y - 29, 1.8); g.fillStyle = '#2a1a16'; el(g, x + 1, y - 20, 2.2, 1.6); g.fill();
      } else if (ko === 'lasta') { // пева, реп јој је рачваст
        g.fillStyle = '#2c4a86'; g.beginPath(); g.moveTo(x - 7, y - 15); g.lineTo(x - 26, y - 9 + q); g.lineTo(x - 15, y - 12); g.lineTo(x - 25, y - 2 + q); g.lineTo(x - 5, y - 8); g.closePath(); g.fill(); g.stroke(); crta(g, x + 1, y - 6, x + 1, y); crta(g, x + 5, y - 6, x + 5, y); g.fillStyle = '#fff6e6'; el(g, x + 1, y - 14, 11.4, 8.8, -.25); g.fill(); g.stroke();
        g.fillStyle = '#2c4a86'; g.beginPath(); g.moveTo(x + 6, y - 21); g.quadraticCurveTo(x - 4, y - 25, x - 12, y - 12); g.quadraticCurveTo(x - 17, y - 8, x - 19, y - 5 - q); g.quadraticCurveTo(x - 4, y - 6, x + 5, y - 14); g.closePath(); g.fill(); g.stroke(); krug(g, x + 9, y - 25, 8.2); g.fill(); g.stroke(); g.fillStyle = '#b8402c'; g.beginPath(); g.arc(x + 9, y - 25, 7.4, .25, 1.75); g.quadraticCurveTo(x + 10, y - 22, x + 16, y - 23.2); g.closePath(); g.fill();
        g.fillStyle = '#fff'; krug(g, x + 11, y - 27.4, 2.6); g.fill(); oko(g, x + 11.6, y - 27.4, 1.7); g.fillStyle = '#4a4450'; var kl = q > 0 ? 2.6 : .6; g.beginPath(); g.moveTo(x + 16.4, y - 26.4); g.lineTo(x + 22.4, y - 25.6 - kl * .5); g.lineTo(x + 17, y - 24); g.lineTo(x + 21.6, y - 23.4 + kl * .5); g.lineTo(x + 16, y - 22.6); g.closePath(); g.fill(); g.stroke();
      } else if (ko === 'kameleon') { // тело прелази из зелене у жуту
        var gr = g.createLinearGradient(x - 18, 0, x + 18, 0); gr.addColorStop(0, '#ffd23e'); gr.addColorStop(.45, '#9ad24a'); gr.addColorStop(1, '#3fae5a'); g.strokeStyle = LIN; g.lineWidth = 6.4; g.beginPath(); g.moveTo(x - 12, y - 10); g.bezierCurveTo(x - 26, y - 6, x - 27, y - 22, x - 19, y - 21); g.bezierCurveTo(x - 14, y - 20, x - 16, y - 14, x - 19.6, y - 15.4); g.stroke(); g.strokeStyle = '#ffd23e'; g.lineWidth = 4; g.stroke();
        g.strokeStyle = LIN; g.lineWidth = 5; [-7, 6].forEach(function (k) { crta(g, x + k, y - 8, x + k + 1, y - 2); }); g.strokeStyle = '#6fbf4e'; g.lineWidth = 2.8; [-7, 6].forEach(function (k) { crta(g, x + k, y - 8, x + k + 1, y - 2); });
        g.fillStyle = gr; g.strokeStyle = LIN; g.lineWidth = 1.4; g.beginPath(); g.moveTo(x - 15, y - 9); g.bezierCurveTo(x - 13, y - 25, x + 2, y - 25, x + 7, y - 24); g.quadraticCurveTo(x + 4, y - 36, x + 10, y - 35); g.quadraticCurveTo(x + 23, y - 30, x + 23, y - 20); g.quadraticCurveTo(x + 18, y - 14, x + 9, y - 13); g.quadraticCurveTo(x + 6, y - 5, x - 6, y - 5); g.quadraticCurveTo(x - 13, y - 5, x - 15, y - 9); g.closePath(); g.fill(); g.stroke();
        g.fillStyle = 'rgba(255,255,255,.5)'; [[-6, -16, 2], [0, -13, 1.7], [2, -19, 1.5]].forEach(function (z) { krug(g, x + z[0], y + z[1], z[2]); g.fill(); }); g.fillStyle = '#e9f7c8'; krug(g, x + 14, y - 24.6, 4.8); g.fill(); g.stroke(); oko(g, x + 14 + Math.cos(t) * 1.6, y - 24.6 + Math.sin(t * 1.3) * 1.4, 2); g.beginPath(); g.moveTo(x + 13, y - 17); g.quadraticCurveTo(x + 18, y - 16, x + 22, y - 19); g.stroke();
      } else return false;
      return true;
    }
    return { DUGA: DUGA, jastuk: jastuk, kapak: kapak, bojeOkoBelke: bojeOkoBelke, balon: balon, korpaNapred: korpaNapred, grana: grana, bojna: bojna, brojac: brojac, prijatelj: prijatelj };
  };
})(typeof window !== 'undefined' ? window : this);

// „Плавка рони”: цртеж другог зарона (нивои 13 и даље). Куке зове js/crtez.js:
//   pozadi: иза животиња;  ziv: true кад је сам нацртао животињу;  iznad: преко мрака;  kuca: домаћин;  putokaz: свој путоказ.
//   spava: животиње овог начина спавају док их не пробуде;  bezOciju: без очију које светлуцају;  prsten: полупречник Плавкине светлости.
(function (root) {
  'use strict';
  var Crtez = root.Crtez, S = root.Svet, A = Crtez.alat, T = 24, PI = Math.PI;
  var krug2 = A.krug2, elipsa = A.elipsa, crta = A.crta, slucaj = A.slucaj, izm = A.izm, rgb = A.rgb, rgba = A.rgba, mes = A.mes, tamnija = A.tamnija;

  // ---------- нове врсте ----------
  // рачић: савијено провидно тело, пипци и ножице
  function racic(g, x, y, a, sm, k, zam) {
    var tam = tamnija(a, .6);
    g.save(); g.translate(x, y); g.scale(sm * k, k); g.lineJoin = g.lineCap = 'round';
    g.strokeStyle = rgb(tam); g.lineWidth = .6; g.beginPath(); for (var i = 0; i < 4; i++) { g.moveTo(1.6 - i * 1.4, 1.2); g.lineTo(.8 - i * 1.4 + zam, 3.2); } g.moveTo(4.2, -.8); g.quadraticCurveTo(6.6, -2.8, 8.4, -1.4 + zam); g.moveTo(4.2, -.4); g.quadraticCurveTo(6.8, -1, 8, 1 + zam); g.stroke();
    g.strokeStyle = rgb(tam); g.lineWidth = 3.6; g.beginPath(); g.moveTo(3.6, -.2); g.quadraticCurveTo(-1.4, -2.2, -4.6, 1.8 + zam * .5); g.stroke();
    g.strokeStyle = rgba(a, 1); g.lineWidth = 2.5; g.stroke();
    g.fillStyle = rgb(tamnija(a, .85)); g.beginPath(); g.moveTo(-4.4, 1.6 + zam * .5); g.lineTo(-7.2, 1.4 + zam); g.lineTo(-6, 3.8 + zam); g.closePath(); g.fill();
    g.fillStyle = '#1e1a2a'; krug2(g, 3.6, -.9, .85); g.fill();
    g.restore();
  }
  Crtez.vrste.racic = function (g, x, y, a, o) { racic(g, x, y, BR_KUVAN, o.smer || 1, 1.5 * (o.vel || 1), Math.sin(o.rep || 0) * .5); };
  var BR_KUVAN = [246, 142, 122];
  // млађ са ливаде: витка сребрнозелена рибица са великим оком
  Crtez.vrste.mladj = function (g, x, y, a, o) {
    var k = (o.vel || 1) * .95, sm = o.smer || 1, rep = Math.sin(o.rep || 0) * .5, tam = tamnija(a, .5), sv = mes(a, [255, 255, 255], .6);
    g.save(); g.translate(x, y); g.scale(sm * k, k); g.lineJoin = g.lineCap = 'round'; g.strokeStyle = rgb(tam); g.lineWidth = .9;
    g.fillStyle = rgb(tamnija(a, .86)); g.beginPath(); g.moveTo(-6, 0); g.lineTo(-10.6, -4 + rep * 5); g.quadraticCurveTo(-8.8, rep * 3, -10.6, 4 + rep * 5); g.closePath(); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(-2.4, -3.6); g.quadraticCurveTo(-.4, -7.4, 2.6, -4); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = rgb(a); g.beginPath(); g.moveTo(8, .4); g.quadraticCurveTo(4.6, -5, -1.6, -4.2); g.quadraticCurveTo(-6.6, -3, -6.8, 0); g.quadraticCurveTo(-6.4, 3.4, -1.4, 4.2); g.quadraticCurveTo(5, 4.6, 8, .4); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = rgba(sv, .85); elipsa(g, .2, 2, 4.8, 1.5, -.05); g.fill();
    g.fillStyle = rgba(tam, .5); [[-3.6, -1.6], [-1, -2], [-2.2, .1]].forEach(function (q) { krug2(g, q[0], q[1], .7); g.fill(); });
    A.oko(g, 3.8, -1, 2.3, o.spava ? 1 : 0, tam); A.usta(g, 5.6, 1.7, o.srecna, tam);
    g.restore();
  };
  // летећа риба: витко плаво тело и велика прсна пераја; у ваздуху (o.leti) раширена као крила
  Crtez.vrste.leteca = function (g, x, y, a, o) {
    var k = (o.vel || 1) * 1.02, sm = o.smer || 1, rep = Math.sin(o.rep || 0) * .5, leti = o.leti ? 1 : 0, sr = o.spava ? .55 : 1;
    a = mes([120, 136, 170], [58, 118, 214], sr); var tam = tamnija(a, .5), tr = mes(a, [255, 255, 255], .72), kr = 'rgba(196,226,255,.88)';
    g.save(); g.translate(x, y); if (o.nagib) g.rotate(o.nagib * sm); g.scale(sm * k, k); g.lineJoin = g.lineCap = 'round'; g.strokeStyle = rgb(tam); g.lineWidth = .9;
    if (leti) { g.fillStyle = 'rgba(170,206,246,.8)'; g.beginPath(); g.moveTo(2.4, -1.6); g.quadraticCurveTo(-1, -12, -9, -15); g.quadraticCurveTo(-7, -7, -3.4, -1.4); g.closePath(); g.fill(); g.stroke(); }
    g.fillStyle = rgb(tamnija(a, .85)); g.beginPath(); g.moveTo(-7.4, 0); g.lineTo(-12.4, -4.4 + rep * 5); g.lineTo(-10.4, rep * 3); g.lineTo(-13.4, 6 + rep * 5); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = rgb(a); g.beginPath(); g.moveTo(9.4, .2); g.quadraticCurveTo(5, -4.6, -2.4, -3.6); g.quadraticCurveTo(-8, -2, -8, 0); g.quadraticCurveTo(-8, 2.4, -2.4, 3.6); g.quadraticCurveTo(5, 4.4, 9.4, .2); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = rgb(tr); g.beginPath(); g.moveTo(9, .9); g.quadraticCurveTo(2, 2, -7.4, .8); g.quadraticCurveTo(-3, 3.4, 1, 3.4); g.quadraticCurveTo(6, 3.4, 9, .9); g.closePath(); g.fill();
    g.fillStyle = kr; g.beginPath(); g.moveTo(3, .4); if (leti) { g.quadraticCurveTo(2, -10, -4, -17); g.quadraticCurveTo(-6.4, -8, -2.6, .8); } else { g.quadraticCurveTo(-2, 2.4 + rep * 2, -7, 5.8 + rep * 3); g.quadraticCurveTo(-3.4, .4, -.6, -.6); } g.closePath(); g.fill(); g.stroke();
    if (leti) { g.lineWidth = .5; crta(g, 1.6, -1, -3.4, -14); crta(g, .2, -.4, -4.6, -10); }
    A.oko(g, 5.4, -.9, 2.1, o.spava ? 1 : 0, tam); if (!o.spava) A.usta(g, 7, 1.3, o.srecna, tam);
    g.restore();
  };
  Crtez.ikone.racic = .62; Crtez.ikone.mladj = .56; Crtez.ikone.leteca = .5;

  // ---------- 13. јата ----------
  var JATO_BOJA = [120, 200, 255];
  Crtez.mod.jata = {
    ziv: function (O, B, b, k) {
      if (b.st === 0) return false;
      if (b.st === 2 && b.y < O.N.povrsina - 20) return true;
      if (!O.vidi(b.x, b.y)) return true;
      var t = O.t, zivne = b.st === 7;
      A.svitac(O.g, b.x, b.y + Math.sin(t * 4 + k * 2) * (zivne ? 2.4 : 1.4), { smer: zivne ? b.sm : O.s.x < b.x ? -1 : 1, vel: 1.06, rep: t * (zivne ? 15 : 7) + k, srecna: true, sija: 1 });
      O.svetla.push([b.x, b.y, zivne ? 74 : 40 + 34 * Math.min(1, b.dr / (O.N.drema * .5)), .8, [110, 180, 255], .22]);
      return true;
    },
    iznad: function (O) {
      var g = O.g, N = O.N, s = O.s, t = O.t;
      N.jata2.forEach(function (J, i) {
        if (s.jato[i]) return; var budna = false; J.ribe.forEach(function (j) { if (s.b[j].st === 6) budna = true; });
        if (!budna || (N.linijuT && !s.jatoL[i])) return;
        // сазвежђе: танка светла линија кроз све рибице јата
        g.strokeStyle = 'rgba(170,220,255,' + (.5 + .15 * Math.sin(t * 3)).toFixed(3) + ')'; g.lineWidth = 1.4; g.setLineDash([2, 6]); g.lineCap = 'round'; g.beginPath();
        J.ribe.forEach(function (j, q) { var m = N.bebe[j].mesta[0]; if (q) g.lineTo(m.x, m.y); else g.moveTo(m.x, m.y); }); g.stroke(); g.setLineDash([]);
        J.ribe.forEach(function (j) { var b = s.b[j]; if (b.st === 6 || !O.vidi(b.x, b.y)) return; var p = .5 + .5 * Math.sin(t * 5 + j); g.strokeStyle = 'rgba(190,230,255,' + (.35 + .4 * p).toFixed(3) + ')'; g.lineWidth = 1.3; krug2(g, b.x, b.y, 13 + p * 2); g.stroke(); });
      });
      N.bebe.forEach(function (B, k) { // круг времена
        var b = s.b[k]; if (b.st !== 6 || !O.vidi(b.x, b.y)) return; var f = b.dr / N.drema, kraj = b.dr < 120;
        if (kraj && Math.floor(t * 7) % 2) return;
        g.strokeStyle = 'rgba(10,24,60,.55)'; g.lineWidth = 4.2; krug2(g, b.x, b.y, 15.5); g.stroke(); g.lineCap = 'round';
        g.strokeStyle = kraj ? 'rgba(255,190,110,.98)' : 'rgba(200,240,255,.96)'; g.lineWidth = 2.6; g.beginPath(); g.arc(b.x, b.y, 15.5, -PI / 2, -PI / 2 + f * 2 * PI); g.stroke();
      });
    }
  };

  // ---------- 14. сеоба ----------
  Crtez.mod.teraj = {
    bezOciju: true, prsten: function (s) { return 60 + 60 * s.sj; },
    pozadi: function (O) { // улаз у тамну дворану: алге које висе и бледа светлуцава маглица, да се види куда ројеви иду
      var g = O.g, Q = O.N.skr, t = O.t, cx = (Q.x0 + Q.x1) / 2, cy = (Q.y0 + Q.y1) / 2; if (!O.vidiR(cx, cy, 240)) return;
      for (var i = 0; i < 16; i++) { var x = Q.x0 + 16 + slucaj(i + 4) * (Q.x1 - Q.x0 - 32), y = Q.y0 + 14 + slucaj(i + 30) * (Q.y1 - Q.y0 - 24), p = Math.sin(t * 1.4 + i * 1.9); if (p > 0 && !S.cvrstoXY(O.N, x, y)) { g.fillStyle = 'rgba(150,170,255,' + (.5 * p).toFixed(3) + ')'; krug2(g, x, y, 1.6); g.fill(); } }
      O.svetla.push([cx, cy, 120, .22, [120, 120, 240], .16]);
    },
    ziv: function (O, B, b, k) {
      if (!O.vidiR(b.x, b.y, 40)) return true;
      var g = O.g, s = O.s, t = O.t, i, dx = b.x - s.x, dy = b.y - s.y, d = Math.sqrt(dx * dx + dy * dy) || 1, rt = 60 + 60 * s.sj, vidi = s.sj > .3 && d < rt + 26 && b.st === 0;
      var rad = b.ras > 0 ? 14 + 34 * Math.sqrt(Math.max(0, Math.sin(PI * b.ras / 180))) : b.st === 2 ? 20 : b.be > 0 ? 12 : 14, a = A.uBoji(BR_KUVAN, .35 + .65 * A.kolikoBoje(O.N, 0, b.x, b.y));
      for (i = 0; i < 12; i++) {
        var u = i * 2.4 + t * (b.be > 0 ? 1.2 : .5) * (i % 2 ? 1 : -1), r = rad * Math.sqrt((i + .5) / 12), x = b.x + Math.cos(u) * r, y = b.y + Math.sin(u) * r * .82, sm = b.ras > 0 ? (Math.cos(u) > 0 ? 1 : -1) : vidi || b.be > 0 ? (dx > 0 ? 1 : -1) : Math.cos(u + (i % 2 ? 1.6 : -1.6)) > 0 ? 1 : -1;
        if (S.cvrstoXY(O.N, x, y)) continue; racic(g, x, y, a, sm, .82 + slucaj(i + k * 9) * .3, Math.sin(t * (b.be > 0 || b.ras > 0 ? 26 : 9) + i) * .7);
      }
      O.svetla.push([b.x, b.y, 44, b.st === 2 ? .35 : .62, null, 0]);
      return true;
    },
    iznad: function (O) {
      var g = O.g, s = O.s, t = O.t;
      O.N.bebe.forEach(function (B, k) {
        var b = s.b[k], i; if (!O.vidiR(b.x, b.y, 40)) return;
        if (b.st === 2) { for (i = 0; i < 7; i++) { if (Math.sin(t * 1.3 + i * 2.1) < -.6) continue; var x = b.x + Math.cos(i * 2.4 + t * .3) * 6 * Math.sqrt(i + .6), y = b.y + Math.sin(i * 2.4 + t * .3) * 5 * Math.sqrt(i + .6); if (S.cvrstoXY(O.N, x, y)) continue; g.fillStyle = 'rgba(214,240,255,.95)'; krug2(g, x - 1.6, y, 1); g.fill(); krug2(g, x + 1.6, y, 1); g.fill(); } return; }
        if (b.ras > 0) { g.strokeStyle = 'rgba(255,236,190,.8)'; g.lineWidth = 2.2; g.lineCap = 'round'; g.beginPath(); g.arc(b.x, b.y, 20, -PI / 2, -PI / 2 + (1 - b.ras / 180) * 2 * PI); g.stroke(); return; }
        // спокојан рој: испрекидан круг, да се рој нађе и кад је сив и у мраку
        g.strokeStyle = b.be > 0 ? 'rgba(255,206,180,.75)' : 'rgba(255,255,255,.3)'; g.lineWidth = 1.2; g.setLineDash([3, 5]); g.lineDashOffset = -t * 6; krug2(g, b.x, b.y, 20); g.stroke(); g.setLineDash([]); g.lineDashOffset = 0;
      });
    },
    putokaz: function (O, znak) {
      var s = O.s, N = O.N, naj = -1, nd = 1e12, bezi = false; if (s.svi) return true;
      s.b.forEach(function (b, k) { if (b.st === 2) return; if (b.be > 0) bezi = true; var d = (b.x - s.x) * (b.x - s.x) + (b.y - s.y) * (b.y - s.y); if (d < nd) { nd = d; naj = k; } });
      if (naj < 0) return true;
      if (nd < 170 * 170) { // рој је ту: стрелица показује тамну дворану
        znak(O.g, O.kam, O.ef, s, (N.skr.x0 + N.skr.x1) / 2, N.skr.y0 + 30, function () { O.g.fillStyle = '#2a2f66'; krug2(O.g, 0, 0, 7.2); O.g.fill(); O.g.fillStyle = '#cfe6ff'; krug2(O.g, -2.4, 0, 1.4); O.g.fill(); krug2(O.g, 2.4, 0, 1.4); O.g.fill(); });
      } else { var b = s.b[naj]; znak(O.g, O.kam, O.ef, s, b.x, b.y, function () { racic(O.g, -.6, .2, BR_KUVAN, 1, 1.05, 0); }); }
      return true;
    }
  };

  // ---------- 15. леје и мехурићи ----------
  Crtez.mod.mehur = {
    spava: true, bezPrstena: true,
    pozadi: function (O) {
      var g = O.g, N = O.N, s = O.s, t = O.t;
      N.leje.forEach(function (L, k) {
        var radi = L.uvek ? 1 : s.leja[k] > 0 ? izm(s.leja[k] / 110, .15, 1) : 0, vrh = L.veza >= 0 ? N.struje[L.veza].y0 : L.vrh, sir = L.x1 - L.x0, i, n; if (L.x1 < O.kam.x - 20 || L.x0 > O.kam.x + O.kam.w + 20 || vrh > O.kam.y + O.kam.h + 20 || L.y < O.kam.y - 40) return;
        var puni = L.uvek ? 0 : s.lejaB[k] / N.budiT, svet = L.uvek ? 1 : Math.max(radi > 0 ? .75 + .25 * radi : 0, puni * .7), zel = mes([44, 78, 86], [104, 208, 104], svet);
        // стуб: бледа светла вода
        if (radi > 0) { var gr = g.createLinearGradient(0, vrh, 0, L.y); gr.addColorStop(0, 'rgba(214,246,255,0)'); gr.addColorStop(.25, 'rgba(214,246,255,' + (.16 * radi).toFixed(3) + ')'); gr.addColorStop(1, 'rgba(214,246,255,' + (.3 * radi).toFixed(3) + ')'); g.fillStyle = gr; g.fillRect(L.x0 + 2, vrh, sir - 4, L.y - vrh); }
        n = Math.round(sir / 5.2);
        for (i = 0; i < n; i++) { var bx = L.x0 + 3 + (sir - 6) * (i + .5) / n, hh = 15 + slucaj(i + k * 13) * 13, vx = bx + Math.sin(t * (radi ? 3.4 : 1.1) + i * .8 + k) * (radi ? 5 : 2.6);
          g.strokeStyle = rgb(tamnija(zel, .62)); g.lineWidth = 3.6; g.lineCap = 'round'; g.beginPath(); g.moveTo(bx, L.y + 1); g.quadraticCurveTo(bx, L.y - hh * .5, vx, L.y - hh); g.stroke(); g.strokeStyle = rgb(zel); g.lineWidth = 2.1; g.stroke(); }
        if (radi > 0) { // мехурићи: пред крај су ређи
          var visina = L.y - vrh, br = Math.round(visina / 9 * (L.uvek ? .45 : radi) * sir / 60) + 3; g.lineWidth = .9;
          for (i = 0; i < br; i++) { var f = (t * (L.uvek ? 60 : 170) / visina + slucaj(i + k * 31)) % 1, x = L.x0 + 6 + slucaj(i * 3 + k) * (sir - 12) + Math.sin(t * 4 + i) * 3, y = L.y - 10 - f * (visina - 12); if (y < O.kam.y - 6 || y > O.kam.y + O.kam.h + 6 || S.cvrstoXY(N, x, y)) continue; var rr = 1.6 + slucaj(i + 5) * 2.8; g.fillStyle = 'rgba(255,255,255,.32)'; g.strokeStyle = 'rgba(255,255,255,.9)'; krug2(g, x, y, rr); g.fill(); g.stroke(); g.fillStyle = '#fff'; krug2(g, x - rr * .35, y - rr * .35, rr * .26); g.fill(); }
          if (!L.uvek) { O.svetla.push([(L.x0 + L.x1) / 2, L.y - 16, 84 * (.6 + .4 * radi), .85, [150, 240, 170], .16]); for (y = L.y - 70; y > vrh; y -= 62) O.svetla.push([(L.x0 + L.x1) / 2, y, 58, .5 * radi, null, 0]); }
        } else O.svetla.push([(L.x0 + L.x1) / 2, L.y - 10, 30 + puni * 40, .42 + puni * .4, null, 0]); // успавана леја се назире
      });
    },
    kuca: function (g, N, s, H, t) { // ливада: висока трава и мама риба
      var x = H.x, y = H.y, i, zel = [86, 186, 96];
      for (i = 0; i < 18; i++) { var hh = 24 + slucaj(i + 2) * 22, bx = x + (i - 6) * 5.4, vx = bx + Math.sin(t * 1.1 + i * .8) * 5; if (!S.cvrstoXY(N, bx, y + 8)) continue; g.strokeStyle = rgb(tamnija(zel, .62)); g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.moveTo(bx, y + 1); g.quadraticCurveTo(bx, y - hh * .5, vx, y - hh); g.stroke(); g.strokeStyle = rgb(i % 3 ? zel : [122, 206, 104]); g.lineWidth = 2.4; g.stroke(); }
      var mx = x - 27 + Math.sin(t * .8) * 3, my = y - 34 + Math.sin(t * 1.3) * 2; Crtez.zivotinja(g, 'mladj', mx, my, 3, 1, { smer: s.x < mx ? -1 : 1, vel: 1.75, rep: t * 4, srecna: s.svi });
      return { x: mx, y: my - 15, sx: x, sy: y - 20, sr: 66 };
    },
    iznad: function (O) { // над успаваном лејом коју рибе или димњак чекају: мала звезда кад је Плавка близу, а преспора
      var g = O.g, N = O.N, s = O.s, t = O.t;
      N.leje.forEach(function (L, k) { if (L.uvek || s.leja[k] > 0) return; var cx = (L.x0 + L.x1) / 2; if (!O.vidi(cx, L.y - 14)) return; var p = .5 + .5 * Math.sin(t * 2.6 + k); g.fillStyle = 'rgba(170,235,190,' + (.25 + .4 * p).toFixed(3) + ')'; for (var i = -1; i <= 1; i++) { Crtez.zvezda(g, cx + i * (L.x1 - L.x0) * .3, L.y - 26 - (i ? 0 : 5), 2 + p, 0); g.fill(); } });
    }
  };

  // ---------- 16. скок ----------
  Crtez.mod.pljusak = {
    spava: true,
    pozadi: function (O) {
      var g = O.g, N = O.N, s = O.s, t = O.t, yp = N.povrsina;
      N.grebeni.forEach(function (G, k) { // гребен изнад воде
        if (G.x1 < O.kam.x - 10 || G.x0 > O.kam.x + O.kam.w + 10) return;
        var w = G.x1 - G.x0, v = G.y1 - G.y0, r = Math.min(11, v * .6), gr = g.createLinearGradient(0, G.y0, 0, yp + 8); gr.addColorStop(0, '#f0c8a4'); gr.addColorStop(1, rgb(A.STENA[0])); g.fillStyle = gr;
        g.beginPath(); g.moveTo(G.x0, yp + 7); g.lineTo(G.x0, G.y0 + r); g.quadraticCurveTo(G.x0, G.y0, G.x0 + r, G.y0); for (var i = 1; i <= 4; i++) { var qx = G.x0 + r + (w - 2 * r) * i / 4; g.quadraticCurveTo(qx - (w - 2 * r) / 8, G.y0 + (i % 2 ? 2 : -1.6), qx, G.y0); } g.quadraticCurveTo(G.x1, G.y0, G.x1, G.y0 + r); g.lineTo(G.x1, yp + 7); g.closePath(); g.fill();
        g.strokeStyle = rgb(A.RUB[0]); g.lineWidth = 1.7; g.beginPath(); g.moveTo(G.x0, yp + 4); g.lineTo(G.x0, G.y0 + r); g.quadraticCurveTo(G.x0, G.y0, G.x0 + r, G.y0); g.lineTo(G.x1 - r, G.y0); g.quadraticCurveTo(G.x1, G.y0, G.x1, G.y0 + r); g.lineTo(G.x1, yp + 4); g.stroke();
        g.fillStyle = 'rgba(40,20,60,.13)'; for (i = 0; i < 4; i++) { elipsa(g, G.x0 + 7 + slucaj(i + k * 5) * (w - 14), G.y0 + 6 + slucaj(i + 9 + k) * Math.max(2, v - 8), 2.6, 1.6, i); g.fill(); }
        g.fillStyle = 'rgba(70,150,110,.55)'; g.fillRect(G.x0 + 1, yp - 5, w - 2, 5); // мокра трака алги уз воду
      });
      // украс из књиге: Мрачко у хладу првог гребена и Белка на површини, код јата
      var mx = N.grebeni[0].x0 - 22, my = yp + 104 + Math.sin(t * 1.1) * 2; if (O.vidi(mx, my)) { g.fillStyle = 'rgba(20,24,60,.2)'; krug2(g, mx, my - 6, 27); g.fill(); Crtez.lik(g, 'mracko', mx, my, { smer: s.x < mx ? -1 : 1, ugao: 0, poza: 'lebdi', hod: t * .5 }); }
      var bx = N.W - 46, by = yp + 9 + Math.sin(t * 1.5) * 1.6; if (O.vidiR(bx, by, 50)) Crtez.lik(g, 'belka', bx, by, { smer: -1, ugao: 0, poza: 'mase', hod: t * .9 });
    },
    kuca: function (g, N, s, H, t) {
      var x = H.x, y = H.y - 24, i;
      for (i = 0; i < 6; i++) { var u = t * (.45 + slucaj(i) * .25) + i * 1.05, fx = x + Math.cos(u) * (24 + slucaj(i + 3) * 10), fy = y + Math.sin(u * 1.3) * (10 + slucaj(i + 5) * 8); Crtez.zivotinja(g, 'leteca', fx, fy, 5, 1, { smer: -Math.sin(u) >= 0 ? 1 : -1, vel: .8, rep: t * 8 + i, srecna: true }); }
      return { x: x, y: y - 26, sx: x, sy: y, sr: 60 };
    },
    ziv: function (O, B, b, k) {
      if (!O.vidi(b.x, b.y)) return true; if (b.st === 0) return false;
      var leti = b.y < O.N.povrsina + 2, nag = 0; if (leti) { if (b.py !== undefined) b.nag = (b.nag || 0) + (Math.atan2(b.y - b.py, Math.abs(b.x - b.px) + .4) - (b.nag || 0)) * .25; nag = b.nag || 0; } else b.nag = 0;
      b.px = b.x; b.py = b.y;
      Crtez.zivotinja(O.g, 'leteca', b.x, b.y + (leti ? 0 : Math.sin(O.t * 5 + k * 2) * 1.4), 5, 1, { smer: b.sm, vel: 1.06, rep: O.t * 11 + k, srecna: true, leti: leti, nagib: nag });
      return true;
    },
    iznad: function (O) {
      var g = O.g, N = O.N, s = O.s, t = O.t, i, yp = N.povrsina;
      // докле пљусак буди: полукруг око успаване рибе се види само на L; на другима се види тек при пљуску
      if (O.ef.pljus && O.ef.pljus.z > 0) { var P = O.ef.pljus, f = 1 - P.z / 40; g.strokeStyle = 'rgba(255,255,255,' + (.9 * (1 - f)).toFixed(3) + ')'; g.lineWidth = 2.4; g.beginPath(); g.ellipse(P.x, yp + 4, N.pljusakR * Math.sqrt(f), N.pljusakR / S.MOD.pljusak.DUBOKO * Math.sqrt(f), 0, 0, PI); g.stroke(); }
      if (N.luk && !s.kraj) { var L = S.MOD.pljusak.luk(N, s); if (L.length > 4) { for (i = 0; i < L.length; i += 2) { g.fillStyle = 'rgba(255,255,255,' + (.95 - i / L.length * .45).toFixed(3) + ')'; g.strokeStyle = 'rgba(47,85,173,.6)'; g.lineWidth = .7; krug2(g, L[i], L[i + 1], 2.3); g.fill(); g.stroke(); } var n = L.length; g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 1.6; g.beginPath(); g.ellipse(L[n - 2], L[n - 1], 13, 4, 0, 0, 7); g.stroke(); } }
    }
  };

  // ---------- албум ----------
  function more(g, x, y, c0, c1) { var gr = g.createLinearGradient(0, y - 36, 0, y + 34); gr.addColorStop(0, c0); gr.addColorStop(1, c1); g.fillStyle = gr; A.zaobljen(g, x - 42, y - 36, 84, 70, 12); g.fill(); }
  var P2 = Crtez.prijatelji2;
  P2.glasnica = function (g, x, y, t) {
    more(g, x, y, '#16264f', '#0a1230'); var M = [[-27, 14], [-14, -14], [10, -22], [27, 2], [6, 16]];
    g.strokeStyle = 'rgba(170,220,255,.8)'; g.lineWidth = 1.3; g.setLineDash([2, 5]); g.beginPath(); M.forEach(function (q, i) { g[i ? 'lineTo' : 'moveTo'](x + q[0], y + q[1]); }); g.stroke(); g.setLineDash([]);
    M.forEach(function (q, i) { var gg = g.createRadialGradient(x + q[0], y + q[1], 1, x + q[0], y + q[1], 17); gg.addColorStop(0, 'rgba(120,190,255,.55)'); gg.addColorStop(1, 'rgba(120,190,255,0)'); g.fillStyle = gg; krug2(g, x + q[0], y + q[1], 17); g.fill(); A.svitac(g, x + q[0], y + q[1], { smer: i % 2 ? 1 : -1, vel: 1.05, rep: t * 5 + i, srecna: true, sija: 1 }); });
  };
  P2.racic = function (g, x, y, t) { more(g, x, y, '#3f8fc4', '#0f2350'); racic(g, x - 8, y - 4, BR_KUVAN, 1, 3.6, .3); [[24, -20, 1.3, -1], [28, 4, 1.1, 1], [16, 20, 1.4, -1], [-26, 20, 1.2, 1], [-28, -22, 1.1, 1]].forEach(function (q, i) { racic(g, x + q[0], y + q[1], BR_KUVAN, q[3], q[2], Math.sin(t + i) * .5); }); };
  P2.mladj = function (g, x, y, t) {
    more(g, x, y, '#8fdcd8', '#2f8fb0'); for (var i = 0; i < 13; i++) { var bx = x - 38 + i * 6.3, hh = 20 + slucaj(i + 3) * 24; g.strokeStyle = i % 2 ? '#3f9a4e' : '#5cb85a'; g.lineWidth = 3.4; g.beginPath(); g.moveTo(bx, y + 33); g.quadraticCurveTo(bx, y + 33 - hh * .5, bx + Math.sin(i * 1.7) * 6, y + 33 - hh); g.stroke(); }
    g.strokeStyle = 'rgba(255,255,255,.95)'; g.fillStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 1; [[-28, -18, 3], [-20, -28, 2], [24, -24, 3.4], [32, -8, 2], [4, -29, 2.4]].forEach(function (q) { krug2(g, x + q[0], y + q[1], q[2]); g.fill(); g.stroke(); });
    Crtez.zivotinja(g, 'mladj', x - 6, y - 5, 3, 1, { smer: 1, vel: 2.3, rep: t * 4, srecna: true }); Crtez.zivotinja(g, 'mladj', x + 24, y + 12, 3, 1, { smer: -1, vel: 1.1, rep: t * 4 + 1, srecna: true });
  };
  P2.leteca = function (g, x, y, t) {
    more(g, x, y, '#8fd0fb', '#e6f7ff'); g.save(); A.zaobljen(g, x - 42, y - 36, 84, 70, 12); g.clip(); g.fillStyle = '#ffd23e'; krug2(g, x + 30, y - 25, 6); g.fill(); g.fillStyle = '#3fa9c9'; g.fillRect(x - 44, y + 14, 88, 26); g.strokeStyle = 'rgba(255,255,255,.95)'; g.lineWidth = 1.6; g.beginPath(); for (var i = 0; i <= 14; i++) { var wy = y + 14 + Math.sin(i * 1.3) * 1.4; if (i) g.lineTo(x - 42 + i * 6, wy); else g.moveTo(x - 42, wy); } g.stroke(); g.restore();
    Crtez.zivotinja(g, 'leteca', x - 4, y - 2, 5, 1, { smer: 1, vel: 2, rep: t * 4, srecna: true, leti: 1, nagib: -.3 }); Crtez.zivotinja(g, 'leteca', x - 26, y + 9, 5, 1, { smer: 1, vel: .9, rep: t * 4 + 1, srecna: true, leti: 1, nagib: -.6 });
    g.fillStyle = 'rgba(255,255,255,.95)'; [[-34, 6, 1.6], [-30, 0, 1.2], [-22, 21, 1.4], [-37, 11, 1.3]].forEach(function (q) { krug2(g, x + q[0], y + q[1], q[2]); g.fill(); });
  };
})(window);

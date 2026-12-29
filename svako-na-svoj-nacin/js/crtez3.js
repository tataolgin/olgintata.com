// „Свако на свој начин”, Трећи успон: цртежи за снежне зидове, маче које хода, кућу без струје и подне. Помоћне алатке стижу из crtez.js.
(function (root) {
  'use strict';
  root.Crtez3 = function (A) {
    var T = A.T, PI = Math.PI, LIN = A.LIN, krug = A.krug2, el = A.elipsa, zao = A.zaobljen, crta = A.crta, slucaj = A.slucaj, sjaj = A.sjaj;

    // ---------- 25: снежни зид ----------
    function snezniZid(g, W, y0v, y1v) {
      var x = W.c * T, y = W.r0 * T, h = (W.r1 + 1 - W.r0) * T, q, i;
      var gr = g.createLinearGradient(x, 0, x + T, 0); gr.addColorStop(0, '#fbfdff'); gr.addColorStop(.55, '#e3edf8'); gr.addColorStop(1, '#c5d6ea');
      g.fillStyle = gr; g.strokeStyle = '#6f89ad'; g.lineWidth = 1.3; zao(g, x + .6, y + 1, T - 1.2, h - 1, 5); g.fill(); g.stroke();
      g.strokeStyle = 'rgba(120,148,186,.55)'; g.lineWidth = 1.1; g.lineCap = 'round';
      for (i = 1; i * 13 < h - 4; i++) { q = y + i * 13; if (q < y0v || q > y1v) continue; var s = slucaj(i * 3 + W.c); g.beginPath(); g.moveTo(x + 2.5, q); g.quadraticCurveTo(x + 8 + s * 6, q + 3.4, x + T - 3, q - .6); g.stroke(); if (s > .35) crta(g, x + 7 + s * 9, q + 2, x + 6 + s * 9, q + 9); }
      g.fillStyle = 'rgba(255,255,255,.95)'; for (i = 0; i < h / 22; i++) { krug(g, x + 5 + slucaj(i + W.c * 9) * 14, y + 14 + i * 22 + slucaj(i) * 8, 1.1); g.fill(); }
      // мека капа на врху
      g.fillStyle = '#fff'; g.strokeStyle = '#6f89ad'; g.lineWidth = 1.1; g.beginPath(); g.moveTo(x - 2, y + 6); g.quadraticCurveTo(x - 3, y - .6, x + 4, y - .4); g.lineTo(x + T - 4, y - .4); g.quadraticCurveTo(x + T + 3, y - .6, x + T + 2, y + 6); g.quadraticCurveTo(x + 18, y + 10, x + 12, y + 6.4); g.quadraticCurveTo(x + 5, y + 10.4, x - 2, y + 6); g.closePath(); g.fill(); g.stroke();
    }

    // ---------- 26: маче у покрету ----------
    var KRZNO = [['#f2a65a', '#fff'], ['#9aa0ad', '#fff']];
    function maceHoda(g, x, y, smer, t, j, skok) {
      var b = KRZNO[j % 2][0], a = Math.sin(t * 16) * 2.6;
      g.save(); g.translate(x, y); if (smer < 0) g.scale(-1, 1); if (skok) g.rotate(-.18);
      g.lineCap = 'round'; g.strokeStyle = LIN; g.lineWidth = 3.4;
      var n = skok ? [[-6, -9, -2], [-4, -7, -2], [5, 9, -3], [7, 11, -4]] : [[-6, -6 - a, -.8], [-4, -4 + a, -.8], [5, 5 + a, -.8], [7, 7 - a, -.8]];
      n.forEach(function (q) { crta(g, q[0], -6, q[1], q[2]); }); g.strokeStyle = b; g.lineWidth = 2.2; n.forEach(function (q) { crta(g, q[0], -6, q[1], q[2]); });
      g.strokeStyle = LIN; g.lineWidth = 3.6; g.beginPath(); g.moveTo(-7, -9); g.quadraticCurveTo(-13, -11, -12, -17 + a * .4); g.stroke(); g.strokeStyle = b; g.lineWidth = 2.4; g.stroke();
      g.fillStyle = b; g.strokeStyle = LIN; g.lineWidth = .9; el(g, 0, -8, 8, 4.4); g.fill(); g.stroke();
      krug(g, 9, -12.4, 5); g.fill(); g.stroke();
      [[5, -15.6, 5.4, -20.6, 8.6, -17.2], [9.8, -17.4, 13, -20.4, 13.4, -14.6]].forEach(function (u) { g.beginPath(); g.moveTo(u[0], u[1]); g.lineTo(u[2], u[3]); g.lineTo(u[4], u[5]); g.closePath(); g.fill(); g.stroke(); });
      g.fillStyle = '#fff'; el(g, 11, -10.8, 2.6, 1.8); g.fill(); g.fillStyle = '#2a1a16'; krug(g, 8.4, -13, .9); g.fill(); krug(g, 12, -13, .9); g.fill(); g.fillStyle = '#e88a9a'; krug(g, 11.6, -11.4, .7); g.fill();
      g.restore();
    }
    function oblacic(g, x, y, tekst) { g.font = '800 9px "Shantell Sans",sans-serif'; g.textAlign = 'center'; var w = g.measureText(tekst).width + 10; g.fillStyle = 'rgba(255,253,246,.95)'; g.strokeStyle = LIN; g.lineWidth = 1; zao(g, x - w / 2, y - 13, w, 13, 5); g.fill(); g.stroke(); g.beginPath(); g.moveTo(x - 3, y - .4); g.lineTo(x, y + 4); g.lineTo(x + 3, y - .4); g.closePath(); g.fill(); g.fillStyle = LIN; g.fillText(tekst, x, y - 3.4); g.textAlign = 'left'; }
    // мама мачка стоји са оне стране циља са које Ружица не долази, да је мачад не заклоне
    function mamaX(N) { return N.cilj.x + (N.cilj.x > N.W / 2 ? 27 : -27); }
    function mama(g, N, s, t) { A.mace(g, mamaX(N), N.cilj.y - 13 - (s.kraj ? Math.abs(Math.sin(t * 5)) * 3 : 0), 1.55, '#8d8fa8', t, !(s.fali > 0)); }
    function macad(g, N, s, t) {
      s.mac.forEach(function (m, j) {
        var K = KRZNO[j % 2][0], stize = root.Svet.macadStigla(N, s) && s.kraj;
        if (m.zrak || m.ide) maceHoda(g, m.x, m.y, m.smer, t, j, m.zrak);
        else { var sh = 0; for (var q = 0; q < j; q++) if (Math.abs(s.mac[q].x - m.x) < 9 && Math.abs(s.mac[q].y - m.y) < 3) sh = -12; // два мачета на истом месту: друго се помери само на слици
          A.mace(g, m.x + sh, m.y - 8.4 - (stize ? Math.abs(Math.sin(t * 6 + j)) * 3 : 0), 1, K, t + j, stize || (m.nad && m.sam === 0)); }
        if (!s.kraj && (!m.nad || m.sam > 20) && (t * .8 + j * .5) % 2 < 1.1) oblacic(g, m.x, m.y - 26, 'мјау');
      });
      if (s.fali > 0) { // мама мачка пита где је маче
        var x = mamaX(N), y = N.cilj.y - 46;
        g.fillStyle = 'rgba(255,253,246,.97)'; g.strokeStyle = LIN; g.lineWidth = 1.2; zao(g, x - 21, y - 26, 42, 28, 9); g.fill(); g.stroke(); g.beginPath(); g.moveTo(x - 4, y + 1.4); g.lineTo(x, y + 8); g.lineTo(x + 4, y + 1.4); g.closePath(); g.fill();
        var fj = 0; s.mac.forEach(function (m, j) { var dx = m.x - s.x, dy = m.y - s.y; if (!m.nad || dx * dx + dy * dy > 4 * T * T) fj = j; });
        A.mace(g, x - 7, y - 10, .85, KRZNO[fj % 2][0], t, false); g.fillStyle = '#e5364c'; g.font = '800 19px "Shantell Sans",sans-serif'; g.textAlign = 'center'; g.fillText('?', x + 11, y - 5); g.textAlign = 'left';
      }
    }

    // ---------- 27: кућа без струје ----------
    function prozori(N, kam, f) { for (var i = Math.floor(kam.y / 200) - 1; i <= Math.ceil((kam.y + kam.h) / 200); i++) { var y = i * 200 + 50; if (y + 70 > (N.h - 2) * T || i < 0) continue; f((i % 2 ? 252 : 48), y, i); } }
    function prozor(g, x, y, i, t, sev) { // прозор са кишом; кад севне, види се муња
      g.fillStyle = sev > 0 ? 'rgba(' + Math.round(40 + 180 * sev) + ',' + Math.round(50 + 185 * sev) + ',' + Math.round(100 + 155 * sev) + ',1)' : '#28326a'; g.fillRect(x, y, 60, 66);
      g.strokeStyle = 'rgba(190,210,255,.55)'; g.lineWidth = 1; for (var k = 0; k < 12; k++) { var q = slucaj(k + i * 7), ry = y + ((q * 66 + t * 150) % 66), rx = x + 4 + slucaj(k * 3 + i) * 52; crta(g, rx, ry, rx - 1.6, Math.min(y + 66, ry + 7)); }
      if (sev > .5) { g.strokeStyle = '#fffbe0'; g.lineWidth = 2.2; g.beginPath(); g.moveTo(x + 34, y); g.lineTo(x + 26, y + 22); g.lineTo(x + 35, y + 24); g.lineTo(x + 24, y + 52); g.stroke(); }
      g.strokeStyle = '#7a5538'; g.lineWidth = 4; g.strokeRect(x, y, 60, 66); g.lineWidth = 2.6; crta(g, x + 30, y, x + 30, y + 66); crta(g, x, y + 32, x + 60, y + 32);
    }
    function soba(g, N, s, kam, t) {
      var sev = root.Svet.munja(N, s.t), i;
      g.fillStyle = '#c9a98a'; g.fillRect(0, 0, kam.w, kam.h);
      g.save(); g.translate(-kam.x, -kam.y);
      g.fillStyle = '#d6b99a'; for (i = Math.floor(kam.x / 36); i * 36 < kam.x + kam.w; i++) g.fillRect(i * 36, kam.y, 18, kam.h);
      g.fillStyle = 'rgba(150,96,70,.35)'; for (i = Math.floor(kam.x / 36); i * 36 < kam.x + kam.w; i++) for (var r = Math.floor(kam.y / 40); r * 40 < kam.y + kam.h; r++) { krug(g, i * 36 + 9, r * 40 + (i % 2) * 20, 2.2); g.fill(); }
      prozori(N, kam, function (x, y, j) { g.fillStyle = '#b4574f'; g.fillRect(x - 12, y - 5, 12, 78); g.fillRect(x + 60, y - 5, 12, 78); prozor(g, x, y, j, t, sev);
        var px = x > 150 ? 100 : 236; g.fillStyle = '#f3e6c8'; g.strokeStyle = '#7a5538'; g.lineWidth = 3; g.fillRect(px, y + 14, 34, 28); g.strokeRect(px, y + 14, 34, 28); g.fillStyle = ['#ff9a2e', '#62b64a', '#4a8fe0', '#e5364c'][j % 4]; krug(g, px + 17, y + 26, 6); g.fill(); g.fillStyle = '#7fae5a'; g.fillRect(px + 3, y + 34, 28, 6); });
      g.restore();
    }
    function daska(g, p) { // дрвена полица на носачима
      var w = p.x1 - p.x0, x; g.fillStyle = '#7a5030'; g.strokeStyle = LIN; g.lineWidth = 1.1;
      [p.x0 + 6, p.x1 - 6].forEach(function (nx, i) { g.beginPath(); g.moveTo(nx - (i ? 5 : 1), p.y + 6); g.lineTo(nx + (i ? 1 : 5), p.y + 6); g.lineTo(nx + (i ? 1 : -1), p.y + 14); g.closePath(); g.fill(); g.stroke(); });
      g.fillStyle = '#b57b48'; zao(g, p.x0, p.y, w, 7.4, 2); g.fill(); g.stroke(); g.fillStyle = '#d29a62'; g.fillRect(p.x0 + 1.4, p.y + .9, w - 2.8, 2);
      g.strokeStyle = 'rgba(90,52,28,.6)'; g.lineWidth = .9; for (x = p.x0 + 22; x < p.x1 - 6; x += 24) crta(g, x, p.y + 1, x, p.y + 6.6);
    }
    function kocke(g, K) { // коцкице расуте по поду
      var x = K.x0 + 6, i = 0, B = ['#e5364c', '#4a8fe0', '#ffcc33', '#62b64a'];
      for (; x < K.x1 - 2; x += 7.4, i++) { var q = slucaj(x + K.y), v = 6.4 + q * 1.6; g.save(); g.translate(x, K.y - v / 2 - .4); g.rotate((q - .5) * 1.1); g.fillStyle = B[Math.floor(q * 97) % 4]; g.strokeStyle = LIN; g.lineWidth = 1; zao(g, -v / 2, -v / 2, v, v, 1.4); g.fill(); g.stroke(); g.fillStyle = '#fff'; krug(g, -1.3, -1.3, .9); g.fill(); krug(g, 1.4, 1.4, .9); g.fill(); g.restore(); }
    }
    function sveca(g, S, v, t) {
      var x = S.x, y = S.y; g.lineCap = 'round';
      if (v !== 0) sjaj(g, x, y - 22, 20, '255,190,90', 1.6);
      g.fillStyle = '#c98a4a'; g.strokeStyle = LIN; g.lineWidth = 1; zao(g, x - 7, y - 3.4, 14, 3.4, 1.4); g.fill(); g.stroke(); g.fillStyle = '#fff6e0'; zao(g, x - 3.4, y - 16, 6.8, 13, 1.8); g.fill(); g.stroke(); crta(g, x, y - 16, x, y - 18.6);
      if (v === 0) return; var k = (v > 0 && v < 150 ? .55 + .2 * Math.sin(t * 9) : 1) * (1 + .08 * Math.sin(t * 11 + x));
      g.fillStyle = '#ff9a2e'; g.strokeStyle = '#c85a12'; g.beginPath(); g.moveTo(x - 3, y - 19); g.quadraticCurveTo(x - 3.6, y - 24 * k - 1, x, y - 19 - 11 * k); g.quadraticCurveTo(x + 3.6, y - 24 * k - 1, x + 3, y - 19); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#ffe27a'; el(g, x, y - 21, 1.5, 2.6 * k); g.fill();
    }
    function ognjiste(g, x, y, t, gori) {
      if (gori) sjaj(g, x, y - 16, 34, '255,160,60', 1.5);
      g.fillStyle = '#b0705a'; g.strokeStyle = LIN; g.lineWidth = 1.2; zao(g, x - 20, y - 36, 40, 36, 3); g.fill(); g.stroke(); g.fillStyle = '#7a5030'; zao(g, x - 23, y - 40, 46, 6, 2); g.fill(); g.stroke();
      g.strokeStyle = 'rgba(75,46,43,.45)'; g.lineWidth = .9; [-28, -20, -12, -5].forEach(function (q, i) { crta(g, x - 19, y + q, x - 13, y + q); crta(g, x + 13, y + q, x + 19, y + q); });
      g.fillStyle = '#2d1c22'; g.strokeStyle = LIN; g.beginPath(); g.moveTo(x - 12, y - 1); g.lineTo(x - 12, y - 18); g.quadraticCurveTo(x, y - 30, x + 12, y - 18); g.lineTo(x + 12, y - 1); g.closePath(); g.fill(); g.stroke();
      g.strokeStyle = '#a06a3c'; g.lineWidth = 3; g.lineCap = 'round'; crta(g, x - 8, y - 3, x + 8, y - 5); crta(g, x + 8, y - 3, x - 8, y - 5);
      if (!gori) return; var n = Math.sin(t * 9) * 1.4;
      g.fillStyle = '#ff8a2e'; g.beginPath(); g.moveTo(x - 8, y - 5); g.quadraticCurveTo(x - 8, y - 13, x + n, y - 22); g.quadraticCurveTo(x + 8, y - 13, x + 8, y - 5); g.closePath(); g.fill(); g.fillStyle = '#ffd84a'; g.beginPath(); g.moveTo(x - 4, y - 5); g.quadraticCurveTo(x - 4, y - 10, x - n * .5, y - 15); g.quadraticCurveTo(x + 4, y - 10, x + 4, y - 5); g.closePath(); g.fill();
    }
    // мрак: посебно платно са рупама око светла, па преко целе слике
    var pl = null, TAMA = { L: .93, S: .965, T: .985 }, KRUG = { L: 2.5, S: 2, T: 1.6 };
    function mrak(g, N, s, kam, t, krajT) {
      var sev = root.Svet.munja(N, s.t), jac = TAMA[N.tez] * (1 - .97 * sev) * (s.kraj ? Math.max(0, 1 - krajT / 30) : 1), i; if (jac <= .01) return;
      var M = g.getTransform ? g.getTransform() : { a: 2 }, q = Math.max(.4, Math.min(1.4, M.a / 2)), w = Math.ceil(kam.w * q), h = Math.ceil(kam.h * q);
      if (!pl) pl = document.createElement('canvas'); if (pl.width !== w || pl.height !== h) { pl.width = w; pl.height = h; }
      var m = pl.getContext('2d'); m.setTransform(1, 0, 0, 1, 0, 0); m.globalCompositeOperation = 'source-over'; m.clearRect(0, 0, w, h); m.fillStyle = 'rgba(11,12,38,' + jac.toFixed(3) + ')'; m.fillRect(0, 0, w, h);
      m.setTransform(q, 0, 0, q, -kam.x * q, -kam.y * q); m.globalCompositeOperation = 'destination-out';
      function rupa(x, y, r) { if (r <= 1 || y + r * 1.3 < kam.y || y - r * 1.3 > kam.y + kam.h) return; var gr = m.createRadialGradient(x, y, 0, x, y, r * 1.22); gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(.66, 'rgba(0,0,0,.97)'); gr.addColorStop(.82, 'rgba(0,0,0,.7)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); m.fillStyle = gr; krug(m, x, y, r * 1.22); m.fill(); }
      rupa(s.x, s.y - 17, KRUG[N.tez] * T * (1 + .02 * Math.sin(t * 7)));
      N.svece.forEach(function (S, j) { var v = s.sv[j]; if (v !== 0) rupa(S.x, S.y - 18, 3.5 * T * (v > 0 && v < 150 ? .45 + .55 * v / 150 : 1) * (1 + .015 * Math.sin(t * 9 + j))); });
      N.vatre.forEach(function (V, j) { var v = s.vt[j]; if (v === 0) return; var k = v > 0 && v < 100 ? .45 + .55 * v / 100 : 1; rupa(V.x, V.y - 12, 4 * T * k); for (i = 1; i <= V.vis / 30; i++) rupa(V.x, V.y - i * 30, 40 * k); });
      g.drawImage(pl, kam.x, kam.y, kam.w, kam.h);
      // оно што се види и у мраку: звездице на „Лако” и коцкице на које је дете већ стало
      if (sev < .5) { g.globalAlpha = .4; N.kopriva.forEach(function (K, j) { if (s.kn[j]) kocke(g, K); }); g.globalAlpha = 1; }
      if (N.tez === 'L') N.zvezde.forEach(function (z, j) { if (!(s.zvezde >> j & 1)) A.zvezdica(g, z, t); });
    }

    // ---------- 28: подне ----------
    // докле је стигао дан: f је слика у кругу, sen је 1 кад су сенке дуге, 0 кад је подне
    function dan(N, s) { var p = N.podne, kr = p[0] + p[1] + p[2], f = s.t % kr, sen = f < 40 && s.t >= kr ? f / 40 : f < p[0] ? 1 : f < p[0] + p[1] ? 1 - (f - p[0]) / p[1] : 0; return { f: f, kr: kr, sen: sen }; }
    function suncePodne(g, N, s, kam, t) {
      var D = dan(N, s), p = N.podne, u, a = 1, c = p[0] * .22; // после поднева сунце сиђе удесно, па ново јутро крене слева
      if (D.f < p[0] + p[1]) { if (s.t >= D.kr && D.f < c) { u = .5 + .45 * D.f / c; a = 1 - D.f / c * .9; } else { var z = s.t >= D.kr ? c : 0; u = .06 + .44 * (D.f - z) / (p[0] + p[1] - z); a = Math.min(1, (D.f - z) / 40 + (z ? 0 : 1)); } } else u = .5;
      var x = kam.w * u, y = kam.h * (.44 - .34 * Math.sin(u * PI)), v = 15 + 7 * (1 - D.sen), i;
      g.globalAlpha = Math.max(0, a); sjaj(g, x, y, v * 3, '255,236,150', 1.6); g.fillStyle = D.sen < .5 ? '#ffe23a' : '#fff07a'; krug(g, x, y, v); g.fill(); g.strokeStyle = '#ffd84a'; g.lineWidth = 2.4; g.lineCap = 'round';
      for (i = 0; i < 12; i++) { var w = i * PI / 6 + t * .15, d = v + 5, e = v + 10 + (1 - D.sen) * 8; crta(g, x + Math.cos(w) * d, y + Math.sin(w) * d, x + Math.cos(w) * e, y + Math.sin(w) * e); }
      g.globalAlpha = 1; return u;
    }
    function drvo(g, h, sen, t) { // стабло на полици и крошња три поља изнад ње; испод је хлад
      var x = (h.x0 + h.x1) / 2, w = h.x1 - h.x0, y = h.y1, vr = h.y0, i, lj = Math.sin(t * 1.1 + x) * 1;
      g.fillStyle = 'rgba(24,62,70,' + (.16 + .2 * (1 - sen)).toFixed(3) + ')'; g.beginPath(); g.moveTo(h.x0 - 2, vr + 18); g.lineTo(h.x1 + 2, vr + 18); g.lineTo(h.x1 + 1, y); g.lineTo(h.x0 - 1, y); g.closePath(); g.fill();
      g.fillStyle = '#8a5f3c'; g.strokeStyle = LIN; g.lineWidth = 1.1; g.beginPath(); g.moveTo(x - 4.4, y); g.quadraticCurveTo(x - 2.6, y - 20, x - 3, vr + 12); g.lineTo(x + 3, vr + 12); g.quadraticCurveTo(x + 2.6, y - 20, x + 4.6, y); g.closePath(); g.fill(); g.stroke();
      var K = [[-w * .34, 11, w * .26 + 5], [w * .34, 11, w * .26 + 5], [0, 14, w * .3 + 5], [-w * .16, 1, w * .24 + 5], [w * .18, 2, w * .24 + 5]];
      g.strokeStyle = '#2f7d34'; g.lineWidth = 2.4; K.forEach(function (k) { el(g, x + k[0] + lj, vr + k[1], k[2], k[2] * .62 + 2); g.stroke(); }); g.fillStyle = '#4fa545'; K.forEach(function (k) { el(g, x + k[0] + lj, vr + k[1], k[2], k[2] * .62 + 2); g.fill(); });
      g.fillStyle = '#74c456'; for (i = 0; i < 9; i++) { el(g, x + (slucaj(i + x) - .5) * w * .95 + lj, vr + 1 + slucaj(i * 3 + x) * 14, 4.4, 2.2, slucaj(i) * 2 - 1); g.fill(); }
      if (sen < .5) { g.strokeStyle = 'rgba(20,60,80,.5)'; g.lineWidth = 1.4; g.setLineDash([4, 4]); crta(g, h.x0 - 1, vr + 24, h.x0 - 1, y - 1); crta(g, h.x1 + 1, vr + 24, h.x1 + 1, y - 1); g.setLineDash([]); }
    }
    function senka(g, x, y, sen, u, sir) { var d = 4 + sen * 26, z = u < .5 ? 1 : -1; g.fillStyle = 'rgba(30,40,60,.3)'; el(g, x + z * d * .5, y + 1.6, sir + d * .5, 2.3); g.fill(); }
    function sat(g, N, s, kam, cssK, t) { // мали сат горе десно, испод дугмета за паузу: наранџасти део је подне
      var D = dan(N, s), p = N.podne, r = Math.max(13, 17 / cssK), x = kam.x + kam.w - r - 12 / cssK, y = kam.y + (kam.w * cssK < 560 ? 112 : 62) / cssK + r, a0 = -PI / 2 - PI * p[2] / D.kr;
      function luk(od, dok, b) { g.fillStyle = b; g.beginPath(); g.moveTo(x, y); g.arc(x, y, r, a0 + od / D.kr * 2 * PI, a0 + dok / D.kr * 2 * PI); g.closePath(); g.fill(); }
      luk(0, p[2], '#ff7a2e'); luk(p[2], p[2] + p[0], '#cfeaff'); luk(p[2] + p[0], D.kr, '#ffd84a');
      g.strokeStyle = LIN; g.lineWidth = 1.4; krug(g, x, y, r); g.stroke();
      var u = a0 + ((D.f - p[0] - p[1] + D.kr) % D.kr) / D.kr * 2 * PI; g.lineWidth = 2; g.lineCap = 'round'; crta(g, x, y, x + Math.cos(u) * r * .8, y + Math.sin(u) * r * .8); g.fillStyle = LIN; krug(g, x, y, 1.8); g.fill();
      if (s.faza === 2) { g.strokeStyle = '#ff7a2e'; g.lineWidth = 1.6; krug(g, x, y, r + 2.4 + Math.sin(t * 5)); g.stroke(); }
    }
    function jara(g, N, s, kam, t) { // подневна јара преко целе слике, а изнад детета на сунцу мали круг који се пуни
      var D = dan(N, s); if (D.sen < 1) { g.fillStyle = 'rgba(255,205,70,' + (.17 * (1 - D.sen)).toFixed(3) + ')'; g.fillRect(kam.x, kam.y, kam.w, kam.h); }
      if (s.sunce > 0 && !s.opek && !s.kraj) { var u = Math.min(1, s.sunce / 72), y = s.y - 52; g.fillStyle = 'rgba(255,253,246,.9)'; g.strokeStyle = '#e5641e'; g.lineWidth = 1.2; krug(g, s.x, y, 8); g.fill(); g.stroke(); g.fillStyle = '#ff7a2e'; g.beginPath(); g.moveTo(s.x, y); g.arc(s.x, y, 7, -PI / 2, -PI / 2 + u * 2 * PI); g.closePath(); g.fill(); }
    }

    // ---------- пријатељи ----------
    function prijatelj(g, ko, x, y, t, gori) {
      g.lineJoin = 'round'; g.lineCap = 'round';
      if (ko === 'snesko') { g.fillStyle = '#fff'; g.strokeStyle = '#6f89ad'; g.lineWidth = 1.2; krug(g, x, y - 9, 10); g.fill(); g.stroke(); krug(g, x, y - 24, 7.6); g.fill(); g.stroke(); krug(g, x, y - 36, 6); g.fill(); g.stroke();
        g.strokeStyle = '#7a5230'; g.lineWidth = 1.8; crta(g, x - 7, y - 25, x - 16, y - 31 + Math.sin(t * 4) * 2); crta(g, x + 7, y - 25, x + 16, y - 29); g.fillStyle = '#e5364c'; g.strokeStyle = LIN; g.lineWidth = 1; zao(g, x - 7, y - 32, 14, 3.6, 1.6); g.fill(); g.stroke();
        g.fillStyle = '#3a3a5c'; zao(g, x - 7, y - 42.6, 14, 2.4, 1); g.fill(); g.fillRect(x - 4.6, y - 49, 9.2, 7); g.fillStyle = '#2a1a16'; krug(g, x - 2.2, y - 37, .9); g.fill(); krug(g, x + 2.2, y - 37, .9); g.fill(); krug(g, x, y - 25, 1); g.fill(); krug(g, x, y - 20, 1); g.fill(); g.fillStyle = '#ff9a2e'; g.beginPath(); g.moveTo(x, y - 36); g.lineTo(x + 7, y - 34.6); g.lineTo(x, y - 34); g.closePath(); g.fill();
      } else if (ko === 'mace') { A.mace(g, x, y - 12, 1.5, '#f2a65a', t, true); g.fillStyle = '#ff6b8a'; A.srce(g, x + 13, y - 32 - Math.sin(t * 3) * 2, 3.4);
      } else if (ko === 'ognjiste') ognjiste(g, x, y, t, gori !== false);
      else if (ko === 'lipa') { g.fillStyle = '#8a5f3c'; g.strokeStyle = LIN; g.lineWidth = 1.2; g.beginPath(); g.moveTo(x - 6, y); g.quadraticCurveTo(x - 3, y - 10, x - 3.6, y - 22); g.lineTo(x + 3.6, y - 22); g.quadraticCurveTo(x + 3, y - 10, x + 6, y); g.closePath(); g.fill(); g.stroke();
        var K = [[-10, -26, 9], [10, -26, 9], [0, -24, 9], [-6, -36, 9], [7, -36, 9], [0, -42, 7]], lj = Math.sin(t * 1.2) * .8; g.strokeStyle = '#2f7d34'; g.lineWidth = 2.4; K.forEach(function (k) { krug(g, x + k[0] + lj, y + k[1], k[2]); g.stroke(); }); g.fillStyle = '#5fb347'; K.forEach(function (k) { krug(g, x + k[0] + lj, y + k[1], k[2]); g.fill(); });
        g.fillStyle = '#ffe98a'; for (var i = 0; i < 8; i++) { krug(g, x + (slucaj(i + 4) - .5) * 30 + lj, y - 22 - slucaj(i + 40) * 22, 1.5); g.fill(); } g.fillStyle = '#2a1a16'; krug(g, x - 3.4, y - 29, 1); g.fill(); krug(g, x + 3.4, y - 29, 1); g.fill(); g.strokeStyle = '#2a1a16'; g.lineWidth = .9; g.beginPath(); g.arc(x, y - 27, 2.8, .2, PI - .2); g.stroke();
      } else return false;
      return true;
    }
    return { snezniZid: snezniZid, macad: macad, mama: mama, soba: soba, daska: daska, kocke: kocke, sveca: sveca, mrak: mrak, dan: dan, suncePodne: suncePodne, drvo: drvo, senka: senka, sat: sat, jara: jara, prijatelj: prijatelj };
  };
})(typeof window !== 'undefined' ? window : this);

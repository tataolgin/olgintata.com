// Пети успон (нивои 49–54): цртежи нових ствари и шест нових пријатеља
(function (root) {
  'use strict';
  function Crtez9(A) {
    var T = A.T, LIN = A.LIN, krug = A.krug2, el = A.elipsa, zao = A.zaobljen, crta = A.crta, sjaj = A.sjaj, PI = Math.PI, S = root.Svet;
    function oko(g, x, y, r) { g.fillStyle = '#2a1a16'; krug(g, x, y, r); g.fill(); g.fillStyle = '#fff'; krug(g, x + r * .3, y - r * .35, r * .36); g.fill(); }

    // ---------- 49: облак одбацује Белку ----------
    function odskok(g, N, s, ef, y0, y1, t) {
      if (s.lik !== 'belka' || s.kraj) return;
      g.strokeStyle = 'rgba(255,255,255,.95)'; g.lineWidth = 1.6; g.lineCap = 'round';
      N.oblaci.forEach(function (ob) { var y = ob.r0 * T; if (y < y0 || y > y1) return;
        for (var c = ob.c0; c <= ob.c1; c++) { if (ob.r0 > 0 && N.polja[(ob.r0 - 1) * N.w + c]) continue; var x = c * T + T / 2, d = 2 + 1.6 * Math.sin(t * 5 + c * 1.7); g.beginPath(); g.moveTo(x - 5, y - d); g.lineTo(x, y - d - 4.4); g.lineTo(x + 5, y - d); g.stroke(); } });
    }

    // ---------- 50: ствари на зиду и њихове сенке ----------
    function sunce(g, N, s, kam, t) {
      var u = (s.sn + 1) / 2, x = kam.x + 30 + (1 - u) * (kam.w - 60), y = kam.y + 92, jutro = s.sn < 0;
      var gr = g.createLinearGradient(kam.x, 0, kam.x + kam.w, 0), b = jutro ? '255,190,200' : '255,150,70';
      gr.addColorStop(u < .5 ? 1 : 0, 'rgba(' + b + ',.30)'); gr.addColorStop(u < .5 ? 0 : 1, 'rgba(' + b + ',0)'); g.fillStyle = gr; g.fillRect(kam.x, kam.y, kam.w, kam.h);
      sjaj(g, x, y, 44, jutro ? '255,236,190' : '255,170,90', 1.6); g.fillStyle = jutro ? '#fff0b8' : '#ff9a4a'; g.strokeStyle = 'rgba(120,70,30,.5)'; g.lineWidth = 1.2; krug(g, x, y, 15); g.fill(); g.stroke();
      g.strokeStyle = jutro ? 'rgba(255,240,190,.8)' : 'rgba(255,170,90,.8)'; g.lineWidth = 2; g.lineCap = 'round';
      for (var i = 0; i < 8; i++) { var k = i * PI / 4 + t * .3; crta(g, x + Math.cos(k) * 19, y + Math.sin(k) * 19, x + Math.cos(k) * 25, y + Math.sin(k) * 25); }
    }
    function stvari(g, N, s, y0, y1, t) {
      g.lineJoin = g.lineCap = 'round';
      N.stubovi.forEach(function (St, j) {
        if (St.y < y0 - 20 || St.y > y1 + 20) return; var p = N.povrsi[St.pov], w = p.x1 - p.x0, x = St.x0, y = St.y, cx = x + T / 2;
        if (w > 1) { var a = Math.min(1, w / 20); g.fillStyle = 'rgba(52,40,84,' + (.62 * a) + ')'; g.strokeStyle = 'rgba(30,22,56,' + (.8 * a) + ')'; g.lineWidth = 1; zao(g, p.x0, p.y, w, 6.4, 3); g.fill(); g.stroke(); g.fillStyle = 'rgba(150,140,200,' + (.5 * a) + ')'; zao(g, p.x0 + 1.5, p.y + .8, Math.max(1, w - 3), 1.6, .8); g.fill(); }
        g.strokeStyle = LIN; g.lineWidth = 1.2;
        if (St.bez) { // ветроказ: танак, на њега се не стаје
          g.strokeStyle = LIN; g.lineWidth = 3; crta(g, cx, y + 12, cx, y - 6); g.strokeStyle = '#c9c2b4'; g.lineWidth = 1.4; crta(g, cx, y + 12, cx, y - 6); g.strokeStyle = LIN; g.lineWidth = 1.1;
          g.fillStyle = '#e5542e'; g.beginPath(); g.moveTo(cx, y - 7); g.lineTo(cx + 9 * (s.sn < 0 ? -1 : 1), y - 3.5 + Math.sin(t * 4 + j)); g.lineTo(cx, y); g.closePath(); g.fill(); g.stroke();
          g.fillStyle = '#ffd84a'; krug(g, cx, y - 8, 2.2); g.fill(); g.stroke(); g.fillStyle = '#8a7f74'; zao(g, cx - 5, y + 10, 10, 4, 1.5); g.fill(); g.stroke();
        } else if (j % 3 === 0) { // кућица за птице
          g.fillStyle = '#c98a4a'; zao(g, x + 2, y + 1, T - 4, 15, 2); g.fill(); g.stroke(); g.fillStyle = '#e5542e'; zao(g, x, y, T, 4.6, 2); g.fill(); g.stroke(); g.fillStyle = '#4b2e2b'; krug(g, cx, y + 9.4, 3); g.fill();
        } else if (j % 3 === 1) { // саксија
          g.fillStyle = '#d9784a'; g.beginPath(); g.moveTo(x + 3, y + 4); g.lineTo(x + T - 3, y + 4); g.lineTo(x + T - 6, y + 16); g.lineTo(x + 6, y + 16); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#e8956a'; zao(g, x, y, T, 4.6, 2); g.fill(); g.stroke();
        } else { // сандуче
          g.fillStyle = '#6f9fd0'; zao(g, x + 1, y + 1, T - 2, 14, 3); g.fill(); g.stroke(); g.fillStyle = '#8fb9e2'; zao(g, x, y, T, 4.6, 2); g.fill(); g.stroke(); g.strokeStyle = '#fff'; g.lineWidth = 1.2; crta(g, x + 7, y + 9.4, x + T - 7, y + 9.4); g.strokeStyle = LIN;
        }
      });
    }

    // ---------- 52: црвене и зелене полице под лампом ----------
    function obojene(g, N, s, y0, y1, t) {
      g.lineJoin = 'round';
      N.povrsi.forEach(function (p) { if (p.kad !== 17 || p.y < y0 || p.y > y1) return; var w = p.x1 - p.x0, drzi = s.lik === p.za, crv = p.vrsta === 'crvena';
        if (drzi) { g.fillStyle = crv ? '#e5484d' : '#1f4a34'; g.strokeStyle = LIN; g.lineWidth = 1.3; zao(g, p.x0, p.y, w, 8.4, 4); g.fill(); g.stroke(); g.fillStyle = crv ? '#ff8f8a' : '#3f7a58'; zao(g, p.x0 + 1.6, p.y + 1, w - 3.2, 2.4, 1.2); g.fill(); }
        else { g.globalAlpha = .3 + .06 * Math.sin(t * 3 + p.x0); g.fillStyle = crv ? '#ff6a6a' : '#8fe0a0'; zao(g, p.x0, p.y, w, 8.4, 4); g.fill(); g.globalAlpha = .8; g.strokeStyle = crv ? '#ffd0d0' : '#d8ffe0'; g.lineWidth = 1.1; g.setLineDash([3, 4]); zao(g, p.x0, p.y, w, 8.4, 4); g.stroke(); g.setLineDash([]); g.globalAlpha = 1; } });
    }
    function lampa(g, N, s, kam, t) { // Ружица пали црвену лампу: све поцрвени
      if (s.lik !== 'ruzica') return; g.fillStyle = 'rgba(255,40,60,.15)'; g.fillRect(kam.x, kam.y, kam.w, kam.h);
    }

    // ---------- 51: ложиште и гране ----------
    function drvo(g, N, s, y0, y1, t) {
      g.lineJoin = g.lineCap = 'round';
      N.drva.forEach(function (Dr, j) { if (Dr.y < y0 - 10 || Dr.y > y1 + 30) return; var M = Dr.M, f = s.df[j], n = M - f, x0 = Dr.x - (M - 1) * 3.6, i; // зелена тачка је грана на дрвету, наранџаста грана у ватри
        g.fillStyle = 'rgba(255,255,255,.85)'; g.strokeStyle = LIN; g.lineWidth = 1; zao(g, x0 - 6, Dr.y + 5, (M - 1) * 7.2 + 12, 9.6, 4.8); g.fill(); g.stroke();
        for (i = 0; i < M; i++) { g.fillStyle = i < n ? '#4faf3c' : '#ff8a2e'; krug(g, x0 + i * 7.2, Dr.y + 9.8, 2.7); g.fill(); } });
      N.lozista.forEach(function (L) { if (L.y < y0 || L.y > y1 + 30) return; var x = L.x, y = L.y, f = s.df[L.di], i;
        g.fillStyle = '#8a7f8a'; g.strokeStyle = LIN; g.lineWidth = 1.3; g.beginPath(); g.moveTo(x - 15, y); g.lineTo(x - 15, y - 15); g.quadraticCurveTo(x, y - 27, x + 15, y - 15); g.lineTo(x + 15, y); g.closePath(); g.fill(); g.stroke();
        g.fillStyle = '#3a2a30'; g.beginPath(); g.moveTo(x - 9.6, y); g.lineTo(x - 9.6, y - 11); g.quadraticCurveTo(x, y - 19, x + 9.6, y - 11); g.lineTo(x + 9.6, y); g.closePath(); g.fill();
        for (i = 0; i < Math.min(f, 4); i++) { g.strokeStyle = LIN; g.lineWidth = 3.4; crta(g, x - 6 + (i % 2) * 2, y - 2 - i * 2.2, x + 6 - (i % 2) * 2, y - 2 - i * 2.2); g.strokeStyle = '#a06a3c'; g.lineWidth = 2; crta(g, x - 6 + (i % 2) * 2, y - 2 - i * 2.2, x + 6 - (i % 2) * 2, y - 2 - i * 2.2); }
        if (f > 0) { var k = 1 + .14 * Math.sin(t * 12 + x), vv = 8 + Math.min(f, 4) * 2; sjaj(g, x, y - 10, 22, '255,160,60', 1.5); g.fillStyle = '#ff8a2e'; g.beginPath(); g.moveTo(x - 6, y - 4); g.quadraticCurveTo(x - 7 * k, y - vv * .6, x + Math.sin(t * 8) * 1.4, y - vv * k - 4); g.quadraticCurveTo(x + 7 * k, y - vv * .6, x + 6, y - 4); g.closePath(); g.fill(); g.fillStyle = '#ffd84a'; g.beginPath(); g.moveTo(x - 3, y - 4); g.quadraticCurveTo(x - 3.4, y - vv * .4, x, y - vv * .7 - 2); g.quadraticCurveTo(x + 3.4, y - vv * .4, x + 3, y - 4); g.closePath(); g.fill(); }
        if (s.lik === 'zarko' && Math.abs(s.x - x) < 17 && Math.abs(s.y - y) < 3 && !s.kraj) { g.globalAlpha = .6 + .4 * Math.sin(t * 9); g.fillStyle = '#fff'; g.strokeStyle = LIN; g.lineWidth = 1; krug(g, x, y - 36, 6); g.fill(); g.stroke(); g.fillStyle = '#ff8a2e'; g.beginPath(); g.moveTo(x - 3, y - 34); g.lineTo(x, y - 40); g.lineTo(x + 3, y - 34); g.closePath(); g.fill(); g.globalAlpha = 1; } });
    }

    // ---------- 53, 54: друго дете ----------
    function drugi(g, N, s, ef, kam, t) {
      if (!s.dl) return; var x = s.dx, y = s.dy, gore = y < kam.y + 44, dole = y > kam.y + kam.h - 34;
      if (s.dl === 'ruzica' && !s.kraj) { sjaj(g, x, y - 17, 60, '255,150,190', .5); g.strokeStyle = 'rgba(255,130,180,.5)'; g.lineWidth = 1.2; g.setLineDash([3, 7]); g.lineDashOffset = -t * 8; krug(g, x, y - 17, S.R1 || 134); g.stroke(); g.setLineDash([]); g.lineDashOffset = 0; }
      if (s.dl === 'zarko' && !s.kraj) sjaj(g, x, y - 18, 24, '255,150,50', .9);
      if (s.dl === 'zlatko' && !s.kraj) sjaj(g, x, y - 20, 24, '255,220,90', .9);
      if (ef.okupT > 0) { g.globalAlpha = Math.min(1, ef.okupT / 20); g.strokeStyle = '#ffd84a'; g.lineWidth = 2.4; krug(g, x, y - 17, 30 - ef.okupT * .5); g.stroke(); g.globalAlpha = 1; }
      A.lik(g, s.dl, x, y + .5, { smer: s.ds, poza: s.kraj ? 'slavi' : s.dl === 'ruzica' ? 'ceka' : '', hod: 0 });
      if ((gore || dole) && !s.kraj) { // стрелица на ивици слике каже где друго дете чека
        var sx = Math.max(kam.x + 26, Math.min(kam.x + kam.w - 26, x)), sy = gore ? kam.y + 58 : kam.y + kam.h - 46, d = gore ? -1 : 1, nj = Math.sin(t * 5) * 2.4 * d;
        g.fillStyle = '#fff'; g.strokeStyle = LIN; g.lineWidth = 1.3; krug(g, sx, sy, 11); g.fill(); g.stroke(); A.pratilac(g, sx, sy, s.dl, t);
        g.fillStyle = '#fff'; g.beginPath(); g.moveTo(sx - 7, sy + d * 13 + nj); g.lineTo(sx + 7, sy + d * 13 + nj); g.lineTo(sx, sy + d * 22 + nj); g.closePath(); g.fill(); g.stroke(); }
    }

    // ---------- пријатељи ----------
    function prijatelj(g, ko, x, y, t) {
      var q = Math.sin(t * 2.4), i; g.lineJoin = g.lineCap = 'round'; g.strokeStyle = LIN; g.lineWidth = 1.3;
      if (ko === 'jagnje') {
        g.strokeStyle = LIN; g.lineWidth = 3.4; [-8, -3, 5, 10].forEach(function (k) { crta(g, x + k, y - 9, x + k, y - 1); }); g.lineWidth = 1.3;
        g.fillStyle = '#fffaf0'; g.beginPath(); for (i = 0; i <= 12; i++) { var u = i / 12 * PI * 2, r = 13 + (i % 2) * 2.6; g[i ? 'lineTo' : 'moveTo'](x + Math.cos(u) * r * 1.25, y - 17 + Math.sin(u) * r * .8); } g.closePath(); g.fill(); g.stroke();
        g.fillStyle = '#f3d9c0'; el(g, x + 15, y - 25 + q * .6, 7.4, 6.6); g.fill(); g.stroke(); g.fillStyle = '#fffaf0'; krug(g, x + 13, y - 31 + q * .6, 4.4); g.fill(); g.stroke();
        g.fillStyle = '#f3d9c0'; el(g, x + 8, y - 27 + q * .6, 3.8, 2, -.5); g.fill(); g.stroke(); oko(g, x + 16.6, y - 26 + q * .6, 1.5); g.fillStyle = '#e58a8a'; krug(g, x + 21, y - 23.4 + q * .6, 1.3); g.fill();
      } else if (ko === 'petao') {
        g.strokeStyle = '#e59a2e'; g.lineWidth = 2; crta(g, x - 3, y - 10, x - 3, y - 1); crta(g, x + 4, y - 10, x + 4, y - 1); crta(g, x - 3, y - 1, x - 7, y - .6); crta(g, x + 4, y - 1, x + 8, y - .6); g.strokeStyle = LIN; g.lineWidth = 1.3;
        [['#2f6b8a', -.5], ['#3f8f5a', -.25], ['#e5542e', 0]].forEach(function (z, k) { g.fillStyle = z[0]; g.beginPath(); g.moveTo(x - 8, y - 16); g.quadraticCurveTo(x - 24, y - 26 - k * 7 + q, x - 20 + k * 3, y - 40 + k * 4 + q); g.quadraticCurveTo(x - 14, y - 26, x - 4, y - 20); g.closePath(); g.fill(); g.stroke(); });
        g.fillStyle = '#c96a2e'; el(g, x, y - 17, 11, 9); g.fill(); g.stroke(); g.fillStyle = '#e8b04a'; g.beginPath(); g.moveTo(x + 4, y - 22); g.quadraticCurveTo(x + 6, y - 34, x + 10, y - 38 + q * .6); g.quadraticCurveTo(x + 17, y - 36, x + 13, y - 24); g.quadraticCurveTo(x + 10, y - 16, x + 4, y - 22); g.closePath(); g.fill(); g.stroke();
        g.fillStyle = '#e5364c'; g.beginPath(); g.moveTo(x + 6, y - 40 + q * .6); g.quadraticCurveTo(x + 7, y - 47, x + 10, y - 43 + q * .6); g.quadraticCurveTo(x + 12, y - 49, x + 14, y - 43 + q * .6); g.quadraticCurveTo(x + 17, y - 46, x + 16, y - 39 + q * .6); g.closePath(); g.fill(); g.stroke(); el(g, x + 15, y - 31 + q * .6, 2, 3.4); g.fill(); g.stroke();
        g.fillStyle = '#ffc93e'; g.beginPath(); g.moveTo(x + 15.6, y - 39 + q * .6); g.lineTo(x + 22, y - 36.6 + q * .6); g.lineTo(x + 15.6, y - 34.6 + q * .6); g.closePath(); g.fill(); g.stroke(); oko(g, x + 12, y - 38.4 + q * .6, 1.5);
      } else if (ko === 'jagoda') {
        var jy = y - 15 + q * .8; g.fillStyle = '#e5364c'; g.beginPath(); g.moveTo(x - 13, jy - 9); g.quadraticCurveTo(x - 16, jy + 6, x, jy + 15); g.quadraticCurveTo(x + 16, jy + 6, x + 13, jy - 9); g.quadraticCurveTo(x, jy - 15, x - 13, jy - 9); g.closePath(); g.fill(); g.stroke();
        g.fillStyle = '#ffe9a0'; [[-7, -3], [6, -4], [0, 3], [-5, 7], [7, 5], [1, -8]].forEach(function (z) { el(g, x + z[0], jy + z[1], 1, 1.6); g.fill(); });
        g.fillStyle = '#4faf3c'; g.beginPath(); g.moveTo(x - 12, jy - 10); g.lineTo(x - 6, jy - 7); g.lineTo(x - 3, jy - 13); g.lineTo(x, jy - 7.6); g.lineTo(x + 4, jy - 13); g.lineTo(x + 6, jy - 7); g.lineTo(x + 12, jy - 10); g.quadraticCurveTo(x, jy - 18, x - 12, jy - 10); g.closePath(); g.fill(); g.stroke(); g.strokeStyle = '#3f8f3a'; g.lineWidth = 2; crta(g, x, jy - 14, x + 2, jy - 20); g.strokeStyle = LIN; g.lineWidth = 1.3;
        oko(g, x - 4.4, jy - 1, 1.7); oko(g, x + 4.4, jy - 1, 1.7); g.lineWidth = 1.2; g.beginPath(); g.arc(x, jy + 2.4, 3.4, .25, PI - .25); g.stroke();
      } else if (ko === 'detlic') {
        g.fillStyle = '#9a6a44'; zao(g, x + 8, y - 44, 9, 44, 3); g.fill(); g.stroke(); var kl = Math.abs(Math.sin(t * 9)) > .7 ? 2.4 : 0;
        g.fillStyle = '#2f2b3a'; g.beginPath(); g.moveTo(x - 2, y - 12); g.lineTo(x - 7, y - 2); g.lineTo(x + 2, y - 9); g.closePath(); g.fill(); g.stroke();
        g.fillStyle = '#2f2b3a'; el(g, x - 1, y - 21, 7, 11, .25); g.fill(); g.stroke(); g.fillStyle = '#fff'; el(g, x + 2, y - 20, 3.6, 8, .25); g.fill(); g.fillStyle = '#fff'; [[-5, -26], [-6, -21], [-5.6, -16]].forEach(function (z) { krug(g, x + z[0], y + z[1], 1.1); g.fill(); });
        g.fillStyle = '#fff'; krug(g, x + 1 + kl, y - 33, 5.6); g.fill(); g.stroke(); g.fillStyle = '#e5364c'; g.beginPath(); g.arc(x + 1 + kl, y - 33, 5.6, PI * 1.05, PI * 1.9); g.closePath(); g.fill(); g.stroke();
        g.fillStyle = '#5a5560'; g.beginPath(); g.moveTo(x + 5.6 + kl, y - 34.6); g.lineTo(x + 12 + kl, y - 33); g.lineTo(x + 5.6 + kl, y - 31.4); g.closePath(); g.fill(); g.stroke(); oko(g, x + 2.4 + kl, y - 33.6, 1.3);
        g.strokeStyle = '#e59a2e'; g.lineWidth = 1.6; crta(g, x + 2, y - 13, x + 8, y - 14); crta(g, x + 2, y - 18, x + 8, y - 19); g.strokeStyle = LIN; g.lineWidth = 1.3;
      } else if (ko === 'kornjaca') {
        g.fillStyle = '#9fcf7a'; [[-11, 0], [8, 0]].forEach(function (z) { el(g, x + z[0], y - 3, 4.4, 3.4); g.fill(); g.stroke(); }); el(g, x + 17 + q * .8, y - 11, 6.4, 5.4); g.fill(); g.stroke(); g.beginPath(); g.moveTo(x - 15, y - 6); g.lineTo(x - 21, y - 4); g.lineTo(x - 15, y - 3); g.closePath(); g.fill(); g.stroke();
        g.fillStyle = '#5a9a4a'; g.beginPath(); g.moveTo(x - 16, y - 5); g.quadraticCurveTo(x - 15, y - 26, x, y - 26); g.quadraticCurveTo(x + 14, y - 26, x + 15, y - 5); g.closePath(); g.fill(); g.stroke();
        g.strokeStyle = 'rgba(40,80,40,.6)'; g.lineWidth = 1.1; g.beginPath(); g.moveTo(x - 6, y - 24); g.lineTo(x - 9, y - 15); g.lineTo(x - 5, y - 6); g.moveTo(x + 5, y - 24); g.lineTo(x + 8, y - 15); g.lineTo(x + 4, y - 6); g.moveTo(x - 9, y - 15); g.lineTo(x + 8, y - 15); g.stroke(); g.strokeStyle = LIN; g.lineWidth = 1.3;
        oko(g, x + 19 + q * .8, y - 12.4, 1.5); g.lineWidth = 1.1; g.beginPath(); g.arc(x + 19 + q * .8, y - 10, 2.4, .3, PI - .6); g.stroke();
      } else if (ko === 'kesten') {
        var ky = y - 13 + Math.abs(q) * -1.2; g.fillStyle = '#8a4a2a'; g.beginPath(); g.moveTo(x, ky - 15); g.quadraticCurveTo(x + 17, ky - 10, x + 15, ky + 4); g.quadraticCurveTo(x + 12, ky + 13, x, ky + 13); g.quadraticCurveTo(x - 12, ky + 13, x - 15, ky + 4); g.quadraticCurveTo(x - 17, ky - 10, x, ky - 15); g.closePath(); g.fill(); g.stroke();
        g.fillStyle = '#e8c79a'; g.beginPath(); g.moveTo(x - 12, ky + 6); g.quadraticCurveTo(x, ky + 1, x + 12, ky + 6); g.quadraticCurveTo(x + 10, ky + 13, x, ky + 13); g.quadraticCurveTo(x - 10, ky + 13, x - 12, ky + 6); g.closePath(); g.fill(); g.stroke();
        g.fillStyle = 'rgba(255,255,255,.35)'; el(g, x - 6, ky - 7, 3.4, 5, .5); g.fill(); oko(g, x - 4.6, ky - 2, 1.7); oko(g, x + 4.6, ky - 2, 1.7); g.lineWidth = 1.2; g.beginPath(); g.arc(x, ky + 1, 3, .3, PI - .3); g.stroke();
        g.strokeStyle = LIN; g.lineWidth = 2.4; crta(g, x - 6, y - 1, x - 6, y); crta(g, x + 6, y - 1, x + 6, y); g.strokeStyle = '#8fbf4a'; g.lineWidth = 1.6; crta(g, x, ky - 15, x + 1, ky - 20);
      } else return false;
      return true;
    }
    return { odskok: odskok, sunce: sunce, stvari: stvari, obojene: obojene, lampa: lampa, drvo: drvo, drugi: drugi, prijatelj: prijatelj };
  }
  root.Crtez9 = Crtez9;
})(typeof window !== 'undefined' ? window : globalThis);

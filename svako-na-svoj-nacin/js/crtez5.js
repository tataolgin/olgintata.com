// „Свако на свој начин”, Трећи успон, нивои 33–36: цртежи за јабуке и семенке, црне и беле плоче, рој и жуте лампе, призме.
// Помоћне алатке стижу из crtez.js. ef.c5 памти оно што постоји само на слици.
(function (root) {
  'use strict';
  root.Crtez5 = function (A) {
    var T = A.T, PI = Math.PI, LIN = A.LIN, krug = A.krug2, el = A.elipsa, zao = A.zaobljen, crta = A.crta, slucaj = A.slucaj, sjaj = A.sjaj, S = root.Svet;

    // ---------- 33: јабуке и семенке ----------
    function jabuka(g, x, y, zr, t) { // zr: 0 зелена, 1 црвена; руди са стране која гледа у светлост
      g.save(); g.translate(x, y); if (zr > 0 && zr < 1) g.rotate(Math.sin(t * 26) * .16 * zr);
      g.strokeStyle = '#6b4a2a'; g.lineWidth = 1.6; g.lineCap = 'round'; crta(g, 0, -5, 1, -9.5); g.fillStyle = '#6cc04f'; g.strokeStyle = '#2f7d34'; g.lineWidth = .8; el(g, 4.6, -9, 4, 2, -.4); g.fill(); g.stroke();
      g.fillStyle = '#9ad24a'; g.strokeStyle = '#4b2e2b'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(0, -4.6); g.bezierCurveTo(4, -8, 9, -4.6, 7.6, 1); g.bezierCurveTo(6.6, 6.6, 2.6, 8, 0, 6.6); g.bezierCurveTo(-2.6, 8, -6.6, 6.6, -7.6, 1); g.bezierCurveTo(-9, -4.6, -4, -8, 0, -4.6); g.closePath(); g.fill();
      if (zr > 0) { g.save(); g.clip(); g.fillStyle = 'rgba(229,54,76,' + Math.min(1, .5 + zr * .5).toFixed(2) + ')'; krug(g, -9 + 9 * zr, 0, 4 + 9 * zr); g.fill(); g.restore(); }
      g.beginPath(); g.moveTo(0, -4.6); g.bezierCurveTo(4, -8, 9, -4.6, 7.6, 1); g.bezierCurveTo(6.6, 6.6, 2.6, 8, 0, 6.6); g.bezierCurveTo(-2.6, 8, -6.6, 6.6, -7.6, 1); g.bezierCurveTo(-9, -4.6, -4, -8, 0, -4.6); g.closePath(); g.stroke();
      g.fillStyle = 'rgba(255,255,255,.65)'; el(g, -3.4, -2, 1.5, 2.2, .5); g.fill(); g.restore();
    }
    function gdePada(N, x, y) { // где би јабука пала и да ли тамо остаје семенка
      var gde = Infinity, na = null, i, r = Math.max(0, Math.floor(y / T)), c = Math.floor(x / T); for (; r < N.h; r++) if (S.cvrsto(N, c, r, 'ruzica')) { gde = r * T; break; }
      N.povrsi.forEach(function (p) { if (!p.kad && x >= p.x0 && x <= p.x1 && p.y >= y && p.y < gde) { gde = p.y; na = p; } });
      var ok = !(na && na.ei !== undefined); for (i = 0; i < N.kopriva.length; i++) if (Math.abs(gde - N.kopriva[i].y) < 2 && x > N.kopriva[i].x0 && x < N.kopriva[i].x1) ok = false; return { y: gde, ok: ok };
    }
    function semenke(g, N, s, y0, y1, t) {
      s.zx.forEach(function (x, j) { var y = s.zy[j]; if (y < y0 || y > y1) return; var pos = s.pa && s.pl === 100 + j;
        if (!pos) { sjaj(g, x, y - 5, 12, '255,220,120', .9 + .5 * Math.sin(t * 3 + j)); g.save(); g.translate(x, y - 5); g.rotate(.5); g.fillStyle = '#7a4222'; g.strokeStyle = LIN; g.lineWidth = 1; g.beginPath(); g.moveTo(0, -6.4); g.quadraticCurveTo(5, .6, 0, 4.4); g.quadraticCurveTo(-5, .6, 0, -6.4); g.closePath(); g.fill(); g.stroke(); g.strokeStyle = 'rgba(255,235,200,.85)'; crta(g, -1.2, -1.6, -1.4, 1.4); g.restore(); }
        if (s.qc > 3 && s.tlo && !pos && Math.abs(s.x - x) < 20 && Math.abs(s.y - y) < 3) { var k = Math.min(1, s.qc / S.SADI); g.fillStyle = '#7a5038'; g.strokeStyle = LIN; g.lineWidth = 1; g.beginPath(); g.moveTo(x - 15, y + 1); g.quadraticCurveTo(x, y - 12 * k, x + 15, y + 1); g.closePath(); g.fill(); g.stroke(); g.strokeStyle = '#7fd15a'; g.lineWidth = 2; g.lineCap = 'round'; [-1, 1].forEach(function (q) { crta(g, x + q * 9, y - 2, x + q * (9 + 4 * k), y - 2 - 6 * k); }); } });
    }
    function jabuke(g, N, s, t) {
      for (var k = 0; k < 2; k++) {
        if (s.ff[k] === 1) { g.save(); g.translate(s.fx[k], s.fy[k] - 7); g.rotate(t * 5 * (k ? 1 : -1)); jabuka(g, 0, 0, 1, 0); g.restore(); continue; }
        if (s.ff[k] || !s.pa || s.ph < S.PLOD_H) continue;
        var x = s.px + (k ? S.PLOD_D : -S.PLOD_D), y = s.py - s.ph + S.PLOD_Y; if (x < 8 || x > N.W - 8 || S.cvrsto(N, Math.floor(x / T), Math.floor(y / T), 'ruzica')) continue;
        var D = gdePada(N, x, y); // куда ће пасти: тачкаста линија до места где остаје семенка
        if (D.y < 1e6) { g.strokeStyle = D.ok ? 'rgba(200,40,60,.6)' : 'rgba(90,90,90,.5)'; g.lineWidth = 1.4; g.lineCap = 'round'; g.setLineDash([1, 6]); g.lineDashOffset = -t * 10; crta(g, x, y + 12, x, D.y - 4); g.setLineDash([]); g.lineDashOffset = 0; if (D.ok) { g.lineWidth = 1.8; el(g, x, D.y - 1, 7, 2.4); g.stroke(); } else { crta(g, x - 4, D.y - 9, x + 4, D.y - 2); crta(g, x + 4, D.y - 9, x - 4, D.y - 2); } }
        g.strokeStyle = '#2f7d34'; g.lineWidth = 3.4; g.lineCap = 'round'; g.beginPath(); g.moveTo(s.px, s.py - s.ph + 18); g.quadraticCurveTo((x + s.px) / 2, y - 22, x + 1, y - 8); g.stroke(); g.strokeStyle = '#58b548'; g.lineWidth = 1.8; g.stroke();
        jabuka(g, x, y, s.fz[k] / 50, t);
      }
    }

    // ---------- 34: црне и беле плоче ----------
    function ploca(g, p, rb, t) { // rb: 0 бела, па се црна греје до S.GREJE
      var w = p.x1 - p.x0, x, k = Math.min(1, rb / S.GREJE), i;
      g.lineCap = 'round'; g.fillStyle = rb ? '#25212b' : '#fdfeff'; g.strokeStyle = LIN; g.lineWidth = 1.4; zao(g, p.x0 + .7, p.y, w - 1.4, 12, 3); g.fill(); g.stroke();
      if (rb) { g.fillStyle = 'rgba(255,' + Math.round(150 - 60 * k) + ',60,' + (.2 + .75 * k).toFixed(2) + ')'; zao(g, p.x0 + 3, p.y + 1.4, w - 6, 3, 1.4); g.fill(); g.fillStyle = 'rgba(120,110,130,.6)'; for (i = 0; i < 6; i++) { krug(g, p.x0 + 6 + slucaj(i + p.x0) * (w - 12), p.y + 7 + slucaj(i * 3) * 3, 1); g.fill(); }
        if (rb < S.GREJE) { g.strokeStyle = 'rgba(255,190,110,' + (.35 + .5 * k).toFixed(2) + ')'; g.lineWidth = 1.7; for (i = 0; i < 4; i++) { x = p.x0 + 9 + i * (w - 18) / 3; var h = 5 + 20 * k * (.7 + .3 * Math.sin(t * 7 + i * 2)); g.beginPath(); g.moveTo(x, p.y - 3); g.quadraticCurveTo(x + 4, p.y - 3 - h / 3, x, p.y - 3 - h * .66); g.quadraticCurveTo(x - 4, p.y - 3 - h * .85, x, p.y - 3 - h); g.stroke(); } }
      } else { g.fillStyle = '#cfe2f4'; zao(g, p.x0 + 3, p.y + 7.4, w - 6, 3, 1.4); g.fill(); g.strokeStyle = '#9cc4e6'; g.lineWidth = 1; for (i = 0; i < 4; i++) { x = p.x0 + 7 + i * (w - 14) / 3; var a = .5 + .5 * Math.sin(t * 2.4 + i * 1.7 + p.x0); g.globalAlpha = .35 + .65 * a; crta(g, x - 3, p.y + 3.6, x + 3, p.y + 3.6); crta(g, x, p.y + .8, x, p.y + 6.4); } g.globalAlpha = 1; }
    }

    // ---------- 35: рој, плавичаста лампа, жута лампа ----------
    function plavaLampa(g, R, t) {
      var x = R.x, y = R.y; sjaj(g, x, y, 26, '130,120,255', 1.5 + .3 * Math.sin(t * 5)); g.strokeStyle = '#8a8fb8'; g.lineWidth = 1.4; crta(g, x, y - 26, x, y - 9);
      g.fillStyle = '#b9b4ff'; g.strokeStyle = '#2c2a55'; g.lineWidth = 1.2; zao(g, x - 6, y - 8, 12, 15, 4); g.fill(); g.stroke(); g.fillStyle = '#f0eeff'; el(g, x, y - .5, 2.6, 4.6); g.fill(); g.fillStyle = '#4b4f86'; zao(g, x - 8, y - 11, 16, 4.4, 2); g.fill(); g.stroke();
    }
    function roj(g, s, j, t) {
      var x = s.jx[j], y = s.jy[j], i, u, r; sjaj(g, x, y, S.ROJ_R, '205,200,255', .7);
      for (i = 0; i < 26; i++) { u = t * (2 + slucaj(i + j * 40) * 3) * (i % 2 ? 1 : -1) + i * 2.4; r = 5 + slucaj(i * 3 + j) * (S.ROJ_R - 4); var px = x + Math.cos(u) * r, py = y + Math.sin(u * 1.3) * r * .8, k = Math.sin(t * 34 + i);
        g.fillStyle = 'rgba(232,238,255,.85)'; el(g, px - 1.8, py - 1.6, 2, 1 + k * .5, .5); g.fill(); el(g, px + 1.8, py - 1.6, 2, 1 + k * .5, -.5); g.fill(); g.fillStyle = i % 3 ? '#1b1730' : '#5a3a20'; krug(g, px, py, 1.35); g.fill(); }
    }
    function zutaLampa(g, L, v, ukupno, t) {
      var x = L.x, y = L.sy, j = v === 0 ? 0 : v > 0 && v < 120 ? .45 + .4 * Math.abs(Math.sin(v * .12)) : 1;
      if (j) { var gr = g.createRadialGradient(x, y, 4, x, y, S.ROJ_LAMPA); gr.addColorStop(0, 'rgba(255,224,110,' + (.5 * j).toFixed(3) + ')'); gr.addColorStop(.85, 'rgba(255,210,90,' + (.2 * j).toFixed(3) + ')'); gr.addColorStop(1, 'rgba(255,210,90,.04)'); g.fillStyle = gr; krug(g, x, y, S.ROJ_LAMPA); g.fill(); g.strokeStyle = 'rgba(255,226,130,' + (.7 * j).toFixed(2) + ')'; g.lineWidth = 1.4; g.setLineDash([4, 6]); krug(g, x, y, S.ROJ_LAMPA); g.stroke(); g.setLineDash([]); }
      g.strokeStyle = '#3a2f4a'; g.lineWidth = 3.4; g.lineCap = 'round'; crta(g, x, L.y - 1, x, y + 9); g.fillStyle = '#3a2f4a'; zao(g, x - 6, L.y - 3, 12, 3.4, 1.4); g.fill();
      g.fillStyle = j ? '#ffe27a' : '#8f8aa0'; g.strokeStyle = LIN; g.lineWidth = 1.3; g.beginPath(); g.moveTo(x - 6, y + 9); g.lineTo(x - 8.4, y - 6); g.lineTo(x + 8.4, y - 6); g.lineTo(x + 6, y + 9); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#5a4a3a'; g.beginPath(); g.moveTo(x - 10, y - 6); g.lineTo(x, y - 13); g.lineTo(x + 10, y - 6); g.closePath(); g.fill(); g.stroke(); if (j) { g.fillStyle = '#ff9a2e'; el(g, x, y + 2, 2.6, 4.6 + Math.sin(t * 10) * .6); g.fill(); }
      if (v > 0) { g.strokeStyle = '#ffe27a'; g.lineWidth = 2.4; g.beginPath(); g.arc(x, y - 1, 14, -PI / 2, -PI / 2 + 2 * PI * v / ukupno); g.stroke(); } // колико ће још горети
    }
    function zutiKrug(g, s, t) { g.strokeStyle = 'rgba(255,226,120,.55)'; g.lineWidth = 1.3; g.setLineDash([3, 6]); g.lineDashOffset = -t * 9; krug(g, s.x, s.y - 17, S.ROJ_BEZI); g.stroke(); g.setLineDash([]); g.lineDashOffset = 0; g.fillStyle = 'rgba(255,220,100,.08)'; g.fill(); }

    // ---------- 36: призме ----------
    var BOJA = { ruzica: ['#ff5a72', '229,54,76'], zarko: ['#ff9a2e', '255,140,40'], zlatko: ['#ffd23e', '255,205,50'], travka: ['#5fc44a', '90,190,70'], ljubica: ['#9a6cff', '150,100,255'], belka: ['#ffffff', '255,255,255'] }, DUGA = ['#e5364c', '#ff9a2e', '#ffd23e', '#62b64a', '#4a8fe0', '#9a6cff'];
    function prizma(g, P, t) {
      var x = P.x, y = P.y + Math.sin(t * 2 + P.x) * 1.4, B = BOJA[P.lik], i;
      if (P.lik === 'belka') { // бела лампа: све боје се споје у бело
        sjaj(g, x, y, 32, '255,255,255', 1.9 + .3 * Math.sin(t * 4)); for (i = 0; i < 6; i++) { var u = i * PI / 3 + t * .6; g.strokeStyle = DUGA[i]; g.lineWidth = 2.6; g.lineCap = 'round'; crta(g, x + Math.cos(u) * 25, y + Math.sin(u) * 25, x + Math.cos(u) * 15, y + Math.sin(u) * 15); }
        g.fillStyle = '#fff'; g.strokeStyle = LIN; g.lineWidth = 1.4; krug(g, x, y, 10); g.fill(); g.stroke(); g.fillStyle = '#8a93ad'; zao(g, x - 5, y - 15, 10, 5, 1.6); g.fill(); g.stroke(); g.strokeStyle = '#8a93ad'; g.lineWidth = 1.2; crta(g, x, y - 15, x, y - 27); return; }
      sjaj(g, x, y, 28, B[1], 1.5 + .3 * Math.sin(t * 4 + x));
      g.strokeStyle = '#fff'; g.lineWidth = 3; g.lineCap = 'round'; crta(g, x - 25, y - 7, x - 7, y + 1); g.fillStyle = B[0]; g.globalAlpha = .85; g.beginPath(); g.moveTo(x + 6, y - 1); g.lineTo(x + 27, y + 2); g.lineTo(x + 27, y + 12); g.lineTo(x + 7, y + 4); g.closePath(); g.fill(); g.globalAlpha = 1; // бело улази, једна боја излази
      var gr = g.createLinearGradient(x - 11, y, x + 11, y); gr.addColorStop(0, 'rgba(255,255,255,.95)'); gr.addColorStop(1, B[0]); g.fillStyle = gr; g.strokeStyle = LIN; g.lineWidth = 1.4; g.lineJoin = 'round'; g.beginPath(); g.moveTo(x, y - 13); g.lineTo(x + 12, y + 9); g.lineTo(x - 12, y + 9); g.closePath(); g.fill(); g.stroke(); g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 1.2; crta(g, x - 1, y - 8, x - 7, y + 5);
      g.strokeStyle = 'rgba(80,100,130,.7)'; g.lineWidth = 1; crta(g, x, y - 13, x, y - 27);
    }
    function beliSjaj(g, N, s, ef, t) { // Белка у боји је то дете са белим сјајем; пред крај сјај трепери
      var kraj = s.pt > 0 && s.pt < 180, a = kraj ? .6 + .9 * Math.abs(Math.sin(s.pt * .13)) : 1.4; if (s.lik === 'belka') return; sjaj(g, s.x, s.y - 18, 32, '255,255,255', a);
      for (var i = 0; i < 6; i++) { var u = t * 1.8 + i * PI / 3; g.fillStyle = '#fff'; krug(g, s.x + Math.cos(u) * 25, s.y - 18 + Math.sin(u) * 25, 1.7); g.fill(); }
      if (s.pt > 0) { g.strokeStyle = 'rgba(75,46,43,.6)'; g.lineWidth = 4; krug(g, s.x, s.y - 54, 6); g.stroke(); g.strokeStyle = BOJA[s.lik][0]; g.lineWidth = 2.6; g.lineCap = 'butt'; g.beginPath(); g.arc(s.x, s.y - 54, 6, -PI / 2, -PI / 2 + 2 * PI * s.pt / N.prizmaTraje); g.stroke(); }
    }

    // ---------- пријатељи ----------
    function oci(g, x, y, r, d) { g.fillStyle = '#2a1a16'; krug(g, x - d, y, r); g.fill(); krug(g, x + d, y, r); g.fill(); }
    function osmeh(g, x, y, r) { g.strokeStyle = '#2a1a16'; g.lineWidth = 1; g.beginPath(); g.arc(x, y, r, .25, PI - .25); g.stroke(); }
    function prijatelj(g, ko, x, y, t) {
      var i, q; g.lineJoin = g.lineCap = 'round';
      if (ko === 'semenka') { q = Math.sin(t * 2.2) * .08; g.save(); g.translate(x, y - 1); g.rotate(q); g.fillStyle = '#9a5a2e'; g.strokeStyle = LIN; g.lineWidth = 1.4; g.beginPath(); g.moveTo(0, -42); g.bezierCurveTo(19, -24, 17, -2, 0, 0); g.bezierCurveTo(-17, -2, -19, -24, 0, -42); g.closePath(); g.fill(); g.stroke(); g.strokeStyle = 'rgba(255,225,180,.7)'; g.lineWidth = 2; g.beginPath(); g.moveTo(-8, -24); g.quadraticCurveTo(-11, -16, -9, -9); g.stroke(); g.fillStyle = '#fff'; [-1, 1].forEach(function (k) { krug(g, k * 4.4, -18, 3.2); g.fill(); }); oci(g, 0, -17.6, 1.6, 4.4); osmeh(g, 0, -12.6, 3.4); g.fillStyle = '#7fd15a'; g.strokeStyle = '#2f7d34'; g.lineWidth = 1; el(g, 5, -43, 5.6, 2.8, -.5); g.fill(); g.stroke(); g.restore();
      } else if (ko === 'orao') { q = Math.sin(t * 3) * 3; g.fillStyle = '#7a4f30'; g.strokeStyle = LIN; g.lineWidth = 1.2; [-1, 1].forEach(function (k) { g.beginPath(); g.moveTo(x + k * 6, y - 27); g.quadraticCurveTo(x + k * 17, y - 40 - q, x + k * 27, y - 33 - q); g.lineTo(x + k * 23, y - 28 - q); g.lineTo(x + k * 24, y - 23 - q * .6); g.lineTo(x + k * 18, y - 21); g.lineTo(x + k * 16, y - 15); g.lineTo(x + k * 6, y - 14); g.closePath(); g.fill(); g.stroke(); });
        g.fillStyle = '#e9ddc8'; g.beginPath(); g.moveTo(x - 6, y - 8); g.lineTo(x - 8, y); g.lineTo(x + 8, y); g.lineTo(x + 6, y - 8); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#8f6040'; el(g, x, y - 18, 9, 13); g.fill(); g.stroke(); g.fillStyle = '#fff'; krug(g, x, y - 34, 7.6); g.fill(); g.stroke(); oci(g, x, y - 35.4, 1.3, 3); g.fillStyle = '#ffb02e'; g.strokeStyle = '#a8660e'; g.beginPath(); g.moveTo(x - 3, y - 33); g.lineTo(x + 3, y - 33); g.lineTo(x, y - 27.4); g.closePath(); g.fill(); g.stroke();
      } else if (ko === 'slepimis') { q = Math.sin(t * 6) * 3; g.fillStyle = '#5a4a78'; g.strokeStyle = '#241a35'; g.lineWidth = 1.2; [-1, 1].forEach(function (k) { g.beginPath(); g.moveTo(x + k * 5, y - 26); g.quadraticCurveTo(x + k * 15, y - 41 + q, x + k * 27, y - 32 + q); g.quadraticCurveTo(x + k * 23, y - 24 + q, x + k * 22, y - 17 + q); g.quadraticCurveTo(x + k * 17, y - 22 + q * .6, x + k * 13, y - 13); g.quadraticCurveTo(x + k * 10, y - 18, x + k * 5, y - 12); g.closePath(); g.fill(); g.stroke(); });
        g.fillStyle = '#7d6aa3'; [-1, 1].forEach(function (k) { g.beginPath(); g.moveTo(x + k * 2.4, y - 34); g.lineTo(x + k * 8.4, y - 43); g.lineTo(x + k * 9, y - 30); g.closePath(); g.fill(); g.stroke(); }); el(g, x, y - 17, 8, 11); g.fill(); g.stroke(); krug(g, x, y - 28, 9); g.fill(); g.stroke(); g.fillStyle = '#fff'; [-1, 1].forEach(function (k) { krug(g, x + k * 3.6, y - 29, 2.7); g.fill(); }); oci(g, x, y - 28.8, 1.4, 3.6); osmeh(g, x, y - 25, 3); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(x - 2.4, y - 22.6); g.lineTo(x - .6, y - 22.6); g.lineTo(x - 1.5, y - 19.8); g.closePath(); g.fill();
      } else if (ko === 'duga') { for (i = 0; i < 6; i++) { g.strokeStyle = DUGA[i]; g.lineWidth = 3.4; g.lineCap = 'butt'; g.beginPath(); g.arc(x, y - 8, 27 - i * 3, PI, 2 * PI); g.stroke(); } g.lineCap = 'round'; g.fillStyle = '#fff'; g.strokeStyle = '#8fa6c8'; g.lineWidth = 1; [-1, 1].forEach(function (k) { [[-6, 0, 6], [5, 0, 6], [0, -4, 6.6]].forEach(function (o) { krug(g, x + k * 19 + o[0], y - 6 + o[1], o[2]); g.stroke(); }); [[-6, 0, 6], [5, 0, 6], [0, -4, 6.6]].forEach(function (o) { krug(g, x + k * 19 + o[0], y - 6 + o[1], o[2]); g.fill(); }); }); oci(g, x - 19, y - 8, 1.1, 2.6); osmeh(g, x - 19, y - 6, 2.4); oci(g, x + 19, y - 8, 1.1, 2.6); osmeh(g, x + 19, y - 6, 2.4);
      } else return false;
      return true;
    }
    return { semenke: semenke, jabuke: jabuke, ploca: ploca, plavaLampa: plavaLampa, roj: roj, zutaLampa: zutaLampa, zutiKrug: zutiKrug, prizma: prizma, beliSjaj: beliSjaj, prijatelj: prijatelj };
  };
})(typeof window !== 'undefined' ? window : this);

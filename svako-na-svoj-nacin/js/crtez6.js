// „Свако на свој начин”, Четврти успон, нивои 37–40: цртежи за рачву у снегу, танак лед, корпе и точак, огледало од леда.
// Помоћне алатке стижу из crtez.js. ef.c6 памти оно што постоји само на слици: које су скривене полице откривене и које су се варке распале.
(function (root) {
  'use strict';
  root.Crtez6 = function (A) {
    var T = A.T, PI = Math.PI, LIN = A.LIN, krug = A.krug2, el = A.elipsa, zao = A.zaobljen, crta = A.crta, slucaj = A.slucaj, sjaj = A.sjaj, S = root.Svet;

    // ---------- 37: таман камен, путокази ----------
    function kamen(g, Q) { // таман камен упија светлост: од њега се не одбија, па мора да се разликује од белог зида и обликом (оштре плоче, без капе)
      var x = Q.x0, y = Q.y0, w = Q.x1 - x, h = Q.y1 - y, i, n = Math.max(1, Math.round(h / 24));
      g.fillStyle = '#4d4860'; g.strokeStyle = '#1f1a2c'; g.lineWidth = 1.4; g.lineJoin = 'round'; zao(g, x + .7, y + .7, w - 1.4, h - 1.4, 2.4); g.fill(); g.stroke();
      g.lineWidth = 1; g.strokeStyle = '#2b2639'; for (i = 1; i < n; i++) crta(g, x + 1.4, y + i * h / n, x + w - 1.4, y + i * h / n);
      for (var c = 0; c * 24 < w - 4; c++) for (i = 0; i < n; i++) { var q = slucaj(i * 7 + c * 13 + x), yy = y + i * h / n, xx = x + c * 24; g.fillStyle = 'rgba(255,255,255,.09)'; g.beginPath(); g.moveTo(xx + 2, yy + 2); g.lineTo(xx + 21, yy + 2); g.lineTo(xx + 6 + q * 8, yy + 9); g.closePath(); g.fill(); g.strokeStyle = 'rgba(20,14,30,.75)'; crta(g, xx + 6 + q * 9, yy + 11, xx + 10 + q * 7, yy + 18); if (i) crta(g, xx + 5 + q * 13, yy - h / n + h / n, xx + 5 + q * 13, yy + 5); }
    }
    function strela(g, x, y, r) { g.beginPath(); g.moveTo(x, y - r); g.lineTo(x + r * .9, y); g.lineTo(x + r * .36, y); g.lineTo(x + r * .36, y + r); g.lineTo(x - r * .36, y + r); g.lineTo(x - r * .36, y); g.lineTo(x - r * .9, y); g.closePath(); }
    function putokazi(g, N, y0, y1) { // на свакој рачви: дрвени путоказ, једна рука са звездицом, друга са стрелицом нагоре
      var x = N.W / 2, dno = [N.pocetak.y]; N.povrsi.forEach(function (p) { if (p.tag === 'B2' || p.tag === 'B3') dno.push(p.y); });
      dno.forEach(function (y, j) { if (y < y0 || y - 60 > y1 || !N.zvezde[j]) return; var k = N.zvezde[j].x < x ? -1 : 1; g.lineJoin = g.lineCap = 'round';
        g.strokeStyle = LIN; g.lineWidth = 6; crta(g, x, y - 1, x, y - 58); g.strokeStyle = '#a06a3c'; g.lineWidth = 3.8; crta(g, x, y - 1, x, y - 58);
        [[k, y - 50, '#ffe9a8'], [-k, y - 50, '#cfe8ff']].forEach(function (r, i) { var q = r[0], yy = r[1]; g.fillStyle = r[2]; g.strokeStyle = LIN; g.lineWidth = 1.4; g.beginPath(); g.moveTo(x + q * 3, yy - 9); g.lineTo(x + q * 26, yy - 9); g.lineTo(x + q * 34, yy); g.lineTo(x + q * 26, yy + 9); g.lineTo(x + q * 3, yy + 9); g.closePath(); g.fill(); g.stroke();
          if (!i) { g.fillStyle = '#ffd23e'; g.strokeStyle = '#b97f00'; g.lineWidth = 1; A.zvezda(g, x + q * 16, yy, 7.5, PI / 8 * 0); g.fill(); g.stroke(); } else { g.fillStyle = '#2f6ea8'; strela(g, x + q * 11, yy, 6); g.fill(); strela(g, x + q * 22, yy, 6); g.fill(); } });
        g.fillStyle = '#fff'; g.strokeStyle = '#9fb2cc'; g.lineWidth = .9; el(g, x, y - 60, 6, 3); g.fill(); g.stroke(); el(g, x, y - .5, 11, 3); g.fill(); });
    }
    // трње: иње на бодљама. Простор од y0 до y1, гране иду цик-цак
    function trnje(g, x0, x1, y0, y1, zima, t) {
      var x, y, i, w = x1 - x0, h = y1 - y0, red = Math.max(2, Math.round(h / 8)); g.lineCap = g.lineJoin = 'round';
      for (var pr = 0; pr < 2; pr++) { g.strokeStyle = pr ? '#7a4a5a' : '#2c1620'; g.lineWidth = pr ? 2 : 3.8;
        for (i = 0; i < red; i++) { y = y0 + (i + .5) * h / red; g.beginPath(); g.moveTo(x0 + 1, y); for (x = x0 + 9; x < x1; x += 11) g.quadraticCurveTo(x - 4, y + (slucaj(x + i * 9) - .5) * 15, x, y + (slucaj(x * 3 + i) - .5) * 9); g.lineTo(x1 - 1, y); g.stroke(); } }
      g.fillStyle = zima ? '#eef6ff' : '#f2dfe4'; g.strokeStyle = '#2c1620'; g.lineWidth = .9;
      for (i = 0; i < w * red / 9; i++) { x = x0 + 3 + slucaj(i * 3 + x0) * (w - 6); y = y0 + 2 + slucaj(i * 5 + 1) * (h - 4); var u = slucaj(i + 40) * 6.28; g.beginPath(); g.moveTo(x + Math.cos(u) * 7.4, y + Math.sin(u) * 7.4); g.lineTo(x + Math.cos(u + 1.7) * 2, y + Math.sin(u + 1.7) * 2); g.lineTo(x + Math.cos(u - 1.7) * 2, y + Math.sin(u - 1.7) * 2); g.closePath(); g.fill(); g.stroke(); }
    }

    // ---------- 38: танак лед и ледена вода ----------
    function pukotina(g, x, y, d, i) { var q = slucaj(i * 7 + x), k = i % 2 ? 1 : -1; g.beginPath(); g.moveTo(x, y); g.lineTo(x + k * (2 + q * 3), y + d * .34); g.lineTo(x - k * (1 + q * 2), y + d * .62); g.lineTo(x + k * (2.4 + q * 2), y + d); g.stroke(); }
    function tanak(g, p, le, drzi, vrati, t) { // le: 0 читав, до drzi пуца, испод нуле сломљен па се хвата од ивица ка средини
      var w = p.x1 - p.x0, x, i, n, y = p.y, H = 9, k; g.lineCap = g.lineJoin = 'round';
      if (le < 0) { k = 1 + le / vrati; var od = vrati + le; // k: 0 тек сломљен, 1 поново цео
        if (od < 34) { n = Math.round(w / 9); for (i = 0; i < n; i++) { var q = slucaj(i + p.x0), pad = od * od * .11; g.save(); g.translate(p.x0 + 4 + i * 9 + (q - .5) * od * .7, y + 4 + pad); g.rotate((q - .5) * od * .16); g.globalAlpha = 1 - od / 34; g.fillStyle = '#c9efff'; g.strokeStyle = '#2f6ea8'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(-5, -4); g.lineTo(5, -3); g.lineTo(3, 4); g.lineTo(-4, 3); g.closePath(); g.fill(); g.stroke(); g.restore(); } g.globalAlpha = 1; }
        g.strokeStyle = 'rgba(47,110,168,.75)'; g.lineWidth = 1.3; g.setLineDash([3, 5]); zao(g, p.x0 + 1, y, w - 2, H, 3); g.stroke(); g.setLineDash([]);
        var d = (w / 2 - 1) * k; if (d > 1.5) { g.fillStyle = 'rgba(214,242,255,.85)'; g.strokeStyle = '#2f6ea8'; g.lineWidth = 1.2; [[p.x0 + 1, 1], [p.x1 - 1, -1]].forEach(function (z) { g.beginPath(); g.moveTo(z[0], y); g.lineTo(z[0] + z[1] * d, y); for (var c = 1; c <= 3; c++) g.lineTo(z[0] + z[1] * (d - (c % 2 ? 3.4 : 0)), y + c * H / 3); g.lineTo(z[0], y + H); g.closePath(); g.fill(); g.stroke(); }); }
        return; }
      k = le / drzi; var drh = k > .6 ? Math.sin(t * 60) * 1 : 0; g.save(); g.translate(drh, k * 2.2);
      sjaj(g, (p.x0 + p.x1) / 2, y + 4, w * .5 + 6, '150,220,255', .6); // ледена плоча: гладак врх, леденице доле
      var gr = g.createLinearGradient(0, y, 0, y + H + 3); gr.addColorStop(0, '#f1fcff'); gr.addColorStop(.35, '#b5e6fb'); gr.addColorStop(1, '#6fbfe8'); g.fillStyle = gr; g.strokeStyle = '#1f5c94'; g.lineWidth = 1.5;
      g.beginPath(); g.moveTo(p.x0 + 2, y); g.lineTo(p.x1 - 2, y); g.lineTo(p.x1 - .7, y + 3); n = Math.max(3, Math.round(w / 8)); for (i = 0; i <= n; i++) { x = p.x1 - 1 - (w - 2) * i / n; g.lineTo(x, y + (i % 2 ? 8 + slucaj(i + p.x0) * 6 : 5.4)); } g.closePath(); g.fill(); g.stroke();
      g.strokeStyle = 'rgba(255,255,255,.95)'; g.lineWidth = 1.6; crta(g, p.x0 + 5, y + 2.4, p.x0 + w * .45, y + 2.4); crta(g, p.x0 + w * .55, y + 2.4, p.x0 + w * .63, y + 2.4);
      if (k > .02) { n = Math.max(1, Math.ceil(k * w / 6)); g.strokeStyle = '#123f6b'; g.lineWidth = 1 + k * .8; for (i = 0; i < n; i++) { x = p.x0 + 4 + ((i * .618 + slucaj(p.x0)) % 1) * (w - 8); pukotina(g, x, y + .4, 9, i); if (k > .6) crta(g, x, y + 3, x + (i % 2 ? 6 : -6), y + 5); } }
      if (k > .6) { g.fillStyle = '#3f96d0'; for (i = 0; i < 3; i++) { var u = (t * 2.2 + i * .37) % 1; x = p.x0 + w * (.2 + i * .3); el(g, x, y + 12 + u * 22, 1.6, 2.6); g.globalAlpha = 1 - u; g.fill(); } g.globalAlpha = 1; }
      g.restore();
    }
    function voda(g, K, t) { // ледена вода у каменом кориту: таласи и санте
      var x, y = K.y, w = K.x1 - K.x0, i; g.fillStyle = '#5f6579'; g.strokeStyle = LIN; g.lineWidth = 1.4; g.lineJoin = 'round'; g.beginPath(); g.moveTo(K.x0 - 5, y - 1); g.lineTo(K.x0 + 3, y - 1); g.lineTo(K.x0 + 5, y + 15); g.lineTo(K.x1 - 5, y + 15); g.lineTo(K.x1 - 3, y - 1); g.lineTo(K.x1 + 5, y - 1); g.lineTo(K.x1 - 1, y + 21); g.lineTo(K.x0 + 1, y + 21); g.closePath(); g.fill(); g.stroke();
      g.save(); g.beginPath(); g.moveTo(K.x0 + 2, y + 16); g.lineTo(K.x0 + 2, y - 3); for (x = K.x0 + 2; x <= K.x1 - 2; x += 4) g.lineTo(x, y - 4 + Math.sin(x * .28 + t * 3) * 1.8); g.lineTo(K.x1 - 2, y + 16); g.closePath(); var gr = g.createLinearGradient(0, y - 5, 0, y + 16); gr.addColorStop(0, '#2f86c9'); gr.addColorStop(1, '#123a70'); g.fillStyle = gr; g.fill(); g.clip();
      g.strokeStyle = 'rgba(220,244,255,.85)'; g.lineWidth = 1.3; for (i = 0; i < 2; i++) { g.beginPath(); for (x = K.x0; x <= K.x1; x += 4) g[x === K.x0 ? 'moveTo' : 'lineTo'](x, y + 2 + i * 6 + Math.sin(x * .24 + t * (2 + i) + i * 2) * 1.6); g.stroke(); } g.restore();
      for (i = 0; i * 26 < w - 14; i++) { x = K.x0 + 14 + i * 26 + Math.sin(t + i) * 2; var yy = y - 4 + Math.sin(x * .28 + t * 3) * 1.6; g.save(); g.translate(x, yy); g.rotate(Math.sin(t * 1.4 + i * 2) * .16); g.fillStyle = '#e9f8ff'; g.strokeStyle = '#1f5c94'; g.lineWidth = 1.1; g.beginPath(); g.moveTo(-6, 1); g.lineTo(-3, -6); g.lineTo(2, -3.6); g.lineTo(6, 1.4); g.closePath(); g.fill(); g.stroke(); g.restore(); }
    }

    // ---------- 39: шине, ужад, корпе, точак ----------
    function znak(g, x, y, r, ide) { // крени: зелен круг и стрелица; стани: црвен осмоугао и подигнут длан. Облик се разликује и без боје
      var i; g.strokeStyle = '#fff'; g.lineWidth = r * .2; g.lineJoin = g.lineCap = 'round';
      if (ide) { g.fillStyle = '#1f9a4a'; krug(g, x, y, r); g.fill(); g.stroke(); g.strokeStyle = '#123f24'; g.lineWidth = .8; krug(g, x, y, r + r * .1); g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(x + r * .68, y); g.lineTo(x, y - r * .6); g.lineTo(x, y - r * .22); g.lineTo(x - r * .62, y - r * .22); g.lineTo(x - r * .62, y + r * .22); g.lineTo(x, y + r * .22); g.lineTo(x, y + r * .6); g.closePath(); g.fill(); return; }
      g.fillStyle = '#d3283f'; g.beginPath(); for (i = 0; i < 8; i++) { var u = PI / 8 + i * PI / 4; g[i ? 'lineTo' : 'moveTo'](x + Math.cos(u) * r * 1.08, y + Math.sin(u) * r * 1.08); } g.closePath(); g.fill(); g.stroke(); g.strokeStyle = '#5a0f1c'; g.lineWidth = .8; g.stroke();
      g.strokeStyle = '#fff'; g.lineWidth = r * .21; [-.36, -.12, .12, .36].forEach(function (d, j) { crta(g, x + d * r, y + r * .1, x + d * r, y - r * (j === 0 ? .42 : j === 3 ? .4 : .6)); }); crta(g, x + r * .42, y + r * .3, x + r * .66, y - r * .05); g.fillStyle = '#fff'; zao(g, x - r * .46, y - r * .02, r * .94, r * .62, r * .26); g.fill();
    }
    function kapija(g, x, y, ide, k) { // затворена: усправна решетка; отворена: спуштена низ корпу
      g.lineCap = 'round'; if (ide) { g.strokeStyle = LIN; g.lineWidth = 3.4; crta(g, x, y + 2, x, y - 15); crta(g, x - k * 5, y + 1, x - k * 5, y - 15); crta(g, x + k * .5, y - 15, x - k * 5.5, y - 15); crta(g, x, y - 7, x - k * 5, y - 7); g.strokeStyle = '#ffcf5a'; g.lineWidth = 1.7; crta(g, x, y + 2, x, y - 15); crta(g, x - k * 5, y + 1, x - k * 5, y - 15); crta(g, x + k * .5, y - 15, x - k * 5.5, y - 15); crta(g, x, y - 7, x - k * 5, y - 7); }
      else { g.strokeStyle = LIN; g.lineWidth = 3.4; crta(g, x, y + 2, x + k * 5, y + 13); g.strokeStyle = '#ffcf5a'; g.lineWidth = 1.7; crta(g, x, y + 2, x + k * 5, y + 13); }
    }
    function korpa(g, p, ide, tresi, sediste, t) {
      var x0 = p.x0, w = p.x1 - x0, y = p.y, i, cx = (p.x0 + p.x1) / 2, d = tresi ? Math.sin(t * 70) * 1.2 : 0; g.lineJoin = 'round';
      kapija(g, x0 + 1 + d, y, ide, -1); kapija(g, p.x1 - 1 + d, y, ide, 1);
      g.fillStyle = sediste ? '#ef8a5a' : '#d9a05c'; g.strokeStyle = LIN; g.lineWidth = 1.4; g.beginPath(); g.moveTo(x0, y); g.lineTo(p.x1, y); g.lineTo(p.x1 - 5, y + 14); g.lineTo(x0 + 5, y + 14); g.closePath(); g.fill(); g.stroke();
      g.strokeStyle = 'rgba(90,50,20,.55)'; g.lineWidth = 1; crta(g, x0 + 3, y + 7, p.x1 - 3, y + 7); for (i = 8; i < w - 4; i += 7) crta(g, x0 + i, y + 2, x0 + i + (i < w / 2 ? 1 : -1), y + 13);
      g.fillStyle = '#fff1cf'; g.strokeStyle = LIN; g.lineWidth = 1.1; zao(g, x0 - 1, y - .6, w + 2, 3.6, 1.6); g.fill(); g.stroke();
      znak(g, cx, y + 9.6, 8, ide);
    }
    function mehanika(g, N, s, y0, y1, t) { // оно по чему иду: шина са точкићима, уже лифта, точак. Види се куда корпа иде
      var toc = {}; g.lineCap = 'round';
      N.pokr.forEach(function (M) {
        if (M.R) { (toc[M.tocak] = toc[M.tocak] || []).push(M); return; }
        var p = N.povrsi[M.pov], a = M.x, b = M.x + M.dx, h, x;
        if (M.dx) { h = M.y + 17; if (h < y0 || h - 40 > y1) return; var l = Math.min(a, b) - p.pw, r = Math.max(a, b) + p.pw; g.strokeStyle = LIN; g.lineWidth = 4.2; crta(g, l, h, r, h); g.strokeStyle = '#c4cad6'; g.lineWidth = 2; crta(g, l, h, r, h); g.strokeStyle = LIN; g.lineWidth = 3; crta(g, l, h, l, h - 6); crta(g, r, h, r, h - 6); g.fillStyle = '#5a5560'; for (x = l + 14; x < r - 8; x += 24) { krug(g, x, h, 1.6); g.fill(); }
          var cx = (p.x0 + p.x1) / 2; [-1, 1].forEach(function (k) { x = cx + k * p.pw * .5; g.fillStyle = '#5a5560'; g.strokeStyle = LIN; g.lineWidth = 1; krug(g, x, h - 2, 3); g.fill(); g.stroke(); }); }
        else { var top = Math.min(M.y, M.y + M.dy) - 58, dno = Math.max(M.y, M.y + M.dy) + 16; if (dno < y0 || top > y1) return; x = M.x;
          g.strokeStyle = 'rgba(75,46,43,.4)'; g.lineWidth = 1.4; g.setLineDash([4, 6]); crta(g, x - p.pw, top + 8, x - p.pw, dno); crta(g, x + p.pw, top + 8, x + p.pw, dno); g.setLineDash([]);
          g.strokeStyle = LIN; g.lineWidth = 3.4; crta(g, x, top, x, p.y); g.strokeStyle = '#e0c48f'; g.lineWidth = 1.8; crta(g, x, top, x, p.y); g.strokeStyle = LIN; g.lineWidth = 3; crta(g, x - p.pw - 5, top - 8, x + p.pw + 5, top - 8); g.fillStyle = '#c4cad6'; g.lineWidth = 1.3; krug(g, x, top, 7); g.fill(); g.stroke(); var u = s.gt * .12; g.lineWidth = 1.4; crta(g, x + Math.cos(u) * 5, top + Math.sin(u) * 5, x - Math.cos(u) * 5, top - Math.sin(u) * 5); g.setLineDash([]); }
      });
      Object.keys(toc).forEach(function (k) { var L = toc[k], M = L[0]; if (M.y - M.R - 20 > y1 || M.y + M.R + 40 < y0) return;
        g.strokeStyle = LIN; g.lineWidth = 6; crta(g, M.x, M.y, M.x - 34, M.y + M.R + 42); crta(g, M.x, M.y, M.x + 34, M.y + M.R + 42); g.strokeStyle = '#8fa3bf'; g.lineWidth = 3.4; crta(g, M.x, M.y, M.x - 34, M.y + M.R + 42); crta(g, M.x, M.y, M.x + 34, M.y + M.R + 42);
        g.strokeStyle = LIN; g.lineWidth = 5.4; krug(g, M.x, M.y, M.R); g.stroke(); g.strokeStyle = '#ffcf5a'; g.lineWidth = 2.8; krug(g, M.x, M.y, M.R); g.stroke(); g.lineWidth = 1.4; g.strokeStyle = 'rgba(75,46,43,.5)'; krug(g, M.x, M.y, M.R * .62); g.stroke();
        L.forEach(function (Q) { var z = S.pokrGde(Q, s.gt); g.strokeStyle = LIN; g.lineWidth = 3.6; crta(g, M.x, M.y, z[0], z[1]); g.strokeStyle = '#ffcf5a'; g.lineWidth = 1.8; crta(g, M.x, M.y, z[0], z[1]); }); });
    }
    function korpe(g, N, s, ef, y0, y1, t) {
      var ide = s.gv > 0, tresi = ef.vrata > 0; mehanika(g, N, s, y0, y1, t); var toc = {};
      N.trnje.forEach(function (Q) { if (Q.y1 > y0 && Q.y0 < y1) trnje(g, Q.x0, Q.x1, Q.y0, Q.y1, false, t); });
      N.pokr.forEach(function (M) { var p = N.povrsi[M.pov]; if (M.R && !toc[M.tocak]) { toc[M.tocak] = 1; znak(g, M.x, M.y, 15, ide); } if (p.y > y0 && p.y < y1) korpa(g, p, ide, tresi && s.pov === p.i, !!M.R, t); });
    }

    // ---------- 40: залеђени водопад као огледало ----------
    function vodopad(g, Q, t) {
      var x = Q.x0, y = Q.y0, w = Q.x1 - x, h = Q.y1 - y, i, gr = g.createLinearGradient(x, 0, Q.x1, 0); gr.addColorStop(0, '#8fd0ee'); gr.addColorStop(.3, '#f4fdff'); gr.addColorStop(.6, '#a9def5'); gr.addColorStop(1, '#5fb0dc');
      g.fillStyle = gr; g.strokeStyle = '#1f5c94'; g.lineWidth = 1.6; g.lineJoin = 'round'; g.beginPath(); g.moveTo(x + 1, y + 4); g.quadraticCurveTo(x + w / 2, y - 3, x + w - 1, y + 4); g.lineTo(x + w - 1, y + h - 8); for (i = 0; i <= 4; i++) g.lineTo(x + w - 1 - i * (w - 2) / 4, y + h - (i % 2 ? 0 : 9)); g.closePath(); g.fill(); g.stroke();
      g.lineCap = 'round'; for (i = 0; i < 4; i++) { g.strokeStyle = i % 2 ? 'rgba(255,255,255,.9)' : 'rgba(47,110,168,.4)'; g.lineWidth = i % 2 ? 2 : 1.2; g.beginPath(); for (var q = 6; q < h - 12; q += 12) g[q === 6 ? 'moveTo' : 'lineTo'](x + 5 + i * 4.8 + Math.sin(q * .05 + i) * 1.3, y + q); g.stroke(); }
    }
    function odkriven(ef, p) { return !!(ef.c6 && ef.c6.vidim[p.i]); }
    function zvPolica(N) { if (N.zvSkr) return N.zvSkr; N.zvSkr = N.zvezde.map(function (z) { var r = null; N.povrsi.forEach(function (p) { if (p.skr && z.x > p.x0 && z.x < p.x1 && z.y < p.y && z.y > p.y - 34) r = p; }); return r; }); return N.zvSkr; }
    function zvVidi(N, ef, j) { var p = zvPolica(N)[j]; return !p || odkriven(ef, p); } // звездица на скривеној полици се до открића види само у огледалу
    function svoja(g, N, s, ef, polica, y0, y1, t) { // дечја страна: варке, откривене полице са сјајем, а кад дете дуго не напредује, скривене мало зацакле
      N.varke.forEach(function (v, j) { if (v.y < y0 || v.y > y1 || ef.c6.pukla[j]) return; polica(g, { x0: v.x0, x1: v.x1, y: v.y, vrsta: N.opis.polica }); });
      N.povrsi.forEach(function (p) { if (!p.skr || p.y < y0 || p.y > y1) return; var cx = (p.x0 + p.x1) / 2, w = p.x1 - p.x0;
        if (odkriven(ef, p)) { sjaj(g, cx, p.y + 4, w * .55 + 8, '120,210,255', 1.2); polica(g, p); g.strokeStyle = '#1f8fd0'; g.lineWidth = 1.6; g.lineCap = 'round'; crta(g, p.x0 + 3, p.y + 13, p.x1 - 3, p.y + 13); }
        else if (ef.zast > 20 && p.y < s.y + 8 && p.y > s.y - 80) { for (var i = 0; i < 5; i++) { var a = Math.sin(t * 3 + i * 1.7); if (a > 0) { g.globalAlpha = a; g.fillStyle = '#fff'; g.strokeStyle = '#2f86c9'; g.lineWidth = .8; A.zvezda(g, p.x0 + (i + .5) * w / 5, p.y + 2 + Math.sin(i * 3) * 3, 4.4, t); g.fill(); g.stroke(); g.globalAlpha = 1; } } } });
    }
    // Почетак сам покаже правило, без читања: грудва снега падне на скривену полицу и остане „у ваздуху” (у огледалу лежи на полици), а кроз варку пропадне. Тако до првог открића.
    function grudva(g, N, s, ef, t, uOgledalu) {
      var A0 = null, X0 = N.varke[0], i, tlo = N.pocetak.y; N.povrsi.forEach(function (p) { if (p.skr && (!A0 || p.y > A0.y)) A0 = p; }); if (!A0 || !X0) return;
      var naA = !odkriven(ef, A0), naX = !ef.c6.pukla[0]; if (!naA) return; // чим дете стане на прву скривену полицу, показивање је готово
      var C = 3.2, k = Math.floor(t / C), u = t % C, naPol = !naX || k % 2 === 0, p = naPol ? A0 : X0, cx = (p.x0 + p.x1) / 2, vrh = p.y - 92, dno = naPol ? p.y - 6 : tlo - 6, pad = Math.sqrt((dno - vrh) / 330), y = u < pad ? vrh + 330 * u * u : dno, a = u > C - .4 ? (C - u) / .4 : Math.min(1, u / .15), od = u - pad;
      g.globalAlpha = a; g.fillStyle = '#fff'; g.strokeStyle = '#2f6ea8'; g.lineWidth = 1.5; krug(g, cx, y, 6.4); g.fill(); g.stroke(); g.fillStyle = 'rgba(120,180,225,.55)'; el(g, cx + 1.6, y + 2.4, 3.4, 2, -.4); g.fill();
      if (od > 0 && od < .5) { g.globalAlpha = 1 - od * 2; g.fillStyle = '#fff'; g.strokeStyle = '#2f86c9'; g.lineWidth = .8; for (i = 0; i < 6; i++) { krug(g, cx + (i - 2.5) * (3 + od * 22), y + 4 - Math.abs(Math.sin(od * 6.3)) * (5 + i % 3 * 3), 1.9); g.fill(); g.stroke(); } }
      if (naPol && od > 0 && !uOgledalu) { g.globalAlpha = Math.min(1, od * 3) * a * .9; g.strokeStyle = '#1f8fd0'; g.lineWidth = 2; g.lineCap = 'round'; g.setLineDash([1, 6]); // траг полице која се овде не види, и линија до истог места у огледалу
        crta(g, p.x0 + 2, p.y + 1, p.x1 - 2, p.y + 1); var Q = N.stene[0], os = (Q.x0 + Q.x1) / 2, d = cx < os ? 1 : -1, do_ = 2 * os - cx - d * 12, kr = cx + d * 12; do_ = kr + (do_ - kr) * Math.min(1, od * 1.8); g.lineDashOffset = 0; g.strokeStyle = 'rgba(31,143,208,.75)'; crta(g, kr, y, do_, y); g.setLineDash([]); }
      g.globalAlpha = 1;
    }
    function ogledalo(g, N, s, ef, t, O) { // O: polica, zvezdica, prijatelj, lik. Свако поље леда показује оно што је стварно на супротној страни
      N.stene.forEach(function (Q, j) { if (Q.y1 < O.y0 || Q.y0 > O.y1) return; var os = (Q.x0 + Q.x1) / 2, desno = strana(N, Q), x0 = desno ? Q.x1 : 0, x1 = desno ? N.W : Q.x0, y = Q.y0, h = Q.y1 - y, i;
        g.save(); g.beginPath(); g.rect(x0, y, x1 - x0, h); g.clip();
        var gr = g.createLinearGradient(x0, 0, x1, 0); gr.addColorStop(0, 'rgba(126,196,236,.78)'); gr.addColorStop(.5, 'rgba(176,222,246,.78)'); gr.addColorStop(1, 'rgba(126,196,236,.78)'); g.fillStyle = gr; g.fillRect(x0, y, x1 - x0, h);
        g.fillStyle = 'rgba(255,255,255,.2)'; for (i = Math.floor((O.y0 - 200) / 150); i * 150 < O.y1; i++) { var yy = i * 150; g.beginPath(); g.moveTo(x0, yy + 120); g.lineTo(x1, yy); g.lineTo(x1, yy + 26); g.lineTo(x0, yy + 146); g.closePath(); g.fill(); g.beginPath(); g.moveTo(x0, yy + 156); g.lineTo(x1, yy + 36); g.lineTo(x1, yy + 43); g.lineTo(x0, yy + 163); g.closePath(); g.fill(); }
        g.save(); g.translate(2 * os, 0); g.scale(-1, 1); g.globalAlpha = 1;
        N.povrsi.forEach(function (p) { if (p.kad === 0 && p.y > O.y0 && p.y < O.y1) O.polica(g, p); });
        N.kopriva.forEach(function (K) { if (K.y > O.y0 && K.y < O.y1) trnje(g, K.x0 + 1, K.x1 - 1, K.y - 13, K.y, true, t); });
        N.zvezde.forEach(function (z, j) { if (!(s.zvezde >> j & 1) && z.y > O.y0 && z.y < O.y1) O.zvezdica(g, z, t); });
        if (N.cilj.y > O.y0) O.prijatelj(g); if (j === 0) grudva(g, N, s, ef, t, true); O.lik(g); g.restore();
        g.fillStyle = 'rgba(190,232,255,.16)'; g.fillRect(x0, y, x1 - x0, h); g.restore();
        g.strokeStyle = '#1f5c94'; g.lineWidth = 1.6; g.strokeRect(x0 + (desno ? 0 : 1), y, x1 - x0 - 1, h); g.strokeStyle = 'rgba(255,255,255,.95)'; g.lineWidth = 1.4; g.strokeRect(x0 + (desno ? 1.6 : 2.8), y + 1.8, x1 - x0 - 4.4, h - 3.6); });
      grudva(g, N, s, ef, t, false);
    }
    function strana(N, Q) { // огледало је на оној страни на којој нема правих полица
      if (Q.desno !== undefined) return Q.desno; var l = 0, d = 0; N.povrsi.forEach(function (p) { if (p.y > Q.y0 + 2 && p.y < Q.y1 - 2) { if ((p.x0 + p.x1) / 2 < Q.x0) l++; else d++; } }); return (Q.desno = l > d);
    }

    // ---------- пријатељи ----------
    function oci(g, x, y, r, d) { g.fillStyle = '#2a1a16'; krug(g, x - d, y, r); g.fill(); krug(g, x + d, y, r); g.fill(); g.fillStyle = '#fff'; krug(g, x - d + r * .3, y - r * .3, r * .35); g.fill(); krug(g, x + d + r * .3, y - r * .3, r * .35); g.fill(); }
    function osmeh(g, x, y, r) { g.strokeStyle = '#2a1a16'; g.lineWidth = 1; g.beginPath(); g.arc(x, y, r, .25, PI - .25); g.stroke(); }
    function prijatelj(g, ko, x, y, t) {
      var q = Math.sin(t * 2.4), i; g.lineJoin = g.lineCap = 'round'; g.strokeStyle = LIN; g.lineWidth = 1.3;
      if (ko === 'jelka') { g.fillStyle = '#8a5a30'; zao(g, x - 4, y - 8, 8, 8, 1); g.fill(); g.stroke(); g.save(); g.translate(x, y - 6); g.rotate(q * .03);
        [[19, 0, -19], [15, -13, -30], [10.5, -25, -42]].forEach(function (r) { g.fillStyle = '#2f8a55'; g.strokeStyle = LIN; g.lineWidth = 1.3; g.beginPath(); g.moveTo(0, r[2]); g.quadraticCurveTo(r[0] * .4, r[1] - 6, r[0], r[1]); g.quadraticCurveTo(r[0] * .5, r[1] + 4, 0, r[1] + 1); g.quadraticCurveTo(-r[0] * .5, r[1] + 4, -r[0], r[1]); g.quadraticCurveTo(-r[0] * .4, r[1] - 6, 0, r[2]); g.closePath(); g.fill(); g.stroke();
          g.fillStyle = '#fff'; [-1, 1].forEach(function (k) { el(g, k * r[0] * .76, r[1] - 1.6, r[0] * .26, 2, k * .3); g.fill(); }); });
        g.fillStyle = '#fff'; el(g, 0, -40, 3, 2.4); g.fill(); oci(g, 0, -13, 1.7, 4); osmeh(g, 0, -9.6, 3); g.fillStyle = 'rgba(255,140,150,.7)'; krug(g, -7.4, -9.4, 1.8); g.fill(); krug(g, 7.4, -9.4, 1.8); g.fill(); g.restore();
      } else if (ko === 'pingvin') { g.save(); g.translate(x, y); g.rotate(q * .07); g.fillStyle = '#ff9a2e'; [-5, 5].forEach(function (d) { el(g, d, -1.6, 4.6, 2.2); g.fill(); g.stroke(); }); g.fillStyle = '#2f3550'; [-1, 1].forEach(function (k) { g.beginPath(); g.moveTo(k * 9, -27); g.quadraticCurveTo(k * (18 + q * 2), -18, k * (14 + q * 2), -9); g.quadraticCurveTo(k * 11, -12, k * 9, -14); g.closePath(); g.fill(); g.stroke(); });
        el(g, 0, -19, 12, 17.5); g.fill(); g.stroke(); g.fillStyle = '#fff'; el(g, 0, -14.5, 8.4, 12); g.fill(); [-1, 1].forEach(function (k) { el(g, k * 3.6, -27, 4.4, 5); g.fill(); }); oci(g, 0, -27.4, 1.5, 3.4); g.fillStyle = '#ff9a2e'; g.beginPath(); g.moveTo(-3, -24.6); g.lineTo(3, -24.6); g.lineTo(0, -20.6); g.closePath(); g.fill(); g.stroke(); g.restore();
      } else if (ko === 'guska') { var h = q * 1.2; g.strokeStyle = '#d9731e'; g.lineWidth = 2; crta(g, x - 5, y - 8, x - 5, y - .6); crta(g, x - 5, y - .6, x - 1, y - .6); crta(g, x + 3, y - 8, x + 3, y - .6); crta(g, x + 3, y - .6, x + 7, y - .6); g.strokeStyle = LIN; g.lineWidth = 1.3; g.fillStyle = '#fff'; g.beginPath(); g.moveTo(x - 20, y - 20); g.quadraticCurveTo(x - 18, y - 6, x - 2, y - 6); g.quadraticCurveTo(x + 11, y - 7, x + 11, y - 18); g.quadraticCurveTo(x + 8, y - 28, x + 11, y - 34 + h); g.quadraticCurveTo(x + 14, y - 43 + h, x + 6, y - 43 + h); g.quadraticCurveTo(x - 1, y - 42 + h, x + 1, y - 32); g.quadraticCurveTo(x + 2, y - 23, x - 5, y - 21); g.quadraticCurveTo(x - 12, y - 19, x - 20, y - 20); g.closePath(); g.fill(); g.stroke();
        g.strokeStyle = '#9fb2cc'; g.beginPath(); g.moveTo(x - 13, y - 16); g.quadraticCurveTo(x - 5, y - 8, x + 4, y - 15); g.stroke(); g.fillStyle = '#ff9a2e'; g.strokeStyle = LIN; g.lineWidth = 1.1; g.beginPath(); g.moveTo(x + 11, y - 41 + h); g.lineTo(x + 20, y - 37 + h); g.lineTo(x + 11, y - 35 + h); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#2a1a16'; krug(g, x + 7.4, y - 38.6 + h, 1.5); g.fill();
      } else if (ko === 'senica') { g.strokeStyle = LIN; g.lineWidth = 1.3; crta(g, x - 3, y - 6, x - 3, y); crta(g, x + 3, y - 6, x + 3, y); g.fillStyle = '#5b86b8'; g.beginPath(); g.moveTo(x - 9, y - 14); g.lineTo(x - 22, y - 17 + q); g.lineTo(x - 21, y - 11 + q); g.lineTo(x - 8, y - 8); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#ffd84a'; el(g, x, y - 14, 11.5, 10); g.fill(); g.stroke(); g.fillStyle = '#7da05a'; g.beginPath(); g.moveTo(x - 10, y - 18); g.quadraticCurveTo(x - 2, y - 25, x + 3, y - 14); g.quadraticCurveTo(x - 6, y - 7, x - 13, y - 11); g.closePath(); g.fill(); g.stroke();
        g.fillStyle = '#26222e'; krug(g, x + 5, y - 27, 8); g.fill(); g.stroke(); g.fillStyle = '#fff'; el(g, x + 6.4, y - 24.6, 4.6, 3.4); g.fill(); g.fillStyle = '#26222e'; g.beginPath(); g.moveTo(x + 6, y - 20); g.lineTo(x + 10, y - 19); g.lineTo(x + 8, y - 8); g.lineTo(x + 5.4, y - 8); g.closePath(); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = .8; krug(g, x + 8, y - 29, 1.7); g.fillStyle = '#26222e'; g.fill(); g.stroke(); g.fillStyle = '#fff'; krug(g, x + 8.5, y - 29.5, .6); g.fill(); g.fillStyle = '#5a5560'; g.strokeStyle = LIN; g.beginPath(); g.moveTo(x + 12.4, y - 28); g.lineTo(x + 17.6, y - 25.6); g.lineTo(x + 12.4, y - 24); g.closePath(); g.fill(); g.stroke();
      } else return false;
      return true;
    }
    return { kamen: kamen, putokazi: putokazi, trnje: trnje, tanak: tanak, voda: voda, korpe: korpe, vodopad: vodopad, svoja: svoja, ogledalo: ogledalo, odkriven: odkriven, zvVidi: zvVidi, prijatelj: prijatelj };
  };
})(typeof window !== 'undefined' ? window : this);

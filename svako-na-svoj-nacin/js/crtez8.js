// „Свако на свој начин”, Четврти успон, нивои 45–48: цртежи за дугу по којој се хода, Пуфницу са плочама и поклопцима, лепљиви траг и свет без ивице.
// Дуга на слици стоји тачно тамо где је и правило (S.dugaY): горња, црвена ивица је за Ружицу, доња, љубичаста за Љубицу.
(function (root) {
  'use strict';
  var DUGA = ['#e5364c', '#ff9a2e', '#ffd23e', '#62b64a', '#3fa9dd', '#4a5fd0', '#9a6cff'], BOJE = ['#4a8fe0', '#e5364c', '#9a6cff', '#ff9a2e', '#2fa77a', '#d8579f'];
  root.Crtez8 = function (A) {
    var T = A.T, PI = Math.PI, LIN = A.LIN, krug = A.krug2, el = A.elipsa, zao = A.zaobljen, crta = A.crta, slucaj = A.slucaj, sjaj = A.sjaj, S = root.Svet;
    function oko(g, x, y, r) { g.fillStyle = '#2a1a16'; krug(g, x, y, r); g.fill(); g.fillStyle = '#fff'; krug(g, x + r * .3, y - r * .35, r * .38); g.fill(); }

    // ---------- 45: сунце на једној страни, киша на другој ----------
    function nebo45(g, N, s, ef, kam, t) { // у координатама екрана. ef.c8.str иде полако од -1 (сунце лево) до 1
      var c = ef.c8; if (c.str === undefined) c.str = s.ss; c.str += (s.ss - c.str) * .07; var k = c.str, w = kam.w, h = kam.h, i, L = -kam.x, D = L + N.W; // L и D: ивице стазе на екрану
      var sx = (L + D) / 2 + k * (N.W / 2 - 34), kx = (L + D) / 2 - k * (N.W / 2 - 60), sy = h * .3;
      sjaj(g, sx, sy, 74, '255,232,150', 1.6); g.strokeStyle = '#ffcf3d'; g.lineWidth = 3; g.lineCap = 'round'; for (i = 0; i < 12; i++) { var u = i * PI / 6 + t * .15; crta(g, sx + Math.cos(u) * 28, sy + Math.sin(u) * 28, sx + Math.cos(u) * 37, sy + Math.sin(u) * 37); } g.fillStyle = '#ffdc5a'; g.strokeStyle = '#e59a1e'; g.lineWidth = 1.6; krug(g, sx, sy, 23); g.fill(); g.stroke();
      var gr = g.createLinearGradient(kx - 110, 0, kx + 110, 0); gr.addColorStop(0, 'rgba(88,108,150,0)'); gr.addColorStop(.5, 'rgba(88,108,150,.34)'); gr.addColorStop(1, 'rgba(88,108,150,0)'); g.fillStyle = gr; g.fillRect(kx - 110, 0, 220, h);
      g.strokeStyle = 'rgba(70,110,180,.6)'; g.lineWidth = 1.5; for (i = 0; i < 46; i++) { var x = kx - 74 + slucaj(i) * 148, y = (slucaj(i + 60) * h + t * (190 + slucaj(i + 9) * 70)) % h; crta(g, x, y, x - 2, y + 9); }
      g.fillStyle = '#7f8fae'; g.strokeStyle = 'rgba(60,70,100,.6)'; g.lineWidth = 1.2; [[-40, 14, 28, 15], [38, 16, 30, 15], [0, 6, 44, 22]].forEach(function (z) { el(g, kx + z[0], h * .1 + z[1], z[2], z[3]); g.fill(); });
    }
    function duge(g, N, s, y0, y1, t) {
      var dr = S.DUGA_DRZI[N.tez], k = Math.max(0, Math.min(1, s.dz / dr)), n = 7, i, x; if (s.smer !== s.ss) k = 1;
      N.duge.forEach(function (D) { if (D.y < y0 || D.y - D.vis > y1) return; g.lineCap = 'butt'; g.lineJoin = 'round';
        function luk(f) { // f: 0 црвена ивица, 1 љубичаста
          var e = S.DUGA_E * T * f, a = D.x0 + e, b = D.x1 - e; g.beginPath(); for (var q = 0; q <= 36; q++) { var u = q / 36; x = a + (b - a) * u; var y = D.y - 4 * u * (1 - u) * (D.vis - e); g[q ? 'lineTo' : 'moveTo'](x, y); } }
        if (k > 0) { g.globalAlpha = .18 + .77 * k; g.lineWidth = 5.4; for (i = 0; i < n; i++) { g.strokeStyle = DUGA[i]; luk((i + .45) / n * 1.06); g.stroke(); } g.globalAlpha = k; g.lineWidth = 1.6; g.strokeStyle = '#8f1f30'; luk(0); g.stroke(); g.strokeStyle = '#5a35a8'; luk(1.06); g.stroke();
          g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 1.2; luk(.06); g.stroke(); g.globalAlpha = 1; }
        if (k < .99) { g.globalAlpha = .75; g.strokeStyle = '#fff'; g.lineWidth = 1.6; g.setLineDash([3, 7]); luk(0); g.stroke(); luk(1); g.stroke(); g.setLineDash([]); g.globalAlpha = 1; } });
    }
    function bodlja(g, N, R, t) { // чичак: онај што смета Ружици виси о лози, онај што смета Љубици стоји на стабљици
      var cx = (R.x0 + R.x1) / 2, cy = (R.y0 + R.y1) / 2, rx = (R.x1 - R.x0) / 2, ry = (R.y1 - R.y0) / 2, i, D = null, gore; N.duge.forEach(function (d) { if (cx > d.x0 && cx < d.x1 && Math.abs(d.y - d.vis * .6 - cy) < (D ? Math.abs(D.y - D.vis * .6 - cy) : 1e9)) D = d; });
      gore = !D || cy < S.dugaY(D, 'ruzica', cx); g.lineCap = g.lineJoin = 'round'; g.save(); g.translate(cx, cy);
      var d = gore ? -1 : 1; [[4, LIN], [2.2, '#5f9a4a']].forEach(function (b) { g.strokeStyle = b[1]; g.lineWidth = b[0]; g.beginPath(); g.moveTo(0, d * ry); g.quadraticCurveTo(5 * d, d * (ry + 9), 0, d * (ry + 19)); g.stroke(); }); g.fillStyle = '#7cc05a'; g.strokeStyle = LIN; g.lineWidth = 1; el(g, 5, d * (ry + 10), 4.6, 2.2, -.5 * d); g.fill(); g.stroke();
      g.fillStyle = '#ffd9de'; g.strokeStyle = '#2c1620'; g.lineWidth = 1.1; for (i = 0; i < 12; i++) { var u = i * PI / 6; g.save(); g.rotate(0); var ex = Math.cos(u) * (rx + 1), ey = Math.sin(u) * ry, nx = -Math.sin(u) * 2.6, ny = Math.cos(u) * 2.6; g.beginPath(); g.moveTo(ex * .55 + nx, ey * .55 + ny); g.lineTo(ex, ey); g.lineTo(ex * .55 - nx, ey * .55 - ny); g.closePath(); g.fill(); g.stroke(); g.restore(); }
      g.fillStyle = '#a03a5c'; el(g, 0, 0, rx * .62, ry * .66); g.fill(); g.stroke(); g.fillStyle = 'rgba(255,255,255,.4)'; el(g, -1.6, -ry * .25, 1.4, 2.4); g.fill(); g.restore();
    }

    function osvrt(g, N, s, t) { // дуга бледи јер дете гледа у сунце: облачић и стрелица зову поглед ка киши
      var p = s.pov >= 0 ? N.povrsi[s.pov] : null; if (!s.tlo || !p || p.dg === undefined || s.smer !== s.ss || s.dz > S.DUGA_DRZI[N.tez] * .8) return; var d = -s.ss, x = s.x + d * (20 + Math.sin(t * 9) * 3), y = s.y - 46;
      g.lineJoin = g.lineCap = 'round'; g.strokeStyle = LIN; g.lineWidth = 1.2; g.fillStyle = '#7f8fae'; [[-5, 1, 4.6], [5, 1, 4.6], [0, -2, 6]].forEach(function (z) { krug(g, x + z[0], y + z[1], z[2]); g.stroke(); g.fill(); }); g.strokeStyle = '#3f7fd0'; g.lineWidth = 1.8; [-5, 0, 5].forEach(function (k) { crta(g, x + k, y + 7, x + k - 1, y + 11); });
      g.fillStyle = '#ffd23e'; g.strokeStyle = LIN; g.lineWidth = 1.2; g.beginPath(); g.moveTo(x + d * 21, y); g.lineTo(x + d * 13, y - 6); g.lineTo(x + d * 13, y + 6); g.closePath(); g.fill(); g.stroke();
    }

    // ---------- 46: плоче, поклопци, лифт, гране, Пуфница ----------
    function bojaPlo(N, plo) { for (var i = 0; i < N.papuce.length; i++) if (N.papuce[i].tag === plo) return BOJE[i % BOJE.length]; return '#888'; }
    function sapa(g, x, y, r) { krug(g, x, y + r * .25, r * .55); g.fill(); [[-.72, -.2], [-.26, -.72], [.26, -.72], [.72, -.2]].forEach(function (z) { krug(g, x + z[0] * r, y + z[1] * r, r * .25); g.fill(); }); }
    function trag(g, N, s, y0, y1, t) { // тачкаст траг од плоче до онога што плоча отвара, у истој боји
      function veza(F, x, y, rad) { var b = bojaPlo(N, F.tag), fx = (F.x0 + F.x1) / 2, sr = Math.max(9, Math.min(N.W - 9, fx)); if (F.y < y0 - 200 || y > y1 + 200) return; g.strokeStyle = b; g.lineWidth = rad ? 3 : 2.2; g.globalAlpha = rad ? .95 : .5; g.lineCap = 'round'; g.setLineDash([1, 7]); g.lineDashOffset = rad ? -t * 26 : 0; g.beginPath(); g.moveTo(sr, F.y - 4); g.lineTo(sr, F.y - 30); g.quadraticCurveTo(sr, F.y - 46, sr + (x > sr ? 16 : -16), F.y - 46); g.lineTo(x, F.y - 46); g.lineTo(x, y); g.stroke(); g.setLineDash([]); g.lineDashOffset = 0; g.globalAlpha = 1; }
      N.papuce.forEach(function (F) { var rad = S.pritisnuta(N, s, F.tag); N.poklopci.forEach(function (K) { if (K.plo === F.tag) veza(F, (K.x0 + K.x1) / 2, K.y1 + 4, rad); }); N.liftovi.forEach(function (Q, j) { if (Q.plo === F.tag) veza(F, (N.povrsi[Q.pov].x0 + N.povrsi[Q.pov].x1) / 2, s.lf[j] + 10, rad); }); });
    }
    function papuce(g, N, s, y0, y1, t) {
      N.papuce.forEach(function (F) { if (F.y < y0 || F.y > y1) return; var dole = S.pritisnuta(N, s, F.tag), b = bojaPlo(N, F.tag), h = dole ? 2.6 : 6; if (dole) sjaj(g, (F.x0 + F.x1) / 2, F.y - 4, 26, '255,255,255', .7);
        g.fillStyle = '#6a6474'; g.strokeStyle = LIN; g.lineWidth = 1.2; zao(g, F.x0 - 1, F.y - 2.4, F.x1 - F.x0 + 2, 4, 1.6); g.fill(); g.stroke(); g.fillStyle = b; zao(g, F.x0 + 1.6, F.y - h - .6, F.x1 - F.x0 - 3.2, h, 2); g.fill(); g.stroke();
        if (N.dvoje) return; // 53, 54: плочу држи дете, па нема шапе
        g.fillStyle = '#fff'; g.strokeStyle = LIN; var zx = (F.x0 + F.x1) / 2, zy = F.y + 13; g.lineWidth = 1.2; krug(g, zx, zy, 7.6); g.fill(); g.stroke(); g.fillStyle = b; sapa(g, zx, zy + .6, 5); });
    }
    function poklopci(g, N, s, y0, y1, t) {
      N.poklopci.forEach(function (K, j) { if (K.y1 < y0 || K.y0 > y1) return; var otv = s.kt[j] > 0, b = bojaPlo(N, K.plo), w = (K.x1 - K.x0) / 2, h = K.y1 - K.y0; g.lineJoin = 'round';
        [[K.x0, 1], [K.x1, -1]].forEach(function (z) { g.save(); g.translate(z[0], K.y0 + 1); g.scale(z[1], 1); g.rotate(otv ? 1.36 : 0); g.fillStyle = '#c98a4a'; g.strokeStyle = LIN; g.lineWidth = 1.4; zao(g, .6, 0, w - .8, h + 1, 1.6); g.fill(); g.stroke(); g.strokeStyle = 'rgba(90,50,24,.55)'; g.lineWidth = 1; for (var x = 12; x < w - 2; x += 12) crta(g, x, 1, x, h); g.fillStyle = b; g.strokeStyle = LIN; zao(g, w - 13, 1.4, 10, h - 1.6, 1.4); g.fill(); g.stroke(); g.fillStyle = '#5a5560'; krug(g, 1.6, h / 2, 2.6); g.fill(); g.stroke(); g.restore(); });
        if (otv && s.kt[j] < 30) { g.globalAlpha = .5 + .5 * Math.sin(t * 24); g.strokeStyle = b; g.lineWidth = 2; g.setLineDash([4, 4]); crta(g, K.x0, K.y0 + 2, K.x1, K.y0 + 2); g.setLineDash([]); g.globalAlpha = 1; } });
    }
    function liftovi(g, N, s, y0, y1, t) {
      N.liftovi.forEach(function (Q, j) { var p = N.povrsi[Q.pov], y = s.lf[j], x0 = p.x0, x1 = p.x1, cx = (x0 + x1) / 2, gor = Math.min(Q.y0, Q.y1) - 74, b = bojaPlo(N, Q.plo); if (Q.y1 < y0 && Q.y0 < y0 || gor > y1) return; g.lineCap = 'round';
        g.strokeStyle = LIN; g.lineWidth = 1.6; [x0 + 3, x1 - 3].forEach(function (x) { crta(g, x, gor, x, y + 2); }); g.fillStyle = '#7a5038'; g.lineWidth = 1.2; zao(g, x0 - 3, gor - 6, x1 - x0 + 6, 6, 2); g.fill(); g.stroke(); [x0 + 3, x1 - 3].forEach(function (x) { g.fillStyle = '#b9b2c0'; krug(g, x, gor, 4); g.fill(); g.stroke(); crta(g, x, gor, x + Math.cos(y * .2) * 3, gor + Math.sin(y * .2) * 3); });
        g.fillStyle = '#c98a4a'; g.lineWidth = 1.4; zao(g, x0, y, x1 - x0, 8, 2); g.fill(); g.stroke(); g.fillStyle = b; zao(g, cx - 9, y + 2, 18, 4, 1.4); g.fill(); g.stroke(); });
    }
    function grana(g, p) { // грана: танка, деца могу на њу, Пуфница не
      var w = p.x1 - p.x0, lev = p.x0 < 4, x, i; g.lineCap = g.lineJoin = 'round'; [[8, LIN], [5.4, '#8a5a38']].forEach(function (b) { g.strokeStyle = b[1]; g.lineWidth = b[0]; g.beginPath(); g.moveTo(p.x0 + (lev ? -3 : 4), p.y + (lev ? 7 : 4)); g.quadraticCurveTo(p.x0 + w / 2, p.y + 3, p.x1 - (lev ? 4 : -3), p.y + (lev ? 4 : 7)); g.stroke(); });
      g.strokeStyle = LIN; g.lineWidth = 1; for (i = 0; i < w / 15; i++) { x = p.x0 + 6 + i * 15 + slucaj(i + p.x0) * 5; var d = i % 2 ? 1 : -1; g.fillStyle = i % 3 ? '#74bd52' : '#94d36c'; el(g, x + 3, p.y + (d > 0 ? 11.6 : 1), 6, 3, d * .5); g.fill(); g.stroke(); }
      g.strokeStyle = '#c89a68'; g.lineWidth = 1.2; crta(g, p.x0 + 6, p.y + 2.2, p.x1 - 8, p.y + 2.2);
    }
    function pufnica(g, N, s, ef, t) { // бела куца: кад види Златка, уши горе и трчи; кад не види, седи и репом обавије шапе
      var x = s.wx, y = s.wy, trci = Math.abs(s.wv) > .3, zrak = s.wl > 0, vidi = s.wr > 0, c = ef.c8; if (trci) c.sm = s.wv < 0 ? -1 : 1; else if (zrak) c.sm = s.wd < s.wa ? -1 : 1; else if (vidi) c.sm = s.x < s.wx ? -1 : 1; var k = c.sm || 1, q = Math.sin(t * 22), i;
      g.save(); g.translate(x, y); g.scale(-k, 1); g.lineJoin = g.lineCap = 'round'; g.fillStyle = '#fff'; g.strokeStyle = '#6d7a94'; g.lineWidth = 1.2; // црта се лицем на леву страну
      if (zrak || trci || vidi) { el(g, 12, -15, 3.2, 6.4, .8 + Math.sin(t * 16) * .35); g.fill(); g.stroke();
        var nog = zrak ? [[-10, -4], [-6, -4], [8, -4], [11, -5]] : trci ? [[-7 + q * 4, -2.4], [-3 - q * 4, -2.4], [5 + q * 4, -2.4], [9 - q * 4, -2.4]] : [[-7, -2.4], [-3, -2.4], [5, -2.4], [9, -2.4]]; nog.forEach(function (z) { el(g, z[0], z[1], 2.7, 3.2); g.fill(); g.stroke(); });
        [[8, -10, 6.2], [2, -12, 6.6], [-4, -11, 6.4]].forEach(function (z) { krug(g, z[0], z[1], z[2]); g.stroke(); g.fill(); }); krug(g, 2, -10.6, 7); g.fill(); g.translate(-9, zrak ? -21 : -19 + (trci ? q * .8 : 0)); }
      else { el(g, 3, -8.6, 10.4, 8.8); g.fill(); g.stroke(); el(g, 0, -14, 7.4, 8); g.stroke(); g.fill(); el(g, 2, -9, 8.6, 7.4); g.fill(); el(g, -4, -2.6, 3.4, 2.7); g.fill(); g.stroke(); el(g, 1.6, -2.6, 3.4, 2.7); g.fill(); g.stroke(); el(g, 5, -2.9, 8.8, 3.1, -.12); g.fill(); g.stroke(); g.translate(-3, -22); }
      // глава са ушима и црвеном машном
      [[-6, 1], [6.4, -1]].forEach(function (z) { g.fillStyle = '#fff'; if (vidi) { g.beginPath(); g.moveTo(z[0] - 3.4, -3); g.quadraticCurveTo(z[0] - 2.4 * z[1], -15, z[0] + 2.6, -13); g.quadraticCurveTo(z[0] + 5, -8, z[0] + 3, -3); g.closePath(); } else el(g, z[0] * 1.12, -.6, 3.2, 5.8, z[1] * .35); g.fill(); g.stroke(); });
      g.fillStyle = '#fff'; krug(g, 0, 0, 7.8); g.fill(); g.stroke(); krug(g, 0, -5, 4); g.fill(); g.fillStyle = '#2a1a16'; if (vidi || Math.floor(t * 2) % 7) { krug(g, -4.4, -.8, 1.3); g.fill(); krug(g, 1.6, -.8, 1.3); g.fill(); } else { g.strokeStyle = '#2a1a16'; crta(g, -5.6, -.6, -3.2, -.6); crta(g, .4, -.6, 2.8, -.6); } el(g, -2, 2, 1.8, 1.4); g.fill(); if (vidi) { g.fillStyle = '#ff7f92'; g.strokeStyle = LIN; g.lineWidth = .8; el(g, -2, 5, 1.6, 2.2); g.fill(); g.stroke(); }
      g.fillStyle = '#e5364c'; g.strokeStyle = LIN; g.lineWidth = 1; [-1, 1].forEach(function (d) { g.beginPath(); g.moveTo(4, 7); g.lineTo(4 + d * 5, 4.4); g.lineTo(4 + d * 5, 9.6); g.closePath(); g.fill(); g.stroke(); }); krug(g, 4, 7, 1.6); g.fill(); g.stroke(); g.restore();
      if (vidi && s.wr < 34) { g.fillStyle = '#ffd23e'; g.strokeStyle = LIN; g.lineWidth = 1; zao(g, x - 1.8, y - 46, 3.6, 9, 1.6); g.fill(); g.stroke(); krug(g, x, y - 33.6, 2); g.fill(); g.stroke(); }
      if (s.fali > 0) { g.globalAlpha = .5 + .5 * Math.sin(t * 13); g.strokeStyle = '#e5364c'; g.lineWidth = 2.4; krug(g, x, y - 14, 21); g.stroke(); g.globalAlpha = 1; }
    }

    // ---------- 47: кухиња ноћу и пекмез ----------
    function kuhinja(g, N, kam, t) { // плочице, прозор са месецом, полице са теглама; креће се спорије од стазе
      var w = kam.w, h = kam.h, i, j, x, y, gr = g.createLinearGradient(0, 0, 0, h), k = kam.y * .5; gr.addColorStop(0, '#39376b'); gr.addColorStop(1, '#5a4a7d'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
      g.strokeStyle = 'rgba(255,255,255,.07)'; g.lineWidth = 1.2; for (y = -(k % 30); y < h; y += 30) crta(g, 0, y, w, y); for (x = -(kam.x % 30 + 30) % 30; x < w; x += 30) crta(g, x, 0, x, h);
      for (i = -1; i < 9; i++) { var by = i * 330 - k * 1 + 60; if (by > h + 20 || by < -170) continue; var lx = w / 2 + (i % 2 ? 48 : -118);
        g.fillStyle = '#1d2450'; g.strokeStyle = '#8a76a8'; g.lineWidth = 5; zao(g, lx, by, 74, 88, 5); g.fill(); g.stroke(); sjaj(g, lx + 50, by + 26, 22, '250,240,190', .9); g.fillStyle = '#f6efc4'; krug(g, lx + 50, by + 26, 9); g.fill(); g.fillStyle = '#fff'; for (j = 0; j < 5; j++) { krug(g, lx + 10 + slucaj(j + i * 9) * 54, by + 12 + slucaj(j * 3 + i) * 62, 1); g.fill(); } g.lineWidth = 3; crta(g, lx + 37, by, lx + 37, by + 88); crta(g, lx, by + 44, lx + 74, by + 44);
        var px = w / 2 + (i % 2 ? -140 : 40), py = by + 210; g.globalAlpha = .5; g.fillStyle = '#4a3a63'; zao(g, px, py, 96, 7, 2); g.fill(); for (j = 0; j < 4; j++) { g.fillStyle = ['#7a5a9a', '#8a5a78', '#5a6a9a', '#7a6a86'][j]; zao(g, px + 7 + j * 22, py - 22, 15, 22, 3); g.fill(); g.fillStyle = 'rgba(255,255,255,.14)'; zao(g, px + 6 + j * 22, py - 26, 17, 5, 2); g.fill(); } g.globalAlpha = 1; }
    }
    function pekmez(g, N, s, y0, y1, t) {
      N.pekmez.forEach(function (P, i) { if (P.y1 < y0 || P.y0 > y1) return; var se = s.pe[i], v = se !== 0, m = se > 0 && se < 180 ? .45 + .55 * Math.abs(Math.sin(t * 7)) : 1, x, y, n, j; g.lineJoin = 'round';
        if (!v) { g.globalAlpha = .16; g.fillStyle = '#c9a8ff'; if (P.zid) for (y = P.y0 + 12; y < P.y1 - 4; y += 26) { krug(g, P.x + P.zid * 1.5, y, 1.8); g.fill(); } else for (x = P.x0 + 8; x < P.x1 - 4; x += 18) { krug(g, x, P.y0 - 1, 1.8); g.fill(); } g.globalAlpha = 1; return; } // једва видљиве капи: нешто је овде
        g.globalAlpha = m;
        if (P.zid) { var d = P.zid; g.save(); g.translate(P.x, 0); g.scale(d, 1); n = Math.max(2, Math.round((P.y1 - P.y0) / 11)); sjaj(g, 2, (P.y0 + P.y1) / 2, 20, '200,130,255', .7); g.fillStyle = '#a5265e'; g.strokeStyle = '#e8b8ff'; g.lineWidth = 1.8;
          g.beginPath(); g.moveTo(-1, P.y0); for (j = 0; j < n; j++) { var a = P.y0 + (P.y1 - P.y0) * j / n, b = P.y0 + (P.y1 - P.y0) * (j + 1) / n, sr = 5 + slucaj(j * 7 + P.x) * 3.4; g.quadraticCurveTo(sr + 2, (a + b) / 2, j === n - 1 ? 0 : 3.4, b); } g.lineTo(-1, P.y1); g.closePath(); g.fill(); g.stroke(); g.fillStyle = 'rgba(255,255,255,.7)'; for (j = 0; j < n; j += 2) { el(g, 2.6, P.y0 + 6 + j * 11, 1, 2.4); g.fill(); } g.fillStyle = '#7a1846'; for (j = 1; j < n; j += 3) { krug(g, 2.2, P.y0 + 5 + j * 11, 1.3); g.fill(); } g.restore(); }
        else { g.fillStyle = '#a5265e'; g.strokeStyle = '#e8b8ff'; g.lineWidth = 1.6; n = Math.max(2, Math.round((P.x1 - P.x0) / 12)); g.beginPath(); g.moveTo(P.x0, P.y0 + 2); for (j = 0; j < n; j++) { var c = P.x0 + (P.x1 - P.x0) * j / n, e = P.x0 + (P.x1 - P.x0) * (j + 1) / n; g.quadraticCurveTo((c + e) / 2, P.y0 - 5 - slucaj(j + P.x0) * 2, e, P.y0 + (j === n - 1 ? 2 : -1)); } for (j = n - 1; j >= 0; j--) { c = P.x0 + (P.x1 - P.x0) * (j + .5) / n; g.quadraticCurveTo(c, P.y0 + 6 + slucaj(j * 5) * 5, P.x0 + (P.x1 - P.x0) * j / n, P.y0 + 2); } g.closePath(); g.fill(); g.stroke(); g.fillStyle = 'rgba(255,255,255,.6)'; el(g, P.x0 + 12, P.y0 - .6, 3, 1); g.fill(); }
        g.globalAlpha = 1; });
    }
    function lampa47(g, N, s, t) { if (s.lik !== 'ljubica' || s.kraj) return; var r = S.PEK_R[N.tez] * T; g.fillStyle = 'rgba(190,150,255,.10)'; krug(g, s.x, s.y - 17, r); g.fill(); g.strokeStyle = 'rgba(210,180,255,.6)'; g.lineWidth = 1.3; g.setLineDash([3, 8]); g.lineDashOffset = -t * 9; krug(g, s.x, s.y - 17, r); g.stroke(); g.setLineDash([]); g.lineDashOffset = 0; }

    // ---------- 48: лево дан, десно ноћ, без ивице ----------
    function danNoc(g, N, kam, t) { // у координатама света, иза свега
      var W = N.W, y = kam.y, h = kam.h, i, gr = g.createLinearGradient(0, 0, W, 0); [[0, '26,30,80,.55'], [.06, '60,70,140,0'], [.42, '60,70,140,0'], [.58, '26,30,80,.72'], [.94, '26,30,80,.78'], [1, '26,30,80,.55']].forEach(function (z) { gr.addColorStop(z[0], 'rgba(' + z[1] + ')'); }); g.fillStyle = gr; g.fillRect(0, y, W, h);
      g.fillStyle = '#fff'; for (i = 0; i < 34; i++) { g.globalAlpha = .4 + .5 * Math.abs(Math.sin(t * (.6 + slucaj(i)) + i)); krug(g, W * .58 + slucaj(i + 3) * W * .4, y + slucaj(i + 77) * h, .7 + slucaj(i + 30)); g.fill(); } g.globalAlpha = 1;
      var mx = W * .8, my = y + h * .3; sjaj(g, mx, my, 38, '235,236,255', 1.1); g.fillStyle = '#f4f1d0'; krug(g, mx, my, 14); g.fill(); g.fillStyle = 'rgba(190,188,160,.55)'; krug(g, mx - 4, my - 3, 3); g.fill(); krug(g, mx + 5, my + 4, 2.1); g.fill();
    }
    function vrabac(g, N, s, t) { // показује правило без читања: излети на једну страну, улети са друге. Док дете први пут не пређе ивицу
      if (s.kg > 0) return; var W = N.W, x = W - (t * 62) % W, y = N.pocetak.y - 74 + Math.sin(t * 3) * 5, k = Math.sin(t * 17);
      [x - W, x, x + W].forEach(function (z) { if (z < -24 || z > W + 24) return; g.save(); g.translate(z, y); g.lineJoin = 'round'; g.strokeStyle = LIN; g.lineWidth = 1.2; g.fillStyle = '#c98a5a'; g.beginPath(); g.moveTo(8, -1); g.lineTo(19, -5); g.lineTo(18, 3); g.closePath(); g.fill(); g.stroke(); el(g, 0, 0, 11, 7.4); g.fill(); g.stroke(); g.fillStyle = '#f7e6d2'; el(g, -3, 2.6, 6.6, 4); g.fill(); g.fillStyle = '#a9683c'; krug(g, -9, -5, 5.8); g.fill(); g.stroke(); g.fillStyle = '#ffb347'; g.beginPath(); g.moveTo(-14, -6); g.lineTo(-20, -4); g.lineTo(-14, -2.4); g.closePath(); g.fill(); g.stroke(); oko(g, -10.6, -6, 1.5); g.fillStyle = '#8a5230'; g.beginPath(); g.moveTo(-3, -2); g.quadraticCurveTo(4, -6 - k * 13, 9, -3 - k * 9); g.quadraticCurveTo(5, 2, -3, -2); g.closePath(); g.fill(); g.stroke(); g.restore(); });
      var bl = Math.max(0, 1 - Math.min(x, W - x) / 34); if (bl > 0) [[0, 1], [W, -1]].forEach(function (z) { g.globalAlpha = bl; g.lineCap = 'round'; for (var i = 0; i < 7; i++) { g.strokeStyle = DUGA[i]; g.lineWidth = 2.6; g.beginPath(); g.arc(z[0], y, 9 + i * 2.8, z[1] > 0 ? -1.2 : PI - 1.2, z[1] > 0 ? 1.2 : PI + 1.2); g.stroke(); } g.globalAlpha = 1; });
    }
    function blesak(g, N, ef, t) { if (!(ef.c8.preko > 0)) return; var k = ef.c8.preko / 34, y = ef.c8.prY - 18, i; g.lineCap = 'round'; [[0, 1], [N.W, -1]].forEach(function (z) { for (i = 0; i < 7; i++) { g.strokeStyle = DUGA[i]; g.globalAlpha = k; g.lineWidth = 3; g.beginPath(); g.arc(z[0], y, 12 + i * 3.4 + (1 - k) * 16, z[1] > 0 ? -1.2 : PI - 1.2, z[1] > 0 ? 1.2 : PI + 1.2); g.stroke(); } }); g.globalAlpha = 1; }
    function strane(g, N, kam) { // екран шири од нивоа: лево и десно се наставља исти свет, мало затамњен. Копира већ нацртану слику
      var sir = -kam.x; if (sir < 1) return; var P = g.canvas, k = P.width / kam.w, W = N.W * k, a = Math.round(sir * k), b = Math.round((sir + N.W) * k); g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
      try { var sl = Math.min(a, Math.floor(W)), sd = Math.min(P.width - b, Math.floor(W)); g.drawImage(P, b - sl, 0, sl, P.height, a - sl, 0, sl, P.height); if (sd > 0) g.drawImage(P, a, 0, sd, P.height, b, 0, sd, P.height);
        g.fillStyle = 'rgba(30,28,60,.34)'; g.fillRect(0, 0, a, P.height); g.fillRect(b, 0, P.width - b, P.height); g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 2 * k; g.setLineDash([5 * k, 7 * k]); crta(g, a, 0, a, P.height); crta(g, b, 0, b, P.height); g.setLineDash([]); } finally { g.restore(); } }
    function krugovi(g, N, s, w, vrh, t) { // бројач: колико је пута Белка већ прешла ивицу света
      var n = N.krugovi.length, W = n * 21 + 10, x0 = (w - W) / 2; if (!n) return; g.save(); g.translate(x0, vrh); g.fillStyle = 'rgba(255,255,255,.88)'; g.strokeStyle = LIN; g.lineWidth = 1.2; zao(g, 0, 0, W, 23, 11); g.fill(); g.stroke();
      for (var i = 0; i < n; i++) { var x = 15.5 + i * 21, ima = i < s.kg; g.fillStyle = ima ? '#5fb4ea' : '#e4e1e8'; g.strokeStyle = LIN; g.lineWidth = 1.2; krug(g, x, 11.5, 7.6); g.fill(); if (ima) { g.fillStyle = '#6fbf4e'; el(g, x - 2.6, 9, 3, 2.4, .5); g.fill(); el(g, x + 2.6, 14, 2.6, 2.2, -.4); g.fill(); } krug(g, x, 11.5, 7.6); g.stroke(); } g.restore();
    }

    // ---------- пријатељи ----------
    function prijatelj(g, ko, x, y, t) {
      var q = Math.sin(t * 2.4), i; g.lineJoin = g.lineCap = 'round'; g.strokeStyle = LIN; g.lineWidth = 1.3;
      if (ko === 'roda') { g.strokeStyle = LIN; g.lineWidth = 3.4; crta(g, x - 1, y - 15, x - 1, y - .8); g.strokeStyle = '#e5542e'; g.lineWidth = 2; crta(g, x - 1, y - 15, x - 1, y - .8); crta(g, x - 1, y - .8, x + 4, y - .8); g.strokeStyle = LIN; g.lineWidth = 1.3; g.strokeStyle = '#e5542e'; g.lineWidth = 2; crta(g, x + 3, y - 15, x + 6, y - 9); crta(g, x + 6, y - 9, x + 1, y - 7.6); g.strokeStyle = LIN; g.lineWidth = 1.3;
        g.fillStyle = '#2f2b3a'; g.beginPath(); g.moveTo(x - 6, y - 24); g.lineTo(x - 22, y - 15 + q); g.lineTo(x - 5, y - 14); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(x - 13, y - 20); g.quadraticCurveTo(x - 6, y - 30, x + 4, y - 27); g.quadraticCurveTo(x + 5, y - 38, x + 7, y - 44); g.quadraticCurveTo(x + 11, y - 48, x + 14, y - 44); g.quadraticCurveTo(x + 13, y - 38, x + 12, y - 26); g.quadraticCurveTo(x + 10, y - 13, x - 1, y - 13); g.quadraticCurveTo(x - 9, y - 13, x - 13, y - 20); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#2f2b3a'; g.beginPath(); g.moveTo(x - 12, y - 20); g.quadraticCurveTo(x - 4, y - 24, x + 2, y - 18); g.quadraticCurveTo(x - 4, y - 14, x - 12, y - 20); g.closePath(); g.fill();
        g.fillStyle = '#ff8a4a'; g.beginPath(); g.moveTo(x + 13.6, y - 45); g.lineTo(x + 28, y - 40 + q); g.lineTo(x + 13, y - 41); g.closePath(); g.fill(); g.stroke(); oko(g, x + 10.4, y - 43.6, 1.5);
      } else if (ko === 'jez') { g.fillStyle = '#7a5a48'; g.beginPath(); for (i = 0; i <= 14; i++) { var u = PI + i * PI / 14 * 1.02, r = i % 2 ? 17 : 21.5; g[i ? 'lineTo' : 'moveTo'](x - 2 + Math.cos(u) * r, y - 5 + Math.sin(u) * r * .98 + q * .4); } g.lineTo(x + 15, y - 1); g.lineTo(x - 19, y - 1); g.closePath(); g.fill(); g.stroke(); g.strokeStyle = 'rgba(255,230,200,.5)'; g.lineWidth = 1; for (i = 0; i < 6; i++) crta(g, x - 13 + i * 4, y - 11 - (i % 2) * 5, x - 14.4 + i * 4, y - 15 - (i % 2) * 5);
        g.strokeStyle = LIN; g.lineWidth = 1.3; g.fillStyle = '#f3d3ae'; g.beginPath(); g.moveTo(x + 6, y - 15); g.quadraticCurveTo(x + 15, y - 14, x + 23, y - 6.4); g.quadraticCurveTo(x + 21, y - 1, x + 8, y - 1.4); g.quadraticCurveTo(x + 2, y - 8, x + 6, y - 15); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#2a1a16'; krug(g, x + 23, y - 6.6, 2); g.fill(); oko(g, x + 13, y - 9.4, 1.6); g.fillStyle = '#f3d3ae'; [-10, -2, 8].forEach(function (k) { el(g, x + k, y - 1.4, 3.4, 1.9); g.fill(); g.stroke(); }); el(g, x + 5, y - 15, 2.6, 3.2); g.fill(); g.stroke();
        g.fillStyle = '#e5364c'; krug(g, x - 6, y - 25 + q * .4, 4.6); g.fill(); g.stroke(); g.strokeStyle = '#3f8f3a'; g.lineWidth = 1.6; crta(g, x - 6, y - 29, x - 4, y - 32);
      } else if (ko === 'mrav') { g.fillStyle = '#8a3f2a'; g.lineWidth = 1.4; [[-8, 1], [-1, 0], [5, -1]].forEach(function (z, i) { crta(g, x + z[0] + 2, y - 9, x + z[0] - 3 + q * .6, y - .6); crta(g, x + z[0] + 3, y - 9, x + z[0] + 7 - q * .6, y - .6); }); el(g, x - 11, y - 12, 9, 7, -.2); g.fill(); g.stroke(); el(g, x, y - 12.6, 5, 4.2); g.fill(); g.stroke(); krug(g, x + 10, y - 17, 7.6); g.fill(); g.stroke(); crta(g, x + 7, y - 24, x + 4 + q, y - 32); crta(g, x + 13, y - 24, x + 17 + q, y - 31); krug(g, x + 4 + q, y - 32, 1.6); g.fill(); krug(g, x + 17 + q, y - 31, 1.6); g.fill(); g.fillStyle = '#fff'; krug(g, x + 9, y - 18.4, 2.7); g.fill(); krug(g, x + 14.4, y - 18, 2.4); g.fill(); oko(g, x + 9.8, y - 18.2, 1.4); oko(g, x + 14.8, y - 17.8, 1.3); g.beginPath(); g.moveTo(x + 9, y - 13); g.quadraticCurveTo(x + 12, y - 11, x + 15, y - 13.2); g.stroke(); g.fillStyle = 'rgba(255,255,255,.3)'; el(g, x - 13, y - 15, 3.4, 1.8, -.3); g.fill(); g.fillStyle = '#a5265e'; g.strokeStyle = '#e8b8ff'; g.lineWidth = 1; krug(g, x + 22, y - 12, 3.6); g.fill(); g.stroke();
      } else if (ko === 'mesec') { var my = y - 24 + q * 1.4; sjaj(g, x, my, 34, '255,246,190', .9); g.fillStyle = '#ffe9a0'; g.strokeStyle = '#a8842e'; g.lineWidth = 1.5; g.beginPath(); g.arc(x, my, 18, -1.15, 1.75, true); g.quadraticCurveTo(x + 10, my + 6, x + 7.4, my - 16.4); g.closePath(); g.fill(); g.stroke(); g.fillStyle = 'rgba(200,160,70,.45)'; krug(g, x - 11, my + 5, 2.4); g.fill(); krug(g, x - 6, my + 11, 1.7); g.fill(); g.strokeStyle = '#6a4a1e'; g.lineWidth = 1.4; g.beginPath(); g.arc(x - 9, my - 4, 2.4, .2, PI - .2); g.stroke(); g.beginPath(); g.arc(x - 1.6, my - 4, 2.4, .2, PI - .2); g.stroke(); g.beginPath(); g.arc(x - 4.6, my + 3, 3, .3, PI - .5); g.stroke(); g.fillStyle = '#5b8cc9'; g.strokeStyle = LIN; g.lineWidth = 1.2; g.beginPath(); g.moveTo(x - 17, my - 9); g.quadraticCurveTo(x - 8, my - 32, x + 12, my - 24 + q); g.quadraticCurveTo(x + 4, my - 20, x + 5, my - 15.6); g.quadraticCurveTo(x - 6, my - 18, x - 17, my - 9); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#fff'; krug(g, x + 13, my - 23.6 + q, 2.8); g.fill(); g.stroke();
      } else return false;
      return true;
    }
    return { nebo45: nebo45, duge: duge, bodlja: bodlja, trag: trag, papuce: papuce, poklopci: poklopci, liftovi: liftovi, grana: grana, pufnica: pufnica, kuhinja: kuhinja, pekmez: pekmez, lampa47: lampa47, danNoc: danNoc, blesak: blesak, vrabac: vrabac, osvrt: osvrt, strane: strane, krugovi: krugovi, prijatelj: prijatelj };
  };
})(typeof window !== 'undefined' ? window : this);

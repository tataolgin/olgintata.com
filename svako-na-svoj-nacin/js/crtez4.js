// „Свако на свој начин”, Трећи успон, нивои 29–32: цртежи за леју и посађену стабљику, пупољке и Медену, сунцокрете који се окрећу и сенке на зиду.
// Помоћне алатке стижу из crtez.js. ef.c4 памти оно што постоји само на слици (стабљика која се увлачи, кад је свећа упаљена).
(function (root) {
  'use strict';
  root.Crtez4 = function (A) {
    var T = A.T, PI = Math.PI, LIN = A.LIN, krug = A.krug2, el = A.elipsa, zao = A.zaobljen, crta = A.crta, slucaj = A.slucaj, sjaj = A.sjaj, S = root.Svet;

    // ---------- 29: леја, стена, посађена стабљика ----------
    function leja(g, p, N, s, t) {
      var w = p.x1 - p.x0, x, i;
      g.fillStyle = '#5b3a29'; g.strokeStyle = LIN; g.lineWidth = 1.2; zao(g, p.x0 + 1, p.y - .4, w - 2, 13, 4); g.fill(); g.stroke();
      g.fillStyle = '#7a5038'; for (x = p.x0 + 5, i = 0; x < p.x1 - 3; x += 8, i++) { el(g, x, p.y + 1.2, 5, 2.6 + slucaj(x) * 1.2); g.fill(); }
      g.fillStyle = '#3f271c'; for (x = p.x0 + 7; x < p.x1 - 4; x += 9) { krug(g, x + slucaj(x) * 4, p.y + 3, 1); g.fill(); }
      g.fillStyle = '#b98250'; g.strokeStyle = LIN; g.lineWidth = 1; zao(g, p.x0, p.y + 5, w, 8, 2); g.fill(); g.stroke(); g.strokeStyle = 'rgba(90,52,28,.55)'; g.lineWidth = .9; for (x = p.x0 + 24; x < p.x1 - 6; x += 24) crta(g, x, p.y + 6, x, p.y + 12);
      if (s.pc > 3 && s.tlo && s.pov === p.i) { var k = Math.min(1, s.pc / S.SADI); g.fillStyle = '#7a5038'; g.strokeStyle = LIN; g.lineWidth = 1; g.beginPath(); g.moveTo(s.x - 15, p.y + 2); g.quadraticCurveTo(s.x, p.y - 9 * k, s.x + 15, p.y + 2); g.closePath(); g.fill(); g.stroke(); // земља се надиже пре него што никне
        g.strokeStyle = '#7fd15a'; g.lineWidth = 2; g.lineCap = 'round'; [-1, 1].forEach(function (q) { crta(g, s.x + q * 9, p.y - 1, s.x + q * (9 + 4 * k), p.y - 1 - 6 * k); }); }
    }
    function stena(g, Q, P) {
      var x = Q.x0, y = Q.y0, w = Q.x1 - x, h = Q.y1 - y, i;
      g.fillStyle = P.stena; g.strokeStyle = LIN; g.lineWidth = 1.4; g.beginPath(); g.moveTo(x + 5, y); g.lineTo(x + w - 5, y); g.quadraticCurveTo(x + w, y, x + w, y + 6); g.lineTo(x + w - 1, y + h - 9); g.quadraticCurveTo(x + w - 2, y + h, x + w - 10, y + h - .5); g.lineTo(x + w * .6, y + h - 2.4); g.lineTo(x + w * .35, y + h); g.lineTo(x + 8, y + h - 1.4); g.quadraticCurveTo(x, y + h - 2, x + .6, y + h - 10); g.lineTo(x, y + 6); g.quadraticCurveTo(x, y, x + 5, y); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = 'rgba(0,0,0,.1)'; g.fillRect(x + 3, y + h - 12, w - 6, 9); g.strokeStyle = P.stenaT; g.lineWidth = 1.2; g.lineCap = 'round';
      for (i = 0; i * 22 < w - 24; i++) { var q = slucaj(i * 5 + x), cx = x + 10 + i * 22 + q * 6, cy = y + 16 + q * (h - 32); crta(g, cx, cy, cx + 7, cy + 4); crta(g, cx + 7, cy + 4, cx + 5, cy + 10); }
      g.fillStyle = P.trava; zao(g, x + .8, y + .6, w - 1.6, 5, 2.4); g.fill(); for (i = x + 5; i < x + w - 4; i += 7) { g.beginPath(); g.moveTo(i - 2.4, y + 1); g.lineTo(i + slucaj(i) * 1.6, y - 3.6); g.lineTo(i + 2.4, y + 1); g.closePath(); g.fill(); }
    }
    function posadjena(g, N, s, ef, t) {
      var M = ef.c4, st = M.stara, y, h;
      if (s.pa && M.sad && (M.sad.x !== s.px || M.sad.y !== s.py) && M.sad.h > 6) M.stara = st = M.sad; // нова је никла, па се стара увлачи у земљу
      M.sad = s.pa ? { x: s.px, y: s.py, h: s.ph } : null;
      if (st) { st.h -= 7; if (st.h <= 2) M.stara = null; else { g.globalAlpha = .75; A.stabljika(g, st, st.h, t); g.globalAlpha = 1; } }
      if (!s.pa) return;
      if (s.pov === N.sad && s.tlo) { // докле може: горе је црта или стена
        for (h = s.ph; h < s.pm; h += 3) { y = Math.floor((s.py - h - S.VIS - 2) / T); if (S.cvrsto(N, Math.floor((s.px - S.POLA) / T), y, 'travka') || S.cvrsto(N, Math.floor((s.px + S.POLA) / T), y, 'travka')) break; }
        y = s.py - Math.min(h, s.pm); if (s.py - s.ph - y > 8) { g.strokeStyle = 'rgba(47,125,52,.75)'; g.lineWidth = 1.5; g.setLineDash([2, 5]); crta(g, s.px - 24, s.py - s.ph - 4, s.px - 24, y); crta(g, s.px + 24, s.py - s.ph - 4, s.px + 24, y); g.setLineDash([]); g.lineWidth = 2; g.lineCap = 'round'; crta(g, s.px - 24, y, s.px + 24, y); }
      }
      A.stabljika(g, { x: s.px, y: s.py }, Math.max(1, s.ph), t);
    }

    // ---------- 30: грана јабуке, пупољци, Медена ----------
    function krosnja(g, N, y0, y1) { // стабло иза свега, а од њега грана до сваког пупољка
      var cx = N.W / 2, dno = (N.h - 2) * T, vrh = N.cilj.y - 60, a = Math.max(vrh, y0), b = Math.min(dno, y1); g.globalAlpha = .5; g.lineCap = 'round';
      if (b > a) { g.fillStyle = '#9a7350'; g.fillRect(cx - 13, a, 26, b - a); g.fillStyle = '#7d5a3c'; for (var q = Math.floor(a / 26); q * 26 < b; q++) { if (q * 26 < a) continue; g.fillRect(cx - 9 + slucaj(q) * 12, q * 26, 2, 12); } }
      N.pup.forEach(function (i) { var p = N.povrsi[i], x = (p.x0 + p.x1) / 2, y = p.y + 13; if (y < y0 - 40 || y > y1 + 40) return; var d = Math.abs(x - cx); g.strokeStyle = '#9a7350'; g.lineWidth = 6; g.beginPath(); g.moveTo(cx, y + 14 + d * .16); g.quadraticCurveTo((x + cx) / 2, y + 8 + d * .1, x, y); g.stroke(); });
      N.pup.forEach(function (i) { var p = N.povrsi[i], x = (p.x0 + p.x1) / 2, y = p.y + 13; if (y < y0 || y > y1) return; g.fillStyle = '#7dbb62'; for (var k = 0; k < 5; k++) { var u = slucaj(i * 7 + k); el(g, x + (k - 2) * 13 + u * 5, y + 4 + u * 9, 6.4, 3, (u - .5) * 1.6); g.fill(); } }); g.globalAlpha = 1;
    }
    function strelica(g, x, y, d) { g.beginPath(); g.moveTo(x - d * 2.6, y - 2.6); g.lineTo(x, y); g.lineTo(x - d * 2.6, y + 2.6); g.stroke(); }
    function pupoljak(g, p, otvoren, sara, N, t) {
      var x = (p.x0 + p.x1) / 2, w = p.x1 - p.x0, y = p.y, i, n;
      g.save(); g.translate(x, y); g.lineCap = g.lineJoin = 'round';
      if (sara) sjaj(g, 0, otvoren ? 3 : -2, otvoren ? w * .6 : 24, '160,110,255', 1.1 + .3 * Math.sin(t * 4 + x));
      if (!otvoren) {
        g.strokeStyle = sara ? 'rgba(122,63,224,.85)' : 'rgba(255,255,255,.75)'; g.lineWidth = sara ? 1.7 : 1.3; g.setLineDash([3, 4]); zao(g, -w / 2 + 1, 0, w - 2, 8, 4); g.stroke(); g.setLineDash([]); // овде ће бити цвет
        g.strokeStyle = '#3f8f3c'; g.lineWidth = 2.6; crta(g, 0, 7, 0, 15);
        g.fillStyle = sara ? '#e9d8ff' : '#f7b8cc'; g.strokeStyle = sara ? '#7a3fe0' : '#b9607e'; g.lineWidth = 1; g.beginPath(); g.moveTo(0, -14); g.bezierCurveTo(8, -9, 8, 3, 0, 8); g.bezierCurveTo(-8, 3, -8, -9, 0, -14); g.closePath(); g.fill(); g.stroke();
        if (sara) { g.strokeStyle = '#7a3fe0'; g.lineWidth = 1.4; crta(g, 0, -10, 0, -2); g.beginPath(); g.moveTo(-3, -5); g.lineTo(0, -1); g.lineTo(3, -5); g.stroke(); }
        g.fillStyle = '#58a548'; g.strokeStyle = '#2f7d34'; [-1, 1].forEach(function (q) { g.beginPath(); g.moveTo(0, 9); g.quadraticCurveTo(q * 10, 5, q * 6.4, -5); g.quadraticCurveTo(q * 2.4, 1, 0, 9); g.closePath(); g.fill(); g.stroke(); });
      } else {
        if (N.sara > 0 && sara > 0 && sara < 120) g.rotate(Math.sin(sara * .9) * .07); // још мало па се затвара
        n = 6; g.fillStyle = '#58a548'; g.strokeStyle = '#2f7d34'; g.lineWidth = .8; g.beginPath(); g.moveTo(-w * .3, 5); g.quadraticCurveTo(0, 15, w * .3, 5); g.closePath(); g.fill(); g.stroke();
        for (i = 0; i < n; i++) { var px = -w / 2 + w * (i + .5) / n; g.fillStyle = i % 2 ? '#fff' : '#ffdbe6'; g.strokeStyle = '#c97a96'; g.lineWidth = 1; zao(g, px - w / n * .5 + .3, .2, w / n - .6, 8 - Math.abs(i - 2.5) * .7, 3); g.fill(); g.stroke(); }
        if (sara) { g.strokeStyle = '#7a3fe0'; g.lineWidth = 1.4; strelica(g, -9, 4, 1); strelica(g, -16, 4, 1); strelica(g, 9, 4, -1); strelica(g, 16, 4, -1); }
        g.fillStyle = '#ffd23e'; g.strokeStyle = '#b98a12'; g.lineWidth = .8; for (i = -1; i <= 1; i++) { krug(g, i * 4, 1.6, 1.9); g.fill(); g.stroke(); }
      }
      g.restore();
    }
    function pcela(g, N, s, ef, t) {
      var x = s.bx, y = s.by + Math.sin(t * 6) * 1.6, M = ef.c4, sm = M.bx !== undefined && Math.abs(x - M.bx) > .2 ? (x > M.bx ? 1 : -1) : M.bs || 1; M.bs = sm; M.bx = x;
      if (s.bc >= 0) { // пут од цвета до цвета
        var c = function (i) { var p = N.povrsi[N.pup[i]]; return [(p.x0 + p.x1) / 2, p.y - 10]; }, a = c(s.bc), put = [[x, y], a]; S.pcelaPut(N, s, a[0], a[1]).forEach(function (i) { if (i !== s.bc) put.push(c(i)); });
        g.strokeStyle = 'rgba(255,246,190,.95)'; g.lineWidth = 2.6; g.lineCap = 'round'; g.setLineDash([.5, 7]); g.lineDashOffset = -t * 22; g.beginPath(); put.forEach(function (q, i) { g[i ? 'lineTo' : 'moveTo'](q[0], q[1]); }); g.stroke();
        g.strokeStyle = '#b06a10'; g.lineWidth = 1.5; g.stroke(); g.setLineDash([]); g.lineDashOffset = 0;
      }
      sjaj(g, x, y, 15, '255,220,110', 1.2); g.save(); g.translate(x, y); g.scale(sm, 1); var m = Math.sin(t * 40) * .25;
      g.fillStyle = 'rgba(225,242,255,.9)'; g.strokeStyle = '#7f9fc4'; g.lineWidth = .8; el(g, -3, -7, 3.6, 6, -.6 + m); g.fill(); g.stroke(); el(g, 2.4, -7, 3.6, 6, .3 - m); g.fill(); g.stroke();
      g.fillStyle = '#ffcc33'; g.strokeStyle = LIN; g.lineWidth = 1.1; el(g, 0, 0, 9, 6.4); g.fill(); g.stroke(); g.save(); el(g, 0, 0, 8.6, 6); g.clip(); g.fillStyle = '#3a2a22'; g.fillRect(-5.6, -8, 2.6, 16); g.fillRect(-.6, -8, 2.6, 16); g.restore();
      g.fillStyle = '#fff'; krug(g, 5.6, -1.4, 1.9); g.fill(); g.fillStyle = '#2a1a16'; krug(g, 6, -1.3, 1); g.fill(); g.strokeStyle = '#2a1a16'; g.lineWidth = .9; g.beginPath(); g.arc(5, 1.2, 1.8, .2, 1.8); g.stroke(); crta(g, 5, -5.6, 8, -9); g.restore();
      if (s.bz > 4 && s.bc < 0) { // шара постоји, а пута до ње нема
        g.fillStyle = 'rgba(255,253,246,.97)'; g.strokeStyle = LIN; g.lineWidth = 1.2; krug(g, x + 12, y - 20, 9); g.fill(); g.stroke(); g.fillStyle = '#7a3fe0'; g.font = '800 14px "Shantell Sans",sans-serif'; g.textAlign = 'center'; g.fillText('?', x + 12, y - 15); g.textAlign = 'left'; }
    }

    // ---------- 31: сунцокрет ----------
    function suncokretGlava(g, w, ry, ravna, lice, t) {
      var i, u, rx = w / 2, n = 18;
      for (i = 0; i < n; i++) { u = i * 2 * PI / n; var s = ravna ? 0 : Math.sin(t * 20 + i) * .12; g.save(); g.translate(Math.cos(u) * (rx - 6), Math.sin(u) * (ry - 1.4)); g.rotate(Math.atan2(Math.sin(u) * ry, Math.cos(u) * rx) + s); g.fillStyle = ravna ? (i % 2 ? '#ffd23e' : '#ffe27a') : (i % 2 ? '#d9921c' : '#e8a92e'); g.strokeStyle = '#a86c10'; g.lineWidth = .8; el(g, 2, 0, 6, Math.max(2, Math.min(3.4, ry * .4))); g.fill(); g.stroke(); g.restore(); }
      g.fillStyle = '#7a4a22'; g.strokeStyle = LIN; g.lineWidth = 1; el(g, 0, 0, rx - 7, Math.max(2.2, ry - 3)); g.fill(); g.stroke(); g.fillStyle = '#9a6430'; for (i = 0; i < 12; i++) { u = i * 2.4; var q = .25 + .6 * (i / 12); el(g, Math.cos(u) * (rx - 9) * q, Math.sin(u) * Math.max(1, ry - 5) * q, 1.2, 1); g.fill(); }
      if (lice > 0) { g.globalAlpha *= lice; g.fillStyle = '#fff'; [-1, 1].forEach(function (k) { el(g, k * 5, -1.4, 3, 3.4); g.fill(); }); g.fillStyle = '#2a1a16'; [-1, 1].forEach(function (k) { krug(g, k * 5, -2, 1.6); g.fill(); }); g.strokeStyle = '#ffe9c2'; g.lineWidth = 1.5; g.lineCap = 'round'; g.beginPath(); g.arc(0, 2.4, 4.4, .25, PI - .25); g.stroke(); }
    }
    function suncokret(g, p, ugao, t) {
      var x = (p.x0 + p.x1) / 2, w = p.x1 - p.x0, a = Math.abs(ugao), zn = ugao < 0 ? -1 : 1, ravna = a <= S.GL_RAVNO, v = ravna ? a * .6 : Math.min(a, 27 + (a - S.GL_RAVNO) * 2.4), nj = Math.sin(t * 1.2 + x) * 1.2;
      var gr = g.createLinearGradient(0, p.y + 6, 0, p.y + 66); gr.addColorStop(0, 'rgba(58,138,56,1)'); gr.addColorStop(.6, 'rgba(58,138,56,.85)'); gr.addColorStop(1, 'rgba(58,138,56,0)'); // стабљика се губи у пољу
      g.strokeStyle = gr; g.lineWidth = 4; g.lineCap = 'butt'; g.beginPath(); g.moveTo(x, p.y + 6); g.quadraticCurveTo(x + 4 + nj, p.y + 34, x - 2, p.y + 66); g.stroke();
      g.fillStyle = 'rgba(96,176,72,.95)'; g.strokeStyle = '#2f7d34'; g.lineWidth = .8; el(g, x + 10, p.y + 28, 8, 3.6, -.5); g.fill(); g.stroke(); el(g, x - 8, p.y + 38, 8, 3.6, .5); g.fill(); g.stroke();
      if (ravna) { g.globalAlpha = 1; sjaj(g, x, p.y + 4, w * .6, '255,240,150', .7); }
      g.save(); g.translate(x, p.y + 6); g.rotate(zn * v * PI / 180); suncokretGlava(g, w + 4, 6 + 13 * Math.min(1, v / 80), ravna, v < 5 ? 0 : Math.min(1, (v - 5) / 10), t); g.restore();
      if (ravna) { g.strokeStyle = '#fffbe0'; g.lineWidth = 2; g.lineCap = 'round'; g.globalAlpha = 1 - a / 60; crta(g, p.x0 + 5, p.y + .8, p.x1 - 5, p.y + .8); g.globalAlpha = 1; }
    }

    // ---------- 32: зид, играчке, сенке, фењер ----------
    // делови играчке у јединицама њене ширине: x од -.5 до .5, y од 0 (врх) наниже
    var LIK = {
      zec: [['e', -.06, .66, .33, .27, 0, '#e9dcc8'], ['e', .1, .17, .07, .18, -.15, '#e9dcc8'], ['e', .27, .17, .07, .18, .2, '#e9dcc8'], ['e', .19, .42, .2, .17, 0, '#f4ead9'], ['e', -.4, .6, .1, .09, 0, '#fff']],
      pas: [['p', [-.34, .42, -.5, .08, -.4, .06, -.22, .4], '#b9804a'], ['r', -.34, .55, .13, .38, '#b9804a'], ['r', .04, .55, .13, .38, '#b9804a'], ['r', -.37, .34, .58, .32, '#c98f55'], ['e', .25, .26, .21, .19, 0, '#c98f55'], ['e', .42, .32, .1, .08, 0, '#f0dcc0'], ['e', .12, .24, .08, .17, .3, '#8a5a30']],
      ptica: [['p', [-.2, .46, -.5, .62, -.46, .74, -.1, .66], '#3f7fc9'], ['e', 0, .5, .3, .23, 0, '#4a8fe0'], ['p', [-.16, .5, -.42, .02, .2, .36], '#7fb4f0'], ['e', .27, .28, .16, .15, 0, '#4a8fe0'], ['p', [.4, .2, .54, .29, .4, .35], '#ffb02e'], ['r', -.02, .7, .05, .2, '#c98a2a'], ['r', .1, .7, .05, .2, '#c98a2a']],
      kocka: [['r', -.42, .02, .84, .84, '#e5364c'], ['e', -.2, .24, .08, .08, 0, '#fff'], ['e', .2, .24, .08, .08, 0, '#fff'], ['e', 0, .44, .08, .08, 0, '#fff'], ['e', -.2, .64, .08, .08, 0, '#fff'], ['e', .2, .64, .08, .08, 0, '#fff']],
      lopta: [['e', 0, .46, .45, .45, 0, '#62b64a'], ['e', 0, .46, .18, .45, 0, '#fff3b0']],
      meda: [['e', -.23, .1, .12, .11, 0, '#a86c3a'], ['e', .23, .1, .12, .11, 0, '#a86c3a'], ['e', -.33, .62, .1, .18, .5, '#a86c3a'], ['e', .33, .62, .1, .18, -.5, '#a86c3a'], ['e', 0, .7, .29, .26, 0, '#b97a44'], ['e', 0, .29, .29, .25, 0, '#b97a44'], ['e', 0, .37, .13, .1, 0, '#f0dcc0']],
      zvecka: [['r', -.06, .4, .12, .4, '#ffcc33'], ['e', 0, .86, .13, .11, 0, '#ffcc33'], ['e', 0, .24, .3, .24, 0, '#ff8f9c'], ['r', -.3, .19, .6, .1, '#fff']],
      konjic: [['p', [-.26, .4, -.5, .56, -.46, .66, -.22, .56], '#7a5230'], ['r', -.26, .55, .09, .3, '#d9a066'], ['r', .1, .55, .09, .3, '#d9a066'], ['r', -.31, .34, .54, .25, '#d9a066'], ['p', [.04, .46, .16, .02, .36, .04, .24, .5], '#d9a066'], ['e', .35, .14, .15, .09, .5, '#d9a066'], ['p', [.02, .42, .06, .02, .18, 0, .14, .3], '#7a5230'], ['p', [-.5, .76, -.3, .92, 0, .97, .3, .92, .5, .76, .3, .82, 0, .86, -.3, .82], '#e5364c']],
      cigra: [['r', -.05, 0, .1, .24, '#8a5a30'], ['p', [-.44, .3, .44, .3, .05, .95, -.05, .95], '#9a6cff'], ['e', 0, .3, .44, .13, 0, '#ffcc33']],
      leptir: [['e', -.27, .24, .23, .2, .5, '#ff9a2e'], ['e', .27, .24, .23, .2, -.5, '#ff9a2e'], ['e', -.18, .58, .17, .17, 0, '#ffcc33'], ['e', .18, .58, .17, .17, 0, '#ffcc33'], ['r', -.04, .06, .08, .72, '#6a3f2c']]
    };
    function oblik(g, lik, x, y, w, tamna) { // tamna: цела играчка у једној боји (сенка)
      (LIK[lik] || LIK.kocka).forEach(function (d) {
        var v = d[0], b = d[d.length - 1], i; g.fillStyle = tamna || b;
        if (v === 'e') el(g, x + d[1] * w, y + d[2] * w, d[3] * w, d[4] * w, d[5]); else if (v === 'r') zao(g, x + d[1] * w, y + d[2] * w, d[3] * w, d[4] * w, Math.min(d[3], d[4]) * w * .2); else { g.beginPath(); for (i = 0; i < d[1].length; i += 2) g[i ? 'lineTo' : 'moveTo'](x + d[1][i] * w, y + d[1][i + 1] * w); g.closePath(); }
        g.fill(); if (!tamna) { g.strokeStyle = LIN; g.lineWidth = .8; g.stroke(); }
      });
    }
    function zid(g, N, kam) {
      var i, r; g.fillStyle = '#5a3834'; g.fillRect(0, 0, kam.w, kam.h); g.save(); g.translate(-kam.x, -kam.y);
      g.fillStyle = '#633f39'; for (i = Math.floor(kam.x / 36); i * 36 < kam.x + kam.w; i++) g.fillRect(i * 36, kam.y, 18, kam.h);
      g.fillStyle = 'rgba(214,150,96,.16)'; for (i = Math.floor(kam.x / 36); i * 36 < kam.x + kam.w; i++) for (r = Math.floor(kam.y / 44); r * 44 < kam.y + kam.h; r++) { krug(g, i * 36 + 9, r * 44 + (i % 2) * 22, 2.4); g.fill(); }
      g.restore();
    }
    function jacina(N, s, L) { if (L.sv === undefined) return 1; var v = s.sv[L.sv]; return v === 0 ? 0 : v < 0 || v > 180 ? 1 : .4 + .45 * v / 180 + .15 * Math.sin(v * .35); }
    function svetla(N, s) { // сва светла која горе: x, y пламена и колико су јака
      var o = []; N.svece.forEach(function (S1, i) { var j = jacina(N, s, { sv: i }); if (j) o.push({ x: S1.x, y: S1.y - T / 2, j: j, sv: i }); }); N.vatre.forEach(function (V, i) { if (s.vt[i]) o.push({ x: V.x, y: V.y - T / 2, j: 1, vt: i }); }); N.fenjeri.forEach(function (F, i) { o.push({ x: S.fenjerX(N, i, s.t), y: F.y, j: 1, fe: i }); }); return o;
    }
    function krugovi(g, N, s, y0, y1, t) { // топло светло на зиду, иза полица
      svetla(N, s).forEach(function (L) { var R = S.SENKA_D * 1.75 * T; if (L.y + R < y0 || L.y - R > y1) return; var gr = g.createRadialGradient(L.x, L.y, 4, L.x, L.y, R * (1 + .01 * Math.sin(t * 8 + L.x))); gr.addColorStop(0, 'rgba(255,214,130,' + (.72 * L.j).toFixed(3) + ')'); gr.addColorStop(.5, 'rgba(255,176,92,' + (.46 * L.j).toFixed(3) + ')'); gr.addColorStop(1, 'rgba(255,160,80,0)'); g.fillStyle = gr; krug(g, L.x, L.y, R); g.fill(); });
    }
    function senke(g, N, s, ef, y0, y1, t) {
      var M = ef.c4.sv = ef.c4.sv || {};
      N.svece.forEach(function (x, i) { if (s.sv[i] === 0) delete M[i]; else if (M[i] === undefined) M[i] = t; });
      N.senke.forEach(function (i) { var p = N.povrsi[i], St = null, j = S.aktivna(N, s, p) ? jacina(N, s, p) : 0, x = (p.x0 + p.x1) / 2, w = p.x1 - p.x0; if (!j || p.y > y1 || p.y < y0) return;
        N.stvari.forEach(function (q) { if (p.tag.indexOf(q.tag + '-') === 0) St = q; });
        g.globalAlpha = j; oblik(g, St.lik, x, p.y, w, '#2a1722'); g.fillStyle = '#2a1722'; zao(g, p.x0, p.y, w, 6, 2); g.fill(); g.strokeStyle = '#ffe2a0'; g.lineWidth = 2; g.lineCap = 'round'; crta(g, p.x0 + 2, p.y + .6, p.x1 - 2, p.y + .6); g.globalAlpha = 1; });
      N.senke.forEach(function (i) { var p = N.povrsi[i], d = p.sv === undefined ? (p.fe === undefined ? 9 : .9) : M[p.sv] === undefined ? 9 : t - M[p.sv]; if (d > 2.4 || p.y > y1 + 60 || p.y < y0 - 60 || !S.aktivna(N, s, p)) return; // зрак од пламена преко играчке до сенке
        var Q = p.fe === undefined ? { x: N.svece[p.sv].x, y: N.svece[p.sv].y - T / 2 } : { x: S.fenjerX(N, p.fe, s.t), y: N.fenjeri[p.fe].y }; g.globalAlpha = Math.min(1, (2.4 - d) / .8) * (p.fe === undefined ? 1 : .5); g.strokeStyle = '#ffe9a8'; g.lineWidth = 1.7; g.lineCap = 'round'; g.setLineDash([1, 5]); g.lineDashOffset = -t * 26; crta(g, Q.x, Q.y, (p.x0 + p.x1) / 2, p.y); g.setLineDash([]); g.lineDashOffset = 0; g.globalAlpha = 1; });
    }
    function igracke(g, N, y0, y1, t) { // мале и у боји, на концу испред зида
      N.stvari.forEach(function (q) { if (q.y > y1 || q.y < y0) return; g.strokeStyle = 'rgba(255,240,214,.7)'; g.lineWidth = 1; crta(g, q.x, q.y + 1, q.x, q.y - 26); g.fillStyle = '#d8b07a'; krug(g, q.x, q.y - 27, 1.8); g.fill(); g.strokeStyle = 'rgba(255,248,226,.9)'; oblik(g, q.lik, q.x, q.y, q.w); });
    }
    function fenjer(g, N, s, y0, y1, t) {
      N.fenjeri.forEach(function (F, i) { var x = S.fenjerX(N, i, s.t), y = F.y; if (y < y0 || y - 80 > y1) return; g.strokeStyle = '#c9a070'; g.lineWidth = 1.6; g.setLineDash([3, 2]); crta(g, F.x, y - 92, x, y - 14); g.setLineDash([]); g.fillStyle = '#7a5030'; krug(g, F.x, y - 92, 3); g.fill();
        sjaj(g, x, y, 24, '255,200,100', 1.6); g.fillStyle = '#ffe9a8'; g.strokeStyle = LIN; g.lineWidth = 1.2; zao(g, x - 7, y - 9, 14, 18, 3); g.fill(); g.stroke(); g.fillStyle = '#ff9a2e'; el(g, x, y + 1, 2.6, 5 + Math.sin(t * 10)); g.fill(); g.fillStyle = '#8a5a30'; zao(g, x - 9, y - 13, 18, 5, 2); g.fill(); g.stroke(); zao(g, x - 9, y + 8, 18, 4, 2); g.fill(); g.stroke(); crta(g, x, y - 9, x, y + 8); });
    }

    // ---------- пријатељи ----------
    function oci(g, x, y, r, d) { g.fillStyle = '#2a1a16'; krug(g, x - d, y, r); g.fill(); krug(g, x + d, y, r); g.fill(); }
    function osmeh(g, x, y, r) { g.strokeStyle = '#2a1a16'; g.lineWidth = 1; g.beginPath(); g.arc(x, y, r, .25, PI - .25); g.stroke(); }
    function prijatelj(g, ko, x, y, t) {
      var i, q; g.lineJoin = g.lineCap = 'round';
      if (ko === 'klica') { q = Math.sin(t * 2) * 1.5; g.fillStyle = '#6b4530'; g.strokeStyle = LIN; g.lineWidth = 1.1; g.beginPath(); g.moveTo(x - 17, y); g.quadraticCurveTo(x, y - 14, x + 17, y); g.closePath(); g.fill(); g.stroke(); g.strokeStyle = '#2f7d34'; g.lineWidth = 6.4; g.beginPath(); g.moveTo(x, y - 6); g.quadraticCurveTo(x - 3, y - 15, x + q, y - 24); g.stroke(); g.strokeStyle = '#8fdc6e'; g.lineWidth = 4.4; g.stroke();
        g.fillStyle = '#7fd15a'; g.strokeStyle = '#2f7d34'; g.lineWidth = 1.1; [-1, 1].forEach(function (k) { el(g, x + q + k * 10, y - 35, 11, 5.6, k * -.5); g.fill(); g.stroke(); }); krug(g, x + q, y - 27, 7.4); g.fill(); g.stroke(); oci(g, x + q, y - 28, 1.1, 2.7); osmeh(g, x + q, y - 26.4, 2.6);
      } else if (ko === 'jabuka') { g.fillStyle = '#8a5f3c'; g.strokeStyle = LIN; g.lineWidth = 1.2; g.beginPath(); g.moveTo(x - 6, y); g.quadraticCurveTo(x - 3, y - 10, x - 3.6, y - 20); g.lineTo(x + 3.6, y - 20); g.quadraticCurveTo(x + 3, y - 10, x + 6, y); g.closePath(); g.fill(); g.stroke();
        var K = [[-11, -25, 9], [11, -25, 9], [0, -23, 9], [-7, -36, 10], [7, -36, 10], [0, -43, 7]], lj = Math.sin(t * 1.2) * .8; g.strokeStyle = '#2f7d34'; g.lineWidth = 2.4; K.forEach(function (k) { krug(g, x + k[0] + lj, y + k[1], k[2]); g.stroke(); }); g.fillStyle = '#6cc04f'; K.forEach(function (k) { krug(g, x + k[0] + lj, y + k[1], k[2]); g.fill(); });
        g.strokeStyle = '#8d182c'; g.lineWidth = .8; [[-13, -23], [12, -26], [-8, -39], [8, -41], [0, -19]].forEach(function (k) { g.fillStyle = '#e5364c'; krug(g, x + k[0] + lj, y + k[1], 3.4); g.fill(); g.stroke(); }); oci(g, x + lj, y - 31, 1.1, 3.4); osmeh(g, x + lj, y - 29, 2.8);
      } else if (ko === 'smesko') { g.strokeStyle = '#3a8a38'; g.lineWidth = 4; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 3, y - 10, x, y - 22); g.stroke(); g.fillStyle = '#6cc04f'; g.strokeStyle = '#2f7d34'; g.lineWidth = .9; el(g, x + 9, y - 9, 8, 3.6, -.5); g.fill(); g.stroke(); el(g, x - 8, y - 6, 8, 3.6, .5); g.fill(); g.stroke(); g.save(); g.translate(x, y - 32); g.rotate(Math.sin(t * 1.4) * .12); suncokretGlava(g, 38, 18, true, 1, t); g.restore();
      } else if (ko === 'senka') { g.fillStyle = '#ffd88a'; g.strokeStyle = '#c98a3a'; g.lineWidth = 1.1; el(g, x, y - 23, 23, 23); g.fill(); g.stroke(); q = Math.sin(t * 2.4) * 1.4; oblik(g, 'zec', x + q, y - 42, 34, '#3a2030'); g.fillStyle = '#fff'; krug(g, x + q + 5, y - 29, 1.6); g.fill(); krug(g, x + q + 10, y - 29, 1.6); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 1; g.beginPath(); g.arc(x + q + 7.4, y - 26.4, 2.4, .25, PI - .25); g.stroke();
      } else return false;
      return true;
    }
    return { leja: leja, stena: stena, posadjena: posadjena, krosnja: krosnja, pupoljak: pupoljak, pcela: pcela, suncokret: suncokret, zid: zid, krugovi: krugovi, senke: senke, igracke: igracke, fenjer: fenjer, prijatelj: prijatelj };
  };
})(typeof window !== 'undefined' ? window : this);

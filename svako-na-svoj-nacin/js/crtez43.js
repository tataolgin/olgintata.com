// 43. ниво „Зрак кроз облак”, скица цртежа: густ облак, ледени кристали, пут зрака и пријатељ „Сунчев прстен”.
// ef.c43 постоји само на слици, правила га не знају: put тачке последњег лета, sev који кристал сија, strana је ли већ улетела са стране, pok кад је кренуо показни лет.
(function (root) {
  'use strict';
  root.Crtez43 = function (A) {
    var PI = Math.PI, LIN = A.LIN, krug = A.krug2, crta = A.crta, sjaj = A.sjaj, slucaj = A.slucaj, lik = A.lik, S = root.Svet, OB = S.OB;
    function ima(O, c, r) { return r >= 0 && r < O.h && c >= 0 && c < O.w && O.red[r].charAt(c) !== ' '; }
    function oblik(g, O, sire, t) { // окна и чупави руб; sire: колико шире, за контуру
      for (var r = 0; r < O.h; r++) for (var c = 0; c < O.w; c++) { if (!ima(O, c, r)) continue; var x = O.x + c * OB, y = O.y + r * OB, i, q, d;
        g.fillRect(x - .5, y - .5, OB + 1, OB + 1);
        for (i = 0; i < 4; i++) { d = 6 + i * 12; q = 8 + slucaj(x * 3 + y + i * 7) * 3.4 + sire + Math.sin(t * .9 + x * .05 + i) * .5;
          if (!ima(O, c, r - 1)) { krug(g, x + d, y + 3, q); g.fill(); } if (!ima(O, c, r + 1)) { krug(g, x + d, y + OB - 3, q); g.fill(); }
          if (!ima(O, c - 1, r)) { krug(g, x + 3, y + d, q); g.fill(); } if (!ima(O, c + 1, r)) { krug(g, x + OB - 3, y + d, q); g.fill(); } } }
    }
    function kristal(g, x, y, z, sev, t) { // издужена ледена плочица, увек под 45 степени
      if (sev > 0) sjaj(g, x, y, 30, '150,230,255', sev / 22 * 1.5);
      g.save(); g.translate(x, y); g.rotate(z === '/' ? -PI / 4 : PI / 4); g.lineJoin = 'round';
      var gr = g.createLinearGradient(0, -5.5, 0, 5.5); gr.addColorStop(0, '#ffffff'); gr.addColorStop(.45, '#c9f2ff'); gr.addColorStop(1, '#4fbbe6'); g.fillStyle = gr; g.strokeStyle = '#0f4f86'; g.lineWidth = 2;
      g.beginPath(); g.moveTo(-25, 0); g.lineTo(-20, -5.4); g.lineTo(20, -5.4); g.lineTo(25, 0); g.lineTo(20, 5.4); g.lineTo(-20, 5.4); g.closePath(); g.fill(); g.stroke();
      g.strokeStyle = 'rgba(15,79,134,.45)'; g.lineWidth = 1; crta(g, -9, -4.6, -5, 4.6); crta(g, 8, -4.6, 12, 4.6); g.strokeStyle = '#fff'; g.lineWidth = 1.5; g.lineCap = 'round'; crta(g, -17, -2.4, -2 + 3 * Math.sin(t * 2 + x), -2.4); g.restore();
    }
    function strela(g, x, y, d, v) { g.save(); g.translate(x, y); g.rotate([0, 0, -PI / 2, PI, PI / 2][d]); g.beginPath(); g.moveTo(v, 0); g.lineTo(-v * .7, -v * .8); g.lineTo(-v * .7, v * .8); g.closePath(); g.fill(); g.restore(); }
    function oblaci(g, N, s, ef, y0, y1, t) {
      var C = ef.c43 || (ef.c43 = { put: [], sev: {} }), i, k;
      N.gusti.forEach(function (O, oi) { if (O.y + O.h * OB < y0 - 20 || O.y > y1 + 20) return; var r, c, x, y;
        g.fillStyle = '#8d7cc4'; oblik(g, O, 1.7, t); var gr = g.createLinearGradient(0, O.y, 0, O.y + O.h * OB); gr.addColorStop(0, '#ece6fb'); gr.addColorStop(1, '#d3c8f0'); g.fillStyle = gr; oblik(g, O, 0, t);
        g.strokeStyle = 'rgba(255,255,255,.92)'; g.lineWidth = 9; g.lineCap = 'butt'; // светли ходници: туда се лети
        for (r = 0; r < O.h; r++) for (c = 0; c < O.w; c++) { if (!ima(O, c, r)) continue; x = O.x + c * OB; y = O.y + r * OB; crta(g, x - (ima(O, c - 1, r) ? 0 : 7), y + OB / 2, x + OB + (ima(O, c + 1, r) ? 0 : 7), y + OB / 2); crta(g, x + OB / 2, y - (ima(O, c, r - 1) ? 0 : 7), x + OB / 2, y + OB + (ima(O, c, r + 1) ? 0 : 7)); }
      });
      if (C.put.length > 1) { g.lineJoin = g.lineCap = 'round'; [['rgba(140,80,255,.35)', 8], ['#8a4bff', 2.6]].forEach(function (q) { g.strokeStyle = q[0]; g.lineWidth = q[1]; g.beginPath(); C.put.forEach(function (p, j) { if (p === null) return; if (!j || C.put[j - 1] === null) g.moveTo(p[0], p[1]); else g.lineTo(p[0], p[1]); }); g.stroke(); }); }
      N.gusti.forEach(function (O, oi) { if (O.y + O.h * OB < y0 - 20 || O.y > y1 + 20) return; for (var r = 0; r < O.h; r++) for (var c = 0; c < O.w; c++) { var z = O.red[r].charAt(c); if (z === '/' || z === '\\') kristal(g, O.x + c * OB + OB / 2, O.y + r * OB + OB / 2, z, C.sev[oi + ',' + c + ',' + r] || 0, t); } });
      var P = s.tlo && !s.kraj ? S.zrakPogled(N, s, ef.zast > 25) : null; // „Лако” цео пут, „Средње” до првог кристала; после 25 s без напретка степен више
      if (P) { g.lineCap = g.lineJoin = 'round'; [['rgba(255,255,255,.95)', 6.4], ['#6a1fd6', 3.6]].forEach(function (q) { g.strokeStyle = q[0]; g.lineWidth = q[1]; g.setLineDash([.1, 8.5]); g.lineDashOffset = -t * 22; g.beginPath(); P.t.forEach(function (p, j) { if (j) g.lineTo(p[0], p[1]); else g.moveTo(p[0], p[1]); }); g.stroke(); });
        g.setLineDash([]); g.lineDashOffset = 0; var e = P.t[P.t.length - 1]; g.fillStyle = '#fff'; strela(g, e[0], e[1], P.d, 9.5); g.fillStyle = '#6a1fd6'; strela(g, e[0], e[1], P.d, 6.8); }
      pokazni(g, N, s, ef, t);
    }
    // показни лет: правило без иједне речи. Док је Љубица на тлу, њен бледи лик скаче под свако окно првог облака, а кроз облак пролети као зрачак.
    // Док први пут стоји поред другог облака, бледи лик једном ушета (доњи ред), једном ускочи (горњи ред). Престаје кад она први пут улети са стране.
    function duz(P) { for (var i = 1, m = 0; i < P.length; i++) m += Math.abs(P[i][0] - P[i - 1][0]) + Math.abs(P[i][1] - P[i - 1][1]); return m; }
    function tacka(P, m) { for (var i = 1; i < P.length; i++) { var dx = P[i][0] - P[i - 1][0], dy = P[i][1] - P[i - 1][1], d = Math.abs(dx) + Math.abs(dy); if (d > 0 && m <= d) return [P[i - 1][0] + dx * m / d, P[i - 1][1] + dy * m / d]; m -= d; } return P[P.length - 1]; }
    function pokazni(g, N, s, ef, t) {
      var C = ef.c43, R = [], O = N.gusti[0], c, r, d, p, uk = 0; if (s.kraj || s.mrtav || s.obs) return;
      if (s.pov < 0 && s.y > N.pocetak.y - 70) { for (c = 0; c < O.w; c++) { for (r = O.h - 1; r >= 0 && !ima(O, c, r); r--); if (r >= 0) R.push({ i: 0, c: c, r: r, d: 2, x: O.x + c * OB + OB / 2, y: N.pocetak.y, yc: O.y + (r + 1) * OB + 17 }); } }
      else if (!C.strana && s.pov >= 0 && (O = N.gusti[1])) { p = N.povrsi[s.pov]; d = Math.abs(p.x1 - O.x) < 10 ? 1 : Math.abs(p.x0 - O.x - O.w * OB) < 10 ? 3 : 0; r = Math.floor((p.y - 17 - O.y) / OB);
        if (d && r > 0 && r < O.h) [r, r - 1].forEach(function (q) { R.push({ i: 1, c: d === 1 ? 0 : O.w - 1, r: q, d: d, x: d === 1 ? O.x : O.x + O.w * OB, y: p.y, yc: q === r ? p.y : O.y + q * OB + OB / 2 + 17 }); }); }
      var kl = R.length ? R[0].i + 1 : 0; if (kl !== C.pokK) { C.pokK = kl; C.pok = t; } if (!kl) return;
      R.forEach(function (q) { var Z = S.zrakPut(N, q.i, q.c, q.r, q.d), e = Z.t[Z.t.length - 1], k = [0, 1, 0, -1, 0][Z.d], v = [0, 0, -1, 0, 1][Z.d]; q.P = Z.t.concat([[e[0] + k * 46, e[1] + v * 46]]); q.L = duz(q.P); q.T = .75 + q.L / 210 + .55; uk += q.T; });
      var u = (t - C.pok) % uk, q, i; for (i = 0; u > R[i].T; i++) u -= R[i].T; q = R[i];
      var sm = q.d === 1 ? 1 : q.d === 3 ? -1 : 0;
      if (u < .75) { var a = Math.max(0, (u - .45) / .3), x = q.x - sm * 46 * (1 - u / .75), y = q.y + (q.yc - q.y) * Math.sin(a * PI / 2); g.globalAlpha = Math.min(.5, u * 3); lik(g, 'ljubica', x, y + .5, { smer: sm || 1, poza: a > 0 && q.yc !== q.y ? 'skok' : sm ? 'hoda' : '', hod: u * 3.7 }); g.globalAlpha = 1; return; }
      var m = (u - .75) * 210; if (m > q.L) return; var kraj = Math.min(1, (q.L - m) / 40), z = tacka(q.P, m); g.lineCap = g.lineJoin = 'round';
      for (i = 9; i > 0; i--) { var b = m - i * 7; if (b < 0) continue; var w = tacka(q.P, b); g.globalAlpha = (1 - i / 10) * .6 * kraj; g.fillStyle = '#8a4bff'; krug(g, w[0], w[1], 5.4 - i * .4); g.fill(); }
      g.globalAlpha = kraj; sjaj(g, z[0], z[1], 24, '160,100,255', 1.5); g.fillStyle = '#fff'; g.strokeStyle = '#6a1fd6'; g.lineWidth = 2.4; krug(g, z[0], z[1], 6.2); g.fill(); g.stroke(); g.globalAlpha = 1;
      O = N.gusti[q.i]; c = Math.floor((z[0] - O.x) / OB); r = Math.floor((z[1] - O.y) / OB); if (ima(O, c, r) && O.red[r].charAt(c) !== '.' && Math.abs(z[0] - O.x - c * OB - OB / 2) + Math.abs(z[1] - O.y - r * OB - OB / 2) < 8) C.sev[q.i + ',' + c + ',' + r] = 16;
    }
    // у сваком кораку игре: памти пут последњег лета и који је кристал синуо
    function korak(N, s, ef) { var C = ef.c43 || (ef.c43 = { put: [], sev: {} }), k; for (k in C.sev) if (C.sev[k] > 0) C.sev[k]--;
      for (k = 0; k < s.dog.length; k++) { if (s.dog[k] === 'zrak') { if (s.obs === 1 || s.obs === 3) C.strana = 1; if (C.kraj === undefined || s.t - C.kraj > 60) C.put = []; else C.put.push(null); } if (s.dog[k] === 'skrenu') C.sev[s.obi + ',' + s.obc + ',' + s.obr] = 22; if (s.dog[k] === 'izleti') C.kraj = s.t; }
      if (s.obs || s.dog.indexOf('izleti') >= 0) C.put.push([s.x, s.y - 17]); }
    function more(g, N, s, kam, t) { // бело море облака испод последњег облака, као у сликовници; иза свега, при дну екрана
      var O = N.gusti[N.gusti.length - 1], k = Math.max(0, Math.min(1, (O.y + O.h * OB + 60 - s.y) / 90)); if (!k) return; var w = kam.w, h = kam.h, i, j;
      for (j = 0; j < 3; j++) { g.globalAlpha = k * (.55 + j * .15); g.fillStyle = ['#e6f1fb', '#f2f8fd', '#ffffff'][j]; var y = h - 62 + j * 20 + (1 - k) * 50; for (i = -1; i < w / 46 + 2; i++) { krug(g, i * 46 + (j % 2) * 23 + Math.sin(t * .25 + j * 2) * 9, y + slucaj(i + j * 31 + 5) * 7, 24 + slucaj(i * 3 + j) * 9); g.fill(); } g.fillRect(0, y + 14, w, h); } g.globalAlpha = 1;
    }
    // пријатељ: Сунце са прстеном; унутрашња ивица црвенкаста, спољна плавичаста
    function prijatelj(g, ko, x, y, t) {
      if (ko !== 'halo') return false; var cy = y - 25 + Math.sin(t * 2) * 1.2, i;
      sjaj(g, x, cy, 40, '255,236,150', 1.3); [['#ef7d57', 18.2], ['#ffd56a', 20.4], ['#cfe6c8', 22.4], ['#6fa2ea', 24.4]].forEach(function (q) { g.strokeStyle = q[0]; g.lineWidth = 2.4; krug(g, x, cy, q[1]); g.stroke(); });
      g.fillStyle = '#ffd23e'; g.strokeStyle = LIN; g.lineWidth = 1.4; krug(g, x, cy, 11); g.fill(); g.stroke(); g.fillStyle = LIN; krug(g, x - 3.8, cy - 1.6, 1.4); g.fill(); krug(g, x + 3.8, cy - 1.6, 1.4); g.fill();
      g.strokeStyle = LIN; g.lineWidth = 1.3; g.lineCap = 'round'; g.beginPath(); g.arc(x, cy + 1.2, 4.4, .25 * PI, .75 * PI); g.stroke(); g.fillStyle = 'rgba(255,120,110,.55)'; krug(g, x - 6.8, cy + 2.2, 1.8); g.fill(); krug(g, x + 6.8, cy + 2.2, 1.8); g.fill(); return true;
    }
    return { oblaci: oblaci, more: more, korak: korak, prijatelj: prijatelj };
  };
})(window);

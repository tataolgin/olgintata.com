// „Свако на свој начин”: цртање. Све се црта у јединицама света; платно је пре позива већ увећано.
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
  function zvezda(g, x, y, r, u) {
    g.beginPath();
    for (var i = 0; i < 8; i++) { var a = u + i * PI / 4, d = i % 2 ? r * .42 : r; g[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * d, y + Math.sin(a) * d); }
    g.closePath();
  }
  function slucaj(i) { var x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
  function sjaj(g, x, y, r, boja, a) { if (a <= 0) return; g.fillStyle = 'rgba(' + boja + ',' + (a * .16).toFixed(3) + ')'; krug2(g, x, y, r); g.fill(); g.fillStyle = 'rgba(' + boja + ',' + (a * .3).toFixed(3) + ')'; krug2(g, x, y, r * .55); g.fill(); }
  function crta(g, x0, y0, x1, y1) { g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); }
  function srce(g, x, y, r) { g.beginPath(); g.moveTo(x, y + r); g.bezierCurveTo(x - r * 2, y - r * .4, x - r * .9, y - r * 1.7, x, y - r * .5); g.bezierCurveTo(x + r * .9, y - r * 1.7, x + r * 2, y - r * .4, x, y + r); g.fill(); }

  // Главе су исечене из цртежа ликова из књига (alat/glave.py). bx, by је брада на сличици, k је размера.
  var GLAVE = { ruzica: { w: 312, h: 305, bx: 150, by: 211, k: .107, iza: true }, zlatko: { w: 236, h: 230, bx: 122, by: 222, k: .1 },
    travka: { w: 315, h: 258, bx: 153, by: 213, k: .116 }, ljubica: { w: 337, h: 357, bx: 165, by: 198, k: .102, iza: true }, belka: { w: 230, h: 186, bx: 115, by: 174, k: .118 }, zarko: { w: 241, h: 216, bx: 115, by: 210, k: .106 } }, BRADA = -20;
  if (typeof Image !== 'undefined') Object.keys(GLAVE).forEach(function (k) { var G = GLAVE[k]; G.s = new Image(); G.s.onload = function () { G.ok = true; if (Crtez.kadStigne) Crtez.kadStigne(); }; G.s.src = 'slike/glava-' + k + '.webp'; });
  // Одећа је као на цртежима из књига: h је хаљина, m је мајица са шортсом.
  var ODECA = {
    ruzica: { h: '#f08a7a', rukav: '#f08a7a', kragna: '#c8434f', kosa: '#8d182c', svetlo: '236,70,92', tacka: '#e5364c' },
    zlatko: { m: '#ffd23e', sorc: '#f2b400', rukav: '#ffd23e', kosa: '#f4c430', svetlo: '255,214,60', tacka: '#ffcc33' },
    travka: { h: '#6dbb45', rukav: '#6dbb45', kragna: '#4c9a36', sorc: '#4a9d3a', kosa: '#1f8a4c', svetlo: '98,190,84', tacka: '#4caf50' },
    ljubica: { h: '#6f55b8', rukav: '#b9a0e8', kragna: '#cdb8f2', kosa: '#5d47a6', svetlo: '160,120,240', tacka: '#9a6cff' },
    belka: { m: '#a9cdea', sorc: '#fdfdfb', rukav: '#a9cdea', kragna: '#ffffff', kosa: '#f4f6fa', svetlo: '255,255,255', tacka: '#ffffff' },
    zarko: { m: '#ffc44a', sorc: '#ee8a2c', rukav: '#ffb347', kosa: '#f08a2e', svetlo: '255,150,50', tacka: '#ff9a2e' }
  };
  // Лик: (x,y) је место где стоје стопала.
  function crtajLika(g, ko, x, y, o) {
    var O = ODECA[ko] || ODECA.zlatko, ruz = ko === 'ruzica', s = o.smer || 1, poza = o.poza, a = Math.sin((o.hod || 0) * PI * 2);
    var koza = '#fcd2ae', ivica = '#3a2230', rukav = O.rukav;
    var G = GLAVE[ko], slicica = G && G.ok;
    var nl = 0, nd = 0, dl = 0, dd = 0, ruL = [-6.6, -11.5], ruD = [6.6, -11.5];
    if (poza === 'hoda') { nl = a * 3.4; nd = -a * 3.4; ruL = [-6.6 - a * 2.6, -11.8]; ruD = [6.6 + a * 2.6, -11.8]; }
    else if (poza === 'skok') { nl = -2.2; nd = 2.2; dl = dd = -2.2; ruL = [-9.5, -24.5]; ruD = [9.5, -24.5]; }
    else if (poza === 'slavi') { ruL = [-10, -26 - Math.abs(a) * 2]; ruD = [10, -26 - Math.abs(a) * 2]; }
    else if (poza === 'osam') { ruL = [-9.5, -15]; ruD = [9.5, -15]; nl = -2; nd = 2; }
    else if (poza === 'lopta') { nl = 2; nd = -2; dl = dd = -4.6; ruL = [-3, -8.6]; ruD = [3, -8.6]; }
    else if (poza === 'mase') { ruD = [10.4, -26.5 - a * 2.2]; }
    else if (poza === 'ceka') { ruL = [-2.4, -12.6]; ruD = [2.4, -12.6]; }
    else if (poza === 'lebdi') { nl = -1.6; nd = 1.6; ruL = [-11, -19 + a]; ruD = [11, -19 - a]; }
    g.save(); g.translate(x, y); g.lineJoin = g.lineCap = 'round';
    function glava(doBrade) { // doBrade: само део изнад браде, да коса која пада низ леђа остане иза тела
      g.save();
      if (doBrade) { g.beginPath(); g.rect(-30, -70, 60, 70 + BRADA + .15); g.clip(); }
      if (s < 0) g.scale(-1, 1);
      g.drawImage(G.s, 0, 0, G.w, G.h, -G.bx * G.k, BRADA - G.by * G.k, G.w * G.k, G.h * G.k);
      g.restore();
    }
    if (slicica) { if (G.iza) glava(false); }
    else if (G && G.iza) { g.fillStyle = O.kosa; g.beginPath(); g.moveTo(-9.6, -30); g.bezierCurveTo(-11.5, -40.5, 11.5, -40.5, 9.6, -30); g.bezierCurveTo(12, -22, 11.6, -14, 9.6, -9); g.lineTo(-9.6, -9); g.bezierCurveTo(-11.6, -14, -12, -22, -9.6, -30); g.closePath(); g.fill(); }
    // ноге и боса стопала
    [[-2.7, nl, dl], [2.7, nd, dd]].forEach(function (n) {
      var x1 = n[0] + n[1], y1 = -2.2 + n[2];
      g.strokeStyle = ivica; g.lineWidth = 4.2; crta(g, n[0], -9, x1, y1);
      g.strokeStyle = koza; g.lineWidth = 2.8; crta(g, n[0], -9, x1, y1);
      if (ruz) { g.strokeStyle = '#fdfdf8'; g.lineWidth = 2.9; g.lineCap = 'butt'; crta(g, n[0], -9, n[0] + n[1] * .62, -9 + (y1 + 9) * .62); g.lineCap = 'round'; } // беле хеланке
      else if (ko === 'travka') { g.strokeStyle = O.sorc; g.lineWidth = 3.4; g.lineCap = 'butt'; crta(g, n[0], -9, n[0] + n[1] * .25, -9 + (y1 + 9) * .25); g.lineCap = 'round'; } // зелени шортс вири испод тунике
      g.fillStyle = koza; g.strokeStyle = ivica; g.lineWidth = .8; elipsa(g, x1 + s * .8, -1.3 + n[2], 2.6, 1.5); g.fill(); g.stroke();
    });
    if (O.h) { // хаљина: Ружичина боје лососа са пругама по сукњи, Травкина зелена туника са џепом, Љубичина на усправне пруге
      var halj = function () { g.beginPath(); g.moveTo(-4.4, -20.8); g.lineTo(4.4, -20.8); g.quadraticCurveTo(5.9, -20.6, 6, -18.6); g.lineTo(8, -8.4); g.quadraticCurveTo(8.1, -6.8, 6.4, -6.8); g.lineTo(-6.4, -6.8); g.quadraticCurveTo(-8.1, -6.8, -8, -8.4); g.lineTo(-6, -18.6); g.quadraticCurveTo(-5.9, -20.6, -4.4, -20.8); g.closePath(); };
      g.fillStyle = O.h; g.strokeStyle = ivica; g.lineWidth = 1.05; halj(); g.fill(); g.stroke();
      g.save(); halj(); g.clip();
      if (ruz) { g.fillStyle = '#fbd3c8'; g.fillRect(-9, -13.4, 18, 7); g.strokeStyle = '#d2475a'; g.lineWidth = 1; [-12.4, -10.2, -8].forEach(function (yy) { crta(g, -9, yy, 9, yy); }); }
      else if (ko === 'ljubica') { g.strokeStyle = '#b9a0e8'; g.lineWidth = 1.5; [-5.6, -1.9, 1.9, 5.6].forEach(function (xx) { crta(g, xx * .7, -21, xx * 1.25, -6.5); }); }
      else { g.strokeStyle = '#4c9a36'; g.lineWidth = .7; g.strokeRect(1.2, -15.4, 3, 2.6); g.fillStyle = '#3f8a30'; elipsa(g, 2.7, -16.2, 1.1, .7, -.6); g.fill(); }
      g.restore();
      g.fillStyle = O.kragna; g.strokeStyle = ivica; g.lineWidth = .6; [-1, 1].forEach(function (q) { elipsa(g, q * 2.1, -19.8, 2.3, 1.5, q * .35); g.fill(); g.stroke(); });
    } else { // мајица и шортс: Златкова жута са сунцем, Жаркова на пруге, Белкина плава са белом крагном
      g.fillStyle = O.sorc; g.strokeStyle = ivica; g.lineWidth = 1.05; zaobljen(g, -5.7, -11.6, 11.4, 5.6, 1.8); g.fill(); g.stroke();
      g.lineWidth = .8; crta(g, 0, -8.2, 0, -6.2);
      g.fillStyle = O.m; g.lineWidth = 1.05; zaobljen(g, -5.6, -20.6, 11.2, 10.8, 3.6); g.fill(); g.stroke();
      if (ko === 'zarko') { g.save(); zaobljen(g, -5.6, -20.6, 11.2, 10.8, 3.6); g.clip(); g.strokeStyle = '#f08a2e'; g.lineWidth = 1.5; [-18.4, -15.4, -12.4].forEach(function (yy) { crta(g, -7, yy, 7, yy); }); g.restore(); }
      else if (ko === 'belka') { g.fillStyle = O.kragna; g.strokeStyle = ivica; g.lineWidth = .6; [-1, 1].forEach(function (q) { elipsa(g, q * 2.1, -19.8, 2.3, 1.5, q * .35); g.fill(); g.stroke(); }); }
      else { g.fillStyle = '#ff9a2e'; krug2(g, 0, -15, 1.9); g.fill(); g.strokeStyle = '#ff9a2e'; g.lineWidth = .7;
        for (var i = 0; i < 8; i++) { var u = i * PI / 4; crta(g, Math.cos(u) * 2.7, -15 + Math.sin(u) * 2.7, Math.cos(u) * 3.7, -15 + Math.sin(u) * 3.7); } }
    }
    if (slicica) glava(G.iza);
    else { g.fillStyle = koza; g.strokeStyle = ivica; g.lineWidth = 1.3; elipsa(g, 0, -28.6, 8.5, 8); g.fill(); g.stroke();
      g.fillStyle = '#2a1a20'; krug2(g, -3.2 + s * 1.1, -28.2, 1.25); g.fill(); krug2(g, 3.2 + s * 1.1, -28.2, 1.25); g.fill();
      g.fillStyle = O.kosa; g.beginPath(); g.moveTo(-8.9, -27.6); g.bezierCurveTo(-10.6, -39, 10.6, -39, 8.9, -27.6); g.quadraticCurveTo(4, -33.5, -8.9, -27.6); g.closePath(); g.fill(); }
    [[ruL, -5], [ruD, 5]].forEach(function (q) { // руке: кратак рукав, па гола рука
      var r = q[0], sx = q[1];
      g.strokeStyle = ivica; g.lineWidth = 3.7; crta(g, sx, -18.3, r[0], r[1]);
      g.strokeStyle = koza; g.lineWidth = 2.5; crta(g, sx, -18.3, r[0], r[1]);
      g.strokeStyle = rukav; g.lineWidth = 2.7; crta(g, sx, -18.3, sx + (r[0] - sx) * .4, -18.3 + (r[1] + 18.3) * .4);
      g.fillStyle = koza; g.strokeStyle = ivica; g.lineWidth = .8; krug2(g, r[0], r[1], 1.8); g.fill(); g.stroke();
    });
    g.restore();
  }

  // ---------- боје по добу дана: зора (Ружица), јутро (Златко), преподне (обоје) ----------
  var TEME = {
    zora: { n1: '#8d9fd6', n2: '#ffc9b4', sunce: '#ff8f7a', b1: '#d9a9b6', b2: '#c08fa4', zid: '#8f7f8a', zidT: '#74636f', stena: '#b3a5a6', stenaT: '#7d6d74', trava: '#86b56f', travaT: '#5e9150', zemlja: '#a98468', zemljaT: '#86654e' },
    jutro: { n1: '#6fbdf3', n2: '#fff1c9', sunce: '#ffd23e', b1: '#b9e2a8', b2: '#8ecf82', zid: '#8a9a6a', zidT: '#6f8054', stena: '#b9b2a4', stenaT: '#8a8172', trava: '#6cbf4e', travaT: '#3f8f3c', zemlja: '#b98250', zemljaT: '#93633a' },
    suma: { n1: '#7cc7e8', n2: '#e9f7d0', sunce: '#ffe066', b1: '#9fd18f', b2: '#6fb86a', zid: '#6f8f5e', zidT: '#56744a', stena: '#a9ad98', stenaT: '#7c8270', trava: '#5fb347', travaT: '#37843a', zemlja: '#a5774a', zemljaT: '#7f5935' },
    podne: { n1: '#3f9be8', n2: '#d5efff', sunce: '#fff07a', b1: '#bfe3ae', b2: '#95cf8c', zid: '#8d9b7c', zidT: '#707e62', stena: '#b6aea6', stenaT: '#857b74', trava: '#74c456', travaT: '#439442', zemlja: '#b58355', zemljaT: '#8f623e' },
    popodne: { n1: '#5fa8e6', n2: '#ffe9c2', sunce: '#ffd257', b1: '#c5dba0', b2: '#9cc581', zid: '#8f9a74', zidT: '#727c5a', stena: '#b8ae9f', stenaT: '#877c6e', trava: '#72bb50', travaT: '#458c3e', zemlja: '#b17d50', zemljaT: '#8a5e3a' },
    sneg: { n1: '#9fc4e8', n2: '#f2f8ff', sunce: '#fff5c9', b1: '#e6eef7', b2: '#cfdcec', zid: '#a9b4c2', zidT: '#8a96a6', stena: '#b9c2cf', stenaT: '#8e98a8', trava: '#ffffff', travaT: '#c9d6e6', zemlja: '#dfe8f2', zemljaT: '#b7c4d6', sneg: 1 },
    vece: { n1: '#6a5aa8', n2: '#ffb36b', sunce: '#ff8a3c', b1: '#b9778a', b2: '#8f5f7a', zid: '#7a6470', zidT: '#614e5a', stena: '#a8929a', stenaT: '#7a6670', trava: '#7da55f', travaT: '#577f47', zemlja: '#96705a', zemljaT: '#755443' },
    suton: { n1: '#4d4a8f', n2: '#f29a7a', sunce: '#ffb05c', b1: '#c9bfd6', b2: '#a79cc0', zid: '#8c8aa6', zidT: '#6f6d8a', stena: '#c3c6d6', stenaT: '#9096ac', trava: '#f4f6fb', travaT: '#c2cadb', zemlja: '#d5dbe8', zemljaT: '#aab3c6', sneg: 1 },
    sumrak: { n1: '#3b3f7a', n2: '#b98aa8', sunce: '#ffd9a0', b1: '#7d7fa6', b2: '#5f6390', zid: '#62607c', zidT: '#4c4a63', stena: '#8f8fa6', stenaT: '#6b6b84', trava: '#6f9a6a', travaT: '#4b7550', zemlja: '#7d6a66', zemljaT: '#5f4f4d' },
    noc: { n1: '#141a44', n2: '#3d3f7a', sunce: '#f4f1d0', b1: '#2c3166', b2: '#232750', zid: '#3a3a5c', zidT: '#2a2a46', stena: '#7f84a8', stenaT: '#5b5f82', trava: '#5f8f78', travaT: '#3f6b5a', zemlja: '#5a5470', zemljaT: '#433e58', noc: 1 },
    kuca: { n1: '#d6b99a', n2: '#c9a98a', sunce: '#fff', b1: '#c9a98a', b2: '#c9a98a', zid: '#8a6a58', zidT: '#6b4f40', stena: '#b57b48', stenaT: '#7a5030', trava: '#d29a62', travaT: '#7a5030', zemlja: '#a06a40', zemljaT: '#7a5030' },
    pozoriste: { n1: '#5a3834', n2: '#5a3834', sunce: '#fff', b1: '#5a3834', b2: '#5a3834', zid: '#4a2c2c', zidT: '#341d20', stena: '#b57b48', stenaT: '#7a5030', trava: '#a86f42', travaT: '#6b4428', zemlja: '#7d4f34', zemljaT: '#5c3826' },
    prepodne: { n1: '#5aaeee', n2: '#e2f3ff', sunce: '#ffdf5e', b1: '#b3dcb6', b2: '#86c58e', zid: '#8c9478', zidT: '#6e7760', stena: '#b6aea6', stenaT: '#857b74', trava: '#69ba52', travaT: '#3e8a3f', zemlja: '#b27e52', zemljaT: '#8c5f3c' }
  };
  var P = TEME.zora, LIN = '#4b2e2b';

  var sunceU = .5; // где је сунце на небу у нивоу „Подне на пољу” (0 лево, 1 десно)
  function pozadina(g, N, kam, t, s) {
    if (N.mrak) { C3.soba(g, N, s, kam, t); return; }
    if (N.stvari.length) { C4.zid(g, N, kam); return; }
    if (N.pekmez.length) { C8.kuhinja(g, N, kam, t); return; }
    var w = kam.w, h = kam.h, i, x, gr = g.createLinearGradient(0, 0, 0, h), dub = (N.H - kam.y - h) / Math.max(1, N.H);
    gr.addColorStop(0, P.n1); gr.addColorStop(1, P.n2); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    var tm = N.opis.tema, sy = h * (tm === 'vece' || tm === 'suton' || tm === 'sumrak' ? .5 : .3) + dub * 60, sx = w * (tm === 'zora' || tm === 'vece' || tm === 'suton' || tm === 'noc' ? .72 : tm === 'podne' ? .5 : .26);
    if (P.noc) { g.fillStyle = '#fff'; for (i = 0; i < 46; i++) { g.globalAlpha = .35 + .5 * Math.abs(Math.sin(t * (.6 + slucaj(i) * .9) + i)); krug2(g, slucaj(i + 3) * w, slucaj(i + 77) * h * .9, .6 + slucaj(i + 30) * 1.1); g.fill(); } g.globalAlpha = 1;
      sjaj(g, sx, sy, 40, '230,232,255', 1.2); g.fillStyle = P.sunce; krug2(g, sx, sy, 15); g.fill(); g.fillStyle = 'rgba(190,188,160,.5)'; krug2(g, sx - 4, sy - 3, 3.2); g.fill(); krug2(g, sx + 5, sy + 4, 2.2); g.fill(); }
    else if (N.podne) sunceU = C3.suncePodne(g, N, s, kam, t);
    else if (N.gusti.length && s && s.y < N.cilj.y + 200) C43.more(g, N, s, kam, t); // при врху је Сунце пријатељ, па се оно у позадини више не црта
    else if (!N.duge.length) { if (N.gusti.length && s) C43.more(g, N, s, kam, t); sjaj(g, sx, sy, 46, '255,236,170', 1.5); g.fillStyle = P.sunce; krug2(g, sx, sy, 16); g.fill();
      g.strokeStyle = P.sunce; g.lineWidth = 2.2; g.lineCap = 'round';
      for (i = 0; i < 10; i++) { var u = i * PI / 5 + t * .12; crta(g, sx + Math.cos(u) * 20, sy + Math.sin(u) * 20, sx + Math.cos(u) * 26, sy + Math.sin(u) * 26); } }
    g.fillStyle = P.noc ? '#8f93c4' : '#fff';
    for (i = 0; i < 5; i++) { x = ((i * 170 + 40 + t * 3) % (w + 200)); x -= 100; var y = (40 + (i * 53) % 120 - kam.y * .1) % (h + 60); if (y < -30) y += h + 60;
      g.globalAlpha = P.noc ? .3 : .75; elipsa(g, x, y, 30, 10); g.fill(); elipsa(g, x + 20, y - 7, 20, 10); g.fill(); elipsa(g, x - 18, y - 4, 16, 8); g.fill(); }
    g.globalAlpha = 1;
    [[.18, P.b1, .74, 26, .013, .031], [.3, P.b2, .9, 18, .019, .043]].forEach(function (b) { // далека брда: што се више попнемо, то су ниже
      g.fillStyle = b[1]; g.beginPath(); g.moveTo(0, h + 2);
      var y0 = h * b[2] + dub * h * b[0] * 2.2;
      for (x = 0; x <= w + 12; x += 12) g.lineTo(x, y0 + Math.sin((x + kam.x) * b[4]) * b[3] + Math.sin((x + kam.x) * b[5] + 2) * b[3] * .5);
      g.lineTo(w + 12, h + 2); g.closePath(); g.fill();
    });
  }
  // стене лево и десно од стазе, кад је екран шири од нивоа
  function zidovi(g, N, kam) {
    [[kam.x - 4, 0], [N.W, kam.x + kam.w + 4]].forEach(function (z, j) {
      if (z[1] - z[0] < 1) return;
      g.fillStyle = P.zid; g.fillRect(z[0], kam.y - 4, z[1] - z[0], kam.h + 8);
      g.strokeStyle = P.zidT; g.lineWidth = 1.6; g.lineCap = 'round';
      var r0 = Math.floor(kam.y / 40) - 1, r1 = Math.ceil((kam.y + kam.h) / 40) + 1;
      for (var r = r0; r <= r1; r++) for (var c = 0; c < 6; c++) { var q = slucaj(r * 13 + c * 7 + j * 101), x = j ? N.W + 8 + c * 34 + q * 16 : -18 - c * 34 - q * 16; if (x < z[0] - 20 || x > z[1] + 20) continue; var y = r * 40 + slucaj(r * 5 + c) * 30; crta(g, x, y, x + 12 + q * 10, y + (q - .5) * 6); }
      g.fillStyle = P.zidT; g.fillRect(j ? N.W : -3, kam.y - 4, 3, kam.h + 8);
    });
  }
  function tlo(g, N, kam) {
    var y = (N.h - 2) * T;
    g.fillStyle = P.zemlja; g.fillRect(kam.x - 4, y, kam.w + 8, 2 * T + Math.max(0, kam.y + kam.h - N.H) + 4);
    g.fillStyle = P.zemljaT; if (N.stvari.length) for (var d = 0; d < 3; d++) g.fillRect(kam.x - 4, y + 16 + d * 13, kam.w + 8, 1.4); else for (var i = 0; i < 40; i++) { krug2(g, slucaj(i) * (N.W + 200) - 100, y + 14 + slucaj(i + 60) * 30, 1.6 + slucaj(i + 9) * 1.6); g.fill(); }
    g.fillStyle = P.trava; g.fillRect(kam.x - 4, y, kam.w + 8, 7); g.fillStyle = P.travaT; g.fillRect(kam.x - 4, y + 6, kam.w + 8, 1.6);
  }
  function pahulje(g, kam, t) { g.fillStyle = 'rgba(255,255,255,.85)'; for (var i = 0; i < 34; i++) { var x = kam.x + ((slucaj(i) * (kam.w + 40) + Math.sin(t * .7 + i) * 14) % (kam.w + 40)) - 20, y = kam.y + ((slucaj(i + 50) * kam.h + t * (14 + slucaj(i + 9) * 16)) % (kam.h + 20)) - 10; krug2(g, x, y, .9 + slucaj(i + 20) * 1.1); g.fill(); } }
  function busen(g, x0, x1, y) { g.fillStyle = P.trava; for (var x = x0 + 3; x < x1 - 2; x += 7) { g.beginPath(); g.moveTo(x - 2.4, y + .5); g.lineTo(x - .6 + slucaj(x) * 1.6, y - 3.4 - slucaj(x + 3) * 1.8); g.lineTo(x + 2.4, y + .5); g.closePath(); g.fill(); } }
  function polica(g, p) {
    var w = p.x1 - p.x0;
    if (p.vrsta === 'put') { // пољски пут на подзиду
      g.fillStyle = P.zemljaT; g.strokeStyle = LIN; g.lineWidth = 1.2; zaobljen(g, p.x0, p.y, w, 11, 3); g.fill(); g.stroke();
      g.fillStyle = '#e0c48f'; zaobljen(g, p.x0 + .6, p.y + .6, w - 1.2, 5, 2.4); g.fill();
      g.strokeStyle = 'rgba(120,84,48,.55)'; g.lineWidth = 1; g.setLineDash([7, 5]); crta(g, p.x0 + 5, p.y + 3.2, p.x1 - 5, p.y + 3.2); g.setLineDash([]);
      g.fillStyle = 'rgba(0,0,0,.14)'; for (var x = p.x0 + 9; x < p.x1 - 6; x += 17) { elipsa(g, x, p.y + 8.2, 3.2, 1.4); g.fill(); }
    } else if (p.vrsta === 'trava') {
      g.fillStyle = P.zemlja; g.strokeStyle = LIN; g.lineWidth = 1.2; zaobljen(g, p.x0, p.y, w, 10, 4); g.fill(); g.stroke();
      g.fillStyle = P.trava; zaobljen(g, p.x0 + .6, p.y + .6, w - 1.2, 4.4, 2.2); g.fill(); busen(g, p.x0, p.x1, p.y);
    } else if (p.vrsta === 'drvo') C3.daska(g, p);
    else if (p.vrsta === 'sneg') { // стена под снегом
      g.fillStyle = P.stena; g.strokeStyle = LIN; g.lineWidth = 1.2;
      g.beginPath(); g.moveTo(p.x0 + 2, p.y + 2); g.lineTo(p.x1 - 2, p.y + 2); g.lineTo(p.x1 - 6, p.y + 11); g.lineTo(p.x0 + w * .5, p.y + 9); g.lineTo(p.x0 + 6, p.y + 11.5); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = '#fff'; g.strokeStyle = '#9fb2cc'; g.lineWidth = 1; g.beginPath(); g.moveTo(p.x0 - 1, p.y + 3.4);
      g.quadraticCurveTo(p.x0 - 1, p.y - .6, p.x0 + 4, p.y - .4); g.lineTo(p.x1 - 4, p.y - .4); g.quadraticCurveTo(p.x1 + 1, p.y - .6, p.x1 + 1, p.y + 3.4);
      for (var sx = p.x1 - 4; sx > p.x0 + 2; sx -= 8) g.quadraticCurveTo(sx, p.y + 6.4 + slucaj(sx) * 1.6, sx - 4, p.y + 4); g.closePath(); g.fill(); g.stroke();
    } else { // стена
      g.fillStyle = P.stena; g.strokeStyle = LIN; g.lineWidth = 1.2;
      g.beginPath(); g.moveTo(p.x0 + 2, p.y); g.lineTo(p.x1 - 2, p.y); g.quadraticCurveTo(p.x1 + 1, p.y + 1, p.x1 - 1.5, p.y + 6); g.lineTo(p.x1 - 7, p.y + 11); g.lineTo(p.x0 + w * .55, p.y + 9); g.lineTo(p.x0 + 6, p.y + 11.5); g.lineTo(p.x0 + 1.5, p.y + 6); g.quadraticCurveTo(p.x0 - 1, p.y + 1, p.x0 + 2, p.y); g.closePath(); g.fill(); g.stroke();
      g.strokeStyle = P.stenaT; g.lineWidth = 1; crta(g, p.x0 + 6, p.y + 5, p.x0 + w * .4, p.y + 5.6); crta(g, p.x0 + w * .6, p.y + 4.4, p.x1 - 6, p.y + 5);
      g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(p.x0 + 3, p.y + .8, w - 6, 1.4);
    }
  }
  // маглени степеник: stanje 0 спава (једва се назире), -1 или >0 је будан; пред крај трепери
  function magleni(g, p, stanje, t) {
    var w = p.x1 - p.x0, x, n = Math.max(2, Math.round(w / 9));
    if (stanje === 0) {
      g.globalAlpha = .6 + .1 * Math.sin(t * 2 + p.x0); g.strokeStyle = '#fff'; g.lineWidth = 1.5; g.setLineDash([3, 4]); zaobljen(g, p.x0 + 1, p.y, w - 2, 8, 4); g.stroke(); g.setLineDash([]); g.globalAlpha = 1; return;
    }
    var a = stanje > 0 && stanje < 110 ? (.45 + .45 * Math.abs(Math.sin(stanje * .16))) : 1;
    g.globalAlpha = a;
    sjaj(g, (p.x0 + p.x1) / 2, p.y + 4, w * .62 + 6, '236,84,104', .9);
    g.fillStyle = '#f6c7cc'; g.strokeStyle = '#c8546a'; g.lineWidth = 1.1;
    g.beginPath(); g.moveTo(p.x0 + 4, p.y + .4); g.lineTo(p.x1 - 4, p.y + .4);
    for (var i = 0; i <= n; i++) { x = p.x1 - 2 - (w - 4) * i / n; g.quadraticCurveTo(x + (w - 4) / n * .5 + (i ? 0 : 3), p.y + 12 + (i % 2) * 2.4, x, p.y + 6.6); }
    g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#fff'; zaobljen(g, p.x0 + 3, p.y + .4, w - 6, 3.4, 1.7); g.fill();
    g.globalAlpha = 1;
  }
  function zito(g, z, t, spreda) { // жуто жито: задњи ред иза лика, предњи испред
    var x, i = 0;
    for (x = z.x0 + (spreda ? 5 : 2); x < z.x1 - 1; x += 6, i++) {
      var q = slucaj(x * .7 + (spreda ? 9 : 0)), vis = (spreda ? 17 : 30) + q * 9, nj = Math.sin(t * 1.6 + x * .09) * 2.2;
      g.strokeStyle = spreda ? '#e9b82a' : '#f3cc4a'; g.lineWidth = 1.5; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, z.y1); g.quadraticCurveTo(x + nj * .4, z.y1 - vis * .6, x + nj, z.y1 - vis); g.stroke();
      g.fillStyle = spreda ? '#f6c93a' : '#ffdf63'; elipsa(g, x + nj, z.y1 - vis - 2.6, 1.9, 4.2, nj * .05); g.fill();
    }
  }
  // кола са сеном: x је средина, y је пут. vidi: возач је видео дете и стао, па је сено степеник.
  function kola(g, x, y, smer, vidi, vozi, t, vis) {
    var ok = vozi ? t * 7 : 0;
    g.save(); g.translate(x, y);
    // магаре које вуче кола
    g.save(); g.scale(smer, 1); g.translate(39, 0);
    var kor = vozi ? Math.sin(t * 9) * 2.4 : 0;
    g.strokeStyle = '#6d5a4e'; g.lineWidth = 2.6; g.lineCap = 'round'; crta(g, -6, -10, -6 - kor, -1); crta(g, -3, -10, -3 + kor, -1); crta(g, 5, -10, 5 + kor, -1); crta(g, 8, -10, 8 - kor, -1);
    g.fillStyle = '#9a877a'; g.strokeStyle = LIN; g.lineWidth = 1; elipsa(g, 1, -13, 10.5, 5.6); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(7, -16); g.lineTo(12, -24); g.lineTo(17.5, -21.5); g.lineTo(15.4, -16.4); g.lineTo(10, -11.6); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#e9ddd0'; elipsa(g, 16.4, -19.6, 2.6, 2, .5); g.fill();
    g.fillStyle = '#9a877a'; g.beginPath(); g.moveTo(11, -23.4); g.lineTo(9.6, -31); g.lineTo(13, -25); g.closePath(); g.fill(); g.stroke(); g.beginPath(); g.moveTo(13, -24.6); g.lineTo(13.6, -31.6); g.lineTo(15.4, -24); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#fff'; krug2(g, 13.6, -21.6, vidi ? 2 : 1.5); g.fill(); g.fillStyle = '#2a1a16'; krug2(g, 14 + (vidi ? .3 : 0), -21.6, .9); g.fill();
    g.strokeStyle = '#6d5a4e'; g.lineWidth = 1.4; crta(g, -9.6, -14, -13, -8);
    g.strokeStyle = '#7a5230'; g.lineWidth = 1.6; crta(g, -12, -11.4, 3, -11.4);
    g.restore();
    // сено
    g.fillStyle = '#ecc54f'; g.strokeStyle = '#a8801f'; g.lineWidth = 1.2;
    g.beginPath(); g.moveTo(-25, -15); g.bezierCurveTo(-29, -30, -25, -vis + 1, -19, -vis); g.lineTo(19, -vis); g.bezierCurveTo(25, -vis + 1, 29, -30, 25, -15); g.closePath(); g.fill(); g.stroke();
    g.strokeStyle = '#c99a2c'; g.lineWidth = 1; for (var i = 0; i < 12; i++) { var hx = -20 + slucaj(i) * 40, hy = -18 - slucaj(i + 20) * (vis - 26); crta(g, hx, hy, hx + 5 * (slucaj(i + 5) - .5), hy - 4 - slucaj(i + 8) * 3); }
    if (vidi) { g.strokeStyle = '#fff7c2'; g.lineWidth = 2.4; g.lineCap = 'round'; crta(g, -17, -vis + .2, 17, -vis + .2); }
    // корито и точкови
    g.fillStyle = '#b07a44'; g.strokeStyle = LIN; g.lineWidth = 1.1; zaobljen(g, -26, -17, 52, 6.5, 1.6); g.fill(); g.stroke();
    g.strokeStyle = '#7a5230'; g.lineWidth = 1.8; crta(g, -24, -17, -26, -27); crta(g, 24, -17, 26, -27);
    [-15, 15].forEach(function (wx) {
      g.fillStyle = '#8a5a30'; g.strokeStyle = LIN; g.lineWidth = 1.2; krug2(g, wx, -6.6, 6.6); g.fill(); g.stroke();
      g.strokeStyle = '#5a381c'; g.lineWidth = 1; for (var j = 0; j < 4; j++) { var u = ok * smer + j * PI / 4; crta(g, wx + Math.cos(u) * 5.4, -6.6 + Math.sin(u) * 5.4, wx - Math.cos(u) * 5.4, -6.6 - Math.sin(u) * 5.4); }
      g.fillStyle = '#d8b07a'; krug2(g, wx, -6.6, 1.6); g.fill();
    });
    g.restore();
  }
  // стабљика: од земље до листа на ком се стоји. h = 0 је младица која чека Травку.
  function stabljika(g, B, h, t) {
    var x = B.x, y = B.y, i;
    if (h <= 0.5) {
      sjaj(g, x, y - 5, 13, '120,210,90', .8 + .5 * Math.sin(t * 3));
      g.strokeStyle = '#3f8f3c'; g.lineWidth = 1.8; g.lineCap = 'round'; crta(g, x, y, x, y - 6);
      g.fillStyle = '#7fd15a'; g.strokeStyle = '#3f8f3c'; g.lineWidth = .9; elipsa(g, x - 4.4, y - 7.4, 4.6, 2.4, .5); g.fill(); g.stroke(); elipsa(g, x + 4.4, y - 7.4, 4.6, 2.4, -.5); g.fill(); g.stroke();
      return;
    }
    var vy = y - h, nj = Math.sin(t * 1.3 + x) * 1.2;
    g.strokeStyle = '#2f7d34'; g.lineWidth = 4.4; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + 5 + nj, y - h * .35, x - 5 + nj, y - h * .7, x, vy + 3); g.stroke();
    g.strokeStyle = '#58b548'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + 5 + nj, y - h * .35, x - 5 + nj, y - h * .7, x, vy + 3); g.stroke();
    g.fillStyle = '#6cc04f'; g.strokeStyle = '#2f7d34'; g.lineWidth = .9;
    for (i = 1; i * 26 < h - 10; i++) { var ly = y - i * 26, q = i % 2 ? 1 : -1; elipsa(g, x + q * 8 + nj * .5, ly, 7, 3, q * -.45); g.fill(); g.stroke(); }
    g.fillStyle = '#7fd15a'; g.strokeStyle = '#2f7d34'; g.lineWidth = 1.2;
    g.beginPath(); g.moveTo(x - 20, vy + .6); g.quadraticCurveTo(x, vy - 2.4, x + 20, vy + .6); g.quadraticCurveTo(x + 10, vy + 9, x, vy + 6.4); g.quadraticCurveTo(x - 10, vy + 9, x - 20, vy + .6); g.closePath(); g.fill(); g.stroke();
    g.strokeStyle = '#4ea340'; g.lineWidth = .9; crta(g, x - 15, vy + 1.6, x + 15, vy + 1.6);
  }
  // цвет на ком се стоји: жут; на правом Љубица наслика љубичасте шаре. stanje < 0: увео.
  function cvet(g, p, stanje, sara, t) {
    var cx = (p.x0 + p.x1) / 2, w = p.x1 - p.x0, y = p.y, n = Math.max(3, Math.round(w / 9)), i, uveo = stanje < 0;
    g.save(); g.translate(cx, y); if (uveo) { g.rotate(.5); g.globalAlpha *= .45; } else if (stanje > 0) g.rotate(Math.sin(stanje * 1.3) * .08);
    g.strokeStyle = '#3f8f3c'; g.lineWidth = 2.2; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, 5); g.quadraticCurveTo(3, 13, -2, 22); g.stroke();
    g.fillStyle = '#58b548'; g.strokeStyle = '#2f7d34'; g.lineWidth = .8; elipsa(g, 5, 15, 5.4, 2.2, -.5); g.fill(); g.stroke();
    if (sara && !uveo) sjaj(g, 0, 3, w * .6 + 6, '160,110,255', 1 + .3 * Math.sin(t * 4 + cx));
    g.fillStyle = '#58b548'; g.beginPath(); g.moveTo(-w * .34, 3); g.quadraticCurveTo(0, 12, w * .34, 3); g.closePath(); g.fill(); g.stroke();
    for (i = 0; i < n; i++) { var px = -w / 2 + w * (i + .5) / n;
      g.fillStyle = '#ffd84a'; g.strokeStyle = '#b98a12'; g.lineWidth = .9; zaobljen(g, px - w / n * .5 + .4, .2, w / n - .8, 6.4, 2.6); g.fill(); g.stroke();
      if (sara && !uveo) { g.strokeStyle = '#7a3fe0'; g.lineWidth = 1.5; var d = px < 0 ? 1 : px > 0 ? -1 : 0; crta(g, px - d * 1.6, 1.6, px + d * 1.6, 5); } }
    if (sara && !uveo) { g.fillStyle = '#7a3fe0'; g.beginPath(); g.moveTo(-3.4, -2.2); g.lineTo(3.4, -2.2); g.lineTo(0, 1.6); g.closePath(); g.fill(); }
    g.restore();
  }
  // облак: чврст за све осим за Љубицу. Црта се преко ликова, мало провидан.
  function oblak(g, ob, t) {
    var x0 = ob.c0 * T, x1 = (ob.c1 + 1) * T, y0 = ob.r0 * T, y1 = (ob.r1 + 1) * T, x, i = 0;
    g.fillStyle = P.noc ? 'rgba(206,212,240,.9)' : 'rgba(255,255,255,.9)';
    zaobljen(g, x0 - 2, y0 + 3, x1 - x0 + 4, y1 - y0 - 6, 9); g.fill();
    for (x = x0 + 8; x < x1 - 2; x += 15, i++) { var q = slucaj(x + ob.r0), pm = Math.sin(t * .8 + x * .1) * 1.2; elipsa(g, x, y0 + 4 + pm, 11 + q * 4, 7 + q * 2); g.fill(); elipsa(g, x + 5, y1 - 4 - pm, 11 + q * 4, 6 + q * 2); g.fill(); }
    g.strokeStyle = 'rgba(150,170,205,.55)'; g.lineWidth = 1.1; g.lineCap = 'round';
    for (x = x0 + 12; x < x1 - 10; x += 30) { g.beginPath(); g.arc(x, y0 + 9, 6, PI * 1.1, PI * 1.9); g.stroke(); }
  }
  // леденица виси са стене под снегом; lit: дуга је будна
  function ledenica(g, L, lit, t) {
    var x = L.x, y = L.y;
    g.fillStyle = P.stena; g.strokeStyle = LIN; g.lineWidth = 1.1; zaobljen(g, x - 13, y - 17, 26, 7, 3); g.fill(); g.stroke();
    g.fillStyle = '#fff'; g.strokeStyle = '#9fb2cc'; g.lineWidth = .9; zaobljen(g, x - 15, y - 20, 30, 5.4, 2.7); g.fill(); g.stroke();
    if (lit) sjaj(g, x, y - 2, 20, '255,255,255', 1.6 + .4 * Math.sin(t * 6));
    [[-7, 9, 3], [0, 17, 4.2], [7.4, 11, 3.2]].forEach(function (q) {
      var gr = g.createLinearGradient(x + q[0], y - 11, x + q[0], y - 11 + q[1]); gr.addColorStop(0, '#f4fbff'); gr.addColorStop(1, '#a9d4f2');
      g.fillStyle = gr; g.strokeStyle = '#6fa6cf'; g.lineWidth = .9; g.beginPath(); g.moveTo(x + q[0] - q[2], y - 11); g.lineTo(x + q[0] + q[2], y - 11); g.lineTo(x + q[0], y - 11 + q[1]); g.closePath(); g.fill(); g.stroke();
    });
    g.strokeStyle = '#fff'; g.lineWidth = 1; crta(g, x - 1.2, y - 8, x - .4, y - 1);
  }
  var DUGA = ['#e5364c', '#ff9a2e', '#ffd23e', '#62b64a', '#4a8fe0', '#9a6cff'];
  // дуга по којој се хода: du = 0 је само наговештај где ће бити; пред крај трепери
  function duga(g, p, du, max, t) {
    var w = p.x1 - p.x0, i;
    if (du <= 0) { g.globalAlpha = .5 + .12 * Math.sin(t * 2 + p.x0); g.strokeStyle = P.noc ? '#c9cff5' : '#8fa3c4'; g.lineWidth = 1.3; g.setLineDash([3, 4]); zaobljen(g, p.x0 + 1, p.y, w - 2, 9.6, 4.8); g.stroke(); g.setLineDash([]); g.globalAlpha = 1; return; }
    g.globalAlpha = du < 100 ? (.4 + .5 * Math.abs(Math.sin(du * .17))) : 1;
    sjaj(g, (p.x0 + p.x1) / 2, p.y + 5, w * .6 + 8, '255,255,255', .9);
    g.save(); zaobljen(g, p.x0, p.y, w, 9.6, 4.8); g.clip();
    for (i = 0; i < 6; i++) { g.fillStyle = DUGA[i]; g.fillRect(p.x0, p.y + i * 1.6, w, 1.7); }
    g.fillStyle = 'rgba(255,255,255,.45)'; g.fillRect(p.x0, p.y, w, 1); g.restore();
    g.strokeStyle = 'rgba(75,46,43,.55)'; g.lineWidth = .9; zaobljen(g, p.x0, p.y, w, 9.6, 4.8); g.stroke();
    g.globalAlpha = 1;
  }
  // грање и ватрица; кад гори, изнад ње се диже топао ваздух
  function stub(g, V, vt, t) {
    if (vt === 0) return;
    var a = vt > 0 && vt < 100 ? (.35 + .45 * Math.abs(Math.sin(vt * .16))) : 1, x = V.x, y0 = V.y - V.vis, i;
    var gr = g.createLinearGradient(0, V.y, 0, y0); gr.addColorStop(0, 'rgba(255,170,70,' + (.4 * a) + ')'); gr.addColorStop(.75, 'rgba(255,200,120,' + (.2 * a) + ')'); gr.addColorStop(1, 'rgba(255,220,160,0)');
    g.fillStyle = gr; g.fillRect(x - 21, y0, 42, V.vis);
    g.strokeStyle = 'rgba(255,240,200,' + (.75 * a) + ')'; g.lineWidth = 1.5; g.lineCap = 'round';
    for (i = 0; i < 9; i++) { var q = slucaj(i + V.x), yy = V.y - ((t * 70 + q * V.vis * 3) % V.vis), xx = x - 15 + (i % 5) * 7.5; if (yy - 9 < y0) continue; g.beginPath(); g.moveTo(xx, yy); g.quadraticCurveTo(xx + 4, yy - 4.5, xx, yy - 9); g.stroke(); }
  }
  function vatra(g, V, vt, t) {
    var x = V.x, y = V.y;
    g.strokeStyle = LIN; g.lineWidth = 4.4; g.lineCap = 'round'; crta(g, x - 11, y - 2.4, x + 9, y - 6.4); crta(g, x + 11, y - 2.4, x - 9, y - 6.4); crta(g, x - 9, y - 2, x + 9, y - 2);
    g.strokeStyle = '#a06a3c'; g.lineWidth = 2.8; crta(g, x - 11, y - 2.4, x + 9, y - 6.4); crta(g, x + 11, y - 2.4, x - 9, y - 6.4); g.strokeStyle = '#8a5a30'; crta(g, x - 9, y - 2, x + 9, y - 2);
    if (vt === 0) return;
    var k = (vt > 0 && vt < 100 ? .6 : 1) * (1 + .12 * Math.sin(t * 13 + x)), n = Math.sin(t * 9 + x) * 1.6;
    sjaj(g, x, y - 12, 26, '255,160,60', 1.6);
    g.fillStyle = '#ff8a2e'; g.strokeStyle = '#c85a12'; g.lineWidth = 1; g.beginPath(); g.moveTo(x - 8 * k, y - 5); g.quadraticCurveTo(x - 9 * k, y - 15 * k, x + n, y - 25 * k); g.quadraticCurveTo(x + 9 * k, y - 15 * k, x + 8 * k, y - 5); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#ffd84a'; g.beginPath(); g.moveTo(x - 4.4 * k, y - 5); g.quadraticCurveTo(x - 5 * k, y - 11 * k, x - n * .5, y - 16 * k); g.quadraticCurveTo(x + 5 * k, y - 11 * k, x + 4.4 * k, y - 5); g.closePath(); g.fill();
  }
  function kopriva(g, K, t) {
    for (var x = K.x0 + 4; x < K.x1 - 2; x += 5.5) { var q = slucaj(x), vis = 10 + q * 6, nj = Math.sin(t * 2 + x) * .8;
      g.strokeStyle = '#2f6b33'; g.lineWidth = 1.2; g.lineCap = 'round'; crta(g, x, K.y, x + nj, K.y - vis);
      g.fillStyle = '#3f8a3a'; g.strokeStyle = '#255a2a'; g.lineWidth = .7;
      [[.45, 1], [.75, -1], [1, 1]].forEach(function (l) { var ly = K.y - vis * l[0], lx = x + nj * l[0]; g.beginPath(); g.moveTo(lx, ly); g.lineTo(lx + l[1] * 2, ly - 2.4); g.lineTo(lx + l[1] * 3, ly - .6); g.lineTo(lx + l[1] * 5.4, ly - 2.6); g.lineTo(lx + l[1] * 3.4, ly + 1.4); g.closePath(); g.fill(); g.stroke(); }); }
    g.fillStyle = '#fff'; for (x = K.x0 + 5; x < K.x1 - 3; x += 7) { krug2(g, x, K.y - 13 - slucaj(x + 1) * 3, .7); g.fill(); }
  }
  // маче: седи, (x,y) је средина тела. boja: крзно. Мама мачка је иста, само већа.
  function mace(g, x, y, k, boja, t, srecno) {
    g.save(); g.translate(x, y); g.scale(k, k);
    g.strokeStyle = boja; g.lineWidth = 2.6; g.lineCap = 'round'; g.beginPath(); g.moveTo(6, 6); g.quadraticCurveTo(13, 5 + Math.sin(t * 4) * 2, 11, -3 + Math.sin(t * 4) * 1.4); g.stroke();
    g.fillStyle = boja; g.strokeStyle = LIN; g.lineWidth = .9; elipsa(g, 0, 3, 6.4, 5.6); g.fill(); g.stroke();
    krug2(g, -1, -5.4, 5.4); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(-5.6, -8); g.lineTo(-5.4, -13.6); g.lineTo(-1.8, -10.4); g.closePath(); g.fill(); g.stroke(); g.beginPath(); g.moveTo(-.4, -10.6); g.lineTo(3.4, -13.6); g.lineTo(3.8, -7.8); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#fff'; elipsa(g, -1, -3.4, 2.6, 1.9); g.fill(); elipsa(g, 0, 5, 3, 3.2); g.fill();
    g.fillStyle = '#2a1a16';
    if (srecno) { g.strokeStyle = '#2a1a16'; g.lineWidth = .8; g.beginPath(); g.arc(-3.2, -6, 1.1, PI, 0); g.stroke(); g.beginPath(); g.arc(1.2, -6, 1.1, PI, 0); g.stroke(); }
    else { krug2(g, -3.2, -6, .9); g.fill(); krug2(g, 1.2, -6, .9); g.fill(); }
    g.fillStyle = '#e88a9a'; krug2(g, -1, -4, .7); g.fill();
    g.restore();
  }
  function zvezdica(g, z, t) {
    var y = z.y + Math.sin(t * 2.6 + z.x * .2) * 2;
    sjaj(g, z.x, y, 15, '255,220,110', 1.3);
    g.fillStyle = '#ffd23e'; g.strokeStyle = '#b97f00'; g.lineWidth = 1.1; zvezda(g, z.x, y, 8.5, t * .9); g.fill(); g.stroke();
  }
  // пријатељи другог успона: једноставни цртежи, стоје на (x, y)
  function oci(g, x, y, r, d) { g.fillStyle = '#2b1d1a'; krug2(g, x - d, y, r); g.fill(); krug2(g, x + d, y, r); g.fill(); g.fillStyle = '#fff'; krug2(g, x - d + r * .3, y - r * .3, r * .35); g.fill(); krug2(g, x + d + r * .3, y - r * .3, r * .35); g.fill(); }
  function prij2(g, ko, x, y, t) {
    var lj = Math.sin(t * 3) * 1.5, i; g.lineWidth = 1.2; g.strokeStyle = LIN; g.lineJoin = 'round'; g.lineCap = 'round';
    if (ko === 'svitac') { sjaj(g, x, y - 20 + lj, 20, '255,240,120', 1); g.fillStyle = 'rgba(255,255,255,.75)'; elipsa(g, x - 6, y - 26 + lj, 6, 3.4, -.5); g.fill(); g.stroke(); elipsa(g, x + 6, y - 26 + lj, 6, 3.4, .5); g.fill(); g.stroke();
      g.fillStyle = '#5a4636'; elipsa(g, x, y - 20 + lj, 4.6, 7); g.fill(); g.stroke(); g.fillStyle = '#ffe14a'; elipsa(g, x, y - 15 + lj, 4.2, 4.4); g.fill(); g.stroke(); oci(g, x, y - 24 + lj, 1, 1.8);
    } else if (ko === 'leptir') { var m = .75 + Math.abs(Math.sin(t * 5)) * .25; [['#ff8fb3', -1], ['#ff8fb3', 1]].forEach(function (k) { g.fillStyle = k[0]; elipsa(g, x + k[1] * 9 * m, y - 26 + lj, 9 * m, 7, k[1] * .5); g.fill(); g.stroke(); g.fillStyle = '#ffd23e'; elipsa(g, x + k[1] * 7 * m, y - 15 + lj, 6 * m, 5, -k[1] * .4); g.fill(); g.stroke(); });
      g.fillStyle = '#5a4636'; elipsa(g, x, y - 21 + lj, 2.2, 9); g.fill(); g.stroke(); g.beginPath(); g.moveTo(x - 1, y - 29 + lj); g.lineTo(x - 4, y - 35 + lj); g.moveTo(x + 1, y - 29 + lj); g.lineTo(x + 4, y - 35 + lj); g.stroke();
    } else if (ko === 'puz') { g.fillStyle = '#f2c9a0'; zaobljen(g, x - 18, y - 6, 34, 6, 3); g.fill(); g.stroke(); g.beginPath(); g.moveTo(x + 13, y - 5); g.lineTo(x + 15, y - 17); g.moveTo(x + 9, y - 5); g.lineTo(x + 9, y - 16); g.stroke(); g.fillStyle = '#2b1d1a'; krug2(g, x + 15, y - 18, 1.4); g.fill(); krug2(g, x + 9, y - 17, 1.4); g.fill();
      g.fillStyle = '#c98a4a'; krug2(g, x - 4, y - 15, 11); g.fill(); g.stroke(); g.strokeStyle = '#8a5a2a'; g.beginPath(); g.arc(x - 4, y - 15, 7, 0, 5); g.stroke(); g.beginPath(); g.arc(x - 4, y - 15, 3.4, 1, 6); g.stroke();
    } else if (ko === 'bubamara') { g.fillStyle = '#2b1d1a'; krug2(g, x + 9, y - 10, 5); g.fill(); g.fillStyle = '#e8333c'; g.beginPath(); g.arc(x - 2, y - 2, 13, PI, 0); g.closePath(); g.fill(); g.stroke(); g.beginPath(); g.moveTo(x - 2, y - 15); g.lineTo(x - 2, y - 2); g.stroke();
      g.fillStyle = '#2b1d1a'; [[-8, -8], [-6, -4], [3, -9], [5, -4]].forEach(function (q) { krug2(g, x + q[0], y + q[1], 1.9); g.fill(); }); g.fillStyle = '#fff'; krug2(g, x + 10.5, y - 11, 1.2); g.fill(); g.beginPath(); g.moveTo(x + 11, y - 14); g.lineTo(x + 14, y - 19 + lj * .4); g.stroke();
    } else if (ko === 'zec') { g.fillStyle = '#f4efe6'; elipsa(g, x - 4, y - 32, 3, 9, -.15); g.fill(); g.stroke(); elipsa(g, x + 4, y - 32 + lj * .3, 3, 9, .2); g.fill(); g.stroke(); elipsa(g, x, y - 9, 10, 9); g.fill(); g.stroke(); krug2(g, x, y - 20, 8); g.fill(); g.stroke();
      g.fillStyle = '#ffb3c8'; elipsa(g, x - 4, y - 32, 1.2, 6, -.15); g.fill(); krug2(g, x, y - 18, 1.3); g.fill(); oci(g, x, y - 21.5, 1.2, 3.2);
    } else if (ko === 'visibaba') { g.fillStyle = '#fff'; elipsa(g, x, y - 2, 20, 4); g.fill(); g.strokeStyle = '#3f8a3a'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y - 2); g.quadraticCurveTo(x - 1, y - 24, x + 7, y - 30); g.stroke(); g.fillStyle = '#4ea340'; g.strokeStyle = LIN; g.lineWidth = 1.1; elipsa(g, x - 7, y - 10, 2.6, 9, -.35); g.fill(); g.stroke(); elipsa(g, x + 6, y - 9, 2.4, 8, .4); g.fill(); g.stroke();
      g.fillStyle = '#fff'; [-.5, 0, .5].forEach(function (u) { elipsa(g, x + 8 + u * 5, y - 23 + Math.abs(u) * -2 + lj * .3, 2.6, 6.5, u); g.fill(); g.stroke(); }); g.fillStyle = '#4ea340'; krug2(g, x + 8, y - 30, 2.2); g.fill(); g.stroke();
    } else if (ko === 'sova') { g.fillStyle = '#9a7652'; elipsa(g, x, y - 15, 12, 15); g.fill(); g.stroke(); g.beginPath(); g.moveTo(x - 10, y - 26); g.lineTo(x - 12, y - 34); g.lineTo(x - 4, y - 29); g.closePath(); g.fill(); g.stroke(); g.beginPath(); g.moveTo(x + 10, y - 26); g.lineTo(x + 12, y - 34); g.lineTo(x + 4, y - 29); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = '#e9d8bd'; elipsa(g, x, y - 10, 7, 9); g.fill(); g.fillStyle = '#fff'; krug2(g, x - 5, y - 22, 5); g.fill(); g.stroke(); krug2(g, x + 5, y - 22, 5); g.fill(); g.stroke(); var tr = Math.sin(t * 1.3) > .93 ? .4 : 2.2; g.fillStyle = '#2b1d1a'; elipsa(g, x - 5, y - 22, 2.2, tr); g.fill(); elipsa(g, x + 5, y - 22, 2.2, tr); g.fill();
      g.fillStyle = '#f2a53a'; g.beginPath(); g.moveTo(x - 2, y - 18); g.lineTo(x + 2, y - 18); g.lineTo(x, y - 14); g.closePath(); g.fill(); g.stroke();
    } else if (ko === 'crvendac') { g.strokeStyle = LIN; g.beginPath(); g.moveTo(x - 3, y - 6); g.lineTo(x - 3, y); g.moveTo(x + 3, y - 6); g.lineTo(x + 3, y); g.stroke(); g.fillStyle = '#8a6a4a'; elipsa(g, x, y - 14, 11, 10); g.fill(); g.stroke(); g.beginPath(); g.moveTo(x - 9, y - 12); g.lineTo(x - 18, y - 9); g.lineTo(x - 9, y - 7); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = '#ef6a3a'; elipsa(g, x + 3, y - 12, 7, 7); g.fill(); g.fillStyle = '#8a6a4a'; krug2(g, x + 6, y - 24 + lj * .3, 6.5); g.fill(); g.stroke(); g.fillStyle = '#f2a53a'; g.beginPath(); g.moveTo(x + 12, y - 25 + lj * .3); g.lineTo(x + 17, y - 23 + lj * .3); g.lineTo(x + 12, y - 21 + lj * .3); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#2b1d1a'; krug2(g, x + 8, y - 25 + lj * .3, 1.2); g.fill();
    } else if (ko === 'zmaj') { var zx = x + Math.sin(t * 2) * 2, zy = y - 24 + lj; g.fillStyle = '#ffcc33'; g.beginPath(); g.moveTo(zx, zy - 14); g.lineTo(zx + 11, zy); g.lineTo(zx, zy + 14); g.lineTo(zx - 11, zy); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#ef5a5a'; g.beginPath(); g.moveTo(zx, zy - 14); g.lineTo(zx + 11, zy); g.lineTo(zx, zy); g.closePath(); g.fill(); g.stroke();
      g.beginPath(); g.moveTo(zx, zy + 14); g.quadraticCurveTo(zx - 6, zy + 20, x - 2, y - 1); g.stroke(); [['#7fb6ff', .35], ['#ff8fb3', .7]].forEach(function (k) { g.fillStyle = k[0]; krug2(g, zx - 4 * k[1] * 2, zy + 14 + 9 * k[1], 2.2); g.fill(); g.stroke(); }); oci(g, zx, zy - 2, 1.1, 3);
    } else if (ko === 'sanke') { g.strokeStyle = '#8a5a2a'; g.lineWidth = 2.2; g.beginPath(); g.moveTo(x - 18, y - 1); g.lineTo(x + 12, y - 1); g.quadraticCurveTo(x + 20, y - 1, x + 18, y - 9); g.stroke(); g.lineWidth = 1.6; g.beginPath(); g.moveTo(x - 12, y - 1); g.lineTo(x - 12, y - 9); g.moveTo(x + 8, y - 1); g.lineTo(x + 8, y - 9); g.stroke();
      g.fillStyle = '#e25b4a'; g.strokeStyle = LIN; g.lineWidth = 1.2; zaobljen(g, x - 17, y - 13, 31, 5, 2); g.fill(); g.stroke(); g.fillStyle = '#fff'; krug2(g, x - 4, y - 19, 6); g.fill(); g.stroke(); krug2(g, x - 4, y - 28, 4.4); g.fill(); g.stroke(); oci(g, x - 4, y - 29, .8, 1.6); g.fillStyle = '#f2a53a'; g.beginPath(); g.moveTo(x - 4, y - 27.5); g.lineTo(x + 1, y - 26.5); g.lineTo(x - 4, y - 25.8); g.closePath(); g.fill();
    } else if (ko === 'lopta') { var ly = y - 11 - Math.abs(Math.sin(t * 3)) * 7; g.fillStyle = 'rgba(0,0,0,.12)'; elipsa(g, x, y - 1, 9, 2.2); g.fill(); g.fillStyle = '#fff'; krug2(g, x, ly, 10.5); g.fill(); g.stroke(); g.save(); krug2(g, x, ly, 10.5); g.clip();
      ['#ef5a5a', '#ffcc33', '#5aa9ef'].forEach(function (b, k) { g.fillStyle = b; g.beginPath(); g.moveTo(x, ly); g.arc(x, ly, 12, k * 2.1 + t, k * 2.1 + t + 1.05); g.closePath(); g.fill(); }); g.restore(); krug2(g, x, ly, 10.5); g.stroke();
    } else if (ko === 'ptica') { g.strokeStyle = LIN; g.beginPath(); g.moveTo(x - 3, y - 6); g.lineTo(x - 3, y); g.moveTo(x + 3, y - 6); g.lineTo(x + 3, y); g.stroke(); g.fillStyle = '#5aa9ef'; elipsa(g, x, y - 14, 11, 9.5); g.fill(); g.stroke(); g.beginPath(); g.moveTo(x - 9, y - 13); g.lineTo(x - 19, y - 17); g.lineTo(x - 9, y - 8); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = '#fff3c4'; elipsa(g, x + 3, y - 11, 6, 6); g.fill(); g.fillStyle = '#5aa9ef'; krug2(g, x + 7, y - 24, 6.5); g.fill(); g.stroke(); g.fillStyle = '#f2a53a'; g.beginPath(); g.moveTo(x + 13, y - 26); g.lineTo(x + 19, y - 24 - Math.abs(lj)); g.lineTo(x + 13, y - 24); g.lineTo(x + 19, y - 22 + Math.abs(lj)); g.lineTo(x + 13, y - 22); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#2b1d1a'; krug2(g, x + 9, y - 25, 1.2); g.fill();
      g.fillStyle = '#2b1d1a'; g.font = '700 9px sans-serif'; g.fillText('♪', x + 20, y - 30 + lj);
    } else return false;
    return true;
  }
  function prijatelj(g, ko, x, y, t, gori) {
    if (C9.prijatelj(g, ko, x, y, t) || C43.prijatelj(g, ko, x, y, t) || prij2(g, ko, x, y, t) || C3.prijatelj(g, ko, x, y, t, gori) || C4.prijatelj(g, ko, x, y, t) || C5.prijatelj(g, ko, x, y, t) || C6.prijatelj(g, ko, x, y, t) || C7.prijatelj(g, ko, x, y, t) || C8.prijatelj(g, ko, x, y, t)) return;
    if (ko === 'macka') { mace(g, x, y - 13, 1.55, '#9aa0ad', t, true); mace(g, x + 16, y - 7, .8, '#f2a65a', t + 1, true); }
    else if (ko === 'autobus') {
      g.fillStyle = '#ffcc33'; g.strokeStyle = LIN; g.lineWidth = 1.3; zaobljen(g, x - 21, y - 26, 42, 21, 4); g.fill(); g.stroke();
      g.fillStyle = '#2f2a33'; g.fillRect(x - 20.4, y - 11.4, 40.8, 2.2);
      g.fillStyle = '#cdeaff'; g.strokeStyle = LIN; g.lineWidth = .8; [-17, -8.5, 0, 8.5].forEach(function (d) { zaobljen(g, x + d, y - 23, 7, 7.4, 1.4); g.fill(); g.stroke(); });
      g.fillStyle = '#fff'; krug2(g, x + 19.4, y - 8.6, 1.5); g.fill(); g.fillStyle = '#e5364c'; krug2(g, x - 19.6, y - 8.6, 1.3); g.fill();
      [-11, 11].forEach(function (d) { g.fillStyle = '#2f2a33'; g.strokeStyle = LIN; g.lineWidth = 1; krug2(g, x + d, y - 4.6, 4.6); g.fill(); g.stroke(); g.fillStyle = '#c9c4cf'; krug2(g, x + d, y - 4.6, 1.7); g.fill(); });
    } else if (ko === 'semafor') {
      g.strokeStyle = '#5a5560'; g.lineWidth = 3; g.lineCap = 'round'; crta(g, x, y, x, y - 14);
      g.fillStyle = '#3a3640'; g.strokeStyle = LIN; g.lineWidth = 1.2; zaobljen(g, x - 7.5, y - 46, 15, 33, 4); g.fill(); g.stroke();
      var svetli = Math.floor(t / 1.6) % 2;
      [['229,54,76', -39.5, 1], ['255,204,51', -29.5, 1], ['98,182,74', -19.5, 0]].forEach(function (c, i) { var a = c[2] ? (i === svetli || i > 1 ? 1 : .55) : .3; if (a === 1) sjaj(g, x, y + c[1], 10, c[0], 1.4); g.fillStyle = 'rgba(' + c[0] + ',' + a + ')'; g.strokeStyle = '#1e1b22'; g.lineWidth = .8; krug2(g, x, y + c[1], 3.9); g.fill(); g.stroke(); });
    } else if (ko === 'zaba') { // зелена жабица из Травкине сликовнице
      g.fillStyle = '#58b548'; g.strokeStyle = LIN; g.lineWidth = 1.1; elipsa(g, x - 9, y - 3.4, 6, 3.4); g.fill(); g.stroke(); elipsa(g, x + 9, y - 3.4, 6, 3.4); g.fill(); g.stroke();
      elipsa(g, x, y - 9, 11, 8.4); g.fill(); g.stroke(); g.fillStyle = '#c9eeb0'; elipsa(g, x, y - 6, 6.4, 4.6); g.fill();
      [-5.4, 5.4].forEach(function (d) { g.fillStyle = '#58b548'; g.strokeStyle = LIN; krug2(g, x + d, y - 17, 3.8); g.fill(); g.stroke(); g.fillStyle = '#fff'; krug2(g, x + d, y - 17.2, 2.4); g.fill(); g.fillStyle = '#2a1a16'; krug2(g, x + d, y - 17.2, 1.1); g.fill(); });
      g.strokeStyle = '#2a1a16'; g.lineWidth = 1; g.beginPath(); g.arc(x, y - 11.4, 4.4, .25, PI - .25); g.stroke();
    } else if (ko === 'pcela') { // пчела Медена
      var ly = y - 22 + Math.sin(t * 5) * 2.4;
      g.fillStyle = 'rgba(220,240,255,.85)'; g.strokeStyle = '#7f9fc4'; g.lineWidth = .8; elipsa(g, x - 4, ly - 8, 4.4, 7, -.5 + Math.sin(t * 40) * .2); g.fill(); g.stroke(); elipsa(g, x + 4, ly - 8, 4.4, 7, .5 - Math.sin(t * 40) * .2); g.fill(); g.stroke();
      g.fillStyle = '#ffcc33'; g.strokeStyle = LIN; g.lineWidth = 1.1; elipsa(g, x, ly, 10.4, 7.6); g.fill(); g.stroke();
      g.save(); elipsa(g, x, ly, 10.4, 7.6); g.clip(); g.fillStyle = '#3a2a22'; g.fillRect(x - 3.6, ly - 9, 3, 18); g.fillRect(x + 2.4, ly - 9, 3, 18); g.restore();
      g.fillStyle = '#fff'; krug2(g, x - 7, ly - 1.4, 1.9); g.fill(); g.fillStyle = '#2a1a16'; krug2(g, x - 7.4, ly - 1.4, .9); g.fill();
      g.strokeStyle = '#2a1a16'; g.lineWidth = .8; g.beginPath(); g.arc(x - 7.4, ly + 1.6, 1.8, .3, PI - .5); g.stroke();
    } else if (ko === 'ribice') { // сребрне рибице из језера
      [[-9, -20, 1], [8, -12, .8], [-4, -5, .7]].forEach(function (f, i) { var fx = x + f[0] + Math.sin(t * 2 + i) * 2, fy = y + f[1], k = f[2];
        g.fillStyle = '#cfdcec'; g.strokeStyle = '#6f86a8'; g.lineWidth = 1; g.beginPath(); g.moveTo(fx + 9 * k, fy); g.lineTo(fx + 15 * k, fy - 4.4 * k); g.lineTo(fx + 15 * k, fy + 4.4 * k); g.closePath(); g.fill(); g.stroke();
        elipsa(g, fx, fy, 10 * k, 5 * k); g.fill(); g.stroke(); g.strokeStyle = '#9a6cff'; g.lineWidth = 1; crta(g, fx - 1, fy - 3 * k, fx + 1, fy + 3 * k); crta(g, fx + 3 * k, fy - 2.6 * k, fx + 5 * k, fy + 2.6 * k);
        g.fillStyle = '#2a1a16'; krug2(g, fx - 6 * k, fy - 1, 1); g.fill(); });
    } else if (ko === 'pufnica') { // Пуфница, мала бела куца мека као облачић
      g.fillStyle = '#fff'; g.strokeStyle = '#8f9bb0'; g.lineWidth = 1.1;
      elipsa(g, x + 11, y - 13, 3, 5.4, .7 + Math.sin(t * 9) * .3); g.fill(); g.stroke();
      [[-6, -4, 4.4], [6, -4, 4.4], [0, -10, 10.4], [-8, -20, 8.4], [-14, -24, 3.6], [-3, -26, 3.6]].forEach(function (c) { krug2(g, x + c[0], y + c[1], c[2]); g.fill(); g.stroke(); });
      g.fillStyle = '#fff'; krug2(g, x, y - 10, 9.6); g.fill(); krug2(g, x - 8, y - 20, 7.6); g.fill();
      g.fillStyle = '#2a1a16'; krug2(g, x - 11, y - 21.4, 1.1); g.fill(); krug2(g, x - 5.6, y - 21.4, 1.1); g.fill(); krug2(g, x - 8.6, y - 18, 1.5); g.fill();
      g.fillStyle = '#e5364c'; g.strokeStyle = LIN; g.lineWidth = .9; krug2(g, x - 19, y - 4.4, 4.4); g.fill(); g.stroke();
    } else if (ko === 'deda') { // деда са штапом
      g.strokeStyle = '#7a5230'; g.lineWidth = 2.2; g.lineCap = 'round'; crta(g, x + 10, y, x + 11, y - 26);
      g.fillStyle = '#7a6a8a'; g.strokeStyle = LIN; g.lineWidth = 1.1; zaobljen(g, x - 8, y - 24, 16, 22, 5); g.fill(); g.stroke();
      g.fillStyle = '#4a4458'; g.fillRect(x - 6, y - 3, 5, 3); g.fillRect(x + 1, y - 3, 5, 3);
      g.fillStyle = '#fcd2ae'; krug2(g, x, y - 31, 7.6); g.fill(); g.stroke();
      g.fillStyle = '#eceff4'; g.beginPath(); g.arc(x, y - 32, 7.8, PI, 0); g.closePath(); g.fill(); g.stroke(); elipsa(g, x, y - 27.4, 4.6, 1.8); g.fill(); g.stroke();
      g.fillStyle = '#2a1a16'; krug2(g, x - 2.8, y - 31, .9); g.fill(); krug2(g, x + 2.8, y - 31, .9); g.fill();
      g.strokeStyle = LIN; g.lineWidth = 2.6; crta(g, x + 6, y - 19, x + 10.4, y - 15); g.strokeStyle = '#7a6a8a'; g.lineWidth = 1.6; crta(g, x + 6, y - 19, x + 10.4, y - 15);
    } else if (ko === 'sveca') { // свећа: цео пламен је Жарков, а на дну је мрвица Плавке
      sjaj(g, x, y - 30, 22, '255,180,80', 1.5);
      g.fillStyle = '#fff6e0'; g.strokeStyle = LIN; g.lineWidth = 1.1; zaobljen(g, x - 5, y - 22, 10, 22, 2.4); g.fill(); g.stroke();
      g.fillStyle = '#d8b07a'; zaobljen(g, x - 9, y - 3, 18, 3.4, 1.6); g.fill(); g.stroke();
      g.strokeStyle = '#3a2a22'; g.lineWidth = 1; crta(g, x, y - 22, x, y - 25);
      var kk = 1 + .1 * Math.sin(t * 11);
      g.fillStyle = '#ff9a2e'; g.strokeStyle = '#c85a12'; g.lineWidth = .9; g.beginPath(); g.moveTo(x - 4, y - 25); g.quadraticCurveTo(x - 5, y - 32 * kk, x, y - 39 * kk); g.quadraticCurveTo(x + 5, y - 32 * kk, x + 4, y - 25); g.quadraticCurveTo(x, y - 22.6, x - 4, y - 25); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = '#ffe27a'; elipsa(g, x, y - 29, 2, 3.6); g.fill(); g.fillStyle = '#4a8fe0'; elipsa(g, x, y - 25, 1.6, 1); g.fill();
    } else if (ko === 'lokvanj') { // локвањ са баре
      g.fillStyle = '#4ea340'; g.strokeStyle = LIN; g.lineWidth = 1.1; g.beginPath(); g.ellipse(x, y - 3, 19, 4.6, 0, .35, PI * 2 - .1); g.lineTo(x, y - 3); g.closePath(); g.fill(); g.stroke();
      for (var li = 0; li < 5; li++) { var lu = -PI / 2 + (li - 2) * .5; g.fillStyle = li % 2 ? '#ffb3c8' : '#ffd6e2'; g.strokeStyle = '#c85a7e'; g.lineWidth = .9; elipsa(g, x + Math.cos(lu) * 6, y - 6 + Math.sin(lu) * 7, 3.4, 7.4, lu + PI / 2); g.fill(); g.stroke(); }
      g.fillStyle = '#ffd23e'; krug2(g, x, y - 6.4, 2.6); g.fill();
    } else if (ko === 'pokrivac') { // небески покривач (озонски омотач): танак, провидан, плав и сребрн
      for (var pi = 0; pi < 3; pi++) { g.strokeStyle = ['rgba(120,180,255,.75)', 'rgba(200,225,255,.85)', 'rgba(150,160,240,.6)'][pi]; g.lineWidth = 5 - pi; g.lineCap = 'round'; g.beginPath();
        for (var px = -22; px <= 22; px += 4) { var py = y - 22 - pi * 5 + Math.sin(px * .2 + t * 2 + pi) * 3 - (1 - px * px / 484) * 7; g[px === -22 ? 'moveTo' : 'lineTo'](x + px, py); } g.stroke(); }
      g.fillStyle = '#fff'; [[-12, -34], [3, -39], [14, -31]].forEach(function (z, i) { zvezda(g, x + z[0], y + z[1], 2.4 + Math.sin(t * 4 + i) * .8, t); g.fill(); });
      g.fillStyle = '#2a3a6a'; krug2(g, x - 4, y - 24, 1); g.fill(); krug2(g, x + 4, y - 24, 1); g.fill(); g.strokeStyle = '#2a3a6a'; g.lineWidth = .9; g.beginPath(); g.arc(x, y - 22, 3, .2, PI - .2); g.stroke();
    } else if (ko === 'kolo') { // дуга у колу: све боје једна до друге, без почетка и краја
      sjaj(g, x, y - 20, 26, '255,255,255', 1.2);
      for (var ki = 0; ki < 6; ki++) { var ku = t * .8 + ki * PI / 3; g.strokeStyle = DUGA[ki]; g.lineWidth = 3.4; g.lineCap = 'butt'; g.beginPath(); g.arc(x, y - 20, 13, ku, ku + PI / 3 + .04); g.stroke();
        g.fillStyle = DUGA[ki]; g.strokeStyle = LIN; g.lineWidth = .8; krug2(g, x + Math.cos(ku) * 13, y - 20 + Math.sin(ku) * 13, 3.4); g.fill(); g.stroke(); }
      g.fillStyle = '#fff'; g.strokeStyle = LIN; krug2(g, x, y - 20, 3.6); g.fill(); g.stroke();
    } else { g.fillStyle = '#ffd23e'; zvezda(g, x, y - 16, 10, t); g.fill(); }
  }
  // Ружичина светлост: круг који расте док она стоји
  function svetlo(g, x, y, r, t) {
    var R = Math.max(r, 17), gr = g.createRadialGradient(x, y, 2, x, y, R);
    gr.addColorStop(0, 'rgba(236,70,92,.42)'); gr.addColorStop(.7, 'rgba(236,70,92,.2)'); gr.addColorStop(1, 'rgba(236,70,92,.04)');
    g.fillStyle = gr; krug2(g, x, y, R); g.fill();
    if (r > 22) { g.strokeStyle = 'rgba(214,48,74,.75)'; g.lineWidth = 1.6; g.setLineDash([5, 5]); g.lineDashOffset = -t * 14; krug2(g, x, y, r); g.stroke(); g.setLineDash([]); g.lineDashOffset = 0; }
  }
  // магла: меки бели праменови у појасу; близу Ружичине светлости се разређују
  function magla(g, N, s, kam, t, sloj) {
    var svx = s.x, svy = s.y - 17, R = s.lik === 'ruzica' ? Math.max(s.sr, 26) : 22;
    N.magla.forEach(function (m, j) {
      var y0 = Math.max(m.y0, kam.y - 30), y1 = Math.min(m.y1, kam.y + kam.h + 30); if (y1 <= y0) return;
      for (var r = Math.floor(y0 / 32); r <= Math.floor(y1 / 32); r++) for (var c = -1; c < 10; c += 1 + sloj) {
        var q = slucaj(r * 31 + c * 17 + sloj * 57 + j), x = c * 40 + q * 40 + Math.sin(t * .22 + r + sloj) * 22, y = r * 32 + slucaj(r * 7 + c * 3 + sloj) * 26;
        if (y < m.y0 - 6 || y > m.y1 + 6 || x < kam.x - 60 || x > kam.x + kam.w + 60) continue;
        var dx = x - svx, dy = y - svy, d = Math.sqrt(dx * dx + dy * dy), a = (sloj ? .1 : .24) * Math.max(.1, Math.min(1, (d - R * .75) / 46));
        var kraj = Math.min(1, (y - m.y0 + 14) / 40, (m.y1 + 14 - y) / 40); if (kraj <= 0) continue;
        g.fillStyle = 'rgba(255,255,255,' + (a * kraj * 1.25).toFixed(3) + ')'; elipsa(g, x, y, 48 + q * 24, 16 + q * 8); g.fill();
      }
    });
  }
  // мала светлост: дете које није на реду иде за ликом
  function pratilac(g, x, y, ko, t) { var O = ODECA[ko]; sjaj(g, x, y, 10, O.svetlo, 1.5); g.fillStyle = '#fff'; krug2(g, x, y, 3.1); g.fill(); g.fillStyle = O.tacka; g.strokeStyle = 'rgba(75,46,43,.5)'; g.lineWidth = .6; krug2(g, x, y, 2.1); g.fill(); g.stroke(); }

  // ---------- цела слика ----------
  // ef: { t, hod, cestice, pratilac:{x,y}, nadjeni:{} }
  function prijX(N) { // пријатељ стоји поред циља; у четвртом успону на оној страни на којој има полице
    var x = N.cilj.x, k = x > N.W / 2 ? -26 : 26, p = null; if (N.opis.deo !== 4) return x + k;
    N.povrsi.forEach(function (q) { if (Math.abs(q.y - N.cilj.y) < 2 && x > q.x0 && x < q.x1) p = q; }); if (!p) return x + k;
    if (Math.min(p.x1 - x - k, x + k - p.x0) < Math.min(p.x1 - x + k, x - k - p.x0)) k = -k; return x + k;
  }
  function nacrtaj(g, N, s, kam, ef) {
    var t = ef.t, i, S = root.Svet, y0 = kam.y - 60, y1 = kam.y + kam.h + 60;
    P = TEME[N.opis.tema] || TEME.zora;
    S.postavi(N, s);
    pozadina(g, N, kam, t, s);
    if (N.duge.length) C8.nebo45(g, N, s, ef, kam, t);
    var sen = N.podne ? C3.dan(N, s).sen : 0;
    g.save(); g.translate(-kam.x, -kam.y);
    if (N.krug) C8.danNoc(g, N, kam, t);
    if (N.stubovi.length) C9.sunce(g, N, s, kam, t);
    magla(g, N, s, kam, t, 0);
    if (N.pup.length) C4.krosnja(g, N, y0, y1);
    if (N.stvari.length) { C4.krugovi(g, N, s, y0, y1, t); C4.senke(g, N, s, ef, y0, y1, t); }
    tlo(g, N, kam);
    N.stene.forEach(function (Q) { if (Q.y1 > y0 && Q.y0 < y1) { if (N.opis.ogledalo) C6.vodopad(g, Q, t); else if (N.opis.tamno) C6.kamen(g, Q); else C4.stena(g, Q, P); } });
    if (N.opis.rachva) C6.putokazi(g, N, y0, y1);
    N.kapci.forEach(function (K, j) { if (K.y1 > y0 && K.y0 < y1) C7.kapak(g, K, s.kp[j], 0, S.KAPAK[N.tez], s, ef, t); });
    if (N.baloni.length) N.trnje.forEach(function (R) { if (R.y1 > y0 && R.y0 < y1) C7.grana(g, N, R, C6.trnje, t); });
    N.hlad.forEach(function (h) { if (h.y1 > y0 && h.y0 - 20 < y1) C3.drvo(g, h, sen, t); });
    N.zuto.forEach(function (z) { if (z.y1 > y0 && z.y0 < y1) zito(g, z, t, false); });
    N.vatre.forEach(function (V, j) { if (V.y > y0 && V.y - V.vis < y1) stub(g, V, s.vt[j], t); });
    N.stab.forEach(function (B, j) { if (B.y > y0 && B.y - s.sh[j] < y1 + 20) stabljika(g, B, s.sh[j], t); });
    if (N.papuce.length) C8.trag(g, N, s, y0, y1, t);
    if (N.duge.length) { C8.duge(g, N, s, y0, y1, t); N.trnje.forEach(function (R) { if (R.y1 > y0 && R.y0 < y1) C8.bodlja(g, N, R, t); }); }
    function uOb(p) { var c = Math.floor((p.x0 + p.x1) / 2 / T), q = Math.floor((p.y + 2) / T); return c >= 0 && c < N.w && q >= 0 && q < N.h && N.polja[q * N.w + c] === 2; }
    // светлост лампи иде иза полица, да их не испере
    N.zlampe.forEach(function (L, j) { if (L.y > y0 - 130 && L.y < y1 + 130) C5.zutaLampa(g, L, s.zl[j], N.zlGori, t); });
    N.rojevi.forEach(function (R) { if (R.y > y0 && R.y < y1) C5.plavaLampa(g, R, t); });
    N.povrsi.forEach(function (p) { if (p.y < y0 || p.y > y1) return; if (p.mv !== undefined || p.skr || p.kad === 13 || p.kad === 14 || p.kad === 15 || p.kad >= 16 || p.vrsta === 'stvar50' || p.bq !== undefined || p.li2 !== undefined) return; if (p.vrsta === 'grana') { C8.grana(g, p); return; } if (p.ja) C7.jastuk(g, p, s, ef, t); else if (p.fi !== undefined) C7.bojna(g, p, N.farbe[p.fi], s.fa[p.fi], s, ef, t); else if (p.kad === 10) C6.tanak(g, p, s.le[p.le], S.LED_DRZI[N.tez], S.LED_VRATI[N.tez], t); else if (p.kad === 0) { if (p.ei !== undefined) C4.leja(g, p, N, s, t); else if (p.ri !== undefined) C5.ploca(g, p, s.rb[p.ri], t); else polica(g, p); } else if (p.kad === 7) C4.pupoljak(g, p, s.pu[p.ui] > 0, s.ps[p.ui], N, t); else if (p.kad === 8) C4.suncokret(g, p, s.ga[p.gi], t); else if (p.kad === 1) magleni(g, p, s.mt[p.mi], t); else if (p.kad === 4) { if (!uOb(p)) cvet(g, p, s.cv[p.ci], s.cs[p.ci] !== 0, t); } else if (p.kad === 5) duga(g, p, s.du[p.li], N.duga, t); });
    if (N.papuce.length) { C8.liftovi(g, N, s, y0, y1, t); C8.poklopci(g, N, s, y0, y1, t); C8.papuce(g, N, s, y0, y1, t); }
    if (N.stubovi.length) C9.stvari(g, N, s, y0, y1, t);
    if (N.opis.lampa) C9.obojene(g, N, s, y0, y1, t);
    if (N.drva.length) C9.drvo(g, N, s, y0, y1, t);
    if (N.pekmez.length) { C8.pekmez(g, N, s, y0, y1, t); C8.lampa47(g, N, s, t); }
    if (N.opis.ogledalo) C6.svoja(g, N, s, ef, polica, y0, y1, t);
    if (N.pokr.length) C6.korpe(g, N, s, ef, y0, y1, t);
    if (N.plod) C5.semenke(g, N, s, y0, y1, t);
    if (N.sad >= 0) C4.posadjena(g, N, s, ef, t);
    if (N.plod) C5.jabuke(g, N, s, t);
    N.prizme.forEach(function (Z) { if (Z.y > y0 && Z.y < y1 + 30) C5.prizma(g, Z, t); });
    if (N.rojevi.length && s.lik === 'zlatko' && !s.kraj) C5.zutiKrug(g, s, t);
    if (N.prizme.length && !s.kraj) C5.beliSjaj(g, N, s, ef, t);
    if (N.stvari.length) { C4.igracke(g, N, y0, y1, t); C4.fenjer(g, N, s, y0, y1, t); }
    N.sneg.forEach(function (W) { if ((W.r1 + 1) * T > y0 && W.r0 * T < y1) C3.snezniZid(g, W, y0, y1); });
    N.led.forEach(function (L, j) { if (L.y > y0 && L.y < y1) ledenica(g, L, s.du[j] > 0, t); });
    N.kopriva.forEach(function (K) { if (K.y > y0 && K.y < y1) { if (N.mrak || N.pekmez.length) C3.kocke(g, K); else if (N.tanak.length) C6.voda(g, K, t); else if (N.opis.deo === 4 && !N.gusti.length) C6.trnje(g, K.x0 + 1, K.x1 - 1, K.y - 13, K.y, true, t); else kopriva(g, K, t); } });
    N.svece.forEach(function (S1, j) { if (S1.y > y0 && S1.y < y1) C3.sveca(g, S1, s.sv[j], t); });
    N.vatre.forEach(function (V, j) { if (V.ri === undefined && V.y > y0 && V.y < y1) vatra(g, V, s.vt[j], t); });
    N.kola.forEach(function (K, j) { if (K.y > y0 && K.y < y1 + 60) kola(g, s.kx[j], K.y, s.ks[j], s.kc[j] > 0 && Math.abs(s.kv[j]) < 1, Math.abs(s.kv[j]) > 4, t + j, S.KOLA_V); });
    if (N.gusti.length) C43.oblaci(g, N, s, ef, y0, y1, t);
    N.zvezde.forEach(function (z, j) {
      if (z.y < y0 || z.y > y1) return; var ima = s.zvezde >> j & 1;
      if (z.kad === 1) { if (ima) { mace(g, z.x, z.y + Math.abs(Math.sin(t * 5 + j)) * -1.6, 1, '#f2a65a', t + j, true); g.fillStyle = '#ff6b8a'; var hy = z.y - 16 - (t * 9 % 10); g.globalAlpha = 1 - (t * 9 % 10) / 10; srce(g, z.x + 2, hy, 2.6); g.globalAlpha = 1; }
        else { g.globalAlpha = .3 + .08 * Math.sin(t * 3 + j); mace(g, z.x, z.y, 1, '#e6e2e6', t + j, false); g.globalAlpha = 1; } }
      else if (!ima && (!N.opis.ogledalo || C6.zvVidi(N, ef, j))) zvezdica(g, z, t);
    });
    if (N.macad.length) { if (N.cilj.y > y0 && N.cilj.y < y1 + 60) C3.mama(g, N, s, t); }
    else if (N.cilj.y > y0 && N.cilj.y < y1 + 60) prijatelj(g, N.cilj.ko, prijX(N), N.cilj.y, t, !!s.kraj);
    if (N.opis.ogledalo) C6.ogledalo(g, N, s, ef, t, { y0: y0, y1: y1, polica: polica, zvezdica: zvezdica, prijatelj: function (g) { prijatelj(g, N.cilj.ko, prijX(N), N.cilj.y, t, !!s.kraj); }, lik: function (g) { crtajLika(g, s.lik, s.x, s.y + .5, { smer: s.smer, poza: s.kraj ? 'slavi' : !s.tlo ? 'skok' : Math.abs(s.vx) > 12 ? 'hoda' : '', hod: ef.hod }); } });
    if (N.podne && s.tlo) C3.senka(g, s.x, s.y, sen, sunceU, 7);
    if (s.sr > 1 && !s.kraj) svetlo(g, s.x, s.y - 17, s.sr, t);
    function uKorpi(j) { return s.pov >= 0 ? N.povrsi[s.pov].bq === j : !s.tlo && s.y < s.ob[j] + 2; } // дете које стоји на земљи је испред корпе, а не у њој
    N.baloni.forEach(function (B, j) { C7.balon(g, N, s, j, t); if (!uKorpi(j)) C7.korpaNapred(g, N, s, j); });
    if (N.pas) C8.pufnica(g, N, s, ef, t);
    if (s.lik === 'ljubica' && !s.kraj && !N.pekmez.length && !N.duge.length) { g.strokeStyle = 'rgba(150,100,255,.5)'; g.lineWidth = 1.2; g.setLineDash([2, 6]); g.lineDashOffset = -t * 8; if (!N.gusti.length) { krug2(g, s.x, s.y - 17, S.SARA_R); g.stroke(); } g.setLineDash([]); g.lineDashOffset = 0; sjaj(g, s.x, s.y - 18, 26, '170,120,255', .8); }
    if (s.lik === 'belka' && !s.kraj) { sjaj(g, s.x, s.y - 18, 30, '255,255,255', 1.5);
      N.led.forEach(function (L) { var dx = L.x - s.x, dy = L.y - (s.y - 17); if (dx * dx + dy * dy < S.LED_R * S.LED_R) { g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 2.6; g.lineCap = 'round'; crta(g, s.x, s.y - 20, L.x, L.y - 2); g.strokeStyle = 'rgba(255,240,170,.8)'; g.lineWidth = 1; crta(g, s.x, s.y - 20, L.x, L.y - 2); } }); }
    if (s.mac.length) C3.macad(g, N, s, t);
    if (s.lik === 'zarko' && !s.kraj) sjaj(g, s.x, s.y - 18, 24, '255,150,50', .9);
    if (N.dvoje) C9.drugi(g, N, s, ef, kam, t);
    if (ef.pratilac && N.likovi.length > 1 && !N.dvoje) { var pk = 0; N.likovi.forEach(function (l) { if (l === s.lik) return; pratilac(g, ef.pratilac.x - s.smer * pk * 9, ef.pratilac.y + Math.sin(t * 3 + pk * 1.3) * 3 - (pk % 2) * 5, l, t); pk++; }); }
    // лик: у житу се Златко једва види
    if (!(s.nepov > 0 && Math.floor(s.nepov / 5) % 2 === 0 && !s.mrtav)) {
      var uz = s.lik === 'zlatko' && S.uZutom(N, s.x, s.y - 8);
      if (s.lik === 'zlatko' && !uz) sjaj(g, s.x, s.y - 20, 24, '255,220,90', .9);
      var poza = s.kraj ? 'slavi' : s.roj ? 'mase' : s.nepov > 62 ? 'osam' : !s.tlo ? (S.uVatri(N, s, s.x, s.y - 12) >= 0 ? 'lebdi' : 'skok') : Math.abs(s.vx) > 12 ? 'hoda' : s.lik === 'ruzica' && s.mir ? 'ceka' : '';
      if (uz) g.globalAlpha = .5;
      if (s.lop && !s.izl && !s.kraj) { // Белка лети као лопта: склупчана је и врти се
        g.save(); g.translate(s.x, s.y - 17); g.rotate(ef.lopta || 0); g.translate(-s.x, 17 - s.y); crtajLika(g, s.lik, s.x, s.y - 1, { smer: s.vx < 0 ? -1 : 1, poza: 'lopta', hod: 0 }); g.restore();
      } else if (s.zi) crtajLika(g, s.lik, s.x, s.y + .5, { smer: s.zi, poza: s.vy < 0 ? 'hoda' : 'osam', hod: s.y / 22 }); // Жарко на зиду
      else crtajLika(g, s.lik, s.x, s.y + .5, { smer: s.smer, poza: poza, hod: ef.hod });
      if (N.krug && !s.lop && (s.x < 16 || s.x > N.W - 16)) crtajLika(g, s.lik, s.x + (s.x < 16 ? N.W : -N.W), s.y + .5, { smer: s.smer, poza: poza, hod: ef.hod }); // на ивици света види се по пола с обе стране
      g.globalAlpha = 1;
    }
    N.baloni.forEach(function (B, j) { if (uKorpi(j)) C7.korpaNapred(g, N, s, j); });
    if (N.kapci.length && !s.kraj) C7.bojeOkoBelke(g, s, ef, t);
    N.zuto.forEach(function (z) { if (z.y1 > y0 && z.y0 < y1) zito(g, z, t, true); });
    if (N.glave.length) N.zvezde.forEach(function (z, j) { if (!(s.zvezde >> j & 1) && z.y > y0 && z.y < y1) zvezdica(g, z, t); }); // жуто на жутом: звездица иде испред жита
    // облаци иду преко ликова; у облаку се види само цвет на ком је Љубица насликала шару
    N.oblaci.forEach(function (ob) { if ((ob.r1 + 1) * T > y0 && ob.r0 * T < y1) oblak(g, ob, t); });
    if (N.odbija) C9.odskok(g, N, s, ef, y0, y1, t);
    // полица у облаку се црта и преко њега: пут мора да се види
    N.povrsi.forEach(function (p) { if (p.kad === 0 && p.ei === undefined && p.ri === undefined && p.y > y0 && p.y < y1 && N.oblaci.some(function (ob) { return p.y > ob.r0 * T - 4 && p.y < (ob.r1 + 1) * T && p.x1 > ob.c0 * T && p.x0 < (ob.c1 + 1) * T; })) polica(g, p); });
    N.povrsi.forEach(function (p) { if (p.kad === 4 && p.y > y0 && p.y < y1 && uOb(p) && (s.cs[p.ci] !== 0 || s.cv[p.ci] !== 0)) cvet(g, p, s.cv[p.ci], s.cs[p.ci] !== 0, t); });
    if (s.lik === 'ljubica' && S.uOblaku(N, s.x, s.y) && !s.kraj) { g.globalAlpha = .55; crtajLika(g, s.lik, s.x, s.y + .5, { smer: s.smer, poza: !s.tlo ? 'skok' : Math.abs(s.vx) > 12 ? 'hoda' : '', hod: ef.hod }); g.globalAlpha = 1; }
    if (N.pcela) C4.pcela(g, N, s, ef, t);
    N.rojevi.forEach(function (R, j) { C5.roj(g, s, j, t); });
    magla(g, N, s, kam, t, 1);
    if (N.opis.lampa) C9.lampa(g, N, s, kam, t);
    if (P.sneg) pahulje(g, kam, t);
    if (!N.krug) zidovi(g, N, kam);
    if (N.podne) C3.jara(g, N, s, kam, t);
    if (N.mrak) C3.mrak(g, N, s, kam, t, ef.krajT || 0);
    if (ef.cestice) ef.cestice.forEach(function (c) {
      var a = Math.max(0, c.z / c.z0); g.globalAlpha = a;
      if (c.v === 'krug') { g.strokeStyle = c.b; g.lineWidth = 2.2 * a + .4; krug2(g, c.x, c.y, c.r); g.stroke(); }
      else if (c.v === 'zv') { g.fillStyle = c.b; zvezda(g, c.x, c.y, c.r * (.5 + a * .5), c.z * .2); g.fill(); }
      else if (c.v === 'srce') { g.fillStyle = c.b; srce(g, c.x, c.y, c.r * (.6 + a * .4)); }
      else { g.fillStyle = c.b; krug2(g, c.x, c.y, c.r * a + .3); g.fill(); }
      g.globalAlpha = 1;
    });
    if (N.podne) C3.sat(g, N, s, kam, ef.cssK || 1, t);
    if (N.duge.length) C8.osvrt(g, N, s, t);
    if (N.krug) { C8.vrabac(g, N, s, t); C8.blesak(g, N, ef, t); C8.strane(g, N, kam); }
    g.restore();
    if (N.krug) C8.krugovi(g, N, s, kam.w, kam.h - 30, t);
    if (N.farbe.length) C7.brojac(g, N, s, kam.w, kam.h - 30, t);
  }

  var C3 = root.Crtez3({ T: T, LIN: LIN, krug2: krug2, elipsa: elipsa, zaobljen: zaobljen, crta: crta, slucaj: slucaj, sjaj: sjaj, mace: mace, zvezdica: zvezdica, srce: srce });
  var C4 = root.Crtez4({ T: T, LIN: LIN, krug2: krug2, elipsa: elipsa, zaobljen: zaobljen, crta: crta, slucaj: slucaj, sjaj: sjaj, stabljika: stabljika });
  var C5 = root.Crtez5({ T: T, LIN: LIN, krug2: krug2, elipsa: elipsa, zaobljen: zaobljen, crta: crta, slucaj: slucaj, sjaj: sjaj });
  var C6 = root.Crtez6({ T: T, LIN: LIN, krug2: krug2, elipsa: elipsa, zaobljen: zaobljen, crta: crta, slucaj: slucaj, sjaj: sjaj, zvezda: zvezda });
  var C7 = root.Crtez7({ T: T, LIN: LIN, krug2: krug2, elipsa: elipsa, zaobljen: zaobljen, crta: crta, slucaj: slucaj, sjaj: sjaj });
  var C43 = root.Crtez43({ T: T, LIN: LIN, krug2: krug2, crta: crta, sjaj: sjaj, slucaj: slucaj, lik: crtajLika });
  var C9 = root.Crtez9({ T: T, LIN: LIN, krug2: krug2, elipsa: elipsa, zaobljen: zaobljen, crta: crta, slucaj: slucaj, sjaj: sjaj, lik: crtajLika, pratilac: pratilac });
  var C8 = root.Crtez8({ T: T, LIN: LIN, krug2: krug2, elipsa: elipsa, zaobljen: zaobljen, crta: crta, slucaj: slucaj, sjaj: sjaj });
  var Crtez = { nacrtaj: nacrtaj, lik: crtajLika, prijatelj: prijatelj, srce: srce, zvezda: zvezda, GLAVE: GLAVE, kadStigne: null, oblakKorak: C43.korak };
  root.Crtez = Crtez;
})(typeof window !== 'undefined' ? window : this);

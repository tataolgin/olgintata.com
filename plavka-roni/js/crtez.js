// „Плавка рони”: цртање. Све се црта у јединицама света; платно је пре позива већ увећано (kam.k).
// Две ствари носе игру и обе су овде: боја сваке ствари зависи од дубине (испод линије своје боје је сива),
// а преко свега иде мрак који расте са дубином и у ком светле Плавка, браћа и сестре и пробуђене рибице.
(function (root) {
  'use strict';
  var T = 24, PI = Math.PI, S = root.Svet;
  function zaobljen(g, x, y, w, h, r) {
    g.beginPath(); g.moveTo(x + r, y); g.lineTo(x + w - r, y); g.quadraticCurveTo(x + w, y, x + w, y + r); g.lineTo(x + w, y + h - r); g.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    g.lineTo(x + r, y + h); g.quadraticCurveTo(x, y + h, x, y + h - r); g.lineTo(x, y + r); g.quadraticCurveTo(x, y, x + r, y); g.closePath();
  }
  // круг и елипса не смеју да добију полупречник мањи од нуле: arc за то баца грешку и зауставио би цртеж
  function krug2(g, x, y, r) { g.beginPath(); g.arc(x, y, r > 0 ? r : 0, 0, 7); }
  function elipsa(g, x, y, a, b, u) { g.beginPath(); g.ellipse(x, y, a > 0 ? a : 0, b > 0 ? b : 0, u || 0, 0, 7); }
  function crta(g, x0, y0, x1, y1) { g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); }
  function zvezda(g, x, y, r, u) { // звезда са четири крака, као на Плавкином џепу
    g.beginPath();
    for (var i = 0; i < 8; i++) { var a = (u || 0) + i * PI / 4, d = i % 2 ? r * .42 : r; g[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * d, y + Math.sin(a) * d); }
    g.closePath();
  }
  function slucaj(i) { var x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
  function izm(v, a, b) { return v < a ? a : v > b ? b : v; }

  // ---------- боје ----------
  function rgb(a) { return 'rgb(' + (a[0] | 0) + ',' + (a[1] | 0) + ',' + (a[2] | 0) + ')'; }
  function rgba(a, p) { return 'rgba(' + (a[0] | 0) + ',' + (a[1] | 0) + ',' + (a[2] | 0) + ',' + p + ')'; }
  function mes(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function tamnija(a, f) { return [a[0] * f, a[1] * f, a[2] * f]; }
  // како ствар изгледа кад њене боје нема: сиво-плава, по светлини оригинала
  function siva(a) { var l = a[0] * .3 + a[1] * .59 + a[2] * .11; return [l * .58 + 18, l * .64 + 26, l * .74 + 44]; }
  var BOJA = [[229, 54, 76], [255, 146, 40], [255, 206, 50], [86, 178, 82], [154, 108, 240], [70, 130, 230]]; // чисте боје за линије и ознаке
  var CISTA = [[226, 52, 74], [250, 142, 44], [248, 202, 52], [84, 174, 84], [156, 112, 238], [70, 130, 230], [60, 190, 200]]; // боје животиња и кућа; последња: шарена
  var IME_BOJE = ['црвена', 'наранџаста', 'жута', 'зелена', 'љубичаста', 'плава'];
  function osnovna(b) { return CISTA[b < 0 || b > 6 ? 6 : b]; }
  // Стање за слику која се управо црта: од њега зависи где су линије, где пада зрак у пећини и докле сеже искра.
  var SAD = null;
  // колико боје из породице fam (индекс у Svet.BOJE; 6 све боје; -1 неутрална) има у тачки: 0 до 1
  function kolikoBoje(N, fam, x, y) { if (fam < 0) return 1; return SAD ? S.boja(N, SAD, fam, x, y) : S.bojaIma(N, fam, y); }
  function uBoji(a, k) { return k >= 1 ? a : mes(siva(a), a, k < 0 ? 0 : k); }
  function bojaNa(N, a, fam, x, y) { return fam < 0 ? a : uBoji(a, kolikoBoje(N, fam, x, y)); }

  // Појас у ком је тачка: 0 на површини, 1 на првој линији, 2 на другој... У последњем појасу расте до дна нивоа.
  // Линије које су изнад мапе (ниво је исечак из дубине) овде се не броје; њих броји N.pre.
  function zonaL(N, L, y) {
    var y0 = N.povrsina, n = 0, i;
    if (y <= y0) return 0;
    for (i = 0; i < L.length; i++) { if (L[i] <= N.povrsina) continue; if (y < L[i]) return n + (y - y0) / Math.max(1, L[i] - y0); y0 = L[i]; n++; }
    return n + Math.min(1, (y - y0) / Math.max(1, N.H - y0));
  }
  function zona(N, y) { return zonaL(N, SAD ? SAD.lin : N.lin0, y); }
  function dub(N, y) { return N.pre + zona(N, y); } // дубина као број, за боју воде и стена
  var VODA = [[116, 216, 216], [60, 172, 202], [34, 118, 178], [26, 82, 148], [22, 58, 118], [16, 38, 88], [10, 22, 58]];
  var TAMA = [0, 0.1, 0.5, 0.74, 0.86, 0.92, 0.96];
  var STENA = [[224, 160, 134], [186, 138, 130], [116, 114, 146], [86, 92, 132], [64, 74, 112], [50, 58, 94], [40, 46, 78]];
  var RUB = [[126, 70, 64], [104, 66, 76], [50, 52, 92], [36, 42, 84], [28, 34, 70], [22, 26, 58], [16, 20, 46]];
  var KORA = [[250, 228, 188], [230, 206, 182], [150, 158, 190], [112, 124, 166], [88, 100, 144], [70, 80, 120], [56, 64, 100]];
  function izTabele(tab, t) {
    var i = Math.floor(t), k = t - i;
    if (i < 0) return tab[0]; if (i >= tab.length - 1) return tab[tab.length - 1];
    return typeof tab[0] === 'number' ? tab[i] + (tab[i + 1] - tab[i]) * k : mes(tab[i], tab[i + 1], k);
  }
  // Мрак по појасевима: ниво може да зада своју табелу (tama: на површини, на свакој линији, на дну);
  // иначе важи општа, а mrak је додатак испод прве линије.
  function osnova(N) { // N.tama: мрак по тежини (24. ниво)
    if (N.tamaTab) return;
    var n = 0, pre = 0, i, tab;
    N.lin0 = N.linije.map(function (L) { return L.y0; }); N.linMax = N.linije.map(function (L) { return Math.max(L.y0, L.y1); });
    for (i = 0; i < N.linije.length; i++) { if (Math.min(N.linije[i].y0, N.linije[i].y1) <= N.povrsina) pre++; else n++; }
    N.pre = pre + (N.def.dub0 || 0);
    if (N.tama || N.def.tama) tab = (N.tama || N.def.tama).slice(); else { tab = []; for (i = 0; i <= n + 1; i++) tab.push(Math.min(.97, TAMA[Math.min(i, TAMA.length - 1)] + (i >= 2 ? N.def.mrak || 0 : 0))); }
    N.tamaTab = tab;
  }
  function tama(N, y) { if (!N.tamaTab) osnova(N); var k = izTabele(N.tamaTab, zona(N, y)); return N.def.svice && SAD ? k * (1 - .8 * SAD.svetloje) : k; } // svice: мрак слаби са сваким пробуђеним јатом
  // усправан прелаз боје преко видљивог дела: tab је табела по дубини
  function preliv(g, N, kam, tab, alfa) {
    var gr = g.createLinearGradient(0, kam.y, 0, kam.y + kam.h);
    for (var i = 0; i <= 6; i++) { var y = kam.y + kam.h * i / 6, v = izTabele(tab, dub(N, y)); gr.addColorStop(i / 6, alfa ? rgba(alfa, v) : rgb(v)); }
    return gr;
  }

  // ---------- ликови ----------
  // Главе су исечене из цртежа ликова из књига. bx, by је брада на сличици, k размера, iza: коса пада иза тела.
  var GLAVE = { plavka: { w: 169, h: 130, bx: 85.5, by: 95.5, k: .2, iza: true, n: 3 }, mracko: { w: 115, h: 110, bx: 57, by: 108.5, k: .2, n: 3 },
    ruzica: { w: 312, h: 305, bx: 150, by: 211, k: .107, iza: true, n: 1, rupa: true },
    zarko: { w: 241, h: 216, bx: 115, by: 210, k: .106, n: 1 }, zlatko: { w: 236, h: 230, bx: 122, by: 222, k: .1, n: 1 },
    belka: { w: 230, h: 186, bx: 115, by: 174, k: .118, n: 1 },
    travka: { w: 315, h: 258, bx: 153, by: 213, k: .116, n: 1 }, ljubica: { w: 337, h: 357, bx: 165, by: 198, k: .102, iza: true, n: 1, rupa: true } }, BRADA = -20;
  if (typeof Image !== 'undefined') Object.keys(GLAVE).forEach(function (k) { var G = GLAVE[k]; G.s = new Image(); G.s.onload = function () { G.ok = true; if (Crtez.kadStigne) Crtez.kadStigne(); }; G.s.src = 'slike/glava-' + k + '.webp'; });
  var ODECA = {
    plavka: { h: '#5b8cc9', rukav: '#5b8cc9', kosa: '#2f55ad', koza: '#fcc89c', svetlo: [120, 180, 255] },
    mracko: { m: '#2a2730', sorc: '#3c4664', rukav: '#2a2730', kosa: '#1b1b26', koza: '#f1dacd', svetlo: [200, 190, 255] },
    ruzica: { h: '#f08a7a', rukav: '#f08a7a', kragna: '#c8434f', kosa: '#8d182c', koza: '#fcd2ae', svetlo: [236, 70, 92] },
    zarko: { m: '#ffc44a', sorc: '#ee8a2c', rukav: '#ffb347', kosa: '#f08a2e', koza: '#fcd2ae', svetlo: [255, 150, 50] },
    zlatko: { m: '#ffd23e', sorc: '#f2b400', rukav: '#ffd23e', kosa: '#f4c430', koza: '#fcd2ae', svetlo: [255, 214, 60] },
    travka: { h: '#6dbb45', rukav: '#6dbb45', kragna: '#4c9a36', sorc: '#4c9a36', kosa: '#1f8a4c', koza: '#fcd2ae', svetlo: [98, 190, 84] },
    belka: { m: '#a9cdea', sorc: '#fdfdfb', rukav: '#a9cdea', kragna: '#ffffff', kosa: '#f4f6fa', koza: '#fcd2ae', svetlo: [255, 255, 255] },
    ljubica: { h: '#6f55b8', rukav: '#b9a0e8', kragna: '#cdb8f2', kosa: '#5d47a6', koza: '#fcd2ae', svetlo: [160, 120, 240] }
  };
  // Лик. Усправан: (x, y) су стопала. Са o.ugao (пливање): (x, y) је средина груди, тело је нагнуто за тај угао,
  // а глава се нагне само мало, као у књизи, где деца роне главом напред а гледају у нас.
  function crtajLika(g, ko, x, y, o) {
    var O = ODECA[ko] || ODECA.plavka, plavka = ko === 'plavka', ruz = ko === 'ruzica', s = o.smer || 1, poza = o.poza, a = Math.sin((o.hod || 0) * PI * 2);
    var koza = O.koza, ivica = '#2a2238', G = GLAVE[ko], slicica = G && G.ok, pliva = o.ugao !== undefined, fi = o.ugao || 0;
    var nl = 0, nd = 0, dl = 0, dd = 0, ruL = [-6.6, -11.5], ruD = [6.6, -11.5];
    if (poza === 'hoda') { nl = a * 3.4; nd = -a * 3.4; ruL = [-6.6 - a * 2.6, -11.8]; ruD = [6.6 + a * 2.6, -11.8]; }
    else if (poza === 'pliva') { var zam = (a + 1) / 2; nl = a * 3; nd = -a * 3; ruL = [-12.5 + 5 * zam, -21.5 + 12 * zam]; ruD = [12.5 - 5 * zam, -21.5 + 12 * zam]; } // замах: руке из раширених иду низ тело
    else if (poza === 'lebdi') { nl = -1.4 + a * .7; nd = 1.4 - a * .7; ruL = [-11, -17.5 + a * 1.2]; ruD = [11, -17.5 - a * 1.2]; }
    else if (poza === 'slavi') { ruL = [-10, -26 - Math.abs(a) * 2]; ruD = [10, -26 - Math.abs(a) * 2]; }
    else if (poza === 'osam') { ruL = [-9.5, -15]; ruD = [9.5, -15]; nl = -2; nd = 2; }
    else if (poza === 'mase') { ruD = [10.4, -26.5 - a * 2.2]; }
    g.save(); g.translate(x, y); g.lineJoin = g.lineCap = 'round';
    // место браде: код пливања тело се окреће око груди (0, -14), па се и брада помера
    var bx = 0, by = BRADA, fg = 0;
    if (pliva) { bx = 6 * Math.sin(fi); by = -6 * Math.cos(fi); fg = fi * .3; }
    function glava(koja, doBrade, bezSredine) {
      g.save(); g.translate(bx, by); g.rotate(fg);
      if (doBrade) { g.beginPath(); g.rect(-34, -60, 68, 60.15); g.clip(); }
      else if (bezSredine) { g.beginPath(); g.rect(-40, -70, 80, 110); g.rect(-6.2, .1, 12.4, 40); g.clip('evenodd'); }
      if (s < 0 && koja < 2) g.scale(-1, 1);
      g.drawImage(G.s, koja * G.w, 0, G.w, G.h, -G.bx * G.k, -G.by * G.k, G.w * G.k, G.h * G.k);
      g.restore();
    }
    var koja = poza === 'osam' && G && G.n > 1 ? 1 : 0;
    if (slicica) { if (G.iza) glava(koja, false, G.rupa && pliva); }
    else if (G && G.iza) { g.fillStyle = O.kosa; g.save(); g.translate(bx, by); g.rotate(fg); g.beginPath(); g.moveTo(-9.6, -10); g.bezierCurveTo(-11.5, -20.5, 11.5, -20.5, 9.6, -10); g.bezierCurveTo(11.6, -3, 11, 3, 9.2, 6); g.lineTo(-9.2, 6); g.bezierCurveTo(-11, 3, -11.6, -3, -9.6, -10); g.closePath(); g.fill(); g.restore(); }
    g.save();
    if (pliva) { g.rotate(fi); g.translate(0, 14); }
    // ноге и боса стопала
    [[-2.7, nl, dl], [2.7, nd, dd]].forEach(function (n) {
      var x1 = n[0] + n[1], y1 = -2.2 + n[2];
      g.strokeStyle = ivica; g.lineWidth = 4.2; crta(g, n[0], -9, x1, y1);
      g.strokeStyle = koza; g.lineWidth = 2.8; crta(g, n[0], -9, x1, y1);
      if (plavka || ruz) { g.strokeStyle = '#fdfdf8'; g.lineWidth = 2.9; g.lineCap = 'butt'; crta(g, n[0], -9, n[0] + n[1] * .6, -9 + (y1 + 9) * .6); g.lineCap = 'round'; } // беле хеланке
      else if (ko === 'travka') { g.strokeStyle = O.sorc; g.lineWidth = 3.4; g.lineCap = 'butt'; crta(g, n[0], -9, n[0] + n[1] * .25, -9 + (y1 + 9) * .25); g.lineCap = 'round'; } // зелени шортс вири испод тунике
      g.fillStyle = koza; g.strokeStyle = ivica; g.lineWidth = .8; elipsa(g, x1 + (pliva ? 0 : s * .8), -1.3 + n[2], pliva ? 1.7 : 2.6, pliva ? 2.3 : 1.5); g.fill(); g.stroke();
    });
    if (O.h) { // туника или хаљина: Плавкина на пруге са џепом, Ружичина са пругама по сукњи, Травкина зелена са џепом, Љубичина на усправне пруге
      var sir = plavka ? 7.2 : 8, halj = function () { g.beginPath(); g.moveTo(-4.4, -20.8); g.lineTo(4.4, -20.8); g.quadraticCurveTo(5.9, -20.6, 6, -18.6); g.lineTo(sir, -8.6); g.quadraticCurveTo(sir + .1, -7, sir - 1.5, -7); g.lineTo(-sir + 1.5, -7); g.quadraticCurveTo(-sir - .1, -7, -sir, -8.6); g.lineTo(-6, -18.6); g.quadraticCurveTo(-5.9, -20.6, -4.4, -20.8); g.closePath(); };
      g.fillStyle = O.h; g.strokeStyle = ivica; g.lineWidth = 1.05; halj(); g.fill(); g.stroke();
      g.save(); halj(); g.clip();
      if (plavka) { g.strokeStyle = '#d3e5f8'; g.lineWidth = .9; [-18.4, -16, -13.6, -11.2, -8.8].forEach(function (yy) { crta(g, -8, yy, 8, yy); }); }
      else if (ruz) { g.fillStyle = '#fbd3c8'; g.fillRect(-9, -13.4, 18, 7); g.strokeStyle = '#d2475a'; g.lineWidth = 1; [-12.4, -10.2, -8].forEach(function (yy) { crta(g, -9, yy, 9, yy); }); }
      else if (ko === 'ljubica') { g.strokeStyle = '#b9a0e8'; g.lineWidth = 1.5; [-5.6, -1.9, 1.9, 5.6].forEach(function (xx) { crta(g, xx * .7, -21, xx * 1.25, -6.5); }); }
      else { g.strokeStyle = '#4c9a36'; g.lineWidth = .7; g.strokeRect(1.2, -15.4, 3, 2.6); g.fillStyle = '#3f8a30'; elipsa(g, 2.7, -16.2, 1.1, .7, -.6); g.fill(); }
      g.restore();
      if (plavka) {
        g.fillStyle = '#4a78b6'; g.strokeStyle = '#2c4a80'; g.lineWidth = .5; zaobljen(g, .7, -17.6, 3.8, 3.9, .8); g.fill(); g.stroke(); // џеп са звездом, увек на Плавкиној левој страни
        g.fillStyle = '#ffcc33'; g.strokeStyle = '#b97f00'; g.lineWidth = .4; zvezda(g, 2.6, -15.6, 1.6, 0); g.fill(); g.stroke();
      }
      g.fillStyle = plavka ? '#fff' : O.kragna; g.strokeStyle = ivica; g.lineWidth = .7; [-1, 1].forEach(function (q) { elipsa(g, q * 2, -19.9, 2.2, 1.5, q * .35); g.fill(); g.stroke(); });
    } else { // мајица и шортс: Мрачкова са звездама, Жаркова на пруге, Златкова са сунцем
      g.fillStyle = O.sorc; g.strokeStyle = ivica; g.lineWidth = 1.05; zaobljen(g, -5.7, -11.6, 11.4, 5.6, 1.8); g.fill(); g.stroke();
      g.lineWidth = .8; crta(g, 0, -8.2, 0, -6.2);
      g.fillStyle = O.m; g.lineWidth = 1.05; zaobljen(g, -5.6, -20.6, 11.2, 10.8, 3.6); g.fill(); g.stroke();
      if (ko === 'zarko') { g.save(); zaobljen(g, -5.6, -20.6, 11.2, 10.8, 3.6); g.clip(); g.strokeStyle = '#f08a2e'; g.lineWidth = 1.5; [-18.4, -15.4, -12.4].forEach(function (yy) { crta(g, -7, yy, 7, yy); }); g.restore(); }
      else if (ko === 'zlatko') { g.fillStyle = '#ff9a2e'; krug2(g, 0, -15, 1.9); g.fill(); g.strokeStyle = '#ff9a2e'; g.lineWidth = .7; for (var zi = 0; zi < 8; zi++) { var zu = zi * PI / 4; crta(g, Math.cos(zu) * 2.7, -15 + Math.sin(zu) * 2.7, Math.cos(zu) * 3.7, -15 + Math.sin(zu) * 3.7); } }
      else if (ko === 'belka') { g.fillStyle = O.kragna; g.strokeStyle = ivica; g.lineWidth = .6; [-1, 1].forEach(function (q) { elipsa(g, q * 2.1, -19.8, 2.3, 1.5, q * .35); g.fill(); g.stroke(); }); }
      else { g.fillStyle = '#fff'; [[-2.4, -15.6, 1.5], [2.6, -12.6, 1.2], [2.2, -17.4, .9]].forEach(function (z) { zvezda(g, z[0], z[1], z[2], 0); g.fill(); }); }
    }
    g.restore();
    if (poza === 'pliva') ruke(); // у пливању су руке иза главе, да јој не пређу преко лица
    // глава
    if (slicica) glava(koja, G.iza, false);
    else { g.save(); g.translate(bx, by); g.rotate(fg); g.fillStyle = koza; g.strokeStyle = ivica; g.lineWidth = 1.3; elipsa(g, 0, -8.6, 8.5, 8); g.fill(); g.stroke();
      g.fillStyle = '#1d2a56'; krug2(g, -3.2 + s * 1.1, -8.2, 1.25); g.fill(); krug2(g, 3.2 + s * 1.1, -8.2, 1.25); g.fill();
      g.strokeStyle = '#8a3b32'; g.lineWidth = 1; g.beginPath(); g.arc(s * 1.1, -5.4, 2.3, .25 * PI, .75 * PI); g.stroke();
      g.fillStyle = O.kosa; g.beginPath(); g.moveTo(-8.9, -7.6); g.bezierCurveTo(-10.6, -19, 10.6, -19, 8.9, -7.6); g.quadraticCurveTo(4, -13.5, -8.9, -7.6); g.closePath(); g.fill(); g.restore(); }
    // руке: кратак рукав, па гола рука. Последње, да се виде и испред главе (осим у пливању).
    function ruke() {
      g.save();
      if (pliva) { g.rotate(fi); g.translate(0, 14); }
      [[ruL, -5], [ruD, 5]].forEach(function (q) {
        var r = q[0], sx = q[1];
        g.strokeStyle = ivica; g.lineWidth = 3.7; crta(g, sx, -18.3, r[0], r[1]);
        g.strokeStyle = koza; g.lineWidth = 2.5; crta(g, sx, -18.3, r[0], r[1]);
        g.strokeStyle = O.rukav; g.lineWidth = 2.7; crta(g, sx, -18.3, sx + (r[0] - sx) * .4, -18.3 + (r[1] + 18.3) * .4);
        if (plavka) { g.strokeStyle = '#fdfdf8'; g.lineCap = 'butt'; crta(g, sx + (r[0] - sx) * .36, -18.3 + (r[1] + 18.3) * .36, sx + (r[0] - sx) * .5, -18.3 + (r[1] + 18.3) * .5); g.lineCap = 'round'; }
        g.fillStyle = koza; g.strokeStyle = ivica; g.lineWidth = .8; krug2(g, r[0], r[1], 1.8); g.fill(); g.stroke();
      });
      g.restore();
    }
    if (poza !== 'pliva') ruke();
    g.restore();
  }

  // ---------- риба ----------
  // Око: будно, или око рибе која спава. Рибе немају капке, па спавају отворених очију: око је мирно, без сјаја, а зеница гледа наниже.
  // spava: 0 будна, 1 спава (риба: отворено мирно око), 2 спава затворених очију (кит, медуза)
  function oko(g, x, y, r, spava, tam) {
    if (spava === 2) { g.strokeStyle = rgb(tam); g.lineWidth = 1; g.beginPath(); g.arc(x, y + .2, r * .66, .1 * PI, .9 * PI); g.stroke(); return; }
    g.fillStyle = spava ? '#d5dceb' : '#fff'; krug2(g, x, y, r); g.fill(); g.strokeStyle = rgb(tam); g.lineWidth = .6; g.stroke();
    if (spava) { g.fillStyle = '#3a3a52'; krug2(g, x, y + r * .3, r * .42); g.fill(); return; }
    g.fillStyle = '#1e1a2a'; krug2(g, x + r * .24, y + .05, r * .52); g.fill(); g.fillStyle = '#fff'; krug2(g, x + r * .4, y - r * .18, r * .18); g.fill();
  }
  function usta(g, x, y, srecna, tam) { g.strokeStyle = rgb(tam); g.lineWidth = .8; g.beginPath(); if (srecna) g.arc(x, y, 1.5, .15 * PI, .85 * PI); else g.arc(x + .2, y + 1.6, 1.3, 1.15 * PI, 1.8 * PI); g.stroke(); }
  // Округла рибица као у књизи („црвена као трешња”). a је боја тела, o: { smer, spava, srecna, rep (њихање), vel }
  function riba(g, x, y, a, o) {
    var k = o.vel || 1, sm = o.smer || 1, rep = Math.sin(o.rep || 0) * .5, tam = tamnija(a, .62), sv = mes(a, [255, 255, 255], .45);
    g.save(); g.translate(x, y); g.scale(sm * k, k); g.lineJoin = g.lineCap = 'round';
    g.fillStyle = rgb(tamnija(a, .86)); g.strokeStyle = rgb(tam); g.lineWidth = .9;
    g.beginPath(); g.moveTo(-5.4, 0); g.quadraticCurveTo(-9.5, -5 + rep * 3, -11.6, -5.4 + rep * 5); g.quadraticCurveTo(-9.4, rep * 2, -11.6, 5.4 + rep * 5); g.quadraticCurveTo(-9.5, 5 + rep * 3, -5.4, 0); g.closePath(); g.fill(); g.stroke(); // реп
    g.beginPath(); g.moveTo(-3, -5.2); g.quadraticCurveTo(-1, -9.6, 3.4, -6); g.closePath(); g.fill(); g.stroke();   // леђно пераје
    g.fillStyle = rgb(a); elipsa(g, 0, 0, 7.4, 6.2); g.fill(); g.stroke();
    g.fillStyle = rgba(sv, .55); elipsa(g, -.6, -2.6, 4.2, 1.9, -.15); g.fill();
    g.fillStyle = rgb(tamnija(a, .8)); g.beginPath(); g.moveTo(-1.6, 1.4); g.quadraticCurveTo(-4.6, 3.4 + rep * 2, -1.8, 4.6); g.closePath(); g.fill(); g.stroke(); // бочно пераје
    oko(g, 3.4, -1.2, 2.5, o.spava ? 1 : 0, tam);
    g.strokeStyle = rgb(tam); g.lineWidth = .8; g.beginPath(); if (o.srecna) g.arc(5.2, 1.6, 1.7, .15 * PI, .85 * PI); else g.arc(5.4, 3.4, 1.4, 1.15 * PI, 1.8 * PI); g.stroke();
    g.restore();
  }
  // мала витка рибица за јата у позадини
  function ribica(g, x, y, a, sm, k, rep) {
    g.save(); g.translate(x, y); g.scale(sm * k, k);
    g.fillStyle = rgb(a); g.beginPath(); g.moveTo(5, 0); g.quadraticCurveTo(1, -3, -3.4, 0); g.lineTo(-6.4, -2.4 + rep); g.lineTo(-5.6, 0); g.lineTo(-6.4, 2.4 + rep); g.lineTo(-3.4, 0); g.quadraticCurveTo(1, 3, 5, 0); g.closePath(); g.fill();
    g.fillStyle = 'rgba(20,20,40,.8)'; krug2(g, 2.8, -.5, .6); g.fill();
    g.restore();
  }

  // ---------- остале животиње ----------
  // Све примају исто: a је боја (већ посивела ако те боје нема), o: { smer, spava, srecna, rep, vel }.
  // пламенчић: рибица са репом и перајем као пламичак
  function plamencic(g, x, y, a, o) {
    var k = o.vel || 1, sm = o.smer || 1, rep = Math.sin(o.rep || 0) * .5, tam = tamnija(a, .6), zu = mes(a, [255, 236, 120], .55);
    g.save(); g.translate(x, y); g.scale(sm * k, k); g.lineJoin = g.lineCap = 'round';
    g.fillStyle = rgb(zu); g.strokeStyle = rgb(tam); g.lineWidth = .9;
    g.beginPath(); g.moveTo(-5, 0); g.quadraticCurveTo(-8, -4 + rep * 3, -13, -6.5 + rep * 5); g.lineTo(-10, -1.6 + rep * 3); g.lineTo(-14.5, rep * 5); g.lineTo(-10, 1.6 + rep * 3); g.lineTo(-13, 6.5 + rep * 5); g.quadraticCurveTo(-8, 4 + rep * 3, -5, 0); g.closePath(); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(-3.6, -4); g.lineTo(-2.4, -8.6); g.lineTo(-.4, -5.4); g.lineTo(1.6, -9.6); g.lineTo(3, -4.6); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = rgb(a); g.beginPath(); g.moveTo(8.4, .2); g.quadraticCurveTo(5, -6.4, -1.5, -5.2); g.quadraticCurveTo(-7, -3.6, -6.6, 0); g.quadraticCurveTo(-7, 3.8, -1.5, 5.2); g.quadraticCurveTo(5, 6.2, 8.4, .2); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = rgba(zu, .8); elipsa(g, 0, 2, 4.4, 2, .1); g.fill();
    oko(g, 4, -1.2, 2.3, o.spava ? 1 : 0, tam); usta(g, 6.2, 1.8, o.srecna, tam);
    g.restore();
  }
  // морски коњиц: усправан, са њушком, круном и увијеним репом
  function konjic(g, x, y, a, o) {
    var k = (o.vel || 1) * 1.05, sm = o.smer || 1, nj = Math.sin(o.rep || 0) * .12, tam = tamnija(a, .58), sv = mes(a, [255, 255, 255], .4);
    g.save(); g.translate(x, y); g.scale(sm * k, k); g.rotate(nj); g.lineJoin = g.lineCap = 'round';
    g.strokeStyle = rgb(tam); g.lineWidth = 5.2; g.beginPath(); g.moveTo(.5, -5); g.bezierCurveTo(-5.5, -3, -5, 5, -1, 6.5); g.bezierCurveTo(3.5, 8, 3.6, 12.4, 0, 12.4); g.bezierCurveTo(-2.6, 12.4, -2.4, 9.6, -.4, 9.8); g.stroke();
    g.strokeStyle = rgb(a); g.lineWidth = 3.4; g.stroke();
    g.fillStyle = rgb(a); g.strokeStyle = rgb(tam); g.lineWidth = .9; elipsa(g, -1.6, .6, 3.6, 4.6, .2); g.fill(); g.stroke();
    g.fillStyle = rgb(sv); elipsa(g, -.6, 1, 1.6, 2.8, .2); g.fill();
    g.fillStyle = rgb(tamnija(a, .85)); g.beginPath(); g.moveTo(-4.6, -1.5); g.lineTo(-8, -.2 + Math.sin((o.rep || 0) * 3) * .8); g.lineTo(-4.8, 2.2); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = rgb(a); g.beginPath(); g.moveTo(-2.2, -7.4); g.quadraticCurveTo(-2.6, -12, 1.6, -11.6); g.quadraticCurveTo(4.2, -11.2, 4.4, -8.8); g.lineTo(8.6, -7.6); g.lineTo(8.4, -5.8); g.lineTo(4, -6); g.quadraticCurveTo(2.4, -3.6, -.6, -4.4); g.closePath(); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(-1.2, -11.4); g.lineTo(-1.8, -13.6); g.lineTo(.2, -12); g.lineTo(1, -14); g.lineTo(2, -11.6); g.stroke();
    oko(g, 1.6, -8.6, 1.9, o.spava ? 1 : 0, tam);
    g.restore();
  }
  // риба папагај: шарена, са кљуном. kb је колико боје има (0 сива, 1 пуна боја).
  function papagaj(g, x, y, kb, o) {
    var k = (o.vel || 1) * 1.25, sm = o.smer || 1, rep = Math.sin(o.rep || 0) * .5, T1 = uBoji([52, 190, 196], kb), T2 = uBoji([240, 112, 160], kb), T3 = uBoji([250, 210, 70], kb), T4 = uBoji([90, 130, 230], kb), tam = tamnija(T1, .55);
    g.save(); g.translate(x, y); g.scale(sm * k, k); g.lineJoin = g.lineCap = 'round'; g.strokeStyle = rgb(tam); g.lineWidth = .9;
    g.fillStyle = rgb(T3); g.beginPath(); g.moveTo(-6.4, 0); g.quadraticCurveTo(-10, -5 + rep * 3, -12.6, -5.6 + rep * 5); g.quadraticCurveTo(-10.6, rep * 2, -12.6, 5.6 + rep * 5); g.quadraticCurveTo(-10, 5 + rep * 3, -6.4, 0); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = rgb(T4); g.beginPath(); g.moveTo(-5, -4.4); g.quadraticCurveTo(-1, -9.4, 4.6, -5.2); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = rgb(T1); g.beginPath(); g.moveTo(8.6, .4); g.quadraticCurveTo(6.4, -6.4, -1, -5.8); g.quadraticCurveTo(-7.6, -4.6, -7.4, 0); g.quadraticCurveTo(-7.6, 4.8, -1, 6); g.quadraticCurveTo(6, 6.6, 8.6, .4); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = rgb(T2); elipsa(g, 2.6, 2.4, 3.2, 2.2, -.2); g.fill();
    g.fillStyle = rgb(T3); g.beginPath(); g.moveTo(-1.4, 1.2); g.quadraticCurveTo(-4.8, 3 + rep * 2, -1.8, 4.6); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = rgb(uBoji([255, 250, 236], kb)); g.beginPath(); g.moveTo(8.9, .4); g.lineTo(6.2, -1.5); g.lineTo(6.2, 2.5); g.closePath(); g.fill(); g.stroke();
    oko(g, 4.2, -2, 2.1, o.spava ? 1 : 0, tam);
    g.restore();
  }
  // рибица чистач: витка, са тамном пругом од њушке до репа
  function cistac(g, x, y, a, o) {
    var k = (o.vel || 1) * .95, sm = o.smer || 1, rep = Math.sin(o.rep || 0) * .5, tam = tamnija(a, .5), sv = mes(a, [255, 255, 255], .55);
    g.save(); g.translate(x, y); g.scale(sm * k, k); g.lineJoin = g.lineCap = 'round'; g.strokeStyle = rgb(tam); g.lineWidth = .9;
    g.fillStyle = rgb(tamnija(a, .8)); g.beginPath(); g.moveTo(-7.4, 0); g.lineTo(-12, -4 + rep * 5); g.lineTo(-10.4, rep * 3); g.lineTo(-12, 4 + rep * 5); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = rgb(a); g.beginPath(); g.moveTo(9.4, .2); g.quadraticCurveTo(4, -4.8, -3, -3.6); g.quadraticCurveTo(-8.4, -2.4, -8, 0); g.quadraticCurveTo(-8.4, 2.6, -3, 3.8); g.quadraticCurveTo(4, 4.8, 9.4, .2); g.closePath(); g.fill(); g.stroke();
    g.strokeStyle = rgb(tam); g.lineWidth = 1.5; g.beginPath(); g.moveTo(7.4, -.2); g.quadraticCurveTo(0, -1.6, -7.6, 0); g.stroke();
    g.fillStyle = rgba(sv, .8); elipsa(g, 0, 1.8, 5, 1.2, .05); g.fill();
    oko(g, 5.2, -1.3, 1.7, o.spava ? 1 : 0, tam);
    g.restore();
  }
  // медуза: мала (залутала), фењер и велика (кућа) су иста слика у три величине; sija: колико јој светли средина
  function meduza(g, x, y, a, o, k, sija) {
    var t = o.rep || 0, puls = 1 + Math.sin(t * .6) * .07, tam = tamnija(a, .6), sv = mes(a, [255, 255, 255], .55), i;
    g.save(); g.translate(x, y); g.scale(k, k); g.lineJoin = g.lineCap = 'round';
    for (i = 0; i < 5; i++) { var bx = (i - 2) * 3.4, nj = Math.sin(t * .5 + i * 1.3) * 2.4; g.strokeStyle = rgba(i % 2 ? sv : a, .85); g.lineWidth = 1.5; g.beginPath(); g.moveTo(bx, 1); g.bezierCurveTo(bx + nj, 6, bx - nj, 11, bx + nj * .6, 15 + (i % 2) * 3); g.stroke(); }
    g.fillStyle = rgba(a, .88); g.strokeStyle = rgb(tam); g.lineWidth = 1;
    g.beginPath(); g.moveTo(-9 * puls, 1.4); g.bezierCurveTo(-10 * puls, -11 / puls, 10 * puls, -11 / puls, 9 * puls, 1.4); g.quadraticCurveTo(6, 3.4, 4.5, 1.6); g.quadraticCurveTo(2.2, 3.6, 0, 1.6); g.quadraticCurveTo(-2.2, 3.6, -4.5, 1.6); g.quadraticCurveTo(-6, 3.4, -9 * puls, 1.4); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = rgba(sv, .6); elipsa(g, -2.4, -4.8, 4, 2, -.3); g.fill();
    if (sija > 0) { g.fillStyle = 'rgba(255,246,190,' + (.9 * sija).toFixed(2) + ')'; krug2(g, 0, -3.4, 3.2); g.fill(); }
    if (o.spava) { g.strokeStyle = rgb(tam); g.lineWidth = .9; g.beginPath(); g.arc(-3, -1.2, 1.2, .1 * PI, .9 * PI); g.stroke(); g.beginPath(); g.arc(3, -1.2, 1.2, .1 * PI, .9 * PI); g.stroke(); }
    else { g.fillStyle = '#2a2040'; krug2(g, -3, -1.4, 1.1); g.fill(); krug2(g, 3, -1.4, 1.1); g.fill(); }
    g.strokeStyle = rgb(tam); g.lineWidth = .7; g.beginPath(); if (o.srecna) g.arc(0, -.6, 1.4, .15 * PI, .85 * PI); else g.arc(0, .5, 1, 1.15 * PI, 1.85 * PI); g.stroke();
    g.restore();
  }
  // светлећа рибица из дубине: тамна док спава, а кад се пробуди, сија плаво (o.sija)
  function svitac(g, x, y, o) {
    var k = (o.vel || 1), sm = o.smer || 1, rep = Math.sin(o.rep || 0) * .5, sija = o.sija ? 1 : 0, a = sija ? [70, 150, 240] : [58, 70, 110], tam = tamnija(a, .5), sp = sija ? 'rgba(200,244,255,.96)' : 'rgba(150,190,230,.4)';
    g.save(); g.translate(x, y); g.scale(sm * k, k); g.lineJoin = g.lineCap = 'round'; g.strokeStyle = rgb(tam); g.lineWidth = .9;
    g.fillStyle = rgb(tamnija(a, .8)); g.beginPath(); g.moveTo(-6, 0); g.lineTo(-11, -4.4 + rep * 5); g.lineTo(-9.4, rep * 3); g.lineTo(-11, 4.4 + rep * 5); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = rgb(a); elipsa(g, 0, 0, 7.2, 5.2); g.fill(); g.stroke();
    g.fillStyle = sp; [[-3.4, 2.4], [-.6, 3], [2.2, 2.6]].forEach(function (q) { krug2(g, q[0], q[1], .9); g.fill(); });
    g.strokeStyle = rgb(tam); g.lineWidth = .8; g.beginPath(); g.moveTo(3, -4.4); g.quadraticCurveTo(6, -9.4, 9, -6.6); g.stroke();
    g.fillStyle = sp; krug2(g, 9, -6.6, sija ? 1.9 : 1.3); g.fill();
    oko(g, 3.4, -1, 2.2, o.spava ? 1 : 0, tam); usta(g, 5.2, 1.8, o.srecna, tam);
    g.restore();
  }
  // кит: Стари Кит (k око 2) и мали кит (k око 0,34; mali: дебље линије и веће око)
  function kit(g, x, y, o, k, mali) {
    var sm = o.smer || 1, rep = Math.sin(o.rep || 0), a = mali ? [104, 136, 186] : [64, 88, 134], tam = tamnija(a, .55), tr = mali ? [196, 214, 236] : [150, 172, 206], dl = mali ? 2.6 : 1.5, i;
    g.save(); g.translate(x, y); g.scale(sm * k, k); g.lineJoin = g.lineCap = 'round'; g.strokeStyle = rgb(tam); g.lineWidth = dl;
    g.fillStyle = rgb(tamnija(a, .86)); g.beginPath(); g.moveTo(-52, 0); g.quadraticCurveTo(-64, -6 + rep * 4, -76, -18 + rep * 7); g.quadraticCurveTo(-70, -3 + rep * 5, -78, 6 + rep * 7); g.quadraticCurveTo(-66, 8 + rep * 4, -52, 6); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = rgb(a); g.beginPath(); g.moveTo(58, 2); g.bezierCurveTo(58, -22, 20, -26, -14, -18); g.bezierCurveTo(-34, -13, -48, -6, -56, 0); g.bezierCurveTo(-48, 9, -30, 18, 0, 20); g.bezierCurveTo(34, 22, 58, 18, 58, 2); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = rgb(tr); g.beginPath(); g.moveTo(57, 6); g.bezierCurveTo(40, 10, 10, 10, -20, 12); g.bezierCurveTo(-6, 19, 30, 22, 50, 15); g.quadraticCurveTo(56, 12, 57, 6); g.closePath(); g.fill();
    g.strokeStyle = rgba(tam, .45); g.lineWidth = dl * .6; for (i = 0; i < 4; i++) { g.beginPath(); g.moveTo(48 - i * 3, 9.5 + i * 1.6); g.quadraticCurveTo(20, 13 + i * 1.7, -8 + i * 4, 13.5 + i * 1.3); g.stroke(); }
    g.strokeStyle = rgb(tam); g.lineWidth = dl; g.fillStyle = rgb(tamnija(a, .9)); g.beginPath(); g.moveTo(14, 10); g.quadraticCurveTo(4, 26 + rep * 2, -8, 26 + rep * 2); g.quadraticCurveTo(0, 16, 2, 10); g.closePath(); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(56, 3); g.quadraticCurveTo(46, 7.5, 32, 5); g.stroke();
    if (o.spava) { g.beginPath(); g.arc(36, -3, 2.8, .1 * PI, .9 * PI); g.stroke(); }
    else { g.fillStyle = '#fff'; krug2(g, 36, -4, mali ? 4.8 : 3.4); g.fill(); g.lineWidth = dl * .6; g.stroke(); g.fillStyle = '#1e1a2a'; krug2(g, 36.6, -3.8, mali ? 2.7 : 1.7); g.fill(); g.fillStyle = '#fff'; krug2(g, 37.3, -4.7, mali ? 1 : .6); g.fill(); }
    if (!mali) { g.fillStyle = 'rgba(230,236,246,.8)'; [[10, -19, 2.2], [-6, -15, 1.6], [24, -20, 1.4], [44, -12, 1.8], [-24, -9, 1.5]].forEach(function (q) { krug2(g, q[0], q[1], q[2]); g.fill(); }); }
    g.restore();
  }
  // велика корњача; pliva: замахује перајима; kb: колико има зелене
  function kornjaca(g, x, y, sm, t, pliva, kb) {
    var a = uBoji([96, 164, 90], kb), ok = uBoji([134, 112, 62], kb), tam = tamnija(ok, .55), ko = uBoji([168, 198, 118], kb), zam = pliva ? Math.sin(t * 3.2) : Math.sin(t * .9) * .25;
    g.save(); g.translate(x, y); g.scale(sm, 1); g.lineJoin = g.lineCap = 'round'; g.strokeStyle = rgb(tam); g.lineWidth = 1.3; g.fillStyle = rgb(ko);
    g.beginPath(); g.moveTo(-22, 2); g.quadraticCurveTo(-34, 4 + zam * 3, -40, 10 + zam * 5); g.quadraticCurveTo(-30, 12 + zam * 3, -20, 7); g.closePath(); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(10, 4); g.quadraticCurveTo(16, 16 + zam * 9, 2, 26 + zam * 10); g.quadraticCurveTo(0, 14 + zam * 4, 0, 6); g.closePath(); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(22, -3); g.quadraticCurveTo(30, -10, 39, -8); g.quadraticCurveTo(45, -5, 43, 0); g.quadraticCurveTo(36, 5, 24, 4); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#fff'; krug2(g, 37, -4, 2.4); g.fill(); g.lineWidth = .7; g.stroke(); g.fillStyle = '#1e1a2a'; krug2(g, 37.7, -3.8, 1.3); g.fill();
    g.strokeStyle = rgb(tam); g.lineWidth = .9; g.beginPath(); g.arc(40, -.6, 2, .2 * PI, .8 * PI); g.stroke();
    g.lineWidth = 1.3; g.fillStyle = rgb(ok); g.beginPath(); g.moveTo(-28, 4); g.bezierCurveTo(-28, -22, 28, -22, 28, 4); g.quadraticCurveTo(0, 12, -28, 4); g.closePath(); g.fill(); g.stroke();
    g.strokeStyle = rgba(tam, .6); g.lineWidth = 1; g.beginPath(); g.moveTo(-18, -8); g.lineTo(-8, 5.5); g.moveTo(0, -15.5); g.lineTo(0, 8); g.moveTo(18, -8); g.lineTo(8, 5.5); g.moveTo(-20, -4); g.quadraticCurveTo(0, -9, 20, -4); g.stroke();
    g.fillStyle = rgba(a, .55); elipsa(g, -6, -9, 9, 3, -.2); g.fill();
    g.restore();
  }
  // животиња по врсти: b је њена боја (индекс), kb колико те боје има у њеној тачки
  var VRSTE = {}; // врсте из другог зарона (js/crtez2.js)
  function zivotinja(g, v, x, y, b, kb, o) {
    var a = uBoji(osnovna(b), kb);
    if (VRSTE[v]) VRSTE[v](g, x, y, a, o, kb);
    else if (v === 'plamencic') plamencic(g, x, y, a, o);
    else if (v === 'konjic') konjic(g, x, y, a, o);
    else if (v === 'papagaj') papagaj(g, x, y, kb, o);
    else if (v === 'cistac') cistac(g, x, y, a, o);
    else if (v === 'meduzica') meduza(g, x, y, a, o, .56 * (o.vel || 1), 0);
    else if (v === 'svitac') svitac(g, x, y, o);
    else if (v === 'kitic') kit(g, x, y, o, .36 * (o.vel || 1), true);
    else riba(g, x, y, a, o);
  }

  // ---------- припрема нивоа: стене и украси се једном сложе, па се само цртају ----------
  var RC = 8.5, RF = 6; // заобљење испупченог и удубљеног угла стене
  function pripremi(N) {
    if (N.crt) return N.crt;
    osnova(N);
    var w = N.w, h = N.h, delovi = [], VIS = 6, r, c;
    function cv(c, r) { return S.cvrsto(N, c, r < 0 && N.nacin === 'kit' ? 0 : r); } // у 24. нивоу слика на крају иде изнад мапе
    for (var r0 = 0; r0 < h; r0 += VIS) {
      var telo = new Path2D(), rub = new Path2D(), kora = new Path2D(), pege = new Path2D();
      for (r = r0; r < Math.min(h, r0 + VIS); r++) for (c = 0; c < w; c++) {
        var x = c * T, y = r * T;
        if (cv(c, r)) {
          var G = cv(c, r - 1), D = cv(c, r + 1), L = cv(c - 1, r), De = cv(c + 1, r);
          var gl = !G && !L ? RC : 0, gd = !G && !De ? RC : 0, dd = !D && !De ? RC : 0, dl = !D && !L ? RC : 0;
          telo.moveTo(x + gl, y); telo.lineTo(x + T - gd, y); if (gd) telo.quadraticCurveTo(x + T, y, x + T, y + gd); telo.lineTo(x + T, y + T - dd); if (dd) telo.quadraticCurveTo(x + T, y + T, x + T - dd, y + T);
          telo.lineTo(x + dl, y + T); if (dl) telo.quadraticCurveTo(x, y + T, x, y + T - dl); telo.lineTo(x, y + gl); if (gl) telo.quadraticCurveTo(x, y, x + gl, y); telo.closePath();
          // ивица према води
          if (!G) { rub.moveTo(x + gl, y); rub.lineTo(x + T - gd, y); kora.moveTo(x + (gl ? gl * .7 : 0), y + 2.6); kora.lineTo(x + T - (gd ? gd * .7 : 0), y + 2.6); }
          if (!De) { rub.moveTo(x + T, y + gd); rub.lineTo(x + T, y + T - dd); }
          if (!D) { rub.moveTo(x + dl, y + T); rub.lineTo(x + T - dd, y + T); }
          if (!L) { rub.moveTo(x, y + gl); rub.lineTo(x, y + T - dl); }
          if (gl) { rub.moveTo(x, y + gl); rub.quadraticCurveTo(x, y, x + gl, y); }
          if (gd) { rub.moveTo(x + T - gd, y); rub.quadraticCurveTo(x + T, y, x + T, y + gd); }
          if (dd) { rub.moveTo(x + T, y + T - dd); rub.quadraticCurveTo(x + T, y + T, x + T - dd, y + T); }
          if (dl) { rub.moveTo(x + dl, y + T); rub.quadraticCurveTo(x, y + T, x, y + T - dl); }
          // рупице и пеге, да стена личи на корал
          var q = slucaj(c * 13.1 + r * 7.7);
          if (q < .7) { var px = x + 5 + slucaj(c * 3.3 + r * 9.1) * 14, py = y + 6 + slucaj(c * 5.9 + r * 2.3) * 12; pege.moveTo(px + 3, py); pege.ellipse(px, py, 2 + q * 3, 1.4 + q * 1.6, q * 3, 0, 7); }
          if (q > .45) { var px2 = x + 4 + slucaj(c * 8.1 + r * 4.7) * 16, py2 = y + 5 + slucaj(c * 1.7 + r * 6.3) * 14; pege.moveTo(px2 + 1.2, py2); pege.arc(px2, py2, 1.2, 0, 7); }
        } else {
          // удубљени углови: мали испун у води, да стена не буде степенаста
          var gg = cv(c, r - 1), dd2 = cv(c, r + 1), ll = cv(c - 1, r), de2 = cv(c + 1, r);
          if (gg && ll) { telo.moveTo(x, y); telo.lineTo(x + RF, y); telo.quadraticCurveTo(x, y, x, y + RF); telo.closePath(); rub.moveTo(x + RF, y); rub.quadraticCurveTo(x, y, x, y + RF); }
          if (gg && de2) { telo.moveTo(x + T, y); telo.lineTo(x + T - RF, y); telo.quadraticCurveTo(x + T, y, x + T, y + RF); telo.closePath(); rub.moveTo(x + T - RF, y); rub.quadraticCurveTo(x + T, y, x + T, y + RF); }
          if (dd2 && ll) { telo.moveTo(x, y + T); telo.lineTo(x + RF, y + T); telo.quadraticCurveTo(x, y + T, x, y + T - RF); telo.closePath(); rub.moveTo(x + RF, y + T); rub.quadraticCurveTo(x, y + T, x, y + T - RF); }
          if (dd2 && de2) { telo.moveTo(x + T, y + T); telo.lineTo(x + T - RF, y + T); telo.quadraticCurveTo(x + T, y + T, x + T, y + T - RF); telo.closePath(); rub.moveTo(x + T - RF, y + T); rub.quadraticCurveTo(x + T, y + T, x + T, y + T - RF); }
        }
      }
      delovi.push({ y0: r0 * T, y1: Math.min(h, r0 + VIS) * T, telo: telo, rub: rub, kora: kora, pege: pege });
    }


    // украси: по један на поду, плафону или зиду, бирани бројем који зависи само од поља (увек исти).
    // Сваки памти своју праву боју и породицу; колико се те боје види, рачуна се при цртању (линија, зрак, искра).
    var ukrasi = [], zauzeto = [];
    function zauzmi(p, r2) { zauzeto.push([p.x, p.y, r2]); }
    N.domovi.forEach(function (D) { if (!D.kor) zauzmi({ x: D.x, y: D.y - 10 }, D.v === 'livada' ? 66 : 44); }); (N.leje || []).forEach(function (L) { for (var x = L.x0; x <= L.x1; x += 12) zauzmi({ x: x, y: L.y - 4 }, 18); }); N.skoljke.forEach(function (p) { zauzmi(p, 26); }); N.jezevi.forEach(function (p) { zauzmi(p, 17); });
    N.bebe.forEach(function (b) { b.mesta.forEach(function (p) { zauzmi(p, 17); }); }); N.zvezde.forEach(function (p) { zauzmi(p, 15); }); N.spavaci.forEach(function (p) { zauzmi(p, 17); });
    // други зарон, друга тура: зарасли пролази, леје острига, капице и прагови
    (N.zarasli || []).forEach(function (q) { for (var x = q.x0; x <= q.x1; x += 14) for (var y = q.y0; y <= q.y1 + 12; y += 14) zauzmi({ x: x, y: y }, 18); });
    (N.ostrige || []).forEach(function (L) { for (var x = L.x0 - 6; x <= L.x1 + 6; x += 12) zauzmi({ x: x, y: L.y - 6 }, 18); });
    (N.ogl || []).forEach(function (o) { zauzmi(o, 30); }); (N.pragovi || []).forEach(function (q) { for (var x = q.x0; x <= q.x1; x += 12) for (var y = 0; y < 3; y++) zauzmi({ x: x, y: q.y + (y - 1) * 16 }, 20); });
    function slobodno(x, y) { for (var i = 0; i < zauzeto.length; i++) { var z = zauzeto[i]; if ((z[0] - x) * (z[0] - x) + (z[1] - y) * (z[1] - y) < z[2] * z[2]) return false; } return true; }
    var redP = Math.round(N.povrsina / T), LV = N.def.trava || [];
    function livada(c, r) { for (var i = 0; i < LV.length; i++) if (c >= LV[i][0] && c <= LV[i][2] && r >= LV[i][1] && r <= LV[i][3]) return true; return false; } // поља воде над ливадом морске траве
    function dodaj(v, x, y, fam, a, vel, f, dole) { ukrasi.push({ v: v, x: x, y: y, vel: vel, f: f, dole: dole, a: a, fam: fam, kes: [], c: '', ct: '', cs: '' }); }
    for (r = redP + 1; r < h; r++) for (c = 0; c < w; c++) {
      if (!cv(c, r)) continue;
      var x0 = c * T + T / 2, q1 = slucaj(c * 7.3 + r * 13.7), q2 = slucaj(c * 2.9 + r * 5.3), t = N.pre + zonaL(N, N.linMax, r * T), vel = .8 + q2 * .5, fz = q2 * 6;
      if (!cv(c, r - 1) && r - 1 >= redP + 1 && slobodno(x0, r * T - 8)) { // под
        var yp = r * T + 1, xx = x0 + (q2 - .5) * 8;
        if (livada(c, r - 1)) { dodaj('trava', xx - 6, yp, 3, [66, 168, 92], 1.4 + q2 * .5, fz); dodaj('trava', xx + 6, yp, 3, [92, 184, 100], 1.2 + q1 * .5, fz + 2); } // ливада морске траве
        else if (t < 1) {
          if (q1 < .24) dodaj('koral', xx, yp, 0, [232, 62, 82], vel, fz);
          else if (q1 < .36) dodaj('anemona', xx, yp, 0, [244, 96, 118], vel, fz);
          else if (q1 < .46) dodaj('lepeza', xx, yp, 0, [222, 70, 104], vel, fz);
          else if (q1 < .55) dodaj('sundjer', xx, yp, 2, [250, 204, 70], vel, fz);
          else if (q1 < .68) dodaj('trava', xx, yp, 3, [78, 170, 96], vel, fz);
          else if (q1 < .75) dodaj('zvezdaca', xx, yp - 2, 0, [236, 78, 70], vel, fz);
          else if (q1 < .8) dodaj('kamencici', xx, yp, -1, [170, 166, 172], vel, fz);
        } else if (t < 2) {
          if (q1 < .13) dodaj('koral', xx, yp, 0, [232, 62, 82], vel, fz);
          else if (q1 < .3) dodaj('sundjer', xx, yp, 1, [250, 150, 50], vel, fz);
          else if (q1 < .41) dodaj('anemona', xx, yp, 1, [252, 164, 72], vel, fz);
          else if (q1 < .54) dodaj('trava', xx, yp, 3, [70, 160, 96], vel, fz);
          else if (q1 < .66) dodaj('kamencici', xx, yp, -1, [150, 152, 166], vel, fz);
          else if (q1 < .72) dodaj('zvezdaca', xx, yp - 2, 1, [250, 150, 60], vel, fz);
          else if (q1 < .77) dodaj('lepeza', xx, yp, 0, [222, 70, 104], vel, fz);
        } else if (t < 4) {
          if (q1 < .15) dodaj('sundjer', xx, yp, 2, [246, 206, 76], vel, fz);
          else if (q1 < .3) dodaj('trava', xx, yp, 3, [66, 150, 96], vel, fz);
          else if (q1 < .46) dodaj('kamencici', xx, yp, -1, [134, 140, 160], vel, fz);
          else if (q1 < .52) dodaj('koral', xx, yp, 1, [250, 150, 60], vel, fz);
          else if (q1 < .58 && t >= 3) dodaj('anemona', xx, yp, 4, [168, 124, 240], vel, fz);
        } else {
          if (q1 < .14) dodaj('anemona', xx, yp, 4, [168, 124, 240], vel, fz);
          else if (q1 < .3) dodaj('kamencici', xx, yp, -1, [120, 128, 152], vel, fz);
          else if (q1 < .4) dodaj('lepeza', xx, yp, 4, [150, 110, 226], vel, fz);
          else if (q1 < .47) dodaj('sundjer', xx, yp, 5, [90, 140, 226], vel, fz);
        }
      }
      if (!cv(c, r + 1) && r + 1 < h && q1 > .8 && slobodno(x0, r * T + T + 8)) dodaj('alga', x0 + (q2 - .5) * 8, r * T + T - 1, 3, t < 1 ? [86, 160, 110] : [70, 140, 120], vel, fz, true); // плафон
    }
    // јата малих риба: пливају у круг преко линије своје боје, па се види како боја нестаје и враћа се
    var jata = (N.def.jata || []).map(function (j, i) { return { b: S.BOJE.indexOf(j[0]), a: BOJA[S.BOJE.indexOf(j[0])], x: j[1] * T, y: j[2] * T, rx: j[3] * T, ry: j[4] * T, per: j[5], n: j[6], f: i * 1.7 }; });
    // Мрак пећине: мала слика, једна тачка по пољу. Кад се развуче преко нивоа, ивице саме омекшају.
    var pecina = null;
    if (N.imaPecinu && typeof document !== 'undefined') {
      pecina = document.createElement('canvas'); pecina.width = w; pecina.height = h; var mq = pecina.getContext('2d'); mq.fillStyle = 'rgb(7,15,46)';
      var svetlaVoda = function (c2, r2) { if (c2 < 0 || r2 < 0 || c2 >= w || r2 >= h) return false; var z = N.polja[r2 * w + c2]; return z === 0 || z === 2; };
      for (r = 0; r < h; r++) for (c = 0; c < w; c++) {
        var z3 = N.polja[r * w + c], da = z3 === 3;
        if (z3 === 1) { da = true; for (var dr = -1; dr <= 1 && da; dr++) for (var dc = -1; dc <= 1; dc++) if (svetlaVoda(c + dc, r + dr)) { da = false; break; } }
        if (da) mq.fillRect(c, r, 1, 1);
      }
    }
    // отвор на површини: докле лево и десно има воде у реду испод површине
    var otvor = [N.W, 0]; for (c = 0; c < w; c++) if (!cv(c, redP)) { otvor[0] = Math.min(otvor[0], c * T); otvor[1] = Math.max(otvor[1], c * T + T); }
    if (otvor[0] > otvor[1]) otvor = [0, N.W];
    var vode = []; for (c = 0; c < w; c++) if (!cv(c, redP)) { var pv = vode[vode.length - 1]; if (pv && pv[1] === c * T) pv[1] = c * T + T; else vode.push([c * T, c * T + T]); }
    N.crt = { vode: vode, delovi: delovi, ukrasi: ukrasi, jata: jata, pecina: pecina, otvor: otvor };
    return N.crt;
  }

  // ---------- украси ----------
  // боја украса у овом тренутку: рачуна се само кад се промени (линија се померила, зрак је прешао, искра је близу)
  function oboj(N, u) {
    var k = u.fam < 0 ? 1 : kolikoBoje(N, u.fam, u.x, u.y + (u.dole ? 8 : -8)), q = k >= 1 ? 8 : k <= 0 ? 0 : Math.round(k * 8);
    if (q === u.q) return; u.q = q; var b = uBoji(u.a, q / 8); u.c = rgb(b); u.ct = rgb(tamnija(b, .68)); u.cs = rgb(mes(b, [255, 255, 255], .4));
  }
  function ukras(g, u, t) {
    var k = u.vel, nj = Math.sin(t * 1.3 + u.f), i, n;
    g.lineJoin = g.lineCap = 'round';
    if (u.v === 'koral') {
      var grane = [[0, 0, 0, -15], [0, -7, -6, -13], [0, -9, 6.4, -15.5], [-6, -13, -8.4, -19], [6.4, -15.5, 4.6, -21], [0, -15, -1.6, -21.4], [6.4, -15.5, 9.6, -19.6]];
      [[4.6, u.ct], [2.8, u.c]].forEach(function (p) { g.strokeStyle = p[1]; g.lineWidth = p[0] * k; grane.forEach(function (q) { crta(g, u.x + q[0] * k, u.y + q[1] * k, u.x + q[2] * k, u.y + q[3] * k); }); });
      g.fillStyle = u.cs; [[-8.4, -19], [4.6, -21], [-1.6, -21.4], [9.6, -19.6]].forEach(function (q) { krug2(g, u.x + q[0] * k, u.y + q[1] * k, .9 * k); g.fill(); });
    } else if (u.v === 'lepeza') {
      g.fillStyle = u.c; g.strokeStyle = u.ct; g.lineWidth = 1;
      g.beginPath(); g.moveTo(u.x, u.y); g.quadraticCurveTo(u.x - 15 * k, u.y - 8 * k, u.x - 9 * k + nj, u.y - 19 * k); g.quadraticCurveTo(u.x + nj, u.y - 25 * k, u.x + 9 * k + nj, u.y - 19 * k); g.quadraticCurveTo(u.x + 15 * k, u.y - 8 * k, u.x, u.y); g.closePath(); g.fill(); g.stroke();
      g.lineWidth = .7; for (i = -2; i <= 2; i++) crta(g, u.x, u.y - 1, u.x + i * 4.2 * k + nj * .8, u.y - (19 - Math.abs(i) * 2.2) * k);
    } else if (u.v === 'anemona') {
      n = 7;
      for (i = 0; i < n; i++) { var a0 = -PI / 2 + (i - (n - 1) / 2) * .34, dx = Math.cos(a0) * 11 * k + Math.sin(t * 1.6 + u.f + i) * 2.4, dy = Math.sin(a0) * 12 * k;
        g.strokeStyle = u.ct; g.lineWidth = 3.4 * k; g.beginPath(); g.moveTo(u.x + (i - 3) * 1.4 * k, u.y - 4 * k); g.quadraticCurveTo(u.x + dx * .4, u.y - 4 * k + dy * .7, u.x + dx, u.y - 4 * k + dy); g.stroke();
        g.strokeStyle = u.c; g.lineWidth = 2.1 * k; g.stroke(); g.fillStyle = u.cs; krug2(g, u.x + dx, u.y - 4 * k + dy, 1.2 * k); g.fill(); }
      g.fillStyle = u.ct; g.beginPath(); g.ellipse(u.x, u.y - 2.4 * k, 6.4 * k, 4 * k, 0, PI, 0); g.lineTo(u.x + 6.4 * k, u.y); g.lineTo(u.x - 6.4 * k, u.y); g.closePath(); g.fill();
    } else if (u.v === 'sundjer') {
      [[-5, 13, 3.6], [1.5, 19, 4.2], [7.5, 10, 3.2]].forEach(function (q) {
        g.fillStyle = u.c; g.strokeStyle = u.ct; g.lineWidth = 1; zaobljen(g, u.x + (q[0] - q[2]) * k, u.y - q[1] * k, q[2] * 2 * k, q[1] * k + 1, q[2] * .8 * k); g.fill(); g.stroke();
        g.fillStyle = u.ct; elipsa(g, u.x + q[0] * k, u.y - (q[1] - 1.6) * k, q[2] * .62 * k, 1.3 * k); g.fill();
      });
    } else if (u.v === 'trava' || u.v === 'alga') {
      var sm = u.dole ? 1 : -1; n = u.v === 'alga' ? 3 : 5;
      for (i = 0; i < n; i++) { var hh = (12 + slucaj(u.f + i) * 14) * k, bx = u.x + (i - (n - 1) / 2) * 3.2 * k, vx = bx + Math.sin(t * 1.2 + u.f + i * .9) * 4 * (hh / 20);
        g.strokeStyle = u.ct; g.lineWidth = 3 * k; g.beginPath(); g.moveTo(bx, u.y); g.quadraticCurveTo(bx + (bx - u.x) * .3, u.y + sm * hh * .5, vx, u.y + sm * hh); g.stroke(); g.strokeStyle = u.c; g.lineWidth = 1.8 * k; g.stroke(); }
    } else if (u.v === 'zvezdaca') {
      g.fillStyle = u.c; g.strokeStyle = u.ct; g.lineWidth = 1; g.beginPath();
      for (i = 0; i < 10; i++) { var az = -PI / 2 + i * PI / 5 + u.f, dz = (i % 2 ? 2.6 : 6.4) * k; g[i ? 'lineTo' : 'moveTo'](u.x + Math.cos(az) * dz, u.y - 1 + Math.sin(az) * dz * .8); }
      g.closePath(); g.fill(); g.stroke(); g.fillStyle = u.cs; krug2(g, u.x, u.y - 1, 1 * k); g.fill();
    } else if (u.v === 'kamencici') {
      g.fillStyle = u.c; g.strokeStyle = u.ct; g.lineWidth = .9;
      [[-5, -3, 5.4, 3.6], [4.4, -2.6, 4.2, 3], [0, -6.6, 3.4, 2.6]].forEach(function (q) { elipsa(g, u.x + q[0] * k, u.y + q[1] * k, q[2] * k, q[3] * k); g.fill(); g.stroke(); });
    }
  }

  // ---------- ствари у игри ----------
  function jez(g, J, t, j) {
    var r = J.r, d = Math.sin(t * 2 + j) * .6, i;
    g.strokeStyle = '#1c1630'; g.lineWidth = 1.5; g.lineCap = 'round';
    for (i = 0; i < 16; i++) { var a = i / 16 * 2 * PI + j, d1 = r * .7, d2 = r + 4.4 + (i % 2) * 1.6 + d; crta(g, J.x + Math.cos(a) * d1, J.y + Math.sin(a) * d1, J.x + Math.cos(a) * d2, J.y + Math.sin(a) * d2); }
    g.fillStyle = '#3a2b58'; g.strokeStyle = '#1c1630'; g.lineWidth = 1.2; krug2(g, J.x, J.y, r * .86); g.fill(); g.stroke();
    g.fillStyle = 'rgba(190,170,240,.5)'; elipsa(g, J.x - r * .22, J.y - r * .3, r * .34, r * .2, -.4); g.fill();
    g.fillStyle = '#fff'; krug2(g, J.x - 2.4, J.y + .4, 1.7); g.fill(); krug2(g, J.x + 2.4, J.y + .4, 1.7); g.fill();
    g.fillStyle = '#1c1630'; krug2(g, J.x - 2.2, J.y + .7, .8); g.fill(); krug2(g, J.x + 2.6, J.y + .7, .8); g.fill();
  }
  function skoljka(g, p, otv, t) { // otv: 0 затворена, 1 отворена
    var a = otv * .95;
    g.lineJoin = 'round';
    g.fillStyle = '#d9c9e8'; g.strokeStyle = '#6a5488'; g.lineWidth = 1.1;
    g.beginPath(); g.moveTo(p.x - 13, p.y + 3); g.quadraticCurveTo(p.x - 12, p.y + 12, p.x, p.y + 12); g.quadraticCurveTo(p.x + 12, p.y + 12, p.x + 13, p.y + 3); g.closePath(); g.fill(); g.stroke(); // доња љуска
    if (otv > .05) { g.fillStyle = '#f7d7e6'; g.beginPath(); g.ellipse(p.x, p.y + 3.4, 11.4, 3.4 * otv, 0, 0, 7); g.fill(); }
    g.save(); g.translate(p.x - 13, p.y + 3); g.rotate(-a);
    g.fillStyle = '#ece0f4'; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(2, -12, 13, -12); g.quadraticCurveTo(24, -12, 26, 0); g.closePath(); g.fill(); g.stroke();
    g.lineWidth = .7; [5, 9, 13, 17, 21].forEach(function (x) { g.beginPath(); g.moveTo(13, -.6); g.quadraticCurveTo(x + (x - 13) * .3, -6, x, -10.6 + Math.abs(x - 13) * .25); g.stroke(); });
    g.restore();
  }
  function zvezdica(g, x, y, t, k) {
    var p = 1 + Math.sin(t * 4 + x) * .12;
    g.fillStyle = 'rgba(255,224,120,.28)'; krug2(g, x, y, 12 * k * p); g.fill();
    g.fillStyle = '#ffd23e'; g.strokeStyle = '#a86a00'; g.lineWidth = 1; g.lineJoin = 'round'; zvezda(g, x, y, 7.4 * k * p, Math.sin(t * 1.5 + y) * .25); g.fill(); g.stroke();
    g.fillStyle = '#fff6c8'; zvezda(g, x - .6, y - .8, 2.6 * k, 0); g.fill();
  }
  // ---------- куће ----------
  // Свака врста куће има свог домаћина који чека. Враћа место домаћина (за облачиће) и где је светло куће.
  var KIT_K = 2;
  function kuca(g, N, s, h, t) {
    var H = N.domovi[h], x = H.x, y = H.y, kb, a, mx, my, i, ka = s.x < x ? -1 : 1, CM = Crtez.mod[N.nacin];
    if (CM && CM.kuca) return CM.kuca(g, N, s, H, t);
    if (H.kor) { x = s.korn.x; y = s.korn.y; kornjaca(g, x, y, s.korn.sm, t, s.korn.vx || s.korn.vy, kolikoBoje(N, 3, x, y)); return { x: x, y: y - 18, sx: x, sy: y, sr: 64 }; }
    kb = kolikoBoje(N, H.b, x, y - 14);
    if (H.v === 'kornjaca') { kornjaca(g, x, y - 13, ka, t, 0, kolikoBoje(N, 3, x, y - 13)); return { x: x, y: y - 31, sx: x, sy: y - 14, sr: 60 }; }
    if (H.v === 'meduza') { my = y - 24 + Math.sin(t * .9) * 2; meduza(g, x, my, uBoji(CISTA[4], kb), { rep: t * 5, srecna: s.svi }, 2.1, 0); return { x: x, y: my - 25, sx: x, sy: my, sr: 62 }; }
    if (H.v === 'jato') {
      for (i = 0; i < 9; i++) { var u = t * (.5 + slucaj(i) * .3) + i * .7, fx = x + Math.cos(u) * (20 + slucaj(i + 3) * 12), fy = y - 24 + Math.sin(u * 1.3) * (9 + slucaj(i + 5) * 8); svitac(g, fx, fy, { smer: -Math.sin(u) >= 0 ? 1 : -1, vel: .62, rep: t * 9 + i, sija: 1, srecna: true }); }
      return { x: x, y: y - 48, sx: x, sy: y - 24, sr: 78, boja: [120, 190, 255] };
    }
    if (H.v === 'kit') { mx = x - 28 * KIT_K; my = y - 24 + 4 * KIT_K + Math.sin(t * .6) * 1.6; kit(g, mx, my, { smer: 1, rep: t * .9 }, KIT_K, false); return { x: mx + 22 * KIT_K, y: my - 25 * KIT_K, sx: mx + 6 * KIT_K, sy: my, sr: 200 }; } // око му је код саме куће, реп стаје у пећину
    if (H.v === 'trava') {
      var zel = bojaNa(N, [70, 160, 96], 3, x, y - 10);
      for (i = 0; i < 9; i++) { var hh = 22 + slucaj(i + 2) * 22, bx = x + (i - 4) * 5.4, vx = bx + Math.sin(t * 1.1 + i * .8) * 5; g.strokeStyle = rgb(tamnija(zel, .66)); g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.moveTo(bx, y + 1); g.quadraticCurveTo(bx + (i - 4) * .6, y - hh * .5, vx, y - hh); g.stroke(); g.strokeStyle = rgb(zel); g.lineWidth = 2.4; g.stroke(); }
      mx = x - 25 + Math.sin(t * .8) * 2; my = y - 30 + Math.sin(t * 1.3) * 2; konjic(g, mx, my, uBoji(CISTA[2], kb), { smer: s.x < mx ? -1 : 1, vel: 1.7, rep: t * 2, srecna: s.svi });
      return { x: mx, y: my - 27, sx: x, sy: y - 20, sr: 60 };
    }
    if (H.v === 'basta') {
      [[-27, 0, .9], [-12, 1, 1.25], [7, 3, 1.05], [23, 2, 1.3], [36, 4, .85]].forEach(function (q, j) { var c = bojaNa(N, CISTA[q[1]], q[1], x + q[0], y - 8); ukras(g, { v: j % 2 ? 'lepeza' : 'koral', x: x + q[0], y: y + 1, vel: q[2], f: j, c: rgb(c), ct: rgb(tamnija(c, .68)), cs: rgb(mes(c, [255, 255, 255], .4)) }, t); });
      mx = x - 4 + Math.sin(t * .9) * 4; my = y - 38 + Math.sin(t * 1.5) * 2.4; papagaj(g, mx, my, kb, { smer: s.x < mx ? -1 : 1, vel: 1.5, rep: t * 5, srecna: s.svi });
      return { x: mx, y: my - 19, sx: x, sy: y - 20, sr: 66 };
    }
    // велики корал у боји куће, и родитељ који чека
    a = uBoji(osnovna(H.b), kb); g.lineJoin = 'round';
    for (i = 0; i < 3; i++) { // латице, од задњих ка предњим
      var sir = 30 - i * 7, vis = 34 - i * 9, c2 = mes(a, [255, 228, 220], i * .16);
      g.fillStyle = rgb(c2); g.strokeStyle = rgb(tamnija(a, .55)); g.lineWidth = 1.2;
      g.beginPath(); g.moveTo(x - sir * .5, y + 1); g.bezierCurveTo(x - sir * 1.25, y - vis * .5, x - sir * .9, y - vis * 1.05, x - sir * .3, y - vis * .9);
      g.bezierCurveTo(x - sir * .1, y - vis * 1.15, x + sir * .1, y - vis * 1.15, x + sir * .3, y - vis * .9); g.bezierCurveTo(x + sir * .9, y - vis * 1.05, x + sir * 1.25, y - vis * .5, x + sir * .5, y + 1); g.closePath(); g.fill(); g.stroke();
    }
    g.strokeStyle = rgba(tamnija(a, .55), .5); g.lineWidth = .8; for (i = -2; i <= 2; i++) crta(g, x + i * 3, y - 1, x + i * 6.4, y - 13 + Math.abs(i));
    mx = x - 31 + Math.sin(t * 1.1) * 3; my = y - 30 + Math.sin(t * 1.7) * 2.4;
    zivotinja(g, H.b === 1 ? 'plamencic' : H.b === 3 ? 'cistac' : 'tresnjica', mx, my, H.b, kb, { smer: s.x < mx ? -1 : 1, vel: 1.75, rep: t * 5, srecna: s.svi });
    return { x: mx, y: my - 14, sx: x, sy: y - 20, sr: 60 };
  }

  function oblacic(g, x, y, w, h, rep) { // облачић за говор, са репом надоле
    g.fillStyle = 'rgba(255,253,246,.96)'; g.strokeStyle = '#4b2e2b'; g.lineWidth = 1.1; g.lineJoin = 'round';
    zaobljen(g, x - w / 2, y - h, w, h, Math.min(7, h / 2)); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(x + rep - 3.5, y - .6); g.lineTo(x + rep, y + 5); g.lineTo(x + rep + 3.5, y - .6); g.fill();
    g.beginPath(); g.moveTo(x + rep - 3.5, y); g.lineTo(x + rep, y + 5); g.lineTo(x + rep + 3.5, y); g.stroke();
  }
  function govor(g, x, y, tekst, kam, vrh) {
    g.font = '700 8px "Shantell Sans","Comic Sans MS",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    var redovi = String(tekst).split('\n'), w = 0, i; for (i = 0; i < redovi.length; i++) w = Math.max(w, g.measureText(redovi[i]).width);
    w += 14; var h = redovi.length * 10 + 7, cx = izm(x, kam.x + w / 2 + 4, kam.x + kam.w - w / 2 - 4), cy = Math.max(y, kam.y + h + (vrh || 40));
    oblacic(g, cx, cy, w, h, izm(x - cx, -w / 2 + 8, w / 2 - 8));
    g.fillStyle = '#4b2e2b'; for (i = 0; i < redovi.length; i++) g.fillText(redovi[i], cx, cy - h + 9 + i * 10);
  }


  // ---------- позадина ----------
  function nebo(g, N, kam, t, s) {
    var yp = N.povrsina, x0 = kam.x - 4, x1 = kam.x + kam.w + 4, doba = N.def.doba, i;
    if (kam.y > yp + 4) return;
    if (N.bezNeba) return;
    var B = doba === 'jutro' ? ['#f29a7e', '#ffe4bc'] : doba === 'vece' ? ['#4f4588', '#f7a066'] : doba === 'noc' ? ['#080d2a', '#1a2858'] : ['#8fd0fb', '#e6f7ff'];
    var gr = g.createLinearGradient(0, yp - 60, 0, yp); gr.addColorStop(0, B[0]); gr.addColorStop(1, B[1]);
    g.fillStyle = gr; g.fillRect(x0, kam.y - 4, x1 - x0, yp - kam.y + 6);
    var sx = N.pocetak.x, sy = yp - (N.skok ? 104 : 44), f = N.sunceT ? Math.min(1, s.t / N.sunceT) : 1;
    if (doba === 'noc') {
      g.fillStyle = 'rgba(255,255,255,.9)'; for (i = 0; i < 30; i++) { var zx = slucaj(i + 11) * N.W, zy = yp - 5 - slucaj(i + 31) * 40, tp = .5 + .5 * Math.sin(t * 2 + i * 1.7); krug2(g, zx, zy, .4 + slucaj(i) * .8 * tp); g.fill(); }
      if (N.mesec) return; // у 23. нивоу месец и облак црта начин
      g.fillStyle = '#f3f0d8'; krug2(g, sx + 44, yp - 28, 9); g.fill(); g.fillStyle = '#101a44'; krug2(g, sx + 48.5, yp - 30.5, 7.8); g.fill(); // месец као срп
      return;
    }
    if (doba === 'jutro') sy = yp - 2 - 40 * f; else if (doba === 'vece') sy = yp - 42 + 42 * f;
    if (!doba || doba === 'podne') { g.fillStyle = 'rgba(255,255,255,.9)'; [[.2, 30, 16], [.62, 38, 20], [.9, 26, 13]].forEach(function (o, j) { var ox = N.W * o[0] + Math.sin(t * .05 + j) * 12; elipsa(g, ox, yp - o[1], o[2] * 1.5, o[2] * .5); g.fill(); elipsa(g, ox - o[2] * .6, yp - o[1] + 2, o[2], o[2] * .4); g.fill(); }); }
    // сунце и његов сјај: ту на површини чека мама Сунчица
    var topla = doba === 'jutro' || doba === 'vece', sr = g.createRadialGradient(sx, sy, 2, sx, sy, 60); sr.addColorStop(0, topla ? 'rgba(255,226,150,1)' : 'rgba(255,244,170,1)'); sr.addColorStop(.25, topla ? 'rgba(255,170,100,.75)' : 'rgba(255,230,120,.75)'); sr.addColorStop(1, 'rgba(255,200,120,0)');
    g.fillStyle = sr; g.fillRect(sx - 62, kam.y - 4, 124, yp - kam.y + 6);
  }
  // јутро и вече боје воду при врху; у исечку из дубине одозго допире само бледа светлост
  function dobaDana(g, N, kam, s) {
    var yp = N.povrsina, doba = N.def.doba, f = N.sunceT ? Math.min(1, s.t / N.sunceT) : 1, jac, gr;
    if (N.bezNeba) { if (kam.y > yp + 70) return; gr = g.createLinearGradient(0, 0, 0, yp + 70); gr.addColorStop(0, 'rgba(214,240,255,.42)'); gr.addColorStop(1, 'rgba(214,240,255,0)'); g.fillStyle = gr; g.fillRect(kam.x - 4, kam.y - 4, kam.w + 8, yp + 74 - kam.y); return; }
    if (doba !== 'jutro' && doba !== 'vece') return;
    jac = doba === 'jutro' ? .3 * (1 - f * .75) : .1 + .24 * f; if (kam.y > yp + 330) return;
    gr = g.createLinearGradient(0, yp, 0, yp + 330); gr.addColorStop(0, 'rgba(255,' + (doba === 'jutro' ? '170,120,' : '130,90,') + jac.toFixed(3) + ')'); gr.addColorStop(1, 'rgba(255,150,100,0)');
    g.fillStyle = gr; g.fillRect(kam.x - 4, yp, kam.w + 8, 330);
  }
  function povrsina(g, N, kam, t, svi, otvor) {
    if (Crtez.pripremi(N).vode.length > 1) { // стена вири из воде: таласи само над водом, базен по базен
      var V = N.crt.vode; for (var k = 0; k < V.length; k++) { if (V[k][1] < kam.x - 4 || V[k][0] > kam.x + kam.w + 4) continue; g.save(); g.beginPath(); g.rect(V[k][0], kam.y - 4, V[k][1] - V[k][0], kam.h + 8); g.clip(); povrsinaDeo(g, N, kam, t, svi, V[k]); g.restore(); }
    } else povrsinaDeo(g, N, kam, t, svi, otvor);
  }
  function povrsinaDeo(g, N, kam, t, svi, otvor) {
    var yp = N.povrsina, x0 = Math.max(kam.x - 4, otvor[0] - 3), x1 = Math.min(kam.x + kam.w + 4, otvor[1] + 3), x, noc = N.noc || N.tamnoNebo; // таласи само над водом, не преко стене
    if (kam.y > yp + 30 || N.bezNeba) return;
    // светла трака одоздо и таласи
    var gr = g.createLinearGradient(0, yp, 0, yp + 26); gr.addColorStop(0, 'rgba(255,255,255,' + (noc ? .22 : .55) + ')'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.fillRect(x0, yp, x1 - x0, 26);
    var sx = N.pocetak.x, bz = noc ? '214,224,255,' : '255,236,140,', zl = g.createRadialGradient(sx, yp + 2, 2, sx, yp + 2, svi ? 74 : 56); zl.addColorStop(0, 'rgba(' + bz + (svi ? .95 : noc ? .45 : .7) + ')'); zl.addColorStop(1, 'rgba(' + bz + '0)');
    g.fillStyle = zl; g.fillRect(sx - 76, yp, 152, 78);
    g.strokeStyle = 'rgba(255,255,255,' + (noc ? .6 : .95) + ')'; g.lineWidth = 1.8; g.lineCap = 'round'; g.beginPath();
    for (x = Math.floor(x0 / 6) * 6; x <= x1; x += 6) { var y = yp + Math.sin(x * .09 + t * 1.6) * 1.5 + Math.sin(x * .041 - t) * 1.1; if (x <= x0) g.moveTo(x, y); else g.lineTo(x, y); }
    g.stroke();
    g.fillStyle = noc ? 'rgba(230,236,255,.9)' : 'rgba(255,246,190,.9)'; for (var i = 0; i < 7; i++) { var px = sx + (slucaj(i) - .5) * 96, pp = Math.sin(t * 3 + i * 2.1); if (pp > 0) { zvezda(g, px, yp + 1 + slucaj(i + 9) * 4, 2.6 * pp, t); g.fill(); } }
  }
  function zraciSunca(g, N, kam, t) {
    var yp = N.povrsina, dno = yp + 15 * T, i, jac = N.def.doba === 'jutro' || N.def.doba === 'vece' ? .6 : 1;
    if (kam.y > dno || N.noc || N.tamnoNebo || N.bezNeba) return;
    for (i = 0; i < 7; i++) {
      var x = N.W * (i + .5) / 7 + Math.sin(t * .23 + i * 1.9) * 16, sir = 13 + slucaj(i + 3) * 16, nag = 46 + Math.sin(i * 2.4) * 16;
      if (N.imaPecinu && S.cvrstoXY(N, x, yp + 4)) continue; // над пећином је стена
      var gr = g.createLinearGradient(0, yp, 0, dno); gr.addColorStop(0, 'rgba(255,255,224,' + ((.2 + .07 * Math.sin(t * .7 + i)) * jac).toFixed(3) + ')'); gr.addColorStop(1, 'rgba(255,255,224,0)');
      g.fillStyle = gr; g.beginPath(); g.moveTo(x - sir / 2, yp); g.lineTo(x + sir / 2, yp); g.lineTo(x + sir * 1.1 + nag, dno); g.lineTo(x - sir * 1.1 + nag, dno); g.closePath(); g.fill();
    }
  }
  function mehurici(g, N, kam, t) {
    g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = .7; g.fillStyle = 'rgba(255,255,255,.12)';
    for (var i = 0; i < 26; i++) {
      var per = 9 + slucaj(i) * 9, f = ((t + slucaj(i + 40) * per) % per) / per, x = slucaj(i + 7) * N.W + Math.sin(t * 1.4 + i) * 4, yb = N.povrsina + 20 + slucaj(i + 21) * (N.H - N.povrsina - 30), y = yb - f * 150;
      if (y < N.povrsina + 3 || x < kam.x - 4 || x > kam.x + kam.w + 4 || y < kam.y - 4 || y > kam.y + kam.h + 4 || S.cvrstoXY(N, x, y)) continue;
      krug2(g, x, y, 1 + slucaj(i + 3) * 1.6); g.fill(); g.stroke();
    }
  }
  // линија докле стиже боја: сјајна трака са ознаком. Ујутру и увече линије се померају, па се место чита из стања.
  function linije(g, N, kam, t, LIN) {
    N.linije.forEach(function (L, i) {
      var ly = LIN[i]; if (ly < kam.y - 16 || ly > kam.y + kam.h + 16 || ly <= N.povrsina) return;
      var a = BOJA[L.b], x0 = kam.x - 4, w = kam.w + 8, gr = g.createLinearGradient(0, ly - 13, 0, ly + 3);
      gr.addColorStop(0, rgba(a, 0)); gr.addColorStop(.8, rgba(a, .42)); gr.addColorStop(1, rgba(a, 0));
      g.fillStyle = gr; g.fillRect(x0, ly - 13, w, 16);
      g.strokeStyle = rgba(mes(a, [255, 255, 255], .28), .95); g.lineWidth = 1.7; g.lineCap = 'round'; g.setLineDash([7, 6]); g.lineDashOffset = -t * 7; crta(g, x0, ly, x0 + w, ly); g.setLineDash([]);
      g.fillStyle = rgba(mes(a, [255, 255, 255], .6), .9); for (var j = 0; j < 9; j++) { var px = (slucaj(j + i * 9) * N.W + t * (6 + j)) % N.W, pp = Math.sin(t * 2.4 + j * 1.3); if (pp > 0 && px > x0 && px < x0 + w && !S.cvrstoXY(N, px, ly - 4)) { zvezda(g, px, ly - 3 - slucaj(j) * 6, 1.8 * pp, 0); g.fill(); } }
    });
  }
  function oznakeLinija(g, N, kam, vrh, LIN) {
    N.linije.forEach(function (L, i) {
      var ly = LIN[i]; if (ly <= N.povrsina || ly - 16 < kam.y + (vrh || 30) || ly > kam.y + kam.h + 10) return; // не испод горње траке
      var a = BOJA[L.b], tekst = (L.y1 > L.y0 ? 'силази ' : L.y1 < L.y0 ? 'диже се ' : 'довде стиже ') + IME_BOJE[L.b];
      g.font = '700 7.4px "Shantell Sans","Comic Sans MS",sans-serif'; g.textAlign = 'left'; g.textBaseline = 'middle';
      var w = g.measureText(tekst).width + 21, x = kam.x + 5, y = ly - 9;
      g.fillStyle = 'rgba(255,253,246,.93)'; g.strokeStyle = rgb(tamnija(a, .6)); g.lineWidth = 1; zaobljen(g, x, y - 6.5, w, 13, 6.5); g.fill(); g.stroke();
      g.fillStyle = rgb(a); krug2(g, x + 7.4, y, 3.6); g.fill(); g.stroke();
      g.fillStyle = '#4b2e2b'; g.fillText(tekst, x + 14.5, y + .4);
    });
  }

  // Путоказ на ивици екрана: значка са стрелицом ка циљу који се не види (кућа рибица, површина, линија за нову искру).
  function putokaz(g, kam, ef, s, cx, cy, crt) {
    var m = 17, x0 = kam.x + m, x1 = kam.x + kam.w - m, y0 = kam.y + (ef.vrh || 30) + 12, y1 = kam.y + kam.h - m;
    if (cx > x0 - 4 && cx < x1 + 4 && cy > y0 - 4 && cy < y1 + 4) return;
    var dx = cx - s.x, dy = cy - s.y, k = 1e9;
    if (dx > 0) k = Math.min(k, (x1 - s.x) / dx); else if (dx < 0) k = Math.min(k, (x0 - s.x) / dx);
    if (dy > 0) k = Math.min(k, (y1 - s.y) / dy); else if (dy < 0) k = Math.min(k, (y0 - s.y) / dy);
    if (!(k > 0 && k < 1e8)) return;
    var px = izm(s.x + dx * k, x0, x1), py = izm(s.y + dy * k, y0, y1), u = Math.atan2(dy, dx), p = 1 + Math.sin(ef.t * 5) * .07;
    g.save(); g.translate(px, py); g.scale(p, p); g.lineJoin = 'round';
    g.fillStyle = '#4b2e2b'; g.beginPath(); g.moveTo(Math.cos(u) * 15.5, Math.sin(u) * 15.5); g.lineTo(Math.cos(u + .55) * 10.4, Math.sin(u + .55) * 10.4); g.lineTo(Math.cos(u - .55) * 10.4, Math.sin(u - .55) * 10.4); g.closePath(); g.fill();
    g.fillStyle = 'rgba(255,253,246,.96)'; g.strokeStyle = '#4b2e2b'; g.lineWidth = 1.2; krug2(g, 0, 0, 9.6); g.fill(); g.stroke();
    crt();
    g.restore();
  }

  // ---------- мрак ----------
  var mrak = null, mg = null;
  function rupa(x, y, r, jac) {
    if (r <= 0) return;
    var gr = mg.createRadialGradient(x, y, r * .28, x, y, r); gr.addColorStop(0, 'rgba(0,0,0,' + jac + ')'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    mg.fillStyle = gr; mg.beginPath(); mg.arc(x, y, r, 0, 7); mg.fill();
  }
  // обрис сунчевог зрака у пећини у овом тренутку (исто место као у Svet.uZraku), проширен за sire
  function zrakPut(c, z, s, sire) {
    var cx = z.x + z.nag + z.a * Math.sin(s.t / z.per * 6.2832 + z.f), w0 = z.w / 2 + sire, w1 = z.w * .65 + sire;
    c.beginPath(); c.moveTo(z.x - w0, z.y0 - 5); c.lineTo(z.x + w0, z.y0 - 5); c.lineTo(cx + w1, z.y1 + 5); c.lineTo(cx - w1, z.y1 + 5); c.closePath();
  }
  // Китова песма: круг који се шири од Кита и на трен покаже пролазе у мраку
  var PESMA_V = 220, PESMA_DOMET = 1000;
  function pesmaR(N, s) { if (s.pev) { var rk = (s.t - s.pev.t) / 60 * PESMA_V; return rk < PESMA_DOMET ? rk : 0; } if (!N.pesma) return 0; var r = (s.t % N.pesma.per) / 60 * PESMA_V; return r < PESMA_DOMET ? r : 0; }
  function crtajMrak(g, N, s, kam, ef, svetla, C, senke) {
    var najvise = Math.max(tama(N, kam.y + kam.h), tama(N, kam.y)); if (najvise < .02 && !C.pecina) return;
    // Мрак се слаже на малом помоћном платну (једна тачка по јединици света), па се једном прелије преко слике:
    // тако цена не зависи од величине екрана. Светла су рупе у мраку, а њихова боја је танка измаглица у рупи.
    var mk = Math.min(1, kam.k || 1), w = Math.max(2, Math.ceil(kam.w * mk)), h = Math.max(2, Math.ceil(kam.h * mk)), i, q;
    if (!mrak) { mrak = document.createElement('canvas'); mg = mrak.getContext('2d'); }
    if (mrak.width !== w || mrak.height !== h) { mrak.width = w; mrak.height = h; }
    mg.setTransform(1, 0, 0, 1, 0, 0); mg.globalCompositeOperation = 'source-over'; mg.globalAlpha = 1; mg.clearRect(0, 0, w, h);
    var gr = mg.createLinearGradient(0, 0, 0, h); for (i = 0; i <= 8; i++) gr.addColorStop(i / 8, 'rgba(7,15,46,' + tama(N, kam.y + kam.h * i / 8).toFixed(3) + ')');
    mg.fillStyle = gr; mg.fillRect(0, 0, w, h);
    mg.setTransform(mk, 0, 0, mk, -kam.x * mk, -kam.y * mk);
    if (C.pecina) { mg.globalAlpha = N.def.svice ? .84 - .4 * s.svetloje : .84; mg.imageSmoothingEnabled = true; mg.drawImage(C.pecina, 0, 0, N.W, N.H); mg.globalAlpha = 1; } // у пећину сунце не улази
    mg.globalCompositeOperation = 'destination-out';
    if (C.pecina) N.zraci.forEach(function (z) { mg.fillStyle = 'rgba(0,0,0,.4)'; zrakPut(mg, z, s, 11); mg.fill(); mg.fillStyle = 'rgba(0,0,0,.72)'; zrakPut(mg, z, s, 1); mg.fill(); });
    var pr = pesmaR(N, s);
    if (pr > 0) {
      var P = s.pev || N.pesma, jp = .7 * izm(1.25 - pr / PESMA_DOMET, .2, 1), pg = mg.createRadialGradient(P.x, P.y, Math.max(1, pr - 150), P.x, P.y, pr + 20);
      pg.addColorStop(0, 'rgba(0,0,0,0)'); pg.addColorStop(.8, 'rgba(0,0,0,' + jp.toFixed(3) + ')'); pg.addColorStop(1, 'rgba(0,0,0,0)');
      mg.fillStyle = pg; mg.beginPath(); mg.arc(P.x, P.y, pr + 20, 0, 7); mg.fill();
    }
    for (i = 0; i < svetla.length; i++) rupa(svetla[i][0], svetla[i][1], svetla[i][2], svetla[i][3]);
    mg.globalCompositeOperation = 'source-over';
    for (i = 0; i < svetla.length; i++) { q = svetla[i]; if (!q[4]) continue; var jac = q[5] * Math.min(1, tama(N, q[1]) * 2.2 + .1); if (jac <= .01) continue;
      var rg = mg.createRadialGradient(q[0], q[1], 0, q[0], q[1], q[2] * .85); rg.addColorStop(0, rgba(q[4], jac.toFixed(3))); rg.addColorStop(1, rgba(q[4], 0)); mg.fillStyle = rg; mg.beginPath(); mg.arc(q[0], q[1], q[2] * .85, 0, 7); mg.fill(); }
    // сенка (Мрачкова): враћа део мрака и тамо где нешто светли
    if (senke) for (i = 0; i < senke.length; i++) { q = senke[i]; var sg = mg.createRadialGradient(q[0], q[1], q[2] * .2, q[0], q[1], q[2]); sg.addColorStop(0, 'rgba(12,8,36,' + q[3] + ')'); sg.addColorStop(.75, 'rgba(12,8,36,' + (q[3] * .8).toFixed(3) + ')'); sg.addColorStop(1, 'rgba(12,8,36,0)'); mg.fillStyle = sg; mg.beginPath(); mg.arc(q[0], q[1], q[2], 0, 7); mg.fill(); }
    g.drawImage(mrak, kam.x, kam.y, w / mk, h / mk);
  }

  // сличица животиње за облачић и путоказ
  var IKONA = { tresnjica: .56, plamencic: .56, konjic: .5, papagaj: .42, cistac: .56, meduzica: .62, svitac: .56, kitic: .26 };
  function ikona(g, v, x, y, b, kb, srecna, k) { zivotinja(g, v, x, y + (v === 'konjic' ? .8 : v === 'meduzica' ? -1.6 : 0), b, kb, { smer: 1, vel: (IKONA[v] || .56) * (k || 1), rep: 0, srecna: srecna, sija: kb > .9 }); }
  function slovoZ(g, x, y, t, k, alfa) { // „з з” изнад онога ко спава
    g.font = '800 7px "Shantell Sans","Comic Sans MS",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    for (var i = 0; i < 2; i++) { var f = (t * .45 + k * .31 + i * .5) % 1; g.fillStyle = 'rgba(226,234,255,' + (alfa * Math.sin(f * PI)).toFixed(3) + ')'; g.fillText('z', x + 7 + f * 7 + i * 2, y - 8 - f * 13); }
  }

  // ---------- цела слика ----------
  function nacrtaj(g, N, s, kam, ef) {
    osnova(N); SAD = s;
    var C = pripremi(N), t = ef.t, x0 = kam.x - 30, x1 = kam.x + kam.w + 30, y0 = kam.y - 34, y1 = kam.y + kam.h + 34, i, j, LIN = s.lin, svetla = [], senke = [], tp = { x: 0, y: 0 };
    function vidi(x, y) { return x > x0 && x < x1 && y > y0 && y < y1; }
    function vidiR(x, y, r) { return x > x0 - r && x < x1 + r && y > y0 - r && y < y1 + r; }
    function dalj(x, y) { return Math.sqrt((x - s.x) * (x - s.x) + (y - s.y) * (y - s.y)); }
    g.save(); g.translate(-kam.x, -kam.y);
    g.fillStyle = preliv(g, N, kam, VODA); g.fillRect(kam.x - 2, kam.y - 2, kam.w + 4, kam.h + 4);
    nebo(g, N, kam, t, s); dobaDana(g, N, kam, s); zraciSunca(g, N, kam, t);
    // далеке сенке стена, да вода има дубину
    g.fillStyle = 'rgba(20,60,110,.10)'; for (i = 0; i < 9; i++) { var dx = slucaj(i + 60) * N.W - (kam.x - N.W / 2 + kam.w / 2) * .12, dy = N.povrsina + 60 + slucaj(i + 70) * (N.H - 140) + (kam.y) * .1; if (dy > y0 - 60 && dy < y1 + 60 && dy > N.povrsina + 40) { elipsa(g, dx, dy, 50 + slucaj(i) * 50, 22 + slucaj(i + 5) * 20); g.fill(); } }
    var CM = Crtez.mod[N.nacin], O2 = CM ? { sunceZnak: sunceZnak, mesecZnak: mesecZnak, g: g, N: N, s: s, kam: kam, ef: ef, t: t, svetla: svetla, vidi: vidi, vidiR: vidiR, C: C } : null;
    mehurici(g, N, kam, t);
    if (CM && CM.pozadina) CM.pozadina(O2); // иза стена
    function imaZv(z, k) { return !(s.zvezde >> k & 1) && !(z.sk >= 0 && !(s.skOtv >> z.sk & 1)) && !(CM && CM.zvezda && !CM.zvezda(O2, z, k)); }
    linije(g, N, kam, t, LIN);
    // јата у позадини
    C.jata.forEach(function (J) {
      for (var q = 0; q < J.n; q++) { var u = (t / J.per + q / J.n * .22 + slucaj(q + J.f) * .05) * 2 * PI + J.f, fx = J.x + Math.cos(u) * J.rx * (1 + (slucaj(q) - .5) * .3), fy = J.y + Math.sin(u) * J.ry * (1 + (slucaj(q + 5) - .5) * .3) + Math.sin(t * 2 + q) * 2;
        if (vidi(fx, fy) && !S.cvrstoXY(N, fx, fy)) ribica(g, fx, fy, bojaNa(N, J.a, J.b, fx, fy), -Math.sin(u) >= 0 ? 1 : -1, .9 + slucaj(q + 2) * .5, Math.sin(t * 9 + q) * 1.2); }
    });
    // стене
    var telo = preliv(g, N, kam, STENA), rub = preliv(g, N, kam, RUB), kora = preliv(g, N, kam, KORA);
    g.lineJoin = g.lineCap = 'round';
    g.fillStyle = telo; // кад је екран шири од нивоа, лево и десно је стена
    if (kam.x < 0) g.fillRect(kam.x - 2, Math.max(0, kam.y - 2), 2.5 - kam.x, kam.h + 4);
    if (kam.x + kam.w > N.W) g.fillRect(N.W - .5, Math.max(0, kam.y - 2), kam.x + kam.w - N.W + 2.5, kam.h + 4);
    C.delovi.forEach(function (D) {
      if (D.y1 < kam.y - 2 || D.y0 > kam.y + kam.h + 2) return;
      g.fillStyle = telo; g.fill(D.telo); g.fillStyle = 'rgba(40,20,60,.13)'; g.fill(D.pege);
      g.strokeStyle = kora; g.lineWidth = 3.4; g.stroke(D.kora); g.strokeStyle = rub; g.lineWidth = 1.7; g.stroke(D.rub);
    });
    if (N.nacin === 'kit' && kam.y < 0) for (var gore = 1; gore <= 3; gore++) { // стене се настављају и изнад мапе
      g.save(); g.translate(0, -gore * N.povrsina); g.beginPath(); g.rect(kam.x - 4, -.5, kam.w + 8, N.povrsina + 1); g.clip(); g.fillStyle = rgb(izTabele(STENA, dub(N, 0))); g.fill(C.delovi[0].telo); g.fillStyle = 'rgba(40,20,60,.13)'; g.fill(C.delovi[0].pege); g.strokeStyle = rgb(izTabele(RUB, dub(N, 0))); g.lineWidth = 1.7; g.stroke(C.delovi[0].rub); g.restore();
    }
    C.ukrasi.forEach(function (u) { if (vidi(u.x, u.y)) { oboj(N, u); ukras(g, u, t); } });
    // струје: цртице које путују, да се види куда вода носи; јака струја је гушћа и дужа
    N.struje.forEach(function (q, k) {
      if (q.y1 < y0 || q.y0 > y1) return;
      var ob = s.obrt && s.obrt[k] ? -1 : 1, jac = Math.sqrt(q.vx * q.vx + q.vy * q.vy) || 1, ux = q.vx / jac * ob, uy = q.vy / jac * ob, sw = q.x1 - q.x0, sh = q.y1 - q.y0, put = Math.abs(ux) * sw + Math.abs(uy) * sh, br = q.jaka ? 30 : 14, duz = q.jaka ? 20 : 10;
      g.strokeStyle = '#fff'; g.lineWidth = q.jaka ? 1.8 : 1.4; g.lineCap = 'round';
      for (var z = 0; z < br; z++) {
        var f = (t * jac / put * (q.jaka ? .9 : 1.6) + slucaj(z + k * 20)) % 1, bok = slucaj(z + 3 + k * 7), px, py;
        if (Math.abs(ux) >= Math.abs(uy)) { px = q.x0 + (ux > 0 ? f : 1 - f) * sw; py = q.y0 + 3 + bok * (sh - 6); } else { py = q.y0 + (uy > 0 ? f : 1 - f) * sh; px = q.x0 + 3 + bok * (sw - 6); }
        if (py < y0 || py > y1) continue;
        g.globalAlpha = Math.sin(f * PI) * (q.jaka ? .75 : .6); crta(g, px, py, px + ux * duz, py + uy * duz);
      }
      g.globalAlpha = 1;
    });
    if (CM && CM.pozadi) CM.pozadi(O2);
    // куће и њихови домаћини
    var KU = N.domovi.map(function (H, h) { S.domXY(N, s, h, tp); return vidiR(tp.x, tp.y, H.v === 'kit' ? 280 : 96) ? kuca(g, N, s, h, t) : null; });
    // медузе фењери: упале се кад Плавка мирује поред њих
    N.fenjeri.forEach(function (F, k) {
      if (!vidiR(F.x, F.y, 60)) return;
      var upaljen = s.fenjU >> k & 1, deo = upaljen ? 1 : Math.min(1, s.fenj[k] / N.fenjT), fy = F.y + Math.sin(t * 1.1 + k * 2) * 2.5;
      if (upaljen) { var sg = g.createRadialGradient(F.x, fy - 4, 3, F.x, fy - 4, 46); sg.addColorStop(0, 'rgba(255,240,170,.5)'); sg.addColorStop(1, 'rgba(255,240,170,0)'); g.fillStyle = sg; krug2(g, F.x, fy - 4, 46); g.fill(); }
      meduza(g, F.x, fy, upaljen ? [255, 206, 150] : mes([150, 150, 190], [255, 206, 150], deo * .6), { rep: t * 5 + k, srecna: upaljen }, 1.35, upaljen ? 1 : deo * .7);
      svetla.push(upaljen ? [F.x, fy, 250, 1, [255, 232, 160], .14] : [F.x, fy - 3, 20 + deo * 30, .4 + deo * .4, null, 0]);
    });
    N.skoljke.forEach(function (p, k) { if (vidi(p.x, p.y)) { var otv = s.skOtv >> k & 1 ? 1 : Math.min(.3, s.sk[k] / N.skT * .3); skoljka(g, p, ef.sk && ef.sk[k] !== undefined ? ef.sk[k] : otv, t); } });
    N.zvezde.forEach(function (z, k) { if (!imaZv(z, k) || !vidi(z.x, z.y)) return; zvezdica(g, z.x, z.y, t, 1); });
    N.jezevi.forEach(function (J, k) { if (vidi(J.x, J.y)) jez(g, J, t, k); });
    // животиње: залутале су сиве и мирују; пробуђене носе своју боју и прате Плавку
    N.bebe.forEach(function (B, k) {
      var b = s.b[k]; if (CM && CM.ziv && CM.ziv(O2, B, b, k)) return; if (!vidi(b.x, b.y)) return;
      if (b.st === 0 || b.st === 3) {
        var bezi = b.bez > 0, sakriven = b.kr > 0, drh = b.bud > 0 ? Math.sin(t * 40) * .7 : 0, svetlo = B.nacin === 'svetlo';
        var kb = b.st === 3 ? 1 : svetlo ? 0 : kolikoBoje(N, B.b, b.x, b.y), spava = b.st === 0 && (svetlo || N.nacin === 'budi' || (CM && CM.spava) || (N.def.doba === 'vece' && !b.vd));
        if (sakriven) g.globalAlpha = .4;
        zivotinja(g, B.v, b.x + drh, b.y + (bezi || spava ? 0 : Math.sin(t * 2 + k) * 1.2), B.b, kb, { smer: bezi ? b.sm : s.x < b.x ? -1 : 1, vel: sakriven ? .76 : .92, rep: bezi ? t * 26 : spava ? t * .8 + k : t * 3 + k, spava: spava, sija: 0 });
        g.globalAlpha = 1;
        if (sakriven && S.cvrstoXY(N, b.x, b.y + 24)) { // коњиц се сакрио у траву
          var zel = bojaNa(N, [70, 160, 96], 3, b.x, b.y), yd = (Math.floor((b.y + 24) / T)) * T + 1;
          for (var w = 0; w < 6; w++) { var hh = 20 + slucaj(k + w) * 12, bx = b.x + (w - 2.5) * 4.4, vx = bx + Math.sin(t * 5 + w) * 3; g.strokeStyle = rgb(tamnija(zel, .66)); g.lineWidth = 3.2; g.lineCap = 'round'; g.beginPath(); g.moveTo(bx, yd); g.quadraticCurveTo(bx, yd - hh * .5, vx, yd - hh); g.stroke(); g.strokeStyle = rgb(zel); g.lineWidth = 1.9; g.stroke(); }
        }
      } else {
        zivotinja(g, B.v, b.x, b.y + Math.sin(t * 5 + k * 2) * 1.4, B.b, 1, { smer: b.sm, vel: 1.06, rep: t * 11 + k, srecna: true, sija: 1 });
        svetla.push([b.x, b.y, B.v === 'svitac' ? Math.max(N.sjaj, 58) : N.sjaj, .75, B.v === 'svitac' ? [110, 180, 255] : osnovna(B.b), .2]);
      }
    });
    // ноћ: ко спава, а ко је будан
    N.spavaci.forEach(function (Q, k) {
      if (!vidi(Q.x, Q.y)) return;
      var z = s.sp[k], bud = z.bud, drh = !bud && z.n > 0 ? Math.sin(t * 40) * .8 : 0;
      zivotinja(g, Q.v, Q.x + drh, Q.y + (bud ? Math.sin(t * 5 + k) * 2.4 : Math.sin(t * 1.1 + k) * .5), Q.b, kolikoBoje(N, Q.b, Q.x, Q.y), { smer: bud ? (s.x < Q.x ? -1 : 1) : (k % 2 ? 1 : -1), vel: 1, rep: bud ? t * 10 + k : t * .8 + k, spava: !bud, sija: 0 });
      if (bud) svetla.push([Q.x, Q.y, 32, .55, null, 0]);
    });
    // браћа и сестре (и Мрачко). На крају десетог нивоа сви су на површини, уз Плавку.
    var slavlje = N.def.duga && s.kraj ? Math.min(1, ef.krajT / 55) : 0, npr = N.pratioci.length, levo = Math.ceil(npr / 2);
    N.pratioci.forEach(function (P, k) {
      var q = s.pr[k], O = ODECA[P.ko], mr = P.ko === 'mracko', px = q.x, py = q.y, leti = q.zrak > 0;
      if (slavlje > 0) { var mesto = k < levo ? k - levo : k - levo + 1, cx = izm(izm(s.x, C.otvor[0] + 96, C.otvor[1] - 70) + mesto * 26, C.otvor[0] + 12, C.otvor[1] - 12), e = slavlje * slavlje * (3 - 2 * slavlje); px = q.x + (cx - q.x) * e; py = q.y + (N.povrsina + 17 - q.y) * e; leti = slavlje < 1 && Math.abs(q.y - N.povrsina) > 60; }
      if (!vidi(px, py) && !leti) return;
      if (mr) { svetla.push([px, py - 4, 36, .5, null, 0]); senke.push([px, py - 6, S.R_SENKA + 6, s.senka ? .5 : .34]); }
      else svetla.push([px, py - 4, 84, .9, O.svetlo, .22]);
      if (leti) { var kx = slavlje > 0 ? px : q.x + (q.tx - q.x) * .5, ky = slavlje > 0 ? py + 26 : q.y + (q.ty - q.y) * .5; g.strokeStyle = rgba(O.svetlo, .8); g.lineWidth = 5; g.lineCap = 'round'; crta(g, px, py, kx, ky); g.fillStyle = '#fff'; zvezda(g, px, py, 7, t * 6); g.fill(); return; }
      var brz = q.v || 0, ug = slavlje > 0 ? 0 : brz > 20 ? q.smer * izm(brz / 90, 0, 1) * 1.2 : 0, pk = ef.pr && ef.pr[k]; if (pk) { pk.u += (ug - pk.u) * .12; ug = pk.u; }
      if (!mr) { g.fillStyle = rgba(O.svetlo, .16); krug2(g, px, py - 3, 23); g.fill(); }
      crtajLika(g, P.ko, px, py + Math.sin(t * 2.2 + k) * 1.6, { smer: slavlje > 0 ? (px < s.x ? 1 : -1) : q.smer, ugao: ug, poza: slavlje >= 1 ? 'slavi' : Math.abs(ug) > .35 ? 'pliva' : q.ceka ? 'mase' : 'lebdi', hod: t * (slavlje >= 1 ? 1.6 : Math.abs(ug) > .35 ? 2.4 : .5) });
    });
    // Плавка у свом мехуру светлости. У дубини и ноћу светли јаче што брже плива.
    var trep = s.ner > 0 && Math.floor(s.t / 5) % 2 === 0, pz = s.omam > 0 ? 'osam' : s.kraj ? 'slavi' : Math.abs(ef.ugao) > .3 ? 'pliva' : 'lebdi', jaca = N.brzo || N.noc ? s.sj : 0;
    var mr = 24 + Math.sin(t * 2.4) * .8 + jaca * 9, gr = g.createRadialGradient(s.x, s.y - 3, 4, s.x, s.y - 3, mr); gr.addColorStop(0, 'rgba(190,226,255,' + (.10 + jaca * .16).toFixed(3) + ')'); gr.addColorStop(.8, 'rgba(150,205,255,' + (.22 + jaca * .2).toFixed(3) + ')'); gr.addColorStop(1, 'rgba(190,226,255,0)');
    g.fillStyle = gr; krug2(g, s.x, s.y - 3, mr); g.fill();
    if (!trep) crtajLika(g, 'plavka', s.x, s.y + (s.brz < 10 ? Math.sin(t * 2.2) * 1.5 : 0), { smer: s.smer, ugao: ef.ugao, poza: pz, hod: ef.hod });
    var RG = N.brzo ? 70 + 90 * s.sj : N.noc ? 92 + 46 * s.sj : 128 - Math.min(40, Math.max(0, dub(N, s.y) - 1) * 22);
    svetla.push([s.x, s.y - 4, RG, 1, [120, 176, 255], .14 + jaca * .1]);
    KU.forEach(function (K) { if (K) svetla.push([K.sx, K.sy, K.sr, K.boja ? .7 : .5, K.boja || null, K.boja ? .14 : 0]); });
    N.zvezde.forEach(function (z, k) { if (imaZv(z, k)) svetla.push([z.x, z.y, 22, .65, null, 0]); });
    if (ef.cestice) ef.cestice.forEach(function (c) { if (c.sv) svetla.push([c.x, c.y, c.sv, .5, null, 0]); });

    if (!ef.bezMraka) crtajMrak(g, N, s, kam, ef, svetla, C, senke);

    // ----- изнад мрака: оно што само светли -----
    if (!(CM && CM.povrsina && CM.povrsina(O2))) povrsina(g, N, kam, t, s.svi, C.otvor);
    // сунчев зрак у пећини: види се и сам сноп, са прашином која светлуца
    if (C.pecina) N.zraci.forEach(function (z, k) {
      if (z.y1 < y0 || z.y0 > y1) return;
      var zg = g.createLinearGradient(0, z.y0, 0, z.y1); zg.addColorStop(0, 'rgba(255,246,196,.36)'); zg.addColorStop(1, 'rgba(255,246,196,.12)'); g.fillStyle = zg; zrakPut(g, z, s, 0); g.fill();
      g.fillStyle = 'rgba(255,252,224,.95)'; elipsa(g, z.x, z.y0 - 3, z.w / 2 + 2, 2.6); g.fill(); // пукотина кроз коју зрак улази
      var cx = z.x + z.nag + z.a * Math.sin(s.t / z.per * 6.2832 + z.f); g.fillStyle = 'rgba(255,250,214,.9)';
      for (var p = 0; p < 6; p++) { var f = (t * .11 + slucaj(p + k * 7)) % 1, pp = Math.sin(t * 3 + p * 1.9 + k); if (pp > 0) { zvezda(g, z.x + (cx - z.x) * f + (slucaj(p * 3 + k) - .5) * z.w * .8, z.y0 + (z.y1 - z.y0) * f, 1.7 * pp, 0); g.fill(); } }
    });
    if (CM && CM.iznad) CM.iznad(O2);
    if (!slavlje) oznakeLinija(g, N, kam, ef.vrh, LIN);
    // Китова песма: танки кругови који се шире
    var pr = pesmaR(N, s);
    var PP = s.pev || N.pesma; // s.pev: пева Кит који плива (24. ниво)
    if (pr > 0 && vidiR(PP.x, PP.y, pr + 30)) { g.lineWidth = 1.6; for (i = 0; i < 3; i++) { var rr = pr - i * 26; if (rr > 8) { g.strokeStyle = 'rgba(176,222,255,' + (.34 * izm(1.2 - pr / PESMA_DOMET, .15, 1) * (1 - i * .28)).toFixed(3) + ')'; krug2(g, PP.x, PP.y, rr); g.stroke(); } } }
    // очи залуталих животиња светлуцају у мраку; светлећа рибица има своју малу лампу
    N.bebe.forEach(function (B, k) {
      if (CM && CM.bezOciju) return;
      var b = s.b[k]; if ((b.st !== 0 && b.st !== 3) || b.bez > 0 || b.kr > 0 || !vidi(b.x, b.y)) return;
      var tm = tama(N, b.y), d = dalj(b.x, b.y), jac = izm((d - 50) / 60, 0, 1) * Math.min(1, tm * 1.7), spava = b.st === 0 && (B.nacin === 'svetlo' || N.nacin === 'budi' || !!(CM && CM.spava));
      if (C.pecina && S.svetlost(N, s, b.x, b.y) < .5) jac = izm((d - 50) / 60, 0, 1) * .9;
      if (b.st === 3) { g.fillStyle = '#fffdf6'; g.strokeStyle = '#4b2e2b'; g.lineWidth = 1; krug2(g, b.x, b.y - 15, 5.2); g.fill(); g.stroke(); g.fillStyle = '#4b2e2b'; g.font = '800 8px "Shantell Sans","Comic Sans MS",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('?', b.x, b.y - 14.6); }
      if (spava) slovoZ(g, b.x, b.y, t, k, .5 + jac * .4);
      if (jac < .05) return;
      if (B.v === 'svitac') { var pu = .55 + .45 * Math.sin(t * 2.2 + k * 1.7), sm0 = s.x < b.x ? -1 : 1; g.fillStyle = 'rgba(150,214,255,' + (jac * .3 * pu).toFixed(3) + ')'; krug2(g, b.x + sm0 * 8.3, b.y - 6.1, 5); g.fill(); g.fillStyle = 'rgba(200,240,255,' + (jac * (.5 + .5 * pu)).toFixed(3) + ')'; krug2(g, b.x + sm0 * 8.3, b.y - 6.1, 1.6); g.fill(); return; }
      var f = (t * .7 + k * .37) % 1; if (f > .92) return; // трептај
      var sm = s.x < b.x ? -1 : 1; g.fillStyle = 'rgba(255,255,255,' + (jac * .95).toFixed(3) + ')'; krug2(g, b.x + sm * 3.1, b.y - 1.1 + Math.sin(t * 2 + k) * 1.2, 2.1); g.fill();
      g.fillStyle = 'rgba(20,20,40,' + jac.toFixed(3) + ')'; krug2(g, b.x + sm * 3.7, b.y - 1 + Math.sin(t * 2 + k) * 1.2, 1); g.fill();
    });
    // ноћ: изнад оних који спавају лебди „з”, да их Плавка заобиђе; око будне је колут који се пуни док је успављује
    N.spavaci.forEach(function (Q, k) {
      if (!vidi(Q.x, Q.y)) return;
      var z = s.sp[k];
      if (!z.bud) { slovoZ(g, Q.x, Q.y, t, k, .85); if (z.n > 0) { g.strokeStyle = 'rgba(255,214,120,.9)'; g.lineWidth = 2; g.lineCap = 'round'; g.beginPath(); g.arc(Q.x, Q.y, 15, -PI / 2, -PI / 2 + z.n / 26 * 2 * PI); g.stroke(); } return; }
      var pu = .5 + .5 * Math.sin(t * 4 + k); g.strokeStyle = 'rgba(255,255,255,' + (.35 + pu * .3).toFixed(3) + ')'; g.lineWidth = 1.2; g.setLineDash([3, 4]); krug2(g, Q.x, Q.y, 15 + pu * 1.5); g.stroke(); g.setLineDash([]);
      if (z.n > 0) { g.strokeStyle = 'rgba(190,170,255,.95)'; g.lineWidth = 2.4; g.lineCap = 'round'; g.beginPath(); g.arc(Q.x, Q.y, 15, -PI / 2, -PI / 2 + z.n / N.uspT * 2 * PI); g.stroke(); }
    });
    // медуза фењер која још не светли: тачкица која трепери, и колут док се пали
    N.fenjeri.forEach(function (F, k) {
      if (s.fenjU >> k & 1 || !vidi(F.x, F.y)) return;
      var pu = .5 + .5 * Math.sin(t * 2.6 + k * 2); g.fillStyle = 'rgba(255,238,170,' + (.35 + pu * .45).toFixed(3) + ')'; krug2(g, F.x, F.y - 4.5 + Math.sin(t * 1.1 + k * 2) * 2.5, 2.2 + pu); g.fill();
      if (s.fenj[k] > 0) { g.strokeStyle = 'rgba(255,232,150,.95)'; g.lineWidth = 2.2; g.lineCap = 'round'; g.beginPath(); g.arc(F.x, F.y - 2, 19, -PI / 2, -PI / 2 + s.fenj[k] / N.fenjT * 2 * PI); g.stroke(); }
    });
    // и јежеве очи се виде у мраку, да нико не налети на јежа кога није могао да види
    N.jezevi.forEach(function (J, k) {
      if (!vidi(J.x, J.y)) return;
      var d = dalj(J.x, J.y), tj = C.pecina && S.svetlost(N, s, J.x, J.y) < .5 ? .84 : tama(N, J.y), jac = izm((d - 55) / 50, 0, 1) * izm((tj - .3) * 3, 0, 1); if (jac < .05) return;
      g.fillStyle = 'rgba(255,255,255,' + (jac * .9).toFixed(3) + ')'; krug2(g, J.x - 2.4, J.y + .4, 1.7); g.fill(); krug2(g, J.x + 2.4, J.y + .4, 1.7); g.fill();
      g.fillStyle = 'rgba(28,22,48,' + jac.toFixed(3) + ')'; krug2(g, J.x - 2.2, J.y + .7, .8); g.fill(); krug2(g, J.x + 2.6, J.y + .7, .8); g.fill();
    });
    // Мрачкова сенка и докле сеже Плавкина светлост која буди
    if (N.mrackoI >= 0 && !s.kraj) {
      var M = s.pr[N.mrackoI]; g.setLineDash([4, 5]); g.lineDashOffset = -t * 5; g.lineWidth = s.senka ? 1.8 : 1.2; g.strokeStyle = s.senka ? 'rgba(200,184,255,.85)' : 'rgba(170,160,230,.45)'; krug2(g, M.x, M.y - 6, S.R_SENKA); g.stroke(); g.setLineDash([]); g.lineDashOffset = 0;
    }
    if ((N.spavaci.length || N.brzo) && !s.kraj && s.sj > .3 && !s.senka && !(CM && CM.bezPrstena)) {
      var jak = s.sj > (N.spavaci.length ? .6 : .45), RS = N.spavaci.length ? 24 + 84 * s.sj : CM && CM.prsten ? CM.prsten(s) : 22 + 90 * s.sj;
      g.strokeStyle = 'rgba(150,210,255,' + (jak ? .5 + .2 * Math.sin(t * 9) : .16).toFixed(3) + ')'; g.lineWidth = jak ? 1.8 : 1; krug2(g, s.x, s.y - 3, RS); g.stroke();
    }
    // искре: мале звезде у боји које круже око Плавке; што им је мање остало, то су мање. Сунчева искра је златна, са репом у свим бојама.
    var kol = 0;
    N.iskre.forEach(function (Q, k) {
      if (s.iskra[k] <= 0) return;
      var sunce = Q.b === S.SVE, deo = s.iskra[k] / Q.T, a = sunce ? [255, 206, 60] : BOJA[Q.b], u = t * 3.4 + k * (2 * PI / N.iskre.length), ix = s.x + Math.cos(u) * 19, iy = s.y - 5 + Math.sin(u) * 15, vel = 2.6 + deo * 2.8, trosi = S.ima(N, s, Q.b, s.x, s.y) < .7;
      if (trosi) { g.strokeStyle = rgba(a, .85); g.lineWidth = 2.2; g.lineCap = 'round'; g.beginPath(); g.arc(s.x, s.y - 3, 25.5 + kol * 2.9, -PI / 2, -PI / 2 + deo * 2 * PI); g.stroke(); kol++; }
      if (deo < .22 && Math.floor(t * 8) % 2) return;
      for (var z = 1; z <= 5; z++) { var uz = u - z * .17; g.fillStyle = rgba(sunce ? BOJA[z - 1] : a, (.5 - z * .08).toFixed(2)); krug2(g, s.x + Math.cos(uz) * 19, s.y - 5 + Math.sin(uz) * 15, vel * (.6 - z * .08)); g.fill(); }
      g.fillStyle = rgba(a, .2); krug2(g, ix, iy, vel * 1.55); g.fill();
      g.fillStyle = rgb(mes(a, [255, 255, 255], .25)); g.strokeStyle = rgb(tamnija(a, .6)); g.lineWidth = .7; zvezda(g, ix, iy, vel, t * 2); g.fill(); g.stroke();
    });
    // честице
    if (ef.cestice) ef.cestice.forEach(function (c) {
      var al = Math.max(0, Math.min(1, c.z / c.z0 * 1.6));
      g.globalAlpha = al;
      if (c.v === 'krug') { g.strokeStyle = c.b; g.lineWidth = 2.2; krug2(g, c.x, c.y, c.r); g.stroke(); }
      else if (c.v === 'zv') { g.fillStyle = c.b; zvezda(g, c.x, c.y, c.r, c.z * .2); g.fill(); }
      else if (c.v === 'srce') { g.fillStyle = c.b; srce(g, c.x, c.y, c.r); }
      else { g.fillStyle = c.b; krug2(g, c.x, c.y, c.r); g.fill(); }
    });
    g.globalAlpha = 1;
    // дуга над морем, кад су сви на површини
    if (N.def.duga && s.kraj && !N.bezNeba) {
      var fd = Math.min(1, ef.krajT / 80), dcx = (C.otvor[0] + C.otvor[1]) / 2, dcy = N.povrsina + 3;
      g.save(); g.beginPath(); g.rect(kam.x - 4, kam.y - 4, kam.w + 8, N.povrsina - kam.y + 4); g.clip(); g.lineWidth = 4.6; g.lineCap = 'butt';
      for (i = 0; i < 6; i++) { g.strokeStyle = rgba(BOJA[[0, 1, 2, 3, 5, 4][i]], .92); g.beginPath(); g.ellipse(dcx, dcy, 168 - i * 4.4, 112 - i * 4.4, 0, PI, PI + PI * fd); g.stroke(); }
      g.restore();
    }
    // путокази
    function sunceZnak() { g.strokeStyle = '#e0a000'; g.lineWidth = 1.2; g.lineCap = 'round'; for (var z = 0; z < 8; z++) crta(g, Math.cos(z * PI / 4) * 5, Math.sin(z * PI / 4) * 5, Math.cos(z * PI / 4) * 7, Math.sin(z * PI / 4) * 7); g.fillStyle = '#ffd23e'; g.strokeStyle = '#a86a00'; g.lineWidth = .8; krug2(g, 0, 0, 3.8); g.fill(); g.stroke(); }
    function mesecZnak() { g.fillStyle = '#3b3a6a'; krug2(g, 0, 0, 7.4); g.fill(); g.fillStyle = '#f3f0d8'; krug2(g, -.6, 0, 4.6); g.fill(); g.fillStyle = '#3b3a6a'; krug2(g, 1.6, -1.2, 4); g.fill(); }
    if (!s.kraj && !s.mrtav) {
      if (CM && CM.putokaz && CM.putokaz(O2, putokaz)) { /* начин има свој путоказ */ }
      else if (s.svi && N.mod && N.mod.kraj) { /* ниво се завршава овде */ }
      else if (s.svi) putokaz(g, kam, ef, s, izm(s.x, C.otvor[0] + 20, C.otvor[1] - 20), N.povrsina + 6, N.noc || N.tamnoNebo ? mesecZnak : sunceZnak);
      else {
        var imaPut = false;
        // кући, док неко прати Плавку (свака кућа свој путоказ)
        N.domovi.forEach(function (H, h) {
          var prvi = -1; for (j = 0; j < N.bebe.length; j++) if (s.b[j].st === 1 && N.bebe[j].dom === h) { prvi = j; break; }
          if (prvi < 0) return; imaPut = true; S.domXY(N, s, h, tp);
          putokaz(g, kam, ef, s, tp.x, tp.y, function () { if (H.kor || H.v === 'kornjaca') { g.save(); g.scale(.19, .19); kornjaca(g, -4, 3, 1, 0, 0, 1); g.restore(); } else if (H.v === 'kit') { kit(g, 1.4, .4, { smer: 1, rep: 0 }, .1, false); } else ikona(g, N.bebe[prvi].v, .6, .3, N.bebe[prvi].b, 1, true, 1.3); });
        });
        // ко је заостао, чека да се Плавка врати по њега
        N.bebe.forEach(function (B, k) { var b = s.b[k]; if (b.st !== 3) return; imaPut = true; putokaz(g, kam, ef, s, b.x, b.y, function () { ikona(g, B.v, .6, .3, B.b, 1, false, 1.3); }); });
        // по искру, кад се угаси а још је некоме потребна
        if (!imaPut) N.iskre.forEach(function (Q, k) {
          if (s.iskra[k] > 0) return;
          var treba = false; for (j = 0; j < N.bebe.length; j++) if (s.b[j].st === 0 && !s.b[j].vd && N.bebe[j].isk.indexOf(k) >= 0) treba = true;
          if (!treba) return;
          var cx = s.x, cy = 0, a = Q.b === S.SVE ? [255, 206, 60] : BOJA[Q.b];
          if (Q.lin >= 0) { if (s.y <= LIN[Q.lin]) return; cy = LIN[Q.lin] - 14; }
          else { var naj = 1e12; cx = N.pocetak.x; cy = N.pocetak.y; naj = (cx - s.x) * (cx - s.x) + (cy - s.y) * (cy - s.y);
            N.zraci.forEach(function (z) { var zx = z.x + (z.nag + z.a * Math.sin(s.t / z.per * 6.2832 + z.f)) * .6, zy = z.y0 + (z.y1 - z.y0) * .6, d2 = (zx - s.x) * (zx - s.x) + (zy - s.y) * (zy - s.y); if (d2 < naj) { naj = d2; cx = zx; cy = zy; } }); }
          putokaz(g, kam, ef, s, cx, cy, function () { g.fillStyle = rgb(a); g.strokeStyle = rgb(tamnija(a, .6)); g.lineWidth = .8; zvezda(g, 0, 0, 6, ef.t * 2); g.fill(); g.stroke(); });
        });
        // ноћу: где је Мрачко, кад му Плавка побегне
        if (N.mrackoI >= 0) { var MM = s.pr[N.mrackoI]; if (dalj(MM.x, MM.y) > 120) putokaz(g, kam, ef, s, MM.x, MM.y - 6, mesecZnak); }
      }
    }
    // облачићи: домаћин куће показује ко још треба да стигне
    if (!s.kraj) N.domovi.forEach(function (H, h) {
      var K = KU[h], n = N.domBr[h]; if (!K || !n || !vidi(K.x, K.y - 12)) return;
      var lista = []; for (j = 0; j < N.bebe.length; j++) if (N.bebe[j].dom === h) lista.push(j);
      lista.sort(function (a, b) { var ra = s.b[a].st === 2 ? 2 : s.b[a].st === 1 ? 1 : 0, rb = s.b[b].st === 2 ? 2 : s.b[b].st === 1 ? 1 : 0; return rb - ra || a - b; });
      oblacic(g, K.x, K.y - 5, n * 12 + 10, 15, 0);
      lista.forEach(function (jj, q) { var st = s.b[jj].st, B = N.bebe[jj]; ikona(g, B.v, K.x - (n - 1) * 6 + q * 12 - .5, K.y - 12.5, B.b, st === 2 ? 1 : st === 1 ? .55 : 0, st === 2); });
    });
    if (ef.govor) ef.govor.forEach(function (q) {
      var p = null, K;
      if (q.ko === 'plavka') p = { x: s.x, y: s.y - 44 };
      else if (q.ko === 'mama' || q.ko === 'dom') { K = KU[q.h || 0]; if (K) p = { x: K.x, y: K.y - (N.domBr[q.h || 0] && !s.kraj ? 26 : 6) }; }
      else if (s.pr[q.ko]) p = { x: s.pr[q.ko].x, y: s.pr[q.ko].y - 40 };
      if (p && vidi(p.x, p.y)) govor(g, p.x, p.y, q.tekst, kam, ef.vrh);
    });
    g.restore(); SAD = null;
  }
  function srce(g, x, y, r) { g.beginPath(); g.moveTo(x, y + r); g.bezierCurveTo(x - r * 2, y - r * .4, x - r * .9, y - r * 1.7, x, y - r * .5); g.bezierCurveTo(x + r * .9, y - r * 1.7, x + r * 2, y - r * .4, x, y + r); g.fill(); }

  // сличица пријатеља за албум и завршну таблу (поље 92 × 80, средина у x, y)
  function prijatelj(g, ko, x, y, t) {
    if (Crtez.prijatelji2[ko]) { g.save(); g.lineJoin = g.lineCap = 'round'; Crtez.prijatelji2[ko](g, x, y, t); g.restore(); return; }
    var i, C0 = CISTA, sr = true;
    function more(c0, c1) { var gr = g.createLinearGradient(0, y - 36, 0, y + 34); gr.addColorStop(0, c0); gr.addColorStop(1, c1); g.fillStyle = gr; zaobljen(g, x - 42, y - 36, 84, 70, 12); g.fill(); }
    function vode(c) { g.strokeStyle = c; g.lineWidth = 1.6; g.lineCap = 'round'; g.beginPath(); for (i = 0; i <= 14; i++) { var wx = x - 42 + i * 6, wy = y + 6 + Math.sin(i * 1.3) * 1.4; if (i) g.lineTo(wx, wy); else g.moveTo(wx, wy); } g.stroke(); }
    g.save(); g.lineJoin = g.lineCap = 'round';
    if (ko === 'tresnjica') { riba(g, x - 14, y - 6, C0[0], { smer: 1, vel: 2.5, rep: t * 4, srecna: sr }); riba(g, x + 20, y + 12, C0[0], { smer: -1, vel: 1.25, rep: t * 5 + 1, srecna: sr }); riba(g, x + 24, y - 20, C0[0], { smer: 1, vel: 1.05, rep: t * 5 + 2, srecna: sr }); }
    else if (ko === 'plamencic') { plamencic(g, x - 12, y - 4, C0[1], { smer: 1, vel: 2.4, rep: t * 4, srecna: sr }); plamencic(g, x + 22, y + 15, C0[1], { smer: -1, vel: 1.2, rep: t * 5 + 1, srecna: sr }); plamencic(g, x + 24, y - 20, C0[1], { smer: 1, vel: 1, rep: t * 5 + 2, srecna: sr }); }
    else if (ko === 'konjic') { konjic(g, x - 12, y + 2, C0[2], { smer: 1, vel: 2.5, rep: t * 2, srecna: sr }); konjic(g, x + 20, y + 10, C0[2], { smer: -1, vel: 1.2, rep: t * 2 + 1, srecna: sr }); konjic(g, x + 26, y - 18, C0[2], { smer: -1, vel: .9, rep: t * 2 + 2, srecna: sr }); }
    else if (ko === 'papagaj') { papagaj(g, x - 4, y - 2, 1, { smer: 1, vel: 2.5, rep: t * 4, srecna: sr }); ukras(g, { v: 'koral', x: x + 28, y: y + 32, vel: 1, f: 0, c: rgb(C0[0]), ct: rgb(tamnija(C0[0], .68)), cs: '#ffd9dd' }, t); }
    else if (ko === 'kornjaca') { g.save(); g.translate(x - 2, y + 4); g.scale(.92, .92); kornjaca(g, 0, 0, 1, t, 1, 1); g.restore(); cistac(g, x + 22, y - 22, C0[3], { smer: -1, vel: 1.2, rep: t * 5, srecna: sr }); cistac(g, x - 26, y - 24, C0[2], { smer: 1, vel: 1, rep: t * 5 + 1, srecna: sr }); }
    else if (ko === 'meduza') { var sg = g.createRadialGradient(x - 6, y - 10, 4, x - 6, y - 10, 40); sg.addColorStop(0, 'rgba(255,236,160,.75)'); sg.addColorStop(1, 'rgba(255,236,160,0)'); g.fillStyle = sg; krug2(g, x - 6, y - 10, 40); g.fill(); meduza(g, x - 6, y - 6, [255, 206, 150], { rep: t * 5, srecna: sr }, 2.3, 1); meduza(g, x + 26, y + 8, C0[4], { rep: t * 5 + 2, srecna: sr }, .95, 0); }
    else if (ko === 'svitac') { more('#16264f', '#0a1230'); [[-12, -4, 2.3, 1], [22, 16, 1.2, -1], [22, -20, 1, 1]].forEach(function (q, k) { var gg = g.createRadialGradient(x + q[0], y + q[1], 2, x + q[0], y + q[1], 16 * q[2]); gg.addColorStop(0, 'rgba(120,190,255,.5)'); gg.addColorStop(1, 'rgba(120,190,255,0)'); g.fillStyle = gg; krug2(g, x + q[0], y + q[1], 16 * q[2]); g.fill(); svitac(g, x + q[0], y + q[1], { smer: q[3], vel: q[2], rep: t * 5 + k, srecna: sr, sija: 1 }); }); }
    else if (ko === 'kit') { more('#1b3266', '#0c1638'); kit(g, x + 4, y - 4, { smer: 1, rep: t * 2 }, .5, false); kit(g, x + 22, y + 22, { smer: -1, rep: t * 3 }, .2, true); }
    else if (ko === 'jutro') { more('#f6a988', '#ffe6c2'); g.save(); zaobljen(g, x - 42, y - 36, 84, 70, 12); g.clip(); g.fillStyle = '#ffd86a'; krug2(g, x, y + 6, 15); g.fill(); g.fillStyle = '#58b6cf'; g.fillRect(x - 44, y + 6, 88, 30); g.restore(); vode('rgba(255,255,255,.9)'); riba(g, x - 18, y + 20, C0[0], { smer: 1, vel: 1.2, rep: t * 4, srecna: sr }); plamencic(g, x + 18, y + 22, C0[1], { smer: -1, vel: 1.1, rep: t * 4 + 1, srecna: sr }); }
    else if (ko === 'podne') { more('#8fd0fb', '#e6f7ff'); g.save(); zaobljen(g, x - 42, y - 36, 84, 70, 12); g.clip(); g.lineWidth = 3.6; g.lineCap = 'butt'; for (i = 0; i < 6; i++) { g.strokeStyle = rgb(BOJA[[0, 1, 2, 3, 5, 4][i]]); g.beginPath(); g.ellipse(x, y + 8, 36 - i * 3.5, 36 - i * 3.5, 0, PI, 2 * PI); g.stroke(); } g.fillStyle = '#3fa9c9'; g.fillRect(x - 44, y + 8, 88, 28); g.restore(); vode('rgba(255,255,255,.9)'); g.fillStyle = '#ffd23e'; krug2(g, x + 30, y - 26, 6); g.fill(); }
    else if (ko === 'vece') { more('#4f4588', '#f7a066'); g.save(); zaobljen(g, x - 42, y - 36, 84, 70, 12); g.clip(); g.fillStyle = '#ffb45a'; krug2(g, x + 4, y + 6, 13); g.fill(); g.fillStyle = '#2c4f8c'; g.fillRect(x - 44, y + 6, 88, 30); g.restore(); vode('rgba(255,214,170,.9)'); cistac(g, x - 16, y + 21, siva(C0[3]), { smer: 1, vel: 1.3, rep: t * 2, spava: true }); cistac(g, x + 20, y + 23, C0[2], { smer: -1, vel: 1.1, rep: t * 4 + 1, srecna: sr }); }
    else if (ko === 'noc') { more('#0a1030', '#1c2a5c'); g.fillStyle = '#f3f0d8'; krug2(g, x + 22, y - 18, 9); g.fill(); g.fillStyle = '#0e1538'; krug2(g, x + 26.5, y - 20.5, 7.8); g.fill(); g.fillStyle = 'rgba(255,255,255,.9)'; [[-28, -24, 1.2], [-10, -28, .9], [2, -16, .8], [-32, -6, .8], [34, 0, .9]].forEach(function (q) { zvezda(g, x + q[0], y + q[1], q[2] * 2, 0); g.fill(); }); riba(g, x - 10, y + 14, siva(C0[0]), { smer: 1, vel: 1.9, rep: t, spava: true }); g.fillStyle = 'rgba(226,234,255,.9)'; g.font = '800 9px "Shantell Sans","Comic Sans MS",sans-serif'; g.textAlign = 'center'; g.fillText('z', x + 8, y - 2); g.font = '800 6.5px "Shantell Sans","Comic Sans MS",sans-serif'; g.fillText('z', x + 14, y - 9); }
    g.restore();
  }

  var Crtez = { nacrtaj: nacrtaj, pripremi: pripremi, lik: crtajLika, riba: riba, zivotinja: zivotinja, ikona: ikona, prijatelj: prijatelj, srce: srce, zvezda: zvezda, dub: dub, tama: tama, osnova: osnova,
    BOJA: BOJA, CISTA: CISTA, IME_BOJE: IME_BOJE, GLAVE: GLAVE, ODECA: ODECA, kadStigne: null,
    // за js/crtez2.js: цртеж начина из другог зарона, слике пријатеља, врсте животиња и алат за цртање
    mod: {}, prijatelji2: {}, vrste: VRSTE, ikone: IKONA,
    alat: { zaobljen: zaobljen, krug2: krug2, elipsa: elipsa, crta: crta, slucaj: slucaj, izm: izm, rgb: rgb, rgba: rgba, mes: mes, tamnija: tamnija, uBoji: uBoji, kolikoBoje: kolikoBoje, bojaNa: bojaNa, oko: oko, usta: usta, svitac: svitac, ribica: ribica, ukras: ukras, slovoZ: slovoZ, izTabele: izTabele, kit: kit, meduza: meduza, STENA: STENA, RUB: RUB, KORA: KORA } };
  root.Crtez = Crtez;
})(typeof window !== 'undefined' ? window : this);

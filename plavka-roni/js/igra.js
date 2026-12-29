// „Плавка рони”: ток игре, табле, команде и петља. Правила су у svet.js, слика у crtez.js.
(function () {
  'use strict';
  var S = Svet, NV = Nivoi.lista, KLJUC = 'plavka-roni', PRVI = Nivoi.PRVI || Nivoi.lista.length; // PRVI: толико нивоа је на првој страни табле, остали су „Други зарон”
  var IME_T = { L: 'Лако', S: 'Средње', T: 'Тешко' };
  var IME_LIKA = { plavka: 'Плавка', ruzica: 'Ружица', zarko: 'Жарко', zlatko: 'Златко', travka: 'Травка', ljubica: 'Љубица', mracko: 'Мрачко', belka: 'Белка' };
  var IME_DO = { ruzica: 'Ружице', zarko: 'Жарка', zlatko: 'Златка', travka: 'Травке', ljubica: 'Љубице' };
  // врсте животиња: како се зове, ког је рода (z женског, m мушког) и облик за „поред кога”; поруке се по томе слажу
  var VRSTA = { tresnjica: ['рибица', 'z', 'рибице'], plamencic: ['пламенчић', 'm', 'пламенчића'], konjic: ['коњиц', 'm', 'коњица'], papagaj: ['риба папагај', 'z', 'рибе папагаја'],
    cistac: ['рибица', 'z', 'рибице'], meduzica: ['медуза', 'z', 'медузе'], svitac: ['рибица', 'z', 'рибице'], kitic: ['мали кит', 'm', 'малог кита'],
    racic: ['рој рачића', 'm', 'роја'], mladj: ['рибица', 'z', 'рибице'], leteca: ['летећа риба', 'z', 'летеће рибе'], grbavac: ['грбавац', 'm', 'грбавца'], glavoc: ['главоч', 'm', 'главоча'],
    ostrakod: ['јато', 'm', 'јата'], prilepusa: ['прилепуша', 'z', 'прилепуше'], kornjacica: ['корњачица', 'z', 'корњачице'] };
  var B_Z = ['црвена', 'наранџаста', 'жута', 'зелена', 'љубичаста', 'плава', 'шарена'], B_M = ['црвен', 'наранџаст', 'жут', 'зелен', 'љубичаст', 'плав', 'шарен'];
  var B_VEL = ['Црвена', 'Наранџаста', 'Жута', 'Зелена', 'Љубичаста', 'Плава'], B_GEN = ['црвене', 'наранџасте', 'жуте', 'зелене', 'љубичасте', 'плаве'], B_KORAL = ['црвени', 'наранџасти', 'жути', 'зелени', 'љубичасти', 'плави'];
  var POV = 125000, NAJMANJE = 236; // видно поље: површина у јединицама света и најмања дозвољена страна
  function $(id) { return document.getElementById(id); }
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function izmedju(v, a, b) { return v < a ? a : v > b ? b : v; }

  // ---------- памћење (само у овом прегледачу, без података о детету) ----------
  function ucitaj() {
    var z = { zvuk: true, tez: 'L', zv: {}, presao: {}, album: [], deo: 0 };
    S.TEZINE.forEach(function (t) { z.zv[t] = NV.map(function () { return 0; }); z.presao[t] = NV.map(function () { return 0; }); });
    try {
      var x = JSON.parse(localStorage.getItem(KLJUC) || 'null');
      if (x && typeof x === 'object' && !Array.isArray(x)) {
        if (typeof x.zvuk === 'boolean') z.zvuk = x.zvuk;
        if (S.TEZINE.indexOf(x.tez) >= 0) z.tez = x.tez;
        if (x.deo === 1 && NV.length > PRVI) z.deo = 1;
        S.TEZINE.forEach(function (t) { NV.forEach(function (n, i) {
          if (x.zv && Array.isArray(x.zv[t])) z.zv[t][i] = izmedju(x.zv[t][i] | 0, 0, 3);
          if (x.presao && Array.isArray(x.presao[t])) z.presao[t][i] = x.presao[t][i] ? 1 : 0; }); });
        if (Array.isArray(x.album)) x.album.forEach(function (a) { if (Nivoi.prijatelji[a] && z.album.indexOf(a) < 0) z.album.push(a); });
      }
    } catch (e) { }
    return z;
  }
  function sacuvaj() { try { localStorage.setItem(KLJUC, JSON.stringify(zapis)); } catch (e) { } }
  var zapis = ucitaj();
  Zvuk.ukljuci(zapis.zvuk);

  // ---------- стање ----------
  var platno = $('platno'), g = platno.getContext('2d'), okvir = $('t-okvir'), tabla = $('tabla'), koren = $('igra'), scena = $('scena'), palica = $('palica'), palicaVrh = $('palica-vrh');
  var N = null, s = null, ni = 0, kam = { x: 0, y: 0, w: 480, h: 270, k: 1 }, skala = 1;
  var ef = { t: 0, hod: 0, ugao: 0, cestice: [], govor: [], lx: 0, ly: 0, krajT: 0, mrtavT: 0, pr: [], sk: [] };
  var radi = false, ceka = false, proslo = 0, visak = 0, stanje = 'pocetak', greske = [];
  var kval = 1, spore = 0; // на спором уређају слика се црта са мање тачака (види петљу)
  var tast = { l: 0, d: 0, g: 0, n: 0 }, dod = { ima: false, prst: null, x: 0, y: 0, x0: 0, y0: 0 }, mis = { dole: false, x: 0, y: 0 };
  var hudStaro = '', cekaFokus = 0, por = { tekst: '', z: 0, staro: '' }, video = {};

  var SRCE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21C4 15 2 11 2 7.6 2 4.8 4.2 3 6.6 3 8.6 3 10.6 4.2 12 6.4 13.4 4.2 15.4 3 17.4 3 19.8 3 22 4.8 22 7.6 22 11 20 15 12 21Z" fill="F" stroke="#4b2e2b" stroke-width="2" stroke-linejoin="round"/></svg>';
  var ZVEZDA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.5 14.8 9.2 22.5 12 14.8 14.8 12 22.5 9.2 14.8 1.5 12 9.2 9.2Z" fill="F" stroke="#4b2e2b" stroke-width="2" stroke-linejoin="round"/></svg>';
  var RIBA = '<svg viewBox="0 0 30 24" aria-hidden="true"><path d="M3 5.5 10 12 3 18.5Z" fill="F" stroke="#4b2e2b" stroke-width="2" stroke-linejoin="round"/><ellipse cx="17.5" cy="12" rx="9.5" ry="7.5" fill="F" stroke="#4b2e2b" stroke-width="2"/><circle cx="21.5" cy="10.4" r="1.7" fill="#4b2e2b"/></svg>';
  var KORNJ = '<svg viewBox="0 0 30 24" aria-hidden="true"><path d="M8 15 5 20.5M17 15.4 19 20.5" stroke="#4b2e2b" stroke-width="4.6" stroke-linecap="round"/><path d="M20 14.6C22 9 28 9.4 28 13 28 16.4 23 17 20 16Z" fill="F" stroke="#4b2e2b" stroke-width="2" stroke-linejoin="round"/><path d="M2.6 16C3 8 7.4 4.4 12.4 4.4S21.6 8.6 21.4 16C15 17.8 8 17.6 2.6 16Z" fill="F" stroke="#4b2e2b" stroke-width="2" stroke-linejoin="round"/><path d="M9.6 5.6 8.8 16.4M15.4 5.6 16 16.4" stroke="#4b2e2b" stroke-width="1.4"/><circle cx="25" cy="12.4" r="1.3" fill="#4b2e2b"/></svg>';
  var RACIC = '<svg viewBox="0 0 30 24" aria-hidden="true"><path d="M23 5.5C15 2.5 6 6 5.5 13.5L2.5 17 9 19 9.8 14.8C10.6 11.6 15.5 10.6 23.5 11.6 26.5 11 26.5 6.8 23 5.5Z" fill="F" stroke="#4b2e2b" stroke-width="2" stroke-linejoin="round"/><path d="M13 13.4 12 17.6M17 12.6 16.6 17M21 12.6 21.4 17" fill="none" stroke="#4b2e2b" stroke-width="2" stroke-linecap="round"/><circle cx="22" cy="8" r="1.6" fill="#4b2e2b"/></svg>';
  function srca(n) { var h = ''; for (var i = 0; i < 3; i++) h += SRCE.replace('F', i < n ? '#e5364c' : '#fffdf6'); return h; }
  function zvezde(n) { var h = ''; for (var i = 0; i < 3; i++) h += ZVEZDA.replace('F', i < n ? '#ffcc33' : '#fffdf6'); return h; }
  function rgbT(a) { return 'rgb(' + Math.round(a[0]) + ',' + Math.round(a[1]) + ',' + Math.round(a[2]) + ')'; }
  function rgbaT(a, p) { return 'rgba(' + Math.round(a[0]) + ',' + Math.round(a[1]) + ',' + Math.round(a[2]) + ',' + p + ')'; }
  function bojaZiv(B) { return B.v === 'kitic' ? [104, 136, 186] : B.v === 'svitac' ? [70, 130, 230] : B.v === 'racic' ? [246, 142, 122] : B.v === 'leteca' ? [58, 118, 214] : B.v === 'mladj' ? [98, 182, 74] : B.v === 'grbavac' ? [62, 168, 158] : B.v === 'glavoc' ? [206, 164, 108] : Crtez.CISTA[B.b]; }
  // по једна рибица за сваку животињу, у њеној боји: пуна кад је збринута, бледа док прати Плавку, сива док чека. Ноћу: тамна спава, жута је будна.
  function ribe() {
    var lista = [], i;
    if (N.spavaci.length) { for (i = 0; i < N.spavaci.length; i++) lista.push(s.sp[i].bud ? 0 : 1); lista.sort(function (a, b) { return b - a; }); return lista.map(function (q) { return RIBA.replace(/F/g, q ? '#5661a8' : '#ffd23e'); }).join(''); }
    if (N.kornj) return s.ko.map(function (k) { return k.st ? 2 : k.m === 1 ? 1 : 0; }).sort(function (a, b) { return b - a; }).map(function (q) { return KORNJ.replace(/F/g, ['#c6cbd9', '#b9d6ae', '#5f9e55'][q]); }).join('');
    if (N.jata2) return N.jata2.map(function (J, q) { var bud = J.ribe.some(function (j) { return s.b[j].st === 6; }); return RIBA.replace(/F/g, s.jato[q] ? '#4682e6' : bud ? '#b5d2ff' : '#c6cbd9'); }).join(''); // по једна рибица за свако јато
    for (i = 0; i < N.bebe.length; i++) { var st = s.b[i].st; lista.push([st === 2 || st === 5 || (st === 1 && N.nacin === 'krug') ? 2 : st === 1 || st === 3 || st === 6 ? 1 : 0, i]); }
    lista.sort(function (a, b) { return b[0] - a[0] || a[1] - b[1]; });
    return lista.map(function (q) { var c = bojaZiv(N.bebe[q[1]]); return (N.bebe[q[1]].v === 'racic' ? RACIC : RIBA).replace(/F/g, q[0] === 2 ? rgbT(c) : q[0] === 1 ? rgbT([c[0] + (255 - c[0]) * .6, c[1] + (255 - c[1]) * .6, c[2] + (255 - c[2]) * .6]) : '#c6cbd9'); }).join('');
  }

  // ---------- мере платна: слика пуни цео екран, усправан или положен, а видно поље има увек исту површину ----------
  function mere() {
    var w = scena.clientWidth, h = scena.clientHeight; if (w < 10 || h < 10) return;
    var kk = Math.sqrt(w * h / POV); if (Math.min(w, h) / kk < NAJMANJE) kk = Math.min(w, h) / NAJMANJE;
    var dpr = Math.max(.5, Math.min(2, window.devicePixelRatio || 1, Math.sqrt(2000000 / (w * h))) * kval);
    platno.width = Math.max(1, Math.round(w * dpr)); platno.height = Math.max(1, Math.round(h * dpr));
    kam.w = w / kk; kam.h = h / kk; kam.k = platno.width / kam.w; skala = kk;
    if (N) { kamera(true); visinaTrake(); }
  }
  function kamera(odmah) {
    var cx = izmedju(s.vx * .42, -64, 64), cy = izmedju(s.vy * .5, -74, 74);
    if (odmah) { ef.lx = 0; ef.ly = 0; } else { ef.lx += (cx - ef.lx) * .035; ef.ly += (cy - ef.ly) * .035; }
    var tx = s.x + ef.lx - kam.w / 2, ty = s.y - 4 + ef.ly - kam.h / 2;
    tx = N.W > kam.w ? izmedju(tx, 0, N.W - kam.w) : (N.W - kam.w) / 2;
    var vrh = N.def.duga && s.kraj ? -Math.min(78, ef.krajT * 1.1) : N.nacin === 'kit' && (s.mlaz || s.mlazT) ? (kam.h > kam.w ? -100 : -56) : 0; // а у 24. се подигне кад Плавка полети у млаз; // на крају десетог нивоа слика се подигне, да се види дуга
    ty = N.H > kam.h ? izmedju(ty, vrh, N.H - kam.h) : (N.H - kam.h) / 2;
    if (odmah) { kam.x = tx; kam.y = ty; } else { kam.x += (tx - kam.x) * .12; kam.y += (ty - kam.y) * .12; }
  }

  // ---------- цртање ----------
  function crtaj() {
    try {
      g.setTransform(kam.k, 0, 0, kam.k, 0, 0);
      if (N) Crtez.nacrtaj(g, N, s, kam, ef);
    } catch (e) {
      if (greske.length < 20) greske.push(String(e && e.message || e));
      try { for (var i = 0; i < 12; i++) g.restore(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.setLineDash([]); } catch (e2) { }
    }
  }
  function cestica(v, x, y, vx, vy, r, b, z, sv) { if (ef.cestice.length < 90) ef.cestice.push({ v: v, x: x, y: y, vx: vx, vy: vy, r: r, b: b, z: z, z0: z, sv: sv || 0 }); }
  function prasak(x, y, n, boje, v, brz) { for (var i = 0; i < n; i++) { var u = i / n * 6.283 + Math.random(), q = (brz || 1) * (30 + Math.random() * 40); cestica(v || 'zv', x, y, Math.cos(u) * q, Math.sin(u) * q, 2.6 + Math.random() * 2.2, boje[i % boje.length], 26 + Math.random() * 16); } }
  // ko: 'plavka', редни број брата или сестре, или 'dom' (тада је h редни број куће)
  function govor(ko, tekst, sek, h) { h = h || 0; for (var i = ef.govor.length - 1; i >= 0; i--) if (ef.govor[i].ko === ko && ef.govor[i].h === h) ef.govor.splice(i, 1); ef.govor.push({ ko: ko, h: h, tekst: tekst, z: Math.round(sek * 60) }); }
  function poruka(tekst, sek) { por.tekst = tekst; por.z = Math.round(sek * 60); }
  function jednomKad(sta, kad) { return kad && jednom(sta); }
  function jednom(sta) { if (video[sta]) return false; video[sta] = 1; return true; }

  // ---------- један корак игре ----------
  var DUGA = ['#e5364c', '#ff9a2e', '#ffd23e', '#62b64a', '#5b8cc9', '#9a6cff'];
  function musko(v) { return VRSTA[v][1] === 'm'; }
  function imaIskru(b) { for (var i = 0; i < N.iskre.length; i++) if (N.iskre[i].b === b) return true; return false; }
  function trebaIskra(i) { for (var j = 0; j < N.bebe.length; j++) if (s.b[j].st === 0 && N.bebe[j].isk.indexOf(i) >= 0) return true; return false; }
  function imeIskre(i) { var b = N.iskre[i].b; return b === S.SVE ? 'Сунчева' : B_VEL[b]; }
  // куда се води животиња j: „кући, у црвени корал”, „тати коњицу”, „до корњаче”...
  function kuci(j) {
    var H = N.domovi[N.bebe[j].dom]; if (!H) return ''; if (N.nacin === 'ritam') return 'на ' + B_KORAL[H.b].replace(/и$/, 'у') + ' позорницу';
    return H.v === 'koral' ? 'кући, у ' + B_KORAL[H.b] + ' корал' : H.v === 'trava' ? 'тати коњицу' : H.v === 'basta' ? (N.zarasli ? 'на пашњак' : 'у корални врт') : H.v === 'kornjaca' ? 'до корњаче' : H.v === 'meduza' ? 'до велике медузе' : H.v === 'jato' ? 'до јата' : H.v === 'livada' ? 'на ливаду' : 'Старом Киту';
  }
  function gore() { return N.bezNeba ? 'Врати се горе' + (N.pratioci.length ? ', до ' + IME_DO[N.pratioci[N.pratioci.length - 1].ko] : '') + '.' : N.noc ? 'Изрони полако, да никога не пробудиш.' : 'Врати се на површину, мама Сунчица чека причу.'; }
  function porukaBudi(j, d) {
    var B = N.bebe[j], m = musko(B.v), prvi = jednom('budi-' + B.v + (d === 'podje' ? 'p' : '')), boja = (m ? B_M : B_Z)[B.b], k = kuci(j);
    if (N.nacin === 'budi') return prvi ? (m ? 'Пробудио се! Његова боја је стигла до њега.' : 'Пробудила се! Њена боја је стигла до ње.') : (m ? 'Још један је будан!' : 'Још једна је будна!');
    if (B.nacin === 'svetlo') return B.v === 'kitic' ? 'Мали кит се пробудио! Води га Старом Киту.' : prvi ? 'Пробудила се и засветлела! Води је ' + k + '.' : 'Још једна светли! Води је ' + k + '.';
    if (d === 'podje') return (m ? 'Пошао је за тобом. Води га ' : 'Пошла је за тобом. Води је ') + k + '.';
    if (B.b === S.SVE) return prvi ? 'Видела је све боје и опет је шарена! Води је ' + k + '.' : 'Још једна је шарена! Води је ' + k + '.';
    if (B.spor && N.sporV && prvi) return 'Видела је своју боју и опет је ' + boja + '! Спора је, па је води полако ' + k + '.';
    return prvi ? (m ? 'Видео је своју боју и опет је ' + boja + '! Води га ' : 'Видела је своју боју и опет је ' + boja + '! Води је ') + k + '.' : (m ? 'Још један је ' + boja + '! Води га ' : 'Још једна је ' + boja + '! Води је ') + k + '.';
  }
  // шта домаћин куће каже кад му Плавка први пут приђе
  function recDomacina(h) {
    var v = N.domovi[h].v, vise = N.domBr[h] > 1;
    if (N.nacin === 'ritam') return 'Чекамо јато које\nтрепће као ми.';
    if (v === 'koral') return vise ? 'Моји малишани су\nзалутали у дубину!' : 'Мој малишан је\nзалутао у дубину!';
    if (v === 'trava') return vise ? 'Моји мали коњици су\nсе сакрили у дубини.' : 'Мој мали коњиц се\nсакрио у дубини.';
    if (N.zarasli) return 'Моје друштво је горе,\nа пролази су зарасли.';
    if (N.plima) return vise ? 'Моји малишани су\nостали у локвама.' : 'Мој малишан је\nостао у локви.';
    if (v === 'basta') return 'Моје друштво је\nзалутало у пећину!';
    if (v === 'kornjaca') return vise ? 'Моје рибице чистачи\nсу остале доле.' : 'Моја рибица чистач\nје остала доле.';
    if (v === 'meduza') return vise ? 'Моје мале медузе\nсу доле, у мраку.' : 'Моја мала медуза\nје доле, у мраку.';
    if (v === 'livada') return 'Моје рибице спавају\nдоле, испод димњака.';
    if (N.skok) return 'Наше рибе спавају\nу базенима иза гребена.';
    if (v === 'jato') return 'Неке наше рибице\nспавају у мраку.';
    return '';
  }
  var tpD = { x: 0, y: 0 };
  // ---------- поруке и звук другог зарона (js/svet2.js) ----------
  function uLiftu() { for (var i = 0; i < N.leje.length; i++) { var L = N.leje[i]; if (N.mod.radi(N, s, i) && s.x > L.x0 && s.x < L.x1 && s.y > L.vrh && s.y < L.y + 4) return true; } return false; }
  function kapi(x, n, jac, vx) { for (var i = 0; i < n; i++) cestica('tacka', x + (Math.random() - .5) * 16, N.povrsina, (Math.random() - .5) * 90 * jac + (vx || 0) * .25, -(40 + Math.random() * 90) * jac, 1.5 + Math.random() * 1.5, i % 3 ? 'rgba(255,255,255,.95)' : 'rgba(190,232,255,.95)', 24 + Math.random() * 18); }
  function sjajna(j, n) { var q = s.b[j], c = bojaZiv(N.bebe[j]); prasak(q.x, q.y, n, [rgbT(c), '#fff3b0', '#ffffff']); cestica('krug', q.x, q.y, 0, 0, 6, rgbaT(c, .9), 28); }
  function jos(n, jedan, vise) { return n === 1 ? jedan : vise + n + '.'; }
  // враћа true кад је догађај обрађен овде; остале догађаје обрађује главна петља
  function dogDrugi(d, j) {
    var i, n = 0, q;
    // 21. светлуцаво море
    if (N.nacin === 'krug') {
      if (d === 'budi') { Zvuk.t('budi'); sjajna(j, 14); n = N.bebe.length - s.brD; if (n) poruka(jednom('krug') ? 'Видела је светлост са свих страна и пробудила се! Сад плива за тобом.' : 'Будна је! ' + jos(n, 'Спава још једна.', 'Још спава: '), 4); return true; }
      if (d === 'prevelika') { Zvuk.t('treba'); if (jednom('prevelika') || Math.random() < .4) poruka('Превелико. Смањи круг.', 3); return true; }
      if (d === 'pobegla') { Zvuk.t('plasi'); q = s.b[j]; prasak(q.x, q.y, 6, ['rgba(255,255,255,.7)'], 'mehur', 1.1); poruka('Преблизу! Кружи у ширем луку.', 3.5); return true; }
      if (d === 'svi') { Zvuk.t('svi'); prasak(s.x, s.y - 10, 16, DUGA, 'zv', 1.3); poruka('Све рибице су будне и море светли! Врати се на површину.', 6); return true; }
    }
    // 22. језик светлости
    if (N.nacin === 'ritam') {
      if (d === 'blesak') { Zvuk.t('blesak'); return true; }
      if (d === 'takt') { Zvuk.t('takt', N.bebe[j].b); return true; }
      if (d === 'promasaj') { if (s.b[j].st === 0 && s.blB > 5 && por.z <= 0 && jednom('promasaj')) poruka('Гледај прстен око јата: кад га дотакне, залети се. Онда стани и сачекај следећи.', 6); return true; }
      if (d === 'odgovor') { Zvuk.t('odgovor', N.bebe[j].b); if (s.b[j].st === 0 && s.b[j].pog < N.treba && jednom('odgovor')) poruka('Јато ти је одговорило. Још једном исто!', 4); return true; }
      if (d === 'budi') { Zvuk.t('budi'); sjajna(j, 14); poruka(jednom('rit-budi') ? (N.drziT ? 'Јато је кренуло за тобом! Задржи његов ритам док га водиш ' : 'Јато је кренуло за тобом! Води га ') + kuci(j) + '.' : 'Јато иде за тобом. Води га ' + kuci(j) + '.', 5); return true; }
      if (d === 'nastavi') { Zvuk.t('budi'); if (jednom('nastavi')) poruka('Јато опет иде за тобом. Задржи ритам.', 3); return true; }
      if (d === 'ceka-ritam') { Zvuk.t('iskraKraj'); poruka('Јато чека. Трепни му опет његовим ритмом.', 4); return true; }
    }
    // 23. корњачице и месец
    if (N.nacin === 'mesec') {
      if (d === 'mesec') { Zvuk.t('mesec'); if (jednom('mesec')) poruka('Месец је изашао. Корњачице које виде небо иду за њим.', 4.5); return true; }
      if (d === 'oblak') { Zvuk.t('oblak'); if (jednom('oblak')) poruka('Облак! Сад си им ти једина светлост.', 4.5); return true; }
      if (d === 'odluta') { if (s.ko[j].m > 1 && jednom('fenjer')) { Zvuk.t('treba'); poruka(N.lazna[s.ko[j].m - 2].v === 'fenjer' ? 'Фењер их вуче назад. Буди ближе и бржа.' : 'Медуза их мами. Буди ближе и бржа.', 4.5); } else if (s.ko[j].m === -1 && jednom('mrak')) { Zvuk.t('treba'); poruka('Корњачица те више не види. Врати се ближе и јури тамо-амо, да светлиш.', 5); } return true; }
      if (d === 'stigla') { Zvuk.t('dom'); q = s.ko[j]; for (i = 0; i < 4; i++) cestica('srce', q.x + (Math.random() - .5) * 30, q.y - Math.random() * 12, (Math.random() - .5) * 14, -26 - Math.random() * 14, 3 + Math.random() * 1.6, 'rgb(120,180,110)', 50 + Math.random() * 20); n = N.kornj.length - s.brD; if (n) poruka('Стигла је до сплава! ' + jos(n, 'Остала је још једна.', 'Још путује: '), 3.5); return true; }
      if (d === 'svi') { Zvuk.t('svi'); prasak(N.domovi[0].x, N.povrsina + 4, 16, DUGA, 'zv', 1.3); poruka('Све корњачице су на сплаву!', 5); return true; }
    }
    // 24. са Китом
    if (N.nacin === 'kit') {
      if (d === 'pesma') { if (Math.abs(s.kit.x - s.x) < 420 && Math.abs(s.kit.y - s.y) < 420) Zvuk.t('pesma'); return true; }
      if (d === 'budi') { Zvuk.t('budi'); sjajna(j, 12); poruka(jednom('pril') ? 'Прилепуша се пробудила! Води је до Кита.' : 'Још једна је будна. Води је до Кита.', 4); return true; }
      if (d === 'sporo') { poruka('Спава. Буди је само јака светлост: залети се и пројури поред ње.', 4); return true; }
      if (d === 'prilepila') { Zvuk.t('cmok'); sjajna(j, 7); n = N.bebe.length - s.brD; poruka(n ? 'Цмок! Прилепуша путује са Китом. ' + jos(n, 'Спава још једна.', 'Још спава: ') : 'Цмок! Све прилепуше су на Киту.', 4); return true; }
      if (d === 'svi') { Zvuk.t('svi'); if (s.kit.y > N.povrsina + 8 * S.T) poruka('Све прилепуше су на Киту! Сад га поведи горе, по ваздух.', 5); return true; }
      if (d === 'ne-vidi') { if (s.kit.y > N.povrsina + 6 * S.T && (jednom('nevidi') || (s.brD === N.bebe.length && Math.random() < .5))) { Zvuk.t('treba'); poruka('Кит те не види. Врати се да те угледа.', 4); } return true; }
      if (d === 'vidi') return true;
      if (d === 'usko') { Zvuk.t('treba'); poruka(jednom('usko') ? 'Овуда Кит не може. Тражи шири пролаз.' : 'Овде је Киту преуско.', 4); return true; }
      if (d === 'jako') { Zvuk.t('treba'); poruka('Струја је прејака. Склони се тик испред Кита.', 4.5); return true; }
      if (d === 'udah') { Zvuk.t('udah'); prasak(s.kit.x, s.kit.y - 30, 8, ['rgba(255,255,255,.85)', 'rgba(190,232,255,.95)'], 'mehur', 1.3); if (s.kit.vaz === 1) poruka('Кит удише ваздух под сводом. Мехурићи се враћају.', 4); return true; }
      if (d === 'malo-daha') { Zvuk.t('iskraMalo'); poruka('Киту понестаје даха! Пожури' + (N.kupole.length ? ' горе или до ваздуха под сводом.' : ' горе.'), 4); return true; }
      if (d === 'bezdaha') { Zvuk.t('srca'); poruka('Киту је понестало даха, па се вратио тамо где је ваздух.' + (s.brD ? ' Прилепуше су остале на њему.' : ''), 5.5); kamera(true); return true; }
      if (d === 'jos-spava') { n = N.bebe.length - s.brD; poruka('Кит је удахнуо. ' + (n === 1 ? 'Још једна прилепуша спава доле.' : 'Доле још спава прилепуша: ' + n + '.'), 5); return true; }
      if (d === 'mlaz') { Zvuk.t('mlaz'); kapi(s.kit.x, 18, 1.4, 0); poruka('Кит је издахнуо! Уђи у млаз и он ће те подићи.', 3.5); return true; }
    }
    // 13. јата
    if (d === 'ribica') { Zvuk.t('ribica', N.bebe[j].ton); sjajna(j, 8); if (jednom('ribica')) poruka('Будна је! Круг око ње показује колико ће још светлети. Брзо до следеће из истог јата.', 5); }
    else if (d === 'zadrema') { q = N.jata2[N.bebe[j].jato]; for (i = 0; i < q.ribe.length; i++) if (s.b[q.ribe[i]].st === 6) n++; if (Math.abs(s.b[j].x - s.x) < 300 && Math.abs(s.b[j].y - s.y) < 300) Zvuk.t('iskraKraj'); if (!n || jednom('zadrema')) poruka('Опет је задремала. Све рибице једног јата треба да буду будне у исти мах.', 4.5); }
    else if (d === 'jato') { Zvuk.t('jato'); q = N.jata2[j].ribe; for (i = 0; i < q.length; i++) sjajna(q[i], 7); for (i = 0; i < s.jato.length; i++) if (!s.jato[i]) n++; if (n) poruka('Цело јато је будно и плива навише! ' + jos(n, 'Спава још једно јато.', 'Јата која још спавају: '), 4.5); }
    // 14. ројеви
    else if (d === 'bezi') { if (jednom('bezi')) poruka('Рачићи беже од твоје светлости. Буди изнад њих, па их терај наниже.', 5); }
    else if (d === 'rasprsi') { Zvuk.t('plasi'); prasak(s.b[j].x, s.b[j].y, 10, ['rgb(246,142,122)', '#ffffff'], 'tacka', 1.4); poruka(jednom('rasprsi') ? 'Улетела си у рој и распршио се. Сачекај да се рачићи скупе.' : 'Распршили су се. Сачекај да се скупе.', 4); }
    else if (d === 'skupi') Zvuk.t('mehur');
    else if (d === 'skriven') { Zvuk.t('dom'); q = s.b[j]; for (i = 0; i < 4; i++) cestica('srce', q.x + (Math.random() - .5) * 40, q.y - Math.random() * 16, (Math.random() - .5) * 14, -26 - Math.random() * 14, 3 + Math.random() * 1.6, 'rgb(246,142,122)', 50 + Math.random() * 20); n = N.bebe.length - s.brD; if (n) poruka('Рачићи су на сигурном у мраку! ' + jos(n, 'Остао је још један рој.', 'Ројеви који још нису стигли: '), 4.5); }
    // 15. трава и мехурићи
    else if (d === 'leja' || d === 'leja-opet') { q = N.leje[j]; Zvuk.t('mehurici'); prasak((q.x0 + q.x1) / 2, q.y - 14, d === 'leja' ? 9 : 4, ['rgba(255,255,255,.8)', 'rgba(170,240,170,.9)'], 'mehur', 1.2); if (q.veza >= 0 ? jednom('leja-d') : jednom('leja')) poruka(q.veza >= 0 ? 'Мехурићи иду уз димњак! Уђи у њих док трају.' : 'Трава дише! Мехурићи носе навише и буде рибице под таваницом.', 4.5); }
    else if (d === 'leja-kraj') { q = N.leje[j]; if (Math.abs((q.x0 + q.x1) / 2 - s.x) < 260 && Math.abs(q.y - s.y) < 300) Zvuk.t('iskraKraj'); }
    else if (d === 'mehuri') poruka('Спава. Буде је само мехурићи. Пројури изнад траве која је испод ње.', 4.5);
    else if (d === 'ceka-te') { Zvuk.t('budi'); sjajna(j, 9); poruka('Мехурићи су је пробудили. Чека те, дођи по њу.', 4); }
    else if (d === 'vratila') { Zvuk.t('treba'); poruka('Вода ју је вратила на дно. Пробуди траву, па крените заједно у мехуриће.', 5); }
    // 16. скок
    else if (d === 'skok') { video.skok = 1; Zvuk.t('skok'); kapi(s.x, 9, .8, s.vx); if (jednom('skok1')) poruka('Скок! У ваздуху не можеш да скрећеш.', 3); }
    else if (d === 'pljusak') { Zvuk.t('pljusak'); kapi(s.x, 16, 1.15, 0); ef.pljus = { x: s.x, z: 40 }; }
    else if (d === 'riba-skok') { q = s.b[j]; kapi(q.x, 4, .6, 0); }
    else if (d === 'riba-pljus') { q = s.b[j]; Zvuk.t('mehur'); kapi(q.x, 6, .6, 0); }
    else if (d === 'pljusni') poruka('Спава. Буди је само пљусак: искочи из воде и слети близу ње.', 4.5);
    // 17. грбавци
    else if (N.zarasli && d === 'budi') { Zvuk.t('budi'); sjajna(j, 12); poruka(jednom('grb-budi') ? 'Пробудио се и гладан је! Води га до зараслог пролаза.' : 'Будан је и гладан. Води га до корала или на пашњак.', 4.5); }
    else if (N.zarasli && d === 'sporo') poruka('Спава. Залети се и пројури поред њега да га пробудиш.', 4);
    else if (d === 'grize') { Zvuk.t('krc'); if (jednom('grize')) poruka('Гризе корал! Од корала остаје песак. Док једе, можеш да потражиш следећег.', 5); }
    else if (d === 'ceka-druga') { Zvuk.t('treba'); poruka('Овај корал је предебео за једног. Доведи још једног грбавца.', 5); }
    else if (d === 'progrizen') { q = N.zarasli[j]; Zvuk.t('mehurici'); prasak((q.x0 + q.x1) / 2, (q.y0 + q.y1) / 2, 14, ['rgb(238,112,142)', 'rgb(248,158,92)', '#f6e6bc'], 'tacka', 1.6); poruka(q.zalogaj ? 'Појео је корал који ти није сметао. Сад дрема.' : jednom('progrizen') ? 'Пролаз је слободан! Сит грбавац дрема. Кад се круг око њега потроши, пробуди га опет.' : 'Пролаз је слободан!', 5); }
    else if (d === 'ogladneo') { q = s.b[j]; if (Math.abs(q.x - s.x) < 260 && Math.abs(q.y - s.y) < 260) Zvuk.t('mehur'); if (jednom('ogladneo')) poruka('Грбавац је опет гладан. Пројури поред њега да га пробудиш.', 4.5); }
    // 18. остриге
    else if (d === 'ostrige') { q = N.ostrige[j]; Zvuk.t('skoljka'); prasak(q.mx, q.my - 6, 9, ['rgba(255,255,255,.8)', 'rgba(150,220,240,.9)'], 'mehur', 1.2); poruka(jednom('ostrige') ? 'Остриге су се отвориле и цеде воду. Погледај како се бистри!' : 'Остриге цеде воду.', 4); }
    else if (d === 'zatvori') { Zvuk.t('klap'); poruka('Клап! Остриге су се уплашиле и затвориле. Поред њих пролази полако.', 4.5); }
    else if (d === 'razbistrena') { if (s.b[j].st === 0 && jednom('razbistrena')) poruka('Вода око рибице је сада бистра. Пројури поред ње да је пробудиш.', 4.5); }
    else if (d === 'zamucena') { /* види се на слици */ }
    else if (d === 'mutna') poruka('Кроз мутну воду твоја светлост не стиже до ње. Потражи остриге које бистре овај део.', 4.5);
    else if (N.ostrige && d === 'budi') { Zvuk.t('budi'); sjajna(j, 12); n = N.bebe.length - s.brD; if (n) poruka('Будна је! ' + jos(n, 'Спава још једна.', 'Још спава: '), 4); }
    // 19. плима
    else if (d === 'otvoren') { q = N.pragovi[j]; if (Math.abs((q.x0 + q.x1) / 2 - s.x) < 320) Zvuk.t('talas'); if (Math.abs((q.x0 + q.x1) / 2 - s.x) < 220 && jednom('otvoren')) poruka('Вода је покрила камен. Сад можеш преко њега!', 4); }
    else if (d === 'zatvoren') { q = N.pragovi[j]; if (Math.abs((q.x0 + q.x1) / 2 - s.x) < 320) Zvuk.t('talas'); if (s.x > q.x1 && (j === N.pragovi.length - 1 || s.x < N.pragovi[j + 1].x0) && jednom('zatvoren' + (s.t > 1800 ? 2 : ''))) poruka('Камен је изронио и локва је затворена. Сачекај да вода опет порасте.', 5); }
    else if (N.plima && d === 'zaostala') { Zvuk.t('treba'); poruka('Вода се спустила пре него што је прешао. Чека те, врати се по њега са плимом.', 5); }
    // 20. огледала
    else if (d === 'okret') { q = N.ogl[j]; Zvuk.t('klik'); prasak(q.x, q.y, 7, ['#fff3b0', '#ffffff'], 'zv', .8); if (jednom('okret')) poruka('Капица се окренула и зрак је отишао на другу страну! За ново окретање се прво одмакни.', 5); }
    else if (d === 'treba-zrak') poruka('Спава. Буди је само сунчев зрак. Наведи га капицама.', 4.5);
    else if (d === 'zaspala-zrak') { Zvuk.t('iskraKraj'); if (jednom('zaspala-zrak')) poruka('Зрак је отишао и рибица је опет заспала. Сви треба да буду у светлу у исти мах.', 5); }
    else if (N.ogl && d === 'budi') { Zvuk.t('budi'); sjajna(j, 12); n = N.bebe.length - s.brD; if (n) poruka(N.dokSija ? 'У светлу: ' + s.brD + ' од ' + N.bebe.length + '.' : 'Зрак је стигао и пробудио је! ' + jos(n, 'Спава још једна риба.', 'Још спава: '), 4); }
    // заједничко
    else if (d === 'budi') { Zvuk.t('budi'); sjajna(j, 12); poruka(N.skok ? (jednom('budi') ? 'Пљусак ју је пробудио! Сад скаче за тобом. Води је до јата.' : 'Још једна је будна и скаче за тобом!') : jednom('budi') ? 'Мехурићи су је пробудили! Води је на ливаду.' : 'Још једна је будна! Води је на ливаду.', 4.5); }
    else if (d === 'svi' && !N.domovi.length) { Zvuk.t('svi'); prasak(s.x, s.y - 10, 16, DUGA, 'zv', 1.3); poruka(N.jata2 ? 'Сва јата су будна! Море зна да је дан. ' + gore() : N.ostrige ? 'Све рибице су будне у бистрој води! ' + gore() : N.ogl ? (N.dokSija ? 'Свих ' + N.bebe.length + ' је у светлу у исти мах! ' : 'Све рибе у пећини знају да је дан! ') + gore() : 'Сви рачићи су се склонили у мрак пре него што је сунце стигло!', 6); }
    else return false;
    return true;
  }
  function korakDrugi() { // савети који зависе од времена
    if (s.mlaz && s.y < N.povrsina - 6 && por.z > 8) por.z = 8; // Плавка је у млазу: порука је обавила посао и не сме да је заклони
    if (N.kornj && N.greben.length && s.t % 30 === 0 && jednomKad('greben', s.ko.some(function (k) { return !k.st && k.m === 0 && k.x > N.greben[0].x0 - 14 && k.x < N.greben[0].x0 + 4; }))) poruka('Гребен вири из воде и не може преко њега. Кад облак сакрије месец, поведи их доле, кроз пролаз.', 6);
    if (N.kupole && s.t % 10 === 0) N.kupole.forEach(function (q) { if (jednomKad('kupola', Math.abs(q.x - s.x) < 5 * S.T && Math.abs(q.y - s.y) < 5 * S.T && !s.kit.vaz)) poruka('Под сводом има ваздуха. Доведи Кита да удахне.', 4.5); });
    if (N.nacin === 'ritam' && s.t % 60 === 0 && s.t > 900 && !s.brP && por.z <= 0 && s.t % 900 === 0) poruka('Доплови до уснулог јата, стани, па трепћи као оно: залет, пауза, залет.', 5);
    if (N.nacin === 'krug' && s.t % 900 === 0 && !s.brD && por.z <= 0) poruka('Опливај цео круг око рибице, у залету, пре него што се траг угаси.', 5);
    if (ef.pljus && ef.pljus.z > 0) ef.pljus.z--;
    if (N.skok && !video.skok && s.t > 420 && s.t % 600 === 421 && por.z <= 0) poruka('Гребен не може да се прође под водом. Залети се косо навише и искочи из мора.', 5);
    if (N.zarasli && s.t % 9 === 0) for (var j = 0; j < s.b.length; j++) { // гризење: крцка, а низ воду сипи песак
      var b = s.b[j]; if (b.st !== 6 || !b.sit || s.zarN[b.jede] < (N.zarasli[b.jede].debeo ? 2 : 1)) continue; if (Math.abs(b.x - s.x) > 320 || Math.abs(b.y - s.y) > 320) continue;
      cestica('tacka', b.x + b.sm * 12, b.y + 4, (Math.random() - .5) * 26, 40 + Math.random() * 30, 1.2 + Math.random(), Math.random() < .3 ? 'rgb(238,112,142)' : '#f6e6bc', 46); if (s.t % 27 === 0) Zvuk.t('krc');
    }
    if (N.plima && s.t > 200 && s.t % 1500 === 201 && !s.otv[0] && s.x < N.pragovi[0].x0 && por.z <= 0) poruka('Стрелица уз ивицу показује да ли вода расте или опада.', 4.5);
    if (N.skok && s.uv && s.t % 5 === 0) cestica('tacka', s.x - s.vx * .06, s.y, s.vx * .2, 10, 1.4 + Math.random(), 'rgba(255,255,255,.9)', 22);
  }
  function korakIgre(u) {
    var i, d, j, q, B, c, m, poslDom = -1;
    S.korak(N, s, u);
    ef.t += S.DT;
    // нагиб тела: главом у правцу пливања; право надоле рони укосо, да глава не буде наопачке
    var cilj = 0;
    if (s.brz > 20 && !s.kraj) { cilj = Math.atan2(s.vx, -s.vy); if (Math.abs(s.vx) < 14) cilj = s.smer * Math.abs(cilj); if (Math.abs(cilj) > 1.95) cilj = (cilj < 0 ? -1 : 1) * 1.95; cilj *= izmedju(s.brz / 70, 0, 1); }
    ef.ugao += (cilj - ef.ugao) * .13;
    ef.hod += (s.brz > 20 ? s.brz : 16) * S.DT / 40;
    if (s.brz > 70 && s.t % 7 === 0) cestica('mehur', s.x - s.vx * .09 + (Math.random() - .5) * 6, s.y - s.vy * .09 + (Math.random() - .5) * 6, -s.vx * .08, -18, 1.2 + Math.random() * 1.4, 'rgba(255,255,255,.55)', 30 + Math.random() * 20);
    for (i = 0; i < s.dog.length; i++) {
      d = s.dog[i][0]; j = s.dog[i][1];
      if (N.mod && dogDrugi(d, j)) continue;
      if (d === 'dole') { Zvuk.t('dole'); var bj = N.linije[j].b; cestica('krug', s.x, s.y, 0, 0, 10, 'rgba(' + Crtez.BOJA[bj].join(',') + ',.8)', 26);
        if (jednom('dole' + j)) poruka(imaIskru(bj) ? 'Испод ове линије нема ' + B_GEN[bj] + ' боје. Искра овде траје кратко.' : B_VEL[bj] + ' боја остаје горе. Доле је мрачније.', 4.5); }
      else if (d === 'gore') Zvuk.t('gore');
      else if (d === 'u-pecinu') { Zvuk.t('dole'); if (jednom('pecina')) poruka('У пећину сунце не улази, па овде нема боја. Сунчева искра ту кратко траје.', 5); }
      else if (d === 'iz-pecine') Zvuk.t('gore');
      else if (d === 'iskra') { c = N.iskre[j].b === S.SVE ? [255, 206, 60] : Crtez.BOJA[N.iskre[j].b]; Zvuk.t('iskra'); prasak(s.x, s.y - 4, 7, [rgbT(c), '#fff3b0'], 'zv', .8);
        for (m = 0; m < N.pratioci.length; m++) if (N.pratioci[m].b === N.iskre[j].b) { q = s.pr[m]; if (Math.abs(q.x - s.x) + Math.abs(q.y - s.y) < 260) { for (var z = 0; z < 5; z++) cestica('zv', q.x, q.y - 6, (s.x - q.x) * 2.4 + (Math.random() - .5) * 30, (s.y - q.y) * 2.4 + (Math.random() - .5) * 30, 2.4 + Math.random() * 1.6, rgbT(c), 22 + z * 2); if (jednom('iskra2')) govor(m, 'Ево ти нова искра!', 2.6); } } }
      else if (d === 'iskra-malo') { if (trebaIskra(j)) { Zvuk.t('iskraMalo'); poruka(imeIskre(j) + ' искра слаби. Пожури!', 2.2); } }
      else if (d === 'iskra-kraj') { Zvuk.t('iskraKraj'); prasak(s.x, s.y - 4, 6, ['#aab2c8', '#d6dbe8'], 'tacka', .6);
        if (!s.svi && trebaIskra(j)) poruka(N.iskre[j].b === S.SVE ? 'Сунчева искра се угасила. Напуни је у зраку светлости или напољу, на сунцу.' : imeIskre(j) + ' искра се угасила. По нову се врати изнад ' + B_GEN[N.iskre[j].b] + ' линије.', 4.5); }
      else if (d === 'budi' || d === 'podje') { Zvuk.t('budi'); q = s.b[j]; c = bojaZiv(N.bebe[j]); prasak(q.x, q.y, 12, [rgbT(c), '#fff3b0', '#ffffff']); cestica('krug', q.x, q.y, 0, 0, 6, rgbaT(c, .9), 28, 46); poruka(porukaBudi(j, d), 4.5); }
      else if (d === 'plasi') { Zvuk.t('plasi'); prasak(s.x, s.y, 6, ['rgba(255,255,255,.7)'], 'mehur', 1.2); poruka(musko(N.bebe[j].v) ? 'Уплашио се и побегао. Приђи му полако.' : 'Уплашила се и побегла. Приђи јој полако.', 4); }
      else if (d === 'krije') { Zvuk.t('plasi'); q = s.b[j]; prasak(q.x, q.y, 6, ['rgba(255,255,255,.7)'], 'mehur', 1); poruka('Коњиц се сакрио. Сачекај да извири, па му приђи полако.', 4.5); }
      else if (d === 'izviri') Zvuk.t('mehur');
      else if (d === 'treba') { Zvuk.t('treba'); B = N.bebe[j]; poruka('Не препознаје те: треба ' + (musko(B.v) ? 'му ' : 'јој ') + (B.b === S.SVE ? 'сунчева искра. Напуни је у зраку светлости или напољу, на сунцу.' : B_Z[B.b] + ' искра. По искру се врати изнад ' + B_GEN[B.b] + ' линије.'), 4.5); }
      else if (d === 'brzo') { poruka('Полако. Стани поред ' + VRSTA[N.bebe[j].v][2] + (N.nacin === 'budi' ? ', па ће се пробудити.' : ', па ће поћи за тобом.'), 3); }
      else if (d === 'sporo') { poruka(N.bebe[j].v === 'kitic' ? 'Мали кит спава. Буди га само јака светлост: залети се и пројури поред њега.' : 'Спава. Буди је само јака светлост: залети се и пројури поред ње.', 4.5); }
      else if (d === 'rano') { poruka((musko(N.bebe[j].v) ? 'Још спава: његова' : 'Још спава: њена') + ' боја још није стигла довде. Сачекај да линија сиђе.', 4); }
      else if (d === 'zaostala') { Zvuk.t('treba'); poruka(musko(N.bebe[j].v) ? 'Заостао је и чека те. Врати се по њега, полако.' : 'Заостала је и чека те. Врати се по њу, полако.', 4.5); }
      else if (d === 'opet-prati') { Zvuk.t('budi'); poruka('Опет те прати. Пливај полако.', 3); }
      else if (d === 'zaspala') { q = s.b[j]; if (N.def.doba === 'vece' && Math.abs(q.x - s.x) < 230 && Math.abs(q.y - s.y) < 230 && jednom('zaspala')) poruka((musko(N.bebe[j].v) ? 'Његова' : 'Њена') + ' боја је отишла ка површини, па је ' + (musko(N.bebe[j].v) ? 'посивео и заспао. Сад му' : 'посивела и заспала. Сад јој') + ' треба искра.', 5); }
      else if (d === 'obojila') { q = s.b[j]; if (s.b[j].st === 0) cestica('krug', q.x, q.y, 0, 0, 5, rgbaT(bojaZiv(N.bebe[j]), .8), 24); }
      else if (d === 'dom') { Zvuk.t('dom'); poslDom = N.bebe[j].dom; S.domXY(N, s, poslDom, tpD); c = rgbT(bojaZiv(N.bebe[j])); for (q = 0; q < 4; q++) cestica('srce', tpD.x + (Math.random() - .5) * 40, tpD.y - 2 - Math.random() * 16, (Math.random() - .5) * 14, -26 - Math.random() * 14, 3 + Math.random() * 1.6, c, 50 + Math.random() * 20); }
      else if (d === 'svi') { Zvuk.t('svi');
        if (N.nacin === 'budi') { prasak(s.x, s.y - 10, 16, DUGA, 'zv', 1.3); poruka('Сви су будни! ' + gore(), 5); }
        else if (N.nacin === 'uspavaj') { prasak(s.x, s.y - 10, 12, ['#cfd6ff', '#fff'], 'zv', 1); poruka('Сви спавају. ' + gore(), 5); }
        else { if (poslDom < 0) poslDom = 0; S.domXY(N, s, poslDom, tpD); prasak(tpD.x, tpD.y - 6, 16, DUGA, 'zv', 1.3); if (N.cilj !== 'dom') { govor('dom', 'Хвала ти, Плавка!', 4, poslDom); poruka('Сви су збринути! ' + gore(), 5); } } }
      else if (d === 'skoljka') { Zvuk.t('skoljka'); q = N.skoljke[j]; prasak(q.x, q.y - 4, 8, ['rgba(255,255,255,.7)'], 'mehur', .9); poruka('Шкољка се отворила јер си била мирна.', 3.5); }
      else if (d === 'zvezda') { Zvuk.t('zvezda'); q = N.zvezde[j]; prasak(q.x, q.y, 10, ['#ffd23e', '#fff3b0']); }
      else if (d === 'fenjer') { Zvuk.t('skoljka'); q = N.fenjeri[j]; prasak(q.x, q.y - 4, 10, ['#ffe9a0', '#ffffff'], 'zv', 1); if (jednom('fenjer')) poruka('Медуза фењер се упалила јер си стала поред ње. Сад видиш пут.', 4.5); }
      else if (d === 'probudi') { Zvuk.t('plasi'); q = N.spavaci[j]; prasak(q.x, q.y, 8, ['#ffffff', '#cfe6ff'], 'zv', 1); poruka(jednom('probudi') ? 'Твоја светлост је некога пробудила! Јурила си без Мрачкове сенке. Сад мораш поново да га успаваш.' : 'Опет се неко пробудио. Успори и сачекај Мрачка.', 5); }
      else if (d === 'zaspi') { Zvuk.t('dom'); q = N.spavaci[j]; for (m = 0; m < 5; m++) cestica('zv', q.x + (Math.random() - .5) * 16, q.y - 6, (Math.random() - .5) * 14, -20 - Math.random() * 12, 2 + Math.random() * 1.4, '#cfc6ff', 40 + m * 4);
        var bud = 0; for (m = 0; m < s.sp.length; m++) if (s.sp[m].bud) bud++; if (bud) poruka('Спава. Будних је још: ' + bud + '.', 3); }
      else if (d === 'boc') { Zvuk.t('boc'); prasak(s.x, s.y - 6, 8, ['#fff', '#ffcb2e'], 'zv', 1.2); if (jednom('boc')) poruka('Морски јеж боцка. Заобиђи га.', 3.5); }
      else if (d === 'ceka') { if (jednom('ceka' + j)) govor(j, 'Даље не могу.\nЧекам те овде.', 3.4); }
      else if (d === 'zrak') Zvuk.t('iskra');
      else if (d === 'cilj') { Zvuk.t('cilj'); prasak(s.x, s.y - 10, 18, DUGA, 'zv', 1.4); por.z = 0;
        if (kodKita()) govor('dom', 'Добро дошла,\nмала плава искро.\nДуго те чекамо.', 9, 0);
        if (N.def.duga) $('hud').hidden = true; }
      else if (d === 'kraj-srca') Zvuk.t('srca');
    }
    // шкољка: док Плавка мирује поред ње, полако се отвара; савет ако дете кружи око ње
    for (i = 0; i < N.skoljke.length; i++) {
      var otv = s.skOtv >> i & 1 ? 1 : Math.min(.34, s.sk[i] / N.skT * .34);
      ef.sk[i] = (ef.sk[i] === undefined ? otv : ef.sk[i] + (otv - ef.sk[i]) * .12);
      if (!(s.skOtv >> i & 1)) { q = N.skoljke[i]; var bl = (q.x - s.x) * (q.x - s.x) + (q.y - s.y) * (q.y - s.y) < S.R_SK * S.R_SK;
        if (bl && s.brz >= S.V_MIR) { ef.skT = (ef.skT || 0) + 1; if (ef.skT === 70 || (ef.skT > 70 && ef.skT % 420 === 0)) poruka('Шкољка се отвара само кад си мирна. Пусти команде и сачекај.', 4.5); } else if (!bl) ef.skT = 0; }
    }
    // јака струја: без корњаче Плавка не може уз њу
    var uJakoj = false;
    for (i = 0; i < N.struje.length; i++) { q = N.struje[i]; if (q.jaka && s.x > q.x0 && s.x < q.x1 && s.y > q.y0 - 16 && s.y < q.y1 + 16) uJakoj = true; }
    if (N.mod) { // димњак: ко хоће навише, а вода понире
      if (uJakoj && N.leje && u.y < -.35 && s.vy > -20 && !uLiftu()) { ef.strT = (ef.strT || 0) + 1; if (ef.strT === 45 || ef.strT % 480 === 0) poruka('Овде вода понире. Пробуди траву испод димњака, па ће те мехурићи понети навише.', 5); } else ef.strT = 0;
      korakDrugi();
    } else if (uJakoj && !s.zak) { ef.strT = (ef.strT || 0) + 1; if (ef.strT === 40 || ef.strT % 480 === 0) poruka('Струја је прејака. Сачекај корњачу и зарони уз њен оклоп.', 4.5); }
    else { ef.strT = 0; if (uJakoj && s.zak && jednom('zaklon')) poruka('Уз корњачин оклоп струја те не носи. Остани близу ње.', 4); }
    // Китова песма
    if (N.pesma) { if (s.t % N.pesma.per === 1 && s.zona >= N.linije.length - 1 && !s.kraj) Zvuk.t('pesma'); if (s.zona === N.linije.length && jednom('pesma')) poruka('Кит пева. Његова песма на трен покаже пролазе у мраку.', 5.5); }
    if (N.brzo && !N.pesma && s.t === 300 && por.z <= 0 && jednom('sjaj')) poruka('Што брже пливаш, јаче светлиш.', 4);
    if (N.mrackoI >= 0 && !s.senka && s.sj > .6 && !s.kraj && jednom('senka')) poruka('Побегла си Мрачку. Без његове сенке твоја светлост буди оне који спавају.', 5);
    // домаћин куће први пут каже шта је мука (не док је Плавка тачно изнад куће: облачић би је прекрио)
    for (i = 0; i < N.domovi.length; i++) if (!video['dom' + i] && N.domBr[i]) {
      S.domXY(N, s, i, tpD);
      if (Math.abs(tpD.x - s.x) < 150 && Math.abs(tpD.y - s.y) < 120 && (s.y > tpD.y - 26 || Math.abs(tpD.x - s.x) > 84)) { video['dom' + i] = 1; var krenula = false; for (j = 0; j < N.bebe.length; j++) if (N.bebe[j].dom === i && s.b[j].st !== 0) krenula = true; var rec = recDomacina(i); if (!krenula && rec) govor('dom', rec, 4.5, i); }
    }
    for (i = ef.cestice.length - 1; i >= 0; i--) { var ce = ef.cestice[i]; ce.z--; if (ce.z <= 0) { ef.cestice.splice(i, 1); continue; } if (ce.v === 'krug') ce.r += 1.7; else { ce.x += ce.vx * S.DT; ce.y += ce.vy * S.DT; if (ce.v === 'mehur' || ce.v === 'srce') { ce.vx *= .96; } else { ce.vx *= .95; ce.vy *= .95; } } }
    for (i = ef.govor.length - 1; i >= 0; i--) if (--ef.govor[i].z <= 0) ef.govor.splice(i, 1);
    if (por.z > 0) por.z--;
    kamera(false);
    if (s.kraj) { ef.krajT++; if (ef.krajT === krajPosle()) zavrsi(); }
    if (s.mrtav) { ef.mrtavT++; if (ef.mrtavT === 55) tablaSrca(); }
    hud();
  }
  // колико слика после краја стиже завршна табла: дуже кад Кит говори и кад се види дуга
  function kodKita() { return N.cilj === 'dom' && !N.mod; }
  function krajPosle() { return kodKita() ? 290 : N.def.duga ? 270 : 90; }
  function hud() {
    var i, boje = '', zad = s.svi && !s.kraj && !(N.mod && N.mod.kraj) ? (N.bezNeba ? 'Врати се горе.' : N.noc ? 'Сви спавају. Изрони полако.' : 'Врати се на површину.') : '', tekst = por.z > 0 ? por.tekst : zad;
    for (i = 0; i < S.BOJE.length; i++) boje += i < 5 && S.ima(N, s, i, s.x, s.y) < .5 ? '0' : '1'; // плаву Плавка носи са собом
    var stz = ''; for (i = 0; i < s.b.length; i++) stz += s.b[i].st; for (i = 0; i < s.sp.length; i++) stz += s.sp[i].bud ? 'b' : 's';
    if (s.ko) for (i = 0; i < s.ko.length; i++) stz += s.ko[i].st ? 'k' : s.ko[i].m === 1 ? 'p' : 'n';
    var novo = s.srca + '|' + S.brojZvezda(s.zvezde) + '|' + stz + '|' + boje;
    if (novo !== hudStaro) {
      hudStaro = novo;
      var hr = $('h-ribe'), br = N.spavaci.length || N.bebe.length || (N.kornj ? N.kornj.length : 0);
      $('h-srca').innerHTML = srca(s.srca); $('h-zvezde').innerHTML = zvezde(S.brojZvezda(s.zvezde)); hr.innerHTML = ribe(); hr.className = 'h-pil' + (br > 6 ? ' mnogo' : ''); hr.hidden = !br;
      var h = ''; for (i = 0; i < S.BOJE.length; i++) h += '<i style="background:rgb(' + Crtez.BOJA[i].join(',') + ')"' + (boje.charAt(i) === '0' ? ' class="nema"' : '') + '></i>'; $('h-boje').innerHTML = h;
    }
    if (tekst !== por.staro) { por.staro = tekst; var p = $('h-poruka'); p.hidden = !tekst; p.className = 'h-poruka' + (por.z > 0 ? '' : ' zadatak'); p.innerHTML = tekst ? '<span>' + esc(tekst) + '</span>' : ''; visinaTrake(); }
  }

  // докле сеже горња трака (у јединицама света): облачићи у слици се спусте испод ње
  function visinaTrake() { var r = $('hud').getBoundingClientRect(); ef.vrh = r.height > 0 ? (r.bottom + 6) / skala : 40; }

  // ---------- команде ----------
  function ulazSad() {
    var x = (tast.d ? 1 : 0) - (tast.l ? 1 : 0), y = (tast.n ? 1 : 0) - (tast.g ? 1 : 0);
    if (x || y) { var n = Math.sqrt(x * x + y * y); return { x: x / n, y: y / n }; }
    if (dod.tap) { dod.tap = false; return { x: dod.x, y: dod.y, tap: 1 }; } // кратак додир: у 22. нивоу је и он блесак
    if (dod.ima) return { x: dod.x, y: dod.y };
    if (mis.dole && s) { // миш: Плавка плива ка показивачу док је тастер притиснут
      var dx = mis.x - (s.x - kam.x) * skala, dy = mis.y - (s.y - 4 - kam.y) * skala, d = Math.sqrt(dx * dx + dy * dy);
      if (d < 9) return { x: 0, y: 0 }; var j = Math.min(1, d / 64); return { x: dx / d * j, y: dy / d * j };
    }
    return { x: 0, y: 0 };
  }
  function ocistiUlaz() { tast.l = tast.d = tast.g = tast.n = 0; dod.ima = false; dod.tap = false; dod.prst = null; dod.x = dod.y = 0; mis.dole = false; palica.hidden = true; }

  // ---------- петља: следећа слика се тражи у finally, а ceka чува од две петље одједном ----------
  function trazi() { if (!ceka) { ceka = true; requestAnimationFrame(petlja); } }
  function petlja(ts) {
    ceka = false;
    try {
      if (!radi) return;
      var sirovo = (ts - proslo) / 1000, dt = Math.min(0.1, Math.max(0, sirovo)); proslo = ts; visak += dt;
      // ако уређај не стиже ни 25 слика у секунди, смањи број тачака платна (највише двапут)
      if (sirovo > 0.04 && sirovo < 0.25) spore += 2; else if (spore > 0) spore--;
      if (spore > 120 && kval > 0.7) { kval *= 0.8; spore = 0; mere(); }
      var n = 0;
      while (visak >= S.DT && n < 5 && radi) { korakIgre(ulazSad()); visak -= S.DT; n++; }
      if (n === 5) visak = 0;
      crtaj();
    } finally { if (radi) trazi(); }
  }
  function kreni() { radi = true; proslo = performance.now(); visak = 0; spore = 0; trazi(); }
  function stani() { radi = false; ocistiUlaz(); }

  // ---------- табле ----------
  function uklopi() {
    okvir.style.transform = ''; okvir.style.margin = '';
    var cs = getComputedStyle(tabla), W = tabla.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight), H = tabla.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
    var w = okvir.offsetWidth, h = okvir.offsetHeight + 8, kk = Math.max(0.5, Math.min(1, W / w, H / h));
    if (kk < 1) { okvir.style.transform = 'scale(' + kk.toFixed(4) + ')'; okvir.style.margin = (-(h * (1 - kk)) / 2).toFixed(1) + 'px ' + (-(w * (1 - kk)) / 2).toFixed(1) + 'px'; }
  }
  function pokazi(ime, html) {
    stanje = ime; koren.dataset.stanje = ime; okvir.innerHTML = html; tabla.hidden = false; tabla.scrollTop = 0;
    var uIgri = ime !== 'pocetak' && ime !== 'album'; $('hud').hidden = !uIgri || ime === 'uvod'; palica.hidden = true;
    slicice(); uklopi();
    // Главно дугме добија фокус да тастатура ради. На таблама које искоче усред игре тек после мало времена:
    // дете које баш тад притиска тастере иначе би таблу прескочило а да је и не види.
    var b = okvir.querySelector('.glavno'); clearTimeout(cekaFokus);
    function fokus() {
      if (stanje !== ime || !b || !b.isConnected) return;
      // У оквиру туђе стране прегледач не да фокус пре првог додира, па га тада и не тражимо.
      try { if (window.top !== window.self && navigator.userActivation && !navigator.userActivation.hasBeenActive) return; } catch (e) { return; }
      try { b.focus({ preventScroll: true }); } catch (e) { }
    }
    if (b && !document.body.classList.contains('dodir')) { if (ime === 'kraj' || ime === 'srca') { try { if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); } catch (e) { } cekaFokus = setTimeout(fokus, 700); } else fokus(); }
  }
  function dugmeDeo(a, deo) { return '<button class="dugme malo deo" type="button" data-a="' + a + '">' + (deo ? 'Први зарон' : 'Други зарон') + '</button>'; }
  function dugmeZvuk(kratko) { return '<button class="dugme malo" type="button" data-a="zvuk" aria-pressed="' + zapis.zvuk + '">Звук: ' + (kratko ? (zapis.zvuk ? 'да' : 'не') : zapis.zvuk ? 'укључен' : 'искључен') + '</button>'; }
  function kakoSeIgra() { return document.body.classList.contains('dodir') ? 'Додирни екран и вуци прст: Плавка плива куда повучеш. Кад пустиш, она стане.' : 'Стрелице или W, A, S, D за пливање. Може и мишем: држи тастер, а Плавка плива ка показивачу.'; }
  function tablaPocetak() {
    N = null; s = null; radi = false;
    var od = zapis.deo ? PRVI : 0, dok = zapis.deo ? NV.length : Math.min(PRVI, NV.length), prvi = od, h, pi;
    for (pi = od; pi < dok; pi++) if (!zapis.presao[zapis.tez][pi]) { prvi = pi; break; } // фокус иде на први ниво који још није пређен
    h = '<a class="t-nazad" href="../telograd/igre/"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg><span>Игре</span></a><h1>Плавка рони</h1><p class="t-pod">' + (zapis.deo ? 'други зарон, нова места и нове вештине' : 'први зарон, од плићака до Старог Кита') + '</p>';
    h += '<div class="t-red vrh"><div class="t-tez" role="group" aria-label="Тежина">' + S.TEZINE.map(function (t) { return '<button type="button" data-a="tez:' + t + '" aria-pressed="' + (zapis.tez === t) + '">' + IME_T[t] + '</button>'; }).join('') + '</div>';
    if (NV.length > PRVI) h += dugmeDeo('deo', zapis.deo);
    h += '<button class="dugme malo" type="button" data-a="album">Албум ' + zapis.album.length + '/' + NV.length + '</button>' + dugmeZvuk(true) + '</div>';
    h += '<div class="nivoi">' + NV.slice(od, dok).map(function (n, k) { var i = od + k; return '<button class="nivo' + (i === prvi ? ' glavno' : '') + (zapis.presao[zapis.tez][i] ? ' presao' : '') + '" type="button" data-a="nivo:' + i + '" aria-label="' + (i + 1) + '. ' + esc(n.ime) + ', ' + zapis.zv[zapis.tez][i] + ' од 3 звездице"><span class="br">' + (i + 1) + '</span><b>' + esc(n.ime) + '</b><span class="zv">' + zvezde(zapis.zv[zapis.tez][i]) + '</span></button>'; }).join('') + '</div>';
    h += '<p class="t-kako">' + kakoSeIgra() + '</p>';
    pokazi('pocetak', h);
  }
  function otvori(i) {
    ni = i; zapis.deo = i >= PRVI ? 1 : 0; N = S.napravi(NV[i], zapis.tez); s = S.pocetno(N); Crtez.pripremi(N);
    ef.t = 0; ef.hod = 0; ef.ugao = 0; ef.cestice = []; ef.govor = []; ef.krajT = 0; ef.mrtavT = 0; ef.sk = []; ef.skT = 0; ef.strT = 0; ef.pljus = null; ef.pr = N.pratioci.map(function () { return { u: 0 }; });
    hudStaro = ''; por.tekst = ''; por.z = 0; por.staro = null; video = {};
    mere(); kamera(true); crtaj();
    var n = NV[i], h = '<h2>' + (i + 1) + '. ' + esc(n.ime) + '</h2><p class="t-pod">' + IME_T[zapis.tez].toLowerCase() + '</p>';
    h += '<div class="t-uz"><div class="t-druzina' + (N.pratioci.length > 2 ? ' mnogo' : '') + '"><figure><canvas data-lik="plavka" width="148" height="148"></canvas>Плавка</figure>' + N.pratioci.map(function (p) { return '<figure><canvas data-lik="' + p.ko + '" width="148" height="148"></canvas>' + IME_LIKA[p.ko] + '</figure>'; }).join('') + '</div>';
    h += '<div class="t-tata"><b>Тата Светослав каже:</b><p>' + esc(n.uvod[zapis.tez][0]) + '</p><p>' + esc(n.uvod[zapis.tez][1]) + '</p></div></div>';
    h += '<div class="t-red"><button class="dugme glavno" type="button" data-a="kreni">Зарони</button><button class="dugme malo" type="button" data-a="nivoi">Нивои</button></div>';
    pokazi('uvod', h);
  }
  function pocni() {
    tabla.hidden = true; stanje = 'igra'; koren.dataset.stanje = 'igra'; $('hud').hidden = false; hud();
    if (N.mrackoI >= 0 && jednom('mracko')) govor(N.mrackoI, 'Сад је моје време.', 4.5);
    if (jednom('kako')) poruka(document.body.classList.contains('dodir') ? 'Додирни екран и вуци: Плавка плива куда повучеш.' : 'Стрелице или миш: Плавка плива куда покажеш.', 5);
    kreni();
  }
  function pauza() {
    if (stanje !== 'igra') return; stani(); tablaPauza();
  }
  function tablaPauza() {
    pokazi('pauza', '<h2>' + (ni + 1) + '. ' + esc(NV[ni].ime) + '</h2><p class="t-pod">пауза, ' + IME_T[zapis.tez].toLowerCase() + '</p><div class="t-red"><button class="dugme glavno" type="button" data-a="nastavi">Настави</button><button class="dugme" type="button" data-a="ponovo">Поново</button><button class="dugme" type="button" data-a="nivoi">Нивои</button></div><div class="t-red">' + dugmeZvuk() + '</div><p class="t-kako">' + kakoSeIgra() + '</p>');
  }
  function nastavi() { if (stanje !== 'pauza') return; tabla.hidden = true; stanje = 'igra'; koren.dataset.stanje = 'igra'; $('hud').hidden = false; hud(); kreni(); }
  function tablaSrca() {
    stani();
    pokazi('srca', '<h2>Срца су потрошена</h2><p class="t-pod">Зарон креће испочетка. Јежеви се не мичу, па их сад знаш.</p><div class="t-red"><button class="dugme glavno" type="button" data-a="ponovo">Поново</button><button class="dugme" type="button" data-a="nivoi">Нивои</button></div>');
  }
  function zavrsi() {
    stani();
    var br = S.brojZvezda(s.zvezde), n = NV[ni], t = zapis.tez, novPrijatelj = zapis.album.indexOf(n.prijatelj) < 0;
    zapis.zv[t][ni] = Math.max(zapis.zv[t][ni], br); zapis.presao[t][ni] = 1; if (novPrijatelj) zapis.album.push(n.prijatelj); sacuvaj();
    var h = '<h2>Браво!</h2>' + (ni + 1 === NV.length ? '<p class="t-pod">То је за сада последњи ниво.</p>' : ni + 1 === PRVI ? '<p class="t-pod">Цео дан у мору је иза тебе. Следи други зарон.</p>' : '') + '<div class="t-zv" aria-label="' + br + ' од 3 звездице">' + zvezde(br) + '</div>';
    h += '<div class="t-uz"><div class="t-prij"><canvas data-prij="' + n.prijatelj + '" width="184" height="160"></canvas><p><b>' + esc(Nivoi.prijatelji[n.prijatelj]) + '</b><br>' + (novPrijatelj ? 'Нов пријатељ у албуму.' : 'Већ је у албуму.') + '</p></div>';
    h += '<div class="t-tata"><b>Прича за маму Сунчицу:</b><p>' + esc(n.prica) + '</p></div></div>';
    h += '<div class="t-red">' + (ni + 1 < NV.length ? '<button class="dugme glavno" type="button" data-a="sledeci">Следећи ниво</button>' : '') + '<button class="dugme' + (ni + 1 < NV.length ? '' : ' glavno') + '" type="button" data-a="nivoi">Нивои</button><button class="dugme" type="button" data-a="ponovo">Поново</button></div>';
    if (br < 3) h += '<p class="t-kako">' + (N.skok ? 'Звездице се крију у шкољки и у ваздуху, изнад гребена.' : N.zarasli ? 'Звездице се крију у нишама иза зараслих пролаза.' : N.ostrige ? 'Звездице се крију у шкољки и у мутним угловима залива.' : N.plima ? 'Звездице се крију у шкољки, на дну мора и при самом врху плиме.' : N.ogl ? 'Неке звездице се виде само кад на њих падне зрак.' : 'Звездице се крију у шкољки, у бочним пролазима и у мраку на дну.') + '</p>';
    pokazi('kraj', h);
  }
  var albumDeo = 0;
  function tablaAlbum() {
    var h = '<h2>Албум пријатеља</h2><div class="album">' + NV.slice(albumDeo ? PRVI : 0, albumDeo ? NV.length : PRVI).map(function (n) { var ima = zapis.album.indexOf(n.prijatelj) >= 0; return '<figure class="' + (ima ? '' : 'nema') + '"><canvas data-prij="' + n.prijatelj + '"' + (ima ? '' : ' data-nema="1"') + ' width="184" height="160"></canvas>' + (ima ? esc(Nivoi.prijatelji[n.prijatelj]) : 'Још чека') + '</figure>'; }).join('') + '</div>';
    h += '<div class="t-red"><button class="dugme glavno" type="button" data-a="nivoi">Нивои</button>' + (NV.length > PRVI ? dugmeDeo('album-deo', albumDeo) : '') + '</div>';
    pokazi('album', h);
  }
  function slicice() {
    Array.prototype.forEach.call(document.querySelectorAll('canvas[data-lik]'), function (c) {
      var q = c.getContext('2d'), kk = c.width / 46; q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, c.width, c.height); q.setTransform(kk, 0, 0, kk, 0, 0);
      try { Crtez.lik(q, c.dataset.lik, 23, 44, { smer: 1, poza: 'mase', hod: .3 }); } catch (e) { }
    });
    Array.prototype.forEach.call(document.querySelectorAll('canvas[data-prij]'), function (c) {
      var q = c.getContext('2d'), kk = c.width / 92; q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, c.width, c.height); q.setTransform(kk, 0, 0, kk, 0, 0);
      try {
        if (c.dataset.nema) { q.fillStyle = '#7f8aa6'; q.font = '800 44px "Shantell Sans",sans-serif'; q.textAlign = 'center'; q.fillText('?', 46, 56); }
        else Crtez.prijatelj(q, c.dataset.prij, 46, 42, 0.4);
      } catch (e) { }
    });
  }
  Crtez.kadStigne = function () { slicice(); if (!radi) crtaj(); };

  okvir.addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('[data-a]') : null; if (!b) return;
    var a = b.dataset.a; Zvuk.t('klik');
    if (a.indexOf('tez:') === 0) { zapis.tez = a.slice(4); sacuvaj(); tablaPocetak(); }
    else if (a.indexOf('nivo:') === 0) otvori(+a.slice(5));
    else if (a === 'deo') { zapis.deo = zapis.deo ? 0 : 1; sacuvaj(); tablaPocetak(); }
    else if (a === 'album') { albumDeo = zapis.deo; tablaAlbum(); }
    else if (a === 'album-deo') { albumDeo = albumDeo ? 0 : 1; tablaAlbum(); }
    else if (a === 'zvuk') { zapis.zvuk = !zapis.zvuk; Zvuk.ukljuci(zapis.zvuk); sacuvaj(); if (stanje === 'pocetak') tablaPocetak(); else { b.setAttribute('aria-pressed', zapis.zvuk); b.textContent = 'Звук: ' + (zapis.zvuk ? 'укључен' : 'искључен'); } }
    else if (a === 'kreni') pocni();
    else if (a === 'nastavi') nastavi();
    else if (a === 'ponovo') { otvori(ni); pocni(); }
    else if (a === 'sledeci') otvori(Math.min(NV.length - 1, ni + 1));
    else if (a === 'nivoi') tablaPocetak();
  });
  $('h-pauza').addEventListener('click', pauza);

  var SIFRE = { ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'd', KeyD: 'd', ArrowUp: 'g', KeyW: 'g', ArrowDown: 'n', KeyS: 'n' };
  window.addEventListener('keydown', function (e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    var c = e.code;
    if (c === 'Escape' || c === 'KeyP') { if (stanje === 'igra') pauza(); else if (stanje === 'pauza') nastavi(); e.preventDefault(); return; }
    if (stanje !== 'igra') return;
    if (SIFRE[c]) { tast[SIFRE[c]] = 1; e.preventDefault(); }
    else if (c === 'Space') e.preventDefault();
  });
  window.addEventListener('keyup', function (e) { if (SIFRE[e.code]) tast[SIFRE[e.code]] = 0; });
  window.addEventListener('blur', ocistiUlaz);
  function dodir() { if (!document.body.classList.contains('dodir')) { document.body.classList.add('dodir'); if (!tabla.hidden) uklopi(); } }
  window.addEventListener('pointerdown', function (e) { if (e.pointerType === 'touch') dodir(); }, true);
  try { if (window.matchMedia && matchMedia('(pointer:coarse)').matches) document.body.classList.add('dodir'); } catch (e) { }

  // Палица: настаје под прстом, било где на екрану. Ако прст оде даље од њеног руба, палица пође за њим.
  var RP = 46, MRTVO = .14;
  function palicaCrtaj() { palica.style.transform = 'translate(' + dod.x0.toFixed(1) + 'px,' + dod.y0.toFixed(1) + 'px)'; palicaVrh.style.transform = 'translate(' + (dod.x * RP).toFixed(1) + 'px,' + (dod.y * RP).toFixed(1) + 'px)'; }
  function palicaPomeri(e) {
    var dx = e.clientX - dod.x0, dy = e.clientY - dod.y0, d = Math.sqrt(dx * dx + dy * dy);
    if (d > RP) { dod.x0 += dx / d * (d - RP); dod.y0 += dy / d * (d - RP); dx = e.clientX - dod.x0; dy = e.clientY - dod.y0; d = RP; }
    var j = d / RP; if (j < MRTVO) { dod.x = dod.y = 0; } else { j = (j - MRTVO) / (1 - MRTVO); dod.x = dx / d * j; dod.y = dy / d * j; }
    palicaCrtaj();
  }
  scena.addEventListener('pointerdown', function (e) {
    if (stanje !== 'igra') return;
    if (e.pointerType === 'mouse') { if (e.button !== 0) return; mis.dole = true; mis.x = e.clientX; mis.y = e.clientY; }
    else { if (dod.prst !== null) return; dod.prst = e.pointerId; dod.ima = true; dod.tap = true; dod.x0 = e.clientX; dod.y0 = e.clientY; dod.x = dod.y = 0; palica.hidden = false; palicaCrtaj(); }
    try { scena.setPointerCapture(e.pointerId); } catch (x) { }
    e.preventDefault();
  });
  scena.addEventListener('pointermove', function (e) {
    if (e.pointerType === 'mouse') { mis.x = e.clientX; mis.y = e.clientY; }
    else if (e.pointerId === dod.prst) palicaPomeri(e);
  });
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (n) {
    scena.addEventListener(n, function (e) {
      if (e.pointerType === 'mouse') { mis.dole = false; return; }
      if (e.pointerId !== dod.prst) return;
      dod.prst = null; dod.ima = false; dod.x = dod.y = 0; palica.hidden = true;
    });
  });
  ['contextmenu', 'selectstart', 'dragstart'].forEach(function (n) { koren.addEventListener(n, function (e) { e.preventDefault(); }); });
  document.addEventListener('visibilitychange', function () { if (document.hidden && stanje === 'igra') pauza(); });
  var cekaMere = 0;
  function promena() { clearTimeout(cekaMere); cekaMere = setTimeout(function () { mere(); if (!tabla.hidden) uklopi(); if (!radi) crtaj(); }, 60); }
  window.addEventListener('resize', promena); window.addEventListener('orientationchange', promena);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { if (!tabla.hidden) uklopi(); });

  // ---------- за провере (alat/): бот игра кроз праву слику ----------
  if (/^(localhost|127\.0\.0\.1)$/.test(location.hostname)) window.__proba = {
    stanje: function () { return { stanje: stanje, radi: radi, ceka: ceka, greske: greske.slice(), s: s ? JSON.parse(JSON.stringify(s)) : null, t: ef.t, kam: { x: kam.x, y: kam.y, w: kam.w, h: kam.h, k: kam.k }, skala: skala, nivo: ni, tez: zapis.tez, poruka: por.z > 0 ? por.tekst : '' }; },
    otvori: function (i, tez, bezTable) { zapis.tez = tez; otvori(i); if (bezTable) { tabla.hidden = true; stanje = 'igra'; koren.dataset.stanje = 'igra'; $('hud').hidden = false; hud(); } },
    // ulazi: низ [x, y, број слика], x и y у осминама (-8 до 8). Свака слика се и нацрта.
    pusti: function (ulazi, crt) {
      var n = 0;
      for (var i = 0; i < ulazi.length; i++) for (var j = 0; j < ulazi[i][2]; j++) { korakIgre({ x: ulazi[i][0] / 8, y: ulazi[i][1] / 8 }); if (crt !== false) crtaj(); n++; }
      return { slika: n, kraj: s.kraj, mrtav: s.mrtav, srca: s.srca, zvezde: S.brojZvezda(s.zvezde), kod: s.brD, x: s.x, y: s.y, greske: greske.slice(), stanje: stanje };
    },
    sirovo: function () { return s; },
    postavi: function (x, y) { s.x = x; s.y = y; s.vx = s.vy = 0; s.trag.length = 0; kamera(true); },
    tabla: function (ime) { if (ime === 'kraj') zavrsi(); else if (ime === 'srca') tablaSrca(); else if (ime === 'pauza') pauza(); else if (ime === 'album' || ime === 'album2') { albumDeo = ime === 'album2' ? 1 : 0; tablaAlbum(); } else { if (ime === 'pocetak' || ime === 'pocetak2') zapis.deo = ime === 'pocetak2' ? 1 : 0; tablaPocetak(); } },
    // цео ниво на једној слици, за преглед распореда (bezMraka: да се види и дно)
    ceo: function (k, bezMraka) { platno.width = Math.round(N.W * k); platno.height = Math.round(N.H * k); kam.x = 0; kam.y = 0; kam.w = N.W; kam.h = N.H; kam.k = k; ef.bezMraka = !!bezMraka; crtaj(); ef.bezMraka = false; return platno.toDataURL('image/png'); },
    uklopi: uklopi, crtaj: crtaj, kreni: pocni, zapis: function () { return zapis; }, ef: function () { return ef; }, nivo: function () { return N; }, krajPosle: function () { return N ? krajPosle() : 90; }
  };

  mere(); tablaPocetak();

})();

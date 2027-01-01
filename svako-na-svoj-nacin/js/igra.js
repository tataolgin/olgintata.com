// „Свако на свој начин”: ток игре, табле, команде и петља. Правила су у svet.js, слика у crtez.js.
(function () {
  'use strict';
  var S = Svet, NV = Nivoi.lista, KLJUC = 'svako-na-svoj-nacin';
  var IME_T = { L: 'Лако', S: 'Средње', T: 'Тешко' };
  function $(id) { return document.getElementById(id); }
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function izmedju(v, a, b) { return v < a ? a : v > b ? b : v; }

  // ---------- памћење (само у овом прегледачу, без података о детету) ----------
  function ucitaj() {
    var z = { zvuk: true, tez: 'L', zv: {}, presao: {}, album: [] };
    S.TEZINE.forEach(function (t) { z.zv[t] = NV.map(function () { return 0; }); z.presao[t] = NV.map(function () { return 0; }); });
    try {
      var x = JSON.parse(localStorage.getItem(KLJUC) || 'null');
      if (x && typeof x === 'object' && !Array.isArray(x)) {
        if (typeof x.zvuk === 'boolean') z.zvuk = x.zvuk;
        if (S.TEZINE.indexOf(x.tez) >= 0) z.tez = x.tez;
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
  var platno = $('platno'), g = platno.getContext('2d'), okvir = $('t-okvir'), tabla = $('tabla'), koren = $('igra');
  var N = null, s = null, ni = 0, k = 1, kam = { x: 0, y: 0, w: 360, h: 300 };
  var ef = { t: 0, hod: 0, cestice: [], pratilac: null, krajT: 0, mrtavT: 0 };
  var radi = false, ceka = false, proslo = 0, visak = 0, stanje = 'pocetak', greske = [];
  var ulaz = { l: 0, d: 0, s: 0, z: 0 }, tast = { l: 0, d: 0, s: 0 }, dod = { l: 0, d: 0, s: 0 };
  var skokL = 0; // кратак притисак на скок који се и пусти између две слике не сме да се изгуби
  var hudStaro = '';
  var BOJA = { ruzica: '#ff8f9c', zlatko: '#ffe27a', travka: '#8fdc6e', ljubica: '#c2a3ff', belka: '#ffffff', zarko: '#ffb060' };

  var SRCE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21C4 15 2 11 2 7.6 2 4.8 4.2 3 6.6 3 8.6 3 10.6 4.2 12 6.4 13.4 4.2 15.4 3 17.4 3 19.8 3 22 4.8 22 7.6 22 11 20 15 12 21Z" fill="F" stroke="#4b2e2b" stroke-width="2" stroke-linejoin="round"/></svg>';
  var ZVEZDA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.5 14.8 9.2 22.5 12 14.8 14.8 12 22.5 9.2 14.8 1.5 12 9.2 9.2Z" fill="F" stroke="#4b2e2b" stroke-width="2" stroke-linejoin="round"/></svg>';
  function srca(n) { var h = ''; for (var i = 0; i < 3; i++) h += SRCE.replace('F', i < n ? '#e5364c' : '#fffdf6'); return h; }
  function zvezde(n) { var h = ''; for (var i = 0; i < 3; i++) h += ZVEZDA.replace('F', i < n ? '#ffcc33' : '#fffdf6'); return h; }

  // ---------- мере платна ----------
  function mere() {
    var o = $('scena'), w = o.clientWidth, h = o.clientHeight; if (w < 10 || h < 10) return;
    // Ниво је широк 360 јединица и цео стаје по ширини. Усправан екран види више висине; на положеном су лево и десно стене.
    var a = w / h, VH = izmedju(360 / a, 250, 560), VW = Math.max(360, VH * a), kk = Math.min(w / VW, h / VH);
    var cw = Math.max(1, Math.floor(VW * kk)), ch = Math.max(1, Math.floor(VH * kk)), dpr = Math.min(2, window.devicePixelRatio || 1);
    platno.style.width = cw + 'px'; platno.style.height = ch + 'px';
    platno.width = Math.round(cw * dpr); platno.height = Math.round(ch * dpr);
    k = platno.width / VW; kam.w = VW; kam.h = VH; ef.cssK = cw / VW;
    if (N) kamera(true);
  }
  function kamera(odmah) {
    var ty = N.H <= kam.h ? N.H - kam.h : izmedju(s.y - kam.h * (N.baloni.length || N.gusti.length ? 0.74 : 0.62), 0, N.H - kam.h);
    kam.x = (N.W - kam.w) / 2;
    if (odmah) kam.y = ty; else kam.y += (ty - kam.y) * 0.1;
  }

  // ---------- цртање ----------
  function crtaj() {
    try {
      g.setTransform(k, 0, 0, k, 0, 0);
      if (N) Crtez.nacrtaj(g, N, s, kam, ef);
    } catch (e) {
      if (greske.length < 20) greske.push(String(e && e.message || e));
      try { for (var i = 0; i < 12; i++) g.restore(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.setLineDash([]); } catch (e2) { }
    }
  }
  function cestica(v, x, y, vx, vy, r, b, z) { if (ef.cestice.length < 80) ef.cestice.push({ v: v, x: x, y: y, vx: vx, vy: vy, r: r, b: b, z: z, z0: z }); }
  function prasak(x, y, n, boje, v) { for (var i = 0; i < n; i++) { var u = i / n * 6.283 + Math.random(); cestica(v || 'zv', x, y, Math.cos(u) * (40 + Math.random() * 50), Math.sin(u) * (40 + Math.random() * 50) - 30, 3 + Math.random() * 2.5, boje[i % boje.length], 26 + Math.random() * 14); } }

  // ---------- један корак игре ----------
  function korakIgre(u) {
    var px = s.x, py = s.y, i;
    S.korak(N, s, u);
    ef.t += S.DT;
    if (s.y < ef.vrh - 12) { ef.vrh = s.y; ef.zast = 0; } else ef.zast += S.DT; // колико дуго дете није стигло ништа више
    if (s.tlo && Math.abs(s.vx) > 12) ef.hod += Math.abs(s.vx) * S.DT / 26;
    for (i = 0; i < s.dog.length; i++) {
      var d = s.dog[i];
      if (d === 'skok') { Zvuk.t('skok'); cestica('tacka', px - 4, py, -20, -10, 2.4, 'rgba(255,255,255,.7)', 14); cestica('tacka', px + 4, py, 20, -10, 2.4, 'rgba(255,255,255,.7)', 14); }
      else if (d === 'zvezda') { Zvuk.t('zvezda'); prasak(s.x, s.y - 20, 8, ['#ffd23e', '#fff3b0']); }
      else if (d === 'mace') { Zvuk.t('mace'); ef.nasao = 1; for (var j = 0; j < N.zvezde.length; j++) if (N.zvezde[j].kad === 1 && (s.zvezde >> j & 1) && !ef.nadjeni[j]) { ef.nadjeni[j] = 1; prasak(N.zvezde[j].x, N.zvezde[j].y - 6, 7, ['#ff6b8a', '#ffd23e'], 'srce'); } }
      else if (d === 'stepenik') { Zvuk.t('stepenik'); ef.probudio = 1; }
      else if (d === 'utonuo') Zvuk.t('utonuo');
      else if (d === 'siri') Zvuk.t('siri');
      else if (d === 'stala') Zvuk.t('stala');
      else if (d === 'zamena') { Zvuk.t(s.lik); ef.menjao = 1; cestica('krug', s.x, s.y - 18, 0, 0, 8, BOJA[s.lik] || '#ffe27a', 22); }
      else if (d === 'raste') { Zvuk.t('raste'); ef.ucinio = 1; }
      else if (d === 'sara') { Zvuk.t('sara'); ef.ucinio = 1; }
      else if (d === 'duga') { Zvuk.t('duga'); ef.ucinio = 1; }
      else if (d === 'lozi') { Zvuk.t('vatra'); ef.ucinio = 1; prasak(s.x, s.y - 10, 6, ['#ff9a2e', '#ffd84a', '#a06a3c']); } // 51: грана у ватру
      else if (d === 'dogorela') { Zvuk.t('posadi'); ef.ucinio = 1; prasak(s.x, s.y - 6, 7, ['#8fdc6e', '#fff', '#4fae3c']); } // 51: грана се вратила на дрво
      else if (d === 'prelaz') { ef.ucinio = 1; cestica('krug', s.dx, s.dy - 18, 0, 0, 8, '#ffffff', 18); } // 53, 54: сад се игра другим дететом
      else if (d === 'okup') { Zvuk.t('sveboje'); ef.okupT = 40; prasak(s.dx, s.dy - 18, 12, ['#ffd84a', '#ff9a2e', '#fff']); } // 54: Златко је дошао до ватре
      else if (d === 'vatra') { Zvuk.t('vatra'); ef.ucinio = 1; prasak(s.x, s.y - 8, 7, ['#ff9a2e', '#ffd84a']); }
      else if (d === 'uvenuo') Zvuk.t('utonuo');
      else if (d === 'ne-moze') Zvuk.t('utonuo');
      else if (d === 'zari' && N.tanak.length) { Zvuk.t('pljus'); ef.voda = 1; prasak(px, py - 6, 10, ['#cdeeff', '#4a9fd8', '#fff'], 'tacka'); }
      else if (d === 'puca') Zvuk.t('puca');
      else if (d === 'puca2') { Zvuk.t('puca2'); for (var lc = 0; lc < 6; lc++) cestica('tacka', s.x - 12 + lc * 5, s.y + 6, -20 + lc * 8, 10, 1.8, '#d9f3ff', 18); }
      else if (d === 'pukao') { Zvuk.t('pukao'); ef.ucinio = 1; }
      else if (d === 'uhvatio') Zvuk.t('uhvatio');
      else if (d === 'krenulo') Zvuk.t('krenulo');
      else if (d === 'stalo') { Zvuk.t('stalo'); if (ef.menjao) ef.stao = 1; }
      else if (d === 'vrata') { Zvuk.t('vrata'); ef.vrata = 14; ef.vrataT = 200; }
      else if (d === 'odskok') { Zvuk.t('odskok'); Zvuk.t('boja', s.bo); ef.ucinio = 1; ef.c7.sinula = 14; for (var jk = 0; jk < N.povrsi.length; jk++) { var J = N.povrsi[jk]; if (J.ja && s.x > J.x0 - 8 && s.x < J.x1 + 8 && Math.abs(J.y - py) < 30) ef.c7.jast[jk] = 16; } for (var jc = 0; jc < 6; jc++) cestica('tacka', s.x - 10 + jc * 4, py, -40 + jc * 16, -40 - Math.random() * 30, 2.4, '#fff', 20); }
      else if (d === 'utihnula') Zvuk.t('utihnula');
      else if (d === 'sunce' || d === 'otvoren' || d === 'zatvoren' || d === 'skokpas' || d === 'popeo') Zvuk.t(d);
      else if (d === 'usi') { Zvuk.t('usi'); ef.c8.usi = 1; }
      else if (d === 'sela') { Zvuk.t('sela'); if (ef.c8.usi) ef.c8.sela = 1; }
      else if (d === 'zalepio') { Zvuk.t('zalepio'); ef.c8.penjao = 1; for (var zc = 0; zc < 5; zc++) cestica('tacka', s.x + s.zi * 8, s.y - 8 - zc * 5, -s.zi * (20 + zc * 8), -20, 2.2, '#a5265e', 18); }
      else if (d === 'preko') { Zvuk.t('preko'); ef.c8.preko = 34; ef.c8.prY = s.y; }
      else if (d === 'krug') { Zvuk.t('krug'); prasak(s.x, s.y - 24, 9, ['#e5364c', '#ffd23e', '#62b64a', '#4a8fe0']); }
      else if (d === 'tvrd') { Zvuk.t('tvrd'); ef.c7.tvrd = 18; if (N.kapci.length) ef.c7.tvrdT = 130; prasak(s.x, s.y - 32, 5, ['#fff', '#9fd8f5'], 'tacka'); }
      else if (d === 'probila') { Zvuk.t('probila'); ef.c7.tvrdT = 0; for (var lk = 0; lk < 16; lk++) cestica(lk % 3 ? 'tacka' : 'zv', s.x - 26 + lk * 3.4, s.y - 30, -70 + lk * 9, -80 - Math.random() * 60, 3 + Math.random() * 2, ['#e9f8ff', '#9fd8f5', '#e5364c', '#ff9a2e', '#ffd23e', '#62b64a', '#4a8fe0', '#9a6cff'][lk % 8], 36); }
      else if (d === 'zaledio') Zvuk.t('zaledio');
      else if (d === 'svoja') { Zvuk.t('svoja'); ef.ucinio = 1; prasak(s.x, s.y - 4, 9, s.lik === 'travka' ? ['#8fdc6e', '#fff', '#4fae3c'] : ['#ffe27a', '#fff', '#ffb81f']); }
      else if (d === 'tudja') Zvuk.t('tudja');
      else if (d === 'sveboje') { Zvuk.t('sveboje'); prasak(N.cilj.x, N.cilj.y - 24, 14, ['#8fdc6e', '#ffd23e', '#fff']); }
      else if (d === 'zari') { Zvuk.t('udar'); ef.trn = N.opis.deo === 4; ef.kopriva = 1; prasak(px, py - 12, 6, N.mrak ? ['#fff', '#ffcc33', '#4a8fe0'] : ['#fff', '#7fd15a']); }
      else if (d === 'odbila') { Zvuk.t('poing'); if (N.kapci.length) { Zvuk.t('boja', s.bo); ef.c7.sinula = 14; } ef.ucinio = 1; for (var o = 0; o < 9; o++) cestica('tacka', s.x - (s.vx > 0 ? 7 : -7), s.y - 6 - o * 3, (s.vx > 0 ? 1 : -1) * (15 + Math.random() * 45), -40 + Math.random() * 60, 2.2 + Math.random() * 1.8, '#ffffff', 20 + Math.random() * 12); }
      else if (d === 'sveca') { Zvuk.t('sveca'); ef.ucinio = 1; prasak(s.x, s.y - 20, 6, ['#ffd84a', '#fff3b0']); }
      else if (d === 'posadi') { Zvuk.t('posadi'); ef.ucinio = 1; for (var z = 0; z < 7; z++) cestica('tacka', s.x - 9 + z * 3, s.y - 1, -30 + z * 10, -50 - Math.random() * 30, 2, '#7a5038', 18); }
      else if (d === 'otvorio') { Zvuk.t('otvorio'); prasak(s.bx, s.by + 8, 8, ['#ffdbe6', '#fff', '#ffd23e']); }
      else if (d === 'zatvorio') Zvuk.t('zatvorio');
      else if (d === 'glava') Zvuk.t('glava');
      else if (d === 'zreo') Zvuk.t('zreo');
      else if (d === 'seme') { Zvuk.t('seme'); ef.seme = 1; var zj = s.zx.length - 1; prasak(s.zx[zj], s.zy[zj] - 6, 7, ['#e5364c', '#9ad24a', '#fff']); }
      else if (d === 'palo' || d === 'propalo') { Zvuk.t('palo'); for (var fj = 0; fj < 2; fj++) if (s.ff[fj] === 2 && s.fv[fj] > 0) { cestica('tacka', s.fx[fj] - 4, s.fy[fj] - 4, -40, -40, 3, '#e5364c', 22); cestica('tacka', s.fx[fj] + 4, s.fy[fj] - 4, 40, -40, 3, '#e5364c', 22); } }
      else if (d === 'cadj') { Zvuk.t('cadj'); for (var cj = 0; cj < 8; cj++) cestica('tacka', s.x - 12 + cj * 3.4, s.y - 2, -40 + cj * 11, -30 - Math.random() * 40, 2.4, '#3a3440', 20); }
      else if (d === 'vrela') { Zvuk.t('vrela'); ef.ucinio = 1; }
      else if (d === 'inje') { Zvuk.t('inje'); prasak(s.x, s.y - 4, 9, ['#fff', '#cfe8ff']); }
      else if (d === 'roj') Zvuk.t('roj');
      else if (d === 'nemoze') { Zvuk.t('nemoze'); if (N.pekmez.length) ef.c8.lep = 130; }
      else if (d === 'zlampa') { Zvuk.t('zlampa'); prasak(s.x, s.y - 34, 8, ['#ffe27a', '#fff3b0']); }
      else if (d === 'zlampa-gasi') Zvuk.t('utonuo');
      else if (d === 'prizma') { Zvuk.t('prizma'); ef.ucinio = 1; cestica('krug', s.x, s.y - 18, 0, 0, 8, BOJA[s.lik], 24); prasak(s.x, s.y - 20, 10, [BOJA[s.lik], '#fff']); }
      else if (d === 'bela') { Zvuk.t('bela'); cestica('krug', s.x, s.y - 18, 0, 0, 8, '#ffffff', 24); prasak(s.x, s.y - 20, 12, ['#e5364c', '#ff9a2e', '#ffd23e', '#62b64a', '#4a8fe0', '#9a6cff']); }
      else if (d === 'grom') Zvuk.t('grom');
      else if (d === 'nasla') { Zvuk.t('mace'); ef.ucinio = 1; for (var q = 0; q < s.mac.length; q++) if (s.mac[q].nad && s.mac[q].i === 0) prasak(s.mac[q].x, s.mac[q].y - 12, 7, ['#ff6b8a', '#ffd23e'], 'srce'); }
      else if (d === 'mjau' || d === 'macepada') Zvuk.t('mjau');
      else if (d === 'fali') { Zvuk.t(N.farbe.length || N.pas || N.dvoje ? 'nemoze' : 'mjau'); ef.fali = 1; }
      else if (d === 'faza1') Zvuk.t('cvrcak');
      else if (d === 'opeklo') { Zvuk.t('udar'); ef.opeklo = 1; prasak(s.x, s.y - 26, 8, ['#ff7a2e', '#ffd84a']); }
      else if (d === 'udar') { Zvuk.t('udar'); prasak(px, py - 22, 6, ['#fff', '#ffcb2e']); }
      else if (d === 'zrak') Zvuk.t('zrak'); // 43
      else if (d === 'skrenu') { Zvuk.t('kristal', s.obk); prasak(s.x, s.y - 17, 4, ['#fff', '#9fe6ff'], 'tacka'); }
      else if (d === 'izleti') { Zvuk.t('izleti'); if (s.obk) ef.ucinio = 1; }
      else if (d === 'cilj') { Zvuk.t('cilj'); prasak(s.x, s.y - 26, 16, ['#e5364c', '#ff9a2e', '#ffd23e', '#62b64a', '#5b8cc9', '#9a6cff']); }
      else if (d === 'kraj-srca') Zvuk.t('srca');
    }
    if (ef.okupT > 0) ef.okupT--; if (ef.vrata > 0) ef.vrata--; if (ef.vrataT > 0) ef.vrataT--; if (ef.varkaT > 0) ef.varkaT--;
    if (ef.c8.preko > 0) ef.c8.preko--; if (ef.c8.lep > 0) ef.c8.lep--;
    for (i in ef.c7.jast) if (ef.c7.jast[i] > 0) ef.c7.jast[i]--; if (ef.c7.sinula > 0) ef.c7.sinula--; if (ef.c7.tvrd > 0) ef.c7.tvrd--; if (ef.c7.tvrdT > 0) ef.c7.tvrdT--;
    if (N.opis.ogledalo) { // скривена полица остане видљива кад се на њу стане, а варка се распе у иње кад дете пропадне кроз њу
      if (s.tlo && s.pov >= 0 && N.povrsi[s.pov].skr && !ef.c6.vidim[s.pov]) { ef.c6.vidim[s.pov] = 1; ef.ucinio = 1; Zvuk.t('otkrio'); prasak(s.x, s.y - 4, 8, ['#fff', '#bfe9ff']); }
      if (s.vy > 0) N.varke.forEach(function (v, j) { if (!ef.c6.pukla[j] && py <= v.y + 1 && s.y > v.y && s.x > v.x0 - 5 && s.x < v.x1 + 5) { ef.c6.pukla[j] = 1; ef.varkaT = 240; Zvuk.t('raspao'); for (var q = v.x0 + 3; q < v.x1; q += 6) cestica(q % 2 ? 'zv' : 'tacka', q, v.y + 3, (Math.random() - .5) * 50, -20 - Math.random() * 30, 2.6, q % 4 ? '#fff' : '#bfe9ff', 34); } });
    }
    if (s.tlo && s.pov >= 0 && N.povrsi[s.pov].kad === 2) ef.naSenu = 1;
    if (N.gusti.length && Crtez.oblakKorak) Crtez.oblakKorak(N, s, ef); // 43
    if (s.lop) ef.lopta += (s.vx < 0 ? -1 : 1) * 0.2; else ef.lopta = 0;
    s.dog.length = 0;
    for (i = ef.cestice.length - 1; i >= 0; i--) { var c = ef.cestice[i]; c.z--; if (c.z <= 0) { ef.cestice.splice(i, 1); continue; } if (c.v === 'krug') c.r += 1.6; else { c.x += c.vx * S.DT; c.y += c.vy * S.DT; c.vy += 260 * S.DT; } }
    var qx = s.x - s.smer * 22, qy = s.y - 34 + Math.sin(ef.t * 3) * 4;
    if (!ef.pratilac) ef.pratilac = { x: qx, y: qy }; else { ef.pratilac.x += (qx - ef.pratilac.x) * 0.07; ef.pratilac.y += (qy - ef.pratilac.y) * 0.07; }
    kamera(false);
    if (s.kraj) { ef.krajT++; if (ef.krajT === 80) zavrsi(); }
    if (s.mrtav) { ef.mrtavT++; if (ef.mrtavT === 50) tablaSrca(); }
    hud();
  }
  // савет на врху екрана док дете први пут не уради оно чему ниво учи
  function savet() {
    if (s.kraj || s.mrtav) return '';
    if (N.macad.length) { if (s.fali > 0) return 'Мама мачка чека маче. Врати се по њега!'; if (ef.t < 90 && ef.ucinio && s.mac.some(function (m) { return m.nad && m.sam > 20; })) return 'Маче те не види. Стани и сачекај.'; if (ef.ucinio) return ''; return ef.t > 90 ? '' : N.opis.savet; }
    if (N.podne && s.faza > 0 && s.lik !== 'ljubica' && !S.uHladu(N, s.x, s.y) && (N.tez === 'L' || s.t < 2 * (N.podne[0] + N.podne[1] + N.podne[2]))) return s.faza === 1 ? 'Сенке се скраћују. Златко, у хлад!' : 'Подне! У хлад, или зови Љубицу.';
    if (N.pcela && s.bz > 15 && s.bc < 0) return 'Медена не може кроз облак. Насликај јој пут кроз рупу.';
    if (N.rojevi.length && s.roj) return 'У роју Љубица не може да скочи. Сиђи, па позови Златка.';
    if (N.tanak.length && s.tlo && s.pov >= 0 && /^J/.test(N.povrsi[s.pov].tag || '') && N.zvezde.some(function (z, j) { return !(s.zvezde >> j & 1) && z.y > s.y && z.y < s.y + 110; })) return 'Испод је звездица. Стој овде док лед не пукне.';
    if (N.pokr.length && ef.vrataT > 0 && s.lik === 'travka' && s.gv > 0) return 'Капија је затворена док корпа иде. Позови Ружицу.';
    if (N.opis.ogledalo && ef.varkaT > 0) return 'Та полица није стварна. Погледај: нема је у огледалу.';
    if (N.duge.length && s.tlo && s.pov >= 0 && N.povrsi[s.pov].dg !== undefined && s.smer === s.ss && s.dz < S.DUGA_DRZI[N.tez] * 0.55) return 'Дуга бледи! Окрени се на трен ка киши.';
    if (N.dvoje && s.fali > 0) return 'Овде морају обоје. Додирни сличицу другог детета и доведи га.';
    if (N.pas && s.fali > 0) return 'Пуфница још није стигла. Нека је Златко сачека овде.';
    if (N.pekmez.length && ef.c8.lep > 0) return 'Пекмез лепи! Сиђи са њега, па скочи.';
    if (N.kapci.length && ef.c7.tvrdT > 0) return 'Премало боја за тај лед. Држи скок и одбијај се.';
    if (N.farbe.length && s.fali > 0) return 'Још нека полица чека своју боју. Погледај горе која.';
    if (N.baloni.length && s.tlo && !(s.pov >= 0 && N.povrsi[s.pov].bq !== undefined) && s.y > N.cilj.y + 40 && ef.t > 1.5) return 'Балон долази по тебе. Скочи у корпу.';
    if (N.gusti.length) return ef.ucinio ? '' : N.opis.savet; // 43: савет се не враћа, јер би покрио кристале; после 25 s помаже тачкаста линија
    if (ni >= 24 && ef.zast > 25) return N.opis.savet; // у новим нивоима се савет врати кад дете дуго не напредује
    if (ef.t > 90) return '';
    if (N.plod) return ef.seme ? '' : N.opis.savet;
    if (N.rojevi.length) return s.zl.some(function (v) { return v; }) || ef.lampa ? (ef.lampa = 1, '') : N.opis.savet;
    if (N.ploce.length) return s.rb.some(function (v, j) { return !v && N.ploce[j].crna; }) || ef.inje ? (ef.inje = 1, '') : N.opis.savet;
    if (N.glave.length) return s.pov >= 0 && N.povrsi[s.pov].kad === 8 || ef.glava ? (ef.glava = 1, '') : N.opis.savet;
    if (N.pup.length) return s.pz.some(function (v) { return v; }) ? '' : N.opis.savet;
    if (N.pokr.length) return ef.stao ? '' : N.opis.savet;
    if (N.pas) return ef.c8.sela ? '' : N.opis.savet;
    if (N.pekmez.length) return ef.c8.penjao ? '' : N.opis.savet;
    if (N.duge.length) return s.y < N.pocetak.y - 60 ? '' : N.opis.savet;
    if (N.krug) return s.kg > 1 ? '' : N.opis.savet;
    if (N.farbe.length || N.kapci.length) return ef.t > 14 && ef.ucinio ? '' : N.opis.savet;
    if (N.opis.ogledalo || N.tanak.length) return ef.ucinio ? '' : N.opis.savet;
    if (N.likovi.length > 1) return ef.menjao ? '' : N.opis.savet;
    if (N.likovi[0] === 'ruzica') return ef.probudio ? '' : N.opis.savet;
    if (N.likovi[0] === 'zlatko') return ef.naSenu ? '' : N.opis.savet;
    return ef.ucinio ? '' : N.opis.savet;
  }
  function hud() {
    var br = S.brojZvezda(s.zvezde), sv = savet(), novo = s.srca + '|' + br + '|' + s.lik + '|' + sv;
    if (novo === hudStaro) return; hudStaro = novo;
    $('h-srca').innerHTML = srca(s.srca); $('h-zvezde').innerHTML = zvezde(br);
    if (N.prizme.length) { var dl = $('likovi').firstChild; if (dl && dl.dataset.lik !== s.lik) { dl.dataset.lik = s.lik; dl.className = 'lik lik-' + s.lik; dl.setAttribute('aria-label', Nivoi.imena[s.lik]); slicice(); } } // Белка у боји: сличица показује које је дете сада
    Array.prototype.forEach.call($('likovi').children, function (b) { var on = b.dataset.lik === s.lik; b.classList.toggle('aktivan', on); b.setAttribute('aria-pressed', on); });
    var p = $('h-poruka'); p.hidden = !sv; if (sv) p.textContent = sv;
  }
  function dugmadLikova() {
    $('likovi').className = 'n' + N.likovi.length; $('likovi').innerHTML = N.likovi.map(function (l, i) { return '<button type="button" class="lik lik-' + l + '" data-lik="' + l + '" aria-label="' + esc(Nivoi.imena[l]) + '"' + (N.likovi.length < 2 ? ' tabindex="-1"' : '') + '><canvas width="96" height="96"></canvas>' + (N.likovi.length > 1 ? '<kbd>' + (i + 1) + '</kbd>' : '') + '</button>'; }).join('');
  }

  // ---------- петља: следећа слика се тражи у finally, а ceka чува од две петље одједном ----------
  function trazi() { if (!ceka) { ceka = true; requestAnimationFrame(petlja); } }
  function petlja(ts) {
    ceka = false;
    try {
      if (!radi) return;
      var dt = Math.min(0.1, Math.max(0, (ts - proslo) / 1000)); proslo = ts; visak += dt;
      var n = 0;
      while (visak >= S.DT && n < 5 && radi) { ulaz.l = tast.l || dod.l; ulaz.d = tast.d || dod.d; ulaz.s = tast.s || dod.s || skokL; var u = { l: ulaz.l, d: ulaz.d, s: ulaz.s, z: ulaz.z }; ulaz.z = 0; skokL = 0; korakIgre(u); visak -= S.DT; n++; }
      if (n === 5) visak = 0;
      crtaj();
    } finally { if (radi) trazi(); }
  }
  function kreni() { radi = true; proslo = performance.now(); visak = 0; trazi(); }
  function stani() { radi = false; tast.l = tast.d = tast.s = 0; dod.l = dod.d = dod.s = 0; ulaz.z = 0; skokL = 0; ocistiDrzi(); }

  // ---------- табле ----------
  function uklopi() {
    okvir.style.transform = ''; okvir.style.margin = '';
    var cs = getComputedStyle(tabla), W = tabla.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight), H = tabla.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
    var w = okvir.offsetWidth, h = okvir.offsetHeight + 8, kk = Math.max(0.5, Math.min(1, W / w, H / h));
    if (kk < 1) { okvir.style.transform = 'scale(' + kk.toFixed(4) + ')'; okvir.style.margin = (-(h * (1 - kk)) / 2).toFixed(1) + 'px ' + (-(w * (1 - kk)) / 2).toFixed(1) + 'px'; }
  }
  function pokazi(ime, html) {
    stanje = ime; koren.dataset.stanje = ime; okvir.innerHTML = html; tabla.hidden = false; tabla.scrollTop = 0;
    var uIgri = ime !== 'pocetak' && ime !== 'album'; $('hud').hidden = !uIgri || ime === 'uvod'; $('komande').hidden = true;
    slicice(); uklopi();
    var b = okvir.querySelector('.glavno'); if (b && !document.body.classList.contains('dodir')) { try { b.focus({ preventScroll: true }); } catch (e) { } }
  }
  function dugmeZvuk() { return '<button class="dugme malo" type="button" data-a="zvuk" aria-pressed="' + zapis.zvuk + '">Звук: ' + (zapis.zvuk ? 'укључен' : 'искључен') + '</button>'; }
  var deo = 1;
  function uDelu(n) { return (n.deo || 1) === deo; }
  var DELOVI = [1, 2, 3, 4, 5].map(function (d) { var br = []; NV.forEach(function (n, i) { if ((n.deo || 1) === d) br.push(i + 1); }); return { d: d, ime: ['Први успон', 'Други успон: по двоје деце', 'Трећи успон: нова правила', 'Четврти успон: још нових правила', 'Пети успон: без замене нема пролаза'][d - 1], raspon: br[0] + '–' + br[br.length - 1] }; });
  function dugmeDeo(a) { return (a === 'deo' ? '<span class="t-uspon">Нивои</span>' : '') + '<div class="t-tez t-delovi" role="group" aria-label="Нивои">' + DELOVI.map(function (x) { return '<button type="button" data-a="' + a + ':' + x.d + '" aria-pressed="' + (deo === x.d) + '">' + x.raspon + '</button>'; }).join('') + '</div>'; }
  function tablaPocetak() {
    N = null; s = null; radi = false;
    var h = '<a class="t-nazad" href="../telograd/igre/"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg><span>Игре</span></a><h1>Свако на свој начин</h1><p class="t-pod">' + DELOVI[deo - 1].ime + '</p>';
    h += '<div class="t-red"><div class="t-tez" role="group" aria-label="Тежина">' + S.TEZINE.map(function (t) { return '<button type="button" data-a="tez:' + t + '" aria-pressed="' + (zapis.tez === t) + '">' + IME_T[t] + '</button>'; }).join('') + '</div>';
    h += '<button class="dugme malo" type="button" data-a="album">Албум ' + zapis.album.length + '/' + NV.length + '</button>' + dugmeZvuk() + '</div>';
    h += '<div class="nivoi">' + NV.map(function (n, i) { return !uDelu(n) ? '' : '<button class="nivo" type="button" data-a="nivo:' + i + '"><span class="br">' + (i + 1) + '</span><b>' + esc(n.ime) + '</b><span class="zv" aria-label="' + zapis.zv[zapis.tez][i] + ' од 3 звездице">' + zvezde(zapis.zv[zapis.tez][i]) + '</span></button>'; }).join('') + '</div>';
    h += '<div class="t-red t-red-deo">' + dugmeDeo('deo') + '</div>';
    h += '<p class="t-kako">' + (document.body.classList.contains('dodir') ? 'Лево су дугмад за кретање, десно је скок. Кад иде више деце, додирни сличицу да замениш дете.' : 'Стрелице или A и D за кретање, размак за скок. Кад иде више деце, мењају се тастерима 1 до 6.') + '</p>';
    pokazi('pocetak', h);
  }
  function otvori(i) {
    ni = i; deo = NV[i].deo || 1; N = S.napravi(NV[i], zapis.tez); s = S.pocetno(N);
    ef.t = 0; ef.vrh = Infinity; ef.zast = 0; ef.hod = 0; ef.cestice = []; ef.pratilac = null; ef.krajT = 0; ef.mrtavT = 0; ef.nadjeni = {}; ef.probudio = 0; ef.naSenu = 0; ef.menjao = 0; ef.ucinio = 0; ef.glava = 0; ef.seme = 0; ef.lampa = 0; ef.inje = 0; ef.kopriva = 0; ef.opeklo = 0; ef.lopta = 0; ef.c4 = {}; ef.c6 = { vidim: {}, pukla: {} }; ef.c7 = { jast: {}, sinula: 0, tvrd: 0, tvrdT: 0 }; ef.c43 = null; ef.c8 = {}; ef.voda = 0; ef.trn = 0; ef.stao = 0; ef.vrata = 0; ef.vrataT = 0; ef.varkaT = 0; hudStaro = '';
    dugmadLikova();
    mere(); kamera(true); crtaj();
    var n = NV[i], h = '<h2>' + (i + 1) + '. ' + esc(n.ime) + '</h2><p class="t-pod">' + IME_T[zapis.tez] + '</p>';
    h += '<div class="t-uz"><div class="t-druzina d' + N.likovi.length + '">' + N.likovi.map(function (l) { return '<figure><canvas data-lik="' + l + '" width="148" height="148"></canvas>' + esc(N.likovi.length > 2 ? Nivoi.imena[l] : Nivoi.opisi[l]) + '</figure>'; }).join('') + '</div>';
    h += '<div class="t-tata"><b>Тата Светослав каже:</b><p>' + esc(n.uvod[0]) + '</p><p>' + esc(n.uvod[1]) + '</p></div></div>';
    h += '<div class="t-red"><button class="dugme glavno" type="button" data-a="kreni">Крени</button><button class="dugme malo" type="button" data-a="nivoi">Нивои</button></div>';
    pokazi('uvod', h);
  }
  function pocni() { tabla.hidden = true; stanje = 'igra'; koren.dataset.stanje = 'igra'; $('hud').hidden = false; $('komande').hidden = false; hud(); kreni(); }
  function pauza() {
    if (stanje !== 'igra') return; stani();
    pokazi('pauza', '<h2>Пауза</h2><p class="t-pod">' + (ni + 1) + '. ниво: ' + esc(N.opis.ime) + ', ' + IME_T[zapis.tez].toLowerCase() + '</p><div class="t-red"><button class="dugme glavno" type="button" data-a="nastavi">Настави</button><button class="dugme" type="button" data-a="ponovo">Поново</button><button class="dugme" type="button" data-a="nivoi">Нивои</button></div><div class="t-red">' + dugmeZvuk() + '</div>');
  }
  function nastavi() { if (stanje !== 'pauza') return; pocni(); }
  function tablaSrca() {
    stani();
    pokazi('srca', '<h2>Срца су потрошена</h2><p class="t-pod">' + (N.mrak || N.pekmez.length ? 'Коцкице су те уболе три пута.' : ef.opeklo ? 'Подне је пекло, а кола су журила.' : ef.voda ? 'Три пута те је расхладила ледена вода.' : ef.trn ? 'Трње те је уболо три пута.' : ef.kopriva && !s.udaraKola ? 'Коприва те је ожарила три пута.' : 'Три пута те је нешто гурнуло или ожарило.') + ' Ниво креће испочетка.</p><div class="t-red"><button class="dugme glavno" type="button" data-a="ponovo">Поново</button><button class="dugme" type="button" data-a="nivoi">Нивои</button></div>');
  }
  function zavrsi() {
    stani();
    var br = S.brojZvezda(s.zvezde), n = NV[ni], t = zapis.tez, novPrijatelj = zapis.album.indexOf(n.prijatelj) < 0;
    zapis.zv[t][ni] = Math.max(zapis.zv[t][ni], br); zapis.presao[t][ni] = 1; if (novPrijatelj) zapis.album.push(n.prijatelj); sacuvaj();
    var h = '<h2>Браво!</h2><div class="t-zv" aria-label="' + br + ' од 3 звездице">' + zvezde(br) + '</div>';
    h += '<div class="t-uz"><div class="t-prij"><canvas data-prij="' + n.prijatelj + '" width="184" height="160"></canvas><p><b>' + esc(Nivoi.prijatelji[n.prijatelj]) + '</b><br>' + (novPrijatelj ? 'Нов пријатељ у албуму.' : 'Већ је у албуму.') + '</p></div>';
    h += '<div class="t-tata"><b>Прича за маму Сунчицу:</b><p>' + esc(n.prica) + '</p></div></div>';
    h += '<div class="t-red">' + (ni + 1 < NV.length ? '<button class="dugme glavno" type="button" data-a="sledeci">Следећи ниво</button>' : '') + '<button class="dugme' + (ni + 1 < NV.length ? '' : ' glavno') + '" type="button" data-a="nivoi">Нивои</button><button class="dugme" type="button" data-a="ponovo">Поново</button></div>';
    if (NV[ni].id === 'vrh') h += '<p class="t-kako">Стигли сте на врх. Свако на свој начин!</p>';
    pokazi('kraj', h);
  }
  function tablaAlbum() {
    var h = '<h2>Албум пријатеља</h2><div class="album">' + NV.map(function (n) { if (!uDelu(n)) return ''; var ima = zapis.album.indexOf(n.prijatelj) >= 0; return '<figure class="' + (ima ? '' : 'nema') + '"><canvas data-prij="' + n.prijatelj + '"' + (ima ? '' : ' data-nema="1"') + ' width="184" height="160"></canvas>' + (ima ? esc(Nivoi.prijatelji[n.prijatelj]) : 'Чека на крају нивоа') + '</figure>'; }).join('') + '</div>';
    h += '<div class="t-red"><button class="dugme glavno" type="button" data-a="nivoi">Нивои</button>' + dugmeDeo('adeo') + '</div>';
    pokazi('album', h);
  }
  // сличице на таблама и на дугмадима за замену
  function slicice() {
        Array.prototype.forEach.call(document.querySelectorAll('canvas[data-lik]'), function (c) {
      var q = c.getContext('2d'), kk = c.width / 46; q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, c.width, c.height); q.setTransform(kk, 0, 0, kk, 0, 0);
      try { Crtez.lik(q, c.dataset.lik, 23, 44, { smer: 1, poza: 'mase', hod: .3 }); } catch (e) { }
    });
    Array.prototype.forEach.call(document.querySelectorAll('canvas[data-prij]'), function (c) {
      var q = c.getContext('2d'), kk = c.width / 92, ko = c.dataset.prij; q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, c.width, c.height); q.setTransform(kk, 0, 0, kk, 0, 0);
      try {
        if (c.dataset.nema) { q.fillStyle = '#8f88a8'; q.font = '800 44px "Shantell Sans",sans-serif'; q.textAlign = 'center'; q.fillText('?', 46, 56); }
        else if (ko === 'autobus') { q.translate(46, 66); q.scale(1.7, 1.7); Crtez.prijatelj(q, ko, 0, 0, 0.4); }
        else if (/^(snesko|ognjiste|lipa|klica|jabuka|smesko|senka|semenka|orao|slepimis|duga|jelka|pingvin|guska|senica|lisica|lasta|kameleon|roda|jez|mrav|mesec|halo)$/.test(ko)) { q.translate(46, 73); q.scale(1.35, 1.35); Crtez.prijatelj(q, ko, 0, 0, 0.4); }
        else if (ko === 'semafor') { q.translate(46, 76); q.scale(1.45, 1.45); Crtez.prijatelj(q, ko, 0, 0, 0.4); }
        else { q.translate(38, 66); q.scale(1.7, 1.7); Crtez.prijatelj(q, ko, 0, 0, 0.4); }
      } catch (e) { }
    });
    Array.prototype.forEach.call($('likovi').children, function (b) {
      var c = b.querySelector('canvas'), q = c.getContext('2d'); q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, 96, 96); q.setTransform(3.3, 0, 0, 3.3, 0, 0);
      try { Crtez.lik(q, b.dataset.lik, 14.5, 47, { smer: 1, poza: '' }); } catch (e) { }
    });
  }
  Crtez.kadStigne = function () { slicice(); if (!radi) crtaj(); };

  okvir.addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('[data-a]') : null; if (!b) return;
    var a = b.dataset.a; Zvuk.t('klik');
    if (a.indexOf('tez:') === 0) { zapis.tez = a.slice(4); sacuvaj(); tablaPocetak(); }
    else if (a.indexOf('nivo:') === 0) otvori(+a.slice(5));
    else if (a === 'album') tablaAlbum();
    else if (a.indexOf('deo:') === 0) { deo = +a.slice(4); tablaPocetak(); }
    else if (a.indexOf('adeo:') === 0) { deo = +a.slice(5); tablaAlbum(); }
    else if (a === 'zvuk') { zapis.zvuk = !zapis.zvuk; Zvuk.ukljuci(zapis.zvuk); sacuvaj(); if (stanje === 'pocetak') tablaPocetak(); else { b.setAttribute('aria-pressed', zapis.zvuk); b.textContent = 'Звук: ' + (zapis.zvuk ? 'укључен' : 'искључен'); } }
    else if (a === 'kreni') pocni();
    else if (a === 'nastavi') nastavi();
    else if (a === 'ponovo') { otvori(ni); pocni(); }
    else if (a === 'sledeci') otvori(Math.min(NV.length - 1, ni + 1));
    else if (a === 'nivoi') tablaPocetak();
  });
  $('h-pauza').addEventListener('click', pauza);

  // ---------- команде ----------
  function zameni(ko) { if (stanje === 'igra') ulaz.z = ko; }
  var SIFRE = { ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'd', KeyD: 'd', ArrowUp: 's', KeyW: 's', Space: 's' };
  window.addEventListener('keydown', function (e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    var c = e.code;
    if (c === 'Escape' || c === 'KeyP') { if (stanje === 'igra') pauza(); else if (stanje === 'pauza') nastavi(); e.preventDefault(); return; }
    if (stanje !== 'igra') return;
    if (SIFRE[c]) { if (SIFRE[c] === 's' && !e.repeat) skokL = 1; tast[SIFRE[c]] = 1; e.preventDefault(); }
    else if (/^(Digit|Numpad)[1-6]$/.test(c)) { var br = +c.slice(-1) - 1; if (N.likovi[br]) zameni(N.likovi[br]); }
    else if ((c === 'ShiftLeft' || c === 'ShiftRight' || c === 'KeyX' || c === 'KeyQ' || c === 'KeyE') && !e.repeat) zameni(1);
  });
  window.addEventListener('keyup', function (e) { if (SIFRE[e.code]) tast[SIFRE[e.code]] = 0; });
  window.addEventListener('blur', function () { tast.l = tast.d = tast.s = 0; dod.l = dod.d = dod.s = 0; ocistiDrzi(); });
  function ocistiDrzi() { Array.prototype.forEach.call(document.querySelectorAll('.drzi'), function (x) { x.classList.remove('drzi'); }); }
  function dodir() { if (!document.body.classList.contains('dodir')) { document.body.classList.add('dodir'); mere(); if (!tabla.hidden) uklopi(); if (!radi) crtaj(); } }
  window.addEventListener('pointerdown', function (e) { if (e.pointerType === 'touch') dodir(); }, true);
  try { if (window.matchMedia && matchMedia('(pointer:coarse)').matches) document.body.classList.add('dodir'); } catch (e) { }
  (function () {
    var st = $('strelice'), sk = $('skok'), L = st.querySelector('.str-l'), D = st.querySelector('.str-d'), prst = null;
    function gde(e) { var r = st.getBoundingClientRect(), levo = e.clientX < r.left + r.width / 2; dod.l = levo ? 1 : 0; dod.d = levo ? 0 : 1; L.classList.toggle('drzi', levo); D.classList.toggle('drzi', !levo); }
    function pusti(e) { if (prst !== null && e.pointerId !== prst) return; prst = null; dod.l = dod.d = 0; L.classList.remove('drzi'); D.classList.remove('drzi'); }
    st.addEventListener('pointerdown', function (e) { prst = e.pointerId; try { st.setPointerCapture(e.pointerId); } catch (x) { } gde(e); e.preventDefault(); });
    st.addEventListener('pointermove', function (e) { if (e.pointerId === prst) gde(e); });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (n) { st.addEventListener(n, pusti); });
    var prstS = null;
    sk.addEventListener('pointerdown', function (e) { prstS = e.pointerId; try { sk.setPointerCapture(e.pointerId); } catch (x) { } dod.s = 1; skokL = 1; sk.classList.add('drzi'); e.preventDefault(); });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (n) { sk.addEventListener(n, function (e) { if (prstS !== null && e.pointerId !== prstS) return; prstS = null; dod.s = 0; sk.classList.remove('drzi'); }); });
    $('likovi').addEventListener('pointerdown', function (e) { var b = e.target.closest ? e.target.closest('.lik') : null; if (b) { zameni(b.dataset.lik); e.preventDefault(); } });
    $('likovi').addEventListener('keydown', function (e) { var b = e.target.closest ? e.target.closest('.lik') : null; if (b && e.code === 'Enter') zameni(b.dataset.lik); });
    ['contextmenu', 'selectstart', 'dragstart'].forEach(function (n) { koren.addEventListener(n, function (e) { e.preventDefault(); }); });
  })();
  document.addEventListener('visibilitychange', function () { if (document.hidden && stanje === 'igra') pauza(); });
  var cekaMere = 0;
  function promena() { clearTimeout(cekaMere); cekaMere = setTimeout(function () { mere(); if (!tabla.hidden) uklopi(); if (!radi) crtaj(); }, 60); }
  window.addEventListener('resize', promena); window.addEventListener('orientationchange', promena);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { if (!tabla.hidden) uklopi(); });

  // ---------- за провере (alat/): бот игра кроз праву слику ----------
  if (/^(localhost|127\.0\.0\.1)$/.test(location.hostname)) window.__proba = {
    stanje: function () { return { stanje: stanje, radi: radi, ceka: ceka, greske: greske.slice(), s: s ? JSON.parse(JSON.stringify(s)) : null, t: ef.t, kam: { x: kam.x, y: kam.y, w: kam.w, h: kam.h }, nivo: ni, tez: zapis.tez }; },
    otvori: function (i, tez, bezTable) { zapis.tez = tez; otvori(i); if (bezTable) { tabla.hidden = true; stanje = 'igra'; koren.dataset.stanje = 'igra'; $('hud').hidden = false; $('komande').hidden = false; hud(); } },
    // ulazi: низ парова [маска, број слика]; маска: 1 лево, 2 десно, 4 скок, 8 замена. Свака слика се и нацрта.
    pusti: function (ulazi, crt) {
      var n = 0;
      for (var i = 0; i < ulazi.length; i++) for (var j = 0; j < ulazi[i][1]; j++) { var m = ulazi[i][0]; korakIgre({ l: m & 1, d: m & 2, s: m & 4, z: m >> 4 ? N.likovi[(m >> 4) - 1] : m & 8 ? 1 : 0 }); if (crt !== false) crtaj(); n++; }
      return { slika: n, kraj: s.kraj, mrtav: s.mrtav, srca: s.srca, zvezde: S.brojZvezda(s.zvezde), x: s.x, y: s.y, lik: s.lik, greske: greske.slice(), stanje: stanje };
    },
    tabla: function (ime) { if (ime === 'kraj') zavrsi(); else if (ime === 'srca') tablaSrca(); else if (ime === 'pauza') pauza(); else if (ime === 'album') tablaAlbum(); else tablaPocetak(); },
    uklopi: uklopi, crtaj: crtaj, kreni: pocni, zapis: function () { return zapis; }
  };

  mere(); tablaPocetak();
})();

// „Дуга преко крова”: ток игре, табле, команде и петља. Правила су у svet.js, слика у crtez.js.
(function () {
  'use strict';
  var S = Svet, NV = Nivoi.lista, KLJUC = 'duga-preko-krova';
  var IME_T = { L: 'Лако', S: 'Средње', T: 'Тешко' };
  function $(id) { return document.getElementById(id); }
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function izmedju(v, a, b) { return v < a ? a : v > b ? b : v; }

  // ---------- памћење (само у овом прегледачу, без података о детету) ----------
  function ucitaj() {
    var z = { zvuk: true, tez: 'L', svet: 0, zv: {}, presao: {}, album: [] };
    S.TEZINE.forEach(function (t) { z.zv[t] = NV.map(function () { return 0; }); z.presao[t] = NV.map(function () { return 0; }); });
    try {
      var x = JSON.parse(localStorage.getItem(KLJUC) || 'null');
      if (x && typeof x === 'object' && !Array.isArray(x)) {
        if (typeof x.zvuk === 'boolean') z.zvuk = x.zvuk;
        if (S.TEZINE.indexOf(x.tez) >= 0) z.tez = x.tez;
        if (x.svet === (x.svet | 0) && x.svet >= 0 && x.svet < Nivoi.svetovi.length) z.svet = x.svet;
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
  var N = null, s = null, ni = 0, k = 1, kam = { x: 0, y: 0, w: 480, h: 270 };
  var ef = { m: 0, t: 0, hod: 0, cestice: [], pratilac: null, krajT: 0, mrtavT: 0, vet: 0, gled: .66 };
  var radi = false, ceka = false, proslo = 0, visak = 0, stanje = 'pocetak', greske = [];
  var ulaz = { l: 0, d: 0, s: 0, z: 0 }, tast = { l: 0, d: 0, s: 0 }, dod = { l: 0, d: 0, s: 0 };
  var skokL = 0; // кратак притисак на скок који се и пусти између две слике не сме да се изгуби
  var hudStaro = '', cekaFokus = 0;

  var SRCE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21C4 15 2 11 2 7.6 2 4.8 4.2 3 6.6 3 8.6 3 10.6 4.2 12 6.4 13.4 4.2 15.4 3 17.4 3 19.8 3 22 4.8 22 7.6 22 11 20 15 12 21Z" fill="F" stroke="#4b2e2b" stroke-width="2" stroke-linejoin="round"/></svg>';
  var ZVEZDA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.5 14.8 9.2 22.5 12 14.8 14.8 12 22.5 9.2 14.8 1.5 12 9.2 9.2Z" fill="F" stroke="#4b2e2b" stroke-width="2" stroke-linejoin="round"/></svg>';
  function srca(n) { var h = ''; for (var i = 0; i < 3; i++) h += SRCE.replace('F', i < n ? '#e5364c' : '#fffdf6'); return h; }
  function zvezde(n) { var h = ''; for (var i = 0; i < 3; i++) h += ZVEZDA.replace('F', i < n ? '#ffcc33' : '#fffdf6'); return h; }

  // ---------- мере платна ----------
  function mere() {
    var o = $('scena'), w = o.clientWidth, h = o.clientHeight; if (w < 10 || h < 10) return;
    var a = w / h, VW = izmedju(a * 270, 400, 600), VH = izmedju(VW / a, 270, 336), kk = Math.min(w / VW, h / VH);
    var cw = Math.max(1, Math.floor(VW * kk)), ch = Math.max(1, Math.floor(VH * kk)), dpr = Math.min(2, window.devicePixelRatio || 1);
    platno.style.width = cw + 'px'; platno.style.height = ch + 'px';
    platno.width = Math.round(cw * dpr); platno.height = Math.round(ch * dpr);
    k = platno.width / VW; kam.w = VW; kam.h = VH;
    if (N) kamera(true);
  }
  function kamera(odmah) {
    var tx = izmedju(s.x - kam.w * 0.4 + s.smer * kam.w * 0.1, 0, Math.max(0, N.W - kam.w)), ty = izmedju(s.y - kam.h * ef.gled, // док лебди на пахуљи, види се више онога што је испод
      0, Math.max(0, N.H - kam.h));
    if (odmah) { kam.x = tx; kam.y = ty; } else { kam.x += (tx - kam.x) * 0.09; kam.y += (ty - kam.y) * 0.1; }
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
    var px = s.x, py = s.y, kap0 = s.kap, i;
    S.korak(N, s, u);
    ef.t += S.DT;
    var noc = s.lik === 'mracko' ? 1 : 0;
    if (ef.m < noc) ef.m = Math.min(noc, ef.m + 1 / 14); else if (ef.m > noc) ef.m = Math.max(noc, ef.m - 1 / 14);
    if (s.tlo && Math.abs(s.vx) > 12) ef.hod += Math.abs(s.vx) * S.DT / 26;
    for (i = 0; i < s.dog.length; i++) {
      var d = s.dog[i];
      if (d === 'skok') { Zvuk.t('skok'); cestica('tacka', px - 4, py, -20, -10, 2.4, 'rgba(255,255,255,.7)', 14); cestica('tacka', px + 4, py, 20, -10, 2.4, 'rgba(255,255,255,.7)', 14); }
      else if (d === 'zvezda') { Zvuk.t('zvezda'); prasak(s.x, s.y - 20, 8, ['#ffd23e', '#fff3b0']); }
      else if (d === 'lampa') { Zvuk.t('lampa'); cestica('krug', N.lampe[s.lampa].x, N.lampe[s.lampa].y - 30, 0, 0, 6, '#ff6b78', 26); }
      else if (d === 'dan' || d === 'noc') { Zvuk.t(d); cestica('krug', s.x, s.y - 18, 0, 0, 8, d === 'dan' ? '#fff3b0' : '#c9c2ff', 22); if (N.vetrovi.length) Zvuk.t(d === 'dan' ? 'vetarDan' : 'vetarNoc'); if (d === 'noc' && (N.sante.length || N.tockovi.length || N.grudve.length)) Zvuk.t('mraz'); if (d === 'dan' && N.kruzi.length) { ef.okret = 1; Zvuk.t('okret'); } }
      else if (d === 'navikle' || d === 'navikle2') { Zvuk.t('navikle'); prasak(s.x, s.y - 56, 6, ['#fffbe0', '#cfc6ff']); }
      else if (d === 'zaslepi') { Zvuk.t('zaslepi'); cestica('krug', s.x, s.y - 26, 0, 0, 5, '#ffe58a', 20); }
      else if (d === 'upali' || d === 'crta') { Zvuk.t(d); if (d === 'upali') prasak(s.x, s.y - 40, 8, ['#fffbe0', '#cfe0ff']); }
      else if (d === 'kapak') { Zvuk.t('kapak'); for (var kb = 0; kb < N.kapci.length; kb++) if ((s.kap ^ kap0) >> kb & 1) { ef.kapak = kb; ef.kapakT = 170; } }
      else if (d === 'duga') Zvuk.t('duga');
      else if (d === 'led-nosi') { if (naLedu(8)) Zvuk.t('led'); }
      else if (d === 'led-puko' || d === 'santa-puca') { if (d === 'santa-puca' || naLedu(8)) { Zvuk.t('puko'); prasak(s.x, s.y, 7, ['#fff', '#d6ecff'], 'tacka'); } }
      else if (d === 'glava') { Zvuk.t('glava'); prasak(N.cilj.x + 34, N.cilj.y - 70, 14, ['#fff', '#d6ecff', '#ffd23e']); }
      else if (d === 'mala-glava') { Zvuk.t('udar'); prasak(N.cilj.x, N.cilj.y - 14, 12, ['#fff', '#d6ecff'], 'tacka'); ef.mala = 240; }
      else if (d === 'grudva-pala') { Zvuk.t('pad'); }
      else if (d === 'pahulja') { Zvuk.t('pahulja'); prasak(s.x, s.y - 46, 9, ['#fff', '#fff6dc'], 'tacka'); }
      else if (d === 'udar') { Zvuk.t('udar'); prasak(px, py - 22, 6, ['#fff', '#ffcb2e']); }
      else if (d === 'pad') { Zvuk.t('pad'); prasak(px, N.dnoY - 16, 9, ['#bfe4ff', '#7fc6ff'], 'tacka'); }
      else if (d === 'klica') { Zvuk.t('klica'); prasak(s.x, s.y - 8, 9, ['#9be28a', '#62c456', '#fff3b0']); }
      else if (d === 'ekran') { Zvuk.t('ekran'); cestica('krug', s.x, s.y - 14, 0, 0, 6, '#7fc6ff', 24); }
      else if (d === 'jez') { Zvuk.t('jez'); prasak(s.jx, N.jez.y - 12, 8, ['#ff6b8a', '#ffd23e']); }
      else if (d === 'cilj') { Zvuk.t('cilj'); prasak(s.x, s.y - 26, 16, ['#e5364c', '#ff9a2e', '#ffd23e', '#62b64a', '#5b8cc9', '#9a6cff']); }
      else if (d === 'bacaj') { Zvuk.t('bacaj'); prasak(px, py, 10, s.lik === 'plavka' ? ['#ffd83e', '#fff3b0', '#ffb81e'] : ['#fbf6ff', '#d8c8ff', '#fff3b0']); }
      else if (d === 'odskok') { Zvuk.t('odskok'); prasak(px, py, 7, ['#fff', '#e6e8ff'], 'tacka'); }
      else if (d === 'kljun') { Zvuk.t('kljun'); prasak(px, py - 40, 6, ['#ffd23e', '#fff']); ef.kljun = 200; }
      else if (d === 'loza-skrece') Zvuk.t('lozaSkrece');
      else if (d === 'loza-nova') { Zvuk.t('lozaNova'); prasak(px, py - 8, 7, ['#9be28a', '#62c456']); }
      else if (d === 'nal-pune') { if (N.tez === 'L' || ef.nalZ !== 1) Zvuk.t('nalPune'); ef.nalZ = 1; }
      else if (d === 'nal-gasne') { Zvuk.t('nalGasne'); ef.nalZ = 0; ef.nalT = 170; }
      else if (d === 'ploca') { Zvuk.t('ploca'); cestica('krug', s.x, s.y - 4, 0, 0, 7, '#ffd23e', 22); }
      else if (d === 'ploca-pusti') Zvuk.t('plocaPusti');
      else if (d === 'splav-kamen') { Zvuk.t('udar'); ef.splav = 1; ef.splavT = 200; }
      else if (d === 'splav-grana') { Zvuk.t('udar'); ef.splav = 2; ef.splavT = 200; }
      else if (d === 'ne-moze') { Zvuk.t('neMoze'); ef.nemoze = 150; cestica('krug', s.x, s.y - 18, 0, 0, 5, '#e83c4c', 16); }
      else if (d === 'kraj-srca') Zvuk.t('srca');
    }
    s.dog.length = 0;
    for (i = ef.cestice.length - 1; i >= 0; i--) { var c = ef.cestice[i]; c.z--; if (c.z <= 0) { ef.cestice.splice(i, 1); continue; } if (c.v === 'krug') c.r += 1.6; else { c.x += c.vx * S.DT; c.y += c.vy * S.DT; c.vy += 260 * S.DT; } }
    var qx = s.x - s.smer * 22, qy = s.y - 34 + Math.sin(ef.t * 3) * 4;
    if (!ef.pratilac) ef.pratilac = { x: qx, y: qy }; else { ef.pratilac.x += (qx - ef.pratilac.x) * 0.07; ef.pratilac.y += (qy - ef.pratilac.y) * 0.07; }
    if (N.opis.svet === 4) zvuciZime(noc);
    if (ef.okret > 0) ef.okret = Math.max(0, ef.okret - 1 / 34); if (ef.kapakT > 0) ef.kapakT--;
    ef.vet += (1 - 2 * ef.m) * 150 * S.DT; ef.gled += ((s.leb ? .4 : .66) - ef.gled) * .03;
    kamera(false);
    if (s.kraj) { ef.krajT++; if (ef.krajT === 80) zavrsi(); }
    if (s.mrtav) { ef.mrtavT++; if (ef.mrtavT === 50) tablaSrca(); }
    hud();
  }
  var PORUKE = [ '', 'Сачекај јежа. Ноћу иде за Мрачком.', 'Семе клија у мраку. Позови Мрачка.', 'Глава је премала. Ваљај грудву дуже по снегу.', 'Снешко чека главу. Догурај му грудву.', 'Грудва је превелика за капију. На сунцу се топи.', 'Сачекај у мраку да се очи навикну.', 'Птица вас је видела! Док лети, буди Плавка и не мрдај.', 'Стани на врх пузавице. Плавка је води удесно, Мрачко увис.', 'Овца спава. Скочи на њу!', 'Овца шета. Позови Мрачка да заспи.',
    'Налепнице су се угасиле. Стани на чврсто и позови Плавку да их напуни.', 'Камен! Сплаву треба висока вода. Позови Плавку.', 'Ниска грана! Сплаву треба ниска вода. Позови Мрачка.',
    'Ту је са друге стране зид. Помери се, па пробај поново.', 'Замена може само док стојиш на тлу.', 'Сачекај овде и позови оног другог.', 'Стани на плочу: другоме се отвара мост.' ];
  // клизни капак се помера издалека, па порука каже шта је уже урадило
  function porukaKapak(i) { var k = N.kapci[i], gore = s.kap >> i & 1; return k.par === undefined ? (k.vrata ? 'Врата су отворена.' : 'Капак је отворен, зрак пролази.') : (i ? 'Друга' : 'Прва') + ' кућа: отворен је ' + (gore ? 'доњи' : 'горњи') + ' прозор.'; }
  // пети свет: има ли леда на толико поља од лика, пуцкетање танког леда под ногама, шкрипа снега, жубор и точак (само дању)
  function naLedu(d) { return N.ledovi.some(function (i) { var p = N.povrsi[i]; return s.x > p.x0 - d * S.T && s.x < p.x1 + d * S.T; }); }
  function zvuciZime(noc) {
    var k = Math.round(ef.t * 60), p = s.pov >= 0 ? N.povrsi[s.pov] : null, ost = 9; if (ef.mala > 0) ef.mala--;
    if (!noc && p && p.vrsta === 'led') ost = (s.led - N.led.drzi) * N.led.topi; else if (!noc && p && p.deb >= 0) ost = (s.deb[p.deb] - N.led.drzi) * N.led.topi;
    if (ost < 1.6 && k % (ost < .8 ? 7 : 16) === 0) Zvuk.t('puc');
    if (s.gura > 0 && k % 13 === 0) { Zvuk.t('skripa'); cestica('tacka', s.x + s.smer * 14, s.y - 2, -s.smer * 30, -40, 2, '#fff', 16); }
    if (noc) return;
    if (k % 48 === 0 && N.sante.some(function (q) { return s.x > q.x0 - 200 && s.x < q.x1 + 200; })) Zvuk.t('zubor');
    if (k % 62 === 0 && N.tockovi.some(function (q) { return Math.abs(q.x - s.x) < 260; })) Zvuk.t('skripaTocka');
  }
  function hud() {
    var br = S.brojZvezda(s.zvezde), ceka2 = N.jez && !s.jstig && !s.kraj && Math.abs(s.x - N.cilj.x) < 60 ? 1 : 0, i;
    // на „Лако”: Плавка стоји код семена које још није никло
    if (!ceka2 && N.tez === 'L' && s.lik === 'plavka') for (i = 0; i < N.semena.length; i++) if (!(s.seme >> i & 1) && Math.abs(N.semena[i].x - s.x) < 34 && Math.abs(N.semena[i].y - s.y) < 30) ceka2 = 2;
    if (!ceka2 && N.cilj.glava && !s.glava) { if (ef.mala > 0) ceka2 = 3; else if (Math.abs(s.x - N.cilj.x) < 40) ceka2 = 4; }
    if (!ceka2 && N.cilj.glava) for (i = 0; i < N.kapije.length; i++) { var kp = N.kapije[i]; if (kp.vis && Math.abs(kp.x - s.x) < 120 && s.gr[8] < kp.x && s.gr[8] > kp.x - 60 && 2 * s.gr[10] > kp.vis) ceka2 = 5; }
    // на „Лако”: Мрачко стоји пред слабим звездама које још не држе
    if (!ceka2 && N.oci && N.tez === 'L' && s.lik === 'mracko' && s.tlo && s.oci < N.oci.navika) for (i = 0; i < N.povrsi.length; i++) { var pz = N.povrsi[i]; if (pz.jac === 2 && Math.abs(pz.x0 - s.x) < 70 && Math.abs(pz.y0 - s.y) < 40) { ceka2 = 6; break; } }
    if (ef.kljun > 0) { ef.kljun--; if (!ceka2) ceka2 = 7; }
    if (!ceka2 && N.tez === 'L' && s.tlo && s.pov === -1) { for (i = 0; i < N.loze.length; i++) if (!s.lz[i].length && Math.abs(N.loze[i].x - s.x) < 60 && Math.abs(N.loze[i].yTla - s.y) < 30) ceka2 = 8;
      for (i = 0; i < N.ovce.length; i++) if (Math.abs(s.ov[i * 2] - s.x) < 90 && Math.abs(N.ovce[i].y - s.y) < 30) ceka2 = s.lik === 'mracko' ? 9 : 10; }
    if (ef.nalT > 0) { ef.nalT--; if (!ceka2 && s.lik === 'mracko' && s.nal <= S.NAL.prag) ceka2 = 11; }
    if (ef.splavT > 0) { ef.splavT--; if (!ceka2 && (ef.splav === 1) === (s.lik === 'mracko')) ceka2 = 11 + ef.splav; }
    if (ef.nemoze > 0) { ef.nemoze--; if (!ceka2) ceka2 = N.dvoje ? 15 : 14; }
    if (!ceka2 && N.dvoje && s.tlo && !s.kraj) { if (Math.abs(s.x - N.cilj.x) < 40 && Math.abs(s.y - N.cilj.y) < 30 && Math.abs(s.ox - N.cilj.x) >= 44) ceka2 = 16; else if (N.tez === 'L') for (i = 0; i < N.ploce.length; i++) if (Math.abs(N.ploce[i].x - s.x) < 20 && Math.abs(N.ploce[i].y - s.y) < 4) ceka2 = 17; }
    if (!ceka2 && ef.kapakT > 0) ceka2 = 20 + ef.kapak + (s.kap >> ef.kapak & 1 ? 100 : 0);
    var novo = s.srca + '|' + br + '|' + s.lik + '|' + ceka2;
    if (novo === hudStaro) return; hudStaro = novo;
    $('h-srca').innerHTML = srca(s.srca); $('h-zvezde').innerHTML = zvezde(br);
    $('l-plavka').classList.toggle('aktivan', s.lik === 'plavka'); $('l-mracko').classList.toggle('aktivan', s.lik === 'mracko');
    $('l-plavka').setAttribute('aria-pressed', s.lik === 'plavka'); $('l-mracko').setAttribute('aria-pressed', s.lik === 'mracko');
    var p = $('h-poruka'); p.hidden = !ceka2; if (ceka2) p.textContent = ceka2 >= 20 ? porukaKapak(ef.kapak) : PORUKE[ceka2];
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
    // Главно дугме добија фокус да тастатура ради. На таблама које искоче усред игре („Браво!”, „Срца су потрошена”) тек после
    // мало времена: дете које баш тад лупа по размаку иначе би таблу прескочило а да је и не види.
    var b = okvir.querySelector('.glavno'); clearTimeout(cekaFokus);
    function fokus() { if (stanje === ime && b && b.isConnected) { try { b.focus({ preventScroll: true }); } catch (e) { } } }
    if (b && !document.body.classList.contains('dodir')) { if (ime === 'kraj' || ime === 'srca') { try { if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); } catch (e) { } cekaFokus = setTimeout(fokus, 700); } else fokus(); }
  }
  function dugmeZvuk() { return '<button class="dugme malo" type="button" data-a="zvuk" aria-pressed="' + zapis.zvuk + '">Звук: ' + (zapis.zvuk ? 'укључен' : 'искључен') + '</button>'; }
  function tablaPocetak() {
    N = null; s = null; radi = false;
    var sv = zapis.svet, h = '<a class="t-nazad" href="../telograd/igre/"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg><span>Игре</span></a><h1>Дуга преко крова</h1>';
    h += '<div class="t-red"><div class="t-tez" role="group" aria-label="Тежина">' + S.TEZINE.map(function (t) { return '<button type="button" data-a="tez:' + t + '" aria-pressed="' + (zapis.tez === t) + '">' + IME_T[t] + '</button>'; }).join('') + '</div>';
    h += '<button class="dugme malo" type="button" data-a="album">Албум ' + zapis.album.length + '/' + NV.length + '</button>' + dugmeZvuk() + '</div>';
    h += '<div class="t-svet" role="group" aria-label="Свет">' + (sv >= 4 ? '<button type="button" class="jos" data-a="svet:3" aria-label="Светови 1 до 4">‹ 1–4</button>' : '') + Nivoi.svetovi.map(function (ime, i) { return (i >> 2) !== (sv >> 2) ? '' : '<button type="button" data-a="svet:' + i + '" aria-pressed="' + (sv === i) + '">' + (i + 1) + '. ' + esc(ime) + '</button>'; }).join('') + (sv < 4 && Nivoi.svetovi.length > 4 ? '<button type="button" class="jos" data-a="svet:4" aria-label="Светови 5 до ' + Nivoi.svetovi.length + '">5–' + Nivoi.svetovi.length + ' ›</button>' : '') + '</div>';
    h += '<div class="nivoi">' + NV.map(function (n, i) { if ((n.svet || 0) !== sv) return ''; return '<button class="nivo" type="button" data-a="nivo:' + i + '"><span class="br">' + brU(i) + '</span><b>' + esc(n.ime) + '</b><span class="zv" aria-label="' + zapis.zv[zapis.tez][i] + ' од 3 звездице">' + zvezde(zapis.zv[zapis.tez][i]) + '</span></button>'; }).join('') + '</div>';
    h += '<p class="t-kako">' + (document.body.classList.contains('dodir') ? 'Лево су дугмад за кретање, десно је скок. Додирни сличицу детета да замениш лика.' : 'Стрелице или A и D за кретање, размак за скок. Тастери 1 и 2 или клик на сличицу мењају лика.') + '</p>';
    pokazi('pocetak', h);
  }
  // редни број нивоа у целој игри, исти на картици, у уводу и на паузи
  function brU(i) { return i + 1; }
  function otvori(i) {
    ni = i; zapis.svet = NV[i].svet || 0; N = S.napravi(NV[i], zapis.tez); s = S.pocetno(N);
    ef.m = 0; ef.t = 0; ef.hod = 0; ef.cestice = []; ef.pratilac = null; ef.krajT = 0; ef.mrtavT = 0; ef.gled = .66; ef.mala = 0; ef.okret = 0; ef.kapakT = 0; ef.nalT = 0; ef.splavT = 0; ef.nemoze = 0; ef.kljun = 0; ef.nalZ = 0; ef.linije = {}; ef.zraci = []; ef.dugaT = undefined; ef.tStaro = undefined; hudStaro = '';
    mere(); kamera(true); crtaj();
    var n = NV[i], h = '<h2>' + brU(i) + '. ' + esc(n.ime) + '</h2><p class="t-pod">' + esc(Nivoi.svetovi[n.svet || 0]) + ', ' + IME_T[zapis.tez].toLowerCase() + '</p>';
    h += '<div class="t-uz"><div class="t-druzina"><figure><canvas data-lik="plavka" width="148" height="148"></canvas>Плавка, дан</figure><figure><canvas data-lik="mracko" width="148" height="148"></canvas>Мрачко, ноћ</figure></div>';
    h += '<div class="t-tata"><b>Тата Светослав каже:</b><p>' + esc(n.uvod[0]) + '</p><p>' + esc(n.uvod[1]) + '</p></div></div>';
    h += '<div class="t-red"><button class="dugme glavno" type="button" data-a="kreni">Крени</button><button class="dugme malo" type="button" data-a="nivoi">Нивои</button></div>';
    pokazi('uvod', h);
  }
  function pocni() { tabla.hidden = true; stanje = 'igra'; koren.dataset.stanje = 'igra'; $('hud').hidden = false; $('komande').hidden = false; hud(); kreni(); }
  function pauza() {
    if (stanje !== 'igra') return; stani();
    pokazi('pauza', '<h2>Пауза</h2><p class="t-nivo">Ниво ' + brU(ni) + ': ' + esc(NV[ni].ime) + '</p><p class="t-pod">' + esc(Nivoi.svetovi[NV[ni].svet || 0]) + ', ' + IME_T[zapis.tez].toLowerCase() + '</p><div class="t-red"><button class="dugme glavno" type="button" data-a="nastavi">Настави</button><button class="dugme" type="button" data-a="ponovo">Поново</button><button class="dugme" type="button" data-a="nivoi">Нивои</button></div><div class="t-red">' + dugmeZvuk() + '</div>');
  }
  function nastavi() { if (stanje !== 'pauza') return; pocni(); }
  function tablaSrca() {
    stani();
    pokazi('srca', '<h2>Срца су потрошена</h2><p class="t-pod">Ниво креће испочетка, а звездице се скупљају поново.</p><div class="t-red"><button class="dugme glavno" type="button" data-a="ponovo">Поново</button><button class="dugme" type="button" data-a="nivoi">Нивои</button></div>');
  }
  function zavrsi() {
    stani();
    var br = S.brojZvezda(s.zvezde), n = NV[ni], t = zapis.tez, novPrijatelj = zapis.album.indexOf(n.prijatelj) < 0;
    zapis.zv[t][ni] = Math.max(zapis.zv[t][ni], br); zapis.presao[t][ni] = 1; if (novPrijatelj) zapis.album.push(n.prijatelj); sacuvaj();
    var h = '<h2>Браво!</h2><div class="t-zv" aria-label="' + br + ' од 3 звездице">' + zvezde(br) + '</div>';
    h += '<div class="t-uz"><div class="t-prij"><canvas data-prij="' + n.prijatelj + '" width="184" height="160"></canvas><p><b>' + esc(Nivoi.prijatelji[n.prijatelj]) + '</b><br>' + (novPrijatelj ? 'Нов пријатељ у албуму.' : 'Већ је у албуму.') + '</p></div>';
    h += '<div class="t-tata"><b>Прича за маму Сунчицу:</b><p>' + esc(n.prica) + '</p></div></div>';
    h += '<div class="t-red">' + (ni + 1 < NV.length ? '<button class="dugme glavno" type="button" data-a="sledeci">Следећи ниво</button>' : '') + '<button class="dugme' + (ni + 1 < NV.length ? '' : ' glavno') + '" type="button" data-a="nivoi">Нивои</button><button class="dugme" type="button" data-a="ponovo">Поново</button></div>';
    if (ni + 1 === NV.length) h += '<p class="t-kako">Ово је крај ' + (['првог', 'другог', 'трећег', 'четвртог', 'петог', 'шестог', 'седмог', 'осмог'][n.svet || 0] || 'овог') + ' света' + (n.id === 'susret' ? ' и целе игре. Дан и ноћ су се срели.' : '.') + '</p>';
    pokazi('kraj', h);
  }
  // албум: по дванаест пријатеља на страни (три света), да слике и имена не буду ситни. Отвара се на страни изабраног света.
  function tablaAlbum(str) {
    var PO = 12, br = Math.ceil(NV.length / PO); if (str === undefined) str = Math.floor(zapis.svet / 3); str = izmedju(str | 0, 0, br - 1);
    var h = '<h2>Албум пријатеља' + (br > 1 ? ', ' + (str + 1) + '. страна' : '') + '</h2><div class="album">' + NV.slice(str * PO, str * PO + PO).map(function (n) { var ima = zapis.album.indexOf(n.prijatelj) >= 0; return '<figure class="' + (ima ? '' : 'nema') + '"><canvas data-prij="' + n.prijatelj + '"' + (ima ? '' : ' data-nema="1"') + ' width="184" height="160"></canvas>' + (ima ? esc(Nivoi.prijatelji[n.prijatelj]) : 'Још чека') + '</figure>'; }).join('') + '</div>';
    h += '<div class="t-red"><button class="dugme glavno" type="button" data-a="nivoi">Нивои</button>' + (br > 1 ? '<button class="dugme" type="button" data-a="album:' + ((str + 1) % br) + '">' + ((str + 1) % br + 1) + '. страна</button>' : '') + '</div>';
    pokazi('album', h);
  }
  // сличице на таблама и на дугмадима за замену. VEL: увећање и место малих пријатеља у сличици.
  var VEL = { medena: [1.45, 46, 76], cvrcak: [2.1, 40, 72], zaba: [1.9, 46, 74], slepimis: [1.2, 44, 76], pufnica: [1.7, 34, 72],
    zec: [1.5, 40, 74], slavuj: [1.6, 40, 80], leptir: [1.1, 34, 76], srna: [1.2, 38, 77],
    vetruska: [1.25, 46, 90], paucic: [1.05, 50, 77], lasta: [1.35, 48, 82], roda: [1.08, 42, 76],
    saran: [1.5, 44, 74], snesko: [.72, 46, 77], vodenkos: [1.7, 42, 72], visibaba: [1.35, 45, 80],
    macka: [1.45, 48, 76], meda: [1.45, 45, 76], labud: [1.5, 45, 76], petao: [1.45, 48, 77],
    bumbar: [1.5, 46, 82], merac: [1.25, 46, 70], jagnje: [1.7, 40, 80], guster: [1.5, 46, 76],
    konjic: [1.45, 42, 84], vidra: [1.45, 48, 84], kivi: [1.7, 36, 80], vecernjaca: [.82, 64, 88] };
  function slicice() {
    Crtez.paleta(0);
    Array.prototype.forEach.call(document.querySelectorAll('canvas[data-lik]'), function (c) {
      var q = c.getContext('2d'), kk = c.width / 46; q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, c.width, c.height); q.setTransform(kk, 0, 0, kk, 0, 0);
      try { Crtez.lik(q, c.dataset.lik, 23, 44, { smer: 1, poza: 'mase', hod: .3 }); } catch (e) { }
    });
    Array.prototype.forEach.call(document.querySelectorAll('canvas[data-prij]'), function (c) {
      var q = c.getContext('2d'), kk = c.width / 92, ko = c.dataset.prij; q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, c.width, c.height); q.setTransform(kk, 0, 0, kk, 0, 0);
      try {
        if (c.dataset.nema) { q.fillStyle = '#8f88a8'; q.font = '800 44px "Shantell Sans",sans-serif'; q.textAlign = 'center'; q.fillText('?', 46, 56); }
        else if (ko === 'jez') { q.translate(46, 62); q.scale(2.4, 2.4); Crtez.jez(q, -2, 0, 1, false, false, 0, false); }
        else if (VEL[ko]) { q.translate(VEL[ko][1], VEL[ko][2]); q.scale(VEL[ko][0], VEL[ko][0]); Crtez.prijatelj(q, ko, 0, 0, 0.4, 0); }
        else Crtez.prijatelj(q, ko, 46, 74, 0.4, 0);
      } catch (e) { }
    });
    [['l-plavka', 'plavka'], ['l-mracko', 'mracko']].forEach(function (p) {
      var c = $(p[0]).querySelector('canvas'), q = c.getContext('2d'); q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, 96, 96); q.setTransform(3.3, 0, 0, 3.3, 0, 0);
      try { Crtez.lik(q, p[1], 14.5, 47, { smer: 1, poza: '' }); } catch (e) { }
    });
  }
  Crtez.kadStigne = function () { slicice(); if (!radi) crtaj(); };

  okvir.addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('[data-a]') : null; if (!b) return;
    var a = b.dataset.a; Zvuk.t('klik');
    if (a.indexOf('tez:') === 0) { zapis.tez = a.slice(4); sacuvaj(); tablaPocetak(); }
    else if (a.indexOf('svet:') === 0) { zapis.svet = +a.slice(5) || 0; sacuvaj(); tablaPocetak(); }
    else if (a.indexOf('nivo:') === 0) otvori(+a.slice(5));
    else if (a === 'album') tablaAlbum(); else if (a.indexOf('album:') === 0) tablaAlbum(+a.slice(6));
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
    else if (c === 'Digit1' || c === 'Numpad1') zameni('plavka');
    else if (c === 'Digit2' || c === 'Numpad2') zameni('mracko');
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
    [['l-plavka', 'plavka'], ['l-mracko', 'mracko']].forEach(function (p) {
      $(p[0]).addEventListener('pointerdown', function (e) { zameni(p[1]); e.preventDefault(); });
      $(p[0]).addEventListener('keydown', function (e) { if (e.code === 'Enter') zameni(p[1]); });
    });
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
      for (var i = 0; i < ulazi.length; i++) for (var j = 0; j < ulazi[i][1]; j++) { var m = ulazi[i][0]; korakIgre({ l: m & 1, d: m & 2, s: m & 4, z: m & 8 ? 1 : 0 }); if (crt !== false) crtaj(); n++; }
      return { slika: n, kraj: s.kraj, mrtav: s.mrtav, srca: s.srca, zvezde: S.brojZvezda(s.zvezde), padova: s.padova, x: s.x, greske: greske.slice(), stanje: stanje };
    },
    tabla: function (ime) { if (ime === 'kraj') zavrsi(); else if (ime === 'srca') tablaSrca(); else if (ime === 'pauza') pauza(); else if (ime === 'album') tablaAlbum(); else tablaPocetak(); },
    uklopi: uklopi, crtaj: crtaj, kreni: pocni, zapis: function () { return zapis; }
  };

  mere(); tablaPocetak();
})();

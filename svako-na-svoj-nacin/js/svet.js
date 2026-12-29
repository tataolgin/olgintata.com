// „Свако на свој начин”: правила игре, без слике. Исти фајл ради у прегледачу и у Node-у (провере у фасцикли alat).
// Све мере су у јединицама света: једно поље је 24, а лик је висок око 40. Корак је увек 1/60 секунде. Иде се навише: мањи y је више.
(function (root) {
  'use strict';
  var T = 24, DT = 1 / 60, POLA = 7, VIS = 34, G_GORE = 1500;
  // OSL: колико лик сме да виси преко ивице а да и даље стоји. Алат га смањује (hendikep) да провери има ли ниво решење и са резервом.
  var OSL = POLA, KOJOT = 6, REZ = 0;
  // Ружица никад не жури: хода полако и скаче кратко. Златко је брз и скаче високо.
  var LIK = {
    ruzica: { brzina: 88, skok: 388, gDole: 1500, pad: 380, ubTlo: 1100, ubVaz: 800, vidi: 1.5 * T },
    zlatko: { brzina: 135, skok: 440, gDole: 1700, pad: 420, ubTlo: 1500, ubVaz: 1000, vidi: 3.5 * T },
    // Травка: биљка под њом расте. Љубица: кола је не виде, кроз облак пролази, слика шаре на правим цветовима.
    // Белка: кад је близу леденице, појави се дуга. Жарко: запали грање, па топао ваздух носи навише.
    travka: { brzina: 100, skok: 395, gDole: 1500, pad: 380, ubTlo: 1200, ubVaz: 850, vidi: 1.5 * T },
    ljubica: { brzina: 96, skok: 400, gDole: 1500, pad: 380, ubTlo: 1100, ubVaz: 850, vidi: 0 },
    belka: { brzina: 115, skok: 405, gDole: 1550, pad: 400, ubTlo: 1300, ubVaz: 900, vidi: 1.5 * T },
    zarko: { brzina: 142, skok: 425, gDole: 1650, pad: 420, ubTlo: 1500, ubVaz: 1000, vidi: 1.5 * T }
  };
  var STAB_P = 19, STAB_RAST = 0.75, SARA_R = 84, LED_R = 64, VATRA_P = 21, DIZE = 135;
  var TEZINE = ['L', 'S', 'T'];
  // Ружичина светлост: док стоји, шири се од R0 до R1 за нешто више од секунде. R0 је мањи од њене висине, па степеник не може да пробуди у ходу; кад крене, полако се скупља.
  var R0 = 14, R1 = 134, RAST = (R1 - R0) / 80, PAD = (R1 - R0) / 200;
  var ODB_X = 115, ODB_Y = 380, ZAK = 12, OPECE = 72; // Белкино одбијање од снежног зида (у страну, навише, колико слика не слуша смер) и колико слика у подне без хлада
  var MACE_P = 24, MACE_K = 1.25; // маче: са колико иде за Ружицом кад му приђе, и колико брже од ње понавља њен пут
  var KOLA_P = 25, KOLA_V = 52; // пола ширине сена на колима и висина сена изнад пута
  // Трећи успон, друга тура (29-32). SADI: колико слика Травка мирује на леји док не посади. Медена: брзина по тежини, колико слика опрашује.
  // Сунцокрет: колико степени у слици окреће главу ка Златку (по тежини) и назад ка небу, докле је глава „равна”, докле види Златка. Сенка: докле светло баца сенку (у пољима).
  var SADI = 30, PCELA_V = { L: 150, S: 130, T: 115 }, PCELA_RADI = 24, GL_KA = { L: 0.42, S: 0.55, T: 0.7 }, GL_GORE = 0.5, GL_RAVNO = 45, GL_VID = 3.5 * T, SENKA_D = 5;
  // Трећи успон, трећа тура (33-36). Плод: од које висине стабљике виси, колико у страну и испод листа, колико слика зри у Ружичиној светлости, како пада.
  var PLOD_H = 36, PLOD_D = 48, PLOD_Y = 24, ZRI = 50, PLOD_G = 900;
  // Плоча: колико близу мора да приђе Белка да је обели и колико слика се црна плоча греје на сунцу док над њом не крене топао ваздух.
  var PLOCA_R = 64, GREJE = 75;
  // Рој: брзина по тежини, одакле осети Љубицу, колико бежи од Златка и од жуте лампе, колико близу мора бити да је омете, којом брзином бежи, колико је успори. Жута лампа: колико слика гори.
  var ROJ_V = { L: 40, S: 50, T: 60 }, ROJ_VOLI = 156, ROJ_BEZI = 84, ROJ_LAMPA = 120, ROJ_R = 26, ROJ_BEG = 200, ROJ_SPORO = 0.4, ZL_GORI = { L: -1, S: 900, T: 600 };
  // Призма: колико близу мора да прође Белка да је призма претвори у једну боју и колико слика та боја траје. Бела лампа је одмах враћа у Белку.
  var PRIZMA_R = 22, PRIZMA_TRAJE = { L: -1, S: 960, T: 600 };

  // ---------- градња нивоа ----------
  // opis.gradi(g) зове алатке испод. Свака прима и samo: 'L', 'LS', 'ST'... (на којим тежинама постоји). Ред 0 је врх.
  function napravi(opis, tez) {
    var w = opis.sirina || 15, h = opis.visina;
    var N = { id: opis.id, tez: tez, w: w, h: h, W: w * T, H: h * T, polja: new Uint8Array(w * h), povrsi: [], magleni: [], kola: [], zuto: [], magla: [], zvezde: [], stab: [], cvece: [], led: [], vatre: [], kopriva: [], oblaci: [], sneg: [], hlad: [], svece: [], macad: [], oznake: {},
      znaci: [], ukrasi: [], cilj: null, pocetak: null, likovi: opis.likovi.slice(), podne: opis.podne ? opis.podne[tez].map(function (x) { return Math.round(x * 60); }) : null, mrak: opis.mrak ? 1 : 0, seva: opis.seva ? Math.round(opis.seva[tez] * 60) : 0, svGori: tez === 'L' ? -1 : tez === 'S' ? 1200 : 720, traje: tez === 'T' ? (opis.traje || 420) : -1, opis: opis,
      stabCeka: tez === 'L' ? 200 : tez === 'S' ? 110 : 55, stabPad: (tez === 'L' ? 8 : tez === 'S' ? 11 : 14) / 60, sara: tez === 'T' ? 420 : tez === 'S' ? 900 : -1,
      duga: tez === 'L' ? 540 : tez === 'S' ? 340 : 230, gori: tez === 'L' ? -1 : tez === 'S' ? 600 : 380 };
    N.stene = []; N.leje = []; N.sad = -1; N.pup = []; N.pcela = null; N.glave = []; N.stvari = []; N.fenjeri = []; N.senke = []; N.plod = opis.plod ? opis.plod[tez] * T : 0; N.ploce = []; N.rojevi = []; N.zlampe = []; N.prizme = []; N.prizmaTraje = PRIZMA_TRAJE[tez]; N.rojV = ROJ_V[tez]; N.zlGori = ZL_GORI[tez];
    function ima(o) { return !o || !o.samo || o.samo.indexOf(tez) >= 0; }
    function povrs(p) { p.i = N.povrsi.length; N.povrsi.push(p); return p; }
    var g = {
      t: tez, T: T,
      tlo: function (r) { for (var c = 0; c < w; c++) for (var q = r; q < h; q++) N.polja[q * w + c] = 1; },
      blok: function (c0, c1, r0, r1, o) { if (!ima(o)) return; for (var c = c0; c <= c1; c++) for (var q = r0; q <= r1; q++) N.polja[q * w + c] = 1; if (o && o.tag) N.oznake[o.tag] = { i: -1, x0: c0 * T, x1: (c1 + 1) * T, y: r0 * T }; },
      // полица: стоји се на њој, а одоздо се кроз њу пролази. vrsta: 'stena', 'put', 'trava'
      polica: function (c0, c1, r, o) { if (ima(o)) povrs({ x0: c0 * T, x1: (c1 + 1) * T, y: r * T, kad: 0, vrsta: (o && o.vrsta) || opis.polica || 'stena', tag: o && o.tag }); },
      // маглени степеник: постоји тек кад га Ружичина светлост дотакне
      magleni: function (c0, c1, r, o) { if (!ima(o)) return; var p = povrs({ x0: c0 * T, x1: (c1 + 1) * T, y: r * T, kad: 1, vrsta: 'magleni', mi: N.magleni.length, tag: o && o.tag }); N.magleni.push(p.i); },
      // кола са сеном: возе од колоне a до колоне b по путу у реду r. Стану кад виде дете; сено је тада степеник.
      kola: function (a, b, r, o) {
        if (!ima(o)) return; o = o || {};
        var brz = (o.brz || 1) * (tez === 'T' ? 78 : tez === 'S' ? 62 : 46);
        var K = { a: a * T + KOLA_P + 4, b: (b + 1) * T - KOLA_P - 4, y: r * T, brz: brz, smer: o.smer || 1, x: (o.x === undefined ? a + 1 : o.x) * T + T / 2 };
        K.pov = povrs({ x0: K.x - KOLA_P + 3, x1: K.x + KOLA_P - 3, y: K.y - KOLA_V, kad: 2, vrsta: 'seno', ki: N.kola.length }).i;
        N.kola.push(K);
      },
      // облак: за све је чврст (на њему се стоји, одоздо се не пролази), само Љубица кроз њега пролази
      oblak: function (c0, c1, r0, r1, o) { if (!ima(o)) return; for (var c = c0; c <= c1; c++) for (var q = r0; q <= r1; q++) N.polja[q * w + c] = 2; N.oblaci.push({ c0: c0, c1: c1, r0: r0, r1: r1 }); if (o && o.tag) N.oznake[o.tag] = { i: -1, x0: c0 * T, x1: (c1 + 1) * T, y: r0 * T }; },
      // Трећи успон. Снежни зид: Чврст је за све; Белка се у ваздуху од њега одбије као лопта. Редови r0..r1 су цела поља.
      sneg: function (c, r0, r1, o) { if (!ima(o)) return; for (var q = r0; q <= r1; q++) N.polja[q * w + c] = 3; N.sneg.push({ c: c, r0: r0, r1: r1 }); if (o && o.tag) N.oznake[o.tag] = { i: -1, x0: c * T, x1: (c + 1) * T, y: r0 * T }; },
      // хлад под дрветом, три поља изнад полице у реду r
      hlad: function (c0, c1, r, o) { if (ima(o)) N.hlad.push({ x0: c0 * T, x1: (c1 + 1) * T, y0: (r - 3) * T, y1: r * T }); },
      // свећа: Жарко је упали додиром, па светли око себе (правила кретања не мења)
      sveca: function (c, r, o) { if (ima(o)) N.svece.push({ x: c * T + T / 2, y: r * T, tag: o && o.tag }); },
      // маче које иде Ружичиним трагом, али само кроз њену светлост; мора да стигне до циља
      mace: function (c, r, o) { if (ima(o)) N.macad.push({ x: c * T + T / 2, y: r * T, iza: 20 + 20 * N.macad.length }); },
      // стабљика: лист на ком се стоји. Док на њему стоји Травка, расте до max; кад сиђе, полако се спушта.
      stab: function (c, r, max, o) { if (!ima(o)) return; var x = c * T + T / 2, B = { x: x, y: r * T, max: max * T };
        B.pov = povrs({ x0: x - STAB_P, x1: x + STAB_P, y: r * T, kad: 3, vrsta: 'list', bi: N.stab.length, tag: o && o.tag }).i; N.stab.push(B); },
      // цвет: мала полица. Лажни (prav = 0) увене чим се на њега стане. Љубица на правим слика шаре.
      cvet: function (c0, c1, r, prav, o) { if (!ima(o)) return; var p = povrs({ x0: c0 * T, x1: (c1 + 1) * T, y: r * T, kad: 4, vrsta: 'cvet', ci: N.cvece.length, prav: prav ? 1 : 0, tag: o && o.tag }); N.cvece.push(p.i); },
      // леденица у (c, r); док је Белка близу ње, од колоне d0 до d1 у реду dr стоји дуга по којој се хода
      ledenica: function (c, r, d0, d1, dr, o) { if (!ima(o)) return; var L = { x: c * T + T / 2, y: r * T };
        L.pov = povrs({ x0: d0 * T, x1: (d1 + 1) * T, y: dr * T, kad: 5, vrsta: 'duga', li: N.led.length, tag: o && o.tag }).i; N.led.push(L); },
      // 34. плоча: полица која је бела или црна. Жарко је стајањем начађави, Белка је близином обели. Црна се на сунцу угреје и над њом је стуб топлог ваздуха (као над ватром).
      ploca: function (c0, c1, r, vis, o) { if (!ima(o)) return; var p = povrs({ x0: c0 * T, x1: (c1 + 1) * T, y: r * T, kad: 0, vrsta: 'ploca', ri: N.ploce.length, tag: o && o.tag });
        N.vatre.push({ x: (c0 + c1 + 1) * T / 2, y: r * T, vis: vis * T, tag: o && o.tag, ri: N.ploce.length }); N.ploce.push({ pov: p.i, vt: N.vatre.length - 1, crna: o && o.crna ? 1 : 0, x: (c0 + c1 + 1) * T / 2, y: r * T }); },
      // 35. рој код плавичасте лампе (лебди поље изнад места) и жута лампа на стубу (светло је поље и по изнад места); пали је Златко додиром.
      roj: function (c, r, o) { if (ima(o)) N.rojevi.push({ x: c * T + T / 2, y: r * T - T, tag: o && o.tag }); },
      zlampa: function (c, r, o) { if (ima(o)) N.zlampe.push({ x: c * T + T / 2, y: r * T, sy: r * T - 1.5 * T, tag: o && o.tag }); },
      // 36. призма (lik: у које дете претвара; 'belka' је бела лампа). Виси у висини тела, 0,7 поља изнад места.
      prizma: function (c, r, lik, o) { if (ima(o)) N.prizme.push({ x: c * T + T / 2, y: r * T - 0.7 * T, lik: lik, tag: o && o.tag }); },
      // грање на реду r; кад га Жарко запали, изнад њега се vis поља диже топао ваздух
      vatra: function (c, r, vis, o) { if (ima(o)) N.vatre.push({ x: c * T + T / 2, y: r * T, vis: vis * T, tag: o && o.tag }); },
      // коприва на полици: ко на њу стане, изгуби срце
      stena: function (c0, c1, r0, r1, o) { if (!ima(o)) return; g.blok(c0, c1, r0, r1, o); N.stene.push({ x0: c0 * T, x1: (c1 + 1) * T, y0: r0 * T, y1: (r1 + 1) * T }); },
      // 29. леја: мека земља на којој се стоји. Где Травка на њој стане и сачека, никне стабљика (једна у исти мах) и расте највише max поља.
      leja: function (c0, c1, r, max, o) { if (!ima(o)) return; var p = povrs({ x0: c0 * T, x1: (c1 + 1) * T, y: r * T, kad: 0, vrsta: 'zemlja', ei: N.leje.length, tag: o && o.tag }); N.leje.push({ pov: p.i, max: max * T });
        if (N.sad < 0) N.sad = povrs({ x0: 0, x1: 0, y: 0, kad: 6, vrsta: 'list', tag: 'sad' }).i; },
      // 30. пупољак: затворен је и кроз њега се пролази; кад га Медена опраши, отвори се у цвет на ком се стоји. pcela: где Медена чека на почетку.
      pupoljak: function (c0, c1, r, o) { if (!ima(o)) return; var p = povrs({ x0: c0 * T, x1: (c1 + 1) * T, y: r * T, kad: 7, vrsta: 'cvet', ui: N.pup.length, tag: o && o.tag }); N.pup.push(p.i); },
      pcela: function (c, r) { N.pcela = { x: c * T + T / 2, y: r * T - 10 }; },
      // 31. сунцокрет: глава је полица само док гледа у небо. Окреће се ка Златку кад га види.
      suncokret: function (c0, c1, r, o) { if (!ima(o)) return; var p = povrs({ x0: c0 * T, x1: (c1 + 1) * T, y: r * T, kad: 8, vrsta: 'glava', gi: N.glave.length, tag: o && o.tag }); N.glave.push(p.i); },
      // 32. играчка која баца сенку (c је средина, r њен врх, w ширина у пољима) и фењер који се њише (увек гори)
      stvar: function (c, r, w, o) { if (ima(o)) N.stvari.push({ x: c * T + T / 2, y: r * T, w: w * T, tag: o && o.tag, lik: o && o.lik }); },
      fenjer: function (c, r, amp, per, o) { if (ima(o)) N.fenjeri.push({ x: c * T + T / 2, y: r * T, amp: amp * T, per: Math.round(per * 60), tag: o && o.tag }); },
      kopriva: function (c0, c1, r, o) { if (ima(o)) N.kopriva.push({ x0: c0 * T, x1: (c1 + 1) * T, y: r * T }); },
      // жуто поље (жито, сунцокрети): жуто на жутом се не види, па кола ту не стају
      zuto: function (c0, c1, r, vis, o) { if (ima(o)) N.zuto.push({ x0: c0 * T, x1: (c1 + 1) * T, y0: (r - (vis || 2)) * T, y1: r * T }); },
      // магла: појас између два реда (само слика и видљивост, правила не мења)
      magla: function (r0, r1) { N.magla.push({ y0: r0 * T, y1: r1 * T }); },
      // звездица: kad 0 се скупља додиром; kad 1 је изгубљено маче, које нађе Ружичина светлост
      zvezda: function (c, r, kad, o) { if (ima(o)) N.zvezde.push({ x: c * T + T / 2, y: r * T + T / 2, kad: kad || 0 }); },
      znak: function (c, rTla, lik, o) { if (ima(o || { samo: 'L' })) N.znaci.push({ x: c * T + T / 2, y: rTla * T, lik: lik }); },
      ukras: function (vrsta, c, rTla, v) { N.ukrasi.push({ vrsta: vrsta, x: c * T + T / 2, y: rTla * T, v: v || 0 }); },
      cilj: function (c, rTla, ko) { N.cilj = { x: c * T + T / 2, y: rTla * T, ko: ko }; },
      pocetak: function (c, rTla) { N.pocetak = { x: c * T + T / 2, y: rTla * T }; }
    };
    opis.gradi(g);
    // 32. сенке: за сваки пар (светло, играчка) ближи од SENKA_D поља једна полица. Светло је пола поља изнад свог места. Сенка је двапут даље од светла него играчка и двапут шира.
    var svetla = [];
    N.svece.forEach(function (S, i) { svetla.push({ x: S.x, y: S.y - T / 2, sv: i, tag: S.tag }); }); N.vatre.forEach(function (V, i) { svetla.push({ x: V.x, y: V.y - T / 2, vt: i, tag: V.tag }); }); N.fenjeri.forEach(function (F, i) { svetla.push({ x: F.x, y: F.y, fe: i, tag: F.tag }); });
    svetla.forEach(function (Lz) { N.stvari.forEach(function (St) {
      var dx = St.x - Lz.x, dy = St.y - Lz.y; if (dx * dx + dy * dy > SENKA_D * T * SENKA_D * T) return;
      var cx = 2 * St.x - Lz.x, cy = 2 * St.y - Lz.y; if (cx < 0 || cx > N.W || cy < T || cy >= (N.h - 2) * T) return;
      var p = povrs({ x0: cx - St.w, x1: cx + St.w, y: cy, kad: 9, vrsta: 'senka', sv: Lz.sv, vt: Lz.vt, fe: Lz.fe, cx: cx, pw: St.w, tag: St.tag + '-' + Lz.tag }); N.senke.push(p.i); }); });
    return N;
  }

  function cvrsto(N, c, r, lik) { if (c < 0 || c >= N.w) return true; if (r < 0) return false; if (r >= N.h) return true; var v = N.polja[r * N.w + c]; return v === 1 || v === 3 || (v === 2 && lik !== 'ljubica'); }
  function jeSneg(N, c, r) { return c >= 0 && c < N.w && r >= 0 && r < N.h && N.polja[r * N.w + c] === 3; }
  function slobodno(N, x0, y0, x1, y1) { var d = Math.sqrt((x1 - x0) * (x1 - x0) + (y1 - y0) * (y1 - y0)), n = Math.max(1, Math.ceil(d / 5)); for (var k = 0; k <= n; k++) { var c = Math.floor((x0 + (x1 - x0) * k / n) / T), r = Math.floor((y0 + (y1 - y0) * k / n) / T); if (c >= 0 && c < N.w && r >= 0 && r < N.h && N.polja[r * N.w + c]) return false; } return true; }
  // Меденин пут: низ пупољака од цвета до цвета (преко ишараних и преко оних које је већ отварала) до најближег ишараног затвореног; празан ако пута нема
  function pcelaPut(N, s, x, y) {
    var cv = [], dd = [], pre = [], got = [], nb = N.pup.length, i, u, nd, p, put = [];
    function duz(a, b, c, d) { return Math.sqrt((a - c) * (a - c) + (b - d) * (b - d)); }
    for (i = 0; i < nb; i++) { p = N.povrsi[N.pup[i]]; cv.push(s.ps[i] !== 0 || s.pz[i] ? [(p.x0 + p.x1) / 2, p.y - 10] : null); dd.push(1e9); pre.push(-1); got.push(0); }
    for (i = 0; i < nb; i++) if (cv[i] && slobodno(N, x, y, cv[i][0], cv[i][1])) dd[i] = duz(cv[i][0], cv[i][1], x, y);
    for (;;) {
      u = -1; for (i = 0; i < nb; i++) if (!got[i] && dd[i] < 1e9 && (u < 0 || dd[i] < dd[u])) u = i;
      if (u < 0) return put; got[u] = 1;
      if (!s.pu[u] && s.ps[u] !== 0) { while (u >= 0) { put.unshift(u); u = pre[u]; } return put; }
      for (i = 0; i < nb; i++) if (!got[i] && cv[i] && slobodno(N, cv[u][0], cv[u][1], cv[i][0], cv[i][1])) { nd = dd[u] + duz(cv[i][0], cv[i][1], cv[u][0], cv[u][1]); if (nd < dd[i]) { dd[i] = nd; pre[i] = u; } }
    }
  }
  function uHladu(N, x, y) { for (var i = 0; i < N.hlad.length; i++) { var h = N.hlad[i]; if (x >= h.x0 && x <= h.x1 && y > h.y0 && y <= h.y1 + 1) return true; } return false; }
  function uOblaku(N, x, y) { for (var c = Math.floor((x - POLA + 1) / T); c <= Math.floor((x + POLA - 1) / T); c++) for (var r = Math.floor((y - VIS) / T); r <= Math.floor((y - 1) / T); r++) if (c >= 0 && c < N.w && r >= 0 && r < N.h && N.polja[r * N.w + c] === 2) return true; return false; }
  function uVatri(N, s, x, y) { for (var i = 0; i < N.vatre.length; i++) { var V = N.vatre[i]; if (s.vt[i] !== 0 && Math.abs(x - V.x) < VATRA_P && y <= V.y + 2 && y > V.y - V.vis) return i; } return -1; }
  function uZutom(N, x, y) { for (var i = 0; i < N.zuto.length; i++) { var z = N.zuto[i]; if (x >= z.x0 && x <= z.x1 && y > z.y0 && y <= z.y1 + 1) return true; } return false; }
  function aktivna(N, s, p) { return p.kad === 1 ? s.mt[p.mi] !== 0 : p.kad === 4 ? s.cv[p.ci] >= 0 : p.kad === 5 ? s.du[p.li] > 0 : p.kad === 3 ? s.sh[p.bi] > 0 : p.kad === 6 ? s.pa === 1 : p.kad === 7 ? s.pu[p.ui] > 0 : p.kad === 8 ? Math.abs(s.ga[p.gi]) <= GL_RAVNO : p.kad === 9 ? (p.sv !== undefined ? s.sv[p.sv] !== 0 : p.vt !== undefined ? s.vt[p.vt] !== 0 : true) : true; }
  function fenjerX(N, i, t) { var F = N.fenjeri[i]; return F.x + F.amp * Math.sin(2 * Math.PI * t / F.per); }
  // кола се померају, па се њихова површ пре сваког корака и пре цртања поставља из стања
  function postavi(N, s) { var i; for (i = 0; i < N.kola.length; i++) { var p = N.povrsi[N.kola[i].pov]; p.x0 = s.kx[i] - KOLA_P + 3; p.x1 = s.kx[i] + KOLA_P - 3; } for (i = 0; i < N.stab.length; i++) N.povrsi[N.stab[i].pov].y = N.stab[i].y - s.sh[i];
    if (N.sad >= 0) { var q = N.povrsi[N.sad]; q.x0 = s.px - STAB_P; q.x1 = s.px + STAB_P; q.y = s.py - s.ph; }
    for (i = 0; i < N.senke.length; i++) { var z = N.povrsi[N.senke[i]]; if (z.fe !== undefined) { var zx = z.cx - (fenjerX(N, z.fe, s.t) - N.fenjeri[z.fe].x); z.x0 = zx - z.pw; z.x1 = zx + z.pw; } } }
  // да ли кола i виде дете
  function vidi(N, s, i) {
    var K = N.kola[i];
    if (s.lik === 'ljubica') return false; // Љубицу нико не види целу: кола возе даље и док је на сену
    if (s.tlo && s.pov === K.pov) return true;
    if (s.y < K.y - 72 || s.y > K.y + 40) return false; // виде га и док му глава тек вири кроз пут
    if (s.lik === 'zlatko' && uZutom(N, s.x, s.y - 8)) return false;
    // Златка око примети „чак и кад гледа на другу страну”: кола га виде и испред и иза себе. Ружицу тек кад им је близу на путу.
    if (s.lik === 'zlatko') return Math.abs(s.x - s.kx[i]) < LIK.zlatko.vidi + KOLA_P - REZ;
    var d = (s.x - s.kx[i]) * s.ks[i];
    return d > -KOLA_P - 8 && d < LIK[s.lik].vidi + KOLA_P - REZ;
  }

  function pocetno(N) {
    var p = N.pocetak, s = { t: 0, x: p.x, y: p.y, vx: 0, vy: 0, lik: N.likovi[0], tlo: 1, pov: -1, kojot: 0, bafer: 0, drzi: 0, sk: 0, smer: 1, srca: 3, nepov: 0, hlad: 0, sr: R0, mir: 0,
      zvezde: 0, kraj: 0, mrtav: 0, udara: 0, zamena: 0, lop: 0, zak: 0, odb: 0, faza: 0, sunce: 0, opek: 0, fali: 0, mac: [], sv: [], kn: [], mt: [], kx: [], kv: [], ks: [], kc: [], sh: [], sc: [], cv: [], cs: [], du: [], vt: [], dog: [], pa: 0, px: 0, py: 0, ph: 0, pm: 0, pc: 0, pl: -1, pu: [], ps: [], pz: [], bx: 0, by: 0, bc: -1, br: 0, bz: 0, ga: [], ff: [0, 0], fz: [0, 0], fx: [0, 0], fy: [0, 0], fv: [0, 0], fs: -1, qc: 0, zx: [], zy: [], zp: [], rb: [], jx: [], jy: [], zl: [], roj: 0, pt: 0 };
    N.pup.forEach(function () { s.pu.push(0); s.ps.push(0); s.pz.push(0); }); N.glave.forEach(function () { s.ga.push(0); }); if (N.pcela) { s.bx = N.pcela.x; s.by = N.pcela.y; }
    N.magleni.forEach(function () { s.mt.push(0); }); N.svece.forEach(function () { s.sv.push(0); }); N.kopriva.forEach(function () { s.kn.push(0); });
    N.macad.forEach(function (M) { s.mac.push({ x: M.x, y: M.y, smer: -1, nad: 0, i: 0, zrak: 0, ide: 0, bezi: 0, sam: 0, trag: [] }); });
    N.stab.forEach(function () { s.sh.push(0); s.sc.push(0); }); N.cvece.forEach(function () { s.cv.push(0); s.cs.push(0); }); N.led.forEach(function () { s.du.push(0); }); N.vatre.forEach(function () { s.vt.push(0); });
    N.ploce.forEach(function (Pl) { s.rb.push(Pl.crna ? GREJE : 0); if (Pl.crna) s.vt[Pl.vt] = -1; });
    N.rojevi.forEach(function (R) { s.jx.push(R.x); s.jy.push(R.y); }); N.zlampe.forEach(function () { s.zl.push(0); });
    N.kola.forEach(function (K) { s.kx.push(K.x); s.kv.push(K.smer * K.brz); s.ks.push(K.smer); s.kc.push(0); });
    return s;
  }
  function kopija(s) { var n = {}; for (var k in s) n[k] = s[k]; n.mt = s.mt.slice(); n.kx = s.kx.slice(); n.kv = s.kv.slice(); n.ks = s.ks.slice(); n.kc = s.kc.slice(); n.sh = s.sh.slice(); n.sc = s.sc.slice(); n.cv = s.cv.slice(); n.cs = s.cs.slice(); n.du = s.du.slice(); n.vt = s.vt.slice(); n.sv = s.sv.slice(); n.kn = s.kn.slice(); n.pu = s.pu.slice(); n.ps = s.ps.slice(); n.pz = s.pz.slice(); n.ga = s.ga.slice(); n.ff = s.ff.slice(); n.fz = s.fz.slice(); n.fx = s.fx.slice(); n.fy = s.fy.slice(); n.fv = s.fv.slice(); n.zx = s.zx.slice(); n.zy = s.zy.slice(); n.zp = s.zp.slice(); n.rb = s.rb.slice(); n.jx = s.jx.slice(); n.jy = s.jy.slice(); n.zl = s.zl.slice(); n.mac = s.mac.map(function (m) { var q = {}; for (var k in m) q[k] = m[k]; q.trag = m.trag.slice(); return q; }); n.dog = []; return n; }

  // маче: иде Ружичиним трагом, тачку по тачку, па понавља и њене скокове. Креће се само док је у њеној светлости; ван ње седне и мјауче.
  // Кад једном скочи, скок заврши. Не скаче на степеник који је утонуо, а ако утоне под њим, врати се трагом на последњу чврсту полицу.
  function trag2(a, x, y, pov) { var n = Math.max(1, Math.round(Math.abs(x - a.x) / 1.5)), o = []; for (var i = 0; i <= n; i++) o.push([a.x + (x - a.x) * i / n, y, 1, pov]); return o; }
  function macad(N, s) {
    for (var j = 0; j < s.mac.length; j++) {
      var m = s.mac[j], Q = N.macad[j], bl = s.tlo && s.lik === 'ruzica' && Math.abs(s.y - m.y) <= 2 && Math.abs(s.x - m.x) < MACE_P;
      if (!m.nad) { if (!bl) continue; m.nad = 1; m.i = 0; m.trag = trag2(m, s.x, s.y, s.pov); s.dog.push('nasla'); continue; }
      var tr = m.trag, z = tr[tr.length - 1], k, dx, dy;
      if (Math.abs(z[0] - s.x) > 0.3 || Math.abs(z[1] - s.y) > 0.3 || z[2] !== s.tlo) tr.push([s.x, s.y, s.tlo, s.pov]);
      if (s.tlo && !m.zrak) {
        // Ружица је поред њега, или се вратила на место преко ког траг тек треба да прође: петља у трагу се прескаче
        if (bl && (tr.length - m.i) * 1.5 > Math.abs(s.x - m.x) + 12) { m.trag = tr = trag2(m, s.x, s.y, s.pov); m.i = 0; m.bezi = 0; }
        else if (s.t % 6 === 0) for (k = Math.ceil(m.i) + 1; k < tr.length - 12; k++) if (tr[k][2] && Math.abs(tr[k][0] - s.x) < 2 && Math.abs(tr[k][1] - s.y) < 1) { tr.length = k + 1; break; }
      }
      dx = m.x - s.x; dy = m.y - 8 - (s.y - 17);
      var uSv = s.lik === 'ruzica' && dx * dx + dy * dy < (s.sr - REZ) * (s.sr - REZ), i0 = Math.floor(m.i), P = tr[i0];
      function drzi(q) { return q[3] < 0 || N.povrsi[q[3]].kad !== 1 || s.mt[N.povrsi[q[3]].mi] !== 0; }
      var ide = 0;
      if (m.zrak) ide = 1;
      else if (m.bezi) ide = -1;
      else if (!drzi(P)) { m.bezi = 1; ide = -1; s.dog.push('macepada'); }
      else if (uSv && i0 < tr.length - 1 && !(s.tlo && Math.abs(s.y - m.y) <= 2 && Math.abs(s.x - m.x) < Q.iza)) {
        if (tr[i0 + 1][2]) ide = 1;
        else { for (k = i0 + 1; k < tr.length && !tr[k][2]; k++); if (k < tr.length && drzi(tr[k])) ide = 1; }
      }
      if (ide) {
        var px = m.x, n = Math.max(0, Math.min(tr.length - 1, m.i + ide * MACE_K)), a = Math.floor(n), A = tr[a], B = tr[Math.min(tr.length - 1, a + 1)], f = n - a;
        if (ide > 0 && !m.zrak && !A[2]) { m.zrak = 1; s.dog.push('maceskok'); }
        if (ide > 0 && m.zrak && A[2]) { m.zrak = 0; n = a; f = 0; }
        m.i = n; m.x = A[0] + (B[0] - A[0]) * f; m.y = A[1] + (B[1] - A[1]) * f;
        if (ide < 0) { if (n <= 0 || (A[2] && (A[3] < 0 || N.povrsi[A[3]].kad !== 1))) { m.bezi = 0; m.i = a; m.x = A[0]; m.y = A[1]; m.zrak = 0; } }
        if (Math.abs(m.x - px) > 0.2) m.smer = m.x > px ? 1 : -1;
      }
      m.ide = ide;
      if (!ide && !uSv) { if (m.sam++ % 200 === 20) s.dog.push('mjau'); } else m.sam = 0;
    }
  }
  function macadStigla(N, s) { for (var j = 0; j < s.mac.length; j++) { var m = s.mac[j], dx = m.x - s.x, dy = m.y - s.y; if (!m.nad || m.zrak || m.bezi || dx * dx + dy * dy > 4 * T * T) return false; } return true; }
  // муња у кући без струје: 0 је мрак, 1 је цела соба осветљена. Прва је после секунде и по. Један бљесак, без треперења.
  function munja(N, t) { if (!N.seva || t < 90) return 0; var f = (t - 90) % N.seva; return f < 6 ? f / 6 : f < 42 ? 1 : f < 78 ? 1 - (f - 42) / 36 : 0; }

  // Улаз: l, d (лево, десно), s (скок се држи), z (замена: 1 = друго дете, или име детета)
  function korak(N, s, u) {
    if (s.kraj || s.mrtav) return s;
    s.t++;
    var L = LIK[s.lik], i, p, K;
    postavi(N, s);
    if (s.hlad > 0) s.hlad--;
    if (s.nepov > 0) s.nepov--;
    // замена детета: тренутна, свуда, и усред скока
    if (u.z && s.hlad === 0 && N.likovi.length > 1) {
      var novi = u.z === 1 || u.z === true ? N.likovi[(N.likovi.indexOf(s.lik) + 1) % N.likovi.length] : u.z;
      if (novi !== s.lik && N.likovi.indexOf(novi) >= 0 && s.lik === 'ljubica' && uOblaku(N, s.x, s.y)) s.dog.push('ne-moze'); // у облаку може да буде само Љубица
      else if (novi !== s.lik && N.likovi.indexOf(novi) >= 0) { s.lik = novi; s.hlad = 10; s.zamena++; L = LIK[s.lik]; s.dog.push('zamena'); }
    }
    var pravac = (u.d ? 1 : 0) - (u.l ? 1 : 0);
    if (s.zak > 0) { s.zak--; pravac = 0; }
    if (s.lop && (pravac !== 0 || s.tlo)) s.lop = 0;
    // стоји ли још на нечему
    if (s.tlo) {
      var os = -2;
      if (s.pov >= 0) { p = N.povrsi[s.pov]; if (aktivna(N, s, p) && s.x >= p.x0 - OSL && s.x <= p.x1 + OSL) os = s.pov; }
      if (os === -2) {
        var r = Math.floor((s.y + 1) / T);
        if (Math.abs(s.y - r * T) <= 1 && (cvrsto(N, Math.floor((s.x - OSL + 0.5) / T), r, s.lik) || cvrsto(N, Math.floor((s.x + OSL - 0.5) / T), r, s.lik))) os = -1;
        else for (i = 0; i < N.povrsi.length; i++) { p = N.povrsi[i]; if (s.x < p.x0 - OSL || s.x > p.x1 + OSL) continue; if (Math.abs(p.y - s.y) <= 2 && aktivna(N, s, p)) { os = i; break; } }
      }
      if (os === -2) { s.tlo = 0; s.pov = -1; s.kojot = KOJOT; } else { s.pov = os; if (os >= 0) s.y = N.povrsi[os].y; }
    } else if (s.kojot > 0) s.kojot--;
    // скок: мало памти притисак пре тла и мало прашта после ивице
    if (u.s && !s.drzi) s.bafer = 7; else if (s.bafer > 0) s.bafer--;
    s.drzi = u.s ? 1 : 0;
    if (s.bafer > 0 && s.roj) { s.bafer = 0; s.dog.push('nemoze'); } // у роју Љубица не може да скочи
    if (s.bafer > 0 && (s.tlo || s.kojot > 0)) { s.vy = -L.skok; s.tlo = 0; s.pov = -1; s.kojot = 0; s.bafer = 0; s.sk = 1; s.dog.push('skok'); }
    else if (s.sk) s.sk++;
    // пуштен тастер скраћује скок, али тек после четири слике
    if (s.sk > 4 && !u.s && s.vy < -170) s.vy = -170;
    if (s.vy >= 0) s.sk = 0;
    var cilj = pravac * L.brzina * (s.roj ? ROJ_SPORO : 1), ub = (s.tlo ? L.ubTlo : L.ubVaz) * DT;
    if (s.lop) { /* лопта држи своју брзину */ } else if (s.vx < cilj) s.vx = Math.min(cilj, s.vx + ub); else if (s.vx > cilj) s.vx = Math.max(cilj, s.vx - ub);
    if (pravac) s.smer = pravac;
    var px = s.x, py = s.y, nx = s.x + s.vx * DT, c, q, r0 = Math.floor((s.y - VIS) / T), r1 = Math.floor((s.y - 1) / T);
    var udar = 0, snz = 0;
    if (s.vx > 0) { c = Math.floor((nx + POLA) / T); for (q = r0; q <= r1; q++) if (cvrsto(N, c, q, s.lik)) { if (!udar) { nx = c * T - POLA - 0.01; udar = -1; } if (jeSneg(N, c, q)) snz = 1; } }
    else if (s.vx < 0) { c = Math.floor((nx - POLA) / T); for (q = r0; q <= r1; q++) if (cvrsto(N, c, q, s.lik)) { if (!udar) { nx = (c + 1) * T + POLA + 0.01; udar = 1; } if (jeSneg(N, c, q)) snz = 1; } }
    if (udar) { if (snz && s.lik === 'belka' && !s.tlo) { s.vx = udar * ODB_X; s.vy = -ODB_Y; s.lop = 1; s.zak = ZAK; s.sk = 0; s.odb++; s.dog.push('odbila'); } else { s.vx = 0; s.lop = 0; } }
    s.x = nx;
    var uv = uVatri(N, s, s.x, s.y - 12);
    if (uv >= 0 && s.tlo) { s.tlo = 0; s.pov = -1; s.kojot = 0; s.vy = -40; s.sk = 0; s.dog.push('dize'); } // топао ваздух подигне свакога ко у њега стане
    if (s.tlo) s.vy = 0;
    else {
      if (uv >= 0) { s.vy += (-DIZE - s.vy) * 0.1; s.sk = 0; }
      else s.vy += (s.vy < 0 ? G_GORE : L.gDole) * DT;
      if (s.vy > L.pad) s.vy = L.pad;
      var ny = s.y + s.vy * DT, c0 = Math.floor((s.x - OSL + 0.5) / T), c1 = Math.floor((s.x + OSL - 0.5) / T);
      if (s.vy >= 0) {
        var naj = Infinity, koja = -1;
        q = Math.floor(ny / T);
        if (py <= q * T + 0.01 && (cvrsto(N, c0, q, s.lik) || cvrsto(N, c1, q, s.lik))) naj = q * T;
        for (i = 0; i < N.povrsi.length; i++) {
          p = N.povrsi[i]; if (s.x < p.x0 - OSL || s.x > p.x1 + OSL) continue;
          if (p.y >= naj || ny < p.y || py > p.y + 1.5) continue;
          if (aktivna(N, s, p)) { naj = p.y; koja = i; }
        }
        if (naj < Infinity) { ny = naj; s.vy = 0; s.tlo = 1; s.pov = koja; s.dog.push('tlo'); }
      } else {
        q = Math.floor((ny - VIS) / T);
        if (cvrsto(N, c0, q, s.lik) || cvrsto(N, c1, q, s.lik)) { ny = (q + 1) * T + VIS + 0.01; s.vy = 0; s.sk = 0; }
      }
      s.y = ny;
    }
    // Ружичина светлост: шири се док стоји мирно, скупља се кад крене. Златко је нема.
    var miruje = s.tlo && pravac === 0 && Math.abs(s.vx) < 4;
    if (s.lik === 'ruzica') {
      if (s.sr < R0) s.sr = Math.min(R0, s.sr + 4);
      else if (miruje) { if (s.sr < R1) { s.sr = Math.min(R1, s.sr + RAST); if (s.mir === 0) s.dog.push('siri'); s.mir = 1; } }
      else { s.sr = Math.max(R0, s.sr - PAD); s.mir = 0; }
    } else { s.sr = Math.max(0, s.sr - 5); s.mir = 0; }
    var sx = s.x, sy = s.y - 17, dx, dy, d2 = (s.sr - REZ) * (s.sr - REZ);
    // маглени степеници: пробуди их светлост. На „Тешко” после неког времена поново утону у маглу.
    for (i = 0; i < N.magleni.length; i++) {
      p = N.povrsi[N.magleni[i]];
      var mx = sx < p.x0 ? p.x0 : sx > p.x1 ? p.x1 : sx; dx = mx - sx; dy = p.y - sy;
      var osv = s.lik === 'ruzica' && s.sr > REZ && dx * dx + dy * dy < d2;
      if (osv || (s.tlo && s.pov === p.i)) { if (s.mt[i] === 0) s.dog.push('stepenik'); s.mt[i] = N.traje; }
      else if (s.mt[i] > 0) { s.mt[i]--; if (s.mt[i] === 0) s.dog.push('utonuo'); }
    }
    // стабљике: расту док на листу стоји Травка (и не удара главом у чврсто), иначе после кратког чекања тону
    for (i = 0; i < N.stab.length; i++) {
      var B = N.stab[i], ly = B.y - s.sh[i], naL = s.tlo && Math.abs(s.x - B.x) < STAB_P + OSL && Math.abs(s.y - ly) <= 2;
      if (naL && s.lik === 'travka') {
        s.pov = B.pov; s.sc[i] = N.stabCeka;
        if (s.sh[i] < B.max && !cvrsto(N, Math.floor(s.x / T), Math.floor((ly - VIS - 2) / T), s.lik)) { if (s.sh[i] === 0) s.dog.push('raste'); s.sh[i] = Math.min(B.max, s.sh[i] + STAB_RAST); }
      } else if (s.lik === 'travka' && s.tlo && Math.abs(s.x - B.x) < STAB_P + OSL && Math.abs(s.y - B.y) <= 2) { s.sc[i] = 0; s.sh[i] = Math.max(0, s.sh[i] - 2.4); } // Травка испод листа: лист брзо сиђе по њу
      else if (s.sc[i] > 0) s.sc[i]--;
      else if (s.sh[i] > 0) s.sh[i] = Math.max(0, s.sh[i] - (s.tlo && s.pov === B.pov ? N.stabPad : 0.7)); // празан лист се спушта брже него лист са дететом
    }
    // 29. посађена стабљика: Травка мирује на леји и стабљика никне под њом. Лист остаје где га остави; кад стане под њега, сиђе по њу. Нова садња гаси стару.
    if (N.sad >= 0) {
      var lp = s.tlo && s.pov >= 0 ? N.povrsi[s.pov] : null, naLeji = lp && lp.ei !== undefined ? lp.ei : -1, trv = s.lik === 'travka';
      var naListu = s.tlo && s.pa && Math.abs(s.x - s.px) < STAB_P + OSL && Math.abs(s.y - (s.py - s.ph)) <= 2;
      if (naListu && trv) { s.pov = N.sad; s.pc = 0; var gy = Math.floor((s.py - s.ph - VIS - 2) / T);
        if (s.ph < s.pm && !cvrsto(N, Math.floor((s.x - POLA + 0.5) / T), gy, s.lik) && !cvrsto(N, Math.floor((s.x + POLA - 0.5) / T), gy, s.lik)) { if (s.ph === 0) s.dog.push('raste'); s.ph = Math.min(s.pm, s.ph + STAB_RAST); } }
      else if (trv && s.pa && naLeji === s.pl && miruje && Math.abs(s.x - s.px) < STAB_P + OSL) { s.ph = Math.max(0, s.ph - 2.4); s.pc = 0; }
      else if (trv && naLeji >= 0 && miruje) { if (++s.pc >= SADI) { s.pa = 1; s.pl = naLeji; s.px = s.x; s.py = lp.y; s.ph = 0; s.pm = N.leje[naLeji].max; s.pc = 0; s.dog.push('posadi'); } }
      else s.pc = 0;
    }
    // 33. плод: стабљика роди две зелене јабуке, лево и десно. У Ружичиној светлости сазру и падну. Где падну, остане семенка из које Травка сади нову стабљику.
    if (N.plod) {
      var k3, sig = s.pa ? s.px * 8192 + s.py : -1, naL3 = s.tlo && s.pa && Math.abs(s.x - s.px) < STAB_P + OSL && Math.abs(s.y - (s.py - s.ph)) <= 2;
      if (sig !== s.fs) { s.fs = sig; for (k3 = 0; k3 < 2; k3++) if (s.ff[k3] !== 1) { s.ff[k3] = 0; s.fz[k3] = 0; } }
      if (s.pa && s.ph === 0) for (k3 = 0; k3 < 2; k3++) if (s.ff[k3] === 2) { s.ff[k3] = 0; s.fz[k3] = 0; } // лист који сиђе до земље па поново порасте роди нове
      var kod = -1; if (s.lik === 'travka' && s.tlo && !naL3) for (k3 = 0; k3 < s.zx.length; k3++) if (s.pov === s.zp[k3] && Math.abs(s.y - s.zy[k3]) <= 2 && Math.abs(s.x - s.zx[k3]) < 20) { kod = k3; break; }
      if (kod >= 0 && miruje) { if (s.pa && s.pl === 100 + kod) { s.ph = Math.max(0, s.ph - 2.4); s.qc = 0; } else if (++s.qc >= SADI) { s.pa = 1; s.pl = 100 + kod; s.px = s.zx[kod]; s.py = s.zy[kod]; s.ph = 0; s.pm = N.plod; s.qc = 0; s.dog.push('posadi'); } } else s.qc = 0;
      for (k3 = 0; k3 < 2; k3++) {
        if (s.ff[k3] === 0) { if (!s.pa || s.ph < PLOD_H) continue; var hx = s.px + (k3 ? PLOD_D : -PLOD_D), hy = s.py - s.ph + PLOD_Y;
          if (hx < 8 || hx > N.W - 8 || cvrsto(N, Math.floor(hx / T), Math.floor(hy / T), 'ruzica')) continue; dx = hx - sx; dy = hy - sy; // ван нивоа и у стени плода нема
          if (s.lik === 'ruzica' && s.sr > REZ && dx * dx + dy * dy < d2) { if (s.fz[k3] === 0) s.dog.push('zri'); if (++s.fz[k3] >= ZRI) { s.ff[k3] = 1; s.fx[k3] = hx; s.fy[k3] = hy; s.fv[k3] = 0; s.dog.push('zreo'); } } }
        else if (s.ff[k3] === 1) { s.fv[k3] = Math.min(600, s.fv[k3] + PLOD_G * DT); var fy0 = s.fy[k3], fy1 = fy0 + s.fv[k3] * DT, gde = Infinity, kp = -2, fc = Math.floor(s.fx[k3] / T), fq = Math.floor(fy1 / T);
          if (fq >= 0 && cvrsto(N, fc, fq, 'ruzica') && fy0 <= fq * T + 0.01) { gde = fq * T; kp = -1; }
          for (i = 0; i < N.povrsi.length; i++) { p = N.povrsi[i]; if (p.kad || s.fx[k3] < p.x0 || s.fx[k3] > p.x1 || p.y < fy0 - 0.01 || p.y > fy1 || p.y >= gde) continue; gde = p.y; kp = i; }
          if (kp === -2) { s.fy[k3] = fy1; if (fy1 > N.H) s.ff[k3] = 2; continue; }
          s.ff[k3] = 2; s.fy[k3] = gde; var zxx = s.fx[k3], lose = 0;
          for (i = 0; i < N.kopriva.length; i++) { var Kq = N.kopriva[i]; if (Math.abs(gde - Kq.y) <= 2 && zxx > Kq.x0 && zxx < Kq.x1) lose = 1; }
          if (kp >= 0) { p = N.povrsi[kp]; if (p.ei !== undefined) lose = lose || 2; else zxx = Math.max(p.x0 + 10, Math.min(p.x1 - 10, zxx)); }
          for (i = 0; i < s.zx.length; i++) if (s.zp[i] === kp && Math.abs(s.zy[i] - gde) <= 2 && Math.abs(s.zx[i] - zxx) < 30) lose = lose || 2;
          if (lose === 1) s.dog.push('propalo'); else if (lose === 2 || s.zx.length >= 40) s.dog.push('palo'); else { s.zx.push(zxx); s.zy.push(gde); s.zp.push(kp); s.dog.push('seme'); } }
      }
    }
    // 34. плоче: Жарко који стоји на плочи начађави је; Белка која јој приђе обели је. Црна плоча се греје GREJE слика, па над њом дува топао ваздух док је црна.
    for (i = 0; i < N.ploce.length; i++) { var Pl = N.ploce[i]; dx = Pl.x - sx; dy = Pl.y - sy;
      if (s.lik === 'zarko' && s.tlo && s.pov === Pl.pov) { if (s.rb[i] === 0) { s.rb[i] = 1; s.dog.push('cadj'); } }
      else if (s.lik === 'belka' && dx * dx + dy * dy < (PLOCA_R - REZ) * (PLOCA_R - REZ)) { if (s.rb[i] > 0) { s.rb[i] = 0; s.dog.push('inje'); } }
      if (s.rb[i] > 0 && s.rb[i] < GREJE) { s.rb[i]++; if (s.rb[i] === GREJE) s.dog.push('vrela'); }
      s.vt[Pl.vt] = s.rb[i] >= GREJE ? -1 : 0; }
    // 35. ројеви: рој иде ка Љубици кад је осети, бежи од Златка и од упаљене жуте лампе, иначе се лењо враћа својој лампи. Кроз облак не пролази. Љубица у роју иде споро и не може да скочи.
    for (i = 0; i < N.zlampe.length; i++) { var Zl = N.zlampe[i];
      if (s.lik === 'zlatko' && Math.abs(s.x - Zl.x) < 14 && s.y <= Zl.y + 3 && s.y > Zl.y - 34) { if (s.zl[i] === 0) s.dog.push('zlampa'); s.zl[i] = N.zlGori; }
      else if (s.zl[i] > 0) { s.zl[i]--; if (s.zl[i] === 0) s.dog.push('zlampa-gasi'); } }
    if (N.rojevi.length) { var uroju = 0, jsx = s.x, jsy = s.y - VIS / 2, mirno = 0; // у кругу упаљене лампе Љубицу рој не хвата, ни кад је притеран уз зид
      for (i = 0; i < N.zlampe.length; i++) { dx = jsx - N.zlampe[i].x; dy = jsy - N.zlampe[i].sy; if (s.zl[i] !== 0 && dx * dx + dy * dy < ROJ_LAMPA * ROJ_LAMPA) mirno = 1; }
      for (i = 0; i < N.rojevi.length; i++) { var jx = s.jx[i], jy = s.jy[i], Rj = N.rojevi[i], zut = [], k5, vj = N.rojV * DT;
        if (s.lik === 'zlatko') zut.push([jsx, jsy, ROJ_BEZI - REZ]);
        for (k5 = 0; k5 < N.zlampe.length; k5++) if (s.zl[k5] !== 0) zut.push([N.zlampe[k5].x, N.zlampe[k5].sy, ROJ_LAMPA - REZ]);
        var bezi = 0; for (k5 = 0; k5 < zut.length; k5++) { dx = jx - zut[k5][0]; dy = jy - zut[k5][1]; if (dx * dx + dy * dy < zut[k5][2] * zut[k5][2]) bezi = 1; }
        if (!bezi) { var tx = Rj.x, ty = Rj.y, vv = vj / 3; dx = jsx - jx; dy = jsy - jy;
          if (!mirno && s.lik === 'ljubica' && dx * dx + dy * dy < ROJ_VOLI * ROJ_VOLI) { tx = jsx; ty = jsy; vv = vj; }
          dx = tx - jx; dy = ty - jy; var dj = Math.sqrt(dx * dx + dy * dy); if (dj > vv) { jx += dx / dj * vv; jy += dy / dj * vv; } else { jx = tx; jy = ty; } }
        for (k5 = 0; k5 < zut.length; k5++) { dx = jx - zut[k5][0]; dy = jy - zut[k5][1]; var dz = Math.sqrt(dx * dx + dy * dy); // из жутог бежи брже него што Златко трчи, а у жуто не улази
          if (dz < zut[k5][2]) { var nz = bezi ? Math.min(zut[k5][2], dz + ROJ_BEG * DT) : zut[k5][2]; if (dz < 0.01) { dx = 0; dy = -1; dz = 1; } jx = zut[k5][0] + dx / dz * nz; jy = zut[k5][1] + dy / dz * nz; } }
        jx = Math.max(4, Math.min(N.W - 4, jx)); jy = Math.max(4, Math.min(N.H - 4, jy));
        var uo = function (x, y) { var c5 = Math.floor(x / T), r5 = Math.floor(y / T); return c5 >= 0 && c5 < N.w && r5 >= 0 && r5 < N.h && N.polja[r5 * N.w + c5] === 2; }; // рој не пролази кроз облак: клизи уз њега
        if (uo(jx, jy)) { var kl = Math.sqrt((jx - s.jx[i]) * (jx - s.jx[i]) + (jy - s.jy[i]) * (jy - s.jy[i])), kx = Math.max(4, Math.min(N.W - 4, s.jx[i] + (jx < s.jx[i] ? -kl : kl))), ky = s.jy[i] + (jy < s.jy[i] ? -kl : kl);
          if (!uo(kx, s.jy[i])) { jx = kx; jy = s.jy[i]; } else if (!uo(s.jx[i], ky)) { jx = s.jx[i]; jy = ky; } else { jx = s.jx[i]; jy = s.jy[i]; } }
        s.jx[i] = jx; s.jy[i] = jy;
        dx = jx - jsx; dy = jy - jsy; if (!mirno && s.lik === 'ljubica' && dx * dx + dy * dy < (ROJ_R + REZ) * (ROJ_R + REZ)) uroju = 1; }
      if (uroju && !s.roj) s.dog.push('roj'); s.roj = uroju; }
    // 36. призме: Белка која прође кроз призму постане једна боја; бела лампа или истек времена врате је у Белку (у облаку тек кад из њега изађе).
    if (N.prizme.length) { var p6x = s.x, p6y = s.y - VIS / 2, uob = s.lik === 'ljubica' && uOblaku(N, s.x, s.y);
      for (i = 0; i < N.prizme.length; i++) { var Pz = N.prizme[i]; dx = Pz.x - p6x; dy = Pz.y - p6y;
        if (dx * dx + dy * dy < PRIZMA_R * PRIZMA_R && s.lik !== Pz.lik && !uob) { s.lik = Pz.lik; s.pt = Pz.lik === 'belka' ? 0 : N.prizmaTraje; s.dog.push(Pz.lik === 'belka' ? 'bela' : 'prizma'); break; } }
      if (s.pt > 0 && s.lik !== 'belka') { if (s.pt > 1 || !uob) s.pt--; if (s.pt === 0) { s.lik = 'belka'; s.dog.push('bela'); } } }
    // 30. пупољци и Медена: Љубица близу пупољка наслика шару; Медена лети право на најближи ишаран, још затворен пупољак до ког јој ни облак ни стена не сметају и отвори га.
    if (N.pup.length) {
      for (i = 0; i < N.pup.length; i++) { p = N.povrsi[N.pup[i]]; dx = (p.x0 + p.x1) / 2 - s.x; dy = p.y - (s.y - 17);
        if ((s.lik === 'ljubica' && dx * dx + dy * dy < (SARA_R - REZ) * (SARA_R - REZ)) || (s.tlo && s.pov === p.i)) { if (s.ps[i] === 0) s.dog.push('sara'); s.ps[i] = N.sara; }
        else if (s.ps[i] > 0) { s.ps[i]--; if (s.ps[i] === 0 && s.pu[i]) { s.pu[i] = 0; s.dog.push('zatvorio'); } } }
      if (s.bc >= 0 && s.ps[s.bc] === 0 && !s.pz[s.bc]) { s.bc = -1; s.br = 0; }
      if (s.bc < 0 && s.t % 6 === 0) { // најкраћи пут од цвета до цвета (преко ишараних и преко оних које је већ отварала) до најближег ишараног затвореног пупољка; bc је први цвет на том путу
        var pp = pcelaPut(N, s, s.bx, s.by); s.bc = pp.length ? pp[0] : -1; s.bz = pp.length ? 0 : s.ps.some(function (v, k) { return v !== 0 && !s.pu[k]; }) ? s.bz + 1 : 0; // bz: шара има, а пута нема
      }
      if (s.bc >= 0) { p = N.povrsi[N.pup[s.bc]]; var tx = (p.x0 + p.x1) / 2 - s.bx, ty = p.y - 10 - s.by, td = Math.sqrt(tx * tx + ty * ty), bv = PCELA_V[N.tez] * DT;
        if (td > bv) { s.bx += tx / td * bv; s.by += ty / td * bv; s.br = 0; } else { s.bx += tx; s.by += ty; if (s.pu[s.bc] || s.ps[s.bc] === 0) s.bc = -1; else if (++s.br >= PCELA_RADI) { s.pu[s.bc] = 1; s.pz[s.bc] = 1; s.bc = -1; s.br = 0; s.dog.push('otvorio'); } } }
    }
    // 31. сунцокрети: глава се окреће ка Златку кад га види (није у житу и ближе је од GL_VID); иначе, и док је он на њој, враћа се да гледа у небо.
    for (i = 0; i < N.glave.length; i++) { p = N.povrsi[N.glave[i]]; var hx = (p.x0 + p.x1) / 2, gdx = s.x - hx, gdy = p.y - (s.y - 17), gc = 0;
      if (!(s.tlo && s.pov === p.i) && s.lik === 'zlatko' && !uZutom(N, s.x, s.y - 8) && gdx * gdx + gdy * gdy < (GL_VID - REZ) * (GL_VID - REZ)) gc = Math.atan2(gdx, gdy) * 180 / Math.PI;
      var ga = s.ga[i], gd = gc - ga; if (gd > 180) gd -= 360; else if (gd < -180) gd += 360;
      var gr = Math.abs(gc) < Math.abs(ga) ? GL_GORE : GL_KA[N.tez]; if (Math.abs(ga) <= GL_RAVNO && Math.abs(gc) > GL_RAVNO && Math.abs(ga + (gd > 0 ? gr : -gr)) > GL_RAVNO) s.dog.push('glava'); s.ga[i] = ga + (gd > gr ? gr : gd < -gr ? -gr : gd); if (s.ga[i] > 180) s.ga[i] -= 360; else if (s.ga[i] < -180) s.ga[i] += 360; }
    // 32. сенка фењера који се њише носи дете које на њој стоји
    if (N.fenjeri.length && s.tlo && s.pov >= 0 && N.povrsi[s.pov].fe !== undefined) { var fz = N.povrsi[s.pov].fe; s.x -= fenjerX(N, fz, s.t) - fenjerX(N, fz, s.t - 1); }
    // цвеће: лажни цвет увене под дететом и после се опорави; Љубица на правим слика шаре које сви виде
    for (i = 0; i < N.cvece.length; i++) {
      p = N.povrsi[N.cvece[i]];
      if (s.cv[i] < 0) s.cv[i]++;
      else if (!p.prav && s.tlo && s.pov === p.i) { if (++s.cv[i] > 14) { s.cv[i] = -200; s.dog.push('uvenuo'); } }
      else s.cv[i] = 0;
      if (p.prav) { dx = (p.x0 + p.x1) / 2 - sx; dy = p.y - sy;
        if (s.lik === 'ljubica' && dx * dx + dy * dy < (SARA_R - REZ) * (SARA_R - REZ)) { if (s.cs[i] === 0) s.dog.push('sara'); s.cs[i] = N.sara; }
        else if (s.cs[i] > 0 && !(s.tlo && s.pov === p.i)) s.cs[i]--; }
    }
    // леденице: док је Белка близу, дуга стоји; кад оде, полако бледи (док неко стоји на њој, не бледи)
    for (i = 0; i < N.led.length; i++) {
      var Ld = N.led[i]; dx = Ld.x - sx; dy = Ld.y - sy;
      if (s.lik === 'belka' && dx * dx + dy * dy < (LED_R - REZ) * (LED_R - REZ)) { if (s.du[i] === 0) s.dog.push('duga'); s.du[i] = N.duga; }
      else if (s.du[i] > 0 && !(s.tlo && s.pov === Ld.pov)) { s.du[i]--; if (s.du[i] === 0) s.dog.push('utonuo'); }
    }
    // ватре: Жарко их пали додиром; на тежим нивоима после неког времена догоре
    for (i = 0; i < N.vatre.length; i++) {
      var V = N.vatre[i];
      if (V.ri !== undefined) continue; // стуб над плочом пали сунце, не Жарков додир
      if (s.lik === 'zarko' && Math.abs(s.x - V.x) < 17 && s.y <= V.y + 3 && s.y > V.y - 34) { if (s.vt[i] === 0) s.dog.push('vatra'); s.vt[i] = N.gori; }
      else if (s.vt[i] > 0) { s.vt[i]--; if (s.vt[i] === 0) s.dog.push('utonuo'); }
    }
    // свеће: пали их Жарко додиром; на тежим нивоима после неког времена догоре
    for (i = 0; i < N.svece.length; i++) {
      var Sv = N.svece[i];
      if (s.lik === 'zarko' && Math.abs(s.x - Sv.x) < 14 && s.y <= Sv.y + 3 && s.y > Sv.y - 34) { if (s.sv[i] === 0) s.dog.push('sveca'); s.sv[i] = N.svGori; }
      else if (s.sv[i] > 0) { s.sv[i]--; if (s.sv[i] === 0) s.dog.push('utonuo'); }
    }
    if (N.seva && s.t >= 90) { var mf = (s.t - 90) % N.seva; if (mf === 0) s.dog.push('seva'); else if (mf === 30) s.dog.push('grom'); }
    // коприва (у кући без струје су то коцкице на поду)
    for (i = 0; i < N.kopriva.length; i++) {
      var Kp = N.kopriva[i];
      if (s.tlo && s.nepov === 0 && Math.abs(s.y - Kp.y) <= 2 && s.x > Kp.x0 + 2 - REZ && s.x < Kp.x1 - 2 + REZ) {
        s.kn[i] = 1; s.srca--; s.udara++; s.nepov = 100; s.vy = -250; s.vx = -s.smer * 110; s.tlo = 0; s.pov = -1; s.sk = 0; s.dog.push('zari');
        if (s.srca <= 0) { s.mrtav = 1; s.dog.push('kraj-srca'); }
      }
    }
    // звездице и изгубљена мачад
    for (i = 0; i < N.zvezde.length; i++) {
      if (s.zvezde >> i & 1) continue; var z = N.zvezde[i];
      if (z.kad === 1) { dx = z.x - sx; dy = z.y - sy; if (s.lik === 'ruzica' && s.sr > 40 && dx * dx + dy * dy < d2) { s.zvezde |= 1 << i; s.dog.push('mace'); } }
      else if (Math.abs(z.x - sx) < 17 && Math.abs(z.y - sy) < 24) { s.zvezde |= 1 << i; s.dog.push('zvezda'); }
    }
    // кола са сеном
    for (i = 0; i < N.kola.length; i++) {
      K = N.kola[i];
      var staro = s.kx[i];
      if (vidi(N, s, i)) { if (s.kc[i] === 0 && s.kv[i] !== 0) s.dog.push('stala'); s.kc[i] = 45; if (s.kv[i] > 0) s.kv[i] = Math.max(0, s.kv[i] - 300 * DT); else if (s.kv[i] < 0) s.kv[i] = Math.min(0, s.kv[i] + 300 * DT); }
      else if (s.kc[i] > 0) { s.kc[i]--; if (s.kv[i] > 0) s.kv[i] = Math.max(0, s.kv[i] - 300 * DT); else if (s.kv[i] < 0) s.kv[i] = Math.min(0, s.kv[i] + 300 * DT); }
      else { var kc = s.ks[i] * K.brz; if (s.kv[i] < kc) s.kv[i] = Math.min(kc, s.kv[i] + 140 * DT); else if (s.kv[i] > kc) s.kv[i] = Math.max(kc, s.kv[i] - 140 * DT); }
      s.kx[i] += s.kv[i] * DT;
      if (s.kx[i] > K.b) { s.kx[i] = K.b; s.ks[i] = -1; s.kv[i] = 0; } else if (s.kx[i] < K.a) { s.kx[i] = K.a; s.ks[i] = 1; s.kv[i] = 0; }
      if (s.tlo && s.pov === K.pov) s.x += s.kx[i] - staro;
      // кола која возе ка детету гурну га и узму срце; кола која стоје или одлазе не сметају
      else if (Math.abs(s.kv[i]) > 14 && (s.x - s.kx[i]) * s.kv[i] > 0 && s.nepov === 0 && Math.abs(s.x - s.kx[i]) < KOLA_P + POLA - 4 + REZ && s.y > K.y - KOLA_V + 7 && s.y <= K.y + 2) {
        s.srca--; s.udara++; s.nepov = 100; s.vy = -250; s.vx = (s.x < s.kx[i] ? -1 : 1) * 150; s.tlo = 0; s.pov = -1; s.sk = 0; s.dog.push('udar');
        if (s.srca <= 0) { s.mrtav = 1; s.dog.push('kraj-srca'); }
      }
    }
    if (N.macad.length) macad(N, s);
    // подне. Круг: мирно, најава, подне. У подне дете које није Љубица и није у хладу после OPECE слика изгуби срце (највише једно по подневу).
    if (N.podne) { var kr = N.podne[0] + N.podne[1] + N.podne[2], f = s.t % kr, faza = f < N.podne[0] ? 0 : f < N.podne[0] + N.podne[1] ? 1 : 2;
      if (faza !== s.faza) { s.faza = faza; s.dog.push('faza' + faza); if (faza !== 2) s.opek = 0; }
      if (faza === 2 && s.lik !== 'ljubica' && !uHladu(N, s.x, s.y)) { if (++s.sunce > OPECE && !s.opek) { s.opek = 1; s.srca--; s.udara++; s.nepov = 100; s.dog.push('opeklo'); if (s.srca <= 0) { s.mrtav = 1; s.dog.push('kraj-srca'); } } }
      else s.sunce = 0; }
    if (!s.mrtav && Math.abs(s.x - N.cilj.x) < 16 && Math.abs(s.y - N.cilj.y) < 6 && s.tlo) { if (macadStigla(N, s)) { s.kraj = 1; s.fali = 0; s.dog.push('cilj'); } else { if (!s.fali) s.dog.push('fali'); s.fali = 150; } }
    else if (s.fali > 0) s.fali--;
    return s;
  }

  function brojZvezda(m) { var n = 0; while (m) { n += m & 1; m >>= 1; } return n; }
  // слика нивоа словима, за преглед при градњи
  function tekst(N) {
    var redovi = [], r, c;
    for (r = 0; r < N.h; r++) { var red = []; for (c = 0; c < N.w; c++) red.push(N.polja[r * N.w + c] ? '#' : ' '); redovi.push(red); }
    function stavi(x, y, z) { var c = Math.floor(x / T), r = Math.floor(y / T); if (r >= 0 && r < N.h && c >= 0 && c < N.w) redovi[r][c] = z; }
    N.zuto.forEach(function (z) { for (var x = z.x0 + 2; x < z.x1; x += T) stavi(x, z.y1 - 2, ':'); });
    N.povrsi.forEach(function (p) { if (p.kad === 2 || p.kad === 3) return; for (var x = p.x0 + 1; x < p.x1; x += 6) stavi(x, p.y + 1, p.kad === 1 ? '~' : p.kad === 4 ? (p.prav ? 'c' : 'x') : p.kad === 5 ? '-' : '='); });
    for (r = 0; r < N.h; r++) for (c = 0; c < N.w; c++) if (N.polja[r * N.w + c] === 2) redovi[r][c] = 'o';
    N.stab.forEach(function (B) { stavi(B.x, B.y - 4, 'b'); stavi(B.x, B.y - B.max - 2, '^'); }); N.led.forEach(function (L) { stavi(L.x, L.y, 'V'); }); N.vatre.forEach(function (V) { stavi(V.x, V.y - 4, 'w'); stavi(V.x, V.y - V.vis + 2, '|'); }); N.kopriva.forEach(function (K) { for (var x = K.x0 + 2; x < K.x1; x += T) stavi(x, K.y - 4, 'n'); });
    N.kola.forEach(function (K) { stavi(K.x, K.y - 4, 'K'); stavi(K.a - KOLA_P, K.y - 4, '['); stavi(K.b + KOLA_P - 1, K.y - 4, ']'); });
    N.zvezde.forEach(function (z) { stavi(z.x, z.y, z.kad === 1 ? 'j' : '*'); });
    stavi(N.pocetak.x, N.pocetak.y - 4, 'P'); stavi(N.cilj.x, N.cilj.y - 4, 'G');
    return redovi.map(function (x, i) { return (i < 10 ? ' ' : '') + i + '|' + x.join('') + '|'; }).join('\n');
  }

  var Svet = { hendikep: function (m) { OSL = POLA - m; KOJOT = m > 0 ? 0 : 6; REZ = m; }, T: T, DT: DT, POLA: POLA, VIS: VIS, LIK: LIK, TEZINE: TEZINE, R0: R0, R1: R1, KOLA_P: KOLA_P, KOLA_V: KOLA_V,
    napravi: napravi, pocetno: pocetno, kopija: kopija, korak: korak, cvrsto: cvrsto, uOblaku: uOblaku, uVatri: uVatri, STAB_P: STAB_P, GL_RAVNO: GL_RAVNO, GL_VID: GL_VID, PLOD_D: PLOD_D, PLOD_Y: PLOD_Y, PLOD_H: PLOD_H, GREJE: GREJE, PLOCA_R: PLOCA_R, PRIZMA_R: PRIZMA_R, ROJ_R: ROJ_R, ROJ_BEZI: ROJ_BEZI, ROJ_LAMPA: ROJ_LAMPA, ROJ_VOLI: ROJ_VOLI, SADI: SADI, slobodno: slobodno, pcelaPut: pcelaPut, SENKA_D: SENKA_D, fenjerX: fenjerX, SARA_R: SARA_R, LED_R: LED_R, VATRA_P: VATRA_P, aktivna: aktivna, postavi: postavi, vidi: vidi, uZutom: uZutom, uHladu: uHladu, jeSneg: jeSneg, munja: munja, macadStigla: macadStigla, brojZvezda: brojZvezda, tekst: tekst };
  if (typeof module !== 'undefined' && module.exports) module.exports = Svet; else root.Svet = Svet;
})(typeof window !== 'undefined' ? window : this);

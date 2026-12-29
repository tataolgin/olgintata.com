// „Плавка рони”: правила игре. Један корак је 1/60 s. Ради и у Node-у, да бот може да провери ниво.
// Мере су у јединицама света: поље је 24, (x, y) расте удесно и надоле (y је дубина).
// Основна замисао, из прве сликовнице: свака боја стигне до своје дубине и ту стане. Испод линије
// неке боје ствари те боје су сиве. Залутала животиња се пробуди тек кад види своју боју, а Плавка јој
// је доноси као искру која испод линије траје кратко.
// Сваки ниво на то дода једно правило: више искри, стидљив коњиц, пећину са сунчевим зрацима, корњачу која
// заклања од струје и носи кућу на леђима, медузе фењере, плаву светлост која расте са брзином, линије које се
// померају са сунцем и ноћ у којој Плавкина светлост буди оне који спавају.
(function (root) {
  'use strict';
  var T = 24, DT = 1 / 60, TEZINE = ['L', 'S', 'T'];
  var BOJE = ['crvena', 'narandzasta', 'zuta', 'zelena', 'ljubicasta', 'plava'], SVE = 6; // 6: све боје одједном (сунчева искра, шарена животиња)
  var R = 8;                 // полупречник Плавке у сударима
  var VMAX = 132;            // највећа брзина (јединица у секунди); Плавка је најбржа у кући
  var UBRZ = 0.13, KOC = 0.07;
  var R_BUDI = 34;           // на овој даљини животиња види искру
  var R_PLASI = 23;          // ко пројури ближе од овога, уплаши је
  var V_TIHO = 72;           // спорије од овога је „полако”
  var R_DOM = 50, R_SK = 36, V_MIR = 16, R_ZV = 17;
  var RAZ = 27;              // брат или сестра не прилазе Плавки ближе од овога
  var MRVA = 4, RAZMAK = 5, TRAG_NAJ = 120; // траг: тачка на свака 4 корака пута; пратиоци иду по њему
  var R_ZAKLON = 62;         // оволико близу корњаче струја не носи
  var R_GUBI = 118;          // спора животиња која оволико заостане стане и чека
  var R_FENJ = 42;           // медуза фењер се пали кад Плавка мирује оволико близу
  var R_SENKA = 50;          // оволико близу Мрачка Плавка је у његовој сенци
  var R_USP = 46;            // у сенци и мирна, оволико близу будне животиње: она заспи
  var V_MRACKO = 0.6;        // Мрачко плива највише оволиким делом Плавкине брзине: ко му побегне, остаје без сенке
  var JAKA = 120;            // струја бржа од овога је јака: Плавка не може уз њу

  // Начини другог зарона (нивои 13 и даље) имају своја правила у js/svet2.js: MOD[nacin] је скуп кука које се овде зову.
  var MOD = {};

  function cvrsto(N, c, r) { return c < 0 || r < 0 || c >= N.w || r >= N.h || N.polja[r * N.w + c] === 1; }
  function cvrstoXY(N, x, y) { return cvrsto(N, Math.floor(x / T), Math.floor(y / T)); }
  function izm(v, a, b) { return v < a ? a : v > b ? b : v; }

  // Круг (o.x, o.y) полупречника rr се изгура из стена; брзина ка стени се поништи, па лик клизи уз зид.
  function gurni(N, o, rr) {
    var dodir = false;
    for (var k = 0; k < 3; k++) {
      var c0 = Math.floor((o.x - rr) / T), c1 = Math.floor((o.x + rr) / T), r0 = Math.floor((o.y - rr) / T), r1 = Math.floor((o.y + rr) / T), bilo = false;
      for (var r = r0; r <= r1; r++) for (var c = c0; c <= c1; c++) {
        if (!cvrsto(N, c, r)) continue;
        var nx = o.x < c * T ? c * T : o.x > c * T + T ? c * T + T : o.x, ny = o.y < r * T ? r * T : o.y > r * T + T ? r * T + T : o.y;
        var dx = o.x - nx, dy = o.y - ny, d2 = dx * dx + dy * dy, ux, uy, d;
        if (d2 >= rr * rr) continue;
        if (d2 > 1e-6) { d = Math.sqrt(d2); ux = dx / d; uy = dy / d; }
        else { // средиште је у стени: напоље на најближу слободну страну
          var naj = 1e9, a; ux = 0; uy = 0; d = 0;
          a = o.x - c * T; if (!cvrsto(N, c - 1, r) && a < naj) { naj = a; ux = -1; uy = 0; }
          a = c * T + T - o.x; if (!cvrsto(N, c + 1, r) && a < naj) { naj = a; ux = 1; uy = 0; }
          a = o.y - r * T; if (!cvrsto(N, c, r - 1) && a < naj) { naj = a; ux = 0; uy = -1; }
          a = r * T + T - o.y; if (!cvrsto(N, c, r + 1) && a < naj) { naj = a; ux = 0; uy = 1; }
          if (naj === 1e9) continue;
          d = -naj;
        }
        o.x += ux * (rr - d); o.y += uy * (rr - d);
        var vn = o.vx * ux + o.vy * uy; if (vn < 0) { o.vx -= vn * ux; o.vy -= vn * uy; }
        bilo = dodir = true;
      }
      if (!bilo) break;
    }
    return dodir;
  }

  function bojaBr(ime) { return ime === 'sve' ? SVE : BOJE.indexOf(ime); }

  // Ниво за једну тежину. Места у опису нивоа су у пољима (колона, ред), са децималама.
  function napravi(def, tez) {
    var m = def.mapa, h = m.length, w = m[0].length, polja = new Uint8Array(w * h), r, c, D = def[tez], imaPecinu = false, i;
    for (r = 0; r < h; r++) for (c = 0; c < w; c++) { var z = m[r].charAt(c); polja[r * w + c] = z === '#' ? 1 : z === '~' ? 2 : z === ',' ? 3 : 0; if (z === ',') imaPecinu = true; }
    function tacka(p) { return { x: p[0] * T, y: p[1] * T }; }
    // линија: [боја, ред] или [боја, ред на почетку, ред на крају] кад се помера са сунцем
    var linije = def.linije.map(function (l) { return { b: BOJE.indexOf(l[0]), ime: l[0], y0: l[1] * T, y1: (l[2] === undefined ? l[1] : l[2]) * T, y: l[1] * T }; });
    var linB = [-1, -1, -1, -1, -1, -1];
    linije.forEach(function (L, k) { linB[L.b] = k; });
    // искре: по једна за сваку боју наведену за ову тежину; 'sunce' је искра свих боја (пуни се на сунцу)
    var iskre = [], IS = D.iskra || {};
    BOJE.concat(['sunce']).forEach(function (ime, k) { if (IS[ime]) iskre.push({ b: k, lin: k < SVE ? linB[k] : -1, T: Math.round(IS[ime] * 60) }); });
    linije.forEach(function (L) { L.iskraT = 0; iskre.forEach(function (q) { if (q.b === L.b) L.iskraT = q.T; }); });
    function iskreZa(b) { var o = []; iskre.forEach(function (q, k) { if (q.b === b || q.b === SVE) o.push(k); }); return o; }
    // куће: [колона, ред, боја, врста]; ['kornjaca'] је кућа која плива (корњача прима све боје)
    var domovi = (def.domovi || (def.dom ? [def.dom] : [])).map(function (d) {
      if (d[0] === 'kornjaca') return { x: 0, y: 0, b: SVE, v: 'kornjaca', kor: true };
      return { x: d[0] * T, y: d[1] * T, b: bojaBr(d[2]), v: d[3] || 'koral', kor: false };
    });
    function domZa(b) { var k; for (k = 0; k < domovi.length; k++) if (domovi[k].b === b) return k; for (k = 0; k < domovi.length; k++) if (domovi[k].b === SVE) return k; return 0; }
    var bojaNivoa = def.boja || (domovi.length && BOJE[domovi[0].b]) || 'sve';
    var bebe = (D.bebe || (D.rojevi || []).map(function (p) { return { m: [p] }; })).map(function (b) {
      var bi = bojaBr(b.boja || bojaNivoa), v = b.v || def.vrsta || 'tresnjica';
      return { b: bi, lin: bi < SVE ? linB[bi] : -1, isk: iskreZa(bi), mesta: b.m.map(tacka), v: v, dom: domZa(bi),
        nacin: b.budi || def.budi || 'iskra', spor: !!(b.spor === undefined ? def.spor : b.spor), krije: !!(b.krije === undefined ? (def.krije || v === 'konjic') : b.krije) };
    });
    var domBr = domovi.map(function () { return 0; }); bebe.forEach(function (b) { if (domovi.length) domBr[b.dom]++; });
    var KO = D.kornjaca || def.kornjaca, korn = null;
    if (KO) korn = { v: KO.v || 40, put: KO.put.map(function (p) { return { x: p[0] * T, y: p[1] * T, p: Math.round((p[2] || 0) * 60) }; }) };
    var mrackoI = -1;
    var N = {
      id: def.id, tez: tez, w: w, h: h, W: w * T, H: h * T, polja: polja, povrsina: def.povrsina * T, linije: linije, linB: linB, iskre: iskre,
      pocetak: tacka(def.pocetak), domovi: domovi, domBr: domBr, dom: domovi[0],
      pratioci: (def.pratioci || []).map(function (p, k) { if (p[0] === 'mracko') mrackoI = k; return { ko: p[0], lin: p[1] ? linB[BOJE.indexOf(p[1])] : -1, b: p[1] ? BOJE.indexOf(p[1]) : -1 }; }),
      bebe: bebe,
      // јеж: [колона, ред, страна] седи на тој страни стене у том пољу (^ горе, v доле, < лево, > десно)
      jezevi: (D.jezevi || []).map(function (j) {
        var x = (j[0] + 0.5) * T, y = (j[1] + 0.5) * T, o = T / 2 + 6.5, st = j[2];
        if (st === '^') y -= o; else if (st === 'v') y += o; else if (st === '<') x -= o; else if (st === '>') x += o; else { x = j[0] * T; y = j[1] * T; }
        return { x: x, y: y, r: 8 };
      }),
      skoljke: (D.skoljke || []).map(tacka),
      zvezde: (D.zvezde || []).map(function (z) { return { x: z[0] * T, y: z[1] * T, sk: z[2] === undefined ? -1 : z[2] }; }),
      struje: (D.struje || def.struje || []).map(function (q) { return { x0: q[0] * T, y0: q[1] * T, x1: q[2] * T, y1: q[3] * T, vx: q[4], vy: q[5], jaka: Math.sqrt(q[4] * q[4] + q[5] * q[5]) >= JAKA }; }),
      // сунчев зрак у пећини: [колона врха, ред врха, ред дна, ширина, колико се дно помера (поља), период (s), фаза, нагиб (поља)]
      zraci: (D.zraci || def.zraci || []).map(function (q) { return { x: q[0] * T, y0: q[1] * T, y1: q[2] * T, w: q[3] * T, a: (q[4] || 0) * T, per: (q[5] || 20) * 60, f: q[6] || 0, nag: (q[7] || 0) * T }; }),
      korn: korn, fenjeri: (D.fenjeri || []).map(tacka), fenjT: D.fenjer || 50,
      // ко спава ноћу: [колона, ред, боја, врста, 1 ако је на почетку будна]
      spavaci: (D.spavaci || []).map(function (q) { return { x: q[0] * T, y: q[1] * T, b: bojaBr(q[2] || 'crvena'), v: q[3] || 'tresnjica', budan: q[4] ? 1 : 0 }; }),
      pesma: def.pesma ? { x: def.pesma[0] * T, y: def.pesma[1] * T, per: Math.round((D.pesma || 5) * 60) } : null,
      nacin: def.nacin || 'vodi', cilj: def.cilj || 'povrsina', noc: !!def.noc, brzo: !!def.brzo, bezNeba: !!def.bezNeba, imaPecinu: imaPecinu, sjaj: def.sjaj || 36,
      sunceT: Math.round((D.sunce || 0) * 60), krijeT: D.krije || 0, sporV: D.spor || 0, uspT: D.uspavaj || 100, mrackoI: mrackoI,
      budiT: D.budi === undefined ? 8 : D.budi, plasiV: D.plasi || 0, skT: D.skoljka || 45, gasi: !!D.gasi, def: def
    };
    for (i = 0; i < N.spavaci.length; i++) N.spavaci[i].i = i;
    N.mod = MOD[N.nacin] || null;
    if (N.mod && N.mod.napravi) N.mod.napravi(N, def, D);
    return N;
  }

  function pocetno(N) {
    var s = {
      x: N.pocetak.x, y: N.pocetak.y, vx: 0, vy: 0, smer: 1, brz: 0, t: 0, srca: 3, zvezde: 0,
      lin: N.linije.map(function (l) { return l.y0; }), iskra: N.iskre.map(function (q) { return q.T; }), zona: 0, upec: 0,
      b: N.bebe.map(function (b) { return { st: 0, x: b.mesta[0].x, y: b.mesta[0].y, m: 0, bud: 0, red: -1, kas: 0, sm: 1, bez: 0, kr: 0, vd: 0, kod: -1, ta: -1 }; }),
      brP: 0, brD: 0, svi: 0, trag: [], trN: 0, kod: N.domovi.map(function () { return 0; }),
      pr: N.pratioci.map(function (p, i) { var px = N.pocetak.x + (i % 2 ? 1 : -1) * (26 + Math.floor(i / 2) * 20); return { x: px, y: N.pocetak.y + 4, vx: 0, vy: 0, tx: px, ty: N.pocetak.y + 4, ceka: 0, zrak: 0, smer: 1, v: 0 }; }),
      sk: N.skoljke.map(function () { return 0; }), skOtv: 0, ner: 0, omam: 0, pl: 0, tr: 0, kraj: 0, mrtav: 0, dog: [],
      korn: N.korn ? { x: N.korn.put[0].x, y: N.korn.put[0].y, i: 1 % N.korn.put.length, p: N.korn.put[0].p, sm: 1, vx: 0, vy: 0 } : null, zak: 0,
      fenj: N.fenjeri.map(function () { return 0; }), fenjU: 0,
      sp: N.spavaci.map(function (q) { return { bud: q.budan, n: 0 }; }), sj: 0, senka: 0
    };
    var i;
    for (i = 0; i < N.linije.length; i++) if (s.y >= s.lin[i]) s.zona++;
    for (i = 0; i < N.bebe.length; i++) s.b[i].vd = N.bebe[i].nacin !== 'svetlo' && ima(N, s, N.bebe[i].b, s.b[i].x, s.b[i].y) > .5 ? 1 : 0;
    if (N.spavaci.length) { s.brD = 0; for (i = 0; i < s.sp.length; i++) if (!s.sp[i].bud) s.brD++; }
    if (N.mod && N.mod.pocetno) N.mod.pocetno(N, s);
    return s;
  }

  // Где су линије боја у овом тренутку: ујутру се спуштају како се сунце пење, увече се дижу.
  function linije(N, s) {
    var f = N.sunceT ? Math.min(1, s.t / N.sunceT) : 0;
    for (var i = 0; i < N.linije.length; i++) { var L = N.linije[i]; s.lin[i] = L.y0 + (L.y1 - L.y0) * f; }
  }
  // Колико сунчевог зрака има у тачки пећине (0 до 1). Зрак улази кроз отвор и полако се помера.
  function uZraku(N, s, x, y) {
    var naj = 0;
    for (var i = 0; i < N.zraci.length; i++) {
      var z = N.zraci[i]; if (y < z.y0 - 6 || y > z.y1 + 6) continue;
      var f = (y - z.y0) / (z.y1 - z.y0), cx = z.x + (z.nag + z.a * Math.sin(s.t / z.per * 6.2832 + z.f)) * f, k = (z.w * (1 + .3 * f) / 2 + 8 - Math.abs(x - cx)) / 16;
      if (k > naj) naj = k;
    }
    return naj > 1 ? 1 : naj;
  }
  // Колико сунчеве светлости стиже до тачке: 1 напољу, у пећини само у зраку, ноћу ништа.
  function svetlost(N, s, x, y) {
    if (N.noc) return 0;
    if (!N.imaPecinu) return 1;
    var c = Math.floor(x / T), r = Math.floor(y / T);
    if (c < 0 || r < 0 || c >= N.w || r >= N.h || N.polja[r * N.w + c] !== 3) return 1;
    return uZraku(N, s, x, y);
  }
  // Колико је боја b присутна у тачки: 1 изнад њене линије, 0 испод, са кратким прелазом; у мраку пећине и ноћу је нема.
  function ima(N, s, b, x, y) {
    var k = 1;
    if (b < SVE) { var i = N.linB[b]; if (i >= 0) { k = (s.lin[i] + 10 - y) / 20; if (k <= 0) return 0; if (k > 1) k = 1; } }
    return k * svetlost(N, s, x, y);
  }
  // Исто, али за цртеж: искра враћа боју свему што је близу Плавке.
  function boja(N, s, b, x, y) {
    var k = ima(N, s, b, x, y); if (k >= 1) return 1;
    for (var i = 0; i < N.iskre.length; i++) {
      var Q = N.iskre[i]; if (s.iskra[i] <= 0 || (Q.b !== b && Q.b !== SVE)) continue;
      var d = Math.sqrt((x - s.x) * (x - s.x) + (y - s.y + 4) * (y - s.y + 4)), q = (48 - d) / 14; if (q > k) k = q;
    }
    return k > 1 ? 1 : k;
  }
  function bojaIma(N, b, y) { // остало из првог нивоа: само по линији, без времена
    var i = N.linB[b]; if (i < 0) return 1; var k = (N.linije[i].y0 + 10 - y) / 20; return k < 0 ? 0 : k > 1 ? 1 : k;
  }
  function brojZvezda(m) { var n = 0; while (m) { n += m & 1; m >>= 1; } return n; }
  function kv(a, b) { return a * a + b * b; }

  // Место на трагу за пратиоца: k-ти иде RAZMAK * (k + 1) мрва иза Плавке.
  function mestoNaTragu(s, k, izlaz) {
    var tr = s.trag, n = tr.length / 2, j = n - 1 - RAZMAK * (k + 1) - 2;
    if (n === 0) { izlaz.x = s.x; izlaz.y = s.y; return izlaz; }
    if (j < 0) j = 0;
    izlaz.x = tr[j * 2]; izlaz.y = tr[j * 2 + 1]; return izlaz;
  }
  // Спора животиња иде по самом трагу (да не сече кроз стену): од мрве која јој је најближа ка свом месту у колони.
  // Памти докле је стигла (b.ta, редни број мрве), да се тамо где се Плавка вратила истим путем не окрене назад.
  function poTragu(s, k, b, izlaz) {
    var tr = s.trag, n = tr.length / 2, j = n - 1 - RAZMAK * (k + 1) - 2, naj = 1e12, gde = 0, i, prva = s.trN - n, i0, i1;
    if (n === 0) { izlaz.x = s.x; izlaz.y = s.y; return izlaz; }
    if (j < 0) j = 0;
    if (b.ta < 0) { i0 = Math.max(0, n - 24); i1 = n - 1; } else { i0 = Math.max(0, b.ta - prva); i1 = Math.min(n - 1, i0 + 14); }
    for (i = i0; i <= i1; i++) { var d = kv(tr[i * 2] - b.x, tr[i * 2 + 1] - b.y); if (d <= naj) { naj = d; gde = i; } }
    b.ta = prva + gde;
    gde = Math.min(Math.max(j, i0), gde + 3); if (gde > n - 1) gde = n - 1;
    izlaz.x = tr[gde * 2]; izlaz.y = tr[gde * 2 + 1]; return izlaz;
  }
  function domXY(N, s, h, izlaz) { var H = N.domovi[h]; if (H.kor) { izlaz.x = s.korn.x; izlaz.y = s.korn.y; } else { izlaz.x = H.x; izlaz.y = H.y - 24; } return izlaz; }

  var tmp = { x: 0, y: 0 };
  // u: { x, y } од -1 до 1 (палица, тастери или бот)
  function korak(N, s, u) {
    var dog = s.dog, i, j, d2, h; dog.length = 0;
    s.t++;
    linije(N, s);
    if (N.korn) { // корњача плива својим путем, без обзира на Плавку
      var K = s.korn, PT = N.korn.put;
      if (K.p > 0) { K.p--; K.vx = K.vy = 0; }
      else { var kc = PT[K.i], kdx = kc.x - K.x, kdy = kc.y - K.y, kd = Math.sqrt(kdx * kdx + kdy * kdy), kv1 = N.korn.v * DT;
        if (kd <= kv1) { K.x = kc.x; K.y = kc.y; K.p = kc.p; K.i = (K.i + 1) % PT.length; K.vx = K.vy = 0; }
        else { K.x += kdx / kd * kv1; K.y += kdy / kd * kv1; K.vx = kdx / kd * N.korn.v; K.vy = kdy / kd * N.korn.v; if (Math.abs(kdx) > 1) K.sm = kdx > 0 ? 1 : -1; } }
    }
    if (s.kraj || s.mrtav) { s.vx *= 0.9; s.vy *= 0.9; s.brz = 0; pratioci(N, s); return s; }

    var mod = N.mod;
    if (mod && mod.pre) mod.pre(N, s, dog, u);

    // ----- кретање -----
    var ux = u.x || 0, uy = u.y || 0, n = Math.sqrt(ux * ux + uy * uy);
    if (n > 1) { ux /= n; uy /= n; n = 1; }
    if (s.uv) { /* у ваздуху нема управљања (16. ниво) */ }
    else if (s.omam > 0) { s.omam--; s.vx *= 0.93; s.vy *= 0.93; }
    else if (n > 0.05) { s.vx += (ux * VMAX - s.vx) * UBRZ; s.vy += (uy * VMAX - s.vy) * UBRZ; if (Math.abs(ux) > 0.25) s.smer = ux > 0 ? 1 : -1; }
    else { s.vx *= 1 - KOC; s.vy *= 1 - KOC; if (kv(s.vx, s.vy) < 1) { s.vx = 0; s.vy = 0; } }
    var sx = 0, sy = 0, zak = 1;
    if (N.korn) { zak = izm((Math.sqrt(kv(s.korn.x - s.x, s.korn.y - s.y)) - (R_ZAKLON - 14)) / 14, 0, 1); s.zak = zak < .5 ? 1 : 0; }
    if (mod && mod.zaklon) { zak = mod.zaklon(N, s); s.zak = zak < .5 ? 1 : 0; } // Кит заклања од струје (24. ниво)
    for (i = 0; i < N.struje.length; i++) {
      var q = N.struje[i];
      if (s.x > q.x0 && s.x < q.x1 && s.y > q.y0 && s.y < q.y1) {
        // слаба струја јењава ка свим ивицама; јака само на улазу и излазу, да уз зид нема провлачења
        var ivica = q.jaka ? (Math.abs(q.vy) >= Math.abs(q.vx) ? Math.min(s.y - q.y0, q.y1 - s.y) : Math.min(s.x - q.x0, q.x1 - s.x)) / 14 : Math.min(s.x - q.x0, q.x1 - s.x, s.y - q.y0, q.y1 - s.y) / 14;
        if (ivica > 1) ivica = 1; if (s.obrt && s.obrt[i]) ivica = -ivica; sx += q.vx * ivica * zak; sy += q.vy * ivica * zak;
      }
    }
    if (mod && mod.guraj) sy += mod.guraj(N, s, s.x, s.y);
    if (mod && mod.vuci) sx += mod.vuci(N, s, s.x, s.y);
    if (!(mod && mod.let && mod.let(N, s, dog))) { // у ваздуху (16. ниво) кретање води mod.let
      s.x += (s.vx + sx) * DT; s.y += (s.vy + sy) * DT;
      gurni(N, s, R); if (mod && mod.gurni) mod.gurni(N, s, s, R);
      if (mod && mod.povrsina) { // површина се помера (19. ниво): кад се вода спусти, Плавка падне за њом
        var vr2 = mod.povrsina(N, s, s.x) + 6; if (s.y < vr2) { s.y += Math.min(vr2 - s.y, 260 * DT); if (s.vy < 0) s.vy = 0; gurni(N, s, R); }
      }
      var vrh = N.povrsina + 6; if (s.y < vrh && !(mod && mod.probij && mod.probij(N, s, sx, sy, dog))) { s.y = vrh; if (s.vy < 0) s.vy = 0; }
    }
    s.brz = Math.sqrt(kv(s.vx, s.vy));
    s.sj += (Math.min(1, s.brz / VMAX) - s.sj) * 0.06; // плави сјај расте са брзином
    if (s.ner > 0) s.ner--;
    if (s.pl > 0) s.pl--;
    if (s.tr > 0) s.tr--;
    var tr = s.trag, nt = tr.length;
    if (!nt || kv(tr[nt - 2] - s.x, tr[nt - 1] - s.y) >= MRVA * MRVA) { tr.push(s.x, s.y); s.trN++; if (tr.length > TRAG_NAJ * 2) tr.splice(0, 2); }

    // ----- линије боја, пећина и искре -----
    var zona = 0;
    for (i = 0; i < N.linije.length; i++) if (s.y >= s.lin[i]) zona++;
    if (zona !== s.zona) { dog.push([zona > s.zona ? 'dole' : 'gore', zona > s.zona ? zona - 1 : zona]); s.zona = zona; }
    if (N.imaPecinu) { var up = N.polja[Math.floor(s.y / T) * N.w + Math.floor(s.x / T)] === 3 ? 1 : 0; if (up !== s.upec) { s.upec = up; dog.push([up ? 'u-pecinu' : 'iz-pecine', 0]); } }
    for (i = 0; i < N.iskre.length; i++) {
      var Q = N.iskre[i];
      if (ima(N, s, Q.b, s.x, s.y) >= 0.7) { if (s.iskra[i] < Q.T) { if (s.iskra[i] < Q.T - 45) dog.push(['iskra', i]); s.iskra[i] = Q.T; } }
      else if (s.iskra[i] > 0) { s.iskra[i]--; if (s.iskra[i] === 180) dog.push(['iskra-malo', i]); if (s.iskra[i] === 0) dog.push(['iskra-kraj', i]); }
    }
    if (N.mrackoI >= 0) { var MR = s.pr[N.mrackoI]; s.senka = kv(MR.x - s.x, MR.y - s.y) < R_SENKA * R_SENKA ? 1 : 0; }

    // ----- залутале животиње -----
    var prate = 0;
    for (j = 0; j < N.bebe.length; j++) if (s.b[j].st === 1) prate++;
    for (j = 0; j < N.bebe.length; j++) {
      var B = N.bebe[j], b = s.b[j];
      if (mod && mod.ziv && mod.ziv(N, s, j, dog)) continue; // начин је сам водио ову животињу
      if (b.st === 0) {
        d2 = kv(b.x - s.x, b.y - s.y);
        var sv = B.nacin === 'svetlo', vidi = !sv && ima(N, s, B.b, b.x, b.y) > .5 ? 1 : 0, imaI = 0, moze, RB = R_BUDI;
        for (i = 0; i < B.isk.length; i++) if (s.iskra[B.isk[i]] > 0) imaI = 1;
        if (vidi !== b.vd) { b.vd = vidi; dog.push([vidi ? 'obojila' : 'zaspala', j]); }
        if (sv) { moze = s.sj > .45; RB = 22 + 90 * s.sj; }   // дубинска животиња: буди је плави сјај, а њега има само кад Плавка јури
        else if (N.nacin === 'budi') moze = vidi;              // јутро: буди се тек кад њена боја стигне до ње
        else moze = vidi || imaI;
        if (b.bez > 0) { // бежи на друго место; док не стигне, не може да се пробуди
          var M = B.mesta[b.m]; b.bez--; b.x += (M.x - b.x) * 0.13; b.y += (M.y - b.y) * 0.13; if (b.bez === 0) { b.x = M.x; b.y = M.y; }
        } else if (b.kr > 0) { b.kr--; if (b.kr === 0) dog.push(['izviri', j]); } // сакривена у трави
        else if (N.plasiV && !sv && s.brz > N.plasiV && d2 < R_PLASI * R_PLASI && s.pl === 0 && (B.krije || B.mesta.length > 1)) {
          if (B.krije) { b.kr = N.krijeT || 120; b.bud = 0; s.pl = 90; dog.push(['krije', j]); }
          else { b.m = (b.m + 1) % B.mesta.length; b.bez = 42; b.sm = B.mesta[b.m].x > b.x ? 1 : -1; b.bud = 0; s.pl = 90; dog.push(['plasi', j]); }
        } else if (d2 < RB * RB) {
          if (moze && (sv || !N.plasiV || s.brz < V_TIHO)) {
            b.bud++;
            if (b.bud >= N.budiT) {
              b.red = s.brP++;
              if (N.nacin === 'budi') { b.st = 5; s.brD++; dog.push(['budi', j]); if (s.brD === N.bebe.length) { s.svi = 1; dog.push(['svi', 0]); } }
              else { b.st = 1; prate++; dog.push([vidi && !imaI ? 'podje' : 'budi', j]); }
            }
          } else { if (b.bud > 0) b.bud--; if (s.tr === 0 && d2 < R_BUDI * R_BUDI) { s.tr = 150; dog.push([moze ? 'brzo' : sv ? 'sporo' : N.nacin === 'budi' ? 'rano' : 'treba', j]); } }
        } else if (b.bud > 0) b.bud--;
      } else if (b.st === 1) { // прати Плавку по трагу
        var rang = 0; for (i = 0; i < N.bebe.length; i++) if (s.b[i].st === 1 && s.b[i].red < b.red) rang++;
        var px = b.x;
        if (B.spor && N.sporV) { // спора животиња: иде својом брзином; ако Плавка одјури, остане да чека
          poTragu(s, rang, b, tmp);
          var gx = tmp.x - b.x, gy = tmp.y - b.y, gd = Math.sqrt(gx * gx + gy * gy), gv = N.sporV * DT;
          if (kv(tmp.x - s.x, tmp.y - s.y) >= (24 + rang * 8) * (24 + rang * 8)) { if (gd > gv) { b.x += gx / gd * gv; b.y += gy / gd * gv; } else { b.x = tmp.x; b.y = tmp.y; } }
          if (kv(b.x - s.x, b.y - s.y) > R_GUBI * R_GUBI) { b.st = 3; b.ta = -1; prate--; dog.push(['zaostala', j]); }
        } else {
          mestoNaTragu(s, rang, tmp);
          // не завлачи се под Плавку: ако је место на трагу преблизу њој, животиња стане мало даље, тамо где већ јесте
          var fx = tmp.x - s.x, fy = tmp.y - s.y, FR = 24 + rang * 8;
          if (fx * fx + fy * fy < FR * FR) { fx = b.x - s.x; fy = b.y - s.y; var fd = Math.sqrt(fx * fx + fy * fy); if (fd < 1) { fx = -s.smer; fy = 0.5; fd = 1.12; } tmp.x = s.x + fx / fd * FR; tmp.y = s.y + fy / fd * FR; }
          b.x += (tmp.x - b.x) * 0.2; b.y += (tmp.y - b.y) * 0.2;
        }
        if (Math.abs(b.x - px) > 0.15) b.sm = b.x > px ? 1 : -1;
      } else if (b.st === 2) { // иде кући, па остаје тамо
        if (b.kas > 0) b.kas--; else {
          var HD = N.domovi[B.dom], cn = N.domBr[B.dom], kx, ky;
          if (HD.kor) { kx = s.korn.x + (b.kod - (cn - 1) / 2) * 12; ky = s.korn.y - 17 - (b.kod % 2) * 5; }
          else { kx = HD.x + (b.kod - (cn - 1) / 2) * 15; ky = HD.y - 30 - (b.kod % 2) * 9; }
          b.x += (kx - b.x) * (HD.kor ? 0.12 : 0.07); b.y += (ky - b.y) * (HD.kor ? 0.12 : 0.07); if (Math.abs(kx - b.x) > 1) b.sm = kx > b.x ? 1 : -1; else if (HD.kor) b.sm = s.korn.sm;
        }
      } else if (b.st === 3) { // заостала је: чека да се Плавка врати по њу, полако
        if (kv(b.x - s.x, b.y - s.y) < R_BUDI * R_BUDI && s.brz < V_TIHO) { b.st = 1; prate++; dog.push(['opet-prati', j]); }
      }
    }
    if (mod) { prate = 0; for (j = 0; j < N.bebe.length; j++) if (s.b[j].st === 1) prate++; }
    if (prate > 0) for (h = 0; h < N.domovi.length; h++) {
      domXY(N, s, h, tmp);
      if (kv(tmp.x - s.x, tmp.y - s.y) >= R_DOM * R_DOM) continue;
      var kas = 0;
      for (j = 0; j < N.bebe.length; j++) if (s.b[j].st === 1 && N.bebe[j].dom === h) { s.b[j].st = 2; s.b[j].kas = kas; s.b[j].kod = s.kod[h]++; kas += 10; s.brD++; dog.push(['dom', j]); }
      if (kas && s.brD === N.bebe.length) { s.svi = 1; dog.push(['svi', 0]); }
    }

    // ----- шкољке, звездице и медузе фењери -----
    for (j = 0; j < N.skoljke.length; j++) {
      if (s.skOtv >> j & 1) continue;
      if (kv(N.skoljke[j].x - s.x, N.skoljke[j].y - s.y) < R_SK * R_SK && s.brz < V_MIR) { if (++s.sk[j] >= N.skT) { s.skOtv |= 1 << j; dog.push(['skoljka', j]); } }
      else if (s.sk[j] > 0) s.sk[j] = Math.max(0, s.sk[j] - 2);
    }
    for (j = 0; j < N.zvezde.length; j++) {
      var Z = N.zvezde[j];
      if (s.zvezde >> j & 1 || (Z.sk >= 0 && !(s.skOtv >> Z.sk & 1)) || (mod && mod.zvezda && !mod.zvezda(N, s, j))) continue;
      if (kv(Z.x - s.x, Z.y - s.y) < R_ZV * R_ZV) { s.zvezde |= 1 << j; dog.push(['zvezda', j]); }
    }
    for (j = 0; j < N.fenjeri.length; j++) {
      if (s.fenjU >> j & 1) continue;
      if (kv(N.fenjeri[j].x - s.x, N.fenjeri[j].y - s.y) < R_FENJ * R_FENJ && s.brz < V_MIR) { if (++s.fenj[j] >= N.fenjT) { s.fenjU |= 1 << j; dog.push(['fenjer', j]); } }
      else if (s.fenj[j] > 0) s.fenj[j] = Math.max(0, s.fenj[j] - 2);
    }

    // ----- ноћ: ко спава, а кога је Плавкина светлост пробудила -----
    if (N.spavaci.length) {
      var budnih = 0, RS = 24 + 84 * s.sj;
      for (j = 0; j < N.spavaci.length; j++) {
        var SP = N.spavaci[j], z = s.sp[j], dz = kv(SP.x - s.x, SP.y - s.y);
        if (!z.bud) { // спава: буди је Плавкин сјај, ако Плавка јури ван Мрачкове сенке
          if (!s.senka && s.sj > .6 && dz < RS * RS) { if (++z.n >= 26) { z.bud = 1; z.n = 0; dog.push(['probudi', j]); } } else if (z.n > 0) z.n--;
        } else {      // будна: заспи кад Плавка мирује поред ње, у Мрачковој сенци
          if (s.senka && s.brz < V_MIR * 2 && dz < R_USP * R_USP) { if (++z.n >= N.uspT) { z.bud = 0; z.n = 0; dog.push(['zaspi', j]); } } else if (z.n > 0) z.n = Math.max(0, z.n - 2);
        }
        if (z.bud) budnih++;
      }
      s.brD = N.spavaci.length - budnih;
      if (!budnih && !s.svi) { s.svi = 1; dog.push(['svi', 0]); } else if (budnih && s.svi) s.svi = 0;
    }

    // ----- морски јежеви -----
    if (s.ner === 0) for (j = 0; j < N.jezevi.length; j++) {
      var J = N.jezevi[j], dx = s.x - J.x, dy = s.y - J.y, dd = R + J.r - 2;
      if (kv(dx, dy) < dd * dd) {
        var dj = Math.sqrt(kv(dx, dy)) || 1;
        s.vx = dx / dj * 190; s.vy = dy / dj * 190; s.omam = 16; s.ner = 110; s.srca--; dog.push(['boc', j]);
        if (N.gasi) for (i = 0; i < N.iskre.length; i++) if (s.iskra[i] > 0 && ima(N, s, N.iskre[i].b, s.x, s.y) < 0.7) { s.iskra[i] = 0; dog.push(['iskra-kraj', i]); }
        if (s.srca <= 0) { s.mrtav = 1; dog.push(['kraj-srca', 0]); }
        break;
      }
    }

    pratioci(N, s);
    // ----- крај: сви су збринути, а Плавка је опет на површини (или је, у осмом нивоу, стигла до Кита) -----
    if (s.svi && !s.mrtav && (mod && mod.kraj ? mod.kraj(N, s) : N.cilj === 'dom' || s.y < N.povrsina + 14)) { s.kraj = 1; dog.push(['cilj', 0]); }
    return s;
  }

  // Брат или сестра прати Плавку до своје линије и ту је сачека. Ко остане далеко, дође као зрак светлости.
  function pratioci(N, s) {
    var prate = 0, i;
    for (i = 0; i < N.bebe.length; i++) if (s.b[i].st === 1) prate++;
    for (i = 0; i < N.pratioci.length; i++) {
      var P = N.pratioci[i], q = s.pr[i], Ly = P.lin >= 0 ? s.lin[P.lin] - 20 : 1e9;
      mestoNaTragu(s, (P.ko === 'mracko' ? 0 : 1 + prate) + i, tmp);
      // не прилази ближе од RAZ: кад Плавка стане, брат или сестра остану поред ње, а не преко ње
      var ax = tmp.x - s.x, ay = tmp.y - s.y;
      if (ax * ax + ay * ay < RAZ * RAZ) { ax = q.x - s.x; ay = q.y - s.y; var ad = Math.sqrt(ax * ax + ay * ay); if (ad < 1) { ax = -s.smer; ay = 0; ad = 1; } if (ad < RAZ) { tmp.x = s.x + ax / ad * RAZ; tmp.y = s.y + ay / ad * RAZ; } else { tmp.x = q.x; tmp.y = q.y; } }
      if (s.y < Ly) { if (tmp.y < Ly) { q.tx = tmp.x; q.ty = Math.max(tmp.y, N.povrsina + 12); } if (q.ceka) { q.ceka = 0; s.dog.push(['opet', i]); } }
      else if (!q.ceka) { q.ceka = 1; s.dog.push(['ceka', i]); }
      if (q.ty > Ly) q.ty = Math.max(Ly, N.povrsina + 12); // кад се линија подигне, и дете се повуче за њом
      var dx = q.tx - q.x, dy = q.ty - q.y, d = Math.sqrt(dx * dx + dy * dy);
      if (q.zrak > 0) { q.zrak--; q.x += dx * 0.28; q.y += dy * 0.28; q.v = 0; }
      else if (d > (P.ko === 'mracko' ? 260 : 170) && !q.ceka) { q.zrak = 16; s.dog.push(['zrak', i]); }
      else if (d > 1.5) { var v = Math.min(VMAX * (P.ko === 'mracko' ? V_MRACKO : 0.92) * DT, d * 0.1); q.x += dx / d * v; q.y += dy / d * v; q.v = v / DT; if (Math.abs(dx) > 3) q.smer = dx > 0 ? 1 : -1; gurni(N, q, 6); }
      else q.v = 0;
    }
  }

  var Svet = {
    T: T, DT: DT, TEZINE: TEZINE, BOJE: BOJE, SVE: SVE, R: R, VMAX: VMAX, R_BUDI: R_BUDI, R_PLASI: R_PLASI, V_TIHO: V_TIHO, R_DOM: R_DOM, R_SK: R_SK, V_MIR: V_MIR,
    R_ZAKLON: R_ZAKLON, R_GUBI: R_GUBI, R_FENJ: R_FENJ, R_SENKA: R_SENKA, R_USP: R_USP, JAKA: JAKA,
    MOD: MOD, napravi: napravi, pocetno: pocetno, korak: korak, cvrsto: cvrsto, cvrstoXY: cvrstoXY, gurni: gurni, bojaIma: bojaIma, brojZvezda: brojZvezda, mestoNaTragu: mestoNaTragu,
    ima: ima, boja: boja, svetlost: svetlost, uZraku: uZraku, linije: linije, domXY: domXY
  };
  if (typeof module !== 'undefined' && module.exports) { module.exports = Svet; require('./svet2.js'); require('./svet3.js'); require('./svet4.js'); } else root.Svet = Svet;
})(typeof window !== 'undefined' ? window : this);

// „Дуга преко крова”: правила игре, без слике. Исти фајл ради у прегледачу и у Node-у (провере у фасцикли alat).
// Све мере су у јединицама света: једно поље је 24, а лик је висок око 40. Корак је увек 1/60 секунде.
(function (root) {
  'use strict';
  var T = 24, DT = 1 / 60, POLA = 7, VIS = 34, G_GORE = 1500, KLIZ = 240;
  // OSL: колико лик сме да виси преко ивице а да и даље стоји. У игри је једнако POLA; алат га смањује (hendikep)
  // да провери да ли ниво има решење и кад се на свакој ивици остави резерва. UBOD: исто за додир са пчелом.
  var OSL = POLA, UBOD = POLA + 7, KOJOT = 6; // KOJOT: колико слика после ивице скок још важи (алат га гаси)
  // Плавка трчи најбрже и скаче најдаље. Мрачко је спорији и скаче краће, али пада полако и слеће тачно.
  var LIK = {
    plavka: { brzina: 150, skok: 455, gDole: 1700, pad: 420, ubTlo: 1500, ubVaz: 1000 },
    mracko: { brzina: 105, skok: 410, gDole: 800, pad: 150, ubTlo: 1300, ubVaz: 900 }
  };
  // лебдење на пахуљи маслачка: dize слика се диже брзином gore, па тоне брзином dole; ветар га носи strana. raste: за колико слика израсте нова пахуља.
  var LEB = { dize: 30, gore: 48, dole: 36, strana: 110, raste: 180 };
  var TEZINE = ['L', 'S', 'T'];
  // седми свет. Гусеница: дужина кад је скупљена и кад је испружена, брзина пружања и бежања, колико слика чека без јахача.
  var GUS = { min: 30, max: 102, brz: 130, nazad: 240, ceka: 120 };
  // Пузавица: висина саксије, пола ширине врха, највише водоравних делова и листова, ширина листа.
  var NAL = { prag: 0.12, puni: 0.8, ceka: 20 }; // налепнице: испод prag не држе; дању се напуне за puni секунди
  var LOZ = { sak: 24, pola: 18, nv: 12, nl: 48, list: 22 };

  // ---------- градња нивоа ----------
  // opis.gradi(g) зове алатке испод. Свака прима и samo: 'L', 'LS', 'ST'... (на којим тежинама постоји).
  function napravi(opis, tez) {
    var w = opis.sirina, h = opis.visina || 14;
    var N = { id: opis.id, tez: tez, w: w, h: h, W: w * T, H: h * T, polja: new Uint8Array(w * h), povrsi: [], pcele: [], zvezde: [], lampe: [],
      ekrani: [], znaci: [], ukrasi: [], suncokreti: [], semena: [], oblaci: [], voda: [], pokretne: [], potoci: [], vetrovi: [], zmajevi: [], maslacci: [], ledovi: [], snegovi: [], grudve: [], hladovi: [], kapije: [], tockovi: [], sante: [], prozori: [], tacke: [], crte: [], jutra: [], kapci: [], zatv: null, hub: null, kruzi: [], slama: null, kisa: null, duga: null, tra: 1.3, jez: null, cilj: null, pocetak: null, dnoY: (h - 1) * T + 6, opis: opis };
    N.bacaci = []; N.gusenice = []; N.ptice = []; N.ovce = []; N.loze = [];
    N.nalepnice = []; N.nalTraje = 5; N.reke = []; N.stene = []; N.ploce = []; N.dvo = false; N.dvoje = false; N.pocetak2 = null; N.poljaG = null; N.poljaD = null;
    var strana = null, oznake = { ukrasi: 0, znaci: 0, lampe: 0, zvezde: 0, pcele: 0 };
    function obelezi() { var lik = strana === 'dole' ? 'mracko' : 'plavka'; for (var k in oznake) { if (strana) for (var i = oznake[k]; i < N[k].length; i++) { N[k][i].str = lik; if (k === 'zvezde') N[k][i].kad = strana === 'dole' ? 2 : 1; } oznake[k] = N[k].length; } }
    function ima(o) { return !o || !o.samo || o.samo.indexOf(tez) >= 0; }
    function povrs(p) { p.i = N.povrsi.length; N.povrsi.push(p); return p; }
    function pokretna(c0, c1, r, o, p) {
      var w = (o.sir || 2) * T;
      p.x0 = c0 * T; p.x1 = c0 * T + w; p.y0 = p.y1 = r * T; p.dx = p.dy = 0;
      p.kr = { xa: c0 * T, xb: c1 * T, ya: r * T, yb: (o.r1 === undefined ? r : o.r1) * T, per: o.per || 8, faza: o.faza || 0, w: w, raz: 1 + 2 * (o.stoj === undefined ? 0.15 : o.stoj) };
      N.pokretne.push(povrs(p).i);
    }
    var g = {
      t: tez, T: T,
      zemlja: function (c0, c1, r, o) { if (ima(o)) for (var c = c0; c <= c1; c++) for (var q = r; q < h; q++) N.polja[q * w + c] = 1; },
      blok: function (c0, c1, r0, r1, o) { if (ima(o)) for (var c = c0; c <= c1; c++) for (var q = r0; q <= r1; q++) N.polja[q * w + c] = 1; },
      brisi: function (c0, c1, r0, r1, o) { if (ima(o)) for (var c = c0; c <= c1; c++) for (var q = r0; q <= r1; q++) N.polja[q * w + c] = 0; },
      // r: ред на чијем је врху површина воде (језеро); без њега је вода ниско у јами (бара)
      voda: function (c0, c1, r) { N.voda.push({ x0: c0 * T, x1: (c1 + 1) * T, y: r === undefined ? undefined : r * T + 2 }); },
      daska: function (c0, c1, r, o) { if (ima(o)) povrs({ x0: c0 * T, y0: r * T, x1: (c1 + 1) * T, y1: r * T, kad: 0, vrsta: 'daska' }); },
      // сунчев зрак: постоји само дању. Раван је мост, а кос је тобоган низ који се клизи.
      zrak: function (c0, r0, c1, r1, o) { if (ima(o)) povrs({ x0: c0 * T, y0: r0 * T, x1: c1 * T, y1: r1 * T, kad: 1, vrsta: 'zrak', klizi: r0 !== r1, nebo: true }); },
      // раван зрак у комадима од по једног поља: под облаком нестаје само део који је у сенци
      zraci: function (c0, c1, r, o) { if (ima(o)) for (var c = c0; c <= c1; c++) povrs({ x0: c * T, y0: r * T, x1: (c + 1) * T, y1: r * T, kad: 1, vrsta: 'zrak', nebo: true, komad: true }); },
      // свици: само ноћу, по једна степеница на сваком пољу. Упаљен екран их у свом кругу гаси.
      svici: function (c0, c1, r, o) { if (ima(o)) for (var c = c0; c <= c1; c++) povrs({ x0: c * T, y0: r * T, x1: (c + 1) * T, y1: r * T, kad: 2, vrsta: 'svici', plavo: true }); },
      // месечева стаза: ноћу месечина на води држи као мост, поље по поље. Под облаком је нема.
      mesecina: function (c0, c1, r, o) { if (ima(o)) for (var c = c0; c <= c1; c++) povrs({ x0: c * T, y0: r * T, x1: (c + 1) * T, y1: r * T, kad: 2, vrsta: 'mesec', nebo: true }); },
      // локвањ: мали лист на води, ту је и дању и ноћу
      lokvanj: function (c, r, o) { if (ima(o)) povrs({ x0: c * T - 17, y0: r * T, x1: c * T + 17, y1: r * T, kad: 0, vrsta: 'lokvanj' }); },
      // семе пасуља: никне кад га Мрачко додирне (семе клија у мраку). Дању биљка рашири листове, и они су степенице;
      // ноћу их спусти. Листови су на свака два поља висине, наизменично десно и лево (o.prvi: -1 ако је први лево).
      seme: function (c, rTla, vis, o) {
        if (!ima(o)) return; o = o || {};
        var x = c * T + T / 2, i = N.semena.length, b = { x: x, y: rTla * T, vis: vis * T, listovi: [] }, st = o.prvi || 1;
        for (var v = 2; v <= vis; v += 2, st = -st) b.listovi.push(povrs({ x0: st > 0 ? x + 6 : x - 42, y0: (rTla - v) * T, x1: st > 0 ? x + 42 : x - 6, y1: (rTla - v) * T, kad: 1, vrsta: 'list', seme: i, strana: st }).i);
        N.semena.push(b);
      },
      // облак: плови лево-десно између колона c0 и c1 (средина облака). Под њим нема ни сунчевог зрака, ни месечеве стазе,
      // ни Великих кола. Свици светле сами, па им облак не смета. per је трајање једног одласка и повратка у секундама.
      oblak: function (c0, c1, sir, o) {
        // o.vetar: облак не плови сам, него га носи ветар: док је дан удесно, док је ноћ улево, o.brz поља у секунди, од o.od, и на граници стане.
        if (!ima(o)) return; o = o || {};
        N.oblaci.push({ xa: c0 * T, xb: c1 * T, w: sir * T, per: o.per || 10, faza: o.faza || 0, y: (o.r === undefined ? 1.6 : o.r) * T,
          vetar: !!o.vetar, brz: (o.brz || 3) * T, od: (o.od === undefined ? c0 : o.od) * T, i: N.oblaci.length });
      },
      // Покретне стазе. Иду тамо-амо између два места и носе лика који на њима стоји. c0 и c1 су леви крај на почетку и на крају
      // пута; o.r1 је ред на крају пута (за лет увис), o.sir ширина у пољима, o.per трајање одласка и повратка у секундама,
      // o.stoj колики део пута се „одсече” на сваком крају да би стаза тамо стајала (0.15 даје око петине времена на сваком крају).
      // рој свитаца: лети само ноћу, а у плавом сјају екрана се гаси као и остали свици
      roj: function (c0, c1, r, o) { if (ima(o)) pokretna(c0, c1, r, o || {}, { kad: 2, vrsta: 'roj', plavo: true }); },
      // зрак шетач: дању пролази кроз крошњу коју њише ветар, па шета тамо-амо. Под облаком га нема.
      setac: function (c0, c1, r, o) { if (ima(o)) pokretna(c0, c1, r, o || {}, { kad: 1, vrsta: 'zrak', nebo: true, setac: true }); },
      // поток у усеку на брду: ко упадне, враћа се на лампу (као пад у бару на дну нивоа)
      potok: function (c0, c1, r) { var v = { x0: c0 * T, x1: (c1 + 1) * T, y: r * T + 2, h: T - 2 }; N.voda.push(v); N.potoci.push(v); },
      // ноћни лептир: ноћу лети око свог фењера, дању спава на њему (обрнуто од пчеле)
      leptir: function (c, r, o) {
        if (!ima(o)) return; o = o || {};
        var brz = tez === 'T' ? 0.72 : tez === 'S' ? 0.86 : 1;
        N.pcele.push({ nocna: true, x: c * T, y: r * T, ax: (o.ax || 0) * T, ay: (o.ay === undefined ? 1 : o.ay) * T, per: (o.per || 3) * brz, faza: o.faza || 0, k: o.k || 1,
          sx: o.fenjer !== undefined ? o.fenjer * T + T / 2 : c * T, sy: o.fenjerR !== undefined ? o.fenjerR * T - 44 : r * T + (o.ay === undefined ? 1 : Math.abs(o.ay)) * T });
      },
      // крошња кроз коју пролази зрак шетач (само слика)
      krosnja: function (c, r, cStablo) { N.ukrasi.push({ vrsta: 'krosnja', x: c * T + T / 2, y: r * T, sx: (cStablo === undefined ? c - 3 : cStablo) * T + T / 2 }); },
      fenjer: function (c, rTla, o) { if (ima(o)) N.ukrasi.push({ vrsta: 'fenjer', x: c * T + T / 2, y: rTla * T }); },
      bor: function (c, rTla, v) { N.ukrasi.push({ vrsta: 'bor', x: c * T + T / 2, y: rTla * T, v: v || 1 }); },
      stena: function (c, rTla, v) { N.ukrasi.push({ vrsta: 'stena', x: c * T + T / 2, y: rTla * T, v: v || 1 }); },
      vocka: function (c, rTla, voce, v) { N.ukrasi.push({ vrsta: 'drvo', x: c * T + T / 2, y: rTla * T, v: v || 2, voce: voce || 'jabuka' }); },
      trska: function (c, rTla) { N.ukrasi.push({ vrsta: 'trska', x: c * T + T / 2, y: rTla * T }); },
      vrba: function (c, rTla) { N.ukrasi.push({ vrsta: 'vrba', x: c * T + T / 2, y: rTla * T }); },
      // Велика кола: седам звезда, руда и кола. Хода се по руди и по горњој ивици кола.
      kola: function (c, r, o) {
        if (!ima(o)) return;
        var x = c * T, y = r * T, z = [[0, 0], [42, -10], [86, -13], [130, 0], [192, 0], [184, 44], [134, 40]].map(function (p) { return [x + p[0], y + p[1]]; });
        var k = { zv: z, delovi: [] };
        for (var i = 0; i < 4; i++) k.delovi.push(povrs({ x0: z[i][0], y0: z[i][1], x1: z[i + 1][0], y1: z[i + 1][1], kad: 2, vrsta: 'kola', plavo: true, nebo: true }).i);
        N.ukrasi.push({ vrsta: 'kola', zv: z, delovi: k.delovi });
      },
      // сунцокрет: дању гледа ка сунцу (глава је степеник десно), ноћу враћа главу (степеник лево)
      suncokret: function (c, rTla, vis, o) {
        if (!ima(o)) return;
        var x = c * T + T / 2, y = (rTla - vis) * T, s = { x: x, yTla: rTla * T, y: y, smesko: o && o.smesko };
        s.dan = povrs({ x0: x + 10, y0: y, x1: x + 44, y1: y, kad: 1, vrsta: 'cvet' }).i;
        s.noc = povrs({ x0: x - 44, y0: y, x1: x - 10, y1: y, kad: 2, vrsta: 'cvet' }).i;
        N.suncokreti.push(s);
      },
      // пчела: дању лети око свог цвета, ноћу спава на њему
      pcela: function (c, r, o) {
        if (!ima(o)) return; o = o || {};
        var brz = tez === 'T' ? 0.72 : tez === 'S' ? 0.86 : 1;
        N.pcele.push({ x: c * T, y: r * T, ax: (o.ax || 0) * T, ay: (o.ay === undefined ? 1 : o.ay) * T, per: (o.per || 3) * brz, faza: o.faza || 0, k: o.k || 1,
          sx: o.cvet !== undefined ? o.cvet * T + T / 2 : c * T, sy: o.cvetR !== undefined ? o.cvetR * T - 20 : r * T + (o.ay === undefined ? 1 : Math.abs(o.ay)) * T });
      },
      cvet: function (c, rTla, boja) { N.ukrasi.push({ vrsta: 'cvet', x: c * T + T / 2, y: rTla * T, boja: boja || 0 }); },
      lampa: function (c, rTla, o) { if (ima(o)) N.lampe.push({ x: c * T + T / 2, y: rTla * T, str: null }); },
      zvezda: function (c, r, kad, o) { if (ima(o)) N.zvezde.push({ x: c * T + T / 2, y: r * T + T / 2, kad: kad || 0 }); },
      ekran: function (c, rTla, R, o) { if (ima(o)) N.ekrani.push({ x: c * T + T / 2, y: rTla * T, R: (R || 5) * T }); },
      znak: function (c, rTla, lik, o) { if (ima(o || { samo: 'L' })) N.znaci.push({ x: c * T + T / 2, y: rTla * T, lik: lik }); },
      zbun: function (c, rTla) { N.ukrasi.push({ vrsta: 'zbun', x: c * T + T / 2, y: rTla * T }); },
      drvo: function (c, rTla, v) { N.ukrasi.push({ vrsta: 'drvo', x: c * T + T / 2, y: rTla * T, v: v || 1 }); },
      tunel: function (c0, c1, r) { N.ukrasi.push({ vrsta: 'tunel', x: (c0 + c1 + 1) * T / 2, x0: c0 * T, x1: (c1 + 1) * T, y: r * T }); },
      kuca: function (c, rTla) { N.ukrasi.push({ vrsta: 'kuca', x: c * T + T / 2, y: rTla * T }); },
      jez: function (c, rTla, cZbun) { N.jez = { x: c * T + T / 2, y: rTla * T, zbun: cZbun * T + T / 2 }; },
      // o.glava: [најмање, највише] полупречник грудве (у пољима) коју Снешко прима као главу; без ње циљ не важи
      cilj: function (c, rTla, ko, o) { N.cilj = { x: c * T + T / 2, y: rTla * T, ko: ko, str: strana ? (strana === 'dole' ? 'mracko' : 'plavka') : null, glava: o && o.glava ? [o.glava[0] * T, o.glava[1] * T] : null }; },
      // ---------- четврти свет: ветар дању дува удесно (уз брдо), ноћу улево (низ брдо) ----------
      // појас ветра: лика који је у ваздуху носи у страну, jak јединица у секунди. Ко стоји, тога ветар не помера.
      vetar: function (c0, c1, r0, r1, o) { if (ima(o)) N.vetrovi.push({ x0: c0 * T, x1: (c1 + 1) * T, y0: r0 * T, y1: (r1 + 1) * T, jak: (o && o.jak) || 60 }); },
      vetrokaz: function (c, rTla) { N.ukrasi.push({ vrsta: 'vetrokaz', x: c * T + T / 2, y: rTla * T }); },
      // змај: плоча широка o.sir поља, на канапу дужине o.duz поља везаном за кочић. Дању стоји десно, ноћу лево од кочића, под углом
      // o.ugao од усправног; кад се лик замени, за N.tra секунди пређе у луку преко врха и понесе онога ко на њему стоји. Држи оба лика.
      zmaj: function (c, rTla, o) {
        if (!ima(o)) return; o = o || {};
        var w = (o.sir || 3) * T, p = povrs({ x0: 0, y0: 0, x1: w, y1: 0, dx: 0, dy: 0, kad: 0, vrsta: 'zmaj', zm: { x: c * T + T / 2, y: rTla * T, d: (o.duz || 5) * T, u: (o.ugao || 70) * Math.PI / 180, w: w, i: N.zmajevi.length } });
        N.tra = o.tra || N.tra; N.zmajevi.push(p.i);
      },
      // o.trag: [лик, слика замене], пут који се на „Лако” црта тачкицама.
      // маслачак: ко га додирне, ухвати пахуљу и лебди (види korak). Пахуља израсте поново после три секунде.
      maslacak: function (c, rTla, o) { if (ima(o)) N.maslacci.push({ x: c * T + T / 2, y: rTla * T, trag: tez === 'L' && o && o.trag ? o.trag : null }); },
      // стог сена: чврст степеник на тлу
      stog: function (c0, c1, r, o) {
        if (!ima(o)) return; var q = r;
        for (; q < h && !N.polja[q * w + c0]; q++) for (var c = c0; c <= c1; c++) N.polja[q * w + c] = 1;
        N.ukrasi.push({ vrsta: 'stog', x: (c0 + c1 + 1) * T / 2, x0: c0 * T, x1: (c1 + 1) * T, y: r * T, h: (q - r) * T });
      },
      // ---------- пети свет: дању се топи и тече, ноћу се леди и стоји ----------
      // плоча леда преко воде. Сав лед у нивоу има једну дебљину (s.led), а носи док је већа од N.led.drzi.
      led: function (c0, c1, r, o) { if (ima(o)) N.ledovi.push(povrs({ x0: c0 * T, y0: r * T, x1: (c1 + 1) * T, y1: r * T, kad: 0, vrsta: 'led' }).i); },
      sneg: function (c0, c1, r, o) { if (ima(o)) N.snegovi.push({ x0: c0 * T, x1: (c1 + 1) * T, y: r * T }); },
      // грудва: Плавка је гура, на снегу расте, на сунцу се топи; врх јој је степеник. Стање је у s.gr (x, y, полупречник, брзина пада).
      grudva: function (c, rTla, o) { if (ima(o)) { var i = N.grudve.length; N.grudve.push({ x: c * T + T / 2, y: rTla * T, p: povrs({ x0: 0, y0: 0, x1: 1, y1: 0, kad: 0, vrsta: 'grudva', gi: i }).i }); } },
      // хлад: у тим колонама се ништа не топи
      hlad: function (c0, c1, o) { if (ima(o)) N.hladovi.push({ x0: c0 * T, x1: (c1 + 1) * T, y: o && o.r !== undefined ? o.r * T : -1 }); },
      // камени лук: ликови пролазе, а грудва само ако је нижа од лука. Балван је исто то, са луком висине нула: грудва не може преко њега.
      mlin: function (c, rTla) { N.ukrasi.push({ vrsta: 'mlin', x: c * T + T / 2, y: rTla * T }); },
      kapija: function (c, rTla, vis, o) { if (ima(o)) N.kapije.push({ x: c * T + T / 2, y: rTla * T, vis: vis * T }); },
      balvan: function (c, rTla, o) { if (ima(o)) N.kapije.push({ x: c * T + T / 2, y: rTla * T, vis: 0 }); },
      // воденични точак: n лопатица ширине o.sir на полупречнику R. Лево се диже, преко врха иде удесно. Један круг траје o.per секунди дана.
      tocak: function (c, r, R, o) {
        if (!ima(o)) return; var q = { x: c * T, y: r * T, R: R * T, n: o.n || 6, per: o.per, sir: (o.sir || 2) * T, prva: N.povrsi.length };
        for (var k = 0; k < q.n; k++) povrs({ x0: 0, y0: 0, x1: 1, y1: 0, dx: 0, dy: 0, kad: 0, vrsta: 'lopatica', nosi: true });
        N.tockovi.push(q);
      },
      // санте: низ плоча леда на води између колона c0 и c1, једна на сваких o.raz поља. Дању плове o.brz поља у секунди (минус је улево),
      // ноћу стоје. На крајевима клизе под обалу. o.topi: свака има своју дебљину (s.deb), дању тањи а ноћу дебља.
      santa: function (c0, c1, r, o) {
        if (!ima(o)) return; var duz = (c1 + 1 - c0) * T, raz = o.raz * T, sir = o.sir * T, q = { x0: c0 * T, x1: (c1 + 1) * T, y: r * T, brz: o.brz * T, sir: sir, raz: raz, topi: !!o.topi, od: (o.od || 0) * T, n: Math.ceil((duz + sir) / raz - 1e-6), prva: N.povrsi.length, deb: N.brSanti };
        for (var k = 0; k < q.n; k++) povrs({ x0: 0, y0: r * T, x1: 1, y1: r * T, dx: 0, dy: 0, kad: 0, vrsta: 'santa', nosi: true, deb: q.topi ? N.brSanti++ : -1 });
        N.sante.push(q);
      },
      // ---------- шести свет: ноћно небо се не види одмах и не стоји на месту ----------
      // звездице: плоче широке једно поље, само ноћу. jac 1 сјајна (држи чим падне ноћ), 2 слаба (кад се очи навикну), 3 најслабија (после дугог чекања)
      zvezdice: function (c0, c1, r, jac, o) { if (ima(o)) for (var c = c0; c <= c1; c++) povrs({ x0: c * T, y0: r * T, x1: (c + 1) * T, y1: r * T, kad: 2, vrsta: 'zvezdica', jac: jac || 1 }); },
      // прозор у (c, r) и његово светло од колоне c0 до c1 и од реда r0 до r1 (ивице, не поља). trepce: { tama, svetlo } у секундама
      prozor: function (c, r, c0, c1, r0, r1, o) { if (ima(o)) N.prozori.push({ x: c * T, y: r * T, x0: c0 * T, x1: c1 * T, y0: r0 * T, y1: r1 * T, trepce: (o && o.trepce) || null }); },
      // Северњача: плоча широка два поља око (c, r), стоји целе ноћи
      severnjaca: function (c, r, o) { if (ima(o)) { N.hub = { x: c * T, y: r * T }; povrs({ x0: (c - 1) * T, y0: r * T, x1: (c + 1) * T, y1: r * T, kad: 2, vrsta: 'kruzna', kk: -1 }); } },
      // звезда која кружи: у кораку k неба лева ивица јој је у колони c и реду r, а сваки корак је окрене за четвртину круга око Северњаче.
      // За сваки корак неба постоји посебна плоча (kk), а носи само она чији је корак сада. Северњача мора да се зада пре њих.
      kruzi: function (c, r, k, o) {
        if (!ima(o)) return; var n = opis.nebo.koraka, zv = N.kruzi.length, q = { mesta: [] };
        for (var j = 0; j < n; j++) { var dx = (c + 1) * T - N.hub.x, dy = r * T - N.hub.y, i, a; for (i = 0; i < (j - (k || 0) + n) % n; i++) { a = dx; dx = dy; dy = -a; }
          var x = N.hub.x + dx, y = N.hub.y + dy, van = y < T || y > N.H - T || x < 0 || x > N.W;
          q.mesta.push({ x: x, y: y, van: van }); if (!van) povrs({ x0: x - T, y0: y, x1: x + T, y1: y, kad: 2, vrsta: 'kruzna', kk: j, zv: zv }); }
        N.kruzi.push(q);
      },
      // звезда сазвежђа (Мрачко је упали додиром) и црта између две звезде (мост кад су обе упаљене)
      tacka: function (id, c, r, o) { if (ima(o)) N.tacke.push({ id: id, x: c * T, y: r * T }); },
      crta: function (a, b, o) {
        if (!ima(o)) return; var i, ia, ib; for (i = 0; i < N.tacke.length; i++) { if (N.tacke[i].id === a) ia = i; if (N.tacke[i].id === b) ib = i; }
        var p = N.tacke[ia], q = N.tacke[ib], l = p.x <= q.x ? [p, q] : [q, p];
        N.crte.push(povrs({ x0: l[0].x, y0: l[0].y, x1: l[1].x, y1: l[1].y, kad: 2, vrsta: 'crta', a: ia, b: ib, m: (1 << ia) | (1 << ib) }).i);
      },
      // само слика: унутрашњост куће и димњак у позадини
      soba: function (c0, c1, r0, r1) { N.ukrasi.push({ vrsta: 'soba', x: c0 * T, x0: c0 * T, x1: (c1 + 1) * T, y0: r0 * T, y1: (r1 + 1) * T }); },
      dimnjak: function (c0, c1, r0, r1) { N.ukrasi.push({ vrsta: 'dimnjak', x: c0 * T, x0: c0 * T, x1: (c1 + 1) * T, y0: r0 * T, y1: (r1 + 1) * T }); },
      slama: function (c0, r0, c1, r1) { N.slama = { x0: c0 * T, y0: r0 * T, x1: c1 * T, y1: r1 * T }; },
      // јутарњи зрак кроз ред q, од колоне c0 удесно до првог зида или затвореног капка. Дању се хода по његовој доњој ивици.
      jutro: function (q, c0, o) { if (ima(o)) N.jutra.push({ q: q, c0: c0, i: N.jutra.length }); },
      // капак у пољу (c, q). par: клизни, затвара или ред q или ред par (gore: на почетку затвара par). vrata: висок два поља, не пушта ни лика.
      // rucke: [колона, ред тла] помера капак додиром у ходу; [колона, ред тла, 2] је уже које виси два поља изнад тла и вуче се скоком
      kapak: function (c, q, o) { if (ima(o)) { o = o || {}; var i = N.kapci.length; N.kapci.push({ c: c, q: q, par: o.par, gore: !!o.gore, vrata: !!o.vrata, rucke: (o.rucke || []).map(function (u) { return { x: u[0] * T, y: u[1] * T, uze: !!u[2], kapak: i }; }) }); } },
      kisa: function (c0, c1, o) { if (ima(o)) N.kisa = { x0: c0 * T, x1: (c1 + 1) * T, c0: c0 }; },
      // дуга: лук од (c0, r0) до (c1, r1) по ком се хода као по косом мосту; постоји дању, кад доњи зрак стигне до кише
      duga: function (c0, r0, c1, r1, o) {
        if (!ima(o)) return; N.duga = { delovi: [] }; var n = 10, u = function (i) { i /= n; return [(c0 + (c1 - c0) * i) * T, (r0 + (r1 - r0) * i * (1.3 - 0.3 * i)) * T]; };
        for (var i = 0; i < n; i++) { var a = u(i), b = u(i + 1); N.duga.delovi.push(povrs({ x0: a[0], y0: a[1], x1: b[0], y1: b[1], kad: 1, vrsta: 'duga' }).i); }
      },
      // ---------- седми свет: Цветна башта ----------
      // цвет који баца: затворен пупољак је степеник, а кад се под ликом отвори, баци га o.jak поља увис.
      // o.otv 'dan': жути, отвара се дању (степеник је Мрачку); o.otv 'noc': бели, отвара се ноћу (степеник је Плавки).
      bacac: function (c, rTla, vis, o) {
        if (!ima(o)) return; o = o || {};
        var x = c * T + T / 2, y = (rTla - vis) * T, dan = o.otv !== 'noc', jak = o.jak || 5;
        var p = povrs({ x0: x - 20, y0: y, x1: x + 20, y1: y, kad: dan ? 2 : 1, vrsta: 'pupoljak', baca: Math.sqrt(2 * G_GORE * jak * T) });
        N.bacaci.push({ x: x, yTla: rTla * T, y: y, dan: dan, p: p.i, jak: jak });
      },
      // гусеница мерач на гранчици од колоне c0 до c1 у реду r. Гранчица не држи лика, држе га само гусеничина леђа.
      // Миче се само док је неко јаше: дању пружи предњи крај, ноћу привуче задњи. Без јахача се после две секунде врати на почетак.
      gusenica: function (c0, c1, r, o) {
        if (!ima(o)) return;
        var p = povrs({ x0: c0 * T, y0: r * T - 9, x1: c0 * T + GUS.min, y1: r * T - 9, dx: 0, dy: 0, kad: 0, vrsta: 'gusenica', gu: N.gusenice.length });
        N.gusenice.push({ x0: c0 * T, x1: c1 * T, y: r * T, p: p.i });
      },
      // птица: сваких o.per секунди прелети изнад голог дела гранчице од колоне c0 до c1 (лет траје o.leti секунди, пре њега o.opom секунди опомене).
      // Док је птица изнад голог дела, гусеница на њему мора да буде испружена и мирна; иначе побегне на почетак гранчице.
      ptica: function (c0, c1, r, o) { if (!ima(o)) return; o = o || {}; N.ptice.push({ x0: c0 * T, x1: c1 * T, y: r * T, per: o.per || 6, leti: o.leti || 1.5, opom: o.opom || 1.2, faza: o.faza || 0 }); },
      // овца: дању шета између колона c0 и c1 по тлу у реду r, ноћу легне где се затекла. Од овце која спава лик се одбије o.jak поља увис.
      ovca: function (c0, c1, r, o) {
        if (!ima(o)) return; o = o || {};
        var p = povrs({ x0: 0, y0: r * T - 20, x1: 1, y1: r * T - 20, kad: 2, vrsta: 'ovca', ov: N.ovce.length, odb: Math.sqrt(2 * G_GORE * (o.jak || 4.2) * T) });
        N.ovce.push({ x0: c0 * T + 19, x1: (c1 + 1) * T - 19, y: r * T, od: (o.od === undefined ? c0 : o.od) * T + T / 2, smer: o.smer || 1, brz: (o.brz || 1.4) * T, p: p.i, jak: o.jak || 4.2 });
      },
      // пузавица: саксија је на тлу у реду rTla, на граници колона c-1 и c. Расте само док лик стоји на њеном врху:
      // дању удесно, ноћу увис. Водоравна стабљика и листови остају као степеници. Кад лик са тла додирне саксију, креће испочетка.
      loza: function (c, rTla, o) {
        if (!ima(o)) return; o = o || {};
        var Lz = { x: c * T, y: rTla * T - LOZ.sak, yTla: rTla * T, max: (o.max || 40) * T, brz: (o.brz || (tez === 'L' ? 1.6 : tez === 'S' ? 1.9 : 2.2)) * T, vod: [], lis: [] }, k;
        Lz.vrh = povrs({ x0: Lz.x - LOZ.pola, y0: Lz.y, x1: Lz.x + LOZ.pola, y1: Lz.y, dx: 0, dy: 0, kad: 0, vrsta: 'loza-vrh', lz: N.loze.length }).i;
        for (k = 0; k < LOZ.nv; k++) Lz.vod.push(povrs({ x0: -999, y0: 0, x1: -998, y1: 0, kad: 0, vrsta: 'loza' }).i);
        for (k = 0; k < LOZ.nl; k++) Lz.lis.push(povrs({ x0: -999, y0: 0, x1: -998, y1: 0, kad: 0, vrsta: 'loza-list' }).i);
        N.loze.push(Lz);
      },
      // ---------- осми свет ----------
      // налепница која светли: држи само ноћу и само док светли. Дању се све налепнице пуне, ноћу се полако гасе.
      nalepnica: function (c, r, o) { if (!ima(o)) return; o = o || {}; var sir = (o.sir || 2) * T; N.nalepnice.push(povrs({ x0: c * T, y0: r * T, x1: c * T + sir, y1: r * T, kad: 2, vrsta: 'nalepnica', nal: true }).i); },
      // поток са сплавом од колоне c0 до c1: ноћу је вода у реду rN, дању надође до реда rV. Сплав плови удесно само док је лик на њему.
      reka: function (c0, c1, rN, rV, o) {
        o = o || {}; var R = { x0: c0 * T, x1: (c1 + 1) * T, yN: rN * T, yV: rV * T, sir: (o.sir || 2.5) * T, brz: (o.brz || 2) * T, dize: (o.dize || 1.2) * T, od: (o.od === undefined ? c0 : o.od) * T, i: N.reke.length };
        R.p = povrs({ x0: R.od, y0: R.yN - 5, x1: R.od + R.sir, y1: R.yN - 5, dx: 0, dy: 0, kad: 0, vrsta: 'splav', rk: R.i }).i; N.reke.push(R);
      },
      // камен у потоку, врх му је у реду r: сплав прелази преко њега само кад је вода изнад врха
      kamen: function (c0, c1, r, o) { if (ima(o)) N.stene.push({ x0: c0 * T + 4, x1: (c1 + 1) * T - 4, y: r * T }); },
      // плоча на тлу и мост који постоји само док неко стоји на плочи (враћа број плоче за most)
      ploca: function (c, rTla, o) { if (!ima(o)) return -1; N.ploce.push({ x: c * T + T / 2, y: rTla * T }); return N.ploce.length - 1; },
      most: function (c0, c1, r, pl, o) { if (ima(o)) povrs({ x0: c0 * T, y0: r * T, x1: (c1 + 1) * T, y1: r * T, kad: 0, vrsta: 'most', plo: pl }); },
      // две стране Земље: све што се после гради иде на ту страну ('gore' је дан и Плавка, 'dole' ноћ и Мрачко). Обе стране имају исте мере.
      strana: function (ko) { obelezi(); if (!N.dvo) { N.dvo = true; N.poljaG = N.polja; N.poljaD = new Uint8Array(w * h); } strana = ko; N.polja = ko === 'dole' ? N.poljaD : N.poljaG; },
      // два лика на два места: Мрачко почиње овде, а замена пребацује на оног другог
      pocetak2: function (c, rTla) { N.pocetak2 = { x: c * T + T / 2, y: rTla * T }; N.dvoje = true; },
      pocetak: function (c, rTla) { N.pocetak = { x: c * T + T / 2, y: rTla * T }; }
    };
    N.brSanti = 0;
    if (opis.oci) N.oci = opis.oci;
    if (opis.led) N.led = { ledi: opis.led[tez].ledi, topi: opis.led[tez].topi, drzi: opis.led.drzi };
    if (opis.grudva) { var og = opis.grudva; N.gr = { raste: og[tez].raste, topi: og[tez].topi * T, r0: og.r0 * T, min: og.min * T, max: og.max * T, gura: og.gura }; }
    opis.gradi(g);
    N.basta = N.gusenice.length + N.ovce.length + N.loze.length > 0;
    obelezi(); if (N.dvo) N.polja = N.poljaG;
    if (opis.nalepnice) N.nalTraje = opis.nalepnice[tez];
    N.svet8 = N.nalepnice.length + N.reke.length + N.ploce.length > 0;
    if (N.jutra.length || N.kapci.length) sagradiJutra(N, povrs);
    N.povrsi.forEach(function (p) { p.nagib = (p.y1 - p.y0) / (p.x1 - p.x0); });
    namesti(N, pocetno(N));
    return N;
  }

  function cvrsto(N, c, r) { if (c < 0 || c >= N.w) return true; if (r < 0 || r >= N.h) return false; return N.polja[r * N.w + c] === 1 || N.zatv !== null && N.zatv[r * N.w + c] === 1; }
  function Y(p, x) { var q = x < p.x0 ? p.x0 : x > p.x1 ? p.x1 : x; return p.y0 + (q - p.x0) * p.nagib; }
  // ---------- шести свет ----------
  // Зрак се дели на комаде тамо где му пут могу да затворе капци, па цео комад или постоји или не. Хода се само где изнад има места за лика.
  function sagradiJutra(N, povrs) {
    N.zatv = new Uint8Array(N.w * N.h); N.krajevi = {};
    N.jutra.forEach(function (j) {
      var c = j.c0, zid = c; while (zid < N.w && !N.polja[j.q * N.w + zid]) zid++;
      function rez(c) { return N.kapci.some(function (k) { return k.c === c && (k.q === j.q || k.par === j.q || k.vrata && k.q - 1 === j.q); }); }
      while (c < zid) {
        if (N.polja[(j.q - 1) * N.w + c]) { c++; continue; }
        var a = c++; while (c < zid && !N.polja[(j.q - 1) * N.w + c] && !rez(c) && !rez(c - 1)) c++;
        povrs({ x0: a * T, y0: (j.q + 1) * T, x1: c * T, y1: (j.q + 1) * T, kad: 1, vrsta: 'jutro', j: j.i, c0: a });
      }
      j.zid = zid;
    });
  }
  // s.kap: по један бит за капак (обичан: 1 је отворен; клизни: 1 затвара горњи прозор, 0 доњи)
  function zatvorena(k, bit) { return k.par !== undefined ? [bit ? k.par : k.q] : bit ? [] : k.vrata ? [k.q, k.q - 1] : [k.q]; }
  function postaviKapke(N, kap) {
    if (N.kapSada === kap) return; N.kapSada = kap; N.zatv.fill(0);
    N.kapci.forEach(function (k, i) { zatvorena(k, kap >> i & 1).forEach(function (r) { N.zatv[r * N.w + k.c] = 1; }); });
  }
  // колона у којој зрак j стаје кад су капци у стању kap
  function krajZraka(N, kap, j) {
    var e = N.krajevi[kap];
    if (!e) e = N.krajevi[kap] = N.jutra.map(function (J) { var c = J.zid; N.kapci.forEach(function (k, i) { if (k.c >= J.c0 && k.c < c && zatvorena(k, kap >> i & 1).indexOf(J.q) >= 0) c = k.c; }); return c; });
    return e[j];
  }
  function dugaIma(N, kap) { return !!N.duga && !!N.kisa && krajZraka(N, kap, 0) >= N.kisa.c0; }
  // светло прозора: 0 угашен, 1 упаљен, 2 угашен али трепери (последња секунда мрака)
  function prozorSija(N, q, t) { if (!q.trepce) return 1; var f = (t / 60) % (q.trepce.tama + q.trepce.svetlo); return f >= q.trepce.tama ? 1 : f >= q.trepce.tama - N.oci.opomena ? 2 : 0; }
  function uSvetlu(N, t, x, y) { for (var i = 0; i < N.prozori.length; i++) { var q = N.prozori[i]; if (x > q.x0 && x < q.x1 && y > q.y0 && y < q.y1 && prozorSija(N, q, t) === 1) return true; } return false; }
  function pragOciju(N, jac) { return jac === 3 ? N.oci.duga : jac === 2 ? N.oci.navika : 0; }
  function uPlavom(N, s, x, y) {
    for (var i = 0; i < N.ekrani.length; i++) { if (s.ekrani >> i & 1) continue; var e = N.ekrani[i], dx = x - e.x, dy = y - (e.y - 12); if (dx * dx + dy * dy < e.R * e.R) return true; }
    return false;
  }
  // Покретне стазе немају стање: место зависи само од времена. postavi их намести за слику t и запамти помак од претходне слике.
  // Ко чита N.povrsi ван корака (алат, слика), мора пре тога да позове postavi за време које гледа.
  // На оба краја пута стаза мало стоји (k.raz растеже кретање преко крајева, па се вишак одсече), да се на њу лако стане и са ње сиђе.
  function deoPuta(k, t) { var f = (0.5 - 0.5 * Math.cos(2 * Math.PI * (t / 60) / k.per + k.faza) - 0.5) * k.raz + 0.5; return f < 0 ? 0 : f > 1 ? 1 : f; }
  function postavi(N, t) {
    for (var i = 0; i < N.pokretne.length; i++) {
      var p = N.povrsi[N.pokretne[i]], k = p.kr, f = deoPuta(k, t), f0 = deoPuta(k, t - 1);
      p.x0 = k.xa + (k.xb - k.xa) * f; p.x1 = p.x0 + k.w; p.y0 = p.y1 = k.ya + (k.yb - k.ya) * f;
      p.dx = (k.xb - k.xa) * (f - f0); p.dy = (k.yb - k.ya) * (f - f0);
    }
  }
  // Сви змајеви слушају исти ветар, па је довољан један број: luk иде од -1 (ноћ, лево) преко 0 (врх) до 1 (дан, десно).
  function postaviZmajeve(N, luk, pre) {
    for (var i = 0; i < N.zmajevi.length; i++) {
      var p = N.povrsi[N.zmajevi[i]], k = p.zm, a = k.u * luk, b = k.u * pre;
      p.x0 = k.x + k.d * Math.sin(a) - k.w / 2; p.x1 = p.x0 + k.w; p.y0 = p.y1 = k.y - k.d * Math.cos(a);
      p.dx = k.d * (Math.sin(a) - Math.sin(b)); p.dy = k.d * (Math.cos(b) - Math.cos(a));
    }
  }
  // Поток тече само дању: санте и точак зависе од његовог сата (s.tok, секунде дана), па ноћу стоје где су се затекли.
  function gdeSanta(q, k, tok) { var u = q.n * q.raz, a = (k * q.raz + q.od + tok * q.brz + q.sir) % u; if (a < 0) a += u; return a - q.sir; }
  function postaviTok(N, tok, pre) {
    var i, k, q, p, a, b;
    for (i = 0; i < N.sante.length; i++) for (q = N.sante[i], k = 0; k < q.n; k++) {
      p = N.povrsi[q.prva + k]; a = gdeSanta(q, k, tok);
      p.x0 = q.x0 + Math.max(0, a); p.x1 = Math.max(p.x0, Math.min(q.x1, q.x0 + a + q.sir)); p.dx = (tok - pre) * q.brz; p.cela = q.x0 + a;
    }
    for (i = 0; i < N.tockovi.length; i++) for (q = N.tockovi[i], k = 0; k < q.n; k++) {
      p = N.povrsi[q.prva + k]; a = 2 * Math.PI * (k / q.n + tok / q.per); b = 2 * Math.PI * (k / q.n + pre / q.per);
      p.x0 = q.x + q.R * Math.sin(a) - q.sir / 2; p.x1 = p.x0 + q.sir; p.y0 = p.y1 = q.y - q.R * Math.cos(a);
      p.dx = q.R * (Math.sin(a) - Math.sin(b)); p.dy = q.R * (Math.cos(b) - Math.cos(a));
    }
  }
  var GW = 0.8; // грудва држи и гура се на 0,8 полупречника (ниже од ивице круга, да лик не виси у ваздуху поред ње)
  function postaviGrudve(N, s) {
    for (var i = 0; i < N.grudve.length; i++) { var p = N.povrsi[N.grudve[i].p], r = s.gr[i * 4 + 2], x = r ? s.gr[i * 4] : -999; p.x0 = x - GW * r; p.x1 = x + GW * r; p.y0 = p.y1 = s.gr[i * 4 + 1] - 2 * r; }
  }
  // намести све што се креће онако како је у стању s (за алате и слику)
  function namesti(N, s) { if (N.zatv) postaviKapke(N, s.kap); postavi(N, s.t); postaviZmajeve(N, s.luk, s.luk); postaviTok(N, s.tok, s.tok); postaviGrudve(N, s); if (N.basta) postaviBastu(N, s); if (N.svet8) postaviOsmi(N, s); if (N.dvo) N.polja = s.lik === 'mracko' ? N.poljaD : N.poljaG; }
  // ---------- осми свет ----------
  function pritisnuta(N, s, i) { var q = N.ploce[i]; return s.tlo && Math.abs(s.x - q.x) < 20 && Math.abs(s.y - q.y) < 4 || N.dvoje && Math.abs(s.ox - q.x) < 20 && Math.abs(s.oy - q.y) < 4; }
  function splavY(N, R, x, v) { var y = v, k; for (k = 0; k < N.stene.length; k++) { var K = N.stene[k]; if (x + R.sir > K.x0 && x < K.x1 && K.y - 3 < y) y = K.y - 3; } return y - 5; }
  function postaviOsmi(N, s) { for (var i = 0; i < N.reke.length; i++) { var R = N.reke[i], p = N.povrsi[R.p]; p.x0 = s.rk[i * 2]; p.x1 = p.x0 + R.sir; p.y0 = p.y1 = splavY(N, R, p.x0, s.rk[i * 2 + 1]); } }
  function vratiOsmi(N, s) { for (var i = 0; i < N.reke.length; i++) s.rk[i * 2] = N.reke[i].od; postaviOsmi(N, s); }
  function koracajOsmi(N, s, noc) {
    var i, k, p;
    postaviOsmi(N, s);
    if (N.nalepnice.length) { var n0 = s.nal; if (noc) { s.nald = 0; s.nal = Math.max(0, s.nal - DT / N.nalTraje); } else if (++s.nald > NAL.ceka) s.nal = Math.min(1, s.nal + DT / NAL.puni); // пуне се тек кад дан потраје: брзо трептање дан-ноћ их не пуни
      if (!noc && n0 < 1 && s.nal >= 1) s.dog.push('nal-pune'); if (noc && n0 > NAL.prag && s.nal <= NAL.prag) s.dog.push('nal-gasne'); }
    if (N.ploce.length) { var m = 0; for (i = 0; i < N.ploce.length; i++) if (pritisnuta(N, s, i)) m |= 1 << i; if (m !== s.plo) { s.dog.push(m & ~s.plo ? 'ploca' : 'ploca-pusti'); s.plo = m; } }
    for (i = 0; i < N.reke.length; i++) {
      var R = N.reke[i], j = i * 2, x = s.rk[j], v = s.rk[j + 1], cilj = noc ? R.yN : R.yV, nx = x, nv, q, K; p = N.povrsi[R.p]; var jase = s.tlo && s.pov === R.p;
      nv = v < cilj ? Math.min(cilj, v + R.dize * DT) : Math.max(cilj, v - R.dize * DT);
      if (jase && nv < v) { q = Math.floor((s.y - (v - nv) - VIS) / T); if (cvrsto(N, Math.floor((s.x - POLA + .5) / T), q) || cvrsto(N, Math.floor((s.x + POLA - .5) / T), q)) nv = v; } // глава под граном: вода не може да га дигне
      if (jase) {
        nx = Math.min(R.x1 - R.sir, x + R.brz * DT);
        for (k = 0; k < N.stene.length; k++) { K = N.stene[k]; if (x + R.sir <= K.x0 + .01 && nx + R.sir > K.x0 && nv > K.y - 3) { nx = K.x0 - R.sir; if (x < nx - .01 || s.rkud !== k) { s.rkud = k; s.dog.push('splav-kamen'); } } }
        if (nx > x) { var c = Math.floor((s.x + nx - x + POLA) / T); for (q = Math.floor((s.y - VIS) / T); q <= Math.floor((s.y - 1) / T); q++) if (cvrsto(N, c, q)) { nx = x; if (s.rkud !== -2 - c && !cvrsto(N, c, Math.floor((s.y - 1) / T))) { s.rkud = -2 - c; s.dog.push('splav-grana'); } break; } }
      }
      var ry = splavY(N, R, nx, nv); p.dx = nx - x; p.dy = ry - p.y0; p.x0 = nx; p.x1 = nx + R.sir; p.y0 = p.y1 = ry;
      if (jase) ponesi(N, s, p);
      s.rk[j] = nx; s.rk[j + 1] = nv;
    }
  }
  // сме ли замена: на две стране Земље друга страна мора да буде слободна на том месту; код два лика мора се стајати на чврстом
  function smeZamena(N, s, novi) {
    var sme = true, c, q;
    if (N.dvo) { var pg = novi === 'mracko' ? N.poljaD : N.poljaG; for (c = Math.floor((s.x - POLA) / T); sme && c <= Math.floor((s.x + POLA) / T); c++) for (q = Math.floor((s.y - VIS) / T); q <= Math.floor((s.y - 1) / T); q++) if (c < 0 || c >= N.w || q >= 0 && q < N.h && pg[q * N.w + c] === 1) { sme = false; break; } }
    if (N.dvoje && !(s.tlo && s.pov < 0)) sme = false; // само са чврстог тла: онај који чека не сме да остане на мосту који може да нестане
    if (!sme) { s.hlad = 14; s.dog.push('ne-moze'); }
    return sme;
  }
  // ---------- седми свет ----------
  // птица: где је у свом кругу. gleda: баш је изнад голог дела гранчице.
  function pticaGde(B, t) {
    var f = ((t / 60 + B.faza) % B.per + B.per) % B.per, leti = f < B.leti, x = leti ? B.x0 - 50 + (B.x1 - B.x0 + 100) * f / B.leti : B.x0 - 50;
    return { leti: leti, opom: !leti && f >= B.per - B.opom, x: x, gleda: leti && x >= B.x0 && x <= B.x1, f: f };
  }
  function postaviLozu(N, Lz, a) {
    var x = Lz.x, y = Lz.y, iv = 0, il = 0, k, p, str = 1, h;
    for (k = 0; k < a.length; k++) {
      if (a[k] > 0) { if (iv < LOZ.nv) { p = N.povrsi[Lz.vod[iv++]]; p.x0 = x; p.x1 = x + a[k]; p.y0 = p.y1 = y; } x += a[k]; }
      else { for (h = T * .75; h < -a[k] - 8; h += T, str = -str) if (il < LOZ.nl) { p = N.povrsi[Lz.lis[il++]]; p.x0 = str > 0 ? x + 3 : x - 3 - LOZ.list; p.x1 = p.x0 + LOZ.list; p.y0 = p.y1 = y - h; p.str = str; } y += a[k]; }
    }
    for (; iv < LOZ.nv; iv++) { p = N.povrsi[Lz.vod[iv]]; p.x0 = -999; p.x1 = -998; }
    for (; il < LOZ.nl; il++) { p = N.povrsi[Lz.lis[il]]; p.x0 = -999; p.x1 = -998; }
    p = N.povrsi[Lz.vrh]; p.x0 = x - LOZ.pola; p.x1 = x + LOZ.pola; p.y0 = p.y1 = y;
  }
  function postaviBastu(N, s) {
    var i, p;
    for (i = 0; i < N.gusenice.length; i++) { p = N.povrsi[N.gusenice[i].p]; p.x0 = s.gus[i * 4]; p.x1 = p.x0 + s.gus[i * 4 + 1]; }
    for (i = 0; i < N.ovce.length; i++) { p = N.povrsi[N.ovce[i].p]; p.x0 = s.ov[i * 2] - 19; p.x1 = s.ov[i * 2] + 19; }
    for (i = 0; i < N.loze.length; i++) postaviLozu(N, N.loze[i], s.lz[i]);
  }
  function vratiBastu(N, s) { // после пада: гусенице на почетак гранчице, пузавице у саксију
    var i; for (i = 0; i < N.gusenice.length; i++) { s.gus[i * 4] = N.gusenice[i].x0; s.gus[i * 4 + 1] = GUS.min; s.gus[i * 4 + 2] = s.gus[i * 4 + 3] = 0; }
    for (i = 0; i < N.loze.length; i++) s.lz[i] = [];
  }
  function koracajBastu(N, s, noc) {
    var i, j, p, d, k;
    postaviBastu(N, s);
    for (i = 0; i < N.gusenice.length; i++) {
      var G = N.gusenice[i]; j = i * 4; p = N.povrsi[G.p];
      var jase = s.tlo && s.pov === G.p, r0 = s.gus[j], l0 = s.gus[j + 1], r1 = r0, l1 = l0;
      if (s.gus[j + 3]) { r1 = Math.max(G.x0, r0 - GUS.nazad * DT); l1 = Math.max(GUS.min, l0 - GUS.brz * DT); if (r1 === G.x0 && l1 === GUS.min) s.gus[j + 3] = 0; }
      else if (jase) {
        s.gus[j + 2] = 0;
        if (!noc) l1 = Math.min(GUS.max, G.x1 - r0, l0 + GUS.brz * DT); else { d = Math.min(l0 - GUS.min, GUS.brz * DT); r1 = r0 + d; l1 = l0 - d; }
        if (noc || l1 !== l0) for (k = 0; k < N.ptice.length; k++) { var B = N.ptice[k]; if (r0 + l0 > B.x0 && r0 < B.x1 && pticaGde(B, s.t).gleda) { s.gus[j + 3] = 1; s.dog.push('kljun'); break; } }
      } else if (r0 > G.x0 + .5 || l0 > GUS.min + .5) { if (++s.gus[j + 2] > GUS.ceka) s.gus[j + 3] = 1; }
      if (r1 !== r0 || l1 !== l0) {
        if (jase) { var nx = s.x <= r0 ? s.x + r1 - r0 : s.x >= r0 + l0 ? s.x + r1 + l1 - r0 - l0 : r1 + (s.x - r0) / l0 * l1; p.dx = nx - s.x; p.dy = 0; ponesi(N, s, p); }
        s.gus[j] = r1; s.gus[j + 1] = l1; p.x0 = r1; p.x1 = r1 + l1;
      }
    }
    if (!noc) for (i = 0; i < N.ovce.length; i++) {
      var O = N.ovce[i], ox; j = i * 2; ox = s.ov[j] + s.ov[j + 1] * O.brz * DT;
      if (ox > O.x1) { ox = O.x1; s.ov[j + 1] = -1; } else if (ox < O.x0) { ox = O.x0; s.ov[j + 1] = 1; }
      s.ov[j] = ox; p = N.povrsi[O.p]; p.x0 = ox - 19; p.x1 = ox + 19;
    }
    for (i = 0; i < N.loze.length; i++) {
      var Lz = N.loze[i], a = s.lz[i], n = a.length; p = N.povrsi[Lz.vrh];
      if (s.tlo && s.pov === Lz.vrh) {
        var hx = (p.x0 + p.x1) / 2, hy = p.y0, duz = 0, ok = true, c, q; for (k = 0; k < n; k++) duz += Math.abs(a[k]); d = Lz.brz * DT;
        if (duz >= Lz.max) continue;
        if (!noc) {
          c = Math.floor((hx + LOZ.pola + d) / T); if (c >= N.w - 1) ok = false;
          for (q = Math.floor((hy - VIS) / T); ok && q <= Math.floor((hy - 1) / T); q++) if (cvrsto(N, c, q)) ok = false;
          if (ok) { if (n && a[n - 1] > 0) a[n - 1] += d; else a.push(d); p.dx = d; p.dy = 0; }
        } else {
          q = Math.floor((hy - d - VIS) / T); if (q < 1) ok = false;
          for (c = Math.floor((Math.min(hx - LOZ.pola, s.x - POLA) + .5) / T); ok && c <= Math.floor((Math.max(hx + LOZ.pola, s.x + POLA) - .5) / T); c++) if (cvrsto(N, c, q)) ok = false;
          if (ok) { if (n && a[n - 1] < 0) a[n - 1] -= d; else a.push(-d); p.dx = 0; p.dy = -d; }
        }
        if (ok) { postaviLozu(N, Lz, a); ponesi(N, s, p); if (a.length > n && n) s.dog.push('loza-skrece'); }
      } else if (n && s.tlo && s.pov === -1 && Math.abs(s.x - Lz.x) < 16 && Math.abs(s.y - Lz.yTla) < 3) { s.lz[i] = []; postaviLozu(N, Lz, s.lz[i]); s.dog.push('loza-nova'); }
    }
  }
  // од овце која спава лик се одбије
  function odbij(N, s) { s.vy = -N.povrsi[s.pov].odb; s.tlo = 0; s.pov = -1; s.sk = 0; s.kojot = 0; s.bafer = 0; s.dog.push('odskok'); }
  function uHladu(N, x) { for (var i = 0; i < N.hladovi.length; i++) if (x >= N.hladovi[i].x0 && x <= N.hladovi[i].x1) return true; return false; }
  function naSnegu(N, x, y) { for (var i = 0; i < N.snegovi.length; i++) { var q = N.snegovi[i]; if (x >= q.x0 && x <= q.x1 && Math.abs(q.y - y) < 3) return true; } return false; }
  function vratiGrudvu(N, s, i) { var q = N.grudve[i], j = i * 4; s.gr[j] = q.x; s.gr[j + 1] = q.y; s.gr[j + 2] = N.gr.r0; s.gr[j + 3] = 0; }
  // топљење, пад и предаја Снешку; гурање је у guraj
  function koracajGrudve(N, s, dan) {
    for (var i = 0; i < N.grudve.length; i++) {
      var j = i * 4, x = s.gr[j], y = s.gr[j + 1], r = s.gr[j + 2]; if (!r) continue;
      if (!cvrsto(N, Math.floor(x / T), Math.floor((y + 1) / T)) || s.gr[j + 3] > 0) {
        s.gr[j + 3] += 1500 * DT; s.gr[j + 1] = y + s.gr[j + 3] * DT;
        if (s.gr[j + 1] - N.grudve[i].y > 3 * T) { vratiGrudvu(N, s, i); s.dog.push('grudva-pala'); }
        continue;
      }
      if (dan && r > N.gr.min && !naSnegu(N, x, y) && !uHladu(N, x)) s.gr[j + 2] = r = Math.max(N.gr.min, r - N.gr.topi * DT);
      var c = N.cilj; if (c.glava && !s.glava && Math.abs(x - c.x) < T && Math.abs(y - c.y) < 3) {
        if (r < c.glava[0]) { vratiGrudvu(N, s, i); s.dog.push('mala-glava'); } else if (r <= c.glava[1]) { s.glava = r; s.gr[j + 2] = 0; s.dog.push('glava'); }
      }
    }
    postaviGrudve(N, s);
  }
  // лик иде ка nx; грудва му је препрека, а Плавка је дању гура ако хода по истом тлу
  function guraj(N, s, nx, pravac, noc) {
    for (var i = 0; i < N.grudve.length; i++) {
      var j = i * 4, x = s.gr[j], y = s.gr[j + 1], r = s.gr[j + 2]; if (!r || s.y <= y - 2 * r + 3 || s.y - VIS >= y) continue;
      var w = GW * r + POLA, dir = s.x < x ? 1 : -1; if (Math.abs(nx - x) >= w || (nx - s.x) * dir <= 0) continue;
      if (noc || !s.tlo || pravac !== dir || Math.abs(s.y - y) > 3 || s.gr[j + 3] > 0) { nx = Math.abs(s.x - x) < w ? s.x : x - dir * w; s.vx = 0; continue; }
      nx = s.x + dir * Math.min(Math.abs(nx - s.x), N.gr.gura * DT); var gx = nx + dir * w; if ((gx - x) * dir <= 0) continue;
      var c = Math.floor((gx + dir * r) / T), q, k, stop = null;
      for (q = Math.floor((y - 2 * r + 1) / T); q <= Math.floor((y - 1) / T); q++) if (cvrsto(N, c, q)) stop = dir > 0 ? c * T : (c + 1) * T;
      for (k = 0; k < N.kapije.length; k++) { var K = N.kapije[k]; if (Math.abs(K.y - y) < 3 && 2 * r > K.vis && (K.x - x) * dir > 0 && (gx + dir * r - K.x) * dir > 0) stop = K.x; }
      if (stop !== null) { gx = stop - dir * (r + 0.01); if ((gx - x) * dir < 0) gx = x; nx = gx - dir * w; if ((nx - s.x) * dir < 0) nx = s.x; s.vx = 0; }
      else { s.vx = dir * N.gr.gura; s.gura = 3; }
      var put = Math.abs(gx - x); if (put > 0 && naSnegu(N, x, y)) s.gr[j + 2] = Math.min(N.gr.max, r + put * N.gr.raste);
      s.gr[j] = gx;
    }
    postaviGrudve(N, s); return nx;
  }
  // где је средина облака; облак који носи ветар памти место у стању (s.obl)
  function oblakGde(o, t, s) { if (o.vetar) return s && s.obl && s.obl.length > o.i ? s.obl[o.i] : o.od; return o.xa === o.xb ? o.xa : o.xa + (o.xb - o.xa) * (0.5 - 0.5 * Math.cos(2 * Math.PI * (t / 60) / o.per + o.faza)); }
  function podOblakom(N, t, x, s) {
    for (var i = 0; i < N.oblaci.length; i++) { var o = N.oblaci[i]; if (Math.abs(x - oblakGde(o, t, s)) < o.w / 2) return true; }
    return false;
  }
  function aktivna(N, s, p) {
    if (p.vrsta === 'led') return s.led > N.led.drzi;
    if (p.vrsta === 'santa') return p.x1 - p.x0 > 2 && (p.deb < 0 || s.deb[p.deb] > N.led.drzi);
    if (p.plo !== undefined) return p.plo < 0 || pritisnuta(N, s, p.plo);
    if (p.kad === 0) return true;
    var noc = s.lik === 'mracko';
    if (p.kad === 1 ? noc : !noc) return false;
    if (p.nal) return s.nal > NAL.prag;
    if (p.seme !== undefined && !(s.seme >> p.seme & 1)) return false;
    if (p.nebo && N.oblaci.length && podOblakom(N, s.t || 0, (p.x0 + p.x1) / 2, s)) return false;
    if (p.kad === 1) return p.vrsta === 'jutro' ? krajZraka(N, s.kap, p.j) > p.c0 : p.vrsta === 'duga' ? dugaIma(N, s.kap) : true;
    if (p.kk !== undefined) return p.kk < 0 || p.kk === s.nebo;
    if (p.m) return (s.upal & p.m) === p.m;
    if (p.jac > 1 && N.oci) return s.oci >= pragOciju(N, p.jac) || s.jos > 0 && s.josj >= p.jac;
    return !(p.plavo && uPlavom(N, s, (p.x0 + p.x1) / 2, (p.y0 + p.y1) / 2));
  }
  function pcelaGde(b, t, noc) {
    if (b.nocna ? !noc : noc) return { x: b.sx, y: b.sy, spava: true };
    var f = 2 * Math.PI * (t / 60) / b.per + b.faza;
    return { x: b.x + b.ax * Math.sin(f), y: b.y + b.ay * Math.sin(f * b.k + (b.ax ? 1.2 : 0)), spava: false };
  }
  // има ли ослонца тачно на висини y (за јежа и за лика који стоји)
  function oslonac(N, s, x, y, tol) {
    var r = Math.floor((y + 1) / T);
    if (Math.abs(y - r * T) <= 1 && cvrsto(N, Math.floor(x / T), r)) return -1;
    for (var i = 0; i < N.povrsi.length; i++) { var p = N.povrsi[i]; if (x < p.x0 - 0.01 || x > p.x1 + 0.01) continue; if (Math.abs(Y(p, x) - y) <= tol && aktivna(N, s, p)) return i; }
    return -2;
  }

  function pocetno(N) {
    var p = N.pocetak;
    return { t: 0, x: p.x, y: p.y, vx: 0, vy: 0, lik: 'plavka', tlo: 1, pov: -1, kojot: 0, bafer: 0, drzi: 0, sk: 0, smer: 1, srca: 3, nepov: 0, stoj: 0, hlad: 0,
      zvezde: 0, lampa: -1, ekrani: 0, seme: 0, jx: N.jez ? N.jez.x : 0, jsmer: 1, jstig: 0, jhod: 0, kraj: 0, mrtav: 0, padova: 0, zamena: 0, nal: 0, nald: 0, plo: 0, rkud: -1, rk: [].concat.apply([], N.reke.map(function (R) { return [R.od, R.yN]; })), ox: N.pocetak2 ? N.pocetak2.x : 0, oy: N.pocetak2 ? N.pocetak2.y : 0, vrx: p.x, vry: p.y,
      luk: 1, leb: 0, obl: N.oblaci.map(function (o) { return o.vetar ? o.od : 0; }), mas: N.maslacci.map(function () { return 0; }), dog: [],
      gus: [].concat.apply([], N.gusenice.map(function (G) { return [G.x0, GUS.min, 0, 0]; })), ov: [].concat.apply([], N.ovce.map(function (O) { return [O.od, O.smer]; })), lz: N.loze.map(function () { return []; }),
      tok: 0, led: 0, gura: 0, glava: 0, oci: 0, jos: 0, josj: 0, nebo: 0, upal: 0, uze: 0, kap: N.kapci.reduce(function (m, k, i) { return k.gore ? m | 1 << i : m; }, 0), deb: nizOd(N.brSanti, 1), gr: [].concat.apply([], N.grudve.map(function (q) { return [q.x, q.y, N.gr.r0, 0]; })) };
  }
  function pomeriKapak(N, s, bit) { var bila = dugaIma(N, s.kap); s.kap ^= bit; s.dog.push('kapak'); if (!bila && dugaIma(N, s.kap)) s.dog.push('duga'); postaviKapke(N, s.kap); }
  function nizOd(n, v) { var r = []; while (n-- > 0) r.push(v); return r; }
  function kopija(s) { var n = {}; for (var k in s) n[k] = s[k]; n.dog = []; if (s.obl.length) n.obl = s.obl.slice(); if (s.mas.length) n.mas = s.mas.slice(); if (s.deb.length) n.deb = s.deb.slice(); if (s.gr.length) n.gr = s.gr.slice(); if (s.gus.length) n.gus = s.gus.slice(); if (s.ov.length) n.ov = s.ov.slice(); if (s.rk.length) n.rk = s.rk.slice(); if (s.lz.length) n.lz = s.lz.map(function (a) { return a.slice(); }); return n; }

  // покретна стаза или змај носи лика; зид га зауставља
  function ponesi(N, s, p) {
    s.x += p.dx; s.y += p.dy;
    var nr0 = Math.floor((s.y - VIS) / T), nr1 = Math.floor((s.y - 1) / T), nc, nq;
    if (p.dx > 0) { nc = Math.floor((s.x + POLA) / T); for (nq = nr0; nq <= nr1; nq++) if (cvrsto(N, nc, nq)) { s.x = nc * T - POLA - 0.01; break; } }
    else if (p.dx < 0) { nc = Math.floor((s.x - POLA) / T); for (nq = nr0; nq <= nr1; nq++) if (cvrsto(N, nc, nq)) { s.x = (nc + 1) * T + POLA + 0.01; break; } }
  }
  function vetarGde(N, x, y) { for (var i = 0; i < N.vetrovi.length; i++) { var v = N.vetrovi[i]; if (x > v.x0 && x < v.x1 && y > v.y0 && y < v.y1) return v.jak; } return 0; }

  // Улаз: l, d (лево, десно), s (скок се држи), z (замена: 1 = други лик, или име лика)
  function korak(N, s, u) {
    if (s.kraj || s.mrtav) return s;
    s.t++;
    if (N.dvo) N.polja = s.lik === 'mracko' ? N.poljaD : N.poljaG;
    var L = LIK[s.lik], i, p;
    if (N.zatv) postaviKapke(N, s.kap);
    // покретне стазе: намести их за ову слику и понеси лика који стоји на једној од њих
    if (N.pokretne.length) {
      postavi(N, s.t);
      if (s.tlo && s.pov >= 0 && N.povrsi[s.pov].kr) {
        ponesi(N, s, N.povrsi[s.pov]);
      }
    }
    // ветар помера змајеве и облаке: дању удесно, ноћу улево
    if (N.zmajevi.length) {
      var pre = s.luk, kl = 2 / (N.tra * 60);
      s.luk = s.lik === 'mracko' ? Math.max(-1, s.luk - kl) : Math.min(1, s.luk + kl);
      postaviZmajeve(N, s.luk, pre);
      if (s.tlo && s.pov >= 0 && N.povrsi[s.pov].zm) ponesi(N, s, N.povrsi[s.pov]);
    }
    for (i = 0; i < N.oblaci.length; i++) { var ov = N.oblaci[i]; if (ov.vetar) s.obl[i] = s.lik === 'mracko' ? Math.max(ov.xa, s.obl[i] - ov.brz * DT) : Math.min(ov.xb, s.obl[i] + ov.brz * DT); }
    for (i = 0; i < s.mas.length; i++) if (s.mas[i] > 0) s.mas[i]--;
    // пети свет: дању поток тече и лед се топи, ноћу све стоји и лед дебља
    var danje = s.lik !== 'mracko';
    if (N.sante.length || N.tockovi.length) {
      var tok0 = s.tok; if (danje) s.tok += DT; postaviTok(N, s.tok, tok0);
      for (i = 0; i < N.sante.length; i++) { var qs = N.sante[i]; if (!qs.topi) continue; for (var ks = 0; ks < qs.n; ks++) {
        p = N.povrsi[qs.prva + ks]; var ds = s.deb[p.deb], naz = p.cela - qs.x0;
        if (qs.brz > 0 ? naz < -qs.sir + 2 : naz >= qs.x1 - qs.x0) ds = 1; // рађа се цела, под обалом
        else if (ds > 0 && !uHladu(N, (p.x0 + p.x1) / 2)) { var ds0 = ds; ds = danje ? Math.max(0, ds - DT / N.led.topi) : Math.min(1, ds + DT / N.led.ledi); if (ds0 > N.led.drzi && ds <= N.led.drzi && Math.abs(p.x0 - s.x) < 5 * T) s.dog.push('santa-puca'); }
        s.deb[p.deb] = ds; } }
      if (s.tlo && s.pov >= 0 && N.povrsi[s.pov].nosi) ponesi(N, s, N.povrsi[s.pov]);
    }
    if (N.ledovi.length) { var led0 = s.led; s.led = danje ? Math.max(0, s.led - DT / N.led.topi) : Math.min(1, s.led + DT / N.led.ledi);
      if ((led0 > N.led.drzi) !== (s.led > N.led.drzi)) s.dog.push(danje ? 'led-puko' : 'led-nosi'); }
    if (N.grudve.length) { koracajGrudve(N, s, danje); if (s.gura > 0) s.gura--; }
    if (s.hlad > 0) s.hlad--;
    if (s.nepov > 0) s.nepov--;
    // замена лика: тренутна, свуда, и усред скока
    if (u.z && s.hlad === 0 && s.stoj === 0) {
      var novi = u.z === 1 || u.z === true ? (s.lik === 'plavka' ? 'mracko' : 'plavka') : u.z;
      if (novi !== s.lik && smeZamena(N, s, novi)) { var pb = s.tlo && s.pov >= 0 ? N.povrsi[s.pov] : null; s.lik = novi; s.hlad = 10; s.zamena++; L = LIK[s.lik];
        if (pb && pb.baca) { s.vy = -pb.baca; s.tlo = 0; s.pov = -1; s.sk = 0; s.kojot = 0; s.bafer = 0; s.dog.push('bacaj'); } s.dog.push(novi === 'mracko' ? 'noc' : 'dan'); if (N.dvo) N.polja = novi === 'mracko' ? N.poljaD : N.poljaG;
        if (N.dvoje) { var zx = s.x, zy = s.y; s.x = s.ox; s.y = s.oy; s.ox = zx; s.oy = zy; s.vx = s.vy = 0; s.tlo = 1; s.pov = -1; s.sk = 0; s.kojot = 0; s.vrx = s.x; s.vry = s.y; }
        if (N.kruzi.length && novi === 'plavka') s.nebo = (s.nebo + 1) % N.opis.nebo.koraka; }
    }
    var noc = s.lik === 'mracko';
    if (N.basta) koracajBastu(N, s, noc);
    if (N.svet8) koracajOsmi(N, s, noc);
    // очи се навикавају на мрак: дан и светло прозора враћају бројач на нулу, а слаба звезда држи још мало кад Мрачка заслепи
    if (N.oci) {
      if (s.jos > 0) s.jos = Math.max(0, s.jos - DT);
      if (!noc) { s.oci = 0; s.jos = 0; }
      else if (uSvetlu(N, s.t, s.x, s.y - VIS / 2)) { if (s.oci >= N.oci.navika) { s.jos = N.oci.drzi; s.josj = s.oci >= N.oci.duga ? 3 : 2; s.dog.push('zaslepi'); } s.oci = 0; }
      else { var oc = s.oci; s.oci = Math.min(N.oci.duga + 1, s.oci + DT); if (oc < N.oci.navika && s.oci >= N.oci.navika) s.dog.push('navikle'); else if (oc < N.oci.duga && s.oci >= N.oci.duga) s.dog.push('navikle2'); }
    }
    var pravac = (u.d ? 1 : 0) - (u.l ? 1 : 0);
    if (s.stoj > 0) { s.stoj--; pravac = 0; }
    // лебдење на пахуљи маслачка: пола секунде се диже, па полако тоне. У страну га носи само ветар, а скок га пусти.
    if (s.leb) { if (u.s && !s.drzi) { s.leb = 0; s.drzi = 1; s.vy = 0; s.vx = (noc ? -1 : 1) * 60; s.dog.push('pusti'); } else { s.leb = Math.min(LEB.dize + 1, s.leb + 1); pravac = 0; s.vx = 0; s.smer = noc ? -1 : 1; } }
    // стоји ли још на нечему
    if (s.tlo) {
      var os = -2;
      if (s.pov >= 0) { p = N.povrsi[s.pov]; if (aktivna(N, s, p) && s.x >= p.x0 - OSL && s.x <= p.x1 + OSL) os = s.pov; }
      if (os === -2) {
        var r = Math.floor((s.y + 1) / T);
        if (Math.abs(s.y - r * T) <= 1 && (cvrsto(N, Math.floor((s.x - OSL + 0.5) / T), r) || cvrsto(N, Math.floor((s.x + OSL - 0.5) / T), r))) os = -1;
        else for (i = 0; i < N.povrsi.length; i++) { p = N.povrsi[i]; if (s.x < p.x0 - OSL || s.x > p.x1 + OSL) continue; if (Math.abs(Y(p, s.x) - s.y) <= 5 && aktivna(N, s, p)) { os = i; break; } }
      }
      if (os === -2) { if (s.pov >= 0 && N.povrsi[s.pov].klizi) s.vy = N.povrsi[s.pov].nagib * s.vx; s.tlo = 0; s.pov = -1; s.kojot = KOJOT; } else { s.pov = os; if (os >= 0) s.y = Y(N.povrsi[os], s.x); }
      if (s.tlo && s.pov >= 0 && N.povrsi[s.pov].odb) odbij(N, s);
    } else if (s.kojot > 0) s.kojot--;
    // скок: мало памти притисак пре тла и мало прашта после ивице
    if (u.s && !s.drzi) s.bafer = 7; else if (s.bafer > 0) s.bafer--;
    s.drzi = u.s ? 1 : 0;
    if (s.stoj > 0) s.bafer = 0;
    if (s.bafer > 0 && (s.tlo || s.kojot > 0)) { s.vy = -L.skok; s.tlo = 0; s.pov = -1; s.kojot = 0; s.bafer = 0; s.sk = 1; s.dog.push('skok'); }
    else if (s.sk) s.sk++;
    // пуштен тастер скраћује скок, али тек после четири слике: и најкраћи додир пребаци лика преко једног поља
    if (s.sk > 4 && !u.s && s.vy < -170) s.vy = -170;
    if (s.vy >= 0) s.sk = 0;
    // лево и десно; на косом зраку се клизи
    var kliz = s.tlo && s.pov >= 0 && N.povrsi[s.pov].klizi ? (N.povrsi[s.pov].nagib > 0 ? 1 : -1) : 0;
    if (kliz) { s.vx += kliz * 900 * DT; if (s.vx * kliz > KLIZ) s.vx = kliz * KLIZ; s.smer = kliz; }
    else {
      var cilj = pravac * L.brzina, ub = (s.tlo ? L.ubTlo : L.ubVaz) * DT;
      if (s.vx < cilj) s.vx = Math.min(cilj, s.vx + ub); else if (s.vx > cilj) s.vx = Math.max(cilj, s.vx - ub);
      if (pravac) s.smer = pravac;
    }
    var vet = s.tlo ? 0 : s.leb ? (noc ? -LEB.strana : LEB.strana) : N.vetrovi.length ? (noc ? -1 : 1) * vetarGde(N, s.x, s.y - VIS / 2) : 0; // ветар носи само лика који је у ваздуху
    var bx = s.vx + vet, px = s.x, py = s.y, nx = s.x + bx * DT, c, q, r0 = Math.floor((s.y - VIS) / T), r1 = Math.floor((s.y - 1) / T);
    if (bx > 0) { c = Math.floor((nx + POLA) / T); for (q = r0; q <= r1; q++) if (cvrsto(N, c, q)) { nx = c * T - POLA - 0.01; s.vx = 0; break; } }
    else if (bx < 0) { c = Math.floor((nx - POLA) / T); for (q = r0; q <= r1; q++) if (cvrsto(N, c, q)) { nx = (c + 1) * T + POLA + 0.01; s.vx = 0; break; } }
    if (N.grudve.length) nx = guraj(N, s, nx, pravac, noc);
    s.x = nx;
    if (s.tlo) {
      if (s.pov >= 0) { p = N.povrsi[s.pov]; if (s.x >= p.x0 - OSL && s.x <= p.x1 + OSL) s.y = Y(p, s.x); }
      s.vy = 0;
    } else {
      if (s.leb) s.vy = s.leb <= LEB.dize ? -LEB.gore : LEB.dole;
      else s.vy += (s.vy < 0 ? G_GORE : L.gDole) * DT;
      if (s.vy > L.pad) s.vy = Math.max(L.pad, s.vy - 2400 * DT);
      var ny = s.y + s.vy * DT, c0 = Math.floor((s.x - OSL + 0.5) / T), c1 = Math.floor((s.x + OSL - 0.5) / T);
      if (s.vy >= 0) {
        var naj = Infinity, koja = -1;
        q = Math.floor(ny / T);
        if (py <= q * T + 0.01 && (cvrsto(N, c0, q) || cvrsto(N, c1, q))) naj = q * T;
        for (i = 0; i < N.povrsi.length; i++) {
          p = N.povrsi[i]; if (s.x < p.x0 - OSL || s.x > p.x1 + OSL) continue;
          var ys = Y(p, s.x); if (ys >= naj || ny < ys || py > Y(p, px) - (p.kr || p.zm || p.nosi ? p.dy : 0) + 1.5) continue;
          if (aktivna(N, s, p)) { naj = ys; koja = i; }
        }
        if (naj < Infinity) { ny = naj; s.vy = 0; s.tlo = 1; s.leb = 0; s.pov = koja; if (koja >= 0 && N.povrsi[koja].odb) odbij(N, s); else s.dog.push('tlo'); }
      } else {
        q = Math.floor((ny - VIS) / T);
        if (cvrsto(N, c0, q) || cvrsto(N, c1, q)) { ny = (q + 1) * T + VIS + 0.01; s.vy = 0; s.sk = 0; }
      }
      s.y = ny;
    }
    var sx = s.x, sy = s.y - 17;
    // звездице, лампе, екрани
    for (i = 0; i < N.zvezde.length; i++) {
      if (s.zvezde >> i & 1) continue; var z = N.zvezde[i];
      if (z.kad === 1 && noc || z.kad === 2 && (!noc || uPlavom(N, s, z.x, z.y))) continue;
      if (Math.abs(z.x - sx) < 17 && Math.abs(z.y - sy) < 24) { s.zvezde |= 1 << i; s.dog.push('zvezda'); }
    }
    for (i = 0; i < N.lampe.length; i++) { if (i !== s.lampa && !(N.lampe[i].str && N.lampe[i].str !== s.lik) && Math.abs(N.lampe[i].x - s.x) < 14 && Math.abs(N.lampe[i].y - s.y) < 30 && i > s.lampa) { s.lampa = i; s.dog.push('lampa'); } }
    for (i = 0; i < N.ekrani.length; i++) { if (!(s.ekrani >> i & 1) && Math.abs(N.ekrani[i].x - s.x) < 15 && Math.abs(N.ekrani[i].y - s.y) < 30) { s.ekrani |= 1 << i; s.dog.push('ekran'); } }
    // маслачак: ко га додирне, ухвати пахуљу
    if (!s.leb && s.stoj === 0) for (i = 0; i < N.maslacci.length; i++) { if (s.mas[i] === 0 && Math.abs(N.maslacci[i].x - s.x) < 10 && Math.abs(N.maslacci[i].y - s.y) < 40) { s.mas[i] = LEB.raste; s.leb = 1; s.tlo = 0; s.pov = -1; s.sk = 0; s.kojot = 0; s.bafer = 0; s.vx = 0; s.dog.push('pahulja'); break; } }
    // семе никне кад му Мрачко приђе
    if (noc) for (i = 0; i < N.semena.length; i++) { if (!(s.seme >> i & 1) && Math.abs(N.semena[i].x - s.x) < 15 && Math.abs(N.semena[i].y - s.y) < 30) { s.seme |= 1 << i; s.dog.push('klica'); } }
    // Мрачко ноћу упали звезду сазвежђа кад јој тело приђе; упаљена остаје упаљена
    if (noc) for (i = 0; i < N.tacke.length; i++) { var tz = N.tacke[i]; if (s.upal >> i & 1) continue;
      var dxz = Math.max(0, Math.abs(tz.x - s.x) - POLA), dyz = Math.max(0, s.y - VIS - tz.y, tz.y - s.y); if (dxz * dxz + dyz * dyz > N.opis.sazvezdje.dodir * N.opis.sazvezdje.dodir) continue;
      var up0 = s.upal; s.upal |= 1 << i; s.dog.push('upali'); for (var kc = 0; kc < N.crte.length; kc++) { p = N.povrsi[N.crte[kc]]; if ((up0 & p.m) !== p.m && (s.upal & p.m) === p.m) { s.dog.push('crta'); break; } } }
    // ручке и ужад капака. Уже поново ради тек кад се лик одмакне (s.uze памти које је последње повучено).
    if (N.kapci.length) {
      var rb = 0, drz = 0;
      for (i = 0; i < N.kapci.length; i++) for (var kr = 0; kr < N.kapci[i].rucke.length; kr++) {
        var u0 = N.kapci[i].rucke[kr], bl = Math.abs(u0.x - s.x), bit = 1 << i; rb++;
        if (!u0.uze) { if (!(s.kap & bit) && bl < 14 && Math.abs(u0.y - s.y) < 30) { pomeriKapak(N, s, bit); } continue; }
        if (s.uze === rb && bl < 22) drz = rb;
        else if (s.vy < 0 && bl < 14 && s.y - VIS <= u0.y - 2 * T + 4 && s.y > u0.y - 2 * T) { drz = rb; if (N.kapci[i].par !== undefined || !(s.kap & bit)) pomeriKapak(N, s, bit); }
      }
      s.uze = drz;
    }
    // пчеле сметају само дању, а ноћни лептири само ноћу
    if (s.nepov === 0) for (i = 0; i < N.pcele.length; i++) {
      if (N.pcele[i].nocna ? !noc : noc) continue;
      if (N.pcele[i].str && N.pcele[i].str !== s.lik) continue; // на Земљи са две стране: пчела је само на својој страни
      var b = pcelaGde(N.pcele[i], s.t, !!N.pcele[i].nocna);
      if (Math.abs(b.x - s.x) < UBOD && b.y > s.y - VIS - 5 && b.y < s.y + 5) {
        s.srca--; s.nepov = 90; s.vy = -260; s.vx = (s.x < b.x ? -1 : 1) * 130; s.tlo = 0; s.pov = -1; s.sk = 0; s.leb = 0; s.dog.push('udar');
        if (s.srca <= 0) { s.mrtav = 1; s.dog.push('kraj-srca'); }
        break;
      }
    }
    // пад у рупу или бару: назад на последњу лампу. На „Лако” пад не кошта срце.
    var upao = s.y > N.dnoY;
    for (i = 0; !upao && i < N.reke.length; i++) if (s.x > N.reke[i].x0 && s.x < N.reke[i].x1 && s.y > s.rk[i * 2 + 1] + 16) upao = true;
    if (!upao) for (i = 0; i < N.potoci.length; i++) { if (s.x > N.potoci[i].x0 && s.x < N.potoci[i].x1 && s.y > N.potoci[i].y + 14 && s.y < N.potoci[i].y + T) { upao = true; break; } }
    if (upao && !s.mrtav) {
      s.padova++; s.dog.push('pad'); if (N.basta) vratiBastu(N, s); if (N.svet8) vratiOsmi(N, s);
      if (N.tez !== 'L') s.srca--;
      if (s.srca <= 0) { s.mrtav = 1; s.dog.push('kraj-srca'); }
      else { var m = N.dvoje ? { x: s.vrx, y: s.vry } : s.lampa >= 0 ? N.lampe[s.lampa] : N.pocetak; if (N.dvo) { s.lik = m.str || 'plavka'; N.polja = s.lik === 'mracko' ? N.poljaD : N.poljaG; } s.x = m.x; s.y = m.y; s.vx = s.vy = 0; s.tlo = 1; s.pov = -1; s.nepov = 80; s.stoj = 24; s.sk = 0; s.kojot = 0; s.leb = 0; }
    }
    // јеж: дању спава, ноћу иде за ликом, али само по равном и никад не пада
    if (N.jez && !s.jstig) {
      var J = N.jez; s.jhod = 0;
      if (noc && !uPlavom(N, s, s.jx, J.y - 8)) {
        var d = s.x - s.jx;
        if (Math.abs(d) > 30) {
          var jn = s.jx + (d > 0 ? 1 : -1) * 62 * DT, pred = jn + (d > 0 ? 9 : -9);
          if (!cvrsto(N, Math.floor(pred / T), Math.floor((J.y - 4) / T)) && oslonac(N, s, pred, J.y, 2) > -2) { s.jx = jn; s.jsmer = d > 0 ? 1 : -1; s.jhod = 1; }
        }
      }
      if (Math.abs(s.jx - J.zbun) < 16) { s.jstig = 1; s.dog.push('jez'); }
    }
    if (!s.mrtav && Math.abs(s.x - N.cilj.x) < 16 && Math.abs(s.y - N.cilj.y) < 30 && s.tlo && (!N.jez || s.jstig) && (!N.cilj.glava || s.glava) && (!N.cilj.str || N.cilj.str === s.lik) && (!N.dvoje || Math.abs(s.ox - N.cilj.x) < 44 && Math.abs(s.oy - N.cilj.y) < 30)) { s.kraj = 1; s.dog.push('cilj'); }
    return s;
  }

  // пут пахуље од маслачка b, кад крене b.trag[0] и у слици b.trag[1] дође други лик: тачке за цртеж
  function trag(N, b) {
    var s = pocetno(N), r = [], i, p = b.trag; s.x = b.x; s.y = b.y; s.lik = p[0]; s.leb = 1; s.tlo = 0; s.mas = s.mas.map(function () { return 999; });
    for (i = 0; i < 700 && s.leb && !s.padova; i++) { korak(N, s, { z: i === p[1] ? 1 : 0 }); if (i % 7 === 6 && s.leb) r.push({ x: s.x, y: s.y - 20, noc: s.lik === 'mracko' }); }
    return r;
  }

  function brojZvezda(m) { var n = 0; while (m) { n += m & 1; m >>= 1; } return n; }
  // слика нивоа словима, за преглед при градњи
  function tekst(N, noc) {
    var redovi = [], r, c, s = pocetno(N); s.lik = noc ? 'mracko' : 'plavka'; s.seme = -1; s.luk = noc ? -1 : 1; s.led = 1; s.oci = 9; s.upal = -1;
    namesti(N, s);
    for (r = 0; r < N.h; r++) { var red = []; for (c = 0; c < N.w; c++) red.push(N.polja[r * N.w + c] ? '#' : ' '); redovi.push(red); }
    N.potoci.forEach(function (v) { for (var x = v.x0 + 1; x < v.x1; x += T) { var cc = Math.floor(x / T), rr = Math.floor(v.y / T); if (rr < N.h && redovi[rr][cc] === ' ') redovi[rr][cc] = 'w'; } });
    function stavi(x, y, z) { var c = Math.floor(x / T), r = Math.floor(y / T); if (r >= 0 && r < N.h && c >= 0 && c < N.w) redovi[r][c] = z; }
    N.povrsi.forEach(function (p) { if (!aktivna(N, s, p)) return; for (var x = p.x0 + 1; x < p.x1; x += 6) stavi(x, Y(p, x) + 1, p.vrsta === 'zrak' ? '=' : p.vrsta === 'svici' ? 'o' : p.vrsta === 'kola' ? '+' : p.vrsta === 'cvet' ? 'c' : p.vrsta === 'mesec' ? '~' : p.vrsta === 'list' ? 'l' : p.vrsta === 'roj' ? 'r' : p.vrsta === 'zmaj' ? 'z' : p.vrsta === 'led' ? 'i' : p.vrsta === 'santa' ? 'f' : p.vrsta === 'grudva' ? 'O' : p.vrsta === 'zvezdica' ? (p.jac === 1 ? 'o' : p.jac === 2 ? ':' : '.') : p.vrsta === 'kruzna' ? 'o' : p.vrsta === 'crta' ? '+' : p.vrsta === 'jutro' ? '=' : p.vrsta === 'duga' ? 'u' : '-'); });
    N.semena.forEach(function (b) { stavi(b.x, b.y - 4, 'S'); });
    N.maslacci.forEach(function (b) { stavi(b.x, b.y - 4, 'm'); }); N.zmajevi.forEach(function (i) { stavi(N.povrsi[i].zm.x, N.povrsi[i].zm.y - 4, 'k'); });
    N.zvezde.forEach(function (z) { stavi(z.x, z.y, z.kad === 1 ? 'd' : z.kad === 2 ? 'n' : '*'); });
    N.lampe.forEach(function (l) { stavi(l.x, l.y - 4, 'L'); });
    N.pcele.forEach(function (b) { stavi(b.x, b.y, b.nocna ? 'M' : 'B'); });
    N.ekrani.forEach(function (e) { stavi(e.x, e.y - 4, 'E'); });
    if (N.jez) { stavi(N.jez.x, N.jez.y - 4, 'J'); stavi(N.jez.zbun, N.jez.y - 4, 'Z'); }
    stavi(N.pocetak.x, N.pocetak.y - 4, 'P'); stavi(N.cilj.x, N.cilj.y - 4, 'G');
    return redovi.map(function (x) { return x.join(''); }).join('\n');
  }

  var Svet = { hendikep: function (m) { OSL = POLA - m; UBOD = POLA + 7 + m; KOJOT = m > 0 ? 0 : 6; }, T: T, DT: DT, POLA: POLA, VIS: VIS, LIK: LIK, TEZINE: TEZINE, napravi: napravi, pocetno: pocetno, kopija: kopija, korak: korak, cvrsto: cvrsto, Y: Y, oblakGde: oblakGde, podOblakom: podOblakom, postavi: postavi, postaviZmajeve: postaviZmajeve, vetarGde: vetarGde, trag: trag, namesti: namesti, postaviTok: postaviTok, uHladu: uHladu, naSnegu: naSnegu, GW: GW, LEB: LEB, krajZraka: krajZraka, dugaIma: dugaIma, prozorSija: prozorSija, uSvetlu: uSvetlu, pragOciju: pragOciju, GUS: GUS, LOZ: LOZ, pticaGde: pticaGde, postaviBastu: postaviBastu, NAL: NAL, postaviOsmi: postaviOsmi, pritisnuta: pritisnuta, splavY: splavY,
    aktivna: aktivna, uPlavom: uPlavom, pcelaGde: pcelaGde, oslonac: oslonac, brojZvezda: brojZvezda, tekst: tekst };
  if (typeof module !== 'undefined' && module.exports) module.exports = Svet; else root.Svet = Svet;
})(typeof window !== 'undefined' ? window : this);

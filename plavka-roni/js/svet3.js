// „Плавка рони”: правила другог зарона, друга тура (нивои 17–20). Куке су описане на почетку js/svet2.js; овде их зове исти js/svet.js, а нове су:
//   gurni(N, s, o): помери предмет из онога што је чврсто само у овом начину;   povrsina(N, s, x): висина површине на месту x;
//   vuci(N, s, x, y): додатна брзина у страну;   zvezda(N, s, k): да ли звездица може да се узме.
(function (root) {
  'use strict';
  var S = typeof module !== 'undefined' && module.exports ? require('./svet.js') : root.Svet;
  var T = S.T, DT = S.DT, R = S.R, MOD = S.MOD, SJ = S.SJ || 0.45;
  function kv(a, b) { return a * a + b * b; }
  function izm(v, a, b) { return v < a ? a : v > b ? b : v; }

  // ---------- 17. Грбавци на послу: зарасли пролази ----------
  // Стања грбавца поред основних: 6 једе (b.jede: редни број корала), 7 сит (b.sit: колико слика још дрема).
  function uKoral(q, x, y) { return { x: izm(x, q.x0, q.x1), y: izm(y, q.y0, q.y1) }; } // најближа тачка правоугаоника
  function cistoIzmedju(N, x0, y0, x1, y1) { var n = Math.ceil(Math.sqrt(kv(x1 - x0, y1 - y0)) / 6); for (var i = 0; i < n; i++) if (S.cvrstoXY(N, x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n)) return false; return true; }
  MOD.grize = {
    napravi: function (N, def, D) {
      N.grizeT = Math.round((D.grize || 6) * 60); N.sitT = Math.round((D.sit || 10) * 60); N.miris = (D.miris || 2.2) * T;
      N.zarasli = (D.zarasli || []).map(function (q) { return { c0: q[0], r0: q[1], c1: q[2], r1: q[3], x0: q[0] * T, y0: q[1] * T, x1: (q[2] + 1) * T, y1: (q[3] + 1) * T, debeo: q[4] === 'd', zalogaj: q[4] === 'z' }; });
    },
    pocetno: function (N, s) { s.sviT = 0; s.zar = N.zarasli.map(function () { return N.grizeT; }); s.zarN = N.zarasli.map(function () { return 0; }); s.b.forEach(function (b) { b.jede = -1; b.sit = 0; b.vx = 0; b.vy = 0; }); },
    pre: function (N, s, dog) { // колико грбаваца сада гризе који корал
      var k, j; for (k = 0; k < s.zar.length; k++) s.zarN[k] = 0;
      for (j = 0; j < s.b.length; j++) if (s.b[j].st === 1) S.gurni(N, s.b[j], 7); // велика риба не сме да уђе у зид док у уском кружи око Плавке
      for (j = 0; j < s.b.length; j++) if (s.b[j].st === 6 && s.b[j].sit > 0) s.zarN[s.b[j].jede]++;
      for (k = 0; k < s.zar.length; k++) if (s.zar[k] > 0 && s.zarN[k] >= (N.zarasli[k].debeo ? 2 : 1)) {
        s.zar[k] = Math.max(0, s.zar[k] - s.zarN[k]);
        if (s.zar[k] === 0) { dog.push(['progrizen', k]); for (j = 0; j < s.b.length; j++) if (s.b[j].st === 6 && s.b[j].jede === k) { s.b[j].st = 7; s.b[j].sit = N.sitT; s.b[j].jede = -1; } }
      }
    },
    gurni: function (N, s, o, rr) { // непоједен корал је стена
      for (var k = 0; k < N.zarasli.length; k++) if (s.zar[k] > 0) {
        var q = N.zarasli[k], P = uKoral(q, o.x, o.y), dx = o.x - P.x, dy = o.y - P.y, d = Math.sqrt(kv(dx, dy)); if (d >= rr) continue;
        if (d < 1e-3) { var a = [o.x - q.x0, q.x1 - o.x, o.y - q.y0, q.y1 - o.y], m = a.indexOf(Math.min.apply(null, a)); dx = m === 0 ? -1 : m === 1 ? 1 : 0; dy = m === 2 ? -1 : m === 3 ? 1 : 0; d = -a[m]; } else { dx /= d; dy /= d; }
        o.x += dx * (rr - d); o.y += dy * (rr - d); var vn = o.vx * dx + o.vy * dy; if (vn < 0) { o.vx -= vn * dx; o.vy -= vn * dy; }
        S.gurni(N, o, rr);
      }
    },
    // корал који гладан грбавац са овог места осети (или -1)
    mirise: function (N, s, x, y) {
      var naj = N.miris * N.miris, gde = -1;
      for (var k = 0; k < N.zarasli.length; k++) if (s.zar[k] > 0) { var P = uKoral(N.zarasli[k], x, y), d = kv(P.x - x, P.y - y); if (d < naj && cistoIzmedju(N, x, y, P.x, P.y)) { naj = d; gde = k; } }
      return gde;
    },
    // Плавка је стала уз сам корал, а грбавац је остао који корак иза ње: и то је позив на јело
    uzPlavku: function (N, s, b) {
      var k, P; if (s.brz > 40 || kv(b.x - s.x, b.y - s.y) > 25 * T * T || (k = MOD.grize.mirise(N, s, s.x, s.y)) < 0) return -1;
      P = uKoral(N.zarasli[k], s.x, s.y); return kv(P.x - s.x, P.y - s.y) < 2.2 * T * T && cistoIzmedju(N, b.x, b.y, P.x, P.y) ? k : -1;
    },
    ziv: function (N, s, j, dog) {
      var b = s.b[j], k, i;
      if (b.st === 1) { k = MOD.grize.mirise(N, s, b.x, b.y); if (k < 0) k = MOD.grize.uzPlavku(N, s, b); if (k < 0) return false; b.st = 6; b.jede = k; b.sit = 0; b.ta = -1; b.vx = b.vy = 0; return true; }
      if (b.st === 6) { // приђе ивици корала и гризе; више њих стану један поред другог
        var q = N.zarasli[b.jede], n = 0; for (i = 0; i < j; i++) if (s.b[i].st === 6 && s.b[i].jede === b.jede) n++;
        var P = uKoral(q, b.x, b.y), vod = q.x1 - q.x0 >= q.y1 - q.y0, cx = P.x, cy = P.y;
        if (vod) { cx = izm(P.x, q.x0 + 18, q.x1 - 18); cy = b.y < (q.y0 + q.y1) / 2 ? q.y0 - 9 : q.y1 + 9; if (n) cx += (cx + 30 * n < q.x1 - 8 ? 30 : -30) * n; } else { cy = izm(P.y, q.y0 + 12, q.y1 - 12); cx = b.x < (q.x0 + q.x1) / 2 ? q.x0 - 11 : q.x1 + 11; if (n) cy += (cy + 20 * n < q.y1 ? 20 : -20) * n; }
        var dx = cx - b.x, dy = cy - b.y, d = Math.sqrt(kv(dx, dy)), v = 90 * DT;
        if (d > 3) { b.x += dx / d * Math.min(v, d); b.y += dy / d * Math.min(v, d); S.gurni(N, b, 9); }
        b.kr++; // колико слика је у овом стању: ако до места не може сасвим да приђе, гризе одатле где је
        if (b.sit === 0 && (d < 6 || b.kr > 70)) { b.sit = 1; b.kr = 0; var drugi = 0; for (i = 0; i < s.b.length; i++) if (i !== j && s.b[i].st === 6 && s.b[i].jede === b.jede && s.b[i].sit > 0) drugi = 1; dog.push([q.debeo && !drugi ? 'ceka-druga' : 'grize', j]); }
        b.sm = (q.x0 + q.x1) / 2 > b.x ? 1 : -1; return true;
      }
      if (b.st === 7) { b.kr = 0; if (--b.sit <= 0) { b.st = 0; b.sit = 0; b.bud = 0; dog.push(['ogladneo', j]); } return true; }
      return false;
    },
    kraj: function (N, s) { return ++s.sviT >= 90; }
  };

  // ---------- 18. Остриге бистре воду ----------
  // s.ost[k]: 1 отворена, s.ostG[k]: колико је избистрила (0..1), s.ostM[k]: колико дуго Плавка мирује поред ње, s.ostZ[k]: још оволико слика неће да се отвори.
  function krugLeje(N, s, k, izlaz) { // елипса коју леја тренутно бистри (расте од леје ка свом коначном месту)
    var L = N.ostrige[k], f = s.ostG[k]; izlaz.x = L.mx + (L.cx - L.mx) * f; izlaz.y = L.my + (L.cy - L.my) * f; izlaz.rx = L.rx * f; izlaz.ry = L.ry * f; return izlaz;
  }
  var kr = { x: 0, y: 0, rx: 0, ry: 0 };
  MOD.mutno = {
    krug: krugLeje, R_LEJA: 1.6 * T,
    napravi: function (N, def, D) {
      N.vidik = (D.vidik || 2.5) * T; N.bistriT = Math.round((D.bistri || 5) * 60); N.strah = D.strah || 0; N.zatvoriT = Math.round((D.zatvori || 10) * 60);
      var q = def.bistro0; N.bistro0 = { x: q[0] * T, y: q[1] * T, rx: q[2] * T, ry: q[3] * T };
      N.ostrige = (D.ostrige || []).map(function (o) { return { x0: o[0] * T, x1: o[1] * T, y: o[2] * T, mx: (o[0] + o[1]) / 2 * T, my: o[2] * T - 10, cx: o[3] * T, cy: o[4] * T, rx: o[5] * T, ry: o[6] * T }; });
    },
    pocetno: function (N, s) { var nula = function () { return 0; }; s.ost = N.ostrige.map(nula); s.ostG = N.ostrige.map(nula); s.ostM = N.ostrige.map(nula); s.ostZ = N.ostrige.map(nula); },
    odLeje: function (N, k, x, y) { var L = N.ostrige[k]; return Math.sqrt(kv(x - izm(x, L.x0, L.x1), y - izm(y, L.y - 14, L.y))); },
    bistro: function (N, s, x, y) {
      var q = N.bistro0; if (kv((x - q.x) / q.rx, (y - q.y) / q.ry) <= 1) return true;
      for (var k = 0; k < N.ostrige.length; k++) { if (s.ostG[k] <= .02) continue; krugLeje(N, s, k, kr); if (kv((x - kr.x) / kr.rx, (y - kr.y) / kr.ry) <= 1 || MOD.mutno.odLeje(N, k, x, y) < 2 * T * s.ostG[k]) return true; }
      return false;
    },
    pre: function (N, s, dog) {
      for (var k = 0; k < N.ostrige.length; k++) {
        var d = MOD.mutno.odLeje(N, k, s.x, s.y); if (s.ostZ[k] > 0) s.ostZ[k]--;
        if (s.ost[k]) {
          if (s.ostG[k] < 1) s.ostG[k] = Math.min(1, s.ostG[k] + 1 / N.bistriT);
          if (N.strah && s.brz > N.strah && d < 2 * T) { s.ost[k] = 0; s.ostM[k] = 0; s.ostZ[k] = N.zatvoriT; dog.push(['zatvori', k]); }
        } else {
          if (s.ostG[k] > 0) s.ostG[k] = Math.max(0, s.ostG[k] - 1 / N.bistriT);
          if (d < MOD.mutno.R_LEJA && s.brz < S.V_MIR && s.ostZ[k] === 0) { if (++s.ostM[k] >= N.skT) { s.ost[k] = 1; s.ostM[k] = 0; dog.push(['ostrige', k]); } } else if (s.ostM[k] > 0) s.ostM[k] = Math.max(0, s.ostM[k] - 2);
        }
      }
    },
    ziv: function (N, s, j, dog) { // буди је сјај као у мраку, али само ако је сама у бистрој води
      var b = s.b[j]; if (b.st !== 0) return true;
      var RB = 22 + 90 * s.sj, d2 = kv(b.x - s.x, b.y - s.y), cisto = MOD.mutno.bistro(N, s, b.x, b.y) ? 1 : 0;
      if (cisto !== b.vd) { b.vd = cisto; dog.push([cisto ? 'razbistrena' : 'zamucena', j]); }
      if (cisto && s.sj > SJ && d2 < RB * RB) { if (++b.bud >= N.budiT) { b.st = 5; b.red = s.brP++; s.brD++; dog.push(['budi', j]); if (s.brD === N.bebe.length) { s.svi = 1; dog.push(['svi', 0]); } } }
      else { if (b.bud > 0) b.bud--; if (s.tr === 0 && d2 < 40 * 40) { s.tr = 260; dog.push([cisto ? 'sporo' : 'mutna', j]); } }
      return true;
    }
  };

  // ---------- 19. Плима и осека ----------
  function more(N, t) { var P = N.plima; return P.sred - P.amp * Math.cos(6.283185307 * (t / P.per + P.poc)); } // висина мора (y); мањи број је виша вода
  function brzinaMora(N, t) { return -Math.sin(6.283185307 * (t / N.plima.per + N.plima.poc)); } // од -1 до 1; изнад нуле: море расте
  function pragNa(N, x, sir) { for (var k = 0; k < N.pragovi.length; k++) if (x > N.pragovi[k].x0 - (sir || 0) && x < N.pragovi[k].x1 + (sir || 0)) return k; return -1; }
  var DUBINA = 22; // оволико воде над прагом треба да се преко њега плива
  MOD.plima = {
    DUBINA: DUBINA, more: more, brzina: brzinaMora, prag: pragNa,
    napravi: function (N, def, D) {
      var P = D.plima; N.plima = { sred: (P.visoka + P.niska) / 2 * T, amp: (P.niska - P.visoka) / 2 * T, per: P.period * 60, poc: P.pocetak || 0 }; N.preliv = D.preliv || 0;
      N.pragovi = def.pragovi.map(function (q) { return { x0: q[0] * T, x1: (q[1] + 1) * T, y: q[2] * T }; });
    },
    pocetno: function (N, s) { s.sviT = 0; s.morje = more(N, 0); s.otv = N.pragovi.map(function (q) { return q.y - s.morje >= DUBINA ? 1 : 0; }); s.klizi = 0; s.b.forEach(function (b) { b.vx = 0; b.vy = 0; b.klizi = 0; }); },
    pre: function (N, s, dog) {
      s.morje = more(N, s.t);
      for (var k = 0; k < N.pragovi.length; k++) { var o = N.pragovi[k].y - s.morje >= DUBINA ? 1 : 0; if (o !== s.otv[k]) { s.otv[k] = o; dog.push([o ? 'otvoren' : 'zatvoren', k]); } }
    },
    // површина на месту x: море, или руб локве кад је море ниже од њега; над прагом који је изронио нема воде (тада је то његов врх)
    povrsina: function (N, s, x) { var rub = 1e9; for (var k = 0; k < N.pragovi.length; k++) if (x >= N.pragovi[k].x0) rub = N.pragovi[k].y; return Math.min(s.morje, rub); },
    vuci: function (N, s, x, y) {
      var k = pragNa(N, x, 14), v = 0; if (k >= 0 && s.otv[k] && N.preliv && y < N.pragovi[k].y + 4) { var q = N.pragovi[k]; v = N.preliv * brzinaMora(N, s.t) * izm(Math.min(x - q.x0 + 14, q.x1 + 14 - x) / 14, 0, 1); }
      return v;
    },
    gurni: function (N, s, o, rr) { // над прагом без довољно воде све склизне на ближу страну
      var k = pragNa(N, o.x, 0); if (k < 0 || s.otv[k] || o.y > N.pragovi[k].y + 6) { o.klizi = 0; return; }
      var q = N.pragovi[k], na; if (!o.klizi) o.klizi = o.x < (q.x0 + q.x1) / 2 ? -1 : 1; na = o.klizi;
      o.x += na * 90 * DT; if (o.vx * na < 0) o.vx = 0; if (o.vy < 0 && o !== s) o.vy = 0;
    },
    ziv: function (N, s, j, dog) {
      var b = s.b[j], k, vr;
      if (b.st === 0 || b.st === 2) return false; // спава, бежи или је код куће: основна правила
      if (b.st === 1 && pragNa(N, b.x, 0) < 0) { vr = MOD.plima.povrsina(N, s, b.x) + 8; if (b.y < vr) b.y = vr; } // вода се спустила за њом
      if (b.st === 1) for (k = 0; k < N.pragovi.length; k++) { var q = N.pragovi[k]; if (s.otv[k]) continue;
        if ((b.x < q.x1 && s.x > q.x1 - 6) || (b.x > q.x0 && s.x < q.x0 + 6)) { // праг је затворен између ње и Плавке
          var naPragu = b.x > q.x0 - 8 && b.x < q.x1 + 8; if (naPragu) { b.x += (s.x > b.x ? 1 : -1) * 110 * DT; b.y = Math.min(b.y, q.y - 6); if (b.x > q.x0 - 8 && b.x < q.x1 + 8) return true; b.ta = -1; continue; }
          b.st = 3; b.ta = -1; dog.push(['zaostala', j]); break; } }
      if (b.st === 3) { MOD.plima.gurni(N, s, b, 7); vr = MOD.plima.povrsina(N, s, b.x) + 12; if (b.y < vr) b.y += Math.min(vr - b.y, 260 * DT); S.gurni(N, b, 7); }
      return false;
    },
    kraj: function (N, s) { s.sviT++; for (var k = 0; k < N.zvezde.length; k++) { var z = N.zvezde[k]; if (!(s.zvezde >> k & 1) && z.sk < 0 && kv(z.x - s.x, z.y - s.y) < 300 * 300) return s.sviT >= 480; } return s.sviT >= 90; }
  };

  // ---------- 20. Огледала у пећини ----------
  // s.ogl[k]: 0 је '/', 1 је '\'.  s.oglM[k]: колико дуго Плавка мирује поред капице.  s.oglB[k]: 1 док се Плавка не удаљи после окретања.
  var DX = { D: 0, U: 0, L: -1, R: 1 }, DY = { D: 1, U: -1, L: 0, R: 0 }, KOSA = { R: 'U', D: 'L', L: 'D', U: 'R' }, OBR = { R: 'D', D: 'R', L: 'U', U: 'L' };
  function putZraka(N, z, st) { // поља кроз која зрак прође: [колона, ред, улазни смер, излазни смер]; 400 корака је граница за случај круга
    var c = z[0], r = z[1], d = z[2], P = [], n = 0, i, d0;
    while (n++ < 400 && !S.cvrsto(N, c, r)) { d0 = d; for (i = 0; i < N.ogl.length; i++) if (N.ogl[i].c === c && N.ogl[i].r === r) d = st[i] ? OBR[d] : KOSA[d]; P.push([c, r, d0, d]); c += DX[d]; r += DY[d]; }
    return P;
  }
  MOD.ogledala = {
    napravi: function (N, def, D) {
      N.zraci2 = D.zraci2; N.dokSija = !!D.dokSija; N.kesZ = {};
      N.ogl = D.ogledala.map(function (o) { return { c: o[0], r: o[1], x: (o[0] + .5) * T, y: (o[1] + .5) * T, st: o[2] === '/' ? 0 : 1, sam: ![[1, 0], [-1, 0], [0, 1], [0, -1]].some(function (q) { return S.cvrsto(N, o[0] + q[0], o[1] + q[1]); }) }; });
      N.zvezde.forEach(function (z) { if (z.sk === 'zrak') { z.sk = -1; z.zrak = 1; } });
    },
    pocetno: function (N, s) { s.ogl = N.ogl.map(function (o) { return o.st; }); s.oglM = N.ogl.map(function () { return 0; }); s.oglB = N.ogl.map(function () { return 0; }); s.svetloje = 0; },
    zraci: function (N, s) { var k = s.ogl.join(''); return N.kesZ[k] || (N.kesZ[k] = N.zraci2.map(function (z) { return putZraka(N, z, s.ogl); })); },
    putZraka: putZraka,
    obasjano: function (N, s, x, y) {
      var Z = MOD.ogledala.zraci(N, s), a = x / T - .5, b = y / T - .5;
      for (var i = 0; i < Z.length; i++) for (var k = 0; k < Z[i].length; k++) if (Math.abs(Z[i][k][0] - a) <= .75 && Math.abs(Z[i][k][1] - b) <= .75) return true;
      return false;
    },
    pre: function (N, s, dog) {
      s.svetloje += (s.brD / N.bebe.length - s.svetloje) * .02;
      for (var k = 0; k < N.ogl.length; k++) {
        var o = N.ogl[k], d2 = kv(o.x - s.x, o.y - s.y);
        if (s.oglB[k]) { if (d2 > 4 * T * T) s.oglB[k] = 0; s.oglM[k] = 0; continue; }
        if (!s.svi && d2 < S.R_SK * S.R_SK && s.brz < S.V_MIR) { if (++s.oglM[k] >= N.skT) { s.ogl[k] = 1 - s.ogl[k]; s.oglM[k] = 0; s.oglB[k] = 1; dog.push(['okret', k]); } } else if (s.oglM[k] > 0) s.oglM[k] = Math.max(0, s.oglM[k] - 2);
      }
    },
    ziv: function (N, s, j, dog) {
      var b = s.b[j], sv; if (s.svi) return true; sv = MOD.ogledala.obasjano(N, s, b.x, b.y); b.vd = sv ? 1 : 0;
      if (b.st === 0) {
        if (sv) { if (++b.bud >= N.budiT) { b.st = 5; b.red = s.brP++; s.brD++; dog.push(['budi', j]); if (s.brD === N.bebe.length) { s.svi = 1; dog.push(['svi', 0]); } } }
        else { b.bud = 0; if (s.tr === 0 && kv(b.x - s.x, b.y - s.y) < 34 * 34) { s.tr = 260; dog.push(['treba-zrak', j]); } }
      } else if (b.st === 5 && N.dokSija && !sv) { b.st = 0; b.bud = 0; s.brD--; dog.push(['zaspala-zrak', j]); }
      return true;
    },
    zvezda: function (N, s, k) { var z = N.zvezde[k]; return !z.zrak || MOD.ogledala.obasjano(N, s, z.x, z.y); }
  };
})(typeof window !== 'undefined' ? window : this);

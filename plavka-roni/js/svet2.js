// „Плавка рони”: правила другог зарона (нивои 13 и даље). Сваки начин је скуп кука које зове js/svet.js:
//   napravi(N, def, D): додатни подаци нивоа;   pocetno(N, s): додатно стање (само бројеви, низови и предмети, да снимак зарона ради);
//   pre(N, s, dog): пре кретања;                guraj(N, s, x, y): додатна брзина надоле (минус: навише) на том месту;
//   let(N, s, dog): true кад сам води Плавку;   probij(N, s, sx, sy, dog): Плавка је стигла до површине;
//   ziv(N, s, j, dog): true кад је сам водио животињу j;   kraj(N, s): да ли је ниво готов кад су сви збринути.
// Замисли су у /mnt/project-files/novi-nivoi/plavka-roni-tura-*.md.
(function (root) {
  'use strict';
  var S = typeof module !== 'undefined' && module.exports ? require('./svet.js') : root.Svet;
  var T = S.T, DT = S.DT, R = S.R, MOD = S.MOD, SJ = 0.45; // SJ: од оволиког сјаја Плавкина светлост „важи”, исто у свим нивоима
  function kv(a, b) { return a * a + b * b; }
  function izm(v, a, b) { return v < a ? a : v > b ? b : v; }

  // Даљине у пољима од датих поља, само кроз воду (ширење у осам смерова, без сечења углова). Враћа низ бројева; недостижно је 1e9.
  function daljine(N, izvori, cena) { // cena(c, r): колико пута је то поље скупље (на пример струја у лице)
    var d = new Float64Array(N.w * N.h).fill(1e9), red = [], i, k;
    function voda(c, r) { return !S.cvrsto(N, c, r) && N.polja[r * N.w + c] !== 2; }
    izvori.forEach(function (q) { if (voda(q[0], q[1])) { d[q[1] * N.w + q[0]] = 0; red.push(q[1] * N.w + q[0]); } });
    for (k = 0; k < red.length; k++) {
      var v = red[k], c = v % N.w, r = (v - c) / N.w;
      for (var dr = -1; dr <= 1; dr++) for (var dc = -1; dc <= 1; dc++) {
        if (!dr && !dc) continue; var a = c + dc, b = r + dr; if (!voda(a, b)) continue;
        if (dr && dc && (!voda(a, r) || !voda(c, b))) continue;
        i = b * N.w + a; var nd = d[v] + (dr && dc ? 1.414 : 1) * (cena ? cena(a, b) : 1);
        if (nd < d[i] - 1e-6) { d[i] = nd; red.push(i); }
      }
    }
    return d;
  }
  // Правац низ даљине у тачки (x, y): јединични вектор ка суседном пољу које је најближе циљу.
  function nizbrdo(N, d, x, y, izlaz) {
    var c = Math.floor(x / T), r = Math.floor(y / T), naj = d[r * N.w + c], gx = 0, gy = 0;
    for (var dr = -1; dr <= 1; dr++) for (var dc = -1; dc <= 1; dc++) {
      var a = c + dc, b = r + dr; if (a < 0 || b < 0 || a >= N.w || b >= N.h) continue;
      if (dr && dc && (d[r * N.w + a] >= 1e9 || d[b * N.w + c] >= 1e9)) continue;
      var q = d[b * N.w + a]; if (q < naj - 1e-6) { naj = q; gx = (a + .5) * T - x; gy = (b + .5) * T - y; }
    }
    var n = Math.sqrt(kv(gx, gy)) || 1; izlaz.x = gx / n; izlaz.y = gy / n; return izlaz;
  }
  // Пут од тачке до поља са даљином 0, као низ средишта поља.
  function putNiz(N, d, x, y) {
    var c = Math.floor(x / T), r = Math.floor(y / T), t = [{ x: x, y: y }], n = 0;
    while (d[r * N.w + c] > 0 && d[r * N.w + c] < 1e9 && n++ < 400) {
      var bc = c, br = r, naj = d[r * N.w + c];
      for (var dr = -1; dr <= 1; dr++) for (var dc = -1; dc <= 1; dc++) { var a = c + dc, b = r + dr; if (a < 0 || b < 0 || a >= N.w || b >= N.h) continue; if (dr && dc && (d[r * N.w + a] >= 1e9 || d[b * N.w + c] >= 1e9)) continue; if (d[b * N.w + a] < naj - 1e-6) { naj = d[b * N.w + a]; bc = a; br = b; } }
      if (bc === c && br === r) break; c = bc; r = br; t.push({ x: (c + .5) * T, y: (r + .5) * T });
    }
    return t;
  }
  function kasniKraj(N, s) { // циљ код куће: кад су сви стигли, остане још мало времена за звездицу која је ту
    s.sviT++; var ima = false;
    for (var k = 0; k < N.zvezde.length; k++) { var z = N.zvezde[k]; if (s.zvezde >> k & 1 || (z.sk >= 0 && !(s.skOtv >> z.sk & 1))) continue; if (kv(z.x - s.x, z.y - s.y) < 300 * 300) ima = true; }
    return s.sviT >= (ima ? 480 : N.skok ? 170 : 90);
  }

  // ---------- 13. Гласница дана: јата ----------
  // st: 0 спава, 6 будна на месту (b.dr: колико слика још), 7 јато је пробуђено и отплива ка отвору на врху.
  MOD.jata = {
    napravi: function (N, def, D) {
      N.drema = Math.round((D.drema || 9) * 60); N.linijuT = Math.round((D.liniju || 0) * 60); N.jata2 = [];
      var gore = []; for (var c = 0; c < N.w; c++) gore.push([c, Math.round(N.povrsina / T)]);
      var d = daljine(N, gore);
      N.bebe.forEach(function (B, j) { var q = (D.bebe[j].jato || 0); B.jato = q; (N.jata2[q] = N.jata2[q] || { ribe: [], cx: 0, cy: 0, put: null }).ribe.push(j); });
      N.jata2.forEach(function (J) {
        // јато се скупи код рибице која је најближа средини (средина сама уме да падне у стену)
        var mx = 0, my = 0, naj = 1e9; J.ribe.forEach(function (j) { mx += N.bebe[j].mesta[0].x / J.ribe.length; my += N.bebe[j].mesta[0].y / J.ribe.length; });
        J.ribe.forEach(function (j) { var m = N.bebe[j].mesta[0], q = kv(m.x - mx, m.y - my); if (q < naj) { naj = q; J.cx = m.x; J.cy = m.y; } });
        J.put = putNiz(N, d, J.cx, J.cy); J.put.push({ x: N.pocetak.x, y: N.povrsina - 30 });
        J.ribe.forEach(function (j, k) { var m = N.bebe[j].mesta[0]; N.bebe[j].ton = k; N.bebe[j].put = putKaTacki(N, m, J).concat(J.put.slice(1)); });
      });
    },
    pocetno: function (N, s) { s.jato = N.jata2.map(function () { return 0; }); s.jatoL = N.jata2.map(function () { return 0; }); s.b.forEach(function (b) { b.dr = 0; b.pi = 0; }); s.svetloje = 0; },
    pre: function (N, s) { // мрак слаби полако, са сваким јатом
      var n = 0; for (var i = 0; i < s.jato.length; i++) { if (s.jato[i]) n++; if (s.jatoL[i] > 0) s.jatoL[i]--; }
      s.svetloje += (n / s.jato.length - s.svetloje) * .02;
    },
    ziv: function (N, s, j, dog) {
      var B = N.bebe[j], b = s.b[j], J = N.jata2[B.jato], RB = 22 + 90 * s.sj, blizu = s.sj > SJ && kv(b.x - s.x, b.y - s.y) < RB * RB, k;
      if (b.st === 0) {
        if (blizu) {
          if (++b.bud >= N.budiT) {
            var prva = true; J.ribe.forEach(function (q) { if (s.b[q].st === 6) prva = false; });
            b.st = 6; b.dr = N.drema; b.bud = 0; if (prva) s.jatoL[B.jato] = N.linijuT; dog.push(['ribica', j]);
            var sve = true; J.ribe.forEach(function (q) { if (s.b[q].st !== 6) sve = false; });
            if (sve) {
              s.jato[B.jato] = 1; J.ribe.forEach(function (q) { s.b[q].st = 7; s.b[q].pi = 1; s.b[q].kas = 26 + N.bebe[q].ton * 9; s.brD++; }); dog.push(['jato', B.jato]);
              if (s.brD === N.bebe.length) { s.svi = 1; dog.push(['svi', 0]); }
            }
          }
        } else if (b.bud > 0) b.bud--;
        if (!blizu && s.tr === 0 && s.brz > 12 && kv(b.x - s.x, b.y - s.y) < 34 * 34) { s.tr = 260; dog.push(['sporo', j]); }
      } else if (b.st === 6) {
        if (blizu) { if (++b.bud >= N.budiT) { b.bud = 0; b.dr = N.drema; } } else b.bud = 0;
        if (--b.dr <= 0) { b.st = 0; b.bud = 0; dog.push(['zadrema', j]); }
      } else if (b.st === 7) {
        if (b.kas > 0) b.kas--;
        else if (b.pi < B.put.length) {
          var P = B.put[b.pi], dx = P.x - b.x, dy = P.y - b.y, d = Math.sqrt(kv(dx, dy)), v = 150 * DT;
          if (d < 9) b.pi++; else { b.x += dx / d * Math.min(v, d); b.y += dy / d * Math.min(v, d); if (Math.abs(dx) > 1) b.sm = dx > 0 ? 1 : -1; }
          if (b.pi >= B.put.length) b.st = 2;
        }
      } else if (b.st === 2) b.y = N.povrsina - 60; // отпливала је
      return true;
    }
  };
  function putKaTacki(N, m, J) { var c = Math.floor(J.cx / T), r = Math.floor(J.cy / T), t = putNiz(N, daljine(N, [[c, r]]), m.x, m.y); return t; }

  // ---------- 14. Велика сеоба: ројеви беже од Плавкине светлости ----------
  // st: 0 мирује или бежи (b.be: колико дуго бежи), 2 у скровишту. b.ras: још оволико слика је распршен.
  var RR = 9;
  function nadNjim(N, b) { var c = Math.floor(b.x / T), r = Math.floor(b.y / T); for (var i = 1; i <= 3; i++) if (S.cvrsto(N, c, r - i) || (r - i) * T < N.povrsina) return false; return true; } // има ли бар три поља воде изнад роја
  function uCisto(N, b, izlaz) { // правац ка отворенијој води; нула кад је рој већ довољно далеко од стене
    var c = Math.floor(b.x / T), r = Math.floor(b.y / T), naj = N.cist[r * N.w + c] + .2, gx = 0, gy = 0; izlaz.x = izlaz.y = 0; if (naj >= 3) return;
    for (var dr = -1; dr <= 1; dr++) for (var dc = -1; dc <= 1; dc++) { var a = c + dc, q = r + dr; if (a < 0 || q < 0 || a >= N.w || q >= N.h) continue; if (N.cist[q * N.w + a] > naj) { naj = N.cist[q * N.w + a]; gx = (a + .5) * T - b.x; gy = (q + .5) * T - b.y; } }
    var n = Math.sqrt(kv(gx, gy)); if (n > 1) { izlaz.x = gx / n; izlaz.y = gy / n; }
  }
  MOD.teraj = {
    RT: function (s) { return 60 + 60 * s.sj; },
    napravi: function (N, def, D) {
      var q = def.skroviste, i, pod = []; N.skr = { x0: q[0] * T, y0: q[1] * T, x1: (q[2] + 1) * T, y1: (q[3] + 1) * T };
      N.bezi = D.bezi || 100; N.tone = D.tone || 0; N.dize = D.dize || 0; N.rasprsi = !!D.rasprsi;
      for (i = q[0]; i <= q[2]; i++) for (var r = q[1] + 1; r <= q[3]; r++) pod.push([i, r]);
      N.niz = daljine(N, pod, function (a, b) { for (var k = 0; k < N.struje.length; k++) { var q = N.struje[k], x = (a + .5) * T, y = (b + .5) * T; if (q.vy < 0 && x > q.x0 && x < q.x1 && y > q.y0 && y < q.y1) return 5; } return 1; });
      // колико је свако поље далеко од стене (0: стена); мирни рој сам дође у отворену воду, да Плавка увек има места иза њега
      N.cist = new Float64Array(N.w * N.h).fill(9);
      for (var c = 0; c < N.w; c++) for (r = 0; r < N.h; r++) for (var dr = -3; dr <= 3; dr++) for (var dc = -3; dc <= 3; dc++) if (S.cvrsto(N, c + dc, r + dr) || (r + dr) * T < N.povrsina) N.cist[r * N.w + c] = Math.min(N.cist[r * N.w + c], Math.sqrt(kv(dc, dr)));
    },
    pocetno: function (N, s) { s.sviT = 0; s.b.forEach(function (b) { b.vx = 0; b.vy = 0; b.ras = 0; b.mir = 0; b.be = 0; b.ok = 0; }); },
    ziv: function (N, s, j, dog) {
      var b = s.b[j], dx = b.x - s.x, dy = b.y - s.y, d = Math.sqrt(kv(dx, dy)) || 1, rt = 60 + 60 * s.sj, tx = 0, ty = 0, g = { x: 0, y: 0 }, i, q;
      if (b.st === 2) { // у скровишту се смири: полако оде на своје место
        var mx = N.skr.x0 + (N.skr.x1 - N.skr.x0) * (.3 + .4 * (b.kod + .5) / N.bebe.length), my = (N.skr.y0 + N.skr.y1) / 2 + (b.kod % 2 ? 12 : -6);
        b.x += (mx - b.x) * .015; b.y += (my - b.y) * .015; b.vx = b.vy = 0; return true;
      }
      if (b.ras > 0) { b.ras--; if (N.dize && nadNjim(N, b)) ty = -2 * T / 3; if (b.ras === 0) dog.push(['skupi', j]); }
      else if (N.rasprsi && d < 14 && s.brz > S.V_TIHO) { b.ras = 180; b.be = 0; dog.push(['rasprsi', j]); }
      else if (s.sj > SJ && d < rt) {
        var v = N.bezi * izm((rt - d) / 50, .25, 1), ux = dx / d, uy = dy / d;
        if (N.tone) { nizbrdo(N, N.niz, b.x, b.y, g); ux += g.x * N.tone * 1.6; uy += g.y * N.tone * 1.6; var n = Math.sqrt(kv(ux, uy)) || 1; ux /= n; uy /= n; }
        tx = ux * v; ty = uy * v; b.mir = 0; if (b.be === 0) dog.push(['bezi', j]); b.be = 20;
      } else { if (b.be > 0) b.be--; b.mir++; if (b.mir > 45) { uCisto(N, b, g); tx = g.x * 18; ty = g.y * 18; } if (N.dize && b.mir > 120 && nadNjim(N, b)) ty = -N.dize; }
      b.vx += (tx - b.vx) * .14; b.vy += (ty - b.vy) * .14;
      var sx = 0, sy = 0; for (i = 0; i < N.struje.length; i++) { q = N.struje[i]; if (b.x > q.x0 && b.x < q.x1 && b.y > q.y0 && b.y < q.y1) { sx += q.vx; sy += q.vy; } }
      var px = b.x; b.x += (b.vx + sx) * DT; b.y += (b.vy + sy) * DT; S.gurni(N, b, RR);
      if (b.y < N.povrsina + 14) { b.y = N.povrsina + 14; if (b.vy < 0) b.vy = 0; }
      if (Math.abs(b.x - px) > .1) b.sm = b.x > px ? 1 : -1;
      if (b.x > N.skr.x0 && b.x < N.skr.x1 && b.y > N.skr.y0 + 10 && b.y < N.skr.y1 && b.ras === 0) {
        b.st = 2; b.kod = s.brD++; dog.push(['skriven', j]); if (s.brD === N.bebe.length) { s.svi = 1; dog.push(['svi', 0]); }
      }
      return true;
    },
    kraj: kasniKraj
  };

  // ---------- 15. Трава која дише: леје пуштају мехуриће ----------
  // s.leja[k]: још оволико слика леја ради (стална: увек пуна вредност); s.lejaB[k]: колико је већ обасјана.
  var V_MEHUR = 150;
  function radiLeja(N, s, k) { return N.leje[k].uvek || s.leja[k] > 0; }
  function uStubu(N, s, x, y, i0) { // редни број леје у чијем је активном стубу тачка, или -1
    for (var k = i0 || 0; k < N.leje.length; k++) { var L = N.leje[k]; if (radiLeja(N, s, k) && x > L.x0 && x < L.x1 && y > L.vrh && y < L.y + 4) return k; }
    return -1;
  }
  function nizStruju(N, s, b) { // струја која у овом тренутку носи животињу наниже (или null)
    for (var i = 0; i < N.struje.length; i++) { var q = N.struje[i]; if (b.x > q.x0 && b.x < q.x1 && b.y > q.y0 && b.y < q.y1 && q.vy > 0 && !s.obrt[i]) return q; }
    return null;
  }
  MOD.mehur = {
    V: V_MEHUR, radi: radiLeja,
    napravi: function (N, def, D) {
      N.mehurT = Math.round((D.mehur || 7) * 60);
      N.leje = (D.leje || []).map(function (q) { return { x0: q[0] * T, x1: (q[1] + 1) * T, y: q[2] * T, vrh: q[3] * T, uvek: q[4] === 'uvek', veza: typeof q[4] === 'number' ? q[4] : -1 }; });
    },
    pocetno: function (N, s) { s.leja = N.leje.map(function () { return 0; }); s.lejaB = N.leje.map(function () { return 0; }); s.obrt = N.struje.map(function () { return 0; }); s.b.forEach(function (b) { b.stub = 0; b.vx = 0; b.vy = 0; }); },
    pre: function (N, s, dog) {
      var k, i; for (i = 0; i < s.obrt.length; i++) s.obrt[i] = 0;
      for (k = 0; k < N.leje.length; k++) {
        var L = N.leje[k]; if (L.uvek) continue;
        if (s.leja[k] > 0 && --s.leja[k] === 0) dog.push(['leja-kraj', k]);
        if (s.sj > SJ && s.x > L.x0 - 4 && s.x < L.x1 + 4 && s.y < L.y && s.y > L.y - 2 * T) {
          if (++s.lejaB[k] >= N.budiT) { if (s.leja[k] < N.mehurT - 40) dog.push([s.leja[k] > 0 ? 'leja-opet' : 'leja', k]); s.leja[k] = N.mehurT; s.lejaB[k] = 0; }
        } else if (s.lejaB[k] > 0 && s.t % 4 === 0) s.lejaB[k]--;
        if (s.leja[k] > 0 && L.veza >= 0) s.obrt[L.veza] = 1;
      }
    },
    guraj: function (N, s, x, y) { return uStubu(N, s, x, y) >= 0 ? -V_MEHUR : 0; },
    ziv: function (N, s, j, dog) {
      var b = s.b[j], q;
      if (b.st === 0) { // спава под таваницом: буде је само мехурићи
        var k = uStubu(N, s, b.x, b.y); if (k >= 0 && !N.leje[k].uvek) { b.stub++; b.bud = Math.min(N.budiT, b.stub); } else if (b.stub > 0) b.stub--;
        if (b.stub >= 30) { b.red = s.brP++; b.bud = 0; if (kv(b.x - s.x, b.y - s.y) < 150 * 150) { b.st = 1; dog.push(['budi', j]); } else { b.st = 3; dog.push(['ceka-te', j]); } }
        else if (s.tr === 0 && s.brz < S.V_TIHO && kv(b.x - s.x, b.y - s.y) < 34 * 34) { s.tr = 260; dog.push(['mehuri', j]); }
        return true;
      }
      if (b.st === 1) { // уз струју која понире не може: струја је врати на дно
        q = nizStruju(N, s, b);
        if (q && s.y < b.y - 12) { b.st = 3; b.ta = -1; b.vx = b.vy = 0; dog.push(['vratila', j]); return true; }
        if (q) return false;
        // Плавка је већ изашла на врх димњака и стала: рибице изађу за њом, а не остану да висе у димњаку док лифт не стане
        for (var i = 0; i < N.struje.length; i++) { q = N.struje[i]; if (!(q.vy > 0 && b.x > q.x0 && b.x < q.x1 && s.y < q.y0 + 8 && s.y > q.y0 - 90 && b.y < q.y1)) continue;
          if (b.y > q.y0 - 10) { b.y -= 230 * DT; return true; }
          if (b.y > q.y0 - 40 && kv(s.x - b.x, s.y - b.y) < 70 * 70) { var r = 0; for (i = 0; i < N.bebe.length; i++) if (s.b[i].st === 1 && s.b[i].red < b.red) r++; b.x += ((q.x0 + q.x1) / 2 + (r % 2 ? 1 : -1) * (24 + r * 4) - b.x) * .1; b.y += (q.y0 - 16 - r * 3 - b.y) * .1; return true; }
        }
        return false;
      }
      if (b.st === 3) { // чека; ако је у струји, струја је носи до дна
        q = nizStruju(N, s, b); if (q) { b.x += ((q.x0 + q.x1) / 2 - b.x) * .02; b.y += q.vy * DT; b.vx = b.vy = 0; S.gurni(N, b, 7); return true; }
        if (uStubu(N, s, b.x, b.y) >= 0) { b.y -= 40 * DT; b.vx = b.vy = 0; S.gurni(N, b, 7); }
        return false;
      }
      return false;
    }
  };

  // ---------- 16. Летеће рибе: скок из воде ----------
  // s.uv: 1 док је Плавка у ваздуху. Гребен изнад воде је правоугаоник; испод површине је обична стена из мапе.
  var DUBOKO = .33; // пљусак право надоле стиже три пута даље него у страну
  var TEZA = 70, KASNI = 24, V_SKOK = 60;
  function gurniGreben(N, o, rr) { // круг и гребени изнад воде: враћа 1 (страна), 2 (врх) или 0
    var ish = 0;
    for (var k = 0; k < N.grebeni.length; k++) {
      var G = N.grebeni[k], nx = izm(o.x, G.x0, G.x1), ny = izm(o.y, G.y0, G.y1), dx = o.x - nx, dy = o.y - ny, d2 = kv(dx, dy);
      if (d2 >= rr * rr) continue;
      var d = Math.sqrt(d2), ux, uy;
      if (d > 1e-3) { ux = dx / d; uy = dy / d; } else { d = 0; if (o.y - G.y0 < 14) { ux = 0; uy = -1; d = -(o.y - G.y0); } else { ux = o.x < (G.x0 + G.x1) / 2 ? -1 : 1; uy = 0; d = -(ux < 0 ? o.x - G.x0 : G.x1 - o.x); } }
      o.x += ux * (rr - d); o.y += uy * (rr - d);
      if (uy < -.7) { ish = 2; var s1 = o.x < (G.x0 + G.x1) / 2 ? -1 : 1; if (o.vy > 0) o.vy = 0; o.vx += (s1 * 60 - o.vx) * .2; }  // на врху гребена: склизне на ближу страну
      else { if (ish === 0) ish = 1; var vn = o.vx * ux + o.vy * uy; if (vn < 0) { o.vx -= vn * ux; o.vy -= vn * uy; } }
    }
    return ish;
  }
  function polet(N, sx, sy, o) { // брзина у тренутку полетања: o.vx, o.vy је брзина пливања, (sx, sy) струја
    var v = Math.sqrt(kv(o.vx, o.vy)), k = v < N.zalet ? N.zalet / v : 1; o.vx = o.vx * k + sx; o.vy = o.vy * k + sy;
  }
  MOD.pljusak = {
    DUBOKO: DUBOKO, TEZA: TEZA, KASNI: KASNI, gurniGreben: gurniGreben,
    napravi: function (N, def, D) {
      N.skok = true; N.zalet = D.zalet || 0; N.pljusakR = (D.pljusak || 2) * T; N.luk = !!D.luk;
      N.grebeni = (D.grebeni || []).map(function (q) { return { x0: q[0] * T, x1: (q[1] + 1) * T, y0: N.povrsina - q[2] * T, y1: N.povrsina + 2 }; });
    },
    pocetno: function (N, s) { s.uv = 0; s.uvT = 0; s.sviT = 0; s.ist = []; s.b.forEach(function (b) { b.vx = 0; b.vy = 0; b.uv = 0; b.rg = 0; }); },
    pre: function (N, s) { s.ist.push(s.x, s.y); var naj = 2 * (KASNI * (N.bebe.length + 1) + 2); if (s.ist.length > naj) s.ist.splice(0, s.ist.length - naj); },
    probij: function (N, s, sx, sy, dog) { // Плавка је дошла до површине: ако је довољно брза, полети
      if (s.omam > 0 || s.vy + sy > -V_SKOK) return false;
      polet(N, sx, sy, s); s.uv = 1; s.uvT = 0; dog.push(['skok', 0]); return true;
    },
    let: function (N, s, dog) {
      if (!s.uv) return false;
      s.uvT++;
      s.vy += TEZA * DT; s.x += s.vx * DT; s.y += s.vy * DT;
      gurniGreben(N, s, R); S.gurni(N, s, R);
      if (s.y >= N.povrsina + 6 && s.vy > 0 && !S.cvrstoXY(N, s.x, s.y + 6)) { s.uv = 0; dog.push(['pljusak', 0]); pljusni(N, s, dog); s.vx *= .55; s.vy *= .7; }
      return true;
    },
    ziv: function (N, s, j, dog) {
      var b = s.b[j], i;
      if (b.st === 0) { if (s.tr === 0 && !s.uv && s.brz < S.V_TIHO && kv(b.x - s.x, b.y - s.y) < 30 * 30) { s.tr = 260; dog.push(['pljusni', j]); } return true; }
      if (b.st === 2 && (b.x < N.grebeni[N.grebeni.length - 1].x1 + 10 || b.uv)) b.kas = 0; // још није прескочила последњи гребен: доврши скок
      else if (b.st !== 1) return false;
      var rang = b.rg; if (b.st === 1) { rang = 0; for (i = 0; i < N.bebe.length; i++) if (s.b[i].st === 1 && s.b[i].red < b.red) rang++; b.rg = rang; }
      if (b.kas > 0) { b.kas--; return true; } // чека док Плавкин траг не дође до ње
      var n = s.ist.length / 2, k = Math.max(0, n - 1 - KASNI * (rang + 1)), tx = s.ist[k * 2], ty = s.ist[k * 2 + 1], uv = ty < N.povrsina + 4 ? 1 : 0, px = b.x;
      if (!uv && !s.uv) { var fx = tx - s.x, fy = ty - s.y, FR = 24 + rang * 8; if (kv(fx, fy) < FR * FR) { fx = b.x - s.x; fy = b.y - s.y; var fd = Math.sqrt(kv(fx, fy)); if (fd < 1) { fx = -s.smer; fy = .5; fd = 1.12; } tx = s.x + fx / fd * FR; ty = Math.max(N.povrsina + 10, s.y + fy / fd * FR); } }
      b.x += (tx - b.x) * .3; b.y += (ty - b.y) * .3; if (Math.abs(b.x - px) > .15) b.sm = b.x > px ? 1 : -1;
      if (uv !== b.uv) { b.uv = uv; dog.push([uv ? 'riba-skok' : 'riba-pljus', j]); }
      return true;
    },
    // лук скока ако би Плавка сада наставила овако: тачке до слетања (за тачкасту линију и за алат)
    luk: function (N, s) {
      if (s.uv || s.vy > -30) return [];
      var o = { x: s.x, y: s.y, vx: s.vx, vy: s.vy }, t = [], k = (s.y - N.povrsina - 6) / -s.vy; o.x += o.vx * k; o.y = N.povrsina + 6;
      if (k > 60 || S.cvrstoXY(N, o.x, o.y + 6)) return [];
      polet(N, 0, 0, o);
      for (var i = 0; i < 400; i++) { o.vy += TEZA * DT; o.x += o.vx * DT; o.y += o.vy * DT; if (gurniGreben(N, o, R)) { t.push(o.x, o.y); break; } if (i % 6 === 0) t.push(o.x, o.y); if (o.y > N.povrsina + 6 && o.vy > 0) break; }
      return t;
    },
    kraj: kasniKraj
  };
  function pljusni(N, s, dog) { // пљусак буди летеће рибе у близини
    var n = 0, i; for (i = 0; i < s.b.length; i++) if (s.b[i].st === 1) n++;
    var red = N.bebe.map(function (B, j) { return j; }).filter(function (j) { return s.b[j].st === 0 && kv(s.b[j].x - s.x, (s.b[j].y - s.y) * DUBOKO) < N.pljusakR * N.pljusakR; });
    red.sort(function (a, b) { return kv(s.b[a].x - s.x, s.b[a].y - s.y) - kv(s.b[b].x - s.x, s.b[b].y - s.y); });
    red.forEach(function (j) { var b = s.b[j]; b.st = 1; b.red = s.brP++; b.kas = KASNI * (++n); dog.push(['budi', j]); });
  }

  S.daljine = daljine; S.nizbrdo = nizbrdo; S.SJ = SJ;
})(typeof window !== 'undefined' ? window : this);

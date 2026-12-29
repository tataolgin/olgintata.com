// „Плавка рони”: правила другог зарона, трећа тура (нивои 21–24). Куке су описане на почетку js/svet2.js и js/svet3.js; нова је
//   zaklon(N, s): 0 у пуном заклону од струје, 1 без њега.   pre сада добија и u, улаз играча (u.tap: кратак додир екрана).
(function (root) {
  'use strict';
  var S = typeof module !== 'undefined' && module.exports ? require('./svet.js') : root.Svet;
  var T = S.T, DT = S.DT, R = S.R, MOD = S.MOD, SJ = S.SJ || 0.45;
  function kv(a, b) { return a * a + b * b; }
  function izm(v, a, b) { return v < a ? a : v > b ? b : v; }
  // да ли се две тачке виде (на дужи између њих нема стене)
  function vidiSe(N, x0, y0, x1, y1) { var n = Math.ceil(Math.sqrt(kv(x1 - x0, y1 - y0)) / 5); for (var i = 1; i < n; i++) if (S.cvrstoXY(N, x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n)) return false; return true; }
  S.vidiSe = vidiSe;

  // ---------- 21. Светлуцаво море: траг и ограда ----------
  // s.sv: траг као низ [x, y, слика кад је настао, 1 ако почиње нов комад]. Светла поља и ограде се из њега рачунају на сваких 6 слика и стоје у N.kr (нису део стања).
  var P2 = T / 2, R_TRAG = 10, R_UZ = 18; // уз саму стену траг хвата мало шире, да дете не мора да додирне зид
  MOD.krug = {
    napravi: function (N, def, D) {
      N.tamnoNebo = true; N.tragT = Math.round((D.trag || 8) * 60); N.prostor = (D.prostor || 60) * 4; N.ogradaT = Math.round((D.ograda || .3) * 60); N.mirR = (D.mir || 0) * T; N.nosi = !!D.nosi;
      var w = N.w * 2, h = N.h * 2, voda = new Uint8Array(w * h), i, j;
      for (j = 0; j < h; j++) for (i = 0; i < w; i++) { var z = N.polja[(j >> 1) * N.w + (i >> 1)]; voda[j * w + i] = z === 1 || z === 2 ? 0 : 1; }
      var uz = new Uint8Array(w * h); // поље уз стену
      for (j = 1; j < h - 1; j++) for (i = 1; i < w - 1; i++) if (voda[j * w + i] && !(voda[j * w + i - 1] && voda[j * w + i + 1] && voda[(j - 1) * w + i] && voda[(j + 1) * w + i])) uz[j * w + i] = 1;
      N.kr = { w: w, h: h, voda: voda, uz: uz, sv: new Uint8Array(w * h), vid: new Uint8Array(w * h), polja: N.bebe.map(function () { return null; }) };
    },
    pocetno: function (N, s) { s.sv = []; s.svP = 0; s.svetloje = 0; s.b.forEach(function (b) { b.og = 0; b.oko = 0; b.mirno = 0; }); s.velT = 0; },
    // помера и гаси траг, додаје нову тачку
    trag: function (N, s) {
      var q = s.sv, i, k, brisi = 0;
      while (brisi < q.length && s.t - q[brisi][2] > N.tragT) brisi++;
      if (brisi) { q.splice(0, brisi); if (q.length) q[0][3] = 1; }
      if (N.nosi) for (i = 0; i < q.length; i++) for (k = 0; k < N.struje.length; k++) {
        var c = N.struje[k], x = q[i][0], y = q[i][1]; if (x <= c.x0 || x >= c.x1 || y <= c.y0 || y >= c.y1) continue;
        var iv = Math.min(1, Math.min(x - c.x0, c.x1 - x, y - c.y0, c.y1 - y) / 14), nx = x + c.vx * iv * DT, ny = y + c.vy * iv * DT; if (!S.cvrstoXY(N, nx, ny)) { q[i][0] = nx; q[i][1] = ny; }
      }
      if (s.sj > SJ) { if (s.t % 2 === 0) { q.push([s.x, s.y, s.t, s.svP ? 0 : 1]); s.svP = 1; } } else s.svP = 0;
    },
    svetla: function (N, s) { // која поља мреже су светла
      var K = N.kr, sv = K.sv, w = K.w, q = s.sv, i, a, b, c, r; sv.fill(0);
      for (i = 0; i < q.length; i++) {
        b = q[i]; a = b[3] ? b : q[i - 1];
        var c0 = Math.max(0, Math.floor((Math.min(a[0], b[0]) - R_UZ) / P2)), c1 = Math.min(w - 1, Math.floor((Math.max(a[0], b[0]) + R_UZ) / P2)), r0 = Math.max(0, Math.floor((Math.min(a[1], b[1]) - R_UZ) / P2)), r1 = Math.min(K.h - 1, Math.floor((Math.max(a[1], b[1]) + R_UZ) / P2));
        var dx = b[0] - a[0], dy = b[1] - a[1], L = dx * dx + dy * dy;
        for (r = r0; r <= r1; r++) for (c = c0; c <= c1; c++) { if (sv[r * w + c]) continue; var px = (c + .5) * P2 - a[0], py = (r + .5) * P2 - a[1], f = L > 0 ? izm((px * dx + py * dy) / L, 0, 1) : 0; var rt = K.uz[r * w + c] ? R_UZ : R_TRAG; if (kv(px - dx * f, py - dy * f) < rt * rt) sv[r * w + c] = 1; }
      }
    },
    // поплава од рибице: враћа број поља (или granica + 1 кад је вода отворена) и списак поља
    poplava: function (N, x, y, granica) {
      var K = N.kr, w = K.w, m = Math.floor(y / P2) * w + Math.floor(x / P2), red = [m], i; if (K.sv[m] || !K.voda[m]) return null;
      K.vid.fill(0); K.vid[m] = 1;
      for (i = 0; i < red.length; i++) { if (red.length > granica) return red; m = red[i]; var c = m % w, r = (m - c) / w;
        if (c > 0 && !K.vid[m - 1] && !K.sv[m - 1] && K.voda[m - 1]) { K.vid[m - 1] = 1; red.push(m - 1); } if (c < w - 1 && !K.vid[m + 1] && !K.sv[m + 1] && K.voda[m + 1]) { K.vid[m + 1] = 1; red.push(m + 1); }
        if (r > 0 && !K.vid[m - w] && !K.sv[m - w] && K.voda[m - w]) { K.vid[m - w] = 1; red.push(m - w); } if (r < K.h - 1 && !K.vid[m + w] && !K.sv[m + w] && K.voda[m + w]) { K.vid[m + w] = 1; red.push(m + w); } }
      return red;
    },
    pre: function (N, s) { MOD.krug.trag(N, s); if (s.velT > 0) s.velT--; if (s.t % 6 === 0) MOD.krug.svetla(N, s); s.svetloje = s.brD / N.bebe.length; },
    ziv: function (N, s, j, dog) {
      var B = N.bebe[j], b = s.b[j]; if (b.st !== 0) return false;
      if (b.oko > 0) b.oko--; if (b.mirno > 0) b.mirno--;
      if (b.bez > 0) { var M = B.mesta[b.m]; b.og = 0; N.kr.polja[j] = null; b.bez--; b.x += (M.x - b.x) * 0.13; b.y += (M.y - b.y) * 0.13; if (b.bez === 0) { b.x = M.x; b.y = M.y; b.mirno = 40; } return true; }
      if (N.mirR && b.mirno === 0 && s.sj > SJ && B.mesta.length > 1 && kv(b.x - s.x, b.y - s.y) < N.mirR * N.mirR) { b.m = (b.m + 1) % B.mesta.length; b.bez = 42; b.sm = B.mesta[b.m].x > b.x ? 1 : -1; dog.push(['pobegla', j]); return true; }
      if (s.t % 6 === 0) {
        var red = MOD.krug.poplava(N, b.x, b.y, N.prostor * 3), n = red ? red.length : 1e9;
        N.kr.polja[j] = red && n <= N.prostor * 3 ? red : null;
        if (n <= N.prostor) b.og += 6; else { b.og = 0; if (n <= N.prostor * 3 && s.velT === 0) { s.velT = 300; b.oko = 70; dog.push(['prevelika', j]); } }
      }
      if (b.og >= N.ogradaT) { b.st = 1; b.red = s.brP++; s.brD++; N.kr.polja[j] = null; dog.push(['budi', j]); if (s.brD === N.bebe.length) { s.svi = 1; dog.push(['svi', 0]); } }
      return true;
    }
  };

  // ---------- 22. Језик светлости: ритам ----------
  // b.pog: погодака заредом; b.ko: који корак обрасца се сад очекује (-1: било који); b.sevT, b.sevK: кад је јато последњи пут севнуло и који корак му следи; b.jos: још оволико слика прати.
  var MIR_PRE = 4, SPOJ = 21; // оволико слика мировања пре залета; два блеска ближа од ~0,35 с су један
  MOD.ritam = {
    napravi: function (N, def, D) {
      N.sluh = (D.sluh || 6) * T; N.tacno = D.tacno || .3; N.treba = D.treba || 2; N.drziT = Math.round((D.drzi || 0) * 60); N.blago = !!D.blago || !N.drziT;
      N.takt = D.bebe.map(function (b) { return typeof b.takt === 'number' ? [b.takt] : b.takt; });
    },
    pocetno: function (N, s) { s.mirT = 60; s.blT = -1e6; s.blB = 0; s.b.forEach(function (b, j) { b.pog = 0; b.ko = -1; b.sevT = -7 * j; b.sevK = 0; b.jos = 0; }); },
    pre: function (N, s, dog, u) {
      var n = Math.sqrt(kv(u.x || 0, u.y || 0)), j, b, k, d; if (s.omam > 0) n = 0;
      var blesak = (n > .05 && s.mirT >= MIR_PRE || u.tap) && s.t - s.blT > SPOJ; if (n > .05) s.mirT = 0; else s.mirT++;
      if (blesak) {
        var raz = (s.t - s.blT) / 60; s.blT = s.t; s.blB++; dog.push(['blesak', 0]);
        for (j = 0; j < s.b.length; j++) {
          b = s.b[j]; if (b.st === 2 || raz > 3) continue; if (b.st !== 1 && kv(b.x - s.x, b.y - s.y) > N.sluh * N.sluh) continue;
          var tk = N.takt[j], hit = -1; for (k = 0; k < tk.length; k++) if ((b.ko < 0 || b.ko === k) && Math.abs(raz - tk[k]) <= tk[k] * N.tacno) hit = k;
          if (hit < 0) { b.pog = N.blago ? Math.max(0, b.pog - 1) : 0; for (k = 0; k < tk.length; k++) if (tk.length > 1 && Math.abs(raz - tk[k]) <= tk[k] * N.tacno) b.ko = (k + 1) % tk.length; if (b.st !== 1) dog.push(['promasaj', j]); continue; }
          b.ko = tk.length > 1 ? (hit + 1) % tk.length : -1; b.pog = Math.min(N.treba, b.pog + 1); b.jos = N.drziT; dog.push(['odgovor', j]);
          b.sevK = tk.length > 1 ? b.ko : 0; if (s.t - b.sevT > tk[hit] * 15) b.sev2 = 0; b.sevT = s.t; // јато се усклади са Плавком
          if (b.st === 0 && b.pog >= N.treba) { b.st = 1; b.red = s.brP++; b.ta = -1; dog.push(['budi', j]); } else if (b.st === 3) { b.st = 1; b.ta = -1; dog.push(['nastavi', j]); }
        }
      }
      for (j = 0; j < s.b.length; j++) { // јато трепће својим тактом
        b = s.b[j]; if (b.st === 2) continue; d = Math.round(N.takt[j][b.sevK] * 60);
        if (s.t - b.sevT >= d) { b.sevT = s.t; b.sevK = (b.sevK + 1) % N.takt[j].length; if (b.st === 1 || kv(b.x - s.x, b.y - s.y) < N.sluh * N.sluh) dog.push(['takt', j]); }
        if (b.st === 1 && N.drziT && --b.jos <= 0) { b.st = 3; b.pog = 0; dog.push(['ceka-ritam', j]); }
      }
    },
    ziv: function (N, s, j) { return s.b[j].st === 0 || s.b[j].st === 3; }
  };

  // ---------- 23. Корњачице и месец ----------
  // s.ko: корњачице { x, y, vx, vy, m (за чим иде: -1 ни за чим, 0 месец, 1 Плавка, 2+ лажна светла), st (1 стигла), sm }.
  var R_KO = 5;
  MOD.mesec = {
    napravi: function (N, def, D) {
      N.tamnoNebo = true; N.brzK = D.brzK || 40; N.prag = D.prag || .004; var M = D.mesec; N.mesec = { vedro: Math.round(M.vedro * 60), oblak: Math.round(M.oblak * 60), prvi: Math.round(M.prvi * 60), jacina: M.jacina };
      N.lazna = (D.svetla || []).map(function (q) { return { x: q[0] * T, y: q[1] * T, j: q[2], v: q[3] }; });
      N.greben = (D.greben || []).map(function (q) { for (var r = q[1]; r <= q[3]; r++) for (var c = q[0]; c <= q[2]; c++) N.polja[r * N.w + c] = 1; return { x0: q[0] * T, y0: q[1] * T, x1: (q[2] + 1) * T, y1: (q[3] + 1) * T }; });
      N.kornj = D.kornjacice.map(function (q) { return { x: q[0] * T, y: q[1] * T }; });
      N.nebo = []; for (var c2 = 0; c2 < N.w; c2++) { var r2 = Math.round(N.povrsina / T); while (r2 < N.h && !S.cvrsto(N, c2, r2)) r2++; N.nebo.push(r2 * T); } // докле се из колоне види небо
    },
    pocetno: function (N, s) { s.ko = N.kornj.map(function (q, i) { return { x: q.x, y: q.y, vx: 0, vy: 0, m: -1, st: 0, sm: 1, u: i * 1.7, prom: 0, gub: 0 }; }); s.sviT = 0; s.mes = 0; },
    // 1 кад месец сија; doOblaka: још колико слика до промене
    sija: function (N, t) { var M = N.mesec; if (t < M.prvi) return 0; return (t - M.prvi) % (M.vedro + M.oblak) < M.vedro ? 1 : 0; },
    doPromene: function (N, t) { var M = N.mesec; if (t < M.prvi) return M.prvi - t; var f = (t - M.prvi) % (M.vedro + M.oblak); return f < M.vedro ? M.vedro - f : M.vedro + M.oblak - f; },
    vidiNebo: function (N, x, y) { var c = Math.floor(x / T); return c >= 0 && c < N.w && y < N.nebo[c]; },
    jacina: function (N, s, k, i) { // колико јако корњачица k види светло i
      if (i === 0) return s.mes && MOD.mesec.vidiNebo(N, k.x, k.y) ? N.mesec.jacina : 0;
      var L = i === 1 ? s : N.lazna[i - 2], j = i === 1 ? s.sj : L.j, d2 = kv(L.x - k.x, L.y - k.y) / (T * T), v = j / (d2 + 4);
      return v > N.prag && vidiSe(N, k.x, k.y, L.x, L.y) ? v : 0;
    },
    pre: function (N, s, dog) {
      var mes = MOD.mesec.sija(N, s.t), i, k, a; if (mes !== s.mes) { s.mes = mes; dog.push([mes ? 'mesec' : 'oblak', 0]); }
      for (i = 0; i < s.ko.length; i++) {
        k = s.ko[i]; if (k.st) { var H = N.domovi[0], gx = H.x + (i - (s.ko.length - 1) / 2) * 13, gy = H.y - 32 - (i % 2) * 3; k.x += (gx - k.x) * .06; k.y += (gy - k.y) * .06; k.vx = k.vy = 0; continue; }
        var naj = 0, nm = -1, sad = 0; for (a = 0; a < 2 + N.lazna.length; a++) { var v = MOD.mesec.jacina(N, s, k, a); if (a === k.m) sad = v; if (v > naj) { naj = v; nm = a; } }
        if (naj <= N.prag) nm = -1;
        // светло које се на трен заклони (угао стене) корњачица још пола секунде памти, па јој поглед не трепери
        if (k.m >= 1 && sad <= N.prag) k.gub++; else k.gub = 0;
        if (nm !== k.m && !(nm >= 0 && sad > N.prag && naj < sad * 1.15) && !(k.gub > 0 && k.gub < 30)) { if (k.m === 1 && nm !== 1) dog.push(['odluta', i]); k.m = nm; k.prom++; }
        var tx, ty, dx, dy, d, stani = 0;
        if (k.m === 0) { tx = k.x + 4 * T; ty = N.povrsina + .6 * T; }
        else if (k.m === 1) { tx = s.x; ty = s.y; stani = T; }
        else if (k.m > 1) { var L = N.lazna[k.m - 2], u = s.t / 50 + k.u; tx = L.x + Math.cos(u) * T / 2; ty = L.y + Math.sin(u) * T / 2; }
        else { tx = k.x + Math.cos(s.t / 40 + k.u) * 30; ty = k.y + Math.sin(s.t / 40 + k.u) * 30; }
        dx = tx - k.x; dy = ty - k.y; d = Math.sqrt(kv(dx, dy)) || 1; var br = d <= stani ? 0 : N.brzK * (k.m < 0 ? .3 : Math.min(1, (d - stani) / 8 + .2));
        for (a = 0; a < s.ko.length; a++) if (a !== i && !s.ko[a].st) { var o = s.ko[a], ox = k.x - o.x, oy = k.y - o.y, od = Math.sqrt(kv(ox, oy)); if (od < 13) { if (od < .5) { ox = a < i ? 1 : -1; oy = .3; od = 1; } k.x += ox / od * .25; k.y += oy / od * .25; } }
        k.vx += (dx / d * br - k.vx) * .1; k.vy += (dy / d * br - k.vy) * .1; k.x += k.vx * DT; k.y += k.vy * DT; S.gurni(N, k, R_KO);
        if (k.y < N.povrsina + 6) k.y = N.povrsina + 6; if (Math.abs(k.vx) > 5) k.sm = k.vx > 0 ? 1 : -1;
        var D = N.domovi[0]; if (kv(k.x - D.x, k.y - (D.y - 24)) < S.R_DOM * S.R_DOM) { k.st = 1; s.brD++; dog.push(['stigla', i]); if (s.brD === s.ko.length) { s.svi = 1; dog.push(['svi', 0]); } }
      }
    },
    kraj: function (N, s) { return ++s.sviT >= 60; }
  };

  // ---------- 24. Са Китом по ваздух ----------
  // s.kit: { x, y, vx, vy, sm, vid (види Плавку), nev (колико је дуго не види), dah, usko, vaz (у ваздуху), px, py, kx, ky (последње место са ваздухом: Плавка и Кит) }.
  MOD.kit = {
    napravi: function (N, def, D) {
      var K = def.kit; N.kitR = K.r * T; N.kitP = { x: K.pocetak[0] * T, y: K.pocetak[1] * T }; N.stoj = K.stoj * T; N.zaklonR = K.zaklon * T; N.kupolaR = def.kupolaR * T; N.lepiR = def.lepi * T; N.mlazT = Math.round(def.mlaz * 60);
      N.dahT = Math.round(D.dah * 60); N.kitV = D.kitV; N.kitVidi = D.kitVidi * T; N.pevaT = Math.round(D.pesma * 60); N.tama = D.tama; N.kazna = N.tez !== 'L';
      N.kupole = (D.kupole || []).map(function (q) { return { x: q[0] * T, y: q[1] * T }; });
      N.zvezde.forEach(function (z) { if (z.sk === 'mlaz') { z.sk = -1; z.mlaz = 1; z.x = z.y = -500; } }); // место добија тек кад Кит изрони
    },
    pocetno: function (N, s) { s.kit = { x: N.kitP.x, y: N.kitP.y, vx: 0, vy: 0, sm: -1, vid: 0, nev: 0, dah: N.dahT, usko: 0, vaz: 0, px: s.x, py: s.y, kx: N.kitP.x, ky: N.kitP.y, brz: 0, gura: 0, prodji: 0, jav: 0 }; s.mlaz = 0; s.mlazT = 0; s.pevT = 0; s.pev = null; s.jakoT = 0; },
    uVazduhu: function (N, s) { var K = s.kit; if (K.y < N.povrsina + N.kitR + .5 * T) return 2; for (var i = 0; i < N.kupole.length; i++) if (kv(N.kupole[i].x - K.x, N.kupole[i].y - K.y) < N.kupolaR * N.kupolaR) return 1; return 0; },
    zaklon: function (N, s) { return izm((Math.sqrt(kv(s.kit.x - s.x, s.kit.y - s.y)) - (N.zaklonR - 14)) / 14, 0, 1); },
    pre: function (N, s, dog) {
      var K = s.kit, dx = s.x - K.x, dy = s.y - K.y, d = Math.sqrt(kv(dx, dy)) || 1, k, tx, ty, v = 0;
      if (s.mlaz > 0 || s.mlazT) { K.vx *= .9; K.vy *= .9; }
      else {
        var vid = d < N.kitVidi && vidiSe(N, K.x, K.y, s.x, s.y) ? 1 : 0;
        if (vid) { if (K.nev > 90) dog.push(['vidi', 0]); K.nev = 0; } else if (++K.nev === 90) dog.push(['ne-vidi', 0]); K.vid = vid;
        tx = s.x; ty = s.y; var stani = N.stoj;
        // близу површине, кад је Плавка горе, Кит сам изрони по ваздух
        if (vid && s.y < N.povrsina + 3.5 * T && K.y < N.povrsina + 6 * T) { ty = N.povrsina + N.kitR + 2; tx = Math.abs(dx) > 2.5 * T ? s.x : K.x; stani = 0; }
        dx = tx - K.x; dy = ty - K.y; d = Math.sqrt(kv(dx, dy)) || 1; if (vid && d > stani) v = N.kitV * Math.min(1, (d - stani) / 14 + .08);
        K.vx += (dx / d * v - K.vx) * .06; K.vy += (dy / d * v - K.vy) * .06;
      }
      var ox = K.x, oy = K.y; K.x += K.vx * DT; K.y += K.vy * DT; S.gurni(N, K, N.kitR); if (K.y < N.povrsina + N.kitR) { K.y = N.povrsina + N.kitR; if (K.vy < 0) K.vy = 0; }
      K.brz = Math.sqrt(kv(K.x - ox, K.y - oy)) * 60; if (Math.abs(K.vx) > 6) K.sm = K.vx > 0 ? 1 : -1;
      if (v > N.kitV * .5 && K.brz < N.kitV * .15) { if (++K.usko === 120) dog.push(['usko', 0]); } else if (K.usko > 0) K.usko -= 2;
      // дах
      var vaz = MOD.kit.uVazduhu(N, s); if (vaz && !K.vaz && K.dah < N.dahT * .97) dog.push(['udah', 0]); K.vaz = vaz;
      if (vaz) { K.dah = Math.min(N.dahT, K.dah + N.dahT / 240); if (K.vid || vaz === 1) { K.kx = K.x; K.ky = K.y; K.px = s.x; K.py = s.y; } }
      else if (--K.dah <= 0) MOD.kit.bezdaha(N, s, dog);
      if (K.dah === Math.round(N.dahT / 4)) dog.push(['malo-daha', 0]);
      if (++s.pevT >= N.pevaT * (K.dah < N.dahT / 4 ? .6 : 1) && !s.mlaz) { s.pevT = 0; s.pev = { x: K.x, y: K.y, t: s.t }; dog.push(['pesma', 0]); }
      // струја коју Плавка не може да савлада
      var u = 0; for (k = 0; k < N.struje.length; k++) { var q = N.struje[k]; if (q.jaka && s.x > q.x0 && s.x < q.x1 && s.y > q.y0 - 2 && s.y < q.y1 + 6 && !s.zak && s.vy < -60) u = 1; } if (u) { if (++s.jakoT === 45) dog.push(['jako', 0]); } else if (s.jakoT > 0) s.jakoT--;
      // млаз
      if (s.svi && !s.mlaz && !s.mlazT && K.y < N.povrsina + N.kitR + .3 * T) { s.mlaz = 1; dog.push(['mlaz', 0]); }
      else if (s.mlaz > 0) { if (++s.mlaz > N.mlazT) { s.mlaz = 0; s.mlazT = 1; } for (k = 0; k < N.zvezde.length; k++) if (N.zvezde[k].mlaz) { N.zvezde[k].x = K.x; N.zvezde[k].y = N.povrsina - 2 * T; } }
      if (!s.svi && vaz === 2 && !K.jav && s.brD < N.bebe.length) { K.jav = 1; dog.push(['jos-spava', 0]); } else if (vaz !== 2 && K.y > N.povrsina + 8 * T) K.jav = 0;
    },
    bezdaha: function (N, s, dog) {
      var K = s.kit; K.x = K.kx; K.y = K.ky; K.vx = K.vy = 0; K.dah = N.dahT; K.nev = 0; s.x = K.px; s.y = K.py; s.vx = s.vy = 0; s.sj = 0; s.trag.length = 0; s.omam = 20; s.ner = 90; s.b.forEach(function (b) { if (b.st === 1) { b.x = s.x; b.y = s.y; } });
      S.gurni(N, s, R); dog.push(['bezdaha', 0]); if (N.kazna) { s.srca--; if (s.srca <= 0) { s.mrtav = 1; dog.push(['kraj-srca', 0]); } }
    },
    gurni: function (N, s, o, rr) { // Кит је чврст, али уступи пут
      if (s.mlaz) return; var K = s.kit, dx = o.x - K.x, dy = o.y - K.y, d = Math.sqrt(kv(dx, dy)), r = N.kitR + rr; if (o === s) { if (d >= r + 1) { K.prodji = 0; K.gura = 0; } if (K.prodji) return; } if (d >= r) return; if (d < 1e-3) { dx = 0; dy = -1; d = 0; } else { dx /= d; dy /= d; }
      o.x += dx * (r - d); o.y += dy * (r - d); var vn = o.vx * dx + o.vy * dy; if (o === s) { if (vn < -9) { if (++K.gura > 20) K.prodji = 1; } else if (K.gura > 0) K.gura--; } // ко га трећину секунде гура, пропусти га поред себе: иначе би у џепу затворио Плавку
      if (vn < 0) { o.vx -= vn * dx; o.vy -= vn * dy; } S.gurni(N, o, rr);
    },
    let: function (N, s) { // у млазу Плавка се диже; лево и десно и даље управља
      var K = s.kit; if (!s.mlaz || Math.abs(s.x - K.x) > .7 * T + 6 || s.y > K.y - 8) return false;
      s.x += s.vx * .35 * DT; s.vy = 0; s.y += izm(N.povrsina - 2 * T + Math.sin(s.t / 9) * 3 - s.y, -110 * DT, 60 * DT); s.uMlazu = 1; return true;
    },
    zvezda: function (N, s, k) { return !N.zvezde[k].mlaz || s.mlaz > 0; },
    mesto: function (N, s, b) { var K = s.kit, n = b.kod; return { x: K.x + K.sm * (22 - n * 15), y: K.y + N.kitR * .62 + (n % 2) * 3 }; },
    ziv: function (N, s, j, dog) {
      var b = s.b[j], K = s.kit;
      // пређе на Кита кад му је сама близу и види га, или кад је Плавка уз Кита (прилепуша тада може да буде још иза угла)
      if (b.st === 1 && (kv(b.x - K.x, b.y - K.y) < N.lepiR * N.lepiR && vidiSe(N, b.x, b.y, K.x, K.y) || K.vid && kv(s.x - K.x, s.y - K.y) < N.lepiR * N.lepiR && kv(b.x - s.x, b.y - s.y) < 4 * T * T)) { b.st = 2; b.kod = s.brD++; b.kas = 0; dog.push(['prilepila', j]); if (s.brD === N.bebe.length) { s.svi = 1; dog.push(['svi', 0]); } }
      if (b.st !== 2) return false; b.kas++; var m = MOD.kit.mesto(N, s, b), f = Math.min(1, .08 + b.kas / 90); b.x += (m.x - b.x) * f; b.y += (m.y - b.y) * f; b.sm = K.sm; return true;
    },
    kraj: function (N, s) { return s.mlazT === 1; }
  };
})(typeof window !== 'undefined' ? window : this);

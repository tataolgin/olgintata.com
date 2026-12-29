// „Плавка рони”: цртеж другог зарона, трећа тура (нивои 21–24). Куке су описане на почетку js/crtez2.js и js/crtez3.js.
(function (root) {
  'use strict';
  var Crtez = root.Crtez, S = root.Svet, A = Crtez.alat, T = 24, PI = Math.PI;
  var krug2 = A.krug2, elipsa = A.elipsa, crta = A.crta, slucaj = A.slucaj, izm = A.izm, rgb = A.rgb, rgba = A.rgba, mes = A.mes, tamnija = A.tamnija;
  function luk(g, x, y, r, f, boja, deb) { if (f <= 0) return; g.lineCap = 'round'; g.strokeStyle = 'rgba(10,24,60,.45)'; g.lineWidth = deb + 1.6; krug2(g, x, y, r); g.stroke(); g.strokeStyle = boja; g.lineWidth = deb; g.beginPath(); g.arc(x, y, r, -PI / 2, -PI / 2 + Math.min(1, f) * 2 * PI); g.stroke(); }
  function oblak(g, x, y, r, tekst) { g.fillStyle = '#fffdf6'; g.strokeStyle = '#4b2e2b'; g.lineWidth = 1.1; krug2(g, x - r * .3, y + r + 2.6, 1.7); g.fill(); g.stroke(); krug2(g, x, y, r); g.fill(); g.stroke(); if (tekst) { g.fillStyle = '#4b2e2b'; g.font = '800 ' + (r * 1.5).toFixed(1) + 'px "Shantell Sans","Comic Sans MS",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(tekst, x, y + .6); } }
  function sjaj(g, x, y, r, c, jac) { var q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, rgba(c, jac)); q.addColorStop(1, rgba(c, 0)); g.fillStyle = q; krug2(g, x, y, r); g.fill(); }

  // ---------- нове врсте ----------
  // морски свитац: рачић у округлој провидној љуштури, са светлом у репу; o.sev: колико јако сева (0..1)
  Crtez.vrste.ostrakod = function (g, x, y, a, o) {
    var k = (o.vel || 1) * 1.05, sm = o.smer || 1, rep = Math.sin(o.rep || 0), sev = o.sev === undefined ? (o.sija ? .7 : 0) : o.sev, tam = tamnija(a, .45);
    g.save(); g.translate(x, y); g.scale(sm * k, k); g.lineJoin = g.lineCap = 'round';
    if (sev > .02) sjaj(g, -6, 1, 17, [130, 200, 255], .75 * sev);
    g.strokeStyle = rgb(tam); g.lineWidth = 1; for (var i = 0; i < 3; i++) { g.beginPath(); g.moveTo(2 + i * 2, 5); g.quadraticCurveTo(3.4 + i * 2 + rep, 8, 5 + i * 1.8 + rep * 1.6, 9); g.stroke(); }
    g.beginPath(); g.moveTo(7, -2); g.quadraticCurveTo(11, -5 + rep, 13, -3.4 + rep); g.moveTo(7.4, 0); g.quadraticCurveTo(11, -.6 + rep, 13, 1.4 + rep); g.stroke();
    g.fillStyle = rgb(mes(a, [255, 255, 255], .3)); g.beginPath(); g.moveTo(8, 0); g.quadraticCurveTo(7, -7.4, -1, -7); g.quadraticCurveTo(-9, -6.4, -9, 0); g.quadraticCurveTo(-8.6, 6.6, 0, 6.8); g.quadraticCurveTo(7.4, 6.2, 8, 0); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = rgba(a, .85); elipsa(g, -1.6, 1, 6, 4.4, 0); g.fill(); g.fillStyle = 'rgba(255,255,255,.75)'; elipsa(g, -3, -4.2, 3, 1.1, -.3); g.fill();
    if (sev > .02) { g.fillStyle = 'rgba(214,242,255,' + (.35 + .65 * sev).toFixed(2) + ')'; krug2(g, -6, 1, 2.2 + 1.4 * sev); g.fill(); }
    A.oko(g, 3.6, -1.4, 2.5, o.spava ? 1 : 0, tam); if (!o.spava) A.usta(g, 5, 2.4, o.srecna, tam);
    g.restore();
  };
  // прилепуша: витка сива риба са тамном пругом и пијавком на глави
  Crtez.vrste.prilepusa = function (g, x, y, a, o) {
    var k = (o.vel || 1) * 1.02, sm = o.smer || 1, rep = Math.sin(o.rep || 0) * .5, sp = o.spava; a = sp ? [142, 150, 170] : [128, 164, 204]; var tam = [44, 54, 84];
    g.save(); g.translate(x, y); g.scale(sm * k, k * (o.naopako ? -1 : 1)); g.lineJoin = g.lineCap = 'round'; g.strokeStyle = rgb(tam); g.lineWidth = .9;
    g.fillStyle = rgb(tamnija(a, .8)); g.beginPath(); g.moveTo(-11, 0); g.lineTo(-17.4, -4.4 + rep * 6); g.quadraticCurveTo(-15, rep * 3, -17.4, 4.4 + rep * 6); g.closePath(); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(-9, -2.4); g.quadraticCurveTo(-5, -7, -1, -3.4); g.closePath(); g.fill(); g.stroke(); g.beginPath(); g.moveTo(-9, 2.4); g.quadraticCurveTo(-5, 7, -1, 3.4); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = rgb(a); g.beginPath(); g.moveTo(13, .8); g.quadraticCurveTo(11, -4.2, 3, -4); g.quadraticCurveTo(-7, -3.4, -11.6, 0); g.quadraticCurveTo(-7, 3.6, 3, 4); g.quadraticCurveTo(11, 4, 13, .8); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = rgba(tam, .55); g.beginPath(); g.moveTo(11.4, .2); g.quadraticCurveTo(0, -1.4, -11, -.4); g.quadraticCurveTo(0, 1.8, 11.4, 1.2); g.closePath(); g.fill();
    g.fillStyle = '#f0c8b4'; g.lineWidth = .7; elipsa(g, 6.4, -4.4, 5, 1.7, .06); g.fill(); g.stroke(); for (var i = -3; i <= 3; i++) crta(g, 6.4 + i * 1.3, -5.6, 6.4 + i * 1.3, -3.4);
    A.oko(g, 7.6, -.4, 2.1, sp ? 1 : 0, tam); A.usta(g, 10, 2, o.srecna, tam); g.restore();
  };
  // корњачица: o.gleda: боја светла за којим иде (или null)
  function kornjacica(g, x, y, k, o) {
    var sm = o.smer || 1, m = Math.sin(o.rep || 0) * .6, zel = [116, 158, 104], tam = [48, 58, 54];
    g.save(); g.translate(x, y); g.scale(sm * k, k); g.rotate(o.ugao || 0); g.lineJoin = g.lineCap = 'round'; g.strokeStyle = rgb(tam); g.lineWidth = 1;
    g.fillStyle = rgb(tamnija(zel, .84)); g.save(); g.translate(4, 3); g.rotate(.5 + m); elipsa(g, 1, 5, 2.6, 6.4, .3); g.fill(); g.stroke(); g.restore(); g.save(); g.translate(-6, 2.4); g.rotate(.7 - m * .7); elipsa(g, 0, 2.6, 1.9, 3.8, .4); g.fill(); g.stroke(); g.restore();
    g.fillStyle = rgb(zel); elipsa(g, 10.6, -1.6, 4.8, 4.1, 0); g.fill(); g.stroke();
    g.fillStyle = '#7c6a54'; g.beginPath(); g.moveTo(8, 2.6); g.quadraticCurveTo(6.4, -7.6, -2, -7.4); g.quadraticCurveTo(-9.6, -6.6, -10.4, 2); g.quadraticCurveTo(-2, 5.4, 8, 2.6); g.closePath(); g.fill(); g.stroke();
    g.strokeStyle = 'rgba(48,40,34,.6)'; g.lineWidth = .8; g.beginPath(); g.moveTo(-1.6, -7.2); g.lineTo(-1, 3.8); g.moveTo(3.4, -5.6); g.lineTo(4, 3.4); g.moveTo(-6.4, -5.2); g.lineTo(-6, 3.4); g.moveTo(-9.6, -1.4); g.lineTo(7, -1.2); g.stroke();
    g.fillStyle = '#fff'; g.strokeStyle = rgb(tam); g.lineWidth = .8; krug2(g, 11.6, -2.4, 2.4); g.fill(); g.stroke(); g.fillStyle = '#1e1a2a'; krug2(g, 12.3, -2.4, 1.4); g.fill(); g.fillStyle = o.gleda ? rgb(o.gleda) : '#fff'; krug2(g, 12.6, -2.8, o.gleda ? .95 : .55); g.fill();
    A.usta(g, 13, .4, o.srecna, tam); g.restore();
  }
  Crtez.vrste.kornjacica = function (g, x, y, a, o) { kornjacica(g, x, y, (o.vel || 1) * .9, o); };
  Crtez.ikone.ostrakod = .56; Crtez.ikone.prilepusa = .42; Crtez.ikone.kornjacica = .5;

  // ---------- 21. светлуцаво море ----------
  var SV = [96, 206, 255];
  Crtez.mod.krug = {
    spava: true, bezPrstena: true,
    pozadi: function (O) {
      var g = O.g, N = O.N, s = O.s, t = O.t, i, q = s.sv;
      // ситна бића свуда у води: једва се виде, а око Плавке севну
      for (i = 0; i < 70; i++) { var x = slucaj(i + 5) * N.W + Math.sin(t * .3 + i) * 8, y = N.povrsina + 12 + slucaj(i + 91) * (N.H - N.povrsina - 40) + Math.cos(t * .27 + i * 2) * 6; if (!O.vidi(x, y) || S.cvrstoXY(N, x, y)) continue; g.fillStyle = 'rgba(150,222,255,' + (.16 + .2 * Math.max(0, Math.sin(t * 1.7 + i * 1.3))).toFixed(2) + ')'; krug2(g, x, y, 1); g.fill(); }
      for (i = 0; i < q.length; i += 5) if (O.vidiR(q[i][0], q[i][1], 30)) { var f = 1 - (s.t - q[i][2]) / N.tragT; O.svetla.push([q[i][0], q[i][1], 34, .34 + .4 * f, i % 10 ? null : [90, 190, 255], .1]); }
    },
    ziv: function (O, B, b, k) {
      if (b.st !== 0) return false; var g = O.g, s = O.s, t = O.t; if (!O.vidi(b.x, b.y)) return true;
      var bezi = b.bez > 0, og = b.og > 0;
      Crtez.zivotinja(g, B.v, b.x + (og ? Math.sin(t * 38) * 1 : 0), b.y + Math.sin(t * 1.2 + k) * .7, B.b, bezi || b.oko > 0 ? .5 : .12, { smer: bezi ? b.sm : s.x < b.x ? -1 : 1, vel: 1.16, rep: bezi ? t * 26 : t * .8 + k, spava: !(bezi || b.oko > 0), sija: 0 });
      O.svetla.push([b.x, b.y, og ? 60 : 27, .62, null, 0]); return true;
    },
    iznad: function (O) {
      var g = O.g, N = O.N, s = O.s, t = O.t, q = s.sv, w = N.kr.w, P = T / 2, i, j;
      // вода у огради: засветли кад је рибица ограђена, бледо трепне кад је ограда превелика
      s.b.forEach(function (b, k) {
        var L = N.kr.polja[k]; if (b.st !== 0 || !L || !(b.og > 0 || b.oko > 0)) return; g.fillStyle = b.og > 0 ? 'rgba(130,226,255,' + (.16 + .22 * Math.min(1, b.og / N.ogradaT)).toFixed(2) + ')' : 'rgba(200,214,255,' + (.1 + .08 * Math.sin(t * 14)).toFixed(2) + ')'; g.beginPath();
        for (j = 0; j < L.length; j++) g.rect((L[j] % w) * P, Math.floor(L[j] / w) * P, P, P); g.fill();
      });
      // траг: мека светла пруга у пет старости, па искре по њој; у последњој секунди трепери
      var grupe = [[], [], [], [], []]; for (i = 1; i < q.length; i++) { if (q[i][3]) continue; var f = 1 - (s.t - q[i][2]) / N.tragT, zadnja = N.tragT - (s.t - q[i][2]) < 60; if (zadnja && Math.floor(s.t / 5) % 2) continue; grupe[Math.max(0, Math.min(4, Math.floor(f * 5)))].push(i); }
      g.lineCap = 'round'; g.lineJoin = 'round';
      grupe.forEach(function (G, n) { if (!G.length) return; g.beginPath(); for (var m = 0; m < G.length; m++) { i = G[m]; if (G[m - 1] !== i - 1) g.moveTo(q[i - 1][0], q[i - 1][1]); g.lineTo(q[i][0], q[i][1]); } var jac = .3 + n * .14; g.strokeStyle = rgba(SV, (.2 * jac + .05).toFixed(3)); g.lineWidth = 19; g.stroke(); g.strokeStyle = rgba(SV, (.36 * jac).toFixed(3)); g.lineWidth = 11; g.stroke(); g.strokeStyle = 'rgba(214,246,255,' + (.42 * jac).toFixed(3) + ')'; g.lineWidth = 3.6; g.stroke(); });
      for (i = 0; i < q.length; i++) { if (!O.vidi(q[i][0], q[i][1])) continue; var u = q[i][2] * 1.7, ff = 1 - (s.t - q[i][2]) / N.tragT, p = Math.sin(t * 7 + u); if (p < -.2) continue; g.fillStyle = 'rgba(226,250,255,' + ((.35 + .6 * ff) * (.55 + .45 * p)).toFixed(2) + ')'; krug2(g, q[i][0] + (slucaj(u) - .5) * 17, q[i][1] + (slucaj(u + 3) - .5) * 17, .8 + slucaj(u + 7) * 1.1); g.fill(); }
      s.b.forEach(function (b, k) {
        if (b.st !== 0 || !O.vidi(b.x, b.y)) return; if (!b.bez && b.og > 0) luk(g, b.x, b.y, 17, b.og / N.ogradaT, 'rgba(190,240,255,.95)', 2.2);
        if (N.mirR && !b.bez && Math.abs(b.x - s.x) < N.mirR + 90 && Math.abs(b.y - s.y) < N.mirR + 90) { g.strokeStyle = 'rgba(255,214,170,' + (S.MOD && s.sj > .45 ? .75 : .4) + ')'; g.lineWidth = 1.4; g.setLineDash([.1, 6]); g.lineDashOffset = -t * 4; krug2(g, b.x, b.y, N.mirR); g.stroke(); g.setLineDash([]); g.lineDashOffset = 0; } // ближе од овога не сме у залету
      });
    }
  };

  // ---------- 22. језик светлости ----------
  function sevanje(s, b) { return Math.max(0, 1 - (s.t - b.sevT) / 15); }
  function doSledeceg(N, s, b, k) { var d = N.takt[k][b.sevK] * 60; return izm((s.t - b.sevT) / d, 0, 1); }
  function jato(O, B, b, k, bud) {
    var g = O.g, s = O.s, t = O.t, c = Crtez.CISTA[B.b], e = sevanje(s, b), i, blede = b.st === 1 && O.N.drziT && b.jos < 90, n = 12;
    sjaj(g, b.x, b.y, 30 + e * 12, [100, 180, 255], .1 + .5 * e);
    for (i = 0; i < n; i++) { var u = t * (bud ? 1.5 : .35) + i * 2.4, r = 13 + slucaj(i + k * 9) * 10, x = b.x + Math.cos(u) * r, y = b.y + Math.sin(u * 1.2 + i) * r * .72, al = blede && i > n * b.jos / 90 ? .25 : 1; g.fillStyle = rgba(mes([120, 190, 255], [240, 251, 255], e), ((.7 + .3 * e) * al).toFixed(2)); krug2(g, x, y, 2 + e * 1.5); g.fill(); }
    g.globalAlpha = blede ? .55 : 1; Crtez.zivotinja(g, 'ostrakod', b.x, b.y + Math.sin(t * 2 + k), B.b, 1, { smer: bud ? b.sm : s.x < b.x ? -1 : 1, vel: 1.12, rep: t * (bud ? 9 : 1.5) + k, spava: b.st === 0, srecna: bud, sev: e }); g.globalAlpha = 1;
    O.svetla.push([b.x, b.y, 40 + e * 34, .6 + .35 * e, e > .1 ? [120, 200, 255] : null, .3 * e]); return c;
  }
  Crtez.mod.ritam = {
    bezPrstena: true, bezOciju: true,
    ziv: function (O, B, b, k) { if (O.vidiR(b.x, b.y, 30)) jato(O, B, b, k, b.st === 1 || b.st === 2); return true; },
    kuca: function (g, N, s, H, t) { // позорница: плоча од шкољке у боји јата, около растиње, изнад ниска светала
      var x = H.x, y = H.y, c = Crtez.CISTA[H.b], ct = tamnija(c, .6), i, slavi = 0; N.bebe.forEach(function (B, k) { if (N.domovi[B.dom] === H && s.b[k].st === 2) slavi++; });
      [[-36, .95], [-27, 1.15], [27, 1.1], [37, .9]].forEach(function (q, j) { if (S.cvrstoXY(N, x + q[0], y - 6) || !S.cvrstoXY(N, x + q[0], y + 8)) return;
        if (H.v === 'livada') { for (var v = -2; v <= 2; v++) { var hh = (17 + slucaj(j * 5 + v) * 9) * q[1], bx = x + q[0] + v * 3; g.lineCap = 'round'; g.strokeStyle = rgb(ct); g.lineWidth = 3.4; g.beginPath(); g.moveTo(bx, y + 1); g.quadraticCurveTo(bx, y - hh * .6, bx + Math.sin(t * 1.3 + j + v) * 4, y - hh); g.stroke(); g.strokeStyle = rgb(c); g.lineWidth = 2; g.stroke(); } }
        else A.ukras(g, { v: H.v, x: x + q[0], y: y + 1, vel: q[1] * 1.05, f: j, c: rgb(c), ct: rgb(ct), cs: rgb(mes(c, [255, 255, 255], .4)) }, t); });
      g.lineJoin = g.lineCap = 'round'; g.fillStyle = rgb(c); g.strokeStyle = rgb(tamnija(c, .5)); g.lineWidth = 1.4; g.beginPath(); g.moveTo(x - 23, y); g.quadraticCurveTo(x - 25, y - 9, x - 14, y - 9); g.lineTo(x + 14, y - 9); g.quadraticCurveTo(x + 25, y - 9, x + 23, y); g.closePath(); g.fill(); g.stroke();
      g.strokeStyle = rgba(tamnija(c, .5), .55); g.lineWidth = 1; for (i = -3; i <= 3; i++) crta(g, x + i * 4.4, y - 8.4, x + i * 6, y - .6); g.fillStyle = 'rgba(255,255,255,.5)'; elipsa(g, x, y - 8.4, 14, 1.5, 0); g.fill();
      g.strokeStyle = 'rgba(210,224,255,.7)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x - 30, y - 50); g.quadraticCurveTo(x, y - 34, x + 30, y - 50); g.stroke(); for (i = 0; i < 7; i++) { var f = i / 6, lx = x - 30 + 60 * f, ly = y - 50 + 32 * f * (1 - f), up = slavi ? .55 + .45 * Math.sin(t * 8 + i * 1.7) : .35 + .2 * Math.sin(t * 2 + i); sjaj(g, lx, ly + 2.4, 7, mes(c, [255, 255, 255], .3), up); g.fillStyle = rgb(mes(c, [255, 255, 255], .5)); krug2(g, lx, ly + 2.4, 1.9); g.fill(); }
      return { x: x, y: y - 56, sx: x, sy: y - 22, sr: 66, boja: c };
    },
    iznad: function (O) {
      var g = O.g, s = O.s, N = O.N, t = O.t, st = s.t - s.blT;
      if (st >= 0 && st < 18 && !s.kraj) { var f = st / 18; g.strokeStyle = 'rgba(214,240,255,' + (.95 * (1 - f)).toFixed(2) + ')'; g.lineWidth = 3.4 * (1 - f) + .8; krug2(g, s.x, s.y - 3, 20 + f * 34); g.stroke(); sjaj(g, s.x, s.y - 3, 56, [170, 222, 255], .5 * (1 - f)); }
      N.bebe.forEach(function (B, k) {
        var b = s.b[k], c = Crtez.CISTA[B.b], i; if (b.st === 2 || !O.vidiR(b.x, b.y, 30)) return; var cuje = b.st === 1 || (b.x - s.x) * (b.x - s.x) + (b.y - s.y) * (b.y - s.y) < N.sluh * N.sluh, e = sevanje(s, b);
        if (e > 0) { g.strokeStyle = 'rgba(190,232,255,' + (.8 * e).toFixed(2) + ')'; g.lineWidth = 2.4 * e + .4; krug2(g, b.x, b.y, 22 + (1 - e) * 20); g.stroke(); }
        // прстен који се скупља: кад дотакне јато, време је за блесак
        if (cuje && !s.kraj) { var q = doSledeceg(N, s, b, k), r = 19 + (1 - q) * 24; g.strokeStyle = rgba(mes(c, [255, 255, 255], .45), (.25 + .65 * q).toFixed(2)); g.lineWidth = 1.2 + q * 1.4; krug2(g, b.x, b.y, r); g.stroke(); g.strokeStyle = rgba(mes(c, [255, 255, 255], .45), .55); g.lineWidth = 1; krug2(g, b.x, b.y, 19); g.stroke(); }
        if (b.st !== 1 && (cuje || b.st === 3)) for (i = 0; i < N.treba; i++) { var kx = b.x + (i - (N.treba - 1) / 2) * 11, ky = b.y - 30; g.fillStyle = i < b.pog ? rgb(c) : 'rgba(20,30,70,.55)'; g.strokeStyle = '#fffdf6'; g.lineWidth = 1.3; krug2(g, kx, ky, 3.7); g.fill(); g.stroke(); }
        if (b.st === 0 && !cuje) A.slovoZ(g, b.x, b.y - 4, t, k, .8);
        if (b.st === 3) oblak(g, b.x + 17, b.y - 22, 6, '…');
        if (b.st === 1 && N.drziT) luk(g, b.x, b.y, 14, b.jos / N.drziT, rgba(mes(c, [255, 255, 255], .3), .95), 1.8);
      });
    }
  };

  // ---------- 23. корњачице и месец ----------
  var BELA = [255, 252, 226], PLAVA = [130, 200, 255], ZUTA = [255, 206, 110], jacM = 0, N23 = null;
  function pokriven(N, s) { var d = S.MOD.mesec.doPromene(N, s.t); return s.mes ? Math.max(0, 1 - d / 90) * .5 : d < 60 ? .5 + d / 120 : 1; } // 0: месец је чист, 1: облак га сасвим покрива
  function mesecSlika(g, x, y, r, pok) {
    if (pok < 1) sjaj(g, x, y, r * 3.4, BELA, .5 * (1 - pok)); g.fillStyle = 'rgb(246,242,216)'; krug2(g, x, y, r); g.fill(); g.fillStyle = 'rgba(214,206,176,.8)'; [[-.3, -.25, .22], [.35, .1, .16], [-.1, .42, .18]].forEach(function (q) { krug2(g, x + q[0] * r, y + q[1] * r, q[2] * r); g.fill(); });
    var ox = x + (1 - pok) * r * 4.6; if (pok > 0) { g.fillStyle = 'rgb(62,74,118)'; [[-1.2, .3, .8], [-.4, -.2, 1.05], [.6, .05, .95], [1.4, .4, .7]].forEach(function (q) { krug2(g, ox + q[0] * r, y + q[1] * r, q[2] * r); g.fill(); }); g.fillStyle = 'rgba(160,176,220,.35)'; elipsa(g, ox - .2 * r, y - .7 * r, r, .3 * r, 0); g.fill(); }
  }
  Crtez.mod.mesec = {
    prsten: function (s) { return Math.max(10, (jacM && s.mes ? Math.sqrt(Math.max(0, s.sj / jacM - 4)) : 6) * T); }, // докле је Плавка јача од месеца
    pozadina: function (O) {
      var g = O.g, N = O.N, s = O.s, kam = O.kam, t = O.t, yp = N.povrsina, pok = pokriven(N, s), i; jacM = N.mesec.jacina; N23 = N;
      if (kam.y < yp) mesecSlika(g, kam.x + kam.w * .66, Math.max(kam.y + (O.ef.vrh || 30) + 13, yp - 34), 11, pok);
      if (pok < 1) for (i = 0; i < 26; i++) { var x = (i + .5) * N.W / 26 + Math.sin(t * .2 + i) * 9, c = Math.floor(x / T); if (N.nebo[c] <= yp + 4 || !O.vidiR(x, yp + 60, 100)) continue; var dno = Math.min(N.nebo[c], yp + 11 * T), gr = g.createLinearGradient(0, yp, 0, dno); gr.addColorStop(0, 'rgba(236,240,255,' + (.2 * (1 - pok)).toFixed(3) + ')'); gr.addColorStop(1, 'rgba(236,240,255,0)'); g.fillStyle = gr; g.beginPath(); g.moveTo(x - 8, yp); g.lineTo(x + 8, yp); g.lineTo(x + 14, dno); g.lineTo(x - 14, dno); g.closePath(); g.fill(); }
      if (pok < 1) for (i = 0; i < N.W; i += 80) if (O.vidiR(i, yp + 40, 130) && N.nebo[Math.min(N.w - 1, Math.floor(i / T))] > yp + 30) O.svetla.push([i, yp + 40, 110, .55 * (1 - pok), null, 0]);
    },
    pozadi: function (O) {
      var g = O.g, N = O.N, s = O.s, t = O.t;
      N.lazna.forEach(function (L, k) {
        if (!O.vidiR(L.x, L.y, 130)) return; var tr = .9 + .1 * Math.sin(t * 5 + k);
        if (L.v === 'fenjer') { var dno = L.y; while (!S.cvrstoXY(N, L.x, dno) && dno < L.y + 90) dno += 4; sjaj(g, L.x, L.y, 88, ZUTA, .5 * tr); g.lineCap = 'round'; g.strokeStyle = '#4a3426'; g.lineWidth = 3; crta(g, L.x - 9, dno + 3, L.x - 9, L.y - 13); g.lineWidth = 2; crta(g, L.x - 9, L.y - 13, L.x, L.y - 13); g.lineWidth = 1.4; crta(g, L.x, L.y - 13, L.x, L.y - 8); g.fillStyle = '#ffe08a'; g.strokeStyle = '#4a3426'; A.zaobljen(g, L.x - 5, L.y - 8, 10, 14, 3); g.fill(); g.stroke(); g.fillStyle = '#fff8d8'; elipsa(g, L.x, L.y - .6, 2, 3.8, 0); g.fill(); g.fillStyle = '#4a3426'; A.zaobljen(g, L.x - 6, L.y - 10, 12, 3, 1); g.fill(); O.svetla.push([L.x, L.y + 14, 150 * tr, .8, ZUTA, .3]); }
        else { sjaj(g, L.x, L.y - 4, 60, ZUTA, .45 * tr); A.meduza(g, L.x, L.y + Math.sin(t * 1.1) * 2, [255, 206, 150], { rep: t * 5, srecna: true }, 1.3, 1); O.svetla.push([L.x, L.y, 130, .9, ZUTA, .2]); }
      });
      Crtez.mod.mesec.tela(O);
    },
    tela: function (O) { // корњачице су иза Плавке, да је не заклоне кад се скупе око ње
      O.s.ko.forEach(function (k, i) { var y = k.y + Math.sin(O.t * 3 + i) * .8, c = k.m === 0 ? BELA : k.m === 1 ? PLAVA : k.m > 1 ? ZUTA : null; if (!O.vidiR(k.x, y, 14)) return; if (c && !k.st) sjaj(O.g, k.x, y, 17, c, .28); kornjacica(O.g, k.x, y, .92, { smer: k.sm, rep: O.t * (k.m < 0 ? 3 : 10) + i, gleda: c, srecna: k.st || k.m === 1 }); O.svetla.push([k.x, y, 30, .7, null, 0]); });
    },
    kuca: function (g, N, s, H, t) { // сплав од морске траве која плута
      var x = H.x, y = N.povrsina + 5, i; g.lineCap = 'round';
      for (i = 0; i < 15; i++) { var bx = x + (i - 7) * 7.4, hh = 12 + slucaj(i + 3) * 20; g.strokeStyle = i % 2 ? '#8a7a2c' : '#a8963a'; g.lineWidth = 3; g.beginPath(); g.moveTo(bx, y + 2); g.quadraticCurveTo(bx + Math.sin(t + i) * 4, y + hh * .6, bx + Math.sin(t * .9 + i * 1.4) * 7, y + hh); g.stroke(); }
      for (i = 0; i < 20; i++) { var px = x + (i - 9.5) * 5.6, py = y + Math.sin(t * 1.5 + i * .7) * 1.4 + (slucaj(i) - .5) * 5; g.fillStyle = i % 3 ? '#b9a742' : '#97862f'; g.strokeStyle = 'rgba(80,66,20,.7)'; g.lineWidth = .8; elipsa(g, px, py, 7, 3.4, (slucaj(i + 5) - .5) * 1.4); g.fill(); g.stroke(); }
      for (i = 0; i < 11; i++) { g.fillStyle = '#e2cf6a'; g.strokeStyle = 'rgba(80,66,20,.7)'; krug2(g, x + (i - 5) * 9.6, y + 3 + (slucaj(i + 20) - .5) * 9, 2.2); g.fill(); g.stroke(); }
      return { x: x, y: y - 16, sx: x, sy: y + 14, sr: 84 };
    },
    iznad: function (O) {
      var g = O.g, N = O.N, s = O.s, t = O.t, kam = O.kam, pok = pokriven(N, s);
      s.ko.forEach(function (k, i) {
        var c = k.m === 0 ? BELA : k.m === 1 ? PLAVA : k.m > 1 ? ZUTA : null, x = k.x, y = k.y + Math.sin(t * 3 + i) * .8; if (!O.vidiR(x, y, 14)) return;
        // куда гледа: тачкице ка светлу, увек на „Лако” на почетку, а после кад промени светло
        if (!k.st) { if (C22(O, k, i) > 0 || (N.tez === 'L' && s.t < 720)) { var mx = k.m === 0 ? x + 60 : k.m === 1 ? s.x : k.m > 1 ? N.lazna[k.m - 2].x : x, my = k.m === 0 ? N.povrsina : k.m === 1 ? s.y : k.m > 1 ? N.lazna[k.m - 2].y : y; if (k.m >= 0) { g.strokeStyle = rgba(c, .8); g.lineWidth = 1.8; g.lineCap = 'round'; g.setLineDash([.1, 6]); g.lineDashOffset = -t * 12; crta(g, x, y - 2, mx, my); g.setLineDash([]); g.lineDashOffset = 0; } } }
        if (!k.st && !(Math.abs(x - s.x) < 22 && Math.abs(y - s.y) < 26)) { sjaj(g, x + k.sm * 10, y - 2, 6, c || [255, 255, 255], .5); } if (k.m < 0 && !k.st) oblak(g, x + 2, y - 18, 5.4, '?');
      });
      // часовник месеца: види се и из дубине, где неба нема
      if (s.kraj) return; var x0 = kam.x + 21, y0 = kam.y + (O.ef.vrh || 30) + 24, M = N.mesec, d = S.MOD.mesec.doPromene(N, s.t), uk = s.t < M.prvi ? M.prvi : s.mes ? M.vedro : M.oblak;
      g.fillStyle = 'rgba(16,24,62,.82)'; krug2(g, x0, y0, 15); g.fill(); g.save(); krug2(g, x0, y0, 13); g.clip(); mesecSlika(g, x0, y0, 7.4, s.mes ? 0 : 1); g.restore(); luk(g, x0, y0, 15, d / uk, s.mes ? 'rgb(255,244,190)' : 'rgb(150,166,220)', 2.6);
    },
    putokaz: function (O, znak) { // до корњачице која је остала најдаље, па до сплава
      var s = O.s, N = O.N, naj = -1, nd = 0, D = N.domovi[0], bl = 0; s.ko.forEach(function (k, i) { if (k.st) return; var d = Math.sqrt((k.x - s.x) * (k.x - s.x) + (k.y - s.y) * (k.y - s.y)); if (k.m === 1) bl++; if (d > nd) { nd = d; naj = i; } });
      if (naj >= 0 && nd > 5 * T) znak(O.g, O.kam, O.ef, s, s.ko[naj].x, s.ko[naj].y, function () { kornjacica(O.g, -.6, .6, .42, { smer: 1, rep: 0 }); });
      if (bl) znak(O.g, O.kam, O.ef, s, D.x, N.povrsina + 8, function () { O.g.fillStyle = '#b9a742'; O.g.strokeStyle = '#50420f'; O.g.lineWidth = .8; elipsa(O.g, 0, 0, 6.4, 3, 0); O.g.fill(); O.g.stroke(); krug2(O.g, -2, 1, 1.4); O.g.stroke(); krug2(O.g, 2, -.6, 1.4); O.g.stroke(); });
      return true;
    }
  };
  function C22(O, k, i) { var C = O.C; if (!C.gled) C.gled = {}; var q = C.gled[i] || (C.gled[i] = { m: k.m, t: -999 }); if (q.m !== k.m) { q.m = k.m; q.t = O.s.t; } if (O.s.t < q.t) q.t = -999; return Math.max(0, 80 - (O.s.t - q.t)); }

  // ---------- 24. са Китом по ваздух ----------
  function kitUgao(O) { var C = O.C, K = O.s.kit, u = K.brz > 8 ? Math.atan2(K.vy, Math.abs(K.vx) + 14) : 0; u = izm(u, -.95, .95); if (C.ku === undefined) C.ku = u; C.ku += (u - C.ku) * .05; return C.ku; }
  Crtez.mod.kit = {
    spava: true,
    pozadi: function (O) {
      var g = O.g, N = O.N, s = O.s, t = O.t, K = s.kit, i;
      N.kupole.forEach(function (q) { // ваздух под сводом
        var y0 = q.y - .4 * T, x0 = q.x - T, w = 2 * T, y1 = y0 + 22; if (!O.vidiR(q.x, q.y, 90)) return; var gr = g.createLinearGradient(0, y0, 0, y1); gr.addColorStop(0, 'rgba(240,252,255,.95)'); gr.addColorStop(1, 'rgba(190,234,250,.85)'); g.save(); A.zaobljen(g, x0 + 1, y0 - 1, w - 2, y1 - y0 + 20, 8); g.clip(); g.beginPath(); g.rect(x0, y0 - 2, w, y1 - y0 + 2); g.clip(); g.fillStyle = gr; g.fillRect(x0 - 2, y0 - 6, w + 4, 40); g.restore();
        g.strokeStyle = '#fff'; g.lineWidth = 2; g.lineCap = 'round'; g.beginPath(); for (i = 0; i <= 8; i++) { var wx = x0 + w * i / 8, wy = y1 + Math.sin(t * 2.4 + i * 1.1) * 1.5; if (i) g.lineTo(wx, wy); else g.moveTo(wx, wy); } g.stroke(); for (i = 0; i < 5; i++) { var f = (t * .5 + i * .2) % 1; g.strokeStyle = 'rgba(255,255,255,' + (.8 * (1 - f)).toFixed(2) + ')'; g.lineWidth = 1; krug2(g, q.x + (slucaj(i) - .5) * 40, y1 + 34 * (1 - f) + 2, 1.6 + slucaj(i + 4) * 1.6); g.stroke(); }
        O.svetla.push([q.x, q.y + 10, 92, .9, [210, 240, 255], .22]);
      });
      if (!O.vidiR(K.x, K.y, 110)) return;
      var u = kitUgao(O); g.save(); g.translate(K.x, K.y + Math.sin(t * .9) * 1.2); g.rotate(u * K.sm); A.kit(g, 4 * K.sm, 0, { smer: K.sm, rep: t * (.8 + K.brz / 26) }, .98, false); g.restore();
      O.svetla.push([K.x, K.y, 84, .72, [120, 170, 230], .1]);
      // мирна вода иза Кита: док је Плавка у њој, струја је не носи
      if (N.struje.some(function (q) { return q.jaka && Math.abs((q.y0 + q.y1) / 2 - K.y) < 6 * T && K.x > q.x0 - 60 && K.x < q.x1 + 60; })) { g.save(); g.strokeStyle = s.zak ? 'rgba(214,246,255,.85)' : 'rgba(214,246,255,.5)'; g.lineWidth = 1.8; g.lineCap = 'round'; g.setLineDash([8, 7]); g.lineDashOffset = -t * 9; krug2(g, K.x, K.y, N.zaklonR - 7); g.stroke(); g.setLineDash([]); g.lineDashOffset = 0; g.fillStyle = 'rgba(190,236,255,.1)'; g.fill(); g.restore(); }
    },
    ziv: function (O, B, b, k) {
      if (b.st !== 2) return false; var K = O.s.kit; if (!O.vidi(b.x, b.y)) return true; var g = O.g, u = kitUgao(O) * K.sm, f = Math.min(1, b.kas / 60), lx = b.x - K.x, ly = b.y - K.y; // залепљена за трбух, нагиње се са Китом
      g.save(); g.translate(K.x, K.y); g.rotate(u * f); g.translate(lx, ly - 3 * f); Crtez.zivotinja(g, B.v, 0, 0, B.b, 1, { smer: K.sm, vel: .92, rep: O.t * 5 + k, srecna: true }); g.restore(); O.svetla.push([b.x, b.y, 30, .5, null, 0]); return true;
    },
    zvezda: function (O, z, k) { return !z.mlaz || O.s.mlaz > 0; },
    iznad: function (O) {
      var g = O.g, N = O.N, s = O.s, t = O.t, K = s.kit, yp = N.povrsina, i, x = K.x;
      if (s.mlaz > 0) { // млаз: топао дах који постаје маглица
        var f = Math.min(1, s.mlaz / 24) * Math.min(1, (N.mlazT - s.mlaz) / 22 + .1), vis = 2.3 * T * f; var gr = g.createLinearGradient(0, yp - vis, 0, yp + 6); gr.addColorStop(0, 'rgba(255,255,255,.35)'); gr.addColorStop(1, 'rgba(240,250,255,.85)'); g.fillStyle = gr; g.beginPath(); g.moveTo(x - 7, yp + 6); g.quadraticCurveTo(x - 8, yp - vis * .6, x - 20, yp - vis); g.quadraticCurveTo(x, yp - vis - 12, x + 20, yp - vis); g.quadraticCurveTo(x + 8, yp - vis * .6, x + 7, yp + 6); g.closePath(); g.fill();
        for (i = 0; i < 22; i++) { var h = (t * 1.5 + i / 22) % 1; g.fillStyle = 'rgba(255,255,255,' + (.75 * (1 - h)).toFixed(2) + ')'; krug2(g, x + (slucaj(i) - .5) * (12 + h * 46), yp + 4 - vis * h * 1.12, 2.4 + h * 4); g.fill(); }
      }
      if (!O.vidiR(K.x, K.y, 100) || s.mlaz || s.mlazT) return;
      // дах: десет мехурића у луку над Китом
      var d = K.dah / N.dahT * 10, malo = d < 2.5; for (i = 0; i < 10; i++) { var u = PI + (i + .5) / 10 * PI, bx = K.x + Math.cos(u) * 60, by = K.y + 6 + Math.sin(u) * 46 + Math.sin(t * 2 + i) * .8, pun = izm(d - i, 0, 1); if (pun > 0) { var c = malo ? [255, 120, 120] : [206, 240, 255]; g.fillStyle = rgba(c, .85); g.strokeStyle = malo ? '#8c1f2b' : '#24507e'; g.lineWidth = 1; krug2(g, bx, by, 2 + 2.6 * pun + (malo ? Math.sin(t * 9) * .5 : 0)); g.fill(); g.stroke(); g.fillStyle = 'rgba(255,255,255,.95)'; krug2(g, bx - 1.2, by - 1.3, 1); g.fill(); } else { g.strokeStyle = 'rgba(206,226,255,.4)'; g.lineWidth = 1; krug2(g, bx, by, 2); g.stroke(); } }
      if (!K.vid && K.nev > 60 && !s.kraj) oblak(g, K.x + K.sm * 40, K.y - 30, 7.6, '?');
    },
    putokaz: function (O, znak) {
      var s = O.s, N = O.N, K = s.kit, g = O.g, d = K.dah / N.dahT, C = O.C; if (s.mlaz) return true;
      znak(g, O.kam, O.ef, s, K.x, K.y, function () { A.kit(g, 1.4, .4, { smer: 1, rep: 0 }, .1, false); luk(g, 0, 0, 10.6, d, d < .25 ? 'rgb(255,96,96)' : 'rgb(190,234,255)', 2); });
      if (s.svi) znak(g, O.kam, O.ef, s, izm(s.x, C.otvor[0] + 20, C.otvor[1] - 20), N.povrsina + 6, O.sunceZnak);
      return true;
    }
  };

  // ---------- албум ----------
  function more(g, x, y, c0, c1) { var gr = g.createLinearGradient(0, y - 36, 0, y + 34); gr.addColorStop(0, c0); gr.addColorStop(1, c1); g.fillStyle = gr; A.zaobljen(g, x - 42, y - 36, 84, 70, 12); g.fill(); }
  var P2 = Crtez.prijatelji2;
  P2.iskrica = function (g, x, y, t) {
    more(g, x, y, '#14235a', '#0b1438'); var i; for (i = 0; i < 26; i++) { var u = i / 26 * 2 * PI + t * .25, r = 25 + Math.sin(i * 3) * 2; g.fillStyle = 'rgba(150,226,255,' + (.45 + .5 * Math.abs(Math.sin(t * 3 + i))).toFixed(2) + ')'; krug2(g, x + Math.cos(u) * r * 1.2, y - 1 + Math.sin(u) * r, 1.3 + slucaj(i) * 1.3); g.fill(); }
    sjaj(g, x, y - 1, 24, SV, .7); g.fillStyle = 'rgba(206,244,255,.55)'; g.strokeStyle = '#e4f8ff'; g.lineWidth = 1.6; krug2(g, x, y - 1, 13); g.fill(); g.stroke(); g.beginPath(); g.moveTo(x + 4, y + 11); g.quadraticCurveTo(x + 18, y + 16 + Math.sin(t * 3) * 3, x + 23, y + 5); g.stroke(); g.fillStyle = 'rgba(255,255,255,.95)'; Crtez.zvezda(g, x - 4, y - 6, 3.4, t); g.fill(); A.oko(g, x - 3.4, y + .6, 2.4, 0, [20, 40, 80]); A.oko(g, x + 4.4, y + .6, 2.4, 0, [20, 40, 80]); A.usta(g, x + .6, y + 5, true, [20, 40, 80]);
  };
  P2.ostrakod = function (g, x, y, t) {
    more(g, x, y, '#4a4286', '#141c4a'); var i; [[-30, 0], [-14, 1], [20, 2], [32, 3]].forEach(function (q) { for (i = 0; i < 5; i++) { var f = Math.max(0, Math.sin(t * 2.4 - i * .7 - q[1])); g.fillStyle = 'rgba(150,214,255,' + (.2 + .8 * f).toFixed(2) + ')'; krug2(g, x + q[0], y + 26 - i * 12, 1.5 + f * 1.3); g.fill(); } });
    Crtez.zivotinja(g, 'ostrakod', x + 1, y, 2, 1, { smer: 1, vel: 2.1, rep: t * 5, srecna: true, sev: .5 + .5 * Math.sin(t * 5) });
  };
  P2.kornjacica = function (g, x, y, t) {
    more(g, x, y, '#0c1436', '#23407e'); g.fillStyle = 'rgba(255,255,255,.8)'; [[-30, -26], [-12, -30], [-34, -10], [4, -22]].forEach(function (q) { krug2(g, x + q[0], y + q[1], .9); g.fill(); }); mesecSlika(g, x + 24, y - 20, 8, 0); g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 1.4; crta(g, x + 16, y - 2, x + 34, y - 2); crta(g, x + 20, y + 3, x + 31, y + 3);
    kornjacica(g, x - 9, y + 7, 1.85, { smer: 1, rep: t * 5, gleda: BELA, srecna: true, ugao: -.22 }); kornjacica(g, x + 25, y + 22, .85, { smer: 1, rep: t * 5 + 1, gleda: BELA, srecna: true });
  };
  P2.prilepusa = function (g, x, y, t) {
    more(g, x, y, '#7fd0ea', '#2c6fae'); g.save(); A.zaobljen(g, x - 42, y - 36, 84, 70, 12); g.clip(); A.kit(g, x - 6, y - 16, { smer: 1, rep: t }, 1.05, false); g.restore(); Crtez.zivotinja(g, 'prilepusa', x - 3, y + 15, 5, 1, { smer: 1, vel: 1.75, rep: t * 5, srecna: true });
  };
})(typeof window !== 'undefined' ? window : this);

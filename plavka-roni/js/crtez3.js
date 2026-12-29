// „Плавка рони”: цртеж другог зарона, друга тура (нивои 17–20). Куке су описане на почетку js/crtez2.js; овде су још:
//   pozadina: одмах после воде, иза стена;  povrsina: true кад је начин сам нацртао површину;  zvezda: false док звездица не сме да се види.
(function (root) {
  'use strict';
  var Crtez = root.Crtez, S = root.Svet, A = Crtez.alat, T = 24, PI = Math.PI;
  var krug2 = A.krug2, elipsa = A.elipsa, crta = A.crta, slucaj = A.slucaj, izm = A.izm, rgb = A.rgb, rgba = A.rgba, mes = A.mes, tamnija = A.tamnija;
  function luk(g, x, y, r, f, boja, deb) { if (f <= 0) return; g.lineCap = 'round'; g.strokeStyle = 'rgba(10,24,60,.45)'; g.lineWidth = deb + 1.6; krug2(g, x, y, r); g.stroke(); g.strokeStyle = boja; g.lineWidth = deb; g.beginPath(); g.arc(x, y, r, -PI / 2, -PI / 2 + Math.min(1, f) * 2 * PI); g.stroke(); }

  // ---------- нове врсте ----------
  // грбави папагај: велика плавозелена риба са грбом на челу и кљуном; o.sit: пун стомак, o.zub: отвара кљун
  Crtez.vrste.grbavac = function (g, x, y, a, o) {
    var k = (o.vel || 1) * 1.22, sm = o.smer || 1, rep = Math.sin(o.rep || 0) * .5, sr = o.spava && !o.sit ? .3 : 1, st = o.sit || 0, z = o.zub || 0;
    a = mes([104, 124, 138], [62, 168, 158], sr); var gl = mes([140, 146, 158], [240, 158, 170], sr), tam = tamnija(a, .46), sv = mes(a, [255, 255, 255], .4);
    g.save(); g.translate(x, y); g.scale(sm * k, k); g.lineJoin = g.lineCap = 'round'; g.strokeStyle = rgb(tam); g.lineWidth = 1;
    g.fillStyle = rgb(tamnija(a, .84)); g.beginPath(); g.moveTo(-10, 0); g.lineTo(-17, -7 + rep * 6); g.quadraticCurveTo(-14.6, rep * 3, -17, 7 + rep * 6); g.closePath(); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(-9, -5); g.quadraticCurveTo(-4, -11.4, 3, -8); g.lineTo(2, -5); g.closePath(); g.fill(); g.stroke(); g.beginPath(); g.moveTo(-8, 5 + st); g.quadraticCurveTo(-5, 10.4 + st * 2, 0, 7.4 + st * 2); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = rgb(a); g.beginPath(); g.moveTo(13.4, 1.4); g.quadraticCurveTo(14.6, -5, 12.6, -9); g.quadraticCurveTo(10, -13.4, 5.6, -10.4); g.quadraticCurveTo(2, -8.8, -3, -7.6); g.quadraticCurveTo(-11, -5, -11.4, 0); g.quadraticCurveTo(-10.6, 5 + st, -2.6, 7.6 + st * 3.4); g.quadraticCurveTo(7, 9 + st * 3, 13.4, 1.4); g.closePath(); g.fill(); g.stroke();
    g.save(); g.clip(); g.fillStyle = rgba(gl, .85); elipsa(g, 13.4, -4.6, 4.6, 9.6, .1); g.fill(); g.fillStyle = rgba(sv, .6); elipsa(g, -1, 5 + st * 3, 8.4, 2.6 + st, 0); g.fill();
    g.strokeStyle = rgba(tam, .3); g.lineWidth = .8; for (var i = 0; i < 4; i++) for (var j = 0; j < 3; j++) { g.beginPath(); g.arc(-7.4 + i * 3.6 + (j % 2) * 1.6, -3 + j * 3, 1.7, -.9, .9); g.stroke(); } g.restore();
    g.fillStyle = rgb(tamnija(a, .8)); g.beginPath(); g.moveTo(2.6, 1); g.quadraticCurveTo(-1.6, 1.2 + rep * 2, -4, 5.6 + rep * 2); g.quadraticCurveTo(1, 6, 3.4, 3.4); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#fffaf0'; g.lineWidth = .8; g.beginPath(); g.moveTo(12.2, -1.6); g.quadraticCurveTo(16.6, -1.8, 16.2, 1.2 - z); g.lineTo(12, 1 - z * .4); g.closePath(); g.fill(); g.stroke(); g.beginPath(); g.moveTo(11.6, 1.2 + z * .6); g.lineTo(15.6, 1.4 + z); g.quadraticCurveTo(14.8, 4 + z, 11, 3.6 + z); g.closePath(); g.fill(); g.stroke();
    A.oko(g, 8, -3.4, 2.5, o.spava ? 1 : 0, tam);
    g.restore();
  };
  // главоч: мала пегава риба са дна, крупне очи при врху главе, округла прсна пераја
  Crtez.vrste.glavoc = function (g, x, y, a, o) {
    var k = (o.vel || 1) * 1.08, sm = o.smer || 1, rep = Math.sin(o.rep || 0) * .5; a = [206, 164, 108]; var tam = [92, 60, 40], pega = 'rgba(120,78,50,.75)';
    g.save(); g.translate(x, y); g.scale(sm * k, k); g.lineJoin = g.lineCap = 'round'; g.strokeStyle = rgb(tam); g.lineWidth = .9;
    g.fillStyle = 'rgba(238,206,150,.95)'; g.beginPath(); g.moveTo(-7.4, .6); g.quadraticCurveTo(-12, -4 + rep * 5, -13, .8 + rep * 5); g.quadraticCurveTo(-12, 5 + rep * 5, -7.4, 2.4); g.closePath(); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(3, -3.4); g.quadraticCurveTo(1.6, -8.6, -1.4, -7.4); g.lineTo(-2, -2.8); g.closePath(); g.fill(); g.stroke(); g.beginPath(); g.moveTo(-2.6, -2.6); g.quadraticCurveTo(-5, -6.4, -7.6, -4.4); g.lineTo(-7.2, -.6); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = rgb(a); g.beginPath(); g.moveTo(10, 1.4); g.quadraticCurveTo(9.4, -4.4, 4.6, -4.4); g.quadraticCurveTo(-3, -3.8, -8.2, 0); g.quadraticCurveTo(-8.4, 2.8, -7.4, 3); g.quadraticCurveTo(0, 5.2, 5.4, 4.6); g.quadraticCurveTo(9.6, 4.4, 10, 1.4); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = 'rgba(255,240,210,.7)'; elipsa(g, 1.4, 3.1, 6, 1.2, -.02); g.fill(); g.fillStyle = pega; [[-5.4, .6, 1.1], [-2.6, -1.6, 1.3], [-.4, 1, 1.2], [2, -2.2, 1], [-3.6, 1.8, .7], [-6.4, -.4, .6]].forEach(function (q) { krug2(g, q[0], q[1], q[2]); g.fill(); });
    g.fillStyle = 'rgba(244,214,160,.95)'; g.beginPath(); g.moveTo(3, 1.4); g.quadraticCurveTo(-1.6, 1 + rep * 2, -1.4, 5.6 + rep); g.quadraticCurveTo(2, 7, 4, 3.4); g.closePath(); g.fill(); g.stroke();
    A.oko(g, 5.6, -3.4, 2.4, o.spava ? 1 : 0, tam); A.usta(g, 7.4, 1.2, o.srecna, tam);
    g.restore();
  };
  Crtez.ikone.grbavac = .37; Crtez.ikone.glavoc = .52;
  function vrt(g, N, x, y, t) { [[-27, 0, .9], [-12, 1, 1.25], [7, 3, 1.05], [23, 2, 1.3], [36, 4, .85]].forEach(function (q, j) { var c = Crtez.CISTA[q[1]]; if (S.cvrstoXY(N, x + q[0], y - 6)) return; A.ukras(g, { v: j % 2 ? 'lepeza' : 'koral', x: x + q[0], y: y + 1, vel: q[2], f: j, c: rgb(c), ct: rgb(tamnija(c, .68)), cs: rgb(mes(c, [255, 255, 255], .4)) }, t); }); }

  // ---------- 17. зарасли пролази ----------
  var RUZ = [238, 112, 142], NAR = [248, 158, 92], LJUB = [150, 74, 150], TRE = [196, 62, 104], ZEL = [120, 190, 92], ZUT = [236, 206, 92];
  function mrlje(N, q, k) { // мехурасте гране корала: једном се распореде, па нестају како их грбавац гризе
    if (q.mr) return q.mr; var L = [], n = 0, x, y; for (y = q.y0 + 5; y <= q.y1 - 2; y += 10.5) for (x = q.x0 + 5 + (n++ % 2) * 5; x <= q.x1 - 3; x += 11.5) if (!S.cvrstoXY(N, x, y)) L.push([x + (slucaj(x + y * 3 + k) - .5) * 5, y + (slucaj(x * 5 + y) - .5) * 5, 7 + slucaj(x * 2 + y * 7) * 3.4, slucaj(x * 9 + y * 11 + k)]); return (q.mr = L);
  }
  function podIspod(N, q) { if (q.pod) return q.pod; var x = (q.x0 + q.x1) / 2, y = q.y1 + 6, n = 0; while (!S.cvrstoXY(N, x, y) && n++ < 16) y += T; return (q.pod = [x, Math.floor(y / T) * T]); }
  function ruza(g, x, y) { g.lineCap = 'round'; g.strokeStyle = '#b8405c'; g.lineWidth = 3; crta(g, x, y + 5, x, y - 1); crta(g, x, y, x - 4, y - 5); crta(g, x, y, x + 4, y - 5); g.strokeStyle = '#f27a94'; g.lineWidth = 1.8; crta(g, x, y + 5, x, y - 1); crta(g, x, y, x - 4, y - 5); crta(g, x, y, x + 4, y - 5); }
  Crtez.mod.grize = {
    spava: true,
    pozadi: function (O) {
      var g = O.g, N = O.N, s = O.s, t = O.t, prati = s.b.some(function (b) { return b.st === 1; });
      N.zarasli.forEach(function (q, k) {
        var cx = (q.x0 + q.x1) / 2, cy = (q.y0 + q.y1) / 2, f = s.zar[k] / N.grizeT, grize = s.zarN[k] > 0 && s.zar[k] > 0, i, L, dr;
        if (f < 1 && !q.zalogaj) { var P = podIspod(N, q), v = (1 - f); if (O.vidiR(P[0], P[1], 60)) { g.fillStyle = '#f6e6bc'; g.strokeStyle = 'rgba(170,130,80,.8)'; g.lineWidth = 1; g.beginPath(); g.moveTo(P[0] - 26 * v, P[1] + 1); g.quadraticCurveTo(P[0] - 9 * v, P[1] - 13 * v, P[0], P[1] - 13 * v); g.quadraticCurveTo(P[0] + 9 * v, P[1] - 13 * v, P[0] + 26 * v, P[1] + 1); g.closePath(); g.fill(); g.stroke(); } }
        if (f <= 0 || !O.vidiR(cx, cy, 110)) return;
        var A1 = q.debeo ? LJUB : q.zalogaj ? ZEL : RUZ, A2 = q.debeo ? TRE : q.zalogaj ? ZUT : NAR; L = mrlje(N, q, k); dr = grize ? Math.sin(t * 46) * .7 : 0;
        g.fillStyle = rgba(tamnija(A1, .5), (.12 + .7 * f * f).toFixed(3)); for (var r = q.r0; r <= q.r1; r++) for (var c0 = q.c0; c0 <= q.c1; c0++) if (!S.cvrsto(N, c0, r)) g.fillRect(c0 * T, r * T + 1, T, T - 1);
        [0, 1, 2].forEach(function (sloj) { for (i = 0; i < L.length; i++) { var m = L[i]; if (m[3] > f * 1.02) continue; var rr = m[2] * (.75 + .25 * f), c = m[3] * 7 % 1 < .5 ? A1 : A2; g.fillStyle = sloj === 0 ? rgb(tamnija(c, .5)) : sloj === 1 ? rgb(c) : rgba(mes(c, [255, 255, 255], .6), .9);
          if (sloj < 2) { krug2(g, m[0] + dr, m[1], rr + (sloj ? 0 : 1.4)); g.fill(); } else { krug2(g, m[0] + dr - rr * .3, m[1] - rr * .35, 1.5); g.fill(); krug2(g, m[0] + dr + rr * .35, m[1] + .5, 1.1); g.fill(); krug2(g, m[0] + dr - 1, m[1] + rr * .45, 1); g.fill(); } } });
        O.svetla.push([cx, cy, 60, .6, null, 0]);
        if (q.debeo) { var bud = s.zarN[k] === 1 ? 1 : .8 + .2 * Math.sin(t * 3); g.fillStyle = 'rgba(255,253,246,' + (.95 * bud).toFixed(2) + ')'; g.strokeStyle = '#4b2e2b'; g.lineWidth = 1.2; A.zaobljen(g, cx - 19, cy - 9, 38, 18, 9); g.fill(); g.stroke(); Crtez.ikona(g, 'grbavac', cx - 8.5, cy + .5, 5, s.zarN[k] ? 1 : .5, true, 1); g.globalAlpha = .55; Crtez.ikona(g, 'grbavac', cx + 8.5, cy + .5, 5, .5, true, 1); g.globalAlpha = 1; }
        // докле гладан грбавац осети корал
        if (prati && (O.s.b.length < 5 || (Math.abs(izm(s.x, q.x0, q.x1) - s.x) < 5 * T && Math.abs(izm(s.y, q.y0, q.y1) - s.y) < 5 * T))) { g.strokeStyle = 'rgba(255,240,190,.85)'; g.lineWidth = 1.8; g.lineCap = 'round'; g.setLineDash([.1, 6.5]); g.lineDashOffset = -t * 7; A.zaobljen(g, q.x0 - N.miris, q.y0 - N.miris, q.x1 - q.x0 + 2 * N.miris, q.y1 - q.y0 + 2 * N.miris, N.miris); g.stroke(); g.setLineDash([]); g.lineDashOffset = 0; }
      });
    },
    kuca: function (g, N, s, H, t) {
      var x = H.x, y = H.y, mx = x - 4 + Math.sin(t * .9) * 4, my = y - 42 + Math.sin(t * 1.5) * 2.4; vrt(g, N, x, y, t);
      Crtez.zivotinja(g, 'grbavac', mx, my, 5, 1, { smer: s.x < mx ? -1 : 1, vel: 1.35, rep: t * 4, srecna: true }); return { x: mx, y: my - 21, sx: x, sy: y - 20, sr: 70 };
    },
    ziv: function (O, B, b, k) {
      var g = O.g, s = O.s, N = O.N, t = O.t, C = O.C; if (!C.jeo) C.jeo = {}; if (b.st === 6 || b.st === 7) C.jeo[k] = 1; if (!O.vidiR(b.x, b.y, 20)) return true;
      var y = b.y, o = { smer: b.st === 0 ? (s.x < b.x ? -1 : 1) : b.sm, vel: 1, rep: t * 5 + k, srecna: true };
      if (b.st === 0) { o.spava = true; o.rep = t * .8 + k; y += Math.sin(t * 1.2 + k) * .8; }
      else if (b.st === 6) { var q = N.zarasli[b.jede], sam = q && q.debeo && s.zarN[b.jede] < 2 && b.sit > 0; if (sam) { o.smer = s.x < b.x ? -1 : 1; o.zub = .2; y += Math.sin(t * 3) * 1.4; } else if (b.sit > 0) { o.zub = 1 + Math.sin(t * 22) * 1; o.rep = t * 16; } else o.rep = t * 14; }
      else if (b.st === 7) { o.sit = 1; o.spava = true; o.rep = t * .8; y += Math.sin(t * 1.2 + k) * 1.2; }
      else { o.rep = t * 10 + k; y += Math.sin(t * 5 + k * 2) * 1.2; }
      Crtez.zivotinja(g, 'grbavac', b.x + (b.st === 0 && b.bud > 0 ? Math.sin(t * 40) * .7 : 0), y, 5, 1, o); O.svetla.push([b.x, b.y, b.st === 0 ? 34 : 54, .7, null, 0]); return true;
    },
    iznad: function (O) {
      var g = O.g, s = O.s, N = O.N, t = O.t, C = O.C;
      s.b.forEach(function (b, k) {
        if (!O.vidiR(b.x, b.y, 20)) return;
        if (b.st === 7) { luk(g, b.x, b.y, 24, b.sit / N.sitT, 'rgba(190,214,255,.95)', 2.4); A.slovoZ(g, b.x + 6, b.y - 8, t, k, .9); }
        else if ((b.st === 0 && C.jeo && C.jeo[k]) || (b.st === 6 && b.sit > 0 && N.zarasli[b.jede].debeo && s.zarN[b.jede] < 2)) { // гладан: мехурић са гранчицом; сам код дебелог пролаза: знак друге рибе
          var yy = b.y - 27 + Math.sin(t * 2 + k); g.fillStyle = '#fffdf6'; g.strokeStyle = '#4b2e2b'; g.lineWidth = 1.1; krug2(g, b.x - 3, yy + 12, 1.7); g.fill(); g.stroke(); krug2(g, b.x, yy, 9.6); g.fill(); g.stroke(); if (b.st === 0) ruza(g, b.x, yy + .5); else Crtez.ikona(g, 'grbavac', b.x, yy + .4, 5, 1, true, 1.05);
        }
      });
    },
    putokaz: function (O, znak) { // са гладним грбавцем: до најближег корала који затвара пут, а кад је пут до пашњака слободан, важи општи путоказ
      var N = O.N, s = O.s, C = O.C, i, w = N.w, h = N.h; if (!s.b.some(function (b) { return b.st === 1; })) return false;
      if (C.cilj17 === undefined || s.t - C.cilj17T > 24 || s.t < C.cilj17T) {
        C.cilj17T = s.t; C.cilj17 = -1; var kor = {}, vid = new Uint8Array(w * h), q = [Math.floor(s.y / T) * w + Math.floor(s.x / T)], nadj = -1, D = N.domovi[0], dc = Math.floor((D.y - 12) / T) * w + Math.floor(D.x / T), dom = false; vid[q[0]] = 1;
        N.zarasli.forEach(function (Z, k) { if (s.zar[k] > 0) for (var r = Z.r0; r <= Z.r1; r++) for (var c = Z.c0; c <= Z.c1; c++) kor[r * w + c] = k + 1; });
        for (i = 0; i < q.length && !dom; i++) { var v = q[i]; if (v === dc) dom = true; [1, -1, w, -w].forEach(function (d) { var u = v + d; if (u < 0 || u >= w * h || vid[u] || S.cvrsto(N, u % w, Math.floor(u / w))) return; if (kor[u]) { if (nadj < 0 && !N.zarasli[kor[u] - 1].zalogaj) nadj = kor[u] - 1; return; } vid[u] = 1; q.push(u); }); }
        C.cilj17 = dom ? -1 : nadj;
      }
      if (C.cilj17 < 0) return false; var Z = N.zarasli[C.cilj17]; znak(O.g, O.kam, O.ef, s, (Z.x0 + Z.x1) / 2, (Z.y0 + Z.y1) / 2, function () { ruza(O.g, 0, .5); }); return true;
    }
  };

  // ---------- 18. мутна вода ----------
  var mutno = null, mm = null;
  function bistri(m, x, y, rx, ry, jac) { // мека рупа: на самој ивици бистрог мутно је упола
    if (rx < 2 || ry < 2) return; var p = Math.max(0, 1 - 1.1 * T / Math.min(rx, ry)), z = 1 + .55 * T / Math.min(rx, ry); m.save(); m.translate(x, y); m.scale(rx * z, ry * z);
    var gr = m.createRadialGradient(0, 0, 0, 0, 0, 1); gr.addColorStop(0, 'rgba(0,0,0,' + jac + ')'); gr.addColorStop(p / z, 'rgba(0,0,0,' + jac + ')'); gr.addColorStop(1, 'rgba(0,0,0,0)'); m.fillStyle = gr; m.beginPath(); m.arc(0, 0, 1, 0, 7); m.fill(); m.restore();
  }
  function ostriga(g, x, y, k, otv, f) { // једна острига: неравна шкољка, горња љуска се диже
    g.save(); g.translate(x, y); g.scale(k * (f % 2 ? -1 : 1), k); g.lineJoin = 'round'; g.strokeStyle = '#4a4652'; g.lineWidth = 1;
    g.fillStyle = '#8d8794'; g.beginPath(); g.moveTo(-9, 0); g.quadraticCurveTo(-10, 5.6, -2, 6); g.quadraticCurveTo(8, 6.4, 9.4, 0); g.closePath(); g.fill(); g.stroke();
    if (otv > .05) { g.fillStyle = '#f6f0ea'; elipsa(g, 0, 0, 8.6, 3.2 * otv, 0); g.fill(); g.fillStyle = '#cbb6c8'; elipsa(g, -1, .6, 4.6, 1.7 * otv, 0); g.fill(); }
    g.translate(-9, 0); g.rotate(-otv * .62); g.fillStyle = '#a9a3ac'; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(-.6, -5, 5, -6.4); g.lineTo(8, -5.6); g.lineTo(11, -7); g.quadraticCurveTo(18.6, -5, 18.4, 0); g.closePath(); g.fill(); g.stroke();
    g.strokeStyle = 'rgba(74,70,82,.55)'; g.lineWidth = .8; g.beginPath(); g.moveTo(3, -1.4); g.quadraticCurveTo(9, -5, 16, -1.6); g.moveTo(5, -.6); g.quadraticCurveTo(9.4, -2.6, 14, -.6); g.stroke(); g.restore();
  }
  function leja(O, L, k) {
    var s = O.s, sir = L.x1 - L.x0, n = Math.max(3, Math.round(sir / 15)), otv = s.ost[k] ? .7 + .3 * s.ostG[k] : s.ostM[k] / O.N.skT * .35, i;
    for (i = 0; i < n; i++) ostriga(O.g, L.x0 + sir * (i + .5) / n + (slucaj(i + k * 7) - .5) * 4, L.y - 5 - (i % 2) * 5, .82 + slucaj(i * 3 + k) * .22, Math.max(0, otv + (s.ost[k] ? Math.sin(O.t * 2 + i) * .06 : 0)), i);
  }
  Crtez.mod.mutno = {
    spava: true, bezOciju: true,
    pozadi: function (O) { O.N.ostrige.forEach(function (L, k) { if (O.vidiR(L.mx, L.my, 90)) leja(O, L, k); }); },
    ziv: function (O, B, b, k) {
      if (!O.vidi(b.x, b.y)) return true; var t = O.t, cisto = b.vd === 1 || b.st === 5, budna = b.st === 5;
      Crtez.zivotinja(O.g, 'mladj', b.x + (budna ? Math.sin(t * 1.3 + k * 2) * 7 : b.bud > 0 ? Math.sin(t * 40) * .7 : 0), b.y + Math.sin(t * (budna ? 3.1 : 1) + k) * (budna ? 3 : .7), B.b, cisto ? 1 : 0, { smer: budna ? (Math.cos(t * 1.3 + k * 2) > 0 ? 1 : -1) : O.s.x < b.x ? -1 : 1, vel: 1.12, rep: budna ? t * 11 + k : t * .8, spava: !budna, srecna: budna }); return true;
    },
    iznad: function (O) {
      var g = O.g, N = O.N, s = O.s, kam = O.kam, t = O.t, q = Math.min(1, kam.k || 1) * .5, w = Math.max(2, Math.ceil(kam.w * q)), h = Math.max(2, Math.ceil(kam.h * q)), i, M = S.MOD.mutno, e = {};
      if (!mutno) { mutno = document.createElement('canvas'); mm = mutno.getContext('2d'); } if (mutno.width !== w || mutno.height !== h) { mutno.width = w; mutno.height = h; }
      mm.setTransform(1, 0, 0, 1, 0, 0); mm.globalCompositeOperation = 'source-over'; mm.clearRect(0, 0, w, h); mm.setTransform(q, 0, 0, q, -kam.x * q, -kam.y * q);
      var gr = mm.createLinearGradient(0, N.povrsina, 0, N.H); gr.addColorStop(0, 'rgba(158,160,98,.9)'); gr.addColorStop(.35, 'rgba(118,122,74,.94)'); gr.addColorStop(1, 'rgba(78,84,56,.96)'); mm.fillStyle = gr; mm.fillRect(kam.x - 4, N.povrsina, kam.w + 8, kam.h + 8 + Math.max(0, kam.y - N.povrsina));
      mm.globalCompositeOperation = 'destination-out'; var B0 = N.bistro0; bistri(mm, B0.x, B0.y, B0.rx, B0.ry, 1);
      N.ostrige.forEach(function (L, k) { var G = s.ostG[k]; if (G <= .02) return; M.krug(N, s, k, e); bistri(mm, e.x, e.y, e.rx, e.ry, 1); bistri(mm, L.mx, L.my, (L.x1 - L.x0) / 2 + 2 * T * G, 2 * T * G, 1); });
      var rv = N.vidik * 1.12, vg = mm.createRadialGradient(s.x, s.y - 3, 0, s.x, s.y - 3, rv); vg.addColorStop(0, 'rgba(0,0,0,.94)'); vg.addColorStop(.6, 'rgba(0,0,0,.86)'); vg.addColorStop(1, 'rgba(0,0,0,0)'); mm.fillStyle = vg; mm.beginPath(); mm.arc(s.x, s.y - 3, rv, 0, 7); mm.fill();
      g.drawImage(mutno, kam.x, kam.y, w / q, h / q);
      // честице муља: у бистром их нема; низ струју плове
      for (i = 0; i < 70; i++) { var vx = N.struje.length ? 16 : 4, px = kam.x + ((slucaj(i) * 900 + t * (vx + slucaj(i + 9) * 8) - kam.x) % kam.w + kam.w) % kam.w, py = kam.y + ((slucaj(i + 50) * 900 + Math.sin(t * .6 + i) * 6 - kam.y) % kam.h + kam.h) % kam.h; if (py < N.povrsina + 6 || S.cvrstoXY(N, px, py) || M.bistro(N, s, px, py)) continue; g.fillStyle = i % 2 ? 'rgba(72,70,40,.6)' : 'rgba(210,206,150,.5)'; krug2(g, px, py, .8 + slucaj(i + 3) * 1.1); g.fill(); }
      // силуета јежа се види мало даље од осталог
      N.jezevi.forEach(function (J) { var d = Math.sqrt((J.x - s.x) * (J.x - s.x) + (J.y - s.y) * (J.y - s.y)) - J.r, a = izm((N.vidik + 1.1 * T - d) / (.8 * T), 0, 1); if (a <= 0 || !O.vidi(J.x, J.y) || M.bistro(N, s, J.x, J.y)) return; g.globalAlpha = a * .75; g.strokeStyle = '#1c1630'; g.lineWidth = 1.6; for (var z = 0; z < 16; z++) { var u = z / 8 * PI; crta(g, J.x + Math.cos(u) * J.r * .6, J.y + Math.sin(u) * J.r * .6, J.x + Math.cos(u) * (J.r + 4.6), J.y + Math.sin(u) * (J.r + 4.6)); } g.fillStyle = '#1c1630'; krug2(g, J.x, J.y, J.r * .84); g.fill(); g.globalAlpha = 1; });
      // затворена леја се и у мутном одаје мехурићима; док Плавка мирује, пуни се круг
      N.ostrige.forEach(function (L, k) {
        if (!O.vidiR(L.mx, L.my, 60)) return; if (s.ost[k]) { for (i = 0; i < 5; i++) { var f = (t * .5 + i / 5) % 1; g.strokeStyle = 'rgba(255,255,255,' + (.8 * (1 - f)).toFixed(2) + ')'; g.lineWidth = .9; krug2(g, L.x0 + (L.x1 - L.x0) * slucaj(i + k) + Math.sin(t * 2 + i) * 2, L.y - 14 - f * 34, 1.4 + f * 1.8); g.stroke(); } return; }
        if (s.ostZ[k] > 0) return; for (i = 0; i < 3; i++) { var f2 = (t * .32 + i / 3 + k * .17) % 1; g.strokeStyle = 'rgba(255,255,255,' + (.95 * Math.sin(f2 * PI)).toFixed(2) + ')'; g.lineWidth = 1.1; krug2(g, L.mx + (i - 1) * 9, L.y - 16 - f2 * 26, 2 + i * .5); g.stroke(); }
        if (s.ostM[k] > 0) luk(g, L.mx, L.my - 12, 15, s.ostM[k] / N.skT, 'rgba(255,244,190,.98)', 2.8);
      });
      N.bebe.forEach(function (B, k) { var b = s.b[k]; if (b.st === 0 && b.vd === 1 && O.vidi(b.x, b.y)) { A.slovoZ(g, b.x, b.y, t, k, .95); if (b.bud > 0) luk(g, b.x, b.y, 15, b.bud / N.budiT, 'rgba(255,220,120,.95)', 2.2); } });
      N.zvezde.forEach(function (z, k) { if (s.zvezde >> k & 1 || z.sk >= 0 || !O.vidi(z.x, z.y)) return; var p = Math.sin(t * 2.2 + k); if (p > 0) { g.fillStyle = 'rgba(255,236,150,' + (.75 * p).toFixed(2) + ')'; Crtez.zvezda(g, z.x, z.y, 4.4 * p, t); g.fill(); } });
    },
    putokaz: function (O, znak) { // прво рибица која је у бистром, па најближа затворена леја
      var N = O.N, s = O.s, naj = -1, nd = 1e12, d, vr = 0, g = O.g; if (s.svi) return false;
      s.b.forEach(function (b, k) { if (b.st !== 0 || b.vd !== 1) return; d = (b.x - s.x) * (b.x - s.x) + (b.y - s.y) * (b.y - s.y); if (d < nd) { nd = d; naj = k; } });
      if (naj < 0) { vr = 1; N.ostrige.forEach(function (L, k) { if (s.ost[k]) return; d = (L.mx - s.x) * (L.mx - s.x) + (L.my - s.y) * (L.my - s.y) + (s.ostZ[k] > 0 ? 1e6 : 0); if (d < nd) { nd = d; naj = k; } }); }
      if (naj < 0) return true; if (vr) znak(g, O.kam, O.ef, s, N.ostrige[naj].mx, N.ostrige[naj].my, function () { ostriga(g, 0, .5, .68, .5, 0); }); else znak(g, O.kam, O.ef, s, s.b[naj].x, s.b[naj].y, function () { Crtez.ikona(g, 'mladj', .6, .3, N.bebe[naj].b, 1, false, 1.2); }); return true;
    }
  };

  // ---------- 19. плима ----------
  function talas(x, t) { return Math.sin(x * .09 + t * 1.6) * 1.3 + Math.sin(x * .041 - t) * .9; }
  Crtez.mod.plima = {
    delovi: function (N, s) { // делови обале са својом висином воде: море, па локва по локва; праг припада ономе што га покрива
      var L = [], M = S.MOD.plima, x = 0, k; for (k = 0; k <= N.pragovi.length; k++) { var q = N.pragovi[k], xk = q ? q.x0 : N.W, y = M.povrsina(N, s, x + 30); L.push([x, xk, y]); if (q) { var pokr = s.morje < q.y - 1; L.push([q.x0, q.x1, pokr ? s.morje : q.y, pokr ? 0 : 1]); x = q.x1; } } return L;
    },
    pozadina: function (O) { // небо изнад воде, иза стена
      var g = O.g, N = O.N, s = O.s, kam = O.kam, yp = N.povrsina, D = Crtez.mod.plima.delovi(N, s);
      D.forEach(function (d) { var y = d[2] + (d[3] ? 6 : 0); if (y <= yp || d[1] < kam.x - 6 || d[0] > kam.x + kam.w + 6 || y < kam.y - 4) return; var gr = g.createLinearGradient(0, yp - 60, 0, yp + 10 * T); gr.addColorStop(0, '#b6e0fc'); gr.addColorStop(.2, '#e6f7ff'); gr.addColorStop(1, '#fff6e2'); g.fillStyle = gr; g.fillRect(d[0] - 1, yp - 2, d[1] - d[0] + 2, y - yp + 2); });
    },
    pozadi: function (O) { // мокра стена, млаз преко прага, струја преко прага
      var g = O.g, N = O.N, s = O.s, t = O.t, M = S.MOD.plima, br = M.brzina(N, s.t);
      N.pragovi.forEach(function (q, k) {
        if (q.x1 < O.kam.x - 30 || q.x0 > O.kam.x + O.kam.w + 30) return; var levo = k ? Math.min(s.morje < N.pragovi[k - 1].y ? s.morje : N.pragovi[k - 1].y, 1e9) : s.morje, x, i;
        if (levo > q.y) { g.fillStyle = 'rgba(30,24,60,.22)'; g.fillRect(q.x0 + 1, q.y + 1, q.x1 - q.x0 - 2, 7); g.fillRect(q.x0 + 1, q.y + 8, 9, Math.min(levo, N.H) - q.y - 8); g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 1.4; g.lineCap = 'round'; crta(g, q.x0 + 8, q.y + 2.4, q.x0 + 22, q.y + 2.4);
          var svez = izm(1 - (levo - q.y - 4) / (5 * T), .25, 1); if (br < .15) { g.strokeStyle = 'rgba(214,242,255,' + (.85 * svez).toFixed(2) + ')'; g.lineWidth = 3.4 * svez + 1; g.beginPath(); g.moveTo(q.x1, q.y + 1.4); g.lineTo(q.x0 + 3, q.y + 1.8); g.quadraticCurveTo(q.x0 - 4, q.y + 3, q.x0 - 5, q.y + 14); g.lineTo(q.x0 - 5, levo); g.stroke(); g.fillStyle = 'rgba(255,255,255,.9)'; for (i = 0; i < 6; i++) { var f = (t * 1.6 + i / 6) % 1; krug2(g, q.x0 - 5 + (slucaj(i) - .5) * 5, q.y + 6 + f * Math.max(4, levo - q.y - 6), 1.1); g.fill(); } krug2(g, q.x0 - 5, levo, 3 + Math.sin(t * 9)); g.fill(); } }
        else if (s.otv[k] && N.preliv && Math.abs(br) > .12) { var sm = br > 0 ? 1 : -1, vis = q.y - s.morje; g.strokeStyle = '#fff'; g.lineWidth = 1.7; g.lineCap = 'round'; for (i = 0; i < 9; i++) { var f3 = (t * (.6 + N.preliv / 70 * Math.abs(br)) + slucaj(i + k * 5)) % 1, xx = sm > 0 ? q.x0 - 16 + f3 * (q.x1 - q.x0 + 32) : q.x1 + 16 - f3 * (q.x1 - q.x0 + 32), yy = q.y - 5 - slucaj(i * 3) * Math.max(4, vis - 14); g.globalAlpha = Math.sin(f3 * PI) * (.35 + .5 * Math.abs(br)); crta(g, xx, yy, xx + sm * 11, yy); } g.globalAlpha = 1; }
      });
    },
    kuca: function (g, N, s, H, t) {
      var x = H.x, y = H.y, mx = x - 4 + Math.sin(t * .9) * 5, my = y - 34 + Math.sin(t * 1.5) * 2; vrt(g, N, x, y, t); Crtez.zivotinja(g, 'glavoc', mx, my, 5, 1, { smer: s.x < mx ? -1 : 1, vel: 1.75, rep: t * 5, srecna: true }); return { x: mx, y: my - 15, sx: x, sy: y - 20, sr: 60 };
    },
    povrsina: function (O) {
      var g = O.g, N = O.N, s = O.s, kam = O.kam, t = O.t; g.lineCap = 'round';
      Crtez.mod.plima.delovi(N, s).forEach(function (d) {
        if (d[3] || d[1] < kam.x - 6 || d[0] > kam.x + kam.w + 6 || d[2] < kam.y - 30 || d[2] > kam.y + kam.h + 30) return; var x0 = Math.max(d[0], kam.x - 6), x1 = Math.min(d[1], kam.x + kam.w + 6), y = d[2], x;
        g.save(); g.beginPath(); g.rect(x0, y - 8, x1 - x0, 40); g.clip(); var gr = g.createLinearGradient(0, y, 0, y + 22); gr.addColorStop(0, 'rgba(255,255,255,.5)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; for (var c = Math.floor(x0 / T); c <= Math.floor(x1 / T); c++) if (!S.cvrsto(N, c, Math.floor((y + 3) / T))) g.fillRect(c * T, y, T, 22);
        g.strokeStyle = 'rgba(255,255,255,.96)'; g.lineWidth = 1.9; g.beginPath(); var crtam = false; for (x = Math.floor(x0 / 6) * 6 - 6; x <= x1 + 6; x += 6) { if (S.cvrstoXY(N, x, y + 3) && S.cvrstoXY(N, x, y - 3)) { crtam = false; continue; } if (crtam) g.lineTo(x, y + talas(x, t)); else g.moveTo(x, y + talas(x, t)); crtam = true; } g.stroke(); g.restore();
      }); return true;
    },
    iznad: function (O) { // водомер уз десну ивицу: море, три прага и куда вода иде
      var g = O.g, N = O.N, s = O.s, kam = O.kam, t = O.t, P = N.plima, vis = 84, x = kam.x + kam.w - 17, y0 = kam.y + (O.ef.vrh || 30) + 12, br = S.MOD.plima.brzina(N, s.t), i; if (s.kraj) return;
      var Y = function (y) { return y0 + 6 + (y - (P.sred - P.amp)) / (2 * P.amp) * (vis - 12); }; g.lineJoin = 'round';
      g.fillStyle = 'rgba(255,253,246,.93)'; g.strokeStyle = '#4b2e2b'; g.lineWidth = 1.3; A.zaobljen(g, x - 9, y0, 18, vis, 8); g.fill(); g.stroke(); g.save(); A.zaobljen(g, x - 7.4, y0 + 1.6, 14.8, vis - 3.2, 6.6); g.clip(); g.fillStyle = '#4fb6dc'; g.fillRect(x - 9, Y(s.morje), 18, vis); g.fillStyle = 'rgba(255,255,255,.8)'; g.fillRect(x - 9, Y(s.morje) - .6, 18, 1.4); g.restore();
      N.pragovi.forEach(function (q, k) { g.strokeStyle = s.otv[k] ? '#2f8a4e' : '#4b2e2b'; g.lineWidth = 2.2; g.lineCap = 'round'; crta(g, x - 9, Y(q.y), x - 1.5, Y(q.y)); });
      var gore = br > 0, ay = Y(s.morje) + (gore ? -1 : 1) * Math.sin(t * 4) * 1.2; ay = izm(ay, y0 + 11, y0 + vis - 11); g.fillStyle = '#ffd23e'; g.strokeStyle = '#4b2e2b'; g.lineWidth = 1; g.beginPath(); i = gore ? -1 : 1; g.moveTo(x + 3, ay + 6 * i); g.lineTo(x + 7.4, ay - 1 * i); g.lineTo(x + 4.6, ay - 1 * i); g.lineTo(x + 4.6, ay - 6 * i); g.lineTo(x + 1.4, ay - 6 * i); g.lineTo(x + 1.4, ay - 1 * i); g.lineTo(x - 1.4, ay - 1 * i); g.closePath(); g.fill(); g.stroke();
    }
  };

  // ---------- 20. огледала ----------
  function kapica(g, x, y, ugao, k, sjaj, t) { // двокрилна капица виђена са ивице: сјајна љуштура, ребра и низ плавих очију
    var i; g.save(); g.translate(x, y); g.rotate(ugao); g.scale(k, k); g.lineJoin = 'round'; g.strokeStyle = '#7a3f56'; g.lineWidth = 1.2;
    [-1, 1].forEach(function (q) { g.fillStyle = q < 0 ? '#ffb9a4' : '#f79a94'; g.beginPath(); g.moveTo(-15, 0); for (i = 0; i < 6; i++) { var a0 = -15 + i * 5, a1 = a0 + 5, v = function (u) { return q * 6.6 * Math.sqrt(Math.max(0, 1 - u * u / 225)); }; g.quadraticCurveTo((a0 + a1) / 2, v((a0 + a1) / 2) * 1.32, a1, v(a1)); } g.closePath(); g.fill(); g.stroke(); });
    g.strokeStyle = 'rgba(160,70,90,.45)'; g.lineWidth = .8; for (i = -2; i <= 2; i++) { crta(g, i * 5, 1.6, i * 5.2, 5); crta(g, i * 5, -1.6, i * 5.2, -5); }
    g.fillStyle = sjaj > .1 ? '#ffffff' : '#e9f2fb'; g.strokeStyle = '#8aa0b8'; g.lineWidth = .8; A.zaobljen(g, -15, -1.7, 30, 3.4, 1.7); g.fill(); g.stroke();
    if (sjaj > .1) { g.fillStyle = 'rgba(255,244,180,' + (.5 * sjaj).toFixed(2) + ')'; krug2(g, 0, 0, 11 + Math.sin(t * 5)); g.fill(); }
    g.fillStyle = '#2f6fd0'; for (i = -2; i <= 2; i++) { krug2(g, i * 5.6, -2.9, 1.15); g.fill(); krug2(g, i * 5.6, 2.9, 1.15); g.fill(); } g.fillStyle = '#fff'; for (i = -2; i <= 2; i++) { krug2(g, i * 5.6 - .3, -3.2, .4); g.fill(); krug2(g, i * 5.6 - .3, 2.6, .4); g.fill(); }
    g.restore();
  }
  var SX = { D: 0, U: 0, L: -1, R: 1 }, SY = { D: 1, U: -1, L: 0, R: 0 };
  function tacke(P) { // преломне тачке зрака, од пукотине до мрље на стени
    if (P.tac) return P.tac; var L = [], i, a = P[0], z = P[P.length - 1]; if (!a) return (P.tac = []); L.push([(a[0] + .5) * T - SX[a[2]] * 12, (a[1] + .5) * T - SY[a[2]] * 15]);
    for (i = 0; i < P.length; i++) if (P[i][2] !== P[i][3]) L.push([(P[i][0] + .5) * T, (P[i][1] + .5) * T]); L.push([(z[0] + .5) * T + SX[z[3]] * 13, (z[1] + .5) * T + SY[z[3]] * 13]); P.kraj = z[3]; return (P.tac = L);
  }
  Crtez.mod.ogledala = {
    spava: true, bezPrstena: true,
    zvezda: function (O, z) { return !z.zrak || S.MOD.ogledala.obasjano(O.N, O.s, z.x, z.y); },
    pozadi: function (O) {
      var g = O.g, N = O.N, s = O.s, t = O.t, C = O.C, Z = S.MOD.ogledala.zraci(N, s); if (!C.oglU) C.oglU = s.ogl.map(function (v) { return v ? PI / 4 : -PI / 4; });
      N.ogl.forEach(function (o, k) {
        var cilj = s.ogl[k] ? PI / 4 : -PI / 4, u = C.oglU[k]; C.oglU[k] = u + (cilj - u) * .3; if (!O.vidiR(o.x, o.y, 80)) return; var c = o.c, r = o.r, dx = 0, dy = 1, n = 1, i;
        if (!S.cvrsto(N, c, r + 1)) { if (S.cvrsto(N, c, r - 1)) dy = -1; else if (S.cvrsto(N, c - 1, r)) { dx = -1; dy = 0; } else if (S.cvrsto(N, c + 1, r)) { dx = 1; dy = 0; } else while (n < 6 && !S.cvrsto(N, c, r + n)) n++; }
        var ex = o.x + dx * (n * T - 10), ey = o.y + dy * (n * T - 10); g.lineCap = 'round'; [['#5a3556', n > 1 ? 9 : 11], ['#b06a8c', n > 1 ? 6 : 8]].forEach(function (q) { g.strokeStyle = q[0]; g.lineWidth = q[1]; g.beginPath(); g.moveTo(ex, ey); g.quadraticCurveTo(o.x + dx * n * 8 + (n > 1 ? 7 : 0), o.y + dy * n * 10, o.x, o.y); if (n > 1) { g.moveTo(o.x + 4, o.y + n * 12); g.lineTo(o.x + 17, o.y + n * 12 - 13); g.moveTo(o.x + 3, o.y + n * 15); g.lineTo(o.x - 12, o.y + n * 15 - 9); } g.stroke(); });
        var sv = Z.some(function (P) { return P.some(function (p) { return p[0] === c && p[1] === r; }); }); kapica(g, o.x, o.y, C.oglU[k], 1, sv ? 1 : 0, t); O.svetla.push([o.x, o.y, sv ? 56 : 30, sv ? .95 : .72, null, 0]);
      });
      Z.forEach(function (P) { for (var i = 0; i < P.length; i += 1) { var x = (P[i][0] + .5) * T, y = (P[i][1] + .5) * T; if (O.vidiR(x, y, 40)) O.svetla.push([x, y, 27, .5, null, 0]); } });
    },
    ziv: function (O, B, b, k) {
      if (!O.vidi(b.x, b.y)) return true; var t = O.t, bud = b.st === 5; Crtez.zivotinja(O.g, B.v, b.x + (bud ? Math.sin(t * 1.4 + k) * 3 : b.bud > 0 ? Math.sin(t * 40) * .8 : 0), b.y + Math.sin(t * (bud ? 4 : 1) + k) * (bud ? 2.2 : .6), B.b, bud ? 1 : b.vd ? .6 : 0, { smer: bud && Math.cos(t * 1.4 + k) < 0 ? -1 : 1, vel: 1.15, rep: bud ? t * 11 + k : t * .8 + k, spava: !bud, srecna: bud, sija: bud ? 1 : 0 });
      O.svetla.push([b.x, b.y, bud ? 58 : 24, bud ? .85 : .6, null, 0]); return true;
    },
    iznad: function (O) {
      var g = O.g, N = O.N, s = O.s, t = O.t, i; g.lineJoin = 'round'; g.lineCap = 'butt';
      S.MOD.ogledala.zraci(N, s).forEach(function (P, zi) {
        var L = tacke(P), n = L.length; if (n < 2) return; [[23, .08], [18.5, .1], [14, .12], [9.5, .16], [5, .28]].forEach(function (q) { g.strokeStyle = 'rgba(255,244,186,' + q[1] + ')'; g.lineWidth = q[0]; g.beginPath(); g.moveTo(L[0][0], L[0][1]); for (i = 1; i < n; i++) g.lineTo(L[i][0], L[i][1]); g.stroke(); });
        g.fillStyle = 'rgba(255,252,224,.95)'; elipsa(g, L[0][0], L[0][1], 13, 3); g.fill(); var z = L[n - 1], vod = P.kraj === 'L' || P.kraj === 'R', p = 1 + Math.sin(t * 4 + zi) * .08; g.fillStyle = 'rgba(255,246,190,.5)'; elipsa(g, z[0], z[1], (vod ? 7 : 17) * p, (vod ? 17 : 7) * p); g.fill(); g.fillStyle = 'rgba(255,255,236,.95)'; elipsa(g, z[0], z[1], (vod ? 3 : 10) * p, (vod ? 10 : 3) * p); g.fill();
        g.fillStyle = 'rgba(255,253,228,.95)'; for (i = 1; i < n; i++) { var a = L[i - 1], b = L[i], d = Math.abs(b[0] - a[0]) + Math.abs(b[1] - a[1]), m = Math.round(d / 26); for (var j = 0; j < m; j++) { var f = (t * 26 / d + j / m + slucaj(j + i * 7)) % 1, pp = Math.sin(t * 3 + j * 1.9 + i); if (pp < 0) continue; var o = (slucaj(j * 3 + i) - .5) * 16, ux = (b[0] - a[0]) / d, uy = (b[1] - a[1]) / d; Crtez.zvezda(g, a[0] + ux * d * f - uy * o, a[1] + uy * d * f + ux * o, 1.8 * pp, 0); g.fill(); } }
      });
      N.ogl.forEach(function (o, k) { if (O.vidi(o.x, o.y) && s.oglM[k] > 0) luk(g, o.x, o.y, 20, s.oglM[k] / N.skT, 'rgba(255,244,190,.98)', 2.8); });
      N.bebe.forEach(function (B, k) { var b = s.b[k]; if (b.st === 0 && b.bud > 0 && O.vidi(b.x, b.y)) luk(g, b.x, b.y, 15, b.bud / N.budiT, 'rgba(255,220,120,.95)', 2.2); });
    }
  };

  // ---------- албум ----------
  function more(g, x, y, c0, c1) { var gr = g.createLinearGradient(0, y - 36, 0, y + 34); gr.addColorStop(0, c0); gr.addColorStop(1, c1); g.fillStyle = gr; A.zaobljen(g, x - 42, y - 36, 84, 70, 12); g.fill(); }
  var P2 = Crtez.prijatelji2;
  P2.grbavac = function (g, x, y, t) {
    more(g, x, y, '#6cc6de', '#2f7fb4'); g.save(); A.zaobljen(g, x - 42, y - 36, 84, 70, 12); g.clip(); g.fillStyle = '#f6e6bc'; g.beginPath(); g.moveTo(x - 44, y + 36); g.quadraticCurveTo(x, y + 16, x + 44, y + 36); g.closePath(); g.fill();
    [[30, 10, 9], [38, 0, 8], [36, 16, 9], [27, 21, 7]].forEach(function (q, i) { g.fillStyle = rgb(tamnija(i % 2 ? NAR : RUZ, .55)); krug2(g, x + q[0], y + q[1], q[2] + 1.2); g.fill(); g.fillStyle = rgb(i % 2 ? NAR : RUZ); krug2(g, x + q[0], y + q[1], q[2]); g.fill(); }); g.restore();
    Crtez.zivotinja(g, 'grbavac', x - 8, y - 3, 5, 1, { smer: 1, vel: 1.62, rep: t * 4, zub: .5 + Math.sin(t * 8) * .5, srecna: true }); g.fillStyle = '#fff3d2'; [[22, 26, 1.2], [18, 30, 1], [25, 31, 1.3], [14, 25, .9]].forEach(function (q) { krug2(g, x + q[0], y + q[1], q[2]); g.fill(); });
  };
  P2.ostriga = function (g, x, y, t) {
    more(g, x, y, '#a3a468', '#6c7048'); g.save(); A.zaobljen(g, x - 42, y - 36, 84, 70, 12); g.clip(); var gr = g.createRadialGradient(x, y + 12, 16, x, y + 12, 50); gr.addColorStop(0, 'rgba(110,206,226,1)'); gr.addColorStop(.6, 'rgba(110,206,226,.9)'); gr.addColorStop(1, 'rgba(110,206,226,0)'); g.fillStyle = gr; g.fillRect(x - 42, y - 36, 84, 72); g.restore();
    ostriga(g, x - 20, y + 20, 1.15, .4, 1); ostriga(g, x + 20, y + 21, 1.2, .5, 0); ostriga(g, x, y + 10, 2.1, .85, 0); g.strokeStyle = 'rgba(255,255,255,.95)'; g.lineWidth = 1.1; [[-6, -12, 2.4], [6, -20, 3], [-1, -28, 2], [16, -10, 1.8]].forEach(function (q) { krug2(g, x + q[0], y + q[1] + Math.sin(t * 2 + q[0]), q[2]); g.stroke(); });
  };
  P2.glavoc = function (g, x, y, t) {
    more(g, x, y, '#b6e0fc', '#e6f7ff'); g.save(); A.zaobljen(g, x - 42, y - 36, 84, 70, 12); g.clip(); g.fillStyle = '#5cc0d0'; g.fillRect(x - 30, y - 8, 60, 36); g.fillStyle = rgb(A.STENA[0]); g.strokeStyle = rgb(A.RUB[0]); g.lineWidth = 1.6; g.beginPath(); g.moveTo(x - 44, y - 14); g.quadraticCurveTo(x - 28, y - 16, x - 27, y + 6); g.quadraticCurveTo(x - 22, y + 24, x, y + 24); g.quadraticCurveTo(x + 22, y + 24, x + 27, y + 6); g.quadraticCurveTo(x + 28, y - 16, x + 44, y - 14); g.lineTo(x + 44, y + 36); g.lineTo(x - 44, y + 36); g.closePath(); g.fill(); g.stroke();
    g.strokeStyle = 'rgba(255,255,255,.95)'; g.lineWidth = 1.7; g.beginPath(); for (var i = 0; i <= 10; i++) { var wx = x - 29 + i * 5.8, wy = y - 8 + Math.sin(i * 1.3 + t) * 1.2; if (i) g.lineTo(wx, wy); else g.moveTo(wx, wy); } g.stroke(); g.restore(); Crtez.zivotinja(g, 'glavoc', x, y + 8, 5, 1, { smer: 1, vel: 1.9, rep: t * 4, srecna: true });
  };
  P2.kapica = function (g, x, y, t) {
    more(g, x, y, '#2a3a74', '#141c46'); g.strokeStyle = 'rgba(255,244,186,.4)'; g.lineWidth = 15; g.lineJoin = 'round'; g.beginPath(); g.moveTo(x + 2, y - 36); g.lineTo(x + 2, y + 4); g.lineTo(x + 42, y + 4); g.stroke(); g.strokeStyle = 'rgba(255,250,214,.55)'; g.lineWidth = 6; g.stroke(); kapica(g, x + 2, y + 4, PI / 4, 1.7, 1, t);
    Crtez.zivotinja(g, 'tresnjica', x - 26, y + 20, 0, 1, { smer: 1, vel: .9, rep: t * 4, srecna: true });
  };
})(window);

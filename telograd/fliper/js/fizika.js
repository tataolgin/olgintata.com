// Физика флипера: челична лопта на нагнутој табли.
// Ради без цртања (и у Node-у, за проверу ботом). Јединице: милиметар, секунда, маса лопте = 1.
//
// Шта се рачуна:
//  - лопта се котрља или клизи по табли (трење тла враћа клизање у котрљање, као код билијара),
//    има и окретање око усправне осе, које добија и губи на зидовима и гуми;
//  - зидови (дужи, лукови, стубићи) са својим материјалом: гума је жива, метал и дрво су мртвији;
//  - палице су тела која се окрећу око осовине: калем их гура, опруга враћа, а лопта их оптерећује;
//  - одбојници, праћке, мете, прекидачи, рупе, једносмерне капије, вртешка, клип и враћач;
//  - шине: цеви и жичане рампе по којима лопта иде у три димензије (уз, преко стола и назад).

export const R = 13.5;          // полупречник лопте (права лопта је 27 mm)
export const DT = 1 / 2000;     // корак физике
const G = 9810;                 // mm/s²
const I_LOPTE = 0.4 * R * R;    // момент инерције пуне кугле (маса 1)

// e: одскок при малој брзини, pad: колико одскок слаби са брзином (по m/s), mu: трење
export const MAT = {
  guma:     { e: 0.93, pad: 0.155, mu: 0.65 },
  palica:   { e: 0.86, pad: 0.24, mu: 0.80 },
  stubic:   { e: 0.85, pad: 0.10, mu: 0.45 },
  metal:    { e: 0.50, pad: 0.12, mu: 0.12 },
  zica:     { e: 0.40, pad: 0.15, mu: 0.10 },
  plastika: { e: 0.58, pad: 0.12, mu: 0.22 },
  drvo:     { e: 0.50, pad: 0.12, mu: 0.25 },
  meta:     { e: 0.55, pad: 0.20, mu: 0.30 },
  mrtvo:    { e: 0.15, pad: 0.00, mu: 0.30 },
};

const rad = (d) => d * Math.PI / 180;
const klamp = (v, a, b) => (v < a ? a : v > b ? b : v);

// Мали генератор случајних бројева са семеном: иста игра даје исти ток (важно за проверу).
function mulberry(seme) {
  let a = seme >>> 0;
  return function () {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ---------- Шина: крива кроз тачке у простору, са табелом по дужини ----------
function catmull(p0, p1, p2, p3, t) {
  // центрипетална Catmull-Rom крива (без петљи и прескока у оштрим кривинама)
  const d = (a, b) => Math.pow(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), 0.5) || 1e-6;
  const t0 = 0, t1 = t0 + d(p0, p1), t2 = t1 + d(p1, p2), t3 = t2 + d(p2, p3);
  const tt = t1 + (t2 - t1) * t;
  const L = (a, b, ta, tb) => [0, 1, 2].map((i) => a[i] + (b[i] - a[i]) * ((tt - ta) / (tb - ta)));
  const A1 = L(p0, p1, t0, t1), A2 = L(p1, p2, t1, t2), A3 = L(p2, p3, t2, t3);
  const B1 = L(A1, A2, t0, t2), B2 = L(A2, A3, t1, t3);
  return L(B1, B2, t1, t2);
}

export function napraviKrivu(tacke, korak = 2, isecak = null) {
  // Враћа тачке на сваких `korak` mm дужине: {n, ds, duzina, P:Float64Array(3n), T:Float64Array(3n)}.
  // isecak [i, j]: узима се само део криве између i-те и j-те задате тачке (за шине које се гранају,
  // да се обе гране наставе глатко из заједничког дела).
  const pts = tacke.map((p) => [p[0], p[1], p[2] ?? R]);
  const fino = [], pocetak = [];
  const n = pts.length;
  for (let i = 0; i < n - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(n - 1, i + 2)];
    const a = i === 0 ? [2 * p1[0] - p2[0], 2 * p1[1] - p2[1], 2 * p1[2] - p2[2]] : p0;
    const b = i === n - 2 ? [2 * p2[0] - p1[0], 2 * p2[1] - p1[1], 2 * p2[2] - p1[2]] : p3;
    const duz = Math.hypot(p2[0] - p1[0], p2[1] - p1[1], p2[2] - p1[2]);
    const m = Math.max(4, Math.ceil(duz / 0.5));
    pocetak.push(fino.length);
    for (let k = 0; k < m; k++) fino.push(catmull(a, p1, p2, b, k / m));
  }
  pocetak.push(fino.length);
  fino.push(pts[n - 1]);
  // прелазак на једнаке кораке по дужини
  const cum = [0];
  for (let i = 1; i < fino.length; i++) {
    cum.push(cum[i - 1] + Math.hypot(fino[i][0] - fino[i - 1][0], fino[i][1] - fino[i - 1][1], fino[i][2] - fino[i - 1][2]));
  }
  const s0 = isecak ? cum[pocetak[isecak[0]]] : 0;
  const s1 = isecak ? cum[pocetak[isecak[1]]] : cum[cum.length - 1];
  const duzina = s1 - s0;
  const N = Math.max(2, Math.round(duzina / korak) + 1);
  const ds = duzina / (N - 1);
  const P = new Float64Array(3 * N), T = new Float64Array(3 * N);
  const uTacki = (s, out, o) => {
    let lo = 0, hi = cum.length - 2;
    while (lo < hi) { const mid = (lo + hi + 1) >> 1; if (cum[mid] <= s) lo = mid; else hi = mid - 1; }
    const u = (s - cum[lo]) / ((cum[lo + 1] - cum[lo]) || 1e-9);
    for (let c = 0; c < 3; c++) out[o + c] = fino[lo][c] + (fino[lo + 1][c] - fino[lo][c]) * u;
  };
  const tmpA = [0, 0, 0], tmpB = [0, 0, 0];
  for (let i = 0; i < N; i++) {
    const s = s0 + i * ds;
    uTacki(s, P, 3 * i);
    // тангента из саме криве (и на крајевима исечка), па је прелаз на грану гладак
    uTacki(Math.max(0, s - 0.5), tmpA, 0); uTacki(Math.min(cum[cum.length - 1], s + 0.5), tmpB, 0);
    const tx = tmpB[0] - tmpA[0], ty = tmpB[1] - tmpA[1], tz = tmpB[2] - tmpA[2];
    const l = Math.hypot(tx, ty, tz) || 1;
    T[3 * i] = tx / l; T[3 * i + 1] = ty / l; T[3 * i + 2] = tz / l;
  }
  return { n: N, ds, duzina, P, T };
}

export function tackaKrive(k, s, out) {
  const f = klamp(s / k.ds, 0, k.n - 1);
  const i = Math.min(k.n - 2, Math.floor(f)), u = f - i;
  for (let c = 0; c < 3; c++) {
    out.p[c] = k.P[3 * i + c] + (k.P[3 * i + 3 + c] - k.P[3 * i + c]) * u;
    out.t[c] = k.T[3 * i + c] + (k.T[3 * i + 3 + c] - k.T[3 * i + c]) * u;
  }
  return out;
}

// ---------- Свет ----------
export class Svet {
  constructor(def, opcije = {}) {
    this.def = def;
    this.W = def.sirina; this.L = def.duzina;
    this.postaviNagib(opcije.nagib ?? def.nagib ?? 6.5);
    this.muTla = def.muTla ?? 0.07;          // трење клизања по лакираној табли
    this.otpor = def.otpor ?? 0.006;         // отпор котрљања (пута gn)
    this.rnd = mulberry(opcije.seme ?? 12345);
    this.vreme = 0;
    this.koraka = 0;
    this.lopte = [];
    this.sledeciId = 1;
    this.dogadjaji = [];
    this.skretnice = Object.assign({}, def.skretnice || {});
    this._tmp = { p: [0, 0, 0], t: [0, 0, 0] };

    // --- непокретни сударачи и мрежа ---
    this.zidovi = [];
    for (const z of def.zidovi || []) this._dodajZid(z);

    this.odbojnici = (def.odbojnici || []).map((o) => ({
      id: o.id, x: o.x, y: o.y, r: o.r ?? 24, udar: o.udar ?? 1500, prag: o.prag ?? 90, hlad: 0, puls: 0, aktivan: true,
    }));
    this.pracke = (def.pracke || []).map((p) => {
      const dx = p.b[0] - p.a[0], dy = p.b[1] - p.a[1], len = Math.hypot(dx, dy);
      return {
        id: p.id, ax: p.a[0], ay: p.a[1], bx: p.b[0], by: p.b[1], ux: dx / len, uy: dy / len, len,
        nx: -dy / len, ny: dx / len, udar: p.udar ?? 1500, prag: p.prag ?? 220, hlad: 0, puls: 0,
      };
    });
    this.mete = (def.mete || []).map((m) => {
      const dx = m.b[0] - m.a[0], dy = m.b[1] - m.a[1], len = Math.hypot(dx, dy);
      return {
        id: m.id, ax: m.a[0], ay: m.a[1], bx: m.b[0], by: m.b[1], ux: dx / len, uy: dy / len, len,
        nx: -dy / len, ny: dx / len, prag: m.prag ?? 120, hlad: 0, puls: 0, spusta: !!m.spusta, dole: false,
      };
    });
    this.kapije = (def.kapije || []).map((k) => {
      const dx = k.b[0] - k.a[0], dy = k.b[1] - k.a[1], len = Math.hypot(dx, dy);
      return {
        id: k.id, ax: k.a[0], ay: k.a[1], bx: k.b[0], by: k.b[1], ux: dx / len, uy: dy / len, len,
        nx: -dy / len, ny: dx / len, otvorena: false, mah: 0,
      };
    });
    this.prekidaci = (def.prekidaci || []).map((p) => ({ id: p.id, x: p.x, y: p.y, r: p.r ?? 10, w: p.w, h: p.h }));
    this.rupe = (def.rupe || []).map((r) => ({
      id: r.id, x: r.x, y: r.y, r: r.r ?? 15, smer: r.smer ?? null, ugao: r.ugao ?? 180,
      izlaz: r.izlaz, lopte: [], aktivna: r.aktivna !== false, vmax: r.vmax ?? null,
    }));
    // вртлози: округла, равна плоча у табли која се окреће и носи лопту у круг, као вир
    // (omega у rad/s, + је супротно од казаљке). Лопта прима брзину вира: кружи са плочом и полако клизи ка
    // средини брзином uvlaci (mm/s; негативно: ка ободу). kt и kr: колико брзо прима кружну и попречну брзину.
    // Пребрза лопта само скрене и прође. Правила мењају omega и uvlaci у току игре; ugao је за приказ.
    this.vrtlozi = (def.vrtlozi || []).map((v) => ({
      id: v.id, x: v.x, y: v.y, r: v.r, omega: v.omega ?? 0, kt: v.kt ?? 5, kr: v.kr ?? 6, uvlaci: v.uvlaci ?? 40, ugao: 0, aktivan: v.aktivan !== false,
    }));
    this.vrteske = (def.vrteske || []).map((v) => {
      const dx = v.b[0] - v.a[0], dy = v.b[1] - v.a[1], len = Math.hypot(dx, dy);
      return {
        id: v.id, ax: v.a[0], ay: v.a[1], bx: v.b[0], by: v.b[1], ux: dx / len, uy: dy / len, len,
        nx: -dy / len, ny: dx / len, ugao: 0, brzina: 0, polu: 0,
      };
    });
    // успоривачи: трака табле која кочи лопту бржу од v (smer 'dole': само лопту која силази)
    // успоривач је правоугаоник (x0..x1, y0..y1) или трака дуж дужи a-b, пола ширине `sirina`
    this.usporivaci = (def.usporivaci || []).map((u) => ({ id: u.id, x0: u.x0, y0: u.y0, x1: u.x1, y1: u.y1, a: u.a ?? null, b: u.b ?? null, sirina: u.sirina ?? 30, v: u.v ?? 500, k: u.k ?? 25, smer: u.smer ?? null }));
    this.odvodi = (def.odvodi || []).map((o) => ({ id: o.id, x0: o.x0, y0: o.y0, x1: o.x1, y1: o.y1 }));
    this.vracaci = (def.vracaci || []).map((v) => ({ id: v.id, x: v.x, y: v.y, r: v.r ?? 16, vx: v.vx ?? 0, vy: v.vy ?? 3200, puls: 0 }));
    this.klip = def.klip ? { x: def.klip.x, y: def.klip.y, pola: def.klip.pola ?? 15, vmin: def.klip.vmin ?? 1500, vmax: def.klip.vmax ?? 3500, nateg: 0, puls: 0 } : null;

    this.palice = (def.palice || []).map((p) => {
      const mir = rad(p.mir), gore = rad(p.gore);
      return {
        id: p.id, taster: p.taster ?? p.id, px: p.x, py: p.y, duz: p.duz ?? 70, rb: p.rb ?? 11.8, rt: p.rt ?? 7.6,
        mir, smer: Math.sign(gore - mir), hod: Math.abs(gore - mir),
        u: 0, w: 0, pritisnuta: false, tPritiska: 0,
        inercija: p.inercija ?? 1500,
        aGore: p.aGore ?? 5000, aDole: p.aDole ?? 900,   // угаона убрзања празне палице (rad/s²)
      };
    });
    for (const p of this.palice) this._geomPalice(p);

    this.sine = {};
    for (const s of def.sine || []) {
      const kriva = napraviKrivu(s.tacke, 2, s.isecak || null);
      const t0 = [kriva.T[0], kriva.T[1]];
      const l0 = Math.hypot(t0[0], t0[1]) || 1;
      this.sine[s.id] = {
        id: s.id, kriva, duzina: kriva.duzina,
        ulaz: s.ulaz === false ? null : {
          x: kriva.P[0], y: kriva.P[1], tx: t0[0] / l0, ty: t0[1] / l0, pola: (s.ulaz && s.ulaz.pola) ?? 11, vmin: (s.ulaz && s.ulaz.vmin) ?? 150,
        },
        kraj: s.kraj ?? 'ispusti',       // 'ispusti' | 'sina:ID' | 'skretnica:IME' | 'van'
        trenje: s.trenje ?? 0.012, otporV: s.otporV ?? 0.10,
        kocnica: s.kocnica ?? null,      // {od: s, do: s, v: највећа брзина}
        izlazV: s.izlazV ?? null,
        nazad: s.nazad ?? null,          // грана: шина на коју се лопта враћа ако се откотрља уназад
        pogon: s.pogon ?? null,          // {v: брзина, k}: струја која носи лопту (не да јој да стане)
      };
    }

    this._napraviMrezu();
  }

  postaviNagib(stepeni) {
    this.nagib = rad(stepeni);
    this.gt = G * Math.sin(this.nagib);
    this.gn = G * Math.cos(this.nagib);
  }

  // ---------- зидови ----------
  _dodajZid(z) {
    const mat = typeof z.mat === 'string' ? MAT[z.mat] : (z.mat || MAT.metal);
    if (z.t === 'duz') {
      const dx = z.b[0] - z.a[0], dy = z.b[1] - z.a[1], len = Math.hypot(dx, dy);
      if (len < 1e-6) return;
      this.zidovi.push({ t: 0, ax: z.a[0], ay: z.a[1], bx: z.b[0], by: z.b[1], ux: dx / len, uy: dy / len, len, deb: z.deb || 0, mat, ime: z.mat, id: z.id, aktivan: z.aktivan !== false });
    } else if (z.t === 'krug') {
      this.zidovi.push({ t: 1, cx: z.c[0], cy: z.c[1], r: z.r, mat, ime: z.mat, id: z.id, aktivan: z.aktivan !== false });
    } else if (z.t === 'luk') {
      // лук од угла a0 до a1 (у степенима, у смеру супротном од казаљке), танак зид са обе стране
      let a0 = rad(z.a0), a1 = rad(z.a1);
      if (a1 < a0) [a0, a1] = [a1, a0];
      this.zidovi.push({ t: 2, cx: z.c[0], cy: z.c[1], r: z.r, a0, a1, deb: z.deb || 0, mat, ime: z.mat, id: z.id, aktivan: z.aktivan !== false });
    }
  }

  _napraviMrezu() {
    const C = 32;
    this.C = C; this.nx = Math.ceil(this.W / C) + 2; this.ny = Math.ceil(this.L / C) + 2;
    this.mreza = Array.from({ length: this.nx * this.ny }, () => []);
    const M = R + 6;
    this.zidovi.forEach((z, i) => {
      let x0, y0, x1, y1;
      if (z.t === 0) { x0 = Math.min(z.ax, z.bx); x1 = Math.max(z.ax, z.bx); y0 = Math.min(z.ay, z.by); y1 = Math.max(z.ay, z.by); }
      else { x0 = z.cx - z.r; x1 = z.cx + z.r; y0 = z.cy - z.r; y1 = z.cy + z.r; }
      const i0 = klamp(Math.floor((x0 - M) / C) + 1, 0, this.nx - 1), i1 = klamp(Math.floor((x1 + M) / C) + 1, 0, this.nx - 1);
      const j0 = klamp(Math.floor((y0 - M) / C) + 1, 0, this.ny - 1), j1 = klamp(Math.floor((y1 + M) / C) + 1, 0, this.ny - 1);
      for (let j = j0; j <= j1; j++) for (let k = i0; k <= i1; k++) this.mreza[j * this.nx + k].push(i);
    });
  }

  zid(id) { return this.zidovi.find((z) => z.id === id); }

  // ---------- палице ----------
  _geomPalice(p) {
    // горња и доња тангента између круга код осовине (rb) и круга на врху (rt), у систему палице
    const s = (p.rb - p.rt) / p.duz, c = Math.sqrt(1 - s * s);
    p.sa = s; p.ca = c;
    p.tg = { ax: p.rb * s, ay: p.rb * c, bx: p.duz + p.rt * s, by: p.rt * c }; // горња (y>0); доња је огледало
    p.tgLen = Math.hypot(p.tg.bx - p.tg.ax, p.tg.by - p.tg.ay);
  }

  ugaoPalice(p) { return p.mir + p.smer * p.u; }

  // id је тастер ('L' или 'D'): помера све палице које раде на њега (доњу и, ако је има, горњу)
  pritisni(id, da) {
    let gore = false, dole = false;
    for (const p of this.palice) if (p.taster === id) {
      if (da && !p.pritisnuta) { p.tPritiska = this.vreme; gore = true; }
      if (!da && p.pritisnuta) dole = true;
      p.pritisnuta = !!da;
    }
    if (gore) this.dogadjaji.push({ t: 'palica', id, gore: true });
    if (dole) this.dogadjaji.push({ t: 'palica', id, gore: false });
  }

  _korakPalice(p, dt) {
    const bilo = p.u;
    if (p.pritisnuta) {
      // калем: сила нарасте за око 2 ms; на крају хода држи
      const uspon = Math.min(1, (this.vreme - p.tPritiska) / 0.002 + 0.25);
      p.w += p.aGore * uspon * dt;
    } else {
      p.w -= p.aDole * dt;
    }
    p.u += p.w * dt;
    if (p.u >= p.hod) {
      if (bilo < p.hod && p.w > 8) this.dogadjaji.push({ t: 'palicaKraj', id: p.id, jacina: p.w });
      p.u = p.hod; p.w = p.w > 6 && !p.pritisnuta ? -p.w * 0.1 : 0;
    } else if (p.u <= 0) {
      if (bilo > 0 && p.w < -4) this.dogadjaji.push({ t: 'palicaDole', id: p.id, jacina: -p.w });
      p.u = 0; p.w = p.w < -6 ? -p.w * 0.18 : 0;   // мали одскок при повратку, као код праве палице
    }
  }

  _sudarPalica(l, p) {
    const th = p.mir + p.smer * p.u;
    const dx = l.x - p.px, dy = l.y - p.py;
    const doseg = p.duz + p.rt + R + 2;
    if (dx * dx + dy * dy > doseg * doseg) return;
    const c = Math.cos(th), s = Math.sin(th);
    // положај лопте у систему палице (x дуж палице)
    const qx = dx * c + dy * s, qy = -dx * s + dy * c;
    const ay = Math.abs(qy), zn = qy >= 0 ? 1 : -1;
    // најближа тачка на обрису: тангента, или један од два круга
    let cxl, cyl, nxl, nyl, d;
    const t = p.tg;
    const ux = (t.bx - t.ax) / p.tgLen, uy = (t.by - t.ay) / p.tgLen;
    const pr = (qx - t.ax) * ux + (ay - t.ay) * uy;
    if (pr >= 0 && pr <= p.tgLen) {
      // нормала тангенте (споља): (sa, ca)
      d = (qx - t.ax) * p.sa + (ay - t.ay) * p.ca;
      nxl = p.sa; nyl = p.ca * zn;
      cxl = qx - d * p.sa; cyl = (ay - d * p.ca) * zn;
    } else if (pr < 0) {
      const dd = Math.hypot(qx, qy) || 1e-9;
      d = dd - p.rb; nxl = qx / dd; nyl = qy / dd; cxl = nxl * p.rb; cyl = nyl * p.rb;
    } else {
      const ex = qx - p.duz, dd = Math.hypot(ex, qy) || 1e-9;
      d = dd - p.rt; nxl = ex / dd; nyl = qy / dd; cxl = p.duz + nxl * p.rt; cyl = nyl * p.rt;
    }
    if (d >= R) return;
    // у светски систем
    const nx = nxl * c - nyl * s, ny = nxl * s + nyl * c;
    const rx = cxl * c - cyl * s, ry = cxl * s + cyl * c;      // крак од осовине до додира
    const om = p.smer * p.w;
    const vsx = -om * ry, vsy = om * rx;                       // брзина површине палице у тачки додира
    const rxn = rx * ny - ry * nx;                             // крак × нормала
    // Палица наслоњена на граничник је крута; у ходу је лако тело које лопта оптерећује.
    const kruta = (p.u >= p.hod && p.pritisnuta) || (p.u <= 0 && !p.pritisnuta);
    const wf = kruta ? 0 : (rxn * rxn) / p.inercija;
    const jn = this._dodir(l, nx, ny, R - d, MAT.palica, vsx, vsy, wf, 0.8);
    if (jn > 0) {
      if (!kruta) {
        // импулс на лопту +jn·n, на палицу −jn·n у тачки додира: промена угаоне брзине −jn·(r×n)/I
        p.w += p.smer * (-jn * rxn / p.inercija);
      }
      if (jn > 250 && this.vreme - (l.tPalica || -1) > 0.04) {
        l.tPalica = this.vreme;
        this.dogadjaji.push({ t: 'udar', mat: 'palica', x: l.x, y: l.y, jacina: jn, lopta: l.id });
      }
    }
    l.naPalici = p.id; l.tNaPalici = this.vreme;
  }

  // ---------- додир лопте са површином ----------
  // nx,ny: нормала од површине ка лопти; dub: колико је лопта утонула; vs: брзина површине;
  // wf: „обрнута маса” друге стране дуж нормале (0 за непокретан зид). Враћа нормални импулс.
  _dodir(l, nx, ny, dub, mat, vsx, vsy, wf, ispravka = 1) {
    if (dub > 0) { l.x += nx * dub * ispravka; l.y += ny * dub * ispravka; }
    const rvx = l.vx - vsx, rvy = l.vy - vsy;
    const vn = rvx * nx + rvy * ny;
    if (vn >= 0) return 0;
    const brz = -vn;
    let e = brz < 35 ? 0 : mat.e / (1 + mat.pad * brz / 1000);
    const jn = (1 + e) * brz / (1 + wf);
    l.vx += jn * nx; l.vy += jn * ny;
    // трење у додиру: клизање дуж зида (мења окретање око усправне осе) и усправно клизање (мења котрљање)
    const tx = -ny, ty = nx;
    const ut = rvx * tx + rvy * ty - l.wz * R;
    const uz = R * (l.wy * nx - l.wx * ny) + l.vz;
    let jt = -(2 / 7) * ut, jz = -(2 / 7) * uz;
    const jmax = mat.mu * jn, jj = Math.hypot(jt, jz);
    if (jj > jmax && jj > 0) { const k = jmax / jj; jt *= k; jz *= k; }
    l.vx += jt * tx; l.vy += jt * ty;
    l.wz += -jt * R / I_LOPTE;
    l.wx += -R * jz * ny / I_LOPTE;
    l.wy += R * jz * nx / I_LOPTE;
    if (jz > 0 && brz > 600) l.vz += jz * 0.5;      // јак ударац у гуму мало одигне лопту
    return jn;
  }

  _sudarZid(l, z) {
    let nx, ny, d;
    const RR = R + (z.deb || 0);           // зид може имати дебљину (пола дебљине са сваке стране осе)
    if (z.t === 0) {
      const px = l.x - z.ax, py = l.y - z.ay;
      const t = klamp(px * z.ux + py * z.uy, 0, z.len);
      const cx = z.ax + z.ux * t, cy = z.ay + z.uy * t;
      nx = l.x - cx; ny = l.y - cy;
      d = Math.hypot(nx, ny);
      if (d >= RR) return;
      if (d < 1e-9) { nx = -z.uy; ny = z.ux; d = 1e-9; } else { nx /= d; ny /= d; }
    } else if (z.t === 1) {
      nx = l.x - z.cx; ny = l.y - z.cy;
      const dd = Math.hypot(nx, ny);
      d = dd - z.r;
      if (d >= R) return;
      if (dd < 1e-9) { nx = 0; ny = 1; } else { nx /= dd; ny /= dd; }
      d += (z.deb || 0);
    } else {
      const px = l.x - z.cx, py = l.y - z.cy;
      const dd = Math.hypot(px, py) || 1e-9;
      if (Math.abs(dd - z.r) >= RR) return;
      let a = Math.atan2(py, px);
      while (a < z.a0 - 1e-9) a += 2 * Math.PI;   // сведи угао у опсег лука
      while (a > z.a0 + 2 * Math.PI) a -= 2 * Math.PI;
      if (a <= z.a1) {
        const zn = dd >= z.r ? 1 : -1;
        nx = zn * px / dd; ny = zn * py / dd; d = Math.abs(dd - z.r);
      } else {
        // најближи крај лука
        const kraj = (a - z.a1) < (z.a0 + 2 * Math.PI - a) ? z.a1 : z.a0;
        const ex = z.cx + z.r * Math.cos(kraj), ey = z.cy + z.r * Math.sin(kraj);
        nx = l.x - ex; ny = l.y - ey; d = Math.hypot(nx, ny);
        if (d >= RR) return;
        if (d < 1e-9) { nx = px / dd; ny = py / dd; } else { nx /= d; ny /= d; }
      }
    }
    const jn = this._dodir(l, nx, ny, RR - d, z.mat, 0, 0, 0);
    if (jn > 140 && this.vreme - (l.tUdar || -1) > 0.03) {
      l.tUdar = this.vreme;
      this.dogadjaji.push({ t: 'udar', mat: z.ime || 'metal', x: l.x, y: l.y, jacina: jn, lopta: l.id, id: z.id });
    }
    if (z.id) l.dodirZida = z.id;
  }

  // ---------- лопте ----------
  dodajLoptu(x, y, vx = 0, vy = 0) {
    const l = {
      id: this.sledeciId++, x, y, z: R, vx, vy, vz: 0, wx: -vy / R, wy: vx / R, wz: 0,
      px: x, py: y, stanje: 'sto', sina: null, s: 0, vs: 0, bok: 0, bokZ: 0,
      rupa: null, uZoni: {}, mirT: 0, q: [0, 0, 0, 1], klizi: false, brzinaKliz: 0,
      naPalici: null, tNaPalici: -1, rodjena: this.vreme,
    };
    this.lopte.push(l);
    return l;
  }

  dodajNaSinu(idSine, vs = 600, s = 0) {
    const l = this.dodajLoptu(0, 0);
    l.stanje = 'sina'; l.sina = this.sine[idSine]; l.s = s; l.vs = vs;
    this._polozajNaSini(l);
    return l;
  }

  ukloniLoptu(l) {
    const i = this.lopte.indexOf(l);
    if (i >= 0) this.lopte.splice(i, 1);
  }

  _polozajNaSini(l) {
    const o = tackaKrive(l.sina.kriva, l.s, this._tmp);
    const tl = Math.hypot(o.t[0], o.t[1]) || 1;
    // бочни помак од средине шине гасне после уласка
    l.x = o.p[0] + (-o.t[1] / tl) * l.bok; l.y = o.p[1] + (o.t[0] / tl) * l.bok; l.z = o.p[2] + l.bokZ;
    l.vx = o.t[0] * l.vs; l.vy = o.t[1] * l.vs; l.vz = o.t[2] * l.vs;
    // котрљање по шини: ω = горе × брзина / R
    l.wx = -l.vy / R; l.wy = l.vx / R; l.wz *= 0.999;
  }

  _korakSina(l, dt) {
    const sn = l.sina, o = tackaKrive(sn.kriva, l.s, this._tmp);
    // тежа дуж шине (табла је нагнута: тежа вуче низ y и наниже по z)
    const gT = -this.gt * o.t[1] - this.gn * o.t[2];
    let a = (5 / 7) * gT;
    const zn = l.vs > 0 ? 1 : l.vs < 0 ? -1 : 0;
    a -= zn * sn.trenje * this.gn + sn.otporV * l.vs;
    if (sn.kocnica && l.s > sn.kocnica.od && l.s < sn.kocnica.do && l.vs > sn.kocnica.v) a -= (l.vs - sn.kocnica.v) * 12;
    if (sn.pogon && l.vs < sn.pogon.v) {
      a += (sn.pogon.v - l.vs) * (sn.pogon.k ?? 10);
      // на стрмом делу тежа може тачно да изједначи струју, па би спора лопта заувек стала у цеви
      if (l.vs < 80 && a < 700) a = 700;
    }
    l.vs += a * dt;
    l.s += l.vs * dt;
    const gas = Math.exp(-Math.abs(l.vs) * dt / 25);
    l.bok *= gas; l.bokZ *= gas;
    if (l.s >= sn.duzina) {
      const kr = typeof sn.kraj === 'string' && sn.kraj.startsWith('skretnica:') ? this.skretnice[sn.kraj.slice(10)] : sn.kraj;
      if (kr === 'van') {
        l.s = sn.duzina; this._polozajNaSini(l);
        l.stanje = 'van';
        this.dogadjaji.push({ t: 'izlaz', sina: sn.id, lopta: l.id, v: l.vs });
        return;
      }
      if (typeof kr === 'string' && kr.startsWith('sina:')) {
        const visak = l.s - sn.duzina;
        this.dogadjaji.push({ t: 'sinaKraj', sina: sn.id, lopta: l.id, v: l.vs, dalje: kr.slice(5) });
        l.sina = this.sine[kr.slice(5)]; l.s = visak;
        this._polozajNaSini(l);
        return;
      }
      // испусти лопту на таблу
      l.s = sn.duzina; this._polozajNaSini(l);
      const k = sn.izlazV ? Math.min(1, sn.izlazV / Math.max(1, Math.abs(l.vs))) : 1;
      l.vx *= k; l.vy *= k;
      l.stanje = 'sto'; l.sina = null; l.px = l.x; l.py = l.y;
      l.wx = -l.vy / R; l.wy = l.vx / R; l.tSaSine = this.vreme;
      this.dogadjaji.push({ t: 'sinaKraj', sina: sn.id, lopta: l.id, v: l.vs });
      return;
    }
    if (l.s <= 0 && l.vs < 0 && sn.nazad) {
      // грана: лопта се враћа на шину са које је дошла
      const pr = this.sine[sn.nazad];
      l.sina = pr; l.s = pr.duzina + l.s;
      this._polozajNaSini(l);
      return;
    }
    if (l.s <= 0 && l.vs < 0) {
      // није стигла до врха: враћа се на уста шине
      l.s = 0; this._polozajNaSini(l);
      l.stanje = 'sto'; l.sina = null; l.z = R; l.vz = 0; l.px = l.x; l.py = l.y;
      l.tSinaNazad = this.vreme;
      this.dogadjaji.push({ t: 'sinaNazad', sina: sn.id, lopta: l.id });
      return;
    }
    this._polozajNaSini(l);
  }

  _ulazUSinu(l) {
    if (this.vreme - (l.tSinaNazad || -1) < 0.05) return;
    for (const id in this.sine) {
      const sn = this.sine[id], u = sn.ulaz;
      if (!u) continue;
      const dx = l.x - u.x, dy = l.y - u.y;
      if (dx * dx + dy * dy > 1600) continue;
      const d1 = dx * u.tx + dy * u.ty;
      const d0 = (l.px - u.x) * u.tx + (l.py - u.y) * u.ty;
      if (d0 < 0 && d1 >= 0) {
        const bok = -dx * u.ty + dy * u.tx;
        const vt = l.vx * u.tx + l.vy * u.ty;
        if (Math.abs(bok) <= u.pola && vt > u.vmin && l.z < R + 6) {
          l.stanje = 'sina'; l.sina = sn; l.s = d1; l.vs = vt; l.bok = bok; l.bokZ = l.z - R;
          l.naPalici = null;
          this.dogadjaji.push({ t: 'sinaUlaz', sina: sn.id, lopta: l.id, v: vt });
          this._polozajNaSini(l);
          return true;
        }
      }
    }
    return false;
  }

  // котрљање и клизање по табли
  _korakTlo(l, dt) {
    const uVazduhu = l.z > R + 0.3;
    if (uVazduhu) {
      l.vy -= this.gt * dt;
      l.vz -= this.gn * dt;
    } else {
      // клизање тачке додира са таблом
      let ux = l.vx - R * l.wy, uy = l.vy + R * l.wx;
      const u = Math.hypot(ux, uy);
      const aTr = this.muTla * this.gn;
      const pragKliz = (7 / 2) * aTr * dt;
      if (u > pragKliz) {
        // клизи: трење кочи клизање, мења и брзину и окретање
        const fx = -aTr * ux / u, fy = -aTr * uy / u;
        l.vx += fx * dt; l.vy += (fy - this.gt) * dt;
        l.wx += (5 / 2) * fy / R * dt; l.wy += -(5 / 2) * fx / R * dt;
        l.klizi = true; l.brzinaKliz = u;
      } else {
        // котрља се: пуна кугла низ стрму раван убрзава са 5/7
        const v = Math.hypot(l.vx, l.vy);
        let ax = 0, ay = -(5 / 7) * this.gt;
        // отпор котрљања; при врло малој брзини слаби, да лопта нема „лепак” који је држи у равнотежи
        if (v > 1e-6) { const o = this.otpor * this.gn * Math.min(1, v / 40); ax -= o * l.vx / v; ay -= o * l.vy / v; }
        l.vx += ax * dt; l.vy += ay * dt;
        l.wx = -l.vy / R; l.wy = l.vx / R;
        l.klizi = false; l.brzinaKliz = 0;
      }
      // окретање око усправне осе гасне полако: трење у тачки ослонца је мало.
      // (Да је веће, лопта наслоњена на стубић не би могла да се откотрља око њега.)
      const k = (2 + 0.6 * Math.abs(l.wz)) * dt;
      if (Math.abs(l.wz) <= k) l.wz = 0; else l.wz -= Math.sign(l.wz) * k;
    }
    l.px = l.x; l.py = l.y;
    l.x += l.vx * dt; l.y += l.vy * dt;
    if (uVazduhu || l.vz !== 0) {
      l.z += l.vz * dt;
      if (l.z <= R) {
        const pad = -l.vz;
        l.z = R;
        if (pad > 250) { l.vz = pad * 0.28; this.dogadjaji.push({ t: 'pad', x: l.x, y: l.y, jacina: pad, lopta: l.id }); }
        else l.vz = 0;
      }
    }
  }

  _sudari(l) {
    // зидови из мреже
    const i = klamp(Math.floor(l.x / this.C) + 1, 0, this.nx - 1), j = klamp(Math.floor(l.y / this.C) + 1, 0, this.ny - 1);
    const lista = this.mreza[j * this.nx + i];
    for (let k = 0; k < lista.length; k++) { const z = this.zidovi[lista[k]]; if (z.aktivan) this._sudarZid(l, z); }

    // одбојници (балончићи)
    for (const o of this.odbojnici) {
      if (!o.aktivan) continue;
      const dx = l.x - o.x, dy = l.y - o.y, dd = Math.hypot(dx, dy), d = dd - o.r;
      if (d >= R) continue;
      const nx = dx / (dd || 1), ny = dy / (dd || 1);
      const vn = l.vx * nx + l.vy * ny;
      const jn = this._dodir(l, nx, ny, R - d, MAT.guma, 0, 0, 0);
      if (-vn > o.prag && this.vreme > o.hlad) {
        const jak = o.udar * (0.92 + 0.16 * this.rnd());
        const sad = l.vx * nx + l.vy * ny;
        const dod = Math.max(0, jak - sad);
        l.vx += nx * dod; l.vy += ny * dod;
        l.vz += 60;
        o.hlad = this.vreme + 0.06; o.puls = 1;
        this.dogadjaji.push({ t: 'odbojnik', id: o.id, x: o.x, y: o.y, lopta: l.id, jacina: -vn });
      } else if (jn > 140) {
        this.dogadjaji.push({ t: 'udar', mat: 'guma', x: l.x, y: l.y, jacina: jn, lopta: l.id });
      }
    }

    // праћке
    for (const p of this.pracke) {
      const px = l.x - p.ax, py = l.y - p.ay;
      const t = px * p.ux + py * p.uy;
      if (t < -R || t > p.len + R) continue;
      const tc = klamp(t, 0, p.len);
      const cx = p.ax + p.ux * tc, cy = p.ay + p.uy * tc;
      let nx = l.x - cx, ny = l.y - cy; const d = Math.hypot(nx, ny);
      if (d >= R) continue;
      // праћка гура само са своје спољне стране
      const str = px * p.nx + py * p.ny;
      if (d < 1e-9) { nx = p.nx; ny = p.ny; } else { nx /= d; ny /= d; }
      const vn = l.vx * nx + l.vy * ny;
      const jn = this._dodir(l, nx, ny, R - d, MAT.guma, 0, 0, 0);
      const usred = t > p.len * 0.12 && t < p.len * 0.88;
      if (str > 0 && usred && -vn > p.prag && this.vreme > p.hlad) {
        const jak = p.udar * (0.9 + 0.2 * this.rnd());
        const sad = l.vx * p.nx + l.vy * p.ny;
        const dod = Math.max(0, jak - sad);
        l.vx += p.nx * dod; l.vy += p.ny * dod;
        // мали помак дуж гуме, да исти ударац не даје увек исту путању
        const bok = (this.rnd() - 0.5) * 0.2 * jak;
        l.vx += p.ux * bok; l.vy += p.uy * bok;
        l.vz += 50;
        p.hlad = this.vreme + 0.08; p.puls = 1;
        this.dogadjaji.push({ t: 'pracka', id: p.id, x: cx, y: cy, lopta: l.id, jacina: -vn });
      } else if (jn > 140) {
        this.dogadjaji.push({ t: 'udar', mat: 'guma', x: l.x, y: l.y, jacina: jn, lopta: l.id });
      }
    }

    // мете
    for (const m of this.mete) {
      if (m.dole) continue;
      const px = l.x - m.ax, py = l.y - m.ay;
      const t = klamp(px * m.ux + py * m.uy, 0, m.len);
      const cx = m.ax + m.ux * t, cy = m.ay + m.uy * t;
      let nx = l.x - cx, ny = l.y - cy; const d = Math.hypot(nx, ny);
      if (d >= R) continue;
      if (d < 1e-9) { nx = m.nx; ny = m.ny; } else { nx /= d; ny /= d; }
      const vn = l.vx * nx + l.vy * ny;
      const spreda = px * m.nx + py * m.ny > 0;
      this._dodir(l, nx, ny, R - d, MAT.meta, 0, 0, 0);
      if (spreda && -vn > m.prag && this.vreme > m.hlad) {
        m.hlad = this.vreme + 0.12; m.puls = 1;
        if (m.spusta) m.dole = true;
        this.dogadjaji.push({ t: 'meta', id: m.id, x: cx, y: cy, lopta: l.id, jacina: -vn });
      }
    }

    // једносмерне капије: пропуштају у смеру своје нормале, заустављају у супротном
    for (const k of this.kapije) {
      if (k.otvorena) continue;
      const px = l.x - k.ax, py = l.y - k.ay;
      const t = px * k.ux + py * k.uy;
      if (t < 0 || t > k.len) continue;
      const str = px * k.nx + py * k.ny;
      if (str <= 0 || str >= R) {
        if (str <= 0 && str > -R && l.vx * k.nx + l.vy * k.ny > 200) k.mah = 1;   // лопта је одгурнула клапну
        continue;
      }
      const vn = l.vx * k.nx + l.vy * k.ny;
      if (vn >= 0) continue;
      const jn = this._dodir(l, k.nx, k.ny, R - str, MAT.zica, 0, 0, 0);
      if (jn > 140) this.dogadjaji.push({ t: 'udar', mat: 'zica', x: l.x, y: l.y, jacina: jn, lopta: l.id });
    }

    // палице
    for (const p of this.palice) this._sudarPalica(l, p);

    // клип: под на ком лопта чека у стази за испаљивање
    if (this.klip) {
      const k = this.klip;
      const dno = k.y - k.nateg * 28;
      if (Math.abs(l.x - k.x) < k.pola + R && l.y - R < dno && l.y > dno - 40) {
        if (l.vy < 0) { l.vy = Math.abs(l.vy) > 200 ? -l.vy * 0.3 : 0; }
        l.y = dno + R;
        l.naKlipu = this.vreme;
      }
    }
  }

  _senzori(l) {
    // прекидачи (преласци преко њих)
    for (const p of this.prekidaci) {
      let u;
      if (p.w) u = Math.abs(l.x - p.x) < p.w / 2 && Math.abs(l.y - p.y) < p.h / 2;
      else { const dx = l.x - p.x, dy = l.y - p.y; u = dx * dx + dy * dy < (p.r + 4) * (p.r + 4); }
      const bio = l.uZoni[p.id];
      if (u && !bio) { l.uZoni[p.id] = true; this.dogadjaji.push({ t: 'prekidac', id: p.id, lopta: l.id, x: p.x, y: p.y, vx: l.vx, vy: l.vy }); }
      else if (!u && bio) l.uZoni[p.id] = false;
    }
    // вртешке
    for (const v of this.vrteske) {
      const d1 = (l.x - v.ax) * v.nx + (l.y - v.ay) * v.ny;
      const d0 = (l.px - v.ax) * v.nx + (l.py - v.ay) * v.ny;
      if ((d0 < 0) !== (d1 < 0)) {
        const t = (l.x - v.ax) * v.ux + (l.y - v.ay) * v.uy;
        if (t > -4 && t < v.len + 4) {
          const vn = l.vx * v.nx + l.vy * v.ny;
          v.brzina += vn * 0.022;             // rad/s по mm/s
          l.vx *= 0.965; l.vy *= 0.965;
          this.dogadjaji.push({ t: 'vrteskaProlaz', id: v.id, lopta: l.id, jacina: Math.abs(vn) });
        }
      }
    }
    // рупе
    for (const r of this.rupe) {
      if (!r.aktivna) continue;
      const dx = l.x - r.x, dy = l.y - r.y;
      if (dx * dx + dy * dy < r.r * r.r && l.z < R + 4) {
        if (this.vreme - (l.tIzRupe ?? -9) < 0.3) continue;            // тек избачена лопта не упада назад
        if (r.smer != null && !(this.vreme - (l.tSaSine ?? -9) < 0.4)) {
          // у рупу се улази само из задатог смера (на пример одоздо, из правца палица)
          const a = rad(r.smer), v = Math.hypot(l.vx, l.vy) || 1;
          const cosu = (l.vx * Math.cos(a) + l.vy * Math.sin(a)) / v;
          if (cosu < Math.cos(rad(r.ugao))) continue;
        }
        if (r.vmax != null && l.vx * l.vx + l.vy * l.vy > r.vmax * r.vmax) continue;   // пребрза лопта прелети рупу
        l.stanje = 'rupa'; l.rupa = r; l.tRupa = this.vreme;
        l.ulazV = Math.hypot(l.vx, l.vy);
        l.vx = l.vy = l.vz = 0; l.wx = l.wy = l.wz = 0; l.x = r.x; l.y = r.y;
        r.lopte.push(l);
        this.dogadjaji.push({ t: 'rupa', id: r.id, lopta: l.id, v: l.ulazV });
        return;
      }
    }
    // вртлози
    for (const w of this.vrtlozi) {
      const dx = l.x - w.x, dy = l.y - w.y, d2 = dx * dx + dy * dy;
      if (!w.aktivan || d2 > w.r * w.r || l.z > R + 2) { if (l.uVrtlogu === w.id) { l.uVrtlogu = null; } continue; }
      if (l.uVrtlogu !== w.id) { l.uVrtlogu = w.id; l.vrtUgao = 0; l.vrtA = Math.atan2(dy, dx); }
      if (this.vreme - (l.tIzRupe ?? -9) < 0.45) continue;            // тек избачена лопта излази право
      const d = Math.sqrt(d2) || 1e-6, rx = dx / d, ry = dy / d, tx = -ry, ty = rx;
      const vr = l.vx * rx + l.vy * ry, vt = l.vx * tx + l.vy * ty;
      // плоча је равна (нагиб стола на њој не вуче лопту), а њено удубљење држи лопту у кругу
      // до брзине мало веће од брзине обода; бржа лопта излети
      const drzi = Math.min(vt * vt / Math.max(d, 6), 1.6 * w.omega * w.omega * w.r + 1500);
      const at = w.kt * (w.omega * d - vt), ar = w.kr * (-w.uvlaci - vr) - drzi;
      l.vx += (at * tx + ar * rx) * DT; l.vy += (at * ty + ar * ry + (5 / 7) * this.gt) * DT;
      l.wx = -l.vy / R; l.wy = l.vx / R;
      // пун круг око средине јавља се правилима
      const a = Math.atan2(dy, dx); let da = a - l.vrtA;
      if (da > Math.PI) da -= 2 * Math.PI; else if (da < -Math.PI) da += 2 * Math.PI;
      l.vrtA = a; l.vrtUgao += da;
      if (Math.abs(l.vrtUgao) >= 2 * Math.PI) { l.vrtUgao -= Math.sign(l.vrtUgao) * 2 * Math.PI; this.dogadjaji.push({ t: 'vrtlogKrug', id: w.id, lopta: l.id, x: l.x, y: l.y }); }
    }
    // успоривачи
    for (const u of this.usporivaci) {
      if (l.z > R + 2) continue;
      if (u.a) {
        const dx = u.b[0] - u.a[0], dy = u.b[1] - u.a[1], t = ((l.x - u.a[0]) * dx + (l.y - u.a[1]) * dy) / (dx * dx + dy * dy);
        if (t < 0 || t > 1) continue;
        const px = u.a[0] + dx * t - l.x, py = u.a[1] + dy * t - l.y;
        if (px * px + py * py > u.sirina * u.sirina) continue;
      } else if (l.x < u.x0 || l.x > u.x1 || l.y < u.y0 || l.y > u.y1) continue;
      if (u.smer === 'dole' && l.vy >= 0) continue;
      const v = Math.hypot(l.vx, l.vy);
      if (v <= u.v) continue;
      const k = (u.v + (v - u.v) * Math.exp(-u.k * DT)) / v;
      l.vx *= k; l.vy *= k; l.wx = -l.vy / R; l.wy = l.vx / R;
    }
    // одводи
    for (const o of this.odvodi) {
      if (l.x > o.x0 && l.x < o.x1 && l.y > o.y0 && l.y < o.y1) {
        l.stanje = 'van';
        this.dogadjaji.push({ t: 'odvod', id: o.id, lopta: l.id, x: l.x, y: l.y });
        return;
      }
    }
  }

  // избаци лопту из рупе (правила одлучују када)
  izbaci(idRupe, brzina, ugaoStep) {
    const r = this.rupe.find((x) => x.id === idRupe);
    if (!r || !r.lopte.length) return null;
    const l = r.lopte.shift();
    const iz = r.izlaz || { x: r.x, y: r.y - 30, ugao: -90, v: 900 };
    const a = rad(ugaoStep ?? iz.ugao), v = brzina ?? iz.v;
    l.stanje = 'sto'; l.rupa = null; l.x = iz.x; l.y = iz.y; l.px = l.x; l.py = l.y; l.z = R; l.vz = 0; l.tIzRupe = this.vreme;
    l.vx = Math.cos(a) * v; l.vy = Math.sin(a) * v; l.wx = -l.vy / R; l.wy = l.vx / R; l.wz = 0;
    l.tIzRupe = this.vreme;
    this.dogadjaji.push({ t: 'izbacena', id: r.id, lopta: l.id, x: l.x, y: l.y });
    return l;
  }

  // лопта из рупе одлази право у цев која почиње испод стола (правила одлучују када)
  izRupeNaSinu(idRupe, idSine, vs = 500) {
    const r = this.rupe.find((x) => x.id === idRupe), sn = this.sine[idSine];
    if (!r || !sn || !r.lopte.length) return null;
    const l = r.lopte.shift();
    l.stanje = 'sina'; l.rupa = null; l.sina = sn; l.s = 0; l.vs = vs; l.bok = 0; l.bokZ = 0; l.naPalici = null;
    this._polozajNaSini(l);
    this.dogadjaji.push({ t: 'sinaUlaz', sina: sn.id, lopta: l.id, v: vs, izRupe: r.id });
    return l;
  }

  // клип
  nategni(koliko) { if (this.klip) this.klip.nateg = klamp(koliko, 0, 1); }
  ispali(snaga) {
    const k = this.klip; if (!k) return 0;
    const s = klamp(snaga ?? k.nateg, 0, 1);
    let n = 0;
    for (const l of this.lopte) {
      if (l.stanje === 'sto' && Math.abs(l.x - k.x) < k.pola + R && l.y < k.y + R + 32 && Math.abs(l.vy) < 400) {
        l.y = k.y + R; l.vy = k.vmin + (k.vmax - k.vmin) * s; l.vx = 0; l.wx = -l.vy / R; l.wy = 0; n++;
      }
    }
    k.nateg = 0; k.puls = 1;
    this.dogadjaji.push({ t: 'klip', snaga: s, lopti: n });
    return n;
  }
  loptaNaKlipu() {
    const k = this.klip; if (!k) return null;
    return this.lopte.find((l) => l.stanje === 'sto' && Math.abs(l.x - k.x) < k.pola + R && l.y < k.y + R + 6 && Math.hypot(l.vx, l.vy) < 60) || null;
  }

  // враћач у спољној стази
  vrati(id) {
    const v = this.vracaci.find((x) => x.id === id); if (!v) return 0;
    let n = 0;
    for (const l of this.lopte) {
      if (l.stanje !== 'sto') continue;
      const dx = l.x - v.x, dy = l.y - v.y;
      if (dx * dx + dy * dy < (v.r + R) * (v.r + R)) { l.vx = v.vx; l.vy = v.vy; l.wx = -l.vy / R; l.wy = l.vx / R; n++; }
    }
    if (n) { v.puls = 1; this.dogadjaji.push({ t: 'vracac', id }); }
    return n;
  }

  // гуркање стола
  gurni(dvx, dvy) {
    for (const l of this.lopte) if (l.stanje === 'sto') { l.vx += dvx; l.vy += dvy; }
    this.dogadjaji.push({ t: 'gurkanje', dvx, dvy });
  }

  _lopteMedjusobno() {
    const L = this.lopte;
    for (let i = 0; i < L.length; i++) {
      const a = L[i];
      if (a.stanje !== 'sto' && a.stanje !== 'sina') continue;
      for (let j = i + 1; j < L.length; j++) {
        const b = L[j];
        if (a.stanje === 'sina' && b.stanje === 'sina') {
          if (a.sina === b.sina && Math.abs(a.s - b.s) < 2 * R) {
            // на истој шини лопте се не могу мимоићи: размене брзине
            const pr = a.s < b.s ? a : b, zd = a.s < b.s ? b : a;
            if (pr.vs > zd.vs) { const t = pr.vs; pr.vs = zd.vs * 0.95; zd.vs = t * 0.95; }
            const vis = (2 * R - Math.abs(a.s - b.s)) / 2;
            pr.s -= vis; zd.s += vis;
          }
          continue;
        }
        if (a.stanje !== 'sto' || b.stanje !== 'sto') continue;
        if (Math.abs(a.z - b.z) > R) continue;
        const dx = b.x - a.x, dy = b.y - a.y, d2 = dx * dx + dy * dy;
        if (d2 >= 4 * R * R || d2 < 1e-12) continue;
        const d = Math.sqrt(d2), nx = dx / d, ny = dy / d;
        const vis = (2 * R - d) / 2;
        a.x -= nx * vis; a.y -= ny * vis; b.x += nx * vis; b.y += ny * vis;
        const vn = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
        if (vn < 0) {
          const j2 = -(1 + 0.92) * vn / 2;
          a.vx -= j2 * nx; a.vy -= j2 * ny; b.vx += j2 * nx; b.vy += j2 * ny;
          if (-vn > 120) this.dogadjaji.push({ t: 'udar', mat: 'lopta', x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, jacina: -vn });
        }
      }
    }
  }

  _okreni(l, dt) {
    // оријентација лопте за приказ: q ← q + ½·ω⊗q·dt
    const wx = l.wx, wy = l.wy, wz = l.wz, q = l.q;
    const h = 0.5 * dt;
    const qx = q[0] + h * (wx * q[3] + wy * q[2] - wz * q[1]);
    const qy = q[1] + h * (wy * q[3] + wz * q[0] - wx * q[2]);
    const qz = q[2] + h * (wz * q[3] + wx * q[1] - wy * q[0]);
    const qw = q[3] + h * (-wx * q[0] - wy * q[1] - wz * q[2]);
    const n = Math.hypot(qx, qy, qz, qw) || 1;
    q[0] = qx / n; q[1] = qy / n; q[2] = qz / n; q[3] = qw / n;
  }

  // ---------- један корак ----------
  korak() {
    const dt = DT;
    this.vreme += dt; this.koraka++;
    for (const p of this.palice) this._korakPalice(p, dt);
    for (const v of this.vrteske) {
      if (v.brzina !== 0) {
        v.ugao += v.brzina * dt;
        v.brzina *= Math.exp(-1.1 * dt);
        // тег на дну вртешке је враћа у усправан положај
        if (Math.abs(v.brzina) < 9) v.brzina -= Math.sin(2 * v.ugao) * 40 * dt;
        if (Math.abs(v.brzina) < 0.4 && Math.abs(Math.sin(v.ugao)) < 0.05) { v.brzina = 0; v.ugao = Math.round(v.ugao / Math.PI) * Math.PI; }
        const polu = Math.floor(v.ugao / Math.PI + 0.5);
        if (polu !== v.polu) { v.polu = polu; this.dogadjaji.push({ t: 'vrteska', id: v.id, brzina: Math.abs(v.brzina) }); }
      }
    }
    for (const w of this.vrtlozi) w.ugao += w.omega * dt;
    for (let i = 0; i < this.lopte.length; i++) {
      const l = this.lopte[i];
      if (l.stanje === 'sina') { this._korakSina(l, dt); this._okreni(l, dt); continue; }
      if (l.stanje !== 'sto') continue;
      this._korakTlo(l, dt);
      this._sudari(l);
      if (this._ulazUSinu(l)) continue;
      this._senzori(l);
      if (l.stanje === 'sto') {
        this._okreni(l, dt);
        // лопта која мирује: сто увек помало подрхтава, па лопта не може да остане у равнотежи на врху стубића
        if (l.vx * l.vx + l.vy * l.vy < 64) {
          l.mirT += dt;
          if (l.mirT > 0.4 && (this.koraka + l.id * 37) % 500 === 0) {
            const a = this.rnd() * 6.2832;
            l.vx += 3 * Math.cos(a); l.vy += 3 * Math.sin(a);
          }
        } else l.mirT = 0;
      }
    }
    if (this.lopte.length > 1) this._lopteMedjusobno();
    for (let i = this.lopte.length - 1; i >= 0; i--) if (this.lopte[i].stanje === 'van') this.lopte.splice(i, 1);
    // гашење кратких „пулсева” за приказ
    const g = 1 - dt * 9;
    for (const o of this.odbojnici) if (o.puls > 0) o.puls *= g;
    for (const p of this.pracke) if (p.puls > 0) p.puls *= g;
    for (const m of this.mete) if (m.puls > 0) m.puls *= g;
    for (const k of this.kapije) if (k.mah > 0) k.mah *= 1 - dt * 5;
    for (const v of this.vracaci) if (v.puls > 0) v.puls *= g;
    if (this.klip && this.klip.puls > 0) this.klip.puls *= g;
  }

  // помери свет за dt секунди стварног времена (целим корацима); враћа број корака
  napred(sek) {
    const n = Math.round(sek / DT);
    for (let i = 0; i < n; i++) this.korak();
    return n;
  }

  uzmiDogadjaje() {
    const d = this.dogadjaji; this.dogadjaji = []; return d;
  }
}

// Сто „Млин” (желудац): изглед. Слике, светлећи уметци у табли, натписи, пањ са вртлогом и Грелиново звонце.
// Распоред и мере су у mlin.js, правила у mlin-pravila.js.

import { STO } from './mlin.js';
import { slikaMrlje } from '../podloga.js';

const g = STO.geo;
const XC = g.XC, M = g.MLIN;
const SL = '../../assets/img/telograd/';
const RAD = Math.PI / 180;

// тачка на правцу ударца ка устима цеви „Грло”, d mm испред уста
const ua = g.USTA.ugao * RAD;
const ispred = (d) => [g.USTA.x - Math.cos(ua) * d, g.USTA.y - Math.sin(ua) * d];
const naPanju = (ugao, r) => [M.x + Math.cos(ugao * RAD) * r, M.y + Math.sin(ugao * RAD) * r];

export const OBROCI = [
  { id: 'dorucak', ime: 'Доручак', natpis: 'ДОРУЧАК', boja: 0xffd23a },
  { id: 'rucak', ime: 'Ручак', natpis: 'РУЧАК', boja: 0xff8a1e },
  { id: 'vecera', ime: 'Вечера', natpis: 'ВЕЧЕРА', boja: 0x9a86ff },
];
export const KASA = 6;            // колико тачака има каша у натпису изнад стола
// лампице каше на ободу пања, редом којим се пале (у смеру вртлога)
export const LAMPE = [192, 175, 158, 141, 124, 56, 43, 30, -9, -22, 278, 262];

const BOJE = {
  kasa: 0xf2e6a0, kiselina: 0xc8ee3a, grlo: 0xff7aa8, zlatna: 0xffc933, bela: 0xdff2ff, zuta: 0xffe04a,
  roze: 0xff5fa2, tirkiz: 0x5ef0ff, ljubicasta: 0xb06cff, narandzasta: 0xff8a1e, crvena: 0xff5a3a, cilibar: 0xffb020,
};

// висина зида пања (mm) на углу ad (степени): позади је виши и изломљен, напред низак, да се вртлог види
export function visinaPanja(ad) {
  const a = ((ad % 360) + 360) % 360;
  if (a > 250 && a < 290) return 30;                                       // чело, на коме виси звонце
  const zub = 1.3 * Math.sin(a * 0.42) + 0.9 * Math.sin(a * 1.13 + 2);
  const iza = Math.max(0, 1 - Math.abs(Math.abs(a - 90) - 48) / 30);
  return 26 + 30 * iza * iza * (3 - 2 * iza) + zub;
}

const a1 = ispred(52);
const VL = naPanju(M.vrata[0], M.rz + 30), VD = naPanju(M.vrata[1], M.rz + 30);   // пред доњим вратима пања
const ZV = [M.x, g.panj.yz - 30];                                                // пред звонцетом
const SLOVA = ['М', 'Л', 'И', 'Н'];

function umeci() {
  const u = [];
  // три оброка, између палица и пања
  [[194, 316], [240, 326], [286, 316]].forEach(([x, y], i) => u.push({ id: 'o_' + OBROCI[i].id, x, y, r: 16, boja: OBROCI[i].boja, natpis: OBROCI[i].natpis, slova: 0.4 }));
  // Вратанца
  u.push({ id: 'vrata', x: 240, y: 374, r: 17, boja: 0xfff1cf, slika: 'donji' });
  // стрелице пред доњим вратима пања
  u.push({ id: 'mlin_l', x: VL[0], y: VL[1], r: 13, oblik: 'strelica', ugao: M.vrata[0] - 180, boja: BOJE.crvena });
  u.push({ id: 'mlin_d', x: VD[0], y: VD[1], r: 13, oblik: 'strelica', ugao: M.vrata[1] - 180, boja: BOJE.crvena });
  // слова М-Л-И-Н испред мета на табли
  g.tabla.M.forEach((m, i) => u.push({ id: 'me_' + 'MLIN'[i], x: m[0] + g.tabla.n[0] * 19, y: m[1] + g.tabla.n[1] * 19, r: 8.5, boja: BOJE.cilibar, natpis: SLOVA[i] }));
  // Грло
  u.push({ id: 'grlo', x: a1[0], y: a1[1], r: 13, oblik: 'strelica', ugao: g.USTA.ugao, boja: BOJE.grlo });
  u.push({ id: 'x2', x: a1[0] - 25, y: a1[1] - 3, r: 8, boja: BOJE.bela, natpis: '×2' });
  // Грелиново звонце
  u.push({ id: 'zvonce', x: ZV[0], y: ZV[1], r: 10, boja: BOJE.zlatna, natpis: '×2', slova: 0.85 });
  u.push({ id: 'dodatna', x: ZV[0] + 27, y: ZV[1] - 6, r: 8.5, boja: BOJE.narandzasta, natpis: '+1', slova: 0.8 });
  // кругови уз ивице (бочне стазе)
  u.push({ id: 'krug_l', x: 28, y: 578, r: 8.5, oblik: 'strelica', ugao: 90, boja: BOJE.ljubicasta });
  u.push({ id: 'krug_d', x: 452, y: 566, r: 8.5, oblik: 'strelica', ugao: 90, boja: BOJE.ljubicasta });
  // стазе код палица
  u.push({ id: 'spas_l', x: 25, y: 212, r: 9, boja: BOJE.zuta }, { id: 'spas_d', x: 455, y: 212, r: 9, boja: BOJE.zuta });
  u.push({ id: 'unutra_l', x: 65.5, y: 236, r: 8, boja: BOJE.bela }, { id: 'unutra_d', x: 414.5, y: 236, r: 8, boja: BOJE.bela });
  // множилац награде
  [[2, 204], [3, 228], [4, 252], [5, 276]].forEach(([n, x]) => u.push({ id: 'x' + n, x, y: 236, r: 8.5, oblik: 'trougao', ugao: 90, boja: BOJE.roze, natpis: n + '×', slova: 0.62, pomak: -1.5 }));
  // штит
  u.push({ id: 'stit', x: 240, y: 178, r: 13.5, boja: BOJE.tirkiz, natpis: 'ШТИТ', slova: 0.46 });
  return u;
}

// млаз слузи низ бочну стазу (бледозелене, сјајне капи)
function sluz(x, X, Y, k, x0, x1, y0, y1) {
  let sm = 77 + Math.round(x0);
  const sl = () => { sm = (sm * 1664525 + 1013904223) >>> 0; return sm / 4294967296; };
  const gr = x.createLinearGradient(0, Y(y1), 0, Y(y0));
  gr.addColorStop(0, 'rgba(214,255,190,0)'); gr.addColorStop(0.2, 'rgba(214,255,190,0.42)'); gr.addColorStop(0.8, 'rgba(198,246,170,0.42)'); gr.addColorStop(1, 'rgba(198,246,170,0)');
  x.fillStyle = gr;
  x.beginPath();
  x.moveTo(X(x0 + 3), Y(y1));
  for (let y = y1; y >= y0; y -= 8) x.lineTo(X(x0 + 3 + 2.5 * Math.sin(y * 0.11)), Y(y));
  for (let y = y0; y <= y1; y += 8) x.lineTo(X(x1 - 3 + 2.5 * Math.sin(y * 0.13 + 1)), Y(y));
  x.closePath(); x.fill();
  for (let i = 0; i < 16; i++) {
    const cx = x0 + 6 + sl() * (x1 - x0 - 12), cy = y0 + 8 + sl() * (y1 - y0 - 16), r = (1.6 + sl() * 3.2) * k;
    const b = x.createRadialGradient(X(cx) - r * 0.3, Y(cy) - r * 0.35, 0, X(cx), Y(cy), r);
    b.addColorStop(0, 'rgba(255,255,255,0.75)'); b.addColorStop(0.5, 'rgba(220,255,200,0.42)'); b.addColorStop(1, 'rgba(170,230,150,0)');
    x.fillStyle = b; x.beginPath(); x.arc(X(cx), Y(cy), r, 0, 7); x.fill();
  }
}

// ---------- слике за вртлог, кору и пару ----------
// Вртлог: каша која се увија ка рупи. Краци се увијају у смеру у ком вртлог носи лопту (казаљка на сату).
function slikaVrtloga(n, op = {}) {
  const c = document.createElement('canvas'); c.width = c.height = n;
  const x = c.getContext('2d'), h = n / 2;
  const krakova = op.krakova ?? 3, zavoj = op.zavoj ?? 5.2;
  if (op.providno) {
    const gr = x.createRadialGradient(h, h, h * 0.2, h, h, h);
    gr.addColorStop(0, 'rgba(150,84,22,0.92)'); gr.addColorStop(0.55, 'rgba(226,160,62,0.7)'); gr.addColorStop(1, 'rgba(240,200,110,0)');
    x.fillStyle = gr;
  } else {
    const gr = x.createRadialGradient(h, h, n * 0.05, h, h, h);
    gr.addColorStop(0, '#5a2606'); gr.addColorStop(0.2, '#b5611a'); gr.addColorStop(0.45, '#e9a63a'); gr.addColorStop(0.8, '#f6d684'); gr.addColorStop(0.94, '#fff2c4'); gr.addColorStop(1, '#d9a85c');
    x.fillStyle = gr;
  }
  x.beginPath(); x.arc(h, h, h, 0, 7); x.fill();
  x.lineCap = 'round'; x.lineJoin = 'round';
  const krak = (f0, deb, boja, od = 0.98, doo = 0.1) => {
    x.beginPath();
    for (let i = 0; i <= 90; i++) {
      const u = i / 90, r = h * (od - (od - doo) * u), th = f0 - u * zavoj;
      const px = h + r * Math.cos(th), py = h - r * Math.sin(th);
      if (i) x.lineTo(px, py); else x.moveTo(px, py);
    }
    x.lineWidth = deb; x.strokeStyle = boja; x.stroke();
  };
  for (let k = 0; k < krakova; k++) {
    const f0 = k / krakova * Math.PI * 2;
    krak(f0, n * 0.06, 'rgba(104,46,8,0.62)');
    krak(f0 + 0.17, n * 0.026, 'rgba(255,248,214,0.92)');
    krak(f0 + 1.0, n * 0.014, 'rgba(130,66,14,0.45)', 0.9, 0.2);
  }
  // мрвице које вртлог носи
  let sm = op.seme ?? 31;
  const sl = () => { sm = (sm * 1664525 + 1013904223) >>> 0; return sm / 4294967296; };
  for (let i = 0; i < (op.mrvica ?? 46); i++) {
    const a = sl() * 7, r = h * (0.22 + 0.72 * Math.sqrt(sl())), v = n * (0.006 + 0.012 * sl());
    x.fillStyle = sl() > 0.45 ? 'rgba(255,250,224,0.85)' : 'rgba(176,98,28,0.7)';
    x.beginPath(); x.ellipse(h + Math.cos(a) * r, h + Math.sin(a) * r, v * 1.7, v, -a + 1.2, 0, 7); x.fill();
  }
  return c;
}

function slikaKore(sir = 256, vis = 128) {
  const c = document.createElement('canvas'); c.width = sir; c.height = vis;
  const x = c.getContext('2d');
  const gr = x.createLinearGradient(0, 0, 0, vis);
  gr.addColorStop(0, '#c98a4c'); gr.addColorStop(0.5, '#a9692f'); gr.addColorStop(1, '#6e3c16');
  x.fillStyle = gr; x.fillRect(0, 0, sir, vis);
  let sm = 5;
  const sl = () => { sm = (sm * 1664525 + 1013904223) >>> 0; return sm / 4294967296; };
  for (let i = 0; i < 70; i++) {
    const px = sl() * sir, d = 1 + sl() * 3.4;
    x.strokeStyle = sl() > 0.4 ? `rgba(70,34,10,${0.25 + sl() * 0.4})` : `rgba(240,190,120,${0.12 + sl() * 0.2})`;
    x.lineWidth = d; x.beginPath(); x.moveTo(px, -4);
    x.bezierCurveTo(px + (sl() - 0.5) * 16, vis * 0.3, px + (sl() - 0.5) * 16, vis * 0.7, px + (sl() - 0.5) * 12, vis + 4); x.stroke();
  }
  return c;
}

// ---------- зид пања: лук од a0 до a1 (степени), извучен у висину visinaPanja ----------
function zidPanja(T, a0, a1) {
  const N = Math.max(6, Math.round((a1 - a0) / 2.5));
  const RU = M.rz - M.deb, RS = M.rz + M.deb;
  const delovi = { kora: { p: [], uv: [], i: [], n: 4 }, vrh: { p: [], uv: [], i: [], n: 2 }, unutra: { p: [], uv: [], i: [], n: 3 } };
  const V = (o, t, u, v) => { o.p.push(t[0], t[2], -t[1]); o.uv.push(u, v); };
  for (let i = 0; i <= N; i++) {
    const ad = a0 + (a1 - a0) * i / N, a = ad * RAD, c = Math.cos(a), s = Math.sin(a), h = visinaPanja(ad);
    const kv = 2.2 * Math.sin(a * 7) + 1.4 * Math.sin(a * 13 + 1);          // квргав обод при дну, као жиле
    const t = (r, z) => [M.x + c * r, M.y + s * r, z];
    const u = a * RS / 52;
    V(delovi.kora, t(RS + 8 + kv, 0), u, 0); V(delovi.kora, t(RS + 3 + kv * 0.4, h * 0.42), u, 0.45); V(delovi.kora, t(RS + 0.5, h - 1.4), u, 0.92); V(delovi.kora, t(RS - 0.7, h), u, 1);
    V(delovi.vrh, t(RS - 0.7, h), u, 1); V(delovi.vrh, t(RU + 0.7, h), u, 0);
    V(delovi.unutra, t(RU + 0.7, h), u, 1); V(delovi.unutra, t(RU, h - 1.4), u, 0.9); V(delovi.unutra, t(RU, 0), u, 0);
    if (i) for (const o of Object.values(delovi)) {
      const b0 = (i - 1) * o.n, b1 = i * o.n;
      for (let k = 0; k < o.n - 1; k++) o.i.push(b0 + k, b1 + k, b0 + k + 1, b1 + k, b1 + k + 1, b0 + k + 1);
    }
  }
  const geo = (o) => {
    const q = new T.BufferGeometry();
    q.setAttribute('position', new T.Float32BufferAttribute(o.p, 3));
    q.setAttribute('uv', new T.Float32BufferAttribute(o.uv, 2));
    q.setIndex(o.i); q.computeVertexNormals();
    return q;
  };
  return { kora: geo(delovi.kora), vrh: geo(delovi.vrh), unutra: geo(delovi.unutra) };
}

export const IZGLED = {
  id: 'mlin',
  podloga: { velika: 'slike/mlin-podloga.webp', mala: 'slike/mlin-podloga-m.webp' },
  slike: {
    zadnja: SL + 'slagalice/mlin-m.webp',
    mesto_donji: SL + 'mesto-donji.webp',
  },
  boje: BOJE,
  umeci: umeci(),
  natpisi: [
    { x: a1[0] + 33, y: a1[1] - 2, tekst: 'ГРЛО', vel: 8 },
    { x: 240, y: 400, tekst: 'ВРАТАНЦА', vel: 6, boja: '#ffe28a' },
    { x: ZV[0] - 2, y: ZV[1] - 17, tekst: 'ГРЕЛИНОВО ЗВОНЦЕ', vel: 5.2 },
    { x: VL[0] - 27, y: VL[1] + 14, tekst: 'МЛИН', vel: 7 }, { x: VD[0] + 27, y: VD[1] + 14, tekst: 'МЛИН', vel: 7 },
    { x: 240, y: 716, tekst: 'КИСЕЛИНА', vel: 6.2, boja: '#f4ffd0' },
    { x: 64, y: 762, tekst: 'ТОЧАК', vel: 6, ugao: 90 },
    { x: 28, y: 668, tekst: 'СЛУЗ', vel: 5.4, ugao: 90, boja: '#efffd8' }, { x: 452, y: 668, tekst: 'СЛУЗ', vel: 5.4, ugao: 90, boja: '#efffd8' },
    { x: 25, y: 196, tekst: 'СПАС', vel: 5 }, { x: 455, y: 196, tekst: 'СПАС', vel: 5 },
  ],
  // слуз у бочним стазама (тамо лопта успори) и сенка око пања
  podlogaCrtez(x, { X, Y, k, sto }) {
    for (const u of sto.usporivaci || []) sluz(x, X, Y, k, u.x0, u.x1, u.y0, u.y1);
    const cx = X(M.x), cy = Y(M.y), r0 = (M.rz + 2) * k, r1 = (M.rz + 34) * k;
    const sen = x.createRadialGradient(cx, cy, r0, cx, cy, r1);
    sen.addColorStop(0, 'rgba(40,18,6,0.62)'); sen.addColorStop(0.35, 'rgba(40,18,6,0.28)'); sen.addColorStop(1, 'rgba(40,18,6,0)');
    x.fillStyle = sen; x.beginPath(); x.arc(cx, cy, r1, 0, 7); x.fill();
    // дно пања: тамно дрво, да се испод вртлога нигде не види цртеж
    x.fillStyle = '#5a3212'; x.beginPath(); x.arc(cx, cy, (M.rz + 3) * k, 0, 7); x.fill();
  },
  cevi: [
    { ime: 'grlo', tacke: g.GRLO, isecak: [0, 9], boja: 0xff8fb4, otvorDo: 110 },
    // изнад пања Грло прелази у жичану спиралу, да се лопта и вртлог испод ње виде
    { ime: 'grlo_sp', tacke: g.GRLO, isecak: [9, g.GRLO.length - 1], vrsta: 'zica', nozica: 0, obruc: 46, od: 2 },
    { ime: 'oluk', tacke: g.OLUK, vrsta: 'zica' },
    { ime: 'oluk_usta', tacke: g.OLUK, isecak: [0, 1], boja: 0xffc46a },
    { ime: 'izlaz', tacke: g.VRATA, boja: 0xffd86b },
    { ime: 'dolazak', tacke: g.DOL, boja: 0xffd86b },
  ],
  balon: { boja: 0xc4ea3c, sij: [0.86, 1, 0.45] },      // одбојници су мехурићи киселине
  mete: { sve: { boja: 0xffb020, sjaj: 0xff9a00 }, zvonce: { boja: 0xffd84a, sjaj: 0xffc020 } },
  blicevi: { baloni: [240, 800, 70, 0xd6ff5a], srce: [M.x, M.y, 95, 0xffb040], levo: [110, 610, 90, 0xff7aa8], desno: [404, 540, 90, 0xffd23a] },
  aura: { boja: 0xffc21a, lopta: [0.14, 0.09, 0.004] },  // глад: лопта засија златно
  zadnjaTabla: { naslov: 'МЛИН', podnaslov: 'желудац Телограда' },
  kecelja: {
    naslov: 'МЛИН', ispod: 'Телоград флипер · желудац', boja: 0x6e3a12,
    kartice: [
      { naslov: 'КАКО СЕ ИГРА', redovi: ['Цев Грло или врата пања: залогај је у Млину.', 'Мехурићи, точак, слова и вртлог мељу.', 'Каша готова: погоди Млин. Три оброка отварају Вратанца.', 'Прогутану лопту олук враћа на десну палицу.'] },
      { naslov: 'НАГРАДЕ', redovi: ['Оброк: 5.000, 10.000, 15.000.', 'Вратанца: 25.000 и пут у Доњи град.', 'М-Л-И-Н: Пун Млин са две лопте, џекпот у вртлогу.', 'Грелиново звонце: глад, сви поени ×2.'] },
    ],
  },
  // мотив на пластици изнад праћки: вртлог Млина и три мрвице
  plastika(x, { tacke }) {
    const [T, BL, BR] = tacke;
    const dno = [(BL[0] + BR[0]) / 2, (BL[1] + BR[1]) / 2];
    const ux = T[0] - dno[0], uy = T[1] - dno[1], d = Math.hypot(ux, uy), ax = ux / d, ay = uy / d, nx = -ay, ny = ax;
    const sir = Math.hypot(BR[0] - BL[0], BR[1] - BL[1]);
    const tacka = (t, o) => [dno[0] + ax * d * t + nx * o, dno[1] + ay * d * t + ny * o];
    const c = tacka(0.3, 0), R0 = sir * 0.27;
    x.lineCap = 'round'; x.lineJoin = 'round';
    for (const [deb, boja] of [[4.4, 'rgba(110,60,10,0.28)'], [2.3, '#c7781c']]) {
      x.beginPath();
      for (let i = 0; i <= 60; i++) { const a = i / 60 * Math.PI * 4.6, r = R0 * (1 - i / 66); const px = c[0] + Math.cos(a) * r, py = c[1] + Math.sin(a) * r; if (i) x.lineTo(px, py); else x.moveTo(px, py); }
      x.lineWidth = deb; x.strokeStyle = boja; x.stroke();
    }
    for (const [t, o, r] of [[0.58, 0.05, 3.4], [0.68, -0.05, 2.6], [0.77, 0.02, 2.0]]) {
      const p = tacka(t, o * sir);
      x.beginPath(); x.arc(p[0], p[1], r, 0, 7); x.fillStyle = 'rgba(255,214,90,0.8)'; x.fill();
      x.lineWidth = 0.9; x.strokeStyle = 'rgba(140,80,10,0.85)'; x.stroke();
    }
  },

  // Пањ са вртлогом (главни призор стола), лампице каше на ободу, пара, Грелиново звонце и табла са словима.
  ukrasi(c) {
    const { T, G, sto, mat } = c;
    const P = G.P;
    // ----- зид пања -----
    const kt = new T.CanvasTexture(slikaKore()); kt.colorSpace = T.SRGBColorSpace; kt.wrapS = T.RepeatWrapping; kt.anisotropy = 4;
    const kora = new T.MeshStandardMaterial({ map: kt, roughness: 0.86, metalness: 0, side: T.DoubleSide });
    const rez = new T.MeshStandardMaterial({ color: 0xf0d29a, roughness: 0.75, metalness: 0, side: T.DoubleSide });
    const iznutra = new T.MeshStandardMaterial({ color: 0xa8713a, roughness: 0.6, metalness: 0, side: T.DoubleSide });
    for (const [a0, a1] of g.panj.lukovi) {
      const z = zidPanja(T, a0, a1);
      const m1 = new T.Mesh(z.kora, kora), m2 = new T.Mesh(z.vrh, rez), m3 = new T.Mesh(z.unutra, iznutra);
      m1.castShadow = m1.receiveShadow = true; m3.receiveShadow = true;
      sto.add(m1, m2, m3);
      // довратници: заобљени стубови на крајевима зида
      for (const a of [a0, a1]) {
        const p = naPanju(a, M.rz), h = visinaPanja(a) + 2;
        const stub = new T.Mesh(G.spoji([G.valjak(p, M.deb + 2.2, h, 0, 16, M.deb + 1.5), G.kugla(p, M.deb + 1.5, h, 12)]), kora);
        stub.castShadow = true;
        sto.add(stub);
      }
    }
    // ----- вртлог: два слоја каше која се окрећу око рупе -----
    const slika = (op) => { const t = new T.CanvasTexture(slikaVrtloga(512, op)); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; };
    const t1 = slika({ krakova: 3, zavoj: 5.2 }), t2 = slika({ krakova: 2, zavoj: 6.4, providno: true, seme: 77, mrvica: 18 });
    const vm1 = new T.MeshPhysicalMaterial({ map: t1, roughness: 0.32, metalness: 0, clearcoat: 0.8, clearcoatRoughness: 0.2, emissive: 0xffb040, emissiveMap: t1, emissiveIntensity: 0.05, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
    const vm2 = new T.MeshPhysicalMaterial({ map: t2, transparent: true, depthWrite: false, roughness: 0.28, clearcoat: 0.8, clearcoatRoughness: 0.2, emissive: 0xffa030, emissiveMap: t2, emissiveIntensity: 0.12, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 });
    const RV = M.rz - M.deb - 0.4;
    const v1 = new T.Mesh(new T.RingGeometry(M.r + 1.6, RV, 72, 1).rotateX(-Math.PI / 2), vm1);
    const v2 = new T.Mesh(new T.RingGeometry(M.r + 1.6, RV * 0.6, 56, 1).rotateX(-Math.PI / 2), vm2);
    v1.position.copy(P(M.x, M.y, 0.1)); v2.position.copy(P(M.x, M.y, 0.2));
    v1.receiveShadow = true; v2.renderOrder = 1;
    sto.add(v1, v2);
    // ----- лампице каше на ободу -----
    const stakloL = new T.SphereGeometry(4.4, 16, 12);
    const lampe = LAMPE.map((a) => {
      const p = naPanju(a, M.rz), h = visinaPanja(a);
      const m = new T.MeshStandardMaterial({ color: 0x5a4522, roughness: 0.3, metalness: 0, emissive: 0xffe08a, emissiveIntensity: 0.04 });
      const l = new T.Mesh(stakloL, m);
      l.position.copy(P(p[0], p[1], h + 3));
      const grlo = new T.Mesh(new T.CylinderGeometry(3.3, 3.8, 1.8, 12), mat.hrom);
      grlo.position.copy(P(p[0], p[1], h + 0.6));
      sto.add(l, grlo);
      return m;
    });
    // ----- пара изнад вртлога -----
    const paraT = new T.CanvasTexture(slikaMrlje(128, 'rgba(255,255,255,0.8)', 'rgba(255,255,255,0)', 0.1));
    const pare = [0, 1, 2, 3, 4].map((i) => {
      const m = new T.SpriteMaterial({ map: paraT, color: 0xfff4dc, transparent: true, opacity: 0, depthWrite: false });
      const s = new T.Sprite(m);
      s.renderOrder = 5;
      sto.add(s);
      return { s, m, faza: i / 5, ox: [-24, 18, -6, 30, -34][i], oy: [10, -14, 26, 8, -8][i] };
    });
    // ----- уста олука: бакарна капа из које прогутана лопта излази на жичану шину -----
    const bakar = new T.MeshStandardMaterial({ color: 0xd98a4a, metalness: 1, roughness: 0.28 });
    const o0 = g.OLUK[0];
    const kapa = new T.Mesh(new T.SphereGeometry(17.4, 24, 16), bakar);
    kapa.position.copy(P(o0[0] - 3, o0[1] - 1.5, o0[2]));
    kapa.castShadow = true;
    sto.add(kapa);
    // ----- Грелиново звонце: виси са чела пања, зањише се кад га лопта погоди -----
    const zlato = new T.MeshStandardMaterial({ color: 0xffc83a, metalness: 1, roughness: 0.22, emissive: 0xffa000, emissiveIntensity: 0.05 });
    const zy = g.panj.yz - 2;                       // мало испред мете
    const drzac = new T.Group();
    drzac.position.copy(P(M.x, zy, 58));
    const kupa = new T.Mesh(new T.CylinderGeometry(3.4, 11, 14, 24, 1, true), zlato);
    kupa.position.y = -9;
    const kapica = new T.Mesh(new T.SphereGeometry(3.6, 16, 10), zlato);
    kapica.position.y = -2;
    const klatno = new T.Mesh(new T.SphereGeometry(2.7, 12, 8), mat.hrom);
    klatno.position.y = -17;
    kupa.castShadow = true;
    drzac.add(kupa, kapica, klatno);
    const ruka = new T.Mesh(G.spoji([
      G.sipka([M.x, M.y - M.rz, 30], [M.x, M.y - M.rz, 60], 1.5, 8),
      G.sipka([M.x, M.y - M.rz, 60], [M.x, zy, 60], 1.5, 8),
    ]), mat.hrom);
    sto.add(drzac, ruka);
    // ----- табла са словима: дрвени кров на острву -----
    const tb = g.tabla;
    const krov = new T.Mesh(G.ploca([tb.DOLE, tb.VRH, tb.IZA], 24.6), new T.MeshStandardMaterial({ color: 0xb87434, roughness: 0.7, side: T.DoubleSide }));
    krov.castShadow = true;
    sto.add(krov);

    let zamah = 0, ugao2 = 0, poslednji = 0;
    return {
      korak(stanje) {
        const st = stanje.st || {}, dt = stanje.dt || 1 / 60, t = stanje.t || 0, p = stanje.puls || 0, b = stanje.blicSrca || 0;
        const vr = st.vrtlog || { ugao: t * -2.5, omega: -2.5 };
        v1.rotation.y = vr.ugao;
        ugao2 += (vr.ugao - poslednji) * 0.55; poslednji = vr.ugao;
        v2.rotation.y = vr.ugao + ugao2;
        const jako = Math.min(1, Math.abs(vr.omega) / 14), melje = st.melje || 0;
        vm1.emissiveIntensity = 0.04 + 0.07 * melje + 0.04 * p + 0.3 * b;
        vm2.emissiveIntensity = 0.04 + 0.1 * melje + 0.3 * b;
        // лампице: пале се редом док се каша пуни; кад је готова, трепере; отворена Вратанца: светло трчи укруг
        const pun = (st.kasa ?? 0) * LAMPE.length;
        lampe.forEach((m, i) => {
          let v = pun >= i + 1 ? 1 : pun > i ? 0.4 : 0.03;
          if (st.trci) v = ((t * st.trci - i / LAMPE.length) % 1 + 1) % 1 < 0.3 ? 1 : 0.1;
          else if ((st.kasa ?? 0) >= 1) v = 0.55 + 0.45 * Math.sin(t * 14 + i * 0.9);
          m.emissiveIntensity = 0.03 + 1.15 * v + 0.25 * b;
        });
        // пара: лењо се диже, гушћа док Млин меље
        for (const q of pare) {
          const u = (t * (0.16 + 0.14 * jako) + q.faza) % 1;
          q.s.position.copy(P(M.x + q.ox * (1 - u * 0.5), M.y + q.oy * (1 - u * 0.5), 26 + u * 100));
          const vel = 36 + 62 * u; q.s.scale.set(vel, vel, 1);
          q.m.opacity = (0.08 + 0.14 * melje + 0.12 * b) * Math.sin(Math.PI * u) ** 1.5;
        }
        zamah = Math.max(zamah * Math.exp(-dt * 2.2), st.zvono || 0);
        drzac.rotation.z = Math.sin(t * 17) * 0.5 * zamah;
        zlato.emissiveIntensity = 0.05 + 0.9 * zamah + 0.25 * (st.glad || 0);
      },
    };
  },
};

export default IZGLED;

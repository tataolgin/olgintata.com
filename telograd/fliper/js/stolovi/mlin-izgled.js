// Сто „Млин” (желудац): изглед. Слике, светлећи уметци у табли, натписи, млинско камење и Грелиново звонце.
// Распоред и мере су у mlin.js, правила у mlin-pravila.js.

import { STO } from './mlin.js';

const g = STO.geo;
const XC = g.XC;
const og = (p) => [2 * XC - p[0], p[1]];
const SL = '../../assets/img/telograd/';

// тачка на правцу ударца ка устима цеви „Грло”, d mm испред уста
const ua = g.USTA.ugao * Math.PI / 180;
const ispred = (d) => [g.USTA.x - Math.cos(ua) * d, g.USTA.y - Math.sin(ua) * d];
const ml = g.mlin, zv = g.zvonce;
const predMetom = (M, n, d) => [M[0] + n[0] * d, M[1] + n[1] * d];

export const OBROCI = [
  { id: 'dorucak', ime: 'Доручак', natpis: 'ДОРУЧАК', boja: 0xffd23a },
  { id: 'rucak', ime: 'Ручак', natpis: 'РУЧАК', boja: 0xff8a1e },
  { id: 'vecera', ime: 'Вечера', natpis: 'ВЕЧЕРА', boja: 0x9a86ff },
];
export const KASA = 6;            // колико светала има стуб каше

const BOJE = {
  kasa: 0xf2e6a0, kiselina: 0xc8ee3a, grlo: 0xff7aa8, zlatna: 0xffc933, bela: 0xdff2ff, zuta: 0xffe04a,
  roze: 0xff5fa2, tirkiz: 0x5ef0ff, ljubicasta: 0xb06cff, narandzasta: 0xff8a1e, crvena: 0xff5a3a, cilibar: 0xffb020,
};

function umeci() {
  const u = [];
  // три оброка
  [196, 240, 284].forEach((x, i) => u.push({ id: 'o_' + OBROCI[i].id, x, y: 296, r: 16, boja: OBROCI[i].boja, natpis: OBROCI[i].natpis, slova: 0.4 }));
  // стуб каше: пуни се док Млин меље
  for (let i = 0; i < KASA; i++) u.push({ id: 'kasa' + i, x: 240, y: 470 + i * 30, r: 7.5, boja: BOJE.kasa });
  // Млин и Вратанца
  u.push({ id: 'mlin', x: 240, y: 664, r: 13, oblik: 'strelica', ugao: 90, boja: BOJE.crvena });
  u.push({ id: 'vrata', x: 240, y: 716, r: 17, boja: 0xfff1cf, slika: 'donji' });
  // слова М-Л-И-Н испред мета
  const m1 = predMetom(ml.M1, ml.n, 19), m2 = predMetom(ml.M2, ml.n, 19);
  u.push({ id: 'me_M', x: m1[0], y: m1[1], r: 8, boja: BOJE.cilibar, natpis: 'М' });
  u.push({ id: 'me_L', x: m2[0], y: m2[1], r: 8, boja: BOJE.cilibar, natpis: 'Л' });
  u.push({ id: 'me_I', x: og(m2)[0], y: m2[1], r: 8, boja: BOJE.cilibar, natpis: 'И' });
  u.push({ id: 'me_N', x: og(m1)[0], y: m1[1], r: 8, boja: BOJE.cilibar, natpis: 'Н' });
  // Грло
  const a1 = ispred(52);
  u.push({ id: 'grlo', x: a1[0], y: a1[1], r: 13, oblik: 'strelica', ugao: g.USTA.ugao, boja: BOJE.grlo });
  u.push({ id: 'x2', x: a1[0] - 24, y: a1[1] + 2, r: 8, boja: BOJE.bela, natpis: '×2' });
  // Грелиново звонце
  const z1 = predMetom(zv.m, zv.n, 20);
  u.push({ id: 'zvonce', x: z1[0], y: z1[1], r: 10, boja: BOJE.zlatna, natpis: '×2', slova: 0.85 });
  u.push({ id: 'dodatna', x: z1[0] + 25, y: z1[1] - 9, r: 8.5, boja: BOJE.narandzasta, natpis: '+1', slova: 0.8 });
  // кругови уз ивице (бочне стазе)
  u.push({ id: 'krug_l', x: 28, y: 578, r: 8.5, oblik: 'strelica', ugao: 90, boja: BOJE.ljubicasta });
  u.push({ id: 'krug_d', x: 452, y: 578, r: 8.5, oblik: 'strelica', ugao: 90, boja: BOJE.ljubicasta });
  // стазе код палица
  u.push({ id: 'spas_l', x: 25, y: 212, r: 9, boja: BOJE.zuta }, { id: 'spas_d', x: 455, y: 212, r: 9, boja: BOJE.zuta });
  u.push({ id: 'unutra_l', x: 65.5, y: 236, r: 8, boja: BOJE.bela }, { id: 'unutra_d', x: 414.5, y: 236, r: 8, boja: BOJE.bela });
  // множилац награде
  [[2, 204], [3, 228], [4, 252], [5, 276]].forEach(([n, x]) => u.push({ id: 'x' + n, x, y: 236, r: 8.5, oblik: 'trougao', ugao: 90, boja: BOJE.roze, natpis: n + '×', slova: 0.62, pomak: -1.5 }));
  // штит
  u.push({ id: 'stit', x: 240, y: 178, r: 13.5, boja: BOJE.tirkiz, natpis: 'ШТИТ', slova: 0.46 });
  return u;
}

const a1 = ispred(52), z1 = predMetom(zv.m, zv.n, 20);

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
    { x: a1[0] + 31, y: a1[1] + 1, tekst: 'ГРЛО', vel: 8 },
    { x: 240, y: 448, tekst: 'КАША', vel: 6.5 },
    { x: 240, y: 689, tekst: 'МЛИН', vel: 7 },
    { x: 240, y: 744, tekst: 'ВРАТАНЦА', vel: 6, boja: '#ffe28a' },
    { x: z1[0] + 14, y: z1[1] - 27, tekst: 'ГРЕЛИНОВО ЗВОНЦЕ', vel: 5.2 },
    { x: 240, y: 938, tekst: 'КИСЕЛИНА', vel: 6.2 },
    { x: 64, y: 762, tekst: 'ТОЧАК', vel: 6, ugao: 90 },
    { x: 28, y: 668, tekst: 'СЛУЗ', vel: 5.4, ugao: 90, boja: '#efffd8' }, { x: 452, y: 668, tekst: 'СЛУЗ', vel: 5.4, ugao: 90, boja: '#efffd8' },
    { x: 25, y: 196, tekst: 'СПАС', vel: 5 }, { x: 455, y: 196, tekst: 'СПАС', vel: 5 },
  ],
  // слуз на зиду Млина, у бочним стазама (тамо лопта успори)
  podlogaCrtez(x, { X, Y, k, sto }) {
    for (const u of sto.usporivaci || []) {
      if (!u.a) { sluz(x, X, Y, k, u.x0, u.x1, u.y0, u.y1); continue; }
      // трака слузи дуж вођице и горње палице: низ капи
      const dx = u.b[0] - u.a[0], dy = u.b[1] - u.a[1], d = Math.hypot(dx, dy), nx = -dy / d, ny = dx / d, gore = ny > 0 ? 1 : -1;
      for (let i = 0; i <= 9; i++) {
        const t = i / 9, r = (5.5 + 3 * Math.sin(i * 2.1)) * k;
        const cx = X(u.a[0] + dx * t + nx * gore * 15), cy = Y(u.a[1] + dy * t + ny * gore * 15);
        const b = x.createRadialGradient(cx - r * 0.3, cy - r * 0.35, 0, cx, cy, r * 1.25);
        b.addColorStop(0, 'rgba(255,255,255,0.6)'); b.addColorStop(0.45, 'rgba(214,255,190,0.42)'); b.addColorStop(1, 'rgba(170,230,150,0)');
        x.fillStyle = b; x.beginPath(); x.arc(cx, cy, r * 1.25, 0, 7); x.fill();
      }
    }
  },
  cevi: [
    { ime: 'grlo', tacke: g.GRLO, boja: 0xff8fb4, otvorDo: 110 },
    { ime: 'izlaz', tacke: g.VRATA, boja: 0xffd86b },
    { ime: 'dolazak', tacke: g.DOL, boja: 0xffd86b },
  ],
  balon: { boja: 0xc4ea3c, sij: [0.86, 1, 0.45] },      // одбојници су мехурићи киселине
  mete: { sve: { boja: 0xffb020, sjaj: 0xff9a00 }, zvonce: { boja: 0xffd84a, sjaj: 0xffc020 } },
  blicevi: { baloni: [240, 940, 70, 0xd6ff5a], srce: [240, 790, 90, 0xffa030], levo: [150, 560, 90, 0xff7aa8], desno: [330, 470, 90, 0xffd23a] },
  aura: { boja: 0xffc21a, lopta: [0.14, 0.09, 0.004] },  // глад: лопта засија златно
  zadnjaTabla: { naslov: 'МЛИН', podnaslov: 'желудац Телограда' },
  kecelja: {
    naslov: 'МЛИН', ispod: 'Телоград флипер · желудац', boja: 0x6e3a12,
    kartice: [
      { naslov: 'КАКО СЕ ИГРА', redovi: ['Цев Грло или рупа Млина: залогај је у Млину.', 'Мехурићи, точак и слова М-Л-И-Н мељу.', 'Каша готова: погоди Млин. Три оброка отварају Вратанца.', 'Горње палице раде на исте тастере као доње.'] },
      { naslov: 'НАГРАДЕ', redovi: ['Оброк: 5.000, 10.000, 15.000.', 'Вратанца: 25.000 и пут у Доњи град.', 'М-Л-И-Н: Пун Млин са две лопте, џекпот у рупи.', 'Грелиново звонце: глад, сви поени ×2.'] },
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

  // Млинско камење на крилима (окреће се док Млин меље) и Грелиново звонце на свом острву.
  ukrasi(c) {
    const { T, G, sto } = c;
    // шара камена: жлебови од средине ка ободу
    const n = 256, pl = document.createElement('canvas'); pl.width = pl.height = n;
    const x = pl.getContext('2d');
    const gr = x.createRadialGradient(n / 2, n / 2, 8, n / 2, n / 2, n / 2);
    gr.addColorStop(0, '#d8c8a8'); gr.addColorStop(0.75, '#bfae8c'); gr.addColorStop(1, '#9c8c6e');
    x.fillStyle = gr; x.beginPath(); x.arc(n / 2, n / 2, n / 2, 0, 7); x.fill();
    let sm = 99; const sl = () => { sm = (sm * 1664525 + 1013904223) >>> 0; return sm / 4294967296; };
    for (let i = 0; i < 900; i++) { const a = sl() * 7, r = Math.sqrt(sl()) * n / 2; x.fillStyle = sl() > 0.5 ? 'rgba(255,255,255,0.10)' : 'rgba(60,40,20,0.10)'; x.fillRect(n / 2 + Math.cos(a) * r, n / 2 + Math.sin(a) * r, 2, 2); }
    x.strokeStyle = 'rgba(70,50,30,0.7)'; x.lineWidth = 5; x.lineCap = 'round';
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4;
      x.beginPath(); x.moveTo(n / 2 + Math.cos(a) * 26, n / 2 + Math.sin(a) * 26);
      x.quadraticCurveTo(n / 2 + Math.cos(a + 0.35) * 80, n / 2 + Math.sin(a + 0.35) * 80, n / 2 + Math.cos(a + 0.5) * 118, n / 2 + Math.sin(a + 0.5) * 118); x.stroke();
    }
    x.fillStyle = '#3a2a1a'; x.beginPath(); x.arc(n / 2, n / 2, 18, 0, 7); x.fill();
    const tex = new T.CanvasTexture(pl); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 4;
    const bok = new T.MeshStandardMaterial({ color: 0xa89878, roughness: 0.85, metalness: 0 });
    const lice = new T.MeshStandardMaterial({ map: tex, roughness: 0.8, metalness: 0 });
    const hrom = c.mat.hrom;
    const sredina = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
    const kamenje = [sredina(ml.spolja, ml.kl), og(sredina(ml.spolja, ml.kl))].map((p, i) => {
      const k = new T.Mesh(new T.CylinderGeometry(21, 21, 9, 40), [bok, lice, bok]);
      k.position.copy(G.P(p[0], p[1] + 3, 31.5)); k.castShadow = true;
      const osa = new T.Mesh(new T.CylinderGeometry(3, 3, 14, 12), hrom);
      osa.position.copy(G.P(p[0], p[1] + 3, 37));
      sto.add(k, osa);
      return { k, smer: i ? -1 : 1 };
    });
    // звонце: мала златна купа на стубићу, зањише се кад га лопта погоди
    const zc = [(zv.A[0] + zv.B[0] + zv.C[0]) / 3, (zv.A[1] + zv.B[1] + zv.C[1]) / 3];
    const zlato = new T.MeshStandardMaterial({ color: 0xffc83a, metalness: 1, roughness: 0.22, emissive: 0xffa000, emissiveIntensity: 0.05 });
    const drzac = new T.Group();
    drzac.position.copy(G.P(zc[0], zc[1], 52));
    const kupa = new T.Mesh(new T.CylinderGeometry(3.2, 10.5, 13, 24, 1, true), zlato);
    kupa.position.y = -8;
    const kapa = new T.Mesh(new T.SphereGeometry(3.4, 16, 10), zlato);
    kapa.position.y = -1.6;
    const klatno = new T.Mesh(new T.SphereGeometry(2.6, 12, 8), hrom);
    klatno.position.y = -15.5;
    kupa.castShadow = true;
    drzac.add(kupa, kapa, klatno);
    const stub = new T.Mesh(new T.CylinderGeometry(1.5, 1.5, 28, 8), hrom);
    stub.position.copy(G.P(zc[0], zc[1], 38));
    sto.add(drzac, stub);
    let ugao = 0, zamah = 0;
    return {
      korak(stanje) {
        const st = stanje.st || {}, dt = stanje.dt || 1 / 60;
        ugao += dt * (0.5 + 6.5 * (st.melje || 0));
        for (const q of kamenje) q.k.rotation.y = ugao * q.smer;
        zamah = Math.max(zamah * Math.exp(-dt * 2.2), st.zvono || 0);
        drzac.rotation.z = Math.sin(stanje.t * 17) * 0.5 * zamah;
        zlato.emissiveIntensity = 0.05 + 0.9 * zamah + 0.25 * (st.glad || 0);
      },
    };
  },
};

export default IZGLED;

// Сто „Доњи град” (црева): изглед. Слике, светлећи уметци, натписи, цев „Црево”, труба, лук Капије и бели Гутач.
// Распоред и мере су у donji.js, правила у donji-pravila.js.
//
// Клупа са пет Становника је нацртана на подлози (са мапе Телограда). Становници се не праве поново у 3D:
// сваки има своје светло, које га обасја у његовој боји. Рупа „Клупа” је слободно место међу њима.

import { STO } from './donji.js';

const g = STO.geo;
const XC = g.XC, ST = g.straza, LN = g.lanci;
const SL = '../../assets/img/telograd/';
const RAD = Math.PI / 180;
const rupa = (id) => STO.rupe.find((r) => r.id === id);
const KL = rupa('klupa'), TR = rupa('truba'), KA = rupa('kapija');
const GUTAC = STO.odbojnici.find((o) => o.id === 'gutac');

// тачка на правцу ударца ка устима цеви „Црево”, d mm испред уста
const ua = g.USTA.ugao * RAD;
const ispred = (d) => [g.USTA.x - Math.cos(ua) * d, g.USTA.y - Math.sin(ua) * d];

// пет Становника на клупи, слева надесно: где седе на слици и које су боје
export const STANOVNICI = [
  { x: 128, y: 819, boja: 0x8fe060 }, { x: 194, y: 827, boja: 0xa493ff }, { x: 276, y: 827, boja: 0xff7a50 },
  { x: 344, y: 814, boja: 0xb4ec70 }, { x: 413, y: 796, boja: 0xff8fd8 },
];
export const PERLI = 6;             // колико тачака има ниска у натпису изнад стола

const BOJE = {
  crevo: 0xff8fb4, zlatna: 0xffc933, bela: 0xdff2ff, zuta: 0xffe04a, roze: 0xff5fa2, tirkiz: 0x5ef0ff,
  ljubicasta: 0xb06cff, narandzasta: 0xff8a1e, crvena: 0xff5a3a, cilibar: 0xffb020, kamen: 0xfff1cf,
};

// ниска на средини стола: перле висе о концу од Ланаца ка Цреву и пале се једна по једна
const BOJE_PERLI = [0xffd23a, 0xff5a8c, 0x5ec8ff, 0xa6e84a, 0xff8a3a, 0xc07cff, 0x4af0d0];
export const NISKA_STO = BOJE_PERLI.map((boja, i) => {
  const t = i / (BOJE_PERLI.length - 1) * 2 - 1;      // од -1 до 1
  return { x: 236 + t * 106, y: 338 + 78 * t * t, boja };
});

const a1 = ispred(48);
const US = ST.uljezi.map((m) => [(m.a[0] + m.b[0]) / 2, (m.a[1] + m.b[1]) / 2]);

function umeci() {
  const u = [];
  // светла Становника: само сјај преко цртежа, без уметка у табли
  STANOVNICI.forEach((s, i) => u.push({ id: 'n' + i, x: s.x, y: s.y, r: 21, boja: s.boja, samoSjaj: true }));
  u.push({ id: 'klupa', x: KL.x, y: KL.y, r: 24, boja: BOJE.zuta, samoSjaj: true });
  // Црево
  u.push({ id: 'crevo', x: a1[0], y: a1[1], r: 14, oblik: 'strelica', ugao: g.USTA.ugao, boja: BOJE.crevo });
  u.push({ id: 'x2', x: a1[0] + 27, y: a1[1] - 4, r: 8, boja: BOJE.bela, natpis: '×2' });
  // ниска перли
  NISKA_STO.forEach((q, i) => u.push({ id: 'b' + i, x: q.x, y: q.y, r: i % 2 ? 12 : 14, boja: q.boja }));
  // Ланци: по један уметак пред сваком метом
  LN.M.forEach((m, i) => u.push({ id: 'l' + (i + 1), x: m[0] + LN.n[0] * 20, y: m[1] + LN.n[1] * 20, r: 8.5, boja: BOJE.cilibar }));
  // Стража: уљези, Труба, Капија
  US.forEach(([x, y], i) => u.push({ id: 'u' + (i + 1), x, y: y - 22, r: 7.5, boja: BOJE.ljubicasta }));
  u.push({ id: 'truba', x: TR.x + 25, y: TR.y - 34, r: 12, oblik: 'strelica', ugao: 125, boja: BOJE.zlatna });
  u.push({ id: 'kapija', x: KA.x - 25, y: KA.y - 34, r: 12, oblik: 'strelica', ugao: 55, boja: BOJE.kamen });
  u.push({ id: 'skele', x: KA.x + 22, y: KA.y - 62, r: 15, boja: BOJE.kamen, slika: 'skele' });
  u.push({ id: 'dodatna', x: XC, y: ST.YU - 62, r: 9, boja: BOJE.narandzasta, natpis: '+1', slova: 0.8 });
  // стазе код палица
  u.push({ id: 'spas_l', x: 25, y: 212, r: 9, boja: BOJE.zuta }, { id: 'spas_d', x: 455, y: 212, r: 9, boja: BOJE.zuta });
  u.push({ id: 'unutra_l', x: 65.5, y: 236, r: 8, boja: BOJE.bela }, { id: 'unutra_d', x: 414.5, y: 236, r: 8, boja: BOJE.bela });
  // множилац награде
  [[2, 204], [3, 228], [4, 252], [5, 276]].forEach(([n, x]) => u.push({ id: 'x' + n, x, y: 236, r: 8.5, oblik: 'trougao', ugao: 90, boja: BOJE.roze, natpis: n + '×', slova: 0.62, pomak: -1.5 }));
  // штит
  u.push({ id: 'stit', x: 240, y: 178, r: 13.5, boja: BOJE.tirkiz, natpis: 'ШТИТ', slova: 0.46 });
  return u;
}

// слуз: низ сјајних капи
function kapi(x, X, Y, k, tacke) {
  for (const [cx0, cy0, r0] of tacke) {
    const cx = X(cx0), cy = Y(cy0), r = r0 * k;
    const b = x.createRadialGradient(cx - r * 0.3, cy - r * 0.35, 0, cx, cy, r * 1.25);
    b.addColorStop(0, 'rgba(255,255,255,0.6)'); b.addColorStop(0.45, 'rgba(214,255,190,0.42)'); b.addColorStop(1, 'rgba(170,230,150,0)');
    x.fillStyle = b; x.beginPath(); x.arc(cx, cy, r * 1.25, 0, 7); x.fill();
  }
}

// уљез: љубичаста бодљикава лопта са два намрштена ока, стоји на мети
function uljez(T) {
  const gr = new T.Group();
  const m = new T.MeshPhysicalMaterial({ color: 0xa04cf0, roughness: 0.35, clearcoat: 0.6, clearcoatRoughness: 0.3, emissive: 0x7a1cff, emissiveIntensity: 0.12 });
  const telo = new T.Mesh(new T.SphereGeometry(9.5, 20, 14), m);
  telo.castShadow = true;
  gr.add(telo);
  const bodlja = new T.ConeGeometry(2.3, 7, 8).translate(0, 11.5, 0), gore = new T.Vector3(0, 1, 0);
  for (const [x, y, z] of [[0, 1, 0], [1, 0.5, 0], [-1, 0.5, 0], [0.55, 0.9, -0.7], [-0.55, 0.9, -0.7], [0.75, 0.75, 0.55], [-0.75, 0.75, 0.55], [1, -0.25, 0.25], [-1, -0.25, 0.25], [0, 0.35, -1]]) {
    const b = new T.Mesh(bodlja, m);
    b.quaternion.setFromUnitVectors(gore, new T.Vector3(x, y, z).normalize());
    gr.add(b);
  }
  const belo = new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.3 }), crno = new T.MeshStandardMaterial({ color: 0x160a22, roughness: 0.4 });
  for (const s of [-1, 1]) {
    const oko = new T.Mesh(new T.SphereGeometry(2.9, 12, 10), belo); oko.position.set(s * 3.5, 3.6, 7.6);
    const zen = new T.Mesh(new T.SphereGeometry(1.5, 10, 8), crno); zen.position.set(s * 3.1, 3.8, 9.9);
    const obrva = new T.Mesh(new T.BoxGeometry(6, 1.5, 1.5), crno); obrva.position.set(s * 3.7, 7, 8); obrva.rotation.z = s * 0.45;
    gr.add(oko, zen, obrva);
  }
  gr.position.set(0, 31, 3);
  return gr;
}

export const IZGLED = {
  id: 'donji',
  podloga: { velika: 'slike/donji-podloga.webp', mala: 'slike/donji-podloga-m.webp' },
  slike: {
    zadnja: SL + 'slagalice/donji-m.webp',
    mesto_skele: SL + 'mesto-skele.webp',
  },
  boje: BOJE,
  umeci: umeci(),
  natpisi: [
    { x: a1[0] - 37, y: a1[1] - 2, tekst: 'ЦРЕВО', vel: 8 },
    { x: LN.VRH[0] + 42, y: LN.VRH[1] - 72, tekst: 'ЛАНЦИ', vel: 8, ugao: 60 },
    { x: 344, y: 872, tekst: 'КЛУПА', vel: 9, boja: '#fff3b0' },
    { x: XC, y: ST.YU - 40, tekst: 'УЉЕЗИ', vel: 6.5, boja: '#ecd8ff' },
    { x: TR.x - 30, y: TR.y - 34, tekst: 'ТРУБА', vel: 7, boja: '#ffe28a' },
    { x: KA.x + 36, y: KA.y - 30, tekst: 'КАПИЈА', vel: 7, boja: '#ffe28a' },
    { x: GUTAC.x + 56, y: GUTAC.y - 6, tekst: 'ГУТАЧ', vel: 6.5 },
    { x: 25, y: 196, tekst: 'СПАС', vel: 5 }, { x: 455, y: 196, tekst: 'СПАС', vel: 5 },
  ],
  // слуз на вођицама малих палица и уз леви зид горе (тамо лопта успори)
  podlogaCrtez(x, { X, Y, k, sto }) {
    // конац на коме висе перле
    const konac = (d, boja) => { x.beginPath(); for (let i = 0; i <= 40; i++) { const t = (i / 40 * 2 - 1) * 1.16; x[i ? 'lineTo' : 'moveTo'](X(236 + t * 106), Y(338 + 78 * t * t)); } x.lineWidth = d * k; x.strokeStyle = boja; x.lineCap = 'round'; x.stroke(); };
    konac(4.6, 'rgba(30,12,8,0.75)'); konac(2.2, '#fff0d2');
    for (const u of sto.usporivaci || []) {
      const t = [];
      if (u.a) {
        const dx = u.b[0] - u.a[0], dy = u.b[1] - u.a[1], d = Math.hypot(dx, dy), nx = -dy / d, ny = dx / d, gore = ny > 0 ? 1 : -1;
        for (let i = 0; i <= 9; i++) t.push([u.a[0] + dx * i / 9 + nx * gore * 15, u.a[1] + dy * i / 9 + ny * gore * 15, 5.5 + 3 * Math.sin(i * 2.1)]);
      } else for (let i = 0; i <= 7; i++) t.push([u.x0 + 12 + 14 * Math.abs(Math.sin(i * 1.7)), u.y0 + (u.y1 - u.y0) * i / 7, 5 + 3 * Math.sin(i * 2.3)]);
      kapi(x, X, Y, k, t);
    }
  },
  cevi: [
    { ime: 'crevo', tacke: g.CREVO, boja: 0xff9ab4, otvorDo: 70, providnost: 0.13 },
    { ime: 'izlaz', tacke: g.VRATA, boja: 0xffd86b },
    { ime: 'dolazak', tacke: g.DOL, boja: 0xffd86b },
  ],
  // одбојници су шарене перле; Гутач је велики, бео и мек
  balon: { boja: 0x7fd8ff, sij: [0.5, 0.86, 1], po: { gutac: { boja: 0xffffff, providnost: 0.94, hrapavost: 0.42, sij: [1, 1, 1] }, p1: { boja: 0xffd23a, sij: [1, 0.86, 0.4] }, p2: { boja: 0xff6aa8, sij: [1, 0.5, 0.75] } } },
  mete: {
    sve: { boja: 0xffb020, sjaj: 0xff9a00 },
    // уљези: бодљикаве лопте на метама; кад их лопта обори, потону заједно са метом
    ...Object.fromEntries(['u1', 'u2', 'u3', 'u4'].map((id) => [id, { boja: 0x7a3fc8, sjaj: 0x9a4cff, dodatak: uljez, dubina: 52 }])),
  },
  blicevi: { baloni: [240, 660, 70, 0x8fe0ff], srce: [KL.x, KL.y + 10, 90, 0xffe070], levo: [TR.x + 30, TR.y, 90, 0xffd23a], desno: [KA.x - 30, KA.y, 90, 0xc9a2ff] },
  aura: { boja: 0xffc21a, lopta: [0.14, 0.09, 0.004] },
  zadnjaTabla: { naslov: 'ДОЊИ ГРАД', podnaslov: 'црева Телограда' },
  kecelja: {
    naslov: 'ДОЊИ ГРАД', ispod: 'Телоград флипер · црева', boja: 0x5a3a1c,
    kartice: [
      { naslov: 'КАКО СЕ ИГРА', redovi: ['Цев Црево носи лопту горе, малим палицама.', 'Мале палице обарају уљезе.', 'Перле дају ланци, одбојници, Црево и уљези.', 'Пет ниски перли отвара Капију, горе десно.'] },
      { naslov: 'НАГРАДЕ', redovi: ['Ниска перли: 5.000 и више.', 'Капија: 25.000 и пут до Скела.', 'Сви уљези, па Труба: Гутачи, три лопте.', 'Клупа: предах и кратак штит.'] },
    ],
  },
  // мотив на пластици изнад праћки: ниска перли
  plastika(x, { tacke }) {
    const [T, BL, BR] = tacke;
    const dno = [(BL[0] + BR[0]) / 2, (BL[1] + BR[1]) / 2];
    const ux = T[0] - dno[0], uy = T[1] - dno[1], d = Math.hypot(ux, uy), ax = ux / d, ay = uy / d, nx = -ay, ny = ax;
    const sir = Math.hypot(BR[0] - BL[0], BR[1] - BL[1]);
    const tacka = (t, o) => [dno[0] + ax * d * t + nx * o, dno[1] + ay * d * t + ny * o];
    const boje = ['#6fd25a', '#6c8cff', '#ff6a4a', '#ffd23a', '#c07cff'];
    x.lineCap = 'round';
    x.beginPath();
    for (let i = 0; i <= 20; i++) { const t = 0.14 + 0.66 * i / 20, p = tacka(t, Math.sin(i * 0.9) * sir * 0.12 * (1 - t)); if (i) x.lineTo(p[0], p[1]); else x.moveTo(p[0], p[1]); }
    x.lineWidth = 1.2; x.strokeStyle = 'rgba(110,60,10,0.7)'; x.stroke();
    for (let i = 0; i < 5; i++) {
      const t = 0.18 + 0.14 * i, p = tacka(t, Math.sin(i * 3.6) * sir * 0.12 * (1 - t)), r = 4.6 - i * 0.55;
      x.beginPath(); x.arc(p[0], p[1], r, 0, 7); x.fillStyle = boje[i]; x.fill();
      x.lineWidth = 0.9; x.strokeStyle = 'rgba(60,30,10,0.85)'; x.stroke();
      x.beginPath(); x.arc(p[0] - r * 0.3, p[1] - r * 0.3, r * 0.3, 0, 7); x.fillStyle = 'rgba(255,255,255,0.7)'; x.fill();
    }
  },

  // Труба над рупом „Труба”, камени лук над Капијом, кров на табли „Ланци”.
  ukrasi(c) {
    const { T, G, sto, mat } = c;
    const P = G.P;
    // ----- труба: златан левак на држачу, окренут ка играчу -----
    const zlato = new T.MeshStandardMaterial({ color: 0xffc83a, metalness: 1, roughness: 0.22, emissive: 0xffa000, emissiveIntensity: 0.05, side: T.DoubleSide });
    const truba = new T.Group();
    const profil = [[3.4, 0], [3.6, 10], [4.4, 18], [6.4, 24], [10.5, 29], [17, 32.5], [24, 34]].map(([r, y]) => new T.Vector2(r, y));
    const zvono = new T.Mesh(new T.LatheGeometry(profil, 36), zlato);
    const rub = new T.Mesh(new T.TorusGeometry(24, 1.4, 8, 36).rotateX(Math.PI / 2), zlato); rub.position.y = 34;
    const cev = new T.Mesh(new T.CylinderGeometry(3.4, 3.4, 40, 12), zlato); cev.position.y = -20;
    const petlja = new T.Mesh(new T.TorusGeometry(9, 2.6, 8, 24), zlato); petlja.scale.set(0.62, 1.5, 1); petlja.position.set(0, -20, 5.5); petlja.rotation.y = Math.PI / 2;
    const usnik = new T.Mesh(new T.CylinderGeometry(5.4, 3.4, 6, 12), zlato); usnik.position.y = -43;
    const ventili = new T.Mesh(G.spoji([0, 1, 2].map((i) => new T.CylinderGeometry(2.4, 2.4, 11, 8).rotateX(Math.PI / 2).translate(0, -12 - i * 7.5, 6))), zlato);
    truba.add(zvono, rub, cev, petlja, usnik, ventili);
    // труба лежи изнад рупе, звоном ка средини стола и ка играчу, да се види са стране
    const TC = [TR.x + 14, TR.y + 52, 58], osa = new T.Vector3(0.75, 0.28, 0.6).normalize();      // (x, увис, ка играчу)
    truba.position.copy(P(TC[0], TC[1], TC[2]));
    const miruje = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), osa);
    truba.quaternion.copy(miruje);
    zvono.castShadow = true;
    const drzac = new T.Mesh(G.spoji([
      G.sipka([TC[0] - 6, TC[1] + 6, 0], [TC[0] - 6, TC[1] + 6, TC[2] - 6], 1.8, 8),
      G.valjak([TC[0] - 6, TC[1] + 6], 5, 3, 0, 12),
    ]), mat.hrom);
    drzac.castShadow = true;
    sto.add(truba, drzac);
    // ----- Капија: камени лук, кроз који цевчица води даље -----
    const kamen = new T.MeshStandardMaterial({ color: 0xcdb892, roughness: 0.85, metalness: 0, emissive: 0xffd060, emissiveIntensity: 0 });
    const luk = new T.Mesh(G.spoji([
      new T.TorusGeometry(25, 5, 10, 24, Math.PI).translate(0, 16, 0),
      new T.BoxGeometry(10, 16, 10).translate(-25, 8, 0), new T.BoxGeometry(10, 16, 10).translate(25, 8, 0),
    ]), kamen);
    luk.position.copy(P(KA.x, KA.y + 20, 0));
    luk.castShadow = true;
    const fenjerM = new T.MeshStandardMaterial({ color: 0x6a5a30, roughness: 0.3, emissive: 0xffe08a, emissiveIntensity: 0.04 });
    const fenjer = new T.Mesh(new T.SphereGeometry(5, 16, 12), fenjerM);
    fenjer.position.copy(P(KA.x, KA.y + 20, 50));
    sto.add(luk, fenjer);
    // ----- кров -----
    const krov = new T.Mesh(G.ploca([LN.DOLE, LN.VRH, LN.IZA], 24.6), new T.MeshStandardMaterial({ color: 0xb87434, roughness: 0.7, side: T.DoubleSide }));
    krov.castShadow = true;
    sto.add(krov);

    let truT = 0, gut = null;
    const iG = STO.odbojnici.findIndex((o) => o.id === 'gutac');
    return {
      korak(stanje) {
        const st = stanje.st || {}, dt = stanje.dt || 1 / 60, t = stanje.t || 0;
        // Гутач је мек: полако дише, а док Гутачи трају, дише брже
        if (!gut && c.prikaz && c.prikaz.odbojnici) gut = c.prikaz.odbojnici[iG];
        if (gut) { const d = Math.sin(t * (st.gutaci ? 7 : 1.7)) * (st.gutaci ? 0.07 : 0.035); gut.g.scale.set(1.12 + d, 1.12 - d * 1.3, 1.12 + d); }
        truT = Math.max(truT * Math.exp(-dt * 1.8), st.trubi || 0);
        zlato.emissiveIntensity = 0.05 + (st.truba ? 0.22 + 0.16 * Math.sin(t * 8) : 0) + 0.8 * truT;
        truba.quaternion.copy(miruje); truba.rotateZ(Math.sin(t * 26) * 0.1 * truT);
        const otv = st.kapija || 0;
        kamen.emissiveIntensity = 0.16 * otv * (0.6 + 0.4 * Math.sin(t * 5));
        fenjerM.emissiveIntensity = 0.04 + 1.1 * otv * (0.6 + 0.4 * Math.sin(t * 5));
      },
    };
  },
};

export default IZGLED;

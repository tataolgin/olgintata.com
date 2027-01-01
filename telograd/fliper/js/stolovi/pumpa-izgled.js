// Сто „Велика пумпа”: изглед. Слике, светлећи уметци у табли, натписи и фигура срца.
// Распоред и мере су у pumpa.js, правила у pumpa-pravila.js.

import { STO } from './pumpa.js';

const g = STO.geo;
const XC = g.XC;
const og = (p) => [2 * XC - p[0], p[1]];
const SL = '../../assets/img/telograd/';

// тачка на правцу ударца ка устима леве цеви, d mm испред уста
const ugL = g.USTA_L.ugao * Math.PI / 180;
const ispred = (d) => [g.USTA_L.x - Math.cos(ugL) * d, g.USTA_L.y - Math.sin(ugL) * d];
const o = g.ostrvo;
const predMetom = (M, d) => [M[0] + o.n[0] * d, M[1] + o.n[1] * d];

// шест места у која Црвена линија носи кисеоник (имена и делови тела као на мапи Телограда)
export const MESTA = [
  { id: 'gornji', ime: 'Горњи град', telo: 'мозак' },
  { id: 'mlin', ime: 'Млин', telo: 'желудац' },
  { id: 'radionica', ime: 'Велика радионица', telo: 'јетра' },
  { id: 'brda', ime: 'Бубрежна брда', telo: 'бубрези' },
  { id: 'donji', ime: 'Доњи град', telo: 'црева' },
  { id: 'skele', ime: 'Скеле', telo: 'кости' },
];

const BOJE = {
  plava: 0x35b8ff, crvena: 0xff3b30, zlatna: 0xffc933, zelena: 0x43e07a, narandzasta: 0xff8a1e,
  ljubicasta: 0xb06cff, zuta: 0xffe04a, bela: 0xdff2ff, roze: 0xff5fa2, tirkiz: 0x5ef0ff, cilibar: 0xffb020,
};

function umeci() {
  const u = [];
  // стазе Д-А-Х
  [['D', 'Д', 196], ['A', 'А', 240], ['H', 'Х', 284]].forEach(([id, sl, x]) => u.push({ id: 'st_' + id, x, y: 982, r: 10.5, boja: BOJE.bela, natpis: sl }));
  // мете Т-А-К-Т
  const m1 = predMetom(o.M1, 21), m2 = predMetom(o.M2, 21);
  u.push({ id: 'me_T1', x: m1[0], y: m1[1], r: 8.5, boja: BOJE.cilibar, natpis: 'Т' });
  u.push({ id: 'me_A', x: m2[0], y: m2[1], r: 8.5, boja: BOJE.cilibar, natpis: 'А' });
  u.push({ id: 'me_K', x: og(m2)[0], y: m2[1], r: 8.5, boja: BOJE.cilibar, natpis: 'К' });
  u.push({ id: 'me_T2', x: og(m1)[0], y: m1[1], r: 8.5, boja: BOJE.cilibar, natpis: 'Т' });
  // цеви
  const a1 = ispred(62), a2 = ispred(96), a3 = ispred(126), a0 = ispred(92);
  u.push({ id: 'meh', x: a1[0], y: a1[1], r: 13, oblik: 'strelica', ugao: g.USTA_L.ugao, boja: BOJE.plava });
  u.push({ id: 'x2_l', x: a0[0], y: a0[1], r: 8, boja: BOJE.bela, natpis: '×2' });
  u.push({ id: 'crv', x: og(a1)[0], y: a1[1], r: 13, oblik: 'strelica', ugao: 180 - g.USTA_L.ugao, boja: BOJE.crvena });
  u.push({ id: 'kapija', x: og(a2)[0], y: a2[1], r: 12, oblik: 'strelica', ugao: 180 - g.USTA_L.ugao, boja: BOJE.zlatna });
  u.push({ id: 'x2_d', x: og(a3)[0], y: a3[1], r: 8, boja: BOJE.bela, natpis: '×2' });
  // Бубањ
  u.push({ id: 'takt', x: 240, y: 668, r: 11.5, boja: BOJE.zelena, natpis: 'ТАКТ', slova: 0.5 });
  u.push({ id: 'dodatna', x: 240, y: 640, r: 9.5, boja: BOJE.narandzasta, natpis: '+1', slova: 0.8 });
  // места
  [100, 156, 212, 268, 324, 380].forEach((x, i) => u.push({
    id: 'm_' + MESTA[i].id, x, y: 470 + 0.0028 * (x - 240) * (x - 240), r: 19, boja: 0xfff1cf, slika: MESTA[i].id,
  }));
  // кругови уз ивице
  u.push({ id: 'krug_l', x: 30, y: 540, r: 9, oblik: 'strelica', ugao: 90, boja: BOJE.ljubicasta });
  u.push({ id: 'krug_d', x: 450, y: 540, r: 9, oblik: 'strelica', ugao: 90, boja: BOJE.ljubicasta });
  // стазе код палица
  u.push({ id: 'spas_l', x: 25, y: 212, r: 9, boja: BOJE.zuta }, { id: 'spas_d', x: 455, y: 212, r: 9, boja: BOJE.zuta });
  u.push({ id: 'unutra_l', x: 65.5, y: 236, r: 8, boja: BOJE.bela }, { id: 'unutra_d', x: 414.5, y: 236, r: 8, boja: BOJE.bela });
  // множилац награде
  [[2, 204], [3, 228], [4, 252], [5, 276]].forEach(([n, x]) => u.push({ id: 'x' + n, x, y: 236, r: 8.5, oblik: 'trougao', ugao: 90, boja: BOJE.roze, natpis: n + '×', slova: 0.62, pomak: -1.5 }));
  // штит
  u.push({ id: 'stit', x: 240, y: 178, r: 13.5, boja: BOJE.tirkiz, natpis: 'ШТИТ', slova: 0.46 });
  return u;
}

const a1 = ispred(62), a2 = ispred(96);

export const IZGLED = {
  id: 'pumpa',
  podloga: { velika: 'slike/pumpa-podloga.webp', mala: 'slike/pumpa-podloga-m.webp' },
  slike: {
    srce: SL + 'slagalice/pumpa-telo.webp',
    zadnja: SL + 'slagalice/pumpa-m.webp',
    ...Object.fromEntries(MESTA.map((m) => ['mesto_' + m.id, SL + 'mesto-' + m.id + '.webp'])),
  },
  boje: BOJE,
  umeci: umeci(),
  natpisi: [
    { x: a1[0] + 31, y: a1[1] - 1, tekst: 'УДАХ', vel: 8.5 },
    { x: og(a1)[0] - 43, y: a1[1] - 1, tekst: 'КИСЕОНИК', vel: 8.5 },
    { x: og(a2)[0] - 36, y: a2[1] - 2, tekst: 'КАПИЈА', vel: 7.5, boja: '#ffe28a' },
    { x: 240, y: 692.5, tekst: 'БУБАЊ', vel: 6.5 },
    { x: 25, y: 196, tekst: 'СПАС', vel: 5 }, { x: 455, y: 196, tekst: 'СПАС', vel: 5 },
  ],
  cevi: [
    { ime: 'meh', tacke: g.MEH, boja: 0x7fd4ff, otvorDo: 120 },
    { ime: 'crv', tacke: g.CRV, boja: 0xff6a5c, otvorDo: 120 },
    { ime: 'izlaz', tacke: g.IZL, isecak: [4, g.IZL.length - 1], boja: 0xffd86b },
    { ime: 'dolazak', tacke: g.DOL, boja: 0xffd86b },
  ],
  balon: { boja: 0xff6fa8, natpis: 'O₂' },       // одбојници су балончићи кисеоника у Меховима
  zadnjaTabla: { naslov: 'ВЕЛИКА ПУМПА', podnaslov: 'срце и плућа Телограда' },
  kecelja: {
    naslov: 'ВЕЛИКА ПУМПА', ispod: 'Телоград флипер · срце и плућа',
    kartice: [
      { naslov: 'КАКО СЕ ИГРА', redovi: ['Лева цев: лопта удахне кисеоник.', 'Десна цев или Бубањ: кисеоник стиже у два места.', 'Свих шест места: отвара се Капија.', 'Т-А-К-Т, па Бубањ двапут: Пун такт са три лопте.'] },
      { naslov: 'НАГРАДЕ', redovi: ['Кисеоник у места: 5.000, 10.000, 15.000.', 'Капија: 25.000 и нови круг.', 'Џекпот у Пуном такту: 15.000 и више.', 'Стазе Д-А-Х: награда на крају лопте до ×5.'] },
    ],
  },
  // мотив на пластици изнад праћки: откуцај срца (линија као на апарату)
  plastika(x, { tacke }) {
    const [T, BL, BR] = tacke;                       // врх и два доња угла
    const dno = [(BL[0] + BR[0]) / 2, (BL[1] + BR[1]) / 2];
    const ux = T[0] - dno[0], uy = T[1] - dno[1], d = Math.hypot(ux, uy), ax = ux / d, ay = uy / d, nx = -ay, ny = ax;
    const sir = Math.hypot(BR[0] - BL[0], BR[1] - BL[1]);
    const tacka = (t, o) => [dno[0] + ax * d * t + nx * o, dno[1] + ay * d * t + ny * o];
    const oblik = [[0.10, 0], [0.24, 0], [0.29, 0.10], [0.34, -0.12], [0.40, 0.34], [0.46, -0.24], [0.51, 0.05], [0.56, 0], [0.80, 0]];
    x.lineJoin = 'round'; x.lineCap = 'round';
    for (const [deb, boja] of [[4.6, 'rgba(120,20,14,0.28)'], [2.5, '#d8261c']]) {
      x.beginPath();
      oblik.forEach(([t, o], i) => { const p = tacka(t, o * sir * (1 - t) * 1.15); if (i) x.lineTo(p[0], p[1]); else x.moveTo(p[0], p[1]); });
      x.lineWidth = deb; x.strokeStyle = boja; x.stroke();
    }
    // три мехурића кисеоника при широком крају
    for (const [t, o, r] of [[0.13, 0.22, 4.2], [0.19, -0.2, 3.0], [0.07, -0.08, 2.4]]) {
      const p = tacka(t, o * sir);
      x.beginPath(); x.arc(p[0], p[1], r, 0, 7); x.fillStyle = 'rgba(255,111,168,0.55)'; x.fill();
      x.lineWidth = 0.9; x.strokeStyle = 'rgba(160,40,90,0.8)'; x.stroke();
    }
  },

  // Фигура срца изнад Бубња: „надувена” сличица Велике пумпе, која куца у такту.
  ukrasi(c) {
    const { T, G, sto, slike, mat } = c;
    if (!slike.srce) return null;
    const { geo, odnos } = G.reljefIzSlike(slike.srce, { mreza: 96, debljina: 0.17, zaobljenje: 0.8 });
    const tex = new T.Texture(slike.srce); tex.colorSpace = T.SRGBColorSpace; tex.needsUpdate = true; tex.anisotropy = 4;
    const m = new T.MeshPhysicalMaterial({
      map: tex, roughness: 0.42, metalness: 0, clearcoat: 0.55, clearcoatRoughness: 0.25,
      emissive: 0xff2a20, emissiveMap: tex, emissiveIntensity: 0.04,
    });
    const srce = new T.Mesh(geo, m);
    const S = 96;                                   // ширина фигуре у mm
    const drzac = new T.Group();
    drzac.position.copy(G.P(240, 776, 13 + S * odnos * 0.5));
    drzac.rotation.x = -0.42;                        // нагнуто уназад, да се лице види са места играча
    srce.scale.setScalar(S);
    srce.castShadow = true;
    drzac.add(srce);
    sto.add(drzac);
    // постоље: велики бубањ на коме срце стоји (покрива нацртано срце на подлози)
    const koza = document.createElement('canvas'); koza.width = koza.height = 256;
    const kx = koza.getContext('2d');
    const kg = kx.createRadialGradient(128, 128, 10, 128, 128, 128);
    kg.addColorStop(0, '#fff4dc'); kg.addColorStop(0.8, '#f1ddb4'); kg.addColorStop(1, '#d9bd8a');
    kx.fillStyle = kg; kx.fillRect(0, 0, 256, 256);
    kx.strokeStyle = 'rgba(150,40,30,0.55)'; kx.lineWidth = 5; kx.beginPath(); kx.arc(128, 128, 96, 0, 7); kx.stroke();
    kx.strokeStyle = 'rgba(150,40,30,0.3)'; kx.lineWidth = 2; kx.beginPath(); kx.arc(128, 128, 60, 0, 7); kx.stroke();
    const kt = new T.CanvasTexture(koza); kt.colorSpace = T.SRGBColorSpace;
    const BC = [240, 772], BR = 41;
    const obod = new T.Mesh(G.spoji([G.valjak(BC, BR, 11, 0, 40), G.valjak(BC, BR + 1.6, 2.2, 0, 40), G.valjak(BC, BR + 1.6, 2.2, 9.5, 40)]),
      new T.MeshPhysicalMaterial({ color: 0xb3261c, roughness: 0.3, metalness: 0.2, clearcoat: 0.7 }));
    const opna = new T.Mesh(new T.CircleGeometry(BR - 1, 40).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ map: kt, roughness: 0.7 }));
    opna.position.copy(G.P(BC[0], BC[1], 11.15));
    obod.castShadow = true; opna.receiveShadow = true;
    sto.add(obod, opna);
    return {
      // puls: 0..1 (откуцај), blic: 0..1 (погодак у Бубањ)
      korak(stanje) {
        const p = stanje.puls || 0, b = stanje.blicSrca || 0;
        srce.scale.setScalar(S * (1 + 0.07 * p + 0.06 * b));
        m.emissiveIntensity = 0.03 + 0.28 * p + 1.3 * b;
      },
    };
  },
};

export default IZGLED;

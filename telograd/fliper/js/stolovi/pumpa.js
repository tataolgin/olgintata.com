// Сто „Велика пумпа” (срце и Мехови): распоред.
// Мере су у милиметрима, као на правом столу (514 × 1067, лопта 27 mm).
// x иде удесно, y од играча ка задњој ивици. Доњи део стола је симетричан око x = 240;
// десно од x = 472 је стаза клипа.
//
// Места на столу (по Телограду):
//  - Бубањ у зиду Велике пумпе: рупа у средини, испод срца;
//  - Мехови: три балончића (одбојници) и три стазе Д-А-Х при врху;
//  - лева цев „Мехови” (удах) и десна цев „Црвена линија” (разношење кисеоника);
//  - мете Т-А-К-Т, леви и десни круг уз ивице, вртешка („Зупчаник”) у левом кругу.

import { R } from '../fizika.js';
import { rad, duz, krug, luk, linija, zaobli, ogledaloZida, pomeri, naKrugu } from '../oblik.js';

const XC = 240;
const og = (p) => [2 * XC - p[0], p[1]];

export const SIRINA = 514, DUZINA = 1067;
export const LUK_C = [257, 800], LUK_R = 249;       // горњи лук

// ---------- палице ----------
const PAL = { x: 152.5, y: 118, duz: 70, rb: 11.8, rt: 7.6, mir: -30, gore: 25 };

function licePalice(p) {
  // горње лице палице у миру: тачка додира код осовине и правац ка врху
  const th = rad(p.mir), s = (p.rb - p.rt) / p.duz, c = Math.sqrt(1 - s * s);
  const lx = p.rb * s, ly = p.rb * c;
  const ang = th - Math.asin(s);
  return {
    x: p.x + lx * Math.cos(th) - ly * Math.sin(th), y: p.y + lx * Math.sin(th) + ly * Math.cos(th),
    dx: Math.cos(ang), dy: Math.sin(ang),
  };
}

// ---------- лева страна доњег дела (десна је огледало) ----------
function levaStrana() {
  const z = [];
  const lice = licePalice(PAL);
  const DEB = 2.5;                         // пола дебљине жичане вођице
  const nx = -lice.dy, ny = lice.dx;       // нормала лица (нагоре)
  const naLicu = (t) => [lice.x + lice.dx * t - nx * DEB, lice.y + lice.dy * t - ny * DEB];   // оса вођице испод лица
  // Вођица унутрашње стазе: лежи у истој правој са горњим лицем палице, па лопта глатко пређе на палицу.
  const G1 = naLicu(-11);
  const tUgao = (lice.x - nx * DEB - 45) / lice.dx;       // где оса вођице стиже до x = 45
  const G2 = naLicu(-tUgao);
  const vodjica = zaobli(G1, G2, [45, 300], 18, 8);
  z.push(...linija(vodjica, 'zica', 'zica', { deb: DEB, id: 'vodjica_l' }));
  z.push(krug([45, 303], 5.5, 'stubic', 'stubic', { id: 'stub_staza_l' }));

  // Праћка: три стубића и гума око њих
  const T = [90, 324], BL = [90, 218], BR = [141, 191], RP = 6.5;
  for (const p of [T, BL, BR]) z.push(krug(p, RP, 'stubic', 'stubic'));
  const [la, lb] = pomeri(BL, T, RP);       // лева страна, уз унутрашњу стазу
  z.push(duz(la, lb, 'guma', 'guma'));
  const [da, db] = pomeri(BR, BL, RP);      // доња страна
  z.push(duz(da, db, 'guma', 'guma'));
  const [ka, kb] = pomeri(T, BR, RP);       // лице које избацује лопту

  // Клин на бочном зиду: лопту која силази уз зид скреће ка унутрашњој стази
  z.push(...linija([[8, 548], [25, 468], [8, 424]], 'metal', 'lim', { deb: 1.5 }));

  return { z, pracka: { a: ka, b: kb }, T, BL, BR };
}

// ---------- острво са цеви (лево; десно је огледало) ----------
const USTA_L = { x: 140, y: 640, ugao: 105 };      // уста леве цеви и њен правац
function ostrvoLevo() {
  const z = [];
  const a = rad(USTA_L.ugao), tx = Math.cos(a), ty = Math.sin(a), bx = -ty, by = tx;   // b: лево од правца
  const POLA = 34, UZE = 20, DUB = 96;     // уста су широка, па се сужавају у цев
  const L0 = [USTA_L.x + bx * POLA, USTA_L.y + by * POLA], D0 = [USTA_L.x - bx * POLA, USTA_L.y - by * POLA];
  const L1 = [USTA_L.x + bx * UZE + tx * DUB, USTA_L.y + by * UZE + ty * DUB];
  const D1 = [USTA_L.x - bx * UZE + tx * DUB, USTA_L.y - by * UZE + ty * DUB];
  z.push(krug(L0, 4.5, 'stubic', 'stubic'), krug(D0, 4.5, 'stubic', 'stubic'));
  z.push(duz(L0, L1, 'plastika', 'rampa'), duz(D0, D1, 'plastika', 'rampa'), duz(L1, D1, 'plastika', 'rampa'));
  // унутрашњи зид левог круга и горња ивица острва (нагнута, да се лопта са ње откотрља ка средини)
  const DNO = [52, 588], VRH = [52, 792];
  z.push(duz([52, 592], [52, 846], 'metal', 'lim', { deb: 2 }));
  z.push(krug(DNO, 6.5, 'stubic', 'stubic'), krug([52, 850], 6, 'stubic', 'stubic'));
  z.push(duz(VRH, D1, 'plastika', 'ostrvo'));
  // зид са метама Т и А: од стубића на дну круга до левог стубића цеви
  z.push(duz(DNO, L0, 'plastika', 'ostrvo'));
  const wx = L0[0] - DNO[0], wy = L0[1] - DNO[1], wl = Math.hypot(wx, wy);
  const n = [wy / wl, -wx / wl];            // лице мета гледа ка десној палици
  const d = [-wx / wl, -wy / wl];
  const naZidu = (k) => [DNO[0] + wx * k + n[0] * 5, DNO[1] + wy * k + n[1] * 5];
  const M1 = naZidu(0.34), M2 = naZidu(0.69);
  const meta = (c) => ({ a: [c[0] - d[0] * 10, c[1] - d[1] * 10], b: [c[0] + d[0] * 10, c[1] + d[1] * 10] });
  return { z, mete: [meta(M1), meta(M2)], L0, D0, L1, D1, VRH, DNO, M1, M2, n };
}

// ---------- цео распоред ----------
function napravi() {
  const zidovi = [];
  const leva = levaStrana(), ostrvo = ostrvoLevo();
  for (const z of leva.z) { zidovi.push(z); zidovi.push(ogledaloZida(z, XC)); }
  for (const z of ostrvo.z) { zidovi.push(z); zidovi.push(ogledaloZida(z, XC)); }

  // бочни зидови, горњи лук, преграда стазе клипа
  zidovi.push(duz([8, -40], [8, 800], 'drvo', 'bok'));
  zidovi.push(duz([506, -40], [506, 800], 'drvo', 'bok'));
  zidovi.push(luk(LUK_C, LUK_R, 0, 180, 'metal', 'luk', { id: 'luk' }));
  zidovi.push(duz([471, -40], [471, 832], 'drvo', 'pregrada', { deb: 3 }));
  zidovi.push(krug([471, 832], 3.2, 'metal', 'nevid'));

  // кућиште Бубња (рупа у зиду Пумпе) са заобљеним леђима
  const BUB = { x: 240, y: 716 };
  zidovi.push(duz([214, 694], [214, 742], 'metal', 'kuciste'), duz([266, 694], [266, 742], 'metal', 'kuciste'));
  zidovi.push(luk([240, 742], 26, 0, 180, 'metal', 'kuciste'));
  zidovi.push(krug([214, 692], 4.5, 'stubic', 'stubic'), krug([266, 692], 4.5, 'stubic', 'stubic'));

  // стазе Д-А-Х при врху
  const STAZE_X = [174, 218, 262, 306];
  for (const x of STAZE_X) zidovi.push(duz([x, 962], [x, 1003], 'plastika', 'staza', { deb: 2.5 }));

  const pracke = [
    { id: 'pracka_l', a: leva.pracka.a, b: leva.pracka.b, udar: 1550 },
    { id: 'pracka_d', a: og(leva.pracka.b), b: og(leva.pracka.a), udar: 1550 },
  ];

  const mete = [
    { id: 'T1', ...ostrvo.mete[0] }, { id: 'A', ...ostrvo.mete[1] },
    { id: 'K', a: og(ostrvo.mete[1].b), b: og(ostrvo.mete[1].a) }, { id: 'T2', a: og(ostrvo.mete[0].b), b: og(ostrvo.mete[0].a) },
  ];

  const odbojnici = [
    { id: 'b1', x: 176, y: 838, r: 26, udar: 1500 },
    { id: 'b2', x: 304, y: 838, r: 26, udar: 1500 },
    { id: 'b3', x: 240, y: 896, r: 26, udar: 1500 },
  ];

  // једносмерне клапне: две на луку (заустављају лопту изнад стаза Д-А-Х) и једна на излазу из стазе клипа
  const kapije = [
    { id: 'kap_levo', a: naKrugu(LUK_C, LUK_R, 112.2), b: naKrugu(LUK_C, 221, 112.2) },   // зауставља лопту која стиже здесна
    { id: 'kap_desno', a: naKrugu(LUK_C, 211, 76.4), b: naKrugu(LUK_C, LUK_R, 76.4) },   // зауставља лопту која стиже слева
    { id: 'kap_klip', a: [471, 834], b: [496, 872] },
  ];

  const prekidaci = [
    { id: 'staza_D', x: 196, y: 982, r: 9 }, { id: 'staza_A', x: 240, y: 982, r: 9 }, { id: 'staza_H', x: 284, y: 982, r: 9 },
    { id: 'unutra_l', x: 65.5, y: 262, r: 10 }, { id: 'unutra_d', x: 414.5, y: 262, r: 10 },
    { id: 'spolja_l', x: 25, y: 250, r: 10 }, { id: 'spolja_d', x: 455, y: 250, r: 10 },
    { id: 'vracac_l', x: 25, y: 158, w: 34, h: 26 }, { id: 'vracac_d', x: 455, y: 158, w: 34, h: 26 },
    { id: 'krug_l', x: 30, y: 700, w: 40, h: 16 }, { id: 'krug_d', x: 448, y: 700, w: 38, h: 16 },
    { id: 'klip_izlaz', x: 484, y: 810, w: 30, h: 14 },
  ];

  const rupe = [
    { id: 'bubanj', x: BUB.x, y: BUB.y, r: 16, smer: 90, ugao: 80, izlaz: { x: 240, y: 684, ugao: -97, v: 520 } },
  ];

  const vrteske = [{ id: 'zupcanik', a: [11, 600], b: [49, 600] }];

  const odvodi = [
    { id: 'sredina', x0: 135, y0: -80, x1: 345, y1: 42 },
    { id: 'levo', x0: -20, y0: -80, x1: 135, y1: 104 },
    { id: 'desno', x0: 345, y0: -80, x1: 471, y1: 104 },
  ];

  const vracaci = [
    { id: 'vr_l', x: 25, y: 150, r: 18, vx: 0, vy: 3300 },
    { id: 'vr_d', x: 455, y: 150, r: 18, vx: 0, vy: 3300 },
  ];

  const palice = [
    { id: 'L', x: PAL.x, y: PAL.y, duz: PAL.duz, rb: PAL.rb, rt: PAL.rt, mir: PAL.mir, gore: PAL.gore },
    { id: 'D', x: 2 * XC - PAL.x, y: PAL.y, duz: PAL.duz, rb: PAL.rb, rt: PAL.rt, mir: 180 - PAL.mir, gore: 180 - PAL.gore },
  ];

  // ---------- шине (цеви) ----------
  // лева цев „Мехови”: уз, лево око, па низ леву ивицу до унутрашње стазе леве палице
  // Висине (z) су висине средишта лопте. Цев се пење до 67 mm, прелази изнад левог круга и спушта се
  // до 42 mm изнад унутрашње стазе, одакле лопта падне на таблу (као са праве жичане рампе).
  const MEH = [
    [140, 640, R], [127, 688, 24], [110, 752, 44], [96, 806, 58], [86, 836, 63],
    [74, 868, 66], [54, 880, 67], [38, 866, 67], [31, 836, 66],
    [30, 700, 59], [30, 560, 52], [31, 456, 47], [40, 408, 45], [56, 378, 43.5], [64.5, 356, 42.5], [65.5, 332, 42],
  ];
  const CRV = MEH.map((p) => [2 * XC - p[0], p[1], p[2]]);          // десна цев „Црвена линија”
  // грана ка суседном месту: одваја се пре врха десне цеви и излази кроз задњу ивицу стола
  const IZL = CRV.slice(0, 5).concat([[400, 872, 72], [408, 930, 84], [414, 1000, 96], [418, 1085, 104]]);
  // долазак са суседног места: цев одозго спушта лопту изнад стазе Д
  const DOL = [[96, 1085, 104], [106, 1062, 98], [136, 1046, 82], [166, 1036, 62], [188, 1026, 44], [196, 1012, 30]];
  const sine = [
    { id: 'meh', tacke: MEH, ulaz: { pola: 16.5 }, kraj: 'ispusti', kocnica: { od: 560, do: 2000, v: 560 }, izlazV: 380 },
    { id: 'crv_a', tacke: CRV, isecak: [0, 4], ulaz: { pola: 16.5 }, kraj: 'skretnica:crvena' },
    { id: 'crv_b', tacke: CRV, isecak: [4, CRV.length - 1], ulaz: false, nazad: 'crv_a', kraj: 'ispusti', kocnica: { od: 300, do: 2000, v: 560 }, izlazV: 380 },
    { id: 'izlaz', tacke: IZL, isecak: [4, IZL.length - 1], ulaz: false, nazad: 'crv_a', kraj: 'van', pogon: { v: 700 } },
    { id: 'dolazak', tacke: DOL, ulaz: false, kraj: 'ispusti', kocnica: { od: 0, do: 2000, v: 520 }, izlazV: 300 },
  ];

  return {
    id: 'pumpa', ime: 'Велика пумпа', telo: 'срце и плућа',
    sirina: SIRINA, duzina: DUZINA, nagib: 6.5,
    zidovi, palice, pracke, mete, odbojnici, kapije, prekidaci, rupe, vrteske, odvodi, vracaci, sine,
    klip: { x: 490, y: 70, pola: 15, vmin: 1250, vmax: 3400 },
    skretnice: { crvena: 'sina:crv_b' },
    // за приказ
    geo: { XC, PAL, leva, ostrvo, BUB, STAZE_X, USTA_L, LUK_C, LUK_R, MEH, CRV, IZL, DOL },
  };
}

export const STO = napravi();
export default STO;

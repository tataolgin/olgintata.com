// Сто „Млин” (желудац): распоред.
// Мере су у милиметрима (514 × 1067, лопта 27 mm). x иде удесно, y од играча ка задњој ивици.
// Доњи део (палице, праћке, стазе) је заједнички свим столовима (zajednicko.js); изнад њега је Млин:
//
//  - Млин: рупа у средини стола, у вртлогу нацртаног пања. Изнад ње је свод, а лево и десно од ње
//    по две мете, слова М-Л и И-Н;
//  - две горње палице, лево и десно испод Млина (раде на исте тастере као доње). Лопту им доносе
//    бочне стазе: што оде уз једну стазу, обиђе лук и сиђе низ другу, где је клапна скрене на палицу;
//  - цев „Грло”: уста лево од средине, води залогај право у Млин;
//  - мехурићи киселине (одбојници) на врху стола и Воденички точак (вртешка) у левој стази;
//  - Грелиново звонце: мета десно од средине;
//  - Вратанца: цев која из Млина води кроз задњу ивицу стола, у Доњи град.

import { R } from '../fizika.js';
import { rad, duz, krug, luk, linija, ogledaloZida, naKrugu } from '../oblik.js';
import { XC, SIRINA, DUZINA, LUK_C, LUK_R, PAL, og, donjiDeo, vodjicaDoPalice } from './zajednicko.js';

// горња лева палица (десна је огледало)
const GOR = { x: 80, y: 584, duz: 62, rb: 10.6, rt: 7.0, mir: -28, gore: 27 };
const XS = 48;                    // унутрашњи зид бочне стазе
const MLIN = { x: 240, y: 800, r: 19, svod: 38 };

// ---------- бочна стаза са клапном и горњом палицом (лево; десно је огледало) ----------
function gornjaStrana() {
  const z = [];
  // вођица: у истој правој са лицем горње палице, од осовине до унутрашњег зида стазе
  const v = vodjicaDoPalice(GOR, XS, 2.5);
  z.push(...linija(v.tacke, 'zica', 'zica', { deb: 2.5, id: 'hranilica_l' }));
  const kraj = v.tacke[1];                                   // где вођица стиже до зида стазе
  // унутрашњи зид стазе: доњи део (од улаза до вођице) и горњи (изнад отвора ка палици)
  z.push(krug([XS, 556], 5.5, 'stubic', 'stubic'));
  z.push(duz([XS, 558], [XS, kraj[1] - 1], 'metal', 'lim', { deb: 2 }));
  const otvor = kraj[1] + 44;                                // отвор кроз који лопта са клапне прелази на палицу
  z.push(krug([XS, otvor], 4.5, 'stubic', 'stubic'));
  z.push(duz([XS, otvor + 2], [XS, 800], 'metal', 'lim', { deb: 2 }));
  z.push(krug([XS, 802], 5, 'stubic', 'stubic'));
  // клапна преко стазе: лопту која силази скреће на вођицу, а лопту која се пење пропушта
  // (њена доња ивица наставља горњу површину вођице, па лопта са клапне глатко пређе на вођицу)
  const yb = kraj[1] + 2.9;
  const klapna = { a: [8, yb + (XS - 8) * Math.tan(rad(30))], b: [XS, yb] };
  return { z, klapna, kraj, otvor };
}

// ---------- Млин: свод изнад рупе и два крила са метама ----------
function mlin() {
  const z = [];
  const c = [MLIN.x, MLIN.y], A0 = 14;
  z.push(luk(c, MLIN.svod, A0, 180 - A0, 'metal', 'kuciste', { id: 'svod' }));
  const kl = naKrugu(c, MLIN.svod, 180 - A0);                // леви крај свода
  // лево крило: од свода благо наниже ка споља, па се лопта са њега откотрља ка горњој палици
  const spolja = [150, kl[1] - 10];
  z.push(duz(spolja, kl, 'plastika', 'ostrvo', { deb: 2 }));
  // (на спољном крају нема стубића: лопта би иза њега остала да лежи на крилу)
  z.push(krug(kl, 3, 'stubic', 'stubic'));
  // мете на доњем лицу крила (гледају ка палицама)
  const ux = kl[0] - spolja[0], uy = kl[1] - spolja[1], ul = Math.hypot(ux, uy);
  const u = [ux / ul, uy / ul], n = [u[1], -u[0]];           // n: наниже
  const naKrilu = (k) => [spolja[0] + ux * k + n[0] * 7, spolja[1] + uy * k + n[1] * 7];
  const meta = (m) => ({ a: [m[0] + u[0] * 10, m[1] + u[1] * 10], b: [m[0] - u[0] * 10, m[1] - u[1] * 10] });
  const M1 = naKrilu(0.29), M2 = naKrilu(0.73);
  return { z, mete: [meta(M1), meta(M2)], M1, M2, n, spolja, kl };
}

// ---------- уста цеви „Грло”: левак од два стубића и провидних зидова ----------
const USTA = { x: 176, y: 400, ugao: 97 };
function levak() {
  const z = [];
  const a = rad(USTA.ugao), tx = Math.cos(a), ty = Math.sin(a), bx = -ty, by = tx;   // b: лево од правца
  const POLA = 32, UZE = 19, DUB = 92;
  const L0 = [USTA.x + bx * POLA, USTA.y + by * POLA], D0 = [USTA.x - bx * POLA, USTA.y - by * POLA];
  const L1 = [USTA.x + bx * UZE + tx * DUB, USTA.y + by * UZE + ty * DUB];
  const D1 = [USTA.x - bx * UZE + tx * DUB, USTA.y - by * UZE + ty * DUB];
  z.push(krug(L0, 4.5, 'stubic', 'stubic'), krug(D0, 4.5, 'stubic', 'stubic'));
  z.push(duz(L0, L1, 'plastika', 'rampa'), duz(D0, D1, 'plastika', 'rampa'), duz(L1, D1, 'plastika', 'rampa'));
  return { z, L0, D0, L1, D1 };
}

// ---------- Грелиново звонце: мета на малом острву (лице гледа ка левој палици) ----------
function zvonce() {
  const z = [];
  const A = [297, 453], B = [331, 441], C = [323, 497];
  z.push(duz(A, B, 'plastika', 'ostrvo'), duz(B, C, 'plastika', 'ostrvo'), duz(C, A, 'plastika', 'ostrvo'));
  for (const p of [A, B, C]) z.push(krug(p, 4.5, 'stubic', 'stubic'));
  const ux = B[0] - A[0], uy = B[1] - A[1], ul = Math.hypot(ux, uy), u = [ux / ul, uy / ul], n = [u[1], -u[0]];
  const m = [(A[0] + B[0]) / 2 + n[0] * 6, (A[1] + B[1]) / 2 + n[1] * 6];
  return { z, meta: { a: [m[0] + u[0] * 11, m[1] + u[1] * 11], b: [m[0] - u[0] * 11, m[1] - u[1] * 11] }, A, B, C, m, n };
}

// ---------- цео распоред ----------
function napravi() {
  const d = donjiDeo({ klin: [[8, 532], [24, 462], [8, 420]] });
  const zidovi = d.zidovi.slice();
  const gs = gornjaStrana(), ml = mlin(), lv = levak(), zv = zvonce();
  for (const z of gs.z) { zidovi.push(z); zidovi.push(ogledaloZida(z, XC)); }
  for (const z of ml.z) { zidovi.push(z); if (z.id !== 'svod') zidovi.push(ogledaloZida(z, XC)); }
  zidovi.push(...lv.z, ...zv.z);

  const mete = [
    { id: 'M', ...ml.mete[0] }, { id: 'L', ...ml.mete[1] },
    { id: 'I', a: og(ml.mete[1].b), b: og(ml.mete[1].a) }, { id: 'N', a: og(ml.mete[0].b), b: og(ml.mete[0].a) },
    { id: 'zvonce', ...zv.meta },
  ];

  // мехурићи киселине на врху стола
  const odbojnici = [
    { id: 'k1', x: 186, y: 918, r: 25, udar: 1500 },
    { id: 'k2', x: 294, y: 918, r: 25, udar: 1500 },
    { id: 'k3', x: 240, y: 984, r: 25, udar: 1500 },
  ];

  // Клапна на излазу из стазе клипа, од преграде до лука, из три дела који се благо савијају:
  // испаљена лопта је одгурне и прође, а лопта која кругом стигне слева клизи низ њу право у десну стазу
  // (и обрнуто: лопта која се пење уз десну стазу уз њу глатко стигне на лук).
  // (доњи део је усправан и лежи у равни преграде, да лопта са клапне пређе на преграду без степеника)
  const K0 = naKrugu(LUK_C, LUK_R, 55.7), K1 = [446.4, 940.6], K2 = [468, 874], K3 = [468, 812];
  const kapije = [
    { id: 'kap_klip', a: K3, b: K2 }, { id: 'kap_klip2', a: K2, b: K1 }, { id: 'kap_klip3', a: K1, b: K0 },
  ].concat([
    { id: 'klapna_l', a: gs.klapna.a, b: gs.klapna.b },
    { id: 'klapna_d', a: og(gs.klapna.b), b: og(gs.klapna.a) },
  ]);

  const prekidaci = d.prekidaci.concat([
    { id: 'krug_l', x: 28, y: 700, w: 40, h: 16 }, { id: 'krug_d', x: 451, y: 700, w: 36, h: 16 },
  ]);

  const rupe = [
    { id: 'mlin', x: MLIN.x, y: MLIN.y, r: MLIN.r, smer: 90, ugao: 100, izlaz: { x: 243, y: 768, ugao: -84, v: 500 } },
  ];

  const vrteske = [{ id: 'tocak', a: [11, 775], b: [45, 775] }];

  // слуз на зиду Млина: лопта која силази низ бочну стазу успори, па мирно стигне на горњу палицу
  // Слузи има и дуж вођице и горње палице: лопта се по палици котрља полако, па играч има времена за ударац
  // (колико полако, зависи од тежине: правила постављају брзину траке „pal_*”).
  const vrh = [GOR.x + Math.cos(rad(GOR.mir)) * (GOR.duz + 6), GOR.y + Math.sin(rad(GOR.mir)) * (GOR.duz + 6)];
  const usporivaci = [
    { id: 'sluz_l', x0: 8, x1: XS, y0: 650, y1: 752, v: 520, k: 30, smer: 'dole' },
    { id: 'sluz_d', x0: 2 * XC - XS, x1: 472, y0: 650, y1: 752, v: 520, k: 30, smer: 'dole' },
    { id: 'pal_l', a: gs.kraj, b: vrh, sirina: 34, v: 130, k: 40, smer: 'dole' },
    { id: 'pal_d', a: og(gs.kraj), b: og(vrh), sirina: 34, v: 130, k: 40, smer: 'dole' },
  ];

  const palice = d.palice.concat([
    { id: 'LG', taster: 'L', x: GOR.x, y: GOR.y, duz: GOR.duz, rb: GOR.rb, rt: GOR.rt, mir: GOR.mir, gore: GOR.gore },
    { id: 'DG', taster: 'D', x: 2 * XC - GOR.x, y: GOR.y, duz: GOR.duz, rb: GOR.rb, rt: GOR.rt, mir: 180 - GOR.mir, gore: 180 - GOR.gore },
  ]);

  // ---------- шине (цеви); висине су висине средишта лопте ----------
  // Грло: од уста уз леву страну, преко левог крила, па одозго у Млин
  const ua = rad(USTA.ugao);
  const GRLO = [
    [USTA.x, USTA.y, R], [USTA.x + Math.cos(ua) * 46, USTA.y + Math.sin(ua) * 46, 23], [166, 492, 38], [163, 548, 52],
    [161, 612, 60], [159, 690, 64], [161, 756, 64], [176, 798, 60], [206, 814, 52], [234, 806, 42],
  ];
  // Вратанца: из Млина, преко свода и мехурића, кроз задњу ивицу стола
  const VRATA = [[MLIN.x, MLIN.y, R], [246, 826, 34], [258, 872, 60], [276, 940, 84], [300, 1012, 98], [312, 1085, 104]];
  // долазак са суседног места: цев одозго спушта лопту у леву стазу, изнад Воденичког точка
  const DOL = [[96, 1085, 104], [84, 1052, 98], [62, 1010, 84], [40, 960, 66], [29, 900, 52], [28, 846, 46]];
  const sine = [
    { id: 'grlo', tacke: GRLO, ulaz: { pola: 15.5 }, kraj: 'ispusti', kocnica: { od: 260, do: 2000, v: 520 }, izlazV: 160 },
    { id: 'izlaz', tacke: VRATA, ulaz: false, kraj: 'van', pogon: { v: 650 } },
    { id: 'dolazak', tacke: DOL, ulaz: false, kraj: 'ispusti', kocnica: { od: 0, do: 2000, v: 520 }, izlazV: 300 },
  ];

  return {
    id: 'mlin', ime: 'Млин', telo: 'желудац',
    sirina: SIRINA, duzina: DUZINA, nagib: 6.5,
    zidovi, palice, pracke: d.pracke, mete, odbojnici, kapije, prekidaci, rupe, vrteske, odvodi: d.odvodi, vracaci: d.vracaci, sine,
    usporivaci, klip: d.klip, skretnice: {},
    // за приказ и пробе
    geo: {
      XC, PAL, GOR, leva: d.leva, LUK_C, LUK_R, MLIN, USTA, XS, gornja: gs, mlin: ml, levak: lv, zvonce: zv, GRLO, VRATA, DOL,
      // затворени делови стола (острва), у које лопта не може да уђе
      zatvoreno: [[lv.L0, lv.D0, lv.D1, lv.L1], [zv.A, zv.B, zv.C]],
    },
  };
}

export const STO = napravi();
export default STO;

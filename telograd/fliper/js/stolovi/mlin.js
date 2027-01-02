// Сто „Млин” (желудац): распоред.
// Мере су у милиметрима (514 × 1067, лопта 27 mm). x иде удесно, y од играча ка задњој ивици.
// Доњи део (палице, праћке, стазе) је заједнички свим столовима (zajednicko.js); изнад њега је Млин:
//
//  - Млин: пањ у средини стола. Његов зид је округла арена са троја врата (двоја доле, ка палицама,
//    и једна горе, ка језеру). У арени се окреће вртлог, који лопту носи у круг и вуче ка рупи у средини;
//  - цев „Грло”: уста лево испод пања, цев се пење уз леву страну, а жичана спирала је спушта у арену;
//  - Грелиново звонце: мета на челу пања, између доњих врата;
//  - слова М-Л-И-Н: четири мете на косој табли десно од пања, окренуте ка левој палици;
//  - језеро киселине изнад пања: три мехурића (одбојника);
//  - бочне стазе уз ивице (круг око стола у оба смера), у левој Воденички точак (вртешка);
//  - олук: жичана шина којом Млин враћа самлевену лопту до десне палице;
//  - Вратанца: лопта коју Млин прогута излази цевчицом кроз задњу ивицу стола, у Доњи град.

import { R } from '../fizika.js';
import { rad, duz, krug, luk, naKrugu } from '../oblik.js';
import { XC, SIRINA, DUZINA, LUK_C, LUK_R, PAL, og, donjiDeo } from './zajednicko.js';

const XS = 48;                    // унутрашњи зид бочне стазе
// пањ: средина, полупречник осе зида, пола дебљине зида, рупа, врата (углови средина) и пола ширине врата у степенима
const MLIN = { x: 240, y: 560, rz: 82, deb: 4, r: 17, vrata: [232, 308, 90], pola: 24, vrtlog: 74 };

// ---------- пањ: три лука зида између врата ----------
function panj() {
  const z = [];
  const c = [MLIN.x, MLIN.y], [vl, vd, vg] = MLIN.vrata, p = MLIN.pola;
  const lukovi = [[vg + p, vl - p, 'levi'], [vl + p, vd - p, 'celo'], [vd + p, 360 + vg - p, 'desni']];
  for (const [a0, a1, ime] of lukovi) {
    z.push(luk(c, MLIN.rz, a0, a1, 'drvo', 'nevid', { id: 'panj_' + ime, deb: MLIN.deb }));
    z.push(krug(naKrugu(c, MLIN.rz, a0), MLIN.deb + 1.5, 'stubic', 'nevid'), krug(naKrugu(c, MLIN.rz, a1), MLIN.deb + 1.5, 'stubic', 'nevid'));
  }
  // Грелиново звонце: мета на челу пања, гледа ка палицама
  const yz = MLIN.y - MLIN.rz - MLIN.deb - 4.5;
  const zvonce = { a: [MLIN.x + 13, yz], b: [MLIN.x - 13, yz] };
  return { z, lukovi, zvonce, yz };
}

// ---------- табла са словима М-Л-И-Н: коса даска десно од пања, лице јој гледа ка левој палици ----------
// Острво је троугао уз зид десне бочне стазе; горња ивица је нагнута ка пању, па лопта са ње сиђе у пролаз.
function tabla() {
  const z = [];
  const XD = 2 * XC - XS;                                     // зид десне бочне стазе
  const DOLE = [XD - 2, 522], VRH = [386, 604], IZA = [XD - 2, 616];
  z.push(duz(DOLE, VRH, 'plastika', 'ostrvo', { deb: 2 }), duz(VRH, IZA, 'plastika', 'ostrvo', { deb: 2 }));
  z.push(krug(VRH, 2.2, 'plastika', 'nevid'));                  // заобљен врх у равни ивица: лопта преко њега глатко сиђе
  const ux = DOLE[0] - VRH[0], uy = DOLE[1] - VRH[1], ul = Math.hypot(ux, uy), u = [ux / ul, uy / ul];   // од врха наниже
  // нормала лица: лево-доле
  const nl = [u[1], -u[0]][0] < 0 ? [u[1], -u[0]] : [-u[1], u[0]];
  const na = (k) => [VRH[0] + ux * k + nl[0] * 7.5, VRH[1] + uy * k + nl[1] * 7.5];
  // мета гледа у смеру nl: нормала дужи a→b је (−dy, dx)
  const meta = (m) => {
    const a = [m[0] + u[0] * 10, m[1] + u[1] * 10], b = [m[0] - u[0] * 10, m[1] - u[1] * 10];
    const nx = -(b[1] - a[1]), ny = b[0] - a[0];
    return nx * nl[0] + ny * nl[1] > 0 ? { a, b } : { a: b, b: a };
  };
  const M = [0.15, 0.385, 0.62, 0.855].map(na);
  return { z, DOLE, VRH, IZA, n: nl, u, M, mete: M.map(meta) };
}

// ---------- уста цеви „Грло”: левак од два стубића и провидних зидова ----------
const USTA = { x: 112, y: 432, ugao: 108 };
function levak() {
  const z = [];
  const a = rad(USTA.ugao), tx = Math.cos(a), ty = Math.sin(a), bx = -ty, by = tx;   // b: лево од правца
  const POLA = 31, UZE = 19, DUB = 84;
  const L0 = [USTA.x + bx * POLA, USTA.y + by * POLA], D0 = [USTA.x - bx * POLA, USTA.y - by * POLA];
  const L1 = [USTA.x + bx * UZE + tx * DUB, USTA.y + by * UZE + ty * DUB];
  const D1 = [USTA.x - bx * UZE + tx * DUB, USTA.y - by * UZE + ty * DUB];
  z.push(krug(L0, 4.5, 'stubic', 'stubic'), krug(D0, 4.5, 'stubic', 'stubic'));
  z.push(duz(L0, L1, 'plastika', 'rampa'), duz(D0, D1, 'plastika', 'rampa'), duz(L1, D1, 'plastika', 'rampa'));
  return { z, L0, D0, L1, D1, t: [tx, ty] };
}

// ---------- цео распоред ----------
function napravi() {
  const d = donjiDeo({ klin: [[8, 532], [24, 462], [8, 420]] });
  const zidovi = d.zidovi.slice();
  const pn = panj(), tb = tabla(), lv = levak();
  zidovi.push(...pn.z, ...lv.z, ...tb.z);
  // бочне стазе: унутрашњи зид са стубићем на оба краја (десни почиње ниже, од табле са словима)
  zidovi.push(krug([XS, 556], 5.5, 'stubic', 'stubic'), duz([XS, 558], [XS, 800], 'metal', 'lim', { deb: 2 }), krug([XS, 802], 5, 'stubic', 'stubic'));
  const XD = 2 * XC - XS;
  zidovi.push(krug([XD, 518], 5.5, 'stubic', 'stubic'), duz([XD, 520], [XD, 800], 'metal', 'lim', { deb: 2 }), krug([XD, 802], 5, 'stubic', 'stubic'));

  const mete = [
    { id: 'M', ...tb.mete[0] }, { id: 'L', ...tb.mete[1] }, { id: 'I', ...tb.mete[2] }, { id: 'N', ...tb.mete[3] },
    { id: 'zvonce', ...pn.zvonce },
  ];

  // мехурићи киселине у језеру изнад пања
  const odbojnici = [
    { id: 'k1', x: 165, y: 775, r: 25, udar: 1500 },
    { id: 'k2', x: 315, y: 775, r: 25, udar: 1500 },
    { id: 'k3', x: 240, y: 856, r: 25, udar: 1500 },
  ];

  // Клапна на излазу из стазе клипа, од преграде до лука, из три дела који се благо савијају:
  // испаљена лопта је одгурне и прође, а лопта која кругом стигне слева клизи низ њу право у десну стазу
  // (и обрнуто: лопта која се пење уз десну стазу уз њу глатко стигне на лук).
  const K0 = naKrugu(LUK_C, LUK_R, 55.7), K1 = [446.4, 940.6], K2 = [468, 874], K3 = [468, 812];
  const kapije = [{ id: 'kap_klip', a: K3, b: K2 }, { id: 'kap_klip2', a: K2, b: K1 }, { id: 'kap_klip3', a: K1, b: K0 }];

  const prekidaci = d.prekidaci.concat([
    { id: 'krug_l', x: 28, y: 700, w: 40, h: 16 }, { id: 'krug_d', x: 451, y: 700, w: 36, h: 16 },
  ]);

  // рупа у средини вртлога: гута лопту коју вртлог довуче (пребрза је прелети); излаз бирају правила
  const rupe = [{ id: 'mlin', x: MLIN.x, y: MLIN.y, r: MLIN.r, vmax: 380, izlaz: { x: MLIN.x, y: MLIN.y, ugao: 236, v: 430 } }];
  const vrtlozi = [{ id: 'mlin', x: MLIN.x, y: MLIN.y, r: MLIN.vrtlog, omega: -7, uvlaci: 45 }];

  const vrteske = [{ id: 'tocak', a: [11, 775], b: [45, 775] }];

  // слуз на зиду Млина: лопта која силази низ бочну стазу успори, па мирно стигне до палице
  const usporivaci = [
    { id: 'sluz_l', x0: 8, x1: XS, y0: 610, y1: 752, v: 520, k: 30, smer: 'dole' },
    { id: 'sluz_d', x0: 2 * XC - XS, x1: 472, y0: 610, y1: 752, v: 520, k: 30, smer: 'dole' },
  ];

  // ---------- шине (цеви); висине су висине средишта лопте ----------
  // Грло: од уста уз леву страну, па спирално (у смеру казаљке) наниже у арену
  const GRLO = [[USTA.x, USTA.y, R]];
  const ua = rad(USTA.ugao);
  GRLO.push([USTA.x + Math.cos(ua) * 44, USTA.y + Math.sin(ua) * 44, 25], [88, 520, 42], [80, 570, 54], [78, 628, 62], [86, 684, 66], [112, 722, 66], [150, 722, 66], [184, 690, 66], [212, 642, 66]);
  const SP = { r0: 60, r1: 44, z0: 66, z1: 46, a0: 90, a1: -180 };        // три четвртине круга: лопта стигне са леве стране, у смеру вртлога
  for (let i = 0; i <= 12; i++) {
    const k = i / 12, a = rad(SP.a0 + (SP.a1 - SP.a0) * k), r = SP.r0 + (SP.r1 - SP.r0) * k;
    GRLO.push([MLIN.x + r * Math.cos(a), MLIN.y + r * Math.sin(a), SP.z0 + (SP.z1 - SP.z0) * k]);
  }
  // Олук: жичана шина којом Млин враћа самлевену лопту. Полази са зида пања, обиђе таблу са словима
  // и спусти лопту у десну унутрашњу стазу, одакле се она мирно докотрља до десне палице.
  const OLUK = [[322, 575, 41.5], [352, 592, 46], [392, 598, 50], [424, 578, 52], [437, 530, 50], [437, 470, 46], [432, 410, 38], [423, 355, 26], [415.5, 322, 15], [414.5, 306, R]];
  // Вратанца: лопта коју је Млин прогутао излази иза језера и цевчицом одлази кроз задњу ивицу стола
  const VRATA = [[300, 912, R], [302, 940, 36], [306, 985, 74], [310, 1035, 98], [312, 1085, 104]];
  // долазак са суседног места: цев одозго спушта лопту у леву стазу, изнад Воденичког точка
  const DOL = [[96, 1085, 104], [84, 1052, 98], [62, 1010, 84], [40, 960, 66], [29, 900, 52], [28, 846, 46]];
  const sine = [
    { id: 'grlo', tacke: GRLO, ulaz: { pola: 17 }, kraj: 'ispusti', kocnica: { od: 120, do: 5000, v: 480 }, pogon: { v: 430, k: 8 }, izlazV: 300 },   // Грло само гура залогај (не да му да стане)
    { id: 'oluk', tacke: OLUK, ulaz: false, kraj: 'ispusti', kocnica: { od: 0, do: 2000, v: 520 }, pogon: { v: 260, k: 6 }, izlazV: 240 },
    { id: 'izlaz', tacke: VRATA, ulaz: false, kraj: 'van', pogon: { v: 650 } },
    { id: 'dolazak', tacke: DOL, ulaz: false, kraj: 'ispusti', kocnica: { od: 0, do: 2000, v: 520 }, izlazV: 300 },
  ];

  return {
    id: 'mlin', ime: 'Млин', telo: 'желудац',
    sirina: SIRINA, duzina: DUZINA, nagib: 6.5,
    zidovi, palice: d.palice, pracke: d.pracke, mete, odbojnici, kapije, prekidaci, rupe, vrtlozi, vrteske, odvodi: d.odvodi, vracaci: d.vracaci, sine,
    usporivaci, klip: d.klip, skretnice: {},
    // за приказ и пробе
    geo: {
      XC, PAL, leva: d.leva, LUK_C, LUK_R, MLIN, USTA, XS, panj: pn, tabla: tb, levak: lv, GRLO, OLUK, VRATA, DOL, SP,
      // затворени делови стола (острва), у које лопта не може да уђе
      zatvoreno: [[lv.L0, lv.D0, lv.D1, lv.L1], [tb.DOLE, tb.VRH, tb.IZA]],
    },
  };
}

export const STO = napravi();
export default STO;

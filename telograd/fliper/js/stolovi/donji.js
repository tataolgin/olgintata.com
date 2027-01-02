// Сто „Доњи град” (црева): распоред.
// Дугачак сто: 514 × 1500 mm (лопта 27 mm). x иде удесно, y од играча ка задњој ивици.
// Игра се у два дела, а камера клизи за лоптом из једног у други:
//
//  - ГОРЕ, Стража: мали флипер у великом. Две кратке палице близу једна другој (на истим тастерима
//    као доње), изнад њих ред од четири мете које падају (уљези), иза реда одбојник, лево рупа „Труба”,
//    десно рупа „Капија”. Испаљена лопта обиђе горњи лук и прво стигне овде. Једини излаз из горњег дела
//    је пролаз између малих палица: лопта кроз њега пада у доњи део стола, на Клупу;
//  - ДОЛЕ, лавиринт: Клупа (рупа на средини, у коју падне лопта одозго), три одбојника (перле),
//    табла „Ланци” са три мете лево, и уста цеви „Црево” право изнад десне палице;
//  - „Црево”: дугачка цев која вијуга преко стола (од уста улево, па слева надесно) и лопту носи назад
//    горе, на десну малу палицу. Доњи град је најдужи део Телограда;
//  - Капија: кад је отворена, лопта из десне рупе горе одлази цевчицом кроз задњу ивицу стола.

import { R } from '../fizika.js';
import { rad, duz, krug, linija, zaobli, ogledaloZida } from '../oblik.js';
import { XC, SIRINA, LUK_C, LUK_R, PAL, og, vodjicaDoPalice, donjiDeo } from './zajednicko.js';

export const DUZINA = 1500;
const DY = DUZINA - 1067;
const LUK = [LUK_C[0], LUK_C[1] + DY];

// ---------- Стража: мале палице и вођице до њих ----------
const MPAL = { x: 170, y: 1012, duz: 52, rb: 10, rt: 6.5, mir: -30, gore: 25 };
function straza() {
  const z = [];
  const v = vodjicaDoPalice(MPAL, 10, 2.5);
  const vod = [v.tacke[0], v.tacke[1]];
  for (const q of linija(vod, 'zica', 'zica', { deb: 2.5, id: 'vodjica_ml' })) { z.push(q); z.push(ogledaloZida(q, XC)); }
  // стубић на крају вођице уз зид и његово огледало уз преграду стазе клипа
  z.push(krug(v.tacke[1], 4.5, 'stubic', 'stubic'), krug(og(v.tacke[1]), 4.5, 'stubic', 'stubic'));
  // ред уљеза: четири мете које падају, на две воде (као кров), са стубићем на оба краја. Док уљези стоје, ред
  // је зид; кад падну, пут до Гутача иза њих је отворен. Лопта која падне одозго на ред скотрља се у страну.
  const YU = 1288, SIR = 15, X0 = 189, KORAK = 34, NAGIB = Math.tan(rad(14));
  const naRedu = (x) => YU + (x <= XC ? x - (X0 - SIR) : X0 + 3 * KORAK + SIR - x) * NAGIB;
  const uljezi = [0, 1, 2, 3].map((i) => { const x = X0 + i * KORAK; return { id: 'u' + (i + 1), a: [x + SIR, naRedu(x + SIR)], b: [x - SIR, naRedu(x - SIR)], spusta: true }; });
  const KL = [X0 - SIR - 4, YU - 8], KD = [X0 + 3 * KORAK + SIR + 4, YU - 8];      // ниже од краја реда, да лопта не стане између
  z.push(krug(KL, 4.5, 'stubic', 'stubic'), krug(KD, 4.5, 'stubic', 'stubic'));
  // левак испод пролаза између малих палица: лопту која падне одозго доведе на Клупу
  const LEV = [[196, 904], [219, 858]];
  for (const q of linija(LEV, 'zica', 'zica', { deb: 2.5, id: 'levak_k' })) { z.push(q); z.push(ogledaloZida(q, XC)); }
  return { z, vodjica: vod, uljezi, YU, KL, KD, LEV };
}

// ---------- табла „Ланци”: острво уз леви зид, лице гледа ка десној палици ----------
function lanci() {
  const z = [];
  const DOLE = [10, 520], VRH = [62, 612], IZA = [10, 656];
  z.push(duz(DOLE, VRH, 'plastika', 'ostrvo', { deb: 2 }), duz(VRH, IZA, 'plastika', 'ostrvo', { deb: 2 }));
  z.push(krug(VRH, 2.2, 'plastika', 'nevid'));
  const ux = VRH[0] - DOLE[0], uy = VRH[1] - DOLE[1], ul = Math.hypot(ux, uy), u = [ux / ul, uy / ul];
  const n = [u[1], -u[0]];                                       // десно-доле
  const M = [0.2, 0.5, 0.8].map((k) => [DOLE[0] + ux * k + n[0] * 7.5, DOLE[1] + uy * k + n[1] * 7.5]);
  const meta = (m) => {
    const a = [m[0] + u[0] * 11, m[1] + u[1] * 11], b = [m[0] - u[0] * 11, m[1] - u[1] * 11];
    const nx = -(b[1] - a[1]), ny = b[0] - a[0];
    return nx * n[0] + ny * n[1] > 0 ? { a, b } : { a: b, b: a };
  };
  return { z, DOLE, VRH, IZA, n, u, M, mete: M.map(meta) };
}

// ---------- уста цеви „Црево”: левак од два стубића и провидних зидова ----------
const USTA = { x: 318, y: 575, ugao: 84 };      // право изнад десне палице: њен најлакши ударац
function levak() {
  const z = [];
  const a = rad(USTA.ugao), tx = Math.cos(a), ty = Math.sin(a), bx = -ty, by = tx;
  const POLA = 37, UZE = 19, DUB = 84;
  const L0 = [USTA.x + bx * POLA, USTA.y + by * POLA], D0 = [USTA.x - bx * POLA, USTA.y - by * POLA];
  const L1 = [USTA.x + bx * UZE + tx * DUB, USTA.y + by * UZE + ty * DUB];
  const D1 = [USTA.x - bx * UZE + tx * DUB, USTA.y - by * UZE + ty * DUB];
  z.push(krug(L0, 4.5, 'stubic', 'stubic'), krug(D0, 4.5, 'stubic', 'stubic'));
  z.push(duz(L0, L1, 'plastika', 'rampa'), duz(D0, D1, 'plastika', 'rampa'), duz(L1, D1, 'plastika', 'rampa'));
  return { z, L0, D0, L1, D1, t: [tx, ty] };
}

function napravi() {
  const d = donjiDeo({ duzina: DUZINA, klin: [[8, 500], [24, 440], [8, 400]] });
  const zidovi = d.zidovi.slice();
  const st = straza(), ln = lanci(), lv = levak();
  zidovi.push(...st.z, ...ln.z, ...lv.z);

  const palice = d.palice.concat([
    { id: 'LG', taster: 'L', x: MPAL.x, y: MPAL.y, duz: MPAL.duz, rb: MPAL.rb, rt: MPAL.rt, mir: MPAL.mir, gore: MPAL.gore, inercija: 900 },
    { id: 'DG', taster: 'D', x: 2 * XC - MPAL.x, y: MPAL.y, duz: MPAL.duz, rb: MPAL.rb, rt: MPAL.rt, mir: 180 - MPAL.mir, gore: 180 - MPAL.gore, inercija: 900 },
  ]);

  const mete = [
    { id: 'l1', ...ln.mete[0] }, { id: 'l2', ...ln.mete[1] }, { id: 'l3', ...ln.mete[2] },
    ...st.uljezi,
  ];

  const odbojnici = [
    { id: 'p1', x: 170, y: 640, r: 24, udar: 1450 },
    { id: 'p2', x: 406, y: 640, r: 24, udar: 1450 },
    { id: 'p3', x: 236, y: 688, r: 24, udar: 1450 },
    { id: 'gutac', x: 240, y: 1388, r: 24, udar: 1300 },        // горе, иза реда уљеза
  ];

  const prekidaci = d.prekidaci.concat([
    { id: 'gore', x: 34, y: 1170, w: 48, h: 16 },                // лопта је обишла лук и улази у горњи део слева
    { id: 'pad', x: 240, y: 958, w: 70, h: 14 },                 // лопта је кроз пролаз између малих палица пала доле
  ]);

  // рупе: Клупа (хвата лопту која падне одозго), Труба и Капија (горе)
  const rupe = [
    { id: 'klupa', x: 240, y: 838, r: 16, vmax: 560, izlaz: { x: 240, y: 838, ugao: 255, v: 300 } },
    { id: 'truba', x: 88, y: 1300, r: 18, izlaz: { x: 88, y: 1300, ugao: 270, v: 240 } },
    { id: 'kapija', x: 392, y: 1300, r: 18, izlaz: { x: 392, y: 1300, ugao: 270, v: 240 } },
  ];

  // слуз уз леви зид горе: лопта која обиђе лук стигне на малу палицу мирно
  const usporivaci = [
    { id: 'sluz_g', x0: 8, x1: 64, y0: 1112, y1: 1236, v: 430, k: 30, smer: 'dole' },
    // и на обе вођице до малих палица: лопта на палицу стиже довољно споро да се ударац лако погоди
    { id: 'sluz_ml', a: st.vodjica[1], b: st.vodjica[0], sirina: 30, v: 270, k: 30, smer: 'dole' },
    { id: 'sluz_md', a: og(st.vodjica[1]), b: og(st.vodjica[0]), sirina: 30, v: 270, k: 30, smer: 'dole' },
  ];

  // ---------- шине (цеви); висине су висине средишта лопте ----------
  const ua = rad(USTA.ugao);
  const CREVO = [
    // цев почиње у уском делу левка: шта год уђе у левак, левак доведе до ње
    [USTA.x + Math.cos(ua) * 56, USTA.y + Math.sin(ua) * 56, R], [USTA.x + Math.cos(ua) * 96, USTA.y + Math.sin(ua) * 96, 26],
    // прва вијуга: од уста улево, тик изнад одбојника (ниже од клупе, да цев не заклони Становнике)
    [326, 692, 40], [308, 714, 52], [268, 724, 64], [200, 722, 66], [130, 720, 66], [82, 726, 66],
    // заокрет уз леви зид
    [48, 752, 66], [38, 800, 64], [48, 848, 62],
    // друга вијуга: слева надесно, изнад наслона клупе (довољно испод малих палица да их не заклони)
    [84, 876, 60], [150, 884, 60], [240, 884, 60], [330, 884, 60], [392, 888, 60],
    // уз десну страну горе, преко вођице, до десне мале палице
    [436, 912, 60], [452, 962, 58], [452, 1040, 54], [452, 1084, 48], [442, 1128, 38], [432, 1160, 24],
  ];
  const VRATA = [[392, 1300, R], [394, 1336, 36], [398, 1386, 74], [402, 1440, 98], [404, DUZINA + 18, 104]];
  const DOL = [[96, DUZINA + 18, 104], [84, DUZINA - 15, 98], [62, DUZINA - 57, 84], [44, DUZINA - 110, 66], [36, DUZINA - 170, 52], [36, DUZINA - 226, 46]];
  const sine = [
    { id: 'crevo', tacke: CREVO, ulaz: { pola: 16 }, kraj: 'ispusti', kocnica: { od: 120, do: 9000, v: 560 }, pogon: { v: 520, k: 8 }, izlazV: 200 },
    { id: 'izlaz', tacke: VRATA, ulaz: false, kraj: 'van', pogon: { v: 650 } },
    { id: 'dolazak', tacke: DOL, ulaz: false, kraj: 'ispusti', kocnica: { od: 0, do: 2000, v: 520 }, izlazV: 300 },
  ];

  return {
    id: 'donji', ime: 'Доњи град', telo: 'црева',
    sirina: SIRINA, duzina: DUZINA, nagib: 6.5,
    zidovi, palice, pracke: d.pracke, mete, odbojnici, kapije: d.kapije, prekidaci, rupe, odvodi: d.odvodi, vracaci: d.vracaci, sine,
    usporivaci, klip: { ...d.klip, vmin: 1900, vmax: 2550 }, skretnice: {},
    // камера: док је најнижа лопта у доњем делу стола (до 930), слика стоји на доњим палицама и диже се за лоптом
    // као на обичном столу; кад лопта оде горе (изнад 1020), доња ивица слике пређе под мале палице
    // (лопта која одоздо одскочи у џеп испод вођице мале палице још је доле: рачуна се као да је испод 930)
    kamera: {
      zone: [[930, null], [1020, 880]],
      y(x, y) {
        const [p, k] = st.vodjica, lx = x > XC ? 2 * XC - x : x;             // стаза клипа (x > 472) није џеп
        if (lx >= p[0] || y < 930 || x > 472) return y;
        return y < p[1] + (k[1] - p[1]) * (p[0] - lx) / (p[0] - k[0]) ? 930 : y;
      },
    },
    geo: {
      XC, PAL, MPAL, leva: d.leva, LUK_C: LUK, LUK_R, USTA, straza: st, lanci: ln, levak: lv, CREVO, VRATA, DOL,
      zatvoreno: [[lv.L0, lv.D0, lv.D1, lv.L1], [ln.DOLE, ln.VRH, ln.IZA]],
    },
  };
}

export const STO = napravi();
export default STO;

// Оно што је на сваком столу исто, јер је део ормана: доње палице, праћке, унутрашње и спољне стазе,
// одводи, враћачи и стаза клипа. Сто изнад тога гради свој распоред.
// Мере су у милиметрима (сто 514 × 1067); доњи део је симетричан око x = 240.

import { rad, duz, krug, luk, linija, zaobli, ogledaloZida, pomeri } from '../oblik.js';

export const XC = 240;
export const SIRINA = 514, DUZINA = 1067;
export const LUK_C = [257, 800], LUK_R = 249;       // горњи лук
export const PAL = { x: 152.5, y: 118, duz: 70, rb: 11.8, rt: 7.6, mir: -30, gore: 25 };
export const og = (p) => [2 * XC - p[0], p[1]];

// горње лице палице у миру: тачка додира код осовине и правац ка врху
export function licePalice(p) {
  const th = rad(p.mir), s = (p.rb - p.rt) / p.duz, c = Math.sqrt(1 - s * s);
  const lx = p.rb * s, ly = p.rb * c;
  const ang = th - Math.asin(s);
  return {
    x: p.x + lx * Math.cos(th) - ly * Math.sin(th), y: p.y + lx * Math.sin(th) + ly * Math.cos(th),
    dx: Math.cos(ang), dy: Math.sin(ang),
  };
}

// Жичана вођица која лежи у истој правој са горњим лицем палице (лопта са ње глатко пређе на палицу):
// од осовине уназад до усправне линије x = doX. Враћа { tacke: [код палице, на линији], lice }.
export function vodjicaDoPalice(p, doX, deb = 2.5) {
  const lice = licePalice(p), nx = -lice.dy, ny = lice.dx;
  const naLicu = (t) => [lice.x + lice.dx * t - nx * deb, lice.y + lice.dy * t - ny * deb];   // оса вођице испод лица
  const t = (lice.x - nx * deb - doX) / lice.dx;
  return { tacke: [naLicu(-11), naLicu(-t)], lice };
}

// Лева страна доњег дела (десна је огледало): вођица унутрашње стазе, стубић између стаза, праћка
// и клин на бочном зиду. klin: три тачке клина (врх у средини).
export function levaStrana(op = {}) {
  const z = [];
  const DEB = 2.5;
  const v = vodjicaDoPalice(PAL, 45, DEB);
  const vodjica = zaobli(v.tacke[0], v.tacke[1], [45, 300], 18, 8);
  z.push(...linija(vodjica, 'zica', 'zica', { deb: DEB, id: 'vodjica_l' }));
  z.push(krug([45, 303], 5.5, 'stubic', 'stubic', { id: 'stub_staza_l' }));

  // праћка: три стубића и гума око њих
  const T = [90, 324], BL = [90, 218], BR = [141, 191], RP = 6.5;
  for (const p of [T, BL, BR]) z.push(krug(p, RP, 'stubic', 'stubic'));
  const [la, lb] = pomeri(BL, T, RP);       // лева страна, уз унутрашњу стазу
  z.push(duz(la, lb, 'guma', 'guma'));
  const [da, db] = pomeri(BR, BL, RP);      // доња страна
  z.push(duz(da, db, 'guma', 'guma'));
  const [ka, kb] = pomeri(T, BR, RP);       // лице које избацује лопту

  // клин на бочном зиду: лопту која силази уз зид скреће ка унутрашњој стази
  const klin = op.klin || [[8, 548], [25, 468], [8, 424]];
  z.push(...linija(klin, 'metal', 'lim', { deb: 1.5 }));

  return { z, pracka: { a: ka, b: kb }, T, BL, BR };
}

// Доњи део стола, цео: зидови обе стране, бокови, горњи лук, преграда стазе клипа, праћке, палице,
// прекидачи у стазама, одводи, враћачи и клип.
// op.duzina: дужина стола (подразумевано 1067). Дужи сто има исти доњи део, а лук и стаза клипа су даље.
export function donjiDeo(op = {}) {
  const leva = levaStrana(op);
  const zidovi = [];
  const dy = (op.duzina ?? DUZINA) - DUZINA, lukC = [LUK_C[0], LUK_C[1] + dy];
  for (const z of leva.z) { zidovi.push(z); zidovi.push(ogledaloZida(z, XC)); }
  zidovi.push(duz([8, -40], [8, lukC[1]], 'drvo', 'bok'));
  zidovi.push(duz([506, -40], [506, lukC[1]], 'drvo', 'bok'));
  zidovi.push(luk(lukC, LUK_R, 0, 180, 'metal', 'luk', { id: 'luk' }));
  zidovi.push(duz([471, -40], [471, 832 + dy], 'drvo', 'pregrada', { deb: 3 }));
  zidovi.push(krug([471, 832 + dy], 3.2, 'metal', 'nevid'));
  return {
    leva, zidovi, lukC,
    pracke: [
      { id: 'pracka_l', a: leva.pracka.a, b: leva.pracka.b, udar: 1550 },
      { id: 'pracka_d', a: og(leva.pracka.b), b: og(leva.pracka.a), udar: 1550 },
    ],
    palice: [
      { id: 'L', x: PAL.x, y: PAL.y, duz: PAL.duz, rb: PAL.rb, rt: PAL.rt, mir: PAL.mir, gore: PAL.gore },
      { id: 'D', x: 2 * XC - PAL.x, y: PAL.y, duz: PAL.duz, rb: PAL.rb, rt: PAL.rt, mir: 180 - PAL.mir, gore: 180 - PAL.gore },
    ],
    prekidaci: [
      { id: 'unutra_l', x: 65.5, y: 262, r: 10 }, { id: 'unutra_d', x: 414.5, y: 262, r: 10 },
      { id: 'spolja_l', x: 25, y: 250, r: 10 }, { id: 'spolja_d', x: 455, y: 250, r: 10 },
      { id: 'vracac_l', x: 25, y: 158, w: 34, h: 26 }, { id: 'vracac_d', x: 455, y: 158, w: 34, h: 26 },
      { id: 'klip_izlaz', x: 484, y: 810 + dy, w: 30, h: 14 },
    ],
    kapije: [{ id: 'kap_klip', a: [471, 834 + dy], b: [496, 872 + dy] }],       // клапна на излазу из стазе клипа
    odvodi: [
      { id: 'sredina', x0: 135, y0: -80, x1: 345, y1: 42 },
      { id: 'levo', x0: -20, y0: -80, x1: 135, y1: 104 },
      { id: 'desno', x0: 345, y0: -80, x1: 471, y1: 104 },
    ],
    vracaci: [
      { id: 'vr_l', x: 25, y: 150, r: 18, vx: 0, vy: 3300 },
      { id: 'vr_d', x: 455, y: 150, r: 18, vx: 0, vy: 3300 },
    ],
    klip: { x: 490, y: 70, pola: 15, vmin: 1250, vmax: 3400 },
  };
}

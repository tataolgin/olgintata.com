// Помоћне функције за цртање распореда стола (зидови, лукови, заобљења, огледало).
// Све мере су у милиметрима; x иде удесно, y од играча ка дну стола (ка задњој ивици).

export const rad = (d) => d * Math.PI / 180;
export const deg = (r) => r * 180 / Math.PI;

export function duz(a, b, mat, vid, jos) {
  return Object.assign({ t: 'duz', a: [a[0], a[1]], b: [b[0], b[1]], mat, vid }, jos || {});
}
export function krug(c, r, mat, vid, jos) {
  return Object.assign({ t: 'krug', c: [c[0], c[1]], r, mat, vid }, jos || {});
}
export function luk(c, r, a0, a1, mat, vid, jos) {
  return Object.assign({ t: 'luk', c: [c[0], c[1]], r, a0, a1, mat, vid }, jos || {});
}

// изломљена линија као низ дужи
export function linija(tacke, mat, vid, jos) {
  const out = [];
  for (let i = 0; i < tacke.length - 1; i++) out.push(duz(tacke[i], tacke[i + 1], mat, vid, jos));
  return out;
}

// заобљење угла у тачки B (између A–B и B–C) полупречником r; враћа низ тачака од A до C
export function zaobli(A, B, C, r, n = 8) {
  const u1 = [A[0] - B[0], A[1] - B[1]], u2 = [C[0] - B[0], C[1] - B[1]];
  const l1 = Math.hypot(u1[0], u1[1]), l2 = Math.hypot(u2[0], u2[1]);
  u1[0] /= l1; u1[1] /= l1; u2[0] /= l2; u2[1] /= l2;
  const cosA = u1[0] * u2[0] + u1[1] * u2[1];
  const pola = Math.acos(Math.max(-1, Math.min(1, cosA))) / 2;
  const d = Math.min(r / Math.tan(pola), l1 * 0.95, l2 * 0.95);
  const rr = d * Math.tan(pola);
  const P1 = [B[0] + u1[0] * d, B[1] + u1[1] * d], P2 = [B[0] + u2[0] * d, B[1] + u2[1] * d];
  const bis = [u1[0] + u2[0], u1[1] + u2[1]];
  const bl = Math.hypot(bis[0], bis[1]) || 1;
  const cd = rr / Math.sin(pola);
  const O = [B[0] + bis[0] / bl * cd, B[1] + bis[1] / bl * cd];
  let a1 = Math.atan2(P1[1] - O[1], P1[0] - O[0]), a2 = Math.atan2(P2[1] - O[1], P2[0] - O[0]);
  let da = a2 - a1;
  while (da > Math.PI) da -= 2 * Math.PI;
  while (da < -Math.PI) da += 2 * Math.PI;
  const out = [A];
  for (let i = 0; i <= n; i++) { const a = a1 + da * i / n; out.push([O[0] + rr * Math.cos(a), O[1] + rr * Math.sin(a)]); }
  out.push(C);
  return out;
}

// огледало око усправне осе x = xc
export function ogledaloZida(z, xc) {
  const o = (p) => [2 * xc - p[0], p[1]];
  const n = Object.assign({}, z);
  if (z.t === 'duz') { n.a = o(z.b); n.b = o(z.a); }
  else if (z.t === 'krug') n.c = o(z.c);
  else if (z.t === 'luk') { n.c = o(z.c); n.a0 = 180 - z.a1; n.a1 = 180 - z.a0; }
  if (z.id) n.id = z.id.replace(/_l$/, '_d');
  return n;
}

// померање дужи упоредо са собом (у леву страну смера a→b за d > 0)
export function pomeri(a, b, d) {
  const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy);
  const nx = -dy / l * d, ny = dx / l * d;
  return [[a[0] + nx, a[1] + ny], [b[0] + nx, b[1] + ny]];
}

export function naKrugu(c, r, ugaoStep) {
  return [c[0] + r * Math.cos(rad(ugaoStep)), c[1] + r * Math.sin(rad(ugaoStep))];
}

// обрис светлећег уметка у табли (круг, стрелица, троугао, плочица), као низ тачака [x, y]
export function obrisUmetka(u) {
  const a = rad(u.ugao ?? 90), c = Math.cos(a), s = Math.sin(a);
  const tr = (px, py) => [u.x + px * c - py * s, u.y + px * s + py * c];   // px дуж смера уметка
  const r = u.r ?? 10;
  if (u.oblik === 'strelica') {
    // стрелица са врхом у смеру угла: дужина 2,4 r, ширина 1,7 r
    return [[1.25, 0], [0.15, 0.85], [0.15, 0.42], [-1.15, 0.42], [-1.15, -0.42], [0.15, -0.42], [0.15, -0.85]].map((p) => tr(p[0] * r, p[1] * r));
  }
  if (u.oblik === 'trougao') return [[1.1, 0], [-0.75, 0.95], [-0.75, -0.95]].map((p) => tr(p[0] * r, p[1] * r));
  if (u.oblik === 'plocica') {
    const w = (u.w ?? 2 * r) / 2, h = (u.h ?? r) / 2, k = Math.min(w, h) * 0.45, out = [];
    for (const [cx, cy, a0] of [[w - k, h - k, 0], [-w + k, h - k, 90], [-w + k, -h + k, 180], [w - k, -h + k, 270]]) {
      for (let i = 0; i <= 4; i++) { const t = rad(a0 + 22.5 * i); out.push(tr(cx + k * Math.cos(t), cy + k * Math.sin(t))); }
    }
    return out;
  }
  const out = [], n = u.n ?? 32;
  for (let i = 0; i < n; i++) { const t = 2 * Math.PI * i / n; out.push([u.x + r * Math.cos(t), u.y + r * Math.sin(t)]); }
  return out;
}

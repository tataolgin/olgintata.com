// Грађа за 3D сто: мали градитељи облика (зид, стубић, жичана вођица, гума, цев, палица).
// Мере су у милиметрима као у физици. Физика: x удесно, y уз сто, z увис.
// У простору за цртање: X = x, Y = z (увис), Z = −y.

import * as T from './three/three.fliper.min.js';

export const P = (x, y, z = 0) => new T.Vector3(x, z, -y);

// кутија дуж дужи a→b (пола дебљине deb са сваке стране), висине h, од висине z0
export function kutija(a, b, deb, h, z0 = 0) {
  const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy);
  const g = new T.BoxGeometry(len, h, 2 * deb);
  g.rotateY(Math.atan2(dy, dx));
  g.translate((a[0] + b[0]) / 2, z0 + h / 2, -(a[1] + b[1]) / 2);
  return g;
}

export function valjak(c, r, h, z0 = 0, seg = 20, rGore = null) {
  const g = new T.CylinderGeometry(rGore ?? r, r, h, seg);
  g.translate(c[0], z0 + h / 2, -c[1]);
  return g;
}

export function kugla(c, r, z, seg = 16) {
  const g = new T.SphereGeometry(r, seg, Math.max(8, seg >> 1));
  g.translate(c[0], z, -c[1]);
  return g;
}

// шипка између две тачке у простору (физичке координате [x, y, z])
export function sipka(p1, p2, r, seg = 8) {
  const a = P(p1[0], p1[1], p1[2]), b = P(p2[0], p2[1], p2[2]);
  const d = new T.Vector3().subVectors(b, a), len = d.length();
  const g = new T.CylinderGeometry(r, r, len, seg, 1, false);
  const q = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize());
  g.applyQuaternion(q);
  g.translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2);
  return g;
}

// раван облик из низа тачака [x, y] (физика), положен на висину z
export function ploca(tacke, z = 0) {
  const s = new T.Shape();
  tacke.forEach((p, i) => (i ? s.lineTo(p[0], p[1]) : s.moveTo(p[0], p[1])));
  s.closePath();
  const g = new T.ShapeGeometry(s);
  g.rotateX(-Math.PI / 2);
  g.translate(0, z, 0);
  return g;
}

// облик извучен увис: од z0 до z0 + h
export function izvuci(tacke, h, z0 = 0, kosina = 0, rupe = null) {
  const s = new T.Shape();
  tacke.forEach((p, i) => (i ? s.lineTo(p[0], p[1]) : s.moveTo(p[0], p[1])));
  s.closePath();
  for (const r of rupe || []) {
    const pth = new T.Path();
    r.forEach((p, i) => (i ? pth.lineTo(p[0], p[1]) : pth.moveTo(p[0], p[1])));
    pth.closePath();
    s.holes.push(pth);
  }
  const g = new T.ExtrudeGeometry(s, {
    depth: h - 2 * kosina, bevelEnabled: kosina > 0, bevelThickness: kosina, bevelSize: kosina, bevelSegments: 2, curveSegments: 8,
  });
  g.rotateX(-Math.PI / 2);
  g.translate(0, z0 + kosina, 0);
  return g;
}

// обрис палице у њеном систему (x дуж палице): два круга и две тангенте, у смеру супротном од казаљке
export function obrisPalice(duz, rb, rt, n = 14, dodatak = 0) {
  const a = Math.asin((rb - rt) / duz), RB = rb + dodatak, RT = rt + dodatak;
  const t0 = Math.PI / 2 - a, out = [];
  for (let i = 0; i <= n; i++) { const t = t0 + (Math.PI + 2 * a) * i / n; out.push([RB * Math.cos(t), RB * Math.sin(t)]); }
  for (let i = 0; i <= n; i++) { const t = -t0 + (Math.PI - 2 * a) * i / n; out.push([duz + RT * Math.cos(t), RT * Math.sin(t)]); }
  return out;
}

// затворена гума око стубића (средишта [x,y] у смеру супротном од казаљке), на висини z
export function gumaOko(stubici, r, z, rGume = 2.1) {
  const pts = [];
  const n = stubici.length;
  if (n === 1) {
    const g = new T.TorusGeometry(r, rGume, 8, 28);
    g.rotateX(Math.PI / 2);
    g.translate(stubici[0][0], z, -stubici[0][1]);
    return g;
  }
  for (let i = 0; i < n; i++) {
    const a = stubici[(i + n - 1) % n], b = stubici[i], c = stubici[(i + 1) % n];
    // спољне нормале ивица a→b и b→c (за поредак супротан од казаљке спољна нормала је десно од смера)
    const n1 = norm([b[1] - a[1], -(b[0] - a[0])]), n2 = norm([c[1] - b[1], -(c[0] - b[0])]);
    let a1 = Math.atan2(n1[1], n1[0]), a2 = Math.atan2(n2[1], n2[0]);
    while (a2 < a1) a2 += 2 * Math.PI;
    const k = Math.max(3, Math.ceil((a2 - a1) / 0.25));
    for (let j = 0; j <= k; j++) { const t = a1 + (a2 - a1) * j / k; pts.push(P(b[0] + r * Math.cos(t), b[1] + r * Math.sin(t), z)); }
    // права деоница до следећег стубића: неколико тачака, да крива не „набрекне”
    const e0 = [b[0] + r * n2[0], b[1] + r * n2[1]], e1 = [c[0] + r * n2[0], c[1] + r * n2[1]];
    for (let j = 1; j < 6; j++) pts.push(P(e0[0] + (e1[0] - e0[0]) * j / 6, e0[1] + (e1[1] - e0[1]) * j / 6, z));
  }
  const kriva = new T.CatmullRomCurve3(pts, true, 'catmullrom', 0.12);
  return new T.TubeGeometry(kriva, pts.length * 2, rGume, 8, true);
}
function norm(v) { const l = Math.hypot(v[0], v[1]) || 1; return [v[0] / l, v[1] / l]; }

// цев дуж шине (крива из физике): прстенови полупречника r око средишта лопте.
// otvor(s) враћа полуугао покривености мерен од дна (π = пуна цев, мање = олук отворен одозго).
export function cevDuzKrive(kriva, op = {}) {
  const r = op.r ?? 16.5, seg = op.seg ?? 18, korak = op.korak ?? 2, zMin = op.zMin ?? 0.4;
  const od = op.od ?? 0, doS = op.do ?? kriva.duzina;
  const otvor = op.otvor || (() => Math.PI);
  const poz = [], nor = [], uv = [], ind = [];
  const i0 = Math.max(0, Math.round(od / kriva.ds)), i1 = Math.min(kriva.n - 1, Math.round(doS / kriva.ds));
  let red = 0;
  for (let i = i0; i <= i1; i += korak) {
    const ii = Math.min(i, i1);
    const c = [kriva.P[3 * ii], kriva.P[3 * ii + 1], kriva.P[3 * ii + 2]];
    const t = [kriva.T[3 * ii], kriva.T[3 * ii + 1], kriva.T[3 * ii + 2]];
    // бочно = t × увис, горе = бочно × t
    let sx = t[1], sy = -t[0], sz = 0; const sl = Math.hypot(sx, sy) || 1; sx /= sl; sy /= sl;
    const gx = sy * t[2] - sz * t[1], gy = sz * t[0] - sx * t[2], gz = sx * t[1] - sy * t[0];
    const A = otvor(ii * kriva.ds);
    for (let j = 0; j <= seg; j++) {
      const f = -A + 2 * A * j / seg;                 // 0 = дно
      const cs = -Math.cos(f), sn = Math.sin(f);
      let nx = gx * cs + sx * sn, ny = gy * cs + sy * sn, nz = gz * cs + sz * sn;
      let x = c[0] + nx * r, y = c[1] + ny * r, z = c[2] + nz * r;
      if (z < zMin) z = zMin;
      poz.push(x, z, -y); nor.push(nx, nz, -ny); uv.push(j / seg, ii * kriva.ds / 60);
    }
    if (red > 0) {
      const a = (red - 1) * (seg + 1), b = red * (seg + 1);
      for (let j = 0; j < seg; j++) ind.push(a + j, b + j, a + j + 1, a + j + 1, b + j, b + j + 1);
    }
    red++;
    if (ii === i1) break;
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(poz, 3));
  g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  g.setIndex(ind);
  return g;
}

// обруч око цеви на месту s
export function obrucNaKrivi(kriva, s, r, deb = 1.6) {
  const i = Math.max(0, Math.min(kriva.n - 1, Math.round(s / kriva.ds)));
  const g = new T.TorusGeometry(r, deb, 6, 24);
  const t = P(kriva.T[3 * i], kriva.T[3 * i + 1], kriva.T[3 * i + 2]).normalize();
  g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 0, 1), t));
  g.translate(kriva.P[3 * i], kriva.P[3 * i + 2], -kriva.P[3 * i + 1]);
  return g;
}

// жичана вођица: две шипке на две висине дуж изломљене линије, са ножицама
export function zicanaVodjica(tacke, z1 = 8.5, z2 = 20, r = 1.7) {
  const delovi = [];
  for (let i = 0; i < tacke.length - 1; i++) {
    const a = tacke[i], b = tacke[i + 1];
    for (const z of [z1, z2]) { delovi.push(sipka([a[0], a[1], z], [b[0], b[1], z], r, 6)); delovi.push(kugla(b, r, z, 8)); }
  }
  for (const p of [tacke[0], tacke[tacke.length - 1]]) delovi.push(sipka([p[0], p[1], 0], [p[0], p[1], z2], r, 6), kugla(p, r, z1, 8), kugla(p, r, z2, 8));
  return T.mergeGeometries(delovi.map(bezIndeksa));
}

// жичана шина дуж криве из физике: две доње и две бочне жице, полуобручи испод и ножице до табле
export function zicanaSina(kriva, op = {}) {
  const r = op.r ?? 1.5, korak = op.korak ?? 14, obruc = op.obruc ?? 58, nozica = op.nozica ?? 116;
  const delovi = [];
  const tacka = (s) => {
    const i = Math.max(0, Math.min(kriva.n - 1, Math.round(s / kriva.ds)));
    const c = [kriva.P[3 * i], kriva.P[3 * i + 1], kriva.P[3 * i + 2]], t = [kriva.T[3 * i], kriva.T[3 * i + 1], kriva.T[3 * i + 2]];
    let sx = t[1], sy = -t[0]; const sl = Math.hypot(sx, sy) || 1; sx /= sl; sy /= sl;
    return { c, sx, sy };
  };
  // положај жице: бочно b и увис u од средишта лопте (лопта полупречника 13,5 лежи на доњим жицама)
  const ZICE = [[-8.5, -11.5], [8.5, -11.5], [-15.5, 1.5], [15.5, 1.5]];
  const na = (q, [b, u]) => [q.c[0] + q.sx * b, q.c[1] + q.sy * b, Math.max(r, q.c[2] + u)];
  let pre = null;
  for (let s = 0; s <= kriva.duzina + 0.01; s += korak) {
    const q = tacka(Math.min(s, kriva.duzina));
    if (pre) for (const z of ZICE) delovi.push(sipka(na(pre, z), na(q, z), r, 6));
    pre = q;
  }
  for (let s = op.od ?? 8; s <= kriva.duzina - 4; s += obruc) {
    const q = tacka(s);
    const red = [[-15.5, 1.5], [-13.5, -6], [-8.5, -11.5], [0, -13.4], [8.5, -11.5], [13.5, -6], [15.5, 1.5]].map((z) => na(q, z));
    for (let i = 0; i < red.length - 1; i++) delovi.push(sipka(red[i], red[i + 1], r * 0.9, 6));
  }
  if (nozica > 0) for (let s = op.nozicaOd ?? 30; s <= kriva.duzina - 40; s += nozica) {
    const q = tacka(s), dno = na(q, [0, -13.4]);
    if (dno[2] > 14) delovi.push(sipka([dno[0], dno[1], 0], dno, r * 1.1, 6));
  }
  return T.mergeGeometries(delovi.map(bezIndeksa));
}

export function bezIndeksa(g) { return g.index ? g.toNonIndexed() : g; }

// спајање више облика у један (мање позива за цртање)
export function spoji(delovi) {
  const lista = delovi.filter(Boolean).map((g) => {
    const n = bezIndeksa(g);
    if (!n.attributes.uv) n.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array(n.attributes.position.count * 2), 2));
    if (!n.attributes.normal) n.computeVertexNormals();
    for (const k of Object.keys(n.attributes)) if (k !== 'position' && k !== 'normal' && k !== 'uv') n.deleteAttribute(k);
    return n;
  });
  if (!lista.length) return null;
  return T.mergeGeometries(lista, false);
}

// „надувен” рељеф из провидности слике: сличица постаје пуна фигура (предња и задња страна).
// Враћа облик у равни XY (ширина 1, средиште у 0), дебљина по Z.
export function reljefIzSlike(slika, op = {}) {
  const N = op.mreza ?? 88, deb = op.debljina ?? 0.16, prag = op.prag ?? 110;
  const w = N, h = Math.max(8, Math.round(N * slika.height / slika.width));
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const x = c.getContext('2d', { willReadFrequently: true });
  x.drawImage(slika, 0, 0, w, h);
  const px = x.getImageData(0, 0, w, h).data;
  const un = new Uint8Array(w * h);
  for (let i = 0; i < w * h; i++) un[i] = px[4 * i + 3] > prag ? 1 : 0;
  // растојање до ивице (два пролаза)
  const D = new Float32Array(w * h).fill(1e6);
  const at = (i, j) => (i < 0 || j < 0 || i >= w || j >= h ? 0 : D[j * w + i]);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (!un[j * w + i]) D[j * w + i] = 0;
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    if (!un[j * w + i]) continue;
    D[j * w + i] = Math.min(D[j * w + i], at(i - 1, j) + 1, at(i, j - 1) + 1, at(i - 1, j - 1) + 1.414, at(i + 1, j - 1) + 1.414);
  }
  for (let j = h - 1; j >= 0; j--) for (let i = w - 1; i >= 0; i--) {
    if (!un[j * w + i]) continue;
    D[j * w + i] = Math.min(D[j * w + i], at(i + 1, j) + 1, at(i, j + 1) + 1, at(i + 1, j + 1) + 1.414, at(i - 1, j + 1) + 1.414);
  }
  let dmax = 0; for (let i = 0; i < w * h; i++) if (D[i] > dmax) dmax = D[i];
  const zona = Math.max(2, dmax * (op.zaobljenje ?? 0.75));
  const vis = (d) => { const u = Math.min(1, d / zona); return deb * Math.sqrt(1 - (1 - u) * (1 - u)); };
  const poz = [], uv = [], ind = [];
  const idx = new Int32Array(w * h).fill(-1);
  const sx = 1 / w, ar = h / w;
  for (const strana of [1, -1]) {
    idx.fill(-1);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      // теме постоји ако је оно или сусед унутра (да ивица иде до нуле)
      let blizu = false;
      for (let b = -1; b <= 1 && !blizu; b++) for (let a = -1; a <= 1; a++) { const ii = i + a, jj = j + b; if (ii >= 0 && jj >= 0 && ii < w && jj < h && un[jj * w + ii]) { blizu = true; break; } }
      if (!blizu) continue;
      idx[j * w + i] = poz.length / 3;
      const X = (i + 0.5) * sx - 0.5, Y = (0.5 - (j + 0.5) / h) * ar;
      poz.push(X, Y, strana * (un[j * w + i] ? vis(D[j * w + i]) : 0));
      uv.push((i + 0.5) / w, 1 - (j + 0.5) / h);
    }
    for (let j = 0; j < h - 1; j++) for (let i = 0; i < w - 1; i++) {
      const a = idx[j * w + i], b = idx[j * w + i + 1], d = idx[(j + 1) * w + i], e = idx[(j + 1) * w + i + 1];
      if (a < 0 || b < 0 || d < 0 || e < 0) continue;
      if (strana > 0) ind.push(a, d, b, b, d, e); else ind.push(a, b, d, b, e, d);
    }
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(poz, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  g.setIndex(ind);
  g.computeVertexNormals();
  return { geo: g, odnos: ar };
}

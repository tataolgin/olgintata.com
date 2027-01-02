// Подлога стола: цртеж из мапе Телограда, а преко њега све што је на правој табли одштампано:
// светлећи уметци (угашени изглед), натписи, прорези прекидача, рупа и стаза клипа.
// Све је платно (canvas), које приказ после користи као слику табле.

import { obrisUmetka } from './oblik.js';

const hex = (n) => '#' + n.toString(16).padStart(6, '0');
function rgb(n) { return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
function tamnija(n, k, a = 1) { const [r, g, b] = rgb(n); return `rgba(${Math.round(r * k)},${Math.round(g * k)},${Math.round(b * k)},${a})`; }
export const PISMO = '"Shantell Sans", "Golos Text", system-ui, sans-serif';

export function ucitajSliku(put) {
  return new Promise((da, ne) => {
    const s = new Image();
    s.decoding = 'async';
    s.onload = () => da(s);
    s.onerror = () => ne(new Error('слика се није учитала: ' + put));
    s.src = put;
  });
}

// сличица места исечена у квадрат (за кружне уметке)
export function kvadrat(slika, n = 256) {
  const c = document.createElement('canvas'); c.width = c.height = n;
  const x = c.getContext('2d');
  const m = Math.min(slika.width, slika.height);
  x.drawImage(slika, (slika.width - m) / 2, (slika.height - m) / 2, m, m, 0, 0, n, n);
  return c;
}

// Црта целу подлогу. Враћа платно.
export function nacrtajPodlogu(sto, izgled, slike, sirinaPx) {
  const W = Math.round(sirinaPx), k = W / sto.sirina, H = Math.round(sto.duzina * k);
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const x = c.getContext('2d');
  const X = (v) => v * k, Y = (v) => (sto.duzina - v) * k;

  // 1) цртеж
  if (slike.podloga) x.drawImage(slike.podloga, 0, 0, W, H);
  else { x.fillStyle = '#c9a36b'; x.fillRect(0, 0, W, H); }
  // мало тамније и топлије, да светла и лопта дођу до израза
  x.fillStyle = 'rgba(28,14,30,0.20)'; x.fillRect(0, 0, W, H);
  const vin = x.createRadialGradient(W / 2, H * 0.52, H * 0.18, W / 2, H * 0.52, H * 0.62);
  vin.addColorStop(0, 'rgba(0,0,0,0)'); vin.addColorStop(1, 'rgba(10,4,18,0.34)');
  x.fillStyle = vin; x.fillRect(0, 0, W, H);

  // 2) стаза клипа: тамна трака са стрелицама
  const g = sto.geo;
  if (sto.klip) {
    const x0 = X(474), x1 = X(506);
    const gr = x.createLinearGradient(x0, 0, x1, 0);
    gr.addColorStop(0, 'rgba(34,18,12,0.86)'); gr.addColorStop(0.5, 'rgba(70,40,24,0.80)'); gr.addColorStop(1, 'rgba(34,18,12,0.86)');
    const yl = g && g.LUK_C ? g.LUK_C[1] : 800;
    x.fillStyle = gr; x.fillRect(x0, Y(yl), x1 - x0, Y(-40) - Y(yl));
    x.strokeStyle = 'rgba(255,220,150,0.55)'; x.lineWidth = X(2.2); x.lineCap = 'round'; x.lineJoin = 'round';
    for (let y = 170; y < yl - 20; y += 64) {
      x.beginPath(); x.moveTo(X(481), Y(y)); x.lineTo(X(490), Y(y + 11)); x.lineTo(X(499), Y(y)); x.stroke();
    }
  }

  // оно што сто сам штампа на табли (трагови, шаре), испод рупа, уметака и натписа
  if (izgled.podlogaCrtez) { x.save(); izgled.podlogaCrtez(x, { X, Y, k, sto, slike }); x.restore(); }

  // 3) рупе (Бубањ): тамна јама са сенком и металним рубом
  for (const r of sto.rupe || []) {
    const cx = X(r.x), cy = Y(r.y), rr = X(r.r + 1.5);
    const sen = x.createRadialGradient(cx, cy, rr * 0.7, cx, cy, rr * 1.9);
    sen.addColorStop(0, 'rgba(0,0,0,0.55)'); sen.addColorStop(1, 'rgba(0,0,0,0)');
    x.fillStyle = sen; x.beginPath(); x.arc(cx, cy, rr * 1.9, 0, 7); x.fill();
    const jama = x.createRadialGradient(cx, cy - rr * 0.3, rr * 0.1, cx, cy, rr);
    jama.addColorStop(0, '#000'); jama.addColorStop(1, '#1a0f0c');
    x.fillStyle = jama; x.beginPath(); x.arc(cx, cy, rr, 0, 7); x.fill();
  }

  // 4) прорези прекидача у стазама
  x.fillStyle = 'rgba(12,8,6,0.85)';
  for (const p of sto.prekidaci || []) {
    if (p.w) continue;
    zaobljen(x, X(p.x) - X(1.1), Y(p.y) - X(8), X(2.2), X(16), X(1.1)); x.fill();
  }

  // 5) уметци
  for (const u of izgled.umeci || []) if (!u.samoSjaj) umetak(x, u, X, Y, k, slike);      // samoSjaj: светло без уметка у табли

  // 6) натписи
  for (const n of izgled.natpisi || []) natpis(x, n, X, Y, k);
  return c;
}

function zaobljen(x, l, t, w, h, r) {
  x.beginPath();
  x.moveTo(l + r, t); x.arcTo(l + w, t, l + w, t + h, r); x.arcTo(l + w, t + h, l, t + h, r);
  x.arcTo(l, t + h, l, t, r); x.arcTo(l, t, l + w, t, r); x.closePath();
}

function putanja(x, tacke, X, Y) {
  x.beginPath();
  tacke.forEach((p, i) => (i ? x.lineTo(X(p[0]), Y(p[1])) : x.moveTo(X(p[0]), Y(p[1]))));
  x.closePath();
}

function umetak(x, u, X, Y, k, slike) {
  const ob = obrisUmetka(u);
  const cx = X(u.x), cy = Y(u.y), r = (u.r ?? 10) * k;
  x.save();
  // сенка руба
  x.shadowColor = 'rgba(0,0,0,0.55)'; x.shadowBlur = r * 0.25;
  putanja(x, ob, X, Y);
  x.fillStyle = tamnija(u.boja, 0.30, 0.96); x.fill();
  x.shadowBlur = 0;
  x.clip();
  if (u.slika && slike['mesto_' + u.slika]) {
    const s = kvadrat(slike['mesto_' + u.slika], 256);
    x.globalAlpha = 0.5; x.drawImage(s, cx - r, cy - r, 2 * r, 2 * r); x.globalAlpha = 1;
    x.fillStyle = 'rgba(24,10,16,0.4)'; x.fillRect(cx - r, cy - r, 2 * r, 2 * r);
  } else {
    // зраци као на пластичном уметку
    x.strokeStyle = tamnija(u.boja, 0.62, 0.55); x.lineWidth = Math.max(1, r * 0.035);
    for (let i = 0; i < 28; i++) { const a = i * Math.PI / 14; x.beginPath(); x.moveTo(cx + Math.cos(a) * r * 0.18, cy + Math.sin(a) * r * 0.18); x.lineTo(cx + Math.cos(a) * r * 1.5, cy + Math.sin(a) * r * 1.5); x.stroke(); }
    const sj = x.createRadialGradient(cx - r * 0.3, cy - r * 0.35, 0, cx, cy, r * 1.3);
    sj.addColorStop(0, tamnija(u.boja, 0.75, 0.55)); sj.addColorStop(1, tamnija(u.boja, 0.2, 0));
    x.fillStyle = sj; x.fillRect(cx - r * 1.6, cy - r * 1.6, r * 3.2, r * 3.2);
  }
  x.restore();
  // руб
  putanja(x, ob, X, Y);
  x.lineWidth = Math.max(1.5, 0.9 * k); x.strokeStyle = 'rgba(16,9,8,0.92)'; x.stroke();
  x.lineWidth = Math.max(1, 0.3 * k); x.strokeStyle = tamnija(u.boja, 0.9, 0.5); x.stroke();
  if (u.natpis) {
    const vel = (u.r ?? 10) * (u.slova ?? 1.05) * k;
    x.font = `700 ${vel}px ${PISMO}`; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.fillStyle = 'rgba(255,255,255,0.86)'; x.strokeStyle = 'rgba(10,6,6,0.75)'; x.lineWidth = vel * 0.16; x.lineJoin = 'round';
    const py = cy + vel * 0.05 - (u.pomak ?? 0) * k;
    x.strokeText(u.natpis, cx, py); x.fillText(u.natpis, cx, py);
  }
}

function natpis(x, n, X, Y, k) {
  const vel = (n.vel ?? 8) * k;
  x.save();
  x.translate(X(n.x), Y(n.y));
  if (n.ugao) x.rotate(-n.ugao * Math.PI / 180);
  x.font = `700 ${vel}px ${PISMO}`; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.lineJoin = 'round'; x.lineWidth = vel * 0.26; x.strokeStyle = 'rgba(20,10,8,0.88)';
  x.strokeText(n.tekst, 0, 0);
  x.fillStyle = n.boja || '#fff6e2'; x.fillText(n.tekst, 0, 0);
  x.restore();
}

// ---------- мале слике које приказ користи као материјал ----------

// светло уметка: бела мрља са зрацима (боји се бојом уметка)
export function slikaSjaja(n = 128) {
  const c = document.createElement('canvas'); c.width = c.height = n;
  const x = c.getContext('2d');
  const g = x.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2);
  g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.45, 'rgba(255,255,255,0.78)'); g.addColorStop(1, 'rgba(255,255,255,0.42)');
  x.fillStyle = g; x.fillRect(0, 0, n, n);
  x.globalCompositeOperation = 'destination-out';
  x.strokeStyle = 'rgba(0,0,0,0.22)'; x.lineWidth = n * 0.012;
  for (let i = 0; i < 28; i++) { const a = i * Math.PI / 14; x.beginPath(); x.moveTo(n / 2 + Math.cos(a) * n * 0.08, n / 2 + Math.sin(a) * n * 0.08); x.lineTo(n / 2 + Math.cos(a) * n, n / 2 + Math.sin(a) * n); x.stroke(); }
  return c;
}

// мека округла мрља (сенка под лоптом, одсјај светла на табли)
export function slikaMrlje(n = 128, unutra = 'rgba(0,0,0,0.85)', spolja = 'rgba(0,0,0,0)', prelaz = 0.25) {
  const c = document.createElement('canvas'); c.width = c.height = n;
  const x = c.getContext('2d');
  const g = x.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2);
  g.addColorStop(0, unutra); g.addColorStop(prelaz, unutra); g.addColorStop(1, spolja);
  x.fillStyle = g; x.fillRect(0, 0, n, n);
  return c;
}

// ситне огреботине на челичној лопти: по њима се види да се лопта окреће
export function slikaOgrebotina(n = 512, seme = 7) {
  const c = document.createElement('canvas'); c.width = n; c.height = n / 2;
  const x = c.getContext('2d');
  x.fillStyle = 'rgb(128,128,128)'; x.fillRect(0, 0, n, n / 2);
  let s = seme >>> 0;
  const rnd = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  for (let i = 0; i < 900; i++) {
    const px = rnd() * n, py = rnd() * n / 2, a = rnd() * Math.PI, l = 3 + rnd() * rnd() * 46, t = rnd();
    x.strokeStyle = t > 0.5 ? `rgba(255,255,255,${0.05 + rnd() * 0.16})` : `rgba(0,0,0,${0.05 + rnd() * 0.16})`;
    x.lineWidth = 0.5 + rnd() * 0.9;
    x.beginPath(); x.moveTo(px, py); x.lineTo(px + Math.cos(a) * l, py + Math.sin(a) * l); x.stroke();
  }
  // неколико већих трагова, да се окретање види и из даљине
  for (let i = 0; i < 26; i++) {
    const px = rnd() * n, py = rnd() * n / 2, r = 2 + rnd() * 7;
    const g = x.createRadialGradient(px, py, 0, px, py, r);
    g.addColorStop(0, `rgba(0,0,0,${0.10 + rnd() * 0.14})`); g.addColorStop(1, 'rgba(0,0,0,0)');
    x.fillStyle = g; x.fillRect(px - r, py - r, 2 * r, 2 * r);
  }
  return c;
}

// натпис на плочици (кецеља, задња табла, балончићи)
export function slikaNatpisa(tekst, op = {}) {
  const w = op.w ?? 512, h = op.h ?? 128;
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const x = c.getContext('2d');
  if (op.pozadina) { x.fillStyle = op.pozadina; x.fillRect(0, 0, w, h); }
  const vel = op.vel ?? h * 0.6;
  x.font = `${op.tezina ?? 700} ${vel}px ${PISMO}`; x.textAlign = 'center'; x.textBaseline = 'middle';
  if (op.ivica) { x.lineJoin = 'round'; x.lineWidth = vel * 0.18; x.strokeStyle = op.ivica; x.strokeText(tekst, w / 2, h / 2 + vel * 0.04); }
  x.fillStyle = op.boja ?? '#fff'; x.fillText(tekst, w / 2, h / 2 + vel * 0.04);
  if (op.ispod) {
    x.font = `600 ${vel * 0.36}px ${PISMO}`; x.fillStyle = op.bojaIspod ?? 'rgba(255,255,255,0.8)';
    x.fillText(op.ispod, w / 2, h / 2 + vel * 0.78);
  }
  return c;
}

// картица на кецељи (упутство, награде): наслов у траци и неколико редова текста
export function slikaKartice(naslov, redovi, op = {}) {
  const w = op.w ?? 640, h = op.h ?? 500;
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const x = c.getContext('2d');
  const r = 26;
  x.beginPath(); x.moveTo(r, 0); x.arcTo(w, 0, w, h, r); x.arcTo(w, h, 0, h, r); x.arcTo(0, h, 0, 0, r); x.arcTo(0, 0, w, 0, r); x.closePath();
  x.fillStyle = op.papir ?? '#fff3d8'; x.fill();
  x.save(); x.clip();
  x.fillStyle = op.traka ?? '#b3261c'; x.fillRect(0, 0, w, h * 0.2);
  x.restore();
  x.lineWidth = 6; x.strokeStyle = 'rgba(70,20,10,0.55)'; x.stroke();
  x.textAlign = 'center'; x.textBaseline = 'middle';
  x.font = `800 ${h * 0.115}px ${PISMO}`; x.fillStyle = '#fff3d8'; x.fillText(naslov, w / 2, h * 0.105);
  const vel = op.vel ?? h * 0.066, red = (h * 0.74) / Math.max(1, redovi.length);
  x.textAlign = 'left'; x.fillStyle = '#3a1c10';
  redovi.forEach((t, i) => {
    const y = h * 0.24 + red * (i + 0.5);
    x.fillStyle = '#b3261c'; x.beginPath(); x.arc(w * 0.07, y, vel * 0.22, 0, 7); x.fill();
    x.fillStyle = '#3a1c10';
    // ред који не стаје прелама се у два
    x.font = `600 ${vel}px ${PISMO}`;
    const reci = t.split(' '), linije = ['']; const maxW = w * 0.82;
    for (const rec of reci) { const p = linije[linije.length - 1] ? linije[linije.length - 1] + ' ' + rec : rec; if (x.measureText(p).width > maxW && linije[linije.length - 1]) linije.push(rec); else linije[linije.length - 1] = p; }
    linije.forEach((l, k) => x.fillText(l, w * 0.12, y + (k - (linije.length - 1) / 2) * vel * 1.12));
  });
  return c;
}

// слика пластике изнад праћке: tacke су углови (у mm), crtez(x, alati) црта мотив стола у истим мерама
export function slikaPlastike(tacke, crtez, op = {}) {
  const xs = tacke.map((p) => p[0]), ys = tacke.map((p) => p[1]);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  const k = op.gustina ?? 6;                           // тачака слике по милиметру
  const c = document.createElement('canvas'); c.width = Math.ceil((x1 - x0) * k); c.height = Math.ceil((y1 - y0) * k);
  const x = c.getContext('2d');
  x.setTransform(k, 0, 0, -k, -x0 * k, y1 * k);        // даље се црта у милиметрима стола (y расте уз сто)
  const put = () => { x.beginPath(); tacke.forEach((p, i) => (i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1]))); x.closePath(); };
  put(); x.save(); x.clip();
  const g = x.createLinearGradient(0, y0, 0, y1);
  g.addColorStop(0, op.boja1 ?? '#fff1cf'); g.addColorStop(1, op.boja2 ?? '#ffd9c2');
  x.fillStyle = g; x.fillRect(x0, y0, x1 - x0, y1 - y0);
  if (crtez) crtez(x, { tacke, x0, x1, y0, y1 });
  x.restore();
  x.lineJoin = 'round';
  put(); x.lineWidth = 5.2; x.strokeStyle = op.ivica ?? '#5a1a12'; x.stroke();
  put(); x.lineWidth = 1.5; x.strokeStyle = op.ivica2 ?? '#ffcf5a'; x.stroke();
  return { slika: c, okvir: [x0, y0, x1, y1] };
}

// упаљен уметак са сликом места: светла слика и усијан прстен по ободу
export function slikaUpaljenogMesta(slika, n = 256, prsten = 'rgba(255,120,90,1)') {
  const c = document.createElement('canvas'); c.width = c.height = n;
  const x = c.getContext('2d');
  x.drawImage(kvadrat(slika, n), 0, 0, n, n);
  x.globalCompositeOperation = 'lighter';
  const g = x.createRadialGradient(n / 2, n / 2, n * 0.34, n / 2, n / 2, n * 0.5);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.78, prsten); g.addColorStop(1, prsten);
  x.fillStyle = g; x.fillRect(0, 0, n, n);
  return c;
}

// Телоград флипер: игра. Петља, команде, поени, лопте, табле и прелаз са стола на сто.
// Заједничко за све столове; сто доноси свој распоред, изглед и правила (stolovi/<сто>*.js).

import { Svet, R, DT } from './fizika.js';
import { Prikaz, KVALITETI } from './prikaz.js';
import { Zvuk } from './zvuk.js';
import { ucitajSliku } from './podloga.js';
import { STOLOVI, MAPA, sledeci, ucitajModule, sto as mesto } from './stolovi/spisak.js';

const $ = (id) => document.getElementById(id);
const LOKALNO = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
const upit = new URLSearchParams(location.search);
const fmt = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');

// ---------- памћење (само у овом прегледачу) ----------
const KLJUC = 'telograd-fliper';
const pam = { zvuk: true, kamera: 'auto', kvalitet: 'auto', tezina: 'lako', sto: 'pumpa', rekordi: {} };
try { Object.assign(pam, JSON.parse(localStorage.getItem(KLJUC) || '{}')); } catch (e) { /* без памћења */ }
function sacuvaj() { try { localStorage.setItem(KLJUC, JSON.stringify(pam)); } catch (e) { /* без памћења */ } }

// ---------- тежине: заједничке за све столове ----------
// brzina    колико брзо тече време на столу (1 = право време; распоред и ударци остају исти, све је само спорије или брже)
// stit      колико секунди после испаљивања изгубљена лопта још бесплатно дође назад
// povratak  колико пута по лопти се изгубљена лопта врати и кад штита више нема („друга прилика”)
// spas      бочни излази: 'uvek' увек враћају лопту; 'lopta' упаљени су на почетку сваке лопте, по један са сваке
//           стране, а кад се потроше, играч их поново пали на столу. Ово чита сто (правила), остало спроводи игра.
// Бројеви су одређени мерењем (alat/proba/p15-tezine.mjs): играч који реагује као човек игра целе игре.
const TEZINE = {
  lako: { id: 'lako', ime: 'Лако', brzina: 0.87, stit: 30, povratak: 1, spas: 'uvek',
    opis: 'Лопта је спорија, штит траје дуго, бочни излази увек враћају лопту, а изгубљена лопта добија другу прилику.' },
  srednje: { id: 'srednje', ime: 'Средње', brzina: 1, stit: 20, povratak: 1, spas: 'lopta',
    opis: 'Права брзина. Свака лопта има штит на почетку, спас са обе стране и једну другу прилику.' },
  tesko: { id: 'tesko', ime: 'Тешко', brzina: 1.08, stit: 12, povratak: 0, spas: 'lopta',
    opis: 'Лопта је бржа, штит је кратак и нема друге прилике.' },
};
if (!TEZINE[pam.tezina]) pam.tezina = 'lako';
// сто од ког игра почиње (играч га бира на првој табли); даље лопту води Капија
const GOTOVI = STOLOVI.filter((m) => m.gotov);
if (!GOTOVI.some((m) => m.id === pam.sto)) pam.sto = GOTOVI[0].id;
if (GOTOVI.some((m) => m.id === upit.get('sto'))) pam.sto = upit.get('sto');     // веза ?sto=mlin отвара тај сто (не памти се док играч сам не изабере)
if (!pam.rekordi || typeof pam.rekordi !== 'object') pam.rekordi = {};
// резултат из прве пробе (пре тежина) био је на садашњем „Средње”
if (pam.rekord > 0) { pam.rekordi.srednje = Math.max(pam.rekordi.srednje || 0, pam.rekord); }
delete pam.rekord;

const greske = [];
function zabelezi(e) { if (greske.length < 30) greske.push(String((e && e.stack) || e)); if (LOKALNO) console.error(e); }

const I = {
  stanje: 'ucitavanje', faza: '', pauza: false,
  stoId: pam.sto,
  STO: null, IZGLED: null, pravila: null, svet: null, prikaz: null, zvuk: new Zvuk(),
  poeni: 0, lopta: 1, LOPTI: 3, dodatne: 0, uIgri: 0, red: [],
  tez: TEZINE[pam.tezina], povratak: 0,
  stitDo: 0, stitDat: false,
  tilt: { n: 0, upoz: 0, pao: false },
  st: { svetla: {}, puls: 0 },
  puls: 0, puls2: -1,
  klip: { drzi: false, v: 0 },
  dodiri: new Map(), slike: {},
  kvalitet: 'visok', autoKvalitet: true, mera: { zbir: 0, n: 0, spustanja: 0 },
  tBonus: 0, bonus: null, prelaz: null, slika: 0, zastoj: 0, brzina: 0,
};

// ---------- оно што правила стола смеју да траже од игре ----------
const zaPravila = {
  get svet() { return I.svet; },
  get zvuk() { return I.zvuk; },
  get tezina() { return I.tez; },
  vreme: () => (I.svet ? I.svet.vreme : 0),
  poeni(n) { I.poeni += Math.round(n); },
  poruka,
  blic(ime, j) { if (I.prikaz) I.prikaz.blic(ime, j); },
  stit(sek) { I.stitDo = Math.max(I.stitDo, I.svet.vreme + sek); },
  dodatnaLopta() { I.dodatne++; lopteHud(); },
  dodajLopte(n, razmak = 1) { for (let i = 0; i < n; i++) I.red.push({ kad: I.svet.vreme + 0.9 + i * razmak, dodata: false, ispali: 0 }); },
};

// ---------- поруке ----------
let porukaT = 0;
function poruka(tekst, o = {}) {
  if (o.kasni) { setTimeout(() => poruka(tekst, Object.assign({}, o, { kasni: 0 })), o.kasni * 1000); return; }
  const el = o.vrsta === 'mala' ? $('vest') : $('poruka');
  if (o.vrsta !== 'mala') { el.style.setProperty('--traje', (o.traje || 2) + 's'); porukaT = performance.now(); }
  el.textContent = tekst;
  el.classList.remove('vidi'); void el.offsetWidth; el.classList.add('vidi');
}

// кратак савет при дну (команде), сам нестане
let savetT = 0;
function savet(tekst, sek = 6) {
  const el = $('savet'); el.textContent = tekst; el.classList.add('vidi');
  clearTimeout(savetT); savetT = setTimeout(() => el.classList.remove('vidi'), sek * 1000);
}

// ---------- табле ----------
const TABLE = ['tUcitavanje', 'tNaslov', 'tKako', 'tPodesi', 'tPauza', 'tBonus', 'tKraj', 'tPrelaz', 'tGreska'];
let otvorena = 'tUcitavanje', prethodna = null;
function tabla(id) {
  for (const t of TABLE) $(t).classList.toggle('skrivena', t !== id);
  otvorena = id;
  if (id) { const d = $(id).querySelector('.glavno'); if (d && id !== 'tBonus') setTimeout(() => { try { d.focus({ preventScroll: true }); } catch (e) { /* без фокуса */ } }, 30); }
  else $('platno').focus({ preventScroll: true });
}
function podTabla(id) { prethodna = otvorena; tabla(id); }

// ---------- натписи изнад стола ----------
const hud = { poeni: -1, lopte: '', zadatak: '', napredak: '' };
function poeniHud() { if (hud.poeni !== I.poeni) { hud.poeni = I.poeni; $('poeni').textContent = fmt(I.poeni); } }
function lopteHud() {
  let h = '';
  const preostalo = Math.max(0, I.LOPTI - I.lopta + 1);
  for (let i = 0; i < I.LOPTI; i++) h += `<i class="${i < preostalo ? '' : 'nema'}"></i>`;
  for (let i = 0; i < I.dodatne; i++) h += '<i class="dodatna"></i>';
  if (h !== hud.lopte) { hud.lopte = h; $('lopte').innerHTML = h; $('lopte').setAttribute('aria-label', `Лопта ${Math.min(I.lopta, I.LOPTI)} од ${I.LOPTI}`); }
}
function zadatakHud() {
  if (I.stanje !== 'igra') { if (hud.zadatak) { hud.zadatak = ''; $('zadatak').textContent = ''; $('napredak').innerHTML = ''; hud.napredak = ''; } return; }
  const z = I.pravila.zadatak();
  let tekst = z.tekst;
  if (I.tilt.pao) tekst = 'Љуљање: палице су угашене до краја лопте';
  else if (I.faza === 'lansiranje') tekst = I.dodirUredjaj ? 'Држи десну страну екрана, па пусти' : 'Држи размак, па пусти: лопта креће';
  if (tekst !== hud.zadatak) { hud.zadatak = tekst; $('zadatak').textContent = tekst; }
  // напредак: групе тачкица које даје сто ({ ime, vrsta, tacke: [{ da, sad }], em })
  let n = '';
  for (const g of z.grupe || []) {
    n += `<span class="grupa">${g.ime} `;
    for (const b of g.tacke) n += `<b class="${g.vrsta ? g.vrsta + ' ' : ''}${b.da ? 'da' : b.sad ? 'sad' : ''}"></b>`;
    n += g.em ? ` <em>${g.em}</em>` : '';
    n += '</span>';
  }
  if (z.mnozilac > 1) n += `<span class="grupa"><em>награда ×${z.mnozilac}</em></span>`;
  if (z.krug > 1) n += `<span class="grupa"><em>круг ${z.krug}</em></span>`;
  if (n !== hud.napredak) { hud.napredak = n; $('napredak').innerHTML = n; }
}

// ---------- лопте ----------
function stitAktivan() { return I.svet && I.svet.vreme < I.stitDo && !I.tilt.pao; }
function stazaKlipaZauzeta() { return I.svet.lopte.some((l) => l.stanje === 'sto' && l.x > 474 && l.y < 420); }
function loptaNaKlip() {
  const k = I.svet.klip;
  I.svet.dodajLoptu(k.x, k.y + R + 0.5, 0, 0);
  I.uIgri++;
}
function novaLopta() {
  I.faza = 'lansiranje'; I.tilt = { n: 0, upoz: 0, pao: false }; I.stitDo = 0; I.stitDat = false; I.red.length = 0;
  I.povratak = I.tez.povratak;
  I.pravila.novaLopta();
  loptaNaKlip();
  lopteHud();
  poruka('Лопта ' + I.lopta, { traje: 1.4 });
}
function novaIgra() {
  I.poeni = 0; I.lopta = 1; I.dodatne = 0; I.uIgri = 0; I.red.length = 0;
  I.svet.lopte.length = 0;
  for (const r of I.svet.rupe) r.lopte.length = 0;
  I.tez = TEZINE[pam.tezina]; I.povratak = I.tez.povratak;     // тежина важи за целу игру
  tezinaHud();
  I.pravila.novaIgra();
  I.stanje = 'igra'; I.pauza = false;
  $('igra').className = 'stanje-igra' + (I.dodirUredjaj ? ' na-dodir' : '');
  tabla(null);
  I.zvuk.pocetak();
  I.faza = 'lansiranje'; I.tilt = { n: 0, upoz: 0, pao: false }; I.stitDo = 0; I.stitDat = false;
  loptaNaKlip(); lopteHud(); poeniHud();
  poruka('Лопта 1', { traje: 1.4 });
  I.mera = { zbir: 0, n: 0, spustanja: I.mera.spustanja };
}

function krajLopte() {
  I.faza = 'bonus';
  I.svet.pritisni('L', false); I.svet.pritisni('D', false); I.klip.drzi = false; I.svet.nategni(0);
  const b = I.tilt.pao ? { stavke: [], mnozilac: 1, ukupno: 0 } : I.pravila.bonus();
  I.bonus = b; I.tBonus = 0; I.bonusDodat = false;
  $('poruka').classList.remove('vidi');
  $('bonusNaslov').textContent = I.tilt.pao ? 'Љуљање: без награде' : 'Крај лопте ' + I.lopta;
  $('bonusStavke').innerHTML = b.stavke.map((r) => `<li><span>${r.ime} × ${r.n}</span><span>${fmt(r.poeni)}</span></li>`).join('')
    + (b.mnozilac > 1 ? `<li><span>Множилац</span><span>×${b.mnozilac}</span></li>` : '');
  $('bonusZbir').textContent = b.ukupno ? '+' + fmt(b.ukupno) : '';
  tabla('tBonus');
}
function posleBonusa() {
  tabla(null);
  if (I.dodatne > 0) { I.dodatne--; poruka('Додатна лопта', { traje: 1.4 }); }
  else I.lopta++;
  if (I.lopta > I.LOPTI) return krajIgre();
  novaLopta();
}
function krajIgre() {
  I.stanje = 'kraj'; I.faza = '';
  const stari = pam.rekordi[I.tez.id] || 0, rekord = I.poeni > stari;
  if (rekord) { pam.rekordi[I.tez.id] = I.poeni; sacuvaj(); }
  $('krajPoeni').textContent = fmt(I.poeni);
  let opis = rekord ? `Нови најбољи резултат на „${I.tez.ime}”!` : `Најбољи резултат на „${I.tez.ime}”: ${fmt(stari)}`;
  // ко двапут прође Капију, спреман је за тежи сто
  const teza = I.tez.id === 'lako' ? TEZINE.srednje : I.tez.id === 'srednje' ? TEZINE.tesko : null;
  if (teza && I.pravila.s.krug >= 3) opis += ` Иде ти одлично: пробај и „${teza.ime}”.`;
  $('krajOpis').textContent = opis;
  $('igra').className = 'stanje-kraj';
  I.zvuk.krajIgre();
  lopteHud();
  tabla('tKraj');
}
function naNaslov() {
  I.stanje = 'naslov'; I.faza = ''; I.pauza = false;
  I.svet.lopte.length = 0; for (const r of I.svet.rupe) r.lopte.length = 0;
  I.svet.pritisni('L', false); I.svet.pritisni('D', false);
  $('igra').className = 'stanje-naslov';
  tezinaHud(); naslovHud();
  tabla('tNaslov');
  if (I.stoId !== pam.sto) postaviSto(pam.sto);       // игра се завршила на другом столу: на наслову је опет изабрани
}
// „Играј” и „Још једном”: игра почиње од стола изабраног на првој табли
async function pokreniIgru() {
  if (I.pokrece) return;
  I.pokrece = true;
  try {
    if (I.stoId !== pam.sto || I.menja) {
      for (const id of ['dIgraj', 'dPonovo']) $(id).classList.add('ceka');
      await postaviSto(pam.sto);
    }
    novaIgra();
  } finally {
    I.pokrece = false;
    for (const id of ['dIgraj', 'dPonovo']) $(id).classList.remove('ceka');
  }
}
function naslovHud() {
  const m = mesto(pam.sto);
  $('naslovSto').textContent = m.ime;
  $('naslovPod').textContent = m.telo + ' Телограда';
}
function postaviPocetniSto(id) {
  if (!GOTOVI.some((m) => m.id === id) || id === pam.sto) return;
  pam.sto = id; sacuvaj();
  osveziPodesavanja(); naslovHud();
  if (I.stanje !== 'igra') postaviSto(id);
}

// ---------- сто: склапање и замена ----------
// Подаци стола (распоред, изглед, правила, слике) су већ учитани; овде се склапају физика, приказ и правила.
// Замена је у једном кораку, па петља игре никад не види пола старог и пола новог стола.
function primeniSto(d, op = {}) {
  const stari = I.prikaz;
  I.stoId = d.STO.id; I.STO = d.STO; I.IZGLED = d.IZGLED; I.slike = d.slike; I.modul = d.pravila;
  I.svet = new Svet(I.STO);
  if (stari) stari.ugasi(true);
  I.prikaz = new Prikaz($('platno'), I.STO, I.IZGLED, I.slike, { kvalitet: I.kvalitet, kamera: kamera(), crtac: stari ? stari.crtac : null });
  I.pravila = d.pravila.napraviPravila(zaPravila);
  I.pravila.novaIgra(op);
  I.st = { svetla: {}, puls: 0 };
  I.uIgri = 0; I.red.length = 0; I.stitDo = 0; akum = 0;
  $('uputstvo').innerHTML = (d.pravila.UPUTSTVO || []).map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join('');
  hud.zadatak = ''; hud.napredak = '';
  velicina();
}
// учита и постави сто `id`; позиви иду један за другим, а последњи тражени сто је онај који остане
let redStolova = Promise.resolve();
function postaviSto(id) {
  I.menja = (I.menja || 0) + 1;
  redStolova = redStolova.then(async () => {
    try {
      if (I.stoId !== id && I.stanje !== 'igra') primeniSto(await ucitajSto(id, () => {}));
    } catch (e) { zabelezi(e); } finally { I.menja--; }
  });
  return redStolova;
}

// ---------- прелаз на суседни сто ----------
// Капија води у следеће место на путу Црвене линије. Ако тај сто још није направљен, лопта иде даље,
// до првог направљеног; ако је направљен само овај, враћа се на њега. Поени после сваке Капије вреде више.
function pocniPrelaz() {
  const { naPutu, gotov } = sledeci(I.stoId);
  const ovaj = mesto(I.stoId);
  I.faza = 'prelaz';
  I.svet.pritisni('L', false); I.svet.pritisni('D', false);
  I.zvuk.putovanje();
  const isti = !gotov || gotov.id === I.stoId;
  const cilj = isti ? ovaj : gotov;
  I.prelaz = { t: 0, cilj: cilj.id, naPutu, isti, podaci: null, ceka: false };
  // нови сто се учитава док лопта путује по мапи
  if (!isti) {
    I.prelaz.ucitava = ucitajSto(cilj.id, () => {}).then((d) => { if (I.prelaz && I.prelaz.cilj === cilj.id) I.prelaz.podaci = d; return d; });
    I.prelaz.ucitava.catch((e) => zabelezi(e));
  }
  $('prelazNad').textContent = 'Црвена линија носи лопту даље';
  const krug = I.pravila.s.krug + 1;
  $('prelazTekst').textContent = isti
    ? `Следеће место на путу је ${naPutu.ime} (${naPutu.telo}). Тај сто још није направљен, па се лопта враћа у место ${ovaj.ime}. Круг ${krug}: сви поени вреде ${krug} пута више.`
    : cilj.id === naPutu.id
      ? `Следеће место је ${cilj.ime} (${cilj.telo}). Тамо сви поени вреде ${krug} пута више.`
      : `Следеће место на путу је ${naPutu.ime} (${naPutu.telo}). Тај сто још није направљен, па Црвена линија носи лопту даље, до места ${cilj.ime} (${cilj.telo}). Тамо сви поени вреде ${krug} пута више.`;
  $('dDalje').textContent = 'Даље';
  nacrtajMapu(ovaj, naPutu, cilj);
  tabla('tPrelaz');
}
function nacrtajMapu(ovaj, naPutu, cilj) {
  const W = 1000, H = 1339, sr = (m) => [(m.mapa[0] + m.mapa[2] / 2) * W, (m.mapa[1] + m.mapa[3] / 2) * H];
  let s = '';
  for (const m of STOLOVI) {
    const [x, y, w, h] = m.mapa;
    s += `<rect x="${x * W}" y="${y * H}" width="${w * W}" height="${h * H}" rx="18" fill="${m.id === ovaj.id ? 'rgba(255,207,90,0.22)' : 'none'}" stroke="${m.gotov ? '#ffcf5a' : 'rgba(255,255,255,0.45)'}" stroke-width="${m.gotov ? 7 : 3}" ${m.gotov ? '' : 'stroke-dasharray="14 12"'}/>`;
  }
  // пут лопте: до суседног места, па (ако тог стола нема) даље до готовог или назад
  const put = [sr(ovaj), sr(naPutu)];
  if (cilj.id !== naPutu.id) put.push(sr(cilj));
  s += `<path d="M${put.map((q) => q[0] + ' ' + q[1]).join(' L')}" stroke="#ff4a3d" stroke-width="12" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`;
  s += `<circle id="mapaLopta" cx="${put[0][0]}" cy="${put[0][1]}" r="20" fill="#eef2f5" stroke="#3a3f47" stroke-width="5"/>`;
  $('mapaCrtez').innerHTML = s;
  I.prelaz.put = put;
}
function korakPrelaza(dt) {
  const p = I.prelaz; if (!p) return;
  p.t += dt;
  const el = document.getElementById('mapaLopta');
  if (el && p.put) {
    const delova = p.put.length - 1, u = Math.min(1, p.t / (0.8 + 0.8 * delova)) * delova;
    const i = Math.min(delova - 1, Math.floor(u)), v = u - i, k = v * v * (3 - 2 * v), a = p.put[i], b = p.put[i + 1];
    el.setAttribute('cx', a[0] + (b[0] - a[0]) * k); el.setAttribute('cy', a[1] + (b[1] - a[1]) * k);
  }
  if (p.t > 7) zavrsiPrelaz();
}
function zavrsiPrelaz() {
  const p = I.prelaz;
  if (!p) return;
  if (!p.isti && !p.podaci) {
    // сто још стиже (спора веза): сачекај га; ако не стигне, лопта се враћа на овај сто
    if (p.ceka) return;
    p.ceka = true;
    $('dDalje').textContent = 'Сто се склапа…';
    p.ucitava.then(() => {}, () => { p.isti = true; }).then(() => { if (I.prelaz === p) { p.ceka = false; zavrsiPrelaz(); } });
    return;
  }
  I.prelaz = null;
  const r = I.pravila.posleKapije();
  let ime = '';
  if (!p.isti) {
    try { primeniSto(p.podaci, { krug: r.krug, dolazak: true }); ime = I.STO.ime + ': '; }
    catch (e) { zabelezi(e); }
  }
  tabla(null);
  I.faza = 'tece';
  I.svet.dodajNaSinu('dolazak', 520, 0);
  I.uIgri++;
  I.stitDo = I.svet.vreme + 8;
  poruka(ime ? `${ime}поени ×${r.krug}` : `Круг ${r.krug}: поени ×${r.krug}`, { traje: 2.4 });
  I.zvuk.kapija();
}

// ---------- догађаји из физике ----------
function pan(x) { return Math.max(-1, Math.min(1, (x / I.STO.sirina - 0.5) * 1.5)); }
function obradi(dog) {
  const z = I.zvuk, pr = I.prikaz;
  for (const d of dog) {
    switch (d.t) {
      case 'palica': z.palica(d.gore, d.id[0] === 'L' ? -0.5 : 0.5); break;
      case 'palicaKraj': z.palicaKraj(d.id[0] === 'L' ? -0.5 : 0.5); break;
      case 'odbojnik': z.odbojnik(pan(d.x)); pr.trzni((Math.random() - 0.5) * 1.6, 0.8); break;
      case 'pracka': z.pracka(pan(d.x)); pr.trzni(d.x < 240 ? 1.2 : -1.2, 0.4); break;
      case 'meta': z.meta(pan(d.x)); break;
      case 'udar': z.udar(d.mat, d.jacina, pan(d.x)); break;
      case 'vrteska': z.vrteska(-0.8); break;
      case 'pad': z.pad(d.jacina, pan(d.x)); break;
      case 'klip': z.klip(d.snaga); break;
      case 'gurkanje': z.gurkanje(); break;
      case 'odvod':
        I.uIgri = Math.max(0, I.uIgri - 1);
        z.odvod();
        if (I.stanje === 'igra') loptaOtisla();
        break;
      case 'izlaz':
        I.uIgri = Math.max(0, I.uIgri - 1);
        if (I.stanje === 'igra') {
          if (I.uIgri > 0 || I.red.length) { const r = I.pravila.posleKapije(); I.svet.dodajNaSinu('dolazak', 520, 0); I.uIgri++; poruka(`Круг ${r.krug}: поени ×${r.krug}`, { traje: 2.2 }); }
          else pocniPrelaz();
        }
        break;
      case 'prekidac':
        if (d.id === 'klip_izlaz' && I.faza === 'lansiranje') {
          I.faza = 'tece';
          if (!I.stitDat) { I.stitDat = true; I.stitDo = I.svet.vreme + I.tez.stit; }
          if (!I.savetDat && !I.dodirUredjaj) { I.savetDat = true; savet('Палице: стрелице ← и →   ·   гуркање стола: ↑', 7); }
        }
        break;
      default: break;
    }
    if (I.stanje === 'igra' && I.pravila) I.pravila.dogadjaj(d);
  }
}
function loptaOtisla() {
  // лопта коју штит враћа и даље се броји (игра са више лопти се не завршава док се она враћа)
  const vraca = stitAktivan() && I.faza !== 'prelaz' && I.faza !== 'bonus';
  if (vraca) I.red.push({ kad: I.svet.vreme + 0.7, dodata: false, ispali: 0 });
  I.pravila.loptaIzgubljena(I.uIgri + I.red.length);
  if (I.faza === 'prelaz' || I.faza === 'bonus') return;
  if (vraca) { poruka('Штит: лопта се враћа', { vrsta: 'mala' }); return; }
  if (I.uIgri + I.red.length > 0) return;
  // друга прилика (на лакшим тежинама): последња лопта се врати и кад је штит истекао
  if (I.povratak > 0 && !I.tilt.pao) {
    I.povratak--;
    I.red.push({ kad: I.svet.vreme + 0.7, dodata: false, ispali: 0 });
    I.stitDo = Math.max(I.stitDo, I.svet.vreme + 5);        // да се не изгуби одмах по повратку
    I.zvuk.zvono();
    poruka('Друга прилика: лопта се враћа', { vrsta: 'mala' });
    return;
  }
  krajLopte();
}

// ---------- команде ----------
function palica(strana, da) {
  if (!I.svet) return;
  const sme = !I.pauza && !I.tilt.pao && (I.stanje === 'naslov' || (I.stanje === 'igra' && I.faza !== 'bonus' && I.faza !== 'prelaz'));
  I.svet.pritisni(strana, da && sme);
}
function klip(da) {
  if (!I.svet || I.stanje !== 'igra' || I.pauza) { I.klip.drzi = false; return; }
  if (da) { if (I.svet.loptaNaKlipu() && !I.klip.drzi) { I.klip.drzi = true; I.klip.v = 0; } }
  else if (I.klip.drzi) {
    I.klip.drzi = false;
    I.svet.ispali(Math.max(0.2, I.klip.v));
    I.klip.v = 0;
  }
}
function gurni() {
  if (I.stanje !== 'igra' || I.pauza || I.faza !== 'tece' || I.tilt.pao) return;
  I.svet.gurni((Math.random() - 0.5) * 170, 150);
  I.prikaz.trzni((Math.random() - 0.5) * 5, 6);
  I.tilt.n += 1;
  if (I.tilt.n > 2.3) {
    I.tilt.n = 1; I.tilt.upoz++;
    if (I.tilt.upoz >= 3) {
      I.tilt.pao = true; I.svet.pritisni('L', false); I.svet.pritisni('D', false);
      I.zvuk.tilt(); poruka('ЉУЉАЊЕ! Палице су угашене', { traje: 2.4 });
    } else poruka('Пажња: не љуљај сто', { vrsta: 'mala' });
  }
}
function pauza(da) {
  if (I.stanje !== 'igra' || I.faza === 'prelaz') return;
  if (da === I.pauza) return;
  I.pauza = da;
  if (da) { I.svet.pritisni('L', false); I.svet.pritisni('D', false); I.klip.drzi = false; I.svet.nategni(0); I.zvuk.kotrljanje(0, 0.5, false); tabla('tPauza'); }
  else tabla(I.faza === 'bonus' ? 'tBonus' : null);
}
// Камера: док играч сам не изабере, положен екран прати лопту изблиза, а усправан показује цео сто.
function kamera() {
  if (pam.kamera === 'ceo' || pam.kamera === 'prati') return pam.kamera;
  if (I.STO && I.STO.kamera && I.STO.kamera.zone) return 'prati';      // дугачак сто се игра по деловима
  return window.innerWidth > window.innerHeight * 1.05 ? 'prati' : 'ceo';
}
function promeniKameru(v) {
  pam.kamera = v || (kamera() === 'ceo' ? 'prati' : 'ceo'); sacuvaj();
  I.prikaz.postaviKameru(kamera());
  poruka(kamera() === 'ceo' ? 'Камера: цео сто' : 'Камера: прати лопту', { vrsta: 'mala' });
  osveziPodesavanja();
}
function promeniZvuk(da) {
  pam.zvuk = da == null ? !pam.zvuk : da; sacuvaj();
  I.zvuk.postavi(pam.zvuk);
  $('dZvuk').classList.toggle('iskljuceno', !pam.zvuk);
  osveziPodesavanja();
}
function postaviKvalitet(v) {
  pam.kvalitet = v; sacuvaj();
  I.autoKvalitet = v === 'auto';
  const k = v === 'auto' ? pocetniKvalitet() : v;
  if (k !== I.kvalitet) { I.kvalitet = k; I.prikaz.postaviKvalitet(k); }
  osveziPodesavanja();
}
function postaviTezinu(v) {
  if (!TEZINE[v] || v === pam.tezina) return;
  pam.tezina = v; sacuvaj();
  if (I.stanje !== 'igra') I.tez = TEZINE[v];
  osveziPodesavanja(); tezinaHud();
}
function tezinaHud() {
  const t = TEZINE[pam.tezina], r = pam.rekordi[t.id] || 0;
  $('tezinaOpis').textContent = t.opis;
  $('rekord').textContent = r ? `Најбољи резултат на „${t.ime}”: ${fmt(r)}` : '';
  $('pauzaTezina').textContent = 'Тежина: ' + I.tez.ime;
}
function osveziPodesavanja() {
  for (const g of document.querySelectorAll('.opcije')) {
    const v = g.dataset.ime === 'zvuk' ? (pam.zvuk ? 'da' : 'ne') : g.dataset.ime === 'kamera' ? kamera() : pam[g.dataset.ime];   // и 'sto'
    for (const b of g.children) b.classList.toggle('izabrano', b.dataset.v === v);
  }
  brzinaHud();
}
// шта игра сада црта и колико брзо: да играч може да јави број ако нешто сецка
const IME_SLIKE = { visok: 'висока', srednji: 'средња', nizak: 'ниска' };
function brzinaHud() {
  let t = `Сада: ${IME_SLIKE[I.kvalitet] || I.kvalitet} слика`;
  if (I.brzina > 0) {
    const n = Math.max(1, Math.round(1 / I.brzina)), j = n % 10, d = n % 100;
    t += `, око ${n} ${j === 1 && d !== 11 ? 'кадар' : j >= 2 && j <= 4 && (d < 12 || d > 14) ? 'кадра' : 'кадрова'} у секунди`;
  }
  const el = $('brzina'), nov = t + '. ';
  if (el && el.textContent !== nov) el.textContent = nov;
}
function pocetniKvalitet() {
  const grub = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
  return grub && Math.min(screen.width, screen.height) < 900 ? 'srednji' : 'visok';
}

const TASTERI = {
  ArrowLeft: 'L', KeyZ: 'L', ShiftLeft: 'L', KeyA: 'L', ArrowRight: 'D', KeyM: 'D', ShiftRight: 'D', KeyL: 'D', Slash: 'D',
  Space: 'K', ArrowDown: 'K', Enter: 'K', ArrowUp: 'G', KeyX: 'G', KeyP: 'P', Escape: 'P', KeyC: 'C',
};
function tasterDole(e) {
  I.zvuk.probudi();
  if (otvorena === 'tNaslov' && /^Digit[123]$/.test(e.code)) { postaviTezinu(['lako', 'srednje', 'tesko'][+e.code.slice(5) - 1]); return; }
  const t = TASTERI[e.code];
  if (!t) return;
  if (otvorena && otvorena !== 'tBonus') {
    // на табли тастери раде као у сваком обрасцу; размак и Enter притисну главно дугме
    if (t === 'P' && e.code === 'Escape') { e.preventDefault(); if (otvorena === 'tPauza') pauza(false); else if (otvorena === 'tKako' || otvorena === 'tPodesi') tabla(prethodna); }
    else if (t === 'K' && !(document.activeElement && document.activeElement.tagName === 'BUTTON')) { const d = $(otvorena).querySelector('.glavno'); if (d) { e.preventDefault(); d.click(); } }
    else if (t === 'P' && otvorena === 'tPauza' && !e.repeat) { e.preventDefault(); pauza(false); }
    return;
  }
  e.preventDefault();
  if (e.repeat) return;
  if (t === 'L' || t === 'D') palica(t, true);
  else if (t === 'K') klip(true);
  else if (t === 'G') gurni();
  else if (t === 'P') pauza(true);
  else if (t === 'C') promeniKameru();
}
function tasterGore(e) {
  const t = TASTERI[e.code];
  if (t === 'L' || t === 'D') palica(t, false);
  else if (t === 'K') klip(false);
}
function dodirDole(e) {
  I.zvuk.probudi();
  if (e.pointerType === 'touch' && !I.dodirUredjaj) { I.dodirUredjaj = true; $('igra').classList.add('na-dodir'); document.documentElement.classList.add('dodir'); }
  if (otvorena && otvorena !== 'tBonus') return;
  e.preventDefault();
  const strana = e.clientX < window.innerWidth / 2 ? 'L' : 'D';
  let sta = strana;
  if (strana === 'D' && I.stanje === 'igra' && I.svet.loptaNaKlipu()) sta = 'K';
  I.dodiri.set(e.pointerId, sta);
  if (sta === 'K') klip(true); else palica(sta, true);
  jastuci();
  try { $('dodir').setPointerCapture(e.pointerId); } catch (er) { /* није битно */ }
}
function dodirGore(e) {
  const sta = I.dodiri.get(e.pointerId);
  if (!sta) return;
  I.dodiri.delete(e.pointerId);
  const jos = [...I.dodiri.values()].includes(sta);
  if (sta === 'K') klip(false); else if (!jos) palica(sta, false);
  jastuci();
}
function jastuci() {
  const v = [...I.dodiri.values()];
  document.querySelector('.jastuk.levi').classList.toggle('stisnut', v.includes('L'));
  document.querySelector('.jastuk.desni').classList.toggle('stisnut', v.includes('D') || v.includes('K'));
}
function pustiSve() {
  I.dodiri.clear(); jastuci();
  if (I.svet) { I.svet.pritisni('L', false); I.svet.pritisni('D', false); }
  if (I.klip.drzi) { I.klip.drzi = false; I.klip.v = 0; if (I.svet) I.svet.nategni(0); }
}

// ---------- петља ----------
let ceka = false, radi = false, prosli = 0, akum = 0;
function trazi() { if (ceka || !radi) return; ceka = true; requestAnimationFrame(okvir); }
function okvir(sad) {
  ceka = false;
  try {
    let dt = (sad - prosli) / 1000; prosli = sad;
    if (!(dt > 0)) dt = 1 / 60;
    if (dt < 0.5) I.brzina = I.brzina ? I.brzina + (dt - I.brzina) * 0.05 : dt;   // прави размак између слика, за натпис у подешавањима
    if (dt > 0.05) dt = 0.05;
    jedanOkvir(dt);
  } catch (e) { zabelezi(e); } finally { trazi(); }
}

function jedanOkvir(dt) {
  I.slika++;
  const sv = I.svet, st = I.st;
  const tece = (I.stanje === 'igra' && !I.pauza) || I.stanje === 'naslov' || I.stanje === 'kraj';
  if (tece) {
    if (I.klip.drzi) { I.klip.v = Math.min(1, I.klip.v + dt / 0.95); sv.nategni(I.klip.v); }
    akum += dt * (I.stanje === 'igra' ? I.tez.brzina : 1);      // тежина: време на столу тече спорије или брже
    let n = Math.floor(akum / DT); akum -= n * DT;
    if (n > 130) n = 130;
    for (let i = 0; i < n; i++) sv.korak();
    obradi(sv.uzmiDogadjaje());
    if (I.stanje === 'igra') korakIgre(dt);
  }
  // откуцај
  let bpm = 0;
  if (I.stanje === 'igra' && !I.pauza && I.faza !== 'bonus') bpm = I.pravila.bpm();
  else if (I.stanje === 'naslov') bpm = 52;
  if (I.zvuk.otkucaj(bpm, dt)) { I.puls = 1; I.puls2 = 0.3 * 60 / bpm; }
  if (I.puls2 >= 0) { I.puls2 -= dt; if (I.puls2 < 0) I.puls = Math.max(I.puls, 0.75); }
  I.puls *= Math.exp(-dt * 6.5);
  st.puls = I.puls;

  // светла
  if (I.stanje === 'igra') {
    I.pravila.svetla(st.svetla, stitAktivan()); I.pravila.zaPrikaz(st);
    if (!stitAktivan() && I.povratak > 0 && !I.tilt.pao) st.svetla.stit = 0.6;
  }
  else {
    const t = performance.now() / 1000;
    let i = 0;
    for (const u of I.IZGLED.umeci) { st.svetla[u.id] = Math.sin(t * 2.2 - i * 0.55) > 0.5 ? 1 : 0.06; i++; }
    st.kiseonik = null; st.portal = { izlaz: 0.5 + 0.5 * Math.sin(t * 2), dolazak: 0 }; st.cevi = {}; st.blicSrca = 0;
  }
  I.prikaz.crtaj(sv, st, dt);
  poeniHud(); zadatakHud();
  if (otvorena === 'tPodesi' && I.slika % 30 === 0) brzinaHud();
  if (I.stanje === 'igra' && !I.pauza) meri(dt);
}

function korakIgre(dt) {
  const sv = I.svet;
  I.pravila.korak(dt);
  if (I.tilt.n > 0) I.tilt.n = Math.max(0, I.tilt.n - dt / 2.2);
  // лопте које чекају у реду (више лопти, штит): у стазу клипа, па саме крену
  for (let i = I.red.length - 1; i >= 0; i--) {
    const q = I.red[i];
    if (!q.dodata) { if (sv.vreme >= q.kad && !stazaKlipaZauzeta() && I.faza !== 'bonus') { loptaNaKlip(); q.dodata = true; q.ispali = sv.vreme + 0.45; } }
    else if (sv.vreme >= q.ispali) { sv.ispali(0.7 + Math.random() * 0.25); I.red.splice(i, 1); }
  }
  // лопта на клипу: показујемо шта да се ради
  const naKlipu = !!sv.loptaNaKlipu() && I.red.every((q) => !q.dodata);
  if (naKlipu && I.faza === 'tece' && I.uIgri === 1) I.faza = 'lansiranje';
  const sn = $('snaga');
  sn.classList.toggle('vidi', I.klip.drzi);
  if (I.klip.drzi) sn.firstElementChild.style.width = `calc(${(I.klip.v * 100).toFixed(0)}% - 4px)`;
  // звук котрљања
  let v = 0, x = 0.5, uCevi = false;
  for (const l of sv.lopte) {
    if (l.stanje === 'sina') { uCevi = true; const b = Math.abs(l.vs); if (b > v) { v = b; x = l.x / I.STO.sirina; } }
    else if (l.stanje === 'sto' && l.z < R + 1) { const b = Math.hypot(l.vx, l.vy); if (b > v) { v = b; x = l.x / I.STO.sirina; } }
  }
  I.zvuk.kotrljanje(v, x, uCevi);
  // заглављена лопта (не би смело да се деси): после 7 s мировања добија гурку
  for (const l of sv.lopte) {
    if (l.stanje === 'sto' && l.mirT > 7 && !sv.loptaNaKlipu() && !sv.palice.some((p) => p.pritisnuta)) {
      l.vx += (Math.random() - 0.5) * 300; l.vy += 200 + Math.random() * 200; l.mirT = 0; I.zastoj++;
    }
    // исто и за лопту која би стала на шини или у цеви: после 3 s креће даље
    l.mirSina = l.stanje === 'sina' && Math.abs(l.vs) < 15 ? (l.mirSina || 0) + dt : 0;
    if (l.mirSina > 3) { l.vs = 500; l.mirSina = 0; I.zastoj++; }
  }
  // награда на крају лопте
  if (I.faza === 'bonus') {
    I.tBonus += dt;
    if (!I.bonusDodat && I.tBonus > 1.1) { I.bonusDodat = true; I.poeni += I.bonus.ukupno; if (I.bonus.ukupno) I.zvuk.nagrada(); }
    if (I.tBonus > (I.bonus.ukupno ? 2.8 : 1.6)) posleBonusa();
  }
  if (I.faza === 'prelaz') korakPrelaza(dt);
  // јастуци за додир избледе кад игра крене
  if (I.dodirUredjaj && sv.vreme > 12) for (const j of document.querySelectorAll('.jastuk')) j.classList.add('bled');
}

// мерење брзине цртања: ако игра сецка, слика се поједностави
function meri(dt) {
  const m = I.mera;
  m.zbir += dt; m.n++;
  if (m.n < 150) return;
  const prosek = m.zbir / m.n;
  m.zbir = 0; m.n = 0;
  if (!I.autoKvalitet || m.spustanja >= 2) return;
  if (prosek > 1 / 40) {
    const dalje = I.kvalitet === 'visok' ? 'srednji' : I.kvalitet === 'srednji' ? 'nizak' : null;
    if (dalje) { I.kvalitet = dalje; I.prikaz.postaviKvalitet(dalje); m.spustanja++; poruka('Слика је поједностављена да игра тече глатко', { vrsta: 'mala' }); }
  }
}

function velicina() {
  if (!I.prikaz) return;
  const w = window.innerWidth, h = window.innerHeight;
  const traka = parseFloat(getComputedStyle(document.querySelector('.traka')).height) || 56;
  I.prikaz.okvir = { gore: Math.min(0.2, (traka * 0.92) / h), dole: 0.004 };
  I.prikaz.nacinKamere = kamera();
  I.prikaz.postaviVelicinu(w, h);
}

// ---------- учитавање ----------
async function ucitajSto(id, napredak) {
  const { STO, IZGLED, pravila } = await ucitajModule(id);
  const lista = Object.entries(IZGLED.slike || {});
  const kv = I.kvalitet;
  lista.push([KVALITETI[kv].podloga > 1200 ? 'podlogaVelika' : 'podlogaMala', KVALITETI[kv].podloga > 1200 ? IZGLED.podloga.velika : IZGLED.podloga.mala]);
  const slike = {};
  let gotovo = 0;
  await Promise.all(lista.map(([k, put]) => ucitajSliku(put).then((s) => { slike[k] = s; }, (e) => zabelezi(e)).then(() => { gotovo++; napredak(gotovo / lista.length); })));
  return { STO, IZGLED, pravila, slike };
}

function imaWebGL2() {
  try { const c = document.createElement('canvas'); return !!c.getContext('webgl2'); } catch (e) { return false; }
}

async function pokreni() {
  const napredak = (u, sta) => { $('ucitano').style.width = Math.round(u * 100) + '%'; if (sta) $('ucitavaSe').textContent = sta; };
  try {
    if (!imaWebGL2()) { tabla('tGreska'); return; }
    I.dodirUredjaj = !!(window.matchMedia && window.matchMedia('(hover: none) and (pointer: coarse)').matches);
    document.documentElement.classList.toggle('dodir', I.dodirUredjaj);
    I.autoKvalitet = pam.kvalitet === 'auto' && !upit.get('k');
    I.kvalitet = KVALITETI[upit.get('k')] ? upit.get('k') : pam.kvalitet === 'auto' || !KVALITETI[pam.kvalitet] ? pocetniKvalitet() : pam.kvalitet;
    napredak(0.05, 'слике стола');
    const pismo = document.fonts && document.fonts.load ? Promise.race([document.fonts.load('700 40px "Shantell Sans"', 'АБВ ×2'), new Promise((r) => setTimeout(r, 4000))]).catch(() => {}) : Promise.resolve();
    const [d] = await Promise.all([ucitajSto(I.stoId, (u) => napredak(0.05 + 0.75 * u)), pismo]);
    napredak(0.85, 'склапање стола');
    await new Promise((r) => setTimeout(r, 30));
    // избор стола на првој табли (само направљени столови; док је један, избора нема)
    const izbor = document.querySelector('.opcije[data-ime="sto"]');
    izbor.innerHTML = GOTOVI.map((m) => `<button type="button" data-v="${m.id}">${m.ime}</button>`).join('');
    izbor.parentElement.classList.toggle('skrivena', GOTOVI.length < 2);
    primeniSto(d);
    $('mapaSlika').src = MAPA;
    I.zvuk.postavi(pam.zvuk);
    $('dZvuk').classList.toggle('iskljuceno', !pam.zvuk);
    osveziPodesavanja();
    velicina();
    napredak(1, '');
    veze();
    naNaslov();
    radi = true; prosli = performance.now(); trazi();
    if (LOKALNO) window.__proba = { I, pam, greske, TEZINE, postaviTezinu, postaviSto, postaviPocetniSto, pokreniIgru, primeniSto, ucitajSto, okvir: jedanOkvir, novaIgra, naNaslov, zaPravila, palica, klip, gurni, pauza, zavrsiPrelaz, kamera, promeniKameru, tabla, pocniPrelaz, krajLopte, krajIgre, stanjePetlje: () => ({ ceka, radi }), petlja(da) { radi = da; if (da) { prosli = performance.now(); trazi(); } } };
  } catch (e) {
    zabelezi(e);
    $('greskaTekst').textContent = 'Сто није могао да се склопи. Освежи страну, а ако се понови, пробај у другом прегледачу.';
    tabla('tGreska');
    if (LOKALNO) window.__proba = { I, greske };
  }
}

function veze() {
  window.addEventListener('keydown', tasterDole);
  window.addEventListener('keyup', tasterGore);
  const d = $('dodir');
  d.addEventListener('pointerdown', dodirDole);
  d.addEventListener('pointerup', dodirGore);
  d.addEventListener('pointercancel', dodirGore);
  d.addEventListener('lostpointercapture', dodirGore);
  d.addEventListener('contextmenu', (e) => e.preventDefault());
  for (const el of document.querySelectorAll('button, a')) el.addEventListener('pointerdown', () => I.zvuk.probudi());
  $('dIgraj').addEventListener('click', pokreniIgru);
  $('dPonovo').addEventListener('click', pokreniIgru);
  $('dNaslov').addEventListener('click', naNaslov);
  $('dKako').addEventListener('click', () => podTabla('tKako'));
  $('dKako2').addEventListener('click', () => podTabla('tKako'));
  $('dPodesi').addEventListener('click', () => { brzinaHud(); podTabla('tPodesi'); });
  $('dPodesi2').addEventListener('click', () => { brzinaHud(); podTabla('tPodesi'); });
  for (const b of document.querySelectorAll('[data-zatvori]')) b.addEventListener('click', () => tabla(prethodna || 'tNaslov'));
  $('dNastavi').addEventListener('click', () => pauza(false));
  $('dPrekini').addEventListener('click', () => { I.pauza = false; krajIgre(); });
  $('dPauza').addEventListener('click', () => { if (I.stanje === 'igra') pauza(!I.pauza); });
  $('dKamera').addEventListener('click', promeniKameru);
  $('dZvuk').addEventListener('click', () => promeniZvuk());
  $('dDalje').addEventListener('click', zavrsiPrelaz);
  for (const g of document.querySelectorAll('.opcije')) g.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if (g.dataset.ime === 'zvuk') promeniZvuk(b.dataset.v === 'da');
    else if (g.dataset.ime === 'kamera') { if (kamera() !== b.dataset.v) promeniKameru(b.dataset.v); }
    else if (g.dataset.ime === 'kvalitet') postaviKvalitet(b.dataset.v);
    else if (g.dataset.ime === 'tezina') postaviTezinu(b.dataset.v);
    else if (g.dataset.ime === 'sto') postaviPocetniSto(b.dataset.v);
  });
  window.addEventListener('resize', velicina);
  window.addEventListener('orientationchange', () => setTimeout(velicina, 250));
  window.addEventListener('blur', () => { pustiSve(); });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { pustiSve(); radi = false; if (I.stanje === 'igra' && !I.pauza && I.faza !== 'prelaz') pauza(true); }
    else { radi = true; prosli = performance.now(); trazi(); }
  });
}

pokreni();

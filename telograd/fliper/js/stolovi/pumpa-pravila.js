// Сто „Велика пумпа”: правила.
//
// Прича (по атласу Телограда): у Меховима крв узима кисеоник, Велика пумпа је гура, а Црвена линија
// носи кисеоник у сваки кутак. На столу: лева цев „Мехови” је УДАХ (кисеоник дају и балончићи и
// стазе Д-А-Х), а десна цев „Црвена линија” или Бубањ носе кисеоник у по два од шест места.
// Кад сва добију кисеоник, отвара се КАПИЈА ка суседном месту.
// Уз то: Бубањ даје такт (мете Т-А-К-Т, па игра са више лопти „Пун такт”), стазе Д-А-Х дижу
// множилац награде, а балончићи у Меховима дају поене.

import { MESTA } from './pumpa-izgled.js';

const STAZE = ['D', 'A', 'H'], METE = ['T1', 'A', 'K', 'T2'];
// Кисеоник стиже у по два суседна места на Црвеној линији (редом као у MESTA); „u” је падеж за поруку.
const PAROVI = ['Горњи град и Млин', 'Велику радионицу и Бубрежна брда', 'Доњи град и Скеле'];
const BALONA_ZA_KISEONIK = 8;

export function napraviPravila(igra) {
  const s = {};

  // op.krug: лопта је стигла кроз Капију са другог стола (поени већ вреде више); op.dolazak: није испаљена клипом
  function novaIgra(op = {}) {
    Object.assign(s, {
      krug: op.krug || 1, isporuceno: MESTA.map(() => false), kiseonik: false, kapija: false,
      takt: { T1: false, A: false, K: false, T2: false }, bravaSpremna: false, zakljucano: 0,
      viseLopti: false, dzekpot: 'meh', dzekpota: 0,
      dodatnaSpremna: false, dodatnaData: false,
      baloni: 0, nivoBalona: 1, ukupnoIsporuka: 0, baloniDah: 0,
    });
    novaLopta();
    if (op.dolazak) s.vestinaAktivna = false;
  }

  function novaLopta() {
    Object.assign(s, {
      dah: { D: false, A: false, H: false }, mnozilac: 1,
      spasL: true, spasD: true, x2L: 0, x2D: 0,
      vestina: STAZE[Math.floor(Math.random() * 3)], vestinaAktivna: true,
      kombo: 0, komboT: 0, bljesak: {}, blicSrca: 0,
      baloniLopte: 0, isporukaLopte: 0, krugovaLopte: 0, izbaciT: 0, izbaciJos: 0,
    });
    s.kiseonik = false;
    skretnica();
  }

  const t = () => igra.vreme();
  const P = (n) => igra.poeni(n * s.krug);
  // тежина (заједничка за све столове, igra.tezina): на „Лако” бочни излази увек враћају лопту, па се спас
  // после употребе не гаси; иначе се пали на почетку лопте, а потрошен се враћа стазама Д-А-Х и кисеоником
  const stalanSpas = () => igra.tezina.spas === 'uvek';
  const bljesni = (id, traje = 0.6) => { s.bljesak[id] = t() + traje; };
  const isporuka = () => s.isporuceno.filter(Boolean).length;
  const sledeceMesto = () => s.isporuceno.indexOf(false);

  function skretnica() {
    igra.svet.skretnice.crvena = s.kapija && !s.viseLopti ? 'sina:izlaz' : 'sina:crv_b';
  }

  function kombo(ime) {
    // два различита поготка цеви или круга за редом, у кратком размаку
    if (t() - s.komboT < 6 && s.komboIme !== ime) { s.kombo++; P(1000 * s.kombo); igra.poruka('Комбинација ×' + (s.kombo + 1), { vrsta: 'mala' }); }
    else s.kombo = 0;
    s.komboT = t(); s.komboIme = ime;
  }

  function stazaDAH(id) {
    P(500);
    if (s.vestinaAktivna) {
      s.vestinaAktivna = false;
      if (id === s.vestina) { P(5000); igra.poruka('Вешт ударац! +' + fmt(5000 * s.krug), { vrsta: 'velika' }); igra.zvuk.vestina(); }
    }
    if (!s.dah[id]) { s.dah[id] = true; bljesni('st_' + id); igra.zvuk.prekidac(); }
    if (STAZE.every((k) => s.dah[k])) {
      for (const k of STAZE) s.dah[k] = false;
      if (s.mnozilac < 5) s.mnozilac++;
      s.spasL = s.spasD = true;
      P(3000);
      igra.zvuk.zvono();
      const udah = uzmiKiseonik();
      igra.poruka('ДАХ! Награда ×' + s.mnozilac + (udah ? ', лопта носи кисеоник' : ', спас је упаљен'), { vrsta: 'velika' });
      for (const k of STAZE) bljesni('st_' + k, 1.2);
    }
  }

  function meta(id) {
    P(500);
    if (s.viseLopti) { P(1000); return; }
    if (s.bravaSpremna) return;
    if (!s.takt[id]) { s.takt[id] = true; bljesni('me_' + id); }
    if (METE.every((k) => s.takt[k])) {
      s.bravaSpremna = true;
      igra.zvuk.nagrada();
      igra.poruka(s.zakljucano === 0 ? 'Т-А-К-Т! Погоди Бубањ' : 'Т-А-К-Т! Бубањ чека другу лопту', { vrsta: 'velika' });
    }
  }

  function bubanj() {
    s.blicSrca = 1; igra.blic('srce', 1.4);
    igra.zvuk.rupa();
    let cekaj = 0.9, bilo = false;
    if (s.viseLopti) { P(5000); bilo = true; }
    else {
      if (s.dodatnaSpremna) {
        s.dodatnaSpremna = false; s.dodatnaData = true;
        igra.dodatnaLopta(); igra.zvuk.dodatna();
        igra.poruka('Додатна лопта!', { vrsta: 'velika' });
        cekaj = 1.6; bilo = true;
      }
      if (s.kiseonik && sledeceMesto() >= 0) { isporuci(1, bilo ? 1.5 : 0); cekaj = Math.max(cekaj, 1.8); bilo = true; }
      if (s.bravaSpremna) {
        s.bravaSpremna = false; for (const k of METE) s.takt[k] = false;
        s.zakljucano++;
        const kasni = bilo ? 1.6 : 0;
        if (s.zakljucano >= 2) { pocniViseLopti(kasni); cekaj = Math.max(cekaj, 2.2 + kasni); }
        else { P(5000); igra.zvuk.brava(); igra.poruka('Бубањ чува такт: 1 од 2. Погоди поново Т-А-К-Т', { vrsta: 'velika', kasni }); cekaj = Math.max(cekaj, 1.6 + kasni); }
        bilo = true;
      }
    }
    if (!bilo) { P(2500); igra.poruka('Бубањ даје такт  +' + fmt(2500 * s.krug), { vrsta: 'mala' }); }
    s.izbaciT = t() + cekaj;
  }

  function pocniViseLopti(kasni = 0) {
    s.viseLopti = true; s.zakljucano = 0; s.dzekpot = 'meh'; s.dzekpota = 0;
    skretnica();
    P(10000);
    igra.zvuk.viseLopti();
    igra.poruka('ПУН ТАКТ! Три лопте', { vrsta: 'velika', traje: 2.6, kasni });
    igra.stit(12);
    igra.dodajLopte(2, 1.0);       // још две лопте, једна за другом, из стазе клипа
  }

  function krajViseLopti() {
    s.viseLopti = false;
    skretnica();
    igra.poruka('Крај Пуног такта. Џекпота: ' + s.dzekpota, { vrsta: 'mala' });
  }

  function dzekpot(cev) {
    if (!s.viseLopti || s.dzekpot !== cev) return false;
    s.dzekpota++;
    const v = 15000 + 5000 * (s.dzekpota - 1);
    P(v);
    s.dzekpot = cev === 'meh' ? 'crv' : 'meh';
    igra.zvuk.dzekpot(); igra.blic(cev === 'meh' ? 'levo' : 'desno', 1.5);
    igra.poruka('ЏЕКПОТ! +' + fmt(v * s.krug), { vrsta: 'velika' });
    return true;
  }

  // лопта узима кисеоник (ако га већ не носи и ако још има места која чекају)
  function uzmiKiseonik() {
    if (s.kiseonik || sledeceMesto() < 0 || s.viseLopti) return false;
    s.kiseonik = true; s.baloniDah = 0;
    igra.zvuk.udah();
    return true;
  }

  // кисеоник стиже у следећа два места; kasni: порука сачека претходну
  function isporuci(x2, kasni = 0) {
    const i = sledeceMesto();
    if (!s.kiseonik || i < 0) return false;
    s.kiseonik = false;
    s.isporuceno[i] = true; if (i + 1 < MESTA.length) s.isporuceno[i + 1] = true;
    s.isporukaLopte++; s.ukupnoIsporuka++;
    s.spasL = s.spasD = true;                 // кисеоник у местима пали и бочни спас
    const n = Math.ceil(isporuka() / 2), v = 5000 * n * x2;
    P(v);
    igra.zvuk.isporuka(isporuka() - 1);
    bljesni('m_' + MESTA[i].id, 2); if (MESTA[i + 1]) bljesni('m_' + MESTA[i + 1].id, 2);
    const kuda = PAROVI[i >> 1] || MESTA[i].ime;
    if (isporuka() === MESTA.length) {
      s.kapija = true; skretnica();
      igra.zvuk.kapija();
      igra.poruka(`Кисеоник је стигао у ${kuda}. Цео Телоград дише! КАПИЈА је отворена: десна цев`, { vrsta: 'velika', traje: 3.6, kasni });
    } else {
      igra.poruka(`Кисеоник је стигао у ${kuda}  +` + fmt(v * s.krug), { vrsta: 'velika', traje: 2.6, kasni });
      if (n === 2 && !s.dodatnaData && !s.dodatnaSpremna) { s.dodatnaSpremna = true; igra.poruka('Додатна лопта чека у Бубњу', { vrsta: 'mala', kasni: kasni + 2.2 }); }
    }
    return true;
  }

  function cevMehovi() {
    const x2 = s.x2L > t() ? 2 : 1;
    kombo('meh');
    igra.blic('levo', 1);
    if (dzekpot('meh')) return;
    if (uzmiKiseonik()) {
      P(2000 * x2);
      igra.poruka('УДАХ! Лопта носи кисеоник: десна цев или Бубањ', { vrsta: 'velika', traje: 2.4 });
    } else { P(1000 * x2); if (s.kiseonik) igra.poruka('Већ носиш кисеоник: десна цев или Бубањ', { vrsta: 'mala' }); }
  }

  function cevCrvena() {
    const x2 = s.x2D > t() ? 2 : 1;
    kombo('crv');
    igra.blic('desno', 1);
    if (dzekpot('crv')) return;
    if (isporuci(x2)) return;
    P(1000 * x2);
    if (sledeceMesto() >= 0 && !s.viseLopti) igra.poruka('Прво УДАХ: лева цев', { vrsta: 'mala' });
  }

  // ---------- догађаји из физике ----------
  function dogadjaj(d) {
    switch (d.t) {
      case 'prekidac':
        if (d.id === 'staza_D') stazaDAH('D'); else if (d.id === 'staza_A') stazaDAH('A'); else if (d.id === 'staza_H') stazaDAH('H');
        else if (d.id === 'unutra_l') { s.x2D = t() + 7; P(200); bljesni('unutra_l'); igra.zvuk.prekidac(-0.6); }
        else if (d.id === 'unutra_d') { s.x2L = t() + 7; P(200); bljesni('unutra_d'); igra.zvuk.prekidac(0.6); }
        else if (d.id === 'spolja_l' || d.id === 'spolja_d') { P(500); }
        else if (d.id === 'vracac_l' && s.spasL) { if (igra.svet.vrati('vr_l')) { s.spasL = stalanSpas(); igra.zvuk.vracac(-0.8); igra.zvuk.zvono(); igra.poruka('СПАС!', { vrsta: 'mala' }); } }
        else if (d.id === 'vracac_d' && s.spasD) { if (igra.svet.vrati('vr_d')) { s.spasD = stalanSpas(); igra.zvuk.vracac(0.8); igra.zvuk.zvono(); igra.poruka('СПАС!', { vrsta: 'mala' }); } }
        else if (d.id === 'krug_l' || d.id === 'krug_d') {
          if (d.vy > 250) { P(1000); s.krugovaLopte++; bljesni(d.id, 0.8); kombo(d.id); igra.zvuk.prekidac(d.id === 'krug_l' ? -0.7 : 0.7); }
        } else if (d.id === 'klip_izlaz') { /* лопта је кренула */ }
        if (s.vestinaAktivna && d.id !== 'klip_izlaz' && !d.id.startsWith('staza_')) s.vestinaAktivna = false;
        break;
      case 'odbojnik':
        s.baloni++; s.baloniLopte++;
        P(100 * s.nivoBalona);
        if (s.baloni % 25 === 0 && s.nivoBalona < 5) { s.nivoBalona++; igra.poruka('Балончићи вреде ×' + s.nivoBalona, { vrsta: 'mala' }); igra.zvuk.nagrada(); }
        if (!s.kiseonik && ++s.baloniDah >= BALONA_ZA_KISEONIK && uzmiKiseonik()) igra.poruka('Балончићи су дали лопти кисеоник: десна цев или Бубањ', { vrsta: 'velika', traje: 2.2 });
        s.vestinaAktivna = false;
        break;
      case 'pracka': P(50); break;
      case 'meta': meta(d.id); break;
      case 'vrteska': P(s.x2L > t() ? 300 : 100); break;
      case 'rupa': bubanj(); break;
      case 'sinaKraj':
        if (d.sina === 'meh') cevMehovi();
        else if (d.sina === 'crv_b') cevCrvena();
        break;
      case 'sinaUlaz': igra.blic(d.sina === 'meh' ? 'levo' : 'desno', 0.5); break;
      case 'palica':
        // палицама се померају упаљена слова Д-А-Х
        if (d.gore) {
          const a = s.dah;
          if (d.id === 'L') { const p = a.D; a.D = a.A; a.A = a.H; a.H = p; }
          else { const p = a.H; a.H = a.A; a.A = a.D; a.D = p; }
        }
        break;
      default: break;
    }
  }

  function korak(dt) {
    if (s.izbaciT && t() >= s.izbaciT) {
      s.izbaciT = 0;
      if (igra.svet.izbaci('bubanj')) { igra.zvuk.izbaci(); igra.blic('srce', 0.8); }
    }
    s.blicSrca *= Math.exp(-dt * 5);
  }

  // лопта је напустила сто кроз Капију: после пута почиње нови круг
  function posleKapije() {
    const v = 25000;
    P(v);
    s.krug++;
    s.kapija = false; s.isporuceno = MESTA.map(() => false); s.kiseonik = false;
    s.dodatnaData = false;
    skretnica();
    return { poeni: v * (s.krug - 1), krug: s.krug };
  }

  function loptaIzgubljena(uIgri) {
    if (s.viseLopti && uIgri <= 1) krajViseLopti();
  }

  // награда на крају лопте
  function bonus() {
    const stavke = [
      ['Места са кисеоником', isporuka(), 2000],
      ['Балончићи', s.baloniLopte, 50],
      ['Кругови уз ивицу', s.krugovaLopte, 500],
    ].filter((r) => r[1] > 0).map(([ime, n, v]) => ({ ime, n, poeni: n * v * s.krug }));
    const zbir = stavke.reduce((a, r) => a + r.poeni, 0);
    return { stavke, mnozilac: s.mnozilac, ukupno: zbir * s.mnozilac };
  }

  // откуцаји Бубња: бржи што више места има кисеоник
  function bpm() {
    return 58 + 7 * isporuka() + (s.kiseonik ? 6 : 0) + (s.viseLopti ? 44 : 0) + (s.kapija ? 18 : 0);
  }

  // ---------- светла у табли ----------
  function svetla(out, stit) {
    const sad = t();
    const tr = (hz, faza = 0) => (Math.sin((sad * hz + faza) * 2 * Math.PI) > 0 ? 1 : 0.12);
    const meko = (hz) => 0.55 + 0.45 * Math.sin(sad * hz * 2 * Math.PI);
    const blj = (id) => (s.bljesak[id] > sad ? tr(9) : null);
    for (const k of STAZE) out['st_' + k] = blj('st_' + k) ?? (s.vestinaAktivna && s.vestina === k ? tr(5) : s.dah[k] ? 1 : 0.06);
    for (const k of METE) out['me_' + k] = blj('me_' + k) ?? (s.bravaSpremna ? meko(2) : s.takt[k] ? 1 : 0.06);
    const trebaUdah = !s.kiseonik && sledeceMesto() >= 0;
    out.meh = s.viseLopti ? (s.dzekpot === 'meh' ? tr(6) : 0.1) : trebaUdah ? meko(1.6) : 0.12;
    out.crv = s.viseLopti ? (s.dzekpot === 'crv' ? tr(6) : 0.1) : s.kiseonik ? meko(2.2) : 0.12;
    out.kapija = s.kapija && !s.viseLopti ? tr(3.5) : 0.04;
    out.x2_l = s.x2L > sad ? (s.x2L - sad < 2 ? tr(7) : 1) : 0.05;
    out.x2_d = s.x2D > sad ? (s.x2D - sad < 2 ? tr(7) : 1) : 0.05;
    out.takt = s.bravaSpremna || s.viseLopti ? meko(2.4) : 0.06;
    out.dodatna = s.dodatnaSpremna ? tr(3) : 0.05;
    const sl = sledeceMesto();
    MESTA.forEach((m, i) => { out['m_' + m.id] = blj('m_' + m.id) ?? (s.isporuceno[i] ? 1 : ((i === sl || i === sl + 1) && s.kiseonik) ? meko(2.2) * 0.7 : 0.0); });
    out.krug_l = blj('krug_l') ?? 0.3; out.krug_d = blj('krug_d') ?? 0.3;
    out.spas_l = s.spasL ? 1 : 0.04; out.spas_d = s.spasD ? 1 : 0.04;
    out.unutra_l = blj('unutra_l') ?? (s.x2D > sad ? 0.8 : 0.1); out.unutra_d = blj('unutra_d') ?? (s.x2L > sad ? 0.8 : 0.1);
    for (let n = 2; n <= 5; n++) out['x' + n] = s.mnozilac >= n ? 1 : 0.05;
    out.stit = stit ? tr(2.5) : 0.04;
    return out;
  }

  // шта приказ треба да зна (боја лопте, капија, цеви, срце)
  function zaPrikaz(st) {
    st.kiseonik = s.kiseonik ? true : null;
    st.portal = { izlaz: s.kapija && !s.viseLopti ? 1 : 0, dolazak: 0 };
    st.cevi = { meh: !s.kiseonik && sledeceMesto() >= 0 ? 0.5 : 0, crv: s.kiseonik ? 0.6 : 0, izlaz: s.kapija ? 1 : 0 };
    st.blicSrca = s.blicSrca;
  }

  // кратко упутство „шта сад” и напредак, за натпис изнад стола
  function zadatak() {
    let tekst;
    if (s.viseLopti) tekst = 'Пун такт: гађај цев која трепће';
    else if (s.kapija) tekst = 'Капија је отворена: десна цев води даље';
    else if (s.kiseonik) tekst = 'Носиш кисеоник: погоди десну цев или Бубањ';
    else tekst = 'Удахни: погоди леву цев (Мехови)';
    const sl = sledeceMesto();
    return {
      tekst,
      grupe: [
        { ime: 'Кисеоник', tacke: s.isporuceno.map((da, i) => ({ da, sad: i === sl && s.kiseonik })) },
        { ime: 'Такт', vrsta: 'takt', tacke: METE.map((k) => ({ da: s.takt[k] || s.bravaSpremna })), em: s.zakljucano ? s.zakljucano + '/2' : '' },
      ],
      kiseonik: s.isporuceno.slice(), nosi: s.kiseonik,
      takt: METE.map((k) => s.takt[k] || s.bravaSpremna), zakljucano: s.zakljucano, brava: s.bravaSpremna,
      mnozilac: s.mnozilac, krug: s.krug, viseLopti: s.viseLopti,
    };
  }

  return { s, novaIgra, novaLopta, dogadjaj, korak, posleKapije, loptaIzgubljena, bonus, bpm, svetla, zaPrikaz, zadatak, skretnica };
}

export function fmt(n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }

// упутство за таблу „Како се игра”
export const UPUTSTVO = [
  ['Удах', 'Погоди леву цев, Мехове. Лопта узима кисеоник и засија црвено. Кисеоник дају и балончићи и три стазе Д-А-Х.'],
  ['Кисеоник', 'Лопту која носи кисеоник пошаљи у десну цев, Црвену линију, или у Бубањ испод срца. Кисеоник стиже у два места Телограда.'],
  ['Капија', 'Кад свих шест места добије кисеоник, десна цев води лопту даље, у суседно место.'],
  ['Бубањ', 'Погоди мете Т-А-К-Т, па Бубањ. Други пут почиње Пун такт: три лопте одједном.'],
  ['Д-А-Х', 'Три стазе при врху дижу множилац награде и пале спас у бочним стазама.'],
];

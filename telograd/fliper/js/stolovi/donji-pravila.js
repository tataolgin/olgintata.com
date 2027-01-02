// Сто „Доњи град” (црева): правила.
//
// Прича (по атласу Телограда): Доњи град су црева, најдужи део Телограда. Ту се храна разлаже и улази у крв.
// Радници на зиду дугачке ланце из хране расклапају у шарене перле. Становници Доњег града седе на клупама
// и чувају место од уљеза. Стражари живе по целом граду, а највише уз црева: Трубачи трубом позову остале,
// а Гутачи су велики, бели и меки.
//
// На столу:
//   1. ПЕРЛЕ се скупљају у ниске. Перле дају мете „Ланци” (цео ланац даје још), вожња цевчицом „Црево”,
//      оборени уљези, Клупа и, помало, одбојници. Пуна ниска обасја једног Становника на клупи;
//   2. пет ниски отвара КАПИЈУ (рупа горе десно): лопта одлази даље, до Скела;
//   3. горе, међу малим палицама, стоје УЉЕЗИ (четири мете које падају). Кад падну сва четири, спремна је
//      ТРУБА (рупа горе лево): Трубач затруби и стижу Гутачи, са три лопте. Док Гутачи трају, сваки оборен
//      уљез је џекпот;
//   4. лопта која падне између малих палица седне на КЛУПУ: кратак предах и штит, па назад у игру.

import { STANOVNICI, PERLI } from './donji-izgled.js';

const NISKI = STANOVNICI.length;                          // пет ниски, по једна за сваког Становника
const NISKA = { lako: 6, srednje: 8, tesko: 8 };          // колико перли иде у једну ниску
const PERLE = { lanac: 1, ceoLanac: 2, crevo: 2, uljez: 1, klupa: 1, odbojnik: 0.25, gutac: 0.5, rupa: 1 };
const LANCI = ['l1', 'l2', 'l3'], ULJEZI = ['u1', 'u2', 'u3', 'u4'];
const KLUPA_STIT = { lako: 3, srednje: 1.5, tesko: 0 };     // штит док лопта силази са Клупе (s)

export function napraviPravila(igra) {
  const s = {};

  // op.krug: лопта је стигла кроз Капију са другог стола (поени већ вреде више); op.dolazak: није испаљена клипом
  function novaIgra(op = {}) {
    Object.assign(s, {
      krug: op.krug || 1, perle: 0, niski: 0, kapija: false,
      lanci: { l1: false, l2: false, l3: false }, truba: false, viseLopti: false, dzekpota: 0,
      dodatnaSpremna: false, dodatnaData: false, mnozilac: 1,
      izbaci: [], izlaziT: 0, klupaStrana: 0, digni: 0, gutaca: 0, redova: 0, spasRed: 0,
    });
    podigniUljeze(true);
    novaLopta();
    if (op.dolazak) s.vestinaAktivna = false;
  }

  function novaLopta() {
    Object.assign(s, {
      spasL: true, spasD: true, x2: 0, vestinaAktivna: true,
      bljesak: {}, blic: 0, trubi: 0, klupa: 0,
      niskiLopte: 0, uljezaLopte: 0, crevaLopte: 0, odbojnikaLopte: 0,
    });
  }

  const t = () => igra.vreme();
  const P = (n) => { const v = n * s.krug; igra.poeni(v); return v; };
  const stalanSpas = () => igra.tezina.spas === 'uvek';
  const bljesni = (id, traje = 0.6) => { s.bljesak[id] = t() + traje; };
  const uNisci = () => NISKA[igra.tezina.id] || 6;
  const meta = (id) => igra.svet.mete.find((m) => m.id === id);
  const oboreno = () => ULJEZI.filter((id) => { const m = meta(id); return m && m.dole; }).length;
  // уљези се подигну тек кад ниједна лопта није код реда (да мета не искочи испод лопте)
  function podigniUljeze(odmah = false) {
    if (!odmah && igra.svet.lopte.some((l) => l.stanje === 'sto' && l.x > 145 && l.x < 335 && l.y > 1255 && l.y < 1345)) { s.digni = t() + 0.1; return; }
    for (const id of ULJEZI) { const m = meta(id); if (m) m.dole = false; }
    s.digni = 0;
  }

  // нове перле; пуна ниска обасја следећег Становника, пета отвара Капију
  function perle(n) {
    if (s.kapija) return;
    s.perle += n;
    while (s.perle >= uNisci() && !s.kapija) {
      s.perle -= uNisci();
      s.niski++; s.niskiLopte++;
      const v = P(5000 + 1000 * (s.niski - 1));
      bljesni('n' + (s.niski - 1), 2); bljesni('niska', 1.8);
      // ниска пали бочни спас: на „Лако” оба, иначе свака друга по један, наизменично леви и десни
      if (igra.tezina.spas === 'uvek') s.spasL = s.spasD = true;
      else if (s.niski % 2 === 0) { if ((s.spasRed++) % 2) s.spasD = true; else s.spasL = true; }
      igra.zvuk.isporuka(s.niski * 2);
      if (s.niski >= NISKI) {
        s.kapija = true; s.perle = 0;
        igra.zvuk.kapija();
        igra.poruka('Пет ниски перли! КАПИЈА је отворена: горе десно', { vrsta: 'velika', traje: 3.6 });
      } else {
        igra.poruka(`Ниска перли ${s.niski} од ${NISKI}  +${fmt(v)}`, { vrsta: 'velika', traje: 2.2 });
        if (s.niski === 3 && !s.dodatnaData && !s.dodatnaSpremna && (igra.tezina.spas === 'uvek' || s.krug % 2)) {      // ван „Лако”: у сваком другом кругу
           s.dodatnaSpremna = true; igra.poruka('Додатна лопта чека код уљеза', { vrsta: 'mala', kasni: 2 }); }
      }
    }
  }

  // мете „Ланци”: радници на зиду расклапају ланац у перле
  function lanac(id) {
    if (s.lanci[id]) { P(250); return; }
    s.lanci[id] = true; bljesni(id);
    P(500); perle(PERLE.lanac);
    if (LANCI.every((k) => s.lanci[k])) {
      for (const k of LANCI) { s.lanci[k] = false; bljesni(k, 1.6); }
      if (s.mnozilac < 5) s.mnozilac++;
      const v = P(3000);
      igra.zvuk.nagrada();
      igra.poruka('Ланац је расклопљен у перле!  +' + fmt(v), { vrsta: 'mala' });
      perle(PERLE.ceoLanac);
    }
  }

  // уљез је оборен
  function uljez(id) {
    bljesni(id, 0.8);
    s.uljezaLopte++;
    igra.blic('desno', 0.7);
    if (s.vestinaAktivna) {
      s.vestinaAktivna = false;
      const v = P(3000);
      igra.poruka('Вешт ударац! +' + fmt(v), { vrsta: 'velika' }); igra.zvuk.vestina();
    }
    if (s.dodatnaSpremna) {
      s.dodatnaSpremna = false; s.dodatnaData = true;
      igra.dodatnaLopta(); igra.zvuk.dodatna();
      igra.poruka('Додатна лопта!', { vrsta: 'velika' });
    }
    if (s.viseLopti) {
      s.dzekpota++;
      const v = P(Math.min(15000, 5000 + 1000 * (s.dzekpota - 1)));
      igra.zvuk.dzekpot();
      igra.poruka('Гутач је прогутао уљеза! ЏЕКПОТ +' + fmt(v), { vrsta: 'velika' });
      perle(PERLE.uljez / 2);
      if (oboreno() >= ULJEZI.length) s.digni = t() + 5;      // сви су прогутани: стижу нови
      return;
    }
    P(1500); perle(PERLE.uljez);
    if (oboreno() >= ULJEZI.length && !s.truba) {
      // за прве Гутаче доста је један ред уљеза, за друге два, за сваке следеће три
      s.redova++;
      igra.zvuk.nagrada();
      if (s.redova > Math.min(2, s.gutaca)) {
        s.truba = true; s.redova = 0;
        igra.poruka('Сви уљези су оборени! ТРУБА је спремна: горе лево', { vrsta: 'velika', traje: 3 });
      } else {
        igra.poruka('Сви уљези су оборени, али стижу нови', { vrsta: 'mala' });
        s.digni = t() + 6;                     // док су доле, пут до Гутача је отворен
      }
    }
  }

  function pocniGutace() {
    s.truba = false; s.viseLopti = true; s.dzekpota = 0; s.trubi = 1; s.gutaca++;
    P(5000);
    igra.zvuk.viseLopti();
    igra.blic('levo', 1.4);
    igra.poruka('Трубач труби: стижу ГУТАЧИ! Три лопте', { vrsta: 'velika', traje: 2.8 });
    igra.stit(Math.max(5, 14 - 3 * s.gutaca));      // прва игра са три лопте има најдужи штит
    podigniUljeze();
    igra.dodajLopte(2, 1.4);      // лопте из стазе клипа: обиђу лук и стигну на леву малу палицу
  }

  function krajGutaca() {
    s.viseLopti = false; s.digni = 0;
    podigniUljeze();
    igra.poruka('Гутачи су завршили. Џекпота: ' + s.dzekpota, { vrsta: 'mala' });
  }

  // лопта је упала у неку рупу
  function rupa(id) {
    igra.zvuk.rupa();
    if (id === 'klupa') {
      s.klupa = 1; s.blic = 1; igra.blic('srce', 0.5);
      P(1000); perle(PERLE.klupa);
      const st = KLUPA_STIT[igra.tezina.id] ?? 4;
      if (st && !s.viseLopti) igra.stit(st);
      s.klupaStrana ^= 1;
      s.izbaci.push({ id, kad: t() + (s.viseLopti ? 0.45 : 0.9), ugao: s.klupaStrana ? 255 : 285, v: 300 });
      return;
    }
    if (id === 'truba') {
      if (s.truba && !s.viseLopti) { pocniGutace(); s.izbaci.push({ id, kad: t() + 1.6 }); return; }
      P(500); perle(PERLE.rupa); s.trubi = Math.max(s.trubi, 0.4);
      s.izbaci.push({ id, kad: t() + 0.6 });
      return;
    }
    if (id === 'kapija') {
      if (s.kapija && !s.viseLopti) {
        P(2000);
        igra.poruka('Капија! Лопта иде даље, до Скела', { vrsta: 'velika', traje: 2.2 });
        s.izlaziT = t() + 0.9;
        return;
      }
      P(500); perle(PERLE.rupa);
      s.izbaci.push({ id, kad: t() + 0.6 });
    }
  }

  // ---------- догађаји из физике ----------
  function dogadjaj(d) {
    switch (d.t) {
      case 'prekidac':
        if (d.id === 'unutra_l' || d.id === 'unutra_d') { s.x2 = t() + 7; P(200); bljesni(d.id); igra.zvuk.prekidac(d.id === 'unutra_l' ? -0.6 : 0.6); }
        else if (d.id === 'spolja_l' || d.id === 'spolja_d') { P(500); }
        else if (d.id === 'vracac_l' && s.spasL) { if (igra.svet.vrati('vr_l')) { s.spasL = stalanSpas(); igra.zvuk.vracac(-0.8); igra.zvuk.zvono(); igra.poruka('СПАС!', { vrsta: 'mala' }); } }
        else if (d.id === 'vracac_d' && s.spasD) { if (igra.svet.vrati('vr_d')) { s.spasD = stalanSpas(); igra.zvuk.vracac(0.8); igra.zvuk.zvono(); igra.poruka('СПАС!', { vrsta: 'mala' }); } }
        else if (d.id === 'gore') { P(250); igra.zvuk.prekidac(-0.7); }
        if (s.vestinaAktivna && d.id !== 'klip_izlaz' && d.id !== 'gore') s.vestinaAktivna = false;
        break;
      case 'odbojnik':
        s.odbojnikaLopte++;
        if (d.id === 'gutac') { P(s.viseLopti ? 1000 : 500); perle(PERLE.gutac); }      // до Гутача се стиже кад уљези падну
        else { P(100); perle(PERLE.odbojnik); }
        s.vestinaAktivna = false;
        break;
      case 'pracka': P(50); s.vestinaAktivna = false; break;
      case 'meta':
        if (ULJEZI.includes(d.id)) uljez(d.id); else lanac(d.id);
        s.vestinaAktivna = false;
        break;
      case 'rupa': rupa(d.id); s.vestinaAktivna = false; break;
      case 'sinaUlaz':
        if (d.sina === 'crevo') {
          igra.blic('baloni', 0.8);
          const x2 = s.x2 > t() ? 2 : 1;
          s.crevaLopte++;
          P(1500 * x2); perle(PERLE.crevo * x2);
          if (x2 > 1) igra.poruka('Црево ×2', { vrsta: 'mala' });
          s.vestinaAktivna = false;
        }
        break;
      default: break;
    }
  }

  function korak(dt) {
    const sad = t();
    // рупе избацују лопту кад заврше посао
    for (let i = 0; i < s.izbaci.length;) {
      const q = s.izbaci[i];
      if (sad < q.kad) { i++; continue; }
      s.izbaci.splice(i, 1);
      if (igra.svet.izbaci(q.id, q.v, q.ugao)) igra.zvuk.izbaci();
    }
    if (s.izlaziT && sad >= s.izlaziT) {
      s.izlaziT = 0;
      if (s.kapija && !s.viseLopti && igra.svet.izRupeNaSinu('kapija', 'izlaz', 420)) igra.zvuk.izbaci();
      else if (igra.svet.izbaci('kapija')) igra.zvuk.izbaci();
    }
    if (s.digni && sad >= s.digni) podigniUljeze();
    s.blic *= Math.exp(-dt * 5);
    s.trubi *= Math.exp(-dt * 1.4);
    s.klupa *= Math.exp(-dt * 1.6);
  }

  // лопта је напустила сто кроз Капију: поени после тога вреде више
  function posleKapije() {
    const v = 25000;
    igra.poeni(v * s.krug);
    s.krug++;
    s.kapija = false; s.perle = 0; s.niski = 0; s.truba = false; s.gutaca = 0; s.redova = 0;
    for (const k of LANCI) s.lanci[k] = false;
    podigniUljeze();
    s.dodatnaData = false;
    return { poeni: v * (s.krug - 1), krug: s.krug };
  }

  function loptaIzgubljena(uIgri) {
    if (s.viseLopti && uIgri <= 1) krajGutaca();
  }

  // награда на крају лопте
  function bonus() {
    const stavke = [
      ['Ниске перли', s.niskiLopte, 2000],
      ['Оборени уљези', s.uljezaLopte, 300],
      ['Вожње Цревом', s.crevaLopte, 500],
      ['Одбојници', s.odbojnikaLopte, 50],
    ].filter((r) => r[1] > 0).map(([ime, n, v]) => ({ ime, n, poeni: n * v * s.krug }));
    const zbir = stavke.reduce((a, r) => a + r.poeni, 0);
    return { stavke, mnozilac: s.mnozilac, ukupno: zbir * s.mnozilac };
  }

  // откуцаји: бржи што је више ниски
  function bpm() {
    return 58 + 6 * s.niski + (s.truba ? 10 : 0) + (s.viseLopti ? 42 : 0) + (s.kapija ? 18 : 0);
  }

  // ---------- светла у табли ----------
  function svetla(out, stit) {
    const sad = t();
    const tr = (hz, faza = 0) => (Math.sin((sad * hz + faza) * 2 * Math.PI) > 0 ? 1 : 0.12);
    const meko = (hz, faza = 0) => 0.55 + 0.45 * Math.sin((sad * hz + faza) * 2 * Math.PI);
    const blj = (id) => (s.bljesak[id] > sad ? tr(9) : null);
    const deo = s.perle / uNisci();
    for (let i = 0; i < NISKI; i++) {
      out['n' + i] = blj('n' + i) ?? (s.kapija ? meko(1.6, i / NISKI) : s.klupa > 0.05 ? Math.max(i < s.niski ? 0.9 : 0, s.klupa * tr(7, i / NISKI))
        : i < s.niski ? 0.9 : i === s.niski ? 0.12 + 0.5 * deo * meko(1.2) : 0);
    }
    // ниска на средини стола пали се перлу по перлу; пуна ниска сева, а кад је Капија отворена светло тече ка њој
    const upaljeno = deo * 7;
    for (let i = 0; i < 7; i++) out['b' + i] = s.bljesak.niska > sad ? tr(5, i / 7) : s.kapija ? meko(1.4, -i / 7) : upaljeno >= i + 1 ? 0.95 : upaljeno > i ? 0.1 + 0.6 * (upaljeno - i) : 0.08;
    out.klupa = s.klupa > 0.05 ? s.klupa : 0;
    out.crevo = s.viseLopti ? 0.15 : meko(1.6);
    out.x2 = s.x2 > sad ? (s.x2 - sad < 2 ? tr(7) : 1) : 0.05;
    for (const k of LANCI) out[k] = blj(k) ?? (s.lanci[k] ? 1 : 0.08);
    ULJEZI.forEach((id, i) => { const m = meta(id); out[id] = blj(id) ?? (s.viseLopti ? (m && m.dole ? 0.05 : tr(5, i / 4)) : m && m.dole ? 1 : 0.1); });
    out.truba = s.viseLopti ? tr(6) : s.truba ? tr(3.5) : 0.06;
    out.kapija = s.kapija && !s.viseLopti ? tr(3.5) : 0.05;
    out.skele = s.kapija && !s.viseLopti ? tr(3.5, 0.5) : 0.04;
    out.dodatna = s.dodatnaSpremna ? tr(3) : 0.05;
    out.spas_l = s.spasL ? 1 : 0.04; out.spas_d = s.spasD ? 1 : 0.04;
    out.unutra_l = blj('unutra_l') ?? (s.x2 > sad ? 0.8 : 0.1); out.unutra_d = blj('unutra_d') ?? (s.x2 > sad ? 0.8 : 0.1);
    for (let n = 2; n <= 5; n++) out['x' + n] = s.mnozilac >= n ? 1 : 0.05;
    out.stit = stit ? tr(2.5) : 0.04;
    return out;
  }

  // шта приказ треба да зна (Капија, цеви, труба)
  function zaPrikaz(st) {
    st.kiseonik = null;
    st.portal = { izlaz: s.kapija && !s.viseLopti ? 1 : 0, dolazak: 0 };
    // цев Црево благо сија док чека лопту; док је лопта у њој, сјај се гаси да се лопта добро види
    const uCrevu = igra.svet.lopte.some((l) => l.stanje === 'sina' && l.sina && l.sina.id === 'crevo');
    st.cevi = { crevo: uCrevu || s.viseLopti ? 0 : 0.3, izlaz: s.kapija ? 1 : 0 };
    st.truba = s.truba && !s.viseLopti ? 1 : 0;
    st.trubi = s.trubi;
    st.kapija = s.kapija && !s.viseLopti ? 1 : 0;
    st.gutaci = s.viseLopti ? 1 : 0;
    st.blicSrca = s.blic;
  }

  // кратко упутство „шта сад” и напредак, за натпис изнад стола
  function zadatak() {
    let tekst;
    if (s.viseLopti) tekst = 'Гутачи: малим палицама обарај уљезе, сваки је џекпот';
    else if (s.kapija) tekst = 'Капија је отворена: Цревом горе, па малом палицом у рупу десно';
    else if (s.truba) tekst = 'Труба је спремна: Цревом горе, па малом палицом у рупу лево';
    else tekst = 'Скупљај перле: Црево, ланци и уљези. Пет ниски отвара Капију';
    const pun = s.kapija ? PERLI : Math.min(PERLI, Math.floor(s.perle / uNisci() * PERLI));
    return {
      tekst,
      grupe: [
        { ime: 'Ниске', tacke: Array.from({ length: NISKI }, (q, i) => ({ da: i < s.niski, sad: i === s.niski && !s.kapija })) },
        { ime: 'Перле', vrsta: 'takt', tacke: Array.from({ length: PERLI }, (q, i) => ({ da: i < pun })) },
        { ime: 'Уљези', tacke: ULJEZI.map((id) => { const m = meta(id); return { da: !!(m && m.dole) }; }) },
      ],
      mnozilac: s.mnozilac, krug: s.krug, viseLopti: s.viseLopti,
    };
  }

  function skretnica() { /* овај сто нема скретница */ }

  return { s, novaIgra, novaLopta, dogadjaj, korak, posleKapije, loptaIzgubljena, bonus, bpm, svetla, zaPrikaz, zadatak, skretnica };
}

export function fmt(n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }

// упутство за таблу „Како се игра”
export const UPUTSTVO = [
  ['Два дела', 'Сто је дугачак и игра се у два дела. Горе су две мале палице, на истим тастерима као доње. Слика сама иде за лоптом.'],
  ['Црево', 'Цев право изнад десне палице. Носи лопту преко целог стола, горе до малих палица.'],
  ['Перле', 'Радници на зиду ланце из хране расклапају у шарене перле. Перле дају мете Ланци, вожња Цревом, оборени уљези и Клупа. Пуна ниска обасја једног Становника на клупи.'],
  ['Капија', 'Пет ниски отвара Капију, рупу горе десно. Погоди је малом палицом и лопта иде даље, до Скела.'],
  ['Уљези и Труба', 'Малим палицама обори сва четири уљеза, па погоди Трубу, рупу горе лево. Трубач затруби и стижу Гутачи: три лопте, а сваки оборен уљез је џекпот. За следеће Гутаче треба оборити више редова уљеза.'],
  ['Клупа', 'Лопта која падне између малих палица седне на клупу међу Становнике. Кратак предах, па назад у игру.'],
];

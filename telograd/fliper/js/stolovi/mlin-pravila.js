// Сто „Млин” (желудац): правила.
//
// Прича (по атласу Телограда): Млин је желудац. Меша и меље храну у кашу, а онда је мало по мало пушта
// у црева. У Млину живи Грелин, гласник глади: пред оброк га има скоро двапут више, а после јела нестане.
// На столу се редом мељу три оброка: доручак, ручак и вечера. За сваки:
//   1. залогај мора у Млин (цев „Грло” или кроз врата пања): вртлог га обрне једном и прогута;
//   2. Млин меље: мехурићи киселине, Воденички точак, слова М-Л-И-Н и сам вртлог пуне кашу. Док меље,
//      вртлог се окреће двапут брже и лопту носи неколико кругова пре него што је прогута, а сваки круг меље
//      (на лакшим тежинама киселина меље и сама, само спорије);
//   3. кад је каша готова, погодак у Млин је пушта у црева и оброк је самлевен.
// Лопту коју прогута, Млин олуком (жичаном шином) враћа до десне палице.
// После три оброка отварају се ВРАТАНЦА: следећи погодак у Млин води лопту у Доњи град.
// Уз то: слова М-Л-И-Н дају „Пун Млин” (две лопте, сваки погодак у Млин је џекпот), а Грелиново
// звонце даје глад (сви поени двоструко, док оброк не буде самлевен или време не истекне).

import { OBROCI, KASA } from './mlin-izgled.js';

const SLOVA = ['M', 'L', 'I', 'N'];
const CILJ = 12;                                       // колико треба самлети за један оброк
const SAMO = { lako: 0.5, srednje: 0.25, tesko: 0.1 };  // колико киселина сама самеље у секунди
const GLAD = { lako: 16, srednje: 13, tesko: 10 };      // колико секунди траје глад
// вртлог по стању игре: [угаона брзина (rad/s, минус је смер казаљке), колико вуче ка рупи (mm/s)]
const VRTLOG = { zalogaj: [-7, 45], melje: [-14, 18], kasa: [-5, 60], vrata: [-9, 55], vise: [-12, 30] };

export function napraviPravila(igra) {
  const s = {};

  // op.krug: лопта је стигла кроз Капију са другог стола (поени већ вреде више); op.dolazak: није испаљена клипом
  function novaIgra(op = {}) {
    Object.assign(s, {
      krug: op.krug || 1, obrok: 0, faza: 'zalogaj', mleveno: 0, vrata: false, obroka: 0,
      slova: { M: false, L: false, I: false, N: false }, viseLopti: false, dzekpota: 0,
      dodatnaSpremna: false, dodatnaData: false, mnozilac: 1, glad: 0,
      izbaci: [], izlaziT: 0,
    });
    novaLopta();
    if (op.dolazak) s.vestinaAktivna = false;
  }

  function novaLopta() {
    Object.assign(s, {
      spasL: true, spasD: true, x2: 0, vestinaAktivna: true,
      bljesak: {}, blic: 0, zvono: 0,
      mehuriciLopte: 0, krugovaLopte: 0, obrokaLopte: 0, vrtloga: 0, glad: 0,
    });
  }

  const t = () => igra.vreme();
  const gladan = () => s.glad > t();
  const P = (n) => { const v = n * s.krug * (gladan() ? 2 : 1); igra.poeni(v); return v; };
  const stalanSpas = () => igra.tezina.spas === 'uvek';
  const bljesni = (id, traje = 0.6) => { s.bljesak[id] = t() + traje; };
  const obrok = () => OBROCI[Math.min(s.obrok, OBROCI.length - 1)];
  const mali = (tekst) => tekst.charAt(0).toLowerCase() + tekst.slice(1);

  // Млин меље: n јединица; кад се стуб напуни, каша је готова
  function melji(n, tiho = false) {
    if (s.faza !== 'melje') return;
    s.mleveno = Math.min(CILJ, s.mleveno + n);
    if (!tiho && n >= 1) igra.zvuk.melji();
    if (s.mleveno >= CILJ) {
      s.faza = 'kasa';
      igra.zvuk.nagrada();
      igra.poruka('Каша је готова! Погоди Млин', { vrsta: 'velika', traje: 2.4 });
    }
  }

  function zalogaj(kasni = 0) {
    s.faza = 'melje'; s.mleveno = 0;
    const v = P(2000);
    igra.zvuk.udah();
    igra.poruka(`${obrok().ime}: залогај је у Млину! Сад мељи  +${fmt(v)}`, { vrsta: 'velika', traje: 2.4, kasni });
  }

  function samleven(kasni = 0) {
    const o = obrok();
    const v = P(5000 * (s.obrok + 1));
    s.obrok++; s.obroka++; s.obrokaLopte++;
    s.faza = 'zalogaj'; s.mleveno = 0;
    s.spasL = s.spasD = true;                // самлевен оброк пали и бочни спас
    s.glad = 0;                              // после јела Грелин нестане
    bljesni('o_' + o.id, 2);
    igra.zvuk.isporuka(s.obrok * 2);
    if (s.obrok >= OBROCI.length) {
      s.vrata = true;
      igra.zvuk.kapija();
      igra.poruka('Доручак, ручак и вечера! Грелин може да се одмори. ВРАТАНЦА су отворена: погоди Млин', { vrsta: 'velika', traje: 3.8, kasni });
    } else {
      igra.poruka(`${o.ime} је у цревима  +${fmt(v)}. Следи ${mali(obrok().ime)}`, { vrsta: 'velika', traje: 2.6, kasni });
      if (s.obrok === 2 && !s.dodatnaData && !s.dodatnaSpremna) { s.dodatnaSpremna = true; igra.poruka('Додатна лопта чека код Грелиновог звонца', { vrsta: 'mala', kasni: kasni + 2.2 }); }
    }
  }

  // лопта је упала у Млин
  function mlin() {
    s.blic = 1; igra.blic('srce', 0.55);
    igra.zvuk.rupa();
    let cekaj = 0.8, kasni = 0;
    if (s.vestinaAktivna) {
      s.vestinaAktivna = false;
      const v = P(5000);
      igra.poruka('Вешт ударац! +' + fmt(v), { vrsta: 'velika' }); igra.zvuk.vestina();
      kasni = 1.5; cekaj = 1.4;
    }
    if (s.viseLopti) {
      s.dzekpota++;
      const v = P(10000 + 2500 * (s.dzekpota - 1));
      igra.zvuk.dzekpot();
      igra.poruka('ЏЕКПОТ! +' + fmt(v), { vrsta: 'velika', kasni });
      kasni += 1.5; cekaj = Math.max(cekaj, 1.0);
    } else if (s.vrata) {
      // Вратанца: лопта из Млина одлази цевчицом у Доњи град
      P(2000);
      igra.poruka('Вратанца! Млин пушта лопту у Доњи град', { vrsta: 'velika', traje: 2.2, kasni });
      s.izlaziT = t() + 0.9 + kasni * 0.5;
      return;
    }
    if (s.vrata) { /* сва три оброка су самлевена: у Пуном Млину рупа даје само џекпот */ }
    else if (s.faza === 'zalogaj') { zalogaj(kasni); cekaj = Math.max(cekaj, 1.3 + kasni); }
    else if (s.faza === 'melje') { const v = P(1000); melji(1); if (s.faza === 'melje' && !kasni) igra.poruka('Млин меље  +' + fmt(v), { vrsta: 'mala' }); }
    else if (s.faza === 'kasa') { samleven(kasni); cekaj = Math.max(cekaj, 1.6 + kasni); }
    s.izbaci.push(t() + cekaj);
  }

  function meta(id) {
    if (id === 'zvonce') return zvonce();
    const v = P(s.viseLopti ? 1000 : 500);
    melji(2);
    if (s.viseLopti) return v;
    if (!s.slova[id]) { s.slova[id] = true; bljesni('me_' + id); }
    if (SLOVA.every((k) => s.slova[k])) {
      for (const k of SLOVA) { s.slova[k] = false; bljesni('me_' + k, 1.6); }
      if (s.mnozilac < 5) s.mnozilac++;
      s.spasL = s.spasD = true;
      pocniViseLopti();
    }
    return v;
  }

  function pocniViseLopti() {
    s.viseLopti = true; s.dzekpota = 0;
    P(5000);
    igra.zvuk.viseLopti();
    igra.poruka('М-Л-И-Н! ПУН МЛИН: две лопте', { vrsta: 'velika', traje: 2.6 });
    igra.stit(10);
    igra.dodajLopte(1, 1.0);      // друга лопта из стазе клипа: сама крене и стигне на леву палицу
  }

  function krajViseLopti() {
    s.viseLopti = false;
    igra.poruka('Крај Пуног Млина. Џекпота: ' + s.dzekpota, { vrsta: 'mala' });
  }

  // Грелиново звонце: глад. Док траје, сви поени вреде двоструко.
  function zvonce() {
    s.zvono = 1; igra.blic('desno', 1.2);
    igra.zvuk.zvonce();
    P(750);
    if (s.dodatnaSpremna) {
      s.dodatnaSpremna = false; s.dodatnaData = true;
      igra.dodatnaLopta(); igra.zvuk.dodatna();
      igra.poruka('Додатна лопта!', { vrsta: 'velika' });
    }
    const bio = gladan();
    s.glad = t() + (GLAD[igra.tezina.id] || 13);
    if (!bio) igra.poruka('Грелин звони: глад! Сви поени ×2', { vrsta: 'mala' });
  }

  // ---------- догађаји из физике ----------
  function dogadjaj(d) {
    switch (d.t) {
      case 'prekidac':
        if (d.id === 'unutra_l' || d.id === 'unutra_d') { s.x2 = t() + 7; P(200); bljesni(d.id); igra.zvuk.prekidac(d.id === 'unutra_l' ? -0.6 : 0.6); }
        else if (d.id === 'spolja_l' || d.id === 'spolja_d') { P(500); }
        else if (d.id === 'vracac_l' && s.spasL) { if (igra.svet.vrati('vr_l')) { s.spasL = stalanSpas(); igra.zvuk.vracac(-0.8); igra.zvuk.zvono(); igra.poruka('СПАС!', { vrsta: 'mala' }); } }
        else if (d.id === 'vracac_d' && s.spasD) { if (igra.svet.vrati('vr_d')) { s.spasD = stalanSpas(); igra.zvuk.vracac(0.8); igra.zvuk.zvono(); igra.poruka('СПАС!', { vrsta: 'mala' }); } }
        else if (d.id === 'krug_l' || d.id === 'krug_d') {
          // круг уз ивицу броји се само лопти која се пење (она која силази стиже са друге стране)
          if (d.vy > 250) { P(1000); s.krugovaLopte++; melji(1); bljesni(d.id, 0.8); igra.zvuk.prekidac(d.id === 'krug_l' ? -0.7 : 0.7); }
        }
        if (s.vestinaAktivna && d.id !== 'klip_izlaz' && d.id !== 'krug_l' && d.id !== 'krug_d') s.vestinaAktivna = false;
        break;
      case 'odbojnik':
        s.mehuriciLopte++;
        P(100);
        melji(1, true);
        s.vestinaAktivna = false;
        break;
      case 'pracka': P(50); s.vestinaAktivna = false; break;
      case 'meta': meta(d.id); s.vestinaAktivna = false; break;
      case 'vrteska': P(100); melji(0.34, true); break;
      case 'rupa': mlin(); break;
      case 'vrtlogKrug':
        // круг у вртлогу: док Млин меље, сваки круг меље
        s.vrtloga++;
        if (s.faza === 'melje' && !s.viseLopti) { P(250); melji(1.5); bljesni('mlin', 0.35); }
        else P(100);
        break;
      case 'sinaUlaz':
        if (d.sina === 'grlo') {
          igra.blic('levo', 1);
          const x2 = s.x2 > t() ? 2 : 1;
          P(1000 * x2);
          if (x2 > 1) igra.poruka('Грло ×2', { vrsta: 'mala' });
          s.vestinaAktivna = false;
        }
        break;
      default: break;
    }
  }

  function korak(dt) {
    const sad = t();
    // Млин избацује лопту (или лопте) кад заврши посао
    while (s.izbaci.length && sad >= s.izbaci[0]) {
      s.izbaci.shift();
      if (igra.svet.izRupeNaSinu('mlin', 'oluk', 350)) { igra.zvuk.izbaci(); igra.blic('desno', 0.8); }
    }
    if (s.izlaziT && sad >= s.izlaziT) {
      s.izlaziT = 0;
      if (s.vrata && !s.viseLopti && igra.svet.izRupeNaSinu('mlin', 'izlaz', 420)) igra.zvuk.izbaci();
      else if (igra.svet.izRupeNaSinu('mlin', 'oluk', 350)) igra.zvuk.izbaci();
    }
    // киселина меље и сама (спорије што је игра тежа)
    if (s.faza === 'melje') melji((SAMO[igra.tezina.id] ?? 0.25) * dt, true);
    s.blic *= Math.exp(-dt * 5);
    s.zvono *= Math.exp(-dt * 1.6);
    // вртлог: брзина и вучење по стању игре (мења се меко, да се окретање не трза)
    const w = igra.svet.vrtlozi[0];
    if (w) {
      const [om, uv] = VRTLOG[s.viseLopti ? 'vise' : s.vrata ? 'vrata' : s.faza] || VRTLOG.zalogaj;
      const k = Math.min(1, dt * 4);
      w.omega += (om - w.omega) * k; w.uvlaci += (uv - w.uvlaci) * k;
    }
  }

  // лопта је напустила сто кроз Вратанца: поени после тога вреде више
  function posleKapije() {
    const v = 25000;
    igra.poeni(v * s.krug);
    s.krug++;
    s.vrata = false; s.obrok = 0; s.faza = 'zalogaj'; s.mleveno = 0; s.glad = 0;
    s.dodatnaData = false;
    return { poeni: v * (s.krug - 1), krug: s.krug };
  }

  function loptaIzgubljena(uIgri) {
    if (s.viseLopti && uIgri <= 1) krajViseLopti();
  }

  // награда на крају лопте
  function bonus() {
    const stavke = [
      ['Самлевени оброци', s.obrokaLopte, 3000],
      ['Мехурићи киселине', s.mehuriciLopte, 50],
      ['Кругови уз ивицу', s.krugovaLopte, 500],
      ['Кругови у вртлогу', s.vrtloga, 200],
    ].filter((r) => r[1] > 0).map(([ime, n, v]) => ({ ime, n, poeni: n * v * s.krug }));
    const zbir = stavke.reduce((a, r) => a + r.poeni, 0);
    return { stavke, mnozilac: s.mnozilac, ukupno: zbir * s.mnozilac };
  }

  // откуцаји: бржи што је више оброка самлевено и док Млин меље
  function bpm() {
    return 56 + 8 * s.obrok + (s.faza === 'melje' ? 8 : s.faza === 'kasa' ? 14 : 0) + (s.viseLopti ? 42 : 0) + (s.vrata ? 18 : 0);
  }

  // ---------- светла у табли ----------
  function svetla(out, stit) {
    const sad = t();
    const tr = (hz, faza = 0) => (Math.sin((sad * hz + faza) * 2 * Math.PI) > 0 ? 1 : 0.12);
    const meko = (hz) => 0.55 + 0.45 * Math.sin(sad * hz * 2 * Math.PI);
    const blj = (id) => (s.bljesak[id] > sad ? tr(9) : null);
    OBROCI.forEach((o, i) => { out['o_' + o.id] = blj('o_' + o.id) ?? (i < s.obrok ? 1 : i === s.obrok && !s.vrata ? meko(1.4) * 0.7 : 0.05); });
    out.mlin_l = blj('mlin') ?? (s.viseLopti ? tr(6) : s.vrata ? tr(3.5) : s.faza === 'kasa' ? tr(4) : s.faza === 'zalogaj' ? meko(1.6) : meko(1) * 0.6);
    out.mlin_d = blj('mlin') ?? (s.viseLopti ? tr(6, 0.5) : s.vrata ? tr(3.5, 0.5) : s.faza === 'kasa' ? tr(4, 0.5) : s.faza === 'zalogaj' ? meko(1.6) : meko(1) * 0.6);
    out.vrata = s.vrata && !s.viseLopti ? tr(3.5) : 0.04;
    for (const k of SLOVA) out['me_' + k] = blj('me_' + k) ?? (s.viseLopti ? meko(2) : s.slova[k] ? 1 : 0.06);
    out.grlo = s.viseLopti ? 0.15 : s.vrata ? tr(3.5, 0.5) : s.faza === 'zalogaj' ? meko(1.6) : s.faza === 'kasa' ? meko(2.2) : 0.15;
    out.x2 = s.x2 > sad ? (s.x2 - sad < 2 ? tr(7) : 1) : 0.05;
    out.zvonce = gladan() ? (s.glad - sad < 3 ? tr(7) : 1) : meko(0.8) * 0.5;
    out.dodatna = s.dodatnaSpremna ? tr(3) : 0.05;
    out.krug_l = blj('krug_l') ?? 0.3; out.krug_d = blj('krug_d') ?? 0.3;
    out.spas_l = s.spasL ? 1 : 0.04; out.spas_d = s.spasD ? 1 : 0.04;
    out.unutra_l = blj('unutra_l') ?? (s.x2 > sad ? 0.8 : 0.1); out.unutra_d = blj('unutra_d') ?? (s.x2 > sad ? 0.8 : 0.1);
    for (let n = 2; n <= 5; n++) out['x' + n] = s.mnozilac >= n ? 1 : 0.05;
    out.stit = stit ? tr(2.5) : 0.04;
    return out;
  }

  // шта приказ треба да зна (сјај лопте, Вратанца, цеви, вртлог, лампице каше, звонце)
  function zaPrikaz(st) {
    st.kiseonik = gladan() ? true : null;
    st.portal = { izlaz: s.vrata && !s.viseLopti ? 1 : 0, dolazak: 0 };
    st.cevi = { grlo: !s.viseLopti && (s.faza === 'zalogaj' || s.faza === 'kasa' || s.vrata) ? 0.5 : 0, izlaz: s.vrata ? 1 : 0, oluk_usta: 0.25 + 0.75 * s.blic };
    const w = igra.svet.vrtlozi[0];
    st.vrtlog = w ? { ugao: w.ugao, omega: w.omega } : null;
    st.kasa = s.vrata || s.viseLopti ? 0 : s.faza === 'kasa' ? 1 : s.faza === 'melje' ? s.mleveno / CILJ : 0;
    st.trci = s.viseLopti ? 2.2 : s.vrata ? 1.2 : 0;
    st.blicSrca = s.blic;
    st.melje = s.faza === 'melje' ? 0.35 + 0.65 * s.mleveno / CILJ : s.faza === 'kasa' ? 1 : 0;
    st.zvono = s.zvono;
    st.glad = gladan() ? 1 : 0;
  }

  // кратко упутство „шта сад” и напредак, за натпис изнад стола
  function zadatak() {
    const o = obrok();
    let tekst;
    if (s.viseLopti) tekst = 'Пун Млин: сваки погодак у Млин је џекпот';
    else if (s.vrata) tekst = 'Вратанца су отворена: погоди Млин, лопта иде у Доњи град';
    else if (s.faza === 'zalogaj') tekst = `${o.ime}: пошаљи залогај у Млин (цев Грло или врата пања)`;
    else if (s.faza === 'melje') tekst = `Млин меље ${mali(o.ime)}: гађај вртлог, мехуриће, точак и слова М-Л-И-Н`;
    else tekst = 'Каша је готова: погоди Млин';
    const pun = s.faza === 'kasa' ? KASA : s.faza === 'melje' ? Math.floor(s.mleveno / CILJ * KASA) : 0;
    return {
      tekst,
      grupe: [
        { ime: 'Оброци', tacke: OBROCI.map((q, i) => ({ da: i < s.obrok, sad: i === s.obrok && !s.vrata })) },
        { ime: 'Каша', vrsta: 'takt', tacke: Array.from({ length: KASA }, (q, i) => ({ da: i < pun })) },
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
  ['Залогај', 'Пошаљи лопту у Млин: кроз цев Грло, лево, или кроз врата пања. Вртлог је обрне и прогута. Тако оброк стиже у Млин.'],
  ['Мељи', 'Док Млин меље, вртлог се окреће двапут брже: лопта у њему направи неколико кругова и сваки круг меље. Мељу и мехурићи киселине, Воденички точак и слова М-Л-И-Н. На лакшим тежинама киселина меље и сама.'],
  ['Каша', 'Кад се упале све лампице на пању, каша је готова: погоди Млин. Каша одлази у црева и оброк је готов. Редом иду доручак, ручак и вечера.'],
  ['Олук', 'Лопту коју прогута, Млин враћа жичаном шином право на десну палицу.'],
  ['Вратанца', 'После три оброка Вратанца су отворена: следећи погодак у Млин води лопту даље, у Доњи град.'],
  ['Пун Млин', 'Погоди сва четири слова М-Л-И-Н: стиже друга лопта, а сваки пут кад вртлог прогута лопту стиже џекпот.'],
  ['Грелиново звонце', 'Грелин је гласник глади. Кад зазвони, сви поени вреде двоструко, док оброк не буде самлевен.'],
];

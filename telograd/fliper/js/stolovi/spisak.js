// Столови Телоград флипера: дванаест места са мапе из слагалица, редом којим их Црвена линија обилази.
// mapa: где је место на мапи Телограда [x, y, ширина, висина], у уделима мапе.
// gotov: сто је направљен. Лопта која прође кроз Капију одлази у следеће готово место на путу.

export const STOLOVI = [
  { id: 'pumpa', ime: 'Велика пумпа', telo: 'срце и плућа', mapa: [0.30692, 0.35292, 0.33482, 0.1875], gotov: true },
  { id: 'mlin', ime: 'Млин', telo: 'желудац', mapa: [0.3923, 0.54, 0.33482, 0.1875], gotov: false },
  { id: 'donji', ime: 'Доњи град', telo: 'црева', mapa: [0.30971, 0.77083, 0.40179, 0.225], gotov: false },
  { id: 'skele', ime: 'Скеле', telo: 'кости', mapa: [0.64286, 0.7375, 0.35714, 0.2], gotov: false },
  { id: 'radionica', ime: 'Велика радионица', telo: 'јетра', mapa: [0.625, 0.47083, 0.3125, 0.175], gotov: false },
  { id: 'gornji', ime: 'Горњи град', telo: 'мозак', mapa: [0.55246, 0.25, 0.42411, 0.2375], gotov: false },
  { id: 'cepici', ime: 'Чепићи', telo: 'чепићи, у оку', mapa: [0.62388, 0.02167, 0.29743, 0.16667], gotov: false },
  { id: 'kapija', ime: 'Капија и Перон', telo: 'око', mapa: [0.32087, 0.0075, 0.33482, 0.1875], gotov: false },
  { id: 'atelje', ime: 'Атеље и Ваздушна капија', telo: 'мозак и нос', mapa: [0.04743, 0.14375, 0.29743, 0.16667], gotov: false },
  { id: 'stanica', ime: 'Главна станица', telo: 'хипоталамус, у мозгу', mapa: [0.16741, 0.245, 0.33482, 0.1875], gotov: false },
  { id: 'slezina', ime: 'Слезина и Мишићи', telo: 'слезина и мишићи', mapa: [0.01674, 0.38333, 0.33482, 0.1875], gotov: false },
  { id: 'brda', ime: 'Бубрежна брда', telo: 'бубрези', mapa: [0.09487, 0.58125, 0.44643, 0.25], gotov: false },
];

export const MAPA = '../../assets/img/telograd/mapa-s.webp';

export function sto(id) { return STOLOVI.find((s) => s.id === id); }

// Куда води Капија са стола `id`: следеће место на путу и први готов сто после њега.
export function sledeci(id) {
  const i = STOLOVI.findIndex((s) => s.id === id), n = STOLOVI.length;
  const naPutu = STOLOVI[(i + 1) % n];
  let gotov = null;
  for (let k = 1; k <= n; k++) { const s = STOLOVI[(i + k) % n]; if (s.gotov) { gotov = s; break; } }
  return { naPutu, gotov };
}

// модули једног стола: распоред, изглед и правила
export function ucitajModule(id) {
  return Promise.all([import(`./${id}.js`), import(`./${id}-izgled.js`), import(`./${id}-pravila.js`)])
    .then(([a, b, c]) => ({ STO: a.default, IZGLED: b.default, pravila: c }));
}

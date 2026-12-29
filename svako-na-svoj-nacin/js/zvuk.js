// „Свако на свој начин”: звук. Тонови се праве у прегледачу, без фајлова.
// Прегледач после закључавања рачунара уме да прекине ток звука а да то не јави, па се после губитка фокуса,
// скривања стране, дуже тишине или кад сат тока стоји, на први додир или тастер прави нов ток.
(function (root) {
  'use strict';
  var tok = null, ukljucen = true, sumnjiv = true, poslednji = 0, satTada = -1, zidTada = 0;
  function novi() {
    try { if (tok) tok.close(); } catch (e) { }
    try { var A = root.AudioContext || root.webkitAudioContext; tok = A ? new A() : null; } catch (e) { tok = null; }
    sumnjiv = false; satTada = -1;
  }
  function probudi() {
    if (!ukljucen) return;
    var sad = Date.now();
    if (tok && tok.state === 'running' && satTada >= 0 && sad - zidTada > 700 && tok.currentTime === satTada) sumnjiv = true; // сат тока стоји
    if (!tok || sumnjiv || (tok.state !== 'running' && tok.state !== 'suspended') || sad - poslednji > 30000) novi();
    if (tok && tok.state === 'suspended') { try { var p = tok.resume(); if (p && p.catch) p.catch(function () { }); } catch (e) { } }
    poslednji = sad; if (tok) { satTada = tok.currentTime; zidTada = sad; }
  }
  if (root.addEventListener) {
    ['pointerdown', 'keydown', 'touchstart'].forEach(function (e) { root.addEventListener(e, probudi, true); });
    root.addEventListener('blur', function () { sumnjiv = true; });
    if (root.document) root.document.addEventListener('visibilitychange', function () { if (root.document.hidden) sumnjiv = true; });
  }
  function ton(f0, f1, traj, vrsta, jac, kas) {
    if (!ukljucen || !tok || tok.state !== 'running') return;
    var t = tok.currentTime + (kas || 0), o = tok.createOscillator(), p = tok.createGain();
    o.type = vrsta || 'sine'; o.frequency.setValueAtTime(f0, t); if (f1) o.frequency.exponentialRampToValueAtTime(f1, t + traj);
    p.gain.setValueAtTime(0.0001, t); p.gain.exponentialRampToValueAtTime(jac || 0.1, t + 0.012); p.gain.exponentialRampToValueAtTime(0.0001, t + traj);
    o.connect(p); p.connect(tok.destination); o.start(t); o.stop(t + traj + 0.03);
  }
  var TON = {
    skok: function () { ton(430, 720, 0.12, 'triangle', 0.07); },
    zvezda: function () { ton(880, 0, 0.09, 'sine', 0.09); ton(1320, 0, 0.18, 'sine', 0.09, 0.07); },
    mace: function () { ton(700, 1040, 0.13, 'sine', 0.09); ton(900, 1250, 0.16, 'sine', 0.08, 0.14); },
    stepenik: function () { ton(392, 0, 0.1, 'triangle', 0.07); ton(587, 0, 0.2, 'triangle', 0.07, 0.09); },
    utonuo: function () { ton(440, 220, 0.25, 'sine', 0.06); },
    siri: function () { ton(262, 392, 0.5, 'sine', 0.045); },
    stala: function () { ton(240, 150, 0.16, 'square', 0.035); ton(660, 0, 0.1, 'triangle', 0.06, 0.16); },
    ruzica: function () { ton(523, 392, 0.17, 'sine', 0.09); },
    zlatko: function () { ton(523, 784, 0.14, 'triangle', 0.07); },
    travka: function () { ton(440, 660, 0.16, 'sine', 0.08); },
    ljubica: function () { ton(880, 660, 0.2, 'sine', 0.06); },
    belka: function () { ton(660, 990, 0.16, 'sine', 0.07); },
    zarko: function () { ton(392, 784, 0.12, 'sawtooth', 0.04); },
    raste: function () { ton(220, 660, 0.6, 'sine', 0.05); },
    sara: function () { ton(990, 0, 0.08, 'sine', 0.06); ton(1320, 0, 0.14, 'sine', 0.05, 0.07); },
    duga: function () { [523, 587, 659, 784, 880, 1047].forEach(function (f, i) { ton(f, 0, 0.12, 'sine', 0.05, i * 0.05); }); },
    vatra: function () { ton(180, 520, 0.3, 'sawtooth', 0.04); ton(700, 0, 0.1, 'triangle', 0.05, 0.2); },
    udar: function () { ton(300, 120, 0.22, 'sawtooth', 0.07); },
    poing: function () { ton(260, 780, 0.13, 'triangle', 0.09); ton(780, 420, 0.14, 'sine', 0.05, 0.12); },
    sveca: function () { ton(620, 930, 0.12, 'sine', 0.07); ton(1240, 0, 0.16, 'sine', 0.05, 0.1); },
    grom: function () { ton(95, 38, 0.9, 'sawtooth', 0.06); ton(62, 34, 1.2, 'triangle', 0.09, 0.12); },
    mjau: function () { ton(620, 880, 0.12, 'triangle', 0.05); ton(880, 520, 0.24, 'triangle', 0.05, 0.12); },
    posadi: function () { ton(150, 95, 0.12, 'triangle', 0.09); ton(300, 640, 0.22, 'sine', 0.06, 0.1); },
    otvorio: function () { ton(587, 880, 0.14, 'sine', 0.07); ton(1175, 0, 0.18, 'sine', 0.05, 0.12); },
    zatvorio: function () { ton(520, 300, 0.2, 'sine', 0.05); },
    glava: function () { ton(330, 247, 0.14, 'triangle', 0.045); },
    zreo: function () { ton(784, 392, 0.25, 'sine', 0.06); },
    seme: function () { ton(262, 0, 0.07, 'triangle', 0.09); ton(784, 988, 0.16, 'sine', 0.06, 0.1); },
    palo: function () { ton(220, 150, 0.12, 'triangle', 0.08); },
    cadj: function () { ton(170, 90, 0.2, 'sawtooth', 0.035); },
    vrela: function () { ton(140, 420, 0.45, 'sine', 0.06); },
    inje: function () { [1568, 2093, 2637].forEach(function (f, i) { ton(f, 0, 0.12, 'sine', 0.03, i * 0.05); }); },
    roj: function () { [0, .1, .2].forEach(function (k) { ton(210 + k * 200, 190, 0.1, 'sawtooth', 0.025, k); }); },
    nemoze: function () { ton(200, 150, 0.1, 'square', 0.025); },
    zlampa: function () { ton(523, 659, 0.16, 'triangle', 0.07); ton(988, 0, 0.22, 'sine', 0.05, 0.12); },
    prizma: function () { [1047, 1319, 1568, 2093].forEach(function (f, i) { ton(f, 0, 0.14, 'sine', 0.045, i * 0.05); }); },
    bela: function () { [523, 659, 784].forEach(function (f) { ton(f, 0, 0.45, 'sine', 0.035); }); },
    cvrcak: function () { [0, .09, .18, .42, .51, .6].forEach(function (k) { ton(3400, 3700, 0.05, 'triangle', 0.025, k); }); },
    cilj: function () { [523, 659, 784, 1047].forEach(function (f, i) { ton(f, 0, i === 3 ? 0.4 : 0.14, 'triangle', 0.09, i * 0.13); }); },
    srca: function () { [392, 330, 262].forEach(function (f, i) { ton(f, 0, 0.22, 'triangle', 0.08, i * 0.18); }); },
    klik: function () { ton(660, 0, 0.06, 'triangle', 0.06); }
  };
  root.Zvuk = {
    t: function (ime) { try { if (TON[ime]) TON[ime](); } catch (e) { } },
    ukljuci: function (v) { ukljucen = !!v; if (ukljucen) probudi(); },
    ukljucen: function () { return ukljucen; }
  };
})(typeof window !== 'undefined' ? window : this);

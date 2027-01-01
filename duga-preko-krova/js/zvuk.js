// „Дуга преко крова”: звук. Тонови се праве у прегледачу, без фајлова.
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
  // ветар: шум кроз филтар чија висина клизи
  var sum = null;
  function vetar(f0, f1, traj, jac) {
    if (!ukljucen || !tok || tok.state !== 'running') return;
    var t = tok.currentTime, i;
    if (!sum || sum.sampleRate !== tok.sampleRate) { sum = tok.createBuffer(1, tok.sampleRate, tok.sampleRate); var d = sum.getChannelData(0); for (i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    var o = tok.createBufferSource(), f = tok.createBiquadFilter(), p = tok.createGain(); o.buffer = sum; o.loop = true; f.type = 'bandpass'; f.Q.value = 2.2;
    f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + traj);
    p.gain.setValueAtTime(0.0001, t); p.gain.exponentialRampToValueAtTime(jac, t + traj * .35); p.gain.exponentialRampToValueAtTime(0.0001, t + traj);
    o.connect(f); f.connect(p); p.connect(tok.destination); o.start(t); o.stop(t + traj + 0.05);
  }
  var TON = {
    vetarDan: function () { vetar(420, 980, 0.6, 0.12); },
    vetarNoc: function () { vetar(760, 260, 0.7, 0.14); },
    pahulja: function () { ton(660, 1180, 0.24, 'sine', 0.06); vetar(900, 1600, 0.4, 0.05); },
    led: function () { ton(1568, 0, 0.3, 'sine', 0.06); ton(2093, 0, 0.4, 'sine', 0.045, 0.06); },
    puko: function () { vetar(2400, 700, 0.16, 0.2); ton(240, 90, 0.14, 'square', 0.04); },
    puc: function () { vetar(3200, 1800, 0.05, 0.16); },
    skripa: function () { vetar(1500, 1100, 0.12, 0.07); },
    zubor: function () { vetar(520, 760, 0.9, 0.035); },
    skripaTocka: function () { ton(210, 260, 0.22, 'sawtooth', 0.012); ton(180, 150, 0.2, 'sawtooth', 0.01, 0.24); },
    mraz: function () { ton(1900, 900, 0.09, 'triangle', 0.035); vetar(2800, 1400, 0.12, 0.09); },
    navikle: function () { ton(784, 0, 0.16, 'sine', 0.05); ton(1175, 0, 0.3, 'sine', 0.05, 0.1); },
    zaslepi: function () { ton(988, 392, 0.24, 'triangle', 0.06); },
    okret: function () { ton(392, 587, 0.5, 'sine', 0.035); vetar(500, 1100, 0.5, 0.04); },
    upali: function () { ton(1047, 0, 0.1, 'sine', 0.08); ton(1568, 0, 0.24, 'sine', 0.06, 0.06); },
    crta: function () { [659, 784, 988, 1319].forEach(function (f, i) { ton(f, 0, 0.16, 'sine', 0.05, 0.12 + i * 0.06); }); },
    kapak: function () { ton(190, 120, 0.09, 'square', 0.05); vetar(1200, 700, 0.14, 0.12); ton(150, 95, 0.1, 'square', 0.05, 0.16); },
    duga: function () { [523, 587, 659, 784, 880, 988, 1047].forEach(function (f, i) { ton(f, 0, 0.26, 'triangle', 0.06, 0.4 + i * 0.09); }); },
    glava: function () { ton(523, 0, 0.12, 'triangle', 0.09); ton(784, 0, 0.2, 'triangle', 0.09, 0.1); },
    skok: function () { ton(430, 720, 0.12, 'triangle', 0.07); },
    bacaj: function () { ton(330, 1320, 0.32, 'triangle', 0.08); vetar(700, 2200, 0.3, 0.06); },
    odskok: function () { ton(196, 520, 0.2, 'sine', 0.09); ton(392, 784, 0.16, 'triangle', 0.04, 0.03); },
    kljun: function () { ton(1760, 1320, 0.09, 'square', 0.035); ton(1760, 1320, 0.09, 'square', 0.035, 0.13); },
    lozaSkrece: function () { ton(523, 659, 0.1, 'sine', 0.05); },
    lozaNova: function () { ton(659, 392, 0.2, 'sine', 0.05); },
    nalPune: function () { ton(988, 0, 0.1, 'sine', 0.04); ton(1319, 0, 0.16, 'sine', 0.04, 0.07); },
    nalGasne: function () { ton(660, 330, 0.3, 'sine', 0.06); },
    ploca: function () { ton(262, 0, 0.08, 'square', 0.04); ton(523, 784, 0.22, 'triangle', 0.06, 0.05); },
    plocaPusti: function () { ton(523, 262, 0.16, 'triangle', 0.04); },
    neMoze: function () { ton(196, 147, 0.16, 'square', 0.045); },
    zvezda: function () { ton(880, 0, 0.09, 'sine', 0.09); ton(1320, 0, 0.18, 'sine', 0.09, 0.07); },
    lampa: function () { ton(392, 0, 0.1, 'triangle', 0.08); ton(587, 0, 0.2, 'triangle', 0.08, 0.09); },
    dan: function () { ton(523, 784, 0.14, 'triangle', 0.07); },
    noc: function () { ton(523, 330, 0.17, 'sine', 0.09); },
    udar: function () { ton(300, 120, 0.22, 'sawtooth', 0.07); },
    pad: function () { ton(500, 140, 0.3, 'sine', 0.09); ton(180, 90, 0.2, 'triangle', 0.06, 0.12); },
    ekran: function () { ton(700, 220, 0.18, 'square', 0.04); },
    klica: function () { ton(330, 660, 0.16, 'triangle', 0.07); ton(990, 0, 0.14, 'sine', 0.06, 0.13); },
    jez: function () { ton(660, 0, 0.1, 'sine', 0.08); ton(880, 0, 0.1, 'sine', 0.08, 0.1); ton(990, 0, 0.2, 'sine', 0.08, 0.2); },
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

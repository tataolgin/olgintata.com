// „Плавка рони”: звук. Тонови се праве у прегледачу, без фајлова.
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
  var TAKT = { 2: 784, 3: 523, 4: 330 };
  var TON = {
    zvezda: function () { ton(880, 0, 0.09, 'sine', 0.09); ton(1320, 0, 0.18, 'sine', 0.09, 0.07); },
    dole: function () { ton(587, 0, 0.12, 'sine', 0.08); ton(440, 0, 0.2, 'sine', 0.08, 0.1); },
    gore: function () { ton(440, 0, 0.1, 'sine', 0.07); ton(587, 0, 0.18, 'sine', 0.07, 0.09); },
    iskra: function () { ton(784, 0, 0.08, 'triangle', 0.07); ton(1175, 0, 0.16, 'triangle', 0.07, 0.07); },
    iskraMalo: function () { ton(990, 0, 0.05, 'square', 0.03); ton(990, 0, 0.05, 'square', 0.03, 0.16); },
    iskraKraj: function () { ton(520, 180, 0.32, 'sine', 0.08); },
    budi: function () { [659, 784, 988, 1319].forEach(function (f, i) { ton(f, 0, 0.12, 'triangle', 0.08, i * 0.07); }); },
    plasi: function () { ton(900, 420, 0.12, 'square', 0.035); },
    treba: function () { ton(330, 0, 0.1, 'sine', 0.07); ton(277, 0, 0.16, 'sine', 0.07, 0.11); },
    dom: function () { ton(659, 0, 0.1, 'sine', 0.08); ton(880, 0, 0.2, 'sine', 0.08, 0.1); },
    svi: function () { [523, 659, 784, 1047, 1319].forEach(function (f, i) { ton(f, 0, i === 4 ? 0.36 : 0.12, 'triangle', 0.09, i * 0.11); }); },
    skoljka: function () { ton(300, 600, 0.12, 'triangle', 0.07); ton(1047, 0, 0.2, 'sine', 0.07, 0.12); },
    boc: function () { ton(320, 110, 0.22, 'sawtooth', 0.07); },
    mehur: function () { ton(500, 900, 0.07, 'sine', 0.03); },
    cilj: function () { [523, 659, 784, 1047].forEach(function (f, i) { ton(f, 0, i === 3 ? 0.4 : 0.14, 'triangle', 0.09, i * 0.13); }); },
    srca: function () { [392, 330, 262].forEach(function (f, i) { ton(f, 0, 0.22, 'triangle', 0.08, i * 0.18); }); },
    pesma: function () { ton(147, 196, 0.9, 'sine', 0.09); ton(196, 131, 1.1, 'sine', 0.07, 0.7); }, // Китова песма: дубок глас који клизи
    // други зарон
    ribica: function (n) { var f = [523, 587, 659, 784, 880][(n || 0) % 5]; ton(f, 0, 0.16, 'triangle', 0.08); ton(f * 2, 0, 0.3, 'sine', 0.05, 0.05); }, // свака рибица јата има свој тон
    jato: function () { [523, 587, 659, 784, 880, 1047].forEach(function (f, i) { ton(f, 0, i === 5 ? 0.4 : 0.13, 'triangle', 0.08, i * 0.08); }); },
    mehurici: function () { [420, 520, 480, 640, 760].forEach(function (f, i) { ton(f, f * 1.7, 0.07, 'sine', 0.05, i * 0.06); }); },
    skok: function () { ton(330, 880, 0.24, 'sine', 0.08); },
    pljusak: function () { ton(420, 120, 0.2, 'triangle', 0.09); [900, 1250, 1050].forEach(function (f, i) { ton(f, f * .6, 0.06, 'sine', 0.035, 0.05 + i * 0.05); }); },
    krc: function () { [240, 310, 200].forEach(function (f, i) { ton(f, f * .5, 0.045, 'square', 0.026, i * 0.05); }); }, // грбавац гризе корал
    klap: function () { ton(240, 90, 0.07, 'square', 0.06); ton(180, 70, 0.09, 'triangle', 0.08, 0.03); }, // остриге се затворе
    talas: function () { ton(180, 320, 0.5, 'sine', 0.05); ton(300, 160, 0.7, 'sine', 0.045, 0.3); },
    klik: function () { ton(660, 0, 0.06, 'triangle', 0.06); },
    // трећа тура
    blesak: function () { ton(1480, 1180, 0.05, 'sine', 0.035); },
    takt: function (b) { ton(TAKT[b] || 440, 0, 0.13, 'triangle', 0.05); }, // свако јато има свој тон: жуто висок, зелено средњи, љубичасто дубок
    odgovor: function (b) { var f = TAKT[b] || 440; ton(f, 0, 0.18, 'triangle', 0.08); ton(f * 1.5, 0, 0.22, 'sine', 0.06, 0.02); },
    mesec: function () { ton(440, 0, 0.3, 'sine', 0.05); ton(659, 0, 0.5, 'sine', 0.05, 0.16); },
    oblak: function () { ton(440, 0, 0.2, 'sine', 0.05); ton(311, 0, 0.5, 'sine', 0.05, 0.16); },
    cmok: function () { ton(300, 900, 0.07, 'triangle', 0.08); ton(760, 0, 0.09, 'sine', 0.06, 0.08); },
    udah: function () { ton(180, 420, 0.7, 'sine', 0.06); ton(260, 620, 0.6, 'sine', 0.04, 0.12); },
    mlaz: function () { ton(130, 90, 0.5, 'sawtooth', 0.045); ton(700, 1500, 0.5, 'sine', 0.05, 0.05); ton(900, 500, 0.6, 'sine', 0.035, 0.4); }
  };
  root.Zvuk = {
    t: function (ime, n) { try { if (TON[ime]) TON[ime](n); } catch (e) { } },
    ukljuci: function (v) { ukljucen = !!v; if (ukljucen) probudi(); },
    ukljucen: function () { return ukljucen; }
  };
})(typeof window !== 'undefined' ? window : this);

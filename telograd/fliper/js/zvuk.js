// Звук флипера: све се прави у прегледачу (без фајлова). Калемови, гума, метал, котрљање лопте,
// откуцаји Бубња и кратке мелодије за награде.
//
// Прегледач уме да прекине звук кад се рачунар закључа или страна оде у позадину, па звук после
// „ради” а не чује се. Зато се после губитка фокуса, скривања стране, дуже паузе без додира
// или кад сат звука стоји, на први додир или тастер прави НОВ ток звука, а стари се затвара.

const AC = typeof window !== 'undefined' ? (window.AudioContext || window.webkitAudioContext) : null;

export class Zvuk {
  constructor() {
    this.ukljucen = true; this.ctx = null; this.sumnjiv = true;
    this.poslednjiUnos = 0; this.sat = { t: 0, kad: 0 };
    this.otk = { bpm: 0, sledeci: 0, ton: 1 };
    this.kot = null; this.brojNovih = 0; this.nastao = 0;
    if (typeof window !== 'undefined') {
      window.addEventListener('blur', () => { this.sumnjiv = true; });
      document.addEventListener('visibilitychange', () => { this.sumnjiv = true; if (document.hidden) this._tisina(); });
    }
  }

  postavi(da) { this.ukljucen = !!da; if (this.glavni) this.glavni.gain.value = da ? 0.8 : 0; }

  // позвати на сваки додир, клик и тастер
  probudi() {
    if (!AC) return;
    const sad = performance.now();
    const stoji = this.ctx && this.sat.kad && sad - this.sat.kad > 400 && this.ctx.currentTime === this.sat.t;
    // ток који је тек направљен добија секунду да крене (иначе би брзи тастери правили ток за током)
    const neRadi = this.ctx && this.ctx.state !== 'running' && sad - this.nastao > 1000;
    if (!this.ctx || this.sumnjiv || neRadi || stoji || sad - this.poslednjiUnos > 30000) this._novi();
    else if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
    this.poslednjiUnos = sad;
    if (this.ctx) this.sat = { t: this.ctx.currentTime, kad: sad };
  }

  _novi() {
    try { if (this.ctx) this.ctx.close(); } catch (e) { /* стари ток је већ затворен */ }
    this.ctx = null; this.kot = null;
    try {
      const c = this.ctx = new AC();
      this.brojNovih++; this.nastao = performance.now();
      const komp = c.createDynamicsCompressor();
      komp.threshold.value = -14; komp.knee.value = 18; komp.ratio.value = 5; komp.attack.value = 0.003; komp.release.value = 0.18;
      this.glavni = c.createGain(); this.glavni.gain.value = this.ukljucen ? 0.8 : 0;
      this.glavni.connect(komp); komp.connect(c.destination);
      // шум за котрљање и ударце
      const n = c.sampleRate * 2, b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0);
      let s = 1234567;
      for (let i = 0; i < n; i++) { s = (s * 1664525 + 1013904223) >>> 0; d[i] = s / 2147483648 - 1; }
      this.sumB = b;
      // котрљање: шум кроз филтер, јачину и боју даје брзина лопте
      const iz = c.createBufferSource(); iz.buffer = b; iz.loop = true;
      const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 300; f.Q.value = 0.9;
      const f2 = c.createBiquadFilter(); f2.type = 'bandpass'; f2.frequency.value = 1500; f2.Q.value = 2.5;
      const g = c.createGain(); g.gain.value = 0;
      const g2 = c.createGain(); g2.gain.value = 0;
      const pan = c.createStereoPanner ? c.createStereoPanner() : null;
      iz.connect(f); f.connect(g); iz.connect(f2); f2.connect(g2);
      if (pan) { g.connect(pan); g2.connect(pan); pan.connect(this.glavni); } else { g.connect(this.glavni); g2.connect(this.glavni); }
      iz.start();
      this.kot = { f, g, f2, g2, pan };
      this.sumnjiv = false;
      this.otk.sledeci = 0;
      if (c.state === 'suspended') c.resume().catch(() => {});
    } catch (e) { this.ctx = null; }
  }

  _tisina() { if (this.kot && this.ctx) { this.kot.g.gain.value = 0; this.kot.g2.gain.value = 0; } }

  get radi() { return !!(this.ctx && this.ukljucen && this.ctx.state === 'running' && !this.sumnjiv); }

  // ---------- градивни звуци ----------
  ton(o) {
    if (!this.radi) return;
    const c = this.ctx, t0 = c.currentTime + (o.kasni || 0), tr = o.t ?? 0.1;
    const osc = c.createOscillator(); osc.type = o.vrsta || 'sine';
    osc.frequency.setValueAtTime(o.f0, t0);
    if (o.f1 && o.f1 !== o.f0) osc.frequency.exponentialRampToValueAtTime(Math.max(10, o.f1), t0 + tr);
    const g = c.createGain(), j = o.jacina ?? 0.3, nap = o.napad ?? 0.002;
    g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(Math.max(0.0002, j), t0 + nap);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + tr);
    osc.connect(g); this._izlaz(g, o.pan);
    osc.start(t0); osc.stop(t0 + tr + 0.03);
  }

  sum(o) {
    if (!this.radi) return;
    const c = this.ctx, t0 = c.currentTime + (o.kasni || 0), tr = o.t ?? 0.05;
    const iz = c.createBufferSource(); iz.buffer = this.sumB;
    const f = c.createBiquadFilter(); f.type = o.filter || 'bandpass'; f.frequency.setValueAtTime(o.f ?? 1500, t0); f.Q.value = o.q ?? 1;
    if (o.f1) f.frequency.exponentialRampToValueAtTime(o.f1, t0 + tr);
    const g = c.createGain(), j = o.jacina ?? 0.3;
    g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(Math.max(0.0002, j), t0 + (o.napad ?? 0.001));
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + tr);
    iz.connect(f); f.connect(g); this._izlaz(g, o.pan);
    iz.start(t0, Math.random() * 1.5); iz.stop(t0 + tr + 0.03);
  }

  _izlaz(cvor, pan) {
    if (pan && this.ctx.createStereoPanner) { const p = this.ctx.createStereoPanner(); p.pan.value = Math.max(-1, Math.min(1, pan)); cvor.connect(p); p.connect(this.glavni); }
    else cvor.connect(this.glavni);
  }

  niz(note, o = {}) {
    // кратка мелодија: note су [полутон од A4, трајање у тактовима]
    const korak = o.korak ?? 0.09; let t = o.kasni || 0;
    for (const [n, d = 1] of note) {
      if (n != null) {
        const f = 440 * Math.pow(2, n / 12);
        this.ton({ vrsta: o.vrsta || 'triangle', f0: f, t: korak * d * (o.duzina ?? 1.8), jacina: o.jacina ?? 0.16, kasni: t, pan: o.pan });
        if (o.sjaj) this.ton({ vrsta: 'sine', f0: f * 2, t: korak * d * 1.2, jacina: (o.jacina ?? 0.16) * 0.35, kasni: t, pan: o.pan });
      }
      t += korak * d;
    }
  }

  // ---------- делови стола ----------
  palica(gore, pan = 0) {
    if (gore) { this.sum({ f: 2600, q: 0.8, t: 0.018, jacina: 0.32, pan }); this.ton({ f0: 150, f1: 62, t: 0.06, jacina: 0.5, pan }); }
    else { this.ton({ f0: 110, f1: 55, t: 0.045, jacina: 0.16, pan, kasni: 0.02 }); this.sum({ f: 900, q: 0.8, t: 0.02, jacina: 0.06, pan, kasni: 0.02 }); }
  }
  palicaKraj(pan = 0) { this.sum({ f: 1700, q: 1.2, t: 0.014, jacina: 0.16, pan }); }
  odbojnik(pan = 0) {
    this.ton({ f0: 120, f1: 50, t: 0.09, jacina: 0.55, pan });
    this.sum({ f: 3200, q: 0.7, t: 0.02, jacina: 0.25, pan });
    this.ton({ vrsta: 'sine', f0: 1480, t: 0.32, jacina: 0.10, pan }); this.ton({ vrsta: 'sine', f0: 2217, t: 0.22, jacina: 0.05, pan });
  }
  pracka(pan = 0) { this.sum({ f: 1900, q: 1.1, t: 0.035, jacina: 0.4, pan }); this.ton({ f0: 170, f1: 75, t: 0.06, jacina: 0.42, pan }); }
  meta(pan = 0) { this.ton({ vrsta: 'square', f0: 320, f1: 170, t: 0.035, jacina: 0.12, pan }); this.sum({ f: 2400, q: 1.5, t: 0.02, jacina: 0.2, pan }); this.ton({ f0: 880, t: 0.12, jacina: 0.07, pan }); }
  udar(mat, jacina, pan = 0) {
    const j = Math.min(1, jacina / 2600);
    if (j < 0.03) return;
    if (mat === 'guma' || mat === 'stubic' || mat === 'palica') { this.ton({ f0: 210, f1: 120, t: 0.035, jacina: 0.1 + 0.3 * j, pan }); this.sum({ f: 700, q: 0.7, t: 0.02, jacina: 0.05 + 0.1 * j, pan }); }
    else if (mat === 'lopta') { this.ton({ vrsta: 'triangle', f0: 3100, t: 0.03, jacina: 0.08 + 0.25 * j, pan }); this.sum({ f: 5200, q: 2, t: 0.012, jacina: 0.1 + 0.2 * j, pan }); }
    else if (mat === 'metal' || mat === 'zica') { this.ton({ vrsta: 'triangle', f0: 2300 + 900 * j, t: 0.045, jacina: 0.04 + 0.12 * j, pan }); this.sum({ f: 3400, q: 2.5, t: 0.016, jacina: 0.05 + 0.16 * j, pan }); }
    else { this.sum({ filter: 'lowpass', f: 1000, t: 0.028, jacina: 0.08 + 0.3 * j, pan }); this.ton({ f0: 140, f1: 90, t: 0.03, jacina: 0.05 + 0.15 * j, pan }); }
  }
  prekidac(pan = 0) { this.ton({ vrsta: 'sine', f0: 900, f1: 1350, t: 0.07, jacina: 0.07, pan }); }
  vrteska(pan = 0) { this.sum({ f: 2100, q: 3, t: 0.012, jacina: 0.12, pan }); this.ton({ vrsta: 'triangle', f0: 1250, t: 0.025, jacina: 0.035, pan }); }
  rupa() { this.ton({ f0: 95, f1: 42, t: 0.3, jacina: 0.6 }); this.sum({ filter: 'lowpass', f: 500, t: 0.12, jacina: 0.25 }); }
  izbaci() { this.ton({ f0: 180, f1: 70, t: 0.08, jacina: 0.5 }); this.sum({ f: 2500, q: 0.8, t: 0.02, jacina: 0.25 }); }
  klip(snaga) { this.ton({ vrsta: 'sawtooth', f0: 240 + 120 * snaga, f1: 80, t: 0.13, jacina: 0.16 }); this.ton({ f0: 130, f1: 55, t: 0.08, jacina: 0.45 }); this.sum({ f: 1800, q: 0.8, t: 0.03, jacina: 0.2 }); }
  vracac(pan = 0) { this.ton({ f0: 200, f1: 60, t: 0.1, jacina: 0.55, pan }); this.sum({ f: 2800, q: 0.8, t: 0.025, jacina: 0.3, pan }); }
  pad(jacina, pan = 0) { const j = Math.min(1, jacina / 900); this.ton({ f0: 230, f1: 95, t: 0.07, jacina: 0.15 + 0.3 * j, pan }); this.sum({ f: 1500, q: 1, t: 0.02, jacina: 0.1 + 0.2 * j, pan }); }
  odvod() { this.ton({ vrsta: 'sawtooth', f0: 330, f1: 70, t: 0.55, jacina: 0.14 }); this.ton({ f0: 165, f1: 40, t: 0.6, jacina: 0.3 }); }
  gurkanje() { this.ton({ f0: 70, f1: 40, t: 0.12, jacina: 0.5 }); this.sum({ filter: 'lowpass', f: 300, t: 0.09, jacina: 0.3 }); }
  tilt() { this.ton({ vrsta: 'sawtooth', f0: 110, f1: 55, t: 0.9, jacina: 0.3 }); this.ton({ vrsta: 'square', f0: 58, t: 0.9, jacina: 0.18 }); }

  // ---------- мелодије ----------
  zvono() { for (const [f, k] of [[1568, 0], [2093, 0.09], [2637, 0.18]]) { this.ton({ f0: f, t: 0.7, jacina: 0.13, kasni: k }); this.ton({ f0: f * 2.76, t: 0.3, jacina: 0.03, kasni: k }); } }
  udah() { this.sum({ f: 500, f1: 3200, q: 1.4, t: 0.55, jacina: 0.28, napad: 0.2 }); this.niz([[3], [7], [10], [15, 2]], { korak: 0.08, kasni: 0.12, sjaj: true }); }
  isporuka(n = 0) { this.niz([[0 + n], [4 + n], [7 + n], [12 + n, 2]], { korak: 0.085, sjaj: true, jacina: 0.2 }); this.sum({ f: 6000, q: 2, t: 0.35, jacina: 0.05, kasni: 0.25 }); }
  kapija() { this.niz([[0], [4], [7], [12], [7], [12], [16, 3]], { korak: 0.1, sjaj: true, jacina: 0.22 }); }
  brava() { this.ton({ f0: 88, f1: 44, t: 0.28, jacina: 0.6 }); this.ton({ f0: 88, f1: 44, t: 0.28, jacina: 0.6, kasni: 0.22 }); this.niz([[-5], [0], [4, 2]], { kasni: 0.45, jacina: 0.18 }); }
  viseLopti() { for (let i = 0; i < 10; i++) this.ton({ f0: 90, f1: 50, t: 0.07, jacina: 0.3 + i * 0.03, kasni: i * 0.055 }); this.niz([[0], [0], [7], [7], [12], [16], [19, 3]], { korak: 0.09, kasni: 0.6, sjaj: true, jacina: 0.24, vrsta: 'sawtooth' }); }
  dzekpot() { this.niz([[12], [16], [19], [24], [19], [24], [28, 3]], { korak: 0.07, sjaj: true, jacina: 0.24 }); this.sum({ f: 7000, q: 1, t: 0.6, jacina: 0.07 }); }
  dodatna() { this.niz([[7], [12], [16], [12], [16], [19, 3]], { korak: 0.1, sjaj: true, jacina: 0.22 }); }
  vestina() { this.niz([[12], [19], [24], [31, 2]], { korak: 0.05, sjaj: true, jacina: 0.2 }); }
  nagrada() { this.niz([[5], [9], [12, 2]], { korak: 0.07, jacina: 0.16 }); }
  // сто „Млин”: камен кратко заструже; Грелиново звонце
  melji(pan = 0) { this.sum({ filter: 'lowpass', f: 650, t: 0.1, jacina: 0.14, pan }); }
  zvonce() { for (const [f, k] of [[2349, 0], [3136, 0.03], [2349, 0.16], [3136, 0.19]]) this.ton({ f0: f, t: 0.45, jacina: 0.12, kasni: k }); }
  kucaj(n = 0) { this.ton({ vrsta: 'square', f0: 660 + n * 40, t: 0.04, jacina: 0.06 }); }
  pocetak() { this.sum({ f: 300, f1: 2500, q: 1.2, t: 0.5, jacina: 0.2, napad: 0.3 }); this.niz([[-5], [0], [4], [7, 2]], { kasni: 0.25, korak: 0.1, sjaj: true }); }
  krajIgre() { this.niz([[7, 2], [4, 2], [0, 2], [-5, 4]], { korak: 0.16, jacina: 0.2 }); }
  putovanje() { this.sum({ f: 400, f1: 5000, q: 1.5, t: 1.4, jacina: 0.3, napad: 0.9 }); this.niz([[0], [2], [4], [7], [9], [12], [16], [19, 4]], { korak: 0.12, kasni: 0.3, sjaj: true, jacina: 0.2 }); }

  // ---------- оно што траје: котрљање и откуцаји ----------
  // brzina: mm/s најбрже лопте на табли, x: 0..1 преко стола, uCevi: лопта је у цеви
  kotrljanje(brzina, x, uCevi) {
    if (!this.kot || !this.ctx) return;
    const c = this.ctx, k = this.kot, t = c.currentTime;
    const v = this.radi ? Math.min(1, brzina / 2600) : 0;
    k.g.gain.setTargetAtTime(v > 0.01 ? 0.05 + 0.5 * v * v : 0, t, 0.05);
    k.f.frequency.setTargetAtTime(170 + 900 * v, t, 0.05);
    k.g2.gain.setTargetAtTime(uCevi && this.radi ? 0.12 + 0.2 * v : 0, t, 0.04);
    k.f2.frequency.setTargetAtTime(1100 + 1400 * v, t, 0.05);
    if (k.pan) k.pan.pan.setTargetAtTime((x - 0.5) * 1.2, t, 0.08);
  }

  // откуцаји Бубња; враћа true у слици у којој је ударио први откуцај („луб”)
  otkucaj(bpm, dt) {
    const o = this.otk;
    if (!bpm) { o.sledeci = 0; return false; }
    o.sledeci -= dt;
    if (o.sledeci > 0) return false;
    const period = 60 / bpm;
    o.sledeci += period; if (o.sledeci < 0) o.sledeci = period;
    this.ton({ f0: 64, f1: 36, t: 0.11, jacina: 0.42 });
    this.ton({ f0: 82, f1: 44, t: 0.09, jacina: 0.28, kasni: Math.min(0.3, period * 0.3) });
    return true;
  }
}

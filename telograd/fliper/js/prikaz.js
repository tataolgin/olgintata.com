// Приказ флипера: 3D сто, челична лопта са одсјајима, светла, сенке и камера.
// Заједнички за све столове: сто се гради из описа (распоред из stolovi/<сто>.js, изглед из <сто>-izgled.js).

import * as T from './three/three.fliper.min.js';
import { R, napraviKrivu } from './fizika.js';
import * as G from './grada.js';
import { obrisUmetka } from './oblik.js';
import { nacrtajPodlogu, kvadrat, slikaSjaja, slikaMrlje, slikaOgrebotina, slikaNatpisa, slikaKartice, slikaPlastike, slikaUpaljenogMesta } from './podloga.js';

const P = G.P;
const DNO = -38;            // доња ивица табле (испод кецеље)
const rad = (d) => d * Math.PI / 180;
const klamp = (v, a, b) => (v < a ? a : v > b ? b : v);

export const KVALITETI = {
  visok: { ime: 'Висок', dpr: 2, senke: 2048, odsjaj: 256, odsjajSvakih: 1, sjaj: true, msaa: 4, svetla: 3, podloga: 1973 },
  srednji: { ime: 'Средњи', dpr: 1.5, senke: 1024, odsjaj: 128, odsjajSvakih: 2, sjaj: true, msaa: 2, svetla: 2, podloga: 1973 },
  nizak: { ime: 'Низак', dpr: 1, senke: 0, odsjaj: 64, odsjajSvakih: 8, sjaj: false, msaa: 0, svetla: 1, podloga: 986 },
};

// ---------- материјал челичне лопте: огледало са Френеловим ефектом и ситним огреботинама ----------
const LOPTA_VS = `
varying vec3 vN; varying vec3 vP; varying vec2 vUv;
void main() {
  vUv = uv;
  vN = normalize(mat3(modelMatrix) * normal);
  vec4 w = modelMatrix * vec4(position, 1.0);
  vP = w.xyz;
  gl_Position = projectionMatrix * viewMatrix * w;
}`;
const LOPTA_FS = `
uniform samplerCube okolina; uniform sampler2D ogrebotine; uniform vec3 boja; uniform float jacina; uniform vec3 sjaj;
varying vec3 vN; varying vec3 vP; varying vec2 vUv;
void main() {
  vec3 N = normalize(vN);
  vec3 V = normalize(cameraPosition - vP);
  float ndv = clamp(dot(N, V), 0.0, 1.0);
  vec3 Rf = reflect(-V, N);
  float og = texture2D(ogrebotine, vUv * vec2(2.0, 1.0)).r;       // 0.5 = чисто
  float mat = clamp(abs(og - 0.5) * 2.4, 0.0, 1.0);
  vec3 ostro = textureCube(okolina, Rf).rgb;
  vec3 mutno = textureCube(okolina, Rf, 3.0).rgb;
  vec3 env = mix(ostro, mutno, 0.06 + mat * 0.5);
  float fres = pow(1.0 - ndv, 5.0);
  vec3 c = env * mix(boja, vec3(1.0), fres) * jacina;
  c *= 1.0 + (og - 0.5) * 0.10;
  c += sjaj * (0.35 + 0.65 * fres);                                // боја коју лопта „носи” (кисеоник)
  gl_FragColor = vec4(c, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

export class Prikaz {
  constructor(platno, sto, izgled, slike, op = {}) {
    this.platno = platno; this.sto = sto; this.izgled = izgled; this.slike = slike;
    this.kvalitet = KVALITETI[op.kvalitet] ? op.kvalitet : 'visok';
    this.K = KVALITETI[this.kvalitet];
    this.nacinKamere = op.kamera || 'ceo';
    this.umetci = {}; this.dinamika = []; this.vreme = 0; this.slika = 0;
    this.okvir = { gore: 0.08, dole: 0.02 };
    this.prati = { h: 0, v: 0 };
    this.trzaj = { x: 0, y: 0 };
    this.blicevi = {};

    // цртач (веза са графичком картицом) је један за целу игру: кад лопта пређе на други сто, нови приказ га преузима
    const r = this.crtac = op.crtac || new T.WebGLRenderer({ canvas: platno, antialias: true, alpha: false, powerPreference: 'high-performance', stencil: false });
    r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.0;
    r.shadowMap.enabled = this.K.senke > 0; r.shadowMap.type = T.PCFShadowMap; r.shadowMap.autoUpdate = false;
    this.najvecaSlika = r.capabilities.maxTextureSize;

    this.scena = new T.Scene();
    // позадина: мрачна соба са благим топлим сјајем иза стола (не потпуно црнило)
    {
      const n = 512, c = document.createElement('canvas'); c.width = c.height = n;
      const x = c.getContext('2d'), g = x.createRadialGradient(n / 2, n * 0.44, 20, n / 2, n / 2, n * 0.74);
      g.addColorStop(0, '#24131c'); g.addColorStop(0.45, '#140a11'); g.addColorStop(1, '#050306');
      x.fillStyle = g; x.fillRect(0, 0, n, n);
      // ситан шум, да се прелаз не види као пруге
      const sl = x.getImageData(0, 0, n, n), d = sl.data;
      let sm = 4321;
      for (let i = 0; i < d.length; i += 4) { sm = (sm * 1664525 + 1013904223) >>> 0; const q = ((sm >>> 24) % 5) - 2; d[i] += q; d[i + 1] += q; d[i + 2] += q; }
      x.putImageData(sl, 0, 0);
      this.pozadina = new T.CanvasTexture(c); this.pozadina.colorSpace = T.SRGBColorSpace;
    }
    this.scena.background = this.pozadina;
    this.kamera = new T.PerspectiveCamera(32, 1, 20, 9000);

    // околина за одсјаје (соба са светлим површинама)
    const pm = new T.PMREMGenerator(r);
    this.okolina = pm.fromScene(new T.RoomEnvironment(), 0.03).texture;
    pm.dispose();
    this.scena.environment = this.okolina;
    this.scena.environmentIntensity = 0.34;

    this.grupa = new T.Group();
    this.scena.add(this.grupa);
    this._materijali();
    this._podloga();
    this._zidovi();
    this._delovi();
    this._cevi();
    this._orman();
    this._umetci();
    this._svetla();
    this._lopte();
    if (izgled.ukrasi) {
      const u = izgled.ukrasi({ T, G, sto: this.grupa, slike, mat: this.mat, prikaz: this });
      if (u) this.ukras = u;
    }
    this._odsjaj();
    this._slaganje();
    this.postaviVelicinu(platno.clientWidth || 800, platno.clientHeight || 600);
  }

  // ---------- материјали ----------
  _materijali() {
    const S = T.MeshStandardMaterial, F = T.MeshPhysicalMaterial;
    this.mat = {
      metal: new S({ color: 0xcfd4da, metalness: 1, roughness: 0.24 }),
      hrom: new S({ color: 0xf2f4f6, metalness: 1, roughness: 0.07 }),
      zica: new S({ color: 0xdfe3e8, metalness: 1, roughness: 0.16 }),
      gumaCrna: new S({ color: 0x141414, metalness: 0, roughness: 0.82 }),
      gumaCrvena: new S({ color: 0xd8261c, metalness: 0, roughness: 0.6 }),
      bela: new F({ color: 0xf4efe6, metalness: 0, roughness: 0.32, clearcoat: 0.5, clearcoatRoughness: 0.2 }),
      stub: new F({ color: 0xffd36b, metalness: 0, roughness: 0.25, clearcoat: 0.6, transparent: true, opacity: 0.9 }),
      providno: new F({ color: 0xeaf6ff, metalness: 0, roughness: 0.06, transparent: true, opacity: 0.13, side: T.DoubleSide, depthWrite: false, envMapIntensity: 1.0, clearcoat: 1 }),
      drvo: new F({ color: 0x1a1412, metalness: 0, roughness: 0.42, clearcoat: 0.5, clearcoatRoughness: 0.25 }),
      drvoSvetlo: new S({ color: 0x4a2c1a, metalness: 0, roughness: 0.6 }),
      kecelja: new F({ color: (this.izgled.kecelja && this.izgled.kecelja.boja) || 0x7a1414, metalness: 0.35, roughness: 0.38, clearcoat: 0.8, clearcoatRoughness: 0.15 }),
      tamno: new S({ color: 0x0b0a0d, metalness: 0, roughness: 0.9 }),
    };
  }

  // ---------- табла ----------
  _podloga() {
    const s = this.sto;
    let sir = Math.min(this.K.podloga, Math.floor(this.najvecaSlika * s.sirina / s.duzina));
    const osnova = sir > 1200 ? (this.slike.podlogaVelika || this.slike.podlogaMala) : (this.slike.podlogaMala || this.slike.podlogaVelika);
    const platno = nacrtajPodlogu(s, this.izgled, Object.assign({}, this.slike, { podloga: osnova }), sir);
    const tex = this.slikaPodloge = new T.CanvasTexture(platno);
    tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = Math.min(8, this.crtac.capabilities.getMaxAnisotropy());
    const g = new T.PlaneGeometry(s.sirina, s.duzina - DNO);
    // табла иде и испод кецеље (до y = DNO); слика покрива само 0..дужина
    const uv = g.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setY(i, (uv.getY(i) * (s.duzina - DNO) + DNO) / s.duzina);
    g.rotateX(-Math.PI / 2);
    g.translate(s.sirina / 2, 0, -(s.duzina + DNO) / 2);
    const m = this.mat.tabla = new T.MeshPhysicalMaterial({ map: tex, roughness: 0.55, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.2, envMapIntensity: 0.55 });
    const tabla = new T.Mesh(g, m);
    tabla.receiveShadow = true;
    this.grupa.add(tabla);
  }

  // ---------- зидови из описа стола ----------
  _zidovi() {
    const s = this.sto, d = { metal: [], zica: [], gumaCrna: [], stub: [], bela: [], providno: [], drvo: [], hrom: [] };
    const lanci = {};
    const prackeStub = [];
    const g = s.geo || {};
    if (g.leva) for (const p of [g.leva.T, g.leva.BL, g.leva.BR]) { prackeStub.push(p, [2 * g.XC - p[0], p[1]]); }
    const jePracka = (c) => prackeStub.some((p) => Math.hypot(p[0] - c[0], p[1] - c[1]) < 0.5);

    const duz = (a, b, z) => {
      switch (z.vid) {
        case 'zica': { const k = z.id || 'z' + Object.keys(lanci).length; (lanci[k] = lanci[k] || []).push([a, b]); break; }
        case 'lim': d.metal.push(G.kutija(a, b, Math.max(0.9, z.deb || 0.9), 25, 0)); break;
        case 'kuciste': d.metal.push(G.kutija(a, b, 1.3, 30, 0)); break;
        case 'rampa': d.providno.push(G.kutija(a, b, 1.1, 30, 0)); break;
        case 'ostrvo': d.providno.push(G.kutija(a, b, 1.1, 24, 0)); break;
        case 'staza': d.bela.push(G.kutija(a, b, z.deb || 2.5, 20, 0), G.valjak(a, z.deb || 2.5, 20, 0, 12), G.valjak(b, z.deb || 2.5, 20, 0, 12)); break;
        case 'pregrada': d.drvo.push(G.kutija(a, b, z.deb || 3, 30, 0)); break;
        case 'bok': { const sm = a[0] < s.sirina / 2 ? -11 : 11; d.drvo.push(G.kutija([a[0] + sm, DNO - 14], [b[0] + sm, s.duzina + 14], 11, 54, 0)); break; }
        case 'luk': d.metal.push(G.kutija(a, b, 1.1, 27, 0)); break;
        default: break;   // гума и невидљиви зидови се не цртају овде
      }
    };
    for (const z of s.zidovi) {
      if (z.t === 'duz') duz(z.a, z.b, z);
      else if (z.t === 'luk') {
        const n = Math.max(6, Math.ceil(Math.abs(z.a1 - z.a0) / 3));
        for (let i = 0; i < n; i++) {
          const t0 = rad(z.a0 + (z.a1 - z.a0) * i / n), t1 = rad(z.a0 + (z.a1 - z.a0) * (i + 1) / n);
          duz([z.c[0] + z.r * Math.cos(t0), z.c[1] + z.r * Math.sin(t0)], [z.c[0] + z.r * Math.cos(t1), z.c[1] + z.r * Math.sin(t1)], z);
        }
      } else if (z.t === 'krug' && z.vid === 'stubic') {
        const rj = Math.max(2.4, z.r - 2.6);
        d.stub.push(G.valjak(z.c, rj, 25, 0, 14, rj * 0.82));
        d.hrom.push(G.valjak(z.c, rj * 0.55, 1.6, 25, 10));
        if (!jePracka(z.c)) d.gumaCrna.push(G.gumaOko([z.c], z.r - 2.0, 12.5, 2.0));
      }
    }
    // жичане вођице: сваки ланац дужи је једна вођица
    for (const k in lanci) {
      const l = lanci[k], tacke = [l[0][0]];
      for (const [, b] of l) tacke.push(b);
      d.zica.push(G.zicanaVodjica(tacke));
    }
    // гуме праћки (око три стубића) и њихове плочице
    if (g.leva) {
      for (const strana of [0, 1]) {
        const og = (p) => (strana ? [2 * g.XC - p[0], p[1]] : p);
        let st = [g.leva.T, g.leva.BL, g.leva.BR].map(og);
        if (strana) st = [st[0], st[2], st[1]];           // огледало мења смер обиласка
        d.gumaCrna.push(G.gumaOko(st, 6.5 - 2.0, 12.5, 2.0));
        const c = [(st[0][0] + st[1][0] + st[2][0]) / 3, (st[0][1] + st[1][1] + st[2][1]) / 3];
        const sire = st.map((p) => { const v = [p[0] - c[0], p[1] - c[1]], l = Math.hypot(v[0], v[1]); return [p[0] + v[0] / l * 7, p[1] + v[1] / l * 7]; });
        // пластика: провидна плочица са одштампаним мотивом стола, причвршћена на три стубића
        const nacrt = slikaPlastike(sire, this.izgled.plastika || null);
        const ptx = new T.CanvasTexture(nacrt.slika); ptx.colorSpace = T.SRGBColorSpace; ptx.anisotropy = 4;
        const pm = new T.MeshPhysicalMaterial({ map: ptx, roughness: 0.22, clearcoat: 0.8, clearcoatRoughness: 0.1, transparent: true, opacity: 0.95, emissive: 0xffffff, emissiveMap: ptx, emissiveIntensity: 0.1 });
        const lice = G.ploca(sire, 29.5);
        {
          const [bx0, by0, bx1, by1] = nacrt.okvir, pos = lice.attributes.position, uv = lice.attributes.uv;
          for (let i = 0; i < pos.count; i++) uv.setXY(i, (pos.getX(i) - bx0) / (bx1 - bx0), (-pos.getZ(i) - by0) / (by1 - by0));
        }
        const pl = new T.Mesh(lice, pm);
        const telo = new T.Mesh(G.izvuci(sire, 2.4, 27, 0.5), new T.MeshPhysicalMaterial({ color: 0xfff0d8, roughness: 0.1, transparent: true, opacity: 0.45, clearcoat: 1 }));
        telo.castShadow = true;
        const srafovi = new T.Mesh(G.spoji(st.map((q) => G.valjak(q, 3.1, 1.7, 29.5, 12))), this.mat.hrom);
        this.grupa.add(telo, pl, srafovi);
        const pr = (this.sto.pracke || [])[strana];
        if (pr) this.dinamika.push((sv) => { const q = sv.pracke[strana]; pm.emissiveIntensity = 0.1 + 1.1 * (q ? q.puls : 0); });
      }
    }
    // угаоне попуне иза горњег лука
    if (g.LUK_C) {
      const c = g.LUK_C, rr = g.LUK_R + 1.2, t = [[8, c[1]]];
      for (let a = 180; a >= 0; a -= 4) t.push([c[0] + rr * Math.cos(rad(a)), c[1] + rr * Math.sin(rad(a))]);
      t.push([506, c[1]], [506, s.duzina], [8, s.duzina]);
      d.drvo.push(G.izvuci(t, 30, 0, 0));
    }
    this._dodaj(d.metal, this.mat.metal, true);
    this._dodaj(d.zica, this.mat.zica, true);
    this._dodaj(d.hrom, this.mat.hrom, false);
    this._dodaj(d.gumaCrna, this.mat.gumaCrna, true);
    this._dodaj(d.stub, this.mat.stub, true);
    this._dodaj(d.bela, this.mat.bela, true);
    this._dodaj(d.drvo, this.mat.drvo, true, true);
    const pr = this._dodaj(d.providno, this.mat.providno, false);
    if (pr) pr.renderOrder = 3;
  }

  _dodaj(delovi, mat, senka = true, prima = false) {
    const g = G.spoji(delovi);
    if (!g) return null;
    const m = new T.Mesh(g, mat);
    m.castShadow = senka; m.receiveShadow = prima;
    this.grupa.add(m);
    return m;
  }

  // ---------- покретни и посебни делови ----------
  _delovi() {
    const s = this.sto, gr = this.grupa, mat = this.mat;

    // палице
    this.palice = s.palice.map((p) => {
      const g = new T.Group();
      const telo = new T.Mesh(G.izvuci(G.obrisPalice(p.duz, p.rb, p.rt, 14, -2.3), 17, 2.5, 1.6), mat.bela);
      const guma = new T.Mesh(G.izvuci(G.obrisPalice(p.duz, p.rb, p.rt, 14, 0), 8, 7, 1.2, [G.obrisPalice(p.duz, p.rb, p.rt, 14, -2.2).reverse()]), mat.gumaCrvena);
      const osa = new T.Mesh(G.spoji([G.valjak([0, 0], 6.2, 1.8, 19.4, 16), G.valjak([0, 0], 3.2, 1.2, 21, 6)]), mat.hrom);
      telo.castShadow = guma.castShadow = true;
      g.add(telo, guma, osa);
      g.position.copy(P(p.x, p.y, 0));
      gr.add(g);
      return g;
    });

    // одбојници (балончићи)
    const bal = this.izgled.balon || { boja: 0xff9ec4 };
    const sijB = bal.sij || [1, 0.75, 0.82];
    const natB = bal.natpis ? new T.CanvasTexture(slikaNatpisa(bal.natpis, { w: 128, h: 128, vel: bal.slova || 70, boja: '#ffffff', ivica: bal.ivica || 'rgba(120,30,70,0.55)' })) : null;
    if (natB) natB.colorSpace = T.SRGBColorSpace;
    this.odbojnici = (s.odbojnici || []).map((o) => {
      const g = new T.Group();
      const c = [0, 0];
      const osnova = new T.Mesh(G.spoji([G.valjak(c, o.r - 7, 23, 0, 24), G.valjak(c, o.r - 0.5, 2.4, 2.2, 32)]), mat.bela);
      const prsten = new T.Mesh(new T.TorusGeometry(o.r - 2.2, 1.7, 8, 40).rotateX(Math.PI / 2), mat.hrom);
      prsten.position.y = 22;
      const bb = Object.assign({}, bal, bal.po && bal.po[o.id]);      // сто може да обоји један одбојник другачије (izgled.balon.po[id])
      const kapaM = new T.MeshPhysicalMaterial({ color: bb.boja, roughness: bb.hrapavost ?? 0.06, metalness: 0, transparent: true, opacity: bb.providnost ?? 0.66, clearcoat: 1, clearcoatRoughness: 0.04, emissive: bb.boja, emissiveIntensity: 0.06, envMapIntensity: 1.2 });
      const kapa = new T.Mesh(new T.SphereGeometry(o.r - 1, 36, 18, 0, Math.PI * 2, 0, Math.PI / 2), kapaM);
      kapa.scale.y = 0.78; kapa.position.y = 24;
      const sijM = new T.MeshBasicMaterial({ color: 0x553038 });
      const sij = new T.Mesh(new T.SphereGeometry(8.5, 16, 10), sijM);
      sij.position.y = 30;
      osnova.castShadow = true; kapa.castShadow = true;
      g.add(osnova, prsten, sij, kapa);
      if (natB) {
        const nm = new T.Mesh(new T.CircleGeometry(12, 24).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ map: natB, transparent: true, depthWrite: false, opacity: 0.92 }));
        nm.position.y = 24 + (o.r - 1) * 0.78 + 0.4; nm.renderOrder = 5;
        g.add(nm);
      }
      g.position.copy(P(o.x, o.y, 0));
      gr.add(g);
      return { g, prsten, kapaM, sijM, sijB: bb.sij || sijB };
    });

    // мете
    this.mete = (s.mete || []).map((m) => {
      const cx = (m.a[0] + m.b[0]) / 2, cy = (m.a[1] + m.b[1]) / 2;
      const dx = m.b[0] - m.a[0], dy = m.b[1] - m.a[1], len = Math.hypot(dx, dy);
      const nx = -dy / len, ny = dx / len;
      const g = new T.Group();
      const bm = (this.izgled.mete && (this.izgled.mete[m.id] || this.izgled.mete.sve)) || { boja: 0xffb020, sjaj: 0xff9a00 };
      const lm = new T.MeshPhysicalMaterial({ color: bm.boja, roughness: 0.25, clearcoat: 0.6, emissive: bm.sjaj ?? bm.boja, emissiveIntensity: 0.08 });
      const lice = new T.Mesh(new T.BoxGeometry(len, 21, 3), lm);
      lice.position.set(0, 12.5, 1.6);
      const nosac = new T.Mesh(new T.BoxGeometry(5, 14, 7), mat.metal);
      nosac.position.set(0, 7, 6);
      lice.castShadow = true;
      g.add(lice, nosac);
      g.position.copy(P(cx, cy, 0));
      g.rotation.y = Math.atan2(dy, dx);      // локално +Z гледа на страну супротну од лица
      if (bm.dodatak) { const d = bm.dodatak(T); d.rotation.y += Math.PI; g.add(d); }      // шта стоји на мети (окренуто ка играчу)
      gr.add(g);
      return { g, lm, lice, nx, ny, cx, cy, dubina: bm.dubina || 24 };
    });

    // једносмерне клапне
    this.kapije = (s.kapije || []).map((k) => {
      const len = Math.hypot(k.b[0] - k.a[0], k.b[1] - k.a[1]);
      const g = new T.Group(), krilo = new T.Group();
      const zica = G.spoji([
        G.sipka([-len / 2 + 2, 0, 0], [len / 2 - 2, 0, 0], 1.1, 6),
        G.sipka([-len / 2 + 2, 0, 0], [-len / 2 + 2, 0, -21], 1.1, 6), G.sipka([len / 2 - 2, 0, 0], [len / 2 - 2, 0, -21], 1.1, 6),
        G.sipka([-len / 2 + 2, 0, -21], [len / 2 - 2, 0, -21], 1.1, 6),
      ]);
      krilo.add(new T.Mesh(zica, mat.zica));
      g.add(krilo);
      g.position.copy(P((k.a[0] + k.b[0]) / 2, (k.a[1] + k.b[1]) / 2, 27));
      g.rotation.y = Math.atan2(k.b[1] - k.a[1], k.b[0] - k.a[0]);
      gr.add(g);
      return { krilo };
    });

    // вртешке
    this.vrteske = (s.vrteske || []).map((v) => {
      const len = Math.hypot(v.b[0] - v.a[0], v.b[1] - v.a[1]);
      const g = new T.Group();
      const slika = new T.CanvasTexture(this._slikaZupcanika());
      slika.colorSpace = T.SRGBColorSpace;
      const pm = new T.MeshStandardMaterial({ map: slika, metalness: 0.55, roughness: 0.32 });
      const ploca = new T.Mesh(new T.BoxGeometry(len - 5, 19, 1.1), pm);
      const osa = new T.Mesh(G.spoji([
        G.sipka([-len / 2, 0, 0], [len / 2, 0, 0], 1, 6),
        G.sipka([-len / 2, 0, -21], [-len / 2, 0, 2], 1.3, 6), G.sipka([len / 2, 0, -21], [len / 2, 0, 2], 1.3, 6),
      ]), mat.zica);
      ploca.castShadow = true;
      g.add(ploca, osa);
      g.position.copy(P((v.a[0] + v.b[0]) / 2, (v.a[1] + v.b[1]) / 2, 21));
      g.rotation.y = Math.atan2(v.b[1] - v.a[1], v.b[0] - v.a[0]);
      gr.add(g);
      return { ploca };
    });

    // клип
    if (s.klip) {
      const k = s.klip, g = new T.Group();
      const sipka = new T.Mesh(new T.CylinderGeometry(3.2, 3.2, 90, 12).rotateX(Math.PI / 2), mat.hrom);
      sipka.position.z = 51;
      const vrh = new T.Mesh(new T.CylinderGeometry(7.5, 7.5, 9, 18).rotateX(Math.PI / 2), mat.gumaCrna);
      vrh.position.z = 4.5;
      const opruga = [];
      for (let i = 0; i < 9; i++) opruga.push(new T.TorusGeometry(5.6, 0.9, 6, 16).translate(0, 0, 14 + i * 6));
      const op = new T.Mesh(G.spoji(opruga), mat.zica);
      g.add(sipka, vrh, op);
      g.position.copy(P(k.x, k.y, R));
      gr.add(g);
      this.klip = { g, y0: k.y, op };
    }

    // рупе: метални руб
    for (const r of s.rupe || []) {
      const rub = new T.Mesh(new T.TorusGeometry(r.r + 1.6, 1.3, 8, 36).rotateX(Math.PI / 2), mat.hrom);
      rub.position.copy(P(r.x, r.y, 0.6));
      gr.add(rub);
    }
  }

  _slikaZupcanika() {
    const n = 256, c = document.createElement('canvas'); c.width = n; c.height = n / 2;
    const x = c.getContext('2d');
    x.fillStyle = '#d9c38a'; x.fillRect(0, 0, n, n / 2);
    x.translate(n / 2, n / 4); x.fillStyle = '#5a3a1c';
    x.beginPath();
    for (let i = 0; i < 24; i++) { const a = i * Math.PI / 12, rr = i % 2 ? 50 : 40; x.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
    x.closePath(); x.fill();
    x.fillStyle = '#d9c38a'; x.beginPath(); x.arc(0, 0, 16, 0, 7); x.fill();
    return c;
  }

  // ---------- цеви (шине) ----------
  _cevi() {
    const obruci = [];
    this.cevi = {};
    for (const c of this.izgled.cevi || []) {
      const kriva = napraviKrivu(c.tacke, 3, c.isecak || null);
      if (c.vrsta === 'zica') { this._dodaj([G.zicanaSina(kriva, c)], this.mat.hrom, true); continue; }   // жичана шина уместо стаклене цеви
      const od = c.otvorDo || 0;
      const geo = G.cevDuzKrive(kriva, {
        r: 16.6, seg: 18, korak: 2,
        otvor: (s) => { if (!od || s >= od) return Math.PI; const u = s / od, v = u * u * (3 - 2 * u); return rad(96) + (Math.PI - rad(96)) * v; },
      });
      const m = new T.MeshPhysicalMaterial({
        color: c.boja, metalness: 0, roughness: 0.08, transparent: true, opacity: c.providnost ?? 0.17, side: T.DoubleSide, depthWrite: false,
        clearcoat: 1, clearcoatRoughness: 0.05, envMapIntensity: 1.1, emissive: c.boja, emissiveIntensity: 0.03,
      });
      const mesh = new T.Mesh(geo, m);
      mesh.renderOrder = 4;
      this.grupa.add(mesh);
      this.cevi[c.ime] = { m, boja: new T.Color(c.boja) };
      for (let s = Math.max(od, 60); s < kriva.duzina - 10; s += 115) obruci.push(G.obrucNaKrivi(kriva, s, 17.6, 1.5));
      obruci.push(G.obrucNaKrivi(kriva, kriva.duzina - 2, 17.6, 1.8));
    }
    this._dodaj(obruci, this.mat.hrom, true);
  }

  // ---------- кецеља, орман, задња табла ----------
  _orman() {
    const s = this.sto, gr = this.grupa, mat = this.mat, L = s.duzina;
    // кецеља: блок и кров под који лопта одлази
    const blok = [[8, 108], [136, 108], [150, 48], [330, 48], [344, 108], [468, 108], [468, DNO], [8, DNO]];
    const krov = [[8, 122], [134, 122], [148, 62], [332, 62], [346, 122], [468, 122], [468, DNO], [8, DNO]];
    const kec = new T.Mesh(G.spoji([G.izvuci(blok, 28, 0, 0), G.izvuci(krov, 4, 28, 1)]), mat.kecelja);
    kec.castShadow = true; kec.receiveShadow = true;
    gr.add(kec);
    const naslov = this.izgled.kecelja && this.izgled.kecelja.naslov;
    if (naslov) {
      const tx = new T.CanvasTexture(slikaNatpisa(naslov, { w: 1024, h: 200, vel: 92, boja: '#ffdf9a', ivica: 'rgba(40,4,6,0.9)', ispod: this.izgled.kecelja.ispod, bojaIspod: 'rgba(255,236,200,0.85)' }));
      tx.colorSpace = T.SRGBColorSpace; tx.anisotropy = 4;
      const pl = new T.Mesh(new T.PlaneGeometry(196, 38).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ map: tx, transparent: true, depthWrite: false, color: 0xbbbbbb }));
      pl.position.copy(P(240, 8, 32.3)); pl.renderOrder = 2;
      gr.add(pl);
    }
    const kartice = (this.izgled.kecelja && this.izgled.kecelja.kartice) || [];
    kartice.slice(0, 2).forEach((k, i) => {
      const tx = new T.CanvasTexture(slikaKartice(k.naslov, k.redovi));
      tx.colorSpace = T.SRGBColorSpace; tx.anisotropy = 8;
      const pl = new T.Mesh(new T.PlaneGeometry(106, 83).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ map: tx, roughness: 0.5, metalness: 0 }));
      pl.position.copy(P(i ? 405 : 71, 34, 32.25)); pl.rotation.y = i ? -0.05 : 0.05;
      pl.receiveShadow = true;
      gr.add(pl);
    });
    // поклопац изнад механизма клипа
    const pok = new T.Mesh(G.izvuci([[474, 46], [506, 46], [506, DNO], [474, DNO]], 30, 0, 1), mat.kecelja);
    gr.add(pok);
    // предња хромирана пречка и спољни зидови ормана
    const precka = new T.Mesh(new T.CylinderGeometry(13, 13, 566, 24).rotateZ(Math.PI / 2), new T.MeshStandardMaterial({ color: 0x6e737a, metalness: 1, roughness: 0.36 }));
    precka.position.copy(P(257, DNO - 14, 40));
    gr.add(precka);
    const dno = new T.Mesh(G.spoji([
      G.izvuci([[-26, DNO - 6], [540, DNO - 6], [540, L + 14], [-26, L + 14]], 40, -42, 0),   // под ормана испод табле
      G.kutija([-26, DNO - 18], [540, DNO - 18], 9, 64, -12),                                 // предњи зид
    ]), mat.drvo);
    gr.add(dno);
    // задња табла са сликом
    const zt = this.izgled.zadnjaTabla || {};
    const visina = 210;
    const ploca = new T.Mesh(G.kutija([-14, L + 8], [528, L + 8], 7, visina + 30, 0), mat.drvo);
    gr.add(ploca);
    if (this.slike.zadnja) {
      const tx = new T.Texture(this.slike.zadnja); tx.colorSpace = T.SRGBColorSpace; tx.needsUpdate = true; tx.anisotropy = 4;
      const odnosS = this.slike.zadnja.width / this.slike.zadnja.height, odnosP = 514 / visina;
      tx.repeat.set(1, Math.min(1, odnosS / odnosP)); tx.offset.set(0, (1 - tx.repeat.y) * 0.42);
      this.zadnjaM = new T.MeshStandardMaterial({ map: tx, roughness: 0.5, metalness: 0, emissive: 0xffffff, emissiveMap: tx, emissiveIntensity: 0.3 });
      const sl = new T.Mesh(new T.PlaneGeometry(514, visina), this.zadnjaM);
      sl.position.copy(P(257, L + 0.6, visina / 2 + 6));
      gr.add(sl);
    }
    if (zt.naslov) {
      const tx = new T.CanvasTexture(slikaNatpisa(zt.naslov, { w: 1024, h: 200, vel: 104, boja: '#fff3d6', ivica: 'rgba(90,10,10,0.95)', ispod: zt.podnaslov, bojaIspod: '#ffd9a0' }));
      tx.colorSpace = T.SRGBColorSpace; tx.anisotropy = 4;
      const nm = new T.Mesh(new T.PlaneGeometry(330, 64), new T.MeshBasicMaterial({ map: tx, transparent: true, depthWrite: false }));
      nm.position.copy(P(257, L + 0.2, visina - 26)); nm.renderOrder = 2;
      this.naslovTable = nm;
      gr.add(nm);
    }
    // капије у задњој табли: где цеви одлазе у суседно место и стижу из њега
    this.portali = {};
    for (const c of this.izgled.cevi || []) {
      if (c.ime !== 'izlaz' && c.ime !== 'dolazak') continue;
      const kraj = c.ime === 'izlaz' ? c.tacke[c.tacke.length - 1] : c.tacke[0];
      const pm = new T.MeshBasicMaterial({ color: 0x3a2a08 });
      const prsten = new T.Mesh(new T.TorusGeometry(21, 3.2, 10, 36), pm);
      prsten.position.copy(P(kraj[0], L + 0.5, kraj[2]));
      const rupa = new T.Mesh(new T.CircleGeometry(20, 28), new T.MeshBasicMaterial({ color: 0x050306 }));
      rupa.position.copy(P(kraj[0], L + 0.9, kraj[2]));
      gr.add(prsten, rupa);
      this.portali[c.ime] = pm;
    }
  }

  // ---------- светлећи уметци ----------
  _umetci() {
    const sjaj = new T.CanvasTexture(slikaSjaja(128)); sjaj.colorSpace = T.SRGBColorSpace;
    const mrlja = new T.CanvasTexture(slikaMrlje(128, 'rgba(255,255,255,0.55)', 'rgba(255,255,255,0)', 0.1)); mrlja.colorSpace = T.SRGBColorSpace;
    for (const u of this.izgled.umeci || []) {
      const r = u.r ?? 10;
      const ob = obrisUmetka(u).map((p) => [u.x + (p[0] - u.x) * 0.95, u.y + (p[1] - u.y) * 0.95]);
      const g = G.ploca(ob, 0.25);
      // слика се мапира по положају око средишта уметка
      const poz = g.attributes.position, uv = g.attributes.uv, raspon = u.slika ? 2 * r : 2.7 * r;
      for (let i = 0; i < poz.count; i++) uv.setXY(i, 0.5 + (poz.getX(i) - u.x) / raspon, 0.5 + (-poz.getZ(i) - u.y) / raspon);
      let map = sjaj;
      if (u.slika && this.slike['mesto_' + u.slika]) { map = new T.CanvasTexture(slikaUpaljenogMesta(this.slike['mesto_' + u.slika], 256)); map.colorSpace = T.SRGBColorSpace; }
      const m = new T.MeshBasicMaterial({ map, color: 0x000000, transparent: true, blending: T.AdditiveBlending, depthWrite: false });
      const mesh = new T.Mesh(g, m);
      mesh.renderOrder = 1;
      this.grupa.add(mesh);
      // разливено светло око уметка
      const om = new T.MeshBasicMaterial({ map: mrlja, color: 0x000000, transparent: true, blending: T.AdditiveBlending, depthWrite: false });
      const oreol = new T.Mesh(new T.PlaneGeometry(r * 5.2, r * 5.2).rotateX(-Math.PI / 2), om);
      oreol.position.copy(P(u.x, u.y, 0.2)); oreol.renderOrder = 1;
      this.grupa.add(oreol);
      this.umetci[u.id] = { m, om, boja: new T.Color(u.boja), oreol: new T.Color(u.slika ? 0xff6a50 : u.boja), v: 0, slika: !!u.slika };
    }
  }

  // ---------- светла ----------
  _svetla() {
    const sc = this.scena, K = this.K;
    const glavno = this.glavno = new T.DirectionalLight(0xfff1df, 1.45);
    const kd = this.sto.duzina / 1067;             // дужи сто: светла и сенке се развуку по њему
    glavno.position.copy(P(120, 80 + 540 * (kd - 1), 1300));
    glavno.target.position.copy(P(257, 540 * kd, 0));
    sc.add(glavno, glavno.target);
    if (K.senke) {
      glavno.castShadow = true;
      glavno.shadow.mapSize.set(K.senke, K.senke);
      const c = glavno.shadow.camera;
      c.left = -360; c.right = 360; c.top = 660 * kd; c.bottom = -660 * kd; c.near = 300; c.far = 2400;
      glavno.shadow.bias = -0.0004; glavno.shadow.normalBias = 0.9; glavno.shadow.radius = 2.5;
    }
    // „сијалице” испод пластике: светле топло и појачају се на откуцај
    const E = 1e4;      // јачина која на 100 mm даје осветљење 1
    const mesta = K.svetla >= 3 ? [[70, 300, 150], [410, 300, 150], [240, 600, 190], [240, 920, 170]]
      : K.svetla === 2 ? [[240, 330, 190], [240, 860, 190]] : [[240, 560, 300]];
    this.sijalice = mesta.map((p) => { const l = new T.PointLight(0xffd2a0, 0, 0, 2); l.position.copy(P(p[0], p[1] * kd, p[2])); l.userData.E = (K.svetla === 1 ? 5 : K.svetla === 2 ? 2.2 : 1.5) * E; sc.add(l); return l; });
    // блицеви
    // (сто може да их премести и обоји: izgled.blicevi, прва два остају и на средњој слици)
    const svi = this.izgled.blicevi || { baloni: [240, 860, 70, 0xff7ab0], srce: [240, 720, 90, 0xff4030], levo: [96, 690, 90, 0x5ac8ff], desno: [384, 690, 90, 0xff5a40] };
    const bl = K.svetla >= 3 ? svi : K.svetla === 2 ? Object.fromEntries(Object.entries(svi).slice(0, 2)) : {};
    this.blicSvetla = {};
    for (const k in bl) { const [x, y, z, boja] = bl[k]; const l = new T.PointLight(boja, 0, 0, 2); l.position.copy(P(x, y, z)); sc.add(l); this.blicSvetla[k] = l; }
    // Светла собе: виде се само у одсјају на лопти (слој 1). Мрачна соба са неколико јаких светала
    // даје лопти оштре, сјајне одсјаје, као на правој челичној кугли.
    const bela = (k) => new T.MeshBasicMaterial({ color: new T.Color(k, k * 0.96, k * 0.9), side: T.DoubleSide });
    const ploca = (x, y, z, w, h, k, uspravna) => {
      const g = new T.PlaneGeometry(w, h);
      if (!uspravna) g.rotateX(Math.PI / 2);
      const pl = new T.Mesh(g, bela(k));
      pl.position.copy(P(x, y, z)); pl.layers.set(1);
      sc.add(pl);
    };
    ploca(-170, 560, 620, 46, 900, 5.5);          // две дуге цеви лево и десно изнад стола
    ploca(684, 560, 620, 46, 900, 5.5);
    ploca(257, -1100, 520, 620, 360, 2.2, true);  // „прозор” иза играча
    ploca(257, 1500, 700, 500, 90, 3.0, true);    // трака изнад задње табле
    for (const [x, y] of [[120, 260], [394, 260], [257, 640], [120, 980], [394, 980]]) {
      const b = new T.Mesh(new T.CircleGeometry(20, 20).rotateX(Math.PI / 2), bela(9));
      b.position.copy(P(x, y, 560)); b.layers.set(1);
      sc.add(b);
    }
    this.mrak = new T.Color(0x0c0b10);
  }

  // ---------- лопте ----------
  _lopte() {
    const og = new T.CanvasTexture(slikaOgrebotina(512));
    og.wrapS = og.wrapT = T.RepeatWrapping; og.anisotropy = 4;
    this.loptaM = new T.ShaderMaterial({
      uniforms: { okolina: { value: null }, ogrebotine: { value: og }, boja: { value: new T.Color(0.86, 0.88, 0.91) }, jacina: { value: 1.0 }, sjaj: { value: new T.Color(0, 0, 0) } },
      vertexShader: LOPTA_VS, fragmentShader: LOPTA_FS,
    });
    // друге лопте у одсјају: обичан челик (лопта не сме да црта одсјај у који се управо црта)
    this.loptaZamena = new T.MeshStandardMaterial({ color: 0xd8dce2, metalness: 1, roughness: 0.12 });
    const geo = new T.SphereGeometry(R, 56, 36);
    const senkaT = new T.CanvasTexture(slikaMrlje(128, 'rgba(0,0,0,0.78)', 'rgba(0,0,0,0)', 0.18));
    const sjajT = new T.CanvasTexture(slikaMrlje(64, 'rgba(255,255,255,0.9)', 'rgba(255,255,255,0)', 0.05));
    this.lopte = [];
    for (let i = 0; i < 4; i++) {
      const m = new T.Mesh(geo, this.loptaM);
      m.castShadow = true; m.visible = false;
      const senka = new T.Mesh(new T.PlaneGeometry(R * 3.1, R * 3.1).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ map: senkaT, transparent: true, depthWrite: false, opacity: 0.8 }));
      senka.renderOrder = 2; senka.visible = false;
      const aura = new T.Mesh(new T.PlaneGeometry(R * 7, R * 7).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ map: sjajT, color: (this.izgled.aura && this.izgled.aura.boja) || 0xff2a1a, transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: 0 }));
      aura.renderOrder = 3; aura.visible = false;
      this.grupa.add(m, senka, aura);
      this.lopte.push({ m, senka, aura });
    }
  }

  // ---------- одсјај околине у лопти ----------
  _odsjaj() {
    if (this.kockaRT) this.kockaRT.dispose();
    this.kockaRT = new T.WebGLCubeRenderTarget(this.K.odsjaj, { type: T.HalfFloatType, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter });
    this.kocka = new T.CubeCamera(5, 5000, this.kockaRT);
    this.kocka.layers.enable(1);
    this.scena.add(this.kocka);
    this.loptaM.uniforms.okolina.value = this.kockaRT.texture;
    this.odsjajStar = true;
  }

  // ---------- слагање слике (сјај светала) ----------
  _slaganje() {
    if (this.slagac) { this.slagac.dispose(); this.slagac = null; }
    if (!this.K.sjaj) return;
    const v = this.crtac.getDrawingBufferSize(new T.Vector2());
    const rt = new T.WebGLRenderTarget(Math.max(2, v.x), Math.max(2, v.y), { type: T.HalfFloatType, samples: this.K.msaa });
    this.slagac = new T.EffectComposer(this.crtac, rt);
    this.slagac.addPass(new T.RenderPass(this.scena, this.kamera));
    this.sjajProlaz = new T.UnrealBloomPass(new T.Vector2(v.x, v.y), 0.30, 0.5, 1.0);
    this.slagac.addPass(this.sjajProlaz);
    this.slagac.addPass(new T.OutputPass());
  }

  postaviKvalitet(ime) {
    if (!KVALITETI[ime] || ime === this.kvalitet) return;
    const stari = this.K;
    this.kvalitet = ime; this.K = KVALITETI[ime];
    const r = this.crtac;
    r.shadowMap.enabled = this.K.senke > 0;
    if (this.glavno) {
      this.glavno.castShadow = this.K.senke > 0;
      if (this.K.senke && this.glavno.shadow.mapSize.x !== this.K.senke) {
        this.glavno.shadow.mapSize.set(this.K.senke, this.K.senke);
        if (this.glavno.shadow.map) { this.glavno.shadow.map.dispose(); this.glavno.shadow.map = null; }
      }
    }
    if (stari.odsjaj !== this.K.odsjaj) { this.scena.remove(this.kocka); this._odsjaj(); }
    this.scena.traverse((o) => { if (o.material) o.material.needsUpdate = true; });
    this.postaviVelicinu(this.sirina, this.visina);
  }

  postaviVelicinu(w, h) {
    this.sirina = Math.max(2, w); this.visina = Math.max(2, h);
    const dpr = Math.min(this.K.dpr, window.devicePixelRatio || 1);
    this.crtac.setPixelRatio(dpr);
    this.crtac.setSize(this.sirina, this.visina, false);
    this._slaganje();
    this.kamera.aspect = this.sirina / this.visina;
    this.kamera.updateProjectionMatrix();
    this._uklopi();
  }

  postaviKameru(nacin) { this.nacinKamere = nacin; this._uklopi(); }
  postaviOkvir(gore, dole) { this.okvir = { gore, dole }; this._uklopi(); }

  // Камера „цео сто”: тражи најмању даљину са које цео сто стаје у дозвољени део екрана.
  // На положеном екрану поглед је нижи и шири (као кад играч стоји за столом), а кецеља се види само врхом.
  _uklopi() {
    const cam = this.kamera, asp = cam.aspect, s = this.sto;
    const uspravno = asp < 0.85, polozeno = asp >= 1.3;
    const nag = rad(this.uklop ? this.uklop.nag : uspravno ? 63 : polozeno ? 39 : 52);
    cam.fov = this.uklop ? this.uklop.fov : uspravno ? 30 : polozeno ? 46 : 36;
    cam.updateProjectionMatrix();
    const dno = polozeno ? [[-18, 34, 0], [532, 34, 0]] : [[-18, DNO - 28, 44], [532, DNO - 28, 44]];
    const tacke = dno.concat([[-18, s.duzina + 16, 0], [532, s.duzina + 16, 0], [-18, s.duzina + 16, 236], [532, s.duzina + 16, 236], [-18, 300, 56], [532, 300, 56], [-18, 700, 56], [532, 700, 56]]).map((p) => P(p[0], p[1], p[2]));
    const smer = new T.Vector3(0, Math.sin(nag), Math.cos(nag));
    const A = -1 + 2 * this.okvir.dole + (polozeno ? 0 : 0.02), B = 1 - 2 * this.okvir.gore - 0.02, mx = 0.985;
    const cilj = P(257, 500, 0), v = new T.Vector3();
    let d = 2000, mn = 0, mxv = 0;
    const meri = (dalj) => {
      cam.position.copy(cilj).addScaledVector(smer, dalj); cam.lookAt(cilj); cam.updateMatrixWorld(true);
      let ok = true; mn = 9; mxv = -9;
      for (const p of tacke) { v.copy(p).project(cam); if (Math.abs(v.x) > mx) ok = false; if (v.y < mn) mn = v.y; if (v.y > mxv) mxv = v.y; }
      return ok && (mxv - mn) <= (B - A);
    };
    for (let it = 0; it < 4; it++) {
      let lo = 300, hi = 12000;
      for (let k = 0; k < 26; k++) { const m = (lo + hi) / 2; if (meri(m)) hi = m; else lo = m; }
      d = hi; meri(d);
      // помери циљ дуж „горе” камере тако да сто буде у средини дозвољеног дела
      const pomak = ((mn + mxv) / 2 - (A + B) / 2) * d * Math.tan(rad(cam.fov / 2));
      const gore = new T.Vector3().setFromMatrixColumn(cam.matrixWorld, 1);
      cilj.addScaledVector(gore, pomak);
    }
    meri(d);
    this.ceo = { poz: cam.position.clone(), cilj: cilj.clone(), fov: cam.fov };
    if (this.naslovTable) this.naslovTable.visible = !uspravno;      // на усправном екрану преко задње табле стоје натписи игре

    // Камера „прати лопту”: кад је лопта доле, сто при дну испуњава ширину екрана; кад лопта оде горе,
    // камера се подигне да се виде и лопта и палице. Доња ивица слике остаје на истом месту стола.
    const u = klamp((asp - 0.85) / (1.3 - 0.85), 0, 1);
    const nagP = rad(58 - 18 * u), fovP = rad(30 + 2 * u), sirina = uspravno ? 1.14 : 1.0;
    const tf = Math.tan(fovP / 2);
    const c = (f) => 1 / Math.tan(nagP - Math.atan((2 * f - 1) * tf));       // даљина по тлу (у висинама камере) до реда на делу f висине екрана
    const yb0 = uspravno ? -30 : 60;
    const h0 = 287 * Math.sin(nagP + fovP / 2) / (sirina * asp * Math.sin(fovP / 2));
    const hVrh = Math.max(h0, (s.duzina + 18 - yb0) / (c(0.9) - c(0)));
    this.pratiF = { nag: nagP, fov: fovP * 180 / Math.PI, h0, hVrh, c0: c(0), raspon: c(0.8) - c(0), yb0 };
    if (!(this.prati.h >= h0 && this.prati.h <= hVrh)) { this.prati.h = klamp(this.prati.h || h0, h0, hVrh); this.prati.v = 0; }
  }

  _kamera(svet, dt) {
    const cam = this.kamera;
    // трзај (гуркање стола, јаки ударци)
    this.trzaj.x *= Math.exp(-dt * 14); this.trzaj.y *= Math.exp(-dt * 14);
    if (this.nacinKamere === 'prati' && svet && this.pratiF) {
      // највиша лопта одређује колико се камера подигне; гледа се и мало унапред кад лопта јури уз сто
      const F = this.pratiF;
      let by = 0, ymin = 1e9;
      const kz = this.sto.kamera && this.sto.kamera.zone ? this.sto.kamera : null;
      for (const l of svet.lopte) {
        if (l.stanje === 'van' || (l.stanje === 'rupa' && !kz)) continue;      // дугачак сто: камера остаје уз лопту и док је у рупи
        const y = l.y + (l.stanje === 'rupa' ? 0 : Math.max(0, l.vy || 0) * 0.16); if (y > by) by = y;
        const yz = kz && kz.y && l.stanje !== 'sina' ? kz.y(l.x, l.y) : l.y; if (yz < ymin) ymin = yz;
      }
      // Дугачак сто (sto.kamera.zone): доња ивица слике клизи уз сто за најнижом лоптом, па се горњи део
      // стола игра изблиза, са својим палицама при дну слике. Кад су лопте далеко једна од друге, камера се подигне.
      const zone = kz && kz.zone;
      let dnoCilj = F.yb0;
      if (zone && ymin < 1e8) {
        const dno = (i) => zone[i][1] ?? F.yb0;               // null: доња ивица као на обичном столу
        dnoCilj = dno(zone.length - 1);
        for (let i = 0; i < zone.length; i++) {
          if (ymin <= zone[i][0]) { dnoCilj = i ? dno(i - 1) + (dno(i) - dno(i - 1)) * (ymin - zone[i - 1][0]) / (zone[i][0] - zone[i - 1][0]) : dno(0); break; }
        }
      }
      const pr = this.prati, ddt = Math.min(dt, 0.05);
      if (pr.dno == null) pr.dno = F.yb0;
      const wd = 5.5;
      pr.vd = (pr.vd || 0) + (wd * wd * (dnoCilj - pr.dno) - 2 * wd * (pr.vd || 0)) * ddt;
      pr.dno += pr.vd * ddt;
      if (!zone) { pr.dno = F.yb0; pr.vd = 0; }
      const cilj = klamp((by + 60 - pr.dno) / F.raspon, F.h0, F.hVrh);
      const w = cilj > pr.h ? 7.5 : 3.4;
      pr.v = (pr.v || 0) + (w * w * (cilj - pr.h) - 2 * w * (pr.v || 0)) * ddt;
      pr.h = klamp(pr.h + pr.v * ddt, F.h0, F.hVrh * 1.02);
      const ey = pr.dno - pr.h * F.c0;
      cam.position.copy(P(257, ey, pr.h)); cam.fov = F.fov;
      cam.lookAt(P(257, ey + pr.h / Math.tan(F.nag), 0));
    } else if (this.nacinKamere === 'slobodna' && this.slobodna) {
      cam.position.copy(this.slobodna.oko); cam.fov = this.slobodna.fov; cam.lookAt(this.slobodna.cilj);
    } else if (this.ceo) {
      cam.position.copy(this.ceo.poz); cam.fov = this.ceo.fov;
      cam.lookAt(this.ceo.cilj);
    }
    cam.position.x += this.trzaj.x; cam.position.y += this.trzaj.y;
    cam.updateProjectionMatrix();
  }

  // камера постављена руком (физичке координате ока и циља): за увод, прелаз између столова и пробе
  postaviSlobodnu(oko, cilj, fov = 35) { this.slobodna = { oko: P(oko[0], oko[1], oko[2]), cilj: P(cilj[0], cilj[1], cilj[2]), fov }; this.nacinKamere = 'slobodna'; }
  trzni(x, y) { this.trzaj.x += x; this.trzaj.y += y; }
  blic(ime, jacina = 1) { this.blicevi[ime] = Math.max(this.blicevi[ime] || 0, jacina); }

  // ---------- једна слика ----------
  // svet: физика; st: { svetla: {id: 0..1}, puls: 0..1, blicSrca, kiseonik: id лопте или null, portal: {izlaz, dolazak} }
  crtaj(svet, st = {}, dt = 1 / 60) {
    this.vreme += dt; this.slika++;
    const t = this.vreme, puls = st.puls || 0;

    // палице
    if (svet) {
      svet.palice.forEach((p, i) => { this.palice[i].rotation.y = p.mir + p.smer * p.u; });
      svet.odbojnici.forEach((o, i) => {
        const b = this.odbojnici[i]; if (!b) return;
        b.prsten.position.y = 22 - 9 * Math.min(1, o.puls * 1.4);
        b.kapaM.emissiveIntensity = 0.05 + 0.10 * puls + 1.6 * o.puls;
        b.sijM.color.setRGB(b.sijB[0], b.sijB[1], b.sijB[2]).multiplyScalar(0.22 + 0.16 * puls + 3.2 * o.puls);
        if (o.puls > 0.5) this.blic('baloni', o.puls);
      });
      svet.mete.forEach((m, i) => {
        const q = this.mete[i]; if (!q) return;
        q.lice.position.z = 1.6 + 3.2 * m.puls;
        q.lm.emissiveIntensity = 0.08 + 2.0 * m.puls;
        if (m.spusta) { const c = m.dole ? -q.dubina : 0; q.g.position.y += (c - q.g.position.y) * Math.min(1, dt * (m.dole ? 16 : 9)); q.g.visible = q.g.position.y > 1 - q.dubina; }      // мета која пада потоне у таблу
      });
      svet.kapije.forEach((k, i) => { const q = this.kapije[i]; if (q) q.krilo.rotation.x = -0.95 * Math.min(1, k.mah); });
      svet.vrteske.forEach((v, i) => { const q = this.vrteske[i]; if (q) q.ploca.rotation.x = v.ugao; });
      if (this.klip && svet.klip) {
        const nat = svet.klip.nateg, udar = svet.klip.puls;
        this.klip.g.position.copy(P(svet.klip.x, this.klip.y0 - nat * 28 + udar * 9, R));
        this.klip.op.scale.z = 1 - nat * 0.42;
      }
      for (const f of this.dinamika) f(svet, st);
    }

    // уметци
    const sv = st.svetla || {};
    for (const id in this.umetci) {
      const u = this.umetci[id];
      const cilj = sv[id] || 0;
      u.v += (cilj - u.v) * Math.min(1, dt * 26);
      const j = u.v;
      if (u.slika) { u.m.color.setScalar(1.25 * j); u.om.color.copy(u.oreol).multiplyScalar(0.34 * j); }
      else { u.m.color.copy(u.boja).multiplyScalar(1.55 * j); u.om.color.copy(u.boja).multiplyScalar(0.30 * j); }
    }

    // сијалице и блицеви
    for (const l of this.sijalice) l.intensity = l.userData.E * (0.75 + 0.4 * puls) * (st.mrak ? 0.25 : 1);
    this.scena.environmentIntensity = (0.30 + 0.08 * puls) * (st.mrak ? 0.5 : 1);
    this.glavno.intensity = st.mrak ? 0.5 : 1.45;
    for (const k in this.blicSvetla) {
      const v = this.blicevi[k] || 0;
      this.blicSvetla[k].intensity = v * 9e4;
      this.blicevi[k] = v * Math.exp(-dt * 11);
      if (this.blicevi[k] < 0.01) this.blicevi[k] = 0;
    }
    if (this.zadnjaM) this.zadnjaM.emissiveIntensity = 0.26 + 0.14 * puls;
    for (const k in this.portali) {
      const v = (st.portal && st.portal[k]) || 0, tr = 0.6 + 0.4 * Math.sin(t * 7);
      this.portali[k].color.setRGB(0.23 + 2.6 * v * tr, 0.16 + 1.9 * v * tr, 0.03 + 0.5 * v * tr);
    }
    for (const k in this.cevi) {
      const c = this.cevi[k], v = (st.cevi && st.cevi[k]) || 0;
      c.m.emissiveIntensity = 0.03 + 0.5 * v * (0.7 + 0.3 * Math.sin(t * 9));
    }
    if (this.ukras) this.ukras.korak({ puls, blicSrca: st.blicSrca || 0, t, dt, st });

    // лопте
    let glavna = null;
    for (let i = 0; i < this.lopte.length; i++) {
      const q = this.lopte[i], l = svet && svet.lopte[i];
      const vidi = !!l && l.stanje !== 'rupa' && l.stanje !== 'van';
      q.m.visible = vidi; q.senka.visible = vidi; q.aura.visible = false;
      if (!vidi) continue;
      q.m.position.set(l.x, l.z, -l.y);
      q.m.quaternion.set(l.q[0], l.q[2], -l.q[1], l.q[3]);
      const vis = Math.max(0, l.z - R);
      q.senka.position.set(l.x + vis * 0.08, 0.32, -l.y + vis * 0.5);
      const sk = 1 + vis / 40;
      q.senka.scale.set(sk, 1, sk);
      q.senka.material.opacity = 0.82 / (1 + vis / 22);
      if (st.kiseonik != null && (st.kiseonik === true || st.kiseonik === l.id)) {
        q.aura.visible = true; q.aura.position.set(l.x, 0.45, -l.y);
        q.aura.material.opacity = (0.55 + 0.2 * Math.sin(t * 8)) / (1 + vis / 30);
      }
      if (!glavna || l.y < glavna.y) glavna = l;
    }
    const sl = st.kiseonik != null ? ((this.izgled.aura && this.izgled.aura.lopta) || [0.16, 0.012, 0.008]) : [0, 0, 0];
    this.loptaM.uniforms.sjaj.value.setRGB(sl[0], sl[1], sl[2]);

    this._kamera(svet, dt);

    // одсјај: шест погледа из средишта лопте (или са средине стола док лопте нема)
    const r = this.crtac;
    r.shadowMap.needsUpdate = this.K.senke > 0;
    if (this.odsjajStar || this.slika % this.K.odsjajSvakih === 0) {
      const sakrij = [];
      if (glavna) this.kocka.position.set(glavna.x, Math.max(R, glavna.z), -glavna.y); else this.kocka.position.copy(P(257, 420, 60));
      for (const q of this.lopte) if (q.m.visible) {
        const d = q.m.position.distanceTo(this.kocka.position);
        if (d < R * 1.5) { q.m.visible = false; sakrij.push(q.m); } else q.m.material = this.loptaZamena;
      }
      this.scena.background = this.mrak;
      this.kocka.update(r, this.scena);
      this.scena.background = this.pozadina;
      for (const m of sakrij) m.visible = true;
      for (const q of this.lopte) q.m.material = this.loptaM;
      this.odsjajStar = false;
    }

    if (this.slagac) this.slagac.render(dt); else r.render(this.scena, this.kamera);
  }

  // тачка стола (физика) на екрану, у тачкама стране: за натписе изнад стола
  naEkranu(x, y, z = 0) {
    const v = P(x, y, z).project(this.kamera);
    return [(v.x * 0.5 + 0.5) * this.sirina, (-v.y * 0.5 + 0.5) * this.visina];
  }

  // zadrziCrtac: цртач преузима приказ следећег стола (нови Prikaz са op.crtac)
  ugasi(zadrziCrtac = false) {
    const slike = new Set();
    const ugasiMat = (m) => {
      if (!m) return;
      for (const k in m) { const v = m[k]; if (v && v.isTexture) slike.add(v); }
      if (m.uniforms) for (const k in m.uniforms) { const v = m.uniforms[k].value; if (v && v.isTexture) slike.add(v); }
      m.dispose();
    };
    this.scena.traverse((o) => {
      if (o.geometry) o.geometry.dispose();
      if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach(ugasiMat);
      if (o.isLight && o.dispose) o.dispose();
    });
    ugasiMat(this.loptaZamena);
    for (const k in this.mat) ugasiMat(this.mat[k]);
    slike.delete(this.kockaRT.texture); slike.delete(this.okolina);
    for (const sl of slike) sl.dispose();
    if (this.slagac) { for (const pr of this.slagac.passes) if (pr.dispose) pr.dispose(); this.slagac.dispose(); this.slagac = null; }
    this.kockaRT.dispose(); this.pozadina.dispose(); this.okolina.dispose();
    this.scena.environment = null; this.scena.background = null;
    this.ugasen = true;
    if (zadrziCrtac) this.crtac.renderLists.dispose(); else this.crtac.dispose();
  }
}

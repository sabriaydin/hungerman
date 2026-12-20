// HungerMan web sitesi: oyunun kendi canlı modellerini tarayıcıda çizen küçük WebGL2 çizici.
// Modeller Editor/SiteModelleri.cs ile oyundan aktarılır (model/*.js). Parçalar oyundaki gibi eklem noktalarında döner.
'use strict';
const HM = (() => {
  // ---------- Modellerin yüklenmesi ----------
  const modeller = {}, bekleyen = {};
  window.HM_MODEL = (ad, d) => { modeller[ad] = d; };
  const yukle = ad => bekleyen[ad] ||= new Promise((tamam, hata) => {
    const b = document.createElement('script'); b.src = `model/${ad}.js`; b.onload = () => tamam(modeller[ad]); b.onerror = hata; document.head.append(b);
  });
  const ham = s => Uint8Array.from(atob(s), k => k.charCodeAt(0)).buffer;

  // ---------- Matris (sütun öncelikli) ----------
  const carp = (a, b) => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return o; };
  const uygula = (m, x, y, z) => [m[0] * x + m[4] * y + m[8] * z + m[12], m[1] * x + m[5] * y + m[9] * z + m[13], m[2] * x + m[6] * y + m[10] * z + m[14]];
  function yerel(e) {
    const [a, b, c] = e.r, ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b), cc = Math.cos(c), sc = Math.sin(c), s = e.s;
    let m;
    if (e.yxz) m = [cb * cc + sb * sa * sc, ca * sc, -sb * cc + cb * sa * sc, -cb * sc + sb * sa * cc, ca * cc, sb * sc + cb * sa * cc, sb * ca, -sa, cb * ca];
    else m = [cb * cc, ca * sc + sa * sb * cc, sa * sc - ca * sb * cc, -cb * sc, ca * cc - sa * sb * sc, sa * cc + ca * sb * sc, sb, -sa * cb, ca * cb];
    return new Float32Array([m[0] * s[0], m[1] * s[0], m[2] * s[0], 0, m[3] * s[1], m[4] * s[1], m[5] * s[1], 0, m[6] * s[2], m[7] * s[2], m[8] * s[2], 0, e.p[0], e.p[1], e.p[2], 1]);
  }
  const boy3 = v => { const l = Math.hypot(...v) || 1; return v.map(q => q / l); };
  const vekt = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const nokta = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  function bak(g, h) { const z = boy3([g[0] - h[0], g[1] - h[1], g[2] - h[2]]), x = boy3(vekt(Math.abs(z[1]) > .98 ? [0, 0, 1] : [0, 1, 0], z)), y = vekt(z, x); return new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -nokta(x, g), -nokta(y, g), -nokta(z, g), 1]); }
  const persp = (f, en, n, u) => { const t = 1 / Math.tan(f / 2); return new Float32Array([t / en, 0, 0, 0, 0, t, 0, 0, 0, 0, (u + n) / (n - u), -1, 0, 0, 2 * u * n / (n - u), 0]); };
  const orto = (rx, ry, n, u) => new Float32Array([1 / rx, 0, 0, 0, 0, 1 / ry, 0, 0, 0, 0, -2 / (u - n), 0, 0, 0, -(u + n) / (u - n), 1]);

  // ---------- Gölgelendiriciler ----------
  const KEMIK = 24, GOK = 16;
  const VERT = `#version 300 es
  layout(location=0) in vec3 aP; layout(location=1) in float aD; layout(location=2) in vec2 aU; layout(location=3) in vec3 aC; layout(location=4) in vec3 aN; layout(location=5) in float aB;
  uniform mat4 uK[${KEMIK}]; uniform mat4 uVP; out vec3 p, n, c; out vec2 u; out float d;
  void main(){ mat4 m = uK[int(aB)]; vec4 w = m * vec4(aP * 8., 1.); p = w.xyz; n = mat3(m) * aN; c = aC; u = aU * 128.; d = aD; gl_Position = uVP * w; }`;
  const FRAG = `#version 300 es
  precision highp float; precision highp sampler2DShadow;
  in vec3 p, n, c; in vec2 u; in float d; out vec4 o;
  uniform sampler2D uT; uniform sampler2DShadow uG, uA; uniform mat4 uGM, uAM[${GOK}]; uniform vec3 uGY[${GOK}];
  uniform vec3 uIY, uIR, uUst, uAlt, uG0, uGoz; uniform float uGokVar, uParla, uPt, uVur;
  vec3 L(vec3 x){ return x * x * (x * .305 + .682) + x * .0125; }
  void main(){
    vec3 N = normalize(n), ab = L(c);
    if (d > .00001) { vec2 q = u * 16., i = floor(q - .5) + .5, f = q - i, w = clamp(fwidth(q), .0001, 1.); f = clamp((f - .5) / w + .5, 0., 1.); ab *= L(textureGrad(uT, (i + f) / 16., dFdx(u), dFdy(u)).rrr); }
    float nl = dot(N, uIY), go = 0.;
    vec4 g = uGM * vec4(p + N * .025, 1.); vec3 gp = g.xyz * .5 + .5;
    if (nl > 0.) { for (int y = -2; y <= 2; y++) for (int x = -2; x <= 2; x++) go += texture(uG, vec3(gp.xy + vec2(x, y) * 1.3 / 2048., gp.z - .0006)); go /= 25.; }
    vec3 ort = vec3(0.);
    if (uGokVar > .5) {
      float top = 0.; vec3 tr = vec3(0.);
      for (int k = 0; k < ${GOK}; k++) {
        float w = max(dot(N, uGY[k]), 0.); if (w <= 0.) continue;
        vec3 s = (uAM[k] * vec4(p + N * .03, 1.)).xyz * .5 + .5; vec2 t = (clamp(s.xy, .01, .99) + vec2(k % 4, k / 4)) * .25;
        float v = 0.; v += texture(uA, vec3(t + vec2(-.7, -.3) / 2048., s.z - .002)) + texture(uA, vec3(t + vec2(.7, -.5) / 2048., s.z - .002)) + texture(uA, vec3(t + vec2(0., .8) / 2048., s.z - .002));
        tr += w * v / 3. * mix(uAlt, uUst, uGY[k].y * .5 + .5);
      }
      ort = tr / 4.6 + uAlt * .16 * (1. - .5 * N.y);
    } else ort = mix(uAlt, uUst, N.y * .5 + .5) * mix(.62, 1., smoothstep(0., .9, p.y));
    vec3 G = normalize(uGoz - p);
    float kenar = pow(1. - max(dot(N, G), 0.), 3.) * .35 * max(0., .6 + dot(N, -uIY));
    vec3 r = ab * (uIR * max(nl, 0.) * go + ort + uUst * kenar);
    float mx = max(c.r, max(c.g, c.b)), mn = min(c.r, min(c.g, c.b));
    r += ab * uParla * smoothstep(.62, .8, (mx - mn) / max(mx, .01)) * smoothstep(.42, .6, mx);
    r = mix(r, vec3(1., .9, .7), uVur);
    r = r * (1. + r * .12) / (1. + r * .42);                 // yumuşak parlaklık eğrisi
    r = mix(vec3(dot(r, vec3(.21, .72, .07))), r, 1.1);
    o = vec4(pow(max(r, 0.), vec3(1. / 2.2)), 1.);
  }`;
  const DVERT = `#version 300 es
  layout(location=0) in vec3 aP; layout(location=5) in float aB; uniform mat4 uK[${KEMIK}]; uniform mat4 uVP; void main(){ gl_Position = uVP * (uK[int(aB)] * vec4(aP * 8., 1.)); }`;
  const DFRAG = `#version 300 es
  precision mediump float; void main(){}`;

  const BIRIM = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
  // Gökyüzünün yönleri (altın açı sarmalı): her biri kendi gölge haritasıyla yumuşak ortam ışığı ve köşe karartması verir
  const YONLER = Array.from({ length: GOK }, (_, k) => { const y = .08 + .9 * (k + .5) / GOK, r = Math.sqrt(1 - y * y), a = k * 2.39996; return [Math.cos(a) * r, y, Math.sin(a) * r]; });

  // ---------- Kutulardan zemin (oyunun bloklarıyla aynı boy ve tanecik) ----------
  function kutular(liste) {
    const n = liste.length * 24, v = new ArrayBuffer(n * 20), g = new DataView(v), dz = []; let k = 0;
    const YUZ = [[[1, 0, 0], .8], [[-1, 0, 0], .8], [[0, 1, 0], 1], [[0, -1, 0], .55], [[0, 0, 1], .9], [[0, 0, -1], .7]];
    for (const [x0, y0, z0, x1, y1, z1, renk, ust] of liste) {
      const A = [x0, y0, z0], B = [x1, y1, z1];
      for (const [N, gol] of YUZ) {
        const e = N.findIndex(q => q), a = e === 0 ? 2 : 0, b = e === 1 ? 2 : 1, h = N[1] > 0 && ust ? ust : renk, i0 = k;
        for (const [s, t] of [[0, 0], [1, 0], [1, 1], [0, 1]]) {
          const q = [0, 0, 0]; q[e] = N[e] > 0 ? B[e] : A[e]; q[a] = s ? B[a] : A[a]; q[b] = t ? B[b] : A[b];
          const o = k++ * 20; q.forEach((w, i) => g.setInt16(o + i * 2, Math.round(w * 4096), true)); g.setInt16(o + 6, 1, true);
          g.setInt16(o + 8, Math.round(q[a] * 256), true); g.setInt16(o + 10, Math.round(q[b] * 256), true);
          [16, 8, 0].forEach((kay, i) => g.setUint8(o + 12 + i, Math.pow(Math.pow((h >> kay & 255) / 255, 2.2) * gol, 1 / 2.2) * 255)); g.setUint8(o + 15, 255);
          N.forEach((w, i) => g.setInt8(o + 16 + i, w * 127));
        }
        dz.push(i0, i0 + 1, i0 + 2, i0, i0 + 2, i0 + 3);
      }
    }
    return { d: [['kok', -1, 0, 0, 0, 0, 0, 0, 1, 1, 1, 0, 1, 0, dz.length]], vb: v, ib: new Uint16Array(dz).buffer };
  }
  const rast = t => () => (t = Math.imul(t ^ t >>> 15, t | 1), t ^= t + Math.imul(t ^ t >>> 7, t | 61), ((t ^ t >>> 14) >>> 0) / 4294967296);

  // ---------- Model örneği: düğümler, duruş ve canlandırma durumu ----------
  class Canli {
    constructor(ad, veri) {
      this.ad = ad; this.no = Math.random() * 100;
      this.e = veri.d.map(q => ({ ad: q[0], ust: q[1], p0: q.slice(2, 5), r0: q.slice(5, 8), s0: q.slice(8, 11), yxz: q[11], gor: q[12], bas: q[13], say: q[14] }));
      this.e.forEach(q => { q.p = [...q.p0]; q.r = [...q.r0]; q.s = [...q.s0]; });
      const al = k => this.e.find(q => q.ad === k), dizi = k => { const l = []; for (let i = 0; al(k + i); i++) l.push(al(k + i)); return l; };
      this.kok = this.e[0]; for (const k of ['govde', 'kafa', 'kuyruk', 'donen', 'esya']) this[k] = al(k);
      this.bacak = dizi('bacak'); this.baldir = dizi('baldir'); this.onkol = dizi('onkol'); this.kilic = al('kilic'); this.kol = dizi('kol'); this.kanat = dizi('kanat'); this.kulak = dizi('kulak');
      this.faz = this.no; this.adim = 0; this.K = this.e.map(() => BIRIM); this.vur = 0;
      this.v16 = new Int16Array(veri.vb);
    }
    sifirla() { for (const q of this.e) for (let i = 0; i < 3; i++) { q.p[i] = q.p0[i]; q.r[i] = q.r0[i]; q.s[i] = q.s0[i]; } }
    dunya() { this.e.forEach((q, i) => { const m = yerel(q); this.K[i] = q.ust < 0 ? m : carp(this.K[q.ust], m); q.acik = q.gor && (q.ust < 0 || this.e[q.ust].acik); }); }
  }
  /** Dinlenme duruşunun sınır kutusu */
  function kutuOlc(c, ib) {
    c.dunya(); const a = [9e9, 9e9, 9e9], b = [-9e9, -9e9, -9e9], D = new Uint16Array(ib);
    c.e.forEach((q, i) => { if (q.acik) for (let k = q.bas; k < q.bas + q.say; k++) { const o = D[k] * 10, w = uygula(c.K[i], c.v16[o] / 4096, c.v16[o + 1] / 4096, c.v16[o + 2] / 4096); for (let j = 0; j < 3; j++) { a[j] = Math.min(a[j], w[j]); b[j] = Math.max(b[j], w[j]); } } });
    return [a, b];
  }

  // Elde tutulan eşya oyunda kolun parçasıdır; burada ayrı bir eklem yapılır ki kol inerken asa dik kalabilsin.
  // el: avucun kol içindeki yeri, sec: kutunun (en küçük, en büyük köşe) eşyaya ait olup olmadığı
  const ESYA = {
    firavun: { el: [0, -.665, -.04], sec: a => a[2] < -.45 }, reis: { el: [0, -.68, -.03], sec: a => a[2] < -.45 }, buzbuyucu: { el: [0, -.62, 0], sec: a => a[1] < -1.1 },
  };
  function esyaAyir(ad, veri) {
    const E = ESYA[ad]; veri.vb ||= ham(veri.v); veri.ib ||= ham(veri.i); if (!E || veri.ayrik) return; veri.ayrik = true;
    const V = new Int16Array(veri.vb), D = new Uint16Array(veri.ib), kol = veri.d.findIndex(q => q[0] === 'kol1'), yeni = [], no = veri.d.length;
    veri.d.push(['esya', kol, ...E.el, 0, 0, 0, 1, 1, 1, 0, 1, 0, 0]);
    veri.d.slice(0, no).forEach((q, i) => {
      if (!q[14] || (q[1] !== kol && i !== kol)) return; const kalan = [], ayri = [];
      for (let k = q[13]; k < q[13] + q[14]; k += 36) {
        const a = [99, 99, 99], b = [-99, -99, -99], l = [...D.subarray(k, k + 36)];
        for (const j of l) for (let e = 0; e < 3; e++) { const w = V[j * 10 + e] / 4096; a[e] = Math.min(a[e], w); b[e] = Math.max(b[e], w); }
        (E.sec(a, b) ? ayri : kalan).push(...l);
      }
      D.set([...kalan, ...ayri], q[13]); q[14] = kalan.length;
      if (ayri.length) veri.d.push(['p', no, q[2] - E.el[0], q[3] - E.el[1], q[4] - E.el[2], 0, 0, 0, 1, 1, 1, 0, 1, q[13] + kalan.length, ayri.length]);
    });
  }

  // ---------- Sahne: bir tuval, içindeki canlılar ve zemin ----------
  class Sahne {
    constructor(tuval, ayar = {}) {
      this.tv = tuval; const gl = this.gl = tuval.getContext('webgl2', { alpha: true, antialias: true, premultipliedAlpha: true, preserveDrawingBuffer: !!ayar.sakla });
      if (!gl) throw new Error('WebGL2 yok');
      Object.assign(this, { liste: [], zemin: null, gokVar: true, yaw: .5, pitch: .1, hedef: [0, 1, 0], uzak: 6, fov: .46, menzil: 3, gunYon: boy3([-.55, .95, -.75]), gunes: [2.5, 2.2, 1.75], ust: [.62, .74, .95], alt: [.4, .33, .27], parla: 0 }, ayar);
      this.ag = {}; const P = (v, f) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const q = gl.createShader(t); gl.shaderSource(q, s); gl.compileShader(q); if (!gl.getShaderParameter(q, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(q)); gl.attachShader(p, q); } gl.linkProgram(p); const u = {}; return { p, u: k => k in u ? u[k] : u[k] = gl.getUniformLocation(p, k) }; };
      this.ana = P(VERT, FRAG); this.gol = P(DVERT, DFRAG);
      const doku = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, doku); const r = rast(31337), px = new Uint8Array(256 * 4).map((_, i) => 0); for (let i = 0; i < 256; i++) { px.fill(208 + r() * 47, i * 4, i * 4 + 3); px[i * 4 + 3] = 255; }
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, 16, 16, 0, gl.RGBA, gl.UNSIGNED_BYTE, px); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      const an = gl.getExtension('EXT_texture_filter_anisotropic'); if (an) gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, 8);
      this.doku = doku; const D = () => { const t = gl.createTexture(), f = gl.createFramebuffer(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, 2048, 2048); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, t, 0); gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE); return { t, f }; };
      this.G = D(); this.A = D(); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.enable(gl.DEPTH_TEST);
    }
    agKur(veri) {
      const gl = this.gl, v = gl.createVertexArray(); gl.bindVertexArray(v); veri.vb ||= ham(veri.v); veri.ib ||= ham(veri.i);
      const n = veri.vb.byteLength / 20, kb = new Uint8Array(n), D = new Uint16Array(veri.ib); veri.d.forEach((q, i) => { for (let k = q[13]; k < q[13] + q[14]; k++) kb[D[k]] = i; });
      const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, veri.vb, gl.STATIC_DRAW);
      const A = (i, s, t, nr, o) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, s, t, nr, 20, o); };
      A(0, 3, gl.SHORT, true, 0); A(1, 1, gl.SHORT, true, 6); A(2, 2, gl.SHORT, true, 8); A(3, 3, gl.UNSIGNED_BYTE, true, 12); A(4, 3, gl.BYTE, true, 16);
      const c = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, c); gl.bufferData(gl.ARRAY_BUFFER, kb, gl.STATIC_DRAW); gl.enableVertexAttribArray(5); gl.vertexAttribPointer(5, 1, gl.UNSIGNED_BYTE, false, 1, 0);
      const i = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, i); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, veri.ib, gl.STATIC_DRAW); gl.bindVertexArray(null);
      return { v, sil: () => { gl.deleteVertexArray(v); gl.deleteBuffer(b); gl.deleteBuffer(c); gl.deleteBuffer(i); } };
    }
    async canli(ad) { const veri = await yukle(ad); esyaAyir(ad, veri); this.ag[ad] ||= this.agKur(veri); const c = new Canli(ad, veri); c.ag = this.ag[ad]; c.kutu = kutuOlc(c, veri.ib); return c; }
    zeminKur(liste, parla = 0, yerler = [0]) {
      this.zemin?.[0].ag.sil(); const veri = kutular(liste), ag = this.agKur(veri), e = [{ acik: 1, bas: 0, say: veri.ib.byteLength / 2 }];
      this.zemin = yerler.map(x => { const m = BIRIM.slice(); m[12] = x; return { e, K: [m], ag, vur: 0, parla }; });
    }
    ciz1(c, P) {
      const gl = this.gl; gl.bindVertexArray(c.ag.v); const t = new Float32Array(KEMIK * 16); c.K.forEach((m, i) => t.set(m, i * 16)); gl.uniformMatrix4fv(P.u('uK'), false, t);
      // bitişik görünür parçalar tek çağrıda çizilir
      let b = -1, n = 0; for (const q of [...c.e.filter(q => q.say && q.acik), null]) { if (q && b + n === q.bas) { n += q.say; continue; } if (n) gl.drawElements(gl.TRIANGLES, n, gl.UNSIGNED_SHORT, b * 2); if (q) { b = q.bas; n = q.say; } }
    }
    boyut() { const o = Math.min(2, Math.max(1.5, devicePixelRatio || 1)), w = Math.round(this.tv.clientWidth * o), h = Math.round(this.tv.clientHeight * o); if (w && h && (this.tv.width !== w || this.tv.height !== h)) { this.tv.width = w; this.tv.height = h; } }
    ciz() {
      const gl = this.gl; if (!this.elBoyut) this.boyut(); const W = this.tv.width, H = this.tv.height; if (!W || !H) return;
      for (const c of this.liste) c.dunya();
      const hepsi = this.zemin ? [...this.liste, ...this.zemin] : this.liste, M = this.menzil, o = this.golgeMerkez || this.hedef;
      const U = Math.max(M, this.genis || 0) * 2, isik = y => carp(orto(this.genis || M, M, .1, U * 2), bak([o[0] + y[0] * U, o[1] + y[1] * U, o[2] + y[2] * U], o));
      const gm = isik(this.gunYon); gl.useProgram(this.gol.p); gl.colorMask(false, false, false, false); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.5, 2);
      gl.bindFramebuffer(gl.FRAMEBUFFER, this.G.f); gl.viewport(0, 0, 2048, 2048); gl.clear(gl.DEPTH_BUFFER_BIT); gl.uniformMatrix4fv(this.gol.u('uVP'), false, gm); for (const c of hepsi) this.ciz1(c, this.gol);
      const am = new Float32Array(GOK * 16);
      if (this.gokVar) {
        gl.bindFramebuffer(gl.FRAMEBUFFER, this.A.f); gl.viewport(0, 0, 2048, 2048); gl.clear(gl.DEPTH_BUFFER_BIT);
        YONLER.forEach((y, k) => { const m = isik(y); am.set(m, k * 16); gl.viewport(k % 4 * 512, (k / 4 | 0) * 512, 512, 512); gl.uniformMatrix4fv(this.gol.u('uVP'), false, m); for (const c of hepsi) this.ciz1(c, this.gol); });
      }
      gl.disable(gl.POLYGON_OFFSET_FILL); gl.colorMask(true, true, true, true); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, H); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      const h = this.hedef, cp = Math.cos(this.pitch), goz = [h[0] + Math.sin(this.yaw) * cp * this.uzak, h[1] + Math.sin(this.pitch) * this.uzak, h[2] - Math.cos(this.yaw) * cp * this.uzak];
      const A = this.ana, u = A.u; gl.useProgram(A.p); gl.uniformMatrix4fv(u('uVP'), false, carp(persp(this.fov, W / H, .1, 200), bak(goz, h)));
      [[this.doku, 'uT'], [this.G.t, 'uG'], [this.A.t, 'uA']].forEach(([t, k], i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(u(k), i); });
      gl.uniformMatrix4fv(u('uGM'), false, gm); gl.uniformMatrix4fv(u('uAM'), false, am); gl.uniform3fv(u('uGY'), new Float32Array(YONLER.flat())); gl.uniform1f(u('uGokVar'), this.gokVar ? 1 : 0);
      gl.uniform3fv(u('uIY'), this.gunYon); gl.uniform3fv(u('uIR'), this.gunes); gl.uniform3fv(u('uUst'), this.ust); gl.uniform3fv(u('uAlt'), this.alt); gl.uniform3fv(u('uGoz'), goz);
      for (const c of hepsi) { gl.uniform1f(u('uParla'), c.parla || 0); gl.uniform1f(u('uVur'), c.vur); this.ciz1(c, A); }
    }
  }
  return { Sahne, yukle, rast };
})();

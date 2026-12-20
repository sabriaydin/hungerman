// HungerMan web sitesi: canlıların doğal duruşları ve hareketleri (oyundaki canlandırma kurallarının sadeleştirilmiş hâli).
// Açı işaretleri oyunla aynıdır: kol ve bacakta artı x öne, kafada artı x yukarı; model -z yönüne bakar.
'use strict';
const HAREKET = (() => {
  const S = Math.sin, sin01 = t => .5 + .5 * Math.sin(t), yum = t => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); };
  const yan = e => e.p0[0] >= 0 ? 1 : -1;
  // Uçanlar, sekerek gidenler ve sürünenler
  const OZEL = {
    // [kol0 öne, kol1 öne, kol0 yana, kol1 yana, gövde eğimi, baş eğimi]
    firavun: { kol: [.1, .85, .08, .16], bas: .02, dik: Math.PI / 2 },
    buzbuyucu: { kol: [.3, .8, .1, .16], bas: -.04, dik: Math.PI },
    reis: { kol: [.12, .5, .16, .1], bas: .03, bagli: .62 },
    muhafiz: { kol: [.12, .08, .1, .1], egim: -.05, bas: -.06, agir: 1 },
    magarabekci: { kol: [.2, .1, .12, .12], egim: -.07, bas: -.05, agir: 1 },
    kuldev: { kol: [.25, .1, .06, .06], egim: -.08, bas: -.05, agir: 1 },
    diphukumdari: { kol: [.16, .1, .12, .12], egim: -.05, bas: -.06, agir: 1 },
    izsuren: { kol: [.12, .2, .05, .05], egim: -.1, bas: .08 },
    zombi: { kol: [1.15, .75, 0, .04], egim: -.08, bas: -.1, yat: .16 },
    donmuszombi: { kol: [.9, 1.2, .02, 0], egim: -.08, bas: -.08, yat: -.14 },
    mumya: { kol: [1.2, .5, 0, .05], egim: -.06, bas: -.06, yat: .1 },
    bogulmus: { kol: [.95, 1.2, 0, .05], egim: -.08, bas: -.04, yat: .12 }, yosunluzombi: { kol: [1.2, .85, .03, 0], egim: -.08, bas: -.1, yat: -.12 }, kulzombi: { kol: [.7, 1.2, .04, 0], egim: -.1, bas: -.06, yat: .1 },
    buziskelet: { kol: [.15, .55, .05, .02] }, coliskelet: { kol: [.1, .5, .06, .02] }, kuliskelet: { kol: [.15, .6, .05, .02] },
    kurtadam: { kol: [.45, .3, .16, .16], egim: -.22, bas: .2 },
    haydut: { kol: [.5, .1, .08, .14] }, iskelet: { kol: [.15, .55, .05, .02], bas: -.02 }, korsovalye: { kol: [.45, .12, .08, .1] }, mantaradam: { kol: [.1, .1, .16, .16] },
    koylu_balikci: { kol: [.5, .12, .02, .05] }, koylu_ciftci: { kol: [.3, .08, .03, .05] },
  };

  /** c: canlı, t: zaman (sn), dt: adım, hiz: yürüyüş hızı (blok/sn), bakis: bakılacak yön (kökün yönüne göre, radyan) */
  function canlandir(c, t, dt, hiz = 0, bakis = 0, bakisY = 0) {
    const a = t + c.no, o = OZEL[c.ad] || {}, B = c.bacak, K = c.kol, yaw = c.kok.r[1], px = c.kok.p[0], py = c.kok.p[1], pz = c.kok.p[2];
    c.sifirla(); c.kok.r[1] = yaw; c.kok.p[0] = px; c.kok.p[2] = pz; c.kok.p[1] = c.taban || 0;
    const boy = B.length ? B[0].p0[1] : .5, genlik = Math.min(hiz > 3.2 ? 1.05 : .75, hiz * .42);
    c.adim += (genlik - c.adim) * Math.min(1, dt * 7);
    c.faz += hiz * dt * Math.min(9, Math.PI / (2 * Math.max(.12, boy) * Math.max(c.adim, .3)));
    const sal = S(c.faz) * c.adim, nefes = S(a * (o.agir ? 1.3 : 1.9)), dur = 1 - Math.min(1, hiz * 2);
    // Nefes: göğüs, baş ve kollar hafifçe yükselir; ağırlık bir bacaktan öbürüne kayar
    const n = nefes * (o.agir ? .018 : .008) * Math.max(.5, boy);
    for (const e of [c.govde, c.kafa, ...K]) if (e) e.p[1] += n;
    if (B.length === 8) B.forEach((b, i) => { const f = hiz > .1 ? c.faz * 1.6 : a * .8; b.r[1] += S(f + i * 1.7) * (hiz > .1 ? .3 : .035); b.r[2] += Math.max(0, S(f + i * 1.7 + 1.5)) * (hiz > .1 ? .16 : .02) * -yan(b); });
    else if (B.length === 4) {
      if (c.ad === 'tavsan' && hiz > .1) { const z = Math.abs(S(c.faz * .5)); c.kok.p[1] += z * .16; c.kok.r[0] = S(c.faz) * .12; B[0].r[0] = B[1].r[0] = .7 * z; B[2].r[0] = B[3].r[0] = -.8 * z; }
      else { [sal, -sal, -sal, sal].forEach((s, i) => { B[i].r[0] = s * .62; }); [.1, -.07, -.09, .08].forEach((s, i) => { B[i].r[0] += s * dur; }); }
    } else if (B.length === 2) {
      B[0].r[0] = sal * .8; B[1].r[0] = -sal * .8;
      // Dinlenirken ayaklar hafifçe açık, biri önde durur
      if (boy > .5) { B[0].r[0] += .1 * dur; B[1].r[0] -= .09 * dur; B[0].r[2] += yan(B[0]) * .05 * dur; B[1].r[2] += yan(B[1]) * .05 * dur; }
      if (c.ad === 'penguen') c.kok.r[2] = S(hiz > .1 ? c.faz : a * .9) * (hiz > .1 ? .13 : .03);
    }
    c.kok.p[1] += Math.abs(S(c.faz)) * .025 * Math.min(1, hiz);
    c.kok.r[0] += (o.egim || 0);
    if (dur && boy > .5) c.kok.r[2] += S(a * .55) * .012;
    if (K.length >= 2) {
      const q = o.kol || [.06, .06, .05, .05];
      K[0].r[0] = q[0] + nefes * .035 - sal * .55; K[1].r[0] = q[1] - nefes * .03 + sal * .55;
      K[0].r[2] = yan(K[0]) * (q[2] + sin01(a * .9) * .02); K[1].r[2] = yan(K[1]) * (q[3] + sin01(a * .9 + 1) * .02);
    }
    // Baş izleyene döner; ara sıra başka yöne bakar, otçullar arada başını eğip otlar
    if (c.kafa) {
      const basla = Math.max(-.75, Math.min(.75, bakis)), g = yum((S(a * .37) + S(a * .23 + 2)) * 1.6 - 1.1);
      let y = basla * (1 - g * .8) + g * S(a * .31) * .5, x = (o.bas || 0) + bakisY + S(a * .7) * .025;
      if (OTCUL.has(c.ad) && dur) { const ot = yum(S(a * .21 + 1) * 4 - 2.6); x = x * (1 - ot) - .5 * ot + ot * S(a * 9) * .03; y *= 1 - ot; }
      if (c.ad === 'baykus') y = basla + S(a * .5) * .5;
      if (hiz > .1) x += S(c.faz * 2) * .03;
      c.kafa.r[1] += y; c.kafa.r[0] += x - (o.egim || 0); c.kafa.r[2] += (o.yat || 0) + (c.ad === 'kurt' || c.ad === 'tilki' ? yum(S(a * .33) * 3 - 2) * .22 : 0);
    }
    c.kulak.forEach((e, i) => { const k = Math.max(0, S(a * 1.1 + i * 2.3) * 9 - 8); e.r[2] += k * .35 * yan(e); e.r[0] -= k * .2; });
    if (c.kuyruk) { c.kuyruk.r[0] += -.12 + S(a * 2.1) * .05; c.kuyruk.r[1] += S(a * 2.6) * (c.ad === 'kurt' || c.ad === 'tilki' || c.ad === 'kedi_0' || c.ad === 'kopek' ? .3 : .12); }
    if (c.donen) { c.donen.r[1] += a * 2.6; c.donen.p[1] += S(a * 4) * .05; }
    // Kanatlar: konmuş kuşlar kapalı tutar, yarasa sürekli çırpar
    if (c.kanat.length >= 2) {
      const [k0, k1] = c.kanat;
      if (c.ad === 'yarasa') { const f = S(a * 13) * .75 + .1; k0.r[2] += f * -1; k1.r[2] += f; c.kok.p[1] += .75 + S(a * 2.1) * .1 - S(a * 13) * .04; c.kok.r[0] = -.15; }
      else if (c.ad === 'ari') { const f = S(a * 46) * .6; k0.r[2] -= f; k1.r[2] += f; c.kok.p[1] += .55 + S(a * 2.4) * .07; }
      else { const f = c.ad === 'penguen' || c.ad === 'fok' ? .1 + sin01(a * 1.7) * .07 : Math.max(0, S(a * .6) * 14 - 13.2) * (.5 + S(a * 26) * .5); k0.r[2] += yan(k0) * f; k1.r[2] += yan(k1) * f; }
    }
    if (c.ad === 'gazkesesi') { const z = S(a * 1.8) * .04; c.kok.p[1] += .7 + S(a * 1.2) * .1; if (c.govde) c.govde.s = [1 + z, 1 + z * .7, 1 + z]; }
    if (c.ad === 'korruhu') c.kok.p[1] += .22 + S(a * 1.6) * .08;
    if (c.ad === 'magmasumuk' || c.ad === 'buzsumuk') { const z = S(a * 2.4) * .05; c.kok.s = [1 - z * .6, 1 + z, 1 - z * .6]; }
    if (c.eylem) eylem(c, t);
    if (c.kilic && c.onkol.length === 2) sovalye(c, a, sal);
    if (c.esya) c.esya.r[0] = o.dik ? o.dik - K[1].r[0] - c.kok.r[0] : o.bagli;
    if ((c.ad === 'karga') && K.length === 0) c.kanat.forEach(e => { e.r[0] -= 1.2; });
  }
  // Kor Şövalyesi (VarliklarSovalye.cs): dirseği bükük nöbetçi duruşu, dizden bükülen ağır adımlar; basan ayak yere değer
  function sovalye(c, a, sal) {
    const UST = .36, ALT = .39, g = c.adim, B = c.bacak, K = c.kol; let derin = 0;
    for (let i = 0; i < 2; i++) {
      const f = c.faz + i * Math.PI, kalk = Math.max(0, Math.cos(f)) * Math.min(1, g * 4), ust = g * S(f) + kalk * (.1 + g * .3), diz = -(.05 + kalk * (.3 + g * 1.15));
      B[i].r[0] = ust; B[i].r[2] = 0; c.baldir[i].r[0] = diz; const b = ust + diz, k = Math.cos(b) * ALT, s = S(b);
      derin = Math.max(derin, Math.cos(ust) * UST + Math.max(k - s * .22, k + s * .1));
    }
    c.kok.p[1] += derin - (UST + ALT);
    const n = S(a * 1.6) * .02;
    K[0].r[0] = .04 - sal * .75 + n; K[0].r[2] = -.07; c.onkol[0].r[0] = .28 + g * .35 + Math.max(0, -sal) * .5;
    K[1].r[0] = -.08 + sal * .16 + n; K[1].r[2] = .09; c.onkol[1].r[0] = 1.2; c.kilic.r[0] = 1.22 - 1.12 - sal * .1;
  }
  const OTCUL = new Set(['geyik', 'koyun', 'keci', 'manda', 'at_0', 'lama', 'deve', 'panda', 'tavuk', 'inek', 'esek', 'kaz', 'hindi', 'kaplumbaga']);

  // ---------- Bossların saldırı gösterileri: her biri oyundaki imza hareketinden ----------
  const EYLEM = {
    firavun: { sure: 2.2, f(c, k, u) { c.kol[1].r[0] += u * 1.2; c.kol[0].r[0] += u * 1.7; c.kol[0].r[2] += u * .5 * yan(c.kol[0]); c.kafa.r[0] += u * .22; c.kok.r[0] += u * .05; } },
    buzbuyucu: { sure: 2.4, f(c, k, u) { c.kok.p[1] += u * .28; c.kol[0].r[0] += u * 1.3; c.kol[1].r[0] += u * 1.6; c.kol[0].r[2] += u * .35 * yan(c.kol[0]); c.kol[1].r[2] += u * .35 * yan(c.kol[1]); c.bacak.forEach((b, i) => { b.r[0] += u * (i ? -.25 : .1); }); } },
    reis: { sure: 1.3, vur: .5, f(c, k, u, v) { const s = 1 - yum((k - .62) / .38); c.kol[1].r[0] = .5 + 1.8 * yum(k / .38) * (1 - v) + .35 * v * s; c.kok.r[1] -= yum(k / .38) * .45 * (1 - v) - v * .5 * s; c.kok.r[0] -= v * .18 * (1 - yum((k - .6) / .4)); } },
    muhafiz: { sure: 1.9, vur: .52, f(c, k, u, v) { const g = yum(k / .42) * (1 - v), s = 1 - yum((k - .68) / .32); c.kol.forEach(e => { e.r[0] += g * 2.6 + v * 1.15 * s; }); c.kok.r[0] += g * .12 - v * .3 * s; c.kok.p[1] += g * .05 - v * .08 * s; } },
    magarabekci: { sure: 1.9, vur: .52, f(c, k, u, v) { const g = yum(k / .42) * (1 - v), s = 1 - yum((k - .68) / .32); c.kol[0].r[0] += g * 2.7 + v * 1.2 * s; c.kol[1].r[0] -= g * .4; c.kok.r[1] += g * .35 - v * .3 * s; c.kok.r[0] += g * .1 - v * .28 * s; } },
    diphukumdari: { sure: 2.3, vur: .48, f(c, k, u, v) { const g = yum(k / .4) * (1 - v), s = 1 - yum((k - .74) / .26); c.kol.forEach(e => { e.r[0] -= g * .5; e.r[0] += v * .7 * s; e.r[2] += yan(e) * (g * .2 + v * .95 * s); }); c.kafa.r[0] += -g * .3 + v * .5 * s; c.kok.r[0] += -g * .14 + v * .1 * s; c.kok.p[1] -= g * .06; } },
    kuldev: { sure: 2.1, vur: .5, f(c, k, u, v) { const g = yum(k / .42) * (1 - v), s = 1 - yum((k - .7) / .3); c.kol.forEach(e => { e.r[0] += g * 2.7 + v * 1.2 * s; e.r[2] += yan(e) * g * .25; }); c.kafa.r[0] += g * .3; c.kok.p[1] += S(Math.min(1, k / .5) * Math.PI) * .35; c.kok.r[0] -= v * .25 * s; } },
  };
  function eylem(c, t) {
    const E = EYLEM[c.ad]; if (!E) { c.eylem = 0; return; }
    const k = (t - c.eylem) / E.sure; if (k >= 1 || k < 0) { c.eylem = 0; return; }
    E.f(c, k, yum(k / .3) * (1 - yum((k - .72) / .28)), E.vur ? yum((k - E.vur + .1) / .1) : 0);
    if (E.vur && k >= E.vur && !c.vuruldu) { c.vuruldu = true; c.vurunca?.(); }
  }
  const saldir = (c, t) => { if (c.eylem || !EYLEM[c.ad]) return false; c.eylem = t; c.vuruldu = !EYLEM[c.ad].vur; return true; };
  return { canlandir, saldir, EYLEM };
})();

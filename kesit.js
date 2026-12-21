// HungerMan web sitesi: yeraltı kesiti. Kareler Editor/SiteKesit.cs ile oyunun dünya üreticisinden alınır (gorsel/kesit/kesit-N.webp);
// mağara ağzından derinlik tahtına giden gerçek yürüyüş yolu boyunca açılmıştır. Kaydırdıkça meşale bu yolda ilerler.
'use strict';
(() => {
  const kutu = $('.kesit'), tv = $('canvas', kutu); if (!tv) return;
  const S = 461, UST = 116, ALT = 4, KARO = 1024, PX = 8, c = tv.getContext('2d');
  // Yolun yüksekliği: [yükseklik, kaç blok sürer, ...]
  const Y = []; ((l) => { for (let i = 0; i < l.length; i += 2) for (let k = 0; k < l[i + 1]; k++) Y.push(l[i]); })([88,26,89,3,88,2,87,2,86,3,85,3,84,3,83,2,82,2,81,2,80,2,79,2,78,2,77,3,76,2,77,1,75,3,74,3,73,3,71,3,70,2,69,2,65,24,61,1,59,2,58,1,57,1,56,2,55,1,54,1,53,2,52,1,51,2,50,1,49,1,48,2,47,3,45,1,44,1,43,1,42,2,41,1,40,1,39,1,38,2,37,2,36,2,34,3,33,1,34,1,33,9,34,1,33,2,32,4,31,3,32,1,31,2,30,6,29,4,28,6,26,4,27,1,26,5,25,4,26,1,25,15,24,42,25,19,24,3,25,17,24,3,25,6,24,4,20,3,21,2,22,2,23,1,24,1,25,2,24,10,25,2,24,1,23,1,22,2,21,2,20,2,19,2,18,13,17,1,16,1,15,1,14,3,13,1,12,3,10,1,11,42,10,25,9,1,10,1,9,13,10,1,9,19]);
  const yol = s => { const a = Math.floor(s), f = s - a, q = n => { let t = 0, w = 0; for (let k = -4; k <= 4; k++) { const g = 5 - Math.abs(k); t += Y[sinir(n + k, 0, S - 1)] * g; w += g; } return t / w; }; return q(a) * (1 - f) + q(a + 1) * f; };
  const zemin = s => Y[sinir(Math.floor(s), 0, S - 1)];

  // Yolda karşılaşılanlar. b: blok olarak boy; yer(m): meşale m'deyken [s, y, aynalı]
  const tavandan = (s, ust) => m => { const d = sinir((m - s + 2.2) / 1.6); return [s, zemin(s) + ust * (1 - d * d), 0]; };
  // ON: meşalenin önünde ekranda görünen blok sayısı (dar ekranda daha az; her karede yeniden hesaplanır)
  let ON = 17;
  const CANLI = [
    { g: 'yarasa', b: .7, yer: (m, t) => [84 + Math.sin(t * .7) * 5, 68.3 + Math.sin(t * 2.3) * .5, Math.cos(t * .7) < 0] },
    { g: 'magarasicani', b: .45, yer: m => { const s = sinir(Math.max(100, m + 3), 100, 118); return [s, zemin(s), 0]; } },
    { g: 'kayakabuklu', b: 1, yer: () => [222, zemin(222), 1] },
    { g: 'sarkitavcisi', b: 1.2, yer: tavandan(246, 1.9) },
    { g: 'gazkesesi', b: 1.3, yer: (m, t) => [283 + Math.sin(t * .4) * 2, zemin(283) + 1 + Math.sin(t * 1.1) * .25, 0] },
    { g: 'magarabekci', b: 3.5, yer: () => [321, 24, 1] },
    { g: 'izsuren', b: 2.4, yer: m => { const s = sinir(m + Math.min(8.5, ON - 1.8), 378, 428); return [s, zemin(s), 1, sinir((422 - m) / 5)]; } },
    { g: 'diphukumdari', b: 3.9, yer: () => [447, 9, 0] },
  ];
  // [başladığı yer, başlık, yazı, katman, günlüğe geçenler]
  const DURAK = [
    [0, 'Yol bir mağara ağzında başlar', 'Bu, oyunun ürettiği bir dünyanın gerçek kesiti. Kaydırın, elinizde meşaleyle yüzeyden dibe yürüyün.', 0, ['g_agiz']],
    [74, 'İlk tüneller sakindir', 'Bir Mağara Sıçanı çantanızdaki ekmeği kapana kadar.', 1, ['c_magarasicani']],
    [134, 'Geçit çökmüş', 'Aşağı inen yollar kapalıdır. Kazmanızı çıkarın.', 1, ['g_moloz']],
    [196, 'Her taş taş değildir', 'Kaya Kabuklusu yerde, Sarkıt Avcısı tavanda bekler.', 2, ['c_kayakabuklu', 'c_sarkitavcisi']],
    [266, 'Burnunuza bir koku geliyor', 'Gaz Kesesi ağır ağır süzülür. Elinizde alev görürse beklemez, yanınıza gelip patlar.', 2, ['c_gazkesesi']],
    [296, 'Bekçi salonu', 'Arkadaki geçidi bir mühür kapatır. Bekçi düşerse aşağının da yukarının da yolu açılır.', 2, ['g_muhur']],
    [352, 'Işığın kıyısında biri var', 'İz Süren siz yürüdükçe geri çekilir. Meşaleniz sönerse çekilmez.', 3, ['c_izsuren']],
    [428, 'Derinlik tahtı', 'Yolun sonu burası. Dip Hükümdarı da öyle düşünüyor.', 3],
  ];
  const bas = $('h2', kutu), yazi = $('.metin', kutu), metin = $('.ic', kutu), katlar = $$('.katman li', kutu);
  let onceM = 12, yon = 1, adimA = 0, adimFi = 0, karo = [], hazir = false, acik = false, su = -1, m = 12, w = 0, h = 0, o = 1, son = 0;
  const resim = y => new Promise(r => { const i = new Image(); i.onload = i.onerror = () => r(i); i.src = 'gorsel/kesit/' + y; });
  new IntersectionObserver((l, g) => { if (!l[0].isIntersecting) return; g.disconnect(); Promise.all([...[0, 1, 2, 3].map(n => resim(`kesit-${n}.webp`)), ...CANLI.map(q => resim(q.g + '.webp').then(i => { q.i = i; }))]).then(l => { karo = l.slice(0, 4); hazir = true; ciz(performance.now()); }); }, { rootMargin: '150%' }).observe(kutu);

  function durak(n) {
    if (n === su) return; su = n; const [, a, b, k] = DURAK[n];
    metin.classList.add('degis'); setTimeout(() => { bas.textContent = DURAK[su][1]; yazi.textContent = DURAK[su][2]; metin.classList.remove('degis'); }, az ? 0 : 180);
    katlar.forEach((e, i) => e.classList.toggle('acik', i === k));
  }
  function boyut() { o = Math.min(2, devicePixelRatio || 1); w = tv.clientWidth; h = tv.clientHeight; tv.width = Math.round(w * o); tv.height = Math.round(h * o); }
  function ciz(z) {
    if (!hazir) return; if (tv.clientWidth !== w || tv.clientHeight !== h) boyut();
    const r = kutu.getBoundingClientRect(), p = sinir(-r.top / (r.height - innerHeight)), dar = w < 760, hedef = 12 + p * ((dar ? 442 : 438) - 12);
    m += (hedef - m) * (az || !son ? 1 : 1 - Math.exp(-Math.min(.5, (z - son) / 1000) * 9)); son = z; if (Math.abs(hedef - m) < .01) m = hedef;
    let n = 0; DURAK.forEach((d, i) => { if (m >= d[0]) n = i; }); durak(n); if (acik && r.top < innerHeight * .3 && DURAK[n][4]) gunlukIsle(...DURAK[n][4]);
    const t = z / 1000, B = Math.max(h / (dar ? 30 : 24), w / 62), my = yol(m) + 1.7, en = w / B, boy = h / B;
    // Bakış: meşale ekranın biraz sağında ve altında kalır; yazı üstte boş kayanın üzerine gelir
    const x0 = sinir(m - en * (dar ? .38 : Math.min(.56, 1 - 11 / en)), 0, S - en), yUst = sinir(my + boy * (dar ? .6 : .56), ALT + boy, UST);
    ON = x0 + en - m;
    const X = s => (s - x0) * B, Yk = y => (yUst - y) * B;
    c.setTransform(o, 0, 0, o, 0, 0); c.imageSmoothingEnabled = false; c.fillStyle = '#0b0a0d'; c.fillRect(0, 0, w, h);
    karo.forEach((i, k) => { const a = X(k * KARO / PX), g = i.width / PX * B; if (a < w && a + g > 0) c.drawImage(i, a, Yk(UST), g + .6, (UST - ALT) * B); });
    c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
    for (const q of CANLI) {
      if (!q.i?.width) continue; const [s, y, ters, gor = 1] = q.yer(m, az ? 0 : t); if (s < x0 - 4 || s > x0 + en + 4) continue;
      const bh = q.b * B * (1 + (az ? 0 : Math.sin(t * 1.7 + s) * .012)), bw = q.b * B * q.i.width / q.i.height; c.save(); c.globalAlpha = gor; c.translate(X(s), Yk(y)); if (ters) c.scale(-1, 1); c.drawImage(q.i, -bw / 2, -bh, bw, bh); c.restore();
    }
    // Karanlık: yerin altına indikçe koyulaşır, meşalenin çevresi aydınlık kalır; salonlarda ışık genişler
    const salon = Math.max(0, 1 - Math.abs(m - 316) / 26, 1 - Math.abs(m - 446) / 24), koyu = sinir((m - 24) / 34) * .86, tit = az ? 0 : Math.sin(z / 90) * .12 + Math.sin(z / 37) * .08, R = 15 + salon * 9 + tit, mx = X(m), mm = Yk(my);
    const g = c.createRadialGradient(mx, mm, B * 1.5, mx, mm, B * R); g.addColorStop(0, 'rgb(6 5 8 / 0)'); g.addColorStop(.45, `rgb(6 5 8 / ${koyu * .08})`); g.addColorStop(.75, `rgb(6 5 8 / ${koyu * .55})`); g.addColorStop(1, `rgb(6 5 8 / ${koyu})`); c.fillStyle = g; c.fillRect(0, 0, w, h);
    const f = c.createRadialGradient(mx, mm, 0, mx, mm, B * (9 + tit * 3)); f.addColorStop(0, `rgb(255 176 84 / ${.16 + koyu * .2})`); f.addColorStop(1, 'rgb(255 150 60 / 0)'); c.globalCompositeOperation = 'lighter'; c.fillStyle = f; c.fillRect(0, 0, w, h); c.globalCompositeOperation = 'source-over';
    // Karakter elinde meşaleyle yürür (yan görünüş, piksel). Kaydırma durunca durur, geri kaydırınca döner.
    // Yürüyüş: bacaklar kalçadan sallanır, öne giden bacağın dizi bükülür; yere basan ayak hep zeminde kalır (gövde ona göre iner kalkar).
    const dm = m - onceM; onceM = m; if (Math.abs(dm) > .002) yon = dm > 0 ? 1 : -1;
    adimA = az ? 0 : adimA + ((Math.abs(dm) > .003 ? 1 : 0) - adimA) * .15; adimFi += Math.min(Math.abs(dm), .07) * Math.PI * 2 / 1.5;
    const u = B / 11, al = az ? 0 : Math.floor(z / 110) % 3, UY = 4.2, AY = 4;
    const bacak = f => { const t = .46 * Math.sin(f) * adimA, d = t - .95 * Math.max(0, Math.cos(f)) * adimA; return [t, d, UY * Math.cos(t) + AY * Math.cos(d)]; };
    const on = bacak(adimFi), ar = bacak(adimFi + Math.PI), H = Math.max(on[2], ar[2]), dus = UY + AY - H;
    const fx = mx - 5 * u, fy = mm + 18.7 * u + .2 * u, kx = fx, ky = fy - H * u, ty = mm + dus * u;
    const parca = (x, y, aci, boy, en, renk, ayak) => { c.save(); c.translate(x, y); c.rotate(-aci); c.fillStyle = renk; c.fillRect(-en / 2 * u, -.3 * u, en * u, (boy + .6) * u); if (ayak) { c.fillStyle = ayak; c.fillRect(-en / 2 * u, (boy - 1.3) * u, (en + 1.2) * u, 1.6 * u); } c.restore(); };
    const ciz2 = ([t, d], renk, bot) => { parca(kx, ky, t, UY, 2.1, renk); parca(kx + Math.sin(t) * UY * u, ky + Math.cos(t) * UY * u, d, AY, 2, renk, bot); };
    const U = (x, y, a, b, r) => { c.fillStyle = r; c.fillRect(fx + x * u, fy + (y + dus) * u, a * u, b * u); };
    const K = (x, y, a, b, r) => { c.fillStyle = r; c.fillRect(mx + x * u, ty + y * u, a * u, b * u); };
    c.save(); if (yon < 0) { c.translate(mx * 2, 0); c.scale(-1, 1); }
    ciz2(ar, '#2a2d3b', '#2e1f14');                                                       // arka bacak
    parca(fx - .2 * u, fy + (-14.6 + dus) * u, .55 * Math.sin(adimFi) * adimA, 5.2, 1.6, '#3c522d', '#c4926a'); // arka kol, bacağın tersine sallanır
    ciz2(on, '#3a3f54', '#4a3020');                                                       // ön bacak
    U(-2, -15.5, 4, 7.5, '#4f6b3a'); U(-2, -9, 4, 1, '#2b1d12'); U(1, -9, 1, 1, '#b08a3a'); // gövde, kemer
    U(-2, -20.5, 4.5, 5, '#d9a77a'); U(-2.2, -21, 4.7, 1.5, '#4a3020'); U(-2.2, -21, 1.8, 3.8, '#4a3020'); U(1.6, -18.6, .8, 1, '#1b1410'); // baş
    // Meşale: oyundaki gibi sap ve piksel alev
    K(-1, 0, 2, 9, '#7a5230'); K(0, 0, 1, 9, '#5e3d22'); K(-2, -3, 4, 3, '#ff8a2a'); K(-1.5, -5 - (al === 1), 3, 3 + (al === 1), '#ffb43c'); K(-1 + (al === 2), -6 - al, 1, 3, '#ffd96a'); K(-1, -2, 2, 2, '#fff2c0');
    U(-.5, -14.5, 4.4, 2, '#45602f'); U(3.8, -14.9, 2.6, 2.6, '#d9a77a');                // meşaleyi tutan ön kol
    c.restore();
  }
  const don = z => { ciz(z); if (acik && !az) requestAnimationFrame(don); };
  new IntersectionObserver(l => { const e = acik; acik = l[0].isIntersecting; if (acik && !e) { son = 0; requestAnimationFrame(don); } }).observe(kutu);
  if (az) { addEventListener('scroll', () => acik && ciz(0), { passive: true }); addEventListener('resize', () => ciz(0)); }
})();
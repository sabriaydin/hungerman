// HungerMan web sitesi: havada süzülen pikseller (kor, polen, ateşböceği, kül) ve meşale ışığı. Ana sayfa ile indirme sayfası ortak kullanır.
'use strict';
// renkler(): o anki renk listesi; null dönerse çizilmez. yon: 1 yükselir, -1 düşer
function korSal(tv, renkler, { adet = 70, hiz = 1, boy = 3, yon = () => 1 } = {}) {
  const c = tv.getContext('2d'); let w, h, acik = false, son = 0;
  const olc = () => { w = tv.width = tv.offsetWidth; h = tv.height = tv.offsetHeight; }; olc(); addEventListener('resize', olc);
  const yeni = ilk => ({ x: Math.random() * w, y: ilk ? Math.random() * h : -1, v: (22 + Math.random() * 50) * hiz, b: boy + (Math.random() * 3 | 0) * 2, f: Math.random() * 6, r: Math.random() });
  const ks = Array.from({ length: Math.min(adet, innerWidth / 18 | 0) }, () => yeni(1));
  function ciz(z) {
    if (!acik) return;
    const dt = Math.min(.05, (z - son) / 1000), R = renkler(), y = yon(); son = z; c.clearRect(0, 0, w, h);
    if (R) ks.forEach((k, i) => {
      k.y -= k.v * dt * y; const x = k.x + Math.sin(z / 900 + k.f) * 16;
      if (k.y < -10 || k.y > h + 10) { const q = ks[i] = yeni(1); q.y = y > 0 ? h + 8 : -8; return; }
      c.globalAlpha = Math.min(1, Math.max(0, (y > 0 ? k.y : h - k.y) / h * 1.3)) * (.55 + .45 * Math.sin(z / 160 + k.f)); c.fillStyle = R[k.r * R.length | 0];
      c.fillRect(Math.round(x / 2) * 2, Math.round(k.y / 2) * 2, k.b, k.b);
    });
    requestAnimationFrame(ciz);
  }
  new IntersectionObserver(l => { const o = acik; acik = l[0].isIntersecting; if (acik && !o) { son = performance.now(); requestAnimationFrame(ciz); } }).observe(tv);
}

// Işık imleci izler, imleç yokken kendiliğinden gezinir. data-odak="x y": karenin asıl konusu; ışık onun çevresinde kalır (dikey ekranda kadraj --ox ile konuya kayar)
function mesaleTut(katlar, durgun) {
  const l = katlar.map(e => { const o = e.dataset.odak, [ox, oy] = (o || '.53 .46').split(' ').map(Number); return { e, o, ox, oy, x: ox, y: oy, hx: ox, hy: oy, elle: 0, gorunur: false }; });
  if (durgun) { l.forEach(k => k.e.style.setProperty('--cap', '60vmax')); return; }
  l.forEach(k => {
    new IntersectionObserver(q => { k.gorunur = q[0].isIntersecting; }).observe(k.e);
    k.e.addEventListener('pointermove', o => { const r = k.e.getBoundingClientRect(); k.hx = (o.clientX - r.left) / r.width; k.hy = (o.clientY - r.top) / r.height; k.elle = performance.now(); });
  });
  const don = z => {
    for (const k of l) {
      if (!k.gorunur) continue;
      if (!k.elle || z - k.elle > 4000) { k.hx = (k.o && innerWidth <= innerHeight ? .5 : k.ox) + Math.sin(z / 2300) * (k.o ? .1 : .2); k.hy = k.oy + Math.sin(z / 1500 + 1) * (k.o ? .1 : .16); }
      k.x += (k.hx - k.x) * .12; k.y += (k.hy - k.y) * .12;
      const tit = 24 + Math.sin(z / 90) * .5 + Math.sin(z / 37) * .35;   // alevin titremesi
      k.e.style.setProperty('--x', (k.x * 100).toFixed(2) + '%'); k.e.style.setProperty('--y', (k.y * 100).toFixed(2) + '%'); k.e.style.setProperty('--cap', tit.toFixed(2) + 'vmax');
    }
    requestAnimationFrame(don);
  };
  requestAnimationFrame(don);
}
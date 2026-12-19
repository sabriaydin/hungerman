// HungerMan web sitesi, rehber sayfası: ilk günün saati, mağara meşalesi ve tuş çizimi
'use strict';
(() => {
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const ust = $('.ust'), menu = $('.menu');
  menu.onclick = () => menu.setAttribute('aria-expanded', ust.classList.toggle('acik'));
  mesaleTut($$('.rmagara .kat'), matchMedia('(prefers-reduced-motion: reduce)').matches);

  // İlk gün: okunan adımın saati ve gökyüzü pencerede görünür
  const adimlar = $$('.adimlar li'), kareler = $$('.pencere img'), vakit = $('.vakit');
  let bekler = false;
  function gunBak() {
    bekler = false;
    const orta = innerHeight * (innerWidth > 760 ? .5 : .68);
    let en = adimlar[0], uz = Infinity;
    for (const a of adimlar) { const r = a.getBoundingClientRect(), d = Math.abs(r.top + r.height / 2 - orta); if (d < uz) { uz = d; en = a; } }
    if (en.classList.contains('simdi')) return;
    adimlar.forEach(a => a.classList.toggle('simdi', a === en));
    kareler.forEach((k, i) => k.classList.toggle('acik', i === +en.dataset.kare));
    vakit.textContent = en.dataset.vakit;
  }
  const iste = () => { if (!bekler) { bekler = true; requestAnimationFrame(gunBak); } };
  addEventListener('scroll', iste, { passive: true }); addEventListener('resize', iste); gunBak();

  // Klavye: [kod, yazı, genişlik]; oyunda kullanılan tuşlar parlak görünür
  const harf = s => [...s].map(h => ['Key' + h, h]);
  const SIRA = [
    [['Escape', 'Esc'], ['', ''], ['F4', 'F4'], ['F8', 'F8']],
    [['', '"'], ...[...'1234567890'].map(n => ['Digit' + n, n]), ['', '*'], ['', '-'], ['', '', 2]],
    [['Tab', 'Tab', 1.5], ...harf('QWERTYUIOP'), ['', 'Ğ'], ['', 'Ü'], ['', '', 1.5]],
    [['', '', 1.8], ...harf('ASDFGHJKL'), ['', 'Ş'], ['', 'İ'], ['', '', 2.2]],
    [['ShiftLeft', 'Shift', 2.3], ...harf('ZXCVBNM'), ['', 'Ö'], ['', 'Ç'], ['', '.'], ['', '', 2.7]],
    [['', '', 3.6], ['Space', 'Boşluk', 6.4], ['', '', 5]]
  ];
  const isler = $$('.islev li'), isi = {};
  isler.forEach(l => l.dataset.k.split(' ').forEach(k => { isi[k] = l; }));
  const klavye = $('.klavye');
  for (const sira of SIRA) {
    const d = document.createElement('div');
    for (const [kod, yazi, en = 1] of sira) {
      const t = document.createElement('span'); t.textContent = yazi; t.style.flex = `${en} 1 0`;
      if (isi[kod]) { t.dataset.t = kod; t.className = 'var'; }
      d.append(t);
    }
    klavye.append(d);
  }
  const tuslar = $$('.takim [data-t]');
  const goster = l => {
    const k = l ? l.dataset.k.split(' ') : [];
    isler.forEach(x => x.classList.toggle('yanar', x === l));
    tuslar.forEach(t => t.classList.toggle('yanar', k.includes(t.dataset.t)));
  };
  tuslar.forEach(t => { t.onpointerenter = t.onclick = () => goster(isi[t.dataset.t]); });
  isler.forEach(l => { l.onpointerenter = l.onclick = () => goster(l); });
  // Gerçek tuş: sayfanın kendi davranışı (Boşluk kaydırır, Tab gezinir) bozulmaz
  addEventListener('keydown', o => { const l = isi[o.code === 'ShiftRight' ? 'ShiftLeft' : o.code]; if (l && !o.ctrlKey && !o.metaKey && !o.altKey) goster(l); });
})();
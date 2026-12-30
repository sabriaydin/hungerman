// HungerMan web sitesi: bütün sayfaların üst çubuğu (telefon menüsü, rehber bölümleri, bulunulan yerin işareti)
'use strict';
(() => {
  const ust = document.querySelector('.ust'); if (!ust) return;
  const menu = ust.querySelector('.menu'), nav = ust.querySelector('nav'), rehber = ust.querySelector('.rehberli'), ok = rehber.querySelector('button');
  const dar = matchMedia('(max-width: 960px)');
  const rehberAc = a => { rehber.classList.toggle('acik', a); ok.setAttribute('aria-expanded', a); };
  // Telefon menüsü: açıkken arkadaki sayfa durur
  const menuAc = a => {
    ust.classList.toggle('acik', a); menu.setAttribute('aria-expanded', a); menu.querySelector('span').textContent = a ? 'Kapat' : 'Menü';
    document.documentElement.classList.toggle('kilit', a);
    for (const e of document.body.children) if (e !== ust && !/^(SCRIPT|DIALOG)$/.test(e.tagName)) e.inert = a;
    rehberAc(a && !!rehber.querySelector('.rmenu [aria-current]')); if (a) nav.scrollTop = 0;
  };
  menu.onclick = () => menuAc(!ust.classList.contains('acik'));
  nav.addEventListener('click', o => { if (o.target.closest('a')) { if (dar.matches) menuAc(false); else rehberAc(false); } });
  ust.querySelector('.arac').addEventListener('click', () => menuAc(false));
  dar.addEventListener('change', () => menuAc(false));

  // Rehber bölümleri: geniş ekranda fareyle üstüne gelince, her ekranda düğmesine basınca açılır
  let kapan, acildi = -1e9;
  rehber.addEventListener('pointerenter', o => { if (o.pointerType !== 'mouse' || dar.matches) return; clearTimeout(kapan); if (!rehber.classList.contains('acik')) { acildi = performance.now(); rehberAc(true); } });
  rehber.addEventListener('pointerleave', o => { if (o.pointerType === 'mouse' && !dar.matches) kapan = setTimeout(() => rehberAc(false), 220); });
  ok.onclick = () => { if (performance.now() - acildi > 500) rehberAc(!rehber.classList.contains('acik')); };
  rehber.addEventListener('focusout', o => { if (!dar.matches && o.relatedTarget && !rehber.contains(o.relatedTarget)) rehberAc(false); });
  document.addEventListener('pointerdown', o => { if (!dar.matches && !rehber.contains(o.target)) rehberAc(false); });
  addEventListener('keydown', o => {
    if (o.key !== 'Escape') return;
    if (dar.matches) { if (ust.classList.contains('acik')) { menuAc(false); menu.focus(); } }
    else if (rehber.classList.contains('acik')) { const ic = rehber.contains(document.activeElement); rehberAc(false); if (ic) ok.focus(); }
  });

  // Ana sayfada bulunulan bölüm menüde işaretlenir
  const yer = [...nav.querySelectorAll(':scope > a[href^="#"]')].map(a => [a, document.querySelector(a.hash)]).filter(x => x[1]);
  if (yer.length) {
    const son = document.querySelector('.son'); let bekler = false;
    const bak = () => {
      bekler = false; const y = innerHeight * .4; let s = null;
      for (const [a, b] of yer) if (b.getBoundingClientRect().top < y) s = a;
      if (son && son.getBoundingClientRect().top < y) s = null;
      for (const [a] of yer) if (a === s) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    };
    addEventListener('scroll', () => { if (!bekler) { bekler = true; requestAnimationFrame(bak); } }, { passive: true }); bak();
  }
})();

// Güncelleme notlarındaki önce/sonra karşılaştırması
document.querySelectorAll('.kiyas').forEach(f => {
  const c = f.querySelector('input'), ayar = () => f.style.setProperty('--k', c.value + '%');
  c.addEventListener('input', ayar); ayar();
});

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

})();

// Güncelleme notlarındaki önce/sonra karşılaştırması
document.querySelectorAll('.kiyas').forEach(f => {
  const c = f.querySelector('input'), ayar = () => f.style.setProperty('--k', c.value / 100);
  c.addEventListener('input', ayar); ayar();
});

// Önce/sonra filmleri: ekrana gelince ikisi birlikte oynar, çıkınca durur; hareket istemeyen ziyaretçide kendiliğinden başlamaz
document.querySelectorAll('.film').forEach(f => {
  const v = [...f.querySelectorAll('video')], d = f.querySelector('button'); let istek = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  const yaz = () => { d.textContent = istek ? 'Durdur' : 'Oynat'; };
  const oynat = () => Promise.all(v.map(e => e.play())).catch(h => { if (h.name === 'AbortError') return; v.forEach(e => e.pause()); istek = false; yaz(); });
  if (v[1]) v[0].addEventListener('timeupdate', () => { if (Math.abs(v[0].currentTime - v[1].currentTime) > .12 && !v[1].seeking) v[1].currentTime = v[0].currentTime; });
  d.onclick = () => { istek = !istek; yaz(); if (istek) oynat(); else v.forEach(e => e.pause()); };
  new IntersectionObserver(l => { if (l[l.length - 1].isIntersecting) { if (istek) oynat(); } else v.forEach(e => e.pause()); }, { threshold: .25 }).observe(f); yaz();
});

// Görselleri büyütme: rehberdeki ve güncelleme notlarındaki resimler tam ekran pencerede açılır
(() => {
  const kareler = [...document.querySelectorAll('.not figure:not(.kiyas) img, .rresim img')], kiyaslar = [...document.querySelectorAll('.kiyas')], canlilar = [...document.querySelectorAll('.not .canlar img')];
  if (!kareler.length && !kiyaslar.length) return;
  const p = document.createElement('dialog'); p.className = 'bakis'; p.setAttribute('aria-label', 'Büyük görsel');
  p.innerHTML = '<div class="alan"></div><p aria-live="polite"></p><button type="button" class="kapat" aria-label="Kapat"><svg viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true"><path d="M3 2h2v1h1v1h1v1h2V4h1V3h1V2h2v2h-1v1h-1v1h-1v1h-1v2h1v1h1v1h1v1h1v2h-2v-1h-1v-1h-1v-1H7v1H6v1H5v1H3v-2h1v-1h1v-1h1V9h1V7H6V6H5V5H4V4H3z"/></svg></button><button type="button" class="onceki" aria-label="Önceki görsel"><svg viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true"><path d="M10 2h2v2h-1v1h-1v1H9v1H8v2h1v1h1v1h1v1h1v2h-2v-1H9v-1H8v-1H7v-1H6v-1H5V7h1V6h1V5h1V4h1V3h1z"/></svg></button><button type="button" class="sonraki" aria-label="Sonraki görsel"><svg viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true"><path d="M6 2H4v2h1v1h1v1h1v1h1v2H7v1H6v1H5v1H4v2h2v-1h1v-1h1v-1h1v-1h1v-1h1V7h-1V6H9V5H8V4H7V3H6z"/></svg></button>';
  document.body.append(p);
  const alan = p.querySelector('.alan'), yazi = p.querySelector('p'); let dizi = [], no = 0;
  const goster = i => {
    no = (i + dizi.length) % dizi.length; const k = dizi[no], f = k.closest('figure'); alan.className = 'alan'; alan.replaceChildren();
    p.classList.toggle('tekli', dizi.length < 2);
    if (k.classList.contains('kiyas')) {
      const y = k.cloneNode(true); y.querySelector('figcaption').remove(); y.querySelector('.buyut')?.remove();
      const r = y.querySelector('img'); y.style.setProperty('--oran', r.getAttribute('width') / r.getAttribute('height'));
      y.querySelectorAll('img').forEach(e => { e.sizes = '100vw'; e.loading = 'eager'; });
      const c = y.querySelector('input'); c.value = k.querySelector('input').value; const ayar = () => y.style.setProperty('--k', c.value / 100); c.oninput = ayar; ayar(); alan.append(y);
    } else {
      const r = new Image(), kucuk = k.getAttribute('src'); r.alt = k.alt; r.decoding = 'async';
      if (k.closest('.canlar')) { r.className = 'canli'; r.onerror = () => { r.onerror = null; r.src = kucuk; }; r.src = kucuk.replace(/-k(?=\.\w+$)/, ''); } else r.src = kucuk;
      alan.append(r);
    }
    yazi.textContent = f?.querySelector('figcaption')?.textContent || k.parentElement.querySelector('span')?.textContent || k.alt;
  };
  const ac = (d, i) => { dizi = d; goster(i); p.showModal(); document.documentElement.classList.add('kilit'); };
  // Resme basınca yakınlaşır, basılan yer ekranda kalır; ikinci basış eski boyuna döndürür
  alan.addEventListener('click', o => {
    const r = o.target; if (r === alan) return p.close(); if (r.tagName !== 'IMG' || r.closest('.kiyas') || r.className) return;
    const b = r.getBoundingClientRect(), x = (o.clientX - b.left) / b.width, y = (o.clientY - b.top) / b.height, yakin = alan.classList.toggle('yakin');
    r.style.width = yakin ? Math.max(b.width * 1.8, Math.min(r.naturalWidth, b.width * 3)) + 'px' : '';
    if (yakin) { const n = r.getBoundingClientRect(); alan.scrollLeft = x * n.width - alan.clientWidth / 2; alan.scrollTop = y * n.height - alan.clientHeight / 2; }
  });
  p.querySelector('.kapat').onclick = () => p.close();
  p.querySelector('.onceki').onclick = () => goster(no - 1); p.querySelector('.sonraki').onclick = () => goster(no + 1);
  p.addEventListener('click', o => { if (o.target === p) p.close(); });
  p.addEventListener('keydown', o => { if (o.target.type === 'range' || dizi.length < 2) return; if (o.key === 'ArrowLeft') goster(no - 1); if (o.key === 'ArrowRight') goster(no + 1); });
  p.addEventListener('close', () => { if (p.open) return; document.documentElement.classList.remove('kilit'); const k = dizi[no]; alan.replaceChildren(); (k.querySelector?.('.buyut') || k).focus({ preventScroll: true }); });
  for (const d of [kareler, canlilar]) d.forEach((r, i) => {
    r.tabIndex = 0; r.setAttribute('role', 'button'); r.classList.add('buyur'); r.setAttribute('aria-label', `${r.alt || r.parentElement.textContent.trim()}, büyüt`);
    r.addEventListener('click', () => ac(d, i)); r.addEventListener('keydown', o => { if (o.key === 'Enter' || o.key === ' ') { o.preventDefault(); ac(d, i); } });
  });
  kiyaslar.forEach((f, i) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'buyut'; b.textContent = 'Büyüt'; b.onclick = () => ac(kiyaslar, i); f.firstElementChild.append(b); });
})();

// HungerMan web sitesi, Tarif Kitabı: yapılacaklar listesi ve toplam malzeme hesabı (veri: hesap-veri.js, ilk eklemede iner)
'use strict';
(() => {
  const kitap = document.querySelector('.kitap'); if (!kitap) return;
  const SURUM = document.querySelector('script[src^="hesap.js"]').src.split('?')[1];
  const yap = (ad, sinif, yazi) => { const e = document.createElement(ad); if (sinif) e.className = sinif; if (yazi != null) e.textContent = yazi; return e; };
  // Kayıt: l = { tarif kimliği: kaç kez yapılacak }, t = toplandı diye işaretlenen malzemeler
  let l = {}, t = [];
  try { const k = JSON.parse(localStorage.getItem('yapilacaklar') || '{}'); l = k.l || {}; t = k.t || []; } catch { }
  for (const k of Object.keys(l)) if (!document.getElementById('t-' + k) || !(l[k] > 0)) delete l[k];
  const yaz = () => { try { localStorage.setItem('yapilacaklar', JSON.stringify({ l, t })); } catch { } };

  let veri; const getir = () => veri ||= new Promise((tamam, olmadi) => { const s = yap('script'); s.src = 'hesap-veri.js?' + SURUM; s.onload = () => tamam(HESAP); s.onerror = () => { veri = null; olmadi(); }; document.body.append(s); });
  const simge = (o, k = ' k') => { const i = yap('i', 's' + k); i.style.setProperty('--x', o[1]); i.style.setProperty('--y', o[2]); i.ariaHidden = 'true'; return i; };

  const cubuk = yap('button', 'dugme listem'), pencere = yap('dialog', 'liste'); cubuk.type = 'button'; pencere.setAttribute('aria-labelledby', 'listeAd');
  document.body.append(cubuk, pencere);
  const dugme = {};
  for (const li of kitap.querySelectorAll('.tarif > li')) {
    const b = yap('button', 'ekle'), k = li.id.slice(2); b.type = 'button'; b.dataset.k = k;
    b.dataset.ad = li.querySelector('b').firstChild.textContent.trim(); li.lastElementChild.append(b); dugme[k] = b;
  }
  const tazele = () => {
    for (const k in dugme) { const b = dugme[k], n = l[k], s = n ? `Listede${n > 1 ? ' ×' + n : ''}` : 'Listeye ekle'; if (b.textContent !== s) { b.textContent = s; b.classList.toggle('var', !!n); b.ariaLabel = `${b.dataset.ad}: ${n ? s + ', bir kez daha ekle' : 'listeye ekle'}`; } }
    const n = Object.keys(l).length; cubuk.hidden = !n; cubuk.textContent = `Listeniz: ${n} ürün`;
  };
  kitap.addEventListener('click', o => { const b = o.target.closest('.ekle'); if (!b) return; l[b.dataset.k] = Math.min(99, (l[b.dataset.k] || 0) + 1); yaz(); tazele(); getir().catch(() => { }); });

  // Ara ürünler bir kez toplanır, yapım sayısı en sonda yukarı yuvarlanır: yarım yapım olmaz
  function hesapla(H) {
    const sira = [], gor = new Map(), gez = i => { if (gor.has(i)) return; gor.set(i, 1); const o = H.oge[i]; if (o[3]) o[5].forEach(g => gez(g[1])); sira.push(i); };
    const hedef = Object.entries(l).map(([k, n]) => [H.kid[k], n]); hedef.forEach(h => gez(h[0]));
    const ister = new Map(), kez = new Map(hedef);
    for (const i of [...sira].reverse()) {
      const o = H.oge[i]; if (!o[3]) continue;
      if (!kez.has(i)) kez.set(i, Math.ceil((ister.get(i) || 0) / o[3]));
      for (const [n, j] of o[5]) ister.set(j, (ister.get(j) || 0) + n * kez.get(i));
    }
    return { ham: sira.filter(i => !H.oge[i][3]).map(i => [H.oge[i], ister.get(i)]).sort((a, b) => b[1] - a[1]), adim: sira.filter(i => H.oge[i][3]).map(i => [H.oge[i], kez.get(i) * H.oge[i][3]]) };
  }
  function ciz(H) {
    const odak = document.activeElement?.dataset?.i, s = hesapla(H); pencere.replaceChildren();
    const ust = yap('div', 'ust2'), bas = yap('h2', '', 'Yapılacaklar listesi'), kapat = yap('button', 'kapat2', 'Kapat'); bas.id = 'listeAd'; kapat.type = 'button'; kapat.onclick = () => pencere.close(); ust.append(bas, kapat); pencere.append(ust);
    if (!Object.keys(l).length) { pencere.append(yap('p', '', 'Listeniz boş. Kitaptaki bir tarifin altındaki "Listeye ekle" düğmesine basın.')); return; }
    const u = yap('ul', 'hedefler');
    for (const k in l) {
      const o = H.oge[H.kid[k]], li = yap('li'), ad = yap('b', '', `${o[3] * l[k]} ${o[0]}`), say = yap('span', 'say');
      for (const [yazi, fark, soz] of [['−', -1, 'azalt'], ['+', 1, 'artır']]) { const b = yap('button', '', yazi); b.type = 'button'; b.dataset.i = k + fark; b.ariaLabel = `${o[0]}: ${soz}`; b.onclick = () => { l[k] = Math.min(99, l[k] + fark); if (l[k] < 1) delete l[k]; yaz(); tazele(); ciz(H); }; say.append(b); }
      li.append(simge(o, ''), ad, say); u.append(li);
    }
    pencere.append(u, yap('h3', '', 'Toplanacak malzemeler'));
    const m = yap('ul', 'toplanan');
    for (const [o, n] of s.ham) {
      const li = yap('li'), e = yap('label'), c = yap('input'); c.type = 'checkbox'; c.checked = t.includes(o[0]); c.dataset.i = 'm' + o[0];
      c.onchange = () => { t = t.filter(x => x !== o[0]); if (c.checked) t.push(o[0]); yaz(); };
      e.append(c, simge(o), yap('span', '', `${n} ${o[0]}`)); li.append(e);
      if (o[4]) { const a = yap('a', '', 'Nereden?'); a.href = o[4]; a.ariaLabel = `${o[0]} nereden çıkar?`; a.onclick = () => pencere.close(); li.append(a); }
      m.append(li);
    }
    pencere.append(m, yap('h3', '', 'Yapım sırası'));
    const a = yap('ol', 'adim2'); for (const [o, n] of s.adim) { const li = yap('li'); li.append(simge(o), yap('b', '', `${n} ${o[0]}`), yap('small', '', H.ist[o[4]])); a.append(li); }
    const sil = yap('button', 'sil', 'Listeyi boşaltın'); sil.type = 'button'; sil.onclick = () => { l = {}; t = []; yaz(); tazele(); pencere.close(); };
    pencere.append(a, yap('p', 'not', 'Birden çok yapılışı olan ürünlerde en kolay bulunan malzeme seçildi. Sayılar bir yapımda çıkan adede göre yukarı yuvarlanır.'), sil);
    if (odak) [...pencere.querySelectorAll('[data-i]')].find(e => e.dataset.i === odak)?.focus();
  }
  cubuk.onclick = () => getir().then(H => { ciz(H); pencere.showModal(); }, () => { cubuk.textContent = 'Liste açılamadı, yeniden deneyin'; });
  pencere.addEventListener('click', o => { if (o.target === pencere) pencere.close(); });
  tazele();
})();
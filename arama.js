// HungerMan web sitesi: bütün sitede arama (tarif, malzeme, canlı, boss, rehber, tuş). Veri: arama-veri.js, ilk açılışta iner
'use strict';
(() => {
  const acan = document.querySelectorAll('.arac, [data-ara]'); if (!acan.length) return;
  const SURUM = document.querySelector('script[src*="arama.js"]').src.split('?')[1];
  const yap = (ad, sinif, yazi) => { const e = document.createElement(ad); if (sinif) e.className = sinif; if (yazi != null) e.textContent = yazi; return e; };
  // Türkçe harfler sadeleşir, uzunluk değişmez: eşleşen yer özgün yazıda da aynı yerdedir
  const sade = s => s.toLocaleLowerCase('tr').replace(/[çğıöşüâîû]/g, h => 'cgiosuaiu'['çğıöşüâîû'.indexOf(h)]);
  const kelimeler = s => sade(s).match(/[a-z0-9]+/g) || [];

  // ---- Pencere ----
  const pencere = yap('dialog', 'sorgu'); pencere.ariaLabel = 'Sitede ara';
  pencere.innerHTML = '<form role="search"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 1h6v2h2v6h-1v1h1v1h1v1h1v1h1v2h-2v-1h-1v-1h-1v-1h-1v-1H9v1H4v-1H2V9H1V4h1V3h2zm0 3v5h5V4z"/></svg><input id="sorgu" type="search" aria-label="Sitede ara" placeholder="Ne arıyorsunuz?" autocomplete="off" spellcheck="false" enterkeyhint="search"><button type="button" class="kapa">Kapat</button></form><div class="suzgec" role="group" aria-label="Sonuçları süz"></div><div class="kutu"><p class="say" role="status"></p><div class="sonuc"></div></div><p class="ipucu"><span><kbd>↑</kbd><kbd>↓</kbd>gezin</span><span><kbd>Enter</kbd>aç</span><span><kbd>Esc</kbd>kapat</span></p>';
  document.body.append(pencere);
  const giris = pencere.querySelector('input'), say = pencere.querySelector('.say'), sonuc = pencere.querySelector('.sonuc'), kutu = pencere.querySelector('.kutu'), suzgec = pencere.querySelector('.suzgec');
  let veri, hazir;
  const getir = () => veri ||= new Promise((tamam, olmadi) => { const s = yap('script'); s.src = 'arama-veri.js?' + SURUM; s.onload = () => { hazir = kur(ARAMA); tamam(); }; s.onerror = () => { veri = null; s.remove(); olmadi(); }; document.body.append(s); });
  const ac = () => { if (!pencere.open) pencere.showModal(); giris.focus(); giris.select(); bul(); if (!hazir) getir().then(bul, () => { say.textContent = 'Arama listesi inmedi. Bağlantınızı denetleyip yeniden deneyin.'; }); };
  acan.forEach(b => { b.onclick = ac; b.onpointerenter = b.onfocus = () => { getir().catch(() => { }); }; });
  pencere.querySelector('.kapa').onclick = () => pencere.close();
  pencere.onclick = o => { const r = pencere.getBoundingClientRect(); if (o.target === pencere && (o.clientX < r.left || o.clientX > r.right || o.clientY < r.top || o.clientY > r.bottom)) pencere.close(); };
  pencere.querySelector('form').onsubmit = o => { o.preventDefault(); if (giris.value.trim()) sonuc.querySelector('li a')?.click(); };
  addEventListener('keydown', o => {
    const yazar = /^(INPUT|TEXTAREA|SELECT)$/.test(o.target.tagName);
    if (((o.key === '/' && !yazar && !o.ctrlKey && !o.altKey) || (o.key.toLowerCase() === 'k' && (o.ctrlKey || o.metaKey))) && !document.querySelector('dialog[open]')) { o.preventDefault(); ac(); }
  });
  pencere.onkeydown = o => {
    if (o.key !== 'ArrowDown' && o.key !== 'ArrowUp') return;
    const l = [giris, ...sonuc.querySelectorAll('li a, .hepsi')], i = l.indexOf(document.activeElement); if (i < 0) return;
    o.preventDefault(); l[Math.max(0, Math.min(l.length - 1, i + (o.key === 'ArrowDown' ? 1 : -1)))].focus();
  };

  // ---- Kayıtlar ----
  // g: grup, ad, alt: küçük yazı, yer: adres; a: adın kelimeleri, b: alt bilginin kelimeleri, m: malzeme kelimeleri (yalnız tarif)
  let sozluk;   // sade kelime -> yazılışı (yanlış yazılan kelimeye en yakını bulmak için)
  function kur(V) {
    sozluk = new Map(); const k = [];
    const ekle = (g, ad, alt, yer, ek = '', o = {}) => {
      const r = { g, ad, alt, yer, sad: kelimeler(ad).join(' '), a: kelimeler(ad), b: [...new Set(kelimeler(alt + ' ' + ek))], ...o };
      for (const s of [ad, alt, ek]) for (const w of s.match(/[\p{L}\d]+/gu) || []) { const q = sade(w); if (!sozluk.has(q)) sozluk.set(q, w.toLocaleLowerCase('tr')); }
      k.push(r);
    };
    for (const [ad, id, x, y, ist, mal, yol, tur] of V.tarif) ekle('tarif', ad, mal, 'tarif-kitabi.html#t-' + id, '', { b: kelimeler(V.tur[tur]), m: kelimeler(mal), mal: mal.split(', ').map(q => kelimeler(q).slice(1).join(' ')), x, y, ust: ist + (yol ? `, ${yol} yolu daha var` : '') });
    for (const [ad, yer, x, y, n] of V.malzeme) ekle('malzeme', ad, n, yer, '', { x, y });
    for (const [ad, yer, resim, nerede, huy, ver] of V.canli) ekle('canli', ad, huy, yer, ver + ' ' + nerede, { resim, ust: nerede });
    for (const [t, is, yer] of V.tus) ekle('tus', is, '', yer, t, { tus: t });
    for (const [ad, s, c, metin, soz = ''] of V.metin) { const sy = V.sayfa[s]; ekle('metin', ad, metin, sy[0] + (c ? '#' + c : ''), soz, { ust: c ? sy[1] : '', a: kelimeler(ad + ' ' + soz) }); }
    return k;
  }

  // ---- Eşleşme ----
  const BOS = new Set('neden niye nicin nasil yapilir yapilisi yapimi yapmak yapilan nerede nerde nereden nedir ne tarif tarifi tarifleri icin ile mi mu ve bir bulunur bulurum bulunan cikar elde edilir hangi oyunda kullanilir gidilir yarar ise'.split(' '));
  const ES = { craft: 'uretim', crafting: 'uretim', uretmek: 'uretim', multiplayer: 'birlikte', coop: 'birlikte', online: 'birlikte', para: 'sikke', gemi: 'yelkenli', tekne: 'sandal', kayik: 'sandal', migfer: 'kask', koordinat: 'f3', yukseklik: 'f3', enchant: 'buyu', potion: 'iksir', emote: 'hareketi', screenshot: 'goruntusu', download: 'indirme', indir: 'indirme', stamina: 'yorulmak', dayaniklilik: 'yorulmak', ates: 'kamp', gogus: 'gogusluk', dogma: 'yatak', spawn: 'yatak' };
  const EK = /^(l[ae]r)?(i?m|i?n|i?miz|iniz)?([yns]?[iu]|y?[ae]|n[ae]|n?[iu]n|n?[dt][ae]n?|y?l[ae]|l[iu]k?|s[iu]z)?$/;
  // Yazılan kelime sözlükteki kelimenin ekli biçimi mi: "yatağı" -> "yatak", "demirden" -> "demir"
  const ekli = (t, w) => { if (w.length < 2 || w.length >= t.length) { if (w.length !== t.length) return false; } const y = /[kp]$/.test(w) ? w.slice(0, -1) + (w.endsWith('k') ? 'g' : 'b') : null; return (t.startsWith(w) && EK.test(t.slice(w.length))) || (!!y && t.startsWith(y) && t.length > y.length && EK.test(t.slice(y.length))); };
  const uzak = (a, b, en) => { if (Math.abs(a.length - b.length) > en) return 99; let p = [...Array(b.length + 1).keys()]; for (let i = 1; i <= a.length; i++) { const s = [i]; for (let j = 1; j <= b.length; j++) s[j] = Math.min(p[j] + 1, s[j - 1] + 1, p[j - 1] + (a[i - 1] !== b[j - 1])); p = s; } return p[b.length]; };
  function coz(t) {
    const var1 = { t, kok: [] }, dogru = [...sozluk.keys()].some(w => w.startsWith(t));
    for (const w of sozluk.keys()) if ((w.length > 3 || !dogru) && ekli(t, w)) var1.kok.push(w);
    if (ES[t]) var1.es = ES[t], var1.kok.push(ES[t]);
    if (t.endsWith('k') && t.length > 3) var1.yumusak = t.slice(0, -1) + 'g';   // "örümcek" -> "örümceği"
    if (dogru || var1.kok.length || t.length < 4) return var1;
    // Sözlükte yalnız başka bir eki varsa ortak kök aranır: "arkadaşlarımla" -> "arkadaşınız"
    for (let i = t.length - 1; i > 3; i--) { if (!EK.test(t.slice(i))) continue; const k = t.slice(0, i); for (const w of sozluk.keys()) if (w.startsWith(k) && w.length < k.length + 7) var1.kok.push(w); if (var1.kok.length) return var1; }
    let en = t.length > 6 ? 3 : 2, bulunan = null; for (const w of sozluk.keys()) { const d = uzak(t, w, en - 1); if (d < en) { en = d; bulunan = w; } }
    return bulunan ? { t: bulunan, kok: [], duzelt: sozluk.get(bulunan) } : var1;
  }
  // Kelime puanı: tam kelime, başlangıç, kök, içinde geçen
  const puan = (q, l) => { let s = 0; for (const w of l) { if (w === q.t) return 10; if (q.es && w.startsWith(q.es)) s = 9; if (s < 7 && w.startsWith(q.t) && (q.t.length > 2 || w.length < 4)) s = 7; else if (s < 7 && q.yumusak && w.startsWith(q.yumusak)) s = 7; else if (s < 6 && q.kok.includes(w)) s = 6; else if (s < 2 && q.t.length > 3 && w.includes(q.t)) s = 2; } return s; };

  const GRUP = { tarif: 'Tarifler', malzeme: 'Malzemeler', canli: 'Canlılar ve bosslar', metin: 'Rehber ve sayfalar', tus: 'Tuşlar', ile: 'Bu malzemeyle yapılanlar' };
  const ONERI = ['Yatak', 'Meşale', 'Demir', 'Su', 'Kanlı Ay', 'Baklava', 'Gaz Ölçer', 'Liman', 'Harita tuşu'];
  const KISA = [['Neden olmuyor?', 'sorular.html'], ['Tarif Kitabı', 'tarif-kitabi.html'], ['Bütün canlılar', 'canlilar.html'], ['İlk gün', 'rehber-ilk-gun.html'], ['Liman haritası', 'rehber-koyler.html#liman-haritasi'], ['Tuşlar', 'rehber-birlikte.html#tuslar']];
  const SUZ = { tarif: 'Tarifler', malzeme: 'Malzemeler', canli: 'Canlılar', metin: 'Rehber', tus: 'Tuşlar' };
  let acik = new Set(), sonSorgu = '', secili = '';

  // Son aramalar yalnız bu tarayıcıda durur
  const sonlar = () => { try { return JSON.parse(localStorage.getItem('sonArama')) || []; } catch { return []; } };
  const sonYaz = l => { try { localStorage.setItem('sonArama', JSON.stringify(l)); } catch { } };
  const sonEkle = s => { if (s.length > 1) sonYaz([s, ...sonlar().filter(x => sade(x) !== sade(s))].slice(0, 6)); };
  const baslik = yazi => yap('p', 'oneri', yazi);
  const dugmeler = l => { const d = yap('div', 'ornek'); for (const o of l) { const b = yap('button', '', o); b.type = 'button'; b.onclick = () => { giris.value = o; giris.focus(); bul(); }; d.append(b); } return d; };
  function bosken() {
    const l = sonlar();
    if (l.length) { const p = baslik('Son aramalar'), b = yap('button', '', 'Temizle'); b.type = 'button'; b.onclick = () => { sonYaz([]); giris.focus(); bul(); }; p.append(b); sonuc.append(p, dugmeler(l)); }
    const k = yap('div', 'ornek'); for (const [ad, yer] of KISA) { const a = yap('a', '', ad); a.href = yer; a.onclick = () => pencere.close(); k.append(a); }
    sonuc.append(baslik('Örnek aramalar'), dugmeler(ONERI), baslik('Kısa yollar'), k);
  }
  function suzgecKur(sayi, n) {
    suzgec.replaceChildren(); const l = Object.keys(SUZ).filter(g => sayi[g]); if (l.length < 2) return;
    for (const g of ['', ...l]) {
      const b = yap('button', '', g ? SUZ[g] : 'Tümü'); b.type = 'button'; b.setAttribute('aria-pressed', g === secili); b.append(yap('small', '', g ? sayi[g] : n));
      b.onclick = () => { secili = g; kutu.scrollTop = 0; bul(); const y = suzgec.querySelector('[aria-pressed="true"]'); y?.focus(); y?.scrollIntoView({ block: 'nearest', inline: 'nearest' }); }; suzgec.append(b);
    }
  }
  function bul() {
    const ham = giris.value.trim(); if (ham !== sonSorgu) { acik = new Set(); sonSorgu = ham; kutu.scrollTop = 0; }
    sonuc.replaceChildren(); say.textContent = '';
    if (!ham) { secili = ''; suzgec.replaceChildren(); bosken(); return; }
    if (!hazir) { say.textContent = 'Liste iniyor...'; return; }
    const hepsi = kelimeler(ham); let soz = hepsi.filter(t => !BOS.has(t)); if (!soz.length) soz = hepsi; if (!soz.length) return;
    const yapim = hepsi.some(t => /^(tarif|yapi|yapm)/.test(t)), yerde = hepsi.some(t => /^(ner|bulu|cikar)/.test(t)), tusla = hepsi.some(t => /^tus/.test(t)); if (tusla && soz.length > 1) soz = soz.filter(t => !/^tus/.test(t));
    const q = soz.map(coz), tam = q.map(x => x.t).join(' '), grup = {};
    const koy = (g, r, p) => { (grup[g] ||= []).push([p, r]); };
    const tek = tam.length === 1; let yakin = false;
    for (const r of hazir) {
      if (tek) { if (r.g === 'tus' && r.b.includes(tam)) koy('tus', r, 50); continue; }
      let p = 0, olur = true, adda = 0;
      for (const x of q) { const a = puan(x, r.a), b = a >= 6 ? 0 : puan(x, r.b) * (r.g === 'metin' ? .4 : .5); if (!a && !b) { olur = false; break; } p += Math.max(a * 2, b); if (a) adda++; }
      if (olur) {
        p = p / q.length; if (r.sad === tam) p += 30; else if (r.sad.startsWith(tam)) p += 8; if (adda === q.length) p += 6 - Math.min(5, r.a.length - q.length);
        if (yapim && r.g === 'tarif') p += 24; p += 4 * hepsi.filter(t => BOS.has(t) && r.a.includes(t)).length; if (yerde && (r.g === 'malzeme' || r.g === 'metin')) p += 12; if (tusla && r.g === 'tus') p += 40;
        koy(r.g, r, p);
      } else if (r.m) {
        // Malzeme araması: sözlerin tümü tek bir malzemede geçmeli
        let en = 0; for (const m of r.mal) { const l = m.split(' '); let s = 0; for (const x of q) { const v = puan(x, l); if (v < 6) { s = -99; break; } s += v; } en = Math.max(en, s > 0 ? s / q.length + (m === tam ? 2 : 0) : 0); }
        if (en) koy('ile', r, en - 8);
      }
    }
    // Sözlerin tümü bir arada yoksa en çoğunu karşılayan kayıtlar
    if (!tek && q.length > 1 && !Object.keys(grup).length) {
      yakin = true; let en = 1; const l = [];
      for (const r of hazir) { let n = 0, p = 0; for (const x of q) { const v = Math.max(puan(x, r.a) * 2, puan(x, r.b) * .5); if (v >= 2) { n++; p += v; } } if (n >= en) { en = n; l.push([n, p, r]); } }
      for (const [n, p, r] of l) if (n === en) koy(r.g, r, p);
    }
    const sira = Object.entries(grup).map(([g, l]) => [g, l.sort((a, b) => b[0] - a[0] || a[1].ad.length - b[1].ad.length)]).sort((a, b) => b[1][0][0] - a[1][0][0]);
    const sayi = {}; for (const [g, l] of sira) { const s = g === 'ile' ? 'tarif' : g; sayi[s] = (sayi[s] || 0) + l.length; } if (!sayi[secili]) secili = '';
    const n = sira.reduce((s, [, l]) => s + l.length, 0), duz = q.filter(x => x.duzelt);
    say.textContent = n ? (duz.length ? `Yazdığınız bulunamadı, "${q.map(x => x.duzelt || sozluk.get(x.t) || x.t).join(' ')}" gösteriliyor. ` : yakin ? 'Sözlerin tümü bir arada geçmiyor, en yakınlar: ' : '') + `${n} sonuç` : `"${ham}" için sonuç yok. Daha kısa ya da başka bir sözle deneyin.`; suzgecKur(sayi, n); if (!n) sonuc.append(baslik('Örnek aramalar'), dugmeler(ONERI));
    for (const [g, l] of sira) {
      if (secili && (g === 'ile' ? 'tarif' : g) !== secili) continue;
      const b = yap('section'), u = yap('ul'), h = yap('h2', '', GRUP[g]); b.append(h, u); const sinir = acik.has(g) || secili ? l.length : g === 'ile' ? 5 : 6;
      for (const [, r] of l.slice(0, sinir)) u.append(satir(r, q));
      if (l.length > sinir) { const d = yap('button', 'hepsi', `${l.length - sinir} sonuç daha göster`); d.type = 'button'; d.onclick = () => { acik.add(g); const y = kutu.scrollTop; bul(); kutu.scrollTop = y; [...sonuc.querySelectorAll('section')].find(s => s.dataset.g === g)?.querySelectorAll('a')[sinir]?.focus({ preventScroll: true }); }; b.append(d); }
      b.dataset.g = g; sonuc.append(b);
    }
  }

  const uyar = (x, w) => x.kok.includes(w) || (!!x.yumusak && w.startsWith(x.yumusak)) || (w.startsWith(x.t) && (x.t.length > 2 || w.length < 4));
  // Eşleşen kelimeler işaretlenir
  function isaretle(e, yazi, q) {
    let son = 0; for (const m of yazi.matchAll(/[\p{L}\d]+/gu)) { const w = sade(m[0]); if (!q.some(x => uyar(x, w))) continue; e.append(yazi.slice(son, m.index), yap('mark', '', m[0])); son = m.index + m[0].length; }
    e.append(yazi.slice(son)); return e;
  }
  // Uzun metinden eşleşmenin çevresi alınır
  function kesit(yazi, q, boy = 150) {
    if (yazi.length <= boy) return yazi; let i = -1;
    for (const m of yazi.matchAll(/[\p{L}\d]+/gu)) { const w = sade(m[0]); if (q.some(x => uyar(x, w))) { i = m.index; break; } }
    let a = Math.max(0, i - 45); if (a) { const c = yazi.lastIndexOf('. ', i); a = c >= 0 && i - c < 90 ? c + 2 : yazi.indexOf(' ', a) + 1; }
    let z = Math.min(yazi.length, a + boy); if (z < yazi.length) z = yazi.lastIndexOf(' ', z);
    return (a ? '… ' : '') + yazi.slice(a, z) + (z < yazi.length ? ' …' : '');
  }
  function satir(r, q) {
    const l = yap('li'), a = yap('a'), d = yap('div'); a.href = r.yer;
    if (r.x >= 0) { const i = yap('i', 's k'); i.style.setProperty('--x', r.x); i.style.setProperty('--y', r.y); a.append(i); }
    else if (r.resim) { const i = yap('img'); i.src = `gorsel/canli/${r.resim}.webp`; i.alt = ''; i.loading = 'lazy'; a.append(i); }
    else if (r.tus) a.append(yap('kbd', '', r.tus));
    d.append(isaretle(yap('b'), r.ad, q)); if (r.ust) d.append(yap('small', '', r.ust)); if (r.alt) d.append(isaretle(yap('p'), r.g === 'tarif' ? r.alt : kesit(r.alt, q), q));
    a.append(d); a.onclick = () => { sonEkle(giris.value.trim()); pencere.close(); }; l.append(a); return l;
  }
  giris.oninput = bul;
})();

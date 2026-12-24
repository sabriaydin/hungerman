// HungerMan web sitesi, rehber sayfaları: bölüm menüsü, süzme, ilk günün saati, mağara meşalesi ve tuş çizimi
'use strict';
(() => {
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const katlar = $$('.rmagara .kat');
  if (katlar.length) mesaleTut(katlar, matchMedia('(prefers-reduced-motion: reduce)').matches);

  // Bölüm menüsü: dar ekranda kapalı durur, okunan başlık işaretlenir
  const bolumler = $('.bolumler');
  if (bolumler) {
    const dar = matchMedia('(max-width: 1000px)'), ayar = () => { bolumler.open = !dar.matches; }; ayar(); dar.addEventListener('change', ayar);
    const bag = new Map($$('.bolumler ul a, .canlilarim .bolumler a[href^="#"], .sorum .bolumler a[href^="#"]').map(a => [a.hash.slice(1), a])), bas = $$($('.kitap') ? '.grup h3[id], .canlilarim h2[id]' : '.govde h2[id]');
    bolumler.addEventListener('click', o => { if (dar.matches && o.target.closest('a')) bolumler.open = false; });
    document.addEventListener('click', o => { if (dar.matches && !bolumler.contains(o.target)) bolumler.open = false; });
    document.addEventListener('keydown', o => { if (o.key === 'Escape' && dar.matches && bolumler.open) { bolumler.open = false; $('.bolumler summary').focus(); } });
    const nerede = document.createElement('span'); nerede.className = 'nerede'; $('.bolumler summary').append(nerede);
    if (/\/rehber-/.test(location.pathname)) try { localStorage.setItem('rehberSon', location.pathname.split('/').pop()); } catch { }
    const bak = () => { let s = null; for (const h of bas) if (h.offsetParent && h.getBoundingClientRect().top < innerHeight * .35) s = h; const ad = s ? s.textContent : ''; if (nerede.textContent !== ad) nerede.textContent = ad; bag.forEach((a, id) => { const su = !!s && id === s.id; if (su !== a.classList.contains('simdi')) a.classList.toggle('simdi', su); }); $$('.bolumler li.cilt').forEach(l => l.classList.toggle('acik', !!l.querySelector('.simdi'))); };
    let bekler = false;
    addEventListener('scroll', () => { if (!bekler) { bekler = true; requestAnimationFrame(() => { bekler = false; bak(); }); } }, { passive: true }); bak();
  }
  // Neden olmuyor: bağlantıyla gelinen soru açık durur
  if ($('.sorum')) {
    const ac = () => { const s = location.hash.length > 1 && document.getElementById(location.hash.slice(1)); if (s && s.matches('.sorular details')) { s.open = true; s.scrollIntoView({ behavior: 'instant' }); } };
    addEventListener('hashchange', ac); ac(); addEventListener('load', ac);
  }
  // Liman haritası: işaret ile listedeki yer birlikte vurgulanır
  const lh = $('.lharita');
  if (lh) {
    const sec = no => lh.querySelectorAll('[data-yer]').forEach(e => e.classList.toggle('secili', e.dataset.yer === no));
    const no = o => o.target.closest('[data-yer]')?.dataset.yer;
    lh.addEventListener('pointerover', o => { if (o.pointerType === 'mouse' && no(o)) sec(no(o)); });
    lh.addEventListener('focusin', o => { if (no(o)) sec(no(o)); });
    lh.addEventListener('click', o => { if (no(o)) sec(no(o)); });
  }
  // Sondaki k yumuşayabilir: "örümcek" yazan "Mağara Örümceği"ni de bulur
  const uyar = (m, q) => m.includes(q) || (q.endsWith('k') && m.includes(q.slice(0, -1) + 'g'));
  // Tarif Kitabı ve Canlılar: ada, malzemeye, yere ya da ganimete göre süzme
  const suz = $('#suz');
  if (suz) {
    $('.bolumler').classList.add('js');
    const sade = s => s.toLocaleLowerCase('tr').replace(/[çğıöşüâîû]/g, h => 'cgiosuaiu'['çğıöşüâîû'.indexOf(h)]);
    const kayit = $$('.kitap .tarif > li').map(l => ({ l, ad: ' ' + sade(l.querySelector('b').firstChild.textContent.trim()), malzeme: [...l.querySelectorAll('p > *')].map(a => ' ' + sade(a.textContent.replace(/^\d+ /, ''))).join('|'), yer: ' ' + sade(l.querySelector('small').textContent), ver: [...l.querySelectorAll('.ver > :not(i)')].map(a => ' ' + sade(a.textContent.replace('bazen ', ''))).join('|') }));
    const defter = !!$('.canlilarim'), YOK = defter ? { ad: 'Bu adda bir canlı yok. Yer ya da eşya adıysa yanındaki seçeneği değiştirin.', yer: 'Burada yaşayan bir canlı bulunamadı.', ver: 'Bunu bırakan bir canlı yok.' } : { ad: 'Bu adda bir ürün yok. Malzeme adıysa "Malzemesi" seçin.', malzeme: 'Bu malzemeyle yapılan bir şey yok.' };
    const suzgec = () => {
      const q = sade(suz.value.trim()), yer = $('[name=nerede]:checked').value; let n = 0;
      for (const k of kayit) { k.l.hidden = q.length > 1 && !uyar(k[yer], ' ' + q); if (!k.l.hidden) n++; }
      $$('.grup').forEach(g => { g.hidden = !g.querySelector('li:not([hidden])'); }); $$('section.cilt').forEach(c => { c.hidden = !c.querySelector('.grup:not([hidden])'); });
      $('.kac').textContent = q.length < 2 ? '' : n ? `${n} ${defter ? 'canlı' : 'ürün'} bulundu.` : YOK[yer];
      dispatchEvent(new Event('scroll'));
    };
    const basa = () => { const f = $('.suz'), y = f.parentElement.getBoundingClientRect().top; if (y < 0) scrollTo({ top: scrollY + y - (matchMedia('(max-width: 1000px)').matches ? 130 : 50), behavior: 'instant' }); };
    suz.oninput = () => { suzgec(); basa(); }; $$('[name=nerede]').forEach(r => { r.onchange = () => { suzgec(); basa(); }; });
    $('.suz').onsubmit = o => { o.preventDefault(); suz.blur(); };
    suz.onkeydown = o => { if (o.key === 'Escape') { suz.value = ''; suzgec(); } };
    // Süzülmüş listede gizli kalan bir yere gidilirse süzgeç kalkar
    document.addEventListener('click', o => { const a = o.target.closest('a[href*="#"]'); if (a && a.pathname === location.pathname && suz.value) { suz.value = ''; suzgec(); } });
    suzgec();
  }
  // Dar ekranda tablo satırları alt alta dizilir: sütun adı hücrenin önüne yazılır
  $$('.govde table').forEach(t => { const ad = [...t.querySelectorAll('th')].map(h => h.textContent.replace('?', '')); t.querySelectorAll('tr').forEach(r => [...r.querySelectorAll('td')].forEach((d, i) => { if (i && ad[i]) d.dataset.b = ad[i]; })); });

  // İçindekiler: en son okunan bölüme dönüş
  const surdur = $('.surdur');
  if (surdur) { let s = null; try { s = localStorage.getItem('rehberSon'); } catch { } const b = s && $$('.icindekiler a').find(a => a.getAttribute('href') === s); if (b) { surdur.href = s; surdur.textContent = 'Kaldığınız bölüm: ' + b.querySelector('h2').textContent; surdur.hidden = false; } }
  // Sonuna kadar okunan bölümler: içindekilerde işaretlenir
  const okunan = () => { try { const o = JSON.parse(localStorage.getItem('rehberOkunan')); return Array.isArray(o) ? o : []; } catch { return []; } };
  const gecis = $('.gecis'), bu = location.pathname.split('/').pop();
  if (gecis && /^rehber-/.test(bu)) new IntersectionObserver((e, g) => {
    if (!e.some(x => x.isIntersecting) || scrollY < innerHeight) return;
    const o = okunan(); if (!o.includes(bu)) try { localStorage.setItem('rehberOkunan', JSON.stringify([...o, bu])); } catch { }
    g.disconnect();
  }).observe(gecis);
  const ilerleme = $('.ilerleme');
  if (ilerleme) {
    const o = okunan(), hep = $$('.icindekiler a'), bit = hep.filter(a => o.includes(a.getAttribute('href')));
    bit.forEach(a => { a.classList.add('okundu'); const s = document.createElement('span'); s.className = 'okundu'; s.textContent = 'Okundu'; a.querySelector('h2').after(s); });
    if (bit.length) { ilerleme.textContent = bit.length === hep.length ? 'Rehberin tamamını okudunuz.' : `${hep.length} bölümün ${bit.length} tanesini okudunuz.`; ilerleme.hidden = false; }
  }
  // İlk gün: okunan adımın saati ve gökyüzü pencerede görünür
  if ($('.ilkgun')) {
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
  }

  if (!$('.klavye')) return;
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
  addEventListener('keydown', o => { if (o.target.closest?.('input')) return; const l = isi[o.code === 'ShiftRight' ? 'ShiftLeft' : o.code]; if (l && !o.ctrlKey && !o.metaKey && !o.altKey) goster(l); });
})();

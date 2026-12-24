// HungerMan web sitesi: gün döngüsü, meşale ışığı, büyütülen kareler, menü ve korlar
const az = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (s, k = document) => k.querySelector(s), $$ = (s, k = document) => [...k.querySelectorAll(s)];
const sinir = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

// Ekrana girince belirme
const goz = new IntersectionObserver(l => l.forEach(e => { if (e.isIntersecting) { e.target.classList.add('geldi'); goz.unobserve(e.target); } }), { threshold: .15 });
$$('.gel').forEach(e => goz.observe(e));

// ---- Gün döngüsü: kaydırma oranı saati, kareleri ve ihtiyaç halkalarını sürer ----
const gun = $('.gun'), kareler = $$('.kare', gun), anlar = $$('.an', gun), saat = $('.saat', gun), ust = $('.ust');
const SAATLER = [6, 12, 18, 20, 24];                  // her karenin saati (son kare: Kanlı Ay)
// Öğlen acıkılır, akşam sofrasında doyulur; Kanlı Ay'da can azalır. Oyundaki gibi can %20, açlık ve su %30 altında yanıp söner
const HALKA = { can: [100, 100, 96, 88, 18], aclik: [82, 26, 94, 76, 58], su: [90, 44, 88, 70, 52] }, ISI = [36.6, 37.2, 35.7, 36.6, 36.3];
const derece = $('.derece', gun), dereceYazi = $('b', derece), isiAd = $('.isiad', gun);
let an = 0;   // günün kaçıncı anı
const halkalar = Object.fromEntries($$('.halka', gun).map(h => [h.dataset.ad, h]));
const ara = (l, t) => { const i = Math.min(l.length - 2, Math.floor(t)), u = t - i; return l[i] + (l[i + 1] - l[i]) * u; };

function gunCiz() {
  const r = gun.getBoundingClientRect(), yol = r.height - innerHeight;
  if (r.top > innerHeight || r.bottom < 0) return;
  const t = sinir(-r.top / yol) * (kareler.length - 1);
  // Her durakta kısa bekleme: geçiş iki durak arasının orta bölümünde olur
  const i = Math.min(kareler.length - 2, Math.floor(t)), g = sinir((t - i - .3) / .4), yum = g * g * (3 - 2 * g);
  kareler.forEach((k, n) => { if (n <= (t > 0 ? Math.round(t) + 1 : 0)) k.classList.add('hazir'); k.style.opacity = n <= i ? 1 : n === i + 1 ? yum : 0; });
  const d = Math.round(ara(SAATLER, t) * 60 / 5) * 5;
  saat.textContent = String(Math.floor(d / 60) % 24).padStart(2, '0') + ':' + String(d % 60).padStart(2, '0');
  const su = an = Math.round(t);
  anlar.forEach((a, n) => a.classList.toggle('acik', n === su));
  gun.classList.toggle('kanli', su === kareler.length - 1);
  for (const ad in HALKA) { const v = Math.round(ara(HALKA[ad], t)); halkalar[ad].style.setProperty('--d', v); halkalar[ad].classList.toggle('az', v <= (ad === 'can' ? 20 : 30)); }
  // Isı oyunda derecedir; 36 altında üşünür, kalp alttan buz tutar
  const isi = ara(ISI, t), soguk = isi < 36;
  derece.style.setProperty('--o', sinir((isi - 34.5) / 4)); derece.style.setProperty('--r', soguk ? '#9fd2ff' : isi > 37.9 ? '#ff9a5c' : '#f7ecd6');
  dereceYazi.textContent = isi.toFixed(1).replace('.', ',') + '°C'; isiAd.textContent = soguk ? 'Isı: üşüme' : 'Isı';
  halkalar.can.style.setProperty('--buz', isi < 36.2 ? .12 + .88 * sinir((36.2 - isi) / 1.7) : 0);
}

let bekliyor = false;
function kaydi() {
  bekliyor = false;
  ust.classList.toggle('dolu', scrollY > innerHeight * .7);
  gunCiz();
  if (!az && scrollY < innerHeight) giris.style.translate = `0 ${scrollY * .28}px`;
}
const giris = $('.giris .fon');
addEventListener('scroll', () => { if (!bekliyor) { bekliyor = true; requestAnimationFrame(kaydi); } }, { passive: true });
addEventListener('resize', kaydi);
kaydi();

// ---- Meşale ışığı ve havadaki pikseller (kor.js) ----
mesaleTut($$('.kat'), az);
const HAVA = [['#fff3c4', '#f7ecd6'], null, ['#ffcf6e', '#ff9a4c'], ['#d8ff7a', '#a8e860'], ['#ff5a3c', '#8a2a1c', '#ff8a5c']];   // polen, öğle boş, gün batımı, ateşböcekleri, Kanlı Ay külü
if (!az) { korSal($('#korlar'), () => ['#ffcf6e', '#e8a33d', '#ff7a3c']); korSal($('.hava'), () => HAVA[an], { adet: 46, hiz: .45, yon: () => an === 4 ? -1 : 1 }); }

// ---- Liman dedikoduları: harf harf söylenir ----
const DEDI = [
  'Geçen dolunayda ormana giden oduncuyu gören var mı?', 'Mağarada bir kaya gördüm. Döndüğümde yerinde yoktu.', 'Dipte bir taht varmış. Boş değilmiş.',
  'Denizin suyu içilir diyen kaptanı bir daha görmedik.', 'Meşaleni söndürme. Işığın bittiği yerde biri duruyor.', 'Ekmeğim çantamdaydı. Sonra bir tıkırtı duydum.',
  'O koku geldiğinde çakmağını çıkaran arkadaşımın kaşları hâlâ çıkmadı.', 'Ufuk kızarınca hiçbir kaptan demir almıyor.', 'Çöldeki tapınağın kapısı açıkmış. Kim açmış?',
  'Tavandan toz dökülüyorsa yukarı bakma. Koş.', 'Muhafızın yanında birine vurma. Ben bir kez denedim.',
  'Kapının sürgüsü içerideymiş. Peki onu kim kapattı?', 'Günlüğümün son sayfası boş. Oraya inenler yazmaya vakit bulamadı.', 'Madende yalnızdım. Araba kendi kendine geldi.',
];
const fis = $('.fisilti'), fisP = $('p', fis); let dNo = 0, yaz = 0;
$('button', fis).onclick = () => {
  clearInterval(yaz); const s = DEDI[dNo = (dNo + 1) % DEDI.length]; if (az) { fisP.textContent = s; return; }
  let n = 0; fisP.setAttribute('aria-busy', 'true'); yaz = setInterval(() => { fisP.textContent = s.slice(0, ++n); if (n >= s.length) { clearInterval(yaz); fisP.removeAttribute('aria-busy'); } }, 26);
};

// ---- Dünya kareleri: tıklanınca tam ekran açılır, oklarla gezilir ----
const buyuk = $('.buyuk'), bResim = $('img', buyuk), kartlar = $$('.serit li'); let kacinci = 0;
function buyut(n) {
  kacinci = (n + kartlar.length) % kartlar.length; const k = kartlar[kacinci], i = $('img', k);
  bResim.src = i.dataset.tam || i.src; bResim.alt = i.alt; $('p', buyuk).textContent = $('h3', k).textContent; if (!buyuk.open) buyuk.showModal();
}
kartlar.forEach((k, n) => { const d = document.createElement('button'); d.type = 'button'; d.className = 'ac'; d.setAttribute('aria-label', $('h3', k).textContent + ' karesini büyüt'); d.onclick = () => buyut(n); k.append(d); });
$('.geri', buyuk).onclick = () => buyut(kacinci - 1); $('.ileri', buyuk).onclick = () => buyut(kacinci + 1); $('.kapat', buyuk).onclick = () => buyuk.close();
buyuk.addEventListener('click', o => { if (o.target === buyuk) buyuk.close(); });
buyuk.addEventListener('keydown', o => { const y = { ArrowLeft: -1, ArrowRight: 1 }[o.key]; if (y) { o.preventDefault(); buyut(kacinci + y); } });

// ---- Girişte fareyle kayan manzara ----
if (!az) $('.giris').addEventListener('pointermove', o => { const i = $('img', giris); i.style.transform = `translate(${(.5 - o.clientX / innerWidth) * 26}px, ${(.5 - o.clientY / innerHeight) * 16}px)`; i.style.transition = 'transform .5s ease-out'; });

// Dünya şeridi: ileri / geri düğmeleri ve kaçıncı karede olunduğu
{
  const serit = $('.serit'), ok = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 5h3v2h2v2h2V7h2V5h3v2h-2v2h-2v2H6V9H4V7H2z"/></svg>', kutu = document.createElement('div');
  kutu.className = 'yonler';
  kutu.innerHTML = `<button type="button" aria-label="Önceki yer">${ok}</button><span></span><button type="button" aria-label="Sonraki yer">${ok}</button>`;
  $('#dunya .bas').append(kutu);
  const [geri, ileri] = $$('button', kutu), say = $('span', kutu), adim = () => kartlar[1].offsetLeft - kartlar[0].offsetLeft;
  const yenile = () => {
    const son = serit.scrollLeft + serit.clientWidth >= serit.scrollWidth - 4;
    say.textContent = `${son ? kartlar.length : Math.round(serit.scrollLeft / adim()) + 1} / ${kartlar.length}`;
    geri.disabled = serit.scrollLeft < 4; ileri.disabled = son;
  };
  const git = y => serit.scrollBy({ left: y * adim(), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  geri.onclick = () => git(-1); ileri.onclick = () => git(1);
  serit.addEventListener('scroll', yenile, { passive: true }); addEventListener('resize', yenile); yenile();
}

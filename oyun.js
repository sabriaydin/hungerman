// HungerMan web sitesi: gün döngüsü, meşale ışığı, boss seçimi, korlar ve zemin
const az = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (s, k = document) => k.querySelector(s), $$ = (s, k = document) => [...k.querySelectorAll(s)];
const sinir = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

// Ekrana girince belirme
const goz = new IntersectionObserver(l => l.forEach(e => { if (e.isIntersecting) { e.target.classList.add('geldi'); goz.unobserve(e.target); } }), { threshold: .15 });
$$('.gel').forEach(e => goz.observe(e));

// ---- Gün döngüsü: kaydırma oranı saati, kareleri ve ihtiyaç halkalarını sürer ----
const gun = $('.gun'), kareler = $$('.kare', gun), anlar = $$('.an', gun), saat = $('.saat', gun), ust = $('.ust');
const SAATLER = [6, 12, 18, 20, 24];                  // her karenin saati (son kare: Kanlı Ay)
const HALKA = { can: [100, 100, 92, 74, 28], aclik: [100, 78, 54, 40, 22], su: [100, 62, 46, 38, 30], isi: [70, 96, 74, 46, 38] };
const halkalar = Object.fromEntries($$('.halka', gun).map(h => [h.dataset.ad, h]));
const ara = (l, t) => { const i = Math.min(l.length - 2, Math.floor(t)), u = t - i; return l[i] + (l[i + 1] - l[i]) * u; };

function gunCiz() {
  const r = gun.getBoundingClientRect(), yol = r.height - innerHeight;
  if (r.top > innerHeight || r.bottom < 0) return;
  const t = sinir(-r.top / yol) * (kareler.length - 1);
  // Her durakta kısa bekleme: geçiş iki durak arasının orta bölümünde olur
  const i = Math.min(kareler.length - 2, Math.floor(t)), g = sinir((t - i - .3) / .4), yum = g * g * (3 - 2 * g);
  kareler.forEach((k, n) => { k.style.opacity = n <= i ? 1 : n === i + 1 ? yum : 0; });
  const d = Math.round(ara(SAATLER, t) * 60 / 5) * 5;
  saat.textContent = String(Math.floor(d / 60) % 24).padStart(2, '0') + ':' + String(d % 60).padStart(2, '0');
  const su = Math.round(t);
  anlar.forEach((a, n) => a.classList.toggle('acik', n === su));
  gun.classList.toggle('kanli', su === kareler.length - 1);
  for (const ad in HALKA) { const v = Math.round(ara(HALKA[ad], t)); halkalar[ad].style.setProperty('--d', v); halkalar[ad].firstElementChild.textContent = v; }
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

// ---- Meşale: ışık imleci izler, imleç yokken kendiliğinden gezinir ----
const katlar = $$('.kat').map(e => ({ e, x: .62, y: .48, hx: .62, hy: .48, elle: 0, gorunur: false }));
katlar.forEach(k => {
  new IntersectionObserver(l => { k.gorunur = l[0].isIntersecting; }).observe(k.e);
  k.e.addEventListener('pointermove', o => { const r = k.e.getBoundingClientRect(); k.hx = (o.clientX - r.left) / r.width; k.hy = (o.clientY - r.top) / r.height; k.elle = performance.now(); });
});
function mesale(z) {
  for (const k of katlar) {
    if (!k.gorunur) continue;
    if (!k.elle || z - k.elle > 4000) { k.hx = .6 + Math.sin(z / 2300) * .26; k.hy = .47 + Math.sin(z / 1500 + 1) * .16; }
    k.x += (k.hx - k.x) * .12; k.y += (k.hy - k.y) * .12;
    const tit = 24 + Math.sin(z / 90) * .5 + Math.sin(z / 37) * .35;   // alevin titremesi
    k.e.style.setProperty('--x', (k.x * 100).toFixed(2) + '%'); k.e.style.setProperty('--y', (k.y * 100).toFixed(2) + '%'); k.e.style.setProperty('--cap', tit.toFixed(2) + 'vmax');
  }
  requestAnimationFrame(mesale);
}
if (az) katlar.forEach(k => k.e.style.setProperty('--cap', '60vmax')); else requestAnimationFrame(mesale);

// ---- Bosslar ----
const BOSSLAR = [
  { ad: 'Firavun', g: 'firavun', can: 140, yer: 'Çöl Tapınağı', is: '#7a5512', y: 'Kumların altındaki tapınakta, kilitli Firavun Sandığı’nın başında bekler.' },
  { ad: 'Buz Büyücüsü', g: 'buzbuyucu', can: 150, yer: 'Buzul Kulesi', is: '#1d5577', y: 'Donmuş ormanın ortasındaki kulenin sahibidir. Kuleye varmadan önce soğuğu yenmeniz gerekir.' },
  { ad: 'Haydut Reisi', g: 'reis', can: 150, yer: 'Haydut Kampı', is: '#7c1f17', y: 'Çitlerle çevrili kampını adamlarıyla birlikte korur. Yalnız gelen yolcuyu sever.' },
  { ad: 'Taş Muhafız', g: 'muhafiz', can: 180, yer: 'Derin zindan', is: '#12605a', y: 'Yerin çok altında, hareketsiz bir heykel sanılır. Ta ki salona adım atana dek.' },
  { ad: 'Kül Devi', g: 'kuldev', can: 260, yer: 'Lanetli Ada', is: '#8a3208', y: 'Okyanusun ortasındaki kadim geçidin bekçisidir. Geçidin ardında Yeraltı Diyarı vardır.' },
];
const secim = $('.secim'), fig = $('.figur img'), bAd = $('#bossAd'), bYer = $('#bossYer'), bYazi = $('#bossYazi'), bCan = $('.canbar span'), bosB = $('.boss');
const EN_CAN = Math.max(...BOSSLAR.map(q => q.can));
function bossSec(n) {
  const b = BOSSLAR[n];
  $$('button', secim).forEach((d, i) => d.setAttribute('aria-pressed', i === n));
  fig.src = `gorsel/canli/${b.g}.png`; fig.alt = b.ad;
  fig.classList.remove('gir'); void fig.offsetWidth; fig.classList.add('gir');
  bAd.textContent = b.ad; bYer.textContent = `${b.yer}, ${b.can} can`; bYazi.textContent = b.y;
  bosB.style.setProperty('--is', b.is);
  bCan.style.width = '0'; requestAnimationFrame(() => requestAnimationFrame(() => { bCan.style.width = (b.can / EN_CAN * 100) + '%'; }));
}
BOSSLAR.forEach((b, n) => { const d = document.createElement('button'); d.type = 'button'; d.textContent = b.ad; d.onclick = () => bossSec(n); secim.append(d); });
bossSec(0);
if (!az) bosB.addEventListener('pointermove', o => bosB.style.setProperty('--mx', (o.clientX / innerWidth * 2 - 1).toFixed(3)));

// ---- Girişte yükselen piksel korlar ve fareyle kayan manzara ----
if (!az) {
  const tv = $('#korlar'), c = tv.getContext('2d'); let w, h, acik = true;
  const boy = () => { w = tv.width = innerWidth; h = tv.height = tv.offsetHeight; }; boy(); addEventListener('resize', boy);
  const R = ['#ffcf6e', '#e8a33d', '#ff7a3c'];
  const kor = () => ({ x: Math.random() * w, y: h + Math.random() * h * .5, v: 22 + Math.random() * 50, b: 3 + (Math.random() * 3 | 0) * 2, f: Math.random() * 6, r: R[Math.random() * 3 | 0] });
  const ks = Array.from({ length: Math.min(70, innerWidth / 18 | 0) }, () => { const k = kor(); k.y = Math.random() * h; return k; });
  new IntersectionObserver(l => { const o = acik; acik = l[0].isIntersecting; if (acik && !o) { son = performance.now(); requestAnimationFrame(ciz); } }).observe(tv);
  let son = performance.now();
  function ciz(z) {
    if (!acik) return;
    const dt = Math.min(.05, (z - son) / 1000); son = z; c.clearRect(0, 0, w, h);
    ks.forEach((k, i) => {
      k.y -= k.v * dt; const x = k.x + Math.sin(z / 900 + k.f) * 16;
      c.globalAlpha = sinir(k.y / h * 1.3) * (.55 + .45 * Math.sin(z / 160 + k.f)); c.fillStyle = k.r;
      c.fillRect(Math.round(x / 2) * 2, Math.round(k.y / 2) * 2, k.b, k.b);
      if (k.y < -10) ks[i] = kor();
    });
    requestAnimationFrame(ciz);
  }
  requestAnimationFrame(ciz);
  $('.giris').addEventListener('pointermove', o => { const i = $('img', giris); i.style.transform = `translate(${(.5 - o.clientX / innerWidth) * 26}px, ${(.5 - o.clientY / innerHeight) * 16}px)`; i.style.transition = 'transform .5s ease-out'; });
}

// ---- Alttaki çimen ve toprak zemin: 16 piksellik bloklar ----
(function zemin() {
  const tv = $('#zemin'), c = tv.getContext('2d'), n = Math.ceil(tv.offsetWidth / 4); tv.width = n; tv.height = 24;
  const CIM = ['#5fa03a', '#4f8f30', '#6cb045', '#457f2a'], TOP = ['#7a5230', '#6b4628', '#855c38', '#5d3c22'];
  for (let x = 0; x < n; x++) { const s = 5 + (Math.random() * 3 | 0); for (let y = 0; y < 24; y++) { const l = y < s ? CIM : TOP; c.fillStyle = l[Math.random() * 4 | 0]; c.fillRect(x, y, 1, 1); } }
})();

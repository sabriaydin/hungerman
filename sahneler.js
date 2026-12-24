// HungerMan web sitesi: üç boyutlu bölümler (canlılar, bosslar ve en alttaki geçit)
'use strict';
(() => {
  // ---------- Kaideler: oyunun bloklarından küçük zeminler ----------
  // [üst renk, yan renk, seçenek üst rengi, süs]
  const ZEMIN = {
    cimen: [0x62944a, 0x7a5230, 0x588842, 'ot'], tayga: [0x55803f, 0x6b4a2e, 0x4c7538, 'tas'], kum: [0xe0cd92, 0xcdb778, 0xd6c184, 'kumtasi'], kar: [0xf0f6fa, 0x8a6a4c, 0xe2ecf4, 'kar'],
    buz: [0xa9d8f0, 0x86bcdc, 0xeaf4fa, 'kar'], bambu: [0x62a23c, 0x7a5230, 0x74b046, 'bambu'], tas: [0x8b8f8c, 0x777b79, 0x7a8a6a, 'sutun'], toprak: [0x7f5a38, 0x6a482c, 0x76a04c, 'sandik'],
    mezar: [0x5a6b45, 0x59422c, 0x66594a, 'tas'], derin: [0x4a4654, 0x3c3846, 0x55505f, 'ametist'], lav: [0x3a3238, 0x2c262c, 0xff6a10, 'obsidyen'], obsidyen: [0x2a2a34, 0x1e1e28, 0x343440, 'obsidyen'], sonbahar: [0x8a8a3c, 0x7a5230, 0xb8702c, 'ot'],
  };
  const ton = (h, k) => [16, 8, 0].reduce((s, b) => s | Math.min(255, Math.round((h >> b & 255) * k)) << b, 0);
  function kaide(tur, r, olcek = 1, tohum = 7) {
    r /= olcek; const [ust, yan, sec, sus] = ZEMIN[tur], R = HM.rast(tohum * 977 + r * 13), l = [], n = Math.ceil(r);
    const blok = (x, y, z, b, e, d, renk, u) => l.push([x, y, z, x + b, y + e, z + d, renk, u]);
    for (let x = -n; x < n; x++) for (let z = -n; z < n; z++) {
      const u = Math.hypot(x + .5, z + .5); if (u > r + R() * .5 - .2) continue;
      const s = R() < (tur === 'lav' ? .42 : .17), t = .94 + R() * .1, lav = tur === 'lav' && s && u > 1.1;
      blok(x, -1, z, 1, lav ? .88 : 1, 1, ton(yan, t), lav ? sec : ton(s && tur !== 'lav' ? sec : ust, t));
      if (u < r * .62 && R() < .8) blok(x, -2 + R() * .35, z, 1, 1, 1, ton(yan, .8 * t));
    }
    // Süsler yalnız arkada ve yanda durur; öndeki canlıyı kapatmaz
    const yer = (a, u) => [Math.round(Math.sin(a) * u - .5), Math.round(Math.cos(a) * u - .5)], arka = [-1.15, .95, .1, -2, 1.9].map(a => yer(a, r * .78));
    const [a, b, c, d] = arka;
    if (sus === 'ot') { for (const [x, z] of arka) for (let i = 0; i < 4; i++) { const p = x + R() * .8, q = z + R() * .8, h = .18 + R() * .28; blok(p, 0, q, .07, h, .07, ton(0x64954a, .8 + R() * .4)); } const [x, z] = b; blok(x + .4, 0, z + .4, .06, .45, .06, 0x4c8a30); blok(x + .31, .42, z + .31, .24, .12, .24, tur === 'sonbahar' ? 0xe07a2a : 0xf2d43a); }
    if (sus === 'tas') { blok(a[0], 0, a[1], .8, .55, .75, 0x84868a); blok(a[0] + .5, 0, a[1] - .4, .5, .28, .45, 0x74767a); blok(b[0], 0, b[1], .6, .35, .6, 0x7c7e82); }
    if (sus === 'kumtasi') { blok(a[0], 0, a[1], 1, 1, 1, 0xd8c384, 0xe6d49c); blok(a[0] + .1, 1, a[1] + .1, .8, .6, .8, 0xc9b270); blok(b[0], 0, b[1], 1, .5, 1, 0xd8c384, 0xe6d49c); }
    if (sus === 'kar') { blok(a[0], 0, a[1], 1, 1, 1, 0x9ccbe6, 0xf2f8fb); blok(b[0], 0, b[1], 1, .4, 1, 0xe8f1f6); blok(c[0], 0, c[1], 1, .25, 1, 0xeff6fa); }
    if (sus === 'bambu') for (const [x, z] of [a, b, d]) for (let i = 0; i < 2; i++) { const p = x + .15 + i * .45, q = z + R() * .6, h = 1.6 + R() * 1.2; for (let y = 0; y < h; y += .5) blok(p, y, q, .16, .48, .16, ton(0x7fb23e, .9 + R() * .2)); blok(p - .2, h * .7, q + .04, .5, .1, .08, 0x5c9a30); }
    if (sus === 'sutun') { for (const [x, z, h] of [[...a, 2.4], [...b, 1.2]]) { blok(x, 0, z, 1, .3, 1, 0x7c807e); blok(x + .15, .3, z + .15, .7, h, .7, 0x8f9390); if (h > 2) blok(x, h + .3, z, 1, .3, 1, 0x7c807e, 0x6f8a58); } }
    if (sus === 'sandik') { blok(a[0], 0, a[1], 1, 1, 1, 0x9a6c3a, 0xa87a46); blok(a[0] - .03, .62, a[1] - .03, 1.06, .1, 1.06, 0x5a3a1e); blok(b[0] + .1, 0, b[1] + .1, .8, .95, .8, 0x7a4e28, 0x8a5c32); blok(b[0] + .06, .25, b[1] + .06, .88, .1, .88, 0x4c4c50); blok(b[0] + .06, .65, b[1] + .06, .88, .1, .88, 0x4c4c50); }
    if (sus === 'ametist') for (const [x, z] of [a, b]) { blok(x, 0, z, 1, .35, 1, 0x3a3644); [[.35, .3, 1.15, .28], [.05, .55, .7, .22], [.68, .15, .8, .2]].forEach(([p, q, h, g]) => blok(x + p, .3, z + q, g, h, g, 0x8e3ae0, 0xb47af0)); }
    if (sus === 'obsidyen') for (const [x, z, h] of [[...a, 2.6], [...b, 1.5]]) { blok(x, 0, z, 1, h, 1, 0x1c1526, 0x2a2038); blok(x + .25, h, z + .25, .5, .5, .5, 0x1c1526); }
    return olcek === 1 ? l : l.map(q => q.map((v, i) => i < 6 ? v * olcek : v));
  }

  // ---------- Sürüklenerek döndürülen sahne ----------
  class Vitrin {
    constructor(kutu, ayar) {
      this.k = kutu; this.tv = kutu.querySelector('canvas'); this.ayar = ayar; this.c = null; this.sars = 0; this.sira = 0;
      try { this.s = new HM.Sahne(this.tv, ayar.isik); } catch { kutu.classList.add('duz'); return; }
      this.tvYaw = 0; this.ekYaw = 0; this.ekPitch = 0; this.dokun = -9e9; this.acik = false; const tv = this.tv; let on = null;
      tv.addEventListener('pointerdown', o => { on = [o.clientX, o.clientY]; tv.setPointerCapture(o.pointerId); tv.classList.add('tutulu'); });
      tv.addEventListener('pointermove', o => { if (!on) return; this.ekYaw += (o.clientX - on[0]) * .011; this.ekPitch = sinir(this.ekPitch + (o.clientY - on[1]) * .005, -.14, .75); on = [o.clientX, o.clientY]; this.dokun = performance.now(); this.tek(); });
      const birak = () => { on = null; tv.classList.remove('tutulu'); }; tv.addEventListener('pointerup', birak); tv.addEventListener('pointercancel', birak);
      tv.addEventListener('keydown', o => { const y = { ArrowLeft: -1, ArrowRight: 1 }[o.key]; if (y) { o.preventDefault(); this.ekYaw += y * .3; this.dokun = performance.now(); this.tek(); } });
      new IntersectionObserver(l => { const e = this.acik; this.acik = l[0].isIntersecting; if (this.acik && !e) { this.son = performance.now(); this.don(); } }, { rootMargin: '10%' }).observe(tv);
      addEventListener('resize', () => this.tek());
    }
    async goster(b) {
      const sira = ++this.sira; this.k.classList.add('bekle');
      if (!this.s) { const i = this.k.querySelector('img'); i.src = `gorsel/canli/${b.g}.webp`; i.alt = b.ad; return; }
      const c = await this.s.canli(b.g).catch(() => null); if (!c || sira !== this.sira) return;
      const [a, u] = c.kutu, boy = u[1] - a[1], en = Math.max(u[0] - a[0], u[2] - a[2]), s = this.s, olcek = sinir(Math.max(boy, en) / 2, .28, 1), r = sinir(en * .55 + .8 * olcek, 1.95 * olcek, 2.6);
      c.parla = b.parla || 0; c.no = 3.1; this.c = c; this.b = b; s.liste = [c]; s.zeminKur(kaide(b.zemin, r, olcek), b.zemin === 'lav' ? 1.5 : b.zemin === 'derin' ? .7 : 0);
      const ust = Math.max(boy + (b.ucar || 0), .5); this.boy = boy; this.ust = ust; this.en = en; this.r = r; s.menzil = Math.max(ust * .75, r) * 1.2 + olcek; s.golgeMerkez = [0, ust * .35, 0];
      c.vurunca = () => { if (!az) this.sars = 1; }; this.ekYaw = 0; this.ekPitch = 0; this.basla = performance.now(); this.k.classList.remove('bekle'); this.tv.setAttribute('aria-label', `${b.ad}, üç boyutlu model. Ok tuşlarıyla döndürülür.`); this.tek();
    }
    saldir() { if (this.c && !az) HAREKET.saldir(this.c, performance.now() / 1000); }
    tek() { if (az || !this.donuyor) this.kare(performance.now()); }
    don() { if (this.donuyor || az) { this.tek(); return; } this.donuyor = true; const f = z => { if (!this.acik) { this.donuyor = false; return; } this.kare(z); requestAnimationFrame(f); }; requestAnimationFrame(f); }
    kare(z) {
      const s = this.s, c = this.c; if (!s || !c) return; const dt = Math.min(.05, Math.max(0, (z - (this.son || z)) / 1000)), t = az ? 2 : z / 1000; this.son = z;
      const bos = az ? 0 : sinir((z - this.dokun - 2500) / 2500), gir = az ? 1 : sinir((z - this.basla) / 700), g = 1 - (1 - gir) ** 3;
      const en = this.tv.clientWidth / Math.max(1, this.tv.clientHeight), alt = Math.min(1.5, .75 * this.ust + .1), pay = this.ayar.pay * Math.min(1, this.ust / 1.6), dik = this.ust + pay + alt, yat = this.r * 2.7;
      s.yaw = (this.b.yaw ?? this.ayar.yaw) + this.ekYaw + Math.sin(t * .35) * .16 * bos - (1 - g) * 1.4; s.pitch = .14 + this.ekPitch; s.uzak = Math.max(dik, yat / en) / 2 / Math.tan(s.fov / 2) + this.r * .7;
      this.sars *= Math.exp(-dt * 7); const q = this.sars * .07 * Math.sin(z / 16); s.hedef = [q, (this.ust + pay - alt) * .5 + q * .6, 0];
      // Baş, kamera yan ya da öndeyken izleyene döner; arkaya geçilince önüne bakar
      let b = Math.atan2(Math.sin(-s.yaw), Math.cos(-s.yaw)); b = Math.abs(b) > 2 ? 0 : b * .75; this.bakis = (this.bakis ?? b) + (b - (this.bakis ?? b)) * Math.min(1, dt * 5 + (az ? 1 : 0));
      HAREKET.canlandir(c, t, dt, 0, this.bakis); s.ciz();
    }
  }

  const dugmeler = (kap, liste, sec, ic) => liste.map((b, n) => { const d = document.createElement('button'); d.type = 'button'; ic ? d.append(...ic(b)) : d.textContent = b.ad; if (b.yeni) { const y = document.createElement('em'); y.className = 'yeni'; y.textContent = 'Yeni'; d.append(y); } d.onclick = () => sec(n); kap.append(d); return d; });
  const SICAK = { gunes: [2.7, 2.2, 1.6], ust: [.5, .56, .74], alt: [.42, .32, .24] };

  // ---------- Bosslar ----------
  // Kolaydan zora sıralıdır
  const BOSSLAR = [
    { ad: 'Firavun', g: 'firavun', yaw: -.5, yer: 'Çöl Tapınağı', is: '#7a5512', zemin: 'kum', y: 'Kumların altındaki tapınakta, kilitli Firavun Sandığı’nın başında bekler.' },
    { ad: 'Buz Büyücüsü', g: 'buzbuyucu', yaw: -.5, yer: 'Buzul Kulesi', is: '#1d5577', zemin: 'kar', y: 'Donmuş ormanın ortasındaki kulenin sahibidir. Kuleye varmadan önce soğuğu yenmeniz gerekir.' },
    { ad: 'Haydut Reisi', g: 'reis', yaw: -.45, yer: 'Haydut Kampı', is: '#7c1f17', zemin: 'toprak', y: 'Çitlerle çevrili kampını adamlarıyla birlikte korur. Yalnız gelen yolcuyu sever.' },
    { ad: 'Taş Muhafız', g: 'muhafiz', yer: 'Bekçi salonu', is: '#12605a', zemin: 'tas', parla: 1.8, y: 'Sütunlu bir salonda hareketsiz bir heykel sanılır. Ta ki arkasındaki mühürlü geçide yürüyene dek.' },
    { ad: 'Kül Devi', g: 'kuldev', yer: 'Lanetli Ada', is: '#8a3208', zemin: 'lav', parla: 1.8, y: 'Okyanusun ortasındaki kadim geçidin bekçisidir. Geçidin ardında Yeraltı Diyarı vardır.' },
    { ad: 'Mağara Bekçisi', g: 'magarabekci', yer: 'Bekçi salonu', is: '#4a2478', zemin: 'derin', parla: 1.6, y: 'Derinliğe inen yolu tutar. Göğsünde bir şey atıyor. Onu alan geçer.' },
    { ad: 'Dip Hükümdarı', g: 'diphukumdari', yeni: 1, yaw: -.45, yer: 'Derinlik tahtı', is: '#1d3f4a', zemin: 'obsidyen', parla: 1.4, y: 'En dipteki tahtın sahibidir. Gölgeye karışır, yanınızda belirir ve çığlığıyla tavanı başınıza indirir.' },
  ];
  const bosB = $('.boss'), bV = new Vitrin($('.boss .figur'), { pay: .55, yaw: .5, isik: { ...SICAK, fov: .38 } });
  function bossSec(n) {
    const b = BOSSLAR[n]; bD.forEach((d, i) => d.setAttribute('aria-pressed', i === n)); bV.goster(b);
    $('#bossAd').textContent = b.ad; $('#bossYer').textContent = b.yer; $('#bossYazi').textContent = b.y; bosB.style.setProperty('--is', b.is);
  }
  const bD = dugmeler($('.secim'), BOSSLAR, bossSec), vur = $('#saldir'); vur.onclick = () => bV.saldir(); if (az || !bV.s) vur.hidden = true;

  // ---------- Canlılar ----------
  // Gruplar ve içindekiler kolaydan zora / tehlikeliye doğru sıralıdır
  const CANLILAR = {
    Çiftlik: [
      { ad: 'Tavuk', g: 'tavuk', zemin: 'cimen', yer: 'Çayır ve ormanlar', y: 'Yüksekten düşse de kanat çırparak yumuşak iner.' },
      { ad: 'Hindi', g: 'hindi', zemin: 'sonbahar', yer: 'Çayır ve orman', y: 'Kalabalık sofraların tek başına çözümü.' },
      { ad: 'Kaz', g: 'kaz', zemin: 'cimen', yer: 'Göl kıyıları', y: 'Yumurtası da tüyü de işe yarar.' },
      { ad: 'Ördek', g: 'ordek_0', zemin: 'cimen', yer: 'Nehir, göl ve bataklık', y: 'Ürkerse uçar gider. Beslerseniz kalır.' },
      { ad: 'Koyun', g: 'koyun', zemin: 'cimen', yer: 'Çayır ve ormanlar', y: 'Yünü olmadan yatak da olmaz.' },
      { ad: 'İnek', g: 'inek', zemin: 'cimen', yer: 'Çayır ve ormanlar', y: 'Süt, kaymak, peynir. Mutfağın yarısı ondan çıkar.' },
      { ad: 'Domuz', g: 'domuz', zemin: 'toprak', yer: 'Çayır ve orman', y: 'Tarladan ne artarsa yer.' },
      { ad: 'Keçi', g: 'keci', zemin: 'tas', yer: 'Dağlar ve yalıyarlar', y: 'Sizin çıkamadığınız kayaya o çoktan çıkmıştır.' },
      { ad: 'Manda', g: 'manda', zemin: 'cimen', yer: 'Bataklık', y: 'Bataklıkta acele etmeyen tek canlı.' },
      { ad: 'Deve', g: 'deve', zemin: 'kum', yer: 'Çöl', y: 'Çölün sıcağından etkilenmeyen tek yolcu.' },
      { ad: 'Eşek', g: 'esek', zemin: 'cimen', yer: 'Savan ve bozkır', y: 'Heybeyi takın, yükün yarısını ona bırakın.' },
      { ad: 'Lama', g: 'lama', zemin: 'tas', yer: 'Dağlar ve alp çayırı', y: 'Sırtında desenli örtüsüyle gezer. Canını sıkarsanız tükürür.' },
      { ad: 'Kedi', g: 'kedi_0', zemin: 'cimen', yer: 'Çayır ve ormanlar', y: 'Balıkla dost olur, ondan sonra sizi izler.' },
      { ad: 'At', g: 'at_0', zemin: 'cimen', yer: 'Çayır ve bozkır', y: 'Birkaç kez yere yapışacaksınız. Buna değer.' },
      { ad: 'Arı', g: 'ari', zemin: 'cimen', ucar: .6, yer: 'Kovanların çevresi', y: 'Balını almadan önce kovanın altına bir ateş yakın.' },
      { ad: 'Köpek', g: 'kopek', zemin: 'cimen', yer: 'Evcilleşen kurt', y: 'Dün sürünüzün peşindeydi. Bugün başında bekliyor.' },
    ],
    Yaban: [
      { ad: 'Kaplumbağa', g: 'kaplumbaga', zemin: 'kum', yer: 'Kumsal ve mangrov', y: 'Hiçbir yere yetişmeye çalışmıyor.' },
      { ad: 'Penguen', g: 'penguen', zemin: 'buz', yer: 'Buzul kıyıları', y: 'Yalpalayan bir kalabalık. Balığınızı saklayın.' },
      { ad: 'Fok', g: 'fok', zemin: 'buz', yer: 'Karlı kıyılar', y: 'Karada ağırdır. Balık uzatırsanız yanınızdan ayrılmaz.' },
      { ad: 'Tavşan', g: 'tavsan', zemin: 'cimen', yer: 'Çayır, orman ve çöl', y: 'Küçük, hızlı ve hep tetikte. İlk gününüzün olası akşam yemeği.' },
      { ad: 'Papağan', g: 'papagan', zemin: 'bambu', yer: 'Yağmur ve bambu ormanı', y: 'Ağaçtan ağaca uçar. Elinizde tohum görürse yanınıza iner.' },
      { ad: 'Karga', g: 'karga', zemin: 'mezar', yer: 'Orman, kıyı ve mezarlık', y: 'Mezarlıktaki ağacın dalından sizi sayar.' },
      { ad: 'Baykuş', g: 'baykus', zemin: 'tayga', yer: 'Geceleri ormanlar', y: 'Geceleri sesini duyarsınız. Onun sizi gördüğü kesindir.' },
      { ad: 'Tilki', g: 'tilki', zemin: 'sonbahar', yer: 'Sonbahar ormanı', y: 'Elinizdeki tavuğun kokusunu aldı bile.' },
      { ad: 'Geyik', g: 'geyik', zemin: 'cimen', yer: 'Orman ve tayga', y: 'Bir dal çıtırtısı yeter. Sonrası iz sürmek.' },
      { ad: 'Panda', g: 'panda', zemin: 'bambu', yer: 'Bambu ormanı', y: 'Günü bambu yiyerek geçer. Kızdırmayın.' },
      { ad: 'Yaban Domuzu', g: 'yaban', zemin: 'sonbahar', yer: 'Orman ve sık orman', y: 'Evdekine benzer, dişleri hariç.' },
      { ad: 'Kurt', g: 'kurt', zemin: 'tayga', yer: 'Tayga ve tundra', y: 'Birini gördüyseniz diğerleri sizi çoktan görmüştür.' },
      { ad: 'Boz Ayı', g: 'ayi', zemin: 'tayga', yer: 'Tayga ve sık orman', y: 'Siz ona dokunmazsanız o da size dokunmaz. Genellikle.' },
      { ad: 'Kutup Ayısı', g: 'kutupayisi', zemin: 'kar', yer: 'Buzul ve karlı ova', y: 'Kar yığını kıpırdadıysa kar yığını değildir.' },
    ],
    Gece: [
      { ad: 'Zombi', g: 'zombi', zemin: 'mezar', yer: 'Karanlık çöken her yer', y: 'Yavaştır ama vazgeçmez. Güneşe kadar dayanın.' },
      { ad: 'Boğulmuş Zombi', g: 'bogulmus', zemin: 'kum', yer: 'Derin sular ve bataklık', y: 'Suyun dibinde nefes almaya gerek duymaz.' },
      { ad: 'Mumya', g: 'mumya', zemin: 'kum', yer: 'Çöl', y: 'Kum kıpırdıyor ve karnınız birden acıktı.' },
      { ad: 'Yosunlu Zombi', g: 'yosunluzombi', zemin: 'bambu', yer: 'Orman ve yağmur ormanı', y: 'Çalı kıpırdadı. Çalıların kolu olmaz.' },
      { ad: 'Donmuş Zombi', g: 'donmuszombi', zemin: 'kar', yer: 'Karlı bölgeler', y: 'Dokunduğunda bacaklarınız size ait olmaktan çıkar.' },
      { ad: 'Mağara Örümceği', g: 'orumcek', zemin: 'tas', yer: 'Karanlık ve mağaralar', y: 'Duvarınız onu durdurmaz. Çatınız var mı?' },
      { ad: 'İskelet', g: 'iskelet', zemin: 'mezar', yer: 'Karanlık çöken her yer', y: 'Kemik tıkırtısını duyduysanız ok çoktan yolda.' },
      { ad: 'Çöl İskeleti', g: 'coliskelet', zemin: 'kum', yer: 'Çöl, savan ve bozkır', y: 'Güneş doğdu diye rahatlamayın.' },
      { ad: 'Buz İskeleti', g: 'buziskelet', zemin: 'buz', yer: 'Karlı bölgeler', y: 'Oku değdiğinde üşümeniz yeni başlar.' },
      { ad: 'Haydut', g: 'haydut', zemin: 'toprak', yer: 'Haydut kampları', y: 'Selam verirse arkanıza bakın.' },
      { ad: 'Kurt Adam', g: 'kurtadam', zemin: 'tayga', yer: 'Dolunayda orman', y: 'Bu gece aya baktınız mı?' },
    ],
    Mağara: [
      { ad: 'Kristal Böceği', g: 'kristalbocek', zemin: 'derin', parla: .25, yer: 'Kristal cepleri', y: 'Sırtında ametist taşır ve bunu bildiğinden hep kaçar.' },
      { ad: 'Mağara Sıçanı', g: 'magarasicani', yeni: 1, zemin: 'tas', yer: 'Sığ mağaralar', y: 'Sizinle işi yok, çantanızdaki ekmekle var. Kapar ve kaçar.' },
      { ad: 'Yarasa', g: 'yarasa', zemin: 'tas', ucar: .9, yer: 'Mağaralar', y: 'Tek başına önemsizdir. Tek başına gezmez.' },
      { ad: 'Mantar Adam', g: 'mantaradam', zemin: 'derin', yer: 'Mantar odaları', y: 'Kendi hâlinde yaşar. Vurmadığınız sürece öyle kalır.' },
      { ad: 'Buz Balçığı', g: 'buzsumuk', zemin: 'buz', yer: 'Buz mağaraları', y: 'Tatlı bir yüzü var. Zıplayıp üstünüze düşene kadar.' },
      { ad: 'Gaz Kesesi', g: 'gazkesesi', yeni: 1, zemin: 'derin', parla: .4, ucar: .7, yer: 'Gazlı odalar', y: 'Ağır ağır süzülür ve yanınıza gelince patlar. Elinizde meşale varsa beklemez.' },
      { ad: 'Sarkıt Avcısı', g: 'sarkitavcisi', yeni: 1, zemin: 'tas', yer: 'Sarkıtlı tavanlar', y: 'Tavanda asılı bekler. Dökülen ince tozu fark ederseniz altından geçmezsiniz.' },
      { ad: 'Kör Sürüngen', g: 'korsurungen', zemin: 'derin', yer: 'Derin mağara', y: 'Görmez ama duyar. Yanından geçerken yavaş yürüyün.' },
      { ad: 'Kaya Kabuklusu', g: 'kayakabuklu', yeni: 1, zemin: 'tas', yer: 'Mağara tabanı', y: 'Kapalıyken sıradan bir kayadır. Yanından geçene kadar.' },
      { ad: 'Magma Semenderi', g: 'magmasemender', yeni: 1, zemin: 'lav', parla: 1.6, yer: 'Lav gölleri', y: 'Lavda yüzer, kıyıda sizi bekler.' },
      { ad: 'İz Süren', g: 'izsuren', yeni: 1, zemin: 'derin', yer: 'Derinlik', y: 'Işığınızın kıyısında durur ve sizi izler. Meşaleniz sönerse izlemeyi bırakır.' },
    ],
    Diyar: [
      { ad: 'Lav Kertenkelesi', g: 'kertenkele', zemin: 'lav', parla: 1, yer: 'Yeraltı Diyarı', y: 'Buranın kimseye zararı olmayan tek sakini.' },
      { ad: 'Magma Sümüğü', g: 'magmasumuk', zemin: 'lav', parla: 1.6, yer: 'Yeraltı Diyarı', y: 'Soğumuş kabuğun altında lav akar.' },
      { ad: 'Kor Ruhu', g: 'korruhu', zemin: 'lav', parla: 1.8, ucar: .3, yer: 'Yeraltı Diyarı', y: 'Karanlıkta süzülen o ışık size yaklaşıyor.' },
      { ad: 'Kül Örümceği', g: 'kulorumcek', zemin: 'obsidyen', parla: 1.5, yer: 'Yeraltı Diyarı', y: 'Gözleri kor gibidir. Kor zaten.' },
      { ad: 'Kül Zombisi', g: 'kulzombi', zemin: 'lav', parla: 1.5, yer: 'Yeraltı Diyarı', y: 'Lavda yürür. Siz yürüyemezsiniz.' },
      { ad: 'Kül İskeleti', g: 'kuliskelet', zemin: 'lav', parla: 1.5, yer: 'Yeraltı Diyarı', y: 'Okunun ucu yanıyor. Süs değil.' },
      { ad: 'Kor Şövalyesi', g: 'korsovalye', zemin: 'lav', parla: 1.5, yer: 'Yeraltı Diyarı', y: 'Lavın içinden biri yürüyerek geliyor.' },
    ],
  };
  const cB = $('.canlilar'), cV = new Vitrin($('.canlilar .figur'), { pay: .2, yaw: .6, isik: { fov: .38, gunes: [2.3, 2.05, 1.7], ust: [.66, .8, 1.02], alt: [.44, .42, .32] } }), izgara = $('.izgara');
  let grup = null, cD = [];
  function canliSec(b, n) {
    cD.forEach((d, i) => d.setAttribute('aria-pressed', i === n)); cV.goster(b);
    $('#canliAd').textContent = b.ad; $('#canliYer').textContent = b.yer; $('#canliYazi').textContent = b.y;
  }
  function grupSec(ad) {
    grup = ad; gD.forEach((d, i) => d.setAttribute('aria-pressed', gruplar[i].ad === ad)); izgara.replaceChildren(); cB.dataset.grup = ad;
    cD = dugmeler(izgara, CANLILAR[ad], n => { canliSec(CANLILAR[ad][n], n); gunlukIsle('c_' + CANLILAR[ad][n].g); }, b => { const i = new Image(128, 128); i.src = `gorsel/canli/${b.g}-k.webp`; i.alt = ''; i.loading = 'lazy'; const s = document.createElement('span'); s.textContent = b.ad; return [i, s]; });
    canliSec(CANLILAR[ad][0], 0);
  }
  const gruplar = Object.keys(CANLILAR).map(ad => ({ ad, yeni: CANLILAR[ad].some(q => q.yeni) })), gD = dugmeler($('.gruplar'), gruplar, n => grupSec(gruplar[n].ad));
  // Modeller yalnız bölüme yaklaşılınca yüklenir
  const yaklasinca = (e, is) => { const g = new IntersectionObserver(l => { if (l[0].isIntersecting) { g.disconnect(); is(); } }, { rootMargin: '80%' }); g.observe(e); };
  yaklasinca(cB, () => grupSec(gruplar[0].ad)); yaklasinca(bosB, () => bossSec(0));

  // ---------- Geçit: gün batımında yürüyen hayvanlar ----------
  const gTv = $('#gecit');
  yaklasinca(gTv, async () => {
    let s; try { s = new HM.Sahne(gTv, { gokVar: false, fov: .2, yaw: 0, pitch: .07, gunYon: [-.28, .62, -.73], gunes: [3, 1.95, 1.15], ust: [.5, .5, .72], alt: [.5, .34, .26] }); } catch { gTv.hidden = true; return; }
    const R = HM.rast(5), l = [], B = 8, z0 = -2, kat = (x, y, z, b, e, d, r, u) => l.push([x, y, z, x + b, y + e, z + d, r, u]);
    for (let x = 0; x < B; x++) for (let z = z0; z < 3; z++) { const t = .93 + R() * .12; kat(x, -1, z, 1, 1, 1, ton(0x7a5230, t), ton(0x62944a, t)); if (z === z0) { kat(x, -1, z - .012, 1, 1, .02, ton(0x7a5230, t)); let y = 0; for (let i = 0; i < 4; i++) { y = .16 + R() * .16; kat(x + i * .25, -y, z - .03, .25, y, .03, ton(0x5f9a3c, t)); } kat(x, -2, z, 1, 1, 1, ton(0x6b4628, t)); } }
    for (let i = 0; i < 16; i++) { const x = R() * 7.8, z = R() < .4 ? -1.9 + R() * .5 : 1.2 + R() * 1.5, h = .15 + R() * .3; kat(x, 0, z, .07, h, .07, ton(0x64954a, .85 + R() * .3)); if (i % 5 === 0) { kat(x - .08, h, z - .08, .23, .12, .23, [0xf2d43a, 0xe8573c, 0xf4f0ea][i / 5 | 0] || 0xf2d43a); } }
    const ADLAR = [['at_0', 1.25], ['geyik', 1.15], ['lama', 1.05], ['panda', .8], ['kedi_0', 1.1], ['penguen', .75], ['koyun', .95], ['tilki', 1.2], ['deve', 1], ['tavuk', .9]], canli = [];
    const boy = () => {
      s.boyut(); const en = gTv.clientWidth / Math.max(1, gTv.clientHeight), yuk = 4.1; s.hedef = [0, 1.05, 0]; s.uzak = yuk / 2 / Math.tan(s.fov / 2); s.en = yuk * en;
      const n = Math.ceil(s.en / 2 / B) + 1, y = []; for (let i = -n; i < n; i++) y.push(i * B); s.genis = s.en / 2 + 3; s.menzil = 9; s.golgeMerkez = [0, 0, 0]; s.zeminKur(l, 0, y);
    }; boy(); addEventListener('resize', boy);
    const say = () => Math.min(ADLAR.length, Math.max(3, Math.round(s.en / 3.2)));
    const L = await Promise.all(ADLAR.slice(0, say()).map(q => s.canli(q[0]))), ara = () => (s.en + 8) / L.length;
    // Hepsi aynı hızla yürür: farklı hızda olanlar zamanla birbirine yetişip iç içe geçiyordu
    L.forEach((c, i) => { c.kok.r[1] = Math.PI / 2; c.hiz = 1; c.kok.p[2] = [.4, -.5, 1.1][i % 3]; c.kok.p[0] = s.en / 2 + 1 - i * ara(); canli.push(c); }); s.liste = canli;
    let son = 0, acik = false, ilk = true;
    const kare = z => {
      const dt = Math.min(.05, (z - son) / 1000 || 0); son = z;
      for (const c of canli) { const h = az ? 0 : c.hiz; c.kok.p[0] -= h * dt; if (c.kok.p[0] < -s.en / 2 - 3) c.kok.p[0] += s.en + 8; HAREKET.canlandir(c, z / 1000, dt, h, az ? -.5 : Math.sin(z / 2600 + c.no) * .35); }
      s.ciz(); if (acik && !az) requestAnimationFrame(kare);
    };
    new IntersectionObserver(q => { const e = acik; acik = q[0].isIntersecting; if (acik && (!e || ilk)) { ilk = false; son = performance.now(); requestAnimationFrame(kare); } }).observe(gTv);
    if (az) addEventListener('resize', () => requestAnimationFrame(kare));
  });
})();

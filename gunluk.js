// HungerMan web sitesi: Mağara Günlüğü ve sürgülü kapı. Ziyaretçi sayfada bir yeri ya da canlıyı gördükçe günlüğe işlenir; görmediklerinin yalnız ipucu durur.
'use strict';
const gunlukIsle = (() => {
  const kap = $('.gunluk'); if (!kap) return () => {};
  // [anahtar, ad, bulunmadan önceki ipucu, bulununca yazan]
  const BOLUM = [
    ['Geçitler', [
      ['g_agiz', 'Mağara ağzı', 'Yamaçların gölgesinde bir karanlık bekler.', 'Girmesi kolaydı. Çıkışı işaretlediniz mi?'],
      ['g_moloz', 'Çökmüş kaya geçidi', 'Bazı duvarlar sonradan yıkılmıştır.', 'Taşların arasından serin bir hava geliyor.'],
      ['g_sifon', 'Su altı geçidi', 'Yol bazen suyun altından sürer.', ''],
      ['g_muhur', 'Mühürlü kapı', 'Derinliklerin gözü kapalıdır.', 'Kazma işlemiyor. Anahtarı ayakta ve size bakıyor.'],
      ['g_surgu', 'Sürgülü kapı', 'Kimi kapıların sürgüsü tek yandadır.', 'Dönüş yolunu siz açtınız.'],
    ]],
    ['Odalar', [
      ['o1', 'Cevher damarı', 'Duvarda izlenecek bir çizgi vardır.', ''], ['o2', 'Dere odası', 'Su sesi yön gösterir.', ''],
      ['o3', 'Mantar bahçesi', 'Işıksız yerde de bir şeyler büyür.', 'Bahçe varsa bahçıvanı da vardır.'],
      ['o4', 'Yarasa tüneği', 'Tavana bakmadan koşmayın.', ''], ['o5', 'Örümcek yuvası', 'Ağlar yolu boşuna kapatmaz.', ''], ['o6', 'Madenci kampı', 'Sizden önce inenler oldu.', ''],
      ['o7', 'Kemiklik', 'Her kemik yerinde durmaz.', 'Sandığı görmek kolay. Yanından ayrılmak değil.'],
      ['o8', 'Kristal cebi', 'Kaya nadiren mor parlar.', 'Parıltısı güzel, kokusu değil.'],
      ['o9', 'Gaz cebi', 'Alevinizi tutmadan önce koklayın.', ''], ['o10', 'Su basmış oda', 'Sandıklar kuru yerde bekler. Çoğu zaman.', ''], ['o11', 'Gizli oda', 'Duvardaki çatlak bir davettir.', ''],
      ['o12', 'Dinlenme oyuğu', 'Aşağıda da uyunacak bir yer var.', ''], ['o13', 'Kayıp eşya oyuğu', 'Çıkmaz yollar her zaman boş değildir.', ''], ['o14', 'Damar ucu', 'Dar kolun sonuna kadar gidin.', ''],
    ]],
    ['Yapılar', [
      ['y_maden', 'Terk edilmiş maden', 'Raylar bir yerden gelir.', 'Işıkları açık bırakıp gitmişler. Neden?'],
      ['y_zindan', 'Zindan', 'Yontulmuş duvar, uğursuz sessizlik.', 'Kafes boş görünüyordu.'],
      ['y_yerlesim', 'Kayıp yerleşim', 'Bir zamanlar burada insanlar yaşadı.', ''], ['y_mezar', 'Mezar galerisi', 'Dar koridorun sonunda biri uyuyor.', ''],
      ['y_bekci', 'Bekçi salonu', 'Derine inen her yol birine sorulur.', 'Sorusu tek, cevabı ağır.'],
      ['y_taht', 'Derinlik tahtı', 'En dipte biri oturur.', 'Ayağa kalktı.'],
    ]],
    ['Canlılar', [
      ['c_yarasa', 'Yarasa', 'Tavandaki kıpırtı.', 'Biri kıpırdadıysa hepsi kıpırdar.'], ['c_orumcek', 'Mağara Örümceği', 'Ağın bir sahibi vardır.', 'Sahibi evdeymiş.'],
      ['c_magarasicani', 'Mağara Sıçanı', 'Azığınız eksilirse arkanıza bakın.', 'Ekmek gitti.'], ['c_korsurungen', 'Kör Sürüngen', 'Görmeyen ama duyan.', 'Şşşt.'],
      ['c_kayakabuklu', 'Kaya Kabuklusu', 'Her kaya kaya değildir.', 'O kaya az önce orada değildi.'], ['c_sarkitavcisi', 'Sarkıt Avcısı', 'Sarkıtları sayın, biri fazladır.', 'Fazla olanı buldunuz.'],
      ['c_izsuren', 'İz Süren', 'Işığın bittiği yerde bir çift göz.', 'Göz göze geldiniz.'], ['c_magmasemender', 'Magma Semenderi', 'Lavda bir şey yüzüyor.', 'Kıyıdan uzak durun.'],
      ['c_gazkesesi', 'Gaz Kesesi', 'Ağır ağır süzülen bir kabarcık.', 'Güzel görünüyor. Dokunmayın.'], ['c_kristalbocek', 'Kristal Böceği', 'Parlayan ve kaçan.', 'Yine kaçtı.'],
      ['c_mantaradam', 'Mantar Adam', 'Mantarların arasında iki ayak.', 'Selam verdi. Galiba.'], ['c_buzsumuk', 'Buz Balçığı', 'Buzun içinde bir titreme.', ''],
    ]],
  ];
  const bulunan = new Set(), sekme = $('.sekme', kap), liste = $('.sayfa ul', kap), ozet = $('.ozet', kap), hepsi = BOLUM.reduce((t, b) => t + b[1].length, 0);
  const not = document.createElement('div'); not.className = 'islendi'; not.setAttribute('role', 'status'); document.body.append(not); let no = 0, sure = 0;
  const dler = BOLUM.map(([ad], n) => { const d = document.createElement('button'); d.type = 'button'; d.append(ad, document.createElement('small')); d.onclick = () => { no = n; ciz(); }; sekme.append(d); return d; });
  function ciz(yeni) {
    dler.forEach((d, n) => { d.setAttribute('aria-pressed', n === no); d.lastChild.textContent = `${BOLUM[n][1].filter(m => bulunan.has(m[0])).length}/${BOLUM[n][1].length}`; });
    liste.replaceChildren(...BOLUM[no][1].map(([k, ad, ipucu, yazi]) => {
      const e = document.createElement('li'), b = document.createElement('h3'), p = document.createElement('p'), v = bulunan.has(k); b.textContent = v ? ad : '? ? ?'; p.textContent = v ? yazi : ipucu;
      if (v) e.className = k === yeni ? 'bulundu taze' : 'bulundu'; e.append(b, p); return e;
    }));
    const a = bulunan.size; ozet.textContent = a ? `Bu sayfada gezerken ${a} kaydı doldurdunuz. Kalan ${hepsi - a} kayıt yerin altında sizi bekliyor.` : 'Henüz boş. Yukarıdaki mağaralara meşaleyle bakın, gördükleriniz buraya yazılır.';
  }
  ciz();
  return (...l) => {
    const y = l.filter(k => !bulunan.has(k)).map(k => { const n = BOLUM.findIndex(b => b[1].some(m => m[0] === k && m[3])); return n < 0 ? null : [k, n, BOLUM[n][1].find(m => m[0] === k)[1]]; }).filter(Boolean);
    if (!y.length) return; y.forEach(q => bulunan.add(q[0])); no = y[0][1]; ciz(y[0][0]);
    not.textContent = 'Günlüğe işlendi: ' + y.map(q => q[2]).join(', '); not.classList.add('acik'); clearTimeout(sure); sure = setTimeout(() => not.classList.remove('acik'), 2600);
  };
})();

// ---- Meşaleyle bakılan yerler günlüğe geçer ----
(() => {
  const g = new IntersectionObserver(l => l.forEach(e => { if (e.isIntersecting) { gunlukIsle(e.target.dataset.gunluk); g.unobserve(e.target); } }), { threshold: .6 });
  $$('[data-gunluk]').forEach(e => g.observe(e));
})();

// ---- Sürgülü kapı: kanat yukarı kalkar, ardında dönüş yolu görünür ----
(() => {
  const k = $('.surgu'); if (!k) return;
  const b = $('h3', k), p = $('.soz', k), d = $('button', k), SOZ = [['Sürgü bu tarafta', 'Bekçi yenildi, salon sessiz. Yukarı dönmenin kısa bir yolu olmalı.', 'Sürgüyü çekin'], ['Eve giden raylar', 'Aşağıda bir maden arabası bekliyordu. Demek ki birileri bu yolu bilerek kapatmış.', 'Kapıyı indirin']];
  d.onclick = () => { const a = k.classList.toggle('acildi') ? 1 : 0; [b.textContent, p.textContent, d.textContent] = SOZ[a]; if (a) gunlukIsle('g_surgu'); };
})();
// Deneme sürümünün örnek verisi. Canlı sürümde kullanılmaz. Yazılanlar yalnızca bellekte durur.
const gun = n => new Date(Date.now() + n * 864e5).toISOString();
import { damga } from './damga.js';
import { AYAR } from './ayar.js';
let D;
const DAGILIM = { m46: { olumlu: 212, olumsuz: 164 }, m43: { olumlu: 97, olumsuz: 141 }, m38: { olumlu: 58, olumsuz: 9 } };
async function yukle() {
  if (D) return D;
  const [maddeler, bilgi] = await Promise.all(['maddeler.json', 'ek-bilgi.json'].map(async y => (await fetch(y)).json()));
  const ek = {}, bul = id => maddeler.find(m => m.id === id);
  const yeni = id => (ek[id] ??= { acik: null, bitenler: [], ozet: null, yorumlar: [], elenen: [], gecmis: [{ surum: 1, metin: bul(id).metin, baslik: bul(id).baslik, neden: 'İlk taslak', tarih: gun(-60) }] });
  maddeler.forEach(m => { m.surum = 1; m.sayi = { gorus: 0, yorum: 0 }; yeni(m.id);
    const b = bilgi.maddeler[m.id]; m.ek = b && b.damga === damga(m.metin) ? b : null; }); // metin değiştiyse eski anlatım gösterilmez
  const y = (id, isim, il, metin, g, etiket, fikra = null, alinti = null, surum = 1, oneri = null) => ek[id].yorumlar.push({ id: id + isim + g, oneri, isim, il, metin, tarih: gun(-g), etiket, fikra, alinti, surum });

  // Madde 46: oylaması süren madde
  const m46 = bul('m46'), degis = (m, i, yazi) => m.metin.map((p, j) => j === i ? yazi : p);
  y('m46', 'Deniz', 'İzmir', 'Toplam altı ay çok uzun. Üç ayda bitmeyen bir sorun olağan kanunlarla çözülmeli.', 9, 'alternatif', 4, null, 1, m46.metin[3].replace('altı ayı', 'üç ayı'));
  y('m46', 'Yurttaş', '', 'Meclis çoğunluğu hükümetteyse onay kolay çıkar. Anayasa Mahkemesi ilan kararını kendiliğinden incelemeli.', 10, 'eksik', 3);
  y('m46', 'Selin K.', 'Ankara', 'Deprem gibi büyük afetlerde üç ay az kalabilir. Altı ay kalsın, ama uzatmanın gerekçesi halka da açıklansın.', 11, 'hukuki', 4, 'Her uzatma, en fazla otuz günlük süre için yeni bir gerekçeli TBMM onayına tabidir.');
  y('m46', 'Baran', 'Diyarbakır', 'Çekirdek haklara dokunulamaz denmesi çok önemli, bu fıkra aynen kalmalı.', 12, 'destek', 6);
  y('m46', 'Emekli öğretmen', 'Bursa', 'Yargı denetimi var, ama süresi yazmıyor. Karar on gün içinde verilmeli.', 13, 'hukuki', 7);
  ek.m46.ozet = { baslangic: gun(-15), bitis: gun(-8), yorum_sayisi: 54, azinlik: [{ baslik: 'Büyük afetlerde altı ay kalsın', yorum: 4, aciklama: 'Üç ayın büyük bir depremde yetmeyebileceği söyleniyor.' }], ortak: ['Çekirdek haklara dokunulamaması herkesçe destekleniyor.', 'Meclis onayının zorunlu kalması isteniyor; tartışma toplam sürenin ne kadar olacağı üzerine.'],
    destek: [
      { baslik: 'Çekirdek haklar güvencede', yorum: 14, aciklama: 'Altıncı fıkranın aynen kalması isteniyor.' },
      { baslik: 'Sivil ve Meclis denetimli bir düzen', yorum: 9, aciklama: 'Meclis onaylamazsa kararın yedi günde düşmesi güçlü bir güvence sayılıyor.' }],
    itiraz: [
      { baslik: 'Altı aylık üst sınır uzun', yorum: 23, alternatif: true, aciklama: 'Toplam sürenin üç ayı geçmemesi öneriliyor.' },
      { baslik: 'Yargı denetiminin süresi yok', yorum: 17, alternatif: true, aciklama: 'İlan kararını Anayasa Mahkemesi\'nin kısa sürede incelemesi isteniyor.' },
      { baslik: 'Afet ile güvenlik hali ayrılsın', yorum: 7, aciklama: 'Depremde ve güvenlik krizinde aynı kuralın uygulanması doğru bulunmuyor.' }] };
  ek.m46.acik = { id: 1, tur: 1, bitis: gun(5.4), toplam: 318, secenek: [
    { id: 10, sira: 0, tur: 'mevcut', baslik: 'Mevcut metin', yorum_sayisi: 14, dayanak: ['m46Baran12'], aciklama: 'Her uzatma otuz günlüktür ve Meclis onayı ister. Toplam süre altı ayı geçemez.', metin: m46.metin, gerekce: 'Meclis onayı ve çekirdek haklar zaten güvence altındadır; büyük afetlerde altı ay gerekebilir.' },
    { id: 11, sira: 1, tur: 'alternatif', baslik: 'Süre üç aya insin', yorum_sayisi: 23, dayanak: ['m46Deniz9', 'm46Selin K.11'], aciklama: 'Uzatmalarla birlikte olağanüstü hal en çok üç ay sürer.', gerekce: 'Kısa üst sınır, olağanüstü yetkilerin kalıcılaşmasını önler.',
      metin: degis(m46, 3, m46.metin[3].replace('altı ayı', 'üç ayı')) },
    { id: 12, sira: 2, tur: 'alternatif', baslik: 'Anayasa Mahkemesi denetlesin', yorum_sayisi: 17, dayanak: ['m46Yurttaş10', 'm46Emekli öğretmen13'], aciklama: 'Süreler değişmez, ama ilan kararını Anayasa Mahkemesi on gün içinde inceler.', gerekce: 'Meclis çoğunluğu ile hükümet aynı partiden olduğunda bağımsız bir denetim kalır.',
      metin: degis(m46, 2, m46.metin[2] + ' Anayasa Mahkemesi, ilan kararını on gün içinde kendiliğinden inceler.') }] };

  // Madde 43: özeti çıkmış, görüş toplayan madde
  y('m43', 'Aylin', 'Eskişehir', 'Üçüncü turda beşte üç de zor bulunur, sonra seçime gidilir. Salt çoğunluk yeterli olsun.', 1, 'alternatif', 2, null, 1, bul('m43').metin[1].replace('beşte üçü (500 üyede en az 300 oy)', 'salt çoğunluğu (500 üyede en az 251 oy)'));
  y('m43', 'Yurttaş', 'Trabzon', 'Cumhurbaşkanını halk seçmeye devam etmeli, çünkü bu hakkı bir kez aldık.', 2, 'hukuki', 2);
  y('m43', 'M. Kaya', 'Konya', '70 yaş sınırının gerekçesi ne? Alt yaş sınırı da yazılmalı.', 3, 'eksik', 5);
  ek.m43.ozet = { baslangic: gun(-7), bitis: gun(-.2), yorum_sayisi: 38, azinlik: [{ baslik: 'Yaş sınırı tümüyle kalksın', yorum: 3, aciklama: 'Üst yaş sınırı ayrımcılık olarak görülüyor.' }], ortak: ['Cumhurbaşkanının tarafsız ve partisiz olması iki tarafça da isteniyor.'],
    destek: [{ baslik: 'Yüksek çoğunluk uzlaşma sağlar', yorum: 8, aciklama: 'Tek bir partinin kendi adayını seçtirememesi olumlu bulunuyor.' }],
    itiraz: [
      { baslik: 'Cumhurbaşkanını halk seçsin', yorum: 16, aciklama: 'Yetkileri sınırlı kalsa da doğrudan seçim isteniyor.' },
      { baslik: 'Seçim kilitlenirse Meclis yenilenmesin', yorum: 11, aciklama: 'Üçüncü turda daha düşük bir çoğunluk öneriliyor.' }] };

  // Madde 38: oylamayla değişmiş madde (oylama kapalıyken ilk sürümünde durur)
  if (AYAR.oylama) {
  const m38 = bul('m38'), once = m38.metin;
  m38.metin = degis(m38, 2, 'Meclis’e sunulan her kanun teklifi, en az 21 gün süreyle kamu istişaresine açılır.');
  m38.surum = 2;
  m38.ozet = m38.ozet.replace('10 gün', '21 gün');
  m38.ek = { ...bilgi.maddeler.m38, halk: bilgi.maddeler.m38.halk.replace('10 gün', '21 gün') };
  ek.m38.gecmis.unshift({ surum: 2, metin: m38.metin, baslik: m38.baslik, neden: 'Yorumlar, on günün meslek örgütlerinin görüş hazırlamasına yetmediğini söylüyordu.', tarih: gun(-6) });
  ek.m38.bitenler = [{ id: 2, tur: 1, bitis: gun(-6), durum: 'bitti', toplam_oy: 264, ozet: { baslangic: gun(-30), bitis: gun(-23), yorum_sayisi: 61, ortak: [],
      destek: [{ baslik: 'Halkın görüşüne açılması', yorum: 22 }], itiraz: [{ baslik: 'On gün yetersiz', yorum: 27 }, { baslik: 'Süreyi Meclis belirlesin', yorum: 13 }], azinlik: [{ baslik: 'İstişare yasamayı yavaşlatır', yorum: 5 }] }, sonuc: 'Alternatif kazandı, madde değişti.', secenek: [
    { id: 20, sira: 0, tur: 'mevcut', baslik: 'Mevcut metin: 10 gün', oy_sayisi: 71, metin: once },
    { id: 21, sira: 1, tur: 'alternatif', baslik: 'İstişare 21 gün sürsün', dayanak: ['m38Oda temsilcisi26', 'm38Yurttaş28'], oy_sayisi: 152, kazandi: true, metin: m38.metin },
    { id: 22, sira: 2, tur: 'alternatif', baslik: 'Süreyi Meclis belirlesin', oy_sayisi: 41, metin: once }] }];
  }
  y('m38', 'Oda temsilcisi', 'Kocaeli', 'On günde üyelerimize sorup görüş yazamıyoruz. En az üç hafta gerekli.', 26, 'eksik', 3);
  y('m38', 'Yurttaş', 'Samsun', 'Teklifi okuyup anlamak bile bir hafta sürüyor, on gün göstermelik kalıyor.', 28, 'hukuki', 3);
  if (AYAR.oylama) y('m38', 'Ece', 'Muğla', 'Şimdi daha iyi. Ekonomik kriz istisnası dar tutulmalı, yoksa süre kolayca delinir.', 2, 'eksik', 10, null, 2);

  // Madde 15: korunan öz nedeniyle oylamaya girmeyen öneri
  ek.m15.elenen = [{ id: 1, baslik: 'İnanç özgürlüğü yalnızca bazı inançlara tanınsın', gerekce: 'Temel haklar korunan öze girer. Oylamayla güçlendirilebilir, daraltılamaz.', tarih: gun(-3) }];
  y('m2', 'Yurttaş', 'Adana', 'Laikliğin ne demek olduğu bir cümleyle açıklansın ki kimse başka anlam yüklemesin.', 4, 'dil', 1);
  const yanit = (id, ust, isim, il, metin, g) => ek[id].yorumlar.push({ id: ust + '-' + isim, ust, etiket: 'yanit', surum: 1, isim, il, metin, tarih: gun(-g) });
  yanit('m46', 'm46Selin K.11', 'Afet gönüllüsü', 'Hatay', 'Afette hızlı karar gerekiyor, ama Meclis ayda bir toplanıp karar verebilir. Yavaşlatacağını sanmıyorum.', 10.5);
  yanit('m46', 'm46Selin K.11', 'Mert', 'Adana', 'Gerekçe Resmî Gazete’de yayımlansın, herkes okusun.', 10);
  yanit('m46', 'm46Selin K.11', 'Yurttaş', '', 'Afet için ayrı bir fıkra yazılırsa bu tartışma biter.', 9.5);
  yanit('m43', 'm43Yurttaş2', 'Aylin', 'Eskişehir', 'Halk seçerse partisiz kalması zorlaşıyor. Bunu nasıl çözerdin?', 1.5);
  // Madde 28: görüş toplayan, özetine az kalmış madde
  [['Ayşe', 'Artvin', 'Yanan ormanın yeniden orman olması anayasada kalmalı, çok yerinde.', 4, 'destek', 4], ['Yurttaş', 'Muğla', 'Yüzde 33 hedefi için yirmi yıl uzun. Ara hedef de yazılsın.', 3.8, 'eksik', 4], ['Orman mühendisi', 'Bolu', 'Orman tanımı net olmazsa oran kâğıt üstünde tutturulur.', 3.5, 'hukuki', 4], ['Kemal', 'Konya', 'Bozkırın da korunması güzel.', 3.1, 'genel', 5], ['Yurttaş', '', 'Kıyılar için ayrı bir oran gerekir.', 2.9, 'genel', 5],
    ['Elif', 'İzmir', 'Dil ağır, uzun cümleler bölünmeli.', 2.4, 'dil', 6], ['Yurttaş', 'Rize', 'Çok iyi.', 2, 'genel', null], ['Çiftçi', 'Çorum', 'Tarlam koruma alanına girerse ne olacak, yazmıyor.', 1.8, 'eksik', 5], ['Nazlı', 'Ankara', 'Denetimi kim yapacak, adı geçsin.', 1.2, 'eksik', 6], ['Yurttaş', 'Hatay', 'Yangından sonra otel yapılmasın yeter.', .9, 'genel', null]]
    .forEach(([isim, il, metin, g, etiket, fikra]) => y('m28', isim, il, metin, g, etiket, fikra));
  y('m28', 'Doğa derneği', 'Bursa', 'Yirmi yıl içinde kimse hesap sormaz. On yıl daha gerçekçi bir baskı kurar.', .5, 'alternatif', 4, null, 1, bul('m28').metin[3].replace('en geç yirmi yıl içinde', 'en geç on yıl içinde'));
  const KATILAN = { 'm28Doğa derneği0.5': 6, m46Deniz9: 18, 'm46Yurttaş10': 26, 'm46Selin K.11': 9, m46Baran12: 14, 'm43Yurttaş2': 21, m43Aylin1: 6 };
  maddeler.forEach(m => ek[m.id].yorumlar.forEach(y => { y.ust ??= null; y.katilan = KATILAN[y.id] || 0; }));
  maddeler.forEach(m => { m.sayi.yorum = ek[m.id].yorumlar.filter(y => !y.ust).length; const g = DAGILIM[m.id]; m.sayi.gorus = g ? g.olumlu + g.olumsuz : 0; m.sayi.olumlu = g?.olumlu || 0;
    const yeniler = ek[m.id].yorumlar.filter(y => !y.ust && y.tarih > (ek[m.id].ozet?.bitis || '')); m.sayi.donem = yeniler.length; m.sayi.donem_ilk = yeniler.map(y => y.tarih).sort()[0] || null;
    m.sayi.tartisma = ek[m.id].yorumlar.filter(y => y.oneri && y.surum === m.surum && y.katilan >= 10).length; });
  D = { maddeler, ek, baglar: bilgi.baglar, benim: {} };
  return D;
}
export const ORNEK_YORUMUM = { id: 'ornek-silinen', takip: 'ornek', madde: 'm46' };
export const veri = {
  async liste() {
    const { maddeler, ek, baglar } = await yukle();
    maddeler.forEach(m => { m.oylama = ek[m.id].acik; m.ozetVar = !!ek[m.id].ozet; m.elenenVar = !!ek[m.id].elenen.length; });
    return { maddeler, baglar, silme: [{ hafta: gun(-3), silme_nedeni: 'kufur', sayi: 8 }, { hafta: gun(-3), silme_nedeni: 'spam', sayi: 4 }] };
  },
  async sonYorumlar() { return Object.entries((await yukle()).ek).flatMap(([madde_id, e]) => e.yorumlar.filter(y => !y.ust).map(y => ({ ...y, madde_id }))).sort((a, b) => (a.tarih < b.tarih ? 1 : -1)).slice(0, 30); },
  async madde(id) { return (await yukle()).ek[id]; },
  async gorusVer(id, yon) {
    const d = await yukle(), s = DAGILIM[id] ??= { olumlu: 0, olumsuz: 0 }, k = 'g' + id;
    if (d.benim[k]) s[d.benim[k]]--;
    d.benim[k] = yon; s[yon]++; return { ...s };
  },
  async yorumYaz(g) {
    const d = await yukle(), id = crypto.randomUUID(), simdi = Date.now(), y = d.benim.yazma ??= [];
    if (simdi - (y.at(-1) || 0) < (AYAR.yorumAra ?? 30) * 1000) throw new Error('biraz_bekle');
    if (y.filter(t => simdi - t < 6e5).length >= 5 && AYAR.yorumAra !== 0) throw new Error('cok_hizli');
    y.push(simdi);
    d.ek[g.madde].yorumlar.unshift({ id, ust: g.ust || null, katilan: 0, surum: d.maddeler.find(m => m.id === g.madde).surum, etiket: g.etiket, fikra: g.fikra, alinti: g.alinti, oneri: g.oneri, isim: g.isim.trim() || 'Yurttaş', il: g.il, metin: g.metin.trim(), tarih: gun(0) });
    if (!g.ust) { const s = d.maddeler.find(m => m.id === g.madde).sayi; s.yorum++; s.donem++; s.donem_ilk ??= gun(0); }
    return id;
  },
  async katil(id, katil) { const y = Object.values((await yukle()).ek).flatMap(e => e.yorumlar).find(y => y.id === id); return y.katilan + (katil ? 1 : -1); },
  async oyVer(oylama, secenek) { const d = await yukle(), o = d.ek.m46.acik; if (!d.benim.oy) o.toplam++; d.benim.oy = secenek; },
  async durum(id) {
    const d = await yukle();
    if (id === ORNEK_YORUMUM.id) return { durum: 'silindi', neden: 'spam', metin: 'Dernek toplantımıza herkesi bekleriz, ayrıntılar sayfamızda.', itiraz_edildi: !!d.benim.itiraz, itiraz_acik: !d.benim.itiraz };
    return { durum: Object.values(d.ek).some(e => e.yorumlar.some(y => y.id === id)) ? 'yayinda' : 'yok' };
  },
  async itiraz() { (await yukle()).benim.itiraz = true; return true; },
  async sil(id) {
    const d = await yukle();
    for (const m of d.maddeler) { const l = d.ek[m.id].yorumlar, i = l.findIndex(y => y.id === id); if (i >= 0) { if (!l[i].ust) { m.sayi.yorum--; m.sayi.donem = Math.max(0, m.sayi.donem - 1); } l.splice(i, 1); } }
    return true;
  },
};

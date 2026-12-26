import { AYAR } from './ayar.js';
import { suz } from './suzgec.js';
import { damga } from './damga.js';
const { veri, ORNEK_YORUMUM } = await import(AYAR.deneme ? './deneme.js' : './veri.js');

// ---- Yardımcılar. Yurttaş girdisi her zaman düz metin olarak eklenir; innerHTML kullanılmaz. ----
const h = (etiket, oz, ...ic) => {
  const e = document.createElement(etiket);
  for (const [a, d] of Object.entries(oz || {})) {
    if (d == null || d === false) continue;
    if (a.startsWith('on')) e.addEventListener(a.slice(2), d);
    else if (a in e && a !== 'list' && a !== 'style') e[a] = d;
    else e.setAttribute(a, d === true ? '' : d);
  }
  e.append(...ic.flat(9).filter(x => x != null && x !== false));
  return e;
};
const $ = id => document.getElementById(id);
const sayi = n => Number(n || 0).toLocaleString('tr-TR');
const tarih = t => new Date(t).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' });
const kilitli = m => m.no <= 4; // ilk dört madde: okunur ve yorumlanır, öneri ve oylamaya kapalıdır
const kalan = t => { const s = new Date(t) - Date.now(), g = Math.floor(s / 864e5), sa = Math.ceil(s / 36e5); return s <= 0 ? 'Sonuç hesaplanıyor' : g >= 1 ? `${g} gün kaldı` : `${sa} saat kaldı`; };
const depo = { oku(a, y) { try { return JSON.parse(localStorage.getItem(a)) ?? y; } catch { return y; } }, yaz(a, d) { try { localStorage.setItem(a, JSON.stringify(d)); } catch { /* gizli pencere */ } } };
let kimlik = AYAR.deneme ? 'deneme-deneme-deneme' : depo.oku('sa_tarayici');
if (!kimlik) { kimlik = crypto.randomUUID(); depo.yaz('sa_tarayici', kimlik); }
const bende = AYAR.deneme ? { yorum: [ORNEK_YORUMUM], gorus: {}, oy: {} } : depo.oku('sa_bende', { yorum: [], gorus: {}, oy: {} });
bende.katil ??= {};
const sakla = () => AYAR.deneme || depo.yaz('sa_bende', bende);
let zaman;
const bildir = m => { const b = $('bildirim'); b.textContent = m; b.classList.add('ac'); clearTimeout(zaman); zaman = setTimeout(() => b.classList.remove('ac'), 5000); };
const HATA = { kufur: 'Yorumunda küfür var. Fikrini küfürsüz yazarsan yayınlarız.', spam: 'Yorum reklam gibi görünüyor. Bağlantı sayısını azaltıp yeniden dene.', cok_hizli: 'Kısa sürede çok yorum yazdın. On dakika sonra yeniden dene.', biraz_bekle: 'İki yorum arasında en az 30 saniye geçmeli. Birazdan yeniden dene, yazdığın kaybolmaz.', cok_katilim: 'Çok hızlı gidiyorsun. Bir dakika sonra yeniden dene.', yanit_yok: 'Bu yorum artık yayında değil.', kendi_yorumun: 'Kendi yorumuna katılamazsın.', cok_kisa: 'Yorumun çok kısa. Birkaç sözcük daha yaz.', bot_korumasi: 'Bot koruması seni doğrulayamadı. Sayfayı yenileyip yeniden dene.', oneri_ayni: 'Önerin mevcut metinle aynı. Önce metni değiştir.', alinti_yok: 'Madde metni bu arada değişmiş. Sayfayı yenileyip cümleyi yeniden seç.', korunan_madde: 'İlk dört maddeye metin önerisi yazılamaz. Görüşünü yorum olarak yazabilirsin.', oylama_kapali: 'Bu oylama sona erdi. Sayfayı yenile.' };
const hataYaz = e => HATA[e.message] || 'Kaydedemedik. Bağlantını kontrol edip yeniden dene.';
const NEDEN = { kufur: 'Küfür veya hakaret', tehdit_nefret: 'Tehdit veya nefret söylemi', kisisel_bilgi: 'Başkasının kişisel bilgisi', spam: 'Reklam veya spam', hukuki: 'Hukuki zorunluluk' };
const KISIM = { genel: 'Genel Esaslar', haklar: 'Temel Haklar ve Özgürlükler', yasama: 'Yasama', yurutme: 'Yürütme', yargi: 'Yargı', denetim: 'Bağımsız Denetim Kurumları', parti: 'Siyasi Partiler', yerel: 'Yerel Yönetimler', ekonomi: 'Ekonomi ve Mali Düzen', diger: 'Diğer Hükümler' };
const ILLER = 'Adana,Adıyaman,Afyonkarahisar,Ağrı,Aksaray,Amasya,Ankara,Antalya,Ardahan,Artvin,Aydın,Balıkesir,Bartın,Batman,Bayburt,Bilecik,Bingöl,Bitlis,Bolu,Burdur,Bursa,Çanakkale,Çankırı,Çorum,Denizli,Diyarbakır,Düzce,Edirne,Elazığ,Erzincan,Erzurum,Eskişehir,Gaziantep,Giresun,Gümüşhane,Hakkâri,Hatay,Iğdır,Isparta,İstanbul,İzmir,Kahramanmaraş,Karabük,Karaman,Kars,Kastamonu,Kayseri,Kırıkkale,Kırklareli,Kırşehir,Kilis,Kocaeli,Konya,Kütahya,Malatya,Manisa,Mardin,Mersin,Muğla,Muş,Nevşehir,Niğde,Ordu,Osmaniye,Rize,Sakarya,Samsun,Siirt,Sinop,Sivas,Şanlıurfa,Şırnak,Tekirdağ,Tokat,Trabzon,Tunceli,Uşak,Van,Yalova,Yozgat,Zonguldak'.split(',');

// Sözcük düzeyinde fark: eklenen <ins>, çıkan <del>
function fark(eski, yeni) {
  const a = eski.split(/(\s+)/), b = yeni.split(/(\s+)/), t = Array.from({ length: a.length + 1 }, () => new Uint16Array(b.length + 1));
  for (let i = a.length - 1; i >= 0; i--) for (let j = b.length - 1; j >= 0; j--) t[i][j] = a[i] === b[j] ? t[i + 1][j + 1] + 1 : Math.max(t[i + 1][j], t[i][j + 1]);
  const c = []; let i = 0, j = 0;
  const ekle = (tur, s) => { const son = c.at(-1); if (son && son[0] === tur) son[1] += s; else c.push([tur, s]); };
  while (i < a.length || j < b.length) {
    if (i < a.length && j < b.length && a[i] === b[j]) { ekle('', a[i]); i++; j++; }
    else if (j >= b.length || (i < a.length && t[i + 1][j] >= t[i][j + 1])) ekle('del', a[i++]);
    else ekle('ins', b[j++]);
  }
  return c.map(([tur, s]) => tur ? h(tur, null, s) : s);
}
const fikralar = metin => h('div', { className: 'metin' }, metin.map((p, i) => h('p', { className: 'fikra' }, h('b', null, i + 1), h('span', null, p))));
// Mevcut metin solda, yenisi sağda; dar yerde alt alta. "kisa": değişmeyen uzun bölümler üç noktayla geçilir.
function yanYana(eski, yeni, { kisa, adlar = ['Mevcut metin', 'Önerilen metin'] } = {}) {
  const p = fark(eski, yeni), kirp = (t, i) => { if (!kisa || t.length < 260) return t; const bas = i > 0 ? t.slice(0, t.indexOf(' ', 90)) : '', son = i < p.length - 1 ? t.slice(t.lastIndexOf(' ', t.length - 90)) : ''; return `${bas} …${son}`; };
  const yan = (ad, atla, bos) => h('div', null, h('strong', { className: 'kucuk' }, ad), h('p', null, bos || p.map((x, i) => typeof x === 'string' ? kirp(x, i) : x.tagName !== atla && x.cloneNode(true))));
  return h('div', { className: 'yanyana' }, yan(adlar[0], 'INS', !eski && 'Bu fıkra yok.'), yan(adlar[1], 'DEL', !yeni && 'Bu fıkra çıkarıldı.'));
}
const ONCE_SONRA = ['Önceki metin', 'Yeni metin'];
const degisenler = (eski, yeni) => h('div', { className: 'metin' }, Array.from({ length: Math.max(eski.length, yeni.length) }, (_, i) => i)
  .filter(i => eski[i] !== yeni[i]).map(i => h('div', null, h('strong', null, `${i + 1}. fıkra`), yanYana(eski[i] || '', yeni[i] || '', { kisa: true, adlar: ONCE_SONRA }))));

// ---- Ana sayfa ----
let L, KONULAR = [], sonListe = 'maddeler'; // L: { maddeler, baglar, silme }
const TEMSIL = 'Buradaki oylar seçmen iradesini değil, yalnızca bu platforma katılanların görüşlerini yansıtır.';
const DURUM = { toplaniyor: 'Görüş toplanıyor', ozet: 'Özet hazır', oylama: 'Oylamada', surum: 'Yeni sürüm' };
// Süreç kuralları; sunucudaki "kural" tablosuyla aynı olmalı
const OZET_YORUM = 50, OZET_EN_AZ = 10, OZET_GUN = 7, DESTEK = 10;
const ASAMALAR = ['Görüş toplanıyor', 'Özet hazır', 'Oylama', 'Yeni sürüm'];
function surec(m) { // [aşama, açıklama, dolan pay]
  if (m.oylama) return [2, `Oylamada, ${kalan(m.oylama.bitis)}`];
  const n = +m.sayi.donem || 0, gun = n ? Math.ceil((new Date(m.sayi.donem_ilk).getTime() + OZET_GUN * 864e5 - Date.now()) / 864e5) : 0;
  if (!n) return m.ozetVar ? [1, 'Özet hazır. Yeni görüşler sonraki özete girer'] : [0, `İlk görüş gelince ${OZET_GUN} günlük süre başlar`];
  const ne = n >= OZET_YORUM || (n >= OZET_EN_AZ && gun <= 0) ? 'özet hazırlanıyor' : n >= OZET_EN_AZ ? `özet en geç ${gun} gün sonra` : `özet için en az ${OZET_EN_AZ - n} görüş daha gerekiyor${gun > 0 ? `, ${gun} gün kaldı` : ''}`;
  return [0, `${sayi(n)}/${OZET_YORUM} görüş, ${ne}`, Math.min(n / OZET_YORUM, 1)];
}
const dolum = (pay, ad) => h('span', { className: 'cubuk', role: 'img', 'aria-label': ad }, h('i', { style: `width:${pay * 100}%` }));
function surecBlok(m) {
  if (kilitli(m)) return null;
  const [no, ne, pay] = surec(m), t = +m.sayi.tartisma || 0;
  return h('section', { className: 'blok surec' }, h('h2', null, 'Şu an neredeyiz?'), h('ol', null, ASAMALAR.map((a, i) => h('li', { 'aria-current': i === no ? 'step' : null }, a, i === no && h('p', null, ne + '.')))), pay != null && dolum(pay, ne),
    t > 0 && h('p', null, `${sayi(t)} metin önerisi tartışmada. `, h('a', { href: `#madde-${m.no}-yorumlar` }, 'Görüşünü yaz')),
    !AYAR.oylama && h('p', { className: 'gri kucuk' }, 'Oylama, yeterli katılım oluşunca açılacak.'));
}
const durumu = m => m.oylama ? 'oylama' : m.ozetVar ? 'ozet' : m.surum > 1 ? 'surum' : 'toplaniyor';
const surumEtiketi = m => m.surum > 1 && h('a', { className: 'im', href: `#madde-${m.no}-degisiklik`, onclick: () => { listeYeri = scrollY; }, title: 'Ne değişti, neden değişti?' }, `${m.surum}. sürüm`);
const durumlar = m => { const d = durumu(m); return [d === 'toplaniyor' ? h('span', null, DURUM[d]) : h('span', { className: d === 'oylama' ? 'im dolu' : 'im' }, DURUM[d]), surumEtiketi(m), m.sayi.yorum > 0 && h('span', null, `${sayi(m.sayi.yorum)} görüş`)]; };
// Dizinde tek satır, arama sonucunda kısa anlatımla
const satir = (m, uzun) => h('div', { className: 'madde' }, h('span', { className: 'no' }, m.no),
  h('div', null, h('a', { href: '#madde-' + m.no, onclick: () => { listeYeri = scrollY; } }, m.baslik), uzun && h('p', { className: 'gri' }, m.ek?.halk || m.ozet)), h('span', { className: 'ust' }, durumlar(m)));
const suzme = { ara: '', kisim: '', durum: '' }, acikGrup = new Set();
function listeCiz() {
  const q = suzme.ara.toLocaleLowerCase('tr-TR').trim();
  const l = L.maddeler.filter(m => (!suzme.kisim || m.kisim === suzme.kisim)
    && (!suzme.durum || durumu(m) === suzme.durum)
    && (!q || (/^\d+$/.test(q) ? m.no === +q : `madde ${m.no} ${m.baslik} ${m.metin.join(' ')} ${m.ek ? m.ek.halk + ' ' + m.ek.hayat : ''}`.toLocaleLowerCase('tr-TR').includes(q))));
  const ariyor = !!(q || suzme.kisim || suzme.durum), gruplar = Object.keys(KISIM).map(k => [k, l.filter(m => m.kisim === k)]).filter(([, g]) => g.length);
  $('liste').replaceChildren(...(!l.length ? [h('p', { className: 'gri' }, 'Bu aramaya uyan madde yok. Başka bir sözcük dene.')]
    : ariyor ? [h('div', { className: 'liste' }, l.map(m => satir(m, true)))]
      : gruplar.map(([k, g]) => h('details', { className: 'grup', open: acikGrup.has(k), ontoggle: e => { e.target.open ? acikGrup.add(k) : acikGrup.delete(k); } },
        h('summary', null, h('h3', null, KISIM[k]), h('span', { className: 'gri' }, `${g.length} madde`)), h('div', { className: 'liste' }, g.map(m => satir(m)))))));
  $('bulunan').textContent = ariyor ? `${l.length} madde bulundu` : '';
}
// Önce okunmamışlar, onların da az yorum almış yarısı arasından rastgele
function maddeGetir(haric) {
  const okunan = depo.oku('sa_okunan', []), hepsi = L.maddeler.filter(m => m.no !== haric), yeni = hepsi.filter(m => !okunan.includes(m.no));
  const havuz = [...(yeni.length ? yeni : hepsi)].sort((a, b) => a.sayi.yorum - b.sayi.yorum), yari = havuz.slice(0, Math.ceil(havuz.length / 2));
  location.hash = 'madde-' + yari[Math.floor(Math.random() * yari.length)].no;
}
const NEDEN_VAR = ['Herkes anayasanın kendi hayatına ne yaptığını bilsin.', 'Gücü elinde tutan herkes sınırlansın ve denetlensin.', 'Siyasetçiler anayasayı değiştirmek istediğinde, halkın haklarını savunan güçlü bir ses olsun.'];
const ADIMLAR = [['Oku', 'Bir konu ya da madde seç. Sade anlatım ve günlük hayattan örnek, tam metnin hemen üstünde.'], ['Görüşünü yaz', 'Üyelik gerekmez. Bir cümleye dokunup yorum yaz ya da daha iyisini öner.'], ['Özet hazırlanır', 'Bir hafta dolunca veya 50 görüş gelince destek, itiraz ve azınlık görüşleri özetlenir.'],
  AYAR.oylama ? ['Katılımcılar oylar', 'Görüşlerden yazılan seçenekler oylanır. Yarıdan fazla oy alan metin taslağın yeni sürümü olur.'] : ['Oylama açılır', 'Yeterli katılım oluşunca, görüşlerden yazılan seçenekler oylanacak. Metni katılımcılar değiştirecek.']];
const kisalt = (t, n) => t.length > n ? t.slice(0, t.lastIndexOf(' ', n)) + '…' : t;
async function sonYorumlar(kutu) {
  const l = (await veri.sonYorumlar().catch(() => [])).map(y => [y, L.maddeler.find(m => m.id === y.madde_id)]).filter(([, m], i, hepsi) => m && hepsi.findIndex(x => x[1] === m) === i).slice(0, 4); // her maddeden en yenisi
  kutu.replaceChildren(...(l.length ? l.map(([y, m]) => h('a', { href: `#madde-${m.no}-yorumlar` }, h('span', { className: 'gri kucuk' }, `Madde ${m.no}: ${m.baslik}`), h('p', { className: 'alinti' }, `“${kisalt(y.metin, 160)}”`), h('span', { className: 'gri kucuk' }, `${y.isim}${y.il ? `, ${y.il}` : ''} · ${tarih(y.tarih)}`)))
    : [h('p', null, 'Tartışma yeni başlıyor. Bir madde seçip ilk yorumu sen yaz.')]));
}
function ana() {
  const tartisilan = L.maddeler.filter(m => !m.oylama && (+m.sayi.donem || +m.sayi.tartisma)).sort((a, b) => (b.sayi.tartisma - a.sayi.tartisma) || (b.sayi.donem - a.sayi.donem)).slice(0, 4);
  const oyda = L.maddeler.filter(m => m.oylama), yorumlar = h('div', { className: 'oyk' }), top = f => L.maddeler.reduce((t, m) => t + Number(f(m) || 0), 0);
  const sayilar = [[L.maddeler.length, 'madde'], [top(m => m.sayi.yorum), 'yorum ve öneri'], [top(m => m.sayi.gorus), 'olumlu veya olumsuz görüş'], [L.maddeler.filter(m => m.surum > 1).length, 'katılımcı oylarıyla değişen madde']].filter(([n]) => n > 0);
  const sec = (ad, id, secenekler, alan) => h('label', { htmlFor: id }, ad, h('select', { id, onchange: e => { suzme[alan] = e.target.value; listeCiz(); } }, secenekler.map(([d, y]) => h('option', { value: d, selected: suzme[alan] === d }, y))));
  $('icerik').replaceChildren(...[
    h('section', { className: 'bant hero', id: 'amac' }, h('div', { className: 'ic' },
      h('div', null, h('h1', null, 'Bu senin anayasan.'),
        h('p', null, 'İnsan onurunu merkeze alan, özgürlükçü ve laik bir cumhuriyet anayasasını birlikte yazıyoruz. Bir siyasetçinin ya da askerin değil, halkın yararı için.'),
        h('div', { className: 'dugmeler' }, h('a', { className: 'dugme', href: '#konular' }, 'Anayasayı keşfet'), h('button', { type: 'button', className: 'dugme cizgili', onclick: () => maddeGetir() }, 'Bana 1 madde getir'), tartisilan.length > 0 && h('a', { className: 'dugme cizgili', href: '#tartismalar' }, 'Süren tartışmalar'))),
      h('div', { className: 'sayfa' }, h('h2', null, 'Neden buradayız?'), h('ul', { className: 'neden' }, NEDEN_VAR.map(x => h('li', null, x)))),
      h('p', { className: 'hukuki' }, 'Bu metin yürürlükteki anayasa değildir. Yurttaşların tartışmasına açılmış sivil bir taslaktır.'))),
    h('section', { className: 'bant alt', id: 'konular' }, h('div', { className: 'ic' }, h('h2', null, 'Hangi konuyu merak ediyorsun?'), h('p', { className: 'gri' }, 'Madde numarasını bilmene gerek yok.'),
      h('div', { className: 'konukart' }, KONULAR.map(k => h('a', { href: '#konu-' + k.id }, h('h3', null, k.ad), h('p', null, k.soru), h('span', { className: 'gri kucuk' }, `${k.maddeler.length} madde`)))))),
    oyda.length > 0 && h('section', { className: 'bant', id: 'oylamalar' }, h('div', { className: 'ic' }, h('h2', null, 'Süren oylamalar'), h('div', { className: 'oyk' }, oyda.map(m => h('a', { href: `#madde-${m.no}-oylama`, className: 'oyda' }, h('span', { className: 'gri' }, `Madde ${m.no}, ${kalan(m.oylama.bitis)}`), h('h3', null, m.baslik), m.ek && h('p', null, m.ek.halk), h('strong', null, 'Seçenekleri gör ve oy ver')))))),
    tartisilan.length > 0 && h('section', { className: 'bant', id: 'tartismalar' }, h('div', { className: 'ic' }, h('h2', null, 'Süren tartışmalar'), h('div', { className: 'oyk' }, tartisilan.map(m => { const [, ne, pay] = surec(m); return h('a', { href: `#madde-${m.no}-yorumlar` }, h('span', { className: 'gri kucuk' }, `Madde ${m.no}`), h('h3', null, m.baslik), h('p', null, ne), pay != null && dolum(pay, ne), +m.sayi.tartisma > 0 && h('strong', null, `${sayi(m.sayi.tartisma)} metin önerisi tartışmada`)); })))),
    h('section', { className: 'bant', id: 'son-yorumlar' }, h('div', { className: 'ic' }, h('h2', null, 'Son yorumlar'), yorumlar)),
    h('section', { className: 'bant koyu', id: 'nasil' }, h('div', { className: 'ic' }, h('h2', null, 'Nasıl çalışıyor?'),
      h('ol', { className: 'adimlar' }, ADIMLAR.map(([b, p]) => h('li', null, h('h3', null, b), h('p', null, p)))),
      h('div', { className: 'sayilar' }, sayilar.map(([n, a]) => h('p', { className: 'gri' }, h('b', { style: 'color:#fff' }, sayi(n)), a))), h('p', { className: 'gri' }, TEMSIL))),
    h('section', { className: 'bant', id: 'maddeler' }, h('div', { className: 'ic' }, h('h2', null, `Bütün maddeler (${L.maddeler.length})`),
      h('div', { className: 'suzgec' }, h('label', { htmlFor: 'ara' }, 'Maddelerde ara', h('input', { id: 'ara', type: 'search', placeholder: 'Sözcük veya madde numarası', value: suzme.ara, oninput: e => { suzme.ara = e.target.value; listeCiz(); } })),
        sec('Bölüm', 'kisim', [['', 'Tüm bölümler'], ...Object.entries(KISIM)], 'kisim'), sec('Durum', 'durum', [['', 'Hepsi'], ...Object.entries(DURUM).filter(([k]) => AYAR.oylama || !['oylama', 'surum'].includes(k))], 'durum')),
      h('p', { id: 'bulunan', className: 'gri', role: 'status' }), h('div', { id: 'liste' }), h('p', null, 'Maddeler dışında: ', h('a', { href: '#baslangic' }, 'Başlangıç metni'), ' ve ', h('a', { href: '#yeminler' }, 'Ek I: Yemin metinleri'))))].filter(Boolean));
  listeCiz(); sonYorumlar(yorumlar);
}
function konuSayfasi(id) {
  const k = KONULAR.find(x => x.id === id); if (!k) return ana();
  document.title = k.ad;
  $('icerik').replaceChildren(h('section', { className: 'bant madde-bas', style: 'padding-block:24px 36px' }, h('div', { className: 'ic' }, h('a', { className: 'geri', href: '#konular' }, 'Tüm konular'), h('h1', { style: 'font-size:clamp(30px,4.4vw,48px)' }, k.ad), h('p', null, k.soru))),
    h('section', { className: 'bant' }, h('div', { className: 'ic' }, h('div', { className: 'liste' }, k.maddeler.map(n => satir(L.maddeler.find(m => m.no === n), true))))));
}

// ---- Madde sayfası ----
// Hızlı görüş: oylamadan ayrıdır, metni değiştirmez. Dağılım herkese açıktır.
function gorusBlok(m) {
  const kutu = h('section', { className: 'blok gorus' }), anahtar = m.id + '/' + m.surum;
  const ciz = () => {
    const secili = bende.gorus[anahtar], a = +(m.sayi.olumlu || 0), t = +(m.sayi.gorus || 0), yuzde = t ? Math.round(a / t * 100) : 0;
    const dugme = (yon, ad) => h('button', { className: 'dugme ikincil', type: 'button', 'aria-pressed': String(secili === yon), onclick: async () => {
      if (secili === yon) return;
      try { const s = await veri.gorusVer(m.id, yon, kimlik); bende.gorus[anahtar] = yon; sakla(); m.sayi.olumlu = +s.olumlu; m.sayi.gorus = +s.olumlu + +s.olumsuz; ciz(); bildir('Görüşün kaydedildi. Nedenini yorum olarak yazabilirsin.'); } catch (e) { bildir(hataYaz(e)); }
    } }, ad);
    kutu.replaceChildren(h('h2', null, 'Bu metin sence nasıl?'), h('p', { className: 'gri' }, h('strong', null, 'Bu bir oylama değildir, metni değiştirmez.'), ' Hızlıca ne düşündüğünü gösterir.'), h('div', { className: 'yon' }, dugme('olumlu', 'Olumlu'), dugme('olumsuz', 'Olumsuz')),
      ...(t > 0 ? [h('div', { className: 'cubuk', role: 'img', 'aria-label': `Yüzde ${yuzde} olumlu` }, h('i', { className: 'arti', style: `width:${a / t * 100}%` }), h('i', { style: `width:${100 - a / t * 100}%` })), h('p', null, `%${yuzde} olumlu, %${100 - yuzde} olumsuz (${sayi(t)} görüş)`)]
        : [h('p', { className: 'gri' }, 'Henüz görüş bildirilmedi.')]));
  };
  ciz(); return kutu;
}
const anlatimBlok = m => h('div', { className: 'sade' }, m.ek ? [h('p', null, h('strong', null, 'Kısaca: '), m.ek.halk), h('details', null, h('summary', null, 'Hayatımı nasıl etkiler?'), h('p', null, m.ek.hayat), h('p', { className: 'kimler' }, h('strong', null, 'Kimleri etkiler? '), m.ek.kimler.join(', ')))] : h('p', null, 'Sade anlatım, maddenin yeni metnine göre hazırlanıyor.'));
const baglar = m => L.baglar.filter(b => b[0] === m.no || b[1] === m.no).map(([a, b, neden]) => [L.maddeler.find(x => x.no === (a === m.no ? b : a)), neden]).filter(([x]) => x);
function baglantiBlok(m) {
  const l = baglar(m); if (!l.length) return null;
  const ciz = p => h('ul', { className: 'baglar' }, p.map(([x, neden]) => h('li', null, h('a', { href: '#madde-' + x.no }, `Madde ${x.no}: ${x.baslik}`), h('span', { className: 'gri' }, neden))));
  return h('section', { className: 'blok' }, h('h2', null, 'Bağlantılı maddeler'), h('p', { className: 'gri' }, 'Bu maddedeki bir değişiklik şunları da etkileyebilir:'), ciz(l.slice(0, 4)),
    l.length > 4 && h('details', null, h('summary', null, `${l.length - 4} bağlantı daha`), ciz(l.slice(4))));
}
// Maddenin metni: fıkraya dokununca yorum ve öneri düğmeleri açılır; değişmişse eski ve yeni metin karşılaştırılır.
const cumleler = p => p.split(/(?<=[.!?])(?<!(?:^|\s)\p{Ll}\.)\s+(?=[\p{Lu}"“])|\s+(?=\p{Ll}[.)]\s)/u);
const bent = c => /^\p{Ll}[.)]\s/u.test(c); // a. b. c. bentleri ayrı satırda durur
// Uzun fıkrayı okunabilir öbeklere ayırır; metnin kendisi değişmez
const obekle = parca => { const l = [[]]; let boy = 0; parca.forEach((c, i) => { if (boy > 0 && boy + c.length > 420) { l.push([]); boy = 0; } l.at(-1).push([c, i]); boy += c.length; }); return l; };
function metinBlok(m, d, yorum, degisiklik) {
  const alan = h('div', { className: 'blok' }), eski = d.gecmis[1], yeni = d.gecmis[0];
  let fark_ = !!(degisiklik && eski);
  const ciz = () => {
    yorum.kapat();
    const gec = (deger, ad) => h('button', { type: 'button', 'aria-pressed': String(fark_ === deger), onclick: () => { fark_ = deger; ciz(); } }, ad);
    const oylama = d.bitenler.find(o => o.secenek.some(x => x.kazandi && x.tur === 'alternatif') && (!yeni.oylama_id || o.id === yeni.oylama_id));
    const fikra = (p, i) => {
      const no = i + 1, n = yorum.kac(no), kutu = h('div', { className: 'fikra', id: 'fikra-' + no });
      const islem = h('div', { className: 'islem', id: 'islem-' + no, hidden: true });
      const ac = cumle => {
        alan.querySelectorAll('.islem').forEach(x => { x.hidden = true; }); alan.querySelectorAll('.fikra-no').forEach(x => x.setAttribute('aria-expanded', 'false'));
        yorum.isaretle(no, cumle); islem.hidden = false; numara.setAttribute('aria-expanded', 'true');
        islem.replaceChildren(h('button', { type: 'button', className: 'dugme', onclick: () => { islem.hidden = true; yorum.ac(no, cumle); } }, cumle ? 'Bu cümleye yorum yaz' : 'Bu fıkraya yorum yaz'),
          ...(kilitli(m) ? [] : [h('button', { type: 'button', className: 'dugme ikincil', onclick: () => { islem.hidden = true; yorum.ac(no, '', true); } }, 'Metin öner')]),
          h('button', { type: 'button', className: 'metin-dugme', onclick: () => { islem.hidden = true; numara.setAttribute('aria-expanded', 'false'); yorum.isaretle(0, ''); numara.focus(); } }, 'Kapat'));
      };
      const numara = h('button', { type: 'button', className: 'fikra-no', 'aria-expanded': 'false', 'aria-controls': islem.id, 'aria-label': `${no}. fıkra: görüş yaz`, onclick: () => ac('') }, no);
      const parca = cumleler(p);
      kutu.append(numara, h('div', null, h('div', { className: 'yazi-metin' }, (p.length > 600 && !parca.some(bent) ? obekle(parca) : [parca.map((c, j) => [c, j])]).map(o => h('span', { className: 'obek' }, o.flatMap(([c, j]) => [j > 0 && ' ', h('span', { className: 'cumle' + (bent(c) ? ' bent' : ''), 'data-cumle': c, onclick: () => { if (!String(getSelection())) ac(parca.length > 1 ? c : ''); } }, c)])))),
        islem, n > 0 && h('div', { className: 'notlar' }, h('button', { type: 'button', 'aria-label': `${no}. fıkranın ${n} görüşünü gör`, onclick: () => yorum.goster(no) }, `${sayi(n)} görüş`)), h('div', { className: 'yuva' })));
      return kutu;
    };
    alan.replaceChildren(...[eski && h('div', { className: 'konular', role: 'group', 'aria-label': 'Metin görünümü' }, gec(false, 'Güncel metin'), gec(true, 'Ne değişti?')),
      fark_ ? h('div', { className: 'blok karsilastirma' }, h('p', { className: 'gri' }, `${eski.surum}. sürümden ${yeni.surum}. sürüme, ${tarih(yeni.tarih)}. `, h('del', null, 'Çıkarılan'), ' ', h('ins', null, 'Eklenen')),
        eski.baslik !== yeni.baslik && h('p', null, h('strong', null, 'Başlık: '), fark(eski.baslik, yeni.baslik)),
        h('div', { className: 'metin' }, Array.from({ length: Math.max(eski.metin.length, yeni.metin.length) }, (_, i) => h('div', { className: 'fikra' + (eski.metin[i] === yeni.metin[i] ? ' ayni' : ' degisen') }, h('b', null, i + 1), eski.metin[i] === yeni.metin[i] ? h('span', null, yeni.metin[i]) : yanYana(eski.metin[i] || '', yeni.metin[i] || '', { adlar: ONCE_SONRA })))),
        h('div', { className: 'sade' }, h('strong', null, 'Neden değişti?'), h('p', null, yeni.neden), oylama && h('p', null, `Oylamada ${sayi(oylama.toplam_oy)} oyun ${sayi(oylama.secenek.find(x => x.kazandi).oy_sayisi)} tanesi bu metne verildi.`), h('button', { type: 'button', className: 'metin-dugme', onclick: () => sekmeAc('gecmis') }, 'Tüm geçmişi gör')))
        : [h('p', { className: 'gri kucuk' }, 'Görüş yazmak istediğin cümleye dokun.'), h('div', { className: 'metin' }, m.metin.map(fikra)), m.metin.some(p => /Ek I[’']/.test(p)) && h('p', null, h('a', { href: '#yeminler' }, 'Ek I: Yemin metinlerini oku'))]].flat().filter(Boolean));
  };
  yorum.metinCiz = ciz; ciz();
  return h('section', { className: 'blok', id: 'madde-metni' }, h('div', { className: 'sira' }, h('h2', null, 'Tam metin'), buyut()), alan);
}
// Oylamanın yanında duran şeffaflık kutusu
const guvenIci = () => [['Şişirilmiş oylar', 'Bot koruması var ve her tarayıcı bir oy verir. Kimlik sormadığımız için bir kişinin birden çok oy vermesini tümüyle önleyemeyiz. Olağan dışı bir yığılmada oylama durdurulur ve nedeni yayınlanır.'],
  ['Özeti kim çıkarıyor?', 'Yapay zekâ, silinmemiş görüşlerin hepsinden. Azınlıkta kalan görüşler ayrı başlıkta yer alır.'],
  ['Seçenekleri kim yazıyor?', 'Yapay zekâ, yoğunlaşan görüşlerden. Yazan ile denetleyen ayrı yapay zekâ görevleridir.'],
  ['Oylanamayan ilkeler', 'İnsan onuru, temel haklar, laiklik, cumhuriyet ve kuvvetler ayrılığı zayıflatılamaz.']].map(([b, p]) => h('div', null, h('strong', null, b), h('p', null, p))).concat(h('p', null, h('strong', null, TEMSIL), ' ', h('a', { href: '#kurallar' }, 'Kuralların tamamı')));
function oylamaBlok(o, m, d) {
  const verdigim = bende.oy[o.id], l = baglar(m), ad = s => s.tur === 'mevcut' ? 'Mevcut metin' : s.baslik, mevcut = o.secenek.find(s => s.tur === 'mevcut')?.metin || m.metin;
  // Bütün seçenekler aynı fıkraları, aynı biçimde gösterir; sıra ziyaretçiye göre karışır.
  const uzun = Math.max(...o.secenek.map(s => s.metin.length)), farkli = Array.from({ length: uzun }, (_, i) => i).filter(i => o.secenek.some(s => s.metin[i] !== mevcut[i]));
  const sirali = [...o.secenek].sort((a, b) => (damga([kimlik, String(a.id)]) < damga([kimlik, String(b.id)]) ? -1 : 1));
  const hata = h('p', { className: 'hata', role: 'alert' }), dugme = h('button', { className: 'dugme' }, verdigim ? 'Oyumu değiştir' : 'Oyumu ver');
  const durum = h('p', { className: 'verildi', hidden: !verdigim }), yazDurum = id => { const s = o.secenek.find(x => x.id === id); durum.textContent = s ? `Oyun: ${ad(s)}` : ''; durum.hidden = !s; }; yazDurum(verdigim);
  return h('section', { className: 'blok', id: 'oy-ver' }, h('h2', null, o.tur === 2 ? 'İkinci tur oylaması' : 'Oyla: hangi metin olsun?'),
    h('p', null, `${kalan(o.bitis)}. Şimdiye kadar ${sayi(o.toplam)} oy kullanıldı. Kimseyi yönlendirmemek için dağılım, oylama bitince açıklanır.`),
    l.length > 0 && h('p', { className: 'gri' }, 'Oy verirken bağlantılı maddeleri de düşün: ', l.slice(0, 6).flatMap(([x], i) => [i > 0 && ', ', h('a', { href: '#madde-' + x.no, title: x.baslik }, `Madde ${x.no}`)]), '.'),
    h('form', { onsubmit: async e => {
      e.preventDefault(); const s = new FormData(e.target).get('secenek'); if (!s) { hata.textContent = 'Önce bir seçenek işaretle.'; return; }
      dugme.disabled = true; hata.textContent = '';
      try { await veri.oyVer(o.id, Number(s), kimlik); bende.oy[o.id] = Number(s); sakla(); dugme.textContent = 'Oyumu değiştir'; yazDurum(Number(s)); bildir('Oyun kaydedildi. Oylama bitene kadar değiştirebilirsin.'); } catch (x) { hata.textContent = hataYaz(x); }
      dugme.disabled = false;
    } }, h('div', { className: 'secenekler' }, sirali.map(s => h('label', { className: 'secenek' }, h('span', { className: 'ust' }, h('input', { type: 'radio', name: 'secenek', value: s.id, checked: verdigim === s.id }), 'Bunu seç'), h('h3', null, ad(s)), h('p', null, s.aciklama),
      h('div', { className: 'metin' }, farkli.map(i => h('p', { className: 'fikra' }, h('b', null, i + 1), h('span', null, s.metin[i] ? fark(mevcut[i] || '', s.metin[i]).filter(x => x.tagName !== 'DEL').map(x => x.tagName ? h('u', null, x.textContent) : x) : 'Bu fıkra yok.')))),
      h('p', null, h('strong', null, 'Gerekçe: '), s.gerekce || 'Yazılmadı.'), h('p', { className: 'gri kucuk' }, `${sayi(s.yorum_sayisi)} görüşe dayanıyor`)))), h('p', { className: 'gri kucuk' }, 'Yalnızca seçenekler arasında değişen fıkralar gösterilir. Altı çizili sözcükler mevcut metinden farklıdır. Seçeneklerin sırası her ziyaretçide değişebilir.'), hata, durum, dugme),
    h('aside', { className: 'guven serit', 'aria-labelledby': 'guven-baslik' }, h('h3', { id: 'guven-baslik' }, 'Bu oylama nasıl korunuyor?'), guvenIci()));
}
function ozetBlok(o) {
  if (!o) return null;
  const sutun = (baslik, l, bos) => h('div', { className: 'sutun' }, h('h3', null, baslik), l.length ? l.map(k => h('div', { className: 'konu' }, h('div', null, h('span', null, k.baslik), h('span', null, `${sayi(k.yorum)} görüş`)), h('p', null, k.aciklama), AYAR.oylama && k.alternatif && h('span', { className: 'im' }, 'Seçenek yazıldı'))) : h('p', { className: 'gri' }, bos));
  return h('details', { className: 'ozet', open: innerWidth > 900 }, h('summary', null, h('h2', null, 'Görüşlerin özeti')), h('p', { className: 'gri' }, `${sayi(o.yorum_sayisi)} yorum ve önerinin özeti, ${tarih(o.bitis)}. Yapay zekâ hazırladı. Bir görüş birden çok başlıkta sayılabilir.`),
    o.ortak.length > 0 && h('div', { className: 'ortak' }, h('h3', null, 'Ortaklaşılan noktalar'), h('ul', null, o.ortak.map(x => h('li', null, x)))),
    h('div', { className: 'sutunlar' }, sutun('Destekleyen ana gerekçeler', o.destek, 'Bu dönemde destek gerekçesi yazılmadı.'), sutun('İtiraz edilen ana gerekçeler', o.itiraz, 'Bu dönemde itiraz gerekçesi yazılmadı.'), sutun('Azınlıkta kalan görüşler', o.azinlik, 'Bu dönemde ayrışan bir azınlık görüşü yok.')));
}
async function benimBlok(m) {
  const kutular = [];
  for (const y of bende.yorum.filter(y => y.madde === m.id)) {
    const d = await veri.durum(y.id, y.takip).catch(() => null);
    if (!d || d.durum !== 'silindi' || d.neden === 'sahibi_sildi') continue;
    const k = h('div', { className: 'silinen' }, h('strong', null, 'Yorumun silindi'), d.metin && h('p', null, `“${d.metin}”`), h('p', null, 'Neden: ' + (NEDEN[d.neden] || d.neden) + '. Kurala uygun biçimde yeniden yazabilirsin.'),
      d.itiraz_sonucu ? h('p', null, 'İtirazının sonucu: ' + d.itiraz_sonucu) : d.itiraz_edildi && h('p', null, 'İtirazın inceleniyor.'));
    if (d.itiraz_acik) {
      const t = h('textarea', { id: 'itiraz-' + y.id, maxLength: 1000, required: true });
      k.append(h('details', null, h('summary', null, 'Silinmesine itiraz et'), h('form', { onsubmit: async e => { e.preventDefault(); try { if (!await veri.itiraz(y.id, y.takip, t.value, kimlik)) throw new Error(); k.replaceChildren(h('strong', null, 'İtirazın alındı'), h('p', null, 'Sonucu gerekçesiyle burada göreceksin.')); } catch (x) { bildir(hataYaz(x)); } } },
        h('label', { htmlFor: t.id }, 'Neden yayında kalmalı?', t), h('button', { className: 'dugme' }, 'İtirazı gönder'))));
    }
    kutular.push(k);
  }
  return kutular;
}
const ETIKET = { genel: ['Genel görüş', 'Bu madde hakkında ne düşünüyorsun?'], eksik: ['Eksik nokta', 'Örnek: Bu kararı kimin denetleyeceği yazmıyor, çünkü…'], hukuki: ['Hukuki risk', 'Örnek: Bu cümle kötüye kullanılabilir, çünkü…'], dil: ['Dil ve anlatım', 'Örnek: “Makul süre” anlaşılmıyor, kaç gün olduğu yazılsın.'], destek: ['Destek gerekçesi', 'Örnek: Bu fıkra aynen kalmalı, çünkü…'], alternatif: ['Metin önerisi', 'Örnek: Süre belirsiz kalıyordu, çünkü…'] };
// Hangi yorum hangi seçeneğe dayanak oldu?
const dayanaklar = d => [d.acik, ...d.bitenler].filter(Boolean).flatMap(o => o.secenek.filter(s => s.tur === 'alternatif').map(s => ({ s, o })));
const alintilar = (s, d) => { const l = d.yorumlar.filter(y => (s.dayanak || []).includes(y.id)).slice(0, 5); return l.length > 0 && l.map(y => h('blockquote', null, y.metin)); };
// Paylaşım: telefonda uygulama seçici, bilgisayarda bağlantı kopyalama. İkisi de olmazsa bağlantı ekranda gösterilir.
async function paylas(m, yorum) {
  const baslik = `Madde ${m.no}: ${m.baslik}`, adres = AYAR.siteAdresi ? `${AYAR.siteAdresi.replace(/\/$/, '')}/paylas/madde-${m.no}.html${yorum ? '#yorum-' + yorum : ''}` : '';
  if (!adres) return paylasKutu(m, baslik, yorum); // deneme sürümü: önizleme
  if (navigator.share && matchMedia('(pointer:coarse)').matches) { try { return await navigator.share({ title: baslik, text: `${baslik}. Sen ne düşünüyorsun?`, url: adres }); } catch (e) { if (e.name === 'AbortError') return; } }
  try { await navigator.clipboard.writeText(adres); bildir('Bağlantı kopyalandı.'); } catch { paylasKutu(m, baslik, yorum, adres); }
}
function paylasKutu(m, baslik, yorum, adres) {
  const kutu = h('dialog', { className: 'paylas', 'aria-labelledby': 'paylas-baslik', onclose: () => kutu.remove(), onclick: e => { if (e.target === kutu) kutu.close(); } }, h('div', null, h('h2', { id: 'paylas-baslik' }, yorum ? 'Bu yorumu paylaş' : 'Bu maddeyi paylaş'),
    adres ? h('label', { htmlFor: 'paylas-adres' }, 'Bağlantıyı kopyala', h('input', { id: 'paylas-adres', readOnly: true, value: adres, onfocus: e => e.target.select() }))
      : h('p', null, yorum ? 'Bağlantı maddeyi bu görselle tanıtır, açılınca doğrudan bu yoruma gider.' : 'Bağlantı paylaşılınca bu görsel ve başlık görünür.', ' Deneme sürümünde bağlantı verilmez.'),
    h('img', { src: `paylas/${m.no}.jpg`, width: 1200, height: 630, alt: `${baslik}. ${m.ek?.halk || ''}` }), h('button', { type: 'button', className: 'dugme ikincil', onclick: () => kutu.close() }, 'Kapat')));
  document.body.append(kutu); kutu.showModal();
}
async function yorumBlok(m, d) {
  const guncel = y => y.surum === m.surum, sec = { etiket: '', fikra: 0, sira: 'yeni' }, hedef = { fikra: 0, alinti: '' }, turler = Object.entries(ETIKET).filter(([k]) => k !== 'alternatif' || !kilitli(m));
  const blok = { kac: i => d.yorumlar.filter(y => guncel(y) && y.fikra === i).length, metinCiz() {} };
  const baslik = h('h2', { id: 'yorumlar-baslik' }), liste = h('div'), suzgec = h('div', { className: 'konular', role: 'group', 'aria-label': 'Yorumları süz' });
  const katki = y => dayanaklar(d).filter(({ s }) => (s.dayanak || []).includes(y.id)).map(({ s, o }) => h('button', { type: 'button', className: 'katki', onclick: () => sekmeAc(o.durum === 'bitti' ? 'gecmis' : 'oylama') }, s.kazandi ? `Bu görüş yeni metne dönüştü: ${s.baslik}` : `Bu görüşten bir seçenek yazıldı: ${s.baslik}`));
  const ilkler = () => d.yorumlar.filter(y => !y.ust), yanitlari = id => d.yorumlar.filter(y => y.ust === id).sort((a, b) => (a.tarih < b.tarih ? -1 : 1));
  const silDugme = (y, benim) => h('button', { type: 'button', onclick: async () => { try { await veri.sil(y.id, benim.takip, kimlik); d.yorumlar = d.yorumlar.filter(x => x.id !== y.id); yanitlari(y.id).forEach(x => { x.ust_silindi = true; }); bende.yorum = bende.yorum.filter(x => x.id !== y.id); sakla(); ciz(); blok.metinCiz(); bildir(y.ust ? 'Yanıtın silindi.' : 'Görüşün silindi.'); } catch (e) { bildir(hataYaz(e)); } } }, y.ust ? 'Yanıtımı sil' : 'Görüşümü sil');
  const katilDugme = (y, benim) => { if (benim) return +y.katilan > 0 && h('span', { className: 'gri kucuk' }, `${sayi(y.katilan)} katılım`);
    const b = h('button', { type: 'button', className: 'katil', onclick: async () => { const yeni = !bende.katil[y.id]; b.disabled = true;
      try { y.katilan = await veri.katil(y.id, yeni, kimlik); if (yeni) bende.katil[y.id] = 1; else delete bende.katil[y.id]; sakla(); yaz_(); b.dispatchEvent(new Event('sayi')); } catch (e) { bildir(hataYaz(e)); } b.disabled = false; } });
    const yaz_ = () => { b.setAttribute('aria-pressed', String(!!bende.katil[y.id])); b.textContent = (y.oneri ? 'Destekliyorum' : 'Katılıyorum') + (+y.katilan > 0 ? ` (${sayi(y.katilan)})` : ''); };
    yaz_(); return b; };
  const imza = y => h('span', { className: 'gri kucuk' }, `${y.isim}${y.il ? `, ${y.il}` : ''} · ${tarih(y.tarih)}`);
  const yanitKart = y => { const benim = bende.yorum.find(b => b.id === y.id); return h('article', { className: 'yanit' }, h('p', null, y.metin), h('div', { className: 'ust' }, imza(y), benim && h('strong', null, 'Senin yazdığın')), h('div', { className: 'eylem' }, katilDugme(y, benim), benim && silDugme(y, benim))); };
  const yanitAlani = id => { const l = yanitlari(id); return l.length > 0 && h('div', { className: 'yanitlar' }, l.slice(0, 2).map(yanitKart), l.length > 2 && h('details', { open: l.slice(2).some(y => bende.yorum.some(b => b.id === y.id)) }, h('summary', null, `${l.length - 2} yanıt daha`), l.slice(2).map(yanitKart))); };
  // Yanıt formu istenince kurulur; aynı anda tek form açık kalır.
  const yanitAc = (y, kutu, dugme) => {
    document.querySelectorAll('.yanit-formu').forEach(f => f.remove());
    const metin = h('textarea', { id: 'yanit-metin', maxLength: 2000, required: true }), isim = h('input', { id: 'yanit-isim', maxLength: 40, autocomplete: 'off' }), hata = h('p', { className: 'hata', role: 'alert' }), gonder = h('button', { className: 'dugme' }, 'Yanıtla');
    const form = h('form', { className: 'yanit-formu', onsubmit: async e => {
      e.preventDefault(); const neden = suz(metin.value) || suz(isim.value) || (metin.value.trim().length < 3 && 'cok_kisa'); if (neden) { hata.textContent = HATA[neden]; return; }
      const g = { madde: m.id, etiket: 'yanit', ust: y.id, fikra: null, alinti: null, oneri: null, metin: metin.value, isim: isim.value, il: '', tarayici: kimlik, takip: crypto.randomUUID() }; gonder.disabled = true; hata.textContent = '';
      try { const id = await veri.yorumYaz(g); bende.yorum.push({ id, takip: g.takip, madde: m.id }); sakla();
        if (!AYAR.deneme) d.yorumlar.unshift({ id, ust: y.id, katilan: 0, surum: m.surum, etiket: 'yanit', isim: g.isim.trim() || 'Yurttaş', il: '', metin: g.metin.trim(), tarih: new Date().toISOString() });
        ciz(); bildir('Yanıtın yayında.'); } catch (x) { hata.textContent = hataYaz(x); gonder.disabled = false; }
    } }, h('label', { htmlFor: 'yanit-metin' }, `${y.isim} yazdı, sen ne diyorsun?`, metin), h('label', { htmlFor: 'yanit-isim' }, 'Takma ad (isteğe bağlı)', isim), rizaAlani('yanit-riza'), hata,
      h('div', { className: 'dugmeler' }, gonder, h('button', { type: 'button', className: 'dugme ikincil', onclick: () => { form.remove(); dugme.focus(); } }, 'Vazgeç')));
    kutu.append(form); metin.focus();
  };
  const rizaAlani = id => h('label', { htmlFor: id, className: 'riza' }, h('input', { type: 'checkbox', id, required: true }), h('span', null, 'Yazdıklarımın, siyasi görüşümü açıklasa bile, herkese açık yayınlanmasını kabul ediyorum. ', h('a', { href: '#gizlilik' }, 'Gizlilik metni')));
  const kart = y => { const yer = h('div'), yanitla = h('button', { type: 'button', onclick: () => yanitAc(y, yer, yanitla) }, 'Yanıtla'), benim = bende.yorum.find(b => b.id === y.id), eylem = katilDugme(y, benim), destek = y.oneri && guncel(y) && h('div', { className: 'destek' }), eski = y.oneri && (d.gecmis.find(g => g.surum === y.surum)?.metin[y.fikra - 1] || '');
    const destekYaz = () => { const n = +y.katilan || 0, ne = n >= DESTEK ? `${sayi(n)} destek, tartışmaya açıldı` : `${n}/${DESTEK} destek, tartışmanın açılmasına ${DESTEK - n} destek kaldı`; destek.replaceChildren(h('span', null, ne), dolum(Math.min(n / DESTEK, 1), ne)); };
    if (destek) { destekYaz(); if (eylem) eylem.addEventListener('sayi', destekYaz); }
    return h('article', { className: 'yorum', id: 'yorum-' + y.id, tabIndex: -1 }, h('div', { className: 'ust' }, y.etiket !== 'genel' && h('span', { className: 'im' }, ETIKET[y.etiket]?.[0]),
      y.fikra && (y.oneri && !eski ? h('span', null, 'Yeni fıkra') : guncel(y) ? h('button', { type: 'button', onclick: () => sekmeAc('madde', 'fikra-' + y.fikra) }, `${y.fikra}. fıkra`) : h('span', null, `${y.fikra}. fıkra`)),
      benim && h('strong', null, 'Senin yazdığın'), !guncel(y) && h('span', null, `${y.surum}. sürüme yazıldı`)),
      y.alinti && h('blockquote', null, y.alinti), y.oneri && yanYana(eski, y.oneri, { kisa: true }), h('p', null, y.metin), imza(y), katki(y), destek,
      h('div', { className: 'eylem' }, eylem, yanitla, h('button', { type: 'button', onclick: () => paylas(m, y.id) }, 'Paylaş'), benim && silDugme(y, benim)), yer, yanitAlani(y.id)); };
  const sirala = h('select', { id: 'sirala', onchange: e => { sec.sira = e.target.value; ciz(); } }, h('option', { value: 'yeni' }, 'En yeni'), h('option', { value: 'katilim' }, 'En çok katılınan')), siralaKutu = h('label', { htmlFor: 'sirala', className: 'sirala' }, 'Sırala', sirala);
  const ciz = () => {
    const hepsi = ilkler(); siralaKutu.hidden = hepsi.length < 2; baslik.textContent = hepsi.length ? `Yorumlar (${sayi(hepsi.length)})` : 'Yorumlar'; blok.sayiYaz?.(hepsi.length);
    const cip = (ad, acik, tikla) => h('button', { type: 'button', 'aria-pressed': String(acik), onclick: () => { tikla(); ciz(); } }, ad);
    const cipler = turler.map(([k, [ad]]) => [k, ad, hepsi.filter(y => y.etiket === k).length]).filter(([, , n]) => n);
    suzgec.replaceChildren(...[sec.fikra > 0 && cip(`${sec.fikra}. fıkra ×`, true, () => { sec.fikra = 0; }), ...(cipler.length > 1 ? cipler : []).map(([k, ad, n]) => cip(`${ad} (${n})`, sec.etiket === k, () => { sec.etiket = sec.etiket === k ? '' : k; }))].filter(Boolean));
    const l = hepsi.filter(y => (!sec.etiket || y.etiket === sec.etiket) && (!sec.fikra || (guncel(y) && y.fikra === sec.fikra)));
    if (sec.sira === 'katilim') l.sort((a, b) => b.katilan - a.katilan);
    const silinen = sec.etiket || sec.fikra ? [] : [...new Set(d.yorumlar.filter(y => y.ust && y.ust_silindi).map(y => y.ust))];
    liste.replaceChildren(...(l.length || silinen.length ? [...l.map(kart), ...silinen.map(id => h('article', { className: 'yorum' }, h('p', { className: 'gri' }, 'Bu yorum silindi. Yanıtları duruyor.'), yanitAlani(id)))] : [h('p', { className: 'gri' }, hepsi.length ? 'Bu süzgece uyan görüş yok.' : 'Henüz yorum yok. İlkini sen yaz.')]));
  };
  // Tek form: "Metin önerisi" seçilince fıkranın metni alana gelir, yurttaş üzerinde değiştirir.
  const hedefKutu = h('div', { className: 'hedef', hidden: true }), hata = h('p', { className: 'hata', role: 'alert' }), dugme = h('button', { className: 'dugme' }, 'Yayınla'), soru = h('span');
  const metin = h('textarea', { id: 'metin', name: 'metin', maxLength: 2000, required: true }), oneri = h('textarea', { id: 'oneri', name: 'oneri', maxLength: 4000 }), onizleme = h('div', { className: 'onizleme', 'aria-live': 'polite' });
  const fikraSec = h('select', { id: 'oneri-fikra', name: 'fikra', onchange: () => doldur() }, m.metin.map((_, i) => h('option', { value: i + 1 }, `${i + 1}. fıkra`)), h('option', { value: m.metin.length + 1 }, 'Yeni fıkra ekle'));
  const asil = () => m.metin[fikraSec.value - 1] || '', goster = () => { const y = oneri.value.trim(); onizleme.replaceChildren(h('strong', null, 'Önizleme'), y === asil() ? h('p', { className: 'gri kucuk' }, 'Metni değiştirdikçe farkı burada renkli göreceksin.') : yanYana(asil(), y, { kisa: true })); };
  const doldur = () => { oneri.value = asil(); goster(); }; oneri.addEventListener('input', goster); doldur();
  const oneriKutu = h('div', { className: 'hedef', hidden: true }, h('label', { htmlFor: 'oneri-fikra' }, 'Hangi fıkra?', fikraSec), h('label', { htmlFor: 'oneri' }, 'Sence nasıl yazılmalı? Metni değiştir.', oneri), onizleme);
  const onerirMi = () => form.elements.tur?.value === 'oneri', kategori = () => form.elements.kategori.value || 'genel';
  const turSec = () => { const o = onerirMi(); oneriKutu.hidden = !o; oneri.required = o; hedefKutu.hidden = o || !hedef.fikra; genelFikra.hidden = o || hedef.fikra > 0; kategoriKutu.hidden = o; metin.placeholder = ETIKET[o ? 'alternatif' : kategori()][1]; soru.textContent = o ? 'Neden böyle olmalı?' : 'Görüşün'; vazgec.hidden = !hedef.fikra; };
  const genelFikra = h('label', { htmlFor: 'yorum-fikra' }, 'Hangi fıkra hakkında?', h('select', { id: 'yorum-fikra', name: 'yorumFikra' }, h('option', { value: '' }, 'Maddenin tamamı'), m.metin.map((_, i) => h('option', { value: i + 1 }, `${i + 1}. fıkra`))));
  const secenekler = (ad, soru, l) => h('fieldset', { className: 'etiketler' }, h('legend', null, soru), l.map(([k, y], i) => h('label', null, h('input', { type: 'radio', name: ad, value: k, checked: i === 0, onchange: () => turSec() }), h('span', null, y))));
  const kategoriKutu = secenekler('kategori', 'Kategori', [['', 'Kategorisiz'], ...turler.filter(([k]) => !['genel', 'alternatif'].includes(k)).map(([k, [ad]]) => [k, ad])]);
  const vazgec = h('button', { type: 'button', className: 'dugme ikincil', onclick: () => { const no = hedef.fikra; blok.kapat(); document.querySelector(`#fikra-${no} .fikra-no`)?.focus(); } }, 'Vazgeç');
  const form = h('form', { id: 'yorum-formu', onsubmit: async e => {
    e.preventDefault(); const f = new FormData(form), o = onerirMi(), yeni = o ? f.get('oneri').trim() : null;
    const g = { madde: m.id, etiket: o ? 'alternatif' : kategori(), fikra: o ? Number(f.get('fikra')) : hedef.fikra || Number(f.get('yorumFikra')) || null, alinti: o ? null : hedef.alinti || null, oneri: yeni, metin: f.get('metin'), isim: f.get('isim'), il: f.get('il'), tarayici: kimlik, takip: crypto.randomUUID() };
    const neden = (o && (!yeni || yeni === asil()) && 'oneri_ayni') || suz(g.metin) || suz(g.isim) || (yeni && suz(yeni)) || (g.metin.trim().length < 3 && 'cok_kisa');
    if (neden) { hata.textContent = HATA[neden]; return; }
    dugme.disabled = true; hata.textContent = '';
    try { const id = await veri.yorumYaz(g); bende.yorum.push({ id, takip: g.takip, madde: m.id }); sakla();
      if (!AYAR.deneme) { d.yorumlar.unshift({ id, ust: null, katilan: 0, surum: m.surum, etiket: g.etiket, fikra: g.fikra, alinti: g.alinti, oneri: g.oneri, isim: g.isim.trim() || 'Yurttaş', il: g.il, metin: g.metin.trim(), tarih: new Date().toISOString() }); m.sayi.yorum++; m.sayi.donem = (+m.sayi.donem || 0) + 1; m.sayi.donem_ilk ??= new Date().toISOString(); }
      form.reset(); fikraSec.value = 1; doldur(); turSec(); sec.etiket = ''; sec.fikra = 0; ciz(); blok.metinCiz(); sekmeAc('yorumlar', 'yorumlar-baslik'); bildir('Görüşün yayında. Teşekkürler.'); } catch (x) { hata.textContent = hataYaz(x); }
    dugme.disabled = false;
  } }, hedefKutu,
    !kilitli(m) && secenekler('tur', 'Ne yapmak istiyorsun?', [['yorum', 'Yorum yaz'], ['oneri', 'Metin öner']]),
    oneriKutu, h('label', { htmlFor: 'metin' }, soru, metin), h('p', { className: 'gri kucuk' }, 'Görüşünü gerekçelendirmen tartışmayı zenginleştirir.'),
    h('details', null, h('summary', null, 'Fıkra, kategori veya takma ad ekle (isteğe bağlı)'), h('div', { className: 'yigin dar' }, genelFikra, kategoriKutu, h('div', { className: 'yan' }, h('label', { htmlFor: 'yorum-isim' }, 'Takma ad', h('input', { id: 'yorum-isim', name: 'isim', maxLength: 40, autocomplete: 'off' })), h('label', { htmlFor: 'yorum-il' }, 'İl', h('select', { id: 'yorum-il', name: 'il' }, h('option', { value: '' }, 'Belirtmek istemiyorum'), ILLER.map(i => h('option', { value: i }, i))))))),
    rizaAlani('yorum-riza'), hata,
    h('div', { className: 'dugmeler' }, dugme, vazgec));
  turSec();
  // Form ya Yorumlar sekmesinde açık durur ya da seçilen fıkranın altına taşınır; aynı anda bir yerdedir.
  const ev = h('div', null, form), tasindi = () => document.body.classList.toggle('yaziyor', hedef.fikra > 0);
  blok.isaretle = (fikra, alinti) => document.querySelectorAll('.cumle').forEach(c => c.classList.toggle('secili', !!alinti && c.dataset.cumle === alinti && c.closest('.fikra').id === 'fikra-' + fikra));
  blok.kapat = () => { hedef.fikra = 0; hedef.alinti = ''; hata.textContent = ''; ev.append(form); tasindi(); turSec(); blok.isaretle(0, ''); };
  blok.yaz = () => { blok.kapat(); sekmeAc('yorumlar'); form.scrollIntoView({ block: 'start' }); metin.focus({ preventScroll: true }); };
  blok.ac = (fikra, alinti, oner) => {
    hedef.fikra = fikra; hedef.alinti = alinti; const parca = cumleler(m.metin[fikra - 1]);
    hedefKutu.replaceChildren(h('strong', null, `${fikra}. fıkra hakkında`),
      ...(parca.length > 1 ? [h('label', { htmlFor: 'cumle-sec' }, 'Hangi bölüm?', h('select', { id: 'cumle-sec', onchange: e => { hedef.alinti = e.target.value; blok.isaretle(fikra, hedef.alinti); } }, h('option', { value: '' }, 'Fıkranın tamamı'), parca.map(c => h('option', { value: c, selected: c === alinti }, c.length > 90 ? c.slice(0, 88) + '…' : c))))] : []));
    if (form.elements.tur) form.elements.tur.value = oner ? 'oneri' : 'yorum';
    fikraSec.value = fikra; doldur(); $('fikra-' + fikra).querySelector('.yuva').append(form); tasindi(); turSec(); blok.isaretle(fikra, alinti); form.scrollIntoView({ block: 'nearest' }); (oner ? oneri : metin).focus({ preventScroll: true });
  };
  blok.goster = fikra => { sec.fikra = fikra; sec.etiket = ''; ciz(); sekmeAc('yorumlar', 'yorumlar-baslik'); };
  blok.ciz = ciz;
  const benim = await benimBlok(m);
  blok.alan = [h('section', { className: 'blok' }, m.ek && h('p', { className: 'sade' }, h('strong', null, 'Kısaca: '), m.ek.halk), ev, benim), ozetBlok(d.ozet), h('section', { className: 'blok' }, h('div', { className: 'sira' }, baslik, siralaKutu), h('p', { className: 'gri kucuk' }, 'Katılım ve destek sayıları karar oluşturmaz, metni değiştirmez. Üyelik olmadığı için bir kişi birden çok kez katılmış olabilir.'), suzgec, liste)].filter(Boolean);
  return blok;
}
function gecmisBlok(m, d) {
  const eski = d.gecmis, adim = (ad, ...ic) => h('li', null, h('strong', null, ad), ...ic);
  const yol = (s, o) => { const z = o?.ozet, kazanan = o?.secenek.find(x => x.kazandi), ornek = kazanan && alintilar(kazanan, d);
    return h('ol', { className: 'yol' },
      z && adim('Görüşler toplandı', h('p', null, `${tarih(z.baslangic)} ile ${tarih(z.bitis)} arasında ${sayi(z.yorum_sayisi)} görüş yazıldı.`), ornek && h('details', null, h('summary', null, 'Bu değişikliğe yol açan görüşlerden örnekler'), ornek)),
      z && adim('Özet çıktı', h('p', null, 'İtiraz: ' + z.itiraz.map(k => `${k.baslik} (${sayi(k.yorum)})`).join(', ') + '.'), z.destek.length > 0 && h('p', null, 'Destek: ' + z.destek.map(k => `${k.baslik} (${sayi(k.yorum)})`).join(', ') + '.'), z.azinlik.length > 0 && h('p', null, 'Azınlıkta kalan: ' + z.azinlik.map(k => `${k.baslik} (${sayi(k.yorum)})`).join(', ') + '.')),
      o && adim('Oylandı', sonuc(o)),
      adim('Metin değişti', h('p', null, `${tarih(s.tarih)}. ${s.neden}`))); };
  return h('section', { className: 'blok' }, h('h2', null, 'Sürüm geçmişi'), h('p', { className: 'gri' }, eski.length > 1 ? 'Görüşlerin adım adım nasıl yeni metne dönüştüğünü gösterir.' : kilitli(m) ? 'Bu madde korunuyor, metni değişmez.' : 'Bu madde henüz değişmedi. Metin değişirse önceki ve yeni hali yan yana, kaç oyla kabul edildiği ve dayandığı görüşler burada görünecek.'),
    h('div', null, eski.map((s, i) => { const o = d.bitenler.find(o => o.secenek.some(x => x.kazandi && x.tur === 'alternatif') && (s.oylama_id ? s.oylama_id === o.id : s.surum > 1));
      return h('div', { className: 'surum' }, h('p', { className: 'gri' }, `${s.surum}. sürüm, ${tarih(s.tarih)}`), h('h3', null, s.surum === 1 ? 'İlk taslak' : s.baslik),
        s.surum === 1 ? h('p', null, 'Tartışmaya açılan başlangıç metni.') : eski[i + 1] && [o && h('p', { className: 'kabul' }, h('strong', null, `${sayi(o.secenek.find(x => x.kazandi).oy_sayisi)} oyla kabul edildi`), ` (${sayi(o.toplam_oy)} oyun %${Math.round(o.secenek.find(x => x.kazandi).oy_sayisi / o.toplam_oy * 100)}’i)`), degisenler(eski[i + 1].metin, s.metin), h('details', null, h('summary', null, 'Bu değişikliğe nasıl varıldı?'), yol(s, o))], h('details', null, h('summary', null, 'Bu sürümün tam metni'), fikralar(s.metin))); })),
    d.bitenler.filter(o => !o.secenek.some(x => x.kazandi && x.tur === 'alternatif')).map(o => h('div', { className: 'surum' }, h('p', { className: 'gri' }, `Oylama, ${tarih(o.bitis)}`), h('p', null, o.durum === 'durduruldu' ? 'Oylama durduruldu: ' + o.durdurma_nedeni : o.sonuc), o.toplam_oy != null && sonuc(o))));
}
const sonuc = o => h('div', { className: 'metin', style: 'max-width:640px' }, h('p', null, h('strong', null, `Oylama sonucu: ${sayi(o.toplam_oy)} oy`)), h('p', { className: 'gri kucuk' }, TEMSIL), [...o.secenek].sort((a, b) => b.oy_sayisi - a.oy_sayisi).map(s => h('div', { className: 'konu' }, h('div', { style: s.kazandi ? '' : 'font-weight:400' }, h('span', null, s.baslik + (s.kazandi ? ' (kazandı)' : '')), h('span', null, `${sayi(s.oy_sayisi)} oy`)), h('span', { className: 'cubuk' }, h('i', { style: `width:${o.toplam_oy ? s.oy_sayisi / o.toplam_oy * 100 : 0}%` })))));
const elenenBlok = l => l.length > 0 && h('section', { className: 'blok' }, h('h2', null, 'Oylamaya girmeyen öneriler'), l.map(e => h('div', { className: 'sade' }, h('strong', null, e.baslik), h('p', null, e.gerekce), e.itiraz_sonucu && h('p', null, 'İtiraz sonucu: ' + e.itiraz_sonucu))));
const kok = document.documentElement;
if (depo.oku('sa_buyuk')) kok.dataset.buyuk = '1';
const buyut = () => h('button', { type: 'button', className: 'dugme ikincil', 'aria-pressed': String(!!kok.dataset.buyuk), onclick: e => { const b = !kok.dataset.buyuk; if (b) kok.dataset.buyuk = '1'; else delete kok.dataset.buyuk; depo.yaz('sa_buyuk', b); e.currentTarget.setAttribute('aria-pressed', String(b)); e.currentTarget.textContent = b ? 'Yazıyı küçült' : 'Yazıyı büyüt'; } }, kok.dataset.buyuk ? 'Yazıyı küçült' : 'Yazıyı büyüt');
const kaydir = id => { $(id).scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); };
let sira = 0, sekmeAc = () => {};
// Adres hangi sekmenin açılacağını söyler: #madde-46-yorumlar
function sekmeler(no, l, ilk) {
  const dugmeler = l.map(([id, ad]) => h('button', { type: 'button', role: 'tab', id: 'sekme-' + id, 'aria-controls': 'panel-' + id, onclick: () => ac(id), onkeydown: e => { const i = l.findIndex(x => x[0] === id), y = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: l.length - 1 }[e.key]; if (y == null) return; e.preventDefault(); const h_ = (y + l.length) % l.length; ac(l[h_][0]); dugmeler[h_].focus(); } }, ad));
  const paneller = l.map(([id, , ...ic]) => h('div', { role: 'tabpanel', id: 'panel-' + id, 'aria-labelledby': 'sekme-' + id, tabIndex: -1 }, ...ic));
  const ac = id => { document.body.classList.toggle('yorumda', id === 'yorumlar'); l.forEach(([x], i) => { const secili = x === id; dugmeler[i].setAttribute('aria-selected', String(secili)); dugmeler[i].tabIndex = secili ? 0 : -1; paneller[i].hidden = !secili; });
    onceki = `madde-${no}` + (id === 'madde' ? '' : '-' + id); history.replaceState(null, '', '#' + onceki); };
  const cubuk = h('div', { className: 'sekmeler', role: 'tablist', 'aria-label': 'Maddenin bölümleri' }, dugmeler);
  sekmeAc = (id, hedef) => { ac(id); if (hedef) kaydir(hedef); else if (cubuk.getBoundingClientRect().top < 0) cubuk.scrollIntoView(); };
  ac(l.some(([x]) => x === ilk) ? ilk : 'madde');
  return [cubuk, ...paneller];
}
async function madde(no, ek) {
  const m = L.maddeler.find(x => x.no === no); if (!m) return ana();
  const benimSira = ++sira; document.body.classList.remove('yaziyor'); $('icerik').replaceChildren(h('p', { className: 'bekle' }, 'Yükleniyor…'));
  const d = await veri.madde(m.id); if (!AYAR.oylama || kilitli(m)) d.acik = null;
  const hedefYorum = ek?.startsWith('yorum-') ? decodeURIComponent(ek.slice(6)) : ''; if (hedefYorum) ek = 'yorumlar';
  if (hedefYorum && veri.yorum && !d.yorumlar.some(y => y.id === hedefYorum)) { const y = await veri.yorum(m.id, hedefYorum).catch(() => null); if (y) d.yorumlar.push(y); }
  const yorum = await yorumBlok(m, d), gorus = kilitli(m) ? null : gorusBlok(m);
  if (benimSira !== sira) return;
  const okunan = depo.oku('sa_okunan', []); if (!okunan.includes(no)) depo.yaz('sa_okunan', [...okunan, no]);
  const komsu = n => L.maddeler.find(x => x.no === n), konu = KONULAR.find(k => 'konu-' + k.id === sonListe), yorumSayisi = h('span', { className: 'adet' });
  yorum.sayiYaz = n => { yorumSayisi.textContent = n ? ` (${sayi(n)})` : ''; }; yorum.ciz();
  const yazDugme = sinif => h('button', { type: 'button', className: 'dugme ' + sinif, onclick: yorum.yaz }, 'Görüşünü yaz');
  $('icerik').replaceChildren(
    h('section', { className: 'bant madde-bas' }, h('div', { className: 'ic' }, h('div', { className: 'nerede' }, h('a', { className: 'geri', href: '#' + sonListe }, konu ? konu.ad : 'Tüm maddeler'), h('span', null, `Madde ${m.no}, ${KISIM[m.kisim]}`)), h('h1', null, m.baslik),
      kilitli(m) ? h('p', { className: 'koruma' }, h('strong', null, 'Korunan madde.'), ' İlk dört madde metin önerisine ve oylamaya kapalıdır. Yorum yazabilirsin.') : h('div', { className: 'ust' }, h('strong', null, ASAMALAR[surec(m)[0]]), h('span', null, surec(m)[1]), surumEtiketi(m)),
      h('div', { className: 'dugmeler masaustu' }, d.acik && h('button', { type: 'button', className: 'dugme', onclick: () => sekmeAc('oylama') }, `Oy ver, ${kalan(d.acik.bitis)}`), yazDugme(d.acik ? 'cizgili' : ''), h('button', { type: 'button', className: 'dugme cizgili', onclick: () => paylas(m) }, 'Paylaş')))),
    h('section', { className: 'bant madde-ic' }, h('div', { className: 'ic' }, sekmeler(no, [
      ['madde', 'Madde', h('div', { className: 'iki' }, h('div', { className: 'yigin' }, anlatimBlok(m), metinBlok(m, d, yorum, ek === 'degisiklik'), gorus), h('div', { className: 'yigin' }, surecBlok(m), baglantiBlok(m)))],
      ['yorumlar', ['Yorumlar', yorumSayisi], h('div', { className: 'yigin' }, yorum.alan)],
      ...(d.acik ? [['oylama', 'Oylama', oylamaBlok(d.acik, m, d)]] : []),
      ['gecmis', 'Geçmiş', h('div', { className: 'yigin' }, gecmisBlok(m, d), AYAR.oylama && elenenBlok(d.elenen))]], ek))),
    h('nav', { className: 'bant', 'aria-label': 'Maddeler arası', style: 'padding-top:0' }, h('div', { className: 'ic araGecis' }, komsu(no - 1) ? h('a', { className: 'geri', href: '#madde-' + (no - 1) }, `Önceki: Madde ${no - 1}`) : h('span'), h('button', { type: 'button', className: 'dugme ikincil', onclick: () => maddeGetir(no) }, 'Rastgele başka madde'), komsu(no + 1) ? h('a', { className: 'geri', href: '#madde-' + (no + 1) }, `Sonraki: Madde ${no + 1}`) : h('span'))),
    h('div', { className: 'altcubuk' }, d.acik && h('button', { type: 'button', className: 'dugme', onclick: () => sekmeAc('oylama') }, 'Oy ver'), yazDugme(d.acik ? 'ikincil' : ''), h('button', { type: 'button', className: 'dugme ikincil', onclick: () => paylas(m) }, 'Paylaş')));
  return hedefYorum;
}

// ---- Metin sayfaları ----
const yaziSayfasi = (baslik, ...ic) => $('icerik').replaceChildren(h('section', { className: 'bant' }, h('div', { className: 'ic' }, h('div', { className: 'yazi' }, h('h1', null, baslik), ...ic))));
const B = t => h('h2', null, t), P = t => h('p', null, t), U = (...l) => h('ul', null, l.map(x => h('li', null, x)));
function kurallar() {
  const son = {}; L.silme.forEach(s => { if (s.hafta === L.silme[0].hafta) son[s.silme_nedeni] = s.sayi; });
  yaziSayfasi('Yorum ve oylama kuralları', P('Taslak, katılımcıların görüşleri ve oylarıyla gelişir. Kurallar her madde için aynıdır. ' + TEMSIL),
    B('Yorum yazmak'), U('Üyelik gerekmez, takma ad kullanabilirsin.', 'Doğrudan yazabilirsin. İstersen fıkra ya da kategori de seçersin.', 'Metnin nasıl yazılması gerektiğini göstermek için “Metin öner” seçeneğini kullanırsın. Öneriler yorumlarla birlikte listelenir ve özetlenir.', 'Maddenin tamamına, bir fıkraya veya tek bir cümleye yazabilirsin. Madde değişirse eski yorumlar hangi sürüme yazıldığını gösterir.', 'Görüşünü gerekçelendirmen tartışmayı zenginleştirir. Gerekçesiz yorumlar silinmez.', `${DESTEK} destek alan metin önerisi tartışmaya açılır: ana sayfada ve maddenin süreç kutusunda öne çıkar. Destek metni değiştirmez.`, 'Bir yoruma “Katılıyorum” diyebilir ya da yanıt yazabilirsin. Katılım sayısı fikir verir, karar oluşturmaz. Yanıtlar özet hazırlanırken okunur, yorum sayısına eklenmez.', 'İki yorum arasında en az 30 saniye geçer; 10 dakikada en çok 5 yorum yazılır.', 'Sert eleştiri serbesttir. Küfür, hakaret, tehdit, nefret söylemi, başkasının kişisel bilgisi ve reklam silinir.'),
    B('Yorumun silinirse'), P('Nedenini yorumu yazdığın tarayıcıda görürsün. Yeniden yazabilir veya 7 gün içinde itiraz edebilirsin. İtirazı, ilk kararı verenden başkası inceler.'),
    Object.keys(son).length > 0 && P('Son haftada silinen yorumlar: ' + Object.entries(son).map(([n, s]) => `${NEDEN[n].toLocaleLowerCase('tr-TR')} ${sayi(s)}`).join(', ') + '.'),
    B('Yorumlardan alternatif maddeye'), U('Bir hafta dolunca veya 50 geçerli yorum gelince özet çıkar. 10’dan az yorum varsa sonraki haftaya eklenir.', 'En az 5 yorumda ve yorumların en az beşte birinde geçen konu için alternatif yazılır; en çok üç alternatif olur.', 'Özet, ortaklaşılan noktaları gösterir; destekleyen ve itiraz eden gerekçeleri yan yana koyar. Azınlıkta kalan görüşler her özette ayrı başlıkta yer alır.', 'Her seçeneğin hangi görüşlere dayandığı kaydedilir ve sürüm geçmişinde gösterilir.', 'Özet ve alternatifleri yapay zekâ hazırlar. Alternatifi yazan ile denetleyen ayrı yapay zekâ görevleridir.', 'Alternatif yazılırken bağlantılı maddelerle çelişki aranır.'),
    B('Oylama'), !AYAR.oylama && P('Oylama henüz açık değil. Açıldığında şu kurallar geçerli olacak:'), U('Mevcut metin ve alternatifler iki hafta birlikte, yan yana ve aynı biçimde oylanır. Sıraları ziyaretçiye göre değişebilir.', 'Dağılım oylama bitince açıklanır. “Bu metin sence nasıl?” sorusu oylama değildir; dağılımı herkese açıktır ve metni değiştirmez.', 'Aynı tarayıcıdan bir oy verilir; oylama bitene kadar değiştirilebilir.', 'Kazanmak için oyların yarısından fazlası gerekir. Çıkmazsa ilk iki seçenek bir hafta daha oylanır. Eşitlikte mevcut metin kalır.', 'En az 100 oy gerekir. Ulaşılamazsa süre bir kez, bir hafta uzar.', 'Değişen madde bir ay yeniden oylanmaz. Aynı anda en çok 5 madde oylanır.'),
    B('Korunan öz'), P('İlk dört madde yoruma açıktır, metin önerisine ve oylamaya kapalıdır.'), P('İnsan onuru, temel haklar, laiklik, cumhuriyet ve kuvvetler ayrılığı oylamayla güçlendirilebilir, zayıflatılamaz. Aykırı görülen öneri gerekçesiyle maddenin altında gösterilir; 7 gün içinde itiraz edilebilir.'),
    B('Hile şüphesi'), P('Kimlik doğrulaması yoktur, yalnızca bot koruması vardır. Bu yüzden oy sayısı kişi sayısını göstermez ve sonuçlar Türkiye’yi temsil eden bir anket değildir. Olağan dışı bir yığılma görülürse oylama durdurulur ve nedeni yayınlanır.'));
}
async function girisEk(yemin) {
  const g = await fetch('giris-ek.json').then(r => r.json());
  yaziSayfasi(yemin ? 'Ek I: Yemin metinleri' : 'Başlangıç', ...(yemin ? g.yeminler.flatMap(([ad, t]) => [B(ad), P(t)]) : g.baslangic.map(P)), h('p', null, h('a', { href: '#maddeler' }, 'Bütün maddeler')));
}
function gizlilik() {
  yaziSayfasi('Gizlilik ve iletişim', h('div', { className: 'sade' }, h('strong', null, 'Taslak metin'), P('Bu sayfa henüz bir avukat tarafından gözden geçirilmedi.')),
    B('Sorumlu'), P(AYAR.sorumlu ? `${AYAR.sorumlu}, ${AYAR.iletisim}` : 'Sorumlu kişi ve iletişim adresi yayından önce buraya yazılacak.'),
    B('Ne saklıyoruz?'), U('Yazdığın yorum, istersen verdiğin takma ad ve il.', 'Olumlu, olumsuz ve oylama tercihlerin ile katıldığın yorumlar.', 'Okuduğun maddelerin numaraları yalnızca kendi tarayıcında durur; bize gönderilmez.', 'Tarayıcına verilen rastgele bir numaranın geri çevrilemeyen özeti. Aynı tarayıcıdan ikinci oyu önlemek için kullanılır.'),
    B('Ne istemiyoruz?'), P('Gerçek ad, e-posta, telefon veya üyelik istemiyoruz. Yorumculara ilişkin siyasi profil çıkarmıyoruz.'),
    B('Hangi hizmetleri kullanıyoruz?'), P('Veriler Supabase’de tutulur, bot koruması Cloudflare Turnstile ile yapılır, site GitHub Pages üzerinden yayınlanır. Bu hizmetler bağlantı kaydı tutabilir ve verileri yurt dışında işleyebilir.'),
    B('Yapay zekâ kullanımı'), P('Yorumlar, kurallara uygunluk denetimi ve özet için yapay zekâ ile işlenir. Silme kararlarına yapılan itirazları site sorumlusu karara bağlar.'),
    B('Haklarının kullanımı'), P('Kendi yorumunu yazdığın tarayıcıdan hemen silebilirsin. Başka bir tarayıcıdaysan iletişim adresine yaz. Silinen yorumların metni en geç 30 gün sonra temizlenir; itiraz sürüyorsa sonuç beklenir.'));
}

// ---- Yönlendirme ----
let listeYeri = null, onceki = '';
async function git() {
  const y = location.hash.slice(1), n = /^madde-(\d+)(?:-(degisiklik|yorumlar|oylama|gecmis|yorum-[^/]+))?$/.exec(y);
  document.title = 'Sivil Anayasa'; if (!n) { sira++; document.body.classList.remove('yaziyor'); }
  const maddeden = onceki.startsWith('madde-'); onceki = y; document.body.classList.toggle('maddede', !!n);
  if (y === 'icerik') return $('icerik').focus();
  if (n) { const hedefYorum = await madde(+n[1], n[2]); const m = L.maddeler.find(x => x.no === +n[1]); if (m) document.title = `Madde ${m.no}: ${m.baslik}`; if (m && hedefYorum) { const e = $('yorum-' + hedefYorum); if (!e) bildir('Bu yorum artık yayında değil.'); else { e.classList.add('vurgu'); e.scrollIntoView({ block: 'center' }); return e.focus({ preventScroll: true }); } }
    if (m && n[2] === 'degisiklik') return $('madde-metni').scrollIntoView(); }
  else if (y.startsWith('konu-')) { sonListe = y; konuSayfasi(y.slice(5)); if (maddeden && listeYeri != null) return scrollTo(0, listeYeri); }
  else if (y === 'kurallar') kurallar(); else if (y === 'gizlilik') gizlilik(); else if (y === 'baslangic' || y === 'yeminler') await girisEk(y === 'yeminler');
  else { sonListe = 'maddeler'; ana(); if (y === 'maddeler' && maddeden && listeYeri != null) return scrollTo(0, listeYeri); if (['maddeler', 'oylamalar', 'konular', 'nasil', 'son-yorumlar', 'tartismalar'].includes(y) && $(y)) return $(y).scrollIntoView(); }
  scrollTo(0, 0);
}
const guvenli = () => git().catch(() => $('icerik').replaceChildren(h('p', { className: 'bekle' }, 'Sayfa yüklenemedi. Bağlantını kontrol edip sayfayı yenile.')));
$('deneme').hidden = !AYAR.deneme;
try { [L, KONULAR] = await Promise.all([veri.liste(), fetch('konular.json').then(r => r.json())]); if (!AYAR.oylama) L.maddeler.forEach(m => { m.oylama = null; }); addEventListener('hashchange', guvenli); await guvenli(); }
catch { $('icerik').replaceChildren(h('p', { className: 'bekle' }, 'Maddeler yüklenemedi. Bağlantını kontrol edip sayfayı yenile.')); }

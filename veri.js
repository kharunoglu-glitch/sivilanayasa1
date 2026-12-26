// Canlı veri: okuma doğrudan Supabase'den, yazma "katil" işlevinden.
import { AYAR } from './ayar.js';
const A = AYAR.supabaseAdres, K = AYAR.supabaseAcikAnahtar;
async function oku(yol) {
  const r = await fetch(`${A}/rest/v1/${yol}`, { headers: { apikey: K } });
  if (!r.ok) throw new Error('okunamadi');
  return r.json();
}
let betik;
function jeton() {
  betik ??= new Promise((tamam, hata) => {
    const s = document.createElement('script');
    s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
    s.onload = tamam; s.onerror = () => { betik = null; hata(new Error('bot_korumasi')); };
    document.head.append(s);
  });
  return betik.then(() => new Promise((tamam, hata) => {
    const kap = document.getElementById('bot'); kap.replaceChildren();
    const kutu = kap.appendChild(document.createElement('div'));
    window.turnstile.render(kutu, { sitekey: AYAR.turnstileAnahtar, language: 'tr', appearance: 'interaction-only',
      callback: t => { tamam(t); setTimeout(() => kap.replaceChildren(), 500); },
      'error-callback': () => hata(new Error('bot_korumasi')) });
  }));
}
async function yaz(govde, botsuz) {
  if (!botsuz) govde.jeton = await jeton();
  const r = await fetch(`${A}/functions/v1/katil`, { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: K }, body: JSON.stringify(govde) });
  const j = await r.json().catch(() => ({ hata: 'kaydedilemedi' }));
  if (!r.ok) throw new Error(j.hata);
  return j.sonuc;
}
const m = id => encodeURIComponent(id);
export const veri = {
  async liste() {
    const [maddeler, sayilar, oylamalar, ozetler, elenen, silme, baglar] = await Promise.all([
      oku('madde?select=*&order=no'), oku('madde_sayilari?select=*'),
      oku('oylama?select=id,madde_id,tur,bitis,durum&durum=eq.acik&order=bitis'),
      oku('ozet?select=madde_id,bitis'), oku('elenen_alternatif?select=madde_id'), oku('silme_sayilari?select=*&order=hafta.desc&limit=12'), oku('madde_bag?select=*&order=a,b')]);
    const s = Object.fromEntries(sayilar.map(x => [x.madde_id, x]));
    maddeler.forEach(x => { x.sayi = s[x.id]; x.oylama = oylamalar.find(o => o.madde_id === x.id) || null;
      x.ozetVar = ozetler.some(o => o.madde_id === x.id && !(o.bitis <= x.degisim)); x.elenenVar = elenen.some(o => o.madde_id === x.id); });
    return { maddeler, baglar: baglar.map(b => [b.a, b.b, b.neden]), silme };
  },
  yorum: async (madde, id) => (await oku(`yorum_acik?madde_id=eq.${m(madde)}&id=eq.${m(id)}`))[0],
  sonYorumlar: () => oku('yorum_acik?select=madde_id,metin,isim,il,tarih&ust=is.null&order=tarih.desc&limit=30'),
  async madde(id) {
    const [oylamalar, ozetler, yeniler, cokKatilinan, yanitlar, gecmis, elenen] = await Promise.all([
      oku(`oylama?select=*,secenek(*)&madde_id=eq.${m(id)}&order=id.desc`), oku(`ozet?madde_id=eq.${m(id)}&order=id.desc`),
      oku(`yorum_acik?madde_id=eq.${m(id)}&ust=is.null&order=tarih.desc&limit=200`), oku(`yorum_acik?madde_id=eq.${m(id)}&ust=is.null&order=katilan.desc&limit=50`), oku(`yorum_acik?madde_id=eq.${m(id)}&ust=not.is.null&order=tarih.desc&limit=500`), oku(`madde_surumu?madde_id=eq.${m(id)}&order=surum.desc`),
      oku(`elenen_alternatif?madde_id=eq.${m(id)}&order=id.desc`)]);
    const acik = oylamalar.find(o => o.durum === 'acik') || null;
    if (acik) acik.toplam = (await oku(`oylama_katilim?oylama_id=eq.${acik.id}`))[0]?.toplam ?? 0;
    oylamalar.forEach(o => o.secenek.sort((a, b) => a.sira - b.sira));
    oylamalar.forEach(o => { o.ozet = ozetler.find(z => z.id === o.ozet_id) || null; });
    const yorumlar = [...new Map([...yeniler, ...cokKatilinan, ...yanitlar].map(y => [y.id, y])).values()].sort((a, b) => (a.tarih < b.tarih ? 1 : -1));
    // Seçeneklere dayanak olan eski yorumlar son 200'ün dışında kalmış olabilir
    const var_ = new Set(yorumlar.map(y => y.id)), eksik = oylamalar.flatMap(o => o.secenek.flatMap(s => (s.dayanak || []).slice(0, 5))).filter(x => !var_.has(x)).slice(0, 60);
    if (eksik.length) yorumlar.push(...await oku(`yorum_acik?id=in.(${eksik.map(m).join(',')})`));
    const degisim = gecmis.length > 1 ? gecmis[0].tarih : '';
    return { acik, bitenler: oylamalar.filter(o => o.durum !== 'acik'), ozet: ozetler.find(z => z.bitis > degisim) || null, yorumlar, gecmis, elenen };
  },
  gorusVer: (madde, yon, tarayici) => yaz({ is: 'gorus', madde, yon, tarayici }),
  yorumYaz: g => yaz({ is: 'yorum', ...g }),
  katil: (id, katil, tarayici) => yaz({ is: 'katil', id, katil, tarayici }),
  oyVer: (oylama, secenek, tarayici) => yaz({ is: 'oy', oylama, secenek, tarayici }),
  durum: (id, takip) => yaz({ is: 'durum', id, takip }, true),
  itiraz: (id, takip, metin, tarayici) => yaz({ is: 'itiraz', id, takip, metin, tarayici }),
  sil: (id, takip, tarayici) => yaz({ is: 'sil', id, takip, tarayici }),
};

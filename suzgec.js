// Gönderim anında çalışan küfür ve spam süzgeci. Kural ihlali içeren diğer yorumları günlük tarama ayıklar.
// Liste bilerek dardır: "götürmek", "sıklık", "şikayet" gibi masum sözcükler takılmamalı.
const BASLAYAN = ['orospu','yavşak','siktir','sikerim','sikeyim','sikiyim','sikeyi','amcık','amına','amina','gavat','puşt','kahpe','şerefsiz','ibne'];
const TAM = ['amk','aq','amq','oç','piç','piçler','göt','götler','sik','siki'];
export function suz(metin) {
  const s = metin.toLocaleLowerCase('tr-TR').split(/[^a-zçğıöşü]+/).filter(Boolean);
  if (s.some(w => TAM.includes(w) || BASLAYAN.some(b => w.startsWith(b)))) return 'kufur';
  if ((metin.match(/https?:\/\/|www\./gi) || []).length > 2) return 'spam';
  if (/(.)\1{9,}/.test(metin)) return 'spam';
  return null;
}

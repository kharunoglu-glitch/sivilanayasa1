// Metnin kısa parmak izi. Özet ve bağlantıların hangi metne göre yazıldığını denetler.
export const damga = metin => {
  let a = 2166136261;
  for (const c of metin.join('\n')) a = Math.imul(a ^ c.codePointAt(0), 16777619) >>> 0;
  return a.toString(36);
};

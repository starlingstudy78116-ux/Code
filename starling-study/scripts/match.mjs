// Compares words across Roman (Hinglish) and Devanagari spellings by their sounds.
export const norm = (w) => w.toLowerCase().normalize('NFD').replace(/\u093C/g, '').replace(/[^\p{L}\p{M}\p{N}]/gu, '');
const DEV = {क:'k',ख:'k',ग:'g',घ:'g',ङ:'n',च:'c',छ:'c',ज:'j',झ:'j',ञ:'n',ट:'t',ठ:'t',ड:'d',ढ:'d',ण:'n',त:'t',थ:'t',द:'d',ध:'d',न:'n',प:'p',फ:'f',ब:'b',भ:'b',म:'m',य:'y',र:'r',ल:'l',व:'v',श:'s',ष:'s',स:'s',ह:'h','ं':'n','ँ':'n','ृ':'r','ऋ':'r'};
const cache = new Map();
export function key(word) {
  let k = cache.get(word);
  if (k !== undefined) return k;
  const w = norm(word);
  if (/\p{N}/u.test(w)) k = w;
  else if (/[\u0900-\u097F]/.test(w)) k = (/^[अ-औ]/.test(w) ? 'a' : '') + [...w].map((c) => DEV[c] ?? '').join('');
  else {
    const r = w.replace(/tion|sion/g, 'sn').replace(/ph/g, 'f').replace(/c(?=[eiy])/g, 's').replace(/ch/g, '~').replace(/ck|c|q/g, 'k').replace(/~/g, 'c')
      .replace(/x/g, 'ks').replace(/w/g, 'v').replace(/z/g, 'j').replace(/([bcdgjkpst])h/g, '$1');
    k = (/^[aeiou]/.test(r) ? 'a' : '') + r.replace(/[aeiou]/g, '');
  }
  k = k.replace(/(.)\1+/g, '$1') || 'a';
  cache.set(word, k);
  return k;
}
const distance = (a, b) => {
  let row = Array.from({length: b.length + 1}, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    row = next;
  }
  return row[b.length];
};
// 0 = same word, 10 = different word.
export function cost(a, b) {
  if (norm(a) === norm(b)) return 0;
  const x = key(a), y = key(b);
  if (x === y) return 3;
  const n = Math.max(x.length, y.length);
  return n >= 3 && distance(x, y) / n <= 0.34 ? 6 : 10;
}

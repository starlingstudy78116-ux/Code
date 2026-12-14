import {cost, norm} from './match.mjs';
export {norm};

// Aligns script words to spoken words. Audio times are the master.
export function align(script, {words, duration, language}) {
  const sentences = script.split(/(?<=[.!?।])\s+|\n+/).map((t) => t.trim()).filter((t) => norm(t));
  const a = sentences.flatMap((t, s) => t.split(/\s+/).filter(norm).map((w) => ({w, s})));
  const b = words, G = 10;
  const d = Array.from({length: a.length + 1}, (_, i) => { const r = new Int32Array(b.length + 1); r[0] = i * G; return r; });
  b.forEach((_, j) => (d[0][j + 1] = (j + 1) * G));
  const c = a.map(() => new Uint8Array(b.length));
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++) {
      const k = (c[i - 1][j - 1] = cost(a[i - 1].w, b[j - 1].word));
      d[i][j] = Math.min(d[i - 1][j - 1] + k, d[i - 1][j] + G, d[i][j - 1] + G);
    }
  const out = sentences.map((text, id) => ({id, text, tokens: [], words: [], missing: [], extra: []}));
  let i = a.length, j = b.length, matched = 0;
  while (i || j) {
    if (i && j && d[i][j] === d[i - 1][j - 1] + c[i - 1][j - 1]) {
      const s = out[a[i - 1].s], same = c[i - 1][j - 1] < 10;
      const t = {word: a[i - 1].w, start: b[j - 1].start, end: b[j - 1].end};
      s.tokens.unshift(t);
      s.words.unshift(t);
      if (same) matched++;
      else { s.missing.unshift(t.word); s.extra.unshift(b[j - 1].word); }
      i--; j--;
    } else if (i && d[i][j] === d[i - 1][j] + G) {
      const s = out[a[i - 1].s];
      s.tokens.unshift({word: a[i - 1].w});
      s.missing.unshift(a[i - 1].w); i--;
    } else {
      out[a[Math.max(0, i - 1)]?.s ?? 0]?.extra.unshift(b[j - 1].word); j--;
    }
  }
  for (const s of out) {
    // A skipped sentence must not borrow timing from unrelated words.
    if (s.tokens.length - s.missing.length < s.tokens.length / 3) { s.words = []; s.tokens = []; s.missing = s.text.split(/\s+/).filter(norm); }
    s.start = s.words[0]?.start ?? null;
    s.end = s.words.at(-1)?.end ?? null;
    // Script words without their own time follow the previous word, for captions.
    let last = s.start;
    for (const t of s.tokens) { t.start ??= last; t.end ??= t.start; last = t.end; }
  }
  const pauses = words.slice(1).map((w, k) => ({start: words[k].end, end: w.start})).filter((p) => p.end - p.start >= 0.5);
  return {duration, language, match: a.length ? Math.round((100 * matched) / a.length) : 0,
    transcript: words.map((w) => w.word).join(' '), sentences: out, pauses};
}

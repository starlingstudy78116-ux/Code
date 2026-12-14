import {norm} from './align.mjs';
export const FPS = 30;

// All timing comes from the aligned audio. The plan only chooses sentences and words.
export function buildTimeline(plan, al, words, audio, music) {
  const total = Math.ceil(al.duration * FPS);
  const scenes = [];
  plan.scenes.forEach((p, i) => {
    const sents = al.sentences.slice(p.from, plan.scenes[i + 1]?.from).filter((s) => s.start !== null);
    if (!sents.length) return;
    const prevEnd = al.sentences.slice(0, p.from).findLast((s) => s.end !== null)?.end ?? 0;
    const from = scenes.length ? Math.round(Math.max(prevEnd, sents[0].start - 0.2) * FPS) : 0;
    scenes.push({...p, planIndex: i, from, items: (p.items ?? []).map((it) => {
      const s = al.sentences[it.s]?.start != null ? al.sentences[it.s] : sents[0];
      const hit = s.words.find((w) => norm(w.word) === norm(it.word ?? ''));
      return {...it, time: (hit ?? s).start};
    })});
  });
  scenes.forEach((s, i) => {
    s.duration = Math.max(1, (scenes[i + 1]?.from ?? total) - s.from);
    s.items.forEach((it) => (it.at = Math.max(0, Math.min(s.duration - 1, Math.round(it.time * FPS) - s.from))));
  });
  const captions = [];
  let line = [];
  const shown = al.sentences.flatMap((s) => s.tokens); // script spelling, audio timing
  shown.forEach((w, i) => {
    line.push(w);
    const next = shown[i + 1];
    if (!next || line.length >= 8 || next.start - w.end > 0.35 || /[.!?।]$/.test(w.word)) {
      captions.push(line.map(({word, start, end}) => ({word, start, end})));
      line = [];
    }
  });
  return {theme: plan.theme, audio, music, total, scenes, captions};
}

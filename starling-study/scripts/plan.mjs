const TYPES = ['typography', 'diagram', 'timeline', 'map', 'chart', 'image', 'compare', 'question'];
const SYSTEM = `You are the editor for Starling Study, an educational channel. Editing should teach, not just decorate.
Plan from the numbered script sentences. Reply with JSON only:
{"theme":"teal|history","scenes":[{"from":0,"type":"question","title":"short heading","description":"the visual sequence and why it helps; which pictures to add","motion":"none|zoom|pan","layout":"row|cycle","sides":["left heading","right heading"],
"items":[{"label":"few words","highlight":"one key word from label","s":0,"word":"a word copied from sentence s; the item appears when it is spoken","side":0,"value":0,"lat":0,"lon":0}]}]}
"from" is the first sentence of a scene; the first is 0 and they increase. A scene covers 1-3 related sentences and at most 6 items.
Types: typography (bullet list or definition), question (first item is the question, the rest reveal the answer), compare (two sides, set side 0 or 1), diagram (process or relationship; cycle only for real cycles), timeline, map (real places with accurate lat and lon), chart (only numbers stated in the script), image (portrait, historical photo or illustration the creator must supply; items are its labels).
Rules: never change the meaning; cover every important spoken point; never paste whole sentences on screen; no decoration without purpose; vary the layout between neighbouring scenes according to content; use motion rarely.
On-screen words: simple English, short and familiar; natural Hinglish (Roman script) only where it makes an idea easier. Theme: history for history or documentary topics, otherwise teal. Use only facts in the script. Never output times.`;

export function checkPlan(plan, sentences) {
  let prev = -1;
  const scenes = (plan.scenes ?? []).filter((s) => Number.isInteger(s.from) && s.from > prev && s.from < sentences.length && ((prev = s.from), true));
  if (!scenes.length) throw new Error('The plan has no usable scenes.');
  scenes[0].from = 0;
  for (const s of scenes) {
    s.items = (s.items ?? []).slice(0, 6);
    const stated = (it) => (sentences[it.s]?.text.replace(/,/g, '').match(/\d+(\.\d+)?/g) ?? []).map(Number).includes(it.value);
    const bad = !TYPES.includes(s.type)
      || (s.type === 'chart' && !(s.items.length && s.items.every(stated)))
      || (s.type === 'map' && !(s.items.length && s.items.every((it) => Math.abs(it.lat) <= 90 && Math.abs(it.lon) <= 180)));
    if (bad) s.type = 'typography';
  }
  return {theme: plan.theme === 'history' ? 'history' : 'teal', scenes};
}

// Long scripts are planned in batches so the reply is never cut off.
export async function makePlan(sentences, ask = askClaude) {
  const scenes = [];
  let theme;
  for (let i = 0; i < sentences.length; i += 30) {
    const part = await ask(sentences.slice(i, i + 30));
    theme ??= part.theme;
    const inside = (part.scenes ?? []).filter((s) => s.from >= i && s.from < i + 30);
    if (!inside.length) throw new Error(`No scenes for sentences ${i} onwards. Try again.`);
    inside[0].from = i;
    scenes.push(...inside);
  }
  return checkPlan({theme, scenes}, sentences);
}

async function askClaude(sentences) {
  if (!process.env.ANTHROPIC_API_KEY) throw new Error('Set the ANTHROPIC_API_KEY secret first.');
  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {'content-type': 'application/json', 'x-api-key': process.env.ANTHROPIC_API_KEY, 'anthropic-version': '2023-06-01'},
    body: JSON.stringify({model: process.env.CLAUDE_MODEL ?? 'claude-sonnet-5-5', max_tokens: 16000, system: SYSTEM,
      messages: [{role: 'user', content: sentences.map((s) => `${s.id}: ${s.text}`).join('\n')}]}),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error?.message ?? `API error ${res.status}`);
  if (data.stop_reason === 'max_tokens') throw new Error('The plan was cut off. Try again.');
  const text = data.content.map((c) => c.text ?? '').join('');
  return JSON.parse(text.slice(text.indexOf('{'), text.lastIndexOf('}') + 1));
}

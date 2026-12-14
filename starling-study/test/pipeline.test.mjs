// Logic tests with made-up word times. They do not test WhisperX or rendering.
import test from 'node:test';
import assert from 'node:assert/strict';
import {align} from '../scripts/align.mjs';
import {buildTimeline} from '../scripts/timeline.mjs';
import {checkPlan, makePlan} from '../scripts/plan.mjs';

const w = (word, start) => ({word, start, end: start + 0.4});
const heard = {duration: 6.02, words: [w('Birds', 0.3), w('fly.', 0.8), w('um', 2), w('They', 3), w('return.', 3.5)]};
const al = align('Birds fly. This was skipped. They return home.', heard);

test('reports missing and extra words', () => {
  assert.equal(al.sentences[1].start, null);
  assert.ok(al.sentences.flatMap((s) => s.extra).includes('um'));
  assert.ok(al.sentences[2].missing.includes('home.'));
});
test('scenes cover the whole audio with no gaps', () => {
  const plan = checkPlan({scenes: [{from: 0, type: 'typography'}, {from: 2, type: 'typography', items: [{s: 2, word: 'return'}]}]}, al.sentences);
  const t = buildTimeline(plan, al, heard.words, 'voiceover.wav', null);
  assert.equal(t.scenes[0].from, 0);
  assert.equal(t.scenes[0].duration, t.scenes[1].from);
  assert.equal(t.scenes[1].from + t.scenes[1].duration, t.total);
  assert.equal(t.scenes[1].items[0].at + t.scenes[1].from, 105);
});
test('keeps the chosen theme', () => {
  assert.equal(checkPlan({theme: 'history', scenes: [{from: 0, type: 'compare'}]}, al.sentences).theme, 'history');
});
test('rejects chart numbers that are not in the script', () => {
  assert.equal(checkPlan({scenes: [{from: 0, type: 'chart', items: [{s: 0, value: 99}]}]}, al.sentences).scenes[0].type, 'typography');
});
test('plans a long script in batches', async () => {
  const long = Array.from({length: 75}, (_, id) => ({id, text: 'x'}));
  const plan = await makePlan(long, async (batch) => ({scenes: [{from: batch[0].id, type: 'typography'}]}));
  assert.deepEqual(plan.scenes.map((s) => s.from), [0, 30, 60]);
});
test('matches a Roman Hinglish script to Devanagari speech', () => {
  const said = 'आज हम एक प्राइज़ पहेली के बारे में बात करेंगे। क्या आप तैयार हैं'.split(' ').map((x, i) => w(x, i));
  const r = align('Aaj hum ek prize paheli ke baare mein baat karenge. Kya aap taiyaar hain?', {duration: 20, words: said, language: 'hi'});
  assert.ok(r.match >= 85, String(r.match));
  assert.ok(r.sentences.every((s) => s.start !== null));
});

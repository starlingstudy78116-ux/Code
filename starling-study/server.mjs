import http from 'node:http';
import {spawn} from 'node:child_process';
import {createReadStream, createWriteStream, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync} from 'node:fs';
import {pipeline} from 'node:stream/promises';
import {align} from './scripts/align.mjs';
import {checkPlan, makePlan} from './scripts/plan.mjs';
import {buildTimeline} from './scripts/timeline.mjs';

for (const d of ['build', 'out', 'public/images']) mkdirSync(d, {recursive: true});
const read = (f) => JSON.parse(readFileSync(f, 'utf8'));
const save = (f, v) => writeFileSync(f, JSON.stringify(v, null, 2));
const media = (name) => readdirSync('public').find((f) => f.startsWith(name + '.'));
const clear = (...f) => f.forEach((x) => rmSync(x, {force: true}));
const run = (cmd, args) => new Promise((ok, fail) => {
  const p = spawn(cmd, args, {stdio: ['ignore', 'inherit', 'pipe']});
  let err = '';
  p.stderr.on('data', (d) => { process.stderr.write(d); err = (err + d).slice(-1500); });
  p.on('error', fail);
  p.on('close', (c) => (c ? fail(new Error(err || `${cmd} failed`)) : ok()));
});
const rebuild = () => save('build/timeline.json', buildTimeline(read('build/plan.json'), read('build/alignment.json'), read('build/words.json').words, media('voiceover'), media('music') ?? null));
const remotion = (...a) => run('npx', ['remotion', ...a, '--props=build/timeline.json']);

const jobs = {
  async analyze(_, lang = 'auto') {
    const voice = media('voiceover');
    if (!voice || !existsSync('build/script.txt')) throw new Error('Upload the voiceover and script first.');
    // Reuse the transcript when only the script changed.
    const old = existsSync('build/words.json') ? read('build/words.json').language : null;
    if (!old || (lang !== 'auto' && lang !== old)) await run('.venv/bin/python', ['scripts/analyze.py', `public/${voice}`, 'build/words.json', lang]);
    save('build/alignment.json', align(readFileSync('build/script.txt', 'utf8'), read('build/words.json')));
    clear('build/plan.json', 'build/timeline.json');
  },
  async plan() { save('build/plan.json', await makePlan(read('build/alignment.json').sentences)); rebuild(); },
  async scene(i) {
    rebuild();
    const s = read('build/timeline.json').scenes.find((x) => x.planIndex === i);
    if (!s) throw new Error('This scene has no spoken audio.');
    await remotion('render', 'src/index.ts', 'Lesson', `out/scene-${i}.mp4`, `--frames=${s.from}-${s.from + s.duration - 1}`, '--scale=0.5');
  },
  async preview() { rebuild(); await remotion('render', 'src/index.ts', 'Lesson', 'out/preview.mp4', '--scale=0.5'); },
  async final() { rebuild(); await remotion('render', 'src/index.ts', 'Lesson', 'out/final.mp4'); },
};
let job = {state: 'idle'};

http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x');
  const send = (v, code = 200) => { res.writeHead(code, {'content-type': 'application/json'}); res.end(JSON.stringify(v)); };
  try {
    if (req.method === 'POST' && job.state === 'running') return send({error: 'Wait for the current step to finish.'}, 409);
    if (url.pathname === '/') { res.writeHead(200, {'content-type': 'text/html; charset=utf-8'}); return res.end(readFileSync('ui.html')); }
    if (url.pathname === '/state') return send({job,
      alignment: existsSync('build/alignment.json') ? read('build/alignment.json') : null,
      plan: existsSync('build/plan.json') ? read('build/plan.json') : null});
    if (url.pathname === '/upload') {
      const kind = url.searchParams.get('kind'), ext = url.searchParams.get('ext')?.toLowerCase(), i = Number(url.searchParams.get('scene'));
      const okExt = {voiceover: ['mp3', 'wav', 'm4a'], music: ['mp3', 'wav'], script: ['txt'], image: ['jpg', 'jpeg', 'png', 'webp']}[kind];
      if (!okExt?.includes(ext)) return send({error: 'Unsupported file type.'}, 400);
      const plan = kind === 'image' ? read('build/plan.json') : null;
      if (plan && !plan.scenes[i]) return send({error: 'No such scene.'}, 400);
      const name = kind === 'script' ? 'build/script.txt' : kind === 'image' ? `public/images/${Date.now()}.${ext}` : `public/${kind}.${ext}`;
      if (kind === 'voiceover' || kind === 'music') { const old = media(kind); if (old) clear(`public/${old}`); }
      if (kind === 'voiceover') clear('build/words.json');
      if (kind === 'voiceover' || kind === 'script') clear('build/alignment.json', 'build/plan.json', 'build/timeline.json');
      await pipeline(req, createWriteStream(name));
      if (plan) { Object.assign(plan.scenes[i], {type: 'image', image: name.slice(7)}); save('build/plan.json', plan); }
      return send({ok: true});
    }
    if (url.pathname === '/scene') {
      let body = '';
      for await (const c of req) body += c;
      const plan = read('build/plan.json'), i = Number(url.searchParams.get('i'));
      plan.scenes[i] = JSON.parse(body);
      save('build/plan.json', checkPlan(plan, read('build/alignment.json').sentences));
      return send({ok: true});
    }
    if (url.pathname === '/run') {
      const step = url.searchParams.get('step');
      if (!Object.hasOwn(jobs, step)) return send({error: 'Unknown step.'}, 400);
      job = {state: 'running', step};
      jobs[step](Number(url.searchParams.get('i')), ['en', 'hi'].includes(url.searchParams.get('lang')) ? url.searchParams.get('lang') : 'auto').then(() => (job = {state: 'done', step}), (e) => (job = {state: 'error', step, error: e.message}));
      return send({ok: true});
    }
    const file = url.pathname.match(/^\/out\/([\w-]+\.mp4)$/);
    if (file && existsSync(`out/${file[1]}`)) {
      const path = `out/${file[1]}`, size = statSync(path).size;
      const r = req.headers.range?.match(/bytes=(\d+)-(\d*)/);
      const start = r ? Number(r[1]) : 0, end = r?.[2] ? Math.min(Number(r[2]), size - 1) : size - 1;
      res.writeHead(r ? 206 : 200, {'content-type': 'video/mp4', 'accept-ranges': 'bytes', 'content-length': end - start + 1,
        ...(r && {'content-range': `bytes ${start}-${end}/${size}`})});
      return createReadStream(path, {start, end}).pipe(res);
    }
    send({error: 'Not found'}, 404);
  } catch (e) { send({error: e.message}, 500); }
}).listen(3000, () => console.log('Open port 3000'));

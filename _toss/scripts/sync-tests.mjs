// 사이트의 귀여운 테스트 페이지(../*.html)에서 window.TEST 데이터를 읽어 src/tests.json으로 모아요.
// 사이트에서 테스트를 고치거나 추가하면 npm run build 때 자동으로 따라와요.
import { readFileSync, writeFileSync } from 'node:fs';
import vm from 'node:vm';
import { WORDING, BANNED } from './wording.mjs';
const ROOT = new URL('../../', import.meta.url);
const engine = readFileSync(new URL('engine.js', ROOT), 'utf8');
const list = [...engine.matchAll(/\{f:'([a-z0-9-]+\.html)',n:'([^']+)',c:'(#[0-9a-f]{6})'\}/gi)];
const SKIP = new Set(['recap.html', 'bingo.html', 'sunrise.html', 'mbti-quick.html', 'saju.html', 'namefit.html']);
// 글(문자열)만 골라 바꿔요. 유형 키나 색은 건드리지 않아요.
const each = (v, fn) => (typeof v === 'string' ? fn(v) : Array.isArray(v) ? v.map((x) => each(x, fn)) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, each(x, fn)])) : v);
const out = [], used = new Set(), bad = [];
for (const [, f, n, c] of list) {
  if (SKIP.has(f)) continue;
  const html = readFileSync(new URL(f, ROOT), 'utf8');
  const m = html.match(/window\.TEST=([\s\S]*?);\s*<\/script>/);
  if (!m) continue;
  const T = vm.runInNewContext('(' + m[1] + ')');
  const bg = (html.match(/--bg:(#[0-9a-f]{6})/i) || [])[1] || c;
  const dk = (html.match(/--dk:(#[0-9a-f]{6})/i) || [])[1] || bg;
  // 결과를 바탕으로 만든 "상식 한 스푼" 문장도 함께 가져와요(사이트 링크는 넣지 않아요).
  const info = html.slice(html.indexOf('<section class="info">'), html.indexOf('다른 테스트도 해 보세요'));
  const intro = (info.match(/<h2>이 테스트는요<\/h2>\s*<p>([\s\S]*?)<\/p>/) || [])[1] || '';
  const tri = (info.match(/<h3>[^<]*한 스푼<\/h3>([\s\S]*)$/) || [])[1] || '';
  const trivia = [...tri.matchAll(/<p>([\s\S]*?)<\/p>/g)].map((x) => x[1].replace(/<[^>]+>/g, ''));
  const id = f.replace('.html', '');
  const rules = WORDING.map((r, i) => [r, i]).filter(([r]) => r[0] === id);
  const t = each({ id, name: n, bg, dk, intro: intro.replace(/<[^>]+>/g, ''), trivia, ...T }, (s) => {
    for (const [[, a, b], i] of rules) if (s.includes(a)) { s = s.split(a).join(b); used.add(i); }
    const hit = s.match(BANNED);
    if (hit) bad.push(`${id}: "${hit[0]}" ← ${s.slice(0, 60)}`);
    return s;
  });
  const names = Object.values(t.types).map((x) => x.n);
  const ok = t.q.length === 10 && t.q.every(([, o]) => o.length === 4 && o.every(([, k]) => t.types[k])) && Object.values(t.types).every((x) => names.includes(x.g) && names.includes(x.b));
  if (!ok) throw new Error('테스트 데이터가 이상해요: ' + f);
  out.push(t);
}
WORDING.forEach((r, i) => { if (!used.has(i)) console.warn(`바꿀 글을 못 찾았어요 (사이트 글이 바뀌었는지 확인): ${r[0]} "${r[1]}"`); });
if (bad.length) throw new Error('토스 심사 기준에 걸릴 수 있는 말이 남아 있어요. scripts/wording.mjs에 바꿀 말을 더해 주세요.\n' + bad.join('\n'));
writeFileSync(new URL('../src/tests.json', import.meta.url), JSON.stringify(out));
console.log(`테스트 ${out.length}개를 src/tests.json에 모았어요. 토스용으로 바꾼 문구 ${used.size}개.`);

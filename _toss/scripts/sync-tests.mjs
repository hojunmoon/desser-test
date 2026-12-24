// 사이트의 귀여운 테스트 페이지(../*.html)에서 window.TEST 데이터를 읽어 src/tests.json으로 모아요.
// 사이트에서 테스트를 고치거나 추가하면 npm run build 때 자동으로 따라와요.
import { readFileSync, writeFileSync } from 'node:fs';
import vm from 'node:vm';
const ROOT = new URL('../../', import.meta.url);
const engine = readFileSync(new URL('engine.js', ROOT), 'utf8');
const list = [...engine.matchAll(/\{f:'([a-z0-9-]+\.html)',n:'([^']+)',c:'(#[0-9a-f]{6})'\}/gi)];
const SKIP = new Set(['recap.html', 'bingo.html', 'mbti-quick.html', 'saju.html', 'namefit.html']);
const out = [];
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
  const ok = T.q.length === 10 && T.q.every(([, o]) => o.length === 4 && o.every(([, k]) => T.types[k]));
  if (!ok) throw new Error('테스트 데이터가 이상해요: ' + f);
  out.push({ id: f.replace('.html', ''), name: n, bg, dk, intro: intro.replace(/<[^>]+>/g, ''), trivia, ...T });
}
writeFileSync(new URL('../src/tests.json', import.meta.url), JSON.stringify(out));
console.log(`테스트 ${out.length}개를 src/tests.json에 모았어요.`);

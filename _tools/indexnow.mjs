#!/usr/bin/env node
// 새 글이나 고친 페이지를 검색 엔진(네이버, 빙 등)에 알리는 도구. GitHub에 올리면 .github/workflows/indexnow.yml 이 실행해요.
// IndexNow 규격(https://www.indexnow.org/documentation): 사이트에 열쇠 파일(<열쇠>.txt)을 두고 바뀐 주소를 보내요. 구글은 IndexNow를 받지 않아서 서치 콘솔이 따로 필요해요.
//   BEFORE=<이전 커밋> node _tools/indexnow.mjs     바뀐 페이지만
//   node _tools/indexnow.mjs --all                  sitemap.xml의 모든 주소
//   node _tools/indexnow.mjs --dry-run              보낼 주소만 보기
import { execFileSync } from 'node:child_process';
import { readFileSync, readdirSync } from 'node:fs';
const HOST = 'mongletest.com', SITE = `https://${HOST}`, dry = process.argv.includes('--dry-run');
const KEY = (readdirSync('.').find((f) => /^[0-9a-f]{32}\.txt$/.test(f)) || '').replace('.txt', '');
if (!KEY) { console.log('::warning::IndexNow 열쇠 파일이 없어요.'); process.exit(0); }
const known = new Set([...readFileSync('sitemap.xml', 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]));
const before = process.env.BEFORE || '';
let files = [];
if (!process.argv.includes('--all') && /^[0-9a-f]{40}$/.test(before) && !/^0+$/.test(before)) {
  try { files = execFileSync('git', ['diff', '--name-only', '--diff-filter=AMR', before, 'HEAD', '--', '*.html'], { encoding: 'utf8' }).split('\n').filter(Boolean); } catch (e) { console.log('이전 커밋을 못 찾아서 모든 주소를 보내요.'); }
}
const toUrl = (f) => `${SITE}/${f.replace(/(^|\/)index\.html$/, '$1')}`;
const urls = files.length ? files.map(toUrl).filter((u) => known.has(u)) : before && !process.argv.includes('--all') ? [] : [...known];
console.log(`보낼 주소 ${urls.length}개\n` + urls.join('\n'));
if (dry || !urls.length) process.exit(0);

// 깃허브 페이지에 새 내용이 올라올 때까지 기다려요(보통 1~2분, 길어도 10분).
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const probe = files.find((f) => known.has(toUrl(f)));
if (probe) {
  const want = readFileSync(probe, 'utf8').trim();
  for (let i = 0; i < 40; i++) {
    try { const r = await fetch(`${toUrl(probe)}?now=${Date.now()}`); if (r.ok && (await r.text()).trim() === want) { console.log('새 내용이 올라온 것을 확인했어요.'); break; } } catch (e) { /* 다시 */ }
    if (i === 39) console.log('::warning::10분을 기다려도 새 내용이 안 보여요. 그래도 주소는 보내요.');
    await wait(15000);
  }
}
const body = JSON.stringify({ host: HOST, key: KEY, keyLocation: `${SITE}/${KEY}.txt`, urlList: urls });
for (const [name, to] of [['IndexNow(빙 등)', 'https://api.indexnow.org/indexnow'], ['네이버', 'https://searchadvisor.naver.com/indexnow']]) {
  try { const r = await fetch(to, { method: 'POST', headers: { 'Content-Type': 'application/json; charset=utf-8' }, body }); console.log(`${r.ok ? '' : '::warning::'}${name}: ${r.status} ${(await r.text()).slice(0, 200)}`); } catch (e) { console.log(`::warning::${name}: 연결 실패 (${e.message})`); }
}

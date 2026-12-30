#!/usr/bin/env node
/* 인스타 한 장 카드(1080×1350) 찍기: node _tools/card/shot.mjs <카드.html> <결과.png>
   글꼴(Black Han Sans, Pretendard Variable)은 처음 한 번 임시 폴더에 받아요. */
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { tmpdir } from 'node:os';
const [src, out] = process.argv.slice(2);
if (!src || !out) { console.error('쓰는 법: node _tools/card/shot.mjs <카드.html> <결과.png>'); process.exit(1); }
const dir = join(tmpdir(), 'mongle-card-fonts');
const css = ['@fontsource/black-han-sans/index.css', 'pretendard/dist/web/variable/pretendardvariable.css'].map((x) => join(dir, 'node_modules', x));
if (!css.every(existsSync)) {
  mkdirSync(dir, { recursive: true });
  execFileSync('npm', ['i', '--silent', '--no-save', '--prefix', dir, '@fontsource/black-han-sans', 'pretendard'], { stdio: 'inherit' });
}
const page = join(dir, 'card.html');
writeFileSync(page, readFileSync(resolve(src), 'utf8').replace(/<meta charset="utf-8">/i, (m) => m + css.map((c) => `<link rel="stylesheet" href="file://${c}">`).join('')));
const { chromium } = createRequire(import.meta.url)('playwright');
const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1080, height: 1350 } });
await p.goto('file://' + page);
await p.evaluate(() => document.fonts.ready);
await p.waitForTimeout(400);
const bad = await p.evaluate(() => {
  const r = [], w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n; (n = w.nextNode());) {
    if (!n.textContent.trim() || n.parentElement.closest('style,script')) continue;
    const g = document.createRange(); g.selectNodeContents(n); const q = g.getBoundingClientRect();
    if (q.left < 30 || q.right > 1050 || q.top < 30 || q.bottom > 1330) r.push(n.textContent.trim().slice(0, 30));
  }
  return r;
});
await p.screenshot({ path: resolve(out) });
await b.close();
console.log(bad.length ? '가장자리에 너무 붙은 글자: ' + bad.join(' / ') : '저장했어요: ' + out);

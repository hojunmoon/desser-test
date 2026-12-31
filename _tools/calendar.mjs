#!/usr/bin/env node
/* 큰 글씨 달력 만들기: node _tools/calendar.mjs
   _blog/posts/2027-calendar.html 안의 달력 자리와 files/2027-calendar-*.pdf 를 만들어요.
   음력은 Node의 단기(dangi) 달력으로 계산해요. 2027년 365일을 korean_lunar_calendar와, 매달 1일을 천문연 달력과 대조했어요(2026-12-31).
   다른 해에 쓰려면 Y와 아래 RED, DAY(월력요항·천문연 자료)를 바꾸고 음력을 다시 대조하세요. */
import { createRequire } from 'node:module';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
const Y = 2027, W = '일월화수목금토', ROOT = new URL('../', import.meta.url).pathname;
// 쉬는 날 (우주항공청 2027년 월력요항)
const RED = { '1-1': '신정', '2-6': '설 연휴', '2-7': '설날', '2-8': '설 연휴', '2-9': '대체공휴일', '3-1': '3·1절', '5-1': '노동절', '5-3': '대체공휴일', '5-5': '어린이날', '5-13': '부처님오신날', '6-6': '현충일', '7-17': '제헌절', '7-19': '대체공휴일', '8-15': '광복절', '8-16': '대체공휴일', '9-14': '추석 연휴', '9-15': '추석', '9-16': '추석 연휴', '10-3': '개천절', '10-4': '대체공휴일', '10-9': '한글날', '10-11': '대체공휴일', '12-25': '성탄절', '12-27': '대체공휴일' };
// 절기와 챙기는 날 (천문연 달력 자료, 월력요항)
const DAY = { '1-5': '소한', '1-20': '대한', '2-4': '입춘', '2-19': '우수', '2-21': '정월대보름', '3-6': '경칩', '3-21': '춘분', '4-5': '청명·식목일', '4-6': '한식', '4-20': '곡우', '5-6': '입하', '5-8': '어버이날', '5-15': '스승의날', '5-21': '소만', '6-6': '망종', '6-9': '단오', '6-21': '하지', '7-7': '소서', '7-20': '초복', '7-23': '대서', '7-30': '중복', '8-8': '입추·칠석', '8-9': '말복', '8-23': '처서', '9-8': '백로', '9-23': '추분', '10-8': '한로', '10-24': '상강', '11-8': '입동', '11-22': '소설', '12-7': '대설', '12-22': '동지' };
const fmt = new Intl.DateTimeFormat('en-u-ca-dangi', { month: 'numeric', day: 'numeric', timeZone: 'UTC' });
const lunar = (m, d) => fmt.format(new Date(Date.UTC(Y, m - 1, d))).replace('/', '.');
const dow = (m, d) => new Date(Date.UTC(Y, m - 1, d)).getUTCDay(), days = (m) => new Date(Date.UTC(Y, m, 0)).getUTCDate();
const cls = (m, d) => { const w = dow(m, d); return RED[`${m}-${d}`] || w === 0 ? 'r' : w === 6 ? 's' : ''; };
function grid(m, cell) {
  let h = '', w = dow(m, 1), row = '<td></td>'.repeat(w);
  for (let d = 1; d <= days(m); d++) { const c = cls(m, d); row += `<td${c ? ` class="${c}"` : ''}>${cell(m, d)}</td>`; if (++w === 7) { h += `<tr>${row}</tr>`; row = ''; w = 0; } }
  if (w) h += `<tr>${row}${'<td></td>'.repeat(7 - w)}</tr>`;
  return `<table><thead><tr>${[...W].map((x) => `<th scope="col">${x}</th>`).join('')}</tr></thead><tbody>${h}</tbody></table>`;
}
/* 글 속 달력 */
const web = Array.from({ length: 12 }, (_, i) => i + 1).map((m) => {
  const list = [];
  for (let d = 1; d <= days(m); d++) { const k = `${m}-${d}`; if (RED[k]) list.push(`<b>${d}일 ${RED[k]}</b>`); if (DAY[k]) list.push(`${d}일 ${DAY[k]}`); }
  return `<section class="cal" id="m${m}"><h3>${m}월</h3>${grid(m, (a, d) => `${d}<small>${lunar(a, d)}</small>`)}<p>${list.join(', ')}</p></section>`;
}).join('\n');
const P = ROOT + '_blog/posts/2027-calendar.html', src = readFileSync(P, 'utf8');
writeFileSync(P, src.replace(/<!--cal-->[\s\S]*<!--\/cal-->/, () => `<!--cal-->\n${web}\n<!--/cal-->`));
/* 인쇄용 PDF */
const dir = join(tmpdir(), 'mongle-card-fonts'), css = join(dir, 'node_modules/pretendard/dist/web/static/pretendard.css');
if (!existsSync(css)) { mkdirSync(dir, { recursive: true }); execFileSync('npm', ['i', '--silent', '--no-save', '--prefix', dir, '@fontsource/black-han-sans', 'pretendard'], { stdio: 'inherit' }); }
const base = `<!DOCTYPE html><html lang="ko"><meta charset="utf-8"><title>2027년 달력</title><link rel="stylesheet" href="file://${css}"><style>*{box-sizing:border-box;margin:0}body{font-family:Pretendard;color:#111;-webkit-print-color-adjust:exact}table{border-collapse:collapse;width:100%;table-layout:fixed}.r,th:first-child{color:#d3232f}.s,th:last-child{color:#1f5fc4}`;
const big = base + `.p{width:297mm;height:209mm;padding:9mm 11mm 6mm;break-after:page;display:flex;flex-direction:column}h1{font-size:46pt;font-weight:800;line-height:1;display:flex;align-items:baseline;gap:6mm}h1 small{font-size:20pt;font-weight:600;color:#555}th{font-size:19pt;padding:3mm 0 1.5mm}table{flex:1;margin-top:1mm}tbody tr{height:var(--h)}td{border:.35mm solid #999;vertical-align:top;padding:1.5mm 2mm;font-size:36pt;font-weight:800;line-height:1;position:relative}td i{position:absolute;right:2mm;top:2mm;font:600 14pt Pretendard;color:#444}td b{display:block;font-size:13.5pt;font-weight:700;margin-top:1.5mm;letter-spacing:-.03em;white-space:nowrap}td em{display:block;font:600 12.5pt/1.2 Pretendard;color:#444;letter-spacing:-.03em;margin-top:1mm;white-space:nowrap}footer{font-size:11pt;color:#555;margin-top:2.5mm;display:flex;justify-content:space-between}</style>`
  + Array.from({ length: 12 }, (_, i) => i + 1).map((m) => `<div class="p" style="--h:${Math.floor(156 / Math.ceil((dow(m, 1) + days(m)) / 7))}mm"><h1>${m}월<small>${Y}년 정미년</small></h1>${grid(m, (a, d) => { const k = `${a}-${d}`; return `${d}<i>${lunar(a, d)}</i>${RED[k] ? `<b>${RED[k]}</b>` : ''}${DAY[k] ? `<em>${DAY[k]}</em>` : ''}`; })}<footer><span>오른쪽 위 작은 숫자는 음력이에요</span><span>mongletest.com</span></footer></div>`).join('');
const year = base + `body{width:210mm;height:296mm;padding:10mm 10mm 7mm;display:flex;flex-direction:column}h1{font-size:30pt;font-weight:800;text-align:center;margin-bottom:4mm}.g{display:grid;grid-template-columns:repeat(3,1fr);gap:3mm 7mm;flex:1}h2{font-size:18pt;font-weight:800;margin-bottom:1mm}th{font-size:10.5pt;padding:.8mm 0}td{font-size:14pt;font-weight:700;text-align:center;padding:1.1mm 0;line-height:1}footer{font-size:10.5pt;line-height:1.5;color:#333;margin-top:2mm}</style><h1>2027년 달력</h1><div class="g">`
  + Array.from({ length: 12 }, (_, i) => i + 1).map((m) => `<div><h2>${m}월</h2>${grid(m, (_, d) => d)}</div>`).join('') + `</div><footer>설날 2/7 · 정월대보름 2/21 · 어버이날 5/8 · 부처님오신날 5/13 · 초복 7/20 · 중복 7/30 · 말복 8/9 · 추석 9/15 · 동지 12/22<br>mongletest.com</footer>`;
mkdirSync(ROOT + 'files', { recursive: true });
const { chromium } = createRequire(import.meta.url)('playwright');
const b = await chromium.launch(), pg = await b.newPage();
for (const [html, name, landscape] of [[big, 'big', true], [year, 'year', false]]) {
  const f = join(dir, name + '.html'); writeFileSync(f, html); await pg.goto('file://' + f); await pg.evaluate(() => document.fonts.ready);
  await pg.pdf({ path: `${ROOT}files/2027-calendar-${name}.pdf`, format: 'A4', landscape, printBackground: true, margin: { top: 0, right: 0, bottom: 0, left: 0 } });
}
await b.close(); console.log('달력을 만들었어요');

// 몽글테스트 토스 미니앱 — 1단계: 테스트 목록, 질문, 결과 화면 / 2단계: 공유, 뒤로 가기, 기록 저장
// 데이터는 사이트의 테스트 페이지에서 scripts/sync-tests.mjs로 가져와요.
import TESTS from './tests.json';
import './app.css';
import { Share, Storage, Screen, Environment, graniteEvent } from '@apps-in-toss/web-framework';

const APP = 'mongle-test'; // apps-in-toss.config.ts의 appName과 같아야 해요.
// 기록 저장: 테스트별 마지막 결과를 토스 앱 저장소에 남겨요(토스 앱 밖에서 열면 브라우저 저장소). 서버로 보내지 않아요.
const KEY = 'mongle-results';
let mine = {};
const store = {
  async load() { try { return JSON.parse((await Promise.race([Storage.getItem(KEY), new Promise((_, no) => setTimeout(() => no(new Error('timeout')), 1500))])) || '{}'); } catch (e) { try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e2) { return {}; } } },
  async save(v) { const t = JSON.stringify(v); try { await Storage.setItem(KEY, t); } catch (e) { try { localStorage.setItem(KEY, t); } catch (e2) { /* 저장 못 해도 테스트는 계속 */ } } },
};

const $app = document.getElementById('app');
const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const face = (t) => `<svg viewBox="0 0 180 140" aria-hidden="true"><rect x="25" y="25" width="130" height="95" rx="40" fill="${t.c}" stroke="${t.s}" stroke-width="5"/><circle cx="68" cy="68" r="6" fill="#2b1a17"/><circle cx="112" cy="68" r="6" fill="#2b1a17"/><path d="M78 84 Q90 96 102 84" stroke="#2b1a17" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="54" cy="84" r="8" fill="#ff6f9c" opacity=".5"/><circle cx="126" cy="84" r="8" fill="#ff6f9c" opacity=".5"/></svg>`;
const byId = (id) => TESTS.find((x) => x.id === id);
const setColor = (t) => { const s = document.documentElement.style; s.setProperty('--bg', t ? t.bg : '#3182f6'); s.setProperty('--dk', t ? t.dk : '#1b64da'); };
const go = (h) => { if (location.hash === h) route(); else location.hash = h; };

let quiz = null; // { id, i, ans, sel, pal }

function home() {
  setColor(null);
  $app.innerHTML = `<div class="wrap"><header class="hd"><h1>몽글테스트</h1><p>질문 10개로 알아보는 1분 성향 테스트 ${TESTS.length}개${Object.keys(mine).filter((k) => byId(k)).length ? ` · ${Object.keys(mine).filter((k) => byId(k)).length}개 해 봤어요` : ''}</p></header>
  <div class="list">${TESTS.map((t) => { const k = Object.keys(t.types)[0]; return `<button class="item" data-id="${t.id}"><span class="th" style="background:${t.bg}">${face(t.types[k])}</span><span><b>${esc(t.name)}</b><small>${mine[t.id] && t.types[mine[t.id]] ? `내 결과 · ${esc(t.types[mine[t.id]].n)}` : '질문 10개 · 결과 6가지'}</small></span></button>`; }).join('')}</div>
  <p class="note">결과는 재미로 보는 것이고 심리학적 진단이 아니에요.</p></div>`;
  $app.querySelector('.list').onclick = (e) => { const b = e.target.closest('[data-id]'); if (b) go('#/t/' + b.dataset.id); };
}

function start(t, pal) {
  $app.innerHTML = `<div class="wrap"><section class="card"><div class="stage"><span class="kick">1분 테스트 · 질문 ${t.q.length}개</span><h2>${esc(t.title).replace('\n', '<br>')}</h2><div class="hero">${Object.values(t.types).map(face).join('')}</div></div>
  <p>${esc(t.intro)}</p><button class="btn main" id="go">테스트 시작하기</button><button class="btn" id="list">다른 테스트 보기</button></section></div>`;
  $app.querySelector('#go').onclick = () => { quiz = { id: t.id, i: 0, ans: [], sel: [], pal: t.types[pal] ? pal : null }; go('#/t/' + t.id + '/q'); };
  $app.querySelector('#list').onclick = () => go('#/');
}

function question(t) {
  if (!quiz || quiz.id !== t.id) { quiz = { id: t.id, i: 0, ans: [], sel: [] }; }
  const [q, o] = t.q[quiz.i];
  $app.innerHTML = `<div class="wrap"><section class="card" style="padding-top:20px"><div class="bar"><i style="width:${(quiz.i / t.q.length) * 100}%"></i></div><div class="qn">${quiz.i + 1} / ${t.q.length}</div><h2 class="qt">${esc(q)}</h2>
  <div id="opts">${o.map((x, j) => `<button class="opt" data-j="${j}">${esc(x[0])}</button>`).join('')}</div>
  <button class="back" id="back" style="visibility:${quiz.i ? 'visible' : 'hidden'}">← 이전 질문</button></section></div>`;
  $app.querySelector('#opts').onclick = (e) => {
    const b = e.target.closest('.opt'); if (!b) return;
    const j = +b.dataset.j; quiz.ans[quiz.i] = o[j][1]; quiz.sel[quiz.i] = j;
    if (++quiz.i < t.q.length) return question(t);
    const lazy = quiz.sel.every((x) => x === quiz.sel[0]);
    const s = {}, last = {}; quiz.ans.forEach((k, n) => { s[k] = (s[k] || 0) + 1; last[k] = n; });
    const best = Object.keys(s).sort((a, b) => s[b] - s[a] || last[b] - last[a])[0];
    const pal = quiz.pal; quiz = null;
    if (!lazy) { mine[t.id] = best; store.save(mine); }
    location.replace('#/t/' + t.id + '/r/' + (lazy ? 'lazy' : best) + (pal && !lazy ? '/vs/' + pal : ''));
  };
  $app.querySelector('#back').onclick = () => { if (quiz.i > 0) { quiz.i--; question(t); } };
}

const cmp = (t, a, b) => { const A = t.types[a], B = t.types[b]; return a === b ? '똑 닮은 사이! 말 안 해도 통해요' : A.g === B.n || B.g === A.n ? '찰떡 사이! 같이 있으면 더 빛나요' : A.b === B.n || B.b === A.n ? '서로 달라서 더 재밌는 사이' : '은근히 잘 어울리는 사이'; };

// 공유: 토스 공유 링크(intoss://)를 만들어 공유창으로 보내요. 받은 사람은 미니앱에서 "친구의 결과"를 보고 바로 테스트할 수 있어요.
async function shareResult(t, k, pal) {
  const msg = $app.querySelector('#msg');
  const r = t.types[k];
  try {
    const link = await Share.createLink({ path: `intoss://${APP}/t/${t.id}/f/${k}` });
    const head = pal ? `${t.tag}? 친구는 '${t.types[pal].n}', 나는 '${r.n}'! ${cmp(t, pal, k)}` : `${t.tag}? 나는 '${r.n}'! ${r.l}. 너는 뭐 나와?`;
    await Share.sendMessage({ message: `${head}\n${link}` });
    msg.textContent = '';
  } catch (e) {
    msg.textContent = '공유는 토스 앱 안에서 할 수 있어요.';
  }
}

function friend(t, k) {
  const v = t.types[k];
  if (!v) return start(t);
  $app.innerHTML = `<div class="wrap"><section class="card"><div class="rtag">친구의 결과 · ${esc(t.tag)}</div><div class="hero" style="margin-top:6px">${face(v).replace('<svg', '<svg style="width:150px;height:116px"')}</div>
  <h2 class="rname">${esc(v.n)}</h2><p class="rline">${esc(v.l)}</p><ul class="traits">${v.t.map((x) => `<li>#${esc(x)}</li>`).join('')}</ul><p class="rdesc">${esc(v.d)}</p>
  <button class="btn main" id="me">나는 뭐가 나올까? 테스트하기</button><button class="btn" id="list">다른 테스트 보기</button></section>
  <p class="note">결과는 재미로 보는 것이고 심리학적 진단이 아니에요.</p></div>`;
  $app.querySelector('#me').onclick = () => { quiz = { id: t.id, i: 0, ans: [], sel: [], pal: k }; go('#/t/' + t.id + '/q'); };
  $app.querySelector('#list').onclick = () => go('#/');
}

function result(t, k, pal) {
  const r = t.types[k], lazy = k === 'lazy';
  if (!r && !lazy) return start(t);
  if (!t.types[pal]) pal = null;
  const v = lazy ? { n: '똑바로 해 이놈아~', l: `같은 번호 답만 ${t.q.length}번 연속으로 누르셨어요`, t: ['성의없음', '손가락운동', '다시해'], d: '손가락 운동은 잘 봤어요. 그런데 이러면 결과가 내가 아니라 버튼 위치를 닮게 돼요. 질문을 읽고 진짜 내 모습에 가까운 답을 골라 주세요.', c: '#ffd9d9', s: '#2b1a17' } : r;
  $app.innerHTML = `<div class="wrap"><section class="card"><div class="rtag">${esc(t.tag)}</div><div class="hero" style="margin-top:6px">${face(v).replace('<svg', '<svg style="width:150px;height:116px"')}</div>
  <h2 class="rname">${esc(v.n)}</h2><p class="rline">${esc(v.l)}</p><ul class="traits">${v.t.map((x) => `<li>#${esc(x)}</li>`).join('')}</ul><p class="rdesc">${esc(v.d)}</p>
  ${pal && !lazy ? `<div class="vs"><b>친구는 ${esc(t.types[pal].n)}, 나는 ${esc(r.n)}</b>${esc(cmp(t, pal, k))}</div>` : ''}
  ${lazy ? '' : `<div class="pair"><div>${esc(t.good)}<b>${esc(r.g)}</b></div><div>${esc(t.bad)}<b>${esc(r.b)}</b></div></div>`}
  ${lazy ? '' : `<button class="btn main" id="share">${pal ? '친구에게 비교 결과 보내기' : '친구에게 결과 공유하기'}</button><p class="msg" id="msg" role="status"></p>`}<button class="btn${lazy ? ' main' : ''}" id="again">다시 하기</button><button class="btn" id="list">다른 테스트 보기</button></section>
  ${lazy ? '' : `<section class="info"><h3>여섯 가지 결과</h3>${Object.entries(t.types).map(([key, x]) => `<p><b>${esc(x.n)}</b> · ${esc(x.l)}</p>`).join('')}</section>`}
  ${t.trivia.length ? `<section class="info"><h3>상식 한 스푼</h3>${t.trivia.map((x) => `<p>${esc(x)}</p>`).join('')}</section>` : ''}
  <p class="note">결과는 재미로 보는 것이고 심리학적 진단이 아니에요.</p></div>`;
  $app.querySelector('#again').onclick = () => go('#/t/' + t.id);
  $app.querySelector('#list').onclick = () => go('#/');
  if (!lazy) $app.querySelector('#share').onclick = () => shareResult(t, k, pal);
}

function route() {
  const m = location.hash.match(/^#\/t\/([a-z0-9-]+)(?:\/(q|r|f)(?:\/([a-z0-9-]+)(?:\/vs\/([a-z0-9-]+))?)?)?$/);
  const t = m && byId(m[1]);
  if (!t) return home();
  setColor(t);
  if (m[2] === 'q') question(t); else if (m[2] === 'r') result(t, m[3], m[4]); else if (m[2] === 'f') friend(t, m[3]); else start(t);
  window.scrollTo(0, 0);
}

// 뒤로 가기: backEvent를 구독하면 기본 뒤로 가기가 막혀요. 화면마다 한 단계 위로 가고, 첫 화면에서는 미니앱을 닫아요.
function back() {
  const m = location.hash.match(/^#\/t\/([a-z0-9-]+)(?:\/(q|r|f))?/);
  if (!m || !byId(m[1])) { try { Screen.close().catch(() => {}); } catch (e) { /* 토스 앱 밖 */ } return; }
  if (m[2] === 'q' && quiz && quiz.id === m[1] && quiz.i > 0) { quiz.i--; question(byId(m[1])); return; }
  if (m[2] === 'q') { const pal = quiz && quiz.pal; quiz = null; location.replace(pal ? `#/t/${m[1]}/f/${pal}` : `#/t/${m[1]}`); return; }
  location.replace('#/');
}
if (import.meta.env.DEV) window.__back = back; // 개발용 브라우저에서 뒤로 가기 시험
try { const off = graniteEvent.addEventListener('backEvent', { onEvent: back, onError: () => {} }); addEventListener('pagehide', () => off()); } catch (e) { /* 토스 앱 밖(개발용 브라우저) */ }

// 공유 링크로 들어온 경우: intoss://mongle-test/t/<테스트>/f/<결과> → 친구의 결과 화면
function entry() {
  let u = '';
  try { u = Environment.initialURL || ''; } catch (e) { /* 토스 앱 밖 */ }
  const m = (u + ' ' + location.pathname + location.search).match(/\/t\/([a-z0-9-]+)\/f\/([a-z0-9-]+)/);
  if (m && byId(m[1]) && byId(m[1]).types[m[2]] && !location.hash) history.replaceState(null, '', `#/t/${m[1]}/f/${m[2]}`);
}

addEventListener('hashchange', route);
store.load().then((v) => { mine = v && typeof v === 'object' ? v : {}; entry(); route(); });

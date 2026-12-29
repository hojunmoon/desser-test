// 몽글테스트 토스 미니앱 — 테스트 목록, 질문, 결과, 공유, 뒤로 가기, 기록 저장
// 데이터는 사이트의 테스트 페이지에서 scripts/sync-tests.mjs로 가져와요.
import TESTS from './tests.json';
import './app.css';
import { showBanner, clearBanner } from './ads.js';
import { Share, Storage, Screen, Environment, graniteEvent } from '@apps-in-toss/web-framework';

const APP = 'mongle-test'; // apps-in-toss.config.ts의 appName과 같아야 해요.
const $app = document.getElementById('app');
const $ = (s) => $app.querySelector(s);
const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const face = (t) => `<svg viewBox="0 0 180 140" aria-hidden="true"><rect x="25" y="25" width="130" height="95" rx="40" fill="${t.c}" stroke="${t.s}" stroke-width="5"/><circle cx="68" cy="68" r="6" fill="#2b1a17"/><circle cx="112" cy="68" r="6" fill="#2b1a17"/><path d="M78 84 Q90 96 102 84" stroke="#2b1a17" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="54" cy="84" r="8" fill="#ff6f9c" opacity=".5"/><circle cx="126" cy="84" r="8" fill="#ff6f9c" opacity=".5"/></svg>`;
const bigFace = (v) => `<div class="hero" style="margin-top:6px">${face(v).replace('<svg', '<svg style="width:150px;height:116px"')}</div>`;
const byId = (id) => TESTS.find((x) => x.id === id);
const setColor = (t) => { const s = document.documentElement.style; s.setProperty('--bg', t ? t.bg : '#3182f6'); s.setProperty('--dk', t ? t.dk : '#1b64da'); };

// 기록 저장: 테스트별 마지막 결과를 토스 앱 저장소에 남겨요(토스 앱 밖에서 열면 브라우저 저장소). 서버로 보내지 않아요.
const KEY = 'mongle-results';
let mine = {};
const store = {
  async load() {
    try { return JSON.parse((await Promise.race([Storage.getItem(KEY), new Promise((_, no) => setTimeout(() => no(new Error('timeout')), 1500))])) || '{}'); } catch (e) { /* 아래로 */ }
    try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) { return {}; }
  },
  async save(v) {
    const t = JSON.stringify(v);
    try { await Storage.setItem(KEY, t); } catch (e) { try { localStorage.setItem(KEY, t); } catch (e2) { /* 저장 못 해도 테스트는 계속 */ } }
  },
};

// 화면 이동: 지나온 화면을 stack에 쌓아 두고, 뒤로 가기는 한 화면씩 돌아가요.
// 첫 화면(공유 링크로 들어온 첫 화면도 포함)에서 뒤로 가면 미니앱을 닫아요.
const HOME = '#/';
let stack = [HOME];
let quiz = null; // { id, i, ans, sel, pal }
const here = () => location.hash || HOME;
const go = (h) => { if (here() === h) route(); else location.hash = h; };
const swap = (h) => { stack[stack.length - 1] = h; location.replace(h); };
const reset = (...hs) => { stack = hs; const h = hs[hs.length - 1]; if (here() === h) route(); else location.replace(h); };
function back() {
  if (/^#\/t\/[a-z0-9-]+\/q$/.test(here()) && quiz) {
    if (quiz.i > 0) { quiz.i--; route(); return; }
    quiz = null;
  }
  if (stack.length <= 1) { try { Screen.close().catch(() => {}); } catch (e) { /* 토스 앱 밖 */ } return; }
  stack.pop();
  location.replace(stack[stack.length - 1]);
}

function home() {
  setColor(null);
  const did = Object.keys(mine).filter((k) => byId(k)).length;
  $app.innerHTML = `<div class="wrap"><header class="hd"><h1>몽글테스트</h1><p>질문 10개로 알아보는 1분 성향 테스트 ${TESTS.length}개${did ? ` · ${did}개 해 봤어요` : ''}</p></header>
  <div class="list">${TESTS.map((t) => { const m = t.types[mine[t.id]]; return `<button class="item" data-id="${t.id}"><span class="th" style="background:${t.bg}">${face(m || Object.values(t.types)[0])}</span><span><b>${esc(t.name)}</b><small>${m ? `내 결과 · ${esc(m.n)}` : '질문 10개 · 결과 6가지'}</small></span></button>`; }).join('')}</div>
  <p class="note">결과는 재미로 보는 것이고 심리학적 진단이 아니에요.</p></div>`;
  $('.list').onclick = (e) => { const b = e.target.closest('[data-id]'); if (b) go('#/t/' + b.dataset.id); };
}

const begin = (t, pal) => { quiz = { id: t.id, i: 0, ans: [], sel: [], pal: pal || null }; go(`#/t/${t.id}/q`); };

function start(t) {
  $app.innerHTML = `<div class="wrap"><section class="card"><div class="stage"><span class="kick">1분 테스트 · 질문 ${t.q.length}개</span><h2>${esc(t.title).replace('\n', '<br>')}</h2><div class="hero">${Object.values(t.types).map(face).join('')}</div></div>
  <p>${esc(t.intro)}</p><button class="btn main" id="go">테스트 시작하기</button><button class="btn" id="list">다른 테스트 보기</button></section></div>`;
  $('#go').onclick = () => begin(t);
  $('#list').onclick = () => reset(HOME);
}

function question(t) {
  if (!quiz || quiz.id !== t.id) quiz = { id: t.id, i: 0, ans: [], sel: [], pal: null };
  const [q, o] = t.q[quiz.i];
  $app.innerHTML = `<div class="wrap"><section class="card" style="padding-top:20px"><div class="bar"><i style="width:${(quiz.i / t.q.length) * 100}%"></i></div><div class="qn">${quiz.i + 1} / ${t.q.length}</div><h2 class="qt">${esc(q)}</h2>
  <div id="opts">${o.map((x, j) => `<button class="opt" data-j="${j}">${esc(x[0])}</button>`).join('')}</div></section></div>`;
  $('#opts').onclick = (e) => {
    const b = e.target.closest('.opt'); if (!b) return;
    const j = +b.dataset.j; quiz.ans[quiz.i] = o[j][1]; quiz.sel[quiz.i] = j;
    if (++quiz.i < t.q.length) { question(t); window.scrollTo(0, 0); return; }
    const lazy = quiz.sel.every((x) => x === quiz.sel[0]);
    const s = {}, last = {}; quiz.ans.forEach((k, n) => { s[k] = (s[k] || 0) + 1; last[k] = n; });
    const best = Object.keys(s).sort((a, b) => s[b] - s[a] || last[b] - last[a])[0];
    const pal = quiz.pal; quiz = null;
    if (!lazy) { mine[t.id] = best; store.save(mine); }
    swap(`#/t/${t.id}/r/${lazy ? 'lazy' : best}${pal && !lazy ? '/vs/' + pal : ''}`);
  };
}

const cmp = (t, a, b) => { const A = t.types[a], B = t.types[b]; return a === b ? '똑 닮은 사이! 말 안 해도 통해요' : A.g === B.n || B.g === A.n ? '찰떡 사이! 같이 있으면 더 빛나요' : A.b === B.n || B.b === A.n ? '서로 달라서 더 재밌는 사이' : '은근히 잘 어울리는 사이'; };

// 공유: 받은 사람이 미니앱에서 "친구의 결과"를 보고 바로 테스트할 수 있어요.
// 주소는 쿼리(?t=테스트&f=결과)로 보내요. 경로로 보내면 앱 파일 주소와 엇갈려 빈 화면이 될 수 있어요.
async function shareResult(t, k, pal) {
  const btn = $('#share'), say = (m) => { const el = $('#msg'); if (el) el.textContent = m; };
  const r = t.types[k];
  btn.disabled = true; say('');
  try {
    const link = await Share.createLink({ path: `intoss://${APP}?t=${t.id}&f=${k}`, ogImageUrl: `https://mongletest.com/og/${t.id}.jpg` });
    const head = pal ? `${t.tag}? 친구는 '${t.types[pal].n}', 나는 '${r.n}'! ${cmp(t, pal, k)}` : `${t.tag}? 나는 '${r.n}'! ${r.l}. 너는 뭐 나와?`;
    await Share.sendMessage({ message: `${head}\n${link}` });
  } catch (e) { say('공유하지 못했어요. 잠시 뒤 다시 눌러 주세요.'); }
  btn.disabled = false;
}

const summary = (v) => `<h2 class="rname">${esc(v.n)}</h2><p class="rline">${esc(v.l)}</p><ul class="traits">${v.t.map((x) => `<li>#${esc(x)}</li>`).join('')}</ul><p class="rdesc">${esc(v.d)}</p>`;

function friend(t, k) {
  const v = t.types[k];
  if (!v) return start(t);
  $app.innerHTML = `<div class="wrap"><section class="card"><div class="rtag">친구의 결과 · ${esc(t.tag)}</div>${bigFace(v)}${summary(v)}
  <button class="btn main" id="me">나는 뭐가 나올까? 테스트하기</button><button class="btn" id="list">다른 테스트 보기</button></section>
  <p class="note">결과는 재미로 보는 것이고 심리학적 진단이 아니에요.</p></div>`;
  $('#me').onclick = () => begin(t, k);
  $('#list').onclick = () => reset(HOME);
}

const LAZY = (n) => ({ n: '앗, 같은 번호만 눌렀어요', l: `질문 ${n}개에 모두 같은 자리 답을 고르셨어요`, t: ['손가락 운동', '다시 한번', '진짜 내 모습'], d: '이대로면 결과가 내가 아니라 버튼 위치를 닮게 돼요. 질문을 읽고 진짜 내 모습에 가까운 답을 골라 주세요.', c: '#ffd9d9', s: '#2b1a17' });

// 결과 아래 '하나 더 해 볼까요?': 목록에서 지금 테스트 다음에 있는, 아직 안 해 본 테스트 하나.
// 광고 칸과 붙지 않도록 '여섯 가지 결과' 글보다 위에 둬요.
function nextOf(t) {
  const i = TESTS.indexOf(t);
  for (let k = 1; k < TESTS.length; k++) { const x = TESTS[(i + k) % TESTS.length]; if (!mine[x.id]) return x; }
  return null;
}

function result(t, k, pal) {
  const r = t.types[k], lazy = k === 'lazy';
  if (!r && !lazy) return start(t);
  if (!t.types[pal]) pal = null;
  const nx = r ? nextOf(t) : null;
  $app.innerHTML = `<div class="wrap"><section class="card"><div class="rtag">${esc(t.tag)}</div>${bigFace(r || LAZY(0))}${summary(r || LAZY(t.q.length))}
  ${pal && r ? `<div class="vs"><b>친구는 ${esc(t.types[pal].n)}, 나는 ${esc(r.n)}</b>${esc(cmp(t, pal, k))}</div>` : ''}
  ${r ? `<div class="pair"><div>${esc(t.good)}<b>${esc(r.g)}</b></div><div>${esc(t.bad)}<b>${esc(r.b)}</b></div></div>
  <button class="btn main" id="share">${pal ? '친구에게 비교 결과 보내기' : '친구에게 결과 공유하기'}</button><p class="msg" id="msg" role="status"></p>` : ''}
  <button class="btn${lazy ? ' main' : ''}" id="again">다시 하기</button><button class="btn" id="list">다른 테스트 보기</button></section>
  ${nx ? `<section class="next"><h3>하나 더 해 볼까요?</h3><button class="item" data-id="${nx.id}"><span class="th" style="background:${nx.bg}">${face(Object.values(nx.types)[0])}</span><span><b>${esc(nx.name)}</b><small>질문 10개 · 결과 6가지</small></span></button></section>` : ''}
  ${r ? `<section class="info"><h3>여섯 가지 결과</h3>${Object.values(t.types).map((x) => `<p><b>${esc(x.n)}</b> · ${esc(x.l)}</p>`).join('')}</section>` : ''}
  ${r ? '<div class="adslot" id="ad"></div>' : ''}
  ${t.trivia.length ? `<section class="info"><h3>상식 한 스푼</h3>${t.trivia.map((x) => `<p>${esc(x)}</p>`).join('')}</section>` : ''}
  <p class="note">결과는 재미로 보는 것이고 심리학적 진단이 아니에요.</p></div>`;
  $('#again').onclick = () => reset(HOME, '#/t/' + t.id);
  $('#list').onclick = () => reset(HOME);
  if (r) $('#share').onclick = () => shareResult(t, k, pal);
  if (nx) $('.next .item').onclick = () => reset(HOME, '#/t/' + nx.id);
  if (r) showBanner($('#ad'));
}

function route() {
  clearBanner();
  const m = here().match(/^#\/t\/([a-z0-9-]+)(?:\/(q|r|f)(?:\/([a-z0-9-]+)(?:\/vs\/([a-z0-9-]+))?)?)?$/);
  const t = m && byId(m[1]);
  if (!t) return home();
  setColor(t);
  if (m[2] === 'q') question(t); else if (m[2] === 'r') result(t, m[3], m[4]); else if (m[2] === 'f') friend(t, m[3]); else start(t);
  window.scrollTo(0, 0);
}

// 들어온 주소에서 테스트와 친구 결과를 읽어요.
// ?t=tteok&f=garae (공유 링크), /t/tteok/f/garae (경로), queryParams={"t":"tteok"} (콘솔 QR 테스트) 세 가지를 모두 받아요.
function readEntry(u) {
  const p = u.match(/\/t\/([a-z0-9-]+)(?:\/f\/([a-z0-9-]+))?/);
  if (p) return { t: p[1], f: p[2] };
  const q = new URLSearchParams((u.split('?')[1] || '').split('#')[0]);
  if (q.get('t')) return { t: q.get('t'), f: q.get('f') };
  try { const o = JSON.parse(q.get('queryParams') || '{}'); return { t: o.t, f: o.f }; } catch (e) { return {}; }
}
function entry() {
  if (location.hash) return;
  const from = [location.pathname + location.search];
  try { from.unshift(Environment.initialURL || ''); } catch (e) { /* 토스 앱 밖 */ }
  for (const u of from) {
    const { t: id, f } = readEntry(u), t = byId(id);
    if (t) { history.replaceState(null, '', t.types[f] ? `#/t/${id}/f/${f}` : `#/t/${id}`); return; }
  }
}

// 토스 뒤로 가기(내비게이션 바 버튼, 안드로이드 시스템 버튼)를 받으면 기본 동작이 막혀서 직접 처리해요.
try { const off = graniteEvent.addEventListener('backEvent', { onEvent: back, onError: () => {} }); addEventListener('pagehide', () => off()); } catch (e) { /* 토스 앱 밖 */ }

addEventListener('hashchange', () => {
  const h = here(), n = stack.length;
  if (stack[n - 1] !== h) { if (stack[n - 2] === h) stack.pop(); else stack.push(h); }
  route();
});
store.load().then((v) => { mine = v && typeof v === 'object' ? v : {}; entry(); stack = [here()]; route(); });

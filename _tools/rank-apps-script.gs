// 몽글테스트 서버: 스도쿠·단어 랭킹 + 제작자에게 쪽지 + 크리스마스 메모 트리
// 구글 시트 > 확장 프로그램 > Apps Script 에 통째로 붙여 넣고, 웹 앱으로 배포하세요.
const OWNER = 'hoduragi3659@gmail.com';
const MIN_SEC = [60, 120, 180]; // 난이도별 최소 인정 시간(초)
function tab(name) { const ss = SpreadsheetApp.getActiveSpreadsheet(); return ss.getSheetByName(name) || ss.insertSheet(name); }
function out(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
const NICK_BAD = ['시발','씨발','씨빨','시빨','쉬발','씹','ㅅㅂ','ㅆㅂ','ㅄ','병신','븅신','빙신','ㅂㅅ','좆','존나','졸라','개새','새끼','쌔끼','색기','미친','미쳤','ㅁㅊ','지랄','ㅈㄹ','닥쳐','꺼져','엠창','느금','니애미','니애비','애미','애비','에미','니미','염병','엿먹','섹스','섹스','야동','보지','자지','꼬추','고추털','젖','창녀','걸레','화냥','장애','애자','정신병','한남','김치녀','된장녀','메갈','일베','틀딱','급식충','맘충','흑형','짱깨','쪽바리','조선족','홍어','운영자','관리자','몽글테스트','admin','fuck','fuk','shit','bitch','sex','porn','dick','pussy','nigg','asshole','bastard','slut','whore','cunt'];
function nickOk(n) {
  if (!/^[가-힣ㄱ-ㅎㅏ-ㅣa-zA-Z0-9_]{2,12}$/.test(n)) return false;
  const s = n.toLowerCase().replace(/[0-9_]/g, '');
  return !NICK_BAD.some(w => s.includes(w));
}
function av(a) { a = String(a || ''); return /^[0-9a-z]{4}$/.test(a) ? a : ''; }
function clean(v, n) { return String(v || '').replace(/[<>]/g, '').trim().slice(0, n); }

function doGet(e) {
  if (e.parameter.tree) return treeGet(e.parameter.tree, e.parameter.k);
  if (e.parameter.visit) return visit(Number(e.parameter.visit));
  if (e.parameter.game === 'word') {
    const wd = Number(e.parameter.date);
    const rows = tab('word').getDataRange().getValues()
      .filter(r => Number(r[1]) === wd)
      .map(r => ({ n: String(r[2]), g: Number(r[3]), s: Number(r[4]), a: String(r[5] || '') }))
      .sort((a, b) => a.g - b.g || a.s - b.s).slice(0, 50);
    return out(rows);
  }
  const d = Number(e.parameter.date), l = Number(e.parameter.level);
  const rows = tab('scores').getDataRange().getValues()
    .filter(r => Number(r[1]) === d && Number(r[2]) === l)
    .map(r => ({ n: String(r[3]), s: Number(r[4]), m: Number(r[5]), h: Number(r[6]), a: String(r[7] || '') }))
    .sort((a, b) => a.s - b.s).slice(0, 50);
  return out(rows);
}

function doPost(e) {
  let b; try { b = JSON.parse(e.postData.contents); } catch (x) { return out({ ok: false }); }
  const lock = LockService.getScriptLock(); lock.waitLock(5000);
  try {
    if (b.t === 'tree') return treeNew(b);
    if (b.t === 'note') return noteNew(b);
    if (b.t === 'ndel') return noteDel(b);
    return b.t === 'msg' ? message(b) : b.t === 'word' ? word(b) : score(b); } finally { lock.releaseLock(); }
}

function score(b) {
  const name = clean(b.n, 12).replace(/["'&]/g, '');
  const d = Number(b.d), l = Number(b.l), s = Number(b.s);
  if (!nickOk(name) || !(l >= 0 && l <= 2) || !(s >= MIN_SEC[l] && s < 36000) || !/^\d{8}$/.test(String(b.d))) return out({ ok: false });
  tab('scores').appendRow([new Date(), d, l, name, s, Number(b.m) || 0, Number(b.h) || 0, av(b.a)]);
  return out({ ok: true });
}

function word(b) {
  const name = clean(b.n, 12).replace(/["'&]/g, '');
  const d = Number(b.d), g = Number(b.g), s = Number(b.s);
  if (!nickOk(name) || !/^\d{8}$/.test(String(b.d)) || !(g >= 1 && g <= 2000) || !(s >= 5 && s < 86400)) return out({ ok: false });
  tab('word').appendRow([new Date(), d, name, g, s, av(b.a)]);
  return out({ ok: true });
}

function message(b) {
  const m = clean(b.m, 1000), k = clean(b.k, 20), n = clean(b.n, 20), em = clean(b.e, 80);
  if (m.length < 2) return out({ ok: false });
  const sh = tab('messages');
  const today = Utilities.formatDate(new Date(), 'Asia/Seoul', 'yyyy-MM-dd');
  const sentToday = sh.getDataRange().getValues().filter(r => r[0] instanceof Date && Utilities.formatDate(r[0], 'Asia/Seoul', 'yyyy-MM-dd') === today).length;
  sh.appendRow([new Date(), k, n, em, m, clean(b.p, 200)]);
  if (sentToday < 50) { // 하루 메일 발송 한도 보호
    const opt = { to: OWNER, subject: '[몽글테스트 쪽지] ' + k + (n ? ' - ' + n : ''), body:
      '종류: ' + k + '\n보낸 사람: ' + (n || '(이름 없음)') + '\n답장 이메일: ' + (em || '(없음)') + '\n\n' + m + '\n\n— mongletest.com 에서 보낸 쪽지' };
    if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)) opt.replyTo = em;
    MailApp.sendEmail(opt);
  }
  return out({ ok: true });
}

// ───── 크리스마스 메모 트리 ─────
// trees: [만든 시각, 트리ID, 주인키, 닉네임, 꾸미기코드]
// notes: [단 시각, 트리ID, 메모ID, 보낸 이름, 장식 번호, 메모, 삭제여부, 기기ID]
const OPEN_AT = new Date('2026-12-25T00:00:00+09:00'); // 이때부터 주인이 메모를 읽을 수 있어요
const PURGE_AT = new Date('2027-02-01T00:00:00+09:00'); // 이때 트리와 메모를 모두 지워요
const NOTE_MAX = 300; // 트리 하나에 달 수 있는 최대 메모 수
const MSG_BAD = ['시발','씨발','씨빨','시빨','ㅅㅂ','ㅆㅂ','병신','븅신','ㅂㅅ','좆','개새','새끼','니애미','니애비','느금','엠창','창녀','걸레','섹스','보지','자지','fuck','shit','bitch','cunt','whore','nigg'];
function bad(t) { const s = String(t).toLowerCase().replace(/[\s0-9_.,!?~\-]/g, ''); return MSG_BAD.some(w => s.includes(w)); }
function rid(n) { const c = 'abcdefghjkmnpqrstuvwxyz23456789'; let r = ''; for (let i = 0; i < n; i++) r += c[Math.floor(Math.random() * c.length)]; return r; }
function rowsOf(name, id, col) { // 해당 트리ID가 들어 있는 행만 빠르게 찾기
  const sh = tab(name); const hits = sh.createTextFinder(id).matchEntireCell(true).findAll();
  const rows = hits.filter(h => h.getColumn() === col).map(h => h.getRow());
  if (rows.length <= 3) return rows.map(r => ({ row: r, v: sh.getRange(r, 1, 1, 8).getValues()[0] }));
  const all = sh.getRange(1, 1, sh.getLastRow(), 8).getValues(); // 여러 개면 한 번에 읽기
  return rows.map(r => ({ row: r, v: all[r - 1] }));
}
function purge() {
  if (new Date() < PURGE_AT) return;
  const p = PropertiesService.getScriptProperties(); if (p.getProperty('purged')) return;
  ['trees', 'notes'].forEach(n => { const sh = tab(n); if (sh.getLastRow() > 0) sh.deleteRows(1, sh.getLastRow()); });
  p.setProperty('purged', '1');
}
function treeOf(id) { id = String(id || ''); if (!/^[a-z2-9]{7}$/.test(id)) return null; const r = rowsOf('trees', id, 2); return r.length ? r[0].v : null; }
function treeGet(id, k) {
  purge();
  const t = treeOf(id); if (!t) return out({ ok: false, err: 'none' });
  const open = new Date() >= OPEN_AT, own = !!k && String(k) === String(t[2]);
  const notes = rowsOf('notes', id, 2).map(r => r.v).filter(v => !v[6])
    .sort((a, b) => new Date(a[0]) - new Date(b[0]))
    .map(v => { const o = { i: String(v[2]), f: String(v[3]), o: Number(v[4]) }; if (own && open) { o.m = String(v[5]); o.d = Utilities.formatDate(new Date(v[0]), 'Asia/Seoul', 'M월 d일'); } return o; });
  return out({ ok: true, n: String(t[3]), c: String(t[4]), own: own, open: open, notes: notes });
}
function treeNew(b) {
  purge();
  const name = clean(b.n, 12).replace(/["'&]/g, ''), c = String(b.c || '');
  if (!nickOk(name) || !/^[0-9a-z]{4}$/.test(c)) return out({ ok: false });
  let id; do { id = rid(7); } while (treeOf(id));
  const key = rid(16);
  tab('trees').appendRow([new Date(), id, key, name, c]);
  return out({ ok: true, id: id, key: key });
}
function noteNew(b) {
  const id = String(b.id || ''), t = treeOf(id); if (!t) return out({ ok: false, err: 'none' });
  if (new Date() >= PURGE_AT) return out({ ok: false });
  const f = clean(b.f, 10), m = clean(b.m, 300), o = Number(b.o);
  if (f.length < 1 || m.length < 2 || !(o >= 0 && o < 12)) return out({ ok: false });
  if (bad(f) || bad(m)) return out({ ok: false, err: 'bad' });
  const u = String(b.u || '').slice(0, 24); // 브라우저마다 정해진 기기ID: 한 사람당 트리 하나에 메모 하나
  if (!/^[a-z0-9]{12,24}$/.test(u)) return out({ ok: false });
  const has = rowsOf('notes', id, 2).filter(r => !r.v[6]);
  if (has.some(r => String(r.v[7]) === u)) return out({ ok: false, err: 'dup' });
  if (has.length >= NOTE_MAX) return out({ ok: false, err: 'full' });
  tab('notes').appendRow([new Date(), id, rid(8), f, o, m, '', u]);
  return out({ ok: true });
}
function noteDel(b) {
  const id = String(b.id || ''), t = treeOf(id); if (!t || String(b.k) !== String(t[2])) return out({ ok: false });
  const sh = tab('notes'); const hit = rowsOf('notes', id, 2).find(r => String(r.v[2]) === String(b.i));
  if (!hit) return out({ ok: false });
  sh.getRange(hit.row, 7).setValue('x');
  return out({ ok: true });
}

// ───── 방문자 수 ─────
// visit=1: 오늘 처음 온 브라우저(방문자 +1, 조회 +1) / visit=2: 다시 본 페이지(조회 +1) / visit=0: 숫자만 읽기
function visit(mode) {
  const p = PropertiesService.getScriptProperties();
  const today = Utilities.formatDate(new Date(), 'Asia/Seoul', 'yyyyMMdd');
  const get = k => Number(p.getProperty(k) || 0);
  if (mode === 1 || mode === 2) {
    const lock = LockService.getScriptLock(); lock.waitLock(5000);
    try {
      p.setProperty('pv_total', String(get('pv_total') + 1));
      if (mode === 1) {
        p.setProperty('v_total', String(get('v_total') + 1));
        p.setProperty('v_' + today, String(get('v_' + today) + 1));
      }
    } finally { lock.releaseLock(); }
  }
  return out({ total: get('v_total'), today: get('v_' + today), views: get('pv_total') });
}

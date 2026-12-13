// 몽글테스트 서버: 스도쿠 랭킹 + 제작자에게 쪽지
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
  try { return b.t === 'msg' ? message(b) : b.t === 'word' ? word(b) : score(b); } finally { lock.releaseLock(); }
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

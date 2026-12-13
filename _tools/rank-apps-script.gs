// 몽글테스트 스도쿠 랭킹 서버 (구글 시트 > 확장 프로그램 > Apps Script 에 붙여 넣기)
const SHEET = 'scores';
const MIN_SEC = [60, 120, 180]; // 난이도별 최소 인정 시간(초) — 너무 빠른 기록은 거름
function sh() { const ss = SpreadsheetApp.getActiveSpreadsheet(); return ss.getSheetByName(SHEET) || ss.insertSheet(SHEET); }
function out(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function doGet(e) {
  const d = Number(e.parameter.date), l = Number(e.parameter.level);
  const rows = sh().getDataRange().getValues()
    .filter(r => Number(r[1]) === d && Number(r[2]) === l)
    .map(r => ({ n: String(r[3]), s: Number(r[4]), m: Number(r[5]), h: Number(r[6]) }))
    .sort((a, b) => a.s - b.s).slice(0, 50);
  return out(rows);
}
function doPost(e) {
  let b; try { b = JSON.parse(e.postData.contents); } catch (x) { return out({ ok: false }); }
  const name = String(b.n || '').replace(/[<>"'&]/g, '').trim().slice(0, 12);
  const d = Number(b.d), l = Number(b.l), s = Number(b.s);
  if (!name || !(l >= 0 && l <= 2) || !(s >= MIN_SEC[l] && s < 36000) || !/^\d{8}$/.test(String(b.d))) return out({ ok: false });
  const lock = LockService.getScriptLock(); lock.waitLock(5000);
  try { sh().appendRow([new Date(), d, l, name, s, Number(b.m) || 0, Number(b.h) || 0]); } finally { lock.releaseLock(); }
  return out({ ok: true });
}

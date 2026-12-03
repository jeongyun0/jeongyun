// 제이에게 리본 달아주기 · 모두의 순위표 (구글 Apps Script)
// 1) 구글 스프레드시트를 새로 만들고 → 확장 프로그램 → Apps Script 를 열어요.
// 2) 원래 있던 코드를 지우고 이 파일 내용을 통째로 붙여 넣은 뒤 저장해요.
// 3) 배포 → 새 배포 → 유형: 웹 앱 / 실행 사용자: 나 / 액세스 권한: 모든 사용자 → 배포
// 4) 나온 웹 앱 URL(…/exec)을 game/index.html 의 LEADERBOARD_URL 에 넣어요.

const SHEET = '순위표';

function sheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  return ss.getSheetByName(SHEET) || ss.insertSheet(SHEET);
}

function top_() {
  const rows = sheet_().getDataRange().getValues().filter((r) => r[0] !== '' && typeof r[1] === 'number');
  rows.sort((a, b) => b[1] - a[1] || a[2] - b[2]);
  return rows.slice(0, 10).map((r) => ({ name: String(r[0]), score: r[1] }));
}

function out_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function doGet() {
  return out_({ top: top_() });
}

function doPost(e) {
  const d = JSON.parse(e.postData.contents || '{}');
  const name = String(d.name || '').replace(/[<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, 10);
  const score = Math.max(0, Math.min(200, Math.floor(Number(d.score) || 0)));
  if (!name) return out_({ error: 'name' });
  const lock = LockService.getScriptLock();
  lock.waitLock(5000);
  try { sheet_().appendRow([name, score, Date.now()]); } finally { lock.releaseLock(); }
  return out_({ ok: true, top: top_() });
}

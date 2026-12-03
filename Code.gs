/**
 * SQL Quest – приём результатов в Google-таблицу.
 * 1) Поменяйте TEACHER_KEY на свой секретный ключ (любые буквы и цифры).
 * 2) Развернуть → Новое развертывание → Веб-приложение:
 *    «Выполнять как: Я», «У кого есть доступ: Все». Скопируйте URL в config.js.
 */
const TEACHER_KEY = 'CHANGE-ME-2026';
const SHEET_NAME = 'Results';
const HEAD = ['Получено','Фамилия, имя','Класс','Баллы','Макс','%','Минут','Попытка','Дата ученика',
  'L1 Type detective','L2 Rule match','L3 Will it work?','L4 Query builder','L5 Clean-up crew','L6 Boss','L7 Final','Код'];

function sheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) { sh = ss.insertSheet(SHEET_NAME); sh.appendRow(HEAD); sh.setFrozenRows(1); }
  return sh;
}

function doPost(e) {
  const lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    const d = JSON.parse(e.postData.contents);
    const clean = v => String(v == null ? '' : v).replace(/^[=+\-@]/, "'$&").slice(0, 80);
    const lv = (d.levels || []).slice(0, 7).map(Number);
    sheet_().appendRow([new Date(), clean(d.name), clean(d.cls), Number(d.score), Number(d.max), Number(d.pct),
      Number(d.time), Number(d.attempt || 1), clean(d.date)].concat(lv, [String(d.code || '').slice(0, 900)]));
    return ContentService.createTextOutput('ok');
  } finally { lock.releaseLock(); }
}

function doGet(e) {
  if (!e.parameter.key || e.parameter.key !== TEACHER_KEY)
    return json_({ error: 'key' });
  const v = sheet_().getDataRange().getValues().slice(1);
  const rows = v.map(r => ({ name: r[1], cls: r[2], score: r[3], max: r[4], pct: r[5], time: r[6], attempt: r[7],
    date: r[8] || (r[0] instanceof Date ? r[0].toISOString() : String(r[0])), levels: r.slice(9, 16), src: 'таблица' }));
  return json_({ rows });
}

function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

// Paste your Google Sheet ID here.
const SHEET_ID = 'PASTE_SPREADSHEET_ID_HERE';
function doPost(e) {
  const reply = obj => ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
  try {
    const p = e.parameter || {};
    const name = String(p.name || '').trim(), live = String(p.live || '').trim(), github = String(p.github || '').trim();
    if (!name || name.length > 120 || live.length > 2000 || github.length > 2000 || !/^https?:\/\/[^\s/]+(?:\/[^\s]*)?$/i.test(live) || !/^https:\/\/github\.com\/[\w.-]+\/[\w.-]+\/?$/i.test(github)) return reply({ok:false,error:'Invalid submission.'});
    const lock = LockService.getScriptLock(); lock.waitLock(10000);
    try {
      const book = SpreadsheetApp.openById(SHEET_ID);
      const sheet = book.getSheetByName('Submissions') || book.insertSheet('Submissions');
      if (sheet.getLastRow() === 0) sheet.appendRow(['Submitted at','Full name','Live website URL','GitHub repository URL']);
      const safe = s => /^[=+\-@]/.test(s) ? "'" + s : s;
      sheet.appendRow([new Date(),safe(name),safe(live),safe(github)]);
      SpreadsheetApp.flush();
    } finally { lock.releaseLock(); }
    return reply({ok:true});
  } catch (err) { return reply({ok:false,error:'Unable to save submission.'}); }
}

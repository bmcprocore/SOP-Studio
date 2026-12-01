/**
 * SOP Studio usage log — receiver.
 *
 * Lives inside the Google Sheet "SOP Studio usage log" (Extensions > Apps Script).
 * Each time someone downloads an SOP from the Studio, the Studio posts one small record here and
 * this adds one row to the first tab of the sheet. Nothing is ever read back out through this
 * address: it only accepts rows.
 *
 * Columns: Logged at | Confirmed by | Client | SOP title | Procore tool | Doc ID | Version | Format | Studio version
 */
function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);                       // two downloads at once must not write the same row
  try {
    var d = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    // Keep each value short, and stop a value that starts like a formula from running in the sheet.
    var clean = function (v) {
      v = String(v == null ? '' : v).replace(/[\r\n]+/g, ' ').slice(0, 200);
      return /^[=+\-@]/.test(v) ? "'" + v : v;
    };
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
    sheet.appendRow([
      new Date(), clean(d.confirmedBy), clean(d.customer), clean(d.title), clean(d.tool),
      clean(d.docId), clean(d.version), clean(d.format), clean(d.studio)
    ]);
  } finally {
    lock.releaseLock();
  }
  return ContentService.createTextOutput('ok');
}

/** Opening the address in a browser shows this, so you can tell the deployment is live. */
function doGet() {
  return ContentService.createTextOutput('SOP Studio usage log is running.');
}

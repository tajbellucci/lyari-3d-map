/**
 * Lyari Open Map: receives street reports and serves anonymous totals.
 *
 * Paste this into a Google Apps Script project that is bound to a private
 * Google Sheet (Extensions > Apps Script inside the Sheet), then deploy it as
 * a web app. Setup steps are in apps-script/SETUP.md.
 *
 * What is stored: issue, how long, area, street or landmark if given, optional photo (saved to a
 * private Drive folder, never shown on the map), a random phone id used only
 * to stop one phone flooding the map, the time, and for power cuts whether
 * the bill is paid and an optional PMT (transformer) number. No names, no phone
 * numbers, no house numbers.
 *
 * Moderation: every report counts unless the "approved" column says "no".
 * Type "no" in that column to remove a fake or abusive report.
 */

var SHEET_NAME = "Reports";
var PHOTO_FOLDER_NAME = "Lyari Open Map photos (private)";
var MIN_REPORTS_PER_STREET = 3;
var ISSUES = ["water", "sewerage", "electricity"];
var KINDS = ["problem", "fixed"];
var HEADERS = ["time", "kind", "issue", "duration", "area", "area_other", "street",
               "photo_file_id", "device", "ref", "approved", "bill_paid", "pmt"];

function sheet_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);
  if (sh.getLastRow() === 0) {
    sh.appendRow(HEADERS);
    sh.setFrozenRows(1);
  }
  return sh;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function clean_(s, max) {
  return String(s == null ? "" : s).replace(/[\u0000-\u001f<>]/g, " ").trim().slice(0, max);
}

function dayKey_(d) {
  return Utilities.formatDate(d, "Asia/Karachi", "yyyy-MM-dd");
}

function savePhoto_(dataUrl) {
  var m = /^data:image\/jpeg;base64,(.+)$/.exec(dataUrl || "");
  if (!m || m[1].length > 600000) return "";
  var folders = DriveApp.getFoldersByName(PHOTO_FOLDER_NAME);
  var folder = folders.hasNext() ? folders.next() : DriveApp.createFolder(PHOTO_FOLDER_NAME);
  var blob = Utilities.newBlob(Utilities.base64Decode(m[1]), "image/jpeg",
                               "report-" + Date.now() + ".jpg");
  return folder.createFile(blob).getId();
}

/** Receives one report from the report page. */
function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    var p = JSON.parse(e.postData.contents);
    var kind = clean_(p.kind, 10), issue = clean_(p.issue, 12);
    var area = clean_(p.area, 40), street = clean_(p.street, 24);
    var device = clean_(p.device, 64);
    if (KINDS.indexOf(kind) < 0 || ISSUES.indexOf(issue) < 0 || !area || !device) {
      return json_({ ok: false, error: "missing" });
    }

    // One report per phone, per issue and kind, per day.
    var cache = CacheService.getScriptCache();
    var now = new Date();
    var rateKey = [device, kind, issue, dayKey_(now)].join("|");
    if (cache.get(rateKey)) return json_({ ok: true, duplicate: true });

    var power = kind === "problem" && issue === "electricity";
    var paid = ["yes", "no", "unsure"].indexOf(p.billPaid) >= 0 ? p.billPaid : "";
    var photoId = (kind === "problem" && issue === "sewerage" && p.photo) ? savePhoto_(p.photo) : "";

    lock.waitLock(10000);
    var sh = sheet_();
    sh.appendRow([now, kind, issue, clean_(p.duration, 10), area, clean_(p.areaOther, 40),
                  street, photoId, device, clean_(p.ref, 30), "",
                  power ? paid : "", power ? clean_(p.pmt, 20) : ""]);
    cache.put(rateKey, "1", 21600);

    // Count today's reports from the same area, for the thank-you screen.
    var areaToday = 0, today = dayKey_(now);
    var last = sh.getLastRow(), from = Math.max(2, last - 2000);
    var rows = sh.getRange(from, 1, last - from + 1, 5).getValues();
    rows.forEach(function (r) {
      if (r[4] === area && r[1] === "problem" && r[0] instanceof Date && dayKey_(r[0]) === today) areaToday++;
    });
    return json_({ ok: true, areaToday: areaToday });
  } catch (err) {
    return json_({ ok: false, error: "server" });
  } finally {
    try { lock.releaseLock(); } catch (x) {}
  }
}

/**
 * Serves anonymous totals to the map: ?action=summary&days=30
 * Streets appear only once MIN_REPORTS_PER_STREET reports agree.
 * Photos, phone ids, PMT numbers and "other area" text are never sent out.
 * electricityPaid counts power cuts reported by people who say their bill is paid.
 */
function doGet(e) {
  var days = Math.min(365, Math.max(1, parseInt((e && e.parameter.days) || "30", 10) || 30));
  var since = new Date(Date.now() - days * 86400000);
  var sh = sheet_();
  var last = sh.getLastRow();
  var out = { ok: true, days: days, updated: new Date().toISOString(),
              totals: { water: 0, sewerage: 0, electricity: 0, fixed: 0 },
              areas: {}, streets: [] };
  if (last < 2) return json_(out);

  var rows = sh.getRange(2, 1, last - 1, HEADERS.length).getValues();
  var streets = {};
  rows.forEach(function (r) {
    var t = r[0], kind = r[1], issue = r[2], area = r[4], street = String(r[6]), approved = String(r[10]).toLowerCase();
    if (!(t instanceof Date) || t < since || approved === "no") return;
    if (kind === "fixed") out.totals.fixed++; else out.totals[issue]++;
    if (area === "other") return; // counted in totals, but has no place on the map
    var a = out.areas[area] || (out.areas[area] = { water: 0, sewerage: 0, electricity: 0, fixed: 0, electricityPaid: 0 });
    if (kind === "fixed") a.fixed++; else a[issue]++;
    if (kind === "problem" && issue === "electricity" && String(r[11]) === "yes") a.electricityPaid++;
    if (!street.trim()) return; // counted for the area; no street given
    var key = [area, street.trim().toLowerCase(), issue].join("|");
    var s = streets[key] || (streets[key] = { area: area, street: street, issue: issue, reports: 0, fixed: 0, last: t });
    if (kind === "fixed") s.fixed++; else s.reports++;
    if (t > s.last) s.last = t;
  });
  Object.keys(streets).forEach(function (k) {
    var s = streets[k];
    if (s.reports >= MIN_REPORTS_PER_STREET) {
      out.streets.push({ area: s.area, street: s.street, issue: s.issue, reports: s.reports,
                         fixed: s.fixed, last: s.last.toISOString() });
    }
  });
  return json_(out);
}

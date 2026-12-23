/**
 * Brief Builder leads -> Google Sheet.
 *
 * Paste this into Extensions > Apps Script of a new Google Sheet, then Deploy > New deployment > Web app,
 * "Execute as: Me", "Who has access: Anyone". Put the web app URL in NEXT_PUBLIC_LEAD_WEBHOOK_URL.
 * Full steps: docs/lead-sheet/README.md
 *
 * The builder posts JSON as text/plain (see lib/lead.ts): kind, name, phone, packageLabel, total, pages, sections,
 * link, at, and for a confirmed order also email, company, googleToken and order (the full order text).
 * One row per client, matched on phone: sending again updates the row instead of adding one.
 * kind "lead" is the early name and WhatsApp; kind "order" marks the row Confirmed and fills the order columns.
 *
 * After changing this script: Deploy > Manage deployments > Edit (pencil) > Version: New version > Deploy.
 * The web app URL stays the same. New columns are added to an existing sheet on the next post.
 */

var SHEET_NAME = "Leads";
var HEADERS = ["Received", "Name", "WhatsApp", "Package", "Estimated price (RM)", "Pages", "Sections", "Plan link", "Times sent", "Status", "Email", "Company", "Confirmed at", "Order", "Google account"];
var COL = { times: 9, status: 10, email: 11, company: 12, confirmedAt: 13, order: 14, google: 15 };

/** Optional: put your email here to get an email for each new lead and each confirmed order. Leave "" for none. */
var NOTIFY_EMAIL = "";

/**
 * Put your Google Client ID here (it ends in .apps.googleusercontent.com) to accept orders only from clients who
 * signed in with Google. Use the same one as NEXT_PUBLIC_GOOGLE_CLIENT_ID. Leave "" to accept orders without sign-in.
 */
var GOOGLE_CLIENT_ID = "127645016774-4g22n700p1r1aq50dmdui06v94upn3l2.apps.googleusercontent.com";

function doPost(e) {
  var lead = JSON.parse((e && e.postData && e.postData.contents) || "{}");
  var account = "";
  if (GOOGLE_CLIENT_ID && lead.kind === "order") {
    // Checked before taking the lock, so a slow answer from Google doesn't hold up other clients.
    account = googleEmail(lead.googleToken);
    if (!account) return reply({ ok: false, error: "login" });
  }
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var name = clean(lead.name, 80);
    var phone = clean(lead.phone, 30);
    if (!name || phone.replace(/\D/g, "").length < 9) return reply({ ok: false, error: "name and phone needed" });

    var sheet = sheetOf();
    var row = [
      new Date(),
      name,
      // A leading apostrophe keeps Sheets from turning 012... into a number and dropping the 0.
      "'" + phone.replace(/^'/, ""),
      clean(lead.packageLabel, 60),
      Number(lead.total) || 0,
      (Array.isArray(lead.pages) ? lead.pages : []).map(function (p) { return clean(p, 40); }).join(", "),
      Number(lead.sections) || 0,
      // A cut link can't be opened, so one too long for a cell (50,000 characters) is left out instead.
      String(lead.link || "").length > 45000 ? "Design too large for a link: ask the client for it" : clean(lead.link, 45000),
    ];

    var isOrder = lead.kind === "order";
    var digits = phone.replace(/\D/g, "").replace(/^60/, "0");
    var at = findRow(sheet, digits);
    if (at) {
      var times = Number(sheet.getRange(at, COL.times).getValue()) || 1;
      sheet.getRange(at, 1, 1, row.length).setValues([row]);
      sheet.getRange(at, COL.times).setValue(times + 1);
    } else {
      sheet.appendRow(row.concat([1, "New"]));
      at = sheet.getLastRow();
      if (NOTIFY_EMAIL && !isOrder) {
        MailApp.sendEmail(NOTIFY_EMAIL, "New website lead: " + name, name + "\nWhatsApp: " + phone + "\n" + row[3] + ", RM " + row[4] + "\nPages: " + row[5] + "\n\n" + row[7]);
      }
    }
    if (isOrder) {
      // A cell holds 50,000 characters at most.
      var order = clean(lead.order, 45000);
      sheet.getRange(at, COL.status, 1, 5).setValues([["Confirmed", clean(lead.email, 120), clean(lead.company, 120), new Date(), order]]);
      if (account) sheet.getRange(at, COL.google).setValue(clean(account, 120));
      if (NOTIFY_EMAIL) {
        MailApp.sendEmail(NOTIFY_EMAIL, "Confirmed website order: " + (clean(lead.company, 120) || name), order || name + "\nWhatsApp: " + phone);
      }
    }
    return reply({ ok: true });
  } finally {
    lock.releaseLock();
  }
}

/** The verified email behind a Google sign-in token, or "" when it is fake, expired or made for another website. */
function googleEmail(token) {
  if (typeof token !== "string" || !token || token.length > 4000) return "";
  var res = UrlFetchApp.fetch("https://oauth2.googleapis.com/tokeninfo?id_token=" + encodeURIComponent(token), { muteHttpExceptions: true });
  if (res.getResponseCode() !== 200) return "";
  var info = JSON.parse(res.getContentText());
  var ok = info.aud === GOOGLE_CLIENT_ID && String(info.email_verified) === "true" && Number(info.exp) * 1000 > Date.now();
  return ok ? String(info.email || "") : "";
}

/**
 * Run this once from the editor (pick it next to Debug, then Run) after setting GOOGLE_CLIENT_ID, and allow the new
 * permission. A web app can't ask for it by itself.
 */
function allowGoogleCheck() {
  Logger.log(googleEmail("test") === "" ? "Ready: sign-ins can be checked." : "Unexpected answer");
}

/** Opening the URL in a browser just says it works. */
function doGet() {
  return reply({ ok: true, service: "brief-builder-leads" });
}

function sheetOf() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS);
    sheet.setFrozenRows(1);
    sheet.getRange(1, 1, 1, HEADERS.length).setFontWeight("bold");
  } else if (sheet.getLastColumn() < HEADERS.length) {
    // A sheet made by an older version of this script: add the new column titles.
    sheet.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS]).setFontWeight("bold");
  }
  return sheet;
}

function findRow(sheet, digits) {
  var last = sheet.getLastRow();
  if (last < 2) return 0;
  var phones = sheet.getRange(2, 3, last - 1, 1).getValues();
  for (var i = 0; i < phones.length; i++) {
    if (String(phones[i][0]).replace(/\D/g, "").replace(/^60/, "0") === digits) return i + 2;
  }
  return 0;
}

/** Trim, cap the length, and stop a value starting with = + - @ being read as a formula. */
function clean(v, max) {
  var s = String(v == null ? "" : v).trim().slice(0, max);
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}

function reply(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

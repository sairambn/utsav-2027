// Paste into Extensions > Apps Script of a Google Sheet, then deploy as a web app
// (Execute as: Me, Who has access: Anyone).
const CATEGORIES = [
  'mr-ms-utsav',
  'traditional-ramp-walk',
  'ethnic-fashion-show',
  'best-traditional-couple',
  'cultural-costume',
  'regional-showcase',
]

function doPost(e) {
  const lock = LockService.getScriptLock()
  try {
    lock.waitLock(10000)
    const d = JSON.parse(e.postData.contents)
    const phone = String(d.phone || '').replace(/\D/g, '').replace(/^(91|0)(?=\d{10}$)/, '')
    if (!d.name || !/^[6-9]\d{9}$/.test(phone) || CATEGORIES.indexOf(d.category) === -1 || d.consent !== true) {
      return reply({ ok: false, error: 'Invalid entry.' })
    }
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0]
    if (sheet.getLastRow() === 0) {
      sheet.appendRow([
        'Ref ID',
        'Time',
        'Student Name',
        'Register No',
        'Email',
        'Mobile',
        'Department',
        'Year',
        'Category',
        'Individual / Team',
        'Team Members',
        'Notes',
      ])
    }
    const regNo = String(d.registerNo || '').trim().toUpperCase()
    const existing = sheet.getDataRange().getValues().some(function (row, idx) {
      return idx > 0 && String(row[3]).toUpperCase() === regNo && row[8] === d.category
    })
    if (existing) return reply({ ok: false, error: 'This register number is already entered in this category.' })

    const refId = 'U27-' + String(sheet.getLastRow()).padStart(4, '0')
    const entryType = d.entryType === 'team' ? 'Team' : 'Individual'
    sheet.appendRow([
      refId,
      new Date(),
      d.name,
      regNo,
      d.email,
      phone,
      d.department,
      d.year,
      d.category,
      entryType,
      (d.members || []).join(', '),
      d.notes || '',
    ].map(safe))
    return reply({ ok: true, id: refId })
  } catch (err) {
    return reply({ ok: false, error: 'Could not save. Please try again.' })
  } finally {
    lock.releaseLock()
  }
}

// Stops user text from being run as a spreadsheet formula.
function safe(v) {
  return typeof v === 'string' && /^[=+\-@\t\r]/.test(v) ? "'" + v : v
}

function reply(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON)
}

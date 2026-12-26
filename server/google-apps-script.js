/**
 * UTSAV 2027 — Dual Google Sheets + Private Google Drive Proof Archival Backend
 *
 * Primary ("UTSAV 2027 Responses"): 1_9554lBJnhNP6UQ7JwAkOfESWLJaV2MIY24kQmKypQY
 * Backup  ("UTSAV 2027 Backup"):    1rpignxHdpKOyFr4E_ob9Mz7Vss4z1L2TTVB1vGUyopE
 * Payment Proofs Folder:            "UTSAV 2027 Payment Proofs" (auto-created, private to owner)
 *
 * SETUP / UPDATE:
 * 1. Open "UTSAV 2027 Responses" → Extensions → Apps Script.
 * 2. Replace Code.gs with this entire file and press Ctrl+S.
 * 3. Run `setupSheets` once to authorize Sheets + Drive and ensure headers & folder exist.
 * 4. Deploy → Manage deployments → Edit → Version: New version → Deploy
 *    (Execute as: Me, Who has access: Anyone — keeps the exact same /exec URL!).
 */

const PRIMARY_SHEET_ID = '1_9554lBJnhNP6UQ7JwAkOfESWLJaV2MIY24kQmKypQY'
const BACKUP_SHEET_ID = '1rpignxHdpKOyFr4E_ob9Mz7Vss4z1L2TTVB1vGUyopE'
const PROOFS_FOLDER_NAME = 'UTSAV 2027 Payment Proofs'

const FEES = {
  solo: 350,
  couple: 700,
  groupPerHead: 200,
  groupMin: 7,
  groupMax: 9,
}

const ALLOWED_PROOF_TYPES = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'application/pdf': 'pdf',
}
const MAX_PROOF_BYTES = 3 * 1024 * 1024 // 3 MB after client compression

const CATEGORIES = {
  'mr-ms-utsav': { title: 'Mr. & Ms. UTSAV', mode: 'individual', teamMin: 1, max: 1 },
  'traditional-ramp-walk': { title: 'Traditional Ramp Walk', mode: 'both', teamMin: 7, max: 9 },
  'ethnic-fashion-show': { title: 'Ethnic Fashion Show', mode: 'both', teamMin: 7, max: 9 },
  'best-traditional-couple': { title: 'Best Traditional Couple', mode: 'pair', teamMin: 2, max: 2 },
  'cultural-costume': { title: 'Cultural Costume Competition', mode: 'both', teamMin: 7, max: 9 },
  'regional-showcase': { title: 'Regional Traditional Showcase', mode: 'both', teamMin: 7, max: 9 },
}

const HEADERS = [
  'Ref ID',
  'Submitted At (IST)',
  'Student Name',
  'Register No',
  'Email',
  'Mobile',
  'Department',
  'Year',
  'Category ID',
  'Category Title',
  'Individual / Team',
  'Team Members',
  'Total Participants',
  'Transaction ID / UTR',
  'Notes',
  'Backup Status',
  'Fee Amount (₹)',
  'Payment Proof URL',
]

function ensureHeaders(sheet) {
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS)
    styleHeaderRow(sheet)
    return
  }
  const currentWidth = sheet.getLastColumn()
  if (currentWidth < HEADERS.length) {
    const missing = HEADERS.slice(currentWidth)
    sheet.getRange(1, currentWidth + 1, 1, missing.length).setValues([missing])
    styleHeaderRow(sheet)
  }
}

function getTargetSheet(spreadsheetId) {
  const ss = SpreadsheetApp.openById(spreadsheetId)
  const sheet = ss.getSheets()[0]
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS)
    styleHeaderRow(sheet)
  }
  return sheet
}

function styleHeaderRow(sheet) {
  sheet.setFrozenRows(1)
  sheet.getRange(1, 1, 1, HEADERS.length)
    .setFontWeight('bold')
    .setBackground('#24140a')
    .setFontColor('#f7dc9a')
}

function getProofsFolder() {
  const props = PropertiesService.getScriptProperties()
  const cachedId = props.getProperty('PROOFS_FOLDER_ID')
  if (cachedId) {
    try { return DriveApp.getFolderById(cachedId) } catch (_) { /* recreated below */ }
  }
  const existing = DriveApp.getFoldersByName(PROOFS_FOLDER_NAME)
  const folder = existing.hasNext() ? existing.next() : DriveApp.createFolder(PROOFS_FOLDER_NAME)
  props.setProperty('PROOFS_FOLDER_ID', folder.getId())
  return folder
}

/** Run once after updating Code.gs to authorize Drive + Sheets and append new header columns. */
function setupSheets() {
  const primary = getTargetSheet(PRIMARY_SHEET_ID)
  const backup = getTargetSheet(BACKUP_SHEET_ID)
  ensureHeaders(primary)
  ensureHeaders(backup)
  const folder = getProofsFolder()
  Logger.log('Primary ready: ' + primary.getParent().getName() + ' (' + primary.getLastRow() + ' rows)')
  Logger.log('Backup ready:  ' + backup.getParent().getName() + ' (' + backup.getLastRow() + ' rows)')
  Logger.log('Proofs folder: ' + folder.getName() + ' (' + folder.getUrl() + ')')
}

function doGet() {
  try {
    const primary = getTargetSheet(PRIMARY_SHEET_ID)
    const backup = getTargetSheet(BACKUP_SHEET_ID)
    return reply({
      ok: true,
      service: 'utsav-2k27-dual-sheets',
      proofsEnabled: true,
      primaryEntries: Math.max(0, primary.getLastRow() - 1),
      backupEntries: Math.max(0, backup.getLastRow() - 1),
    })
  } catch (err) {
    return reply({ ok: false, error: 'Sheet check failed: ' + err.message })
  }
}

function nextRefId(sheet) {
  const lastRow = sheet.getLastRow()
  if (lastRow <= 1) return 'U27-0001'
  const ids = sheet.getRange(2, 1, lastRow - 1, 1).getValues()
  let maxNum = 0
  for (let i = 0; i < ids.length; i++) {
    const match = /^U27-(\d+)$/i.exec(String(ids[i][0] || '').trim())
    if (match) {
      const n = parseInt(match[1], 10)
      if (n > maxNum) maxNum = n
    }
  }
  return 'U27-' + String(maxNum + 1).padStart(4, '0')
}

function computeFee(cat, entryType, totalParticipants) {
  if (cat.mode === 'individual') return FEES.solo
  if (cat.mode === 'pair') return FEES.couple
  return entryType === 'team' ? totalParticipants * FEES.groupPerHead : FEES.solo
}

function formatIST(date) {
  return Utilities.formatDate(date, 'Asia/Kolkata', 'dd MMM yyyy, hh:mm:ss a')
}

const ALLOWED_DEPARTMENTS = ['CSE', 'IT', 'AI & DS', 'CSBS', 'ECE', 'EEE', 'Mechanical', 'Civil', 'Biotechnology', 'Other']
const ALLOWED_YEARS = ['I', 'II', 'III', 'IV']

function cleanText(v, maxLen) {
  return String(v || '').replace(/\s+/g, ' ').trim().slice(0, maxLen)
}

function safeFileSlug(s) {
  return String(s || 'student').replace(/[^A-Za-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 32) || 'student'
}

function savePaymentProof(proof, refId, regNo, name) {
  if (!proof || typeof proof !== 'object') return ''
  let mime = String(proof.mimeType || proof.type || '').toLowerCase()
  let b64 = proof.dataBase64 ? String(proof.dataBase64) : ''
  if (!b64 && typeof proof.dataUrl === 'string') {
    const m = /^data:([^;]+);base64,(.+)$/.exec(proof.dataUrl)
    if (m) {
      mime = mime || m[1].toLowerCase()
      b64 = m[2]
    }
  }
  if (!b64) return ''
  const ext = ALLOWED_PROOF_TYPES[mime]
  if (!ext) throw new Error('Unsupported payment proof file type.')
  const bytes = Utilities.base64Decode(b64)
  if (bytes.length > MAX_PROOF_BYTES) throw new Error('Payment proof exceeds 3 MB limit.')
  const fileName = refId + '_' + regNo + '_' + safeFileSlug(name) + '.' + ext
  const blob = Utilities.newBlob(bytes, mime, fileName)
  const file = getProofsFolder().createFile(blob)
  return file.getUrl()
}

function doPost(e) {
  const lock = LockService.getScriptLock()
  try {
    lock.waitLock(15000)
    const d = JSON.parse((e && e.postData && e.postData.contents) || '{}')

    const name = cleanText(d.name, 80)
    const regNo = String(d.registerNo || '').replace(/\s+/g, '').toUpperCase().slice(0, 20)
    const email = cleanText(d.email, 120).toLowerCase()
    const phone = String(d.phone || '').replace(/\D/g, '').replace(/^(91|0)(?=\d{10}$)/, '')
    const department = cleanText(d.department, 40)
    const year = cleanText(d.year, 5)
    const categoryId = cleanText(d.category, 40)
    const cat = CATEGORIES[categoryId]
    const transactionId = cleanText(d.transactionId, 60).toUpperCase()
    const notes = String(d.notes || '').trim().slice(0, 500)
    const members = Array.isArray(d.members)
      ? d.members.map(function (m) { return cleanText(m, 80) }).filter(Boolean)
      : []

    if (name.length < 2) return reply({ ok: false, error: 'Enter your full name.' })
    if (!/^[A-Za-z0-9]{5,20}$/.test(regNo)) return reply({ ok: false, error: 'Invalid register number.' })
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return reply({ ok: false, error: 'Enter a valid email address.' })
    if (!/^[6-9]\d{9}$/.test(phone)) return reply({ ok: false, error: 'Enter a 10-digit Indian mobile number.' })
    if (ALLOWED_DEPARTMENTS.indexOf(department) === -1 || ALLOWED_YEARS.indexOf(year) === -1) return reply({ ok: false, error: 'Choose your department and year.' })
    if (!cat) return reply({ ok: false, error: 'Choose a valid competition category.' })
    if (d.consent !== true) return reply({ ok: false, error: 'Please accept the rules to continue.' })

    const entryType = cat.mode === 'individual'
      ? 'individual'
      : cat.mode === 'pair'
        ? 'team'
        : (d.entryType === 'team' ? 'team' : 'individual')

    const totalParticipants = 1 + members.length
    if (cat.mode === 'individual' && members.length > 0) {
      return reply({ ok: false, error: 'This category is for solo participation only.' })
    }
    if (cat.mode === 'pair' && totalParticipants !== 2) {
      return reply({ ok: false, error: 'Best Traditional Couple requires exactly one pair (you and 1 partner).' })
    }
    if (cat.mode === 'both' && entryType === 'team' && (totalParticipants < cat.teamMin || totalParticipants > cat.max)) {
      return reply({ ok: false, error: 'Group entries need ' + cat.teamMin + '–' + cat.max + ' participants, including you (₹' + FEES.groupPerHead + ' per head).' })
    }

    const primary = getTargetSheet(PRIMARY_SHEET_ID)
    ensureHeaders(primary)
    const lastRow = primary.getLastRow()
    if (lastRow > 1) {
      const existing = primary.getRange(2, 1, lastRow - 1, 9).getValues()
      const duplicate = existing.some(function (row) {
        return String(row[3] || '').toUpperCase() === regNo && String(row[8] || '') === categoryId
      })
      if (duplicate) {
        return reply({ ok: false, error: 'This register number is already entered in this category.' })
      }
    }

    const refId = nextRefId(primary)
    const timestamp = formatIST(new Date())
    const feeAmount = computeFee(cat, entryType, totalParticipants)

    let proofUrl = ''
    let proofError = ''
    if (d.paymentProof && d.paymentProof.dataBase64) {
      try {
        proofUrl = savePaymentProof(d.paymentProof, refId, regNo, name)
      } catch (pErr) {
        proofError = pErr.message
      }
    }

    const entryLabel = entryType === 'team' ? (totalParticipants === 2 ? 'Couple' : 'Group') : 'Solo'
    const basePrefix = [
      refId,
      timestamp,
      name,
      regNo,
      email,
      phone,
      department,
      year,
      categoryId,
      cat.title,
      entryLabel,
      members.join(', '),
      totalParticipants,
      transactionId,
      notes,
    ].map(safe)

    const tailProof = proofUrl ? safe(proofUrl) : (proofError ? safe('Upload failed: ' + proofError) : '')

    // Mirror to Backup first so Primary records exact Backup Status atomically
    let backupStatus = 'Backed Up'
    try {
      const backup = getTargetSheet(BACKUP_SHEET_ID)
      ensureHeaders(backup)
      backup.appendRow(basePrefix.concat(['Mirror of Primary', feeAmount, tailProof]))
    } catch (backupErr) {
      backupStatus = 'Backup Failed: ' + backupErr.message
    }

    primary.appendRow(basePrefix.concat([backupStatus, feeAmount, tailProof]))

    return reply({
      ok: true,
      id: refId,
      feeAmount: feeAmount,
      proofSaved: Boolean(proofUrl),
      backedUp: backupStatus === 'Backed Up',
    })
  } catch (err) {
    return reply({ ok: false, error: 'Could not save your registration. Please try again.' })
  } finally {
    lock.releaseLock()
  }
}

function syncPrimaryToBackup() {
  const primary = getTargetSheet(PRIMARY_SHEET_ID)
  const backup = getTargetSheet(BACKUP_SHEET_ID)
  ensureHeaders(primary)
  ensureHeaders(backup)

  const pRows = primary.getLastRow() > 1
    ? primary.getRange(2, 1, primary.getLastRow() - 1, HEADERS.length).getValues()
    : []
  const bIds = {}
  if (backup.getLastRow() > 1) {
    backup.getRange(2, 1, backup.getLastRow() - 1, 1).getValues().forEach(function (r) {
      bIds[String(r[0] || '').trim()] = true
    })
  }

  let copied = 0
  pRows.forEach(function (row) {
    const id = String(row[0] || '').trim()
    if (id && !bIds[id]) {
      const mirror = row.slice()
      mirror[15] = 'Synced from Primary'
      backup.appendRow(mirror)
      copied++
    }
  })
  Logger.log('Sync complete. Missing entries copied to backup: ' + copied)
  return copied
}

function safe(v) {
  return typeof v === 'string' && /^[=+\-@\t\r]/.test(v) ? "'" + v : v
}

function reply(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON)
}

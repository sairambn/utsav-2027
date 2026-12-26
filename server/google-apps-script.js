/**
 * UTSAV 2027 — Dual Google Sheets Registration Backend (Primary + Safety Backup)
 *
 * Primary ("UTSAV 2027 Responses"): 1_9554lBJnhNP6UQ7JwAkOfESWLJaV2MIY24kQmKypQY
 * Backup  ("UTSAV 2027 Backup"):    1rpignxHdpKOyFr4E_ob9Mz7Vss4z1L2TTVB1vGUyopE
 *
 * SETUP (takes ~2 minutes):
 * 1. Open "UTSAV 2027 Responses" → Extensions → Apps Script.
 * 2. Replace any code in Code.gs with this entire file and click Save.
 * 3. Run `setupSheets` once from the toolbar to authorize access & create headers on BOTH sheets.
 * 4. Click Deploy → New deployment → Type: Web app
 *      • Execute as: Me
 *      • Who has access: Anyone
 * 5. Copy the generated Web App URL (ends with /exec).
 * 6. Add it as `VITE_REGISTRATION_ENDPOINT` in your Vercel Project Settings → Environment Variables
 *    and redeploy production (or pass it in `.env` for local builds).
 */

const PRIMARY_SHEET_ID = '1_9554lBJnhNP6UQ7JwAkOfESWLJaV2MIY24kQmKypQY'
const BACKUP_SHEET_ID = '1rpignxHdpKOyFr4E_ob9Mz7Vss4z1L2TTVB1vGUyopE'

const FEES = {
  solo: 350,
  couple: 700,
  groupPerHead: 200,
  groupMin: 7,
  groupMax: 9,
}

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
  'Payment Screenshot URL',
  'Backup Status',
]

function getTargetSheet(spreadsheetId) {
  const ss = SpreadsheetApp.openById(spreadsheetId)
  const sheet = ss.getSheets()[0]
  if (sheet.getLastRow() === 0) sheet.appendRow(HEADERS)
  sheet.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS])
  styleHeaderRow(sheet)
  return sheet
}

function styleHeaderRow(sheet) {
  sheet.setFrozenRows(1)
  sheet.getRange(1, 1, 1, HEADERS.length)
    .setFontWeight('bold')
    .setBackground('#24140a')
    .setFontColor('#f7dc9a')
}

/** Run once from Apps Script editor to authorize & prepare both sheets. */
function setupSheets() {
  const primary = getTargetSheet(PRIMARY_SHEET_ID)
  const backup = getTargetSheet(BACKUP_SHEET_ID)
  styleHeaderRow(primary)
  styleHeaderRow(backup)
  const proofFolder = getPaymentProofFolder()
  Logger.log('Payment proof folder: ' + proofFolder.getUrl())
  Logger.log('Primary ready: ' + primary.getParent().getName() + ' (' + primary.getLastRow() + ' rows)')
  Logger.log('Backup ready:  ' + backup.getParent().getName() + ' (' + backup.getLastRow() + ' rows)')
}

/** Health endpoint — visit the Web App URL in a browser to verify both sheets are reachable. */
function doGet() {
  try {
    const primary = getTargetSheet(PRIMARY_SHEET_ID)
    const backup = getTargetSheet(BACKUP_SHEET_ID)
    return reply({
      ok: true,
      service: 'utsav-2k27-dual-sheets',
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

function getPaymentProofFolder() {
  const props = PropertiesService.getScriptProperties()
  const folderId = props.getProperty('UTSAV_PAYMENT_PROOF_FOLDER_ID')
  if (folderId) {
    try { return DriveApp.getFolderById(folderId) } catch (err) { /* recreate if unavailable */ }
  }
  const folder = DriveApp.createFolder('UTSAV 2027 Payment Proofs')
  props.setProperty('UTSAV_PAYMENT_PROOF_FOLDER_ID', folder.getId())
  return folder
}

function savePaymentProof(proof, registerNo) {
  if (!proof || typeof proof.dataUrl !== 'string') throw new Error('Upload your payment screenshot.')
  const mime = String(proof.type || '').toLowerCase()
  if (['image/jpeg', 'image/png', 'image/webp'].indexOf(mime) === -1) throw new Error('Payment screenshot must be JPG, PNG, or WEBP.')
  const match = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/.exec(proof.dataUrl)
  if (!match || match[1] !== mime) throw new Error('Invalid payment screenshot. Please upload the image again.')
  const bytes = Utilities.base64Decode(match[2])
  if (bytes.length > 5 * 1024 * 1024) throw new Error('Payment screenshot must be 5 MB or smaller.')
  const folder = getPaymentProofFolder()
  const safeReg = String(registerNo || 'UNKNOWN').replace(/[^A-Za-z0-9_-]/g, '')
  const stamp = Utilities.formatDate(new Date(), 'Asia/Kolkata', 'yyyyMMdd-HHmmss')
  const blob = Utilities.newBlob(bytes, mime, safeReg + '-' + stamp + '-payment-proof')
  const file = folder.createFile(blob)
  file.setDescription('UTSAV 2027 payment proof for register number ' + safeReg)
  return file.getUrl()
}

function formatIST(date) {
  return Utilities.formatDate(date, 'Asia/Kolkata', 'dd MMM yyyy, hh:mm:ss a')
}

function cleanText(v, maxLen) {
  return String(v || '').replace(/\s+/g, ' ').trim().slice(0, maxLen)
}

function doPost(e) {
  const lock = LockService.getScriptLock()
  try {
    lock.waitLock(12000)
    const d = JSON.parse((e && e.postData && e.postData.contents) || '{}')

    const name = cleanText(d.name, 80)
    const regNo = cleanText(d.registerNo, 20).toUpperCase().replace(/\s+/g, '')
    const email = cleanText(d.email, 120).toLowerCase()
    const phone = String(d.phone || '').replace(/\D/g, '').replace(/^(91|0)(?=\d{10}$)/, '')
    const department = cleanText(d.department, 40)
    const year = cleanText(d.year, 5)
    const categoryId = cleanText(d.category, 40)
    const cat = CATEGORIES[categoryId]
    const transactionId = cleanText(d.transactionId, 60).toUpperCase()
    const paymentProof = d.paymentProof
    const notes = String(d.notes || '').trim().slice(0, 500)
    const members = Array.isArray(d.members)
      ? d.members.map(function (m) { return cleanText(m, 80) }).filter(Boolean)
      : []

    if (name.length < 2) return reply({ ok: false, error: 'Enter your full name.' })
    if (!/^[A-Za-z0-9]{5,20}$/.test(regNo)) return reply({ ok: false, error: 'Invalid register number.' })
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return reply({ ok: false, error: 'Enter a valid email address.' })
    if (!/^[6-9]\d{9}$/.test(phone)) return reply({ ok: false, error: 'Enter a 10-digit Indian mobile number.' })
    if (!department || !year) return reply({ ok: false, error: 'Choose your department and year.' })
    if (!cat) return reply({ ok: false, error: 'Choose a valid competition category.' })
    if (!transactionId) return reply({ ok: false, error: 'Enter your payment transaction ID / UTR reference.' })
    if (!paymentProof || !paymentProof.dataUrl) return reply({ ok: false, error: 'Upload your payment screenshot to continue.' })
    if (d.consent !== true) return reply({ ok: false, error: 'Please accept the rules to continue.' })

    // Enforce category participation rules identically to the frontend
    const entryType = cat.mode === 'individual'
      ? 'individual'
      : cat.mode === 'pair'
        ? 'team'
        : (d.entryType === 'team' ? 'team' : 'individual')

    const totalParticipants = 1 + members.length
    if (cat.mode === 'individual' && members.length > 0) {
      return reply({ ok: false, error: 'This category is for individual participation only.' })
    }
    if (cat.mode === 'pair' && totalParticipants !== 2) {
      return reply({ ok: false, error: 'Best Traditional Couple requires exactly one pair (you and 1 partner).' })
    }
    if (cat.mode === 'both' && entryType === 'team' && (totalParticipants < cat.teamMin || totalParticipants > cat.max)) {
      return reply({ ok: false, error: 'Group entries need ' + cat.teamMin + '–' + cat.max + ' participants, including you (₹' + FEES.groupPerHead + ' per head).' })
    }

    const primary = getTargetSheet(PRIMARY_SHEET_ID)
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

    const paymentProofUrl = savePaymentProof(paymentProof, regNo)
    const refId = nextRefId(primary)
    const timestamp = formatIST(new Date())
    const entryLabel = entryType === 'team' ? 'Team' : 'Individual'
    const baseRow = [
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
      paymentProofUrl,
    ].map(safe)

    // Mirror to Backup first so Primary can record the exact Backup Status in one atomic row append.
    let backupStatus = 'Backed Up'
    try {
      const backup = getTargetSheet(BACKUP_SHEET_ID)
      backup.appendRow(baseRow.concat(['Mirror of Primary']))
    } catch (backupErr) {
      backupStatus = 'Backup Failed: ' + backupErr.message
    }

    primary.appendRow(baseRow.concat([backupStatus]))

    return reply({
      ok: true,
      id: refId,
      backedUp: backupStatus === 'Backed Up',
    })
  } catch (err) {
    return reply({ ok: false, error: 'Could not save your registration. Please try again.' })
  } finally {
    lock.releaseLock()
  }
}

/**
 * Optional safety utility: run manually or on a daily time-driven trigger to copy
 * any Ref ID present in Primary ("UTSAV Reponses") that is missing from Backup ("UTSAV Backup").
 */
function syncPrimaryToBackup() {
  const primary = getTargetSheet(PRIMARY_SHEET_ID)
  const backup = getTargetSheet(BACKUP_SHEET_ID)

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
      const mirrorRow = row.slice(0, HEADERS.length - 1).concat(['Synced from Primary'])
      backup.appendRow(mirrorRow)
      copied++
    }
  })

  Logger.log('Sync complete. Missing entries copied to backup: ' + copied)
  return copied
}

// Stops user text from being interpreted as a spreadsheet formula.
function safe(v) {
  return typeof v === 'string' && /^[=+\-@\t\r]/.test(v) ? "'" + v : v
}

function reply(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON)
}

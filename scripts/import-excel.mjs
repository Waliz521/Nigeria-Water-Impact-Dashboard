/**
 * Reads NigeriaWater.xlsx Sheet1 → src/data/territoriesParsed.json
 * Run from repo root: node scripts/import-excel.mjs [path/to/NigeriaWater.xlsx]
 */
import * as fs from 'node:fs'
import * as path from 'node:path'
import { fileURLToPath } from 'node:url'
import XLSX from 'xlsx'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const root = path.join(__dirname, '..')

const DEFAULT_XLSX = path.join(root, 'Data', 'NigeriaWater.xlsx')
const xlsxPath = process.argv[2] ? path.resolve(process.argv[2]) : DEFAULT_XLSX
const outPath = path.join(root, 'src', 'data', 'territoriesParsed.json')

function normalizeStatus(raw) {
  const s = String(raw ?? '')
    .trim()
    .toLowerCase()
  if (s === 'stable') return 'stable'
  if (s === 'warning') return 'warning'
  if (s === 'critical') return 'critical'
  return 'warning'
}

function stripQuotes(s) {
  let t = String(s ?? '').trim()
  if ((t.startsWith('"') && t.endsWith('"')) || (t.startsWith("'") && t.endsWith("'"))) {
    t = t.slice(1, -1)
  }
  return t
}

function parseIssues(text) {
  if (text == null || String(text).trim() === '') return []
  const normalized = String(text).replace(/\r\n/g, '\n')
  const parts = normalized
    .split(/\n+/)
    .map((p) => p.trim())
    .filter(Boolean)

  const rows = []
  for (const part of parts) {
    const segments = part.includes(';')
      ? part
          .split(';')
          .map((s) => s.trim())
          .filter(Boolean)
      : [part]
    for (const seg of segments) {
      const m = seg.match(/^(.+?)-\s*(.+)$/)
      if (m) {
        rows.push({ datetime: m[1].trim(), description: m[2].trim() })
      } else if (seg) {
        rows.push({ datetime: '', description: seg })
      }
    }
  }
  return rows
}

function parseCustomData(raw) {
  if (!raw?.trim()) return []
  const entries = []
  const text = String(raw).replace(/\r\n/g, '\n')
  for (const block of text.split(/\n+/).map((s) => s.trim()).filter(Boolean)) {
    for (const part of block.split(';').map((s) => s.trim()).filter(Boolean)) {
      const idx = part.indexOf(':')
      if (idx > 0) {
        entries.push({
          key: part.slice(0, idx).trim(),
          value: part.slice(idx + 1).trim(),
        })
      }
    }
  }
  return entries
}

function num(v, fallback = 0) {
  if (typeof v === 'number' && !Number.isNaN(v)) return v
  const n = Number(String(v).replace(/,/g, '').trim())
  return Number.isFinite(n) ? n : fallback
}

/** Store leakage as 0–100 for display; Excel may use 0.3 or 30 */
function parseLeakage(raw) {
  const n = num(raw, 0)
  if (n > 0 && n <= 1) return Math.round(n * 1000) / 10
  return Math.min(100, Math.max(0, n))
}

function formatWqPh(raw) {
  if (raw === '' || raw == null) return ''
  const n = num(raw, NaN)
  if (Number.isFinite(n)) return String(n)
  return String(raw).trim()
}

if (!fs.existsSync(xlsxPath)) {
  console.error('Missing workbook:', xlsxPath)
  process.exit(1)
}

const wb = XLSX.readFile(xlsxPath)
const sheetName = wb.SheetNames[0]
const sheet = wb.Sheets[sheetName]
const rows = XLSX.utils.sheet_to_json(sheet, { defval: '' })

const snOccurrence = new Map()
const territories = rows.map((row) => {
  const sn = num(row['s/n'], 0)
  const occ = (snOccurrence.get(sn) ?? 0) + 1
  snOccurrence.set(sn, occ)
  const id = occ === 1 ? String(sn) : `${sn}_${occ}`
  const territory = String(row['Territory'] ?? '').trim()
  const territoryLabel = territory || (sn ? `Territory ${sn}` : 'Unknown territory')

  const waterDays = [1, 2, 3, 4, 5, 6, 7].map((d) => num(row[`WaterProducedDay${d}`], 0))

  const ws =
    String(row['water sources'] ?? row['Water sources'] ?? row['WaterSources'] ?? '').trim()

  return {
    id,
    sn,
    territory,
    territoryLabel,
    developerNotes: String(row['DeveloperNotes'] ?? '').trim(),
    areas: String(row['Areas'] ?? '').trim(),
    population: num(row['Population'], 0),
    households: num(row['Households'], 0),
    kpi: Math.min(100, Math.max(0, num(row['KPI'], 0))),
    waterSources: ws,
    status: normalizeStatus(row['Status']),
    wqPh: formatWqPh(row['WQPH']),
    wqDo: stripQuotes(row['WQDO']),
    wqTemperature: stripQuotes(row['WQTemperature']),
    impactCarbon: String(row['ImpactCarbon'] ?? '').trim(),
    impactWaterLeakage: parseLeakage(row['ImpactWaterLeakage']),
    waterProducedDay1: waterDays[0],
    waterProducedDay2: waterDays[1],
    waterProducedDay3: waterDays[2],
    waterProducedDay4: waterDays[3],
    waterProducedDay5: waterDays[4],
    waterProducedDay6: waterDays[5],
    waterProducedDay7: waterDays[6],
    issues: parseIssues(row['Issues']),
    customData: parseCustomData(row['CustomData']),
  }
})

const payload = {
  generatedAt: new Date().toISOString(),
  sourceSheet: sheetName,
  sourceFile: path.basename(xlsxPath),
  territories,
}

fs.mkdirSync(path.dirname(outPath), { recursive: true })
fs.writeFileSync(outPath, JSON.stringify(payload, null, 2), 'utf8')
console.log('Wrote', territories.length, 'territories →', outPath)

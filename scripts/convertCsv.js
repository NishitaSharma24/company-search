import fs from 'node:fs'
import path from 'node:path'

const csvPath = path.resolve('companies.csv')
const outPath = path.resolve('src/data/companies.json')

// Simple RFC-4180 CSV line parser (handles quoted fields with commas)
function parseCsvLine(line) {
  const fields = []
  let current = ''
  let inQuotes = false

  for (let i = 0; i < line.length; i++) {
    const ch = line[i]
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"'
        i++
      } else {
        inQuotes = !inQuotes
      }
    } else if (ch === ',' && !inQuotes) {
      fields.push(current.trim())
      current = ''
    } else {
      current += ch
    }
  }
  fields.push(current.trim())
  return fields
}

const raw = fs.readFileSync(csvPath, 'utf-8').replace(/^\uFEFF/, '')
const lines = raw.split(/\r?\n/).filter((line) => line.trim() !== '')
const headers = parseCsvLine(lines[0])

const companies = lines.slice(1).map((line) => {
  const values = parseCsvLine(line)
  const row = Object.fromEntries(headers.map((h, i) => [h, values[i] ?? '']))

  return {
    company_number: row.company_number,
    name: row.name,
    old_name: row.old_name === '' ? null : row.old_name,
    state: row.state,
    incorporated: row.incorporated,
    status: row.status,
    paid_up_capital_inr: Number(row.paid_up_capital_inr),
  }
})

fs.mkdirSync(path.dirname(outPath), { recursive: true })
fs.writeFileSync(outPath, JSON.stringify(companies, null, 2), 'utf-8')

const withOldName = companies.filter((c) => c.old_name !== null).length
const badNumbers = companies.filter((c) => Number.isNaN(c.paid_up_capital_inr)).length

console.log(`Converted ${companies.length} companies -> ${outPath}`)
console.log(`With old_name: ${withOldName} | Empty old_name (null): ${companies.length - withOldName}`)
console.log(`Invalid paid_up_capital_inr values: ${badNumbers}`)
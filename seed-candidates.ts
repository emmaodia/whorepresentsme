/**
 * seed-candidates.ts
 * Loads INEC's 2027 candidate lists into `candidate_sources` and `candidates`
 * from data/inec-2027/sources.csv and data/inec-2027/candidates.csv.
 *
 * The CSVs are produced from INEC's PDFs by scripts/inec-2027/ (see the README
 * there). Run migrations/020_candidates_2027.sql first.
 *
 * Usage:
 *   SUPABASE_URL=<url> SUPABASE_SERVICE_KEY=<key> npx tsx seed-candidates.ts
 *   ... npx tsx seed-candidates.ts --wipe     # delete all rows first (use when
 *                                             # INEC publishes a revised list and
 *                                             # candidates were removed)
 *
 * Safe to re-run: upserts on
 *   UNIQUE (election_type, state_name, constituency_key, party_code, position).
 */

import { createClient } from '@supabase/supabase-js'
import * as fs from 'fs'
import * as path from 'path'

const SUPABASE_URL         = process.env.SUPABASE_URL!
const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_KEY!

if (!SUPABASE_URL || !SUPABASE_SERVICE_KEY) {
  console.error('Set SUPABASE_URL and SUPABASE_SERVICE_KEY environment variables.')
  process.exit(1)
}

const WIPE = process.argv.includes('--wipe')

const db = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY, {
  auth: { autoRefreshToken: false, persistSession: false },
})

const DATA_DIR = path.join(process.cwd(), 'data/inec-2027')

// ─── Minimal RFC 4180 CSV reader (quoted fields, embedded commas/quotes) ──────
function parseCsv(text: string): Record<string, string>[] {
  const rows: string[][] = []
  let field = '', row: string[] = [], inQuotes = false
  for (let i = 0; i < text.length; i++) {
    const c = text[i]
    if (inQuotes) {
      if (c === '"') {
        if (text[i + 1] === '"') { field += '"'; i++ } else { inQuotes = false }
      } else field += c
    } else if (c === '"') inQuotes = true
    else if (c === ',') { row.push(field); field = '' }
    else if (c === '\n') { row.push(field); rows.push(row); row = []; field = '' }
    else if (c !== '\r') field += c
  }
  if (field.length || row.length) { row.push(field); rows.push(row) }
  const header = rows.shift() ?? []
  return rows
    .filter(r => r.length > 1 || (r.length === 1 && r[0] !== ''))
    .map(r => Object.fromEntries(header.map((h, i) => [h, r[i] ?? ''])))
}

function readCsv(name: string) {
  const p = path.join(DATA_DIR, name)
  if (!fs.existsSync(p)) { console.error(`Missing ${p}`); process.exit(1) }
  return parseCsv(fs.readFileSync(p, 'utf8'))
}

const nullIfEmpty = (s: string) => (s === '' ? null : s)
const intOrNull   = (s: string) => (s === '' ? null : Number(s))

async function upsertBatch(table: string, rows: Record<string, unknown>[], conflict: string, chunk = 500) {
  for (let i = 0; i < rows.length; i += chunk) {
    const slice = rows.slice(i, i + chunk)
    const { error } = await db.from(table).upsert(slice, { onConflict: conflict })
    if (error) { console.error(`  ✗ ${table} rows ${i}-${i + slice.length}:`, error.message); process.exit(1) }
    process.stdout.write(`  ${table}: ${Math.min(i + chunk, rows.length)}/${rows.length}\r`)
  }
  console.log(`  ${table}: ${rows.length}/${rows.length} ✓`)
}

async function main() {
  const sources    = readCsv('sources.csv')
  const candidates = readCsv('candidates.csv')
  console.log(`Read ${sources.length} sources, ${candidates.length} candidate rows.`)

  // Reference data
  const [{ data: states }, { data: parties }] = await Promise.all([
    db.from('states').select('id, name'),
    db.from('parties').select('id, abbreviation'),
  ])
  if (!states?.length || !parties?.length) { console.error('states/parties tables are empty.'); process.exit(1) }
  const stateId = new Map(states.map(s => [s.name as string, s.id as number]))
  const partyId = new Map(parties.map(p => [p.abbreviation as string, p.id as number]))

  const missingParties = [...new Set(candidates.map(c => c.party_code))].filter(p => !partyId.has(p))
  if (missingParties.length) {
    console.error(`Parties missing from the parties table: ${missingParties.join(', ')}. Run migration 020 first.`)
    process.exit(1)
  }
  const missingStates = [...new Set(candidates.map(c => c.state))].filter(s => s && !stateId.has(s))
  if (missingStates.length) {
    console.error(`States missing from the states table: ${missingStates.join(', ')}`)
    process.exit(1)
  }

  if (WIPE) {
    console.log('Wiping candidates …')
    const { error } = await db.from('candidates').delete().gte('id', 0)
    if (error) { console.error(error.message); process.exit(1) }
  }

  // Sources
  await upsertBatch('candidate_sources', sources.map(s => ({
    id:            Number(s.source_id),
    election_type: s.election_type,
    covers:        nullIfEmpty(s.covers),
    title:         s.source_list,
    published_on:  nullIfEmpty(s.source_published_on),
    url:           s.source_url,
    row_count:     intOrNull(s.rows),
  })), 'id')

  // Candidates
  const now = new Date().toISOString()
  const rows = candidates.map(c => ({
    election_type:    c.election_type,
    election_date:    c.election_date,
    state_id:         c.state ? stateId.get(c.state) ?? null : null,
    state_name:       c.state,
    constituency:     nullIfEmpty(c.constituency),
    constituency_key: c.constituency_key,
    ticket_no:        Number(c.ticket_no),
    position:         c.position,
    full_name:        c.full_name,
    party_id:         partyId.get(c.party_code) ?? null,
    party_code:       c.party_code,
    gender:           nullIfEmpty(c.gender),
    age:              intOrNull(c.age),
    age_raw:          nullIfEmpty(c.age_raw),
    disability:       nullIfEmpty(c.disability),
    qualifications:   nullIfEmpty(c.qualifications),
    remarks:          nullIfEmpty(c.remarks),
    status:           /COURT ORDER/i.test(c.remarks) ? 'court_order' : 'nominated',
    source_id:        intOrNull(c.source_id),
    source_page:      intOrNull(c.source_page),
    updated_at:       now,
  }))
  await upsertBatch('candidates', rows, 'election_type,state_name,constituency_key,party_code,position')

  // Summary
  const { data: summary } = await db.from('candidate_election_summary').select('*')
  console.log('\nLoaded:')
  for (const s of summary ?? []) {
    console.log(`  ${String(s.election_type).padEnd(15)} ${String(s.candidate_count).padStart(6)} candidates  ${String(s.race_count).padStart(4)} races  ${String(s.state_count).padStart(2)} states`)
  }
}

main().catch(err => { console.error(err); process.exit(1) })

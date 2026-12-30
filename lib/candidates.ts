import 'server-only'

import type { CandidateWithRefs } from './types'
import { getCandidateElection, type CandidateElection } from './data/candidate-elections'
import { getStatesAdmin } from './queries'

export interface ResolvedState { id: number; name: string; slug: string; zone: string | null }

/** Map /candidates/[election]/[state] params to the election and the state row. */
export async function resolveElectionState(
  electionSlug: string,
  stateSlug: string,
): Promise<{ e: CandidateElection; st: ResolvedState } | null> {
  const e = getCandidateElection(electionSlug)
  if (!e || e.type === 'presidential') return null
  const states = await getStatesAdmin().catch(() => [] as ResolvedState[])
  const st = states.find(s => s.slug === stateSlug)
  if (!st) return null
  return { e, st }
}

export interface RaceGroup {
  key: string
  label: string
  rows: CandidateWithRefs[]
}

/** Group a state's rows by constituency, keeping INEC's order. */
export function groupByConstituency(rows: CandidateWithRefs[]): RaceGroup[] {
  const groups = new Map<string, RaceGroup>()
  for (const r of rows) {
    const g = groups.get(r.constituency_key) ?? { key: r.constituency_key, label: r.constituency ?? r.constituency_key, rows: [] }
    g.rows.push(r)
    groups.set(r.constituency_key, g)
  }
  return [...groups.values()]
}

export function raceStats(rows: CandidateWithRefs[]) {
  const candidates = rows.filter(r => r.position === 'candidate')
  return {
    candidates: candidates.length,
    parties: new Set(rows.map(r => r.party_code)).size,
    women: candidates.filter(r => r.gender === 'Female').length,
    withheld: candidates.filter(r => !r.full_name).length,
  }
}

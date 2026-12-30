/**
 * The five 2027 general-election races for which INEC publishes
 * candidate lists, keyed the way they are stored in `candidates.election_type`.
 *
 * Dates follow INEC's revised timetable (Electoral Act 2026):
 *   16 Jan 2027 — Presidential, Senate, House of Representatives
 *   06 Feb 2027 — Governorship (28 states), State Houses of Assembly
 */

export type ElectionType =
  | 'presidential'
  | 'senate'
  | 'house_of_reps'
  | 'governorship'
  | 'state_assembly'

export interface CandidateElection {
  type: ElectionType
  slug: string            // URL segment under /candidates/
  title: string
  shortTitle: string
  date: string            // ISO date
  level: 'Federal' | 'State'
  category: 'Executive' | 'Legislative'
  executive: boolean      // tickets with a running mate
  seatLabel: string       // what one race is called
  seatLabelPlural: string
  officeSlug: string      // matching /offices/[slug]
  runningMateLabel?: string
  candidateLabel: string
  description: string
  inecListTitle: string
}

export const CANDIDATE_ELECTIONS: CandidateElection[] = [
  {
    type: 'presidential',
    slug: 'presidential',
    title: 'Presidential Election',
    shortTitle: 'President',
    date: '2027-01-16',
    level: 'Federal',
    category: 'Executive',
    executive: true,
    seatLabel: 'Nationwide',
    seatLabelPlural: 'Nationwide',
    officeSlug: 'president',
    candidateLabel: 'Presidential candidate',
    runningMateLabel: 'Vice-presidential candidate',
    description: 'Every presidential ticket cleared by INEC: candidate and running mate, party by party.',
    inecListTitle: 'Updated list of candidates, 2027 presidential election',
  },
  {
    type: 'senate',
    slug: 'senate',
    title: 'Senate Elections',
    shortTitle: 'Senate',
    date: '2027-01-16',
    level: 'Federal',
    category: 'Legislative',
    executive: false,
    seatLabel: 'Senatorial district',
    seatLabelPlural: 'Senatorial districts',
    officeSlug: 'senator',
    candidateLabel: 'Senatorial candidate',
    description: '109 senatorial districts across the 36 states and the FCT.',
    inecListTitle: 'Updated list of candidates, 2027 senatorial district elections',
  },
  {
    type: 'house_of_reps',
    slug: 'house-of-reps',
    title: 'House of Representatives Elections',
    shortTitle: 'House of Reps',
    date: '2027-01-16',
    level: 'Federal',
    category: 'Legislative',
    executive: false,
    seatLabel: 'Federal constituency',
    seatLabelPlural: 'Federal constituencies',
    officeSlug: 'house-of-reps-member',
    candidateLabel: 'House of Representatives candidate',
    description: '360 federal constituencies across the 36 states and the FCT.',
    inecListTitle: 'Updated list of candidates, January 2027 National Assembly elections',
  },
  {
    type: 'governorship',
    slug: 'governorship',
    title: 'Governorship Elections',
    shortTitle: 'Governor',
    date: '2027-02-06',
    level: 'State',
    category: 'Executive',
    executive: true,
    seatLabel: 'State',
    seatLabelPlural: 'States',
    officeSlug: 'governor',
    candidateLabel: 'Governorship candidate',
    runningMateLabel: 'Deputy governorship candidate',
    description: 'Governorship tickets in the 28 states voting in 2027. Anambra, Bayelsa, Edo, Ekiti, Imo, Kogi, Ondo and Osun vote off-cycle.',
    inecListTitle: 'Updated final list of candidates, 2027 governorship election',
  },
  {
    type: 'state_assembly',
    slug: 'state-assembly',
    title: 'State Houses of Assembly Elections',
    shortTitle: 'State Assembly',
    date: '2027-02-06',
    level: 'State',
    category: 'Legislative',
    executive: false,
    seatLabel: 'State constituency',
    seatLabelPlural: 'State constituencies',
    officeSlug: 'state-assembly-member',
    candidateLabel: 'State Assembly candidate',
    description: 'State constituency races in all 36 state assemblies.',
    inecListTitle: 'Final list of candidates, 2027 State Houses of Assembly elections',
  },
]

export function getCandidateElection(slug: string): CandidateElection | undefined {
  return CANDIDATE_ELECTIONS.find(e => e.slug === slug)
}

export function getCandidateElectionByType(type: string): CandidateElection | undefined {
  return CANDIDATE_ELECTIONS.find(e => e.type === type)
}

/** /offices/[slug] → the 2027 race for that office, if INEC lists one. */
export function getCandidateElectionForOffice(officeSlug: string): CandidateElection | undefined {
  const direct = CANDIDATE_ELECTIONS.find(e => e.officeSlug === officeSlug)
  if (direct) return direct
  const alias: Record<string, string> = {
    'vice-president': 'presidential',
    'senate-president': 'senate',
    'deputy-senate-president': 'senate',
    'speaker-hor': 'house-of-reps',
    'deputy-speaker-hor': 'house-of-reps',
    'deputy-governor': 'governorship',
    'speaker-state-assembly': 'state-assembly',
  }
  return alias[officeSlug] ? getCandidateElection(alias[officeSlug]) : undefined
}

/** URL-safe slug for a constituency, derived from its normalised key. */
/**
 * States where a given election has no race on the 2027 general-election
 * dates, with the explanation to show instead of an empty candidate list.
 * Off-cycle governorship dates follow lib/data/election-timetable.ts.
 */
export interface StateRaceNotice {
  /** Short label for state cards, e.g. "Held 20 June 2026" */
  short: string
  /** Heading for the state page */
  title: string
  /** One or two sentences of explanation */
  body: string
}

const OFF_CYCLE_GOVERNORSHIP: Record<string, StateRaceNotice> = {
  Anambra: {
    short: 'Held 8 November 2025',
    title: 'Anambra does not vote for governor in 2027',
    body: 'Anambra runs an off-cycle governorship election. The last one was held on 8 November 2025 and the next is due in November 2029.',
  },
  Ekiti: {
    short: 'Held 20 June 2026',
    title: 'Ekiti does not vote for governor in 2027',
    body: 'Ekiti runs an off-cycle governorship election. The last one was held on 20 June 2026 and the next is due in 2030.',
  },
  Osun: {
    short: 'Held 15 August 2026',
    title: 'Osun does not vote for governor in 2027',
    body: 'Osun runs an off-cycle governorship election. The last one was held on 15 August 2026 and the next is due in 2030.',
  },
  Bayelsa: {
    short: 'Due November 2027',
    title: 'Bayelsa votes for governor later in 2027',
    body: 'Bayelsa runs an off-cycle governorship election, expected on 11 November 2027. INEC has not yet published the list of candidates for it.',
  },
  Imo: {
    short: 'Due November 2027',
    title: 'Imo votes for governor later in 2027',
    body: 'Imo runs an off-cycle governorship election, expected on 11 November 2027. INEC has not yet published the list of candidates for it.',
  },
  Kogi: {
    short: 'Due November 2027',
    title: 'Kogi votes for governor later in 2027',
    body: 'Kogi runs an off-cycle governorship election, expected on 11 November 2027. INEC has not yet published the list of candidates for it.',
  },
  Edo: {
    short: 'Due September 2028',
    title: 'Edo does not vote for governor in 2027',
    body: 'Edo runs an off-cycle governorship election. The last one was held on 21 September 2024 and the next is due in September 2028.',
  },
  Ondo: {
    short: 'Due September 2028',
    title: 'Ondo does not vote for governor in 2027',
    body: 'Ondo runs an off-cycle governorship election. The last one was held on 16 November 2024 and the next is due in 2028.',
  },
  FCT: {
    short: 'No governor',
    title: 'The FCT has no governor',
    body: 'The Federal Capital Territory is administered by a minister appointed by the President. Its elected offices are the six Area Council chairmen and councillors, last elected on 21 February 2026.',
  },
}

export function stateRaceNotice(type: ElectionType, stateName: string): StateRaceNotice | null {
  if (type === 'governorship') return OFF_CYCLE_GOVERNORSHIP[stateName] ?? null
  if (type === 'state_assembly' && stateName === 'FCT') {
    return {
      short: 'No House of Assembly',
      title: 'The FCT has no House of Assembly',
      body: 'Laws for the Federal Capital Territory are made by the National Assembly. FCT residents elect a senator and two members of the House of Representatives, plus Area Council chairmen and councillors.',
    }
  }
  return null
}

export function constituencySlug(key: string): string {
  return key
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

/** INEC prints names in capitals; show them in title case. */
export function displayName(name: string): string {
  if (!name) return ''
  return name
    .toLowerCase()
    .replace(/(^|[\s\-'./(])([a-z])/g, (_, pre, ch) => pre + ch.toUpperCase())
    .replace(/\b(Ii|Iii|Iv)\b/g, m => m.toUpperCase())
}

/** Constituency labels: keep INEC's text but tidy spacing and case. */
export function displayConstituency(raw: string): string {
  const s = raw.replace(/\s*([/,])\s*/g, '$1 ').replace(/\s*-\s*/g, '-').replace(/\s+/g, ' ').trim()
  const titled = s === s.toUpperCase() ? displayName(s) : s
  return titled.replace(/\b(i{1,3}|iv|v)\b/gi, m => m.toUpperCase())
}

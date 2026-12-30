import Link from 'next/link'
import type { CandidateWithRefs } from '@/lib/types'
import { constituencySlug, displayConstituency, type CandidateElection } from '@/lib/data/candidate-elections'
import CandidateRow from './CandidateRow'
import TicketCard from './TicketCard'

interface Props {
  election: CandidateElection
  constituencyKey: string
  constituencyLabel: string      // as printed by INEC
  rows: CandidateWithRefs[]      // every row of this race, candidates and running mates
  stateSlug?: string             // when set, the heading links to the race page
  headingLevel?: 'h2' | 'h1'
}

/** Pair executive rows into tickets by INEC serial number. */
export function groupTickets(rows: CandidateWithRefs[]) {
  const byNo = new Map<number, { candidate?: CandidateWithRefs; runningMate?: CandidateWithRefs }>()
  for (const r of rows) {
    const t = byNo.get(r.ticket_no) ?? {}
    if (r.position === 'candidate') t.candidate = r
    else t.runningMate = r
    byNo.set(r.ticket_no, t)
  }
  return [...byNo.entries()].sort((a, b) => a[0] - b[0]).map(([, t]) => t)
}

export default function RaceSection({ election, constituencyKey, constituencyLabel, rows, stateSlug, headingLevel = 'h2' }: Props) {
  const id = constituencySlug(constituencyKey)
  const candidates = rows.filter(r => r.position === 'candidate')
  const label = displayConstituency(constituencyLabel)
  const Heading = headingLevel
  const href = stateSlug ? `/candidates/${election.slug}/${stateSlug}/${id}` : undefined

  return (
    <section id={id} className="mb-8 scroll-mt-4">
      <div className="flex items-baseline justify-between gap-3 mb-3">
        <Heading className="text-sm font-semibold text-gray-900">
          {href ? <Link href={href} className="hover:text-green-800 hover:underline">{label}</Link> : label}
          <span className="ml-2 text-xs font-normal text-gray-400">{election.seatLabel.toLowerCase()}</span>
        </Heading>
        <span className="text-xs text-gray-400 whitespace-nowrap">
          {candidates.length} candidate{candidates.length !== 1 ? 's' : ''}
        </span>
      </div>
      {election.executive ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {groupTickets(rows).map((t, i) => (
            (t.candidate || t.runningMate) && (
              <TicketCard
                key={i}
                election={election}
                candidate={(t.candidate ?? t.runningMate) as CandidateWithRefs}
                runningMate={t.candidate ? t.runningMate : undefined}
              />
            )
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {candidates.map(c => <CandidateRow key={c.id} c={c} />)}
        </div>
      )}
    </section>
  )
}

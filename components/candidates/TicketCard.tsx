import type { CandidateWithRefs } from '@/lib/types'
import type { CandidateElection } from '@/lib/data/candidate-elections'
import PartyBadge from './PartyBadge'
import CandidateRow from './CandidateRow'

interface Props {
  election: CandidateElection
  candidate: CandidateWithRefs
  runningMate?: CandidateWithRefs
}

/** An executive ticket: candidate plus running mate under one party header. */
export default function TicketCard({ election, candidate, runningMate }: Props) {
  const party = candidate.parties
  return (
    <div className="border border-gray-100 rounded-xl overflow-hidden">
      <div className="flex items-center justify-between gap-2 px-3 py-2 bg-gray-50 border-b border-gray-100">
        <div className="flex items-center gap-2 min-w-0">
          <PartyBadge code={candidate.party_code} party={party} size="md" />
          <span className="text-xs text-gray-500 truncate">{party?.name ?? ''}</span>
        </div>
        <span className="text-[10px] text-gray-400 whitespace-nowrap">INEC no. {candidate.ticket_no}</span>
      </div>
      <div className="px-3 py-1 divide-y divide-gray-50">
        <div>
          <p className="text-[10px] uppercase tracking-wide text-gray-400 pt-2">{election.candidateLabel}</p>
          <CandidateRow c={candidate} compact />
        </div>
        <div>
          <p className="text-[10px] uppercase tracking-wide text-gray-400 pt-2">{election.runningMateLabel}</p>
          {runningMate
            ? <CandidateRow c={runningMate} compact />
            : <p className="text-sm italic text-gray-400 py-1.5">Not listed</p>}
        </div>
      </div>
    </div>
  )
}

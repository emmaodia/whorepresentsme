import type { CandidateWithRefs } from '@/lib/types'
import { displayName } from '@/lib/data/candidate-elections'
import PartyBadge from './PartyBadge'

/** One legislative candidate (or one half of an executive ticket). */
export default function CandidateRow({ c, compact = false }: { c: CandidateWithRefs; compact?: boolean }) {
  const name = c.full_name ? displayName(c.full_name) : null
  const meta = [
    c.gender,
    c.age ? `${c.age} yrs` : null,
    c.disability ? `PWD: ${c.disability}` : null,
  ].filter(Boolean).join(' · ')

  return (
    <div className={`flex items-start gap-3 ${compact ? 'py-1.5' : 'border border-gray-100 rounded-lg px-3 py-2.5'}`}>
      <div className="w-14 shrink-0 pt-0.5">
        <PartyBadge code={c.party_code} party={c.parties} />
      </div>
      <div className="flex-1 min-w-0">
        {name ? (
          <p className="text-sm font-medium text-gray-900 leading-snug">{name}</p>
        ) : (
          <p className="text-sm italic text-gray-400 leading-snug">Name not published by INEC</p>
        )}
        {(meta || c.qualifications) && (
          <p className="text-xs text-gray-500 mt-0.5 leading-snug">
            {meta}
            {meta && c.qualifications ? ' · ' : ''}
            {c.qualifications && (
              <span className="text-gray-400" title={c.qualifications}>
                {c.qualifications.length > 90 ? c.qualifications.slice(0, 88).trimEnd() + '…' : c.qualifications}
              </span>
            )}
          </p>
        )}
        {c.remarks && (
          <span className="inline-block mt-1 text-[10px] font-medium uppercase tracking-wide bg-amber-50 border border-amber-200 text-amber-700 px-1.5 py-0.5 rounded">
            INEC remark: {c.remarks}
          </span>
        )}
      </div>
    </div>
  )
}

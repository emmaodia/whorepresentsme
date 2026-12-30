import type { CandidateSource } from '@/lib/types'

function fmt(date: string | null) {
  if (!date) return null
  return new Date(date).toLocaleDateString('en-NG', { day: 'numeric', month: 'long', year: 'numeric' })
}

/** "About this data" footer: where the rows came from and how to read them. */
export default function SourceNote({ sources }: { sources: CandidateSource[] }) {
  return (
    <div className="mt-10 bg-gray-50 border border-gray-100 rounded-xl p-4 text-xs text-gray-500 leading-relaxed">
      <p className="font-semibold text-gray-700 mb-1">About this data</p>
      <p>
        Candidates are taken from the final lists published by the Independent National Electoral Commission
        (INEC) on inecnigeria.org. Names, ages, qualifications and remarks are shown exactly as INEC printed them;
        MyReps.ng only tidies capitalisation and spacing. An age is left out where INEC&apos;s figure is blank or
        implausible. &ldquo;Court order&rdquo; marks tickets whose names INEC withheld pending a court decision.
        INEC can still substitute candidates before polling day; check the source document for the latest position.
      </p>
      {sources.length > 0 && (
        <ul className="mt-3 space-y-1">
          {sources.slice(0, 6).map(s => (
            <li key={s.id}>
              <a href={s.url} target="_blank" rel="noreferrer" className="text-green-700 hover:underline">
                {s.title}{s.covers && s.covers !== 'Nigeria' ? ` — ${s.covers}` : ''}
              </a>
              {fmt(s.published_on) && <span className="text-gray-400"> · published {fmt(s.published_on)}</span>}
            </li>
          ))}
          {sources.length > 6 && (
            <li className="text-gray-400">and {sources.length - 6} more INEC documents (one per state).</li>
          )}
        </ul>
      )}
    </div>
  )
}

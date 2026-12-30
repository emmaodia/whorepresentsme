import Link from 'next/link'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { constituencySlug, displayConstituency, stateRaceNotice } from '@/lib/data/candidate-elections'
import { groupByConstituency, raceStats, resolveElectionState } from '@/lib/candidates'
import { getCandidatesForState, getCandidateSources } from '@/lib/queries'
import CandidatesHeader from '@/components/candidates/CandidatesHeader'
import RaceSection from '@/components/candidates/RaceSection'
import SourceNote from '@/components/candidates/SourceNote'
import ShareButtons from '@/components/ShareButtons'
import { Crumbs, EmptyState, OfficeLink, StatCard } from '@/components/candidates/Bits'

export const revalidate = 3600
export const dynamicParams = true

// Rendered on demand (ISR) rather than at build time: 4 elections × 37 states.
export function generateStaticParams() {
  return []
}

interface Props { params: Promise<{ election: string; state: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { election, state } = await params
  const r = await resolveElectionState(election, state)
  if (!r) return { title: 'Candidates | MyReps.ng' }
  const notice = stateRaceNotice(r.e.type, r.st.name)
  if (notice) return { title: `${notice.title} | MyReps.ng`, description: notice.body }
  return {
    title: `2027 ${r.e.shortTitle} candidates in ${r.st.name} | MyReps.ng`,
    description: `Every INEC-cleared candidate for the 2027 ${r.e.title.toLowerCase()} in ${r.st.name}, by ${r.e.seatLabel.toLowerCase()} and party.`,
  }
}

export default async function StateCandidatesPage({ params }: Props) {
  const { election, state } = await params
  const r = await resolveElectionState(election, state)
  if (!r) notFound()
  const { e, st } = r

  const [rows, sources] = await Promise.all([
    getCandidatesForState(e.type, st.name),
    getCandidateSources(e.type),
  ])
  const groups = e.executive
    ? [{ key: st.slug, label: st.name, rows }]
    : groupByConstituency(rows)
  const stats = raceStats(rows)
  const stateSources = sources.filter(s => s.covers === st.name || /states$/.test(s.covers ?? ''))
  const isFCT = st.name === 'FCT'
  const stateLabel = isFCT ? 'the FCT' : `${st.name} State`
  const notice = stateRaceNotice(e.type, st.name)

  return (
    <main className="min-h-screen bg-white">
      <CandidatesHeader />
      <div className="max-w-4xl mx-auto px-4 py-8">
        <Crumbs items={[['2027 candidates', '/candidates'], [e.shortTitle, `/candidates/${e.slug}`], [st.name, null]]} />

        {/* ── Hero ─────────────────────────────────────────────────────── */}
        <div className="flex items-start gap-4 mb-6">
          <div className="w-12 h-12 rounded-xl bg-green-100 flex items-center justify-center text-lg font-bold text-green-800 shrink-0">
            {st.name.slice(0, 2).toUpperCase()}
          </div>
          <div className="min-w-0">
            <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-green-100 text-green-800 uppercase tracking-wide">{e.level} · {e.category}</span>
            <h1 className="text-2xl font-semibold text-gray-900 mt-1">
              {notice ? notice.title : <>2027 {e.shortTitle} candidates in {stateLabel}</>}
            </h1>
            <p className="text-sm text-gray-500 mt-0.5">
              {notice ? notice.short : <>Polling day {new Date(e.date).toLocaleDateString('en-NG', { day: 'numeric', month: 'long', year: 'numeric' })}</>}
            </p>
          </div>
        </div>

        {!notice && (
          <div className="mb-6">
            <ShareButtons url={`/candidates/${e.slug}/${st.slug}`} text={`2027 ${e.shortTitle} candidates in ${stateLabel}`} />
          </div>
        )}

        {notice ? (
          <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-4 mb-8 text-sm text-amber-900">
            <p>{notice.body}</p>
            <Link href="/election-timetable" className="inline-block mt-2 text-xs font-medium text-amber-800 underline underline-offset-2">See the full election timetable</Link>
          </div>
        ) : rows.length === 0 ? (
          <EmptyState />
        ) : (
          <>
            {/* ── Stats ──────────────────────────────────────────────── */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8">
              {e.executive
                ? <StatCard label="Tickets" value={stats.candidates} />
                : <StatCard label={e.seatLabelPlural} value={groups.length} />}
              <StatCard label="Candidates" value={stats.candidates} sub={stats.withheld ? `${stats.withheld} name${stats.withheld > 1 ? 's' : ''} withheld` : undefined} />
              <StatCard label="Parties" value={stats.parties} />
              <StatCard label="Women" value={stats.women} sub={stats.candidates ? `${Math.round((stats.women / stats.candidates) * 100)}% of candidates` : undefined} />
            </div>

            {/* ── Jump list ──────────────────────────────────────────── */}
            {groups.length > 1 && (
              <div className="mb-8">
                <p className="text-xs font-semibold uppercase tracking-widest text-gray-400 mb-2">Jump to a {e.seatLabel.toLowerCase()}</p>
                <div className="flex flex-wrap gap-1.5">
                  {groups.map(g => (
                    <a key={g.key} href={`#${constituencySlug(g.key)}`} className="text-xs border border-gray-200 rounded-full px-2.5 py-1 text-gray-600 hover:border-green-300 hover:bg-green-50 hover:text-green-800 transition-colors">
                      {displayConstituency(g.label)}
                    </a>
                  ))}
                </div>
              </div>
            )}

            {/* ── Races ──────────────────────────────────────────────── */}
            {groups.map(g => (
              <RaceSection
                key={g.key}
                election={e}
                constituencyKey={g.key}
                constituencyLabel={g.label}
                rows={g.rows}
                stateSlug={e.executive ? undefined : st.slug}
              />
            ))}
          </>
        )}

        {/* ── Related ────────────────────────────────────────────────── */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-2">
          <Link href={`/states/${st.slug}`} className="bg-gray-50 border border-gray-100 rounded-xl px-4 py-4 hover:bg-gray-100 transition-colors">
            <p className="text-sm font-semibold text-gray-900 mb-1">Current officials in {st.name}</p>
            <p className="text-xs text-gray-500">Who holds these seats today.</p>
          </Link>
          <Link href="/constituency" className="bg-gray-50 border border-gray-100 rounded-xl px-4 py-4 hover:bg-gray-100 transition-colors">
            <p className="text-sm font-semibold text-gray-900 mb-1">Which constituency am I in?</p>
            <p className="text-xs text-gray-500">Select your LGA to find your {e.seatLabel.toLowerCase()}.</p>
          </Link>
        </div>
        <OfficeLink e={e} />
        <SourceNote sources={stateSources} />
      </div>
    </main>
  )
}

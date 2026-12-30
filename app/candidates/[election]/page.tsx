import Link from 'next/link'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { CANDIDATE_ELECTIONS, getCandidateElection, stateRaceNotice } from '@/lib/data/candidate-elections'
import { getCandidateStateSummaries, getCandidatesForState, getCandidateSources, getStatesAdmin } from '@/lib/queries'
import CandidatesHeader from '@/components/candidates/CandidatesHeader'
import RaceSection from '@/components/candidates/RaceSection'
import SourceNote from '@/components/candidates/SourceNote'
import ShareButtons from '@/components/ShareButtons'
import { Crumbs, EmptyState, OfficeLink } from '@/components/candidates/Bits'

export const revalidate = 3600
export const dynamicParams = false

interface Props { params: Promise<{ election: string }> }

export function generateStaticParams() {
  return CANDIDATE_ELECTIONS.map(e => ({ election: e.slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { election } = await params
  const e = getCandidateElection(election)
  if (!e) return { title: 'Candidates | MyReps.ng' }
  return {
    title: `2027 ${e.title} — Candidates | MyReps.ng`,
    description: `All INEC-cleared candidates for the 2027 ${e.title.toLowerCase()}, by state and ${e.seatLabel.toLowerCase()}.`,
  }
}

const ZONE_ORDER = ['North West', 'North East', 'North Central', 'South West', 'South East', 'South South']

export default async function ElectionCandidatesPage({ params }: Props) {
  const { election } = await params
  const e = getCandidateElection(election)
  if (!e) notFound()

  const sources = await getCandidateSources(e.type)
  const dateStr = new Date(e.date).toLocaleDateString('en-NG', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })

  // ── Presidential: one nationwide race, show the tickets here ───────────────
  if (e.type === 'presidential') {
    const rows = await getCandidatesForState('presidential', '')
    const tickets = rows.filter(r => r.position === 'candidate').length
    return (
      <main className="min-h-screen bg-white">
        <CandidatesHeader />
        <div className="max-w-4xl mx-auto px-4 py-8">
          <Crumbs items={[['2027 candidates', '/candidates'], [e.shortTitle, null]]} />
          <div className="mb-6">
            <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-green-100 text-green-800 uppercase tracking-wide">{e.level} · {e.category}</span>
            <h1 className="text-2xl font-semibold text-gray-900 mt-2 mb-1">2027 {e.title}: candidates</h1>
            <p className="text-sm text-gray-500">{dateStr} · {tickets} tickets cleared by INEC</p>
          </div>
          <div className="mb-6"><ShareButtons url={`/candidates/${e.slug}`} text={`Every presidential ticket on Nigeria's 2027 ballot`} /></div>
          {rows.length === 0 ? (
            <EmptyState />
          ) : (
            <RaceSection election={e} constituencyKey="nigeria" constituencyLabel="Nigeria" rows={rows} headingLevel="h2" />
          )}
          <OfficeLink e={e} />
          <SourceNote sources={sources} />
        </div>
      </main>
    )
  }

  // ── Everything else: choose a state ─────────────────────────────────────────
  const [states, summaries] = await Promise.all([
    getStatesAdmin().catch(() => []),
    getCandidateStateSummaries(e.type),
  ])
  const byName = new Map(summaries.map(s => [s.state_name, s]))
  const totalCandidates = summaries.reduce((n, s) => n + Number(s.candidate_count), 0)
  const totalRaces = summaries.reduce((n, s) => n + Number(s.race_count), 0)

  // State-level elections: the FCT has no governor or House of Assembly.
  const visible = states.filter(s => s.name !== 'FCT' || e.level === 'Federal')
  const byZone = ZONE_ORDER.map(zone => ({ zone, states: visible.filter(s => s.zone === zone).sort((a, b) => a.name.localeCompare(b.name)) })).filter(g => g.states.length)
  const unzoned = visible.filter(s => !s.zone || !ZONE_ORDER.includes(s.zone))

  return (
    <main className="min-h-screen bg-white">
      <CandidatesHeader />
      <div className="max-w-4xl mx-auto px-4 py-8">
        <Crumbs items={[['2027 candidates', '/candidates'], [e.shortTitle, null]]} />
        <div className="mb-6">
          <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-green-100 text-green-800 uppercase tracking-wide">{e.level} · {e.category}</span>
          <h1 className="text-2xl font-semibold text-gray-900 mt-2 mb-1">2027 {e.title}: candidates by state</h1>
          <p className="text-sm text-gray-500">
            {dateStr}
            {summaries.length > 0 && (
              <> · {totalCandidates.toLocaleString()} candidates in {totalRaces.toLocaleString()} {e.seatLabelPlural.toLowerCase()} across {summaries.length} states</>
            )}
          </p>
        </div>

        {summaries.length === 0 && <EmptyState />}

        {[...byZone, ...(unzoned.length ? [{ zone: 'Federal Capital Territory', states: unzoned }] : [])].map(g => (
          <section key={g.zone} className="mb-8">
            <h2 className="text-xs font-semibold uppercase tracking-widest text-gray-400 mb-3 flex items-center gap-2">
              {g.zone} <span className="flex-1 border-t border-gray-100" />
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {g.states.map(s => {
                const sum = byName.get(s.name)
                const notice = stateRaceNotice(e.type, s.name)
                if (notice) {
                  // Off-cycle state: link to the explanation rather than an empty list.
                  return (
                    <Link key={s.slug} href={`/candidates/${e.slug}/${s.slug}`} className="border border-dashed border-gray-200 rounded-lg px-3 py-2.5 hover:bg-gray-50 transition-colors">
                      <p className="text-sm font-medium text-gray-400">{s.name}</p>
                      <p className="text-[11px] text-gray-400">Not in 2027 · {notice.short}</p>
                    </Link>
                  )
                }
                if (!sum) {
                  return (
                    <div key={s.slug} className="border border-dashed border-gray-200 rounded-lg px-3 py-2.5">
                      <p className="text-sm font-medium text-gray-400">{s.name}</p>
                      <p className="text-[11px] text-gray-400">List not yet published by INEC</p>
                    </div>
                  )
                }
                return (
                  <Link key={s.slug} href={`/candidates/${e.slug}/${s.slug}`} className="border border-gray-100 rounded-lg px-3 py-2.5 hover:border-green-200 hover:bg-green-50 transition-colors">
                    <p className="text-sm font-medium text-gray-900">{s.name}</p>
                    <p className="text-[11px] text-gray-400">
                      {Number(sum.candidate_count)} candidates
                      {e.executive ? '' : ` · ${sum.race_count} ${Number(sum.race_count) === 1 ? e.seatLabel.toLowerCase() : e.seatLabelPlural.toLowerCase()}`}
                    </p>
                  </Link>
                )
              })}
            </div>
          </section>
        ))}

        <OfficeLink e={e} />
        <SourceNote sources={sources} />
      </div>
    </main>
  )
}

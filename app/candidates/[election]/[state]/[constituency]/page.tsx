import Link from 'next/link'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { constituencySlug, displayConstituency } from '@/lib/data/candidate-elections'
import { groupByConstituency, raceStats, resolveElectionState } from '@/lib/candidates'
import { getCandidatesForState, getCandidateSources } from '@/lib/queries'
import CandidatesHeader from '@/components/candidates/CandidatesHeader'
import RaceSection from '@/components/candidates/RaceSection'
import SourceNote from '@/components/candidates/SourceNote'
import ShareButtons from '@/components/ShareButtons'
import { Crumbs, OfficeLink, StatCard } from '@/components/candidates/Bits'

export const revalidate = 3600
export const dynamicParams = true

export function generateStaticParams() {
  return []
}

interface Props { params: Promise<{ election: string; state: string; constituency: string }> }

async function load(params: Props['params']) {
  const { election, state, constituency } = await params
  const r = await resolveElectionState(election, state)
  if (!r || r.e.executive) return null
  const rows = await getCandidatesForState(r.e.type, r.st.name)
  const groups = groupByConstituency(rows)
  const race = groups.find(g => constituencySlug(g.key) === constituency)
  if (!race) return null
  return { ...r, groups, race }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const d = await load(params)
  if (!d) return { title: 'Candidates | MyReps.ng' }
  const label = displayConstituency(d.race.label)
  return {
    title: `${label} — 2027 ${d.e.shortTitle} candidates | MyReps.ng`,
    description: `The ${raceStats(d.race.rows).candidates} candidates INEC has cleared for ${label} ${d.e.seatLabel.toLowerCase()}, ${d.st.name}, in the 2027 ${d.e.title.toLowerCase()}.`,
  }
}

export default async function RacePage({ params }: Props) {
  const d = await load(params)
  if (!d) notFound()
  const { e, st, groups, race } = d
  const stats = raceStats(race.rows)
  const label = displayConstituency(race.label)
  const sources = (await getCandidateSources(e.type)).filter(s => s.covers === st.name || /states$/.test(s.covers ?? ''))
  const others = groups.filter(g => g.key !== race.key)

  return (
    <main className="min-h-screen bg-white">
      <CandidatesHeader />
      <div className="max-w-4xl mx-auto px-4 py-8">
        <Crumbs items={[['2027 candidates', '/candidates'], [e.shortTitle, `/candidates/${e.slug}`], [st.name, `/candidates/${e.slug}/${st.slug}`], [label, null]]} />

        <div className="mb-6">
          <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-green-100 text-green-800 uppercase tracking-wide">{e.seatLabel} · {st.name}</span>
          <h1 className="text-2xl font-semibold text-gray-900 mt-1">{label}</h1>
          <p className="text-sm text-gray-500 mt-0.5">
            2027 {e.title.toLowerCase()} · polling day {new Date(e.date).toLocaleDateString('en-NG', { day: 'numeric', month: 'long', year: 'numeric' })}
          </p>
        </div>

        <div className="mb-6">
          <ShareButtons url={`/candidates/${e.slug}/${st.slug}/${constituencySlug(race.key)}`} text={`2027 ${e.shortTitle} candidates for ${label}, ${st.name}`} />
        </div>

        <div className="grid grid-cols-3 gap-3 mb-8">
          <StatCard label="Candidates" value={stats.candidates} sub={stats.withheld ? `${stats.withheld} withheld` : undefined} />
          <StatCard label="Parties" value={stats.parties} />
          <StatCard label="Women" value={stats.women} />
        </div>

        <RaceSection election={e} constituencyKey={race.key} constituencyLabel={race.label} rows={race.rows} />

        {others.length > 0 && (
          <div className="mt-2 mb-6">
            <p className="text-xs font-semibold uppercase tracking-widest text-gray-400 mb-2">Other {e.seatLabelPlural.toLowerCase()} in {st.name}</p>
            <div className="flex flex-wrap gap-1.5">
              {others.map(g => (
                <Link key={g.key} href={`/candidates/${e.slug}/${st.slug}/${constituencySlug(g.key)}`} className="text-xs border border-gray-200 rounded-full px-2.5 py-1 text-gray-600 hover:border-green-300 hover:bg-green-50 hover:text-green-800 transition-colors">
                  {displayConstituency(g.label)}
                </Link>
              ))}
            </div>
          </div>
        )}

        <OfficeLink e={e} />
        <SourceNote sources={sources} />
      </div>
    </main>
  )
}

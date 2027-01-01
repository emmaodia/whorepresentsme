import Link from 'next/link'
import type { Metadata } from 'next'
import { CANDIDATE_ELECTIONS } from '@/lib/data/candidate-elections'
import { getCandidateElectionSummaries, getCandidateSources } from '@/lib/queries'
import CandidatesHeader from '@/components/candidates/CandidatesHeader'
import SourceNote from '@/components/candidates/SourceNote'
import ElectionCountdown from '@/components/ElectionCountdown'

export const revalidate = 3600

export const metadata: Metadata = {
  title: '2027 Election Candidates — MyReps.ng',
  description: 'Every candidate INEC has cleared for the 2027 general elections: President, Senate, House of Representatives, Governors and State Assemblies, by office, state and constituency.',
}

function fmtDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-NG', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
}

export default async function CandidatesIndexPage() {
  const [summaries, sources] = await Promise.all([
    getCandidateElectionSummaries(),
    getCandidateSources(),
  ])
  const byType = new Map(summaries.map(s => [s.election_type, s]))
  const total = summaries.reduce((n, s) => n + Number(s.candidate_count), 0)
  const loaded = summaries.length > 0

  return (
    <main className="min-h-screen bg-white">
      <CandidatesHeader />

      <div className="max-w-4xl mx-auto px-4 py-8">
        <nav className="flex items-center gap-2 text-xs text-gray-400 mb-6">
          <Link href="/" className="hover:text-gray-600">Home</Link>
          <span>/</span>
          <span className="text-gray-600">2027 candidates</span>
        </nav>

        {/* ── Hero ─────────────────────────────────────────────────────── */}
        <div className="mb-8">
          <h1 className="text-2xl font-semibold text-gray-900 mb-2">Who is on the ballot in 2027?</h1>
          <p className="text-sm text-gray-500 leading-relaxed max-w-2xl">
            Pick an office to see every candidate the Independent National Electoral Commission (INEC) has cleared
            for it, then narrow down to your state and constituency. Candidates are listed by party exactly as INEC
            published them.
          </p>
        </div>

        {/* ── Find my candidates ───────────────────────────────────────── */}
        <Link href="/candidates/find" className="block bg-green-800 hover:bg-green-700 transition-colors rounded-2xl px-5 py-5 mb-6 text-white">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-base font-semibold">Find my candidates</p>
              <p className="text-sm text-green-100 mt-0.5">Enter your address, pick your area or use your voter card code to see everyone running to represent you, and filter by party.</p>
            </div>
            <span className="shrink-0 text-sm font-medium bg-white text-green-800 rounded-lg px-3 py-2">Start →</span>
          </div>
        </Link>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-8">
          <div className="bg-green-50 border border-green-100 rounded-xl p-4 flex items-center gap-4">
            <ElectionCountdown date="2027-01-16" size="md" />
            <div>
              <p className="text-sm font-semibold text-green-900">Presidential &amp; National Assembly</p>
              <p className="text-xs text-green-700">{fmtDate('2027-01-16')}</p>
            </div>
          </div>
          <div className="bg-green-50 border border-green-100 rounded-xl p-4 flex items-center gap-4">
            <ElectionCountdown date="2027-02-06" size="md" />
            <div>
              <p className="text-sm font-semibold text-green-900">Governorship &amp; State Assembly</p>
              <p className="text-xs text-green-700">{fmtDate('2027-02-06')}</p>
            </div>
          </div>
        </div>

        {/* ── Elections ────────────────────────────────────────────────── */}
        {!loaded && (
          <div className="mb-6 bg-amber-50 border border-amber-100 rounded-xl px-4 py-3 text-xs text-amber-800">
            Candidate data is being loaded. The lists below will fill in shortly.
          </div>
        )}

        {(['Federal', 'State'] as const).map(level => (
          <section key={level} className="mb-8">
            <h2 className="text-xs font-semibold uppercase tracking-widest text-gray-400 mb-3 flex items-center gap-2">
              {level} offices <span className="flex-1 border-t border-gray-100" />
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {CANDIDATE_ELECTIONS.filter(e => e.level === level).map(e => {
                const s = byType.get(e.type)
                return (
                  <Link
                    key={e.slug}
                    href={`/candidates/${e.slug}`}
                    className="group border border-gray-100 rounded-xl p-4 hover:border-green-200 hover:bg-green-50 transition-colors"
                  >
                    <div className="flex items-start justify-between gap-2 mb-1">
                      <h3 className="text-sm font-semibold text-gray-900 group-hover:text-green-800">{e.title}</h3>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-gray-100 text-gray-500 whitespace-nowrap">{e.category}</span>
                    </div>
                    <p className="text-xs text-gray-500 leading-relaxed mb-3">{e.description}</p>
                    <div className="flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-gray-400">
                      <span>{new Date(e.date).toLocaleDateString('en-NG', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                      {s && (
                        <>
                          <span>·</span>
                          <span><strong className="text-gray-600">{Number(s.candidate_count).toLocaleString()}</strong> candidates</span>
                          {e.type !== 'presidential' && (
                            <>
                              <span>·</span>
                              <span>{Number(s.race_count).toLocaleString()} {e.seatLabelPlural.toLowerCase()}</span>
                            </>
                          )}
                          <span>·</span>
                          <span>{s.party_count} parties</span>
                        </>
                      )}
                    </div>
                  </Link>
                )
              })}
            </div>
          </section>
        ))}

        {loaded && (
          <p className="text-xs text-gray-400">
            {total.toLocaleString()} candidates across all five elections. Local government and FCT Area Council
            polls are not included: INEC has not published candidate lists for them.
          </p>
        )}

        {/* ── Related ──────────────────────────────────────────────────── */}
        <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-3">
          <Link href="/election-timetable" className="bg-gray-50 border border-gray-100 rounded-xl px-4 py-4 hover:bg-gray-100 transition-colors">
            <p className="text-sm font-semibold text-gray-900 mb-1">Election timetable</p>
            <p className="text-xs text-gray-500">Polling dates and what comes next.</p>
          </Link>
          <Link href="/constituency" className="bg-gray-50 border border-gray-100 rounded-xl px-4 py-4 hover:bg-gray-100 transition-colors">
            <p className="text-sm font-semibold text-gray-900 mb-1">Find my constituency</p>
            <p className="text-xs text-gray-500">Which senatorial district and constituencies cover your LGA.</p>
          </Link>
          <Link href="/offices" className="bg-gray-50 border border-gray-100 rounded-xl px-4 py-4 hover:bg-gray-100 transition-colors">
            <p className="text-sm font-semibold text-gray-900 mb-1">What each office does</p>
            <p className="text-xs text-gray-500">Powers, qualifications and term lengths.</p>
          </Link>
        </div>

        <SourceNote sources={sources.filter(s => s.election_type === 'presidential' || (s.covers ?? '').includes('states'))} />
      </div>
    </main>
  )
}

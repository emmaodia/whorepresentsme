import Link from 'next/link'
import type { Metadata } from 'next'
import { Suspense } from 'react'
import { WARD_STATES, resolveArea } from '@/lib/wards'
import { buildBallot } from '@/lib/ballot'
import { displayConstituency, constituencySlug } from '@/lib/data/candidate-elections'
import { getCandidateSources } from '@/lib/queries'
import CandidatesHeader from '@/components/candidates/CandidatesHeader'
import FindMyCandidatesClient from '@/components/candidates/FindMyCandidatesClient'
import BallotResults from '@/components/candidates/BallotResults'
import SourceNote from '@/components/candidates/SourceNote'
import ShareButtons from '@/components/ShareButtons'
import { Crumbs } from '@/components/candidates/Bits'

export const metadata: Metadata = {
  title: 'Find my candidates — 2027 elections | MyReps.ng',
  description: 'Enter your address, choose your area or use your voter card code to see every candidate running to represent you in 2027: President, Senate, House of Representatives, Governor and State Assembly. Filter by party.',
}

interface Props {
  searchParams: Promise<{ state?: string; lga?: string; ward?: string; party?: string }>
}

export default async function FindMyCandidatesPage({ searchParams }: Props) {
  const q = await searchParams
  const area = await resolveArea(q)
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY
  const ready = !!area && area.needs === null

  const [sections, sources] = ready
    ? await Promise.all([buildBallot(area), getCandidateSources()])
    : [null, []]

  const stateSources = area
    ? sources.filter(s => !s.covers || s.covers === 'Nigeria' || s.covers === area.state.name || /states$/.test(s.covers))
    : []

  const shareQs = new URLSearchParams()
  if (q.state) shareQs.set('state', q.state)
  if (q.lga) shareQs.set('lga', q.lga)
  if (q.ward) shareQs.set('ward', q.ward)

  return (
    <main className="min-h-screen bg-white">
      <CandidatesHeader />
      <div className="max-w-4xl mx-auto px-4 py-8">
        <Crumbs items={[['2027 candidates', '/candidates'], ['Find my candidates', null]]} />

        {/* ── Hero ─────────────────────────────────────────────────────── */}
        <div className="mb-6">
          <h1 className="text-2xl font-semibold text-gray-900 mb-2">Who is running to represent me?</h1>
          <p className="text-sm text-gray-500 leading-relaxed max-w-2xl">
            Tell us where you live and we will show every INEC-cleared candidate on your 2027 ballot: President,
            your Senator, your House of Representatives member, your Governor and your State Assembly member.
          </p>
        </div>

        {/* ── Finder (always shown; compact once the ballot is ready) ──── */}
        <FindMyCandidatesClient
          states={WARD_STATES}
          googleMapsApiKey={apiKey}
          initial={{ state: q.state, lga: q.lga, ward: q.ward }}
          needs={area?.needs ?? null}
          compact={ready}
        />

        {q.state && !area && (
          <p className="mt-4 text-sm text-red-700">We do not recognise that state. Choose it from the list above.</p>
        )}

        {/* ── Where you are ────────────────────────────────────────────── */}
        {area && area.lga && (
          <div className="mt-6 mb-6 bg-green-50 border border-green-100 rounded-2xl px-4 py-4">
            <p className="text-xs font-semibold uppercase tracking-widest text-green-700 mb-1">Your area</p>
            <p className="text-base font-semibold text-green-900">
              {area.lga.name} LGA, {area.state.name === 'FCT' ? 'the FCT' : `${area.state.name} State`}
              {area.ward ? <span className="font-normal text-green-800"> · {area.ward.name} ward</span> : null}
            </p>
            <dl className="mt-2 grid grid-cols-1 sm:grid-cols-3 gap-x-4 gap-y-1 text-sm">
              <div>
                <dt className="text-xs text-green-700">Senatorial district</dt>
                <dd className="text-green-900">
                  {area.senate ? (
                    <Link href={`/candidates/senate/${area.state.slug}/${constituencySlug(area.senate)}`} className="hover:underline">{displayConstituency(area.senate)}</Link>
                  ) : '—'}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-green-700">Federal constituency</dt>
                <dd className="text-green-900">
                  {area.reps ? (
                    <Link href={`/candidates/house-of-reps/${area.state.slug}/${constituencySlug(area.reps)}`} className="hover:underline">{displayConstituency(area.reps)}</Link>
                  ) : <span className="text-amber-700">choose your ward above</span>}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-green-700">State {area.assembly.length === 1 ? 'constituency' : 'constituencies'}</dt>
                <dd className="text-green-900">
                  {area.state.slug === 'fct'
                    ? 'None (the FCT has no House of Assembly)'
                    : area.assembly.length
                      ? area.assembly.map(displayConstituency).join(', ')
                      : 'Not yet mapped'}
                </dd>
              </div>
            </dl>
            {ready && (
              <div className="mt-3">
                <ShareButtons url={`/candidates/find?${shareQs.toString()}`} text={`Who is running to represent ${area.lga.name}, ${area.state.name} in 2027`} />
              </div>
            )}
          </div>
        )}

        {/* ── Ballot ───────────────────────────────────────────────────── */}
        {ready && sections && (
          <Suspense fallback={null}>
            <BallotResults sections={sections} stateSlug={area.state.slug} initialParty={q.party} />
          </Suspense>
        )}

        {!q.state && (
          <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
            <div className="bg-gray-50 border border-gray-100 rounded-xl px-4 py-4">
              <p className="font-semibold text-gray-900 mb-1">Five races, two days</p>
              <p className="text-xs text-gray-500">President, Senate and House of Representatives on 16 January 2027; Governor and State Assembly on 6 February 2027.</p>
            </div>
            <div className="bg-gray-50 border border-gray-100 rounded-xl px-4 py-4">
              <p className="font-semibold text-gray-900 mb-1">Straight from INEC</p>
              <p className="text-xs text-gray-500">Every name comes from INEC&apos;s published final lists, matched to the 774 LGAs and 8,809 wards of INEC&apos;s register.</p>
            </div>
            <div className="bg-gray-50 border border-gray-100 rounded-xl px-4 py-4">
              <p className="font-semibold text-gray-900 mb-1">Nothing stored</p>
              <p className="text-xs text-gray-500">Your address is only used to find your LGA. The page link carries just the area, so you can share it.</p>
            </div>
          </div>
        )}

        <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Link href="/candidates" className="bg-gray-50 border border-gray-100 rounded-xl px-4 py-4 hover:bg-gray-100 transition-colors">
            <p className="text-sm font-semibold text-gray-900 mb-1">Browse by office instead</p>
            <p className="text-xs text-gray-500">Every candidate for every seat, by election, state and constituency.</p>
          </Link>
          <Link href="/find" className="bg-gray-50 border border-gray-100 rounded-xl px-4 py-4 hover:bg-gray-100 transition-colors">
            <p className="text-sm font-semibold text-gray-900 mb-1">Who represents me today?</p>
            <p className="text-xs text-gray-500">Your current officials and how to reach them.</p>
          </Link>
        </div>

        {ready && <SourceNote sources={stateSources} />}
      </div>
    </main>
  )
}

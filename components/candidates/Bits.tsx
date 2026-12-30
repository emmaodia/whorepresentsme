import Link from 'next/link'

export function Crumbs({ items }: { items: [string, string | null][] }) {
  return (
    <nav className="flex items-center gap-2 text-xs text-gray-400 mb-6 flex-wrap">
      <Link href="/" className="hover:text-gray-600">Home</Link>
      {items.map(([label, href]) => (
        <span key={label} className="flex items-center gap-2">
          <span>/</span>
          {href ? <Link href={href} className="hover:text-gray-600">{label}</Link> : <span className="text-gray-600">{label}</span>}
        </span>
      ))}
    </nav>
  )
}

export function EmptyState() {
  return (
    <div className="text-center py-12 text-sm text-gray-400 border border-dashed border-gray-200 rounded-xl mb-8">
      <p>Candidate data for this election has not been loaded yet.</p>
      <p className="text-xs mt-1">Check back shortly, or read the source list on INEC&apos;s website.</p>
    </div>
  )
}

export function OfficeLink({ e }: { e: { officeSlug: string; shortTitle: string } }) {
  return (
    <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3">
      <Link href={`/offices/${e.officeSlug}`} className="bg-gray-50 border border-gray-100 rounded-xl px-4 py-4 hover:bg-gray-100 transition-colors">
        <p className="text-sm font-semibold text-gray-900 mb-1">What does a {e.shortTitle} do?</p>
        <p className="text-xs text-gray-500">Powers, qualifications and term length for this office.</p>
      </Link>
      <Link href="/find" className="bg-green-50 border border-green-100 rounded-xl px-4 py-4 hover:bg-green-100 transition-colors">
        <p className="text-sm font-semibold text-green-800 mb-1">Who holds this office now?</p>
        <p className="text-xs text-green-600">Find your current representatives.</p>
      </Link>
    </div>
  )
}

export function StatCard({ label, value, sub }: { label: string; value: number | string; sub?: string }) {
  return (
    <div className="bg-gray-50 rounded-xl p-3">
      <p className="text-xs text-gray-400 mb-1">{label}</p>
      <p className="text-xl font-semibold text-gray-900">{value}</p>
      {sub && <p className="text-xs text-gray-400 mt-0.5">{sub}</p>}
    </div>
  )}

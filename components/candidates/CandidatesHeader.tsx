import Link from 'next/link'

/** Shared site header for the /candidates pages (same look as the other sections). */
export default function CandidatesHeader({ width = 'max-w-4xl' }: { width?: string }) {
  return (
    <header className="border-b border-gray-200 px-4 py-3">
      <div className={`${width} mx-auto flex items-center justify-between`}>
        <Link href="/" className="flex items-center gap-2">
          <div className="flex h-4 overflow-hidden rounded-sm border border-gray-200">
            <div className="w-2 bg-green-800" />
            <div className="w-2 bg-white" />
            <div className="w-2 bg-green-800" />
          </div>
          <span className="text-base font-semibold text-green-800 tracking-tight">
            MyReps<span className="text-gray-400">.ng</span>
          </span>
        </Link>
        <div className="flex gap-2 text-xs">
          <Link href="/candidates/find" className="text-green-700 border border-green-200 rounded px-2.5 sm:px-3 py-1.5 hover:bg-green-50 transition-colors">
            Find my candidates
          </Link>
          <Link href="/candidates" className="hidden sm:inline-block text-gray-500 hover:text-gray-700 py-1.5">
            By office
          </Link>
          <Link href="/election-timetable" className="hidden sm:inline-block text-gray-500 hover:text-gray-700 py-1.5">
            Timetable
          </Link>
          <Link href="/find" className="text-gray-500 hover:text-gray-700 py-1.5">
            Find my reps
          </Link>
        </div>
      </div>
    </header>
  )
}

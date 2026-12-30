import type { Party } from '@/lib/types'

interface Props {
  code: string
  party?: Party | null
  size?: 'sm' | 'md'
}

/** Party abbreviation chip tinted with the party colour (grey when unknown). */
export default function PartyBadge({ code, party, size = 'sm' }: Props) {
  const color = party?.color_hex ?? '#6b7280'
  const cls = size === 'md'
    ? 'text-xs font-semibold px-2 py-1 rounded-md'
    : 'text-[10px] font-semibold px-1.5 py-0.5 rounded-full'
  return (
    <span
      className={`${cls} inline-block whitespace-nowrap`}
      style={{ background: `${color}22`, color }}
      title={party?.name ?? code}
    >
      {code}
    </span>
  )
}

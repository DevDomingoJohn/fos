import { ORDER_STATUS } from '../../lib/constants.js'

const tones = {
  pending: 'border-saffron/50 bg-saffron/15 text-[#7c5510]',
  preparing: 'border-ink/20 bg-ink/[0.07] text-ink',
  out_for_delivery: 'border-chili/30 bg-chili/[0.09] text-chili',
  delivered: 'border-moss/25 bg-moss-light text-moss',
  cancelled: 'border-line-strong bg-line/30 text-muted',
  rejected: 'border-line-strong bg-line/30 text-muted',
}

const dots = {
  pending: 'bg-[#b8862a]',
  preparing: 'bg-ink',
  out_for_delivery: 'bg-chili',
  delivered: 'bg-moss',
  cancelled: 'bg-muted',
  rejected: 'bg-muted',
}

export default function StatusBadge({ status, className = '' }) {
  const meta = ORDER_STATUS[status] ?? { label: status }
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[10px] font-medium uppercase tracking-[0.1em] ${
        tones[status] ?? tones.cancelled
      } ${className}`}
    >
      <span className={`size-1.5 rounded-full ${dots[status] ?? dots.cancelled}`} />
      {meta.label}
    </span>
  )
}

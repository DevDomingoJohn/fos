import { Link } from 'react-router-dom'

export default function Logo({ className = '', tone = 'ink', to = '/' }) {
  const text = tone === 'light' ? 'text-paper' : 'text-ink'
  return (
    <Link
      to={to}
      className={`group inline-flex items-baseline gap-0.5 ${text} ${className}`}
      aria-label="fos. home"
    >
      <span className="font-display text-[26px] font-semibold leading-none tracking-[-0.045em]">
        fos
      </span>
      <span className="mb-1 size-1.5 rounded-full bg-chili transition-transform duration-200 group-hover:scale-125" />
    </Link>
  )
}

import { Link } from 'react-router-dom'

const variants = {
  primary:
    'bg-ink text-paper hover:bg-ink-2 disabled:hover:bg-ink shadow-[0_1px_0_rgba(0,0,0,0.08)]',
  accent: 'bg-chili text-white hover:bg-chili-dark disabled:hover:bg-chili',
  secondary:
    'border border-line-strong bg-transparent text-ink hover:border-ink hover:bg-ink/[0.04]',
  ghost: 'text-ink hover:bg-ink/[0.06]',
  danger:
    'border border-chili/30 bg-chili/[0.08] text-chili hover:bg-chili/[0.14] disabled:hover:bg-chili/[0.08]',
  light: 'bg-paper text-ink hover:bg-white',
  'outline-light': 'border border-paper/25 bg-transparent text-paper hover:bg-paper/10',
}

const sizes = {
  sm: 'h-9 px-3.5 text-[13px] gap-1.5 rounded-lg',
  md: 'h-11 px-5 text-sm gap-2 rounded-[10px]',
  lg: 'h-12 px-6 text-[15px] gap-2 rounded-[10px]',
}

function Spinner() {
  return (
    <span
      aria-hidden="true"
      className="inline-block size-4 animate-spin rounded-full border-2 border-current border-r-transparent opacity-70"
    />
  )
}

export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  loading = false,
  disabled = false,
  to,
  href,
  full = false,
  type = 'button',
  ...rest
}) {
  const classes = [
    'inline-flex select-none items-center justify-center font-medium tracking-[-0.01em] transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-50',
    variants[variant],
    sizes[size],
    full ? 'w-full' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ')

  const content = (
    <>
      {loading && <Spinner />}
      {children}
    </>
  )

  if (to) {
    return (
      <Link to={to} className={classes} {...rest}>
        {content}
      </Link>
    )
  }

  if (href) {
    return (
      <a href={href} className={classes} {...rest}>
        {content}
      </a>
    )
  }

  return (
    <button type={type} className={classes} disabled={disabled || loading} {...rest}>
      {content}
    </button>
  )
}

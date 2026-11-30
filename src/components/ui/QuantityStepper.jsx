import Icon from './Icon.jsx'

export default function QuantityStepper({
  value,
  onChange,
  min = 1,
  max = 20,
  size = 'md',
  disabled = false,
}) {
  const dimensions = size === 'sm' ? 'size-8' : 'size-10'
  const text = size === 'sm' ? 'w-8 text-sm' : 'w-11 text-base'

  function step(delta) {
    const next = Math.min(Math.max(value + delta, min), max)
    if (next !== value) onChange(next)
  }

  return (
    <div
      className={`inline-flex items-center rounded-lg border border-line-strong bg-paper-2 ${
        disabled ? 'opacity-50' : ''
      }`}
    >
      <button
        type="button"
        onClick={() => step(-1)}
        disabled={disabled || value <= min}
        className={`grid place-items-center rounded-l-lg text-ink transition-colors hover:bg-ink/[0.05] disabled:cursor-not-allowed disabled:text-line-strong disabled:hover:bg-transparent ${dimensions}`}
        aria-label="Decrease quantity"
      >
        <Icon name="minus" size={14} strokeWidth={2} />
      </button>
      <span
        className={`text-center font-mono font-medium tabular-nums text-ink ${text}`}
        aria-live="polite"
      >
        {value}
      </span>
      <button
        type="button"
        onClick={() => step(1)}
        disabled={disabled || value >= max}
        className={`grid place-items-center rounded-r-lg text-ink transition-colors hover:bg-ink/[0.05] disabled:cursor-not-allowed disabled:text-line-strong disabled:hover:bg-transparent ${dimensions}`}
        aria-label="Increase quantity"
      >
        <Icon name="plus" size={14} strokeWidth={2} />
      </button>
    </div>
  )
}

import Icon from './Icon.jsx'

export function Stars({ value = 0, size = 14, className = '' }) {
  return (
    <span className={`inline-flex items-center gap-0.5 text-saffron ${className}`} aria-label={`${value} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((star) => (
        <Icon
          key={star}
          name="star"
          size={size}
          strokeWidth={1.4}
          fill={star <= Math.round(value) ? 'currentColor' : 'none'}
          className={star <= Math.round(value) ? '' : 'text-line-strong'}
        />
      ))}
    </span>
  )
}

export function StarInput({ value, onChange, error }) {
  return (
    <div>
      <div className="flex items-center gap-1" role="radiogroup" aria-label="Star rating">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            role="radio"
            aria-checked={value === star}
            aria-label={`${star} star${star === 1 ? '' : 's'}`}
            onClick={() => onChange(star)}
            className={`rounded-md p-1 transition-transform hover:scale-110 ${
              star <= value ? 'text-saffron' : 'text-line-strong'
            }`}
          >
            <Icon
              name="star"
              size={26}
              strokeWidth={1.4}
              fill={star <= value ? 'currentColor' : 'none'}
            />
          </button>
        ))}
      </div>
      {error && <p className="mt-1 text-xs text-chili">{error}</p>}
    </div>
  )
}

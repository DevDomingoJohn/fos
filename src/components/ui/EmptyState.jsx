import Icon from './Icon.jsx'

export default function EmptyState({
  icon = 'bowl',
  title,
  description,
  children,
  className = '',
}) {
  return (
    <div
      className={`flex flex-col items-center justify-center rounded-2xl border border-dashed border-line-strong bg-paper-2/60 px-6 py-16 text-center ${className}`}
    >
      <span className="grid size-12 place-items-center rounded-full border border-line bg-paper text-muted">
        <Icon name={icon} size={22} />
      </span>
      <h2 className="mt-4 font-display text-2xl font-medium tracking-[-0.02em] text-ink">{title}</h2>
      {description && (
        <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted">{description}</p>
      )}
      {children && <div className="mt-6 flex flex-wrap justify-center gap-3">{children}</div>}
    </div>
  )
}

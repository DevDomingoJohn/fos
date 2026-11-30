import Logo from '../ui/Logo.jsx'

export default function AuthShell({ eyebrow, title, description, image, quote, bullets, children, footer }) {
  return (
    <div className="mx-auto grid w-full max-w-6xl gap-8 px-5 py-10 sm:px-8 lg:grid-cols-[1fr_0.95fr] lg:gap-14 lg:py-16">
      <aside className="relative hidden min-h-[560px] overflow-hidden rounded-2xl bg-ink lg:block">
        <img
          src={image}
          alt=""
          className="absolute inset-0 h-full w-full object-cover opacity-40"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/50 to-ink/15" />
        <div className="relative flex h-full flex-col justify-between p-8 text-paper">
          <Logo tone="light" />
          <div>
            <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-paper/65">
              From the kitchen
            </p>
            <blockquote className="mt-3 max-w-sm font-display text-[28px] leading-[1.15] tracking-[-0.02em]">
              “{quote}”
            </blockquote>
            <ul className="mt-6 space-y-2.5">
              {bullets.map((bullet) => (
                <li
                  key={bullet}
                  className="flex items-center gap-2.5 font-mono text-[10px] uppercase tracking-[0.12em] text-paper/55"
                >
                  <span className="size-1 rounded-full bg-saffron" />
                  {bullet}
                </li>
              ))}
            </ul>
          </div>
          <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-paper/60">
            Tanza, Cavite · Open daily 10:00–22:00
          </p>
        </div>
      </aside>

      <div className="flex items-center">
        <div className="w-full max-w-md">
          <p className="eyebrow">{eyebrow}</p>
          <h1 className="mt-2 font-display text-[clamp(2.2rem,5vw,3rem)] font-medium leading-[1.02] tracking-[-0.035em]">
            {title}
          </h1>
          <p className="mt-2.5 text-sm leading-relaxed text-muted">{description}</p>
          <div className="mt-7">{children}</div>
          {footer && <div className="mt-6 text-sm text-muted">{footer}</div>}
        </div>
      </div>
    </div>
  )
}

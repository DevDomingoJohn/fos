import Icon from './Icon.jsx'
import { useToastStore } from '../../store/toastStore.js'

const tones = {
  success: {
    icon: 'check',
    wrap: 'border-moss/30 bg-moss-light',
    badge: 'bg-moss text-paper',
    title: 'text-moss',
  },
  error: {
    icon: 'alert',
    wrap: 'border-chili/30 bg-[#fdf1ed]',
    badge: 'bg-chili text-white',
    title: 'text-chili',
  },
  default: {
    icon: 'info',
    wrap: 'border-line-strong bg-paper-2',
    badge: 'bg-ink text-paper',
    title: 'text-ink',
  },
}

export default function Toaster() {
  const toasts = useToastStore((state) => state.toasts)
  const dismiss = useToastStore((state) => state.dismiss)

  return (
    <div
      className="pointer-events-none fixed inset-x-4 bottom-4 z-[80] flex flex-col items-end gap-2 sm:left-auto sm:right-6 sm:bottom-6 sm:w-96"
      role="status"
      aria-live="polite"
    >
      {toasts.map((toast) => {
        const tone = tones[toast.tone] ?? tones.default
        return (
          <div
            key={toast.id}
            className={`animate-toast pointer-events-auto flex w-full items-start gap-3 rounded-xl border p-3.5 shadow-lift ${tone.wrap}`}
          >
            <span className={`mt-0.5 grid size-6 shrink-0 place-items-center rounded-full ${tone.badge}`}>
              <Icon name={tone.icon} size={13} strokeWidth={2.2} />
            </span>
            <div className="min-w-0 flex-1">
              <p className={`text-[13px] font-semibold ${tone.title}`}>{toast.title}</p>
              {toast.description && (
                <p className="mt-0.5 text-xs leading-relaxed text-ink/70">{toast.description}</p>
              )}
            </div>
            <button
              type="button"
              onClick={() => dismiss(toast.id)}
              className="text-muted transition-colors hover:text-ink"
              aria-label="Dismiss notification"
            >
              <Icon name="close" size={14} />
            </button>
          </div>
        )
      })}
    </div>
  )
}

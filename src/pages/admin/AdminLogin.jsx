import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import Button from '../../components/ui/Button.jsx'
import { Field, Input } from '../../components/ui/Field.jsx'
import Icon from '../../components/ui/Icon.jsx'
import Logo from '../../components/ui/Logo.jsx'
import useDocumentTitle from '../../hooks/useDocumentTitle.js'
import { getErrorMessage, getFieldErrors } from '../../lib/errors.js'
import { HERO_IMAGE } from '../../lib/media.js'
import { hasErrors, validateLogin } from '../../lib/validation.js'
import { useAuthStore } from '../../store/authStore.js'
import { toast } from '../../store/toastStore.js'

const consoleIndex = [
  ['01', 'Manage menu'],
  ['02', 'Manage orders'],
  ['03', 'Food categories'],
  ['04', 'Customers'],
  ['05', 'Reports'],
]

export default function AdminLogin() {
  useDocumentTitle('Admin sign in')
  const user = useAuthStore((state) => state.user)
  const loginAdmin = useAuthStore((state) => state.loginAdmin)
  const logout = useAuthStore((state) => state.logout)
  const navigate = useNavigate()
  const location = useLocation()

  const from = location.state?.from?.pathname
  const [form, setForm] = useState({ email: '', password: '' })
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)

  if (user?.role === 'admin') {
    return <Navigate to="/admin" replace />
  }

  function update(field, value) {
    setForm((current) => ({ ...current, [field]: value }))
    setErrors((current) => ({ ...current, [field]: undefined }))
    setServerError('')
  }

  function handleBlur(field) {
    const next = validateLogin(form)
    setErrors((current) => ({ ...current, [field]: next[field] }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    const nextErrors = validateLogin(form)
    setErrors(nextErrors)
    setServerError('')
    if (hasErrors(nextErrors)) return

    setLoading(true)
    try {
      const signedIn = await loginAdmin({
        email: form.email.trim(),
        password: form.password,
      })
      toast.success('Console unlocked', `Welcome back, ${signedIn.name.split(' ')[0]}.`)
      navigate(from?.startsWith('/admin') ? from : '/admin', { replace: true })
    } catch (error) {
      setServerError(getErrorMessage(error, 'Could not sign in to the console.'))
      const fieldErrors = getFieldErrors(error)
      if (Object.keys(fieldErrors).length) setErrors(fieldErrors)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="grid min-h-dvh bg-paper lg:grid-cols-[1.05fr_1fr]">
      <aside className="relative hidden overflow-hidden bg-ink text-paper lg:block">
        <img
          src={HERO_IMAGE}
          alt=""
          className="absolute inset-0 h-full w-full object-cover opacity-[0.16]"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-ink via-ink/80 to-ink/40" />
        <div className="relative flex h-full flex-col justify-between p-10 xl:p-14">
          <div>
            <Logo tone="light" to="/" />
            <p className="mt-3 font-mono text-[10px] uppercase tracking-[0.22em] text-paper/60">
              Kitchen console · staff only
            </p>
          </div>

          <div className="max-w-md">
            <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-chili">
              Open the pass
            </p>
            <h1 className="mt-3 font-display text-[clamp(2.4rem,4vw,3.6rem)] leading-[1.02] tracking-[-0.04em]">
              Run the menu, the queue, and the numbers.
            </h1>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-paper/55">
              One console for dishes, food categories, incoming tickets, customer history, and
              end-of-day reports.
            </p>

            <ol className="mt-8 border-t border-paper/15">
              {consoleIndex.map(([code, label]) => (
                <li
                  key={code}
                  className="flex items-center gap-4 border-b border-paper/10 py-2.5 text-xs"
                >
                  <span className="font-mono text-[10px] text-chili">{code}</span>
                  <span className="text-paper/70">{label}</span>
                </li>
              ))}
            </ol>
          </div>

          <p className="max-w-sm font-mono text-[9px] uppercase leading-relaxed tracking-[0.16em] text-paper/55">
            Demo console · admin@fos.ph · admin123
          </p>
        </div>
      </aside>

      <div className="flex min-h-dvh flex-col">
        <header className="flex items-center justify-between px-5 py-5 sm:px-8 lg:justify-end">
          <span className="lg:hidden">
            <Logo to="/" />
          </span>
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-[11px] text-muted transition-colors hover:text-ink"
          >
            <Icon name="arrow-left" size={13} />
            Back to storefront
          </Link>
        </header>

        <main className="flex flex-1 items-center justify-center px-5 pb-12 sm:px-8">
          <div className="w-full max-w-sm">
            <p className="eyebrow">Admin login</p>
            <h2 className="mt-2 font-display text-[clamp(2rem,4vw,2.6rem)] leading-none tracking-[-0.035em]">
              Sign in to the pass
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-muted">
              Use an admin account. Customer credentials are not accepted here.
            </p>

            {user && user.role !== 'admin' && (
              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-saffron/50 bg-saffron/10 px-3.5 py-3 text-xs text-[#7c5510]">
                <span>
                  Signed in as <span className="font-medium">{user.name}</span> (customer).
                </span>
                <button
                  type="button"
                  onClick={() => {
                    logout()
                    toast.info('Customer session closed')
                  }}
                  className="font-medium underline underline-offset-4"
                >
                  Sign out
                </button>
              </div>
            )}

            {serverError && (
              <div
                role="alert"
                className="mt-5 flex items-start gap-2.5 rounded-lg border border-chili/30 bg-chili/[0.06] px-3.5 py-3 text-xs text-chili"
              >
                <Icon name="alert" size={14} className="mt-0.5 shrink-0" />
                {serverError}
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
              <Field label="Admin email" htmlFor="admin-email" error={errors.email} required>
                <Input
                  id="admin-email"
                  type="email"
                  autoComplete="username"
                  value={form.email}
                  onChange={(event) => update('email', event.target.value)}
                  onBlur={() => handleBlur('email')}
                  error={errors.email}
                  placeholder="admin@fos.ph"
                />
              </Field>

              <Field label="Password" htmlFor="admin-password" error={errors.password} required>
                <div className="relative">
                  <Input
                    id="admin-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={form.password}
                    onChange={(event) => update('password', event.target.value)}
                    onBlur={() => handleBlur('password')}
                    error={errors.password}
                    placeholder="Your admin password"
                    className="pr-11"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((value) => !value)}
                    className="absolute right-1 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-md text-muted transition-colors hover:text-ink"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    <Icon name={showPassword ? 'eye-off' : 'eye'} size={16} />
                  </button>
                </div>
              </Field>

              <Button type="submit" size="lg" full loading={loading}>
                <Icon name="lock" size={15} />
                Unlock console
              </Button>
            </form>

            <button
              type="button"
              onClick={() => {
                setForm({ email: 'admin@fos.ph', password: 'admin123' })
                setErrors({})
                setServerError('')
              }}
              className="mt-4 w-full rounded-lg border border-dashed border-line-strong px-3 py-2.5 text-left transition-colors hover:border-ink hover:bg-paper-2"
            >
              <span className="block font-mono text-[9px] uppercase tracking-[0.14em] text-muted">
                Demo admin · tap to fill
              </span>
              <span className="mt-0.5 block font-mono text-[11px] text-ink">
                admin@fos.ph · admin123
              </span>
            </button>

            <div className="mt-6 flex items-center justify-between border-t border-line pt-4 text-[11px] text-muted">
              <Link to="/login" className="underline underline-offset-4 hover:text-ink">
                Customer sign in
              </Link>
              <Link to="/" className="underline underline-offset-4 hover:text-ink">
                Browse the menu
              </Link>
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}

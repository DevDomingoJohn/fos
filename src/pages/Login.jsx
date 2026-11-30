import { useEffect, useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import AuthShell from '../components/auth/AuthShell.jsx'
import Button from '../components/ui/Button.jsx'
import { Field, Input } from '../components/ui/Field.jsx'
import Icon from '../components/ui/Icon.jsx'
import useDocumentTitle from '../hooks/useDocumentTitle.js'
import { getErrorMessage, getFieldErrors } from '../lib/errors.js'
import { HERO_IMAGE } from '../lib/media.js'
import { hasErrors, validateLogin } from '../lib/validation.js'
import { useAuthStore } from '../store/authStore.js'
import { toast } from '../store/toastStore.js'

const demoAccounts = [
  { label: 'Customer demo', email: 'maria@fos.ph', password: 'customer123' },
  { label: 'Admin demo', email: 'admin@fos.ph', password: 'admin123' },
]

export default function Login() {
  useDocumentTitle('Sign in')
  const user = useAuthStore((state) => state.user)
  const login = useAuthStore((state) => state.login)
  const navigate = useNavigate()
  const location = useLocation()

  const from = location.state?.from?.pathname
  const registered = location.state?.registered
  const checkoutRedirect = location.state?.reason === 'checkout'

  const [form, setForm] = useState({ email: '', password: '' })
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)

  useEffect(() => {
    if (registered && location.state?.email) {
      setForm((current) => ({ ...current, email: location.state.email }))
    }
  }, [registered, location.state])

  if (user) {
    return <Navigate to={user.role === 'admin' ? '/admin' : '/menu'} replace />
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
      const signedIn = await login({ email: form.email.trim(), password: form.password })
      toast.success(`Welcome back, ${signedIn.name.split(' ')[0]}`)
      if (from) navigate(from, { replace: true })
      else if (signedIn.role === 'admin') navigate('/admin', { replace: true })
      else navigate('/menu', { replace: true })
    } catch (error) {
      setServerError(getErrorMessage(error, 'Could not sign in.'))
      const fieldErrors = getFieldErrors(error)
      if (Object.keys(fieldErrors).length) setErrors(fieldErrors)
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthShell
      eyebrow="Welcome back"
      title="Sign in to your table"
      description="Your saved address, bag, and order history are waiting where you left them."
      image={HERO_IMAGE}
      quote="The adobo is better the next day. The lumpia never makes it that far."
      bullets={['Saved delivery details', 'Live order tracking', 'Order history & reviews']}
      footer={
        <>
          New here?{' '}
          <Link to="/register" className="font-medium text-ink underline underline-offset-4">
            Create an account
          </Link>
          <span className="mt-2 block text-xs">
            Kitchen staff?{' '}
            <Link
              to="/admin/login"
              className="font-medium text-ink underline underline-offset-4"
            >
              Open the admin console
            </Link>
          </span>
        </>
      }
    >
      {registered && (
        <div className="mb-5 flex items-start gap-2.5 rounded-lg border border-moss/30 bg-moss-light px-3.5 py-3 text-xs text-moss">
          <Icon name="check" size={14} strokeWidth={2.2} className="mt-0.5 shrink-0" />
          Account created. Sign in with your new password to start ordering.
        </div>
      )}

      {checkoutRedirect && (
        <div className="mb-5 flex items-start gap-2.5 rounded-lg border border-saffron/50 bg-saffron/10 px-3.5 py-3 text-xs text-[#7c5510]">
          <Icon name="bag" size={14} className="mt-0.5 shrink-0" />
          Sign in to finish your order. Your bag is saved on this device.
        </div>
      )}

      {serverError && (
        <div
          role="alert"
          className="mb-5 flex items-start gap-2.5 rounded-lg border border-chili/30 bg-chili/[0.06] px-3.5 py-3 text-xs text-chili"
        >
          <Icon name="alert" size={14} className="mt-0.5 shrink-0" />
          {serverError}
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <Field label="Email address" htmlFor="email" error={errors.email} required>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            value={form.email}
            onChange={(event) => update('email', event.target.value)}
            onBlur={() => handleBlur('email')}
            error={errors.email}
            placeholder="you@example.com"
          />
        </Field>

        <Field label="Password" htmlFor="password" error={errors.password} required>
          <div className="relative">
            <Input
              id="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              value={form.password}
              onChange={(event) => update('password', event.target.value)}
              onBlur={() => handleBlur('password')}
              error={errors.password}
              placeholder="Your password"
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
          Sign in
        </Button>
      </form>

      <div className="mt-6 rounded-xl border border-line bg-paper-2 p-4">
        <div className="flex items-center justify-between">
          <p className="eyebrow">Demo accounts</p>
          <span className="font-mono text-[9px] uppercase tracking-[0.12em] text-muted">
            tap to fill
          </span>
        </div>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          {demoAccounts.map((account) => (
            <button
              key={account.email}
              type="button"
              onClick={() => {
                setForm({ email: account.email, password: account.password })
                setErrors({})
                setServerError('')
              }}
              className="rounded-lg border border-line bg-paper px-3 py-2 text-left transition-colors hover:border-ink"
            >
              <span className="block text-[11px] font-medium text-ink">{account.label}</span>
              <span className="mt-0.5 block font-mono text-[9px] text-muted">
                {account.email} · {account.password}
              </span>
            </button>
          ))}
        </div>
      </div>
    </AuthShell>
  )
}

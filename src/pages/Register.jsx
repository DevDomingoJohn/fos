import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import AuthShell from '../components/auth/AuthShell.jsx'
import Button from '../components/ui/Button.jsx'
import { Field, Input, Textarea } from '../components/ui/Field.jsx'
import Icon from '../components/ui/Icon.jsx'
import useDocumentTitle from '../hooks/useDocumentTitle.js'
import { getErrorMessage, getFieldErrors } from '../lib/errors.js'
import { STORY_IMAGE } from '../lib/media.js'
import { hasErrors, validateRegister } from '../lib/validation.js'
import { useAuthStore } from '../store/authStore.js'
import { toast } from '../store/toastStore.js'

const initialForm = {
  name: '',
  email: '',
  phone: '',
  address: '',
  password: '',
  confirm: '',
}

export default function Register() {
  useDocumentTitle('Create an account')
  const user = useAuthStore((state) => state.user)
  const register = useAuthStore((state) => state.register)
  const navigate = useNavigate()

  const [form, setForm] = useState(initialForm)
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)

  if (user) {
    return <Navigate to={user.role === 'admin' ? '/admin' : '/menu'} replace />
  }

  function update(field, value) {
    setForm((current) => ({ ...current, [field]: value }))
    setErrors((current) => ({ ...current, [field]: undefined }))
    setServerError('')
  }

  function handleBlur(field) {
    const next = validateRegister(form)
    setErrors((current) => ({ ...current, [field]: next[field] }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    const nextErrors = validateRegister(form)
    setErrors(nextErrors)
    setServerError('')
    if (hasErrors(nextErrors)) return

    setLoading(true)
    try {
      await register({
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        address: form.address.trim(),
        password: form.password,
      })
      toast.success('Account created', 'Sign in to start your first order.')
      navigate('/login', {
        replace: true,
        state: { registered: true, email: form.email.trim() },
      })
    } catch (error) {
      setServerError(getErrorMessage(error, 'Could not create your account.'))
      const fieldErrors = getFieldErrors(error)
      if (Object.keys(fieldErrors).length) setErrors(fieldErrors)
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthShell
      eyebrow="First time here?"
      title="Set your table"
      description="One account keeps your delivery address, bag, and order history in one place."
      image={STORY_IMAGE}
      quote="We cook a short menu because that is what we can do well."
      bullets={['No app to install', 'Save your delivery address', 'Track and review every order']}
      footer={
        <>
          Already have an account?{' '}
          <Link to="/login" className="font-medium text-ink underline underline-offset-4">
            Sign in
          </Link>
        </>
      }
    >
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
        <Field label="Full name" htmlFor="name" error={errors.name} required>
          <Input
            id="name"
            autoComplete="name"
            value={form.name}
            onChange={(event) => update('name', event.target.value)}
            onBlur={() => handleBlur('name')}
            error={errors.name}
            placeholder="Maria Santos"
          />
        </Field>

        <div className="grid gap-4 sm:grid-cols-2">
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

          <Field label="Mobile number" htmlFor="phone" error={errors.phone} required>
            <Input
              id="phone"
              type="tel"
              autoComplete="tel"
              value={form.phone}
              onChange={(event) => update('phone', event.target.value)}
              onBlur={() => handleBlur('phone')}
              error={errors.phone}
              placeholder="0917 123 4567"
            />
          </Field>
        </div>

        <Field
          label="Delivery address"
          htmlFor="address"
          error={errors.address}
          hint="House, street, barangay"
          required
        >
          <Textarea
            id="address"
            autoComplete="street-address"
            rows={2}
            value={form.address}
            onChange={(event) => update('address', event.target.value)}
            onBlur={() => handleBlur('address')}
            error={errors.address}
            placeholder="Blk 4 Lot 12, Brgy. Biwas, Tanza, Cavite"
          />
        </Field>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field
            label="Password"
            htmlFor="password"
            error={errors.password}
            hint="8+ characters"
            required
          >
            <div className="relative">
              <Input
                id="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                value={form.password}
                onChange={(event) => update('password', event.target.value)}
                onBlur={() => handleBlur('password')}
                error={errors.password}
                placeholder="At least 8 characters"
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

          <Field label="Confirm password" htmlFor="confirm" error={errors.confirm} required>
            <Input
              id="confirm"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              value={form.confirm}
              onChange={(event) => update('confirm', event.target.value)}
              onBlur={() => handleBlur('confirm')}
              error={errors.confirm}
              placeholder="Repeat your password"
            />
          </Field>
        </div>

        <Button type="submit" size="lg" full loading={loading}>
          Create account
        </Button>

        <p className="text-[11px] leading-relaxed text-muted">
          By creating an account you agree to this demo’s mock data policy. No real payments are
          processed.
        </p>
      </form>
    </AuthShell>
  )
}

import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Button from '../components/ui/Button.jsx'
import { Field, Input, Textarea } from '../components/ui/Field.jsx'
import Icon from '../components/ui/Icon.jsx'
import PageHeader from '../components/ui/PageHeader.jsx'
import useDocumentTitle from '../hooks/useDocumentTitle.js'
import { getErrorMessage, getFieldErrors } from '../lib/errors.js'
import { formatDate, initials } from '../lib/format.js'
import { hasErrors, validateProfile } from '../lib/validation.js'
import { useAuthStore } from '../store/authStore.js'
import { toast } from '../store/toastStore.js'

export default function Account() {
  useDocumentTitle('Account')
  const navigate = useNavigate()
  const user = useAuthStore((state) => state.user)
  const updateProfile = useAuthStore((state) => state.updateProfile)
  const logout = useAuthStore((state) => state.logout)

  const [form, setForm] = useState({
    name: user?.name ?? '',
    phone: user?.phone ?? '',
    address: user?.address ?? '',
    password: '',
    confirm: '',
  })
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [saving, setSaving] = useState(false)
  const [showPassword, setShowPassword] = useState(false)

  function update(field, value) {
    setForm((current) => ({ ...current, [field]: value }))
    setErrors((current) => ({ ...current, [field]: undefined }))
    setServerError('')
  }

  function handleBlur(field) {
    const next = validateProfile(form)
    setErrors((current) => ({ ...current, [field]: next[field] }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    const nextErrors = validateProfile(form)
    setErrors(nextErrors)
    setServerError('')
    if (hasErrors(nextErrors)) return

    setSaving(true)
    try {
      await updateProfile({
        name: form.name.trim(),
        phone: form.phone.trim(),
        address: form.address.trim(),
        ...(form.password ? { password: form.password } : {}),
      })
      setForm((current) => ({ ...current, password: '', confirm: '' }))
      toast.success('Profile updated', 'Your delivery details are saved for next time.')
    } catch (error) {
      setServerError(getErrorMessage(error, 'Could not save your profile.'))
      const fieldErrors = getFieldErrors(error)
      if (Object.keys(fieldErrors).length) setErrors(fieldErrors)
    } finally {
      setSaving(false)
    }
  }

  function handleLogout() {
    logout()
    toast.info('Signed out', 'Your bag is saved on this device.')
    navigate('/')
  }

  return (
    <div className="mx-auto w-full max-w-5xl px-5 pb-8 pt-10 sm:px-8 lg:pt-14">
      <PageHeader
        eyebrow="Account"
        title="Your details, kept tidy"
        description="Update the name, number, and address the kitchen uses for deliveries. Email is fixed to your login."
      />

      <div className="mt-8 grid gap-6 lg:grid-cols-[0.8fr_1.2fr] lg:items-start">
        <aside className="lg:sticky lg:top-24">
          <div className="rounded-xl border border-line bg-paper-2 p-6">
            <div className="flex items-center gap-4">
              <span className="grid size-14 shrink-0 place-items-center rounded-full bg-ink font-mono text-lg text-paper">
                {initials(user?.name)}
              </span>
              <div className="min-w-0">
                <p className="truncate font-display text-xl font-medium tracking-[-0.02em]">
                  {user?.name}
                </p>
                <p className="truncate text-xs text-muted">{user?.email}</p>
              </div>
            </div>

            <dl className="mt-6 space-y-3 border-t border-line pt-4 text-xs">
              <div className="flex items-center justify-between gap-3">
                <dt className="text-muted">Account type</dt>
                <dd className="rounded-full border border-line bg-paper px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.1em] text-ink">
                  {user?.role}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-muted">Member since</dt>
                <dd className="text-ink">{formatDate(user?.createdAt)}</dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-muted">Mobile</dt>
                <dd className="font-mono text-ink">{user?.phone}</dd>
              </div>
            </dl>

            <div className="mt-5 rounded-lg bg-paper p-3.5">
              <p className="flex items-start gap-2 text-[11px] leading-relaxed text-muted">
                <Icon name="pin" size={14} className="mt-0.5 shrink-0 text-ink" />
                {user?.address}
              </p>
            </div>

            <Button variant="secondary" size="sm" full className="mt-4" onClick={handleLogout}>
              <Icon name="logout" size={14} />
              Sign out
            </Button>
          </div>
        </aside>

        <form onSubmit={handleSubmit} noValidate className="space-y-5">
          {serverError && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-lg border border-chili/30 bg-chili/[0.06] px-4 py-3 text-xs text-chili"
            >
              <Icon name="alert" size={14} className="mt-0.5 shrink-0" />
              {serverError}
            </div>
          )}

          <section className="rounded-xl border border-line bg-paper-2 p-5 sm:p-6">
            <h2 className="font-display text-xl font-medium tracking-[-0.02em]">
              Delivery details
            </h2>
            <p className="mt-1 text-xs text-muted">Used to prefill checkout next time.</p>

            <div className="mt-5 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Full name" htmlFor="name" error={errors.name} required>
                  <Input
                    id="name"
                    autoComplete="name"
                    value={form.name}
                    onChange={(event) => update('name', event.target.value)}
                    onBlur={() => handleBlur('name')}
                    error={errors.name}
                  />
                </Field>

                <Field label="Email address" htmlFor="email" hint="Locked">
                  <Input id="email" value={user?.email ?? ''} disabled readOnly />
                </Field>
              </div>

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

              <Field
                label="Delivery address"
                htmlFor="address"
                error={errors.address}
                required
              >
                <Textarea
                  id="address"
                  rows={3}
                  autoComplete="street-address"
                  value={form.address}
                  onChange={(event) => update('address', event.target.value)}
                  onBlur={() => handleBlur('address')}
                  error={errors.address}
                />
              </Field>
            </div>
          </section>

          <section className="rounded-xl border border-line bg-paper-2 p-5 sm:p-6">
            <h2 className="font-display text-xl font-medium tracking-[-0.02em]">
              Change password
            </h2>
            <p className="mt-1 text-xs text-muted">
              Leave these blank to keep your current password.
            </p>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <Field
                label="New password"
                htmlFor="new-password"
                error={errors.password}
                hint="8+ characters"
              >
                <div className="relative">
                  <Input
                    id="new-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={form.password}
                    onChange={(event) => update('password', event.target.value)}
                    onBlur={() => handleBlur('password')}
                    error={errors.password}
                    placeholder="New password"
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

              <Field
                label="Confirm new password"
                htmlFor="confirm-password"
                error={errors.confirm}
              >
                <Input
                  id="confirm-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={form.confirm}
                  onChange={(event) => update('confirm', event.target.value)}
                  onBlur={() => handleBlur('confirm')}
                  error={errors.confirm}
                  placeholder="Repeat new password"
                />
              </Field>
            </div>
          </section>

          <div className="flex items-center justify-end gap-2">
            <Button type="submit" size="lg" loading={saving}>
              Save changes
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}

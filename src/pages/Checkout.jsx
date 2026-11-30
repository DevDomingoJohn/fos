import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import api from '../api/client.js'
import Button from '../components/ui/Button.jsx'
import EmptyState from '../components/ui/EmptyState.jsx'
import { Field, Input, Textarea } from '../components/ui/Field.jsx'
import Icon from '../components/ui/Icon.jsx'
import useDocumentTitle from '../hooks/useDocumentTitle.js'
import { cartSummary } from '../lib/cart.js'
import { PAYMENT_METHODS } from '../lib/constants.js'
import { getErrorMessage, getFieldErrors } from '../lib/errors.js'
import { formatCurrency } from '../lib/format.js'
import { hasErrors, validateCheckout } from '../lib/validation.js'
import { useAuthStore } from '../store/authStore.js'
import { useCartStore } from '../store/cartStore.js'
import { toast } from '../store/toastStore.js'

const paymentIcons = { cod: 'cash', gcash: 'phone', card: 'card' }

const steps = [
  { label: 'Bag', state: 'done' },
  { label: 'Details', state: 'current' },
  { label: 'Confirmation', state: 'upcoming' },
]

export default function Checkout() {
  useDocumentTitle('Checkout')
  const navigate = useNavigate()
  const user = useAuthStore((state) => state.user)
  const items = useCartStore((state) => state.items)
  const clearCart = useCartStore((state) => state.clearCart)
  const summary = cartSummary(items)

  const [form, setForm] = useState({
    address: user?.address ?? '',
    contact: user?.phone ?? '',
    paymentMethod: 'cod',
    notes: '',
  })
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [placing, setPlacing] = useState(false)

  function update(field, value) {
    setForm((current) => ({ ...current, [field]: value }))
    setErrors((current) => ({ ...current, [field]: undefined }))
    setServerError('')
  }

  function handleBlur(field) {
    const next = validateCheckout(form)
    setErrors((current) => ({ ...current, [field]: next[field] }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    const nextErrors = validateCheckout(form)
    setErrors(nextErrors)
    setServerError('')
    if (hasErrors(nextErrors)) return

    setPlacing(true)
    try {
      const { data } = await api.post('/orders', {
        items: items.map((line) => ({ menuItemId: line.id, qty: line.qty })),
        delivery: {
          address: form.address.trim(),
          contact: form.contact.trim(),
          paymentMethod: form.paymentMethod,
          notes: form.notes.trim(),
        },
      })
      clearCart()
      toast.success('Order sent to the kitchen', `Order ${data.order.orderNumber} is pending.`)
      navigate(`/orders/${data.order.id}/confirmation`, { replace: true })
    } catch (error) {
      setServerError(getErrorMessage(error, 'Could not place your order.'))
      const fieldErrors = getFieldErrors(error)
      if (Object.keys(fieldErrors).length) setErrors(fieldErrors)
    } finally {
      setPlacing(false)
    }
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto w-full max-w-4xl px-5 py-14 sm:px-8">
        <EmptyState
          icon="bag"
          title="Nothing to check out"
          description="Your bag is empty. Add a few dishes before sending an order to the kitchen."
        >
          <Button to="/menu">Browse the menu</Button>
        </EmptyState>
      </div>
    )
  }

  return (
    <div className="mx-auto w-full max-w-6xl px-5 pb-8 pt-8 sm:px-8 lg:pt-12">
      <Link
        to="/cart"
        className="group inline-flex items-center gap-2 text-xs text-muted transition-colors hover:text-ink"
      >
        <Icon
          name="arrow-left"
          size={14}
          className="transition-transform group-hover:-translate-x-0.5"
        />
        Back to bag
      </Link>

      <div className="mt-5 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Checkout</p>
          <h1 className="mt-2 font-display text-[clamp(2.1rem,5vw,3.2rem)] font-medium leading-[1.02] tracking-[-0.035em]">
            Where should we send it?
          </h1>
          <p className="mt-2 text-sm text-muted">
            Signed in as <span className="font-medium text-ink">{user?.name}</span>. You can edit
            the delivery details for this order.
          </p>
        </div>

        <ol className="flex items-center gap-2 font-mono text-[9px] uppercase tracking-[0.12em]">
          {steps.map((step, index) => (
            <li key={step.label} className="flex items-center gap-2">
              <span
                className={`flex items-center gap-1.5 rounded-full border px-2.5 py-1 ${
                  step.state === 'done'
                    ? 'border-moss/30 bg-moss-light text-moss'
                    : step.state === 'current'
                      ? 'border-ink bg-ink text-paper'
                      : 'border-line text-muted'
                }`}
              >
                {step.state === 'done' && <Icon name="check" size={10} strokeWidth={2.4} />}
                {step.label}
              </span>
              {index < steps.length - 1 && <span className="h-px w-4 bg-line-strong" />}
            </li>
          ))}
        </ol>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1.35fr_0.85fr] lg:items-start">
        <form onSubmit={handleSubmit} noValidate className="space-y-6">
          {serverError && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-lg border border-chili/30 bg-chili/[0.06] px-4 py-3 text-xs text-chili"
            >
              <Icon name="alert" size={15} className="mt-0.5 shrink-0" />
              {serverError}
            </div>
          )}

          <section className="rounded-xl border border-line bg-paper-2 p-5 sm:p-6">
            <div className="flex items-center gap-2.5">
              <span className="grid size-7 place-items-center rounded-full bg-ink font-mono text-[10px] text-paper">
                1
              </span>
              <h2 className="font-display text-xl font-medium tracking-[-0.02em]">
                Delivery details
              </h2>
            </div>

            <div className="mt-5 space-y-4">
              <Field
                label="Complete address"
                htmlFor="address"
                error={errors.address}
                hint="House, street, barangay"
                required
              >
                <Textarea
                  id="address"
                  rows={3}
                  value={form.address}
                  onChange={(event) => update('address', event.target.value)}
                  onBlur={() => handleBlur('address')}
                  error={errors.address}
                  placeholder="Blk 4 Lot 12, Brgy. Biwas, Tanza, Cavite"
                />
              </Field>

              <div className="grid gap-4 sm:grid-cols-2">
                <Field
                  label="Contact number"
                  htmlFor="contact"
                  error={errors.contact}
                  required
                >
                  <Input
                    id="contact"
                    type="tel"
                    value={form.contact}
                    onChange={(event) => update('contact', event.target.value)}
                    onBlur={() => handleBlur('contact')}
                    error={errors.contact}
                    placeholder="0917 123 4567"
                  />
                </Field>

                <Field
                  label="Notes for the rider"
                  htmlFor="notes"
                  error={errors.notes}
                  hint="Optional"
                >
                  <Input
                    id="notes"
                    value={form.notes}
                    onChange={(event) => update('notes', event.target.value)}
                    onBlur={() => handleBlur('notes')}
                    error={errors.notes}
                    placeholder="Gate code, landmark, utensils…"
                    maxLength={200}
                  />
                </Field>
              </div>
            </div>
          </section>

          <section className="rounded-xl border border-line bg-paper-2 p-5 sm:p-6">
            <div className="flex items-center gap-2.5">
              <span className="grid size-7 place-items-center rounded-full bg-ink font-mono text-[10px] text-paper">
                2
              </span>
              <h2 className="font-display text-xl font-medium tracking-[-0.02em]">Payment</h2>
            </div>

            <div className="mt-5 grid gap-2.5 sm:grid-cols-3">
              {PAYMENT_METHODS.map((method) => {
                const active = form.paymentMethod === method.id
                return (
                  <label
                    key={method.id}
                    className={`cursor-pointer rounded-lg border p-3.5 transition-colors ${
                      active
                        ? 'border-ink bg-ink text-paper'
                        : 'border-line bg-paper hover:border-line-strong'
                    }`}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      value={method.id}
                      checked={active}
                      onChange={() => update('paymentMethod', method.id)}
                      className="sr-only"
                    />
                    <span className="flex items-center justify-between">
                      <Icon name={paymentIcons[method.id]} size={18} />
                      <span
                        className={`size-3 rounded-full border ${
                          active ? 'border-saffron bg-saffron' : 'border-line-strong'
                        }`}
                      />
                    </span>
                    <span className="mt-3 block text-[13px] font-medium">{method.label}</span>
                    <span
                      className={`mt-0.5 block text-[10px] leading-relaxed ${
                        active ? 'text-paper/55' : 'text-muted'
                      }`}
                    >
                      {method.hint}
                    </span>
                  </label>
                )
              })}
            </div>
            {errors.paymentMethod && (
              <p className="mt-2 text-xs text-chili">{errors.paymentMethod}</p>
            )}
          </section>

          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-[11px] leading-relaxed text-muted">
              By placing the order you confirm the items and delivery details above.
            </p>
            <Button type="submit" size="lg" loading={placing} className="shrink-0">
              Place order · {formatCurrency(summary.total)}
            </Button>
          </div>
        </form>

        <aside className="lg:sticky lg:top-24">
          <div className="ticket rounded-xl px-5 pb-5 pt-5">
            <div className="flex items-center justify-between">
              <p className="eyebrow">Your order</p>
              <span className="font-mono text-[10px] text-muted">{summary.count} items</span>
            </div>

            <ul className="mt-4 space-y-3">
              {items.map((line) => (
                <li key={line.id} className="flex items-start justify-between gap-3 text-xs">
                  <span className="min-w-0">
                    <span className="block truncate font-medium text-ink">{line.name}</span>
                    <span className="mt-0.5 block font-mono text-[10px] text-muted">
                      {line.qty} × {formatCurrency(line.price)}
                    </span>
                  </span>
                  <span className="shrink-0 font-mono text-ink">
                    {formatCurrency(line.price * line.qty)}
                  </span>
                </li>
              ))}
            </ul>

            <dl className="mt-4 space-y-2.5 border-t border-dashed border-line-strong pt-4 text-xs">
              <div className="flex justify-between">
                <dt className="text-muted">Subtotal</dt>
                <dd className="font-mono text-ink">{formatCurrency(summary.subtotal)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted">Delivery</dt>
                <dd className="font-mono text-ink">
                  {summary.deliveryFee === 0 ? 'Free' : formatCurrency(summary.deliveryFee)}
                </dd>
              </div>
              <div className="flex items-baseline justify-between border-t border-line pt-3">
                <dt className="font-medium text-ink">Total</dt>
                <dd className="font-mono text-xl text-ink">{formatCurrency(summary.total)}</dd>
              </div>
            </dl>

            <div className="mt-4 flex items-start gap-2 rounded-lg bg-paper p-3 text-[10px] leading-relaxed text-muted">
              <Icon name="clock" size={13} className="mt-0.5 shrink-0 text-ink" />
              The kitchen confirms stock when the order is placed. If a dish runs out, you will be
              notified before anything is charged.
            </div>
          </div>
        </aside>
      </div>
    </div>
  )
}

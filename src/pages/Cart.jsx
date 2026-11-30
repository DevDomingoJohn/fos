import { Link, useNavigate } from 'react-router-dom'
import Button from '../components/ui/Button.jsx'
import DishImage from '../components/ui/DishImage.jsx'
import EmptyState from '../components/ui/EmptyState.jsx'
import Icon from '../components/ui/Icon.jsx'
import PageHeader from '../components/ui/PageHeader.jsx'
import QuantityStepper from '../components/ui/QuantityStepper.jsx'
import useDocumentTitle from '../hooks/useDocumentTitle.js'
import { cartSummary } from '../lib/cart.js'
import { FREE_DELIVERY_MIN, MAX_QTY } from '../lib/constants.js'
import { formatCurrency } from '../lib/format.js'
import { useAuthStore } from '../store/authStore.js'
import { useCartStore } from '../store/cartStore.js'
import { toast } from '../store/toastStore.js'

export default function Cart() {
  useDocumentTitle('Your bag')
  const navigate = useNavigate()
  const user = useAuthStore((state) => state.user)
  const items = useCartStore((state) => state.items)
  const updateQty = useCartStore((state) => state.updateQty)
  const removeItem = useCartStore((state) => state.removeItem)
  const summary = cartSummary(items)

  function handleQty(id, qty) {
    const result = updateQty(id, qty)
    if (!result.ok) toast.error('Quantity updated', result.message)
  }

  function handleRemove(line) {
    removeItem(line.id)
    toast.info('Removed from bag', `${line.name} was removed.`)
  }

  function handleCheckout() {
    if (!user) {
      toast.info('Sign in to check out', 'Your bag will be waiting for you.')
      navigate('/login', {
        state: { from: { pathname: '/checkout' }, reason: 'checkout' },
      })
      return
    }
    navigate('/checkout')
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto w-full max-w-4xl px-5 py-14 sm:px-8">
        <EmptyState
          icon="bag"
          title="Your bag is empty"
          description="Nothing on the table yet. The menu is short, seasonal, and cooked to order."
        >
          <Button to="/menu">Browse the menu</Button>
          <Button to="/orders" variant="secondary">
            View past orders
          </Button>
        </EmptyState>
      </div>
    )
  }

  const progress = Math.min(100, (summary.subtotal / FREE_DELIVERY_MIN) * 100)

  return (
    <div className="mx-auto w-full max-w-6xl px-5 pb-8 pt-10 sm:px-8 lg:pt-14">
      <PageHeader
        eyebrow="Your bag"
        title="Review your table"
        description={`${summary.count} item${summary.count === 1 ? '' : 's'} ready to send to the kitchen. Quantities are checked again at checkout.`}
        actions={
          <Button to="/menu" variant="secondary" size="sm">
            <Icon name="arrow-left" size={14} />
            Keep browsing
          </Button>
        }
      />

      <div className="mt-8 grid gap-6 lg:grid-cols-[1.45fr_0.8fr] lg:items-start">
        <div className="overflow-hidden rounded-xl border border-line bg-paper-2">
          <ul className="divide-y divide-line">
            {items.map((line) => (
              <li key={line.id} className="flex gap-4 p-4 sm:p-5">
                <Link
                  to={`/menu/${line.id}`}
                  className="size-20 shrink-0 overflow-hidden rounded-lg bg-line/30 sm:size-24"
                >
                  <DishImage src={line.image} alt={line.name} name={line.name} />
                </Link>

                <div className="flex min-w-0 flex-1 flex-col">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <Link
                        to={`/menu/${line.id}`}
                        className="font-display text-lg font-medium leading-tight tracking-[-0.02em] hover:text-chili"
                      >
                        {line.name}
                      </Link>
                      <p className="mt-0.5 font-mono text-[11px] text-muted">
                        {formatCurrency(line.price)} each
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemove(line)}
                      className="grid size-8 shrink-0 place-items-center rounded-full text-muted transition-colors hover:bg-chili/[0.08] hover:text-chili"
                      aria-label={`Remove ${line.name}`}
                    >
                      <Icon name="trash" size={15} />
                    </button>
                  </div>

                  <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-3">
                    <div className="flex items-center gap-3">
                      <QuantityStepper
                        value={line.qty}
                        onChange={(next) => handleQty(line.id, next)}
                        min={1}
                        max={Math.min(MAX_QTY, line.stock)}
                        size="sm"
                      />
                      {line.qty >= line.stock && (
                        <span className="font-mono text-[9px] uppercase tracking-[0.1em] text-chili">
                          Max stock
                        </span>
                      )}
                    </div>
                    <span className="font-mono text-sm text-ink">
                      {formatCurrency(line.price * line.qty)}
                    </span>
                  </div>
                </div>
              </li>
            ))}
          </ul>

          <div className="flex items-center justify-between gap-3 border-t border-line px-5 py-4">
            <p className="text-xs text-muted">Prices include VAT. Delivery is added below.</p>
            <Link
              to="/menu"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-ink underline underline-offset-4"
            >
              Add more items
              <Icon name="plus" size={12} />
            </Link>
          </div>
        </div>

        <aside className="lg:sticky lg:top-24">
          <div className="ticket rounded-xl px-5 pb-6 pt-5">
            <div className="flex items-center justify-between">
              <p className="eyebrow">Order summary</p>
              <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
                {summary.count} item{summary.count === 1 ? '' : 's'}
              </span>
            </div>

            <dl className="mt-5 space-y-3 text-sm">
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
            </dl>

            {summary.freeDeliveryGap > 0 && (
              <div className="mt-4 rounded-lg bg-paper p-3">
                <p className="text-[11px] text-muted">
                  Add <span className="font-medium text-ink">{formatCurrency(summary.freeDeliveryGap)}</span>{' '}
                  more for free delivery.
                </p>
                <div className="mt-2 h-1 overflow-hidden rounded-full bg-line">
                  <div
                    className="h-full rounded-full bg-moss transition-all duration-500"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>
            )}

            <div className="mt-5 border-t border-dashed border-line-strong pt-4">
              <div className="flex items-baseline justify-between">
                <span className="text-sm font-medium text-ink">Total</span>
                <span className="font-mono text-2xl tracking-[-0.03em] text-ink">
                  {formatCurrency(summary.total)}
                </span>
              </div>
            </div>

            <Button size="lg" full className="mt-5" onClick={handleCheckout}>
              {user ? 'Proceed to checkout' : 'Sign in to check out'}
              <Icon name="arrow-right" size={16} />
            </Button>

            <p className="mt-3 text-center text-[11px] leading-relaxed text-muted">
              {user
                ? 'You can still edit quantities on the next step.'
                : 'Your bag is saved on this device and will be waiting after sign in.'}
            </p>
          </div>

          <div className="mt-3 flex items-center gap-2.5 rounded-lg border border-line bg-paper-2 px-4 py-3 text-[11px] text-muted">
            <Icon name="bike" size={15} className="shrink-0 text-ink" />
            Delivery across Tanza, usually 35–45 minutes.
          </div>
        </aside>
      </div>
    </div>
  )
}

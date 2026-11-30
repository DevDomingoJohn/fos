import { Link, useParams } from 'react-router-dom'
import Button from '../components/ui/Button.jsx'
import EmptyState from '../components/ui/EmptyState.jsx'
import Icon from '../components/ui/Icon.jsx'
import Skeleton from '../components/ui/Skeleton.jsx'
import StatusBadge from '../components/ui/StatusBadge.jsx'
import { useOrder } from '../hooks/useOrder.js'
import useDocumentTitle from '../hooks/useDocumentTitle.js'
import { formatCurrency, formatDateTime } from '../lib/format.js'

export default function OrderConfirmation() {
  useDocumentTitle('Order confirmed')
  const { id } = useParams()
  const { order, loading, error } = useOrder(id)

  if (loading) {
    return (
      <div className="mx-auto w-full max-w-2xl px-5 py-14 sm:px-8">
        <Skeleton className="mx-auto size-16 rounded-full" />
        <Skeleton className="mx-auto mt-6 h-10 w-2/3" />
        <Skeleton className="mx-auto mt-3 h-4 w-1/2" />
        <Skeleton className="mt-8 h-64 w-full rounded-xl" />
      </div>
    )
  }

  if (error || !order) {
    return (
      <div className="mx-auto w-full max-w-3xl px-5 py-14 sm:px-8">
        <EmptyState
          icon="receipt"
          title="We could not find that order"
          description={error ?? 'Check your order history for the latest status.'}
        >
          <Button to="/orders">My orders</Button>
        </EmptyState>
      </div>
    )
  }

  return (
    <div className="mx-auto w-full max-w-2xl px-5 pb-8 pt-12 sm:px-8 lg:pt-16">
      <div className="text-center">
        <span className="mx-auto grid size-16 place-items-center rounded-full border border-moss/25 bg-moss-light text-moss">
          <Icon name="check" size={30} strokeWidth={2} />
        </span>
        <p className="eyebrow mt-6">Order received</p>
        <h1 className="mt-2 font-display text-[clamp(2.4rem,6vw,3.6rem)] font-medium leading-[1] tracking-[-0.04em]">
          Your order is in.
        </h1>
        <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-muted">
          The kitchen has your ticket. We will move it through the pass and keep the status
          updated on the tracking page.
        </p>
      </div>

      <div className="ticket mt-10 rounded-xl px-5 pb-5 pt-5 sm:px-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="eyebrow">Order number</p>
            <p className="mt-1 font-mono text-xl tracking-[-0.02em] text-ink">
              {order.orderNumber}
            </p>
            <p className="mt-1 text-[11px] text-muted">{formatDateTime(order.createdAt)}</p>
          </div>
          <StatusBadge status={order.status} />
        </div>

        <ul className="mt-5 space-y-2.5 border-t border-dashed border-line-strong pt-4">
          {order.items.map((line) => (
            <li key={line.menuItemId} className="flex items-start justify-between gap-3 text-xs">
              <span>
                <span className="font-medium text-ink">{line.name}</span>
                <span className="ml-2 font-mono text-[10px] text-muted">× {line.qty}</span>
              </span>
              <span className="font-mono text-ink">{formatCurrency(line.price * line.qty)}</span>
            </li>
          ))}
        </ul>

        <dl className="mt-4 space-y-2 border-t border-line pt-4 text-xs">
          <div className="flex justify-between">
            <dt className="text-muted">Subtotal</dt>
            <dd className="font-mono text-ink">{formatCurrency(order.subtotal)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-muted">Delivery</dt>
            <dd className="font-mono text-ink">
              {order.deliveryFee === 0 ? 'Free' : formatCurrency(order.deliveryFee)}
            </dd>
          </div>
          <div className="flex items-baseline justify-between border-t border-line pt-3">
            <dt className="font-medium text-ink">Total</dt>
            <dd className="font-mono text-lg text-ink">{formatCurrency(order.total)}</dd>
          </div>
        </dl>

        <div className="mt-4 rounded-lg bg-paper p-3.5 text-xs">
          <p className="flex items-start gap-2 text-muted">
            <Icon name="pin" size={14} className="mt-0.5 shrink-0 text-ink" />
            <span>
              <span className="block font-medium text-ink">Delivering to</span>
              {order.delivery.address}
              <span className="mt-0.5 block font-mono text-[10px]">{order.delivery.contact}</span>
            </span>
          </p>
        </div>
      </div>

      <div className="mt-7 flex flex-col gap-2 sm:flex-row">
        <Button to={`/orders/${order.id}`} size="lg" full>
          Track this order
          <Icon name="arrow-right" size={16} />
        </Button>
        <Button to="/orders" variant="secondary" size="lg" full>
          My orders
        </Button>
      </div>

      <p className="mt-4 text-center text-xs text-muted">
        <Link to="/menu" className="underline underline-offset-4 hover:text-ink">
          Back to the menu
        </Link>{' '}
        · Estimated arrival 35–45 minutes
      </p>
    </div>
  )
}

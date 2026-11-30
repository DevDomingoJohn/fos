import { useState } from 'react'
import { Link } from 'react-router-dom'
import Button from '../components/ui/Button.jsx'
import DishImage from '../components/ui/DishImage.jsx'
import EmptyState from '../components/ui/EmptyState.jsx'
import Icon from '../components/ui/Icon.jsx'
import PageHeader from '../components/ui/PageHeader.jsx'
import Skeleton from '../components/ui/Skeleton.jsx'
import StatusBadge from '../components/ui/StatusBadge.jsx'
import { Stars } from '../components/ui/StarRating.jsx'
import { useOrders } from '../hooks/useOrders.js'
import useDocumentTitle from '../hooks/useDocumentTitle.js'
import { ACTIVE_STATUSES } from '../lib/constants.js'
import { formatCurrency, formatDateTime } from '../lib/format.js'

const tabs = [
  { id: '', label: 'All orders' },
  { id: 'active', label: 'Active' },
  { id: 'completed', label: 'Delivered' },
  { id: 'cancelled', label: 'Cancelled' },
]

function OrderRow({ order }) {
  const itemCount = order.items.reduce((sum, line) => sum + line.qty, 0)
  const isActive = ACTIVE_STATUSES.includes(order.status)

  return (
    <li className="rounded-xl border border-line bg-paper-2 transition-colors hover:border-line-strong">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-4 py-3.5 sm:px-5">
        <div className="flex items-center gap-3">
          <span className="font-mono text-sm text-ink">{order.orderNumber}</span>
          <StatusBadge status={order.status} />
        </div>
        <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-muted">
          {formatDateTime(order.createdAt)}
        </span>
      </div>

      <div className="flex flex-col gap-4 px-4 py-4 sm:flex-row sm:items-center sm:px-5">
        <div className="flex -space-x-2.5">
          {order.items.slice(0, 4).map((line) => (
            <span
              key={line.menuItemId}
              className="size-11 overflow-hidden rounded-full border-2 border-paper-2 bg-line/30"
              title={line.name}
            >
              <DishImage src={line.image} alt={line.name} name={line.name} />
            </span>
          ))}
          {order.items.length > 4 && (
            <span className="grid size-11 place-items-center rounded-full border-2 border-paper-2 bg-ink font-mono text-[10px] text-paper">
              +{order.items.length - 4}
            </span>
          )}
        </div>

        <div className="min-w-0 flex-1">
          <p className="truncate text-sm text-ink">
            {order.items.map((line) => `${line.qty}× ${line.name}`).join(' · ')}
          </p>
          <p className="mt-0.5 text-[11px] text-muted">
            {itemCount} item{itemCount === 1 ? '' : 's'} ·{' '}
            {order.delivery.paymentMethod === 'cod'
              ? 'Cash on delivery'
              : order.delivery.paymentMethod === 'gcash'
                ? 'GCash'
                : 'Card'}
            {order.review ? (
              <span className="ml-2 inline-flex items-center gap-1 align-middle">
                · <Stars value={order.review.rating} size={10} />
              </span>
            ) : null}
          </p>
        </div>

        <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end sm:gap-2">
          <span className="font-mono text-base text-ink">{formatCurrency(order.total)}</span>
          <div className="flex items-center gap-2">
            {order.status === 'delivered' && !order.review && (
              <span className="font-mono text-[9px] uppercase tracking-[0.1em] text-chili">
                Review due
              </span>
            )}
            <Link
              to={`/orders/${order.id}`}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-[11px] font-medium transition-colors ${
                isActive
                  ? 'border-ink bg-ink text-paper hover:bg-ink-2'
                  : 'border-line-strong text-ink hover:border-ink'
              }`}
            >
              {isActive ? 'Track order' : 'View details'}
              <Icon name="arrow-right" size={11} />
            </Link>
          </div>
        </div>
      </div>
    </li>
  )
}

export default function Orders() {
  useDocumentTitle('My orders')
  const [status, setStatus] = useState('')
  const { orders, counts, loading, error, reload } = useOrders({ status })

  const tabCounts = {
    '': counts.all ?? 0,
    active: counts.active ?? 0,
    completed: counts.delivered ?? 0,
    cancelled: (counts.cancelled ?? 0) + (counts.rejected ?? 0),
  }

  return (
    <div className="mx-auto w-full max-w-5xl px-5 pb-8 pt-10 sm:px-8 lg:pt-14">
      <PageHeader
        eyebrow="Order history"
        title="Every table you’ve set"
        description="Track live orders, cancel before the kitchen starts, and review meals you have received."
        actions={
          <Button to="/menu" size="sm">
            Order again
            <Icon name="arrow-right" size={14} />
          </Button>
        }
      />

      <div className="no-scrollbar mt-7 flex gap-2 overflow-x-auto border-b border-line pb-0">
        {tabs.map((tab) => {
          const active = status === tab.id
          return (
            <button
              key={tab.id || 'all'}
              type="button"
              onClick={() => setStatus(tab.id)}
              className={`relative shrink-0 px-3 pb-3 text-[13px] transition-colors ${
                active ? 'font-medium text-ink' : 'text-muted hover:text-ink'
              }`}
            >
              {tab.label}
              <span
                className={`ml-1.5 rounded-full px-1.5 py-0.5 font-mono text-[9px] ${
                  active ? 'bg-ink text-paper' : 'bg-line/50 text-muted'
                }`}
              >
                {tabCounts[tab.id] ?? 0}
              </span>
              {active && <span className="absolute inset-x-0 bottom-0 h-0.5 bg-ink" />}
            </button>
          )
        })}
      </div>

      <div className="mt-6">
        {error && (
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-chili/25 bg-chili/[0.05] px-4 py-3 text-sm text-chili">
            <span>{error}</span>
            <Button variant="secondary" size="sm" onClick={reload}>
              Try again
            </Button>
          </div>
        )}

        {loading ? (
          <div className="space-y-3">
            {Array.from({ length: 3 }, (_, index) => (
              <Skeleton key={index} className="h-36 w-full rounded-xl" />
            ))}
          </div>
        ) : orders.length === 0 ? (
          <EmptyState
            icon="receipt"
            title={status ? 'Nothing in this list' : 'No orders yet'}
            description={
              status
                ? 'Try another filter, or start a new order from the menu.'
                : 'When you place an order it will show up here with live status updates.'
            }
          >
            <Button to="/menu">Browse the menu</Button>
            {status && (
              <Button variant="secondary" onClick={() => setStatus('')}>
                Show all orders
              </Button>
            )}
          </EmptyState>
        ) : (
          <ul className="space-y-3">
            {orders.map((order) => (
              <OrderRow key={order.id} order={order} />
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}

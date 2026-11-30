import { useDeferredValue, useState } from 'react'
import { Link } from 'react-router-dom'
import Button from '../../components/ui/Button.jsx'
import Icon from '../../components/ui/Icon.jsx'
import PageHeader from '../../components/ui/PageHeader.jsx'
import Skeleton from '../../components/ui/Skeleton.jsx'
import StatusBadge from '../../components/ui/StatusBadge.jsx'
import { useOrders } from '../../hooks/useOrders.js'
import useDocumentTitle from '../../hooks/useDocumentTitle.js'
import { formatCurrency, formatDateTime } from '../../lib/format.js'

const tabs = [
  { id: '', label: 'All' },
  { id: 'pending', label: 'Pending' },
  { id: 'preparing', label: 'Preparing' },
  { id: 'out_for_delivery', label: 'Out for delivery' },
  { id: 'delivered', label: 'Delivered' },
  { id: 'cancelled', label: 'Cancelled' },
]

const paymentLabels = { cod: 'COD', gcash: 'GCash', card: 'Card' }

export default function AdminOrders() {
  useDocumentTitle('Order management')
  const [status, setStatus] = useState('')
  const [search, setSearch] = useState('')
  const deferredSearch = useDeferredValue(search)
  const { orders, counts, loading, error, reload } = useOrders({
    status,
    search: deferredSearch,
  })

  function tabCount(id) {
    if (id === 'cancelled') return (counts.cancelled ?? 0) + (counts.rejected ?? 0)
    if (id === '') return counts.all ?? 0
    return counts[id] ?? 0
  }

  return (
    <div>
      <PageHeader
        eyebrow="Console · Orders"
        title="Tickets in motion"
        description="Move orders through the pass: preparing, out for delivery, delivered. Rejections and cancellations require a reason the customer can read."
        actions={
          <Button variant="secondary" size="sm" onClick={reload}>
            <Icon name="clock" size={14} />
            Refresh
          </Button>
        }
      />

      <div className="no-scrollbar mt-7 flex gap-1 overflow-x-auto border-b border-line">
        {tabs.map((tab) => {
          const active = status === tab.id
          return (
            <button
              key={tab.id || 'all'}
              type="button"
              onClick={() => setStatus(tab.id)}
              className={`relative shrink-0 px-3 pb-3 text-[12px] transition-colors ${
                active ? 'font-medium text-ink' : 'text-muted hover:text-ink'
              }`}
            >
              {tab.label}
              <span
                className={`ml-1.5 rounded-full px-1.5 py-0.5 font-mono text-[9px] ${
                  active ? 'bg-ink text-paper' : 'bg-line/50 text-muted'
                }`}
              >
                {tabCount(tab.id)}
              </span>
              {active && <span className="absolute inset-x-0 bottom-0 h-0.5 bg-ink" />}
            </button>
          )
        })}
      </div>

      <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-xs">
          <Icon
            name="search"
            size={16}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted"
          />
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Order number or customer…"
            className="field h-10 pl-9 text-sm"
            aria-label="Search orders"
          />
        </div>
        <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
          {loading ? 'Loading…' : `${orders.length} shown`}
        </span>
      </div>

      {error && (
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-chili/25 bg-chili/[0.05] px-4 py-3 text-sm text-chili">
          <span>{error}</span>
          <Button variant="secondary" size="sm" onClick={reload}>
            Try again
          </Button>
        </div>
      )}

      <div className="mt-5 overflow-hidden rounded-xl border border-line bg-paper-2">
        {loading ? (
          <div className="space-y-2 p-4">
            {Array.from({ length: 6 }, (_, index) => (
              <Skeleton key={index} className="h-14 w-full" />
            ))}
          </div>
        ) : orders.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <p className="font-display text-xl">No tickets here.</p>
            <p className="mt-1 text-sm text-muted">
              Try another status filter or clear the search.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[860px] text-left text-xs">
              <thead>
                <tr className="border-b border-line font-mono text-[9px] uppercase tracking-[0.12em] text-muted">
                  <th className="px-4 py-3 font-medium">Order</th>
                  <th className="px-3 py-3 font-medium">Customer</th>
                  <th className="px-3 py-3 font-medium">Items</th>
                  <th className="px-3 py-3 font-medium">Total</th>
                  <th className="px-3 py-3 font-medium">Payment</th>
                  <th className="px-3 py-3 font-medium">Placed</th>
                  <th className="px-3 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 text-right font-medium">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {orders.map((order) => {
                  const itemCount = order.items.reduce((sum, line) => sum + line.qty, 0)
                  return (
                    <tr key={order.id} className="transition-colors hover:bg-paper">
                      <td className="px-4 py-3">
                        <Link
                          to={`/admin/orders/${order.id}`}
                          className="font-mono text-[11px] text-ink underline-offset-4 hover:underline"
                        >
                          {order.orderNumber}
                        </Link>
                      </td>
                      <td className="px-3 py-3">
                        <p className="text-ink">{order.customer?.name}</p>
                        <p className="text-[10px] text-muted">{order.customer?.email}</p>
                      </td>
                      <td className="px-3 py-3 text-muted">
                        {itemCount} item{itemCount === 1 ? '' : 's'}
                      </td>
                      <td className="px-3 py-3 font-mono text-ink">
                        {formatCurrency(order.total)}
                      </td>
                      <td className="px-3 py-3 text-muted">
                        {paymentLabels[order.delivery.paymentMethod]}
                      </td>
                      <td className="px-3 py-3 font-mono text-[10px] text-muted">
                        {formatDateTime(order.createdAt)}
                      </td>
                      <td className="px-3 py-3">
                        <StatusBadge status={order.status} />
                      </td>
                      <td className="px-4 py-3 text-right">
                        <Link
                          to={`/admin/orders/${order.id}`}
                          className="inline-flex items-center gap-1 rounded-md border border-line-strong px-2.5 py-1.5 text-[10px] font-medium text-ink transition-colors hover:border-ink hover:bg-ink hover:text-paper"
                        >
                          Manage
                          <Icon name="chevron-right" size={11} />
                        </Link>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}

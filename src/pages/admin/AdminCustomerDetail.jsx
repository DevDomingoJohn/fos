import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import api from '../../api/client.js'
import Button from '../../components/ui/Button.jsx'
import EmptyState from '../../components/ui/EmptyState.jsx'
import Icon from '../../components/ui/Icon.jsx'
import Skeleton from '../../components/ui/Skeleton.jsx'
import StatusBadge from '../../components/ui/StatusBadge.jsx'
import useDocumentTitle from '../../hooks/useDocumentTitle.js'
import { getErrorMessage } from '../../lib/errors.js'
import { formatCurrency, formatDate, formatDateTime, initials } from '../../lib/format.js'

export default function AdminCustomerDetail() {
  const { id } = useParams()
  const [detail, setDetail] = useState(null)
  const [others, setOthers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [tick, setTick] = useState(0)

  useDocumentTitle(detail ? `${detail.user.name} · Customer` : 'Customer')

  useEffect(() => {
    let active = true
    setLoading(true)
    setError(null)

    Promise.all([api.get(`/users/${id}`), api.get('/users')])
      .then(([detailResponse, listResponse]) => {
        if (!active) return
        setDetail(detailResponse.data)
        setOthers(listResponse.data.items.filter((entry) => entry.id !== id))
      })
      .catch((err) => {
        if (active) setError(getErrorMessage(err, 'Could not load this customer.'))
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [id, tick])

  if (loading) {
    return (
      <div>
        <Skeleton className="h-4 w-32" />
        <div className="mt-5 flex items-center gap-4">
          <Skeleton className="size-16 rounded-full" />
          <div className="space-y-2">
            <Skeleton className="h-7 w-48" />
            <Skeleton className="h-3 w-36" />
          </div>
        </div>
        <div className="mt-7 grid gap-3 sm:grid-cols-4">
          {Array.from({ length: 4 }, (_, index) => (
            <Skeleton key={index} className="h-24 rounded-xl" />
          ))}
        </div>
        <div className="mt-6 grid gap-6 lg:grid-cols-[1.5fr_0.8fr]">
          <Skeleton className="h-80 rounded-xl" />
          <Skeleton className="h-64 rounded-xl" />
        </div>
      </div>
    )
  }

  if (error || !detail) {
    return (
      <EmptyState
        icon="users"
        title="Customer not found"
        description={error ?? 'That account may have been removed.'}
      >
        <Button to="/admin/customers">Back to customers</Button>
      </EmptyState>
    )
  }

  const { user, orders, stats } = detail
  const customerList = others.filter((entry) => entry.role === 'customer')

  return (
    <div>
      <Link
        to="/admin/customers"
        className="group inline-flex items-center gap-2 text-xs text-muted transition-colors hover:text-ink"
      >
        <Icon
          name="arrow-left"
          size={14}
          className="transition-transform group-hover:-translate-x-0.5"
        />
        All customers
      </Link>

      <div className="mt-4 flex flex-wrap items-start justify-between gap-5">
        <div className="flex items-start gap-4">
          <span className="grid size-16 shrink-0 place-items-center rounded-full bg-ink font-mono text-lg text-paper">
            {initials(user.name)}
          </span>
          <div>
            <p className="eyebrow">Console · Customer</p>
            <div className="mt-1 flex flex-wrap items-center gap-2.5">
              <h1 className="font-display text-[clamp(1.9rem,4vw,2.7rem)] leading-none tracking-[-0.035em]">
                {user.name}
              </h1>
              <span
                className={`rounded-full border px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.1em] ${
                  user.role === 'admin'
                    ? 'border-chili/30 bg-chili/[0.07] text-chili'
                    : 'border-line bg-paper-2 text-muted'
                }`}
              >
                {user.role}
              </span>
            </div>
            <p className="mt-1.5 text-xs text-muted">
              {user.email} · joined {formatDate(user.createdAt)}
            </p>
          </div>
        </div>
        <Button variant="secondary" size="sm" onClick={() => setTick((value) => value + 1)}>
          <Icon name="clock" size={14} />
          Refresh
        </Button>
      </div>

      <div className="mt-7 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          { label: 'Orders placed', value: stats.orderCount },
          { label: 'Delivered', value: stats.deliveredCount },
          { label: 'Lifetime value', value: formatCurrency(stats.totalSpent) },
          {
            label: 'Average ticket',
            value: formatCurrency(stats.averageOrder),
          },
        ].map((card) => (
          <div key={card.label} className="rounded-xl border border-line bg-paper-2 p-5">
            <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-muted">
              {card.label}
            </p>
            <p className="mt-2 font-display text-[26px] font-medium leading-none tracking-[-0.03em]">
              {card.value}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.5fr_0.8fr] lg:items-start">
        <div className="min-w-0 space-y-6">
          <section className="overflow-hidden rounded-xl border border-line bg-paper-2">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4">
              <div>
                <h2 className="font-display text-xl font-medium tracking-[-0.02em]">
                  Order history
                </h2>
                <p className="mt-0.5 text-[11px] text-muted">
                  {stats.orderCount} order{stats.orderCount === 1 ? '' : 's'} ·{' '}
                  {stats.activeCount} still active
                </p>
              </div>
              <Link
                to="/admin/orders"
                className="text-[11px] font-medium text-ink underline underline-offset-4"
              >
                Open order queue
              </Link>
            </div>

            {orders.length === 0 ? (
              <div className="px-6 py-14 text-center">
                <p className="font-display text-xl">No orders yet.</p>
                <p className="mt-1 text-sm text-muted">
                  This customer has not placed an order from this device.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[560px] text-left text-xs">
                  <thead>
                    <tr className="border-b border-line font-mono text-[9px] uppercase tracking-[0.12em] text-muted">
                      <th className="px-5 py-2.5 font-medium">Order</th>
                      <th className="px-3 py-2.5 font-medium">Placed</th>
                      <th className="px-3 py-2.5 font-medium">Status</th>
                      <th className="px-3 py-2.5 font-medium">Items</th>
                      <th className="px-5 py-2.5 text-right font-medium">Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {orders.map((order) => {
                      const itemCount = order.items.reduce((sum, line) => sum + line.qty, 0)
                      return (
                        <tr key={order.id} className="transition-colors hover:bg-paper">
                          <td className="px-5 py-3">
                            <Link
                              to={`/admin/orders/${order.id}`}
                              className="font-mono text-[11px] text-ink underline-offset-4 hover:underline"
                            >
                              {order.orderNumber}
                            </Link>
                          </td>
                          <td className="px-3 py-3 font-mono text-[10px] text-muted">
                            {formatDateTime(order.createdAt)}
                          </td>
                          <td className="px-3 py-3">
                            <StatusBadge status={order.status} />
                          </td>
                          <td className="px-3 py-3 font-mono text-muted">{itemCount}</td>
                          <td className="px-5 py-3 text-right font-mono text-ink">
                            {formatCurrency(order.total)}
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            )}

            {stats.lastOrderAt && (
              <p className="border-t border-line px-5 py-3 font-mono text-[9px] uppercase tracking-[0.12em] text-muted">
                Last order {formatDateTime(stats.lastOrderAt)}
              </p>
            )}
          </section>

          <section className="rounded-xl border border-line bg-paper-2 p-5">
            <h2 className="font-display text-xl font-medium tracking-[-0.02em]">Account details</h2>
            <dl className="mt-4 grid gap-4 text-xs sm:grid-cols-2">
              <div>
                <dt className="font-mono text-[9px] uppercase tracking-[0.12em] text-muted">
                  Email
                </dt>
                <dd className="mt-1 flex items-center gap-2 text-ink">
                  <Icon name="mail" size={14} className="shrink-0 text-muted" />
                  {user.email}
                </dd>
              </div>
              <div>
                <dt className="font-mono text-[9px] uppercase tracking-[0.12em] text-muted">
                  Mobile
                </dt>
                <dd className="mt-1 flex items-center gap-2 font-mono text-[11px] text-ink">
                  <Icon name="phone" size={14} className="shrink-0 text-muted" />
                  {user.phone}
                </dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="font-mono text-[9px] uppercase tracking-[0.12em] text-muted">
                  Delivery address on file
                </dt>
                <dd className="mt-1 flex items-start gap-2 leading-relaxed text-ink">
                  <Icon name="pin" size={14} className="mt-0.5 shrink-0 text-muted" />
                  {user.address}
                </dd>
              </div>
            </dl>
          </section>
        </div>

        <aside className="space-y-4 lg:sticky lg:top-24">
          <section className="rounded-xl border border-line bg-paper-2 p-5">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-medium tracking-[-0.02em]">
                View another customer
              </h2>
              <span className="font-mono text-[9px] text-muted">{customerList.length}</span>
            </div>
            {customerList.length === 0 ? (
              <p className="mt-3 text-xs leading-relaxed text-muted">
                There are no other customer accounts yet.
              </p>
            ) : (
              <ul className="mt-3 space-y-1.5">
                {customerList.map((entry) => (
                  <li key={entry.id}>
                    <Link
                      to={`/admin/customers/${entry.id}`}
                      className="group flex items-center gap-3 rounded-lg border border-transparent px-2 py-2 transition-colors hover:border-line hover:bg-paper"
                    >
                      <span className="grid size-8 shrink-0 place-items-center rounded-full bg-line/50 font-mono text-[9px] text-ink">
                        {initials(entry.name)}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-xs font-medium text-ink">
                          {entry.name}
                        </span>
                        <span className="block truncate text-[10px] text-muted">
                          {entry.orderCount} order{entry.orderCount === 1 ? '' : 's'} ·{' '}
                          {formatCurrency(entry.totalSpent)}
                        </span>
                      </span>
                      <Icon
                        name="chevron-right"
                        size={13}
                        className="shrink-0 text-muted transition-transform group-hover:translate-x-0.5"
                      />
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="rounded-xl border border-line bg-paper-2 p-5">
            <p className="eyebrow">Order outcomes</p>
            <dl className="mt-3 space-y-2 text-xs">
              <div className="flex justify-between">
                <dt className="text-muted">Active</dt>
                <dd className="font-mono text-ink">{stats.activeCount}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted">Delivered</dt>
                <dd className="font-mono text-ink">{stats.deliveredCount}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted">Cancelled / rejected</dt>
                <dd className="font-mono text-ink">{stats.cancelledCount}</dd>
              </div>
            </dl>
          </section>
        </aside>
      </div>
    </div>
  )
}

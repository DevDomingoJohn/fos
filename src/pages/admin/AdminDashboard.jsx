import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import api from '../../api/client.js'
import Button from '../../components/ui/Button.jsx'
import Icon from '../../components/ui/Icon.jsx'
import PageHeader from '../../components/ui/PageHeader.jsx'
import Skeleton from '../../components/ui/Skeleton.jsx'
import StatusBadge from '../../components/ui/StatusBadge.jsx'
import useDocumentTitle from '../../hooks/useDocumentTitle.js'
import { getErrorMessage } from '../../lib/errors.js'
import { formatCurrency, formatLongDate, formatTime } from '../../lib/format.js'
import { useAuthStore } from '../../store/authStore.js'
import { toast } from '../../store/toastStore.js'

const cardConfig = [
  { key: 'ordersToday', label: 'Orders today', icon: 'receipt', sub: 'since midnight' },
  { key: 'revenueToday', label: 'Revenue today', icon: 'cash', sub: 'excluding cancelled' },
  { key: 'pendingOrders', label: 'In the queue', icon: 'clock', sub: 'waiting on the kitchen' },
  { key: 'availableCount', label: 'On the menu', icon: 'bowl', sub: 'dishes available now' },
]

export default function AdminDashboard() {
  useDocumentTitle('Admin overview')
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [tick, setTick] = useState(0)
  const todayLabel = useMemo(() => formatLongDate(new Date().toISOString()), [])
  const logout = useAuthStore((state) => state.logout)
  const navigate = useNavigate()

  useEffect(() => {
    let active = true
    setLoading(true)
    setError(null)

    api
      .get('/admin/stats')
      .then(({ data }) => {
        if (active) setStats(data)
      })
      .catch((err) => {
        if (active) setError(getErrorMessage(err, 'Could not load the dashboard.'))
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [tick])

  const values = stats
    ? {
        ordersToday: stats.ordersToday,
        revenueToday: formatCurrency(stats.revenueToday),
        pendingOrders: stats.pendingOrders,
        availableCount: `${stats.availableCount}/${stats.menuCount}`,
      }
    : {}

  function handleLogout() {
    logout()
    toast.info('Signed out of the console')
    navigate('/admin/login')
  }

  const sections = [
    {
      code: '01',
      to: '/admin/menu',
      label: 'Manage menu',
      description: 'Add, edit, delete dishes and update availability.',
      icon: 'bowl',
      metric: stats ? `${stats.menuCount} dishes` : '—',
    },
    {
      code: '02',
      to: '/admin/orders',
      label: 'Manage orders',
      description: 'Open incoming tickets and move their status.',
      icon: 'receipt',
      metric: stats ? `${stats.pendingOrders} pending` : '—',
    },
    {
      code: '03',
      to: '/admin/categories',
      label: 'Food categories',
      description: 'Group the menu and keep the storefront filters tidy.',
      icon: 'tag',
      metric: stats ? `${stats.categoryCount} groups` : '—',
    },
    {
      code: '04',
      to: '/admin/customers',
      label: 'View customers',
      description: 'See every account, their details, and order history.',
      icon: 'users',
      metric: stats ? `${stats.customerCount} accounts` : '—',
    },
    {
      code: '05',
      to: '/admin/reports',
      label: 'View reports',
      description: 'Sales, orders, best sellers, and full order history.',
      icon: 'chart',
      metric: stats ? `${stats.totalOrders} orders on file` : '—',
    },
  ]

  return (
    <div>
      <PageHeader
        eyebrow={`Console · ${todayLabel}`}
        title="Today at a glance"
        description="Orders, stock, and the dishes moving fastest. Everything updates from the same mock database the storefront uses."
        actions={
          <>
            <Button variant="ghost" size="sm" onClick={handleLogout}>
              <Icon name="logout" size={14} />
              Sign out
            </Button>
            <Button to="/admin/reports" variant="secondary" size="sm">
              Reports
            </Button>
            <Button to="/admin/orders" size="sm">
              Open orders
              <Icon name="arrow-right" size={14} />
            </Button>
          </>
        }
      />

      <section className="mt-7">
        <div className="flex items-baseline justify-between gap-4">
          <p className="eyebrow">Console index</p>
          <span className="font-mono text-[9px] uppercase tracking-[0.12em] text-muted">
            0.1 · log out
          </span>
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2 lg:grid-cols-3 xl:grid-cols-5">
          {sections.map((section) => (
            <Link
              key={section.code}
              to={section.to}
              className="group flex flex-col justify-between rounded-xl border border-line bg-paper-2 p-4 transition-colors last:col-span-2 hover:border-ink hover:bg-cream xl:last:col-span-1"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] text-chili">{section.code}</span>
                  <Icon
                    name={section.icon}
                    size={16}
                    className="text-muted transition-colors group-hover:text-ink"
                  />
                </div>
                <p className="mt-4 text-[13px] font-medium leading-tight text-ink">
                  {section.label}
                </p>
                <p className="mt-1 text-[10px] leading-relaxed text-muted">
                  {section.description}
                </p>
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-line pt-2.5">
                <span className="font-mono text-[9px] uppercase tracking-[0.1em] text-muted">
                  {section.metric}
                </span>
                <Icon
                  name="arrow-up-right"
                  size={13}
                  className="text-muted transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                />
              </div>
            </Link>
          ))}
        </div>
      </section>

      {error && (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-chili/25 bg-chili/[0.05] px-4 py-3 text-sm text-chili">
          <span>{error}</span>
          <Button variant="secondary" size="sm" onClick={() => setTick((value) => value + 1)}>
            Try again
          </Button>
        </div>
      )}

      <div className="mt-7 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {loading
          ? Array.from({ length: 4 }, (_, index) => (
              <Skeleton key={index} className="h-32 rounded-xl" />
            ))
          : cardConfig.map((card) => (
              <div
                key={card.key}
                className={`rounded-xl border p-5 ${
                  card.key === 'pendingOrders'
                    ? 'border-ink bg-ink text-paper'
                    : 'border-line bg-paper-2'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span
                    className={`font-mono text-[9px] uppercase tracking-[0.14em] ${
                      card.key === 'pendingOrders' ? 'text-paper/65' : 'text-muted'
                    }`}
                  >
                    {card.label}
                  </span>
                  <Icon
                    name={card.icon}
                    size={16}
                    className={card.key === 'pendingOrders' ? 'text-paper/50' : 'text-muted'}
                  />
                </div>
                <p className="mt-3 font-display text-[34px] font-medium leading-none tracking-[-0.03em]">
                  {values[card.key] ?? '—'}
                </p>
                <p
                  className={`mt-2 text-[10px] ${
                    card.key === 'pendingOrders' ? 'text-paper/65' : 'text-muted'
                  }`}
                >
                  {card.sub}
                </p>
              </div>
            ))}
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.5fr_1fr]">
        <section className="overflow-hidden rounded-xl border border-line bg-paper-2">
          <div className="flex items-center justify-between border-b border-line px-5 py-4">
            <div>
              <h2 className="font-display text-xl font-medium tracking-[-0.02em]">
                Recent orders
              </h2>
              <p className="mt-0.5 text-[11px] text-muted">Latest tickets across all customers</p>
            </div>
            <Link
              to="/admin/orders"
              className="text-[11px] font-medium text-ink underline underline-offset-4"
            >
              View all
            </Link>
          </div>

          {loading ? (
            <div className="space-y-2 p-4">
              {Array.from({ length: 4 }, (_, index) => (
                <Skeleton key={index} className="h-12 w-full" />
              ))}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[520px] text-left text-xs">
                <thead>
                  <tr className="border-b border-line font-mono text-[9px] uppercase tracking-[0.12em] text-muted">
                    <th className="px-5 py-2.5 font-medium">Order</th>
                    <th className="px-3 py-2.5 font-medium">Customer</th>
                    <th className="px-3 py-2.5 font-medium">Total</th>
                    <th className="px-3 py-2.5 font-medium">Status</th>
                    <th className="px-5 py-2.5 text-right font-medium">Time</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {stats?.recentOrders.map((order) => (
                    <tr key={order.id} className="transition-colors hover:bg-paper">
                      <td className="px-5 py-3">
                        <Link
                          to={`/admin/orders/${order.id}`}
                          className="font-mono text-[11px] text-ink underline-offset-4 hover:underline"
                        >
                          {order.orderNumber}
                        </Link>
                      </td>
                      <td className="px-3 py-3 text-ink">{order.customer?.name}</td>
                      <td className="px-3 py-3 font-mono text-ink">
                        {formatCurrency(order.total)}
                      </td>
                      <td className="px-3 py-3">
                        <StatusBadge status={order.status} />
                      </td>
                      <td className="px-5 py-3 text-right font-mono text-[10px] text-muted">
                        {formatTime(order.createdAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <div className="space-y-6">
          <section className="rounded-xl border border-line bg-paper-2 p-5">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-medium tracking-[-0.02em]">Low stock</h2>
              <Link
                to="/admin/menu"
                className="text-[10px] font-medium text-ink underline underline-offset-4"
              >
                Restock
              </Link>
            </div>

            {loading ? (
              <div className="mt-4 space-y-2">
                <Skeleton className="h-9 w-full" />
                <Skeleton className="h-9 w-full" />
              </div>
            ) : stats?.lowStock.length === 0 ? (
              <p className="mt-4 rounded-lg bg-paper p-3 text-xs text-muted">
                Every dish is stocked above five. Good.
              </p>
            ) : (
              <ul className="mt-3 space-y-2">
                {stats.lowStock.map((dish) => (
                  <li
                    key={dish.id}
                    className="flex items-center justify-between gap-3 rounded-lg border border-line bg-paper px-3 py-2"
                  >
                    <span className="min-w-0">
                      <span className="block truncate text-xs font-medium text-ink">
                        {dish.name}
                      </span>
                      <span className="text-[10px] text-muted">{dish.category}</span>
                    </span>
                    <span
                      className={`shrink-0 rounded-full px-2 py-0.5 font-mono text-[9px] ${
                        dish.stock === 0
                          ? 'bg-chili/10 text-chili'
                          : 'bg-saffron/15 text-[#7c5510]'
                      }`}
                    >
                      {dish.stock} left
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="rounded-xl border border-line bg-paper-2 p-5">
            <h2 className="font-display text-lg font-medium tracking-[-0.02em]">
              Moving fastest
            </h2>
            {loading ? (
              <Skeleton className="mt-4 h-24 w-full" />
            ) : (
              <ol className="mt-3 space-y-3">
                {stats?.topDishes.map((dish, index) => (
                  <li key={dish.name} className="flex items-center gap-3">
                    <span className="font-mono text-[10px] text-chili">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-xs font-medium text-ink">
                        {dish.name}
                      </span>
                      <span className="text-[10px] text-muted">{dish.qty} ordered</span>
                    </span>
                    <span className="font-mono text-[10px] text-ink">
                      {formatCurrency(dish.revenue)}
                    </span>
                  </li>
                ))}
              </ol>
            )}
          </section>
        </div>
      </div>
    </div>
  )
}

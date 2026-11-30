import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../../api/client.js'
import Button from '../../components/ui/Button.jsx'
import Icon from '../../components/ui/Icon.jsx'
import PageHeader from '../../components/ui/PageHeader.jsx'
import Skeleton from '../../components/ui/Skeleton.jsx'
import useDocumentTitle from '../../hooks/useDocumentTitle.js'
import { getErrorMessage } from '../../lib/errors.js'
import { formatCurrency, formatDate, initials } from '../../lib/format.js'

export default function AdminCustomers() {
  useDocumentTitle('Customers')
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [search, setSearch] = useState('')
  const [tick, setTick] = useState(0)

  useEffect(() => {
    let active = true
    setLoading(true)
    setError(null)

    api
      .get('/users')
      .then(({ data }) => {
        if (active) setUsers(data.items)
      })
      .catch((err) => {
        if (active) setError(getErrorMessage(err, 'Could not load customers.'))
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [tick])

  const customers = useMemo(
    () => users.filter((user) => user.role === 'customer'),
    [users],
  )

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase()
    if (!term) return customers
    return customers.filter((user) =>
      [user.name, user.email, user.phone].join(' ').toLowerCase().includes(term),
    )
  }, [customers, search])

  const totalOrders = customers.reduce((sum, user) => sum + user.orderCount, 0)
  const totalSpent = customers.reduce((sum, user) => sum + user.totalSpent, 0)

  return (
    <div>
      <PageHeader
        eyebrow="Console · Customers"
        title="The regulars"
        description="Every customer account, what they have ordered, and how much they have spent. Open a customer for their full details and order history."
        actions={
          <Button variant="secondary" size="sm" onClick={() => setTick((value) => value + 1)}>
            <Icon name="clock" size={14} />
            Refresh
          </Button>
        }
      />

      <div className="mt-7 grid gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-line bg-paper-2 p-5">
          <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-muted">Customers</p>
          <p className="mt-2 font-display text-3xl font-medium tracking-[-0.03em]">
            {loading ? '—' : customers.length}
          </p>
        </div>
        <div className="rounded-xl border border-line bg-paper-2 p-5">
          <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-muted">
            Orders placed
          </p>
          <p className="mt-2 font-display text-3xl font-medium tracking-[-0.03em]">
            {loading ? '—' : totalOrders}
          </p>
        </div>
        <div className="rounded-xl border border-line bg-paper-2 p-5">
          <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-muted">
            Lifetime value
          </p>
          <p className="mt-2 font-display text-3xl font-medium tracking-[-0.03em]">
            {loading ? '—' : formatCurrency(totalSpent)}
          </p>
        </div>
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
            placeholder="Name, email, or number…"
            className="field h-10 pl-9 text-sm"
            aria-label="Search customers"
          />
        </div>
        <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
          {loading ? 'Loading…' : `${filtered.length} accounts`}
        </span>
      </div>

      {error && (
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-chili/25 bg-chili/[0.05] px-4 py-3 text-sm text-chili">
          <span>{error}</span>
          <Button variant="secondary" size="sm" onClick={() => setTick((value) => value + 1)}>
            Try again
          </Button>
        </div>
      )}

      <div className="mt-5 overflow-hidden rounded-xl border border-line bg-paper-2">
        {loading ? (
          <div className="space-y-2 p-4">
            {Array.from({ length: 5 }, (_, index) => (
              <Skeleton key={index} className="h-14 w-full" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <p className="font-display text-xl">No accounts match.</p>
            <p className="mt-1 text-sm text-muted">Try a different name or email.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[620px] text-left text-xs">
              <thead>
                <tr className="border-b border-line font-mono text-[9px] uppercase tracking-[0.12em] text-muted">
                  <th className="px-4 py-3 font-medium">Account</th>
                  <th className="px-3 py-3 font-medium">Phone</th>
                  <th className="px-3 py-3 font-medium">Orders</th>
                  <th className="px-3 py-3 font-medium">Spent</th>
                  <th className="px-3 py-3 font-medium">Joined</th>
                  <th className="px-4 py-3 text-right font-medium">View</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {filtered.map((user) => (
                  <tr key={user.id} className="transition-colors hover:bg-paper">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <span className="grid size-9 shrink-0 place-items-center rounded-full bg-ink font-mono text-[10px] text-paper">
                          {initials(user.name)}
                        </span>
                        <div className="min-w-0">
                          <Link
                            to={`/admin/customers/${user.id}`}
                            className="truncate text-[13px] font-medium text-ink underline-offset-4 hover:underline"
                          >
                            {user.name}
                          </Link>
                          <p className="truncate text-[10px] text-muted">{user.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-3 font-mono text-[11px] text-muted">{user.phone}</td>
                    <td className="px-3 py-3 font-mono text-ink">{user.orderCount}</td>
                    <td className="px-3 py-3 font-mono text-ink">
                      {formatCurrency(user.totalSpent)}
                    </td>
                    <td className="px-4 py-3 text-right text-[10px] text-muted">
                      {formatDate(user.createdAt)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Link
                        to={`/admin/customers/${user.id}`}
                        className="inline-flex items-center gap-1 rounded-md border border-line-strong px-2.5 py-1.5 text-[10px] font-medium text-ink transition-colors hover:border-ink hover:bg-ink hover:text-paper"
                      >
                        Details
                        <Icon name="chevron-right" size={11} />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}

import { useEffect, useMemo, useState } from 'react'
import api from '../../api/client.js'
import Button from '../../components/ui/Button.jsx'
import Icon from '../../components/ui/Icon.jsx'
import PageHeader from '../../components/ui/PageHeader.jsx'
import Skeleton from '../../components/ui/Skeleton.jsx'
import StatusBadge from '../../components/ui/StatusBadge.jsx'
import useDocumentTitle from '../../hooks/useDocumentTitle.js'
import { ORDER_STATUS, REPORT_RANGES, REPORT_TYPES } from '../../lib/constants.js'
import { getErrorMessage } from '../../lib/errors.js'
import { formatCurrency, formatDate, formatDateTime } from '../../lib/format.js'
import { toast } from '../../store/toastStore.js'

function formatValue(value, format) {
  if (format === 'currency') return formatCurrency(value)
  if (format === 'number') return Number(value || 0).toLocaleString('en-PH')
  if (format === 'date') return formatDate(value)
  if (format === 'datetime') return formatDateTime(value)
  return String(value ?? '—')
}

function cellContent(row, column) {
  const value = row[column.key]
  if (column.format === 'status') return <StatusBadge status={value} />
  if (column.format === 'mono') {
    return <span className="font-mono text-[11px]">{value}</span>
  }
  return formatValue(value, column.format)
}

function rawValue(value, format) {
  if (format === 'currency') return Number(value || 0).toFixed(2)
  if (format === 'number') return String(Number(value || 0))
  if (format === 'date') return formatDate(value)
  if (format === 'datetime') return formatDateTime(value)
  if (format === 'status') return ORDER_STATUS[value]?.label ?? value
  return String(value ?? '')
}

function csvCell(value) {
  return `"${String(value).replaceAll('"', '""')}"`
}

export default function AdminReports() {
  useDocumentTitle('Reports')
  const [type, setType] = useState('sales')
  const [range, setRange] = useState('daily')
  const [report, setReport] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [tick, setTick] = useState(0)

  useEffect(() => {
    let active = true
    setLoading(true)
    setError(null)

    api
      .get('/admin/reports', { params: { type, range } })
      .then(({ data }) => {
        if (active) setReport(data.report)
      })
      .catch((err) => {
        if (active) setError(getErrorMessage(err, 'Could not generate this report.'))
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [type, range, tick])

  const activeType = useMemo(
    () => REPORT_TYPES.find((entry) => entry.id === type) ?? REPORT_TYPES[0],
    [type],
  )
  const activeRange = useMemo(
    () => REPORT_RANGES.find((entry) => entry.id === range) ?? REPORT_RANGES[0],
    [range],
  )

  const hasRows = Boolean(report?.rows.length)
  const canWiden = range !== 'yearly'

  function exportCsv() {
    if (!report || !report.rows.length) return
    const header = report.columns.map((column) => csvCell(column.label)).join(',')
    const lines = report.rows.map((row) =>
      report.columns
        .map((column) => csvCell(rawValue(row[column.key], column.format)))
        .join(','),
    )
    const name = `fos-${report.type}-${report.range}-${new Date().toISOString().slice(0, 10)}.csv`
    const blob = new Blob([`\uFEFF${[header, ...lines].join('\r\n')}`], {
      type: 'text/csv;charset=utf-8',
    })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = name
    document.body.appendChild(link)
    link.click()
    link.remove()
    URL.revokeObjectURL(url)
    toast.success('Report exported', `${name} is in your downloads.`)
  }

  function printReport() {
    if (!report) return
    window.print()
  }

  return (
    <div>
      <PageHeader
        className="print:hidden"
        eyebrow="Console · Reports"
        title="The books"
        description="Pull sales, order, best-seller, and history reports by day, week, month, or year. Export a CSV or print a clean copy for the end-of-day folder."
        actions={
          <>
            <Button
              variant="secondary"
              size="sm"
              onClick={exportCsv}
              disabled={!hasRows || loading}
            >
              <Icon name="download" size={14} />
              Export CSV
            </Button>
            <Button size="sm" onClick={printReport} disabled={!hasRows || loading}>
              <Icon name="printer" size={14} />
              Print
            </Button>
          </>
        }
      />

      <div className="mt-7 print:hidden">
        <div className="flex items-baseline justify-between gap-4">
          <p className="eyebrow">1 · Choose a report</p>
          <span className="font-mono text-[9px] uppercase tracking-[0.12em] text-muted">
            source · orders database
          </span>
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2 lg:grid-cols-4">
          {REPORT_TYPES.map((entry) => {
            const active = entry.id === type
            return (
              <button
                key={entry.id}
                type="button"
                onClick={() => setType(entry.id)}
                aria-pressed={active}
                className={`rounded-xl border p-4 text-left transition-colors ${
                  active
                    ? 'border-ink bg-ink text-paper'
                    : 'border-line bg-paper-2 text-ink hover:border-line-strong hover:bg-cream'
                }`}
              >
                <div className="flex items-center justify-between">
                  <Icon
                    name={entry.icon}
                    size={17}
                    className={active ? 'text-chili' : 'text-muted'}
                  />
                  <span
                    className={`font-mono text-[9px] uppercase tracking-[0.12em] ${
                      active ? 'text-paper/60' : 'text-muted'
                    }`}
                  >
                    {entry.short}
                  </span>
                </div>
                <p className="mt-3 text-[13px] font-medium leading-tight">{entry.label}</p>
                <p
                  className={`mt-1 text-[10px] leading-relaxed ${
                    active ? 'text-paper/65' : 'text-muted'
                  }`}
                >
                  {entry.blurb}
                </p>
              </button>
            )
          })}
        </div>

        <div className="mt-5 flex flex-col gap-3 rounded-xl border border-line bg-paper-2 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="eyebrow">2 · Select a date range</p>
            <p className="mt-1 text-xs text-muted">
              {activeRange.label} · {activeRange.hint}
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Report date range">
            {REPORT_RANGES.map((entry) => (
              <button
                key={entry.id}
                type="button"
                onClick={() => setRange(entry.id)}
                aria-pressed={entry.id === range}
                className={`rounded-full border px-3.5 py-1.5 text-[12px] transition-colors ${
                  entry.id === range
                    ? 'border-ink bg-ink text-paper'
                    : 'border-line-strong text-muted hover:border-ink hover:text-ink'
                }`}
              >
                {entry.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {error && (
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-chili/25 bg-chili/[0.05] px-4 py-3 text-sm text-chili print:hidden">
          <span>{error}</span>
          <Button variant="secondary" size="sm" onClick={() => setTick((value) => value + 1)}>
            Try again
          </Button>
        </div>
      )}

      {loading ? (
        <div className="mt-6 print:hidden">
          <Skeleton className="h-36 rounded-xl" />
          <Skeleton className="mt-4 h-72 rounded-xl" />
        </div>
      ) : !hasRows ? (
        <div className="mt-6 rounded-xl border border-saffron/60 bg-saffron/10 p-8 text-center print:hidden">
          <span className="mx-auto grid size-12 place-items-center rounded-full bg-paper-2 text-[#b8862a]">
            <Icon name="search" size={20} />
          </span>
          <h2 className="mt-4 font-display text-2xl tracking-[-0.02em]">No records available</h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[#7c5510]">
            There is nothing in the database for the {activeRange.label.toLowerCase()} range. Try a
            wider period before generating the {activeType.label.toLowerCase()}.
          </p>
          {canWiden && (
            <Button className="mt-5" size="sm" onClick={() => setRange('yearly')}>
              Widen to this year
            </Button>
          )}
        </div>
      ) : (
        <article className="print-sheet mt-6 overflow-hidden rounded-xl border border-line bg-paper-2">
          <header className="border-b border-line px-5 py-5 sm:px-7">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-chili">
                  fos. kitchen console · internal
                </p>
                <h2 className="mt-2 font-display text-[clamp(1.7rem,3.4vw,2.3rem)] leading-none tracking-[-0.035em]">
                  {activeType.label}
                </h2>
                <p className="mt-2 text-xs text-muted">
                  {report.label} · {formatDate(report.from)} – {formatDate(report.to)}
                </p>
              </div>
              <div className="text-left sm:text-right">
                <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-muted">
                  Generated
                </p>
                <p className="mt-1 font-mono text-[10px] text-ink">
                  {formatDateTime(report.generatedAt)}
                </p>
                <p className="mt-1 font-mono text-[9px] text-muted">
                  {report.rows.length} row{report.rows.length === 1 ? '' : 's'} · {report.rangeLabel}
                </p>
              </div>
            </div>
          </header>

          <div className="grid gap-px border-b border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
            {report.summary.map((item) => (
              <div key={item.key} className="bg-paper-2 px-5 py-4">
                <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-muted">
                  {item.label}
                </p>
                <p className="mt-1.5 font-display text-[26px] font-medium leading-none tracking-[-0.03em]">
                  {formatValue(item.value, item.format)}
                </p>
              </div>
            ))}
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] text-left text-xs">
              <thead>
                <tr className="border-b border-line font-mono text-[9px] uppercase tracking-[0.12em] text-muted">
                  {report.columns.map((column) => (
                    <th
                      key={column.key}
                      className={`whitespace-nowrap px-5 py-3 font-medium ${
                        column.align === 'right' ? 'text-right' : ''
                      }`}
                    >
                      {column.label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {report.rows.map((row, index) => (
                  <tr
                    key={`${report.type}-${index}-${row.orderNumber ?? row.date ?? row.dish ?? ''}`}
                    className="transition-colors hover:bg-paper"
                  >
                    {report.columns.map((column) => (
                      <td
                        key={column.key}
                        className={`px-5 py-3 ${
                          column.align === 'right'
                            ? 'text-right font-mono text-ink'
                            : 'text-ink'
                        }`}
                      >
                        {cellContent(row, column)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-line px-5 py-3 font-mono text-[9px] uppercase tracking-[0.12em] text-muted">
            <span>fos. · end-of-day report</span>
            <span>Mock dataset · localStorage</span>
          </footer>
        </article>
      )}
    </div>
  )
}

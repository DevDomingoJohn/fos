import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import api from '../../api/client.js'
import Button from '../../components/ui/Button.jsx'
import EmptyState from '../../components/ui/EmptyState.jsx'
import { Field, Textarea } from '../../components/ui/Field.jsx'
import Icon from '../../components/ui/Icon.jsx'
import Modal from '../../components/ui/Modal.jsx'
import Skeleton from '../../components/ui/Skeleton.jsx'
import StatusBadge from '../../components/ui/StatusBadge.jsx'
import { useOrder } from '../../hooks/useOrder.js'
import useDocumentTitle from '../../hooks/useDocumentTitle.js'
import { ORDER_STATUS, STATUS_TRANSITIONS } from '../../lib/constants.js'
import { getErrorMessage } from '../../lib/errors.js'
import { formatCurrency, formatDateTime } from '../../lib/format.js'
import { toast } from '../../store/toastStore.js'

const actionLabels = {
  preparing: 'Start preparing',
  out_for_delivery: 'Send out for delivery',
  delivered: 'Mark as delivered',
  cancelled: 'Cancel order',
  rejected: 'Reject order',
}

const actionHints = {
  preparing: 'The kitchen has accepted the ticket.',
  out_for_delivery: 'Assigns a rider and lets the customer track it.',
  delivered: 'Closes the order and unlocks reviews.',
  cancelled: 'Returns the stock to the menu.',
  rejected: 'Returns the stock and tells the customer why.',
}

const paymentLabels = { cod: 'Cash on delivery', gcash: 'GCash', card: 'Card' }

export default function AdminOrderDetail() {
  const { id } = useParams()
  const { order, setOrder, loading, error, reload } = useOrder(id)
  const [busy, setBusy] = useState(null)
  const [reasonModal, setReasonModal] = useState({ open: false, target: null })
  const [reason, setReason] = useState('')
  const [reasonError, setReasonError] = useState('')

  useDocumentTitle(order ? `${order.orderNumber} · Admin` : 'Order · Admin')

  async function moveStatus(target, reasonText) {
    setBusy(target)
    try {
      const { data } = await api.patch(`/orders/${order.id}/status`, {
        status: target,
        ...(reasonText ? { reason: reasonText } : {}),
      })
      setOrder(data.order)
      setReasonModal({ open: false, target: null })
      setReason('')
      toast.success('Order updated', `${data.order.orderNumber} is now ${ORDER_STATUS[target].label}.`)
    } catch (err) {
      const message = getErrorMessage(err, 'Could not update the order.')
      if (reasonModal.open) setReasonError(message)
      else toast.error('Could not update order', message)
    } finally {
      setBusy(null)
    }
  }

  function handleAction(target) {
    if (['cancelled', 'rejected'].includes(target)) {
      setReason('')
      setReasonError('')
      setReasonModal({ open: true, target })
      return
    }
    moveStatus(target)
  }

  function submitReason() {
    if (!reason.trim()) {
      setReasonError('Add a short reason the customer can read.')
      return
    }
    moveStatus(reasonModal.target, reason.trim())
  }

  if (loading) {
    return (
      <div>
        <Skeleton className="h-4 w-28" />
        <Skeleton className="mt-5 h-10 w-1/2" />
        <div className="mt-8 grid gap-6 lg:grid-cols-[1.4fr_0.8fr]">
          <Skeleton className="h-80 rounded-xl" />
          <Skeleton className="h-56 rounded-xl" />
        </div>
      </div>
    )
  }

  if (error || !order) {
    return (
      <EmptyState
        icon="receipt"
        title="Order not found"
        description={error ?? 'It may have been removed.'}
      >
        <Button to="/admin/orders">Back to orders</Button>
      </EmptyState>
    )
  }

  const nextStatuses = STATUS_TRANSITIONS[order.status] ?? []

  return (
    <div>
      <Link
        to="/admin/orders"
        className="group inline-flex items-center gap-2 text-xs text-muted transition-colors hover:text-ink"
      >
        <Icon
          name="arrow-left"
          size={14}
          className="transition-transform group-hover:-translate-x-0.5"
        />
        All orders
      </Link>

      <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Console · Order</p>
          <div className="mt-2 flex flex-wrap items-center gap-3">
            <h1 className="font-mono text-[clamp(1.8rem,4vw,2.5rem)] tracking-[-0.03em]">
              {order.orderNumber}
            </h1>
            <StatusBadge status={order.status} />
          </div>
          <p className="mt-1.5 text-xs text-muted">
            {order.customer?.name} · {formatDateTime(order.createdAt)} ·{' '}
            {formatCurrency(order.total)}
          </p>
        </div>
        <Button variant="secondary" size="sm" onClick={reload}>
          <Icon name="clock" size={14} />
          Refresh
        </Button>
      </div>

      <div className="mt-7 grid gap-6 lg:grid-cols-[1.4fr_0.8fr] lg:items-start">
        <div className="min-w-0 space-y-6">
          <section className="overflow-hidden rounded-xl border border-line bg-paper-2">
            <div className="border-b border-line px-5 py-4">
              <h2 className="font-display text-xl font-medium tracking-[-0.02em]">Items</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[480px] text-left text-xs">
                <thead>
                  <tr className="border-b border-line font-mono text-[9px] uppercase tracking-[0.12em] text-muted">
                    <th className="px-5 py-2.5 font-medium">Dish</th>
                    <th className="px-3 py-2.5 font-medium">Qty</th>
                    <th className="px-3 py-2.5 font-medium">Price</th>
                    <th className="px-5 py-2.5 text-right font-medium">Line total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {order.items.map((line) => (
                    <tr key={line.menuItemId}>
                      <td className="px-5 py-3 text-ink">{line.name}</td>
                      <td className="px-3 py-3 font-mono text-muted">{line.qty}</td>
                      <td className="px-3 py-3 font-mono text-muted">
                        {formatCurrency(line.price)}
                      </td>
                      <td className="px-5 py-3 text-right font-mono text-ink">
                        {formatCurrency(line.price * line.qty)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <dl className="space-y-2 border-t border-line px-5 py-4 text-xs">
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
          </section>

          <section className="rounded-xl border border-line bg-paper-2 p-5">
            <h2 className="font-display text-xl font-medium tracking-[-0.02em]">History</h2>
            <ol className="mt-4 space-y-3">
              {order.statusHistory.map((entry) => (
                <li key={`${entry.status}-${entry.at}`} className="flex gap-3 text-xs">
                  <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-line-strong" />
                  <div className="min-w-0">
                    <p className="font-medium text-ink">
                      {ORDER_STATUS[entry.status]?.label ?? entry.status}
                    </p>
                    <p className="font-mono text-[10px] text-muted">
                      {formatDateTime(entry.at)}
                    </p>
                    {entry.note && (
                      <p className="mt-0.5 text-[11px] leading-relaxed text-muted">
                        “{entry.note}”
                      </p>
                    )}
                  </div>
                </li>
              ))}
            </ol>
          </section>
        </div>

        <div className="space-y-4 lg:sticky lg:top-24">
          <section className="rounded-xl border border-line bg-paper-2 p-5">
            <p className="eyebrow">Next action</p>
            {nextStatuses.length === 0 ? (
              <p className="mt-3 rounded-lg bg-paper p-3 text-xs leading-relaxed text-muted">
                This order is closed. No further actions are available.
              </p>
            ) : (
              <div className="mt-3 space-y-2">
                {nextStatuses.map((target) => {
                  const danger = ['cancelled', 'rejected'].includes(target)
                  return (
                    <div key={target}>
                      <Button
                        variant={danger ? 'danger' : target === 'delivered' ? 'primary' : 'secondary'}
                        size="sm"
                        full
                        loading={busy === target}
                        disabled={Boolean(busy) && busy !== target}
                        onClick={() => handleAction(target)}
                      >
                        {actionLabels[target]}
                      </Button>
                      <p className="mt-1 px-1 text-[10px] leading-relaxed text-muted">
                        {actionHints[target]}
                      </p>
                    </div>
                  )
                })}
              </div>
            )}
          </section>

          <section className="rounded-xl border border-line bg-paper-2 p-5">
            <p className="eyebrow">Customer</p>
            <p className="mt-2 text-sm font-medium text-ink">{order.customer?.name}</p>
            <p className="text-xs text-muted">{order.customer?.email}</p>
            <a
              href={`tel:${order.customer?.phone}`}
              className="mt-2 inline-flex items-center gap-1.5 font-mono text-[11px] text-ink underline underline-offset-4"
            >
              <Icon name="phone" size={12} />
              {order.customer?.phone}
            </a>
          </section>

          <section className="rounded-xl border border-line bg-paper-2 p-5 text-xs">
            <p className="eyebrow">Delivery</p>
            <p className="mt-2 flex items-start gap-2 leading-relaxed text-ink">
              <Icon name="pin" size={14} className="mt-0.5 shrink-0 text-muted" />
              {order.delivery.address}
            </p>
            <p className="mt-2 flex items-center gap-2 text-ink">
              <Icon name="phone" size={14} className="shrink-0 text-muted" />
              {order.delivery.contact}
            </p>
            <p className="mt-2 flex items-center gap-2 text-ink">
              <Icon
                name={order.delivery.paymentMethod === 'cod' ? 'cash' : 'card'}
                size={14}
                className="shrink-0 text-muted"
              />
              {paymentLabels[order.delivery.paymentMethod]}
            </p>
            {order.delivery.notes && (
              <p className="mt-3 rounded-lg bg-paper p-2.5 text-[11px] leading-relaxed text-muted">
                “{order.delivery.notes}”
              </p>
            )}
          </section>

          {order.rider && (
            <section className="rounded-xl border border-line bg-paper-2 p-5">
              <p className="eyebrow">Rider</p>
              <p className="mt-2 text-sm font-medium text-ink">{order.rider.name}</p>
              <p className="text-[10px] text-muted">{order.rider.vehicle}</p>
              <p className="mt-1 font-mono text-[11px] text-ink">{order.rider.phone}</p>
            </section>
          )}
        </div>
      </div>

      <Modal
        open={reasonModal.open}
        onClose={() => setReasonModal({ open: false, target: null })}
        title={reasonModal.target === 'rejected' ? 'Reject this order?' : 'Cancel this order?'}
        description="The customer sees this reason on their tracking page."
        size="sm"
        footer={
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setReasonModal({ open: false, target: null })}>
              Back
            </Button>
            <Button
              variant="danger"
              loading={busy === reasonModal.target}
              onClick={submitReason}
            >
              {reasonModal.target === 'rejected' ? 'Reject order' : 'Cancel order'}
            </Button>
          </div>
        }
      >
        <Field label="Reason" htmlFor="status-reason" error={reasonError} required>
          <Textarea
            id="status-reason"
            rows={3}
            value={reason}
            onChange={(event) => {
              setReason(event.target.value)
              setReasonError('')
            }}
            error={reasonError}
            placeholder="e.g. One of the dishes ran out before we could start."
            maxLength={200}
          />
        </Field>
      </Modal>
    </div>
  )
}

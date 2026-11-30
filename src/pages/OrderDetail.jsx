import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import api from '../api/client.js'
import Button from '../components/ui/Button.jsx'
import EmptyState from '../components/ui/EmptyState.jsx'
import { Field, Select, Textarea } from '../components/ui/Field.jsx'
import Icon from '../components/ui/Icon.jsx'
import Modal from '../components/ui/Modal.jsx'
import Skeleton from '../components/ui/Skeleton.jsx'
import StatusBadge from '../components/ui/StatusBadge.jsx'
import { StarInput, Stars } from '../components/ui/StarRating.jsx'
import { useOrder } from '../hooks/useOrder.js'
import useDocumentTitle from '../hooks/useDocumentTitle.js'
import {
  CANCEL_REASONS,
  ORDER_STATUS,
  ORDER_STATUS_ORDER,
  REVIEW_RATING_LABELS,
} from '../lib/constants.js'
import { getErrorMessage } from '../lib/errors.js'
import { formatCurrency, formatDateTime, formatTime } from '../lib/format.js'
import { hasErrors, validateReview } from '../lib/validation.js'
import { toast } from '../store/toastStore.js'

const paymentLabels = { cod: 'Cash on delivery', gcash: 'GCash', card: 'Card' }

function TrackingTimeline({ order }) {
  const currentIndex = ORDER_STATUS_ORDER.indexOf(order.status)

  return (
    <ol className="mt-5">
      {ORDER_STATUS_ORDER.map((status, index) => {
        const entry = [...order.statusHistory].reverse().find((item) => item.status === status)
        const done = index <= currentIndex
        const current = index === currentIndex
        const meta = ORDER_STATUS[status]

        return (
          <li key={status} className="flex gap-4">
            <div className="flex flex-col items-center">
              <span
                className={`mt-1 grid size-6 shrink-0 place-items-center rounded-full border ${
                  done
                    ? current
                      ? 'border-chili bg-chili text-white'
                      : 'border-ink bg-ink text-paper'
                    : 'border-line-strong bg-paper text-muted'
                }`}
              >
                {done && !current ? (
                  <Icon name="check" size={11} strokeWidth={2.4} />
                ) : (
                  <span className={`size-1.5 rounded-full ${current ? 'bg-white' : 'bg-line-strong'}`} />
                )}
              </span>
              {index < ORDER_STATUS_ORDER.length - 1 && (
                <span className={`my-1 w-px flex-1 ${index < currentIndex ? 'bg-ink' : 'bg-line'}`} />
              )}
            </div>
            <div className={`pb-6 ${index === ORDER_STATUS_ORDER.length - 1 ? 'pb-0' : ''}`}>
              <div className="flex flex-wrap items-baseline gap-x-2.5">
                <p className={`text-sm font-medium ${done ? 'text-ink' : 'text-muted'}`}>
                  {meta.label}
                </p>
                {entry && (
                  <span className="font-mono text-[10px] text-muted">{formatTime(entry.at)}</span>
                )}
                {current && (
                  <span className="rounded-full bg-chili/10 px-1.5 py-0.5 font-mono text-[8px] uppercase tracking-[0.1em] text-chili">
                    Now
                  </span>
                )}
              </div>
              <p className={`mt-1 text-xs leading-relaxed ${done ? 'text-muted' : 'text-muted/60'}`}>
                {meta.description}
              </p>
            </div>
          </li>
        )
      })}
    </ol>
  )
}

export default function OrderDetail() {
  const { id } = useParams()
  const { order, setOrder, loading, error, reload } = useOrder(id)

  const [cancelOpen, setCancelOpen] = useState(false)
  const [reason, setReason] = useState(CANCEL_REASONS[0])
  const [cancelling, setCancelling] = useState(false)

  const [rating, setRating] = useState(0)
  const [comment, setComment] = useState('')
  const [reviewErrors, setReviewErrors] = useState({})
  const [submittingReview, setSubmittingReview] = useState(false)

  useDocumentTitle(order ? `Order ${order.orderNumber}` : 'Order tracking')

  async function handleCancel() {
    setCancelling(true)
    try {
      const { data } = await api.patch(`/orders/${order.id}/cancel`, { reason })
      setOrder(data.order)
      setCancelOpen(false)
      toast.success('Order cancelled', 'The kitchen has been notified and stock was returned.')
    } catch (err) {
      toast.error('Could not cancel', getErrorMessage(err, 'Please try again.'))
    } finally {
      setCancelling(false)
    }
  }

  async function handleReview(event) {
    event.preventDefault()
    const nextErrors = validateReview({ rating, comment })
    setReviewErrors(nextErrors)
    if (hasErrors(nextErrors)) return

    setSubmittingReview(true)
    try {
      const { data } = await api.post(`/orders/${order.id}/review`, { rating, comment })
      setOrder(data.order)
      toast.success('Review saved', 'Thanks for telling us how it went.')
    } catch (err) {
      toast.error('Could not save review', getErrorMessage(err, 'Please try again.'))
    } finally {
      setSubmittingReview(false)
    }
  }

  if (loading) {
    return (
      <div className="mx-auto w-full max-w-5xl px-5 py-12 sm:px-8">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="mt-6 h-10 w-1/2" />
        <div className="mt-8 grid gap-6 lg:grid-cols-[1.4fr_0.85fr]">
          <Skeleton className="h-80 rounded-xl" />
          <Skeleton className="h-64 rounded-xl" />
        </div>
      </div>
    )
  }

  if (error || !order) {
    return (
      <div className="mx-auto w-full max-w-3xl px-5 py-14 sm:px-8">
        <EmptyState
          icon="receipt"
          title="Order not found"
          description={error ?? 'This order may belong to another account.'}
        >
          <Button to="/orders">Back to my orders</Button>
        </EmptyState>
      </div>
    )
  }

  const canCancel = ['pending', 'preparing'].includes(order.status)
  const isCancelled = ['cancelled', 'rejected'].includes(order.status)
  const canReview = order.status === 'delivered' && !order.review

  return (
    <div className="mx-auto w-full max-w-5xl px-5 pb-8 pt-8 sm:px-8 lg:pt-12">
      <Link
        to="/orders"
        className="group inline-flex items-center gap-2 text-xs text-muted transition-colors hover:text-ink"
      >
        <Icon
          name="arrow-left"
          size={14}
          className="transition-transform group-hover:-translate-x-0.5"
        />
        All orders
      </Link>

      <div className="mt-5 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Order tracking</p>
          <div className="mt-2 flex flex-wrap items-center gap-3">
            <h1 className="font-mono text-[clamp(1.8rem,4.5vw,2.6rem)] tracking-[-0.03em] text-ink">
              {order.orderNumber}
            </h1>
            <StatusBadge status={order.status} />
          </div>
          <p className="mt-1.5 text-xs text-muted">
            Placed {formatDateTime(order.createdAt)} · {formatCurrency(order.total)}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" size="sm" onClick={reload}>
            <Icon name="clock" size={14} />
            Refresh status
          </Button>
          {canCancel && (
            <Button variant="danger" size="sm" onClick={() => setCancelOpen(true)}>
              Cancel order
            </Button>
          )}
          {canReview && (
            <Button size="sm" onClick={() => document.getElementById('review')?.scrollIntoView({ behavior: 'smooth' })}>
              Rate order
            </Button>
          )}
        </div>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1.4fr_0.85fr] lg:items-start">
        <div className="space-y-6">
          <section className="rounded-xl border border-line bg-paper-2 p-5 sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-display text-xl font-medium tracking-[-0.02em]">
                {isCancelled ? 'What happened' : 'Live status'}
              </h2>
              <span className="font-mono text-[9px] uppercase tracking-[0.12em] text-muted">
                {isCancelled ? 'Closed' : ORDER_STATUS[order.status].label}
              </span>
            </div>

            {isCancelled ? (
              <div className="mt-5">
                <div className="rounded-lg border border-line bg-paper p-4">
                  <p className="text-sm font-medium text-ink">
                    {ORDER_STATUS[order.status].label}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-muted">
                    {order.cancelReason || 'No reason was provided.'}
                  </p>
                </div>
                <ul className="mt-4 space-y-3">
                  {order.statusHistory.map((entry) => (
                    <li key={`${entry.status}-${entry.at}`} className="flex gap-3 text-xs">
                      <span className="mt-1 size-1.5 shrink-0 rounded-full bg-line-strong" />
                      <div>
                        <p className="font-medium text-ink">{ORDER_STATUS[entry.status]?.label ?? entry.status}</p>
                        <p className="text-[10px] text-muted">{formatDateTime(entry.at)}</p>
                        {entry.note && <p className="mt-0.5 text-muted">“{entry.note}”</p>}
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            ) : (
              <TrackingTimeline order={order} />
            )}
          </section>

          {order.rider && (
            <section className="rounded-xl border border-line bg-paper-2 p-5 sm:p-6">
              <div className="flex items-center gap-2">
                <Icon name="bike" size={17} className="text-chili" />
                <h2 className="font-display text-xl font-medium tracking-[-0.02em]">
                  Your rider
                </h2>
              </div>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-medium text-ink">{order.rider.name}</p>
                  <p className="mt-0.5 font-mono text-[10px] text-muted">{order.rider.vehicle}</p>
                </div>
                <a
                  href={`tel:${order.rider.phone}`}
                  className="inline-flex items-center gap-2 rounded-lg border border-line-strong px-3 py-2 text-xs font-medium text-ink transition-colors hover:border-ink"
                >
                  <Icon name="phone" size={13} />
                  {order.rider.phone}
                </a>
              </div>
            </section>
          )}

          <section className="rounded-xl border border-line bg-paper-2 p-5 sm:p-6">
            <h2 className="font-display text-xl font-medium tracking-[-0.02em]">Order details</h2>
            <ul className="mt-4 divide-y divide-line">
              {order.items.map((line) => (
                <li key={line.menuItemId} className="flex items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm text-ink">{line.name}</p>
                    <p className="mt-0.5 font-mono text-[10px] text-muted">
                      {line.qty} × {formatCurrency(line.price)}
                    </p>
                  </div>
                  <span className="shrink-0 font-mono text-xs text-ink">
                    {formatCurrency(line.qty * line.price)}
                  </span>
                </li>
              ))}
            </ul>
            <dl className="mt-2 space-y-2 border-t border-line pt-4 text-xs">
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

          {order.status === 'delivered' && (
            <section
              id="review"
              className="scroll-mt-24 rounded-xl border border-line bg-paper-2 p-5 sm:p-6"
            >
              <h2 className="font-display text-xl font-medium tracking-[-0.02em]">
                {order.review ? 'Your review' : 'How was it?'}
              </h2>

              {order.review ? (
                <div className="mt-4">
                  <Stars value={order.review.rating} size={18} />
                  <p className="mt-2 text-sm leading-relaxed text-ink">
                    {order.review.comment || 'No comment left.'}
                  </p>
                  <p className="mt-2 font-mono text-[10px] text-muted">
                    {formatDateTime(order.review.createdAt)}
                  </p>
                </div>
              ) : (
                <form onSubmit={handleReview} className="mt-4 space-y-4" noValidate>
                  <div>
                    <p className="text-[13px] font-medium text-ink">Your rating</p>
                    <div className="mt-1.5">
                      <StarInput
                        value={rating}
                        onChange={(value) => {
                          setRating(value)
                          setReviewErrors((current) => ({ ...current, rating: undefined }))
                        }}
                        error={reviewErrors.rating}
                      />
                      <p className="mt-1 h-4 text-[11px] text-muted">
                        {rating ? REVIEW_RATING_LABELS[rating] : 'Tap a star to rate your meal.'}
                      </p>
                    </div>
                  </div>

                  <Field
                    label="Comment"
                    htmlFor="review-comment"
                    error={reviewErrors.comment}
                    hint={`${comment.length}/300`}
                  >
                    <Textarea
                      id="review-comment"
                      rows={3}
                      value={comment}
                      onChange={(event) => {
                        setComment(event.target.value)
                        setReviewErrors((current) => ({ ...current, comment: undefined }))
                      }}
                      error={reviewErrors.comment}
                      placeholder="What stood out? Anything the kitchen should know?"
                      maxLength={300}
                    />
                  </Field>

                  <Button type="submit" loading={submittingReview}>
                    Submit review
                  </Button>
                </form>
              )}
            </section>
          )}
        </div>

        <aside className="space-y-4 lg:sticky lg:top-24">
          <div className="rounded-xl border border-line bg-paper-2 p-5">
            <p className="eyebrow">Delivering to</p>
            <p className="mt-2 flex items-start gap-2 text-sm leading-relaxed text-ink">
              <Icon name="pin" size={15} className="mt-0.5 shrink-0 text-muted" />
              {order.delivery.address}
            </p>
            <p className="mt-2 flex items-center gap-2 text-sm text-ink">
              <Icon name="phone" size={15} className="shrink-0 text-muted" />
              {order.delivery.contact}
            </p>
            <p className="mt-2 flex items-center gap-2 text-sm text-ink">
              <Icon name={order.delivery.paymentMethod === 'cod' ? 'cash' : 'card'} size={15} className="shrink-0 text-muted" />
              {paymentLabels[order.delivery.paymentMethod]}
            </p>
            {order.delivery.notes && (
              <p className="mt-3 rounded-lg bg-paper p-3 text-xs leading-relaxed text-muted">
                “{order.delivery.notes}”
              </p>
            )}
          </div>

          <div className="rounded-xl border border-line bg-paper-2 p-5">
            <p className="eyebrow">Order number</p>
            <p className="mt-1.5 font-mono text-sm text-ink">{order.orderNumber}</p>
            <p className="mt-4 eyebrow">Placed</p>
            <p className="mt-1.5 text-sm text-ink">{formatDateTime(order.createdAt)}</p>
            {order.status === 'delivered' && (
              <>
                <p className="mt-4 eyebrow">Delivered</p>
                <p className="mt-1.5 text-sm text-ink">
                  {formatDateTime(
                    [...order.statusHistory].reverse().find((entry) => entry.status === 'delivered')?.at,
                  )}
                </p>
              </>
            )}
          </div>

          <div className="rounded-xl border border-line bg-paper-2 p-5 text-xs leading-relaxed text-muted">
            <p className="flex items-center gap-2 font-medium text-ink">
              <Icon name="info" size={15} />
              Need help?
            </p>
            <p className="mt-2">
              Call the kitchen at{' '}
              <a href="tel:09170000000" className="font-medium text-ink underline underline-offset-4">
                0917 000 0000
              </a>{' '}
              and mention {order.orderNumber}.
            </p>
          </div>
        </aside>
      </div>

      <Modal
        open={cancelOpen}
        onClose={() => setCancelOpen(false)}
        title="Cancel this order?"
        description="The kitchen stops preparing it and the stock goes back to the menu."
        footer={
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setCancelOpen(false)}>
              Keep order
            </Button>
            <Button variant="danger" loading={cancelling} onClick={handleCancel}>
              Cancel order
            </Button>
          </div>
        }
      >
        <Field label="Reason" htmlFor="cancel-reason">
          <Select
            id="cancel-reason"
            value={reason}
            onChange={(event) => setReason(event.target.value)}
          >
            {CANCEL_REASONS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </Select>
        </Field>
        <p className="mt-3 text-xs leading-relaxed text-muted">
          You can only cancel while the order is pending or being prepared.
        </p>
      </Modal>
    </div>
  )
}

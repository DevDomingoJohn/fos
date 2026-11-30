import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import api from '../api/client.js'
import DishCard from '../components/menu/DishCard.jsx'
import Button from '../components/ui/Button.jsx'
import DishImage from '../components/ui/DishImage.jsx'
import EmptyState from '../components/ui/EmptyState.jsx'
import Icon from '../components/ui/Icon.jsx'
import QuantityStepper from '../components/ui/QuantityStepper.jsx'
import Skeleton from '../components/ui/Skeleton.jsx'
import { useMenu } from '../hooks/useMenu.js'
import useDocumentTitle from '../hooks/useDocumentTitle.js'
import { MAX_QTY } from '../lib/constants.js'
import { getErrorMessage } from '../lib/errors.js'
import { formatCurrency } from '../lib/format.js'
import { useCartStore } from '../store/cartStore.js'
import { toast } from '../store/toastStore.js'

export default function DishDetail() {
  const { id } = useParams()
  const [dish, setDish] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [qty, setQty] = useState(1)
  const [added, setAdded] = useState(false)
  const addItem = useCartStore((state) => state.addItem)

  const related = useMenu({
    category: dish?.category ?? '',
    enabled: Boolean(dish?.category),
  })

  useDocumentTitle(dish?.name ?? 'Dish')

  useEffect(() => {
    let active = true
    setLoading(true)
    setError(null)
    setAdded(false)

    api
      .get(`/menu/${id}`)
      .then(({ data }) => {
        if (!active) return
        setDish(data.item)
        setQty(1)
      })
      .catch((err) => {
        if (active) setError(getErrorMessage(err, 'Could not load this dish.'))
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [id])

  function handleAdd() {
    const result = addItem(dish, qty)
    if (result.ok) {
      setAdded(true)
      toast.success(
        `${dish.name} added`,
        `${qty} × ${formatCurrency(dish.price)} added to your bag.`,
      )
    } else {
      toast.error('Could not add that', result.message)
    }
  }

  if (loading) {
    return (
      <div className="mx-auto w-full max-w-6xl px-5 pt-8 sm:px-8">
        <Skeleton className="h-4 w-28" />
        <div className="mt-8 grid gap-10 lg:grid-cols-2">
          <Skeleton className="aspect-[4/3] w-full rounded-2xl" />
          <div className="space-y-4">
            <Skeleton className="h-3 w-20" />
            <Skeleton className="h-12 w-3/4" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-5/6" />
            <Skeleton className="mt-8 h-10 w-32" />
            <Skeleton className="h-12 w-full" />
          </div>
        </div>
      </div>
    )
  }

  if (error || !dish) {
    return (
      <div className="mx-auto w-full max-w-3xl px-5 py-16 sm:px-8">
        <EmptyState
          icon="bowl"
          title="That dish is off the board"
          description={error ?? 'It may have been removed. Browse the rest of the menu instead.'}
        >
          <Button to="/menu">Back to the menu</Button>
        </EmptyState>
      </div>
    )
  }

  const maxQty = Math.min(MAX_QTY, dish.stock)
  const relatedItems = related.items.filter((item) => item.id !== dish.id).slice(0, 3)

  return (
    <div className="mx-auto w-full max-w-6xl px-5 pb-10 pt-6 sm:px-8">
      <Link
        to="/menu"
        className="group inline-flex items-center gap-2 text-xs text-muted transition-colors hover:text-ink"
      >
        <Icon
          name="arrow-left"
          size={14}
          className="transition-transform group-hover:-translate-x-0.5"
        />
        Back to the menu
      </Link>

      <div className="mt-6 grid gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14">
        <div>
          <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-line/25">
            <DishImage src={dish.image} alt={dish.name} name={dish.name} />
            <span className="absolute left-4 top-4 rounded-full border border-white/20 bg-ink/75 px-3 py-1.5 font-mono text-[9px] uppercase tracking-[0.16em] text-paper backdrop-blur-sm">
              {dish.category}
            </span>
            {!dish.available && (
              <span className="absolute inset-0 grid place-items-center bg-paper/55 backdrop-blur-[1px]">
                <span className="rounded-full border border-line-strong bg-paper px-5 py-2 font-mono text-[11px] uppercase tracking-[0.16em]">
                  Sold out today
                </span>
              </span>
            )}
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-[11px] uppercase tracking-[0.12em] text-muted">
            <span className="inline-flex items-center gap-1.5">
              <Icon name="clock" size={13} />
              {dish.prepMinutes} min prep
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Icon name="flame" size={13} />
              Cooked to order
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Icon name="bike" size={13} />
              ~40 min delivery
            </span>
          </div>
        </div>

        <div className="lg:sticky lg:top-24 lg:self-start">
          <p className="eyebrow">From the kitchen</p>
          <h1 className="mt-2 font-display text-[clamp(2.3rem,5vw,3.4rem)] font-medium leading-[1] tracking-[-0.035em]">
            {dish.name}
          </h1>
          <p className="mt-4 text-[15px] leading-relaxed text-muted">{dish.description}</p>

          {dish.tags?.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-1.5">
              {dish.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full border border-line bg-paper-2 px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.12em] text-muted"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}

          <div className="mt-7 flex items-end justify-between border-t border-line pt-6">
            <div>
              <p className="eyebrow">Price</p>
              <p className="mt-1 font-mono text-3xl tracking-[-0.03em]">
                {formatCurrency(dish.price)}
              </p>
            </div>
            <div className="text-right">
              <p className="eyebrow">In the kitchen</p>
              <p
                className={`mt-1.5 text-sm font-medium ${
                  dish.available ? (dish.stock <= 5 ? 'text-chili' : 'text-moss') : 'text-chili'
                }`}
              >
                {dish.available
                  ? dish.stock <= 5
                    ? `Only ${dish.stock} left`
                    : `${dish.stock} available`
                  : 'Sold out'}
              </p>
            </div>
          </div>

          {dish.available ? (
            <div className="mt-6">
              <div className="flex items-center gap-3">
                <QuantityStepper
                  value={qty}
                  onChange={(next) => {
                    setQty(next)
                    setAdded(false)
                  }}
                  min={1}
                  max={maxQty}
                />
                <Button size="lg" full onClick={handleAdd} className="flex-1">
                  Add to bag
                  <span className="font-mono text-xs font-normal text-paper/60">
                    {formatCurrency(dish.price * qty)}
                  </span>
                </Button>
              </div>

              {added && (
                <div className="mt-3 flex items-center justify-between gap-3 rounded-lg border border-moss/30 bg-moss-light px-3.5 py-2.5 text-xs text-moss">
                  <span className="inline-flex items-center gap-1.5">
                    <Icon name="check" size={13} strokeWidth={2.2} />
                    Added to your bag.
                  </span>
                  <Link to="/cart" className="font-medium underline underline-offset-4">
                    View bag →
                  </Link>
                </div>
              )}

              {dish.stock <= 5 && (
                <p className="mt-3 text-xs text-muted">
                  The kitchen only has {dish.stock} left today. Quantities are checked again at
                  checkout.
                </p>
              )}
            </div>
          ) : (
            <div className="mt-6 rounded-xl border border-line bg-paper-2 p-4">
              <p className="text-sm font-medium text-ink">This one is finished for today.</p>
              <p className="mt-1 text-xs leading-relaxed text-muted">
                Leche flan and other small-batch dishes sell out early. Have a look at what is
                still on the pass.
              </p>
              <Button to="/menu" variant="secondary" size="sm" className="mt-3">
                Browse available dishes
              </Button>
            </div>
          )}

          <dl className="mt-8 grid grid-cols-2 gap-x-4 gap-y-3 border-t border-line pt-5 text-xs">
            <div>
              <dt className="text-muted">Delivery fee</dt>
              <dd className="mt-0.5 font-medium text-ink">₱49 flat · free over ₱1,000</dd>
            </div>
            <div>
              <dt className="text-muted">Payment</dt>
              <dd className="mt-0.5 font-medium text-ink">Cash, GCash, or card</dd>
            </div>
            <div>
              <dt className="text-muted">Coverage</dt>
              <dd className="mt-0.5 font-medium text-ink">Tanza & nearby barangays</dd>
            </div>
            <div>
              <dt className="text-muted">Allergens</dt>
              <dd className="mt-0.5 font-medium text-ink">Ask the kitchen in checkout notes</dd>
            </div>
          </dl>
        </div>
      </div>

      {relatedItems.length > 0 && (
        <section className="mt-20 border-t border-line pt-10">
          <div className="flex items-end justify-between">
            <div>
              <p className="eyebrow">Same section</p>
              <h2 className="mt-1.5 font-display text-2xl font-medium tracking-[-0.03em]">
                Also on the pass
              </h2>
            </div>
            <Link to="/menu" className="text-xs font-medium text-ink underline underline-offset-4">
              Full menu
            </Link>
          </div>
          <div className="mt-7 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {relatedItems.map((item, index) => (
              <DishCard key={item.id} dish={item} index={index} />
            ))}
          </div>
        </section>
      )}
    </div>
  )
}

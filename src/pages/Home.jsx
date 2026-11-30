import { Link } from 'react-router-dom'
import DishCard from '../components/menu/DishCard.jsx'
import Button from '../components/ui/Button.jsx'
import DishImage from '../components/ui/DishImage.jsx'
import Icon from '../components/ui/Icon.jsx'
import { Stars } from '../components/ui/StarRating.jsx'
import { DishCardSkeleton } from '../components/ui/Skeleton.jsx'
import { useMenu } from '../hooks/useMenu.js'
import useDocumentTitle from '../hooks/useDocumentTitle.js'
import { HERO_IMAGE, STORY_IMAGE } from '../lib/media.js'
import { useAuthStore } from '../store/authStore.js'

const ticker = [
  'Chicken Inasal',
  'Pork Adobo',
  'Lechon Kawali',
  'Lumpia Shanghai',
  'Pancit Bihon',
  'Halo-Halo',
  'Calamansi Soda',
]

const steps = [
  {
    number: '01',
    title: 'Pick your plates',
    copy: 'Browse the menu, check what is left in the kitchen, and build your bag at your own pace.',
  },
  {
    number: '02',
    title: 'We cook it fresh',
    copy: 'Nothing sits under a lamp. Your order hits the pass the moment it is confirmed.',
  },
  {
    number: '03',
    title: 'Follow it home',
    copy: 'Track every status from pending to out for delivery, then rate the meal when it lands.',
  },
]

export default function Home() {
  useDocumentTitle('Filipino kitchen, delivered')
  const user = useAuthStore((state) => state.user)
  const { items, loading, error, reload } = useMenu({ featured: true })

  return (
    <>
      <section className="relative overflow-hidden border-b border-line">
        <div className="mx-auto grid w-full max-w-6xl gap-12 px-5 pb-16 pt-10 sm:px-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-14 lg:pb-24 lg:pt-16">
          <div className="animate-rise">
            <div className="flex flex-wrap items-center gap-3">
              <span className="eyebrow">Tanza, Cavite ·</span>
              <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-moss">
                Open now · until 10pm
              </span>
            </div>

            <h1 className="mt-6 font-display text-[clamp(3.1rem,8.5vw,5.9rem)] font-medium leading-[0.9] tracking-[-0.045em] text-ink">
              Filipino food,
              <br />
              <span className="italic text-chili">cooked to order.</span>
            </h1>

            <p className="mt-6 max-w-md text-[15px] leading-relaxed text-muted">
              Adobo that simmers all morning, inasal off the charcoal, and lumpia fried when
              the order lands. Delivered across Tanza in about forty minutes.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Button to="/menu" size="lg">
                Browse the menu
                <Icon name="arrow-right" size={16} />
              </Button>
              {user ? (
                <Button to="/orders" variant="secondary" size="lg">
                  Track my order
                </Button>
              ) : (
                <Button to="/register" variant="secondary" size="lg">
                  Create an account
                </Button>
              )}
            </div>

            <dl className="mt-12 grid max-w-md grid-cols-3 gap-4 border-t border-line pt-6">
              <div>
                <dt className="eyebrow">Delivery</dt>
                <dd className="mt-1 font-display text-2xl tracking-[-0.02em]">~30 min</dd>
              </div>
              <div>
                <dt className="eyebrow">Flat fee</dt>
                <dd className="mt-1 font-display text-2xl tracking-[-0.02em]">₱49</dd>
              </div>
              <div>
                <dt className="eyebrow">Free over</dt>
                <dd className="mt-1 font-display text-2xl tracking-[-0.02em]">₱1,000</dd>
              </div>
            </dl>
          </div>

          <div className="relative mx-auto w-full max-w-md lg:max-w-none">
            <div className="relative aspect-[4/5] overflow-hidden rounded-[1.6rem] bg-line/30">
              <img
                src={HERO_IMAGE}
                alt="A table of Filipino dishes ready to share"
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-ink/70 via-ink/10 to-transparent" />
              <div className="absolute inset-x-5 bottom-5 flex items-end justify-between gap-4 text-paper">
                <div>
                  <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-paper/60">
                    Today’s special
                  </p>
                  <p className="mt-1 font-display text-[26px] leading-tight">Chicken Inasal</p>
                  <p className="mt-1 text-xs text-paper/60">Charcoal-grilled · garlic rice</p>
                </div>
                <span className="font-mono text-sm">₱325</span>
              </div>
            </div>

            <div className="absolute -left-4 top-8 hidden w-44 -rotate-2 rounded-xl border border-line bg-paper-2 p-4 shadow-lift sm:block">
              <p className="eyebrow">Kitchen note</p>
              <p className="mt-1.5 font-display text-lg leading-snug text-ink">
                The charcoal grill is fired at ten, every day.
              </p>
            </div>

            <div className="absolute -right-3 bottom-20 hidden rotate-2 rounded-xl border border-line bg-paper-2 px-3.5 py-2.5 shadow-lift md:flex md:items-center md:gap-2">
              <Stars value={5} size={11} />
              <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-ink">
                4.9 · 212 orders
              </span>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-6xl px-5 py-16 sm:px-8 lg:py-24">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="eyebrow">From the pass</p>
            <h2 className="mt-2 max-w-lg font-display text-[clamp(2rem,4.5vw,3.2rem)] font-medium leading-[1.02] tracking-[-0.035em]">
              The ones people reorder
            </h2>
          </div>
          <Link
            to="/menu"
            className="group inline-flex items-center gap-2 text-sm font-medium text-ink"
          >
            See the full menu
            <span className="grid size-7 place-items-center rounded-full border border-line-strong transition-colors group-hover:border-ink group-hover:bg-ink group-hover:text-paper">
              <Icon name="arrow-right" size={13} />
            </span>
          </Link>
        </div>

        <div className="mt-9 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
          {loading &&
            Array.from({ length: 4 }, (_, index) => <DishCardSkeleton key={index} />)}
          {!loading &&
            items.slice(0, 4).map((dish, index) => (
              <DishCard key={dish.id} dish={dish} index={index} />
            ))}
        </div>

        {error && (
          <div className="mt-6 flex flex-wrap items-center gap-3 rounded-xl border border-chili/25 bg-chili/[0.05] px-4 py-3 text-sm text-chili">
            {error}
            <button type="button" onClick={reload} className="font-medium underline underline-offset-4">
              Try again
            </button>
          </div>
        )}
      </section>

      <section id="kitchen" className="scroll-mt-24 border-y border-line bg-paper-2">
        <div className="mx-auto grid w-full max-w-6xl gap-10 px-5 py-16 sm:px-8 lg:grid-cols-2 lg:items-center lg:gap-16 lg:py-24">
          <div className="relative">
            <div className="aspect-[5/4] overflow-hidden rounded-2xl bg-line/30">
              <img
                src={STORY_IMAGE}
                alt="The dining room at fos."
                className="h-full w-full object-cover"
              />
            </div>
            <div className="absolute -bottom-5 -right-2 w-44 rounded-xl border border-line bg-paper p-4 shadow-lift sm:-right-5">
              <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-muted">
                Since 2024
              </p>
              <p className="mt-1 font-display text-lg leading-snug">
                One kitchen. No shortcuts.
              </p>
            </div>
          </div>

          <div>
            <p className="eyebrow">The kitchen</p>
            <h2 className="mt-2 font-display text-[clamp(2rem,4.5vw,3.2rem)] font-medium leading-[1.03] tracking-[-0.035em]">
              A short menu, cooked properly.
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-muted">
              We keep twelve dishes on the board because that is what we can cook well. Every
              sauce is made in-house, every plate is assembled when the ticket prints, and the
              stock count you see is the stock count in the kitchen.
            </p>

            <ol className="mt-8 space-y-5">
              {steps.map((step) => (
                <li key={step.number} className="flex gap-4 border-t border-line pt-4">
                  <span className="font-mono text-[11px] text-chili">{step.number}</span>
                  <div>
                    <h3 className="font-display text-xl font-medium tracking-[-0.02em]">
                      {step.title}
                    </h3>
                    <p className="mt-1 text-[13px] leading-relaxed text-muted">{step.copy}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-6xl px-5 pt-16 sm:px-8 lg:pt-24">
        <div className="relative overflow-hidden rounded-2xl bg-ink px-6 py-12 text-paper sm:px-12 sm:py-16">
          <div className="relative z-10 max-w-xl">
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-paper/65">
              Lunch, sorted
            </p>
            <h2 className="mt-3 font-display text-[clamp(2.2rem,5vw,3.8rem)] font-medium leading-[0.98] tracking-[-0.04em]">
              Hungry yet? The pass is open.
            </h2>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-paper/60">
              Order for delivery, or create an account first so your address and order history
              are ready next time.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Button to="/menu" variant="light" size="lg">
                Order something
                <Icon name="arrow-right" size={16} />
              </Button>
              {!user && (
                <Button
                  to="/register"
                  variant="outline-light"
                  size="lg"
                >
                  Create an account
                </Button>
              )}
            </div>
          </div>
          <div className="pointer-events-none absolute -right-10 top-1/2 hidden h-72 w-72 -translate-y-1/2 overflow-hidden rounded-full border border-paper/10 md:block">
            <DishImage
              src={items[0]?.image}
              name={items[0]?.name ?? 'fos'}
              alt=""
              className="opacity-30 grayscale"
            />
          </div>
        </div>
      </section>
    </>
  )
}

import { useDeferredValue, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import DishCard from '../components/menu/DishCard.jsx'
import Button from '../components/ui/Button.jsx'
import EmptyState from '../components/ui/EmptyState.jsx'
import Icon from '../components/ui/Icon.jsx'
import PageHeader from '../components/ui/PageHeader.jsx'
import { DishCardSkeleton } from '../components/ui/Skeleton.jsx'
import { useMenu } from '../hooks/useMenu.js'
import useDocumentTitle from '../hooks/useDocumentTitle.js'

const sortOptions = [
  { value: 'recommended', label: 'Recommended' },
  { value: 'price-asc', label: 'Price: low to high' },
  { value: 'price-desc', label: 'Price: high to low' },
  { value: 'name', label: 'Name A–Z' },
]

export default function Menu() {
  useDocumentTitle('Menu')
  const [searchParams, setSearchParams] = useSearchParams()
  const [search, setSearch] = useState('')
  const deferredSearch = useDeferredValue(search)

  const category = searchParams.get('category') ?? ''
  const sort = searchParams.get('sort') ?? 'recommended'

  const { items, categories, loading, error, reload } = useMenu({
    search: deferredSearch,
    category,
    sort,
  })

  function updateParam(key, value) {
    const next = new URLSearchParams(searchParams)
    if (value) next.set(key, value)
    else next.delete(key)
    setSearchParams(next, { replace: true })
  }

  const hasFilters = Boolean(search || category || sort !== 'recommended')

  function clearFilters() {
    setSearch('')
    setSearchParams({}, { replace: true })
  }

  return (
    <div className="mx-auto w-full max-w-6xl px-5 pb-8 pt-10 sm:px-8 lg:pt-14">
      <PageHeader
        eyebrow="The menu"
        title="Everything on the pass"
        description="Twelve dishes, cooked when you order. Prices include VAT; delivery is a flat ₱49, free over ₱1,000."
      />

      <div className="sticky top-16 z-30 -mx-5 mt-8 border-y border-line bg-paper/95 px-5 py-3 backdrop-blur-md sm:-mx-8 sm:px-8">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex min-w-0 flex-1 items-center gap-2">
            <div className="relative w-full max-w-xs">
              <Icon
                name="search"
                size={16}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted"
              />
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search dishes, tags…"
                className="field h-10 pl-9 text-sm"
                aria-label="Search the menu"
              />
            </div>

            <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto">
              <button
                type="button"
                onClick={() => updateParam('category', '')}
                className={`shrink-0 rounded-full border px-3 py-1.5 text-[12px] transition-colors ${category === ''
                  ? 'border-ink bg-ink text-paper'
                  : 'border-line-strong text-muted hover:border-ink hover:text-ink'
                  }`}
              >
                All
              </button>
              {categories.map((name) => (
                <button
                  key={name}
                  type="button"
                  onClick={() => updateParam('category', name)}
                  className={`shrink-0 rounded-full border px-3 py-1.5 text-[12px] transition-colors ${category === name
                    ? 'border-ink bg-ink text-paper'
                    : 'border-line-strong text-muted hover:border-ink hover:text-ink'
                    }`}
                >
                  {name}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden font-mono text-[10px] uppercase tracking-[0.14em] text-muted sm:block">
              {loading ? 'Loading…' : `${items.length} dish${items.length === 1 ? '' : 'es'}`}
            </span>
            <label htmlFor="menu-sort" className="sr-only">
              Sort dishes
            </label>
            <select
              id="menu-sort"
              value={sort}
              onChange={(event) => updateParam('sort', event.target.value)}
              className="field h-10 w-auto py-0 pr-9 text-[12px]"
            >
              {sortOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="mt-8">
        {error && (
          <div className="mb-8 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-chili/25 bg-chili/[0.05] px-4 py-3 text-sm text-chili">
            <span>{error}</span>
            <Button variant="secondary" size="sm" onClick={reload}>
              Try again
            </Button>
          </div>
        )}

        {loading ? (
          <div className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }, (_, index) => (
              <DishCardSkeleton key={index} />
            ))}
          </div>
        ) : items.length === 0 ? (
          <EmptyState
            icon="search"
            title="Nothing matches that"
            description="Try a different dish, category, or clear the filters to see the whole board."
          >
            <Button variant="secondary" onClick={clearFilters}>
              Clear filters
            </Button>
          </EmptyState>
        ) : (
          <div className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((dish, index) => (
              <DishCard key={dish.id} dish={dish} index={index} />
            ))}
          </div>
        )}

        {hasFilters && !loading && items.length > 0 && (
          <div className="mt-10 flex items-center justify-between border-t border-line pt-5">
            <p className="text-xs text-muted">
              Showing filtered results{category ? ` in ${category}` : ''}
              {deferredSearch ? ` for “${deferredSearch}”` : ''}.
            </p>
            <button
              type="button"
              onClick={clearFilters}
              className="text-xs font-medium text-ink underline underline-offset-4"
            >
              Clear filters
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

import { useDeferredValue, useState } from 'react'
import api from '../../api/client.js'
import Button from '../../components/ui/Button.jsx'
import DishImage from '../../components/ui/DishImage.jsx'
import { Checkbox, Field, Input, Select, Textarea } from '../../components/ui/Field.jsx'
import Icon from '../../components/ui/Icon.jsx'
import Modal from '../../components/ui/Modal.jsx'
import PageHeader from '../../components/ui/PageHeader.jsx'
import Skeleton from '../../components/ui/Skeleton.jsx'
import { useMenu } from '../../hooks/useMenu.js'
import useDocumentTitle from '../../hooks/useDocumentTitle.js'
import { getErrorMessage, getFieldErrors } from '../../lib/errors.js'
import { formatCurrency } from '../../lib/format.js'
import { hasErrors, validateMenuItem } from '../../lib/validation.js'
import { toast } from '../../store/toastStore.js'

const emptyDish = {
  name: '',
  category: '',
  price: '',
  stock: '',
  prepMinutes: '20',
  description: '',
  image: '',
  tags: '',
  available: true,
  featured: false,
}

function DishForm({ dish, categories, onSaved, onClose }) {
  const [values, setValues] = useState(() =>
    dish
      ? {
          name: dish.name,
          category: dish.category,
          price: String(dish.price),
          stock: String(dish.stock),
          prepMinutes: String(dish.prepMinutes),
          description: dish.description,
          image: dish.image ?? '',
          tags: (dish.tags ?? []).join(', '),
          available: dish.available,
          featured: Boolean(dish.featured),
        }
      : { ...emptyDish, category: categories[0] ?? '' },
  )
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [saving, setSaving] = useState(false)

  function update(field, value) {
    setValues((current) => ({ ...current, [field]: value }))
    setErrors((current) => ({ ...current, [field]: undefined }))
    setServerError('')
  }

  function handleBlur(field) {
    const next = validateMenuItem(values)
    setErrors((current) => ({ ...current, [field]: next[field] }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    const nextErrors = validateMenuItem(values)
    setErrors(nextErrors)
    setServerError('')
    if (hasErrors(nextErrors)) return

    setSaving(true)
    try {
      const payload = {
        name: values.name.trim(),
        category: values.category,
        price: Number(values.price),
        stock: Number(values.stock),
        prepMinutes: Number(values.prepMinutes),
        description: values.description.trim(),
        image: values.image.trim(),
        tags: values.tags,
        available: values.available,
        featured: values.featured,
      }
      if (dish) await api.patch(`/menu/${dish.id}`, payload)
      else await api.post('/menu', payload)
      toast.success(dish ? 'Dish updated' : 'Dish added', `${payload.name} is on the board.`)
      onSaved()
    } catch (error) {
      setServerError(getErrorMessage(error, 'Could not save this dish.'))
      const fieldErrors = getFieldErrors(error)
      if (Object.keys(fieldErrors).length) setErrors(fieldErrors)
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      {serverError && (
        <div className="flex items-start gap-2.5 rounded-lg border border-chili/30 bg-chili/[0.06] px-3.5 py-3 text-xs text-chili">
          <Icon name="alert" size={14} className="mt-0.5 shrink-0" />
          {serverError}
        </div>
      )}

      <Field label="Dish name" htmlFor="dish-name" error={errors.name} required>
        <Input
          id="dish-name"
          value={values.name}
          onChange={(event) => update('name', event.target.value)}
          onBlur={() => handleBlur('name')}
          error={errors.name}
          placeholder="Chicken Inasal"
        />
      </Field>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Category" htmlFor="dish-category" error={errors.category} required>
          <Select
            id="dish-category"
            value={values.category}
            onChange={(event) => update('category', event.target.value)}
            error={errors.category}
          >
            {categories.length === 0 && (
              <option value="">No categories yet</option>
            )}
            {categories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </Select>
        </Field>

        <Field label="Price (₱)" htmlFor="dish-price" error={errors.price} required>
          <Input
            id="dish-price"
            type="number"
            min="1"
            step="1"
            value={values.price}
            onChange={(event) => update('price', event.target.value)}
            onBlur={() => handleBlur('price')}
            error={errors.price}
            placeholder="325"
          />
        </Field>

        <Field label="Stock" htmlFor="dish-stock" error={errors.stock} required>
          <Input
            id="dish-stock"
            type="number"
            min="0"
            step="1"
            value={values.stock}
            onChange={(event) => update('stock', event.target.value)}
            onBlur={() => handleBlur('stock')}
            error={errors.stock}
            placeholder="18"
          />
        </Field>

        <Field label="Prep time (min)" htmlFor="dish-prep" error={errors.prepMinutes} required>
          <Input
            id="dish-prep"
            type="number"
            min="1"
            max="180"
            step="1"
            value={values.prepMinutes}
            onChange={(event) => update('prepMinutes', event.target.value)}
            onBlur={() => handleBlur('prepMinutes')}
            error={errors.prepMinutes}
          />
        </Field>
      </div>

      <Field
        label="Description"
        htmlFor="dish-description"
        error={errors.description}
        hint={`${values.description.length}/220`}
        required
      >
        <Textarea
          id="dish-description"
          rows={3}
          value={values.description}
          onChange={(event) => update('description', event.target.value)}
          onBlur={() => handleBlur('description')}
          error={errors.description}
          placeholder="What is on the plate, and why it is good."
          maxLength={220}
        />
      </Field>

      <Field
        label="Image URL"
        htmlFor="dish-image"
        error={errors.image}
        hint="Optional"
      >
        <Input
          id="dish-image"
          value={values.image}
          onChange={(event) => update('image', event.target.value)}
          onBlur={() => handleBlur('image')}
          error={errors.image}
          placeholder="https://images.unsplash.com/…"
        />
      </Field>

      <Field label="Tags" htmlFor="dish-tags" hint="Comma separated">
        <Input
          id="dish-tags"
          value={values.tags}
          onChange={(event) => update('tags', event.target.value)}
          placeholder="grilled, chicken, rice"
        />
      </Field>

      <div className="grid gap-3 rounded-lg border border-line bg-paper p-3.5 sm:grid-cols-2">
        <Checkbox
          id="dish-available"
          label="Available now"
          description="Shown as orderable on the storefront."
          checked={values.available}
          onChange={(event) => update('available', event.target.checked)}
        />
        <Checkbox
          id="dish-featured"
          label="Featured"
          description="Appears in the home page picks."
          checked={values.featured}
          onChange={(event) => update('featured', event.target.checked)}
        />
      </div>

      <div className="flex justify-end gap-2 border-t border-line pt-4">
        <Button variant="ghost" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" loading={saving}>
          {dish ? 'Save changes' : 'Add dish'}
        </Button>
      </div>
    </form>
  )
}

export default function AdminMenu() {
  useDocumentTitle('Menu management')
  const [search, setSearch] = useState('')
  const deferredSearch = useDeferredValue(search)
  const [category, setCategory] = useState('')
  const { items, categories, loading, error, reload } = useMenu({
    search: deferredSearch,
    category,
    availability: 'all',
  })

  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [deleting, setDeleting] = useState(null)
  const [busyId, setBusyId] = useState(null)
  const [deleteBusy, setDeleteBusy] = useState(false)

  function openCreate() {
    setEditing(null)
    setFormOpen(true)
  }

  function openEdit(dish) {
    setEditing(dish)
    setFormOpen(true)
  }

  async function toggleAvailability(dish) {
    setBusyId(dish.id)
    try {
      const { data } = await api.patch(`/menu/${dish.id}`, { available: !dish.available })
      if (!dish.available && !data.item.available) {
        toast.error('Restock first', 'A dish with zero stock cannot be marked available.')
      } else {
        toast.success(
          data.item.available ? 'Dish is available' : 'Dish hidden',
          `${data.item.name} is now ${data.item.available ? 'orderable' : 'unavailable'}.`,
        )
      }
      reload()
    } catch (err) {
      toast.error('Could not update dish', getErrorMessage(err))
    } finally {
      setBusyId(null)
    }
  }

  async function handleDelete() {
    if (!deleting) return
    setDeleteBusy(true)
    try {
      await api.delete(`/menu/${deleting.id}`)
      toast.success('Dish removed', `${deleting.name} was taken off the board.`)
      setDeleting(null)
      reload()
    } catch (err) {
      toast.error('Could not remove dish', getErrorMessage(err))
    } finally {
      setDeleteBusy(false)
    }
  }

  return (
    <div>
      <PageHeader
        eyebrow="Console · Menu"
        title="The board"
        description="Add dishes, set stock, and take items off the menu. Stock is decremented automatically when orders are placed."
        actions={
          <>
            <Button to="/admin/categories" variant="secondary" size="sm">
              <Icon name="tag" size={14} />
              Categories
            </Button>
            <Button onClick={openCreate} size="sm" disabled={categories.length === 0}>
              <Icon name="plus" size={14} />
              Add dish
            </Button>
          </>
        }
      />

      {!loading && categories.length === 0 && (
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-saffron/50 bg-saffron/10 px-4 py-3 text-sm text-[#7c5510]">
          <span>Every dish needs a food category. Create one before adding dishes.</span>
          <Button to="/admin/categories" variant="secondary" size="sm">
            Manage categories
          </Button>
        </div>
      )}

      <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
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
            placeholder="Search dishes…"
            className="field h-10 pl-9 text-sm"
            aria-label="Search dishes"
          />
        </div>
        <select
          value={category}
          onChange={(event) => setCategory(event.target.value)}
          className="field h-10 w-auto py-0 pr-9 text-sm"
          aria-label="Filter by category"
        >
          <option value="">All categories</option>
          {categories.map((name) => (
            <option key={name} value={name}>
              {name}
            </option>
          ))}
        </select>
        <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted sm:ml-auto">
          {loading ? 'Loading…' : `${items.length} dishes`}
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
        ) : items.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <p className="font-display text-xl">No dishes match.</p>
            <p className="mt-1 text-sm text-muted">Clear the filters, or add a new dish.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-xs">
              <thead>
                <tr className="border-b border-line font-mono text-[9px] uppercase tracking-[0.12em] text-muted">
                  <th className="px-4 py-3 font-medium">Dish</th>
                  <th className="px-3 py-3 font-medium">Category</th>
                  <th className="px-3 py-3 font-medium">Price</th>
                  <th className="px-3 py-3 font-medium">Stock</th>
                  <th className="px-3 py-3 font-medium">Available</th>
                  <th className="px-4 py-3 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {items.map((dish) => (
                  <tr key={dish.id} className="transition-colors hover:bg-paper">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="size-10 shrink-0 overflow-hidden rounded-lg bg-line/30">
                          <DishImage src={dish.image} alt={dish.name} name={dish.name} />
                        </div>
                        <div className="min-w-0">
                          <p className="truncate text-[13px] font-medium text-ink">{dish.name}</p>
                          <p className="truncate text-[10px] text-muted">
                            {dish.featured ? 'Featured · ' : ''}
                            {dish.prepMinutes} min prep
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-3 text-muted">{dish.category}</td>
                    <td className="px-3 py-3 font-mono text-ink">{formatCurrency(dish.price)}</td>
                    <td className="px-3 py-3">
                      <span
                        className={`inline-flex rounded-full px-2 py-0.5 font-mono text-[10px] ${
                          dish.stock === 0
                            ? 'bg-chili/10 text-chili'
                            : dish.stock <= 5
                              ? 'bg-saffron/15 text-[#7c5510]'
                              : 'bg-moss-light text-moss'
                        }`}
                      >
                        {dish.stock}
                      </span>
                    </td>
                    <td className="px-3 py-3">
                      <button
                        type="button"
                        role="switch"
                        aria-checked={dish.available}
                        aria-label={`Toggle availability for ${dish.name}`}
                        onClick={() => toggleAvailability(dish)}
                        disabled={busyId === dish.id || dish.stock === 0}
                        className={`relative h-5 w-9 rounded-full transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${
                          dish.available ? 'bg-moss' : 'bg-line-strong'
                        }`}
                      >
                        <span
                          className={`absolute top-0.5 size-4 rounded-full bg-white transition-transform ${
                            dish.available ? 'translate-x-[18px]' : 'translate-x-0.5'
                          }`}
                        />
                      </button>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => openEdit(dish)}
                          className="grid size-8 place-items-center rounded-md text-muted transition-colors hover:bg-ink/[0.06] hover:text-ink"
                          aria-label={`Edit ${dish.name}`}
                        >
                          <Icon name="edit" size={14} />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleting(dish)}
                          className="grid size-8 place-items-center rounded-md text-muted transition-colors hover:bg-chili/[0.08] hover:text-chili"
                          aria-label={`Delete ${dish.name}`}
                        >
                          <Icon name="trash" size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={editing ? `Edit ${editing.name}` : 'Add a dish'}
        description="Changes appear on the storefront immediately."
        size="lg"
      >
        <DishForm
          key={editing?.id ?? 'new'}
          dish={editing}
          categories={categories}
          onClose={() => setFormOpen(false)}
          onSaved={() => {
            setFormOpen(false)
            reload()
          }}
        />
      </Modal>

      <Modal
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        title="Remove this dish?"
        description="It will disappear from the storefront. Past orders keep their snapshots."
        size="sm"
        footer={
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setDeleting(null)}>
              Keep dish
            </Button>
            <Button variant="danger" loading={deleteBusy} onClick={handleDelete}>
              Remove dish
            </Button>
          </div>
        }
      >
        <p className="text-sm text-ink">
          <span className="font-medium">{deleting?.name}</span> will be taken off the board. If it
          is part of an active order, the system will block the deletion.
        </p>
      </Modal>
    </div>
  )
}

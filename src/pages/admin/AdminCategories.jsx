import { useEffect, useState } from 'react'
import api from '../../api/client.js'
import Button from '../../components/ui/Button.jsx'
import { Field, Input, Textarea } from '../../components/ui/Field.jsx'
import Icon from '../../components/ui/Icon.jsx'
import Modal from '../../components/ui/Modal.jsx'
import PageHeader from '../../components/ui/PageHeader.jsx'
import Skeleton from '../../components/ui/Skeleton.jsx'
import useDocumentTitle from '../../hooks/useDocumentTitle.js'
import { getErrorMessage, getFieldErrors } from '../../lib/errors.js'
import { formatDate } from '../../lib/format.js'
import { hasErrors, validateCategory } from '../../lib/validation.js'
import { toast } from '../../store/toastStore.js'

function CategoryForm({ category, onSaved, onClose }) {
  const [values, setValues] = useState({
    name: category?.name ?? '',
    description: category?.description ?? '',
  })
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [saving, setSaving] = useState(false)

  function update(field, value) {
    setValues((current) => ({ ...current, [field]: value }))
    setErrors((current) => ({ ...current, [field]: undefined }))
    setServerError('')
  }

  function handleBlur(field) {
    const next = validateCategory(values)
    setErrors((current) => ({ ...current, [field]: next[field] }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    const nextErrors = validateCategory(values)
    setErrors(nextErrors)
    setServerError('')
    if (hasErrors(nextErrors)) return

    setSaving(true)
    try {
      const payload = {
        name: values.name.trim(),
        description: values.description.trim(),
      }
      if (category) await api.patch(`/categories/${category.id}`, payload)
      else await api.post('/categories', payload)
      toast.success(
        category ? 'Category updated' : 'Category added',
        `${payload.name} is ready for dishes.`,
      )
      onSaved()
    } catch (error) {
      setServerError(getErrorMessage(error, 'Could not save this category.'))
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

      <Field
        label="Category name"
        htmlFor="category-name"
        error={errors.name}
        hint={`${values.name.length}/40`}
        required
      >
        <Input
          id="category-name"
          value={values.name}
          onChange={(event) => update('name', event.target.value)}
          onBlur={() => handleBlur('name')}
          error={errors.name}
          placeholder="Rice & Grills"
          maxLength={40}
        />
      </Field>

      <Field
        label="Description"
        htmlFor="category-description"
        error={errors.description}
        hint={`${values.description.length}/180`}
        required
      >
        <Textarea
          id="category-description"
          rows={4}
          value={values.description}
          onChange={(event) => update('description', event.target.value)}
          onBlur={() => handleBlur('description')}
          error={errors.description}
          placeholder="What belongs in this part of the menu?"
          maxLength={180}
        />
      </Field>

      <div className="flex justify-end gap-2 border-t border-line pt-4">
        <Button variant="ghost" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" loading={saving}>
          {category ? 'Save changes' : 'Add category'}
        </Button>
      </div>
    </form>
  )
}

export default function AdminCategories() {
  useDocumentTitle('Food categories')
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [tick, setTick] = useState(0)
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [deleting, setDeleting] = useState(null)
  const [deleteBusy, setDeleteBusy] = useState(false)

  useEffect(() => {
    let active = true
    setLoading(true)
    setError(null)

    api
      .get('/categories')
      .then(({ data }) => {
        if (active) setItems(data.items)
      })
      .catch((err) => {
        if (active) setError(getErrorMessage(err, 'Could not load food categories.'))
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [tick])

  function reload() {
    setTick((value) => value + 1)
  }

  function openCreate() {
    setEditing(null)
    setFormOpen(true)
  }

  function openEdit(category) {
    setEditing(category)
    setFormOpen(true)
  }

  async function handleDelete() {
    if (!deleting) return
    setDeleteBusy(true)
    try {
      await api.delete(`/categories/${deleting.id}`)
      toast.success('Category removed', `${deleting.name} was deleted.`)
      setDeleting(null)
      reload()
    } catch (err) {
      toast.error('Could not remove category', getErrorMessage(err))
    } finally {
      setDeleteBusy(false)
    }
  }

  const dishCount = items.reduce((sum, category) => sum + category.itemCount, 0)
  const emptyCount = items.filter((category) => category.itemCount === 0).length

  return (
    <div>
      <PageHeader
        eyebrow="Console · Food categories"
        title="The food map"
        description="Categories group the menu and power the storefront filters. Renaming one moves its dishes with it; deleting is blocked while dishes are still inside."
        actions={
          <Button onClick={openCreate} size="sm">
            <Icon name="plus" size={14} />
            Add category
          </Button>
        }
      />

      <div className="mt-7 grid grid-cols-3 gap-3">
        <div className="rounded-xl border border-line bg-paper-2 p-5">
          <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-muted">Categories</p>
          <p className="mt-2 font-display text-3xl font-medium tracking-[-0.03em]">
            {loading ? '—' : items.length}
          </p>
        </div>
        <div className="rounded-xl border border-line bg-paper-2 p-5">
          <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-muted">
            Dishes mapped
          </p>
          <p className="mt-2 font-display text-3xl font-medium tracking-[-0.03em]">
            {loading ? '—' : dishCount}
          </p>
        </div>
        <div className="rounded-xl border border-line bg-paper-2 p-5">
          <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-muted">Empty</p>
          <p className="mt-2 font-display text-3xl font-medium tracking-[-0.03em]">
            {loading ? '—' : emptyCount}
          </p>
        </div>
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
            {Array.from({ length: 5 }, (_, index) => (
              <Skeleton key={index} className="h-16 w-full" />
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <p className="font-display text-xl">No food categories yet.</p>
            <p className="mt-1 text-sm text-muted">
              Add one so dishes have somewhere to live on the menu.
            </p>
            <Button className="mt-4" size="sm" onClick={openCreate}>
              Add the first category
            </Button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-line font-mono text-[9px] uppercase tracking-[0.12em] text-muted">
                  <th className="px-4 py-3 font-medium">Category</th>
                  <th className="px-3 py-3 font-medium">Dishes</th>
                  <th className="hidden px-3 py-3 font-medium sm:table-cell">Created</th>
                  <th className="px-4 py-3 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {items.map((category) => (
                  <tr key={category.id} className="transition-colors hover:bg-paper">
                    <td className="px-4 py-4">
                      <p className="text-[13px] font-medium text-ink">{category.name}</p>
                      <p className="mt-0.5 text-[11px] leading-relaxed text-muted">
                        {category.description}
                      </p>
                    </td>
                    <td className="px-3 py-4">
                      <span
                        className={`inline-flex rounded-full px-2 py-0.5 font-mono text-[10px] ${
                          category.itemCount === 0
                            ? 'bg-line/40 text-muted'
                            : 'bg-moss-light text-moss'
                        }`}
                      >
                        {category.itemCount}
                      </span>
                    </td>
                    <td className="hidden px-3 py-4 font-mono text-[10px] text-muted sm:table-cell">
                      {formatDate(category.createdAt)}
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => openEdit(category)}
                          className="grid size-8 place-items-center rounded-md text-muted transition-colors hover:bg-ink/[0.06] hover:text-ink"
                          aria-label={`Edit ${category.name}`}
                        >
                          <Icon name="edit" size={14} />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleting(category)}
                          className="grid size-8 place-items-center rounded-md text-muted transition-colors hover:bg-chili/[0.08] hover:text-chili"
                          aria-label={`Delete ${category.name}`}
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
        title={editing ? `Edit ${editing.name}` : 'Add a food category'}
        description="The name appears in storefront filters and on every dish inside it."
        size="md"
      >
        <CategoryForm
          key={editing?.id ?? 'new'}
          category={editing}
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
        title="Delete this category?"
        description="This only works when no dishes are inside it."
        size="sm"
        footer={
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setDeleting(null)}>
              Keep category
            </Button>
            <Button
              variant="danger"
              loading={deleteBusy}
              disabled={Boolean(deleting?.itemCount)}
              onClick={handleDelete}
            >
              Delete category
            </Button>
          </div>
        }
      >
        {deleting?.itemCount ? (
          <div className="rounded-lg border border-chili/25 bg-chili/[0.05] px-3.5 py-3 text-xs leading-relaxed text-chili">
            <span className="font-medium">{deleting.name}</span> still holds{' '}
            {deleting.itemCount} dish{deleting.itemCount === 1 ? '' : 'es'}. Move or delete those
            dishes first.
          </div>
        ) : (
          <p className="text-sm text-ink">
            <span className="font-medium">{deleting?.name}</span> will be removed from the food
            map. This cannot be undone.
          </p>
        )}
      </Modal>
    </div>
  )
}

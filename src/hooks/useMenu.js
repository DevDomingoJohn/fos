import { useCallback, useEffect, useMemo, useState } from 'react'
import api from '../api/client.js'
import { getErrorMessage } from '../lib/errors.js'

export function useMenu({
  search = '',
  category = '',
  availability = 'all',
  sort = 'recommended',
  featured = false,
  enabled = true,
} = {}) {
  const params = useMemo(
    () => ({
      ...(search ? { search } : {}),
      ...(category ? { category } : {}),
      ...(availability !== 'all' ? { availability } : {}),
      ...(sort !== 'recommended' ? { sort } : {}),
      ...(featured ? { featured: 'true' } : {}),
    }),
    [search, category, availability, sort, featured],
  )

  const [items, setItems] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [tick, setTick] = useState(0)

  useEffect(() => {
    if (!enabled) {
      setLoading(false)
      return undefined
    }
    let active = true
    setLoading(true)
    setError(null)

    api
      .get('/menu', { params })
      .then(({ data }) => {
        if (active) {
          setItems(data.items)
          setCategories(data.categories ?? [])
        }
      })
      .catch((err) => {
        if (active) setError(getErrorMessage(err, 'Could not load the menu.'))
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [params, tick, enabled])

  const reload = useCallback(() => setTick((value) => value + 1), [])

  return { items, categories, loading, error, reload }
}

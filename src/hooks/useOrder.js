import { useCallback, useEffect, useState } from 'react'
import api from '../api/client.js'
import { getErrorMessage } from '../lib/errors.js'

export function useOrder(id) {
  const [order, setOrder] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [tick, setTick] = useState(0)

  useEffect(() => {
    if (!id) return undefined
    let active = true
    setLoading(true)
    setError(null)

    api
      .get(`/orders/${id}`)
      .then(({ data }) => {
        if (active) setOrder(data.order)
      })
      .catch((err) => {
        if (active) setError(getErrorMessage(err, 'Could not load this order.'))
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [id, tick])

  const reload = useCallback(() => setTick((value) => value + 1), [])

  return { order, setOrder, loading, error, reload }
}

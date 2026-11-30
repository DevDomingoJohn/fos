import { useCallback, useEffect, useMemo, useState } from 'react'
import api from '../api/client.js'
import { getErrorMessage } from '../lib/errors.js'

export function useOrders({ status = '', search = '' } = {}) {
  const params = useMemo(
    () => ({ ...(status ? { status } : {}), ...(search ? { search } : {}) }),
    [status, search],
  )

  const [orders, setOrders] = useState([])
  const [counts, setCounts] = useState({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [tick, setTick] = useState(0)

  useEffect(() => {
    let active = true
    setLoading(true)
    setError(null)

    api
      .get('/orders', { params })
      .then(({ data }) => {
        if (!active) return
        setOrders(data.items)
        setCounts(data.counts ?? {})
      })
      .catch((err) => {
        if (active) setError(getErrorMessage(err, 'Could not load your orders.'))
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [params, tick])

  const reload = useCallback(() => setTick((value) => value + 1), [])

  return { orders, counts, loading, error, reload }
}

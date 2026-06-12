import { useState, useEffect } from 'react'
import { getForecast } from '../api/forecast'

export function useForecast(horizon, model) {
  const [data, setData]       = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError]     = useState(null)

  useEffect(() => {
    setLoading(true)
    getForecast(horizon, model)
      .then(res => setData(res.data))
      .catch(err => setError(err.message))
      .finally(() => setLoading(false))
  }, [horizon, model])

  return { data, loading, error }
}
import { useCallback, useEffect, useState } from 'react'

export function useAdminCollection<T>(
  fetcher: () => Promise<T[]>,
  fallbackError: string,
) {
  const [tick, setTick] = useState(0)
  const [state, setState] = useState<{
    items: T[]
    error: string
    resolvedTick: number
  }>({
    items: [],
    error: '',
    resolvedTick: -1,
  })

  const reload = useCallback(() => {
    setTick((prev) => prev + 1)
  }, [])

  useEffect(() => {
    let active = true

    fetcher()
      .then((items) => {
        if (!active) return
        setState({ items, error: '', resolvedTick: tick })
      })
      .catch((err) => {
        if (!active) return
        const msg = err instanceof Error ? err.message : fallbackError
        setState((prev) => ({ items: prev.items, error: msg, resolvedTick: tick }))
      })

    return () => {
      active = false
    }
  }, [fetcher, fallbackError, tick])

  const setItems = useCallback((updater: (prev: T[]) => T[]) => {
    setState((prev) => ({ ...prev, items: updater(prev.items) }))
  }, [])

  return {
    items: state.items,
    setItems,
    loading: state.resolvedTick === -1,
    error: state.error,
    reload,
  }
}

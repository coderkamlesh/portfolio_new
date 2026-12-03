import { useCallback, useEffect, useState } from 'react'
import { fetchPortfolioSnapshot } from '@/services/portfolioService'
import type { PortfolioData } from '@/types/portfolio'

const EMPTY_DATA: PortfolioData = {
  profile: null,
  experience: [],
  projects: [],
  skills: [],
  education: [],
}

export interface PortfolioDataState {
  data: PortfolioData
  loading: boolean
  error: string
  reload: () => void
}

export function usePortfolioData(
  mode: 'portfolio' | 'resume',
  initialData?: PortfolioData,
): PortfolioDataState {
  const [reloadTick, setReloadTick] = useState(0)
  const requestKey = `${mode}:${reloadTick}`

  const [state, setState] = useState<{
    data: PortfolioData
    error: string
    resolvedKey: string | null
  }>({
    data: initialData ?? EMPTY_DATA,
    error: '',
    resolvedKey: initialData ? requestKey : null,
  })

  const reload = useCallback(() => {
    setReloadTick((prev) => prev + 1)
  }, [])

  useEffect(() => {
    let active = true

    fetchPortfolioSnapshot(mode, { requireAll: Boolean(initialData) })
      .then((snapshot) => {
        if (!active) return
        setState({ data: snapshot, error: '', resolvedKey: requestKey })
      })
      .catch((err) => {
        if (!active) return
        const code =
          typeof err === 'object' && err !== null && 'code' in err
            ? String((err as { code: unknown }).code)
            : 'unavailable'
        setState((previous) => ({
          data: initialData ? previous.data : EMPTY_DATA,
          error: `Could not load portfolio data (${code}).`,
          resolvedKey: requestKey,
        }))
      })

    return () => {
      active = false
    }
  }, [initialData, mode, requestKey])

  return {
    data: state.data,
    loading: state.resolvedKey !== requestKey,
    error: state.error,
    reload,
  }
}

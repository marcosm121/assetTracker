import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import { InvestorDataAdapter } from './adapters/InvestorDataAdapter'
import type { DataProvider } from './adapters/types'
import { INVESTOR_DATA_URL } from './config'
import { useWatchlistStore } from './stores/watchlistStore'

export type MarketDataStatus = 'loading' | 'loaded' | 'error'

interface MarketDataContextValue {
  adapter: DataProvider
  status: MarketDataStatus
  isRefreshing: boolean
  lastUpdated: Date | null
  refresh: () => Promise<void>
}

const AdapterContext = createContext<MarketDataContextValue | null>(null)

export function AdapterProvider({ children }: { children: React.ReactNode }) {
  const adapterRef = useRef<DataProvider>(new InvestorDataAdapter(INVESTOR_DATA_URL))
  const [status, setStatus] = useState<MarketDataStatus>(() =>
    adapterRef.current.isReady() ? 'loaded' : 'loading'
  )
  const [isRefreshing, setIsRefreshing] = useState(false)
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null)

  const loadData = useCallback(async (isManualRefresh: boolean) => {
    const adapter = adapterRef.current
    if (isManualRefresh) {
      setIsRefreshing(true)
    } else if (!adapter.isReady()) {
      setStatus('loading')
    }

    try {
      await adapter.fetchAll()
      useWatchlistStore.getState().setItems(adapter.getWatchlist())
      setLastUpdated(new Date())
      setStatus('loaded')
    } catch {
      if (!adapter.isReady()) {
        setStatus('error')
      }
      if (isManualRefresh) {
        throw new Error('No se pudieron actualizar los datos')
      }
    } finally {
      if (isManualRefresh) {
        setIsRefreshing(false)
      }
    }
  }, [])

  useEffect(() => {
    void loadData(false)
  }, [loadData])

  const refresh = useCallback(() => loadData(true), [loadData])

  return (
    <AdapterContext.Provider
      value={{
        adapter: adapterRef.current,
        status,
        isRefreshing,
        lastUpdated,
        refresh,
      }}
    >
      {children}
    </AdapterContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAdapter(): DataProvider {
  const ctx = useContext(AdapterContext)
  if (!ctx) throw new Error('useAdapter must be used within AdapterProvider')
  return ctx.adapter
}

// eslint-disable-next-line react-refresh/only-export-components
export function useMarketData(): Omit<MarketDataContextValue, 'adapter'> {
  const ctx = useContext(AdapterContext)
  if (!ctx) throw new Error('useMarketData must be used within AdapterProvider')
  return {
    status: ctx.status,
    isRefreshing: ctx.isRefreshing,
    lastUpdated: ctx.lastUpdated,
    refresh: ctx.refresh,
  }
}

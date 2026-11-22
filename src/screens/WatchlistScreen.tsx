import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus, RefreshCw, TrendingUp } from 'lucide-react'
import { toast } from 'sonner'
import { useAdapter, useMarketData } from '../AdapterContext'
import { useWatchlistStore } from '../stores/watchlistStore'
import { usePreferencesStore } from '../stores/preferencesStore'
import { calcVariation } from '../utils/variation'
import { getCompanyName } from '../utils/companyNames'
import { formatAssetPrice, formatTime } from '../utils/format'
import VariationBadge from '../components/VariationBadge'
import ManageTickersDrawer from '../components/ManageTickersDrawer'
import { SegmentedControl } from '../components/ui/SegmentedControl'
import { Skeleton } from '../components/ui/Skeleton'
import { cn } from '../lib/utils'
import type { VariationPeriod } from '../adapters/types'

const PERIOD_OPTIONS = [
  { value: '1d', label: '1D' },
  { value: '1w', label: '1S' },
  { value: '1m', label: '1M' },
  { value: '3m', label: '3M' },
] as const satisfies readonly { value: VariationPeriod; label: string }[]

const CURRENCY_OPTIONS = [
  { value: 'ars', label: 'ARS' },
  { value: 'usd', label: 'USD' },
] as const

export default function WatchlistScreen() {
  const navigate = useNavigate()
  const adapter = useAdapter()
  const { status, isRefreshing, lastUpdated, refresh } = useMarketData()
  const { items } = useWatchlistStore()
  const { variationPeriod, setVariationPeriod, currency, setCurrency } = usePreferencesStore()
  const [drawerOpen, setDrawerOpen] = useState(false)

  const prices = adapter.isReady() ? adapter.getPrices() : {}
  const histPrices = adapter.isReady() ? adapter.getHistoryPrices(variationPeriod) : {}

  async function handleRefresh() {
    if (isRefreshing) return
    try {
      await refresh()
    } catch {
      toast.error('No se pudieron actualizar las cotizaciones')
    }
  }

  return (
    <div className="flex h-full flex-col overflow-hidden">
      {/* Header */}
      <header className="sticky top-0 z-10 border-b border-zinc-200/70 bg-white/90 backdrop-blur-md pt-safe sm:border-b-0 sm:bg-transparent sm:backdrop-blur-none">
        <div className="mx-auto max-w-5xl px-4 pt-3 pb-3 sm:px-6 sm:pt-6 sm:pb-2">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h1 className="text-xl font-semibold tracking-tight text-zinc-950 leading-tight sm:text-2xl">
                  Activos
                </h1>
                {lastUpdated && (
                  <p className="mt-0.5 text-[11px] text-zinc-400 tabular-nums">
                    Actualizado {formatTime(lastUpdated)}
                  </p>
                )}
              </div>

              <div className="flex items-center gap-1.5 sm:hidden">
                <button
                  type="button"
                  onClick={handleRefresh}
                  disabled={isRefreshing || status === 'loading'}
                  aria-label="Actualizar precios"
                  className="flex h-10 w-10 items-center justify-center rounded-full text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-900 active:bg-zinc-200/70 disabled:opacity-40"
                >
                  <RefreshCw className={cn('h-4 w-4', isRefreshing && 'animate-spin')} />
                </button>
                <button
                  type="button"
                  onClick={() => setDrawerOpen(true)}
                  aria-label="Gestionar activos"
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-zinc-900 text-white transition-colors hover:bg-zinc-800 active:bg-zinc-950"
                >
                  <Plus className="h-5 w-5" />
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 sm:justify-end">
              <SegmentedControl
                options={PERIOD_OPTIONS}
                value={variationPeriod}
                onChange={setVariationPeriod}
                ariaLabel="Período de variación"
              />
              <SegmentedControl
                options={CURRENCY_OPTIONS}
                value={currency}
                onChange={setCurrency}
                ariaLabel="Moneda"
              />
              <div className="hidden sm:flex items-center gap-1.5 ml-1">
                <button
                  type="button"
                  onClick={handleRefresh}
                  disabled={isRefreshing || status === 'loading'}
                  aria-label="Actualizar precios"
                  className="flex h-9 w-9 items-center justify-center rounded-xl border border-zinc-200/80 bg-white text-zinc-500 transition-colors hover:bg-zinc-50 hover:text-zinc-900 disabled:opacity-40"
                >
                  <RefreshCw className={cn('h-4 w-4', isRefreshing && 'animate-spin')} />
                </button>
                <button
                  type="button"
                  onClick={() => setDrawerOpen(true)}
                  className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-zinc-900 px-3.5 text-xs font-medium text-white transition-colors hover:bg-zinc-800"
                >
                  <Plus className="h-4 w-4" />
                  <span>Agregar</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Content */}
      <main className="flex-1 overflow-y-auto">
        <div className="mx-auto max-w-5xl px-4 py-4 sm:px-6 sm:py-4">
          {status === 'error' && (
            <div className="mx-auto flex max-w-md flex-col items-center justify-center rounded-2xl border border-zinc-200/80 bg-white px-6 py-12 text-center">
              <p className="mb-1 text-sm font-medium text-zinc-900">Sin conexión con los datos</p>
              <p className="mb-4 text-xs text-zinc-500">
                No se pudieron cargar las cotizaciones en este momento.
              </p>
              <button
                type="button"
                onClick={handleRefresh}
                className="inline-flex h-10 items-center gap-2 rounded-xl bg-zinc-900 px-4 text-xs font-medium text-white active:bg-zinc-800"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Reintentar
              </button>
            </div>
          )}

          {status === 'loading' && items.length === 0 && (
            <div className="divide-y divide-zinc-100 rounded-2xl border border-zinc-200/80 bg-white overflow-hidden sm:grid sm:grid-cols-2 sm:gap-3 sm:divide-y-0 sm:border-0 sm:bg-transparent">
              {Array.from({ length: 6 }).map((_, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between px-4 py-3.5 sm:rounded-2xl sm:border sm:border-zinc-200/80 sm:bg-white"
                >
                  <div className="space-y-2">
                    <Skeleton className="h-4 w-16" />
                    <Skeleton className="h-3 w-28" />
                  </div>
                  <div className="flex flex-col items-end space-y-2">
                    <Skeleton className="h-4 w-20" />
                    <Skeleton className="h-5 w-14 rounded-full" />
                  </div>
                </div>
              ))}
            </div>
          )}

          {status !== 'error' && items.length > 0 && (
            <div className="divide-y divide-zinc-100 rounded-2xl border border-zinc-200/80 bg-white overflow-hidden sm:grid sm:grid-cols-2 sm:gap-3 sm:divide-y-0 sm:border-0 sm:bg-transparent sm:overflow-visible">
              {items.map((symbol) => {
                const current = prices[symbol]
                const hist = histPrices[symbol]
                const isRowLoading = status === 'loading'
                const variation =
                  current && hist
                    ? currency === 'ars'
                      ? calcVariation(current.ars, hist.ars ?? undefined)
                      : calcVariation(current.usd, hist.usd ?? undefined)
                    : null
                const companyName = getCompanyName(symbol)

                return (
                  <button
                    key={symbol}
                    type="button"
                    onClick={() => navigate(`/asset/${symbol}`)}
                    className="flex min-h-[64px] w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors hover:bg-zinc-50/80 active:bg-zinc-100/70 sm:rounded-2xl sm:border sm:border-zinc-200/80 sm:bg-white sm:hover:border-zinc-300"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="text-[15px] font-semibold tracking-tight text-zinc-950">
                        {symbol}
                      </p>
                      {companyName && (
                        <p className="mt-0.5 truncate text-xs text-zinc-500">{companyName}</p>
                      )}
                    </div>

                    <div className="shrink-0 text-right">
                      {isRowLoading ? (
                        <div className="flex flex-col items-end gap-1.5">
                          <Skeleton className="h-4 w-20" />
                          <Skeleton className="h-5 w-14 rounded-full" />
                        </div>
                      ) : (
                        <div className="flex flex-col items-end gap-1">
                          <p className="text-[15px] font-semibold tabular-nums text-zinc-950">
                            {current
                              ? formatAssetPrice(
                                  currency === 'ars' ? current.ars : current.usd,
                                  currency
                                )
                              : '—'}
                          </p>
                          <VariationBadge value={variation} />
                        </div>
                      )}
                    </div>
                  </button>
                )
              })}
            </div>
          )}

          {status === 'loaded' && items.length === 0 && (
            <div className="mx-auto flex max-w-md flex-col items-center justify-center rounded-2xl border border-zinc-200/80 bg-white px-6 py-14 text-center">
              <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-zinc-100 text-zinc-500">
                <TrendingUp className="h-5 w-5" />
              </div>
              <p className="text-sm font-semibold text-zinc-950">Tu lista está vacía</p>
              <p className="mt-1 mb-5 text-xs text-zinc-500">
                Agregá acciones, CEDEARs o bonos para seguir su evolución.
              </p>
              <button
                type="button"
                onClick={() => setDrawerOpen(true)}
                className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-zinc-900 px-4 text-xs font-medium text-white active:bg-zinc-800"
              >
                <Plus className="h-4 w-4" />
                Agregar primer activo
              </button>
            </div>
          )}
        </div>
      </main>

      <ManageTickersDrawer open={drawerOpen} onOpenChange={setDrawerOpen} />
    </div>
  )
}

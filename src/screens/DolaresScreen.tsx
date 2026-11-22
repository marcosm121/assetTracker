import { RefreshCw } from 'lucide-react'
import { toast } from 'sonner'
import { useAdapter, useMarketData } from '../AdapterContext'
import { usePreferencesStore } from '../stores/preferencesStore'
import { calcVariation } from '../utils/variation'
import { formatDollarPrice, formatTime } from '../utils/format'
import VariationBadge from '../components/VariationBadge'
import { SegmentedControl } from '../components/ui/SegmentedControl'
import { Skeleton } from '../components/ui/Skeleton'
import { cn } from '../lib/utils'
import type { DollarRates, VariationPeriod } from '../adapters/types'

const DOLLAR_META: { key: keyof DollarRates; label: string; subtitle: string }[] = [
  { key: 'oficial', label: 'Oficial', subtitle: 'Referencia' },
  { key: 'blue', label: 'Blue', subtitle: 'Informal' },
  { key: 'bolsa', label: 'MEP', subtitle: 'Bolsa' },
  { key: 'contadoconliqui', label: 'CCL', subtitle: 'Contado con liqui' },
]

const PERIOD_OPTIONS = [
  { value: '1d', label: '1D' },
  { value: '1w', label: '1S' },
  { value: '1m', label: '1M' },
  { value: '3m', label: '3M' },
] as const satisfies readonly { value: VariationPeriod; label: string }[]

const EMPTY_RATES: DollarRates = {
  oficial: null,
  blue: null,
  bolsa: null,
  contadoconliqui: null,
}

export default function DolaresScreen() {
  const adapter = useAdapter()
  const { status, isRefreshing, lastUpdated, refresh } = useMarketData()
  const { variationPeriod, setVariationPeriod } = usePreferencesStore()

  const rates = adapter.isReady() ? adapter.getDollarRates() : EMPTY_RATES
  const histRates = adapter.isReady() ? adapter.getHistoryDollarRates(variationPeriod) : EMPTY_RATES
  const oficial = rates.oficial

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
                  Dólares
                </h1>
                {lastUpdated && (
                  <p className="mt-0.5 text-[11px] text-zinc-400 tabular-nums">
                    Actualizado {formatTime(lastUpdated)}
                  </p>
                )}
              </div>

              <button
                type="button"
                onClick={handleRefresh}
                disabled={isRefreshing || status === 'loading'}
                aria-label="Actualizar cotizaciones"
                className="flex h-10 w-10 items-center justify-center rounded-full text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-900 active:bg-zinc-200/70 disabled:opacity-40 sm:hidden"
              >
                <RefreshCw className={cn('h-4 w-4', isRefreshing && 'animate-spin')} />
              </button>
            </div>

            <div className="flex items-center gap-2">
              <SegmentedControl
                options={PERIOD_OPTIONS}
                value={variationPeriod}
                onChange={setVariationPeriod}
                ariaLabel="Período de variación"
              />
              <button
                type="button"
                onClick={handleRefresh}
                disabled={isRefreshing || status === 'loading'}
                aria-label="Actualizar cotizaciones"
                className="hidden sm:flex h-9 w-9 items-center justify-center rounded-xl border border-zinc-200/80 bg-white text-zinc-500 transition-colors hover:bg-zinc-50 hover:text-zinc-900 disabled:opacity-40"
              >
                <RefreshCw className={cn('h-4 w-4', isRefreshing && 'animate-spin')} />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Content */}
      <main className="flex-1 overflow-y-auto">
        <div className="mx-auto max-w-5xl px-4 py-4 sm:px-6">
          {status === 'error' ? (
            <div className="mx-auto flex max-w-md flex-col items-center justify-center rounded-2xl border border-zinc-200/80 bg-white px-6 py-12 text-center">
              <p className="mb-1 text-sm font-medium text-zinc-900">Sin conexión con los datos</p>
              <p className="mb-4 text-xs text-zinc-500">
                No se pudieron cargar las cotizaciones del dólar.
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
          ) : status === 'loading' ? (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <div
                  key={i}
                  className="space-y-3 rounded-2xl border border-zinc-200/80 bg-white p-4"
                >
                  <Skeleton className="h-4 w-16" />
                  <Skeleton className="h-7 w-24" />
                  <Skeleton className="h-5 w-16 rounded-full" />
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {DOLLAR_META.map(({ key, label, subtitle }) => {
                const current = rates[key] ?? null
                const hist = histRates[key] ?? undefined
                const variation = current !== null ? calcVariation(current, hist) : null
                const brecha =
                  key !== 'oficial' && current !== null && oficial !== null && oficial > 0
                    ? ((current - oficial) / oficial) * 100
                    : null

                return (
                  <div
                    key={key}
                    className="flex flex-col justify-between rounded-2xl border border-zinc-200/80 bg-white p-4"
                  >
                    <div>
                      <h2 className="text-sm font-semibold text-zinc-950">{label}</h2>
                      <p className="mt-0.5 text-[11px] text-zinc-400">{subtitle}</p>
                    </div>

                    <div className="mt-4">
                      <p className="text-2xl font-bold tracking-tight tabular-nums text-zinc-950">
                        {formatDollarPrice(current)}
                      </p>
                      <div className="mt-2 flex flex-wrap items-center gap-1.5">
                        <VariationBadge value={variation} />
                      </div>
                      {brecha !== null && (
                        <p className="mt-2 text-[11px] tabular-nums text-zinc-400">
                          Brecha {brecha >= 0 ? '+' : ''}
                          {brecha.toFixed(1)}%
                        </p>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </main>
    </div>
  )
}

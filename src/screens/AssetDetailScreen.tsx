import { useCallback, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ChevronLeft } from 'lucide-react'
import { useAdapter, useMarketData } from '../AdapterContext'
import { usePreferencesStore } from '../stores/preferencesStore'
import { calcVariation } from '../utils/variation'
import { getCompanyName } from '../utils/companyNames'
import { formatAssetPrice, formatShortDate } from '../utils/format'
import VariationBadge from '../components/VariationBadge'
import AssetChart, { type CrosshairPoint } from '../components/AssetChart'
import { SegmentedControl } from '../components/ui/SegmentedControl'
import { Skeleton } from '../components/ui/Skeleton'
import type { VariationPeriod } from '../adapters/types'

const PERIOD_META: { period: VariationPeriod; short: string; label: string; hero: string }[] = [
  { period: '1d', short: '1D', label: 'Diario', hero: 'Hoy' },
  { period: '1w', short: '1S', label: 'Semanal', hero: 'Última semana' },
  { period: '1m', short: '1M', label: 'Mensual', hero: 'Último mes' },
  { period: '3m', short: '3M', label: 'Trimestral', hero: 'Últimos 3 meses' },
]

const CURRENCY_OPTIONS = [
  { value: 'ars', label: 'ARS' },
  { value: 'usd', label: 'USD' },
] as const

export default function AssetDetailScreen() {
  const { symbol } = useParams<{ symbol: string }>()
  const navigate = useNavigate()
  const adapter = useAdapter()
  const { status } = useMarketData()
  const { currency, setCurrency, variationPeriod } = usePreferencesStore()
  const [scrubPoint, setScrubPoint] = useState<CrosshairPoint | null>(null)

  const handleCrosshairPoint = useCallback((point: CrosshairPoint | null) => {
    setScrubPoint(point)
  }, [])

  if (!symbol) return null

  const prices = adapter.isReady() ? adapter.getPrices() : {}
  const allHistory = adapter.isReady()
    ? adapter.getAllHistoryPrices()
    : { '1d': {}, '1w': {}, '1m': {}, '3m': {} }
  const current = prices[symbol]
  const companyName = getCompanyName(symbol)

  const heroHist = allHistory[variationPeriod][symbol]
  const heroVariation =
    current && heroHist
      ? currency === 'ars'
        ? calcVariation(current.ars, heroHist.ars ?? undefined)
        : calcVariation(current.usd, heroHist.usd ?? undefined)
      : null

  const heroMeta = PERIOD_META.find((p) => p.period === variationPeriod) ?? PERIOD_META[0]

  const displayedPrice = scrubPoint
    ? formatAssetPrice(scrubPoint.value, currency)
    : current
      ? formatAssetPrice(currency === 'ars' ? current.ars : current.usd, currency)
      : '—'

  return (
    <div className="flex h-full flex-col overflow-hidden">
      {/* Header */}
      <header className="sticky top-0 z-10 border-b border-zinc-200/70 bg-white/90 backdrop-blur-md pt-safe">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-2 px-3 py-2.5 sm:px-6">
          <div className="flex min-w-0 items-center gap-1">
            <button
              type="button"
              onClick={() => navigate(-1)}
              aria-label="Volver"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-950 active:bg-zinc-200/70"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <span className="truncate text-base font-semibold tracking-tight text-zinc-950">
              {symbol}
            </span>
          </div>

          <SegmentedControl
            options={CURRENCY_OPTIONS}
            value={currency}
            onChange={setCurrency}
            ariaLabel="Moneda"
          />
        </div>
      </header>

      <main className="flex-1 overflow-y-auto pb-safe">
        <div className="mx-auto max-w-5xl space-y-5 px-4 py-5 sm:px-6 sm:py-6">
          {/* Hero */}
          <section className="px-1">
            {companyName && <p className="mb-1 text-sm text-zinc-500">{companyName}</p>}

            {status === 'loading' && !current ? (
              <div className="space-y-2.5">
                <Skeleton className="h-10 w-44" />
                <Skeleton className="h-6 w-32 rounded-full" />
              </div>
            ) : (
              <>
                <p className="text-4xl font-bold tracking-tight tabular-nums text-zinc-950">
                  {displayedPrice}
                </p>

                <div className="mt-2.5 flex min-h-[26px] items-center gap-2">
                  {scrubPoint ? (
                    <span className="inline-flex items-center rounded-full bg-zinc-100 px-2.5 py-1 text-xs font-medium tabular-nums text-zinc-600">
                      {formatShortDate(scrubPoint.date)}
                    </span>
                  ) : (
                    <>
                      <VariationBadge value={heroVariation} size="md" />
                      <span className="text-xs text-zinc-400">{heroMeta.hero}</span>
                    </>
                  )}
                </div>
              </>
            )}
          </section>

          {/* Chart + Performance side-by-side on Fold landscape / Desktop */}
          <div className="space-y-5 md:grid md:grid-cols-12 md:items-start md:gap-5 md:space-y-0">
            <div className="md:col-span-7 lg:col-span-8">
              <AssetChart
                symbol={symbol}
                currency={currency}
                onCrosshairPoint={handleCrosshairPoint}
              />
            </div>

            <section className="md:col-span-5 lg:col-span-4">
              <h2 className="mb-2.5 px-1 text-xs font-medium uppercase tracking-wider text-zinc-400">
                Rendimiento
              </h2>
              <div className="grid grid-cols-2 gap-2.5">
                {PERIOD_META.map(({ period, short, label }) => {
                  const hist = allHistory[period][symbol]
                  const variation =
                    current && hist
                      ? currency === 'ars'
                        ? calcVariation(current.ars, hist.ars ?? undefined)
                        : calcVariation(current.usd, hist.usd ?? undefined)
                      : null
                  const histPriceStr = hist
                    ? formatAssetPrice(currency === 'ars' ? hist.ars : hist.usd, currency)
                    : '—'

                  return (
                    <div
                      key={period}
                      className="rounded-2xl border border-zinc-200/80 bg-white p-3.5"
                    >
                      <div className="mb-2 flex items-center justify-between">
                        <span className="text-xs font-medium text-zinc-500">{label}</span>
                        <span className="rounded-md bg-zinc-100 px-1.5 py-0.5 text-[10px] font-semibold text-zinc-500">
                          {short}
                        </span>
                      </div>
                      <p className="mb-1.5 text-sm font-semibold tabular-nums text-zinc-950">
                        {histPriceStr}
                      </p>
                      <VariationBadge value={variation} />
                    </div>
                  )
                })}
              </div>
            </section>
          </div>
        </div>
      </main>
    </div>
  )
}

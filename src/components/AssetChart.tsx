import { useEffect, useRef, useState } from 'react'
import {
  createChart,
  AreaSeries,
  type IChartApi,
  type ISeriesApi,
  type AreaData,
  type WhitespaceData,
  type UTCTimestamp,
  type MouseEventParams,
} from 'lightweight-charts'
import { useAdapter } from '../AdapterContext'
import { SegmentedControl } from './ui/SegmentedControl'
import { Skeleton } from './ui/Skeleton'
import type { ChartRange, PricePoint } from '../adapters/types'

export interface CrosshairPoint {
  date: string
  value: number
}

interface Props {
  symbol: string
  currency: 'ars' | 'usd'
  onCrosshairPoint?: (point: CrosshairPoint | null) => void
}

const RANGES = [
  { value: 7, label: '7D' },
  { value: 30, label: '30D' },
  { value: 90, label: '90D' },
] as const satisfies readonly { value: ChartRange; label: string }[]

type Status = 'loading' | 'error' | 'loaded'

const EMPTY_POINTS: PricePoint[] = []

const UP = { line: '#059669', top: 'rgba(5, 150, 105, 0.16)', bottom: 'rgba(5, 150, 105, 0.0)' }
const DOWN = { line: '#e11d48', top: 'rgba(225, 29, 72, 0.16)', bottom: 'rgba(225, 29, 72, 0.0)' }

function toTime(date: string): UTCTimestamp {
  return (Date.parse(`${date}T00:00:00Z`) / 1000) as UTCTimestamp
}

function toIsoDate(timestamp: UTCTimestamp): string {
  return new Date((timestamp as number) * 1000).toISOString().split('T')[0]
}

function toSeriesData(points: PricePoint[], currency: 'ars' | 'usd'): (AreaData | WhitespaceData)[] {
  return points.map((p) => {
    const value = currency === 'ars' ? p.ars : p.usd
    const time = toTime(p.date)
    return value === null ? { time } : { time, value }
  })
}

function isPositiveTrend(points: PricePoint[], currency: 'ars' | 'usd'): boolean {
  const values = points
    .map((p) => (currency === 'ars' ? p.ars : p.usd))
    .filter((v): v is number => v !== null)
  if (values.length < 2) return true
  return values[values.length - 1] >= values[0]
}

export default function AssetChart({ symbol, currency, onCrosshairPoint }: Props) {
  const adapter = useAdapter()
  const [range, setRange] = useState<ChartRange>(30)
  const requestKey = `${symbol}:${range}`
  const [fetchState, setFetchState] = useState<{
    key: string
    points: PricePoint[]
    error: boolean
  }>({ key: '', points: [], error: false })

  const status: Status =
    fetchState.key !== requestKey ? 'loading' : fetchState.error ? 'error' : 'loaded'
  const points = fetchState.key === requestKey ? fetchState.points : EMPTY_POINTS

  const containerRef = useRef<HTMLDivElement>(null)
  const chartRef = useRef<IChartApi | null>(null)
  const seriesRef = useRef<ISeriesApi<'Area'> | null>(null)
  const callbackRef = useRef(onCrosshairPoint)

  useEffect(() => {
    callbackRef.current = onCrosshairPoint
  }, [onCrosshairPoint])

  useEffect(() => {
    let cancelled = false
    callbackRef.current?.(null)

    adapter
      .fetchHistorySeries(symbol, range)
      .then((data) => {
        if (cancelled) return
        setFetchState({ key: requestKey, points: data, error: false })
      })
      .catch(() => {
        if (cancelled) return
        setFetchState({ key: requestKey, points: [], error: true })
      })

    return () => {
      cancelled = true
    }
  }, [adapter, symbol, range, requestKey])

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    const chart = createChart(container, {
      height: 210,
      layout: {
        background: { color: 'transparent' },
        textColor: '#a1a1aa',
        fontFamily: 'Inter, system-ui, sans-serif',
        fontSize: 11,
        attributionLogo: false,
      },
      grid: {
        vertLines: { visible: false },
        horzLines: { color: '#f4f4f5' },
      },
      rightPriceScale: {
        borderVisible: false,
        scaleMargins: { top: 0.12, bottom: 0.08 },
      },
      timeScale: {
        borderVisible: false,
        timeVisible: false,
      },
      handleScale: false,
      handleScroll: false,
      crosshair: {
        horzLine: { visible: false, labelVisible: false },
        vertLine: {
          color: '#d4d4d8',
          width: 1,
          style: 2,
          labelVisible: false,
        },
      },
    })

    const series = chart.addSeries(AreaSeries, {
      lineWidth: 2,
      priceLineVisible: false,
      lastValueVisible: false,
      crosshairMarkerRadius: 4,
    })

    chartRef.current = chart
    seriesRef.current = series

    const handleCrosshair = (param: MouseEventParams) => {
      if (!param.time || !param.point) {
        callbackRef.current?.(null)
        return
      }
      const dataPoint = param.seriesData.get(series) as AreaData | undefined
      if (dataPoint && typeof dataPoint.value === 'number') {
        callbackRef.current?.({
          date: toIsoDate(param.time as UTCTimestamp),
          value: dataPoint.value,
        })
      } else {
        callbackRef.current?.(null)
      }
    }

    chart.subscribeCrosshairMove(handleCrosshair)

    const observer = new ResizeObserver((entries) => {
      const width = entries[0]?.contentRect.width
      if (width) chart.applyOptions({ width })
    })
    observer.observe(container)

    return () => {
      chart.unsubscribeCrosshairMove(handleCrosshair)
      observer.disconnect()
      chart.remove()
      chartRef.current = null
      seriesRef.current = null
      callbackRef.current?.(null)
    }
  }, [])

  useEffect(() => {
    const series = seriesRef.current
    const chart = chartRef.current
    if (!series || !chart || status !== 'loaded') return

    const up = isPositiveTrend(points, currency)
    const colors = up ? UP : DOWN
    const values = points
      .map((p) => (currency === 'ars' ? p.ars : p.usd))
      .filter((v): v is number => v !== null)
    const isSmallUsd = currency === 'usd' && values.some((v) => v > 0 && v < 1)

    series.applyOptions({
      lineColor: colors.line,
      topColor: colors.top,
      bottomColor: colors.bottom,
      priceFormat:
        currency === 'usd'
          ? isSmallUsd
            ? { type: 'price', precision: 4, minMove: 0.0001 }
            : { type: 'price', precision: 2, minMove: 0.01 }
          : { type: 'price', precision: 0, minMove: 1 },
    })
    series.setData(toSeriesData(points, currency))
    chart.timeScale().fitContent()
  }, [points, currency, status])

  const hasData =
    status === 'loaded' &&
    points.some((p) => (currency === 'ars' ? p.ars : p.usd) !== null)

  return (
    <section className="rounded-2xl border border-zinc-200/80 bg-white overflow-hidden">
      <div className="flex items-center justify-between px-4 pt-3.5 pb-2">
        <h2 className="text-xs font-medium uppercase tracking-wider text-zinc-400">
          Evolución
        </h2>
        <SegmentedControl
          options={RANGES}
          value={range}
          onChange={setRange}
          ariaLabel="Rango del gráfico"
        />
      </div>

      <div className="relative px-2 pb-2 pt-1">
        <div ref={containerRef} className={hasData ? '' : 'opacity-0'} />
        {status === 'loading' && (
          <div className="absolute inset-0 flex items-center justify-center p-4">
            <Skeleton className="h-full w-full rounded-xl" />
          </div>
        )}
        {status === 'error' && (
          <div className="absolute inset-0 flex items-center justify-center text-xs text-zinc-400">
            No se pudo cargar el gráfico
          </div>
        )}
        {status === 'loaded' && !hasData && (
          <div className="absolute inset-0 flex items-center justify-center text-xs text-zinc-400">
            Sin datos históricos para este período
          </div>
        )}
      </div>
    </section>
  )
}

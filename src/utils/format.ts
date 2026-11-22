export type Currency = 'ars' | 'usd'

/**
 * Formats an asset price with adaptive precision for clean financial readability:
 * - ARS >= 1000: no decimals (e.g. "$45.200")
 * - ARS < 1000: up to 2 decimals (e.g. "$420,50")
 * - USD >= 1: 2 decimals (e.g. "US$ 61,39")
 * - USD < 1: 4 decimals (e.g. "US$ 0,6414")
 */
export function formatAssetPrice(value: number | null | undefined, currency: Currency): string {
  if (value === null || value === undefined || Number.isNaN(value)) return '—'

  if (currency === 'ars') {
    const abs = Math.abs(value)
    return `$${value.toLocaleString('es-AR', {
      minimumFractionDigits: abs >= 1000 ? 0 : 2,
      maximumFractionDigits: abs >= 1000 ? 0 : 2,
    })}`
  }

  const abs = Math.abs(value)
  const digits = abs > 0 && abs < 1 ? 4 : 2
  return `US$ ${value.toLocaleString('es-AR', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  })}`
}

export function formatDollarPrice(value: number | null | undefined): string {
  if (value === null || value === undefined || Number.isNaN(value)) return '—'
  return `$${value.toLocaleString('es-AR', {
    minimumFractionDigits: 0,
    maximumFractionDigits: value >= 100 ? 0 : 2,
  })}`
}

export function formatShortDate(isoDate: string): string {
  const [year, month, day] = isoDate.split('-').map(Number)
  if (!year || !month || !day) return isoDate
  const date = new Date(Date.UTC(year, month - 1, day))
  return date.toLocaleDateString('es-AR', {
    day: 'numeric',
    month: 'short',
    timeZone: 'UTC',
  })
}

export function formatTime(date: Date): string {
  return date.toLocaleTimeString('es-AR', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  })
}

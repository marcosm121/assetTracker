import type { NewsCategory } from '../adapters/types'

export const CATEGORY_LABELS: Record<NewsCategory, string> = {
  argentina: 'Argentina',
  global: 'Global',
  geopolitics: 'Geopolítica',
  watchlist: 'Watchlist',
}

export const CATEGORY_COLORS: Record<NewsCategory, string> = {
  argentina: 'bg-sky-50 text-sky-700 ring-1 ring-inset ring-sky-200/70',
  global: 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-200/70',
  geopolitics: 'bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-200/70',
  watchlist: 'bg-zinc-100 text-zinc-700 ring-1 ring-inset ring-zinc-200/80',
}

export function relativeTime(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime()
  const diffMin = Math.floor(diffMs / 60_000)
  if (diffMin < 1) return 'ahora'
  if (diffMin < 60) return `hace ${diffMin}m`
  const diffHours = Math.floor(diffMin / 60)
  if (diffHours < 24) return `hace ${diffHours}h`
  return `hace ${Math.floor(diffHours / 24)}d`
}

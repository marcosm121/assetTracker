import type { VariationPeriod } from '../adapters/types'

export interface Preferences {
  variationPeriod: VariationPeriod
  currency?: 'ars' | 'usd'
}

const KEYS = {
  WATCHLIST: 'assets_tracker_watchlist',
  PREFERENCES: 'assets_tracker_preferences',
}

export function saveWatchlist(items: string[]): void {
  localStorage.setItem(KEYS.WATCHLIST, JSON.stringify(items))
}

export function loadWatchlist(): string[] {
  const raw = localStorage.getItem(KEYS.WATCHLIST)
  if (!raw) return []
  try {
    return JSON.parse(raw)
  } catch {
    return []
  }
}

export function savePreferences(prefs: Partial<Preferences>): void {
  const current = loadPreferences()
  localStorage.setItem(KEYS.PREFERENCES, JSON.stringify({ ...current, ...prefs }))
}

export function loadPreferences(): Preferences {
  const raw = localStorage.getItem(KEYS.PREFERENCES)
  if (!raw) return { variationPeriod: '1d', currency: 'ars' }
  try {
    const parsed = JSON.parse(raw) as Partial<Preferences>
    return {
      variationPeriod: parsed.variationPeriod ?? '1d',
      currency: parsed.currency === 'usd' ? 'usd' : 'ars',
    }
  } catch {
    return { variationPeriod: '1d', currency: 'ars' }
  }
}

import { create } from 'zustand'
import { loadPreferences, savePreferences } from '../utils/storage'
import type { VariationPeriod } from '../adapters/types'

interface PreferencesState {
  variationPeriod: VariationPeriod
  setVariationPeriod: (period: VariationPeriod) => void
  currency: 'ars' | 'usd'
  setCurrency: (c: 'ars' | 'usd') => void
}

const initial = loadPreferences()

export const usePreferencesStore = create<PreferencesState>((set) => ({
  variationPeriod: initial.variationPeriod,

  setVariationPeriod: (period) => {
    savePreferences({ variationPeriod: period })
    set({ variationPeriod: period })
  },

  currency: initial.currency ?? 'ars',

  setCurrency: (c) => {
    savePreferences({ currency: c })
    set({ currency: c })
  },
}))

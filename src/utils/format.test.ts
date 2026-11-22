import { describe, it, expect } from 'vitest'
import { formatAssetPrice, formatDollarPrice, formatShortDate } from './format'

describe('formatAssetPrice', () => {
  it('returns em dash for null or undefined', () => {
    expect(formatAssetPrice(null, 'ars')).toBe('—')
    expect(formatAssetPrice(undefined, 'usd')).toBe('—')
  })

  it('formats USD >= 1 with 2 decimals and USD < 1 with 4 decimals', () => {
    expect(formatAssetPrice(61.3888, 'usd')).toContain('61,39')
    expect(formatAssetPrice(0.6414, 'usd')).toContain('0,6414')
  })

  it('formats ARS >= 1000 without decimals and < 1000 with 2 decimals', () => {
    expect(formatAssetPrice(45200.75, 'ars')).toBe('$45.201')
    expect(formatAssetPrice(420.5, 'ars')).toBe('$420,50')
  })
})

describe('formatDollarPrice', () => {
  it('returns em dash for null', () => {
    expect(formatDollarPrice(null)).toBe('—')
  })

  it('formats integer dollar values cleanly', () => {
    expect(formatDollarPrice(1245)).toBe('$1.245')
  })
})

describe('formatShortDate', () => {
  it('formats YYYY-MM-DD in es-AR short form', () => {
    const out = formatShortDate('2026-04-05')
    expect(out).toContain('5')
  })
})

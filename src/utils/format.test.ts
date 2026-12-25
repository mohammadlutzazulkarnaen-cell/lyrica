import { describe, expect, it } from 'vitest'
import { formatDuration, formatLongDuration } from './format'

describe('formatDuration', () => {
  it('formats minutes and seconds', () => {
    expect(formatDuration(0)).toBe('0:00')
    expect(formatDuration(210000)).toBe('3:30')
    expect(formatDuration(185000)).toBe('3:05')
    expect(formatDuration(3599000)).toBe('59:59')
  })

  it('formats long items with hours', () => {
    expect(formatDuration(3600000)).toBe('1:00:00')
    expect(formatDuration(3723000)).toBe('1:02:03')
  })

  it('rounds partial seconds and never goes negative', () => {
    expect(formatDuration(59999)).toBe('1:00')
    expect(formatDuration(-1000)).toBe('0:00')
  })
})

describe('formatLongDuration', () => {
  it('formats minutes under one hour', () => {
    expect(formatLongDuration(0)).toBe('0 min')
    expect(formatLongDuration(395000)).toBe('7 min')
  })

  it('formats hours and minutes', () => {
    expect(formatLongDuration(3600000)).toBe('1 hr')
    expect(formatLongDuration(5400000)).toBe('1 hr 30 min')
  })
})

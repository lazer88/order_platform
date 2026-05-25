import { formatNumber, formatTime, toPrice } from '../common/index'

describe('formatNumber', () => {
  it('should format number', () => {
    // formatNumber returns string as-is for normal numbers
    expect(formatNumber(1234.567)).toBe('1234.567')
    expect(formatNumber(0)).toBe('0')
  })
})

describe('formatTime', () => {
  it('should format date', () => {
    // formatTime uses lowercase format tokens
    expect(formatTime('2024-01-01', 'yyyy-MM-dd')).toBe('2024-01-01')
  })
})

describe('toPrice', () => {
  it('should format price', () => {
    expect(toPrice(1234.56)).toBe('1,234.56')
    expect(toPrice(0)).toBe('0.00')
  })
})
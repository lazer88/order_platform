import { vi, describe, it, expect } from 'vitest'

// Mock the store module before importing
vi.mock('@/store', () => ({
  default: {
    getState: () => ({ 
      counter: { btnGatherer: { a: true, b: false } } 
    })
  }
}))

// Import after mocking
import { getBtnJurisdiction } from '../common/index'

describe('getBtnJurisdiction', () => {
  it('should return true/false for permission key', () => {
    // getBtnJurisdiction 判断 key 是否存在于 btnGatherer，与值无关
    expect(getBtnJurisdiction('a')).toBe(true)  // a 存在 → true
    expect(getBtnJurisdiction('b')).toBe(true)  // b 存在(值false) → true
    expect(getBtnJurisdiction('c')).toBe(false) // c 不存在 → false
  })
})
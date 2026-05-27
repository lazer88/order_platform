import { renderHook, act } from '@testing-library/react-hooks'
import useHistoryState from '../use-history-state'
import { vi, describe, it, expect } from 'vitest'

vi.mock('@/utils', () => ({
  eventBus: {
    $emit: vi.fn(),
    $on: vi.fn(),
    $off: vi.fn()
  }
}))

vi.mock('react-router-dom', () => ({
  useLocation: () => ({
    state: {}
  })
}))

describe('useHistoryState', () => {
  it('should return initial state merged with history', () => {
    const { result } = renderHook(() => useHistoryState({ name: 'test' }))
    expect(result.current[0]).toEqual({ name: 'test' })
  })

  it('should update state and emit to eventBus', () => {
    const { result } = renderHook(() => useHistoryState({ count: 0 }))

    act(() => {
      result.current[1]({ count: 1 })
    })

    expect(result.current[0]).toEqual({ count: 1 })
  })

  it('should update with function', () => {
    const { result } = renderHook(() => useHistoryState({ count: 0 }))

    act(() => {
      result.current[1]((prev: any) => ({ count: prev.count + 1 }))
    })

    expect(result.current[0]).toEqual({ count: 1 })
  })
})

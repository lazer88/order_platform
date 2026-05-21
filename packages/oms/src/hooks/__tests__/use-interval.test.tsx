import { renderHook, act } from '@testing-library/react-hooks'
import { useInterval } from '../index'
import { vi, describe, it, expect, beforeEach, afterEach } from 'vitest'

vi.useFakeTimers()

describe('useInterval', () => {
  it('should call callback periodically', () => {
    const fn = vi.fn()
    renderHook(() => useInterval(fn, 1000))
    act(() => { vi.advanceTimersByTime(3000) })
    expect(fn).toHaveBeenCalledTimes(3)
  })

  it('should handle null callback gracefully', () => {
    expect(() => {
      renderHook(() => useInterval(null, 1000))
    }).not.toThrow()
  })

  it('should clear interval on unmount', () => {
    const fn = vi.fn()
    const { unmount } = renderHook(() => useInterval(fn, 1000))
    
    act(() => { vi.advanceTimersByTime(500) })
    expect(fn).toHaveBeenCalledTimes(0)
    
    unmount()
    
    act(() => { vi.advanceTimersByTime(2000) })
    expect(fn).toHaveBeenCalledTimes(0)
  })
})
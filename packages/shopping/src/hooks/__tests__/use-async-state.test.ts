import { renderHook, act } from '@testing-library/react-hooks'
import useAsyncState from '../use-async-state'
import { vi, describe, it, expect } from 'vitest'

describe('useAsyncState', () => {
  it('should return initial state', () => {
    const { result } = renderHook(() => useAsyncState({ name: 'test' }))
    expect(result.current[0]).toEqual({ name: 'test' })
  })

  it('should update state synchronously', () => {
    const { result } = renderHook(() => useAsyncState({ count: 0 }))
    
    act(() => {
      result.current[1]({ count: 1 })
    })
    
    expect(result.current[0]).toEqual({ count: 1 })
  })

  it('should update with function', () => {
    const { result } = renderHook(() => useAsyncState({ count: 0 }))
    
    act(() => {
      result.current[1](prev => ({ count: prev.count + 1 }))
    })
    
    expect(result.current[0]).toEqual({ count: 1 })
  })

  it('should not update after unmount', () => {
    const { result, unmount } = renderHook(() => useAsyncState({ count: 0 }))
    
    unmount()
    
    act(() => {
      result.current[1]({ count: 999 })
    })
    
    // Should not update because renderRef.current is false after unmount
    expect(result.current[0]).toEqual({ count: 0 })
  })
})
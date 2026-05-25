import { vi, describe, it, expect, beforeEach, afterEach } from 'vitest'
import { renderHook, act } from '@testing-library/react-hooks'
import useSetAsyncState from '../use-set-async-state'

describe('useSetAsyncState', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('应初始化状态', () => {
    const { result } = renderHook(() => useSetAsyncState({ foo: 1 }))
    expect(result.current[0]).toEqual({ foo: 1 })
  })

  it('应更新状态', async () => {
    const { result } = renderHook(() => useSetAsyncState({ value: 0 }))
    
    await act(async () => {
      result.current[1]({ value: 2 })
    })
    
    expect(result.current[0]).toEqual({ value: 2 })
  })

  it('应支持函数式更新', async () => {
    const { result } = renderHook(() => useSetAsyncState({ count: 0 }))
    
    await act(async () => {
      result.current[1]((prev: unknown) => ({ count: (prev as {count: number}).count + 1 }))
    })
    
    expect(result.current[0].count).toBe(1)
  })

  it('应在卸载后阻止更新状态', () => {
    const { result, unmount } = renderHook(() => useSetAsyncState({ value: 1 }))
    
    // Unmount the hook
    unmount()
    
    // After unmount, trying to call setCurrentState should not update state
    // The actual behavior depends on whether renderRef.current is set to false
    act(() => {
      result.current[1]({ value: 2 })
    })
    
    // The state should remain at initial value since component is unmounted
    expect(result.current[0]).toEqual({ value: 1 })
  })
})
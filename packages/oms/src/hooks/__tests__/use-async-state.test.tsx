import { renderHook, act } from '@testing-library/react-hooks'
import useAsyncState from '../use-async-state'

describe('useAsyncState', () => {
  it('should initialize with default value', () => {
    const { result } = renderHook(() => useAsyncState({ value: 1 }))
    expect(result.current[0].value).toBe(1)
  })

  it('should update state asynchronously', async () => {
    const { result } = renderHook(() => useAsyncState({ value: 0 }))
    await act(async () => {
      await result.current[1]({ value: 2 })
    })
    expect(result.current[0].value).toBe(2)
  })
})

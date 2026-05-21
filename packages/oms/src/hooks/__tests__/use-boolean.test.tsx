import { renderHook, act } from '@testing-library/react-hooks'
import { useBoolean } from '../index'

describe('useBoolean', () => {
  it('should toggle value', () => {
    const { result } = renderHook(() => useBoolean(false))
    expect(result.current[0]).toBe(false)
    act(() => { result.current[1].toggle() }) // toggle
    expect(result.current[0]).toBe(true)
  })

  it('should set value on and off', () => {
    const { result } = renderHook(() => useBoolean(false))
    act(() => { result.current[1].on() }) // on
    expect(result.current[0]).toBe(true)
    act(() => { result.current[1].off() }) // off
    expect(result.current[0]).toBe(false)
  })

  it('should handle multiple toggles', () => {
    const { result } = renderHook(() => useBoolean(false))
    act(() => { result.current[1].toggle() })
    expect(result.current[0]).toBe(true)
    act(() => { result.current[1].toggle() })
    expect(result.current[0]).toBe(false)
    act(() => { result.current[1].toggle() })
    expect(result.current[0]).toBe(true)
  })

  it('should initialize with function', () => {
    const { result } = renderHook(() => useBoolean(() => true))
    expect(result.current[0]).toBe(true)
  })
})

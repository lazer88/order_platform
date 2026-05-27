import { renderHook } from '@testing-library/react-hooks'
import { useWatch } from '../index'

describe('useWatch', () => {
  it('should call callback when data changes', () => {
    let called = false
    const { rerender } = renderHook(({ value }) => {
      useWatch(value, () => { called = true })
    }, { initialProps: { value: 1 } })
    rerender({ value: 2 })
    expect(called).toBe(true)
  })
})

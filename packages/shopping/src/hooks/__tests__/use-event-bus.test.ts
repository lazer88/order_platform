import useEventBus from '../use-event-bus'
import { vi, describe, it, expect } from 'vitest'
import { renderHook } from '@testing-library/react-hooks'

vi.mock('@/utils/react-bus', () => ({
  default: {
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

vi.mock('@shared/deps/ahooks', () => ({
  useSetState: (initial: any) => [
    initial,
    vi.fn()
  ]
}))

describe('useEventBus', () => {
  it('should return initial state merged with history', () => {
    const { result } = renderHook(() => useEventBus({ name: 'test' }))
    expect(result.current[0]).toEqual({ name: 'test' })
  })
})

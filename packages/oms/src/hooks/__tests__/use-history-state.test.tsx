import { renderHook, act } from '@testing-library/react-hooks'
import { MemoryRouter } from 'react-router-dom'
import useHistoryState from '../use-history-state'

const wrapper = ({ children }: { children: React.ReactNode }) => (
  <MemoryRouter>{children}</MemoryRouter>
)

describe('useHistoryState', () => {
  it('should initialize with history state', () => {
    const { result } = renderHook(() => useHistoryState({ foo: 1 }), { wrapper })
    expect(result.current[0].foo).toBe(1)
  })

  it('should update state', () => {
    const { result } = renderHook(() => useHistoryState({ foo: 1 }), { wrapper })
    act(() => {
      result.current[1]({ foo: 2 })
    })
    expect(result.current[0].foo).toBe(2)
  })
})

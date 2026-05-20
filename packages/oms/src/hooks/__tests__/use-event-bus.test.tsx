import { vi, describe, it, expect, beforeEach } from 'vitest'
import { renderHook, act } from '@testing-library/react-hooks'
import { MemoryRouter } from 'react-router-dom'
import useEventBus from '../use-event-bus'

const wrapper = ({ children }: { children: React.ReactNode }) => (
  <MemoryRouter initialEntries={['/test']}>
    {children}
  </MemoryRouter>
)

describe('useEventBus', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('应返回数组形式的值', () => {
    const { result } = renderHook(() => useEventBus({ foo: 1 }), { wrapper })
    // 验证返回的是数组
    expect(Array.isArray(result.current)).toBe(true)
    expect(result.current.length).toBe(2)
  })

  it('应包含 setter 函数', () => {
    const { result } = renderHook(() => useEventBus({ value: 0 }), { wrapper })
    // 第二项应该是 setter 函数
    expect(typeof result.current[1]).toBe('function')
  })
})
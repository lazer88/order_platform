import { describe, it, expect, vi, beforeEach, afterEach, beforeAll, afterAll } from 'vitest'
import useCountdownHook from '../use-count-down'
import { act, renderHook } from '@testing-library/react-hooks'
import { useLocalStorageState, useCountDown, useMemoizedFn, useSetState } from '@shared/deps/ahooks'

let currentState = {
	targetDate: 0,
	loading: false
}
let currentTime = Date.now()
let targetDate = 0

let rerender: () => void

interface LocalStorageMock {
	store: Record<string, string>
	getItem: (key: string) => string | null
	setItem: (key: string, value: string) => void
	removeItem: (key: string) => void
	clear: () => void
}

const localStorageMock: LocalStorageMock = {
	store: {},
	getItem(key) {
		return this.store[key] || null
	},
	setItem(key, value) {
		this.store[key] = String(value)
	},
	removeItem(key) {
		delete this.store[key]
	},
	clear() {
		this.store = {}
	}
}
vi.stubGlobal('localStorage', localStorageMock)

const mockSetState = vi.fn(updater => {
	const newState = typeof updater === 'function' ? updater(currentState) : { ...currentState, ...updater }
	currentState = newState
	rerender?.()
})

// Mock ahooks
vi.mock('ahooks', () => ({
	useLocalStorageState: vi.fn((_key: string, options?: any) => {
		// 返回简单的 [undefined, setter]，避免 useSetState 递归
		return [undefined, vi.fn()]
	}),
	useCountDown: vi.fn(() => {
		const remaining = targetDate > currentTime ? targetDate - currentTime : 0
		return [remaining, { start: vi.fn() }]
	}),
	useSetState: vi.fn(() => {
		return [currentState, mockSetState]
	}),
	useMemoizedFn: (fn: any) => fn
}))

// Mock location — jsdom 中 location 是只读的，需要 delete + defineProperty
beforeAll(() => {
	delete (window as any).location
	Object.defineProperty(window, 'location', {
		value: { pathname: '/test' },
		writable: true,
		configurable: true
	})
})

function setLocation(pathname: string) {
	;(window as any).location = { pathname }
}

describe('useCountdownHook', () => {
	beforeEach(() => {
		vi.useFakeTimers()
		currentState = {
			targetDate: 0,
			loading: false
		}
		currentTime = Date.now()
		targetDate = 0
		vi.clearAllMocks()
		setLocation('/test')
	})

	afterEach(() => {
		vi.useRealTimers()
	})

	it('应手动启动后更新显示', async () => {
		const duration = 3
		const interval = 1000
		const { result, rerender: hookRerender } = renderHook(() => useCountdownHook({ duration, interval }))

		currentTime = Date.now()
		targetDate = currentTime + duration * interval

		await act(async () => {
			result.current.onStart()
			hookRerender()
		})

		expect(result.current.timeRemain).toBe('(3)')

		await act(async () => {
			currentTime += 1000
			vi.advanceTimersByTime(1000)
			hookRerender()
		})
		expect(result.current.timeRemain).toBe('(2)')
	})

	it('应该正确初始化状态', () => {
		const { result } = renderHook(() =>
			useCountdownHook({
				onRequest: vi.fn().mockResolvedValue(true)
			})
		)
		expect(result.current).toEqual({
			timeRemain: expect.any(String),
			loading: expect.any(Boolean),
			disabled: expect.any(Boolean),
			onStart: expect.any(Function),
			remove: expect.any(Function)
		})
	})

	it('应在异步请求期间更新 loading', async () => {
		const mockRequest = vi.fn(() => new Promise(resolve => setTimeout(resolve, 100)))
		const { result, rerender: hookRerender } = renderHook(() => useCountdownHook({ onRequest: mockRequest }))
		rerender = hookRerender

		expect(result.current.loading).toBe(false)

		await act(async () => {
			result.current.onStart()
			rerender()
		})
		expect(mockSetState).toHaveBeenCalledWith({ loading: true })
		expect(currentState.loading).toBe(true)
		expect(result.current.loading).toBe(true)

		await act(async () => {
			vi.advanceTimersByTime(100)
			await Promise.resolve()
			rerender()
		})
		expect(mockSetState).toHaveBeenCalledWith({ loading: false })
		expect(currentState.loading).toBe(false)
		expect(result.current.loading).toBe(false)
	})

	it('应在请求时更新 loading 状态', async () => {
		const mockRequest = vi.fn().mockResolvedValue(true)
		const { result, rerender: hookRerender } = renderHook(() => useCountdownHook({ onRequest: mockRequest }))
		rerender = hookRerender

		expect(result.current.loading).toBe(false)

		// onStart 内部：setState({loading:true}) → onRequest() → .then(() => setState({loading:false}))
		await act(async () => {
			result.current.onStart()
		})

		// 等待微任务完成（Promise.resolve）
		await act(async () => {
			await Promise.resolve()
			rerender?.()
		})

		expect(result.current.loading).toBe(false)
	})

	it('应该每秒更新剩余时间', async () => {
		const duration = 3
		const interval = 1000
		const { result, rerender: hookRerender } = renderHook(() =>
			useCountdownHook({
				duration,
				interval,
				bracketing: true
			})
		)
		currentTime = Date.now()
		targetDate = currentTime + duration * interval

		await act(async () => {
			result.current.onStart()
			hookRerender()
		})
		expect(result.current.timeRemain).toBe('(3)')

		await act(async () => {
			currentTime += 1000
			vi.advanceTimersByTime(1000)
			hookRerender()
		})
		expect(result.current.timeRemain).toBe('(2)')

		await act(async () => {
			currentTime += 1000
			vi.advanceTimersByTime(1000)
			hookRerender()
		})
		expect(result.current.timeRemain).toBe('(1)')

		await act(async () => {
			currentTime += 1000
			vi.advanceTimersByTime(1000)
			hookRerender()
		})
		expect(result.current.timeRemain).toBe('')
	})

	it('应该处理零持续时间', async () => {
		const { result } = renderHook(() =>
			useCountdownHook({
				duration: 0
			})
		)

		await act(async () => {
			result.current.onStart()
		})

		expect(result.current.timeRemain).toBe('')
		expect(result.current.disabled).toBe(false)
	})

	it('应为不同页面生成独立存储键', () => {
		// 验证 key 生成逻辑：不同 pathname 产生不同 key
		// 由于 useLocalStorageState 被 mock 返回 [undefined, fn]，
		// hook 初始化时 useEffect 会 setState({ targetDate: 0 })，
		// 所以 disabled 取决于 countdown 是否为 0
		// 没有启动过倒计时的页面，disabled = false

		const page1 = '/page1'
		const page2 = '/page2'

		// 模拟页面1
		setLocation(page1)
		const { result: result1 } = renderHook(() => useCountdownHook({ key: 'shared-key' }))
		// 页面1 刚初始化，未启动倒计时，disabled = false
		expect(result1.current.disabled).toBe(false)

		// 模拟页面2
		setLocation(page2)
		const { result: result2 } = renderHook(() => useCountdownHook({ key: 'shared-key' }))
		// 页面2 同样未启动倒计时，disabled = false
		expect(result2.current.disabled).toBe(false)

		// 关键验证：两个 hook 实例使用了不同的 localStorage key
		// useLocalStorageState 的第一次参数就是 key
		const calls = vi.mocked(useLocalStorageState).mock.calls
		const key1 = calls[calls.length - 2]?.[0] as string
		const key2 = calls[calls.length - 1]?.[0] as string
		expect(key1).not.toBe(key2)
	})

	it('应处理 onRequest 失败', async () => {
		const mockRequest = vi.fn().mockRejectedValue(new Error('请求失败'))
		const { result, rerender: hookRerender } = renderHook(() => useCountdownHook({ onRequest: mockRequest }))
		rerender = hookRerender

		await act(async () => {
			// onStart() 返回的 Promise 会 reject，由 .catch 捕获防止 unhandled rejection
			result.current.onStart().catch(() => {})
			rerender()
		})
		// 请求失败后 loading 应重置
		expect(mockSetState).toHaveBeenCalledWith({ loading: false, targetDate: 0 })
	})

	it('应支持 bracketing=false 显示无括号', async () => {
		const duration = 5
		const interval = 1000
		const { result, rerender: hookRerender } = renderHook(() =>
			useCountdownHook({ duration, interval, bracketing: false })
		)
		currentTime = Date.now()
		targetDate = currentTime + duration * interval

		await act(async () => {
			result.current.onStart()
			hookRerender()
		})
		expect(result.current.timeRemain).toBe(5) // 无括号

		await act(async () => {
			currentTime += 1000
			vi.advanceTimersByTime(1000)
			hookRerender()
		})
		expect(result.current.timeRemain).toBe(4)
	})

	it('应正确初始化 disabled 状态', () => {
		const { result } = renderHook(() => useCountdownHook({}))
		// 未启动倒计时时 disabled 应为 false
		expect(result.current.disabled).toBe(false)
	})
})

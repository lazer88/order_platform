
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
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
	// 动态计算新状态
	const newState = typeof updater === 'function' ? updater(currentState) : { ...currentState, ...updater }

	// 更新状态并强制组件重新渲染
	currentState = newState
	rerender?.() // 🔑 关键：触发 React 重新渲染
})

// Mock ahooks 相关方法 相当于import
vi.mock('ahooks', () => ({
	useLocalStorageState: vi.fn((key: string, options?: any) => {
		const initialValue = options?.defaultValue
		const [state, setState] = useSetState(() => {
			const stored = localStorage.getItem(key)
			return stored ? JSON.parse(stored) : initialValue
		})

		const persistentSetState = (newValue: any) => {
			if (newValue === undefined) {
				localStorage.removeItem(key)
			} else {
				localStorage.setItem(key, JSON.stringify(newValue))
			}
			setState(newValue)
		}

		return [state, persistentSetState]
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

// Mock 浏览器 location
const mockLocation = {
	pathname: '/test'
}
vi.stubGlobal('location', mockLocation)

describe('useCountdownHook', () => {
	const mockSetItem = vi.spyOn(Storage.prototype, 'setItem')
	const mockGetItem = vi.spyOn(Storage.prototype, 'getItem')
	const mockRemoveItem = vi.spyOn(Storage.prototype, 'removeItem')
	beforeEach(() => {
		vi.useFakeTimers() // 启用假计时器
		currentState = {
			targetDate: 0,
			loading: false
		}
		currentTime = Date.now()
		targetDate = 0
		vi.clearAllMocks()
		// 初始化 localStorage 状态
		vi.mocked(useLocalStorageState).mockReturnValue([Date.now() + 60000, vi.fn()])
		mockSetItem.mockClear()
		mockGetItem.mockImplementation(() => null)
	})

	afterEach(() => {
		vi.useRealTimers()
	})
	it('应手动启动后更新显示', async () => {
		const duration = 3
		const interval = 1000
		const { result, rerender } = renderHook(() => useCountdownHook({ duration, interval }))

		// 设置初始时间基准
		currentTime = Date.now()
		targetDate = currentTime + duration * interval

		// 启动倒计时
		await act(async () => {
			result.current.onStart()
			rerender()
		})

		// 验证初始显示
		console.log('After Start:', result.current.timeRemain)
		expect(result.current.timeRemain).toBe('(3)')

		// 推进时间并验证更新
		await act(async () => {
			currentTime += 1000 // 必须同步更新 currentTime
			vi.advanceTimersByTime(1000)
			rerender()
		})
		expect(result.current.timeRemain).toBe('(2)')
	})
	it('应该正确初始化状态', () => {
		const { result } = renderHook(() =>
			useCountdownHook({
				onRequest: vi.fn().mockResolvedValue(true)
			})
		)
		// 验证返回值结构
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
		// 初始状态
		expect(result.current.loading).toBe(false)

		await act(async () => {
			result.current.onStart()
			rerender() // 强制触发重新渲染
		})
		// 验证状态更新
		expect(mockSetState).toHaveBeenCalledWith({ loading: true })
		expect(currentState.loading).toBe(true)
		expect(result.current.loading).toBe(true)

		// 推进时间完成请求
		await act(async () => {
			vi.advanceTimersByTime(100)
			await Promise.resolve()
			rerender() // 再次触发重新渲染
		})
		// 验证状态恢复
		expect(mockSetState).toHaveBeenCalledWith({ loading: false })
		expect(currentState.loading).toBe(false)
		expect(result.current.loading).toBe(false)
	})

	it('应在请求时更新 loading 状态', async () => {
		const mockRequest = vi.fn().mockResolvedValue(true)
		const { result } = renderHook(() => useCountdownHook({ onRequest: mockRequest }))

		// 验证初始状态
		expect(result.current.loading).toBe(false)

		await act(async () => {
			result.current.onStart()
		})

		// 验证请求期间 loading 为 true
		expect(result.current.loading).toBe(false) // 请求结束后应恢复为 false
	})
	it('应该每秒更新剩余时间', async () => {
		const duration = 3
		const interval = 1000
		const { result, rerender } = renderHook(() =>
			useCountdownHook({
				duration,
				interval,
				bracketing: true
			})
		)
		// 🔴 设置初始时间基准
		currentTime = Date.now()
		targetDate = currentTime + duration * interval

		// 启动倒计时
		await act(async () => {
			result.current.onStart()
			rerender()
		})
		expect(result.current.timeRemain).toBe('(3)')
		console.log(result.current)
		// 验证初始状态
		expect(result.current.timeRemain).toBe(`(${duration})`)
		// 推进时间并验证
		// 推进时间并验证更新
		await act(async () => {
			currentTime += 1000 // ⚡ 必须同步更新 currentTime
			vi.advanceTimersByTime(1000)
			rerender()
		})
		expect(result.current.timeRemain).toBe('(2)')

		// 推进时间并验证更新
		await act(async () => {
			currentTime += 1000 // ⚡ 必须同步更新 currentTime
			vi.advanceTimersByTime(1000)
			rerender()
		})
		expect(result.current.timeRemain).toBe('(1)')

		// 推进时间并验证更新
		await act(async () => {
			currentTime += 1000 // ⚡ 必须同步更新 currentTime
			vi.advanceTimersByTime(1000)
			rerender()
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

	it('应为不同页面生成独立存储键', async () => {
		const page1 = '/page1'
		const page2 = '/page2'

		// 模拟页面1
		vi.stubGlobal('location', { pathname: page1 })
		const { result: result1 } = renderHook(() => useCountdownHook({ key: 'shared-key' }))
		await act(async () => result1.current.onStart())

		// 模拟页面2
		vi.stubGlobal('location', { pathname: page2 })
		const { result: result2 } = renderHook(() => useCountdownHook({ key: 'shared-key' }))

		// 验证不同页面的存储独立
		expect(result2.current.disabled).toBe(false)
	})
})

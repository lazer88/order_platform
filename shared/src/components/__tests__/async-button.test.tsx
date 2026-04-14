import { describe, expect, test, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, waitFor, act, fireEvent } from '@testing-library/react'
import AsyncButton from '../async-button'

describe('AsyncButton', () => {
	beforeEach(() => {
		vi.useFakeTimers()
	})

	afterEach(() => {
		vi.useRealTimers()
	})

	describe('基础渲染', () => {
		test('渲染 children 内容', () => {
			render(<AsyncButton>提交</AsyncButton>)
			// antd Button 渲染的文本可能包含特殊字符或空格，用 role 定位后检查文本内容
			const button = screen.getByRole('button')
			expect(button.textContent).toContain('提')
			expect(button.textContent).toContain('交')
		})

		test('props 透传给 Button', () => {
			render(
				<AsyncButton type="primary" danger disabled>
					删除
				</AsyncButton>
			)
			const button = screen.getByRole('button')
			expect(button).toHaveClass('ant-btn-primary')
			expect(button).toHaveClass('ant-btn-dangerous')
			expect(button).toBeDisabled()
		})

		test('默认不显示 loading', () => {
			render(<AsyncButton>按钮</AsyncButton>)
			const button = screen.getByRole('button')
			expect(button).not.toHaveClass('ant-btn-loading')
		})

		test('按钮默认可点击', () => {
			render(<AsyncButton>按钮</AsyncButton>)
			const button = screen.getByRole('button')
			expect(button).not.toBeDisabled()
		})
	})

	describe('异步 onClick 处理', () => {
		test('点击后显示 loading 状态', async () => {
			const onClick = vi.fn(() => new Promise(resolve => setTimeout(resolve, 100)))
			render(<AsyncButton onClick={onClick}>提交</AsyncButton>)
			const button = screen.getByRole('button')

			await act(async () => {
				fireEvent.click(button)
			})

			expect(button).toHaveClass('ant-btn-loading')
		})

		test('Promise 完成后 loading 消失', async () => {
			const onClick = vi.fn(() => new Promise(resolve => setTimeout(resolve, 50)))
			render(<AsyncButton onClick={onClick}>提交</AsyncButton>)
			const button = screen.getByRole('button')

			await act(async () => {
				fireEvent.click(button)
			})
			expect(button).toHaveClass('ant-btn-loading')

			await act(async () => {
				vi.advanceTimersByTime(50)
				await Promise.resolve()
			})

			await waitFor(() => {
				expect(button).not.toHaveClass('ant-btn-loading')
			})
		})

		test('Promise reject 后 loading 消失', async () => {
			// 抑制未处理的 rejection 警告
			const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {})

			// 创建一个会 reject 的 Promise，但让 AsyncButton 处理它
			let rejectFn: (error: Error) => void
			const onClick = vi.fn(() => new Promise((_, reject) => {
				rejectFn = reject
			}))
			render(<AsyncButton onClick={onClick}>提交</AsyncButton>)
			const button = screen.getByRole('button')

			await act(async () => {
				fireEvent.click(button)
			})
			expect(button).toHaveClass('ant-btn-loading')

			// 推进时间并触发 rejection
			await act(async () => {
				rejectFn!(new Error('test error'))
				// 等待微任务队列清空
				await Promise.resolve().catch(() => {})
			})

			await waitFor(() => {
				expect(button).not.toHaveClass('ant-btn-loading')
			})

			consoleSpy.mockRestore()
		})

		test('onClick 被正确调用并传入事件对象', async () => {
			const onClick = vi.fn(() => Promise.resolve())
			render(<AsyncButton onClick={onClick}>提交</AsyncButton>)
			const button = screen.getByRole('button')

			await act(async () => {
				fireEvent.click(button)
			})

			expect(onClick).toHaveBeenCalledTimes(1)
			expect(onClick).toHaveBeenCalledWith(expect.any(Object))
		})
	})

	describe('同步 onClick 处理', () => {
		test('同步 onClick 不触发 loading', async () => {
			const onClick = vi.fn()
			render(<AsyncButton onClick={onClick}>按钮</AsyncButton>)
			const button = screen.getByRole('button')

			await act(async () => {
				fireEvent.click(button)
			})

			expect(onClick).toHaveBeenCalled()
			expect(button).not.toHaveClass('ant-btn-loading')
		})

		test('onClick 返回 void 时正常工作', async () => {
			const onClick = vi.fn(() => { /* void */ })
			render(<AsyncButton onClick={onClick}>按钮</AsyncButton>)
			const button = screen.getByRole('button')

			await act(async () => {
				fireEvent.click(button)
			})

			expect(button).not.toHaveClass('ant-btn-loading')
		})
	})

	describe('无 onClick 情况', () => {
		test('onClick 为 undefined 时点击不报错', async () => {
			render(<AsyncButton>按钮</AsyncButton>)
			const button = screen.getByRole('button')

			// 直接点击，不应该抛出错误
			await act(async () => {
				fireEvent.click(button)
			})

			expect(button).not.toHaveClass('ant-btn-loading')
		})
	})

	describe('组件卸载安全处理', () => {
		test('组件卸载后不更新状态（无警告）', async () => {
			const onClick = vi.fn(() => new Promise(resolve => setTimeout(resolve, 50)))
			const { unmount } = render(<AsyncButton onClick={onClick}>提交</AsyncButton>)
			const button = screen.getByRole('button')

			await act(async () => {
				fireEvent.click(button)
			})
			expect(button).toHaveClass('ant-btn-loading')

			// 卸载组件
			unmount()

			const consoleSpy = vi.spyOn(console, 'error')
			await act(async () => {
				vi.advanceTimersByTime(50)
				await Promise.resolve()
			})

			// 验证没有 React 警告（关于在卸载后更新状态的警告）
			expect(consoleSpy).not.toHaveBeenCalledWith(
				expect.stringContaining('Warning'),
				expect.anything()
			)
			consoleSpy.mockRestore()
		})
	})

	describe('多次点击处理', () => {
		test('快速连续点击时每次都能正确处理', async () => {
			const onClick = vi.fn(() => new Promise(resolve => setTimeout(resolve, 30)))
			render(<AsyncButton onClick={onClick}>提交</AsyncButton>)
			const button = screen.getByRole('button')

			// 第一次点击
			await act(async () => {
				fireEvent.click(button)
			})
			expect(onClick).toHaveBeenCalledTimes(1)

			await act(async () => {
				vi.advanceTimersByTime(30)
				await Promise.resolve()
			})

			await waitFor(() => {
				expect(button).not.toHaveClass('ant-btn-loading')
			})

			// 第二次点击
			await act(async () => {
				fireEvent.click(button)
			})
			expect(onClick).toHaveBeenCalledTimes(2)

			await act(async () => {
				vi.advanceTimersByTime(30)
				await Promise.resolve()
			})

			await waitFor(() => {
				expect(button).not.toHaveClass('ant-btn-loading')
			})
		})
	})
})
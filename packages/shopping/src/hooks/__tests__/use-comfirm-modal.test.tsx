import { act, renderHook } from '@testing-library/react-hooks'
import useConfirmModal from '../use-comfirm-modal'
import ConfirmModal from '@/components/confirm-modal'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render } from '@testing-library/react'

// Mock ConfirmModal 组件观察 props 变化
vi.mock('@/components/confirm-modal', () => ({
	__esModule: true,
	default: vi.fn(() => null)
}))

describe('useConfirmModal Hook', () => {
	beforeEach(() => {
		// 清除 mock 调用记录
		vi.clearAllMocks()
	})
	it('控制Modal显示', async () => {
		const { result } = renderHook(() => useConfirmModal())
		const [handle, ModalComponent] = result.current

		// 首次渲染 Modal 组件
		const { rerender } = render(ModalComponent)
		// 初始状态不可见
		expect(ConfirmModal).toHaveBeenCalledWith(expect.objectContaining({ visible: false }), expect.anything())
		// 执行 open 操作
		await act(() => {
			handle.open({
				title: 'Test Title'
			}),
				rerender(ModalComponent) // 强制更新渲染
		})

		// 验证打开状态
		expect(ConfirmModal).toHaveBeenLastCalledWith(
			expect.objectContaining({
				visible: true,
				title: 'Test Title'
			}),
			expect.anything()
		)

		// 执行 close 操作
		act(() => {
			handle.close()
		})

		// 验证关闭状态
		expect(ConfirmModal).toHaveBeenLastCalledWith(expect.objectContaining({ visible: false }), expect.anything())
	})

	it('新props需覆盖旧值', async () => {
		const { result } = renderHook(() => useConfirmModal())
		const [handle, ModalComponent] = result.current
		const { rerender } = render(ModalComponent)

		// 第一次打开
		await act(async () => {
			handle.open({
				title: 'Initial Title',
				width: 800
			})
			rerender(ModalComponent)
		})

		// 验证首次调用
		expect(ConfirmModal).toHaveBeenCalledWith(
			expect.objectContaining({
				visible: true,
				title: 'Initial Title',
				width: 800
			}),
			expect.anything()
		)

		// 第二次更新
		await act(async () => {
			handle.open({
				title: 'Updated Title',
				description: 'New description'
			})
			rerender(ModalComponent)
		})

		// 验证合并结果
		expect(ConfirmModal).toHaveBeenLastCalledWith(
			expect.not.objectContaining({
				width: 800 // 不保留旧值
			}),
			expect.anything()
		)
		expect(ConfirmModal).toHaveBeenLastCalledWith(
			expect.objectContaining({
				visible: true,
				title: 'Updated Title', // 新值覆盖
				description: 'New description' // 新增属性
			}),
			expect.anything()
		)
	})
})

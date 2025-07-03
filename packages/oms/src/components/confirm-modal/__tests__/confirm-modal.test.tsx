import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import ConfirmModal from '..'
import { Button } from '@shared/deps/antd'
import { describe, expect, it, vi } from 'vitest'

// Mock props for common test cases
const baseProps = {
	title: 'Test Modal',
	visible: true,
	onCancel: vi.fn(),
	onConfirm: vi.fn()
}

describe('ConfirmModal', () => {
	it('基础渲染测试包含title和fotter', () => {
		render(<ConfirmModal {...baseProps} />)

		expect(screen.getByRole('dialog')).toBeVisible()
		expect(screen.getByText('Test Modal')).toBeInTheDocument()
		expect(screen.getByText('取 消')).toBeInTheDocument()
		expect(screen.getByText('确 认')).toBeInTheDocument()
	})

	it('visible为false时不可见', () => {
		render(<ConfirmModal {...baseProps} visible={false} />)
		expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
	})

	it('内容渲染测试description and content', () => {
		render(<ConfirmModal {...baseProps} description="Test Description" content={<div>Custom Content</div>} />)

		expect(screen.getByText('Test Description')).toBeInTheDocument()
		expect(screen.getByText('Custom Content')).toBeInTheDocument()
	})

	it('数字统计显示', () => {
		render(<ConfirmModal {...baseProps} num={5} />)
		expect(screen.getByText(/已选择/)).toHaveTextContent('已选择 5 项')
	})

	it('警告信息显示', () => {
		render(<ConfirmModal {...baseProps} warningMsg="Test Warning" extra="additional info" />)

		expect(screen.getByText('Test Warning')).toBeInTheDocument()
		expect(screen.getByText('additional info')).toBeInTheDocument()
		expect(screen.getByRole('img', { name: 'exclamation-circle' })).toBeInTheDocument()
	})

	it('错误列表显示', () => {
		render(
			<ConfirmModal
				{...baseProps}
				errList={
					<ul>
						<li>Error 1</li>
					</ul>
				}
			/>
		)
		expect(screen.getByText('Error 1')).toBeInTheDocument()
	})

	describe('底部按钮交互测试', () => {
		it('triggers onCancel when clicking default cancel button', async () => {
			render(<ConfirmModal {...baseProps} />)
			await userEvent.click(screen.getByText('取 消'))
			expect(baseProps.onCancel).toHaveBeenCalled()
		})

		it('triggers onConfirm when clicking default confirm button', async () => {
			render(<ConfirmModal {...baseProps} />)
			await userEvent.click(screen.getByText('确 认'))
			expect(baseProps.onConfirm).toHaveBeenCalled()
		})

		it('自定义按钮正确显示', async () => {
			const customFooter = [
				{ btnText: 'Custom 1', showLoading: true, key: '1', onClick: vi.fn() },
				{ btnText: 'Custom 2', key: '2', onClick: vi.fn() }
			]

			render(<ConfirmModal {...baseProps} footer={customFooter} loading={true} />)

			// 验证按钮文本
			expect(screen.getByText('Custom 1')).toBeInTheDocument()
			expect(screen.getByText('Custom 2')).toBeInTheDocument()

			// 验证加载状态
			const button1 = screen.getByText('Custom 1').closest('button')
			expect(button1).toHaveClass('ant-btn-loading')
		})

		it('JSX 类型底部测试', () => {
			const footer = [<Button key="1">JSX Button 1</Button>, <Button key="2">JSX Button 2</Button>]

			render(<ConfirmModal {...baseProps} footer={footer} />)
			expect(screen.getByText('JSX Button 1')).toBeInTheDocument()
			expect(screen.getByText('JSX Button 2')).toBeInTheDocument()
		})
	})

	it('自定义宽度应用', () => {
		render(<ConfirmModal {...baseProps} width={800} />)
		const modal = screen.getByRole('dialog')
		expect(modal).toHaveStyle({ width: '800px' })
	})
})

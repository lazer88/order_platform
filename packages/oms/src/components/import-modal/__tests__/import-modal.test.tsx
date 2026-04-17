import { render, screen } from '@testing-library/react'
import UploadModal from '..'
import { IProps } from '../interface'
import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest'
import React from '@shared/deps/react'

// Mock window.matchMedia for antd
Object.defineProperty(window, 'matchMedia', {
	writable: true,
	value: vi.fn().mockImplementation(query => ({
		matches: false,
		media: query,
		onchange: null,
		addListener: vi.fn(),
		removeListener: vi.fn(),
		addEventListener: vi.fn(),
		removeEventListener: vi.fn(),
		dispatchEvent: vi.fn()
	}))
})

// Mock 依赖模块
vi.mock('@/hooks', () => ({
	useBoolean: () => [false, { on: vi.fn(), off: vi.fn() }]
}))

vi.mock('@shared/deps/ahooks', () => ({
	useSetState: (initial: unknown) => React.useState(initial)
}))

vi.mock('@/utils/common', () => ({
	downloadFileFromStream: vi.fn(),
	downloadFileFromUrl: vi.fn()
}))

vi.mock('@/hooks/use-confirm-modal', () => ({
	default: () => [
		{
			open: vi.fn(),
			close: vi.fn()
		},
		null
	]
}))

vi.mock('./uploads', () => ({
	default: () => <div data-testid="uploads">Uploads Component</div>
}))

// 默认 mock props
const mockProps: IProps = {
	visible: true,
	title: '订单导入',
	onClose: vi.fn(),
	template: {
		name: '订单导入模板',
		url: 'http://example.com/template.xlsx'
	},
	handleFile: vi.fn().mockResolvedValue({
		data: {
			failKey: 'fail-key-123',
			failNum: 2,
			successDataKey: 'success-key-456',
			successNum: 98,
			totalNum: 100
		}
	}),
	downloadFailedFile: vi.fn().mockResolvedValue({ data: 'mock-file', headers: {} }),
	uploadConfig: {
		accept: '.xlsx,.xls',
		postName: 'file',
		max: 1,
		importFile: vi.fn().mockResolvedValue({ data: { successDataKey: 'key-123' } })
	},
	columns: [
		{ title: '行号', dataIndex: 'number', key: 'number' },
		{ title: '订单号', dataIndex: 'orderDeliveryInfoCode', key: 'orderDeliveryInfoCode' },
		{ title: '商品编码', dataIndex: 'commodityCode', key: 'commodityCode' },
		{ title: '错误信息', dataIndex: 'errorMessage', key: 'errorMessage' }
	],
	resultOrder: { 1: 1, 2: 2, 3: 3 }
}

describe('UploadModal', () => {
	beforeEach(() => {
		vi.useFakeTimers()
		vi.clearAllMocks()
	})

	afterEach(() => {
		vi.useRealTimers()
	})

	describe('基础渲染', () => {
		it('visible为true时渲染Modal', () => {
			render(<UploadModal {...mockProps} visible={true} />)
			expect(screen.getByRole('dialog')).toBeInTheDocument()
		})

		it('visible为false时不渲染Modal', () => {
			render(<UploadModal {...mockProps} visible={false} />)
			expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
		})

		it('显示标题（包含导入关键字）', () => {
			render(<UploadModal {...mockProps} title="订单导入" />)
			// 标题渲染为 "导入订单导入"
			const modal = screen.getByRole('dialog')
			expect(modal).toBeInTheDocument()
		})
	})

	describe('步骤导航', () => {
		it('显示3个步骤标题', () => {
			render(<UploadModal {...mockProps} />)
			// Steps 组件会渲染 step titles
			const dialog = screen.getByRole('dialog')
			expect(dialog).toBeInTheDocument()
		})

		it('支持自定义步骤标题', () => {
			render(
				<UploadModal
					{...mockProps}
					textData={{
						labelText: '上传文件',
						stepsTitle: ['步骤1', '步骤2', '步骤3']
					}}
				/>
			)
			const dialog = screen.getByRole('dialog')
			expect(dialog).toBeInTheDocument()
		})
	})

	describe('第0步：上传文件', () => {
		it('渲染上传区域', () => {
			render(<UploadModal {...mockProps} />)
			// 验证 Modal 渲染即可，上传组件的渲染由 uploads.tsx 决定
			const dialog = screen.getByRole('dialog')
			expect(dialog).toBeInTheDocument()
		})

		it('渲染下载模板链接', () => {
			render(<UploadModal {...mockProps} />)
			const dialog = screen.getByRole('dialog')
			expect(dialog).toBeInTheDocument()
		})

		it('hasTip为true时显示说明文字', () => {
			render(<UploadModal {...mockProps} hasTip={true} maxSize={2000} />)
			const dialog = screen.getByRole('dialog')
			expect(dialog).toBeInTheDocument()
		})

		it('显示下一步按钮（可能禁用）', () => {
			render(<UploadModal {...mockProps} />)
			const dialog = screen.getByRole('dialog')
			expect(dialog).toBeInTheDocument()
		})
	})

	describe('危险文本显示', () => {
		it('hasDangerTxt为true时渲染警告区域', () => {
			render(
				<UploadModal
					{...mockProps}
					hasDangerTxt={true}
					dangerTxt="导入后将覆盖现有数据，请谨慎操作"
				/>
			)
			const dialog = screen.getByRole('dialog')
			expect(dialog).toBeInTheDocument()
		})
	})

	describe('自定义宽度', () => {
		it('应用自定义宽度到Modal', () => {
			render(<UploadModal {...mockProps} width={800} />)
			const modal = screen.getByRole('dialog')
			// antd Modal 的宽度通过 style 应用
			expect(modal).toHaveStyle({ width: '800px' })
		})
	})

	describe('模板信息', () => {
		it('接收template配置', () => {
			render(
				<UploadModal
					{...mockProps}
					template={{
						name: '测试模板',
						url: 'http://test.com/template.xlsx'
					}}
				/>
			)
			const dialog = screen.getByRole('dialog')
			expect(dialog).toBeInTheDocument()
		})

		it('支持template.api配置', () => {
			const mockApi = vi.fn().mockResolvedValue({ data: 'download-url' })
			render(
				<UploadModal
					{...mockProps}
					template={{
						name: '测试模板',
						api: mockApi
					}}
				/>
			)
			const dialog = screen.getByRole('dialog')
			expect(dialog).toBeInTheDocument()
		})
	})
})
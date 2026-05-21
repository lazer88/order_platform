import { describe, expect, test, vi, beforeEach } from 'vitest'
import { render, screen, waitFor, act } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import FilePreview from '..'
import { FORMAT, format, FORMAT_BASE, MAX_PREVIEW_SIZE } from '../config'

// ============================================================
// config.tsx 测试
// ============================================================

describe('file-preview/config', () => {
	describe('FORMAT 枚举', () => {
		test('包含所有预期格式', () => {
			expect(FORMAT.IMAGE).toBe('img')
			expect(FORMAT.VIDEO).toBe('video')
			expect(FORMAT.AUDIO).toBe('audio')
			expect(FORMAT.EXCEL).toBe('excel')
			expect(FORMAT.WORD).toBe('word')
			expect(FORMAT.PPT).toBe('ppt')
			expect(FORMAT.DOC).toBe('embed')
		})
	})

	describe('format 映射表', () => {
		test('图片格式覆盖常见类型', () => {
			expect(format[FORMAT.IMAGE]).toContain('jpg')
			expect(format[FORMAT.IMAGE]).toContain('jpeg')
			expect(format[FORMAT.IMAGE]).toContain('png')
			expect(format[FORMAT.IMAGE]).toContain('gif')
			expect(format[FORMAT.IMAGE]).toContain('webp')
			expect(format[FORMAT.IMAGE]).toContain('bmp')
		})

		test('视频格式覆盖常见类型', () => {
			expect(format[FORMAT.VIDEO]).toContain('mp4')
			expect(format[FORMAT.VIDEO]).toContain('webm')
			expect(format[FORMAT.VIDEO]).toContain('mov')
			expect(format[FORMAT.VIDEO]).toContain('mkv')
		})

		test('音频格式覆盖常见类型', () => {
			expect(format[FORMAT.AUDIO]).toContain('mp3')
			expect(format[FORMAT.AUDIO]).toContain('wav')
			expect(format[FORMAT.AUDIO]).toContain('ogg')
			expect(format[FORMAT.AUDIO]).toContain('flac')
		})

		test('Excel 格式覆盖常见类型', () => {
			expect(format[FORMAT.EXCEL]).toContain('xls')
			expect(format[FORMAT.EXCEL]).toContain('xlsx')
			expect(format[FORMAT.EXCEL]).toContain('xlsm')
			expect(format[FORMAT.EXCEL]).toContain('csv')
		})

		test('Word 格式覆盖常见类型', () => {
			expect(format[FORMAT.WORD]).toContain('doc')
			expect(format[FORMAT.WORD]).toContain('docx')
		})

		test('PPT 格式覆盖常见类型', () => {
			expect(format[FORMAT.PPT]).toContain('ppt')
			expect(format[FORMAT.PPT]).toContain('pptx')
		})

		test('DOC 格式覆盖常见类型', () => {
			expect(format[FORMAT.DOC]).toContain('pdf')
			expect(format[FORMAT.DOC]).toContain('txt')
			expect(format[FORMAT.DOC]).toContain('html')
			expect(format[FORMAT.DOC]).toContain('csv')
		})

		test('每种格式至少有 2 种扩展名', () => {
			Object.values(format).forEach(exts => {
				expect(exts.length).toBeGreaterThanOrEqual(2)
			})
		})
	})

	describe('FORMAT_BASE', () => {
		test('只包含基础格式（img/video/audio/embed）', () => {
			expect(FORMAT_BASE).toContain(FORMAT.IMAGE)
			expect(FORMAT_BASE).toContain(FORMAT.VIDEO)
			expect(FORMAT_BASE).toContain(FORMAT.AUDIO)
			expect(FORMAT_BASE).toContain(FORMAT.DOC)
			expect(FORMAT_BASE).not.toContain(FORMAT.EXCEL)
			expect(FORMAT_BASE).not.toContain(FORMAT.WORD)
			expect(FORMAT_BASE).not.toContain(FORMAT.PPT)
		})

		test('长度为 4', () => {
			expect(FORMAT_BASE).toHaveLength(4)
		})
	})

	describe('MAX_PREVIEW_SIZE', () => {
		test('为 100MB', () => {
			expect(MAX_PREVIEW_SIZE).toBe(1024 * 1024 * 100)
			expect(MAX_PREVIEW_SIZE).toBe(104857600)
		})
	})
})

// ============================================================
// FilePreview 组件测试
// ============================================================

// Mock idb（xlsx 内部依赖 idb，jsdom 没有 indexedDB，需要 mock 防止 unhandled rejection）
vi.mock('idb', () => ({
	open: vi.fn(),
	deleteDatabase: vi.fn(),
	cmp: vi.fn(),
}))

// Mock xlsx2Html
vi.mock('@shared/deps/xlsx-preview', () => ({
	xlsx2Html: vi.fn().mockResolvedValue('<div class="excel-sheets-mock">mock html</div>')
}))

// Mock renderAsync
vi.mock('@shared/deps/docx-preview', () => ({
	renderAsync: vi.fn().mockResolvedValue(undefined)
}))

// Mock pptxPreview
vi.mock('@shared/deps/pptx-preview', () => ({
	init: vi.fn().mockReturnValue({ preview: vi.fn() })
}))

// Mock XMLHttpRequest
const mockXHR = {
	open: vi.fn(),
	send: vi.fn(),
	abort: vi.fn(),
	responseType: '',
	status: 200,
	response: new Blob(['test'], { type: 'application/octet-stream' }),
	onload: null as ((...args: any[]) => void) | null,
	onerror: null as ((...args: any[]) => void) | null,
}

vi.stubGlobal('XMLHttpRequest', vi.fn(() => mockXHR))

describe('FilePreview 组件', () => {
	beforeEach(() => {
		vi.clearAllMocks()
		mockXHR.open = vi.fn()
		mockXHR.send = vi.fn()
		mockXHR.abort = vi.fn()
		mockXHR.responseType = ''
	})

	describe('基础渲染', () => {
		test('open 为 false 时不渲染 Modal', () => {
			render(
				<FilePreview
					open={false}
					fileName="test.jpg"
					fileUrl="http://example.com/test.jpg"
					onCancel={vi.fn()}
				/>
			)
			expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
		})

		test('open 为 true 时渲染 Modal', () => {
			render(
				<FilePreview
					open={true}
					fileName="test.jpg"
					fileUrl="http://example.com/test.jpg"
					onCancel={vi.fn()}
				/>
			)
			// Modal 存在于 DOM 中（即使 jsdom 不计算可见性）
			expect(screen.getByRole('dialog')).toBeInTheDocument()
		})

		test('Modal 标题显示文件名和预览', () => {
			render(
				<FilePreview
					open={true}
					fileName="test.jpg"
					fileUrl="http://example.com/test.jpg"
					onCancel={vi.fn()}
				/>
			)
			// 标题是 "test.jpg 预览"，用正则匹配
			expect(screen.getByText(/test\.jpg.*预览/)).toBeInTheDocument()
		})

		test('下载按钮存在', () => {
			render(
				<FilePreview
					open={true}
					fileName="test.jpg"
					fileUrl="http://example.com/test.jpg"
					onCancel={vi.fn()}
				/>
			)
			expect(screen.getByText(/下\s*载/)).toBeInTheDocument()
		})

		test('取消按钮存在', () => {
			render(
				<FilePreview
					open={true}
					fileName="test.jpg"
					fileUrl="http://example.com/test.jpg"
					onCancel={vi.fn()}
				/>
			)
			expect(screen.getByText(/取\s*消/)).toBeInTheDocument()
		})
	})

	describe('关闭交互', () => {
		test('点击取消按钮触发 onCancel', async () => {
			const onCancel = vi.fn()
			render(
				<FilePreview
					open={true}
					fileName="test.jpg"
					fileUrl="http://example.com/test.jpg"
					onCancel={onCancel}
				/>
			)
			await userEvent.click(screen.getByText(/取\s*消/))
			expect(onCancel).toHaveBeenCalled()
		})
	})

	describe('文件格式匹配逻辑', () => {
		const findFormat = (ext: string) => {
			const e = ext.toLocaleLowerCase()
			const list = Object.entries(format)
			return list.find(([, value]) => value.includes(e))
		}

		test('jpg 匹配 IMAGE 格式', () => {
			const result = findFormat('jpg')
			expect(result?.[0]).toBe(FORMAT.IMAGE)
		})

		test('xlsx 匹配 EXCEL 格式', () => {
			const result = findFormat('xlsx')
			expect(result?.[0]).toBe(FORMAT.EXCEL)
		})

		test('docx 匹配 WORD 格式', () => {
			const result = findFormat('docx')
			expect(result?.[0]).toBe(FORMAT.WORD)
		})

		test('pptx 匹配 PPT 格式', () => {
			const result = findFormat('pptx')
			expect(result?.[0]).toBe(FORMAT.PPT)
		})

		test('pdf 匹配 DOC 格式', () => {
			const result = findFormat('pdf')
			expect(result?.[0]).toBe(FORMAT.DOC)
		})

		test('mp4 匹配 VIDEO 格式', () => {
			const result = findFormat('mp4')
			expect(result?.[0]).toBe(FORMAT.VIDEO)
		})

		test('mp3 匹配 AUDIO 格式', () => {
			const result = findFormat('mp3')
			expect(result?.[0]).toBe(FORMAT.AUDIO)
		})

		test('csv 匹配 EXCEL 格式', () => {
			const result = findFormat('csv')
			expect(result?.[0]).toBe(FORMAT.EXCEL)
		})

		test('未知扩展名不匹配任何格式', () => {
			const result = findFormat('xyzunknown')
			expect(result).toBeUndefined()
		})
	})
})
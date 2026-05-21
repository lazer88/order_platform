import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { message } from '@shared/deps/antd'
import { upload } from '@/api/request'
import uploadHandle from './upload-handle'

vi.mock('@shared/deps/antd', () => ({
	message: {
		error: vi.fn(),
		success: vi.fn()
	}
}))

vi.mock('@/api/request', () => ({
	upload: vi.fn()
}))

describe('uploadHandle', () => {
	let mockInput: HTMLInputElement
	let mockSetLoading: ReturnType<typeof vi.fn>
	let mockSetValueByPath: ReturnType<typeof vi.fn>
	let mockSetValues: ReturnType<typeof vi.fn>

	beforeEach(() => {
		vi.clearAllMocks()

		// Mock document.createElement
		mockInput = {
			setAttribute: vi.fn(),
			click: vi.fn(),
			remove: vi.fn(),
			onchange: null
		} as any

		vi.spyOn(document, 'createElement').mockReturnValue(mockInput as any)
		vi.spyOn(document.body, 'appendChild').mockImplementation(() => mockInput)
		vi.spyOn(document.body, 'removeChild').mockImplementation(() => mockInput)

		mockSetLoading = vi.fn()
		mockSetValueByPath = vi.fn()
		mockSetValues = vi.fn()
	})

	afterEach(() => {
		vi.restoreAllMocks()
	})

	it('should create file input with correct attributes', () => {
		uploadHandle({
			loading: false,
			accept: '.jpg,.png',
			setLoading: mockSetLoading,
			setValueByPath: mockSetValueByPath,
			setValues: mockSetValues
		})

		expect(mockInput.setAttribute).toHaveBeenCalledWith('type', 'file')
		expect(mockInput.setAttribute).toHaveBeenCalledWith('accept', '.jpg,.png')
	})

	it('should not proceed when loading is true', () => {
		uploadHandle({
			loading: true,
			setLoading: mockSetLoading,
			setValueByPath: mockSetValueByPath,
			setValues: mockSetValues
		})

		expect(mockInput.click).not.toHaveBeenCalled()
	})

	it('should trigger file input click', () => {
		uploadHandle({
			loading: false,
			setLoading: mockSetLoading,
			setValueByPath: mockSetValueByPath,
			setValues: mockSetValues
		})

		expect(mockInput.click).toHaveBeenCalled()
	})

	it('should set multiple attribute when multiple is true', () => {
		const setAttributeSpy = vi.spyOn(mockInput, 'setAttribute')

		uploadHandle({
			loading: false,
			multiple: true,
			setLoading: mockSetLoading,
			setValueByPath: mockSetValueByPath,
			setValues: mockSetValues
		})

		expect(setAttributeSpy).toHaveBeenCalledWith('multiple', '')
	})

	it('should show error when total file size exceeds allMaxSize', () => {
		uploadHandle({
			loading: false,
			allMaxSize: 100,
			accept: '.jpg,.png',
			value: [{ size: 80 * 1024 * 1024 }],
			setLoading: mockSetLoading,
			setValueByPath: mockSetValueByPath,
			setValues: mockSetValues
		})

		// Simulate file selection
		const largeFile = new File(['x'.repeat(30 * 1024 * 1024)], 'test.jpg', { type: 'image/jpeg' })
		const event = new Event('change', { bubbles: true })
		Object.defineProperty(event, 'target', {
			value: { files: [largeFile], __files: [largeFile] },
			enumerable: true
		})

		if (mockInput.onchange) {
			mockInput.onchange(event as any)
		}

		expect(message.error).toHaveBeenCalledWith(
			expect.stringContaining('超过多文件整体最大尺寸'),
			5
		)
	})

	it('should show error when file count exceeds maxNum', () => {
		uploadHandle({
			loading: false,
			maxNum: 2,
			accept: '.jpg,.png',
			value: [{ size: 1024 }, { size: 1024 }],
			setLoading: mockSetLoading,
			setValueByPath: mockSetValueByPath,
			setValues: mockSetValues
		})

		// Simulate file selection with 2 more files
		const file1 = new File(['test'], 'test1.jpg', { type: 'image/jpeg' })
		const file2 = new File(['test'], 'test2.jpg', { type: 'image/jpeg' })

		const fileList = {
			0: file1,
			1: file2,
			length: 2,
			item: (i: number) => (i === 0 ? file1 : file2),
			[Symbol.iterator]: function* () {
				yield file1
				yield file2
			}
		} as any as FileList

		const event = new Event('change', { bubbles: true })
		Object.defineProperty(event, 'target', {
			value: { files: fileList },
			enumerable: true
		})

		if (mockInput.onchange) {
			mockInput.onchange(event as any)
		}

		expect(message.error).toHaveBeenCalledWith(
			expect.stringContaining('超过最大文件上传个数'),
			5
		)
	})

	it('should show error when file format is invalid', () => {
		uploadHandle({
			loading: false,
			accept: '.jpg,.png',
			setLoading: mockSetLoading,
			setValueByPath: mockSetValueByPath,
			setValues: mockSetValues
		})

		const file = new File(['test'], 'test.gif', { type: 'image/gif' })
		const fileList = {
			0: file,
			length: 1,
			item: () => file,
			[Symbol.iterator]: function* () {
				yield file
			}
		} as any as FileList

		const event = new Event('change', { bubbles: true })
		Object.defineProperty(event, 'target', {
			value: { files: fileList },
			enumerable: true
		})

		if (mockInput.onchange) {
			mockInput.onchange(event as any)
		}

		expect(message.error).toHaveBeenCalledWith(
			expect.stringContaining('格式错误'),
			5
		)
	})

	it('should show error when image file exceeds singleMaxSize', () => {
		uploadHandle({
			loading: false,
			singleMaxSize: 10,
			accept: '.jpg,.png',
			setLoading: mockSetLoading,
			setValueByPath: mockSetValueByPath,
			setValues: mockSetValues
		})

		const largeImageContent = 'x'.repeat(11 * 1024 * 1024)
		const file = new File([largeImageContent], 'test.jpg', { type: 'image/jpeg' })
		const fileList = {
			0: file,
			length: 1,
			item: () => file,
			[Symbol.iterator]: function* () {
				yield file
			}
		} as any as FileList

		const event = new Event('change', { bubbles: true })
		Object.defineProperty(event, 'target', {
			value: { files: fileList },
			enumerable: true
		})

		if (mockInput.onchange) {
			mockInput.onchange(event as any)
		}

		expect(message.error).toHaveBeenCalledWith(
			expect.stringContaining('图片文件'),
			5
		)
	})

	it('should show error when document file exceeds singleDocumentMaxSize', () => {
		uploadHandle({
			loading: false,
			singleDocumentMaxSize: 50,
			accept: '.pdf,.doc',
			setLoading: mockSetLoading,
			setValueByPath: mockSetValueByPath,
			setValues: mockSetValues
		})

		const largeContent = 'x'.repeat(60 * 1024 * 1024)
		const file = new File([largeContent], 'test.pdf', { type: 'application/pdf' })
		const fileList = {
			0: file,
			length: 1,
			item: () => file,
			[Symbol.iterator]: function* () {
				yield file
			}
		} as any as FileList

		const event = new Event('change', { bubbles: true })
		Object.defineProperty(event, 'target', {
			value: { files: fileList },
			enumerable: true
		})

		if (mockInput.onchange) {
			mockInput.onchange(event as any)
		}

		expect(message.error).toHaveBeenCalledWith(
			expect.stringContaining('文档文件'),
			5
		)
	})

	it('should upload file successfully and update values', async () => {
		const uploadMock = vi.mocked(upload)
		const mockUploadData = [
			{ oldFileName: 'test.jpg', fileSize: 1024, url: 'http://example.com/test.jpg' }
		]
		uploadMock.mockResolvedValueOnce({ data: mockUploadData } as any)

		uploadHandle({
			loading: false,
			singleMaxSize: 50,
			accept: '.jpg,.png',
			dataPath: 'files',
			setLoading: mockSetLoading,
			setValueByPath: mockSetValueByPath,
			setValues: mockSetValues
		})

		const file = new File(['test'], 'test.jpg', { type: 'image/jpeg' })
		const fileList = {
			0: file,
			length: 1,
			item: () => file,
			[Symbol.iterator]: function* () {
				yield file
			}
		} as any as FileList

		const event = new Event('change', { bubbles: true })
		Object.defineProperty(event, 'target', {
			value: { files: fileList },
			enumerable: true
		})

		if (mockInput.onchange) {
			mockInput.onchange(event as any)
		}

		await new Promise(resolve => setTimeout(resolve, 10))

		expect(mockSetLoading).toHaveBeenCalledWith(true)
		expect(uploadMock).toHaveBeenCalled()
	})

	it('should handle upload error', async () => {
		const uploadMock = vi.mocked(upload)
		uploadMock.mockRejectedValueOnce(new Error('Upload failed'))

		uploadHandle({
			loading: false,
			singleMaxSize: 50,
			accept: '.jpg,.png',
			setLoading: mockSetLoading,
			setValueByPath: mockSetValueByPath,
			setValues: mockSetValues
		})

		const file = new File(['test'], 'test.jpg', { type: 'image/jpeg' })
		const fileList = {
			0: file,
			length: 1,
			item: () => file,
			[Symbol.iterator]: function* () {
				yield file
			}
		} as any as FileList

		const event = new Event('change', { bubbles: true })
		Object.defineProperty(event, 'target', {
			value: { files: fileList },
			enumerable: true
		})

		if (mockInput.onchange) {
			mockInput.onchange(event as any)
		}

		await new Promise(resolve => setTimeout(resolve, 10))

		expect(mockSetLoading).toHaveBeenCalledWith(false)
	})

	it('should remove input element from DOM', () => {
		const removeChildSpy = vi.spyOn(document.body, 'removeChild').mockImplementation(() => mockInput as any)

		uploadHandle({
			loading: false,
			setLoading: mockSetLoading,
			setValueByPath: mockSetValueByPath,
			setValues: mockSetValues
		})

		expect(mockInput.remove).toHaveBeenCalled()
	})
})

import { downloadFileFromUrl, downloadFileFromStream } from '../common/index'
import { vi, describe, it, expect, beforeEach, afterEach } from 'vitest'

describe('downloadFileFromUrl', () => {
  beforeEach(() => {
    vi.stubGlobal('URL', {
      createObjectURL: vi.fn().mockReturnValue('blob:mock'),
      revokeObjectURL: vi.fn()
    })
    vi.stubGlobal('fetch', vi.fn())
  })
  
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('should create an anchor and trigger click', async () => {
    const createElementSpy = vi.spyOn(document, 'createElement').mockReturnValue({
      href: '',
      download: '',
      click: vi.fn(),
      style: {},
      setAttribute: vi.fn(),
      remove: vi.fn()
    } as any)
    
    // With fileName provided, it will try to fetch
    const mockBlob = new Blob(['test'])
    const mockResponse = { blob: vi.fn().mockResolvedValue(mockBlob) }
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(mockResponse as any))
    
    await downloadFileFromUrl('http://test.com/file', 'test.txt')
    
    expect(createElementSpy).toHaveBeenCalledWith('a')
    
    createElementSpy.mockRestore()
  })
  
  it('should handle URL without fileName', async () => {
    const createElementSpy = vi.spyOn(document, 'createElement').mockReturnValue({
      href: '',
      download: '',
      click: vi.fn(),
      style: {},
      setAttribute: vi.fn(),
      remove: vi.fn()
    } as any)
    
    await downloadFileFromUrl('http://test.com/file')
    
    expect(createElementSpy).toHaveBeenCalledWith('a')
    
    createElementSpy.mockRestore()
  })
})

describe('downloadFileFromStream', () => {
  beforeEach(() => {
    vi.stubGlobal('URL', {
      createObjectURL: vi.fn().mockReturnValue('blob:mock'),
      revokeObjectURL: vi.fn()
    })
  })
  
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('should create a blob and anchor', () => {
    const createElementSpy = vi.spyOn(document, 'createElement').mockReturnValue({
      href: '',
      download: '',
      click: vi.fn(),
      style: {},
      setAttribute: vi.fn()
    } as any)
    
    downloadFileFromStream(new Blob(['test']), 'test.txt')
    
    expect(createElementSpy).toHaveBeenCalledWith('a')
    
    createElementSpy.mockRestore()
  })
})
import { render, screen, fireEvent } from '@testing-library/react'
import ImportModal from '../import-modal'
import { vi, describe, it, expect, beforeEach, afterEach } from 'vitest'

// Mock antd components
vi.mock('@shared/deps/antd', () => ({
  Modal: ({ children, open, onCancel, footer, title }: any) => (
    <div data-testid="modal" data-open={open} data-title={title}>
      <button data-testid="modal-cancel" onClick={onCancel}>Cancel</button>
      {footer}
      {children}
    </div>
  ),
  Steps: ({ current, items }: any) => (
    <div data-testid="steps" data-current={current}>
      {items?.map((item: any, idx: number) => (
        <div key={idx} data-testid={`step-${idx}`} data-title={item.title}>
          {item.title}
        </div>
      ))}
    </div>
  ),
  Space: ({ children }: any) => <div data-testid="space">{children}</div>,
  Typography: { Text: ({ children, type }: any) => <span data-testid="text">{children}</span> },
  Button: (props: any) => (
    <button 
      data-testid={props['data-testid'] || 'button'} 
      onClick={props.onClick} 
      disabled={props.disabled}
    >
      {props.children}
    </button>
  ),
  Row: ({ children }: any) => <div data-testid="row">{children}</div>,
  Col: ({ children }: any) => <div data-testid="col">{children}</div>,
  Table: ({ dataSource, columns, pagination }: any) => (
    <div data-testid="table" data-rows={dataSource?.length}>
      {dataSource?.map((row: any, idx: number) => (
        <div key={idx}>{JSON.stringify(row)}</div>
      ))}
    </div>
  ),
  message: { success: vi.fn(), error: vi.fn(), info: vi.fn() }
}))

// Mock React and hooks
vi.mock('@shared/deps/react', () => ({
  useEffect: vi.fn(),
  useRef: () => ({ current: null }),
  useState: (initial: any) => [initial, vi.fn()],
  useImperativeHandle: vi.fn()
}))

// Mock icons
vi.mock('@ant-design/icons', () => ({
  DownloadOutlined: () => <span data-testid="download-icon" />,
  UploadOutlined: () => <span data-testid="upload-icon" />,
  CloseOutlined: () => <span data-testid="close-icon" />
}))

// Mock child components
vi.mock('../import-modal/uploads', () => ({ default: () => <div data-testid="uploads" /> }))

// Mock hooks
vi.mock('@/hooks', () => ({
  useBoolean: () => [false, { on: vi.fn(), off: vi.fn(), set: vi.fn() }]
}))

// Mock ahooks
vi.mock('@shared/deps/ahooks', () => ({
  useSetState: (initial: any) => [initial, vi.fn()]
}))

// Mock utils
vi.mock('@/utils/common', () => ({
  downloadFileFromUrl: vi.fn()
}))

// Mock dayjs
vi.mock('@shared/deps/dayjs', () => ({
  default: {
    format: (fmt: string) => '2026-05-14'
  }
}))

// Mock const
vi.mock('./const', () => ({
  TxtContent: () => <div data-testid="txt-content" />
}))

// Mock assets
vi.mock('@/assets/images/icons/warning.png', () => ({ default: 'warning-icon.png' }))

describe('ImportModal', () => {
  const mockProps = {
    visible: true,
    title: '商品导入',
    onClose: vi.fn(),
    columns: [{ title: '名称', dataIndex: 'name' }],
    template: { name: '模板', url: 'http://example.com/template.xlsx' },
    hasTip: false,
    hasExcute: true,
    handleFile: vi.fn().mockResolvedValue({ data: {} }),
    downloadFailedFile: vi.fn().mockResolvedValue({ data: {} }),
    uploadConfig: {
      accept: '.xlsx',
      postName: 'file',
      max: 1,
      importFile: vi.fn().mockResolvedValue({ data: {} })
    }
  }

  beforeEach(() => {
    vi.clearAllMocks()
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('should render modal when visible is true', () => {
    render(<ImportModal {...mockProps} />)
    expect(screen.getByTestId('modal')).toBeTruthy()
  })

  it('should not render when visible is false', () => {
    const { container } = render(<ImportModal {...mockProps} visible={false} />)
    expect(container.querySelector('[data-open="true"]')).toBeFalsy()
  })

  it('should display title', () => {
    render(<ImportModal {...mockProps} />)
    expect(screen.getByTestId('modal')).toHaveAttribute('data-title', '导入商品导入')
  })

  it('should render Steps component', () => {
    render(<ImportModal {...mockProps} />)
    expect(screen.getByTestId('steps')).toBeTruthy()
  })

  it('should render three steps by default', () => {
    render(<ImportModal {...mockProps} />)
    expect(screen.getByTestId('step-0')).toHaveAttribute('data-title', '上传文件')
    expect(screen.getByTestId('step-1')).toHaveAttribute('data-title', '导入文件')
    expect(screen.getByTestId('step-2')).toHaveAttribute('data-title', '执行导入')
  })

  it('should render upload step content', () => {
    render(<ImportModal {...mockProps} />)
    expect(screen.getByTestId('uploads')).toBeTruthy()
  })

  it('should call onClose when cancel button is clicked', () => {
    const onClose = vi.fn()
    render(<ImportModal {...mockProps} onClose={onClose} />)
    fireEvent.click(screen.getByTestId('modal-cancel'))
    expect(onClose).toHaveBeenCalled()
  })

  it('should render download template button', () => {
    render(<ImportModal {...mockProps} />)
    expect(screen.getByTestId('download-icon')).toBeTruthy()
    expect(screen.getByText('下载模板')).toBeTruthy()
  })

  it('should render with custom steps title', () => {
    const customProps = {
      ...mockProps,
      textData: { labelText: '自定义', stepsTitle: ['步骤1', '步骤2', '步骤3'] }
    }
    render(<ImportModal {...customProps} />)
    expect(screen.getByTestId('step-0')).toHaveAttribute('data-title', '步骤1')
    expect(screen.getByTestId('step-1')).toHaveAttribute('data-title', '步骤2')
    expect(screen.getByTestId('step-2')).toHaveAttribute('data-title', '步骤3')
  })
})
import { render, screen, fireEvent } from '@testing-library/react'
import ChooseModal from '../choose-modal'
import { vi, describe, it, expect, beforeEach, afterEach } from 'vitest'

// Mock antd components
vi.mock('@shared/deps/antd', () => ({
  Modal: ({ children, open, onCancel, onOk, footer, title }: any) => {
    // Render footer if provided (array: [leftContent, Space([Cancel, Ok])])
    const renderFooter = () => {
      if (!footer) return null
      return footer.map((item: any, idx: number) => {
        if (!item) return null
        // Space renders its children directly
        if (idx === 1 && item.props?.children) {
          const buttons = item.props.children
          return (
            <div key={idx} data-testid="modal-footer">
              {Array.isArray(buttons) ? buttons.map((btn: any, bi: number) => {
                if (!btn || !btn.props) return null
                return (
                  <button
                    key={bi}
                    data-testid={btn.props['data-testid']}
                    onClick={btn.props.onClick}
                    disabled={btn.props.disabled}
                  >
                    {btn.props.children}
                  </button>
                )
              }) : (
                <button
                  data-testid={buttons.props?.['data-testid']}
                  onClick={buttons.props?.onClick}
                  disabled={buttons.props?.disabled}
                >
                  {buttons.props?.children}
                </button>
              )}
            </div>
          )
        }
        // Left content (checkbox count text)
        return <div key={idx}>{item}</div>
      })
    }
    return (
      <div data-testid="modal" data-open={open} data-title={title}>
        <button data-testid="modal-cancel" onClick={onCancel}>Cancel</button>
        {renderFooter()}
        {children}
      </div>
    )
  },
  Table: ({ dataSource, columns, rowSelection, pagination, loading }: any) => (
    <div data-testid="table" data-rows={dataSource?.length}>
      {dataSource?.map((row: any, idx: number) => (
        <div key={idx} data-testid={`row-${idx}`}>
          {columns?.map((col: any, cidx: number) => (
            <span key={cidx}>{row[col.dataIndex]}</span>
          ))}
        </div>
      ))}
    </div>
  ),
  Input: ({ placeholder, onChange }: any) => (
    <input placeholder={placeholder} onChange={onChange} data-testid="search-input" />
  ),
  Form: {
    useForm: () => [{ getFieldValue: vi.fn(), setFieldsValue: vi.fn() }, vi.fn()]
  },
  Row: ({ children }: any) => <div>{children}</div>,
  Button: (props: any) => (
    <button onClick={props.onClick} disabled={props.disabled} data-testid={props['data-testid']}>
      {props.children}
    </button>
  ),
  Col: ({ children }: any) => <span>{children}</span>,
  Radio: { Group: ({ children }: any) => <div>{children}</div> },
  Divider: () => <hr data-testid="divider" />,
  message: { warning: vi.fn(), success: vi.fn() },
  Space: ({ children }: any) => <div>{children}</div>
}))

// Simple mock for ahooks - use factory pattern
vi.mock('@shared/deps/ahooks', () => ({
  useResetState: () => [
    { page: 1, size: 10, nameAllLike: '' }, // params
    vi.fn(), // setParams
    vi.fn()  // resetState
  ],
  useSafeState: () => [
    { data: [], total: 0 },
    vi.fn()
  ]
}))

// Mock icons
vi.mock('@ant-design/icons', () => ({
  ExclamationCircleOutlined: () => <span data-testid="warning-icon" />
}))

// Mock child components
vi.mock('@/components/header-form', () => ({ default: () => <div data-testid="header-form" /> }))
vi.mock('@/components/form-render', () => ({
  default: () => <div data-testid="form-render" />,
  FormInstance: {},
  Schema: {}
}))

describe('ChooseModal', () => {
  const mockProps = {
    visible: true,
    title: '选择商品',
    type: 'checkbox' as const,
    columns: [{ title: '名称', dataIndex: 'name' }],
    onSubmit: vi.fn(),
    onClose: vi.fn(),
    getList: () => Promise.resolve({ code: '00000', data: { records: [{ id: 1, name: '商品A' }, { id: 2, name: '商品B' }], total: 2 } }),
    okButtonProps: { 'data-testid': 'modal-ok' } as any
  }

  beforeEach(() => {
    vi.clearAllMocks()
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('should render modal when visible is true', () => {
    render(<ChooseModal {...mockProps} />)
    expect(screen.getByTestId('modal')).toBeTruthy()
  })

  it('should not render when visible is false', () => {
    const { container } = render(<ChooseModal {...mockProps} visible={false} />)
    expect(container.querySelector('[data-open="true"]')).toBeFalsy()
  })

  it('should display title', () => {
    render(<ChooseModal {...mockProps} />)
    expect(screen.getByTestId('modal')).toHaveAttribute('data-title', '选择商品')
  })

  it('should show table with data', async () => {
    render(<ChooseModal {...mockProps} />)
    expect(screen.getByTestId('table')).toBeTruthy()
  })

  it('should show checkbox type footer', () => {
    render(<ChooseModal {...mockProps} type="checkbox" />)
    expect(screen.getByText(/已选择/)).toBeTruthy()
  })

  it('should show radio type without count', () => {
    render(<ChooseModal {...mockProps} type="radio" />)
    expect(screen.queryByText(/已选择/)).toBeFalsy()
  })

  it('should call onClose when cancel is clicked', () => {
    const onClose = vi.fn()
    render(<ChooseModal {...mockProps} onClose={onClose} />)
    fireEvent.click(screen.getByTestId('modal-cancel'))
    expect(onClose).toHaveBeenCalled()
  })

  it('should show warning message when warnMsg is provided', () => {
    render(<ChooseModal {...mockProps} warnMsg="警告信息" />)
    expect(screen.getByTestId('warning-icon')).toBeTruthy()
  })

  it('should disable ok button when no selection for radio', () => {
    const { container } = render(<ChooseModal {...mockProps} type="radio" />)
    const okBtn = container.querySelector('[data-testid="modal-ok"]')
    expect(okBtn).toHaveAttribute('disabled')
  })

  it('should disable ok button when no selection for checkbox', () => {
    const { container } = render(<ChooseModal {...mockProps} type="checkbox" />)
    const okBtn = container.querySelector('[data-testid="modal-ok"]')
    expect(okBtn).toHaveAttribute('disabled')
  })
})
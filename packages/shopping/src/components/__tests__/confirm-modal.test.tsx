import { render, screen, fireEvent } from '@testing-library/react'
import ConfirmModal from '../confirm-modal'
import { vi, describe, it, expect, beforeEach } from 'vitest'

// Mock antd components
vi.mock('@shared/deps/antd', () => ({
  Modal: ({ children, open, onCancel, footer, title }: any) => (
    <div data-testid="modal" data-open={open} data-title={title}>
      <button data-testid="modal-cancel" onClick={onCancel}>Cancel</button>
      {footer}
      {children}
    </div>
  ),
  Button: ({ children, onClick, loading, ...props }: any) => (
    <button onClick={onClick} disabled={props.disabled} data-loading={loading}>
      {children}
    </button>
  ),
  Form: {
    useForm: () => [{ validateFields: vi.fn() }, vi.fn()],
    Item: ({ children }: any) => <div>{children}</div>
  },
  Spin: ({ children, spinning }: any) => <div data-spinning={spinning}>{children}</div>
}))

// Mock icons
vi.mock('@ant-design/icons', () => ({
  ExclamationCircleTwoTone: () => <span data-testid="warning-icon" />
}))

// Mock react
vi.mock('@shared/deps/react', () => ({
  useState: (init: any) => [init, vi.fn()],
  useEffect: vi.fn(),
  useCallback: (fn: any) => fn,
  useMemo: (fn: any) => fn()
}))

describe('ConfirmModal', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('should render modal when visible is true', () => {
    render(
      <ConfirmModal
        title="确认对话框"
        visible={true}
        onCancel={() => {}}
        onConfirm={() => {}}
      />
    )
    expect(screen.getByTestId('modal')).toBeTruthy()
  })

  it('should not render when visible is false', () => {
    const { container } = render(
      <ConfirmModal
        title="确认对话框"
        visible={false}
        onCancel={() => {}}
        onConfirm={() => {}}
      />
    )
    expect(container.querySelector('[data-open="true"]')).toBeFalsy()
  })

  it('should display title', () => {
    render(
      <ConfirmModal
        title="测试标题"
        visible={true}
        onCancel={() => {}}
        onConfirm={() => {}}
      />
    )
    expect(screen.getByTestId('modal')).toHaveAttribute('data-title', '测试标题')
  })

  it('should display description', () => {
    render(
      <ConfirmModal
        title="确认"
        visible={true}
        description="这是描述内容"
        onCancel={() => {}}
        onConfirm={() => {}}
      />
    )
    expect(screen.getByText('这是描述内容')).toBeTruthy()
  })

  it('should show selected count when num is provided', () => {
    render(
      <ConfirmModal
        title="确认"
        visible={true}
        num={5}
        onCancel={() => {}}
        onConfirm={() => {}}
      />
    )
    expect(screen.getByText(/已选择/)).toBeTruthy()
  })

  it('should call onCancel when cancel button is clicked', () => {
    const onCancel = vi.fn()
    render(
      <ConfirmModal
        title="确认"
        visible={true}
        onCancel={onCancel}
        onConfirm={() => {}}
      />
    )
    fireEvent.click(screen.getByTestId('modal-cancel'))
    expect(onCancel).toHaveBeenCalled()
  })

  it('should show warning message when warningMsg is provided', () => {
    render(
      <ConfirmModal
        title="确认"
        visible={true}
        warningMsg="警告信息"
        onCancel={() => {}}
        onConfirm={() => {}}
      />
    )
    expect(screen.getByTestId('warning-icon')).toBeTruthy()
  })

  it('should show loading state on confirm button', () => {
    render(
      <ConfirmModal
        title="确认"
        visible={true}
        loading={true}
        onCancel={() => {}}
        onConfirm={() => {}}
      />
    )
    const confirmBtn = screen.getByText('确认')
    expect(confirmBtn).toHaveAttribute('data-loading', 'true')
  })
})
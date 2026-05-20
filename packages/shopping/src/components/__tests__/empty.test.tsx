import { render, screen } from '@testing-library/react'
import Empty from '../empty'
import { vi, describe, it, expect } from 'vitest'

// Mock antd style hook
vi.mock('antd/es/empty/style', () => ({
  __esModule: true,
  default: () => [(children: any) => children, 'mock-hash-id']  // Returns [wrapperFn, hashId]
}))

// Mock classnames
vi.mock('classnames', () => ({
  default: (...args: any[]) => args.filter(Boolean).join(' ')
}))

describe('Empty', () => {
  it('should render empty state with default text', () => {
    render(<Empty />)
    expect(screen.getByText('暂无数据')).toBeTruthy()
  })

  it('should render with custom className', () => {
    const { container } = render(<Empty className="custom-class" />)
    expect(container.querySelector('.custom-class')).toBeTruthy()
  })

  it('should render with custom style', () => {
    const { container } = render(<Empty style={{ marginTop: 20 }} />)
    expect(container.querySelector('[style]')).toHaveStyle({ marginTop: '20px' })
  })

  it('should render SVG image', () => {
    const { container } = render(<Empty />)
    expect(container.querySelector('svg')).toBeTruthy()
  })

  it('should have ant-empty class', () => {
    const { container } = render(<Empty />)
    expect(container.querySelector('.ant-empty')).toBeTruthy()
  })
})
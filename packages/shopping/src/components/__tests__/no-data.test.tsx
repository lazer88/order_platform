import { render, screen } from '@testing-library/react'
import NoData from '../no-data'
import { vi, describe, it, expect } from 'vitest'

// Mock image asset — 直接返回字符串（default export）
vi.mock('@/assets/images/nodata.png', () => ({ default: 'mock-nodata.png' }))

// Mock scss module — 需要同时有 default 和 named export
vi.mock('../no-data/index.module.scss', () => ({
  default: { noData: 'no-data-mock' },
  noData: 'no-data-mock'
}))

describe('NoData', () => {
  it('should render no data text', () => {
    render(<NoData />)
    expect(screen.getByText('暂无数据')).toBeTruthy()
  })

  it('should render image', () => {
    const { container } = render(<NoData />)
    expect(container.querySelector('img')).toBeTruthy()
  })

  it('should render with custom style', () => {
    const { container } = render(<NoData style={{ height: 200 }} />)
    expect(container.querySelector('[style]')).toBeTruthy()
  })

  it('should have no-data class', () => {
    const { container } = render(<NoData />)
    expect(container.querySelector('.no-data-mock')).toBeTruthy()
  })
})

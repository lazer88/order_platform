import React, { useEffect } from '@shared/deps/react'
import { xlsx2Html } from '@shared/deps/xlsx-preview'
import { FCP as BaseFCP } from '../interface'

interface FCP extends BaseFCP {
	data: ArrayBuffer
	container: React.RefObject<HTMLDivElement>
}

/**
 * Excel 预览：使用 xlsx-preview 库渲染 xlsx 文件（支持图片）
 * xlsx-preview 内部使用 exceljs，支持图片、合并单元格、样式等
 */
const ExcelViewer: React.FC<FCP> = props => {
	const { data, container } = props

	useEffect(() => {
		if (!data || !container.current) return

		const el = container.current
		el.innerHTML = ''

		// xlsx-preview 接受 ArrayBuffer，直接传入
		xlsx2Html(data)
			.then(html => {
				// 注入 iframe，xlsx-preview 生成的 HTML 包含 <object> 多页切换机制
				const iframe = document.createElement('iframe')
				iframe.style.border = 'none'
				iframe.style.width = '100%'
				iframe.style.height = `${window.innerHeight - 184}px`
				iframe.style.display = 'block'
				iframe.srcdoc = html
				el.appendChild(iframe)
			})
			.catch(() => {
				el.innerHTML = '<div style="padding:16px;color:#ff4d4f">Excel 加载失败</div>'
			})
	}, [data])

	return null
}

export default React.memo(ExcelViewer)

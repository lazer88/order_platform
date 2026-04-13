import React, { useEffect } from '@shared/deps/react'
import { renderAsync } from '@shared/deps/docx-preview'
import { FCP as BaseFCP } from '../interface'

interface FCP extends BaseFCP {
	data: ArrayBuffer
	container: React.RefObject<HTMLDivElement>
}

/**
 * Word 预览：使用 docx-preview 库渲染 docx 文件
 */
const WordViewer: React.FC<FCP> = props => {
	const { data, container } = props

	useEffect(() => {
		if (!data || !container.current) return

		renderAsync(data, container.current!).catch(() => {
			container.current!.innerHTML = '文件加载失败、可尝试下载后使用其他软件打开'
		})
	}, [data])

	return null
}

export default React.memo(WordViewer)

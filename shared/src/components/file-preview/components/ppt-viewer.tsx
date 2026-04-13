import React, { useEffect } from '@shared/deps/react'
import * as pptxPreview from '@shared/deps/pptx-preview'
import { FCP as BaseFCP } from '../interface'

interface FCP extends BaseFCP {
	data: ArrayBuffer
	container: React.RefObject<HTMLDivElement>
}

/**
 * PPT 预览：使用 pptx-preview 库渲染 pptx 文件
 */
const PptViewer: React.FC<FCP> = props => {
	const { data, container } = props

	useEffect(() => {
		if (!data || !container.current) return

		const pptx = pptxPreview.init(container.current!, { width: 960 })
		pptx.preview(data)
	}, [data])

	return null
}

export default React.memo(PptViewer)

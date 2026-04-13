import React, { useEffect } from '@shared/deps/react'
import { getType } from '@shared/deps/mime-lite'
import { FCP as BaseFCP } from '../interface'

interface FCP extends BaseFCP {
	data: ArrayBuffer
	container: React.RefObject<HTMLDivElement>
}

/**
 * 基础媒体预览：img / video / audio / embed(pdf/html/txt等)
 */
const MediaViewer: React.FC<FCP> = props => {
	const { data, fileUrl = '', ossUrl = fileUrl, fileName = '', container } = props

	useEffect(() => {
		if (!data || !container.current) return

		const el = container.current
		const fileExtension = props.ossUrl?.split('.').pop()?.toLocaleLowerCase() || ''
		const type = getType(fileExtension)
		const blob = new Blob([data], { type })

		// 根据扩展名决定 createElement 的标签名
		let tagName = 'img'
		if (['mp4', 'm4v', 'webm', 'ogv', 'mov', 'mkv', '3gp'].includes(fileExtension)) tagName = 'video'
		else if (['mp3', 'ogg', 'oga', 'wav', 'aac', 'm4a', 'webm', 'flac'].includes(fileExtension)) tagName = 'audio'
		else if (['pdf', 'html', 'htm', 'txt', 'log', 'md', 'xml', 'json', 'csv'].includes(fileExtension)) tagName = 'embed'

		const element = document.createElement(tagName)

		// 文档预览使用 iframe/embed 需要调整样式
		if (tagName === 'embed') {
			element.style.display = 'block'
			element.style.width = '100%'
			element.style.height = `${window.innerHeight - 184}px`
		} else {
			el.style.display = 'flex'
			el.style.justifyContent = 'center'
			el.style.alignItems = 'center'
			el.style.minHeight = '100%'
		}

		// video / audio 需要 source 子元素
		if (tagName === 'video' || tagName === 'audio') {
			const source = document.createElement('source')
			source.src = URL.createObjectURL(blob)
			source.type = type
			element.setAttribute('controls', '')
			element.setAttribute('name', 'media')
			element.appendChild(source)
		} else {
			(element as HTMLImageElement).src = URL.createObjectURL(blob)
		}

		element.style.maxWidth = '100%'
		el.appendChild(element)

		return () => {
			el.style.cssText = ''
		}
	}, [data])

	return null
}

export default React.memo(MediaViewer)

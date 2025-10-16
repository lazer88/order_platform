import React, { useRef } from 'react'
import { Columns } from '../../interface'
import { Modal, Typography } from 'antd'
import { EyeOutlined } from '@ant-design/icons'
import { useMemoizedFn } from 'ahooks'
import { FORMAT, format } from './config'
import { getFileExtension } from '../../util'

const Index: React.FC<Partial<Columns>> = props => {
	const viewRef = useRef<HTMLElement>(null)
	const [modalApi, modalContext] = Modal.useModal()

	const onDownload = useMemoizedFn((e: React.MouseEvent) => {
		const { fileName = '', ossUrl = '' } = props
		const xhr = new XMLHttpRequest()
		xhr.open('GET', ossUrl, true)
		xhr.responseType = 'blob'
		xhr.onload = () => {
			if (xhr.status === 200) {
				const url = window.URL.createObjectURL(xhr.response)
				const a = document.createElement('a')
				a.href = url
				a.download = fileName
				a.click()
				window.URL.revokeObjectURL(url)
			}
		}
		xhr.send()
	})

	const onView = useMemoizedFn((e: React.MouseEvent) => {
		if (viewRef.current?.contains(e.target as Node)) {
			const { fileType = '', fileName = '', ossUrl = '' } = props
			const list = Object.entries(format)
			const fileExtension = (fileType || getFileExtension(fileName)).toLocaleLowerCase()
			if (list.some(([, types]) => types.includes(fileExtension))) {
				const [tagName] = list.find(([, types]) => types.includes(fileExtension))!
				const content = document.createElement(tagName as FORMAT)
				content.src = ossUrl
				if (tagName === FORMAT.IMAGE) {
					content.style.setProperty('max-width', '100%')
				} else if ([FORMAT.VIDEO, FORMAT.DOC].includes(tagName as FORMAT)) {
					content.style.setProperty('width', '100%')
					content.style.setProperty('height', '500px')
				}
				modalApi.confirm({
					title: '预览',
					width: 1000,
					content: <div dangerouslySetInnerHTML={{ __html: content.outerHTML }} />,
					okText: '下载',
					onOk: onDownload
				})
			} else {
				modalApi.confirm({
					title: '提示',
					content: '暂不支持预览该文件类型，是否下载？',
					okText: '确定',
					cancelText: '取消',
					onOk: onDownload
				})
			}
		}
		e.stopPropagation()
	})
	return (
		<Typography.Link ref={viewRef} style={{ lineHeight: 1, fontSize: 12 }} onClick={onView}>
			{modalContext}
			<EyeOutlined />
		</Typography.Link>
	)
}

export default React.memo(Index)

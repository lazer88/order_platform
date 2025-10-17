import React, { useRef } from 'react'
import { Columns } from '../../interface'
import { Modal, Typography } from 'antd'
import { EyeOutlined } from '@ant-design/icons'
import { useBoolean, useMemoizedFn } from 'ahooks'
import { formatFileSize } from '@/views/file-assistant/components/file-center/util'
import { getFileExtension } from '../../util'
import { format } from './config'
import { getType } from 'mime-lite'
import Preview from './preview'

let xhr: XMLHttpRequest | null = null

const Index: React.FC<Partial<Columns>> = props => {
	const viewRef = useRef<HTMLElement>(null)
	const [modalApi, modalContext] = Modal.useModal()
	const [open, { setTrue, setFalse }] = useBoolean(false)

	const onDownload = useMemoizedFn((e: React.MouseEvent) => {
		return new Promise<void>((resolve, reject) => {
			const { fileName = '', ossUrl = '' } = props
			if (ossUrl) {
				xhr = new XMLHttpRequest()
				xhr.open('GET', ossUrl, true)
				xhr.responseType = 'blob'
				xhr.onload = () => {
					if (xhr?.status === 200) {
						const fileExtension = getFileExtension(ossUrl).toLocaleLowerCase()
						const type = getType(fileExtension)
						const blob = new Blob([xhr.response], { type })
						const link = document.createElement('a')
						link.href = URL.createObjectURL(blob)
						link.download = fileName
						link.click()
						URL.revokeObjectURL(link.href)
						resolve()
					} else {
						reject()
					}
				}
				xhr.send()
			} else {
				reject()
			}
		})
	})

	const onView = useMemoizedFn((e: React.MouseEvent) => {
		if (viewRef.current?.contains(e.target as Node)) {
			const { ossUrl = '', size = 0 } = props
			const viewMaxSize = 1024 * 1024 * 100 // 最大预览尺寸 100M
			if (size <= viewMaxSize) {
				const fileExtension = getFileExtension(ossUrl).toLocaleLowerCase()
				const list = Object.entries(format)
				if (list.some(([key, value]) => value.includes(fileExtension))) {
					setTrue()
				} else {
					modalApi.confirm({
						title: '提示',
						content: '暂不支持该文件格式预览，可下载后进行查看',
						okText: '下载',
						onCancel: () => xhr?.abort(),
						onOk: onDownload
					})
				}
			} else {
				modalApi.confirm({
					title: '提示',
					content: (
						<Typography.Text>
							文件过大，仅支持
							<Typography.Text type="danger"> {formatFileSize(viewMaxSize)} </Typography.Text>
							以内的文件进行预览，可下载后进行查看
						</Typography.Text>
					),
					okText: '下载',
					onCancel: () => xhr?.abort(),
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
			<Preview open={open} name={props.fileName} src={props.ossUrl} onCancel={setFalse} />
		</Typography.Link>
	)
}

export default React.memo(Index)

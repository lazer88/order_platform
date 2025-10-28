import React, { useRef } from '@shared/deps/react'
import { Columns } from '../interface'
import { CloseOutlined, EyeOutlined } from '@ant-design/icons'
import { Modal, Typography } from '@shared/deps/antd'
import { useBoolean, useMemoizedFn } from '@shared/deps/ahooks'
import { getFileExtension } from '@/utils'
import { getType } from '@shared/deps/mime-lite'
import { format, MAX_PREVIEW_SIZE } from '@/components/file-preview/config'
import { formatFileSize } from '@/views/file-assistant/components/file-center/util'
import Template from '@/components/template'
import FilePreview from '@/components/file-preview'
import style from './style.module.scss'
import cx from 'classnames'

interface FCP extends Columns {
	className: string
	onClose: (id: React.Key) => void
}

let xhr: XMLHttpRequest | null = null

const Index: React.FC<Partial<FCP>> = props => {
	const previewRef = useRef<HTMLElement>(null)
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
		const { ossUrl = '', size = 0 } = props
		if (size <= MAX_PREVIEW_SIZE) {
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
						<Typography.Text type="danger"> {formatFileSize(MAX_PREVIEW_SIZE)} </Typography.Text>
						以内的文件进行预览，可下载后进行查看
					</Typography.Text>
				),
				okText: '下载',
				onCancel: () => xhr?.abort(),
				onOk: onDownload
			})
		}
		e.stopPropagation()
	})

	const onClose = useMemoizedFn((e: React.MouseEvent) => {
		const { id, ossUrl = '', onClose } = props
		e.stopPropagation()
		onClose?.(id ?? ossUrl)
	})

	return (
		<div className={cx(style.file_tag, props.className)} title={props.fileName}>
			{modalContext}
			<span className={style.file_name}>{props.fileName}</span>
			<Typography.Link style={{ lineHeight: 1, fontSize: 12 }} onClick={onView}>
				<EyeOutlined />
			</Typography.Link>
			<Template open={!!props.onClose}>
				<Typography.Text
					type="secondary"
					style={{ cursor: 'pointer', lineHeight: 1, fontSize: 12 }}
					onClick={onClose}
				>
					<CloseOutlined />
				</Typography.Text>
			</Template>
			<FilePreview open={open} name={props.fileName} src={props.ossUrl} onCancel={setFalse} />
		</div>
	)
}

export default React.memo(Index)

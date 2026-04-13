import React, { useRef } from '@shared/deps/react'
import { OssFileColumn } from '@shared/src/views/file-assistant/components/upload/interface'
import { CloseOutlined, DownloadOutlined, EyeOutlined } from '@ant-design/icons'
import { Modal, Typography } from '@shared/deps/antd'
import { useBoolean, useMemoizedFn } from '@shared/deps/ahooks'
import { getFileExtension } from '@shared/src/utils'
import { format, MAX_PREVIEW_SIZE } from '@shared/src/components/file-preview/config'
import { formatFileSize } from '@shared/src/views/file-assistant/components/upload/util'
import { FileDownloadManager } from '@/views/file-assistant'
import { syncOssFileToCenter } from '@/api/file-assistant'
import Template from '@/components/template'
import FilePreview from '@shared/src/components/file-preview'
import style from './style.module.scss'
import cx from 'classnames'

interface FCP extends OssFileColumn {
	className: string
	blob: File
	download: boolean
	onClose: (id: React.Key) => void
}

const Index: React.FC<Partial<FCP>> = props => {
	const fileDownloadManagerRef = useRef(FileDownloadManager.getInstance())
	const { fileName = '', fileUrl = '', ossUrl = fileUrl, size, blob, download = true } = props
	const [modalApi, modalContext] = Modal.useModal()
	const [open, { setTrue, setFalse }] = useBoolean(false)

	const onDownload = useMemoizedFn(() => {
		return new Promise<void>((resolve, reject) => {
			if (blob) {
				const a = document.createElement('a')
				a.href = URL.createObjectURL(blob)
				a.download = fileName
				a.click()
				resolve()
			} else if (ossUrl) {
				syncOssFileToCenter([ossUrl])
					.then(() => {
						fileDownloadManagerRef.current.create([{ fileName, ossUrl, size }])
						resolve()
					})
					.catch(reject)
			} else {
				reject()
			}
		})
	})

	const onView = useMemoizedFn((e: React.MouseEvent) => {
		const { fileName = '', fileUrl = fileName, ossUrl = fileUrl, size = 0 } = props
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
				onOk: onDownload
			})
		}
		e.stopPropagation()
	})

	const onClose = useMemoizedFn((e: React.MouseEvent) => {
		const { id, fileUrl = '', ossUrl = fileUrl, onClose } = props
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
			<Template open={download}>
				<Typography.Link style={{ lineHeight: 1, fontSize: 12 }} onClick={onDownload}>
					<DownloadOutlined />
				</Typography.Link>
			</Template>
			<Template open={!!props.onClose}>
				<Typography.Text
					type="secondary"
					style={{ cursor: 'pointer', lineHeight: 1, fontSize: 12 }}
					onClick={onClose}
				>
					<CloseOutlined />
				</Typography.Text>
			</Template>
			<FilePreview
				open={open}
				fileName={props.fileName}
				fileUrl={props.fileUrl}
				ossUrl={props.ossUrl}
				blob={props.blob}
				size={props.size}
				onCancel={setFalse}
			/>
		</div>
	)
}

export default React.memo(Index)

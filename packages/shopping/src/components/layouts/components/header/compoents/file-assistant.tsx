import React, { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { Badge, Button, message, notification, Progress, Space, Typography } from 'antd'
import { useMemoizedFn, useSetState } from 'ahooks'
import { eventBus, getTextHash } from '@/utils'
import Icon, { CustomIconComponentProps } from '@ant-design/icons/lib/components/Icon'
import FileUploadManager, { Columns } from '@/views/file-assistant/components/file-center/progress/upload-manager'
import _ from 'lodash'

interface DownloadOption {
	fileName: string
	ossUrl: string
}

const blobToUrl = (blob: Blob, fileName: string) => {
	const url = window.URL.createObjectURL(blob)
	const a = document.createElement('a')
	a.href = url
	a.download = fileName
	document.body.appendChild(a)
	a.click()
	document.body.removeChild(a)
}

const FolderOpenTwoTone = (props: Partial<CustomIconComponentProps>) => {
	const component = () => (
		<svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
			<path
				d="M3 7V14C3 15.1046 3.89543 16 5 16H15C16.1046 16 17 15.1046 17 14V9C17 7.89543 16.1046 7 15 7H11M3 7V6C3 4.89543 3.89543 4 5 4H7.92963C8.59834 4 9.2228 4.3342 9.59373 4.8906L11 7M3 7H11"
				stroke="#503fa6"
				strokeWidth="1.5"
			/>
		</svg>
	)
	return <Icon component={component} {...props} />
}

const Index: React.FC = () => {
	const managerRef = useRef(FileUploadManager.getInstance())
	const [noticeApi, noticeContext] = notification.useNotification()
	const [messageApi, messageContext] = message.useMessage()
	const [count, setCount] = useSetState<{ upload: number; download: number }>({ upload: 0, download: 0 })

	// 文件上传更新
	const setRecords = useMemoizedFn((records: Partial<Columns>[]) => {
		setCount({ upload: records.length })
	})

	// 根据url下载文件
	const getFileDowloadByUrl = useMemoizedFn((url: string, name: string) => {
		const xhr = new XMLHttpRequest()
		const key = getTextHash(url)
		xhr.open('GET', url, true)
		xhr.responseType = 'blob'
		xhr.onload = () => {
			noticeApi.destroy()
			if (xhr.status === 200) {
				blobToUrl(xhr.response, name)
				messageApi.success(`${name}下载完成、请在浏览器下载列表中查看`)
			}
			setCount(prev => ({ download: prev.download - 1 }))
		}
		xhr.onprogress = e => {
			const { lengthComputable, loaded, total } = e
			if (lengthComputable) {
				const percent = _.round((loaded / total) * 100, 2)
				noticeApi.open({
					message: '下载进度',
					description: (
						<Space direction="vertical">
							<Typography.Text type="secondary">{name}</Typography.Text>
							<Progress percent={percent} />
						</Space>
					),
					duration: 0,
					key
				})
			}
		}
		xhr.send()
	})

	// 文件下载
	const onDowload = useMemoizedFn(async (option: DownloadOption | (() => Promise<void>)) => {
		if (typeof option === 'function') {
			option().then(() => setCount(prev => ({ download: prev.download - 1 })))
		} else {
			const { fileName = '', ossUrl } = option
			if (ossUrl) {
				getFileDowloadByUrl(ossUrl, fileName)
			}
		}
		setCount(prev => ({ download: prev.download + 1 }))
	})

	const init = useMemoizedFn(() => {
		const unsubscribe = managerRef.current.subscribe({ setRecords: _.throttle(setRecords, 1000) })
		eventBus.$on('file-assistant:download', onDowload)
		return () => {
			unsubscribe()
			eventBus.$off('file-assistant:download')
		}
	})

	useEffect(init, [])

	return (
		<Badge count={Object.values(count).reduce((a, b) => a + b, 0)} size={'small'}>
			{noticeContext}
			{messageContext}
			<Link to={'/file-assistant'} target="/file-assistant">
				<Button
					type="link"
					size="small"
					icon={<FolderOpenTwoTone />}
					style={{ display: 'flex', alignItems: 'center', columnGap: 0 }}
				>
					文件助手
				</Button>
			</Link>
		</Badge>
	)
}

export default React.memo(Index)

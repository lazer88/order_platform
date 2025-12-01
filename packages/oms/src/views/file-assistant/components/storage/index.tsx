import React, { useEffect, useRef } from '@shared/deps/react'
import { Button, Descriptions, Modal, Space } from '@shared/deps/antd'
import { formatFileSize } from '../upload/util'
import { useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import { FileUploadManager, FileDownloadManager } from '../../'
import _ from 'lodash'

const Index: React.FC = () => {
	const fileUploadManagerRef = useRef(FileUploadManager.getInstance())
	const fileDownloadManagerRef = useRef(FileDownloadManager.getInstance())
	const [modalApi, modalContext] = Modal.useModal()
	const [state, setState] = useSetState<Partial<{ quota: number; usage: number; remaining: number }>>({})

	const onStorageChange = useMemoizedFn(() => {
		navigator.storage?.estimate().then(data => {
			const { quota = 0, usage = 0 } = data
			const remaining = quota - usage
			setState({ quota, usage, remaining })
		})
	})

	const onClear = useMemoizedFn(() => {
		modalApi.confirm({
			title: '提示',
			content: '清理缓存将删除所有已下载或暂存的的文件、请确认清理',
			onOk: async () => {
				const root = await navigator.storage?.getDirectory()
				if (root) {
					for await (const [name, handle] of root.entries()) {
						await root.removeEntry(name, { recursive: true })
					}
					location.reload()
				}
			}
		})
	})

	const init = useMemoizedFn(() => {
		const onChange = _.throttle(onStorageChange, 1000)
		const uploadUnsubscribe = fileUploadManagerRef.current.subscribe({ onChange })
		const downloadUnsubscribe = fileDownloadManagerRef.current.subscribe({ onChange })
		onStorageChange()
		return () => {
			uploadUnsubscribe()
			downloadUnsubscribe()
		}
	})

	useEffect(init, [])

	return (
		<Space direction="vertical">
			<Descriptions bordered>
				<Descriptions.Item label="总容量">{formatFileSize(state.quota)}</Descriptions.Item>
				<Descriptions.Item label="已使用">{formatFileSize(state.usage)}</Descriptions.Item>
				<Descriptions.Item label="可用空间">{formatFileSize(state.remaining)}</Descriptions.Item>
			</Descriptions>
			<Space>
				<Button type="primary" onClick={onClear}>
					清理缓存数据
				</Button>
			</Space>
			{modalContext}
		</Space>
	)
}

export default Index

import React, { useMemo } from 'react'
import { useLocation } from 'react-router-dom'
import { useMemoizedFn } from 'ahooks'
import { Tabs } from 'antd'
import { eventBus } from '@/utils/common'
import { ACTION } from './config'
import { FileStateManager, FileStorageManager, getDangerStatus } from './util'
import FileUploadManager from './components/upload/progress/upload-manager'
import FileDownloadManager from './components/download/download-manager'
import Export from './components/export'
import Download from './components/download'
import FileCenter from './components/upload'
import Storage from './components/storage'
import style from './style.module.scss'

const Index: React.FC = () => {
	const { state: History } = useLocation()

	const items = useMemo(() => {
		const disabled = getDangerStatus()
		return [
			{ label: '我的导出', children: <Export />, key: '1' },
			{ label: '文件库', children: <FileCenter />, key: '2' },
			{ label: '下载任务', children: <Download />, key: '3' },
			{ label: '存储空间', children: <Storage />, disabled, key: '4' }
		]
	}, [])

	const onActive = useMemoizedFn((key: string) => {
		eventBus.$emit('update-sub-menu', { tabActiveKey: key })
	})

	return <Tabs activeKey={History?.tabActiveKey} className={style.tabs} items={items} onChange={onActive} />
}

export { ACTION, FileStateManager, FileStorageManager, FileUploadManager, FileDownloadManager }

export default React.memo(Index)

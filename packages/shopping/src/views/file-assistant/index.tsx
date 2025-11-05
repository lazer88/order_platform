import React from 'react'
import { useLocation } from 'react-router-dom'
import { useMemoizedFn } from 'ahooks'
import { Tabs } from 'antd'
import { eventBus } from '@/utils'
import Export from './components/export'
import FileCenter from './components/file-center'
import style from './style.module.scss'

const items = [
	{ label: '我的导出', children: <Export />, key: '1' },
	{ label: '文件库', children: <FileCenter />, key: '2' }
]

const Index: React.FC = () => {
	const { state: History } = useLocation()
	const onActive = useMemoizedFn((key: string) => {
		eventBus.$emit('update-sub-menu', { tabActiveKey: key })
	})

	return <Tabs activeKey={History?.tabActiveKey} className={style.tabs} items={items} onChange={onActive} />
}

export default React.memo(Index)

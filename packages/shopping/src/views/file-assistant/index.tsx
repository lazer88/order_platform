import React from '@shared/deps/react'
import { useLocalStorageState, useMemoizedFn } from '@shared/deps/ahooks'
import { Tabs } from '@shared/deps/antd'
import Header from '@/components/layouts/components/header'
import Export from './components/export'
import FileCenter from './components/file-center'
import style from './style.module.scss'

const items = [
	{ label: '我的导出', children: <Export />, key: '1' },
	{ label: '文件库', children: <FileCenter />, key: '2' }
]

const Index: React.FC = () => {
	const [current, setCurrent] = useLocalStorageState('shopping-file-assistant-activeKey', {
		defaultValue: items[0].key
	})
	const onActive = useMemoizedFn((key: string) => {
		setCurrent(key)
	})
	return (
		<div className={style.wrapper}>
			<div className={style.header}>
				<Header className={style.header_container} />
			</div>
			<div className={style.content}>
				<Tabs activeKey={current} className={style.tabs} items={items} onChange={onActive} />
			</div>
		</div>
	)
}

export default React.memo(Index)

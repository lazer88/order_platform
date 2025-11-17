import { useMemoizedFn } from 'ahooks'
import { Button, Popconfirm, Space, Table, Typography } from '@shared/deps/antd'
import { Columns } from './interface'
import { ACTION, ACTION_KEY, columnsMerge } from './config'
import { STATUS } from './download-manager/config'
import React, { useEffect, useMemo, useRef, useState } from 'react'
import FileDownloadManager from './download-manager'
import Template from '@/components/template'
import style from './style.module.scss'
import _ from 'lodash'

const Index: React.FC = () => {
	const fileDownloadManagerRef = useRef(FileDownloadManager.getInstance())
	const [records, setRecords] = useState<Partial<Columns>[]>([])

	const onAction = useMemoizedFn((action: ACTION, id: string) => {
		const key = ACTION_KEY[action]
		fileDownloadManagerRef.current[key]?.(id)
	})

	const actions = useMemoizedFn((record: Partial<Columns>) => {
		const { id = '', status = STATUS.WAIT } = record
		return (
			<Space>
				<Template open={[STATUS.WAIT, STATUS.DOWNLOAD].includes(status)}>
					<Typography.Link type="warning" onClick={() => onAction(ACTION.PAUSE, id)}>
						{ACTION.PAUSE}
					</Typography.Link>
				</Template>
				<Template open={status === STATUS.PAUSE}>
					<Typography.Link onClick={() => onAction(ACTION.RESUMED, id)}>{ACTION.RESUMED}</Typography.Link>
				</Template>
				<Popconfirm title="取消将丢失下载进度、请确认取消" onConfirm={() => onAction(ACTION.CANCEL, id)}>
					<Typography.Link type="danger">{ACTION.CANCEL}</Typography.Link>
				</Popconfirm>
			</Space>
		)
	})

	const columns = useMemo(() => {
		return columnsMerge({ actions })
	}, [])

	const init = useMemoizedFn(() => {
		const onChange = _.throttle(setRecords, 1000)
		const unsubscribe = fileDownloadManagerRef.current.subscribe({ onChange })
		return () => {
			unsubscribe()
		}
	})

	useEffect(init, [])

	return (
		<Table
			className={style.table}
			rowKey={'id'}
			columns={columns}
			dataSource={records}
			scroll={{ y: window.innerHeight }}
			title={() => {
				return (
					<Button
						onClick={() => {
							if (
								records.some(
									item =>
										item.url ===
										'https://yxythpt.oss-cn-shenzhen.aliyuncs.com/2025-11-17/520c0c17e50d402baf4ed3fa06c75e58.Hopper-5.15.3-demo.dmg'
								)
							) {
								fileDownloadManagerRef.current.create([
									{
										fileName: 'Hopper-5.8.8-demo.dmg',
										ossUrl: 'https://yxythpt.oss-cn-shenzhen.aliyuncs.com/2025-11-17/8c22897261cc453c891dc7b2445a22b5.Hopper-5.8.8-demo.dmg',
										size: 34133253
									}
								])
							} else {
								fileDownloadManagerRef.current.create([
									{
										fileName: 'Hopper-5.15.3-demo.dmg',
										ossUrl: 'https://yxythpt.oss-cn-shenzhen.aliyuncs.com/2025-11-17/520c0c17e50d402baf4ed3fa06c75e58.Hopper-5.15.3-demo.dmg',
										size: 33592850
									}
								])
							}
						}}
					>
						test
					</Button>
				)
			}}
		/>
	)
}

export default Index

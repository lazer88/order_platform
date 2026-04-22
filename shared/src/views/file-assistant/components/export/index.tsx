import { message, Popconfirm, Space, Table, Typography } from '@shared/deps/antd'
import React, { useEffect, useMemo, useRef } from '@shared/deps/react'
import { columnsMerge, STATUS } from './config'
import { useBoolean, useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import { getFileDeleteById, getFileExportList, getFileOssUrls } from '@/api/file-assistant'
import { Columns, State } from './interface'
import { pagination } from '@/const'
import Template from '@/components/template'
import List from './list'
import FileDownloadManager from '../download/download-manager'
import style from './style.module.scss'

const Index: React.FC = () => {
	const fileDownloadManagerRef = useRef(FileDownloadManager.getInstance())
	const [messageApi, messageContext] = message.useMessage()
	const [state, setState] = useSetState<Partial<State>>({ pagination })

	const onDelete = useMemoizedFn(async (id: number) => {
		return getFileDeleteById(id).then(() => onQuery(state.pagination!))
	})

	const actions = useMemoizedFn((record: Partial<Columns>) => {
		const { PROCESSING, FINISH } = STATUS
		const { id = 0, name = '', status = PROCESSING } = record
		const [loading, { setTrue, setFalse }] = useBoolean(false)
		const onDowload = useMemoizedFn(() => {
			setTrue()
			getFileOssUrls(id)
				.then(({ data = '[]' }) => {
					const list = JSON.parse(data) as string[]
					const files = list.map((ossUrl, index) => ({
						fileName: `${name}${index ? `_${index}` : ''}`,
						ossUrl
					}))
					fileDownloadManagerRef.current.create(files)
					messageApi.success({ content: '文件已加入下载队列，请稍后' })
				})
				.finally(setFalse)
		})
		return (
			<Space>
				<Template open={status === FINISH}>
					<Typography.Link disabled={loading} onClick={onDowload}>
						下载
					</Typography.Link>
				</Template>
				<Template open={status !== PROCESSING}>
					<Popconfirm
						title={
							<Typography.Text>
								请确认删除该文件，<Typography.Text type="danger">删除后不可恢复</Typography.Text>
							</Typography.Text>
						}
						placement="topLeft"
						onConfirm={() => onDelete(id)}
					>
						<Typography.Text type="danger" style={{ cursor: 'pointer' }}>
							删除
						</Typography.Text>
					</Popconfirm>
				</Template>
			</Space>
		)
	})

	const columns = useMemo(() => {
		return columnsMerge({ actions })
	}, [])

	const onQuery = useMemoizedFn((data: object, state: Partial<State> = {}) => {
		const params = {
			isExporting: false,
			...data
		}
		setState({ ...state, loading: true })
		getFileExportList(params)
			.then(({ data }) => {
				const { records = [], total = 0 } = data
				setState({ loading: false, records, total })
			})
			.catch(() => {
				setState({ loading: false })
			})
	})

	const onPaginationChange = useMemoizedFn((page: number, size: number) => {
		const pagination = { page: state.pagination?.size === size ? page : 1, size }
		onQuery(pagination, { pagination })
	})

	const init = useMemoizedFn(() => {
		onQuery(pagination)
	})

	useEffect(init, [])

	return (
		<div className={style.wrapper}>
			{messageContext}
			<Table
				rowKey={'id'}
				className={style.table}
				loading={state.loading}
				columns={columns}
				dataSource={state.records}
				pagination={{
					current: state.pagination?.page,
					pageSize: state.pagination?.size,
					total: state.total,
					showQuickJumper: true,
					showSizeChanger: true,
					showTotal: total => `共 ${total} 条`,
					onChange: onPaginationChange
				}}
				scroll={{ y: window.innerHeight }}
			/>
			<List />
		</div>
	)
}

export default React.memo(Index)

import { Badge, FloatButton, message, Modal, Popconfirm, Table, Typography } from '@shared/deps/antd'
import React, { useEffect, useMemo } from '@shared/deps/react'
import { CloudDownloadOutlined } from '@ant-design/icons'
import { useBoolean, useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import { State } from './interface'
import { pagination } from '@/const'
import { getFileDeleteById, getFileExportList } from '@/api/file-assistant'
import { columnsMerge, STATUS } from '../config'
import style from './style.module.scss'
import { Columns } from '../interface'
import Template from '@/components/template'
import { ExportIcon } from './config'

const Index: React.FC = () => {
	const [messageApi, messageContext] = message.useMessage()
	const [state, setState] = useSetState<Partial<State>>({ pagination })

	const actions = useMemoizedFn((record: Partial<Columns>) => {
		const { PROCESSING, FAIL } = STATUS
		const { id = 0, name = '', status = PROCESSING } = record
		const [loading, { setTrue, setFalse }] = useBoolean(false)
		const onDelete = useMemoizedFn(() => {
			setTrue()
			getFileDeleteById(id)
				.then(({ data }) => {
					if (data) {
						messageApi.success(`删除成功`)
						onQuery(state.pagination!)
					} else {
						messageApi.error(`删除失败`)
					}
				})
				.finally(setFalse)
		})
		return (
			<Template open={status === FAIL}>
				<Typography.Text disabled={loading} type="danger" style={{ cursor: 'pointer' }} onClick={onDelete}>
					删除
				</Typography.Text>
			</Template>
		)
	})

	const columns = useMemo(() => {
		const error = state.records?.some(item => item.status === STATUS.FAIL)
		return columnsMerge({ actions }).filter(item => (error ? item.title !== '状态' : true))
	}, [state.records])

	const onQuery = useMemoizedFn((data: object, state: Partial<State> = {}) => {
		const params = {
			isExporting: true,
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
		<>
			{messageContext}
			<Badge className={style.download_badge} count={state.total}>
				<button className={style.download} onClick={() => setState({ open: true })}>
					<ExportIcon />
				</button>
			</Badge>
			<Modal
				title={
					<Typography.Text>
						正在导出<Typography.Link>({state.total})</Typography.Link>
					</Typography.Text>
				}
				open={state.open}
				width={800}
				onCancel={() => setState({ open: false })}
				footer={null}
			>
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
						showTotal: total => `共 ${total} 条`,
						onChange: onPaginationChange
					}}
					scroll={{ y: window.innerHeight }}
				/>
			</Modal>
		</>
	)
}

export default React.memo(Index)

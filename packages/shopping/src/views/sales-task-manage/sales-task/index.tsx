import React, { useMemo } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { columnsMerge, properties } from './config'
import { Columns } from './interface'
import { useMemoizedFn } from 'ahooks'
import { SALES_TASK_DETAIL_STATUS } from '@oms/views/sales-task/manage/view/components/task/config'
import TableRender, { TableRest } from '@/components/table-render'
import actions from './components/actions'

const Index: React.FC = () => {
	const navigate = useNavigate()
	const { pathname } = useLocation()

	const columns = useMemo(() => columnsMerge({ actions }), [])

	const onRequest = useMemoizedFn(() => {
		return new Promise<TableRest<Partial<Columns>>>(resolve => {
			// TODO
			const records = [
				{ id: 1, actionNames: ['查看', '任务商品', '接受'] },
				{ id: 2, actionNames: ['查看', '任务商品'], status: SALES_TASK_DETAIL_STATUS.EXECUTED }
			]
			resolve({ records, total: 1 })
		})
	})

	return (
		<TableRender
			query={{ properties }}
			actions={[
				{
					type: 'primary',
					text: '新增任务',
					src: `${pathname.replaceAll('/admin', '')}/create`,
					onClick: () => navigate(`${pathname}/create`)
				}
			]}
			columns={columns}
			scroll={{ x: 1920 }}
			onRequest={onRequest}
		/>
	)
}

export default React.memo(Index)

import React, { useCallback, useMemo } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { columnsMerge, properties, STATUS } from './config'
import { Columns } from './interface'
import { Popconfirm, Typography } from 'antd'
import { useMemoizedFn } from 'ahooks'
import TableRender, { TableRest } from '@/components/table-render'
import Template from '@/components/template'

const Index: React.FC = () => {
	const navigate = useNavigate()
	const { pathname } = useLocation()
	const BASE_PATH = useMemo(() => pathname.replaceAll('/admin', ''), [pathname])
	const actions = useCallback((record: Partial<Columns>) => {
		const { id, status = STATUS.NOT_START } = record
		return (
			<div style={{ display: 'flex', columnGap: 8 }}>
				<Template
					open={status === STATUS.NOT_START}
					fillers={
						<Template path={`${BASE_PATH}/view`}>
							<Typography.Link onClick={() => navigate(`${pathname}/view`, { state: { id } })}>
								查看
							</Typography.Link>
						</Template>
					}
				>
					<Template path={`${BASE_PATH}/update`}>
						<Typography.Link onClick={() => navigate(`${pathname}/update`, { state: { id } })}>
							编辑
						</Typography.Link>
					</Template>
					<Template path={`${BASE_PATH}/delete`}>
						<Popconfirm title={'删除任务不会保留已填内容，是否继续？'}>
							<Typography.Link type="danger">删除</Typography.Link>
						</Popconfirm>
					</Template>
				</Template>
			</div>
		)
	}, [])

	const columns = useMemo(() => columnsMerge({ actions }), [actions])

	const onRequest = useMemoizedFn(() => {
		return new Promise<TableRest<Partial<Columns>>>(resolve => {
			// TODO
			const records = [
				{ id: 1, actionNames: ['编辑', '删除'] },
				{ id: 2, actionNames: ['查看'], status: STATUS.START }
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
					src: `${BASE_PATH}/create`,
					onClick: () => navigate(`${pathname}/create`)
				}
			]}
			columns={columns}
			scroll={{ x: 2400 }}
			onRequest={onRequest}
		/>
	)
}

export default React.memo(Index)

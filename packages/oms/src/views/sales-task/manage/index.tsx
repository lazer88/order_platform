import useNavigate from '@/hooks/use-navigate'
import useLocation from '@/hooks/use-location'
import React, { useCallback, useMemo, useRef } from 'react'
import { ADMIN_BASE_PATH, toAdminPath, stripAdminPath } from '@/const'

import { ACTION, columnsMerge, properties } from './config'
import { Columns } from './interface'
import { message, Modal, Space, Typography } from 'antd'
import { useMemoizedFn } from 'ahooks'
import { getSalesTaskDeleteById, getSalesTaskPage } from '@/api/sales-task/manage'
import { getBtnJurisdiction } from '@/utils/common'
import { BaseType } from '@shared/deps/antd'
import TableRender, { TableReference } from '@/components/table'

const Index: React.FC = () => {
	const tableRef = useRef<TableReference>(null)
	const navigate = useNavigate()
	const { pathname } = useLocation()
	const [modalApi, modalContext] = Modal.useModal()
	const [messageApi, messageContext] = message.useMessage()
	const BASE_PATH = useMemo(() => pathname, [pathname])

	const actions = useCallback((record: Partial<Columns>) => {
		const { id = 0, statusActionList } = record
		const config: Record<ACTION, Partial<{ code: string; type: BaseType; onClick: (path: string) => void }>> = {
			[ACTION.VIEW]: {
				code: 'view',
				onClick: (code: string) => navigate(`${pathname}/${code}`, { state: record })
			},
			[ACTION.UPDATE]: {
				code: 'update',
				onClick: (code: string) => navigate(`${pathname}/${code}`, { state: { id } })
			},
			[ACTION.DELETE]: {
				code: 'delete',
				type: 'danger',
				onClick: () => {
					modalApi.confirm({
						title: '删除任务',
						content: '删除任务不会保留已填内容，是否继续？',
						onOk: () =>
							getSalesTaskDeleteById(id).then(() => {
								tableRef.current?.init()
								messageApi.success('删除成功')
							})
					})
				}
			}
		}
		return (
			<Space>
				{statusActionList?.map((action, index) => {
					const { code = '', type, onClick } = config[action] ?? {}
					const path = `${BASE_PATH}/${code}`
					if (getBtnJurisdiction(path)) {
						return (
							<Typography.Link type={type} key={index} onClick={() => onClick?.(code)}>
								{action}
							</Typography.Link>
						)
					}
				})}
			</Space>
		)
	}, [])

	const columns = useMemo(() => columnsMerge({ actions }), [actions])

	const onRequest = useMemoizedFn(formData => {
		return new Promise<{ records: Partial<Columns>[]; total: number }>((resolve, reject) => {
			getSalesTaskPage(formData)
				.then(({ data }) => {
					const { records, total } = data ?? {}
					resolve({ records, total })
				})
				.catch(reject)
		})
	})

	return (
		<>
			<TableRender
				ref={tableRef}
				properties={properties}
				actions={{
					items: [
						{
							type: 'primary',
							path: `${BASE_PATH}/create`,
							children: '新增任务',
							onClick: () => navigate(`${pathname}/create`)
						}
					]
				}}
				table={{ rowKey: 'id', columns, scroll: { x: 'max-content' } }}
				onRequest={onRequest}
			/>
			{modalContext}
			{messageContext}
		</>
	)
}

export default React.memo(Index)

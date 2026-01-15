import React, { useMemo, useRef } from 'react'
import { getConsultPermission, getPageColumns, getProperties } from './config'
import { Columns } from './interface'
import TableRender, { TableRefProps } from '@/components/table-render'
import dayjs from '@shared/deps/dayjs'
import { getConsultOrderDeliveryPage } from '@/api/consult/order'
import { useLocation, useNavigate } from 'react-router-dom'

type Props = {
	system: 'ordering' | 'oms'
}
export default function index(props: Props) {
	let { system } = props
	const form = useRef<TableRefProps>(null)
	const navigate = useNavigate()

	const handleMap = useMemo(() => {
		return {
			查看: {
				key: 'see',
				permissionId: getConsultPermission(system).CHECK,
				fn: (e: Columns) => {}
			},
			审批: {
				key: 'approval',
				permissionId: getConsultPermission(system).APPROVAL,
				fn: (e: Columns) => {
					if (system === 'oms') {
						navigate(`/admin/consult/consult-sku-apply/approval`)
					} else {
						navigate(`/consult/consult-sku-apply/approval`)
					}
				}
			},
			审批进度: {
				key: 'progress',
				permissionId: getConsultPermission(system).RECEIVE,
				fn: (e: Columns) => {}
			}
		}
	}, [])
	const onRequest = (
		values: Partial<{
			createdTime?: number[]
			applicationTime?: number[]
			updatedTime?: number[]
			categoryIds?: number[][]
		}>
	) => {
		return new Promise<{ records: Partial<Columns>[]; total: number }>((resolve, reject) => {
			console.log(values)

			const { createdTime, ...rest } = values
			const [createdTimeStart, createdTimeEnd] = createdTime ?? []
			const params = {
				...rest,
				createdTimeStart: createdTimeStart ? +new Date(createdTimeStart) : null,
				createdTimeEnd: createdTimeEnd ? +new Date(createdTimeEnd) : null
			}
			getConsultOrderDeliveryPage(params)
				.then(({ data }) => {
					resolve(data)
				})
				.catch(reject)
		})
	}
	return (
		<>
			<TableRender
				// rowKey={record => record?.orderDeliveryInfoId}
				// actions={actions}
				// rowSelection={rowSelection}
				ref={form}
				query={{ properties: getProperties() }}
				columns={getPageColumns({ handleMap })}
				scroll={{ x: 1920 }}
				onRequest={onRequest}
			/>
		</>
	)
}

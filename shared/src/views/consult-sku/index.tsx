import React, { useMemo, useRef } from 'react'
import { getConsultPermission, getPageColumns, getProperties } from './config'
import { Columns } from './interface'
import TableRender, { TableRefProps } from '@/components/table-render'
import dayjs from '@shared/deps/dayjs'
import { skuCodeApplicationList } from '@/api/consult/sku-consult'
import { useLocation, useNavigate } from 'react-router-dom'
import Progress from '@/views/approval/components/progress'
import { useSetState } from '@shared/deps/ahooks'

type Props = {
	system: 'ordering' | 'oms'
}
export default function index(props: Props) {
	let { system } = props
	const form = useRef<TableRefProps>(null)
	const navigate = useNavigate()
	const [progress, setProgress] = useSetState<
		Partial<{
			open: boolean
			showProgressName: boolean
			processInstanceId: string
		}>
	>({})
	const handleMap = useMemo(() => {
		return {
			查看: {
				key: 'see',
				permissionId: getConsultPermission(system).CHECK,
				fn: (e: Columns) => {
					console.log(e, system)

					if (system === 'oms') {
						navigate(`/admin/consult/consult-sku-apply/see`, {
							state: {
								id: e.id,
								consultProjectId: e.consultProjectId,
								system,
								showType: 'see',
								status: e.status,
								processInstanceId: e?.processInstanceId
							}
						})
					} else {
						navigate(`/consult/consult-sku-apply/see`, {
							state: {
								id: e.id,
								consultProjectId: e.consultProjectId,
								system,
								status: e.status,
								showType: 'see',
								processInstanceId: e?.processInstanceId
							}
						})
					}
				}
			},
			审批: {
				key: 'approval',
				permissionId: getConsultPermission(system).APPROVAL,
				fn: (e: Columns) => {
					if (system === 'oms') {
						navigate(`/admin/consult/consult-sku-apply/approval`, {
							state: {
								id: e.id,
								system,
								showType: 'approval',
								consultProjectId: e.consultProjectId,
								processInstanceId: e?.processInstanceId
							}
						})
					} else {
						navigate(`/consult/consult-sku-apply/approval`, {
							state: {
								id: e.id,
								system: system,
								showType: 'approval',
								consultProjectId: e.consultProjectId,
								processInstanceId: e?.processInstanceId
							}
						})
					}
				}
			},
			审批进度: {
				key: 'progress',
				permissionId: getConsultPermission(system).PROGRESS,
				fn: (e: Columns) => {
					setProgress({
						open: true,
						processInstanceId: e.processInstanceId,
						showProgressName: true
					})
				}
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
				createTimeStart: createdTimeStart ? +new Date(createdTimeStart) : null,
				createTimeEnd: createdTimeEnd ? +new Date(createdTimeEnd) : null
			}
			skuCodeApplicationList(params, system)
				.then(({ data }: any) => {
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
			<Progress
				open={progress?.open}
				showProgressName={progress?.showProgressName}
				processInstanceId={progress?.processInstanceId}
				onClose={() => setProgress({ open: false })}
			/>
		</>
	)
}

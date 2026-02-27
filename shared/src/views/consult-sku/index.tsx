import React, { useEffect, useMemo, useRef, useState } from 'react'
import { getConsultPermission, getPageColumns, getProperties } from './config'
import { Columns, MyDrawerProps } from './interface'
import TableRender, { TableRefProps } from '@/components/table-render'
import dayjs from '@shared/deps/dayjs'
import { skuCodeApplicationList } from '@/api/consult/sku-consult'
import { useLocation, useNavigate } from 'react-router-dom'
import Progress from '@/views/approval/components/progress'
import { useSetState } from '@shared/deps/ahooks'
import DetailDunAn from '@shared/src/views/consult/consult-order/futures/detail-dunan'
import { DictHandler } from '@/utils/common'
import { STRUCTURE } from '@/utils/dict.handler'
import Approval from './approval'
type Props = {
	system: 'ordering' | 'oms'
}
const keys = `consult_commercial_tool_type,consult_commercial_tool_status,oppty_project_status,oppty_participation_mode,consult_commodity_instock_status,consult_sku_code_application_status,consult_commodity_unit`
const dict = await DictHandler(keys, {
	structure: STRUCTURE.OBJECT_MAP
})
export default function index(props: Props) {
	let { system } = props
	const form = useRef<TableRefProps>(null)
	// 咨询单查看的弹窗配置
	const [drawerConfig, setDrawerConfig] = useSetState<MyDrawerProps>({
		type: 1, // 1是查看，接单 2是审批 34是盾安的查看和审批
		state: { id: 0, showType: 'see', consultType: 0 },
		title: '查看咨询单',
		open: false,
		loading: false,
		width: 1400
	})
	//成品码 审批 和查看的弹窗配置
	const [skuDrawerConfig, setSkuDrawerConfig] = useSetState<MyDrawerProps>({
		type: 1, // 1是查看 2是审批
		state: { id: 0, showType: 'see', consultType: 0 },
		title: '查看咨询单',
		open: false,
		loading: false,
		width: 1233
	})
	const [projectOpen, setProjectOpen] = useSetState<{
		open: boolean
		detailId: Columns | null
		id?: number
		processInstanceId?: string
		processInstanceIdList?: string[]
		type: 'check' | 'see'
	}>({
		open: false,
		detailId: null,
		type: 'check'
	})
	const [checkState, setCheckState] = useSetState<{
		open: boolean
		data: any
	}>({
		open: false,
		data: undefined
	})
	const navigate = useNavigate()
	const [progress, setProgress] = useSetState<
		Partial<{
			open: boolean
			showProgressName: boolean
			processInstanceId: string
		}>
	>({})
	const [ToolComponent, setToolComponent] = useState<any>(null)
	const [CheckDrawer, setCheckDrawer] = useState<any>(null)
	useEffect(() => {
		// 根据条件动态导入
		if (system == 'oms') {
			import('@/views/consult/consult-commercial-tools/see').then(module => {
				setToolComponent(() => module.default)
			})
		} else if (system == 'ordering') {
			import('@/views/consult/consult-commercial-tools/see').then(module => {
				setToolComponent(() => module.default)
			})
			import('@/views/consult/consult-order/delivery/order-delivery/components/check-drawer').then(module => {
				setCheckDrawer(() => module.default)
			})
		}
	}, [system])
	const handleMap = useMemo(() => {
		return {
			查看: {
				key: 'see',
				permissionId: getConsultPermission(system).CHECK,
				fn: (e: Columns) => {
					console.log(e, system)
					setSkuDrawerConfig({
						type: 1,
						state: { id: e.id, showType: 'see', system, processInstanceId: e?.processInstanceId },
						title: '查看咨询单',
						open: true
					})
					return
					if (system === 'oms') {
						navigate(`/admin/consult/consult-sku-apply/view`, {
							state: {
								id: e.id,
								system,
								showType: 'see',
								processInstanceId: e?.processInstanceId
							}
						})
					} else {
						navigate(`/consult/consult-sku-apply/view`, {
							state: {
								id: e.id,
								system,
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
					setSkuDrawerConfig({
						type: 2,
						state: {
							id: e.id,
							showType: 'approval',
							system,
							processInstanceId: e?.processInstanceId,
							consultProjectId: e.consultProjectId
						},
						title: '查看咨询单',
						open: true
					})
					return
					if (system === 'oms') {
						return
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
			skuCodeApplicationList(params)
				.then(({ data }: any) => {
					resolve(data)
				})
				.catch(reject)
		})
	}
	const openConsult = (record: Columns) => {
		console.log(record, system)
		if (system == 'oms') {
			if (record?.consultType === 7) {
				setDrawerConfig({
					open: true,
					type: 3,
					state: {
						id: record.consultId,
						showType: 'see',
						consultType: record?.consultType
					},
					statusActionList: [],
					footer: void 0
				})
				return
			}
			setProjectOpen({
				open: true,
				type: 'check',
				detailId: {
					consultId: record.consultId,
					consultType: record?.consultType,
					processInstanceId: record?.consultProcessInstanceId,
					status: 90,
					consultProjectId: record?.consultProjectId,
					id: record.consultId,
					enterSkuStageTime: 222,
					statusActionList: []
				}
			})
		} else {
			if (record?.consultType === 7) {
				setCheckState({
					open: true,
					data: {
						innerProcessInstanceId: record?.consultInnerProcessInstanceId,
						processInstanceId: record?.consultProcessInstanceId,
						processInstanceIdList: record?.consultProcessInstanceIdList,
						id: record?.consultId,
						consultType: 7
					}
				})
				return
			}
			setProjectOpen({
				open: true,
				type: 'see',
				id: record.consultId,
				processInstanceId: record?.processInstanceId,
				processInstanceIdList: record?.processInstanceIdList
			})
		}
	}
	return (
		<>
			<TableRender
				// rowKey={record => record?.orderDeliveryInfoId}
				// actions={actions}
				// rowSelection={rowSelection}
				ref={form}
				query={{ properties: getProperties() }}
				columns={getPageColumns({ handleMap, openConsult })}
				scroll={{ x: 1920 }}
				onRequest={onRequest}
			/>
			<Progress
				open={progress?.open}
				showProgressName={progress?.showProgressName}
				processInstanceId={progress?.processInstanceId}
				onClose={() => setProgress({ open: false })}
			/>
			{skuDrawerConfig.open ? (
				<Approval
					drawerConfig={skuDrawerConfig}
					setDrawerConfig={setSkuDrawerConfig}
					state={{ ...skuDrawerConfig?.state }}
					getPageList={form.current?.tableInit}
				></Approval>
			) : (
				<></>
			)}
			{drawerConfig.type == 3 && drawerConfig.open ? (
				<DetailDunAn
					drawerConfig={drawerConfig}
					setDrawerConfig={setDrawerConfig}
					state={{ ...drawerConfig?.state }}
					getPageList={form?.current?.tableInit}
					showTablePrice={false}
				></DetailDunAn>
			) : (
				<></>
			)}
			{projectOpen?.open && system == 'oms' ? (
				<ToolComponent
					projectOpen={projectOpen}
					setProjectOpen={setProjectOpen}
					onReset={() => {}}
					dict={dict}
				></ToolComponent>
			) : (
				<></>
			)}
			{projectOpen?.open && system == 'ordering' ? (
				<ToolComponent projectOpen={projectOpen} setProjectOpen={setProjectOpen}></ToolComponent>
			) : (
				<></>
			)}
			{checkState.open && system == 'ordering' ? (
				<CheckDrawer
					onClose={() =>
						setCheckState({
							open: false,
							data: undefined
						})
					}
					subType={void 0}
					data={checkState.data}
					open={checkState.open}
				/>
			) : (
				<></>
			)}
		</>
	)
}

import React, { useEffect, useMemo, useRef, useState } from '@shared/deps/react'
import { Button, Checkbox, Divider, Dropdown, MenuProps, Space, Table, message } from '@shared/deps/antd'
import { getPageColumns, getProperties, pagination } from '../consult-order/futures/config'
import type { HistoryState, FormData, Pagination, Columns } from '../consult-order/futures/interface'
import { useMemoizedFn, useMount, useSetState } from '@shared/deps/ahooks'
import { useLocation, useNavigate } from 'react-router-dom'
import { downloadFileFromStream, getBtnJurisdiction } from '@/utils'
import FormRender, { FormInstance, WidgetProps } from '@/components/form-render'
import ReactBus from '@/utils/react-bus'
import style from '../consult-order/futures/style.module.scss'
import { getCategoryTree } from '@/api/commodity'
import {
	exportSecondConsultFile,
	getConsultOrderDeliveryPage,
	receiveConsultOrder,
	secondOrderConsultManualEntryCommodityList,
	secondOrderPageList
} from '@/api/consult/order'
import Drawer, { DrawerProps } from '@/components/drawer'
import { useSelector } from 'react-redux'
import { CounterState } from '@/store'
import AuthWrapper from '@/components/auth-wrapper'
// import DetailDunAn from '@/views/consult/consult-order/futures/detail-dunan'
import ResultModal, { ModalState } from '@/views/auth-management/common-components/result-modal'
// import Approval from '../consult-order/futures/approval'
import InputGoodsDrawers from '../components/input-goods-drawer'
import useCategoryOptions from '../consult-order/futures/hooks'
import TableConfig from '@/components/table-config'
import { useBoolean } from '@/hooks'
import TableRender, { TableRefProps } from '@/components/table-render'
import AsyncButton from '@shared/src/components/async-button'
import DetailDunAn from '@shared/src/views/consult/consult-order/futures/detail-dunan'
import Approval from '@shared/src/views/consult/consult-order/futures/approval'
import { getConsultPermission } from '@shared/src/views/consult/consult-order/futures/config'
import dayjs from 'dayjs'
import { listByProcessKey } from '@/api/report-center/price-apply-reports'
export interface MyDrawerProps extends DrawerProps {
	type: number
	state: TShowType //showType =see 是查看，receive是接单， approval 是审批
	loading?: boolean
	statusActionList?: string[]
}
export type TShowType = {
	id: number
	processInstanceId?: string
	showType: string
	consultType?: number
	status?: number
}

const Index: React.FC = () => {
	const navigate: any = useNavigate()
	const { user } = useSelector((store: { counter: CounterState }) => store.counter)
	const form = useRef<TableRefProps>(null)

	const { state: HistoryState } = useLocation() as { state: HistoryState | null }
	const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([])
	const [selectedRows, setSelectedRows] = useState<Columns[]>([])
	// 审批 和查看的弹窗配置
	const [drawerConfig, setDrawerConfig] = useSetState<MyDrawerProps>({
		type: 1, // 1是查看，接单 2是审批 34是盾安的查看和审批
		state: { id: 0, showType: 'see', consultType: 0 },
		title: '查看咨询单',
		open: false,
		loading: false,
		width: 1400
	})
	const [modal_obj, setModal_obj] = useSetState<ModalState>({
		title: '接单失败',
		open: false,
		loading: false,
		tips: true,
		contTxt: undefined,
		children: <></>
	})
	// 手工录入商品弹窗
	const [inputDrawerOpen, setInputDrawerOpen] = useSetState<{ open: boolean; list: any[] }>({
		open: false,
		list: []
	})

	const [cateOptions] = useCategoryOptions()
	const [exportLoading, setExportLoading] = useBoolean(false)
	const exportItems: MenuProps['items'] = [
		{
			key: 1,
			label: <div onClick={e => exportFile(selectedRowKeys)}>已选择</div>
		},
		{
			key: 2,
			label: <div onClick={e => exportFile()}>全部</div>
		}
	]
	const [columns, setColumns] = useState<any>()
	const [approvalOptions, setApprovalOptions] = useState([])
	useEffect(() => {
		if (HistoryState?.sysCRM) {
			setDrawerConfig({
				open: true,
				type: 3,
				state: {
					id: HistoryState?.id ?? 0,
					showType: 'see',
					consultType: 7
				},
				footer: void 0
			})
			ReactBus.$emit('setLocationsState', { ...HistoryState, sysCRM: false })
		}
		const list = getPageColumns({ handleMap, user, isErlei: true })
		listByProcessKey('consult_order_erlei_submit').then(res => {
			setApprovalOptions(
				res.data?.map((v: { progressName: string }) => ({
					...v,
					label: v.progressName,
					value: v.progressName
				}))
			)
			const TableColumns = res.data
				?.filter((v: { progressName: string }) =>
					['厂家技术工程师审核', '末端暖通工程师确认'].includes(v.progressName)
				)
				?.map((i: { progressName: string; id: number }) => {
					return {
						dataIndex: 'erlei_approval_' + i.id,
						title: i.progressName + '审批人',
						width: i.progressName?.length * 15 + 92,
						render: (text: number) => (text ? text : '--')
					}
				})
			setColumns(list.concat(TableColumns))
		})
	}, [])
	/** 文件导出 */
	const exportFile = useMemoizedFn(async (ids?: React.Key[]) => {
		if (ids?.length === 0) {
			message.error('请选择需要导出的咨询单！')
			return
		}
		setExportLoading.on()
		let values = form?.current?.getValues?.()
		console.log(values)
		let res = await exportSecondConsultFile({
			exportType: ids ? 1 : 2,
			ids,
			pageQuery: {
				...(ids
					? {}
					: {
							...values,
							consultType: 7,
							createdTimeStart: values?.createdTime?.[0]
								? dayjs(values?.createdTime?.[0]).valueOf()
								: null,
							createdTimeEnd: values?.createdTime?.[1] ? dayjs(values?.createdTime?.[1]).valueOf() : null,
							applicationTimeFrom: values?.applicationTime?.[0]
								? dayjs(values?.applicationTime?.[0]).valueOf()
								: null,
							applicationTimeTo: values?.applicationTime?.[1]
								? dayjs(values?.applicationTime?.[1]).valueOf()
								: null,
							updatedTimeFrom: values?.updatedTime?.[0]
								? dayjs(values?.updatedTime?.[0]).valueOf()
								: null,
							updatedTimeTo: values?.updatedTime?.[1] ? dayjs(values?.updatedTime?.[1]).valueOf() : null,
							categoryIds: values?.categoryIds?.map((v: string | any[]) => v?.[v?.length - 1])
					  })
			}
		})
		console.log(res)
		setExportLoading.off()

		downloadFileFromStream(
			res.data,
			`二类咨询单-导出-${ids ? '已选择' : '全部'}-${dayjs().format('YYYY-MM-DD-HHmm')}.xlsx`
		)
	})
	const onSelectChange = useMemoizedFn((newSelectedRowKeys: React.Key[], newSelectedRows: Columns[]) => {
		setSelectedRowKeys(newSelectedRowKeys)
		setSelectedRows(newSelectedRows)
	})
	const rowSelection = {
		selectedRowKeys,
		onChange: onSelectChange
	}
	const handleMap = useMemo(() => {
		console.log('产品系列', cateOptions)
		return {
			查看: {
				key: 'check',
				permissionId: getConsultPermission('erlei').CHECK,
				fn: (e: Columns) => see(e)
			},
			审批: {
				key: 'approval',
				permissionId: getConsultPermission('erlei').APPROVAL,
				fn: (e: Columns) => approval(e)
			},
			接单: {
				key: 'receive',
				permissionId: getConsultPermission('erlei').RECEIVE,
				fn: (e: Columns) => takeOrder(e)
			},
			调整价格: {
				key: 'adjust',
				permissionId: getConsultPermission('erlei').ADJUST,
				fn: (e: Columns) => adjust(e)
			},
			录入商品: {
				key: 'input',
				permissionId: getConsultPermission('erlei').INPUT,
				fn: (e: Columns) => inputProduct(e)
			}
		}
	}, [cateOptions])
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

			const { createdTime, applicationTime, updatedTime, categoryIds, ...rest } = values
			let list: number[] = []
			categoryIds?.map(v => {
				list.push(v[v?.length - 1])
			})
			const [createdTimeStart, createdTimeEnd] = createdTime ?? []
			const [applicationTimeFrom, applicationTimeTo] = applicationTime ?? []
			const [updatedTimeFrom, updatedTimeTo] = updatedTime ?? []
			const params = {
				...rest,
				categoryIds: list,
				consultType: '7',
				applicationTimeFrom: applicationTimeFrom ? dayjs(applicationTimeFrom) : '',
				applicationTimeTo: applicationTimeTo ? dayjs(applicationTimeTo) : '',
				updatedTimeFrom: updatedTimeFrom ? dayjs(updatedTimeFrom) : '',
				updatedTimeTo: updatedTimeTo ? dayjs(updatedTimeTo) : '',
				createdTimeStart: createdTimeStart ? +new Date(createdTimeStart) : null,
				createdTimeEnd: createdTimeEnd ? +new Date(createdTimeEnd) : null
			}
			secondOrderPageList(params)
				.then(({ data }) => {
					const getData = data?.records?.map(
						(item: { progressAssigneeList?: Array<{ progressId: number; assigneeName: string }> }) => {
							const progressIdList =
								item.progressAssigneeList?.reduce((acc, curr) => {
									acc[`erlei_approval_${curr.progressId}`] = curr.assigneeName
									return acc
								}, {} as Record<string, string>) ?? {}

							return {
								...item,
								...progressIdList
							}
						}
					)
					resolve({
						...data,
						records: getData
					})
				})
				.catch(reject)
		})
	}
	const actions = useMemo(() => {
		return [
			{
				type: 'html',
				children: (
					<Space>
						{selectedRows?.findIndex(v => v.status === 124 && v.statusActionList?.includes('接单')) > -1 &&
							getBtnJurisdiction(handleMap['接单']?.permissionId) && (
								<AsyncButton
									type="primary"
									onClick={async () => {
										await batchTakeOrder()
									}}
								>
									接单
								</AsyncButton>
							)}
						{selectedRows?.findIndex(v => v.status === 90 && v.statusActionList?.includes('录入商品')) >
							-1 &&
							getBtnJurisdiction(handleMap['录入商品']?.permissionId) && (
								<AsyncButton
									type="primary"
									onClick={async () => {
										await batchInputProduct()
									}}
								>
									录入商品
								</AsyncButton>
							)}
						{getBtnJurisdiction('/consult/erlei-order/export') && (
							<Dropdown
								menu={{ items: exportLoading ? [] : exportItems }}
								placement="bottom"
								arrow={{ pointAtCenter: true }}
							>
								<Button loading={exportLoading} type="primary">
									导出
								</Button>
							</Dropdown>
						)}
					</Space>
				)
			}
		]
	}, [selectedRowKeys, exportLoading])
	// 查看
	const see = useMemoizedFn((e: Columns) => {
		// e.processInstanceId='468c30a1-aede-11ef-9deb-cae7bcf2aa01'
		console.log(e)

		setDrawerConfig({
			open: true,
			type: e?.processInstanceId ? 2 : 3,
			state: {
				id: e.id,
				processInstanceId: e?.processInstanceId,
				showType: 'see',
				consultType: e?.consultType,
				status: e.status
			},
			statusActionList: e?.statusActionList,
			footer: void 0
		})
	})
	// 审批
	const approval = useMemoizedFn((e: Columns) => {
		setDrawerConfig({
			open: true,
			type: 2,
			state: {
				id: e.id,
				processInstanceId: e?.processInstanceId,
				showType: 'approval',
				consultType: e?.consultType
			},
			statusActionList: e?.statusActionList,
			footer: void 0
		})
	})
	// 接单
	const takeOrder = useMemoizedFn((e: Columns) => {
		setDrawerConfig({
			open: true,
			type: e?.processInstanceId ? 2 : 3,
			state: {
				id: e.id,
				processInstanceId: e?.processInstanceId,
				showType: 'receive',
				consultType: e?.consultType,
				status: e.status
			},
			statusActionList: e?.statusActionList,
			footer: void 0
		})
	})
	// 调整价格
	const adjust = useMemoizedFn((e: Columns) => {
		setDrawerConfig({
			open: true,
			type: 4,
			state: {
				id: e.id,
				processInstanceId: void 0,
				showType: 'adjust',
				consultType: e?.consultType
			},
			statusActionList: e?.statusActionList,
			footer: void 0
		})
	})
	// 录入商品
	const inputProduct = useMemoizedFn(async (e: Columns) => {
		if (e.consultType != 7) {
			const { replyPageListVO, code, deliveryItemPageResultDTOS } = e ?? {}
			let list = [
				{
					categoryId: deliveryItemPageResultDTOS?.[0]?.categoryId,
					categoryNamePath: deliveryItemPageResultDTOS?.[0]?.categoryName,
					categoryType: 1,
					consultId: e.id,
					consultType: e?.consultType,
					commodityModel: replyPageListVO?.applicationModel,
					deliveryPeriod: replyPageListVO?.deliveryCycle,
					consultationCode: code,
					productType: replyPageListVO?.productType
				}
			]
			setInputDrawerOpen({
				open: true,
				list: list
			})
		} else {
			let res: any = await secondOrderConsultManualEntryCommodityList({ idList: [e?.id] })
			setInputDrawerOpen({
				open: true,
				list: res?.data?.map((v: any) => ({
					...v,
					consultId: e.id,
					consultType: e?.consultType,
					commodityCode: v?.commodityCode,
					categoryType: 1
				}))
			})
		}
	})
	// 批量接单
	const batchTakeOrder = useMemoizedFn(async () => {
		return new Promise<void>(resolve => {
			let takeArr = selectedRows?.filter(v => v.status === 124)
			if (takeArr.length > 20) {
				message.warning('批量接单每次操作不能超过20条')
				resolve()
				return
			}
			receiveConsultOrder({ deliveryIdList: takeArr?.map(v => v.id) })
				.then(res => {
					if (res.data.failConsultList?.length) {
						setModal_obj({
							open: true,
							closeButtonProps: { show: false },
							okButtonProps: { value: '确定', loading: false },
							tips: false,
							contTxt: {
								title: '接单失败',
								txt: '以下咨询单接单失败',
								warn: '操作失败，请检查！',
								list: res.data.failConsultList,
								columns: [
									{ dataIndex: 'consultCode', title: '咨询单号', width: '200px' },
									{
										dataIndex: 'failReason',
										title: '失败原因',
										width: '200px',
										ellipsis: { showTitle: true }
									}
								]
							}
						})
					}
					message.success(`成功接单${res?.data?.successNum}条，失败${res?.data?.failNum}条。`)
					form?.current?.tableInit()
				})
				.finally(() => {
					resolve()
				})
		})

		// let res: any = await receiveConsultOrder({ deliveryIdList: takeArr?.map(v => v.id) })
	})
	// 批量录入
	const batchInputProduct = useMemoizedFn(async () => {
		let list: any[] = []
		selectedRows
			?.filter(v => v.consultType != 7)
			.map(v => {
				let { replyPageListVO, code, statusActionList, consultType, id } = v ?? {}
				if (statusActionList?.includes('录入商品')) {
					if (consultType != 7) {
						list.push({
							categoryId: replyPageListVO?.categoryId,
							categoryNamePath: replyPageListVO?.categoryPathName,
							categoryType: 1,
							consultId: id,
							consultType,
							commodityModel: replyPageListVO?.applicationModel,
							deliveryPeriod: replyPageListVO?.deliveryCycle,
							consultationCode: code,
							productType: replyPageListVO?.productType
						})
					}
				}
			})
		let secondRow = selectedRows?.filter(v => v.consultType == 7 && v.statusActionList?.includes('录入商品'))

		if (secondRow?.length) {
			let res: any = await secondOrderConsultManualEntryCommodityList({ idList: secondRow?.map(v => v.id) })
			let data = res?.data?.map((v: any) => ({
				...v,
				consultId: v.deliveryConsultId,
				consultType: 7,
				categoryType: 1
			}))
			list = list.concat(data)
		}

		setInputDrawerOpen({
			open: true,
			list: list
		})
	})
	return (
		<>
			<TableRender
				// rowKey={record => record?.orderDeliveryInfoId}
				actions={actions}
				rowSelection={rowSelection}
				ref={form}
				query={{ properties: getProperties(cateOptions, approvalOptions, true) }}
				onQueryChange={() => {
					setSelectedRowKeys([])
					setSelectedRows([])
				}}
				columns={columns}
				scroll={{ x: 1920 }}
				onRequest={onRequest}
			/>
			{/* 盾安咨询单的查看详情和接单 */}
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
			{/* 审批 */}
			{drawerConfig.type == 2 && drawerConfig.open ? (
				<Approval
					drawerConfig={drawerConfig}
					setDrawerConfig={setDrawerConfig}
					state={{ ...drawerConfig?.state }}
					getPageList={form?.current?.tableInit}
					showTablePrice={true}
				></Approval>
			) : (
				<></>
			)}
			{/* 调整价格 */}
			{drawerConfig.type == 4 && drawerConfig.open ? (
				<DetailDunAn
					drawerConfig={drawerConfig}
					setDrawerConfig={setDrawerConfig}
					state={{ ...drawerConfig?.state }}
					getPageList={form?.current?.tableInit}
					showTablePrice={true}
				></DetailDunAn>
			) : (
				<></>
			)}
            <InputGoodsDrawers
                type='erlei'
				cateOptions={cateOptions}
				open={inputDrawerOpen.open}
				list={inputDrawerOpen.list}
				onClose={() => setInputDrawerOpen({ open: false })}
			/>
			<ResultModal
				onCancel={() => {
					setModal_obj({ open: false })
				}}
				onOk={() => {
					setModal_obj({ open: false })
				}}
				closable
				width={560}
				footer={modal_obj.footer}
				{...modal_obj}
			>
				{modal_obj.children}
			</ResultModal>
		</>
	)
}

export default Index

import React, { useEffect, useMemo, useRef, useState } from '@shared/deps/react'
import {
	Button,
	Checkbox,
	Divider,
	Dropdown,
	MenuProps,
	Modal,
	PaginationProps,
	Space,
	Table,
	message
} from '@shared/deps/antd'
import { batchColumns, getApprovalColumns, getPageColumns, getProperties, pagination, rejectSchema } from './config'
import type { HistoryState, FormData, Pagination, Columns } from './interface'
import { useMemoizedFn, useMount, useSetState } from '@shared/deps/ahooks'
import { useLocation, useNavigate } from 'react-router-dom'
import { downloadFileFromStream, getBtnJurisdiction } from '@/utils/common'
import FormRender, { FormInstance, WidgetProps } from '@/components/form-render'
import ReactBus from '@/utils/react-bus'
import style from './style.module.scss'
import { getCategoryTree } from '@/api/commodity'
import {
	batchCompleteTaskForDelivery,
	exportConsultFile,
	getConsultOrderDeliveryPage,
	receiveConsultOrder,
	secondOrderConsultManualEntryCommodityList
} from '@/api/consult/order'
import Drawer, { DrawerProps } from '@/components/drawer'
// import Detail from './detail'
// import Approval from './approval'
import Approval from '@shared/src/views/consult/consult-order/futures/approval'
import InputGoodsDrawers from '../../components/input-goods-drawer'
import { useSelector } from 'react-redux'
import { CounterState } from '@/store'
import AuthWrapper from '@/components/auth-wrapper'
import useCategoryOptions from './hooks'
import { findLastLevel } from './unit'
import ResultModal, { ModalState } from '@/views/auth-management/common-components/result-modal'
import TableConfig from '@/components/table-config'
import { useBoolean } from '@/hooks'
import TableRender, { TableRefProps } from '@/components/table-render'
import AsyncButton from '@shared/src/components/async-button'
import Detail from '@shared/src/views/consult/consult-order/futures/detail'
import { getConsultPermission } from '@shared/src/views/consult/consult-order/futures/config'
import dayjs from '@shared/deps/dayjs'
import { getTemplateInfo, getUserTaskState } from '@/api/approval'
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
	showApproveRecord?: boolean
}
type TBatchModal = {
	open: boolean
	title: string
	type: number
	pageOption: {
		page: number
		size: number
		consultCode?: string
		opptyProjectCode?: string
	}
}
export interface ITempColumns {
	id?: React.Key
	value?: React.Key
	label?: string
	name?: string
	taskKey?: string
	type: number
	isUploadFile?: boolean
	approvalCommentIsRequired?: boolean
	defaultApprovalComments?: string
	uploadFileIsRequired?: boolean
}
const BATCH_TYPE = {
	AGREE: 1,
	REJECT: 2
}
const Index: React.FC = () => {
	const navigate: any = useNavigate()
	const { user } = useSelector((store: { counter: CounterState }) => store.counter)
	const form = useRef<TableRefProps>(null)
	const searchFormRef = useRef<FormInstance>(null)
	const formRef = useRef<FormInstance>(null)

	const { state: HistoryState } = useLocation() as { state: HistoryState | null }
	const [batchModal, setBatchModal] = useSetState<TBatchModal>({
		open: false,
		title: '',
		type: BATCH_TYPE.AGREE,
		pageOption: {
			page: 1,
			size: 10,
			consultCode: '',
			opptyProjectCode: ''
		}
	})
	const [rejectOptions, setRejectOptions] = useState<ITempColumns[]>([])
	const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([])
	const [selectedRows, setSelectedRows] = useState<Columns[]>([])
	// 审批 和查看的弹窗配置
	const [drawerConfig, setDrawerConfig] = useSetState<MyDrawerProps>({
		type: 1, // 1是查看，接单 2是审批 34是盾安的查看和审批
		state: { id: 0, showType: 'see', consultType: 0 },
		title: '查看咨询单',
		open: false,
		loading: false,
		width: 1233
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
	const [exportLoading, setExportLoading] = useBoolean(false)
	const exportItems = (type?: 'approval') => {
		const items: MenuProps['items'] = [
			{
				key: 1,
				label: <div onClick={e => exportFile(type, selectedRowKeys)}>已选择</div>
			},
			{
				key: 2,
				label: <div onClick={e => exportFile(type)}>全部</div>
			}
		]
		return items
	}
	const [cateOptions] = useCategoryOptions()

	useEffect(() => {
		if (HistoryState?.sysCRM) {
			setDrawerConfig({
				open: true,
				type: 1,
				title: '查看咨询单',
				state: {
					id: HistoryState?.id ?? 0,
					showType: 'see',
					consultType: 7
				},
				footer: void 0
			})
			ReactBus.$emit('update-sub-menu', { ...HistoryState, sysCRM: false })
		}
	}, [])
	const onSelectChange = useMemoizedFn((newSelectedRowKeys: React.Key[], newSelectedRows: Columns[]) => {
		setSelectedRowKeys(newSelectedRowKeys)
		setSelectedRows(newSelectedRows)
	})
	const rowSelection = {
		selectedRowKeys,
		onChange: onSelectChange
	}
	const searchBtnPage = () => {
		return (
			<div style={{ display: 'flex', justifyContent: 'flex-end', width: '100%' }}>
				<Button type="primary" ghost onClick={onReset}>
					重置
				</Button>
				<Button type="primary" htmlType="submit" style={{ marginLeft: 16 }} onClick={onSearch}>
					查询
				</Button>
			</div>
		)
	}
	const onReset = () => {
		searchFormRef.current?.resetFields()
		setBatchModal({
			pageOption: {
				...batchModal.pageOption,
				consultCode: '',
				opptyProjectCode: ''
			}
		})
	}
	const onSearch = async () => {
		let res = await searchFormRef.current?.validateFields()
		console.log(res)
		setBatchModal({
			pageOption: {
				...batchModal.pageOption,
				consultCode: res.codeAllLike,
				opptyProjectCode: res.opptyProjectCodeLike
			}
		})
	}

	// 批量审批表格数据
	const batchModalTable = useMemo(() => {
		let { consultCode, opptyProjectCode } = batchModal.pageOption
		return selectedRows.filter(
			item =>
				(!consultCode || item.code.includes(consultCode)) &&
				(!opptyProjectCode || item.projectCode.includes(opptyProjectCode))
		)
	}, [batchModal.pageOption.consultCode, batchModal.pageOption.opptyProjectCode, selectedRows])

	const handleMap = useMemo(() => {
		return {
			查看: {
				key: 'check',
				permissionId: getConsultPermission('futures').CHECK,
				fn: (e: Columns) => see(e)
			},
			审批: {
				key: 'approval',
				permissionId: getConsultPermission('futures').APPROVAL,
				fn: (e: Columns) => approval(e)
			},
			接单: {
				key: 'receive',
				permissionId: getConsultPermission('futures').RECEIVE,
				fn: (e: Columns) => takeOrder(e)
			},
			调整价格: {
				key: 'adjust',
				permissionId: getConsultPermission('futures').ADJUST,
				fn: (e: Columns) => adjust(e)
			},
			录入商品: {
				key: 'input',
				permissionId: getConsultPermission('futures').INPUT,
				fn: (e: Columns) => inputProduct(e)
			},
			申请成品码: {
				key: 'apply',
				permissionId: getConsultPermission('futures').APPLY,
				fn: (e: Columns) => applyCode(e)
			}
		}
	}, [cateOptions])
	/** 文件导出 */
	const exportFile = useMemoizedFn(async (type?: 'approval', ids?: React.Key[]) => {
		if (ids?.length === 0) {
			message.error('请选择需要导出的咨询单！')
			return
		}
		setExportLoading.on()
		let values = form?.current?.getValues?.()
		console.log('values', values)

		try {
			let res = await exportConsultFile({
				exportType: type ? (ids ? 3 : 4) : ids ? 1 : 2,
				ids,
				pageQuery: {
					...(ids
						? {}
						: {
								...values,
								createdTimeStart: values?.createdTime?.[0]
									? dayjs(values?.createdTime?.[0]).valueOf()
									: null,
								createdTimeEnd: values?.createdTime?.[1]
									? dayjs(values?.createdTime?.[1]).valueOf()
									: null,
								applicationTimeFrom: values?.applicationTime?.[0]
									? dayjs(values?.applicationTime?.[0]).valueOf()
									: null,
								applicationTimeTo: values?.applicationTime?.[1]
									? dayjs(values?.applicationTime?.[1]).valueOf()
									: null,
								updatedTimeFrom: values?.updatedTime?.[0]
									? dayjs(values?.updatedTime?.[0]).valueOf()
									: null,
								updatedTimeTo: values?.updatedTime?.[1]
									? dayjs(values?.updatedTime?.[1]).valueOf()
									: null,
								categoryIds: values?.categoryIds?.map((v: string | any[]) => v?.[v?.length - 1])
						  })
				}
			})
			setExportLoading.off()
			console.log(res)
			downloadFileFromStream(
				res.data,
				`货期咨询单${type ? '审批记录' : ''}-导出-${ids ? '已选择' : '全部'}-${dayjs().format(
					'YYYY-MM-DD-HHmm'
				)}.xlsx`
			)
		} catch (error) {
			setExportLoading.off()
		}
	})
	const showBatchInputBtn = useMemo(() => {
		console.log('selectedRows', selectedRows)
		let typeArr: number[] = []
		selectedRows?.map(v => {
			if (v.status === 90 && v.statusActionList?.includes('录入商品')) {
				if ([3, 4].includes(v.consultType)) {
					typeArr.push(v.consultType)
				}
			}
		})

		return [...new Set(typeArr)]?.length === 1
	}, [selectedRows])
	const actions = useMemo(() => {
		let key = selectedRows?.findIndex(
			v =>
				[130, 165].includes(v.status) &&
				v.statusActionList?.includes('审批') &&
				v?.isOrderManagementBossApproval
		)
		let showBatchApprovalLength = selectedRows?.filter(
			v =>
				[130, 165].includes(v.status) &&
				v.statusActionList?.includes('审批') &&
				v?.isOrderManagementBossApproval
		)?.length
		let showBatchApproval = key > -1 && showBatchApprovalLength === selectedRows?.length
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
						{showBatchInputBtn && getBtnJurisdiction(handleMap['录入商品']?.permissionId) && (
							<AsyncButton
								type="primary"
								onClick={async () => {
									await batchInputProduct()
								}}
							>
								录入商品
							</AsyncButton>
						)}
						{getBtnJurisdiction('/consult/consult-order/futures/export') && (
							<Dropdown
								menu={{ items: exportLoading ? [] : exportItems() }}
								placement="bottom"
								arrow={{ pointAtCenter: true }}
							>
								<Button loading={exportLoading} type="primary">
									导出
								</Button>
							</Dropdown>
						)}

						{showBatchApproval && (
							<Button
								type="primary"
								onClick={() => {
									if (selectedRows?.length > 50) {
										message.error('批量审批最大数量为50条，请减少审批数量')
										return
									}
									getRejectOptions()
									setBatchModal({ open: true, title: '批量同意', type: BATCH_TYPE.AGREE })
								}}
							>
								批量同意
							</Button>
						)}
						{showBatchApproval && (
							<Button
								type="primary"
								onClick={() => {
									if (selectedRows?.length > 50) {
										message.error('批量审批最大数量为50条，请减少审批数量')
										return
									}
									setBatchModal({ open: true, title: '批量驳回', type: BATCH_TYPE.REJECT })
									getRejectOptions()
								}}
							>
								批量驳回
							</Button>
						)}
						{getBtnJurisdiction('/consult/consult-order/futures/approval-export') && (
							<Dropdown
								menu={{ items: exportLoading ? [] : exportItems('approval') }}
								placement="bottom"
								arrow={{ pointAtCenter: true }}
							>
								<Button loading={exportLoading} type="primary">
									导出审批记录
								</Button>
							</Dropdown>
						)}
					</Space>
				)
			}
		]
	}, [selectedRows, exportLoading])
	useEffect(() => {
		if (!batchModal.open) {
			onReset()
		}
	}, [batchModal.open])
	// 获取驳回选项
	const getRejectOptions = async () => {
		let { processInstanceId } = selectedRows?.[0] ?? {}
		let { data } = await getUserTaskState({ processInstanceId })
		if (!data?.length) return
		let { data: arr } = await getTemplateInfo<ITempColumns[] | null>(data?.[0]?.formKey)
		console.log(arr)
		let options = arr?.map(val => ({ ...val, value: val.id, label: val.name, taskKey: data?.[0]?.taskKey }))
		console.log(options)
		options && setRejectOptions(options)
	}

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
				applicationTimeFrom: applicationTimeFrom ? dayjs(applicationTimeFrom) : '',
				applicationTimeTo: applicationTimeTo ? dayjs(applicationTimeTo) : '',
				updatedTimeFrom: updatedTimeFrom ? dayjs(updatedTimeFrom) : '',
				updatedTimeTo: updatedTimeTo ? dayjs(updatedTimeTo) : '',
				createdTimeStart: createdTimeStart ? +new Date(createdTimeStart) : null,
				createdTimeEnd: createdTimeEnd ? +new Date(createdTimeEnd) : null
			}
			getConsultOrderDeliveryPage(params)
				.then(({ data }) => {
					resolve(data)
					setSelectedRowKeys([])
					setSelectedRows([])
				})
				.catch(reject)
		})
	}
	// 查看
	const see = useMemoizedFn((e: Columns) => {
		// e.processInstanceId='0d1a4143-94f4-11ef-8706-72efe15da596'
		setDrawerConfig({
			open: true,
			type: e?.processInstanceId ? 2 : 1,
			title: '查看咨询单',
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
			title: '审批咨询单',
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
		console.log(e)

		setDrawerConfig({
			open: true,
			type: e?.consultType == 7 ? 3 : 1,
			title: '查看咨询单',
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
			title: '查看咨询单',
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
		const { replyPageListVO, code, deliveryItemPageResultDTOS } = e ?? {}
		let list = [
			{
				categoryId: deliveryItemPageResultDTOS?.[0]?.categoryId,
				categoryNamePath: deliveryItemPageResultDTOS?.[0]?.categoryPathName,
				categoryType: 1,
				consultId: e.id,
				consultType: e?.consultType,
				commodityModel: replyPageListVO?.applicationModel,
				deliveryPeriod: replyPageListVO?.deliveryCycle,
				consultationCode: code,
				productType: replyPageListVO?.productType
			}
		]
		console.log(list)
		let res: any = await secondOrderConsultManualEntryCommodityList({ idList: [e?.id] })
		// setInputDrawerOpen({
		// 	open: true,
		// 	consultId: e.id,
		// 	list: res?.data?.map((v: any) => ({
		// 		...v,
		// 		consultId: e.id,
		// 		consultType: e?.consultType,
		// 		commodityCode: v?.commodityCode,
		// 		categoryType: 1
		// 	}))
		// })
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
	})
	// 申请成品码
	const applyCode = useMemoizedFn((e: Columns) => {})
	// 批量接单
	const batchTakeOrder = useMemoizedFn(async () => {
		let takeArr = selectedRows?.filter(v => v.status === 124)
		if (takeArr.length > 20) {
			message.warning('批量接单每次操作不能超过20条')
			return
		}
		let res: any = await receiveConsultOrder({ deliveryIdList: takeArr?.map(v => v.id) })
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
		setSelectedRowKeys([])
		setSelectedRows([])
		form.current?.tableInit()
	})
	// 批量录入
	const batchInputProduct = useMemoizedFn(async () => {
		let list: any[] = []
		// selectedRows.map(v => {
		// 	let { replyPageListVO, code, statusActionList, consultType, id } = v ?? {}
		// 	if (statusActionList?.includes('录入商品')) {
		// 		if (consultType != 7) {
		// 			list.push({
		// 				categoryId: replyPageListVO?.categoryId,
		// 				categoryNamePath: replyPageListVO?.categoryPathName,
		// 				categoryType: 1,
		// 				consultId: id,
		// 				consultType,
		// 				commodityModel: replyPageListVO?.applicationModel,
		// 				deliveryPeriod: replyPageListVO?.deliveryCycle,
		// 				consultationCode: code,
		// 				productType: replyPageListVO?.productType
		// 			})
		// 		}
		// 	}
		// })
		let secondRow = selectedRows?.filter(v => v.consultType !== 7 && v.statusActionList?.includes('录入商品'))

		if (secondRow?.length) {
			let res: any = await secondOrderConsultManualEntryCommodityList({ idList: secondRow?.map(v => v.id) })
			let data = res?.data?.map((v: any) => ({
				...v,
				consultId: v.deliveryConsultId,
				consultType: v.deliveryConsultType,
				categoryType: 1
			}))
			list = list.concat(data)
		}
		setInputDrawerOpen({
			open: true,
			list: list
		})
	})

	// 批量审批同意驳回
	const batchApproval = async () => {
		let data = await formRef?.current?.validateFields()
		console.log(selectedRows, data, rejectOptions)
		let actionObj = rejectOptions?.find(v => v.id === data?.reject)
		let params = {
			operation: batchModal.type,
			consultApprovalList: selectedRows?.map(v => {
				let taskId = v.todoTasks?.find(val => val.assignee == user?.id)?.taskId
				return {
					actionName: actionObj?.name ?? rejectOptions?.find(v => v.type === 1)?.name,
					actionType: actionObj?.type ?? 1,
					content: data?.content,
					id: v.id,
					processInstanceId: v.processInstanceId,
					taskId,
					taskKey: actionObj?.taskKey || rejectOptions?.[0]?.taskKey
				}
			})
		}
		// console.log(params);
		// return
		try {
			let res = await batchCompleteTaskForDelivery(params)
			console.log(res)
			message.success('批量审批成功！')
			setBatchModal({ open: false })
			form.current?.tableInit()
		} catch (error) {
			setBatchModal({ open: false })
			form.current?.tableInit()
		}
	}
	// 分页变化监听
	const onPaginationChange: PaginationProps['onChange'] = async (page, size) => {
		setBatchModal({
			pageOption: {
				page,
				size
			}
		})
	}
	return (
		<>
			<TableRender
				// rowKey={record => record?.orderDeliveryInfoId}
				actions={actions}
				rowSelection={rowSelection}
				ref={form}
				query={{ properties: getProperties(cateOptions, []) }}
				onQueryChange={() => {
					setSelectedRowKeys([])
					setSelectedRows([])
				}}
				columns={getPageColumns({ handleMap, user })}
				scroll={{ x: 1920 }}
				onRequest={onRequest}
			/>
			{/* 货期咨询和货期+价格咨询 的查看详情和接单 */}
			{drawerConfig.type == 1 && drawerConfig.open ? (
				<Detail
					drawerConfig={drawerConfig}
					setDrawerConfig={setDrawerConfig}
					state={{ ...drawerConfig?.state }}
					getPageList={form.current?.tableInit}
				></Detail>
			) : (
				<></>
			)}
			{/* 审批 */}
			{drawerConfig.type == 2 && drawerConfig.open ? (
				<Approval
					drawerConfig={drawerConfig}
					setDrawerConfig={setDrawerConfig}
					state={{ ...drawerConfig?.state }}
					getPageList={form.current?.tableInit}
					showTablePrice={true}
				></Approval>
			) : (
				<></>
			)}
			<InputGoodsDrawers
				type="futures"
				cateOptions={cateOptions}
				open={inputDrawerOpen.open}
				list={inputDrawerOpen.list}
				getPageList={form?.current?.tableInit}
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
			<Modal
				title={batchModal.title}
				width={1000}
				open={batchModal.open}
				onOk={batchApproval}
				onCancel={() => {
					setBatchModal({ open: false })
				}}
			>
				<div style={{ lineHeight: '32px', marginBottom: '10px', paddingLeft: '20px' }}>
					已选择咨询单数量 <span style={{ color: '#f6a944' }}>{selectedRowKeys?.length}</span> 条
				</div>
				<FormRender schema={getApprovalColumns()} ref={searchFormRef} widgets={{ searchBtnPage }}></FormRender>
				<Table
					columns={batchColumns}
					dataSource={batchModalTable}
					scroll={{ y: 440 }}
					pagination={{
						showQuickJumper: true,
						showSizeChanger: true,
						pageSize: batchModal.pageOption.size,
						current: batchModal.pageOption.page,
						total: batchModalTable.length,
						showTotal: () => `共 ${batchModalTable.length} 条记录`,
						pageSizeOptions: [10, 20, 30, 50, 100],
						onChange: onPaginationChange
					}}
				></Table>
				{batchModal.type == BATCH_TYPE.REJECT && (
					<FormRender
						style={{ marginTop: '24px' }}
						schema={rejectSchema(rejectOptions)}
						ref={formRef}
					></FormRender>
				)}
			</Modal>
		</>
	)
}

export default Index

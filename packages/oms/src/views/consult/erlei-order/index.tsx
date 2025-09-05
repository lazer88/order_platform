import React, { useEffect, useMemo, useRef, useState } from '@shared/deps/react'
import { Button, Checkbox, Divider, Space, Table, message } from '@shared/deps/antd'
import { getConsultPermission, getPageColumns, getSchema, pagination } from '../consult-order/futures/config'
import type { HistoryState, FormData, Pagination, Columns } from '../consult-order/futures/interface'
import { useMemoizedFn, useMount, useSetState } from '@shared/deps/ahooks'
import { useLocation, useNavigate } from 'react-router-dom'
import { getBtnJurisdiction } from '@/utils'
import FormRender, { FormInstance, WidgetProps } from '@/components/form-render'
import ReactBus from '@/utils/react-bus'
import style from '../consult-order/futures/style.module.scss'
import { getCategoryTree } from '@/api/commodity'
import {
	getConsultOrderDeliveryPage,
	receiveConsultOrder,
	secondOrderConsultManualEntryCommodityList,
	secondOrderPageList
} from '@/api/consult/order'
import Drawer, { DrawerProps } from '@/components/drawer'
import { useSelector } from 'react-redux'
import { CounterState } from '@/store'
import AuthWrapper from '@/components/auth-wrapper'
import DetailDunAn from '@/views/consult/consult-order/futures/detail-dunan'
import ResultModal, { ModalState } from '@/views/auth-management/common-components/result-modal'
import Approval from '../consult-order/futures/approval'
import InputGoodsDrawers from '../components/input-goods-drawer'
import useCategoryOptions from '../consult-order/futures/hooks'
import TableConfig from '@/components/table-config'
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

	const form = useRef<FormInstance>(null)
	const { state: HistoryState } = useLocation() as { state: HistoryState | null }
	const [state, setState] = useSetState({ loading: false, data: [], total: 0, pagination })
	const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([])
	const [selectedRows, setSelectedRows] = useState<Columns[]>([])
	// 审批 和查看的弹窗配置
	const [drawerConfig, setDrawerConfig] = useSetState<MyDrawerProps>({
		type: 1, // 1是查看，接单 2是审批 34是盾安的查看和审批
		state: { id: 0, showType: 'see', consultType: 0 },
		title: '查看咨询单',
		open: false,
		loading: false,
		width: 1200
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

	const watch = {
		'#': (formData: object) => {
			ReactBus.$emit('update-sub-menu', {
				...HistoryState,
				formData
			})
		}
	}

	const [cateOptions] = useCategoryOptions()

	const searchBtnPage: React.FC<WidgetProps> = () => {
		const onReset = () => {
			setSelectedRowKeys([])
			setSelectedRows([])
			form.current?.resetFields()
			ReactBus.$emit('update-sub-menu')
			getDataSource({ data: { pagination } })
		}
		const onSearch = (e: React.MouseEvent) => {
			e.preventDefault()
			form.current?.validateFields().then(formData => {
				const params = getParams({ formData, pagination })
				getDataSource({ params, data: { pagination } })
			})
		}
		return (
			<div style={{ display: 'flex', justifyContent: 'flex-end', gap: 16 }}>
				<Button type="primary" ghost onClick={onReset}>
					重置
				</Button>
				<Button type="primary" htmlType="submit" onClick={onSearch}>
					查询
				</Button>
			</div>
		)
	}

	const getParams = useMemoizedFn((info: Partial<{ formData: Partial<FormData>; pagination: Pagination }>) => {
		const { formData, pagination } = info ?? {}
		const { createdTime, ..._formData } = formData ?? {}
		const [timeStart, timeEnd] = createdTime ?? []

		let list: number[] = []
		formData?.categoryIds?.map((v: number[]) => {
			list.push(v[v?.length - 1])
		})
		const params = {
			..._formData,
			...pagination,
			categoryIds: list,
			createdTimeStart: timeStart ? +new Date(timeStart) : null,
			createdTimeEnd: timeEnd ? +new Date(timeEnd) : null
		}
		const history = {
			formData,
			pagination,
			params
		}
		ReactBus.$emit('update-sub-menu', history)
		return params
	})

	const getDataSource = useMemoizedFn((value?: Partial<{ params: object; data: object }>) => {
		const { params, data } = value ?? {}
		setState({ loading: true, ...data })
		secondOrderPageList(params ? { ...params, consultType: '7' } : { ...pagination, consultType: '7' })
			.then(({ data }) => {
				const { records, total } = data ?? {}
				// records[0].statusActionList = ['查看', '审批']
				setState({ data: records, total })
			})
			.finally(() => {
				setState({ loading: false })
			})
	})

	const onPaginationChange = useMemoizedFn((page: number, size: number) => {
		setSelectedRowKeys([])
		setSelectedRows([])
		const { formData } = HistoryState ?? {}
		const pagination = { ...state.pagination, page: size === state.pagination.size ? page : 1, size }
		const params = getParams({ formData, pagination })
		getDataSource({ params, data: { pagination } })
	})

	const init = () => {
		getPageList()
	}
	// 获取数据
	const getPageList = useMemoizedFn(() => {
		const { formData, params, pagination: hisPagination } = HistoryState ?? {}
		form.current?.setValues(formData)
		setSelectedRowKeys([])
		setSelectedRows([])
		getDataSource({ params, data: { pagination: hisPagination ?? pagination } })
	})
	useEffect(() => {
		console.log(selectedRowKeys)
	}, [selectedRowKeys])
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
	}, [])
	//快速筛选
	// const quickFilterFn = (e: CheckboxValueType[]) => {
	// 	console.log(e)
	// }
	const onSelectChange = useMemoizedFn((newSelectedRowKeys: React.Key[], newSelectedRows: Columns[]) => {
		setSelectedRowKeys(newSelectedRowKeys)
		setSelectedRows(newSelectedRows)
	})
	const rowSelection = {
		selectedRowKeys,
		onChange: onSelectChange
	}
	const handleMap = useMemo(() => {
		console.log('产品系列', cateOptions);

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
	// 查看
	const see = useMemoizedFn((e: Columns) => {
		// e.processInstanceId='468c30a1-aede-11ef-9deb-cae7bcf2aa01'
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
			type: 3,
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
		getPageList()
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
		<div className="shipment-tracking">
			<FormRender
				ref={form}
				disabled={state.loading}
				schema={getSchema(cateOptions, true)}
				widgets={{ searchBtnPage }}
				watch={watch}
				onMount={init}
			/>
			<Divider style={{ marginTop: '8px', marginBottom: '16px' }} />

			<div className={style['handle-tool']}>
				<Space>
					{
						<AuthWrapper permissionId={handleMap['接单']?.permissionId}>
							{selectedRows?.findIndex(v => v.status === 124 && v.statusActionList?.includes('接单')) >
								-1 ? (
								<Button type="primary" style={{ marginBottom: '16px' }} onClick={() => batchTakeOrder()}>
									接单
								</Button>
							) : (
								<></>
							)}
						</AuthWrapper>
					}
					{
						<AuthWrapper permissionId={handleMap['录入商品']?.permissionId}>
							{selectedRows?.findIndex(v => v.status === 90 && v.statusActionList?.includes('录入商品')) >
								-1 ? (
								<Button type="primary" style={{ marginBottom: '16px' }} onClick={() => batchInputProduct()}>
									录入商品
								</Button>
							) : (
								<></>
							)}
						</AuthWrapper>
					}
				</Space>
			</div>
			<TableConfig
				className={style.table}
				loading={state.loading}
				columns={getPageColumns({ handleMap, user, isErlei: true })}
				dataSource={state.data?.map((v: any, inx) => ({ ...v, key: inx }))}
				rowSelection={rowSelection}
				pagination={{
					showQuickJumper: true,
					showSizeChanger: true,
					current: state.pagination.page,
					pageSize: state.pagination.size,
					total: state.total,
					showTotal: total => `共 ${total} 条`,
					onChange: onPaginationChange
				}}
				scroll={{ x: 1920 }}
			/>
			{/* 盾安咨询单的查看详情和接单 */}
			{drawerConfig.type == 3 && drawerConfig.open ? (
				<DetailDunAn
					drawerConfig={drawerConfig}
					setDrawerConfig={setDrawerConfig}
					state={{ ...drawerConfig?.state }}
					getPageList={getPageList}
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
					getPageList={getPageList}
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
					getPageList={getPageList}
					showTablePrice={true}
				></DetailDunAn>
			) : (
				<></>
			)}
			<InputGoodsDrawers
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
		</div>
	)
}

export default Index

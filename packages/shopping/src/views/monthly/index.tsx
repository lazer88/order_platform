import { useEffect, useMemo, useRef, useState } from '@shared/deps/react'
import { Button, Space, Table, Tabs, message, Typography } from '@shared/deps/antd'
import { DictHandler, getBtnJurisdiction, getDictDetails } from '@/utils/common'
import { useResetState } from '@shared/deps/ahooks'
import { useLocation, useNavigate } from 'react-router-dom'
import HeadForm from '@/components/header-form'
import dayjs from '@shared/deps/dayjs'
import lodash from '@shared/deps/lodash'
import { DataType, formInputList, getColumns } from './const'
import { PlusOutlined } from '@/assets/images/icons'
import { useBoolean } from '@/hooks'
import ChooseCommodity from '@/components/choose-commodity'
import { adjustCancel, adjustPage, monthPlanCancel, monthPlanDelete, planPage, summaryPage } from '@/api/monthly'
import CancelModal from './components/cancel-modal'
import DeleteModal from './components/delete-modal'
import TableRender, { TableRefProps, TabsProps } from '@/components/table-render'
// const dict = await getDictDetails(
// 	'order_month_plan_adjust_type,order_month_plan_adjust_status,order_month_plan_status,commodity_product_line_value,order_month_plan_status,order_month_plan_submit_type,commodity_month_plan_model_status,commodity_month_plan_model_type,commodity_month_plan_model_approve_status,commodity_month_plan_model_status',
// 	false,
// 	'',
// 	false
// )

const dict = await DictHandler(
	'order_month_plan_adjust_type,order_month_plan_adjust_status,order_month_plan_status,commodity_product_line_value,order_month_plan_status,order_month_plan_submit_type,commodity_month_plan_model_status,commodity_month_plan_model_type,commodity_month_plan_model_approve_status,commodity_month_plan_model_status',
	{
		defaults: false,
		valueToNumber: false
	}
)

export default function Index() {
	const navigate = useNavigate()
	const { state } = useLocation()
	const tableRef = useRef<TableRefProps>(null)
	const [pane, setPane] = useState('')
	// const [activePane, setActivePane] = useState('4')
	// const [shouldUpdate, onShouldUpdate] = useBoolean(false)
	const itemsConf: {
		[key: string]: { label: string; key: string; per: string; perBtn: string; newPerBtn: string; api: Function }
	} = {
		'1': {
			label: '计划清单',
			key: '1',
			per: '/monthly/plan',
			perBtn: '/monthly/plan/apply-send',
			newPerBtn: '/monthly/plan/apply-send-new',
			api: planPage
		},
		'2': {
			label: '汇总清单',
			key: '2',
			per: '/monthly/summar',
			perBtn: '/monthly/summar/apply-send',
			newPerBtn: '/monthly/summar/apply-send-new',
			api: summaryPage
		},
		'3': {
			label: '调整清单',
			key: '3',
			per: '/monthly/adjust',
			perBtn: '/monthly/create-adjust',
			newPerBtn: '/monthly/adjust/apply-send-new',
			api: adjustPage
		}
	}
	// const [params, setParams, resetParams] = useResetState<any>({
	// 	page: 1,
	// 	size: 10
	// })
	const [loading, setLoading] = useState(false)
	// const [tableData, setTableData] = useState<any>({
	// 	data: [],
	// 	total: 0
	// })
	const [cancelModal, onCancelModal] = useBoolean(false)
	const [deleteModal, onDeleteModal] = useBoolean(false)
	const [showTable, onShowTable] = useBoolean(false)
	const [id, setId] = useState<number | null>(null)

	// useEffect(() => {
	// 	if (state?.tab) {
	// 		setActivePane(state?.tab + '')
	// 		onShouldUpdate.on()
	// 	} else {
	// 		let activeItem = Object.values(itemsConf)?.find(i => getBtnJurisdiction(i.per))?.key || '4'
	// 		setActivePane(activeItem)
	// 		onShouldUpdate.on()
	// 	}
	// }, [])

	// const onChange = (key: string) => {
	// 	resetParams()
	// 	setActivePane(key)
	// 	onShouldUpdate.on()
	// }

	const actionConf = {
		view: {
			title: '查看',
			per: '/monthly/plan/detail',
			func: (record: DataType) => navigate(`/monthly/plan/detail`, { state: { id: record.id } })
		},
		approve: {
			title: '审批',
			per: '/monthly/plan/approve',
			func: (record: DataType) => navigate(`/monthly/plan/approve`, { state: { businessKey: record.id, processInstanceId: record?.processInstanceId } })
		},
		edit: {
			title: '修改',
			func: (record: DataType) => navigate(`/monthly/create-plan`, { state: { id: record.id } })
		},
		cancel: {
			title: '取消计划',
			func: (record: DataType, activePane: string) => goCancel(record.id, activePane)
		},
		delete: {
			title: '删除',
			func: (record: DataType) => goDelete(record.id)
		}
	}
	const actionConfAdjust = {
		view: {
			title: '查看',
			per: '/monthly/adjust/detail',
			func: (record: DataType) => navigate(`/monthly/adjust/detail`, { state: { id: record.id } })
		},
		approve: {
			title: '审批',
			per: '/monthly/adjust/approve',
			func: (record: DataType) => navigate(`/monthly/adjust/approve`, { state: { businessKey: record.id, processInstanceId: record?.processInstanceId } })
		},
		edit: {
			title: '修改',
			func: (record: DataType) => navigate(`/monthly/submit-adjust`, { state: { id: record.id } })
		},
		cancel: {
			title: '取消',
			func: (record: DataType, activePane: string) => goCancelAdjust(record.id, activePane)
		}
	}
	const goCreate = (activePane: string) => {
		; +activePane < 3 ? onShowTable.on() : navigate(`/monthly/create-adjust`)
	}
	const goChooseCommodity = () => {
		navigate('/send-out-goods/send-order/add')
	}

	const goCancel = (id: number, activePane: string) => {
		onCancelModal.on()
		setPane(activePane)
		setId(id)
	}
	const goDelete = (id: number) => {
		onDeleteModal.on()
		setId(id)
	}
	const goCancelAdjust = (id: number, activePane: string) => {
		onCancelModal.on()
		setPane(activePane)
		setId(id)
	}
	const goSummaryAction = (record: any) => {
		navigate(`/monthly/summar/detail`, {
			state: { commodityId: record.commodityId, productLine: record.productLine }
		})
	}
	const cancelOk = () => {
		let cancelApi = pane == '1' ? monthPlanCancel : adjustCancel
		cancelApi({ id })
			.then((res: any) => {
				onCancelModal.off()
				// init()
				tableRef?.current?.tableInit?.()
			})
	}
	const deleteOk = () => {
		id && monthPlanDelete(id)
			.then((res: any) => {
				onDeleteModal.off()
				tableRef?.current?.tableInit?.()
			})
			.finally(() => {
				message.error('月计划状态发生变更，无法执行操作')
			})
	}

	// useEffect(() => {
	//     init()
	// }, [params, activePane])

	const onRequest = (activePane: string, values: any) => {
		return new Promise<{ records: Partial<DataType>[]; total: number }>((resolve, reject) => {
			const newParams = lodash.cloneDeep(values)
			if (newParams?.createdTime) {
				newParams.createdTimeFrom = dayjs(newParams.createdTime[0]).startOf('day').valueOf()
				newParams.createdTimeTo = dayjs(newParams.createdTime[1]).endOf('day').valueOf()
				delete newParams.createdTime
			}
			if (newParams?.planMonth) {
				newParams.planMonth = dayjs(newParams.planMonth).startOf('month').valueOf()
			}
			itemsConf[activePane]
				?.api?.({ ...newParams })
				.then((res: { data: { records: Partial<DataType>[]; total: number } }) => {
					resolve(res.data)
				})
				.catch(reject)
		})
	}

	// const init = () => {
	// 	setLoading(true)
	// 	const newParams = lodash.cloneDeep(params)
	// 	if (newParams?.createdTime) {
	// 		newParams.createdTimeFrom = dayjs(newParams.createdTime[0]).startOf('day').valueOf()
	// 		newParams.createdTimeTo = dayjs(newParams.createdTime[1]).endOf('day').valueOf()
	// 		delete newParams.createdTime
	// 	}
	// 	if (newParams?.planMonth) {
	// 		newParams.planMonth = dayjs(newParams.planMonth).startOf('month').valueOf()
	// 	}
	// 	if (activePane == '4') {
	// 		setTableData({
	// 			data: [],
	// 			total: 0
	// 		})
	// 		setLoading(false)
	// 		return
	// 	} else {
	// 		itemsConf[activePane]
	// 			?.api?.({ ...newParams })
	// 			.then((res: any) => {
	// 				const { code, data } = res
	// 				const { records, total } = data
	// 				if (code === '00000') {
	// 					setTableData({
	// 						data: records,
	// 						total
	// 					})
	// 					setLoading(false)
	// 				}
	// 			})
	// 			.finally(() => {
	// 				setLoading(false)
	// 			})
	// 	}
	// }

	const creatClose = (update?: boolean) => {
		update ? tableRef?.current?.tableInit?.() : ''
		onShowTable.off()
	}

	const onConfirm = (
		planMonth: number,
		commodityIdList: { commodityId: number; productLine: number; selectedQty: string }[]
	) => {
		navigate('/send-out-goods/send-order/add', {
			state: {
				source: 'monthlyPlan',
				planMonth: planMonth ? dayjs(planMonth).startOf('month').valueOf() : null,
				commodityIdList: JSON.stringify(commodityIdList)
			}
		})
	}
	const actions = (activePane: string) => [
		{
			type: 'primary',
			src: itemsConf[activePane]?.newPerBtn,
			icon: <PlusOutlined />,
			children: "申请发货",
			onClick: () => goChooseCommodity()
		},
		{
			type: 'primary',
			src: itemsConf[activePane]?.perBtn,
			icon: <PlusOutlined />,
			children: +activePane < 3 ? '申请发货' : '创建调整单',
			onClick: () => goCreate(activePane)
		},
	]


	const tabs: Partial<TabsProps> = useMemo(() => {
		return {
			activeKey: state?.activeKey,
			items: [
				{
					label: '计划清单',
					activePane: '1',
					key: 'plan'
				},
				{
					label: '汇总清单',
					activePane: '2',
					key: 'summar'
				},
				{
					label: '调整清单',
					activePane: '3',
					key: 'adjust'
				}
			].filter(i => getBtnJurisdiction(`/monthly/${i.key}`)).map(item => {
				const scrollConfig = item.activePane == '1' ? { x: 1800 } : {};
				return {
					...item,
					ref: tableRef,
					query: {
						properties: formInputList(dict, item.activePane)
					},
					scroll: scrollConfig,
					actions: actions(item.activePane),
					columns: getColumns({ actionConf, goSummaryAction, actionConfAdjust }, dict, item.activePane),
					onRequest: values => onRequest(item.activePane, values)
				}
			})
		}
	}, [])
	return (
		<>
			<TableRender
				type='tab'
				tabs={tabs}
			/>

			{/* <Tabs
				className="tabs-not-top"
				activeKey={activePane}
				items={Object.values(itemsConf)?.filter((o: any) => getBtnJurisdiction(o.per))}
				onChange={onChange}
			></Tabs>
			<HeadForm
				key={activePane}
				schema={formInputList(dict, activePane)}
				submit={(e: any) => {
					setParams((res: any) => ({ ...res, ...e, page: 1, size: 10 }))
				}}
				reset={() => resetParams()}
			></HeadForm> */}
			{/* <Space direction="vertical" size="middle" style={{ display: 'flex' }}>
				{getBtnJurisdiction(itemsConf[activePane]?.perBtn) && (
					<Button type="primary" htmlType="submit" onClick={() => goCreate()}>
						<PlusOutlined />
						{+activePane < 3 ? '申请发货' : '创建调整单'}
					</Button>
				)}
				{getBtnJurisdiction(itemsConf[activePane]?.newPerBtn) && +activePane < 3 && (
					<Button type="primary" htmlType="submit" onClick={() => goChooseCommodity()}>
						申请发货
					</Button>
				)}
				<Table
					columns={getColumns({ actionConf, goSummaryAction, actionConfAdjust }, dict, activePane)}
					rowKey={record => record.id}
					dataSource={tableData.data}
					loading={loading}
					scroll={
						activePane == '1'
							? {
								x: 1700
							}
							: {}
					}
					pagination={{
						showQuickJumper: true,
						showSizeChanger: true,
						pageSize: params.size,
						current: params.page,
						total: tableData.total,
						showTotal: () => `共 ${tableData.total} 条记录`,
						pageSizeOptions: [10, 20, 30, 50, 100],
						onShowSizeChange: sizeChangeHandle,
						onChange: pageChangeHandler
					}}
				/>
			</Space> */}
			{showTable && (
				<ChooseCommodity
					title="选择商品"
					type="checkbox"
					visible={showTable}
					dict={dict}
					onClose={creatClose}
					onConfirm={onConfirm}
				/>
			)}
			<CancelModal
				cancelModal={cancelModal}
				loading={loading}
				onCancel={() => onCancelModal.off()}
				cancelOk={cancelOk}
			/>
			<DeleteModal
				deleteModal={deleteModal}
				loading={loading}
				onCancel={() => onDeleteModal.off()}
				deleteOk={deleteOk}
			/>
		</>
	)
}

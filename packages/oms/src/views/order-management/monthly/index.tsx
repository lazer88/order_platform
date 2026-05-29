import { useEffect, useMemo, useRef, useState } from '@shared/deps/react'
import { ADMIN_BASE_PATH, toAdminPath, stripAdminPath } from '@/const'
import { Table, Tabs } from '@shared/deps/antd'
import { getBtnJurisdiction, getDictInfo } from '@/utils/common'
import { useResetState } from '@shared/deps/ahooks'
import { useNavigate } from 'react-router-dom'
import HeadForm from '@/components/header-form'
import dayjs from '@shared/deps/dayjs'
import lodash from '@shared/deps/lodash'
import { DataType, formInputList, getColumns } from './const'
import modules from './index.module.scss'
import { adjustPage, getListFromUsageScenario, orderMonthPlan, progressPage } from '@/api/order-management/monthly'
import store from '@/store'
import TableRender, { TableRefProps, TabsProps } from '@/components/table-render'

const dict = await getDictInfo(
	'order_month_plan_delivery_status,commodity_product_line_value,order_month_plan_status,order_month_plan_submit_type,order_month_plan_adjust_status,order_month_plan_adjust_type',
	false,
	void 0,
	false
)

export default function Index() {
	const navigate = useNavigate()
	const { user } = store.getState().counter
	const tableRef = useRef<TableRefProps>(null)
	const itemsConf: { [key: string]: { label: string; activePane: string; key: string; api: Function } } = {
		'1': { label: '计划清单', activePane: '1', key: 'plan', api: orderMonthPlan },
		'2': { label: '提货进度', activePane: '2', key: 'progress', api: progressPage },
		'3': { label: '调整清单', activePane: '3', key: 'adjust', api: adjustPage }
	}

	// const [activePane, setActivePane] = useState('1')
	// const [customOptions, setCustomOptions] = useState<null | any[]>(null)
	// const [params, setParams, resetParams] = useResetState<any>({
	// 	page: 1,
	// 	size: 10
	// })
	// const [loading, setLoading] = useState(false)
	// const [tableData, setTableData] = useState({
	// 	data: [],
	// 	total: 0
	// })

	// useEffect(() => {
	// 	getCustomOptions()
	// 	if (getBtnJurisdiction('/order-management/monthly/plan')) {
	// 		setActivePane('1')
	// 	} else {
	// 		setActivePane('2')
	// 	}
	// }, [])
	// const onChange = (key: string) => {
	// 	resetParams()
	// 	setActivePane(key)
	// }

	const goAction = (id: number, activePane: string) => {
		navigate(toAdminPath(`/order-management/monthly/${itemsConf[activePane]?.key}/detail`), { state: { businessKey: id } })
	}
	const goApprove = (record: any, activePane: string) => {
		navigate(toAdminPath(`/order-management/monthly/${itemsConf[activePane]?.key}/approve`), {
			state: { businessKey: record.id, processInstanceId: record.processInstanceId }
		})
	}

	// 获取客户
	// const getCustomOptions = async () => {
	// 	const res = await getListFromUsageScenario({ outletsId: user.outletsId, rangeType: 3 })
	// 	let arr = res.data
	// 	let newArray = arr?.map((item: any) => {
	// 		return {
	// 			value: item.id,
	// 			label: item.name
	// 		}
	// 	})
	// 	setCustomOptions(newArray)
	// }

	const onRequest = (activePane: string, values: any) => {
		return new Promise<{ records: Partial<DataType>[]; total: number }>((resolve, reject) => {
			const newParams = lodash.cloneDeep(values)
			if (newParams.planMonth) {
				newParams.planMonth = dayjs(newParams.planMonth).startOf('month').valueOf()
			}
			if (activePane !== '2') {
				if (newParams.createdTime) {
					newParams.createdTimeFrom = dayjs(newParams.createdTime[0]).startOf('day').valueOf()
					newParams.createdTimeTo = dayjs(newParams.createdTime[1]).endOf('day').valueOf()
					delete newParams.createdTime
				}
			}
			itemsConf[activePane]
				.api?.({ ...newParams })
				.then((res: any) => {
					resolve(res.data)
				})
				.catch(reject)
		})
	}

	const tabs: Partial<TabsProps> = useMemo(() => {
		const itemsConfig = Object.values(itemsConf)?.map(({ api, ...rest }) => rest)?.filter(i => getBtnJurisdiction(`/order-management/monthly/${i.key}`))
		return {
			items: itemsConfig?.map(item => {
				return {
					...item,
					ref: tableRef,
					query: {
						properties: formInputList(dict, item.activePane)
					},
					columns: getColumns({ goAction, goApprove }, dict, item.activePane),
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
			{/* <div className={modules.monthly}>
				<Tabs className="tabs-not-top" defaultActiveKey={activePane} onChange={onChange} items={ Object.values(itemsConf)
					.filter(o => getBtnJurisdiction(`/order-management/monthly/${o.per}`))
					}>
			</Tabs>
				{customOptions && (
				<HeadForm
					key={activePane}
					schema={formInputList(dict, customOptions, activePane)}
					submit={(e: any) => {
						setParams((res: any) => ({ ...res, ...e, page: 1, size: 10 }))
					}}
					reset={() => resetParams()}
				></HeadForm>
			)}
				<Table
				columns={getColumns({ goAction, goApprove }, dict, activePane)}
				rowKey={record => record.id}
				dataSource={tableData.data}
				loading={loading}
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
			</div> */}
		</>
	)
}

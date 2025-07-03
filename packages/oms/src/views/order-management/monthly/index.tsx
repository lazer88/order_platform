import { useEffect, useState } from '@shared/deps/react'
import { Table, Tabs } from '@shared/deps/antd'
import { getBtnJurisdiction, getDictInfo } from '@/utils'
import { useResetState } from '@shared/deps/ahooks'
import { useNavigate } from 'react-router-dom'
import HeadForm from '@/components/header-form'
import dayjs from '@shared/deps/dayjs'
import lodash from '@shared/deps/lodash'
import { DataType, formInputList, getColumns } from './const'
import modules from './index.module.scss'
import { adjustPage, getListFromUsageScenario, orderMonthPlan, progressPage } from '@/api/order-management/monthly'
import store from '@/store'

const dict = await getDictInfo(
	'order_month_plan_delivery_status,commodity_product_line_value,order_month_plan_status,order_month_plan_submit_type,order_month_plan_adjust_status,order_month_plan_adjust_type',
	false,
	void 0,
	false
)

export default function Index() {
	const navigate = useNavigate()
	const { user } = store.getState().counter

	const [activePane, setActivePane] = useState('1')

	const itemsConf: { [key: string]: { label: string; key: string; per: string; api: Function } } = {
		'1': { label: '计划清单', key: '1', per: 'plan', api: orderMonthPlan },
		'2': { label: '提货进度', key: '2', per: 'progress', api: progressPage },
		'3': { label: '调整清单', key: '3', per: 'adjust', api: adjustPage }
	}
	const [customOptions, setCustomOptions] = useState<null | any[]>(null)
	const [params, setParams, resetParams] = useResetState<any>({
		page: 1,
		size: 10
	})
	const [loading, setLoading] = useState(false)
	const [tableData, setTableData] = useState({
		data: [],
		total: 0
	})

	useEffect(() => {
		getCustomOptions()
		if (getBtnJurisdiction('/order-management/monthly/plan')) {
			setActivePane('1')
		} else {
			setActivePane('2')
		}
	}, [])
	const onChange = (key: string) => {
		resetParams()
		setActivePane(key)
	}

	const goAction = (id: number) => {
		navigate(`/admin/order-management/monthly/${itemsConf[activePane]?.per}/detail`, { state: { businessKey:id } })
	}
	const goApprove = (record: any) => {
		navigate(`/admin/order-management/monthly/${itemsConf[activePane]?.per}/approve`, {
			state: { businessKey: record.id, processInstanceId: record.processInstanceId }
		})
	}

	// 获取客户
	const getCustomOptions = async () => {
		const res = await getListFromUsageScenario({ outletsId: user.outletsId, rangeType: 3 })
		let arr = res.data
		let newArray = arr?.map((item: any) => {
			return {
				value: item.id,
				label: item.name
			}
		})
		setCustomOptions(newArray)
	}
	useEffect(() => {
		init()
	}, [params, activePane])
	const init = () => {
		setLoading(true)
		setTableData({
			data: [],
			total: 0
		})
		const newParams = lodash.cloneDeep(params)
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
				const { code, data } = res
				const { records, total } = data
				if (code === '00000') {
					setTableData({
						data: records,
						total
					})
					setLoading(false)
				}
			})
			.finally(() => {
				setLoading(false)
			})
	}

	const pageChangeHandler = (page: number, pageSize: number) => {
		setParams((res: any) => ({
			...res,
			page
		}))
	}
	const sizeChangeHandle = (current: number, size: number) => {
		setParams((res: any) => ({
			...res,
			page: current,
			size
		}))
	}

	return (
		<div className={modules.monthly}>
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
		</div>
	)
}

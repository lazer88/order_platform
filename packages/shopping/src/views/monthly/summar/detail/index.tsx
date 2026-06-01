import useNavigate from '@/hooks/use-navigate'
import useLocation from '@/hooks/use-location'
import { useEffect } from '@shared/deps/react'
import { BASE_PATH, toPath, stripPath } from '@/const'
import { Table, Tooltip, Row, Col } from '@shared/deps/antd'
import { ColumnsType } from '@shared/deps/antd'
import modules from '../../plan/detail/index.module.scss'
import { getDictDetails, showStringByLength } from '@/utils/common'
import { useResetState, useSetState } from '@shared/deps/ahooks'

import dayjs from '@shared/deps/dayjs'
import { commodityOrderPage, summaryDetail } from '@/api/monthly'
import TopCount from '../../components/top-count'
import { ObjectMapStructure } from '@/utils/dict.handler'

type Data = {
	loading: boolean
	data: DataType[]
	total: number
}
type DataType = {
	planId: number
	orderInfoCode?: number
	planCode?: number
	planMonth: string
	commodityQty?: number
	createdByName?: string
	createdTime: string
}

const dict = await getDictDetails('order_product_line,', false, ObjectMapStructure)

export default function index() {
	const { state } = useLocation()
	const navigate: any = useNavigate()

	const [headData, setHeadData] = useSetState<any>({})
	const [params, setParams] = useResetState({
		page: 1,
		size: 10
	})
	const [tableData, setTableData] = useSetState<Data>({
		loading: false,
		data: [],
		total: 0
	})

	useEffect(() => {
		if (state) {
			getHeadData(state?.commodityId, state?.productLine)
		}
	}, [])
	useEffect(() => {
		getCommodityData(state?.commodityId, state?.productLine)
	}, [params])

	const getHeadData = (commodityId: number, productLine: number) => {
		const obj = {
			commodityId,
			productLine
		}
		summaryDetail(obj)
			.then((res: any) => {
				const { code, data } = res
				if (code === '00000') {
					setHeadData(data)
				}
			})
			.finally(() => {})
	}
	const getCommodityData = (commodityId: number, productLine: number) => {
		setTableData({ loading: true })
		const obj = {
			commodityId,
			productLine,
			...params
		}
		commodityOrderPage(obj)
			.then((res: any) => {
				const { code, data } = res
				const { records, total } = data
				if (code === '00000') {
					setTableData({
						loading: false,
						data: records,
						total
					})
				}
			})
			.finally(() => {
				setTableData({ loading: false })
			})
	}

	const baseConf = [
		{
			value: 'code',
			title: '商品编码',
			render: (value: string) => {
				return <span>{value}</span>
			}
		},
		{
			value: 'effectivePlannedQty',
			title: '有效计划数量',
			render: (value: string) => {
				return <span style={{ fontWeight: 'bold' }}>{value ? value : 0}</span>
			}
		},
		{
			value: 'appliedDeliveryTotalQty',
			title: '已下单总量',
			render: (value: string) => {
				return <span style={{ fontWeight: 'bold' }}>{value ? value : 0}</span>
			}
		},
		{
			value: 'deliveryTotalQty',
			title: '未下单总量',
			render: (value: string) => {
				return <span style={{ fontWeight: 'bold' }}>{value ? value : 0}</span>
			}
		}
	]
	const goOrderDetail = (record: any) => {
		console.log(record)
		navigate('/order-center/order/detail', { state: { id: record.id } })
	}
	const goPlanDetail = (planId: number) => {
		console.log(planId)
		navigate('/monthly/plan/detail', { state: { id: planId } })
	}

	const columns: ColumnsType<any> = [
		{
			title: '序号',
			dataIndex: 'id',
			width: 80,
			render: (text: string, record: DataType, index: number) => <>{index + 1}</>
		},
		{
			title: '订单号',
			dataIndex: 'orderInfoCode'
		},
		{
			title: '计划单号',
			dataIndex: 'planCode',
			render: (text: number, record: DataType) => (
				<a onClick={() => goPlanDetail(record.planId)} style={{ cursor: 'pointer' }}>
					{text}
				</a>
			)
		},
		{
			title: '计划月份',
			dataIndex: 'planMonth',
			render: (text: number, record: DataType) => <>{text ? dayjs(text).format('YYYY-MM') : ''}</>
		},
		{
			title: '此商品下单量',
			dataIndex: 'appliedDeliveryQty',
			render: (text: number, record: DataType) => <>{text ? text : 0}</>
		},
		{
			title: '订单创建人',
			dataIndex: 'createdByName'
		},
		{
			title: '订单创建时间',
			dataIndex: 'createdTime',
			render: (text: string, record: DataType) => (
				<div>{text ? dayjs(text).format('YYYY-MM-DD HH:mm:ss') : '--'}</div>
			)
		}
	]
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
		<>
			<div className={modules.header} style={{ width: '100%' }}>
				<div className={modules['header-top']}>
					<div className={modules.name}>
						<>
							<div className={modules.title}>
								<div className={modules.txt}>
									{dict?.order_product_line[headData?.productLine]}-{headData?.code}
								</div>
							</div>
						</>
					</div>
				</div>
				<TopCount baseConf={baseConf} span={4} headData={headData} />
				<Table
					columns={columns}
					rowKey={record => record.planId}
					dataSource={tableData.data}
					loading={tableData.loading}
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
		</>
	)
}

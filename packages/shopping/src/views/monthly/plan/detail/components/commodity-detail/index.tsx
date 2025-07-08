import { useEffect } from '@shared/deps/react'
import { Table } from '@shared/deps/antd'
import { useSetState, useResetState } from '@shared/deps/ahooks'
import { ColumnsType } from '@shared/deps/antd'
import { viewCommodityPage } from '@/api/monthly'

type Data = {
	loading: boolean
	data: DataType[]
	total: number
}
type DataType = {
	commodityId: number
	code?: string
	deliveryPeriod?: string
    initPlannedQty?: number
	plannedQty?: number
	appliedDeliveryQty?: number
	deliveryQty?: number
}

type props = {
	id: number
}

export default function index(props: props) {
	const { id } = props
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
		if (id) {
			getCommodityData(id)
		}
	}, [params, id])

	const getCommodityData = (id: number) => {
		setTableData({ loading: true })
		const obj = {
			planId: id,
			...params
		}
		viewCommodityPage(obj)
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

	const columns: ColumnsType<any> = [
		{
			title: '序号',
			dataIndex: 'id',
			width: 80,
			render: (text: string, record: DataType, index: number) => <>{index + 1}</>
		},
		{
			title: '商品型号',
			dataIndex: 'model'
		},
		{
			title: '商品编码',
			dataIndex: 'code'
		},
		{
			title: '供货期(天)',
			dataIndex: 'deliveryPeriod',
			render: (text: number, record: DataType) => <>{text ? text : 0}</>
		},
        {
			title: '初始计划数量',
			dataIndex: 'initPlannedQty',
			render: (text: number, record: DataType) => <>{text ? text : 0}</>
		},
		{
			title: '计划数量',
			dataIndex: 'plannedQty',
			render: (text: number, record: DataType) => <>{text ? text : 0}</>
		},
		{
			title: '已下单数量',
			dataIndex: 'appliedDeliveryQty',
			render: (text: number, record: DataType) => <>{text ? text : 0}</>
		},
		{
			title: '未下单数量',
			dataIndex: 'deliveryQty',
			render: (text: number, record: DataType) => <>{text ? text : 0}</>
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
			<Table
				columns={columns}
				rowKey={record => record.commodityId}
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
		</>
	)
}

import { useEffect, useState } from '@shared/deps/react'
import { BASE_PATH, toPath, stripPath } from '@/const'
import { Table, Typography, Button, Space } from '@shared/deps/antd'
import type { ColumnsType } from '@shared/deps/antd'
import { useResetState, useSetState } from '@shared/deps/ahooks'
import { useNavigate } from 'react-router-dom'
import { getDictDetails } from '@/utils/common'
import TitleBar from '@/components/title-bar'
import { PlusOutlined } from '@/assets/images/icons'
import { getOrderStatusColor } from '../../const'
import dayjs from '@shared/deps/dayjs'
import { pageListForOrder } from '@/api/order/detail'
import TableConfig from '@/components/table-config'

type Data = {
	loading: boolean
	data: DataType[]
	total: number
}
type DataType = {
	id: number
	code?: number | string
	deliveryStatus?: number
	commodityQtySum?: number
	actualPriceSum?: number
	plannedDeliveryTime?: string
	actualDeliveryTime?: string
	shippedQtySum?: number
	signedQtySum?: number
	notShippedQtySum?: number
	createdTime?: string
}

type props = {
	id: number
	detail: any
	dict: any
}
export default function index(props: props) {
	const { id, detail, dict } = props
	const navigate = useNavigate()
	const [params, setParams] = useResetState({
		page: 1,
		size: 10
	})
	const [statusActionList, setStatusActionList] = useState<any>([])
	const [tableData, setTableData] = useSetState<Data>({
		loading: false,
		data: [],
		total: 0
	})
	useEffect(() => {
		init()
	}, [params])
	const init = () => {
		setTableData({ loading: true })
		const obj = {
			orderIdList: [id],
			...params
		}
		pageListForOrder(obj)
			.then((res: any) => {
				const { code, data } = res
				const { statusActionList, orderDeliveryInfoDTOIPage } = data
				setStatusActionList(statusActionList)
				if (code === '00000') {
					setTableData({
						loading: false,
						data: orderDeliveryInfoDTOIPage?.records,
						total: orderDeliveryInfoDTOIPage?.total
					})
				}
			})
			.finally(() => {
				setTableData({ loading: false })
			})
	}
	const addDeliver = () => {
		navigate(toPath('/send-out-goods/send-order/add'), {
			state: {
				orderId: id,
				type: 2,
				customerName: detail?.customerName,
				channelOutletsId: detail?.channelOutletsId,
				createdName: detail?.createdName,
				productLine: detail?.productLine,
				customerSource: detail?.customerSource
			}
		})
	}
	const goDetail = (record: { id: number }) => {
		navigate(toPath('/send-out-goods/send-order/detail'), { state: { id: record.id } })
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
	const columns: ColumnsType<DataType> = [
		{
			title: '序号',
			dataIndex: 'id',
			width: 80,
			fixed: 'left',
			render: (text: string, record: DataType, index: number) => <>{index + 1}</>
		},
		{
			title: '操作',
			dataIndex: 'id',
			width: 100,
			fixed: 'left',
			render: (text: string, record: DataType) => (
				// <AuthWrapper permissionId="/basics/role/look">
				<a onClick={() => goDetail(record)}>查看</a>
				// </AuthWrapper>
			)
		},
		{
			title: '发货单号',
			dataIndex: 'code',
			width: 160,
			fixed: 'left'
		},
		{
			title: '发货单状态',
			dataIndex: 'deliveryStatus',
			render: (text: number, record: DataType) => (
				<span style={{ color: getOrderStatusColor(+text), fontWeight: 'bold' }}>
					{dict?.order_delivery_status[text]}
				</span>
			)
		},
		{
			title: '商品数量',
			dataIndex: 'commodityQtySum',
			render: (text: number, record: any) => <>{text || text == 0 ? <span>{text}</span> : ''}</>
		},
		// {
		// 	title: '货款金额',
		// 	dataIndex: 'actualPriceSum',
		// 	render: (text: number, record: any) => <>{text || text == 0 ? <span>{text}</span> : ''}</>
		// },
		{
			title: '计划发货时间',
			dataIndex: 'plannedDeliveryTime',
			render: (_: any, record: DataType) => (
				<>{record.plannedDeliveryTime ? dayjs(record.plannedDeliveryTime).format('YYYY-MM-DD') : '-'}</>
			)
		},
		{
			title: '实际发货时间',
			dataIndex: 'actualDeliveryTime',
			render: (_: any, record: DataType) => (
				<>{record.actualDeliveryTime ? dayjs(record.actualDeliveryTime).format('YYYY-MM-DD') : '-'}</>
			)
		},
        {
			title: '已取消数量',
			dataIndex: 'canceledQty',
			render: (text: number, record: any) => <>{text ? text : 0}</>
		},
		{
			title: '已发数量',
			dataIndex: 'shippedQtySum',
			render: (text: number, record: any) => <>{text || text == 0 ? <span>{text}</span> : ''}</>
		},
		{
			title: '已签收数量',
			dataIndex: 'signedQtySum',
			render: (text: number, record: any) => <>{text || text == 0 ? <span>{text}</span> : ''}</>
		},
		{
			title: '未发数量',
			dataIndex: 'notShippedQtySum',
			render: (text: number, record: any) => <>{text || text == 0 ? <span>{text}</span> : ''}</>
		},
		{
			title: '创建时间',
			dataIndex: 'createdTime',
			render: (_: any, record: DataType) => (
				<>{record.createdTime ? dayjs(record.createdTime).format('YYYY-MM-DD') : '-'}</>
			)
		}
	]
	return (
		<>
			<TitleBar label="发货单" />
			{/* {statusActionList?.includes('新增发货单') && (
				<Button type="primary" style={{ marginBottom: '16px' }} onClick={() => addDeliver()}>
					<PlusOutlined />
					新增发货单
				</Button>
			)} */}
			<TableConfig
				tableId='orderDetailDeliverList'
				scroll={{ x: 1500 }}
				columns={columns}
				rowKey={record => record.id}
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

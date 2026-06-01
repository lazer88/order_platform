import useNavigate from '@/hooks/use-navigate'
import { useEffect, useState } from '@shared/deps/react'
import { Table, Typography } from '@shared/deps/antd'
import { useResetState, useSetState } from '@shared/deps/ahooks'

import { getDictInfo } from '@/utils/common'
import TitleBar from '@/components/title-bar'
import { deliverList } from '@/api/order-management/order/order-detail'
import dayjs from '@shared/deps/dayjs'
import { ColumnsType } from '@shared/deps/antd'
import { STRUCTURE } from '@/utils/dict.handler'
import TableConfig from '@/components/table-config'
import { toAdminPath } from '@/const'

type Data = {
	loading: boolean
	data: any
	total: number
}
type props = {
	id: number
	isSecondOrder: boolean
}
export const getDeliveryStatusColor = (status: number) => {
	const obj: { [key: number]: string } = {
		17: '#45af2e', //已完成
		22: '#F3B617', // 审批中
		23: '#f03c3c', //已驳回
		24: '#F1761C', // 已通过
		77: '#503FA6', // 待付款
		80: '#503fa6', // 待发货
		81: '#f3b617', // 部分发货
		82: '#f1761c', // 已发货
		83: '#f3b617', // 部分签收
		84: '#B0AEB9', // 已取消
		121: '#F3B617', //部分付款
		122: '#F1761C', // 已付款
		123: '#503FA6', // 待审批
		163: '#B0AEB9' // 取消处理中
	}
	return obj[status]
}

export default function index(props: props) {
	const { id, isSecondOrder } = props
	const navigate = useNavigate()
	const [dict, setDict] = useState<any>({})
	const [params, setParams] = useResetState({
		page: 1,
		size: 10
	})
	const [tableData, setTableData] = useSetState<Data>({
		loading: false,
		data: [],
		total: 0
	})
	const getDict = async () => {
		const dict = await getDictInfo('order_delivery_status', false, STRUCTURE.OBJECT_MAP)
		setDict(dict)
	}
	useEffect(() => {
		getDict()
	}, [])
	useEffect(() => {
		init()
	}, [params])
	const init = () => {
		setTableData({ loading: true })
		const obj = {
			orderIdList: [id],
			...params
		}
		deliverList(obj)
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
	const goDetail = (id: number) => {
		const url = isSecondOrder
			? toAdminPath('/second-order-management/second-delivery/look')
			: toAdminPath('/order-management/delivery/look')
		navigate(url, { state: { id } })
	}
	const columns: ColumnsType<any> = [
		{
			title: '序号',
			dataIndex: 'id',
			width: 80,
			fixed: 'left',
			render: (text: string, record: any, index: number) => <>{index + 1}</>
		},
		{
			title: '操作',
			dataIndex: 'id',
			width: 100,
			fixed: 'left',
			render: (text: string, record: any) => (
				// <AuthWrapper permissionId="/basics/role/look">
				<a onClick={() => goDetail(record.id)}>查看</a>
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
			render: (text: number) => (
				<span style={{ color: getDeliveryStatusColor(+text), fontWeight: 'bold' }}>
					{dict?.order_delivery_status[text]}
				</span>
			)
		},
		{
			title: '商品数量',
			dataIndex: 'commodityQtySum',
			render: (text: number, record: any) => <>{text ? text : 0}</>
		},
		// {
		// 	title: '货款金额',
		// 	dataIndex: 'actualPriceSum',
		// 	render: (text: number, record: any) => <>{text ? text : 0}</>
		// },
		{
			title: '计划发货时间',
			dataIndex: 'plannedDeliveryTime',
			render: (_: any, record: any) => (
				<>{record.plannedDeliveryTime ? dayjs(record.plannedDeliveryTime).format('YYYY-MM-DD') : '-'}</>
			)
		},
		{
			title: '实际发货时间',
			dataIndex: 'actualDeliveryTime',
			render: (_: any, record: any) => (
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
			render: (text: number, record: any) => <>{text ? text : 0}</>
		},
		{
			title: '已签收数量',
			dataIndex: 'signedQtySum',
			render: (text: number, record: any) => <>{text ? text : 0}</>
		},
		{
			title: '未发数量',
			dataIndex: 'notShippedQtySum',
			render: (text: number, record: any) => <>{text ? text : 0}</>
		},
		{
			title: '创建时间',
			dataIndex: 'createdTime',
			render: (_: any, record: any) => (
				<>{record.createdTime ? dayjs(record.createdTime).format('YYYY-MM-DD') : '-'}</>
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
			<TitleBar label="发货单" />
			<TableConfig
				tableId="orderDetailDeliverList"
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

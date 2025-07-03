import { useEffect, useImperativeHandle, useState } from '@shared/deps/react'
import { Table, Tag, Typography } from '@shared/deps/antd'
import { useResetState, useSetState } from '@shared/deps/ahooks'
import TitleBar from '@/components/title-bar'
import { pageOrderGoods } from '@/api/order/detail'
import { useBoolean } from '@/hooks'
import { UpOutlined } from '@ant-design/icons'
import type { TableColumnsType } from '@shared/deps/antd'
import { Space } from '@shared/deps/antd'
import dayjs from '@shared/deps/dayjs'
import { getDictDetails, showStringAndTitleByLength } from '@/utils/common'
import { ObjectMapStructure } from '@/utils/dict.handler'
import { TypeDeliveryType } from '@/views/send-out-goods/send-order/add/components/delivery-info/interface'
import { beautySpecification } from '../../const'
import TableConfig from '@/components/table-config'

const dict = await getDictDetails('order_delivery_method,order_delivery_type', false, ObjectMapStructure)

type Data = {
	loading: boolean
	data: DataType[]
	total: number
}
type DataType = {
	id: number
	expand: boolean
	commodityModel: string
	commodityCode: string
	commodityTotalQty: number
	requestedShipmentQty: number
	shippedQty: number
	signedQty: number
	notShippedQtySum: number
	consigneeInfoList: ExpandedDataType[]
}
export interface ExpandedDataType {
	id: number
	deliveryMethod: string
	deliveryType: TypeDeliveryType
	consigneeName: string
	consigneePhoneNumber: string
	idCardNumber: string
	licensePlateNumber: string
	provinceName: string
	cityName: string
	areaName: string
	townName: string
	pickupTime: string
	commodityQty: number
	commodityVolume: string
	totalCommodityVolume: string
	externalWarehouseName: string
}

type props = {
	id: number
	myRef: any
}
export default function index(props: props) {
	const { id, myRef } = props
	const [params, setParams] = useResetState({
		page: 1,
		size: 10
	})
	const [showColumn, onShowColumn] = useBoolean(false)
	const [tableData, setTableData] = useSetState<Data>({
		loading: false,
		data: [],
		total: 0
	})

	useEffect(() => {
		getProductList()
	}, [params])
	const getProductList = () => {
		setTableData({ loading: true })
		const obj = {
			orderInfoId: id,
			orderInfoIdList: [id],
			...params
		}
		pageOrderGoods(obj)
			.then((res: any) => {
				const { code, data } = res
				const { records, total } = data
				if (code === '00000') {
					setTableData({
						loading: false,
						data: records,
						total
					})
					let show = records?.some((i: any) => i?.consigneeInfoList?.length > 0)
					show ? onShowColumn.on() : onShowColumn.off()
				}
			})
			.finally(() => {
				setTableData({ loading: false })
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
	const tableColumns: TableColumnsType<DataType> = [
		{
			title: '序号',
			dataIndex: 'id',
			width: 80,
			fixed: 'left',
			render: (text: string, record: DataType, index: number) => <>{index + 1}</>
		},
		{
			title: '操作',
			dataIndex: 'operation',
			width: 120,
			fixed: 'left',
			render: (text: string, record: DataType, index: number) => (
				<>
					{record?.consigneeInfoList?.length > 0 ? (
						record.expand ? (
							<Space>
								<Typography.Link>收起</Typography.Link>
								<UpOutlined />
							</Space>
						) : (
							<Typography.Link>查看配送信息</Typography.Link>
						)
					) : (
						''
					)}
				</>
			)
		},
		{
			title: '商品型号',
			dataIndex: 'commodityModel'
		},
		{
			title: '商品编码',
			dataIndex: 'commodityCode'
		},
		{
			title: '规格',
			dataIndex: 'commoditySpecifications',
			render: (text: string, record:any) => <>
				{text ? <span>{showStringAndTitleByLength(record?.displayName, 12, beautySpecification(text))}</span> : '--'}
			</>
		},
		{
			title: '生产用编码',
			dataIndex: 'productionCode',
			render: (text: string) => <>{text ? text : '--'}</>
		},	
		// {
		// 	title: '批次号',
		// 	dataIndex: 'commodityCode',
		// },
		{
			title: '下单数量',
			dataIndex: 'commodityTotalQty',
			align: 'right',
			render: (text: number, record: DataType) => <>{text ? text : 0}</>
		},
		{
			title: '已申请发货数量',
			dataIndex: 'requestedShipmentQty',
			align: 'right',
			render: (text: number, record: DataType) => <>{text ? text : 0}</>
		},
		{
			title: '已发货数量',
			dataIndex: 'shippedQty',
			align: 'right',
			render: (text: number, record: DataType) => <>{text ? text : 0}</>
		},
		{
			title: '已签收数量',
			dataIndex: 'signedQty',
			align: 'right',
			render: (text: number, record: DataType) => <>{text ? text : 0}</>
		},
		{
			title: '未申请发货数量',
			dataIndex: 'notShippedQtySum',
			align: 'right',
			render: (text: number, record: DataType) => <>{text ? text : 0}</>
		}
	]
	const expandedRowRender = (record: DataType) => {
		const columns: TableColumnsType<ExpandedDataType> = [
			{
				title: '配送信息',
				dataIndex: 'deliverInfo',
				render: (text: string, record: ExpandedDataType) => (
					<>
						<Tag color="#fef1e8" style={{ border: '1px solid #f3883a' }}>
							<span style={{ color: '#f3883a' }}>
								{dict?.order_delivery_method[record?.deliveryMethod]}
							</span>
						</Tag>
						<Tag color="#FAFAFA" style={{ border: '1px solid #d9d7e4' }}>
							<span style={{ color: '#444444' }}>{dict?.order_delivery_type[record?.deliveryType]}</span>
						</Tag>
						{[3, 6].includes(+record?.deliveryType) ? (
							<>
								<span style={{}}></span>
								{record?.consigneeName}，{record?.consigneePhoneNumber}，{record?.idCardNumber}，
								{record?.licensePlateNumber}
							</>
						) : (
							<>
								{record?.consigneeName}，{record?.consigneePhoneNumber}，{record?.idCardNumber}，{record?.provinceName}
								{record?.cityName}
								{record?.areaName}
								{record?.townName}*****
							</>
						)}
					</>
				)
			},
			{
				title: '自提时间',
				dataIndex: 'pickupTime',
				render: (text: string, record: ExpandedDataType) => (
					<div>{+record?.deliveryType === 3 && text ? dayjs(text).format('YYYY-MM-DD HH:mm:ss') : '/'}</div>
				)
			},
			{
				title: '商品数量',
				dataIndex: 'commodityQty',
				render: (text: number, record: ExpandedDataType) => <>{text ? text : 0}</>
			},
			{
				title: '商品体积（m³）',
				dataIndex: 'commodityVolume',
				render: (text: string, record: ExpandedDataType) => <>{+text}</>
			},
			{
				title: '总方量（m³）',
				dataIndex: 'totalCommodityVolume',
				render: (text: string, record: ExpandedDataType) => <>{+text}</>
			}
		]
		return record?.consigneeInfoList?.length > 0 ? (
			<div style={{ paddingTop: 6, paddingBottom: 6 }}>
				<Table columns={columns} dataSource={record?.consigneeInfoList} pagination={false} />
			</div>
		) : (
			''
		)
	}
	const handleExpandedRowsChange = (expandedRows: any) => {
		tableData.data?.forEach((item: any) => {
			if (expandedRows.includes(item.id)) {
				item.expand = true
			} else {
				item.expand = false
			}
		})
		setTableData({
			data: tableData.data
		})
	}
	// 子组件暴露给父组件的方法
	useImperativeHandle(myRef, () => ({
		getProductList
	}))
	return (
		<>
			<TableConfig
				tableId='orderDetailDeliverDetail'
				columns={showColumn ? tableColumns : tableColumns.filter((i: any) => i.dataIndex != 'operation')}
				rowKey={record => record.id}
				dataSource={tableData.data}
				loading={tableData.loading}
				expandable={{
					expandedRowRender,
					expandRowByClick: true,
					rowExpandable: record => record?.consigneeInfoList?.length > 0,
					onExpandedRowsChange: handleExpandedRowsChange
				}}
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

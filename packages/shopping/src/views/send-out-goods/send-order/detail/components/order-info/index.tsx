import React, { ReactNode, useImperativeHandle } from 'react'
import { Table, PaginationProps, Typography, TableColumnsType, Space, Tag } from 'antd'
import { useState, useEffect, useRef } from 'react'
import TitleBar from '@/components/title-bar'
import OverLine from '@/components/overLine'

import { FormDatas, FormDatasColumns, productColumns, tabColumns } from './approve/const'
import { useSetState } from 'ahooks'
import dayjs from 'dayjs'
import { getDeliveryProductList } from '@/api/send-out-goods/send-order'
import { downloadFileFromUrl, getDictDetails } from '@/utils/common'
import lodash from 'lodash'
import { ExpandedDataType } from '@/views/order-center/order/detail/components/deliver-detail'
import TableConfig from '@/components/table-config'

const { Text } = Typography

type TState = {
	filtersOptions: { text: string; value: number }[]
	data: productColumns[]
	loading: boolean
	size: number
	current: number
	total: number
}
export default function index({ detail, dict, myRef }: { detail: any; dict: any; myRef: any }) {
	console.log(detail, dict)
	const [tableData, setTableData] = useSetState<TState>({
		filtersOptions: [],
		data: [],
		loading: false,
		size: 10,
		current: 1,
		total: 0
	})
	const expandedRowRender = (myprops: any) => {
		const columns: TableColumnsType<ExpandedDataType> = [
			{
				title: '配送信息',
				dataIndex: 'data',
				width: '670px',
				render: (text, record) => (
					<>
						<Tag color="#FAFAFA" style={{ border: '1px solid #d9d7e4' }}>
							<span style={{ color: '#444444' }}>{dict?.order_delivery_type[record?.deliveryType]}</span>
						</Tag>
						<Tag color="#fef1e8" style={{ border: '1px solid #f3883a' }}>
							<span style={{ color: '#f3883a' }}>
								{dict?.order_delivery_method[record?.deliveryMethod]}
							</span>
						</Tag>
						{+record?.deliveryMethod === 2 ? (
							<>
								{record?.consigneeName}，{record?.consigneePhoneNumber}，{record?.idCardNumber}，
								{record?.licensePlateNumber}
							</>
						) : (
							<>
								{record?.consigneeName}，{record?.consigneePhoneNumber}，
								{['1', '2'].includes(record?.deliveryType) &&
									record?.idCardNumber &&
									record?.idCardNumber}
								，{record?.provinceName}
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
				render: (text, record) =>
					+record?.deliveryMethod === 2 && text ? dayjs(text).format('YYYY-MM-DD HH:mm') : '/'
			},
			{
				title: '自提函',
				dataIndex: 'selfPickupFile',
				render: (text, record) => {
					let value = []
					try {
						value = JSON.parse(text)
						if (!Array.isArray(value)) {
							value = []
						}
					} catch {
						value = []
					}
					return text && record.deliveryMethod === '2' ? (
						<>
							{value?.map((i: { fileName: string; fileUrl: string }) => {
								return (
									<Typography.Link onClick={() => downloadFileFromUrl(i?.fileUrl, i?.fileName)}>
										{i?.fileName}
									</Typography.Link>
								)
							})}
						</>
					) : (
						'/'
					)
				}
			},
			{
				title: '直发函',
				dataIndex: 'directFile',
				render: (text, record) => {
					let value = []
					try {
						value = JSON.parse(text)
						if (!Array.isArray(value)) {
							value = []
						}
					} catch {
						value = []
					}
					return text && record.deliveryType === '2' ? (
						<>
							{value?.map((i: { fileName: string; fileUrl: string }) => {
								return (
									<Typography.Link onClick={() => downloadFileFromUrl(i?.fileUrl, i?.fileName)}>
										{i?.fileName}
									</Typography.Link>
								)
							})}
						</>
					) : (
						'/'
					)
				}
			},
			{
				title: '发货帐仓',
				dataIndex: 'warehouseCode',
				render: (text, record) => {
					const warehouseValue = text ? text + '-' + dict.order_warehouse_info[text] : ''
					const value = record?.deliveryType === '6' ? record?.externalWarehouseName : warehouseValue
					return <div>{value || '/'}</div>
				}
			},
			{ title: '商品数量', align: 'right', dataIndex: 'commodityQty' },
			{ title: '商品体积（m³）', align: 'right', dataIndex: 'commodityVolume' },
			{ title: '总方量（m³）', align: 'right', dataIndex: 'totalCommodityVolume' }
		]
		return <Table columns={columns} dataSource={myprops?.consigneeInfoList} rowKey={'id'} pagination={false} />
	}
	useEffect(() => {
		getProductList()
	}, [tableData.size, tableData.current, detail])
	const getProductList = async () => {
		setTableData({ loading: true })
		if (detail?.id) {
			getDeliveryProductList({ orderDeliveryInfoId: detail?.id, page: tableData.current, size: tableData.size })
				.then(({ data }) => {
					let filters: { [key: number]: { text: string; value: number } } = {}
					data.records.map((val: { status: number }) => {
						filters[val.status] = {
							text: dict?.order_delivery_detail_status[val.status],
							value: val.status
						}
					})
					setTableData({
						filtersOptions: Object.values(filters),
						data: data.records,
						total: data.total,
						loading: false
					})
				})
				.catch(() => {
					setTableData({
						loading: false,
						data: [],
						total: 0
					})
				})
		}
	}
	// 分页变化监听
	const onPaginationChange: PaginationProps['onChange'] = async (current, size) => {
		setTableData({
			loading: true,
			size: size,
			current
		})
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
				tableId={detail?.id + 'orderInfo'}
				columns={tabColumns(dict, tableData.filtersOptions, detail)}
				rowKey={record => record.id}
				dataSource={tableData.data}
				loading={tableData.loading}
				scroll={{ x: 1500 }}
				expandable={{
					expandedRowRender,
					expandRowByClick: true,
					rowExpandable: record => record?.consigneeInfoList?.length > 0,
					onExpandedRowsChange: handleExpandedRowsChange
				}}
				onChange={(pagination, filters, sorter, extra) => {
					extra.action == 'filter' && setTableData({ loading: false })
				}}
				pagination={{
					showQuickJumper: true,
					showSizeChanger: true,
					pageSize: tableData.size,
					current: tableData.current,
					total: tableData.total,
					showTotal: () => `共 ${tableData.total} 条记录`,
					pageSizeOptions: [10, 20, 30, 50, 100],
					onChange: onPaginationChange
				}}
				// summary={() => {
				// 	let mount = 0
				// 	let sendMount = 0
				// 	let signMount = 0
				// 	let noSendMount = 0

				// 	tableData.data.forEach((item: productColumns) => {
				// 		mount += item.commodityQty ? +item?.commodityQty : 0
				// 		sendMount += item.shippedQty ? +item?.shippedQty : 0
				// 		signMount += item.signedQty ? +item?.signedQty : 0
				// 		noSendMount += item.notShippedQty ? +item?.notShippedQty : 0
				// 		// totalDealer += +item.dealerTotalPickUpGoodPrice
				// 	})
				// 	return (
				// 		<Table.Summary>
				// 			<Table.Summary.Row>
				// 				<Table.Summary.Cell index={0}>合计</Table.Summary.Cell>
				// 				<Table.Summary.Cell index={1}></Table.Summary.Cell>
				// 				<Table.Summary.Cell index={2}></Table.Summary.Cell>
				// 				<Table.Summary.Cell index={3}></Table.Summary.Cell>
				// 				<Table.Summary.Cell index={4}></Table.Summary.Cell>
				// 				<Table.Summary.Cell index={5}></Table.Summary.Cell>
				// 				<Table.Summary.Cell index={6}>
				// 					{tableData.data.length > 0 && <Text>{mount}</Text>}
				// 				</Table.Summary.Cell>
				// 				<Table.Summary.Cell index={7}></Table.Summary.Cell>
				// 				<Table.Summary.Cell index={8}></Table.Summary.Cell>
				// 				<Table.Summary.Cell index={9}></Table.Summary.Cell>
				// 				<Table.Summary.Cell index={10}></Table.Summary.Cell>

				// 				<Table.Summary.Cell index={11}>
				// 					{tableData.data.length > 0 && <Text>{sendMount}</Text>}
				// 				</Table.Summary.Cell>
				// 				<Table.Summary.Cell index={12}>
				// 					{tableData.data.length > 0 && <Text>{signMount}</Text>}
				// 				</Table.Summary.Cell>
				// 				<Table.Summary.Cell index={13}>
				// 					{tableData.data.length > 0 && <Text>{noSendMount}</Text>}
				// 				</Table.Summary.Cell>
				// 			</Table.Summary.Row>
				// 		</Table.Summary>
				// 	)
				// }}
			/>
		</>
	)
}

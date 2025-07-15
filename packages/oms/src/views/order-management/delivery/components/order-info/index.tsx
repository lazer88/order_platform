import { Table, PaginationProps, Typography, TableColumnsType, Space, Tag } from '@shared/deps/antd'
import { useState, useEffect, useRef } from '@shared/deps/react'

import { FormDatas, FormDatasColumns, productColumns, tabColumns } from './approve/const'
import { useSetState } from '@shared/deps/ahooks'
import { deliveryInfoDetail } from '@/api/order-mangement/delivery'
import OverLine from '@/components/overLine'
import dayjs from '@shared/deps/dayjs'
import modules from '../../index.module.scss'
import { downloadFileFromUrl } from '@/utils'
import TableConfig from '@/components/table-config'

type TState = {
	filtersOptions: { text: string; value: number }[]
	data: productColumns[]
	loading: boolean
	size: number
	current: number
	total: number
}

export default function index({ detail, dict, listType }: { detail: any; dict: any, listType?: 'secondDelivery' }) {
	const [tableData, setTableData] = useSetState<TState>({
		filtersOptions: [],
		data: [],
		loading: false,
		size: 10,
		current: 1,
		total: 0
	})
	const expandedRowRender = (myprops: any) => {
		const columns: TableColumnsType<any> = [
			{
				title: '配送信息',
				dataIndex: 'data',
				width: '500px',
				render: (text, record) => (
						+record?.deliveryMethod === 2 ? (
							<>
								{
									record?.deliveryType &&
									<Tag color="#FAFAFA" style={{ border: '1px solid #d9d7e4' }}>
										<span style={{ color: '#444444' }}>
											{dict?.order_delivery_type?.[record?.deliveryType]}
										</span>
									</Tag>
								}
								{
									record?.deliveryMethod &&
									<Tag color="#EDEBF6" style={{ border: '1px solid #503FA6' }}>
										<span style={{ color: '#503FA6' }}>
											{dict?.order_delivery_method?.[record?.deliveryMethod]}
										</span>
									</Tag>
								}
								{record?.consigneeName ? `${record?.consigneeName}，` : ''}{record?.consigneePhoneNumber ? `${record?.consigneePhoneNumber}，` : ''}{record?.idCardNumber ? `${record?.idCardNumber}，` : ''}
								{record?.licensePlateNumber ?? ''}
							</>
						) : (
							<>
								{
									record?.deliveryType &&
									<Tag color="#FAFAFA" style={{ border: '1px solid #d9d7e4' }}>
										<span style={{ color: '#444444' }}>
											{dict?.order_delivery_type?.[record?.deliveryType]}
										</span>
									</Tag>
								}
								{
									record?.deliveryMethod &&
									<Tag color="#fef1e8" style={{ border: '1px solid #f3883a' }}>
										<span style={{ color: '#f3883a' }}>
											{dict?.order_delivery_method?.[record?.deliveryMethod]}
										</span>
									</Tag>
								}
								<>
									{record?.consigneeName ? `${record?.consigneeName}，` : ''}{record?.consigneePhoneNumber ? `${record?.consigneePhoneNumber}，` : ''}{record?.provinceName ? `${record?.provinceName}，` : ''}
									{record?.cityName ?? ''}
									{record?.areaName ?? ''}
									{record?.townName ?? ''}*****
								</>
							</>
					)
				)
			},
			{
				title: '自提时间',
				dataIndex: 'pickupTime',
				render: (text, record) => (record?.deliveryMethod == '2' ? text ? dayjs(text).format('YYYY-MM-DD HH:mm') : '/' : '/')
			},
			{
				title: '自提函',
				dataIndex: 'selfPickupFile',
				width: '200px',
				render: (text, record) => {
					let arr: any = []
					if (text?.length > 0) {
						arr = JSON.parse(text)
					}
					// 自提函 仅配送方式=自提时展现，展现当前自提函的文件名称，点击可下载；无文件时则展现 /
					return arr?.length > 0 && record?.deliveryMethod === '2' ?
						<>
							{
								arr?.map((obj: { fileName: string; fileUrl: string }, index: number) => {
									return <span key={index}><Typography.Link onClick={() => downloadFileFromUrl(obj?.fileUrl ?? '', obj?.fileName ?? '')}>{obj?.fileName ?? ''}</Typography.Link></span>
								})
							}
						</> : <>/</>

				}
			},
			{
				title: '直发函',
				dataIndex: 'directFile',
				width: '200px',
				render: (text, record) => {
					let arr: any = []
					if (text?.length > 0) {
						arr = JSON.parse(text)
					}
					// 直发函 仅配送类型=工地时展现，展现当前的直发函文件名称，点击可下载；无文件时则展现 /
					return arr?.length > 0 && record?.deliveryType === '2' ?
						<>
							{
								arr?.map((obj: { fileName: string; fileUrl: string }, index: number) => {
									return <span key={index}><Typography.Link onClick={() => downloadFileFromUrl(obj?.fileUrl ?? '', obj?.fileName ?? '')}>{obj?.fileName ?? ''}</Typography.Link></span>
								})
							}
						</> : <>/</>

				}
			},
			{
				title: '发货账仓',
				dataIndex: 'warehouseCode',
				render: (text, record) => {
					return (
						record?.deliveryType === '6' ? <div>{record?.externalWarehouseName ? `${text}-${record?.externalWarehouseName}` : '/'}</div>
							: <div>{text ? (dict?.order_warehouse_info ? `${text}-${dict.order_warehouse_info?.[text]}` : '/') : '/'}</div>
					)

				}
			},
			{ title: '商品数量', align: 'right', dataIndex: 'commodityQty' },
			{ title: '商品体积（m³）', align: 'right', dataIndex: 'commodityVolume' },
			{ title: '总方量（m³）', align: 'right', dataIndex: 'totalCommodityVolume' }
		]
		return <Table columns={columns} rowKey={'id'} dataSource={myprops?.consigneeInfoList} pagination={false} />
	}
	useEffect(() => {
		getProductList()
	}, [tableData.size, tableData.current, detail])

	const getProductList = () => {
		setTableData({ loading: true })
		if (detail?.id) {
			deliveryInfoDetail({ orderDeliveryInfoId: detail?.id, size: tableData.size, page: tableData.current }).then(({ data }) => {
				let filters: { [key: number]: { text: string, value: number } } = {}
				data?.records?.map((val: { status: number }) => {
					filters[val.status] = { text: dict?.order_delivery_detail_status?.[val.status] ?? '', value: val.status }
				})
				setTableData({
					filtersOptions: Object.values(filters),
					data: data.records,
					total: data.total,
					loading: false
				})
			}).catch(() => {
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
	const [expandedRows, setExpandedRows] = useState<number[]>([])
	const handleExpandedRowsChange = (expandedRows: number[]) => {
		tableData?.data?.forEach((item: any) => {
			if (expandedRows.includes(item.id)) {
				item.expand = true
			} else {
				item.expand = false
			}
		})
		setTableData({
			data: tableData?.data
		})
		setExpandedRows(expandedRows)
	}

	return (
		<>
			<TableConfig
				columns={tabColumns(dict, tableData.filtersOptions, handleExpandedRowsChange, detail, listType)}
				rowKey={record => record.id}
				className={modules.expanded_table}
				dataSource={tableData.data}
				loading={tableData.loading}
				tableId={'order-management-info'}
				scroll={{ x: 2100 }}
				expandable={{
					expandedRowKeys: expandedRows,
					onExpand: async (val, record) => {
						handleExpandedRowsChange(val ? [record?.id] : [])
					},
					expandedRowRender,
					rowExpandable: record => record?.consigneeInfoList?.length > 0,
					expandIcon: () => '',
					showExpandColumn: false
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
			></TableConfig>
		</>
	)
}

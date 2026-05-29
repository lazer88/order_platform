import { SchemaBase } from '@/components/form-render'
import { CN_BOOLEAN, ADMIN_BASE_PATH } from '@/const'
import { ColumnsType } from '@shared/deps/antd'
import { Columns } from './interface'
import { DictHandler } from '@/utils/common'
import { Popover } from '@shared/deps/antd'
import { isNumber } from '@shared/deps/lodash'
import { Link } from 'react-router-dom'
import Template from '@/components/template'
import dayjs from '@shared/deps/dayjs'

const order_warehouse_info = await DictHandler('order_warehouse_info')

const warehouseInfo = order_warehouse_info?.map(e => ({
	label: `${e.value}-${e.label}`,
	value: e.value
}))

const properties: SchemaBase = {
	deliveryInfoCode: {
		type: 'string',
		title: '发货单号',
		placeholder: '请输入发货单号',
		rules: CN_BOOLEAN,
		props: {
			allowClear: true,
			maxLength: 20
		}
	},
	financeWarehouseCode: {
		type: 'string',
		title: '发货仓库',
		placeholder: '请选择发货仓库',
		widget: 'select',
		props: {
			allowClear: true,
			options: warehouseInfo
		}
	},
	receiveNameAllLike: {
		type: 'string',
		title: '收货人',
		placeholder: '请输入收货人',
		rules: CN_BOOLEAN,
		props: {
			allowClear: true,
			maxLength: 32
		}
	},
	createdTime: {
		type: 'array',
		title: '创建时间',
		widget: 'dateRangePlus',
		props: {
			allowClear: true,
			cycle: 3,
			cycleUnit: 'month'
		}
	}
}

const columns: ColumnsType<Columns> = [
	{
		width: 60,
		align: 'center',
		title: '序号',
		dataIndex: 'index',
		fixed: 'left',
		render: (value, record, index) => {
			return index + 1
		}
	},
	{
		title: '收货人',
		dataIndex: 'receiveName'
	},
	{
		title: '收货地址',
		dataIndex: 'address'
	},
	{
		title: '发货仓库',
		dataIndex: 'financeWarehouseName'
	},
	{
		title: '实发仓库',
		dataIndex: 'deliverWarehouseName'
	},

	{
		title: '发货单号',
		dataIndex: 'orderDeliveryTrackDTOList',
		render: (value: { id: number; code: number }[]) => {
			const url = '/order-management/delivery/look'
			return (
				value?.map((col, index) => {
					return (
						<div key={index}>
							<Template path={url} fillers={col?.code}>
								<Link to={`${ADMIN_BASE_PATH}${url}`} state={{ id: col?.id, path: url.replace(/\/[^\/]*$/, '') }}>
									{col?.code}
								</Link>
							</Template>
						</div>
					)
				}) ?? '--'
			)
		}
	},
	{
		align: 'right',
		title: '数量',
		dataIndex: 'totalPlanNum'
	},
	{
		align: 'right',
		title: '未排车数量',
		dataIndex: 'notArrangeNum'
	},
	{
		align: 'right',
		width: 160,
		title: '未排车方量（m³）',
		dataIndex: 'notArrangeVolume',
		render: value => {
			return isNumber(value) ? Math.round(value * 100) / 100 : value
		}
	},
	{
		align: 'right',
		title: '缺少方量（m³）',
		dataIndex: 'lackVolume',
		render: value => {
			return isNumber(value) ? Math.round(value * 100) / 100 : value
		}
	},
	{
		align: 'right',
		title: '已排车数量',
		dataIndex: 'arrangeNum'
	},
	{
		align: 'right',
		title: '已发数量',
		dataIndex: 'shippedQtySum'
	},
	{
		align: 'right',
		title: '已签收数量',
		dataIndex: 'signedQtySum'
	},
	{
		title: '创建时间',
		dataIndex: 'createdTime',
		width: 180,
		sorter: (a, b) => a.createdTime! - b.createdTime!,
		render: text => {
			return text ? dayjs(text).format('YYYY-MM-DD HH:mm:ss') : '--'
		}
	}
]
export { properties, columns }

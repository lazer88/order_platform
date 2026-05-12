import { Tooltip } from 'antd'
import type { ColumnsType } from 'antd/es/table'

export const getColumns = (): ColumnsType<any> => [
	{
		title: '序号',
		dataIndex: 'index',
		render: (text, record, index) => index + 1,
		width: 60,
	},
	{
		title: '发货计划明细行号',
		dataIndex: 'code',
		width: 180,
		ellipsis: true,
		render: (text) => (
			<Tooltip placement="topLeft" title={text}>
				{text || '--'}
			</Tooltip>
		),
	},
	{
		title: 'OMS订单行号',
		dataIndex: 'omsOrderItemCode',
		width: 180,
		ellipsis: true,
		render: (text) => (
			<Tooltip placement="topLeft" title={text}>
				{text || '--'}
			</Tooltip>
		),
	},
	{
		title: '商品型号',
		dataIndex: 'commodityModel',
		width: 140,
		ellipsis: true,
		render: (text) => (
			<Tooltip placement="topLeft" title={text}>
				{text || '--'}
			</Tooltip>
		),
	},
	{
		title: '商品编码',
		dataIndex: 'commodityCode',
		width: 150,
		ellipsis: true,
		render: (text) => (
			<Tooltip placement="topLeft" title={text}>
				{text || '--'}
			</Tooltip>
		),
	},
	{
		title: '实际发货数量',
		dataIndex: 'shippedQty',
		width: 120,
	},
	{
		title: '推送状态',
		dataIndex: 'isPushedKingdeeErp',
		width: 100,
		render: (val) => (val === true ? '已推送' : '未推送'),
	},
]

import { IResponseData } from '@/interface/api'
import commoditySelect from './components/commodity-select'
import invoiceFilling from './components/invoice-filling'
import { ColumnsType } from 'antd/es/table'
import { FailCommodityColumns } from './interface'
import { Popover } from 'antd'
import { setCreateOrderInvoice, setUpdateOrderInvoice } from '@/api/finance/invoicing'

const items = [
	{
		title: '选择商品',
		content: commoditySelect
	},
	{
		title: '填写开票信息',
		content: invoiceFilling
	},
	{
		title: '完成'
	}
]
enum STATUS {
	CREATE = 1,
	UPDATE = 2
}

const TITLE_NAME: Record<string, string> = {
	[STATUS.CREATE]: '新增',
	[STATUS.UPDATE]: '编辑'
}

const request: Record<string, <T = any>(data: object) => Promise<IResponseData<T>>> = {
	[STATUS.CREATE]: setCreateOrderInvoice,
	[STATUS.UPDATE]: setUpdateOrderInvoice
}

const failColumns: ColumnsType<Partial<FailCommodityColumns>> = [
	{
		width: 70,
		align: 'center',
		title: '序号',
		render: (text, record, index) => index + 1
	},
	{
		title: '发货单号',
		dataIndex: 'deliveryInfoCode'
	},
	{
		title: '商品型号',
		dataIndex: 'commodityModel',
		ellipsis: {
			showTitle: true
		},
		render: value => {
			return (
				<Popover content={value} placement="topLeft">
					{value || '--'}
				</Popover>
			)
		}
	},
	{
		title: '商品编码',
		dataIndex: 'commodityCode'
	},
	{
		title: '生产用编码',
		dataIndex: 'productionCode'
	},
	{
		title: '批次号',
		dataIndex: 'batchNum'
	},
	{
		title: '失败原因',
		dataIndex: 'failReason'
	}
]

export { items, STATUS, TITLE_NAME, request, failColumns }

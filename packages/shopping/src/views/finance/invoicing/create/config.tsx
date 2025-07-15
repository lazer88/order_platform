import { ColumnsType } from '@shared/deps/antd'
import { FailCommodityColumns } from './interface'
import { setCreateOrderInvoice, setUpdateOrderInvoice } from '@/api/finance/invoicing'
import { IResponseData } from '@/interface/api'
import { Popover } from '@shared/deps/antd'

enum CURRENT {
	SELECT_COMMODITY = 0,
	INVOICING_INFO = 1
}

const statusMap: Record<string, string> = {
	create: '新增',
	update: '保存'
}

const request: Record<string, <T = any>(data: object) => Promise<IResponseData<T>>> = {
	create: setCreateOrderInvoice,
	update: setUpdateOrderInvoice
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

export { CURRENT, statusMap, request, failColumns }

import { toPrice } from '@/utils/common'
import { ColumnsType } from '@shared/deps/antd'
import { Columns } from './interface'
import { Popover, Typography } from '@shared/deps/antd'
import { dict } from '../config'
import Template from '@/components/template'
import themeConfigToken from '@/const/theme-config-token'

const columns: ColumnsType<Partial<Columns>> = [
	{
		fixed: 'left',
		align: 'center',
		width: 80,
		title: '序号',
		render: (_, record, index) => {
			return index + 1
		}
	},
	{
		title: '订单号',
		dataIndex: 'orderInfoCode'
	},
	{
		title: '订单类型',
		dataIndex: 'orderType',
		render: value => {
			return dict.order_type?.[value]
		}
	},
	{
		title: '商品编码',
		dataIndex: 'commodityCode'
	},
	{
		title: '商品型号',
		dataIndex: 'commodityModel'
	},
	{
		title: '生产用编码',
		dataIndex: 'productionCode',
		render: value => {
			return value || '--'
		}
	},
	{
		align: 'right',
		title: '预估价格（元）',
		dataIndex: 'estimatedPrice',
		render: value => {
			return (
				<Template open={!!value} fillers={'--'}>
					<Typography.Text type="warning" strong>
						¥ {toPrice(value)}
					</Typography.Text>
				</Template>
			)
		}
	},
	{
		align: 'right',
		title: '正式价格（元）',
		dataIndex: 'officialPrice',
		render: value => {
			return (
				<Template open={!!value} fillers={'--'}>
					<Typography.Text type="warning" strong>
						¥ {toPrice(value)}
					</Typography.Text>
				</Template>
			)
		}
	},
	{
		title: '价格类型',
		dataIndex: 'priceType',
		ellipsis: {
			showTitle: true
		},
		render: value => {
			return (
				<Popover content={value} placement="topLeft">
					{value}
				</Popover>
			)
		}
	},
	{
		width: 120,
		align: 'right',
		title: '数量',
		dataIndex: 'commodityQty'
	}
]

const { colorWarning, colorSuccess, colorPrimary, colorError } = themeConfigToken

const refundAdjustmentStatusColorMap: Record<string, string> = {
	37: colorSuccess,
	138: colorWarning,
	139: colorPrimary
}

const transactionBillStatusColorMap: Record<string, string> = {
	'145': colorWarning,
	'146': colorSuccess,
	'147': colorError,
	'148': colorPrimary,
	'149': colorPrimary,
	'150': colorWarning,
	'151': colorSuccess,
	'152': colorError,
	'153': colorPrimary,
	'154': colorSuccess,
	'155': colorError,
	'156': colorPrimary,
	'157': colorSuccess,
	'158': colorError,
	'159': colorPrimary,
	'160': colorPrimary,
	'161': colorWarning,
	'162': colorWarning,
	'164': colorPrimary
}

export { dict, refundAdjustmentStatusColorMap, columns, transactionBillStatusColorMap }

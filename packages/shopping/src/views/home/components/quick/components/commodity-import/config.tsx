import { ColumnsType } from '@shared/deps/antd'
import { FailCommodity } from './interface'
import { DictHandler } from '@/utils'
import { ObjectStructure } from '@/utils/dict.handler'
import { Popover } from '@shared/deps/antd'

const keys = `commodity_price_type,commodity_sale_type,commodity_attribute,global_business_classification`

const dict = await DictHandler(keys, {
	structure: ObjectStructure
})

const failCommodityColumns: ColumnsType<Partial<FailCommodity>> = [
	{
		title: '商品型号/商品编码',
		dataIndex: 'commodityStr',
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
		width: 180,
		title: '失败原因',
		dataIndex: 'failReason'
	}
]

export { dict, failCommodityColumns }

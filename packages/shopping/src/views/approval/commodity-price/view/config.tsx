import { Schema } from '@/components/form-render'
import { getDictInfo } from '@/utils'
import { showStringByLength } from '@/utils/common'
import { ObjectMapStructure } from '@/utils/dict.handler'
import { ColumnsType } from '@shared/deps/antd'
import { ICustomerTable } from './interface'

const dict = await getDictInfo(
	'commodity_price_type,commodity_price_status,commodity_price_adjust_status,commodity_price_adjust_detail_type_drop_down_data,commodity_product_line_value,commodity_price_adjust_detail_type,commodity_price_num_config,commodity_price_specified_type_config,commodity_price_customer_scope_config',
	false,
	ObjectMapStructure
)

//  价格表类型
const PRICE_TYPE_NAME: Record<number, string> = {
	1: '基准价格表',
	2: '政策价格表',
	3: '指定价格表'
}

//  商品列表搜索表单
const getSchema = (cateOptions: any) => {
	const schema: Schema = {
		categoryIdList: {
			title: '商品类目',
			type: 'array',
			widget: 'cascader',
			cellSpan: 2,
			placeholder: '请选择商品类目',
			props: {
				multiple: true,
				fieldNames: {
					label: 'name',
					value: 'id',
					children: 'children'
				},
				options: cateOptions,
				style: { width: '100%' },
				showCheckedStrategy: 'SHOW_CHILD',
				maxTagCount: 'responsive',
				displayRender: (label: string[]) => label.join('/'),
			}
		},
		model: {
			title: '型号',
			type: 'string',
			placeholder: '请输入型号'
		},
		code: {
			title: '商品编码',
			type: 'string',
			placeholder: '请输入商品编码'
		}
	}
	return schema
}

//  客户范围列表
const customerColumns: ColumnsType<ICustomerTable> = [
	{
		title: '序号',
		render: (text: string, record: ICustomerTable, index: number) => <>{index + 1}</>
	},
	{
		title: '客户名称',
		dataIndex: 'channelOutletsName',
		render: (text: string) => <>{showStringByLength(text, 12)}</>
	}
]

export { dict, PRICE_TYPE_NAME, getSchema, customerColumns }

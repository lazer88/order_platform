import { TabsProps } from '@shared/deps/antd'
import { SingleValueType } from 'rc-cascader/lib/Cascader'

interface StateProps {
	classification: SingleValueType[]
	tabValue: string
}

const items: TabsProps['items'] = [
	{
		label: '首页',
		key: '1'
	},
	{
		label: '浏览采购',
		key: '2'
	},
	{
		label: '批量下单',
		key: '3'
	},
	{
		label: '合同下单',
		key: '4'
	},
	{
		label: '代客下单',
		key: '5'
	},
	{
		label: '月计划下单',
		key: '6'
	}
]

export { items }

export type { StateProps }

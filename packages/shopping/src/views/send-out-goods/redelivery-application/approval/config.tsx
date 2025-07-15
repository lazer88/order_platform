import { ColumnsType } from '@shared/deps/antd'
import { NoRedevelopmentQty, RedevelopmentFail } from './interface'

const noRedevelopmentQtyColumns: ColumnsType<Partial<NoRedevelopmentQty>> = [
	{
		width: 70,
		align: 'center',
		title: '序号',
		render: (text, record, index) => index + 1
	},
	{
		title: '发货计划明细行号',
		dataIndex: 'deliveryPlanItemCode'
	},
	{
		title: '可申请数量',
		dataIndex: 'canApplyQty'
	},
	{
		title: '本次申请数量',
		dataIndex: 'currentApplyQty'
	}
]

const redevelopmentFailListColumns: ColumnsType<Partial<RedevelopmentFail>> = [
	{
		width: 70,
		align: 'center',
		title: '序号',
		render: (text, record, index) => index + 1
	},
	{
		title: '发货计划明细行号',
		dataIndex: 'deliveryPlanItemCode'
	},
	{
		title: '错误描述',
		dataIndex: 'failMsg'
	}
]

export { noRedevelopmentQtyColumns, redevelopmentFailListColumns }

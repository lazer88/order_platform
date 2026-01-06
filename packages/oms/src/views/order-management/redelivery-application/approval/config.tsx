import { ColumnsType } from '@shared/deps/antd'
import { ErrorErpCode, NoRedevelopmentQty, RedevelopmentFail } from './interface'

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

const errorErpCodeColumns: ColumnsType<Partial<ErrorErpCode>> = [
	{
		width: 70,
		align: 'center',
		title: '序号',
		render: (text, record, index) => index + 1
	},
	{
		title: '发货计划明细行号',
		dataIndex: 'code'
	},
	{
		title: '改发申请单状态',
		render: () => {
			return '未开出销售单'
		}
	}
]

const errorWarehouseCodeColumns: ColumnsType<Partial<ErrorErpCode>> = [
	{
		width: 70,
		align: 'center',
		title: '序号',
		render: (text, record, index) => index + 1
	},
	{
		title: '发货计划明细行号',
		dataIndex: 'deliveryPlanItemCode'
	}
]

export { noRedevelopmentQtyColumns, redevelopmentFailListColumns, errorErpCodeColumns, errorWarehouseCodeColumns }

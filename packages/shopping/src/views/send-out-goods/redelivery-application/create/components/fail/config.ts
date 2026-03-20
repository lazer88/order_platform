import { ColumnsType } from '@shared/deps/antd'
import { dict } from '../../config'
import { FailCommodityColumns } from './interface'

const commodityQtyErrorColumns: ColumnsType<{}> = [
	{
		width: 70,
		align: 'center',
		title: '序号',
		render: (_, record, index) => index + 1
	},
	{
		dataIndex: 'code',
		title: '发货计划明细行行号'
	},
	{
		dataIndex: 'canApplyQty',
		title: '可申请数量'
	},
	{
		dataIndex: 'applyQty',
		title: '本次申请数量'
	}
]

const commodityStatusErrorColumns: ColumnsType<{}> = [
	{
		width: 70,
		align: 'center',
		title: '序号',
		render: (_, record, index) => index + 1
	},
	{
		dataIndex: 'code',
		title: '发货计划明细行行号'
	},
	{
		dataIndex: 'applyCode',
		title: '改发申请单号'
	},
	{
		dataIndex: 'redevelopmentStatus',
		title: '改发申请单状态',
		render: value => {
			return dict.order_delivery_info_redevelopment_status?.[value]
		}
	}
]

const notExistColumns: ColumnsType<{}> = [
	{
		width: 70,
		align: 'center',
		title: '序号',
		render: (_, record, index) => index + 1
	},
	{
		dataIndex: 'code',
		title: '发货计划明细行行号'
	},
	{
		dataIndex: 'applyQty',
		title: '本次申请数量'
	}
]

const errorErpCodeColumns: ColumnsType<Partial<FailCommodityColumns>> = [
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

const sameWaybillInfoColumns: ColumnsType<{}> = [
	{
		width: 70,
		align: 'center',
		title: '序号',
		render: (text, record, index) => index + 1
	},
	{
		title: '发货计划明细行号',
		dataIndex: 'code'
	}
]

const errorDeliveryTypeColumns: ColumnsType<{}> = [
	{
		width: 70,
		align: 'center',
		title: '序号',
		render: (text, record, index) => index + 1
	},
	{
		title: '订单号',
		dataIndex: 'orderInfoCode'
	},
	{
		title: '商品型号',
		dataIndex: 'commodityModel'
	},
	{
		title: '失败原因',
		dataIndex: 'failReason'
	}
]

export {
	commodityQtyErrorColumns,
	commodityStatusErrorColumns,
	notExistColumns,
	errorErpCodeColumns,
	sameWaybillInfoColumns,
	errorDeliveryTypeColumns
}

import { Schema } from '@/components/form-render'
import { CN_BOOLEAN, CN_RULES_BOOLEAN } from '@/const'
import DictHandler, { ObjectMapStructure } from '@/utils/dict.handler'
import { ColumnsType } from '@shared/deps/antd'
import { Columns, Params } from './interface'
import { Popover } from '@shared/deps/antd'
import dayjs from '@shared/deps/dayjs'
import _ from '@shared/deps/lodash'

const dict = await DictHandler('order_warehouse_info,order_type,order_status', { structure: ObjectMapStructure })

const defaltValue: Partial<{ orderTime: string[]; ofbp?: string }> = {
    orderTime: [`${dayjs().subtract(6, 'month').format('YYYY-MM-DD')} 00:00:00`, `${dayjs().endOf('day').format('YYYY-MM-DD')} 23:59:59`]
}

const formInputList = (
    cateOptions: {
        name: string
        id: string
    }[], 
): Record<string, Schema> => ({
    merchantNameAllLike:{
        type: 'string',
        title: '商家名称',
		max: 255,
		placeholder: '请输入商家名称',
		// rules: CN_RULES_BOOLEAN,
		props: {
			allowClear: true
		}
    },
	// categoryIdList: {
    //     title: '类目',
    //     // widget: 'cascader',
    //     type: 'array',
    //     placeholder: '请选择',
    //     widget: 'productRange',
    //     props: {
    //         allowClear: true,
    //     }
    // },
	categoryIdList: {
		type: 'array',
		title: '类目',
		placeholder: '请选择',
		widget: 'cascader',
		props: {
			multiple: true,
			showCheckedStrategy: 'SHOW_CHILD',
			options: cateOptions,
			fieldNames: { label: 'name', value: 'id' },
			style: { width: '100%' },
			// maxTagCount: 'responsive',
			displayRender: (label: string[]) => label.join('/'),
			alloewClear: true
		}
	},
	productModelAllLike: {
		title: '商品型号',
		type: 'string',
		max: 32,
		placeholder: '请输入型号'
	},
	createdByNameAllLike: {
		type: 'string',
		title: '创建人',
		max: 12,
		placeholder: '请输入创建人',
		// rules: CN_RULES_BOOLEAN,
		props: {
			allowClear: true
		}
	},
	createdTime: {
		title: '创建时间',
		type: 'array',
		widget: 'dateRange',
		rules: [
			{
				validator: (_, value) => {
					if (value) {
						const startTime = new Date(value[0]).getTime()
						const endTime = new Date(value[1]).getTime()
						const n = 1000 * 60 * 60 * 24 * 365
						return n > Math.abs(startTime - endTime)
					}
					return true
				},
				message: '日期跨度最大为12个月'
			}
		],
	}
})

// 分页默认配置
const pagination: Params = { page: 1, size: 20 }

const columns: ColumnsType<Columns> = [
	{
		width: 70,
		fixed: 'left',
		title: '序号',
		dataIndex: 'index',
		render: (value, record, index) => {
			return index + 1
		}
	},
	{
		width: 220,
		title: '提货单号',
		dataIndex: 'pickupOrderNo',
		render: value => value ? value : '--'
	},
	{
		width: 250,
		title: '商家代码',
		dataIndex: 'merchantCode',
		render: value => value ? value : '--'
	},
	{
		width: 300,
		title: '商家名称',
		dataIndex: 'merchantName',
		render: value => value ? value : '--'
	},
	{
		width: 220,
		title: '产品系列',
		dataIndex: 'productSeries',
		render: value => value ? value : '--'
	},
	{
		width: 150,
		title: '产品型号',
		dataIndex: 'productModel',
		render: value => value ? value : '--'
	},
	{
		width: 150,
		title: '物料编码',
		dataIndex: 'materialCode',
		render: value => value ? value : '--'
	},
	{
		width: 100,
		title: '数量',
		dataIndex: 'quantity',
		render: value => value ? value : '--'
	},
	{
		width: 120,
		title: '价格（元）',
		dataIndex: 'price',
        render: value => value ? value : '--'
	},
	{
		// width: 100,
		title: '创建时间',
		dataIndex: 'createdTime',
		render: value => value ? dayjs(value).format('YYYY-MM-DD HH:mm:ss') : '--'
	},
	// {
	// 	width: 180,
	// 	title: '发货单单号',
	// 	dataIndex: 'orderDeliveryInfoCodeList',
	// 	render: value => {
	// 		const endValue = value?.length > 0 ? value.join(', ') : ''
	// 		return <Popover content={endValue} placement="topLeft">
	// 		{endValue || '--'}
	// 	</Popover>
	// 	}
	// },
]

export { pagination, columns, formInputList }

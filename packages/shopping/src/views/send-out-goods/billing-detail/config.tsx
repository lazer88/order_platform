import { Schema } from '@/components/form-render'
import { CN_BOOLEAN } from '@/const'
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
    customerList: {
        label: string
        value: string
    }[], 
    customerType?: number | string
): Record<string, Schema> => ({
    ofbp:{
        type: 'string',
        title: '订单客户',
        placeholder: '请选择订单客户',
        // widget: 'treeSelect',
        widget: 'select',
        // required: true,
        hidden: customerType !== 1,
        defaultValue: customerList?.[0]?.value,
        props: {
            // allowClear: true,
            // showSearch: true,
            options: customerList,
            // fieldNames: {
            //     value: 'ofbp',
            //     label: `customerName`,
            //     // children: 'children' 
            // },
            // treeNodeFilterProp: 'name',
            // popupMatchSelectWidth: false,
            // treeData: rootOrgTree
        }
    },
    orderTime: {
        type: 'array',
        title: '订单日期',
        widget: 'dateRangePlus',
        defaultValue: defaltValue?.orderTime,
        props: {
            // allowClear: true,
            cycle: 2,
            cycleUnit: 'year'
        }
    },
    item: {
        type: 'string',
        title: '商品编码',
        placeholder: '请输入商品编码',
        rules: CN_BOOLEAN,
        props: {
            allowClear: true,
            maxLength: 32
        }
    },
    orno: {
        type: 'string',
        title: '销售单号',
        placeholder: '请输入销售单号',
        rules: [{
            validator: (_: object, value: string) => {
                return !value || (!!value && !(/[^0-9]/.test(value)) && value.length === 9)
            }
                    ,
			message: '请输入9位数字'
		}, ...CN_BOOLEAN],
        props: {
            allowClear: true,
            maxLength: 9,
        },
    },
	itemNameAllLike: {
		type: 'string',
		title: '商品型号',
		placeholder: '请输入商品型号',
		// span: 7,
		props: {
			allowClear: true,
			maxLength: 32
		}
	},
	vehicleLicenseNoAllLike: {
		type: 'string',
		title: '车牌号',
		placeholder: '请输入车牌号',
		// span: 7,
		props: {
			allowClear: true,
			maxLength: 12
		}
	},
	orderDeliveryInfoCodeAllLike: {
		type: 'string',
		title: '发货单号',
		placeholder: '请输入发货单号',
		// span: 7,
		props: {
			allowClear: true,
			maxLength: 20
		}
	},
	warehouseCode: {
		type: 'string',
		title: '发货基地',
		placeholder: '请选择发货基地',
		widget: 'select',
		// span: 7,
		props: {
			allowClear: true,
			options: dict?.map?.order_warehouse_info
		}
	},
	dispatchDate: {
        type: 'array',
        title: '派单日期',
        widget: 'dateRangePlus',
        props: {
            allowClear: true,
            // cycle: 2,
            // cycleUnit: 'year'
        }
    },
	inputTime: {
        type: 'array',
        title: '出厂日期',
        widget: 'dateRangePlus',
        props: {
            allowClear: true,
            // cycle: 2,
            // cycleUnit: 'year'
        }
    },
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
		width: 120,
		title: '客户代码',
		dataIndex: 'ofbp',
		render: value => value ? value : '--'
	},
	{
		width: 250,
		title: '客户名称',
		dataIndex: 'ofbp_seak',
		render: value => value ? value : '--'
	},
	{
		width: 180,
		title: '物料代码',
		dataIndex: 'item',
		render: value => value ? value : '--'
	},
	{
		width: 180,
		title: '物料名称',
		dataIndex: 'item_dsca',
		render: value => value ? value : '--'
	},
	{
		width: 100,
		title: '订货数量',
		dataIndex: 'qoor',
		render: value => value ? value : '--'
	},
	{
		width: 100,
		title: '交货数量',
		dataIndex: 'didl',
		render: value => value ? value : '--'
	},
	{
		width: 120,
		title: '交货日期',
		dataIndex: 'dldt',
		render: value => value ? dayjs(value).format('YYYY-MM-DD HH:mm:ss') : '--'
	},
	{
		width: 180,
		title: '销售订单',
		dataIndex: 'pono',
		render: value => value ? value : '--'
		// dataIndex: 'orno',
        // render: (value, record) => {
        //     return `${record?.orno}/${record?.pono}/${record?.sqnb}`
        // }
	},
	{
		width: 120,
		title: '销售订单类型',
		dataIndex: 'sotp',
		render: value => value ? value : '--'
	},
	{
		width: 180,
		title: '发货单单号',
		dataIndex: 'orderDeliveryInfoCodeList',
		render: value => {
			const endValue = value?.length > 0 ? value.join(', ') : ''
			return <Popover content={endValue} placement="topLeft">
			{endValue || '--'}
		</Popover>
		}
	},
	{
		width: 180,
		title: '参考A',
		dataIndex: 'refa',
		render: value => value ? value : '--'
	},
	{
		width: 180,
		title: '参考B',
		dataIndex: 'refb',
		render: value => value ? value : '--'
	},
	{
		width: 100,
		title: '交货仓',
		dataIndex: 'cwar',
		render: value => (value && dict?.order_warehouse_info?.[value]) ? dict?.order_warehouse_info?.[value] : '--'
	},
	{
		width: 120,
		title: '订单日期',
		dataIndex: 'odat',
		render: value => value ? dayjs(value).format('YYYY-MM-DD HH:mm:ss') : '--'
	},
	{
		width: 120,
		title: '订单参考',
		dataIndex: 'oref',
		render: value => value ? value : '--'
	},
	{
		// width: 120,
		title: '客户订单',
		dataIndex: 'corn',
		render: value => value ? value : '--'
	},
	{
		width: 120,
		title: '凭证总数',
		dataIndex: 'actuDeliverQuantity',
		render: value => value ? value : '--'
	},
	{
		width: 120,
		title: '派单日期',
		dataIndex: 'dispatchDate',
		render: value => value ? dayjs(value).format('YYYY-MM-DD HH:mm:ss') : '--'
	},
	{
		width: 120,
		title: '出厂日期',
		dataIndex: 'inputTime',
		render: value => value ? dayjs(value).format('YYYY-MM-DD HH:mm:ss') : '--'
	},
	{
		width: 120,
		title: '车号',
		dataIndex: 'vehicleLicenseNo',
		render: value => value ? value : '--'
	},
	{
		width: 120,
		title: '单位体积',
		dataIndex: 'itemVolume',
		render: value => value ? value : '--'
	},
]

export { pagination, columns, formInputList }

import { Schema } from '@/components/form-render'
import { ColumnsType, Typography } from '@shared/deps/antd'
import { Columns, GetSchemeProps } from './interface'
import { Popover } from '@shared/deps/antd'
import { DictHandler } from '@/utils'
import { ObjectMapStructure } from '@/utils/dict.handler'
import themeConfigToken from '@/const/theme-config-token'
import dayjs from '@shared/deps/dayjs'
import { CN_BOOLEAN } from '@/const'

const keys = `order_delivery_status,order_product_line,finance_price_application_scene_type,commodity_price_type,order_delivery_detail_status,commodity_price_type,finance_invoice_type,global_bank,order_sale_order_type,finance_invoice_application_category`
const dict = await DictHandler(keys, { structure: ObjectMapStructure, valueToNumber: true })

const getSchema: GetSchemeProps = config => ({
	type: 'object',
	displayType: 'row',
	labelCol: 8,
	fieldCol: 16,
	column: 4,
	colon: false,
	properties: {
		orderCodeLike: {
			type: 'string',
			title: '订单号',
			placeholder: '请输入订单号',
			rules: CN_BOOLEAN,
			props: {
				allowClear: true,
				maxLength: 100
			}
		},
		codeLike: {
			type: 'string',
			title: '发货单号',
			placeholder: '请输入发货单号',
			rules: CN_BOOLEAN,
			props: {
				allowClear: true,
				maxLength: 100
			}
		},
		saleCodeLike: {
			type: 'string',
			title: '销售单号',
			placeholder: '请输入销售单号',
			rules: CN_BOOLEAN,
			props: {
				allowClear: true,
				maxLength: 100
			}
		},
		actualDeliveryTime: {
			type: 'array',
			title: '实际发货时间',
			widget: 'dateRange'
		},
		invoiceCategoryList: {
			type: 'number',
			title: '品类',
			widget: 'select',
			placeholder: '请选择品类',
			props: {
				showSearch: true,
				mode: 'multiple',
				options: dict.map.finance_invoice_application_category
			}
		},
		commodityModelLike: {
			type: 'string',
			title: '型号',
			placeholder: '请输入商品型号',
			rules: CN_BOOLEAN,
			props: {
				allowClear: true,
				maxLength: 100
			}
		},
		commodityCodeLike: {
			type: 'string',
			title: '商品编码',
			placeholder: '请输入商品编码',
			rules: CN_BOOLEAN,
			props: {
				allowClear: true,
				maxLength: 100
			}
		},
		saleOrderTypeList: {
			type: 'array',
			title: '销售订单类型',
			placeholder: '请选择销售订单类型',
			widget: 'select',
			props: {
				allowClear: true,
				mode: 'multiple',
				maxTagCount: 'responsive',
				options: dict.map.order_sale_order_type
			}
		},
		searchBtnPage: {
			type: 'html',
			widget: 'searchBtnPage',
			span: config.fold ? void 0 : 24,
			fieldCol: 24
		}
	}
})

const { colorPrimary, colorError, colorSuccess, colorWarning } = themeConfigToken
const orderDeliveryStatusColorMap: Record<string, string> = {
	17: colorSuccess,
	22: colorPrimary,
	23: colorError,
	24: colorSuccess,
	77: colorWarning,
	80: colorWarning,
	81: '#F3B617',
	82: colorPrimary,
	83: '#F3B617',
	84: colorWarning,
	121: colorPrimary,
	122: colorPrimary,
	123: colorPrimary,
	163: colorWarning
}
const orderDeliveryDetailStatusColorMap: Record<string, string> = {
	73: colorWarning,
	81: '#F3B617',
	82: colorWarning,
	83: '#F3B617',
	133: colorPrimary,
	134: colorPrimary,
	135: colorWarning,
	136: '#F3B617',
	137: colorSuccess,
	142: colorPrimary,
	143: colorPrimary
}

const columns: ColumnsType<Partial<Columns>> = [
	{
		fixed: 'left',
		width: 60,
		title: '序号',
		render: (value, record, index) => index + 1
	},
	{
		title: '注意',
		dataIndex: 'attention',
		render: (_, record) => {
			const { priceApplicationNature, deliveryRefundSupplementStatus } = record
			const attention =
				!!priceApplicationNature &&
				priceApplicationNature === 2 &&
				!!deliveryRefundSupplementStatus &&
				deliveryRefundSupplementStatus !== 137
			return attention ? (
				<Typography.Text type="danger">需在【发货单】处理【退补】后才能开票</Typography.Text>
			) : (
				'--'
			)
		}
	},
	{
		title: '客户名称',
		dataIndex: 'customerName',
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
		width: 170,
		title: '订单号',
		dataIndex: 'orderInfoCode'
	},
	{
		width: 180,
		title: '订单创建时间',
		dataIndex: 'orderInfoCreatedTime',
		render: value => {
			return value ? dayjs(value).format('YYYY-MM-DD HH:mm:ss') : '--'
		}
	},
	{
		title: '设备运达地点',
		dataIndex: 'equipmentDeliveryAddress',
		render: value => {
			const { provinceName } = value ?? {}
			return provinceName ?? '--'
		}
	},
	{
		width: 170,
		title: '发货单号',
		dataIndex: 'orderDeliveryInfoCode'
	},
	{
		width: 180,
		title: '发货单创建时间',
		dataIndex: 'deliveryInfoCreatedTime',
		render: value => {
			return value ? dayjs(value).format('YYYY-MM-DD HH:mm:ss') : '--'
		}
	},
	{
		width: 180,
		title: '支付时间',
		dataIndex: 'paymentTime',
		render: value => {
			return value ? dayjs(value).format('YYYY-MM-DD HH:mm:ss') : '--'
		}
	},
	{
		title: '发货单状态',
		dataIndex: 'deliveryStatus',
		render: value => {
			return (
				<span style={{ fontWeight: 'bold', color: orderDeliveryStatusColorMap[value] }}>
					{dict.order_delivery_status?.[value]}
				</span>
			)
		}
	},
	{
		title: '项目名称',
		dataIndex: 'projectName',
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
		title: '项目编号',
		dataIndex: 'projectCode',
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
		title: '发货单行号',
		dataIndex: 'code',
		render: value => {
			return value || '--'
		}
	},
	{
		title: '发货单行状态',
		dataIndex: 'status',
		render: value => {
			return (
				<span style={{ fontWeight: 'bold', color: orderDeliveryDetailStatusColorMap[value] }}>
					{dict.order_delivery_detail_status?.[value]}
				</span>
			)
		}
	},
	{
		title: '类目',
		dataIndex: 'pathName'
	},
	{
		title: '品类',
		dataIndex: 'invoiceCategory',
		render: value => {
			return dict.finance_invoice_application_category?.[value] || '--'
		}
	},
	{
		title: '型号',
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
		dataIndex: 'productionCode',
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
		title: '单位',
		dataIndex: 'commodityUnit',
		render: value => {
			return value || '--'
		}
	},
	{
		title: '批次号',
		dataIndex: 'batchNum',
		render: value => {
			return value || '--'
		}
	},
	{
		title: '销售单号',
		dataIndex: 'saleCode',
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
		title: '销售订单',
		dataIndex: 'sorderCodeList',
		render: (value: string[]) => {
			return (
				<Popover content={value?.join(',')} placement="topLeft">
					{value?.join(',') || '--'}
				</Popover>
			)
		}
	},
	{
		width: 180,
		title: '实际发货时间',
		dataIndex: 'actualDeliveryTime',
		render: value => {
			return value ? dayjs(value).format('YYYY-MM-DD HH:mm:ss') : '--'
		}
	},
	{
		title: '价格类型',
		dataIndex: 'commodityPriceType',
		ellipsis: {
			showTitle: true
		},
		render: (value, record) => {
			const {
				commodityPrice,
				specifiedPriceName,
				specifiedPriceType,
				sceneType,
				priceApplicationCode,
				deliveryInfoType
			} = record ?? {}
			const config: Record<string, boolean> = {
				0: (commodityPrice === null && deliveryInfoType === 2) || value === null,
				1: !!sceneType,
				2: !!(specifiedPriceName && specifiedPriceType),
				3: value === 1
			}

			const values: Record<string, number | string | undefined> = {
				0: '--',
				1: `${dict?.finance_price_application_scene_type?.[sceneType ?? '']}申请单${
					priceApplicationCode ? ' (' + priceApplicationCode + ') ' : ''
				}`,
				2: `${dict?.commodity_price_type?.[specifiedPriceType ?? '']}
						${specifiedPriceName ? ' (' + specifiedPriceName + ') ' : ''}`,
				3: dict?.commodity_price_type?.[value ?? '']
			}
			const content =
				Object.keys(config)
					.map(key => config[key] && values[key])
					.find(e => e) ?? '--'
			return (
				<Popover content={content} placement="topLeft">
					{content}
				</Popover>
			)
		}
	},
	{
		title: '价格编码',
		dataIndex: 'priceApplicationPriceCode',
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
		align: 'right',
		title: '申请发货数量',
		dataIndex: 'commodityQty'
	},
	{
		align: 'right',
		title: '实际发货数量',
		dataIndex: 'shippedQty'
	},
	{
		align: 'right',
		title: '已下达数量',
		dataIndex: 'releaseQty',
		render: value => {
			return value ?? '--'
		}
	},
	{
		align: 'right',
		title: '已申请开票数量',
		dataIndex: 'appliedInvoicesQty',
		render: value => {
			return value ?? '--'
		}
	}
]

export { dict, getSchema, columns }

import { Form, InputNumber, Popover, Typography } from 'antd'
import { ColumnsType, SummaryProps } from '@/components/table-config/interface'
import { dict } from '../../config'
import dayjs from 'dayjs'
import { toPrice } from '@/utils/common'
import Template from '@/components/template'
import { getOnePlusTaxRate } from '@/utils/finance'
import { Columns, ColumnsMerge } from './interface'
import _ from 'lodash'

const columnsMerge: ColumnsMerge = config => [
	{
		fixed: 'left',
		align: 'center',
		width: 60,
		title: '序号',
		render: (value, record, index) => index + 1
	},
	{
		fixed: 'left',
		width: 120,
		title: '操作',
		render: (value, record, index) => {
			const { actions: Actions } = config
			if (Actions) {
				return <Actions {...record} />
			}
		}
	},
	{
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
		width: 186,
		title: '发货单行号',
		dataIndex: 'code',
		render: value => {
			return value || '--'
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
		render: value => {
			return value || '--'
		}
	},
	{
		width: 160,
		title: '单位',
		dataIndex: 'unit',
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
				typeof value === 'number'
					? Object.keys(config)
							.map(key => config[key] && values[key])
							.find(e => e) ?? '--'
					: value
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
		render: (value, record) => {
			//新增用列表数据priceApplicationPriceCode，编辑回显只有priceCode没有priceApplicationPriceCode
			const priceCode = record.priceApplicationPriceCode || record?.priceCode
			return (
				<Popover content={priceCode} placement="topLeft">
					{priceCode || '--'}
				</Popover>
			)
		}
	},
	{
		align: 'right',
		title: '含税单价（元）',
		dataIndex: 'commodityPrice',
		render: value => {
			return (
				<Typography.Text type="warning" strong>
					¥ {toPrice(value)}
				</Typography.Text>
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
	},
	{
		align: 'right',
		title: '可申请开票数量',
		render: (value, record) => {
			const { commodityQty = 0, releaseQty = 0, appliedInvoicesQty = 0 } = record ?? {}
			if (releaseQty <= commodityQty) {
				return releaseQty - appliedInvoicesQty
			} else if (releaseQty > commodityQty) {
				return commodityQty - appliedInvoicesQty
			}
			return 0
		}
	},
	{
		width: 186,
		align: 'right',
		title: '本次开票数量',
		dataIndex: 'currentInvoiceQuantity',
		required: true,
		render: (value, record, index) => {
			const { commodityQty = 0, releaseQty = 0, appliedInvoicesQty = 0 } = record ?? {}
			const max =
				releaseQty <= commodityQty
					? releaseQty - appliedInvoicesQty
					: releaseQty > commodityQty
					? commodityQty - appliedInvoicesQty
					: 0
			return (
				<Form.Item
					name={['commodityList', index, 'currentInvoiceQuantity']}
					rules={[
						{ required: true, message: '请输入本次开票数量' },
						{ type: 'number', min: 1, max, message: '本次开票数量不能小于1或大于可申请开票数量' }
					]}
				>
					<InputNumber
						placeholder="请输入"
						precision={0}
						min={1}
						disabled={max === 0}
						max={Math.min(max, 99999)}
					/>
				</Form.Item>
			)
		}
	},
	{
		align: 'right',
		title: '本次申请开票金额（元）',
		render: (value, record) => {
			const { commodityPrice = 0, currentInvoiceQuantity = 0 } = record ?? {}
			return (
				<Template open={!!currentInvoiceQuantity} fillers={'--'}>
					<Typography.Text type="warning" strong>
						¥ {toPrice(_.round(commodityPrice * currentInvoiceQuantity, 2))}
					</Typography.Text>
				</Template>
			)
		}
	},
	{
		align: 'right',
		width: 120,
		title: '税率（%）',
		render: () => {
			return '13.00'
		}
	},
	{
		align: 'right',
		title: '税额（元）',
		render: (value, record) => {
			const { commodityPrice = 0, currentInvoiceQuantity = 0 } = record ?? {}
			return (
				<Template open={!!currentInvoiceQuantity} fillers={'--'}>
					<Typography.Text type="warning" strong>
						¥ {toPrice(getOnePlusTaxRate({ price: commodityPrice, qty: currentInvoiceQuantity }))}
					</Typography.Text>
				</Template>
			)
		}
	}
]

const summary: SummaryProps<Partial<Columns>> = [
	{
		title: '序号',
		text: '合计'
	},
	{
		dataIndex: 'currentInvoiceQuantity',
		render: data => {
			return data.reduce((prev, next) => prev + (next.currentInvoiceQuantity ?? 0), 0)
		}
	},
	{
		title: '本次申请开票金额（元）',
		align: 'right',
		render: data => (
			<Typography.Text type="warning" strong>
				¥{' '}
				{toPrice(
					data.reduce((prev, next) => {
						const { commodityPrice = 0, currentInvoiceQuantity = 0 } = next
						return _.round(prev + commodityPrice * currentInvoiceQuantity, 2)
					}, 0)
				)}
			</Typography.Text>
		)
	},
	{
		title: '税额（元）',
		align: 'right',
		render: data => (
			<Typography.Text type="warning" strong>
				¥{' '}
				{toPrice(
					data.reduce((prev, next) => {
						const { commodityPrice = 0, currentInvoiceQuantity = 0 } = next
						return _.round(
							prev +
								getOnePlusTaxRate({
									price: commodityPrice,
									qty: currentInvoiceQuantity
								}),
							2
						)
					}, 0)
				)}
			</Typography.Text>
		)
	}
]

export { columnsMerge, summary }

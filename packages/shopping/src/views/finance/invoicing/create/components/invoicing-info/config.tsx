import { TableRowSelection } from '@shared/deps/antd'
import { Columns } from '../commodity-select/interface'
import { Form, InputNumber, Popover, Table, Typography } from '@shared/deps/antd'
import { Schema, WidgetProps } from '@/components/form-render'
import { dict } from '../commodity-select/config'
import { toPrice } from '@/utils/common'
import Template from '@/components/template'
import React, { useContext } from '@shared/deps/react'
import { FormTableContext } from '@/components/form-render/components/table'
import { getOnePlusTaxRate } from '@/utils/finance'
import { ColumnsType } from '@/components/table-config/interface'
import dayjs from '@shared/deps/dayjs'
import _ from '@shared/deps/lodash'

const Actions: React.FC<{ index: number }> = props => {
	const { onDelete } = useContext(FormTableContext)
	return (
		<Typography.Text type="danger" style={{ cursor: 'pointer' }} onClick={() => onDelete?.(props.index)}>
			删除
		</Typography.Text>
	)
}

const columns: ColumnsType<Columns> = [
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
			return <Actions index={index} />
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
		dataIndex: 'saleCode'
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
			const { commodityPrice, currentInvoiceQuantity } = record ?? {}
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

const schema: (config: {
	sensitive: boolean
	suffix?: React.FC
	rowSelection?: TableRowSelection<any>
}) => Schema = config => {
	const { sensitive, suffix, rowSelection } = config
	return {
		type: 'object',
		column: 3,
		displayType: 'row',
		readOnly: true,
		properties: {
			title_a: {
				type: 'html',
				widget: 'titleBar',
				span: 24,
				readOnly: false,
				props: {
					label: '基本信息'
				}
			},
			customerName: {
				type: 'string',
				title: '购买方'
			},
			supplierName: {
				type: 'string',
				title: '销售方主体'
			},
			applicantName: {
				type: 'string',
				title: '申请人',
				hidden: '{{ formData.applicantName === void 0 }}'
			},
			applicantOwnerOrgPath: {
				type: 'string',
				title: '申请人组织',
				hidden: '{{ formData.applicantOwnerOrgPath === void 0 }}'
			},
			applicationTime: {
				type: 'string',
				title: '申请时间',
				hidden: '{{ !formData.applicationTime }}'
			},
			title_b: {
				type: 'html',
				widget: 'titleBar',
				span: 24,
				readOnly: false,
				props: {
					label: '开票商品'
				}
			},
			commodityList: {
				type: 'array',
				readOnlyWidget: 'table',
				span: 24,
				fieldCol: 24,
				props: {
					columns: columns,
					rowKey: 'id',
					cacheKey: 'commodityList',
					rowSelection,
					summary: [
						{
							title: '序号',
							text: '合计'
						},
						{
							dataIndex: 'currentInvoiceQuantity',
							render: (data: Partial<Columns>[]) => {
								return data.reduce((prev, next) => prev + (next.currentInvoiceQuantity ?? 0), 0)
							}
						},
						{
							title: '本次申请开票金额（元）',
							align: 'right',
							render: (data: Partial<Columns>[]) => (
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

							render: (data: Partial<Columns>[]) => (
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
					],
					scroll: {
						x: 6200,
						y: 360
					}
				}
			},
			title_c: {
				type: 'html',
				widget: 'titleBar',
				span: 24,
				readOnly: false,
				props: {
					label: '开票信息',
					suffix
				}
			},
			type: {
				type: 'number',
				title: '发票类型',
				widget: 'select',
				hidden: '{{ !formData.type }}',
				enum: Object.keys(dict.finance_invoice_type ?? {}).map(Number),
				enumNames: Object.values(dict.finance_invoice_type ?? {}).map(item => item ?? '')
			},
			invoiceTitle: {
				type: 'string',
				title: '发票抬头',
				hidden: '{{ !formData.invoiceTitle }}'
			},
			taxpayerCode: {
				type: 'string',
				title: '纳税人识别号',
				hidden: '{{ !formData.taxpayerCode }}'
			},
			depositBank: {
				type: 'string',
				title: '开户银行',
				widget: 'select',
				enum: Object.keys(dict.global_bank ?? {}).map(Number),
				enumNames: Object.values(dict.global_bank ?? {}).map(item => item ?? ''),
				hidden: '{{ !formData.depositBank }}'
			},
			branchBank: {
				type: 'string',
				title: '所属支行',
				hidden: '{{ !formData.branchBank }}'
			},
			bankAccount: {
				type: 'string',
				title: '银行账号',
				hidden: '{{ !formData.bankAccount }}',
				readOnlyWidget: 'sensitive',
				props: {
					open: sensitive,
					status: 'bankCard'
				}
			},
			registrationAddress: {
				type: 'object',
				title: '注册地址',
				hidden: '{{ !formData.registrationAddress }}',
				readOnlyWidget: 'sensitive',
				props: {
					open: sensitive,
					customHandler: (value?: Partial<{ details: string }>, open?: boolean) => {
						return open ? '****' : value?.details ?? ''
					}
				}
			},
			registrationPhone: {
				type: 'string',
				title: '注册电话',
				hidden: '{{ !formData.registrationPhone }}',
				readOnlyWidget: 'sensitive',
				props: {
					open: sensitive,
					status: 'phoneCode'
				}
			},
			ticketCollector: {
				type: 'string',
				title: '收票人',
				hidden: '{{ ![1, 2].includes(formData.type) }}'
			},
			contactPhone: {
				type: 'string',
				title: '联系电话',
				readOnlyWidget: 'sensitive',
				hidden: '{{ ![1, 2].includes(formData.type) }}',
				props: {
					open: sensitive,
					status: 'phoneCode'
				}
			},
			ticketCollectionAddress: {
				type: 'object',
				title: '收票地址',
				readOnlyWidget: 'sensitive',
				hidden: '{{ ![1, 2].includes(formData.type) }}',
				props: {
					open: sensitive,
					status: 'address'
				}
			},
			qmpty: {
				type: 'html',
				span: 24,
				fieldCol: 24,
				readOnlyWidget: 'empty',
				hidden: '{{ formData.type }}'
			}
		}
	}
}

export { columns, schema }

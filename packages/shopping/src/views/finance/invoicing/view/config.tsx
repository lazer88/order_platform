import themeConfigToken from '@/const/theme-config-token'
import { ColumnsType } from '@shared/deps/antd'
import { Columns } from './interface'
import { Button, Popover, Space, Table, Typography } from '@shared/deps/antd'
import Template from '@/components/template'
import { toPrice } from '@/utils/common'
import { Schema } from '@/components/form-render'
import { dict } from '../create/components/commodity-select/config'
import dayjs from '@shared/deps/dayjs'
import _ from '@shared/deps/lodash'
import React from '@shared/deps/react'
import { getOnePlusTaxRate } from '@/utils/finance'

const { colorPrimary, colorSuccess, colorWarning, colorError } = themeConfigToken
const financeInvoiceApplicationStatusColorMap: Record<string, string> = {
	21: colorWarning,
	22: colorPrimary,
	23: colorError,
	24: colorSuccess
}

const financeInvoiceApplicationInvoiceStatusColorMap: Record<string, string> = {
	175: 'warning',
	176: 'processing',
	177: 'error',
	178: 'success',
	179: 'error'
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
		title: '订单号',
		dataIndex: 'orderInfoCode'
	},
	{
		width: 180,
		title: '订单创建时间',
		dataIndex: 'orderCreatedTime',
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
		dataIndex: 'deliveryCreatedTime',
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
		render: value => {
			return value || '--'
		}
	},
	{
		title: '发货单行号',
		dataIndex: 'deliveryLineCode',
		render: value => {
			return value || '--'
		}
	},
	// {
	// 	title: '类目',
	// 	dataIndex: 'pathName'
	// },
	// {
	// 	title: '品类',
	// 	dataIndex: 'invoiceCategory',
	// 	render: value => {
	// 		return dict.finance_invoice_application_category?.[value] || '--'
	// 	}
	// },
	{
		title: '型号',
		dataIndex: 'commodityModel',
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
		dataIndex: 'saleOrder',
		render: value => {
			return (
				<Popover content={value} placement="topLeft">
					{value || '--'}
				</Popover>
			)
		}
	},
	{
		width: 180,
		title: '实际发货时间',
		dataIndex: 'deliveryTime',
		render: value => {
			return value ? dayjs(value).format('YYYY-MM-DD HH:mm:ss') : '--'
		}
	},
	{
		title: '价格类型',
		dataIndex: 'priceType',
		ellipsis: {
			showTitle: true
		},
		render: (value, record) => {
			return (
				<Popover content={value} placement="topLeft">
					{value || '--'}
				</Popover>
			)
		}
	},
	{
		title: '价格编码',
		dataIndex: 'priceCode',
		render: value => {
			return value || '--'
		}
	},
	{
		align: 'right',
		title: '含税单价（元）',
		dataIndex: 'taxPrice',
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
		dataIndex: 'applyDeliveryQty'
	},
	{
		align: 'right',
		title: '实际发货数量',
		dataIndex: 'shippedQty'
	},
	{
		align: 'right',
		title: '已下达数量',
		dataIndex: 'actualShippedQty'
	},
	{
		align: 'right',
		title: '已申请开票数量',
		// dataIndex: 'applyInvoiceQtyExcludingCurrent'
		dataIndex: 'applyInvoiceQty'
	},
	{
		align: 'right',
		title: '本次开票数量',
		dataIndex: 'currentInvoiceQty'
	},
	{
		align: 'right',
		title: '本次申请开票金额（元）',
		render: (value, record) => {
			const { taxPrice, currentInvoiceQty } = record
			return (
				<Template open={!!currentInvoiceQty} fillers={'--'}>
					<Typography.Text type="warning" strong>
						¥ {toPrice(_.round(taxPrice * currentInvoiceQty, 2))}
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
			const { taxPrice, currentInvoiceQty } = record
			return (
				<Template open={!!currentInvoiceQty} fillers={'--'}>
					<Typography.Text type="warning" strong>
						¥ {toPrice(getOnePlusTaxRate({ price: taxPrice, qty: currentInvoiceQty }))}
					</Typography.Text>
				</Template>
			)
		}
	}
]

const { Summary } = Table
interface SchemaConfig {
	invoiceStatus: number
	invoiceType: number
	download: React.FC<any>
	sensitive: boolean
	suffix?: React.FC
}

const schema: (config: Partial<SchemaConfig>) => Schema = config => {
	const { invoiceStatus, invoiceType, download, sensitive, suffix } = config
	const fail = invoiceStatus !== 178
	const downloadStatus = [3, 4, 5, 6].includes(invoiceType ?? 0)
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
				hidden: fail,
				props: {
					label: '发票信息',
					suffix: downloadStatus ? download : void 0
				}
			},
			invoiceCode: {
				title: '发票代码',
				type: 'string',
				hidden: fail
			},
			invoiceNo: {
				title: '发票号码',
				type: 'string',
				hidden: fail
			},
			invoiceDate: {
				title: '开票日期',
				type: 'string',
				hidden: fail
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
					rowKey: 'deliveryInfoDetailId',
					summary: [
						{
							title: '序号',
							text: '合计'
						},
						{
							dataIndex: 'currentInvoiceQty',
							render: (data: Partial<Columns>[]) => {
								return data.reduce((prev, next) => prev + (next.currentInvoiceQty ?? 0), 0)
							}
						},
						{
							title: '本次申请开票金额（元）',
							render: (data: Partial<Columns>[]) => {
								const total = data.reduce((prev, next) => {
									const { taxPrice = 0, currentInvoiceQty = 0 } = next
									return prev + taxPrice * currentInvoiceQty
								}, 0)
								return (
									<Typography.Text type="warning" strong>
										¥ {toPrice(_.round(total, 2))}
									</Typography.Text>
								)
							}
						},
						{
							title: '税额（元）',
							render: (data: Partial<Columns>[]) => {
								const total = data.reduce((prev, next) => {
									const { taxPrice = 0, currentInvoiceQty = 0 } = next
									return prev + getOnePlusTaxRate({ price: taxPrice, qty: currentInvoiceQty })
								}, 0)
								return (
									<Typography.Text type="warning" strong>
										¥ {toPrice(_.round(total, 2))}
									</Typography.Text>
								)
							}
						}
					],
					scroll: {
						x: 6000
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
				enum: Object.keys(dict.finance_invoice_type ?? {}).map(Number),
				enumNames: Object.values(dict.finance_invoice_type ?? {}).map(item => item ?? '')
			},
			invoiceTitle: {
				type: 'string',
				title: '发票抬头'
			},
			taxpayerCode: {
				type: 'string',
				title: '纳税人识别号'
			},
			depositBank: {
				type: 'string',
				title: '开户银行',
				widget: 'select',
				enum: Object.keys(dict.global_bank ?? {}).map(Number),
				enumNames: Object.values(dict.global_bank ?? {}).map(item => item ?? '')
			},
			branchBank: {
				type: 'string',
				title: '所属支行'
			},
			bankAccount: {
				type: 'string',
				title: '银行账号',
				readOnlyWidget: 'sensitive',
				props: {
					open: sensitive,
					status: 'bankCard'
				}
			},
			registrationAddress: {
				type: 'object',
				title: '注册地址',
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
			}
		}
	}
}

export { financeInvoiceApplicationStatusColorMap, financeInvoiceApplicationInvoiceStatusColorMap, schema }

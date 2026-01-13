import React from '@shared/deps/react'
import { ColumnsType } from '@shared/deps/antd'
import { Columns } from './interface'
import { useBoolean } from '@shared/deps/ahooks'
import type { RefundAdjustmentInfo } from './refund-adjustment-info/interface'
import { Button, Popover, Typography } from '@shared/deps/antd'
import { DictHandler, toPrice } from '@/utils'
import { STRUCTURE } from '@/utils/dict.handler'
import { Schema } from '@/components/form-render'
import themeConfigToken from '@/const/theme-config-token'
import Template from '@/components/template'
import dayjs from '@shared/deps/dayjs'
import _ from '@shared/deps/lodash'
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

const keys = `commodity_price_type,finance_invoice_type,finance_invoice_application_status,finance_invoice_application_invoice_status,global_bank,order_type,order_refund_supplement_status,order_refund_supplement_sub_status,order_refund_supplement_type,order_trade_bill_trade_type,order_trade_bill_trade_status,order_trade_bill_scene,finance_invoice_application_category`
const dict = await DictHandler(keys, { structure: STRUCTURE.OBJECT_MAP })

const ViewBtn: React.FC<Partial<{ onClick: (e?: number) => Promise<void> | undefined }>> = props => {
	const [loading, { toggle }] = useBoolean(false)

	const onClick = () => {
		toggle()
		props.onClick?.()?.then(() => {
			toggle()
		})
	}

	return (
		<Button
			type="link"
			loading={loading}
			onClick={onClick}
			style={{ padding: 0, borderWidth: 0, fontWeight: 'bold' }}
		>
			查看
		</Button>
	)
}

const columns: (
	config: Partial<{ linkStatus: string; onViewRefundPaymentInfo: (e?: number) => Promise<void> }>
) => ColumnsType<Partial<Columns>> = config => {
	const { linkStatus, onViewRefundPaymentInfo } = config
	return [
		{
			fixed: 'left',
			align: 'center',
			width: 60,
			title: '序号',
			render: (value: string, record: Partial<Columns>, index: number) => index + 1
		},
		{
			title: '订单号',
			dataIndex: 'orderInfoCode'
		},
		{
			width: 180,
			title: '订单创建时间',
			dataIndex: 'orderCreatedTime',
			render: (value: string) => {
				return value ? dayjs(value).format('YYYY-MM-DD HH:mm:ss') : '--'
			}
		},
		{
			title: '设备运达地点',
			dataIndex: 'equipmentDeliveryAddress',
			render: (value: Partial<{ provinceName: string }>) => {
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
			render: (value: string) => {
				return value ? dayjs(value).format('YYYY-MM-DD HH:mm:ss') : '--'
			}
		},
		{
			width: 180,
			title: '支付时间',
			dataIndex: 'paymentTime',
			render: (value: string) => {
				return value ? dayjs(value).format('YYYY-MM-DD HH:mm:ss') : '--'
			}
		},
		{
			title: '项目名称',
			dataIndex: 'projectName',
			ellipsis: {
				showTitle: true
			},
			render: (value: string) => {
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
			render: (value: string) => {
				return value || '--'
			}
		},
		{
			title: '发货单行号',
			dataIndex: 'deliveryLineCode',
			render: (value: string) => {
				return value || '--'
			}
		},
		{
			title: '型号',
			dataIndex: 'commodityModel',
			render: (value: string) => {
				return (
					<Popover content={value} placement="topLeft">
						{value || '--'}
					</Popover>
				)
			}
		},
		// {
		// 	title: '类目',
		// 	dataIndex: 'pathName'
		// },
		// {
		// 	title: '品类',
		// 	dataIndex: 'invoiceCategory',
		// 	render: (value: number) => {
		// 		return dict.finance_invoice_application_category?.[value] || '--'
		// 	}
		// },
		{
			title: '商品编码',
			dataIndex: 'commodityCode'
		},
		{
			title: '生产用编码',
			dataIndex: 'productionCode',
			render: (value: string) => {
				return value || '--'
			}
		},
		{
			width: 100,
			title: '单位',
			dataIndex: 'unit',
			render: (value: string) => {
				return value || '--'
			}
		},
		{
			title: '批次号',
			dataIndex: 'batchNum',
			render: (value: string) => {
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
			render: (value: string) => {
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
			render: (value: number) => {
				return value ? dayjs(value).format('YYYY-MM-DD HH:mm:ss') : '--'
			}
		},
		{
			title: '价格类型',
			dataIndex: 'priceType',
			ellipsis: {
				showTitle: true
			},
			render: (value: number) => {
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
			render: (value: string) => {
				return value || '--'
			}
		},
		{
			align: 'right',
			title: '预估单价（元）',
			dataIndex: 'estimatedUnitPrice',
			render: (value: number, record: Partial<Columns>) => {
				return (
					<Template open={record.isEstimatedPriceApplication} fillers={'--'}>
						<Typography.Text type="warning" strong>
							¥ {toPrice(value)}
						</Typography.Text>
					</Template>
				)
			},
			show: linkStatus !== 'view'
		},
		{
			width: 100,
			title: '退补信息',
			dataIndex: 'isEstimatedPriceApplication',
			render: (value: number, record: Partial<Columns>) => {
				const { orderDeliveryInfoId } = record
				return (
					<Template open={!!value} fillers={'--'}>
						<ViewBtn onClick={() => onViewRefundPaymentInfo?.(orderDeliveryInfoId)} />
					</Template>
				)
			},
			show: linkStatus !== 'view'
		},
		{
			align: 'right',
			title: '含税单价（元）',
			dataIndex: 'taxPrice',
			render: (value: number) => {
				return (
					<Typography.Text type="warning" strong>
						¥ {toPrice(value)}
					</Typography.Text>
				)
			}
		},
		{
			align: 'right',
			width: 150,
			title: '申请发货数量',
			dataIndex: 'applyDeliveryQty'
		},
		{
			align: 'right',
			width: 150,
			title: '实际发货数量',
			dataIndex: 'shippedQty'
		},
		{
			align: 'right',
			width: 150,
			title: '已下达数量',
			dataIndex: 'actualShippedQty'
		},
		{
			align: 'right',
			width: 150,
			title: '已申请开票数量',
			// dataIndex: 'applyInvoiceQtyExcludingCurrent',
			dataIndex: 'applyInvoiceQty'
		},
		{
			align: 'right',
			width: 150,
			title: '本次开票数量',
			dataIndex: 'currentInvoiceQty'
		},
		{
			align: 'right',
			title: '本次申请开票金额（元）',
			render: (value: number, record: Partial<Columns>) => {
				const { taxPrice = 0, currentInvoiceQty = 0 } = record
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
			width: 120,
			title: '税率（%）',
			render: () => {
				return '13.00'
			}
		},
		{
			align: 'right',
			title: '税额（元）',
			render: (value: number, record: Partial<Columns>) => {
				const { taxPrice = 0, currentInvoiceQty = 0 } = record
				return (
					<Template open={!!currentInvoiceQty} fillers={'--'}>
						<Typography.Link type="warning" strong>
							¥ {toPrice(getOnePlusTaxRate({ price: taxPrice, qty: currentInvoiceQty }))}
						</Typography.Link>
					</Template>
				)
			}
		},
		{
			align: 'right',
			title: '退补差价（元）',
			render: (value: number, record: Partial<Columns>) => {
				const { taxPrice = 0, estimatedUnitPrice = 0, isEstimatedPriceApplication } = record
				const priceDiffe = _.round(taxPrice - estimatedUnitPrice, 2)
				return (
					<Template open={isEstimatedPriceApplication} fillers={'--'}>
						<Typography.Link type={priceDiffe > 0 ? 'danger' : void 0} strong>
							¥ {priceDiffe > 0 ? '+' : ''}
							{toPrice(priceDiffe)}
						</Typography.Link>
					</Template>
				)
			},
			show: linkStatus !== 'view'
		},
		{
			align: 'right',
			title: '退补金额（元）',
			render: (value: number, record: Partial<Columns>) => {
				const {
					taxPrice = 0,
					currentInvoiceQty = 0,
					estimatedUnitPrice = 0,
					isEstimatedPriceApplication
				} = record
				const priceDiffe = _.round((taxPrice - estimatedUnitPrice) * currentInvoiceQty, 2)
				return (
					<Template open={isEstimatedPriceApplication} fillers={'--'}>
						<Typography.Link type={priceDiffe > 0 ? 'danger' : void 0} strong>
							¥ {priceDiffe > 0 ? '+' : ''}
							{toPrice(priceDiffe)}
						</Typography.Link>
					</Template>
				)
			},
			show: linkStatus !== 'view'
		}
	].filter(item => item.show !== false) as ColumnsType<Partial<Columns>>
}

interface SchemaConfig {
	invoiceStatus: number
	invoiceType: number
	download: React.FC<any>
	sensitive: boolean
	suffix?: React.FC
	linkStatus: string
	onViewRefundPaymentInfo?: (e?: number) => Promise<void>
}

const schema: (config: Partial<SchemaConfig>) => Schema = config => {
	const { sensitive, suffix, invoiceStatus, invoiceType, download, linkStatus, onViewRefundPaymentInfo } = config
	const fail = invoiceStatus !== 178
	const downloadStatus = [3, 4, 5, 6].includes(invoiceType ?? 0)
	const currentColumns = columns({ linkStatus, onViewRefundPaymentInfo })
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
				hidden: fail,
				className: 'read-only'
			},
			invoiceNo: {
				title: '发票号码',
				type: 'string',
				hidden: fail,
				className: 'read-only'
			},
			invoiceDate: {
				title: '开票日期',
				type: 'string',
				hidden: fail,
				className: 'read-only'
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
					columns: currentColumns,
					rowKey: 'deliveryInfoDetailId',
					cacheKey: 'commodityList',
					summary: [
						{
							title: '序号',
							text: '合计'
						},
						{
							dataIndex: 'currentInvoiceQty',
							align: 'right',
							render: (data: Partial<Columns>[]) => {
								return data?.reduce((pre, cur) => pre + (cur.currentInvoiceQty ?? 0), 0)
							}
						},
						{
							title: '本次申请开票金额（元）',
							render: (data: Partial<Columns>[]) => {
								const tool = data?.reduce((pre, cur) => {
									const { currentInvoiceQty = 0, taxPrice = 0 } = cur
									return pre + currentInvoiceQty * taxPrice
								}, 0)
								return (
									<Typography.Text type="warning" strong>
										¥ {toPrice(_.round(tool, 2))}
									</Typography.Text>
								)
							}
						},
						{
							title: '税额（元）',
							render: (data: Partial<Columns>[]) => {
								const tool = data?.reduce((pre, cur) => {
									const { currentInvoiceQty = 0, taxPrice = 0 } = cur
									return pre + getOnePlusTaxRate({ price: taxPrice, qty: currentInvoiceQty })
								}, 0)
								return (
									<Typography.Text type="warning" strong>
										¥ {toPrice(_.round(tool, 2))}
									</Typography.Text>
								)
							}
						},
						{
							title: '退补金额（元）',
							render: (data: Partial<Columns>[]) => {
								const total =
									data?.reduce((pre, cur) => {
										const {
											taxPrice = 0,
											currentInvoiceQty = 0,
											estimatedUnitPrice = 0,
											isEstimatedPriceApplication
										} = cur
										const priceDiffe = _.round(
											(taxPrice - estimatedUnitPrice) * currentInvoiceQty,
											2
										)
										return pre + (isEstimatedPriceApplication ? priceDiffe : 0)
									}, 0) ?? 0
								return (
									<Template open={!!total} fillers={'--'}>
										<Typography.Link type={total > 0 ? 'danger' : void 0} strong>
											¥ {total > 0 ? '+' : ''}
											{toPrice(total ?? 0)}
										</Typography.Link>
									</Template>
								)
							}
						}
					],
					scroll: {
						x: linkStatus !== 'view' ? 6500 : 5200,
						y: 43 * 5
					}
				}
			},
			title_d: {
				type: 'html',
				widget: 'titleBar',
				span: 24,
				readOnly: false,
				hidden: '{{ !formData.refundAdjustmentInfo }}',
				props: {
					label: `{{'退补信息（发货单号：' + (formData.refundAdjustmentInfo?.refundAdjustment?.deliveryInfoCode ?? '') + '）'}}`,
					suffix: (props: any) => {
						const onResetRefundAdjustmentInfo = () => {
							// TODO: 重置退补信息
							props.addons.setValueByPath('refundAdjustmentInfo', void 0)
						}
						return (
							<Typography.Link title={'关闭退补信息'} onClick={onResetRefundAdjustmentInfo}>
								关闭
							</Typography.Link>
						)
					}
				}
			},
			refundAdjustmentInfo: {
				type: 'html',
				readOnlyWidget: 'refundAdjustmentInfo',
				span: 24,
				hidden: '{{ !formData.refundAdjustmentInfo }}',
				fieldCol: 24
			},
			title_c: {
				type: 'html',
				widget: 'titleBar',
				span: 24,
				readOnly: false,
				props: {
					label: '开票信息',
					suffix,
					style: {
						marginTop: 64
					}
				}
			},
			type: {
				type: 'number',
				title: '发票类型',
				widget: 'select',
				enum: Object.keys(dict.finance_invoice_type ?? {}).map(Number),
				enumNames: Object.values(dict.finance_invoice_type ?? {}).map(item => item ?? ''),
				className: 'read-only'
			},
			invoiceTitle: {
				type: 'string',
				title: '发票抬头',
				className: 'read-only'
			},
			taxpayerCode: {
				type: 'string',
				title: '纳税人识别号',
				className: 'read-only'
			},
			depositBank: {
				type: 'string',
				title: '开户银行',
				widget: 'select',
				enum: Object.keys(dict.global_bank ?? {}).map(Number),
				enumNames: Object.values(dict.global_bank ?? {}).map(item => item ?? ''),
				className: 'read-only'
			},
			branchBank: {
				type: 'string',
				title: '所属支行',
				className: 'read-only'
			},
			bankAccount: {
				type: 'string',
				title: '银行账号',
				readOnlyWidget: 'sensitive',
				props: {
					open: sensitive,
					status: 'bankCard'
				},
				className: 'read-only'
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
				},
				className: 'read-only'
			},
			registrationPhone: {
				type: 'string',
				title: '注册电话',
				readOnlyWidget: 'sensitive',
				props: {
					open: sensitive,
					status: 'phoneCode'
				},
				className: 'read-only'
			},
			ticketCollector: {
				type: 'string',
				title: '收票人',
				hidden: '{{ ![1, 2].includes(formData.type) }}',
				className: 'read-only'
			},
			contactPhone: {
				type: 'string',
				title: '联系电话',
				readOnlyWidget: 'sensitive',
				hidden: '{{ ![1, 2].includes(formData.type) }}',
				props: {
					open: sensitive,
					status: 'phoneCode'
				},
				className: 'read-only'
			},
			ticketCollectionAddress: {
				type: 'object',
				title: '收票地址',
				readOnlyWidget: 'sensitive',
				hidden: '{{ ![1, 2].includes(formData.type) }}',
				props: {
					open: sensitive,
					status: 'address'
				},
				className: 'read-only'
			}
		}
	}
}

const refundAdjustmentInfoMap: Record<string, RefundAdjustmentInfo> = {}

export {
	dict,
	financeInvoiceApplicationStatusColorMap,
	financeInvoiceApplicationInvoiceStatusColorMap,
	schema,
	refundAdjustmentInfoMap
}

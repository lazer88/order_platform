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
				readOnlyWidget: 'commodity',
				span: 24,
				fieldCol: 24,
				props: {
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

export { schema }

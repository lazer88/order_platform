import AuthWrapper from '@/components/auth-wrapper'
import { Schema } from '@/components/form-render/interface'
import OverLine from '@/components/overLine'
import themeConfigToken from '@/const/theme-config-token'
import { Button, Dropdown, Popconfirm, Space, Typography } from '@shared/deps/antd'
import { ColumnsType } from '@shared/deps/antd'
import dayjs from '@shared/deps/dayjs'
import { ChangeEvent, useState } from '@shared/deps/react'
import { statusColor } from './detail/components/head'
import { statusColor as cancelStatusColor, refundStatusColor } from '../cancel-order/config'
import { toPrice } from '@/utils/common'
import { getOrderPaymentAccountTypeList } from '@/api/order'

export type orderColumns = {
	orderSource?: number
	customerArchivesId?: number
	processInstanceId?: string
	statusActionList: string[]
	noPriceAvailable: boolean
	id: number
	code?: string //订单号
	order_moeny?: string // 订单金额
	orderType?: string //订单类型
	orderStatus?: number // 状态
	customerName?: number // 客户名称
	createdName?: string // 创建人
	createdTime?: number // 创建时间
	approvalPassTime?: number // 审批通过时间
	totalAmount?: number | null
	isNeedPay?: boolean //订单环节是否需要支付
	reOrder?: boolean
}

// 搜索栏配置
export const schemaSearch = (dict: any, orderType?: string) => {
	const getSpan = (orderType: string) => {
		const obj: Record<string, number> = {
			'3': 12,
			'4': 18
		}
		return obj[orderType] || 6
	}
	const schema: Schema = {
		type: 'object',
		column: 4,
		labelWidth: 100,
		displayType: 'row',
		colon: false,
		properties: {
			orderStatusList: {
				title: '订单状态',
				type: 'array',
				widget: 'select',
				placeholder: '请选择',
				props: {
					allowClear: true,
					mode: 'multiple',
					options: []
				}
			},
			codeLike: {
				type: 'string',
				title: '订单号',
				placeholder: '请输入',
				props: {
					allowClear: true,
					maxLength: 15,
					onInput: (e: ChangeEvent<HTMLInputElement>) => {
						e.target.value = e.target.value.trim()
						return e
					}
				}
			},
			customerName: {
				type: 'string',
				title: '客户名称',
				placeholder: '请输入',
				max: 100,
				props: {
					allowClear: true,
					onInput: (e: ChangeEvent<HTMLInputElement>) => {
						e.target.value = e.target.value.trim()
						return e
					}
				}
			},
			...(orderType === '3'
				? {}
				: {
						projectCodeLike: {
							type: 'string',
							title: '项目编号',
							placeholder: '请输入项目编号',
							max: 32,
							props: {
								allowClear: true
							}
						},
						projectNameLike: {
							type: 'string',
							title: '项目名称',
							placeholder: '请输入项目名称',
							max: 255,
							props: {
								allowClear: true
							}
						},
						pickupMerchantNameLike: {
							type: 'string',
							title: '提货商家',
							placeholder: '请输入提货商家',
							max: 255,
							props: {
								allowClear: true
							}
						}
				  }),
			...(orderType && ['1', '2', '5', '6'].includes(orderType)
				? {
						wpOrderCodeAllLike: {
							type: 'string',
							title: '网批订单号',
							placeholder: '请输入网批订单号',
							max: 20,
							props: {
								allowClear: true
							}
						},
						orderSource: {
							type: 'string',
							title: '订单来源',
							widget: 'select',
							placeholder: '请选择订单来源',
							props: {
								allowClear: true,
								options: dict?.map?.order_source ?? []
							}
						}
				  }
				: {}),
			createdName: {
				type: 'string',
				title: '创建人',
				placeholder: '请输入',
				max: 100,
				props: {
					allowClear: true,
					onInput: (e: ChangeEvent<HTMLInputElement>) => {
						e.target.value = e.target.value.trim()
						return e
					}
				}
			},
			approvalPassTime: {
				type: 'array',
				title: '审批通过时间',
				placeholder: '请输入审批通过时间',
				widget: 'dateRangePlus',
				props: {
					cycle: 12,
					cycleUnit: 'month'
				}
			},
			createdTime: {
				type: 'array',
				title: '创建日期',
				widget: 'dateRange'
			},
			search: {
				span: orderType && getSpan(orderType),
				cellSpan: '6',
				type: 'html',
				widget: 'searchBtnPage'
			}
		}
	}
	return schema
}

// 表格配置
export const tabColumns = (
	{
		seeDetail,
		typeConf,
		goPay
	}: {
		seeDetail: (e: orderColumns) => void
		typeConf: Record<string, any>
		goPay: (key: string, orderId: number) => void
	},
	dict: Record<string, any>,
	orderType: string
) => {
	const [menuItems, setMenuItems] = useState([])

	const handleClickDropMenu = (key: string, orderId: number) => {
		goPay(key, orderId)
	}
	const onOpenChange = (visible: boolean, orderId: number) => {
		if (visible) {
			getOrderPaymentAccountTypeList(orderId).then(({ data }) => {
				const methodArr = data.map((i: { paymentMethod: number; isCanChoose: boolean }) => {
					return {
						label: dict?.finance_wallet_account_type?.[i.paymentMethod],
						key: i.paymentMethod,
						disabled: !i.isCanChoose
					}
				})
				setMenuItems(methodArr)
			})
		}
	}

	const columns: ColumnsType<orderColumns> = [
		{
			title: '序号',
			align: 'center',
			dataIndex: 'id',
			fixed: true,
			width: 70,
			render: (text: string, record: any, index: number) => <>{index + 1}</>
		},
		{
			title: '操作',
			dataIndex: 'operations',
			width: 230,
			fixed: true,
			render: (text: string, record: orderColumns) => {
				return (
					<Space>
						{record?.statusActionList?.map((v, index) => {
							return v === '支付'
								? typeConf[v]?.permission && (
										<Dropdown
											menu={{
												items: menuItems,
												onClick: v => handleClickDropMenu(v.key, record.id)
											}}
											onOpenChange={visible => onOpenChange(visible, record.id)}
										>
											<Typography.Link style={{ color: typeConf[v]?.color }} key={index}>
												支付
											</Typography.Link>
										</Dropdown>
								  )
								: typeConf[v]?.permission &&
										(typeConf[v]?.showPopconfirm ? (
											<Popconfirm
												title="你确定要删除该订单吗？"
												onConfirm={() => typeConf[v]?.func(record)}
												okText="确定"
												cancelText="取消"
											>
												<Typography.Link
													// onClick={e => typeConf[v]?.func(record)}
													style={{ color: typeConf[v]?.color }}
													key={index}
												>
													{v}
												</Typography.Link>
											</Popconfirm>
										) : (
											<Typography.Link
												onClick={e => typeConf[v]?.func(record)}
												style={{ color: typeConf[v]?.color }}
												key={index}
											>
												{v}
											</Typography.Link>
										))
						})}
						{/* <Typography.Link onClick={e => typeConf['再来一单']?.func({ ...record, reOrder: true })}>
							再来一单
						</Typography.Link> */}
					</Space>
				)
			}
		},
		{
			title: '订单号',
			width: 140,
			dataIndex: 'code',
			render: (text: string, record: orderColumns) => (
				<div onClick={() => seeDetail(record)} style={{ color: '#333', cursor: 'pointer' }}>
					{text ? text : '--'}
				</div>
			)
		},
		...(['1', '2', '5', '6'].includes(orderType)
			? ([
					{
						title: '订单来源',
						width: 120,
						dataIndex: 'orderSource',
						render: text => (text ? dict?.order_source?.[text] : '--')
					},
					{
						title: '网批订单号',
						width: 130,
						dataIndex: 'wpOrderCode',
						render: text => (text ? text : '--')
					}
			  ] as ColumnsType<orderColumns>)
			: []),
		{
			title: '订单金额(元)',
			width: 130,
			dataIndex: 'totalAmount',
			align: 'right',
			render: (text: number | null, record: orderColumns) => (
				<div style={{ color: '#f1761c', fontWeight: 600 }}>
					{!record.isNeedPay ? '--' : text == null ? '￥--.--' : <span>￥{toPrice(Number(text))} </span>}
				</div>
			)
		},
		{
			title: '产品线',
			width: 130,
			dataIndex: 'productLine',
			render: (text: string, record: orderColumns) => <div>{text ? dict.order_product_line[text] : '--'}</div>
		},
		{
			title: '订单类型',
			width: 130,
			dataIndex: 'orderType',
			render: (text: string, record: orderColumns) => <div>{text ? dict.order_type[text] : '--'}</div>
		},
		{
			title: '状态',
			width: 120,
			dataIndex: 'orderStatus',
			render: (text: string, record: orderColumns) => (
				<div style={{ color: statusColor(text), fontWeight: 'bold' }}>
					{text ? dict.order_status[text] : '--'}
				</div>
			)
		},
		...(orderType === '3'
			? []
			: ([
					{
						title: '取消状态',
						width: 120,
						dataIndex: 'cancelStatus',
						render: value =>
							value ? (
								<span style={{ color: cancelStatusColor?.[value], fontWeight: '600' }}>
									{dict?.order_cancel_apply_status[value]}
								</span>
							) : (
								'--'
							)
					},
					{
						title: '退款状态',
						width: 120,
						dataIndex: 'refundStatus',
						render: value =>
							value ? (
								<span style={{ color: refundStatusColor?.[value], fontWeight: '600' }}>
									{dict?.order_info_cancel_refund_status[value]}
								</span>
							) : (
								'--'
							)
					},
					{
						title: '项目编号',
						width: 120,
						dataIndex: 'projectCode',
						render: value => (value ? value : '--')
					},
					{
						title: '项目名称',
						width: 120,
						dataIndex: 'projectName',
						render: value => (value ? value : '--')
					},
					{
						title: '提货商家',
						width: 120,
						dataIndex: 'pickupMerchantName',
						render: value => (value ? <OverLine overLine={2}>{value}</OverLine> : '--')
					}
			  ] as ColumnsType<orderColumns>)),
		{
			title: '客户名称',
			width: 130,
			dataIndex: 'customerName',
			render: (text: string, record: orderColumns) => (text ? text : '--')
		},
		{
			title: '审批通过时间',
			width: 165,
			dataIndex: 'approvalPassTime',
			render: (text: string) => (text ? dayjs(text).format('YYYY-MM-DD HH:mm:ss') : '--')
		},
		{
			title: '创建人',
			width: 110,
			dataIndex: 'createdName',
			render: (text: string, record: orderColumns) => (text ? text : '--')
		},
		{
			title: '创建时间',
			width: 210,
			sorter: (a, b) => a.createdTime! - b.createdTime!,
			dataIndex: 'createdTime',
			render: (text: string, record: orderColumns) => (
				<div>{text ? dayjs(text).format('YYYY-MM-DD HH:mm:ss') : '--'}</div>
			)
		}
	]
	return columns
}

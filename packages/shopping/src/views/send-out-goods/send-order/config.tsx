import AuthWrapper from '@/components/auth-wrapper'
import { BASE_PATH, toPath, stripPath } from '@/const'
import { Schema } from '@/components/form-render/interface'
import OverLine from '@/components/overLine'
import themeConfigToken from '@/const/theme-config-token'
import { getBtnJurisdiction, getDictDetails, toPrice } from '@/utils/common'
import { Button, Dropdown, Popover, Space, Tooltip, Typography } from '@shared/deps/antd'
import { ColumnsType } from '@shared/deps/antd'
import dayjs from '@shared/deps/dayjs'
import { ChangeEvent, ReactElement, useState } from '@shared/deps/react'
import { useNavigate } from 'react-router-dom'
import { orederStatusColor } from '@/views/order-center/order/detail/components/head'
import { RangePickerProps } from '@shared/deps/antd'
import { FormDatasColumns } from '@/views/order-center/order/detail/components/common'
import { getDeliveryDetail, sendOrderPaymentCreate } from '@/api/send-out-goods/send-order'
import { TypeDeliveryType } from './add/components/delivery-info/interface'
import { isNumber } from '@shared/deps/lodash'
import { getDeliveryPaymentAccountTypeList } from '@/api/send-out-goods/send-order/add'
import Template from '@/components/template'
import { ObjectMapStructure } from '@/utils/dict.handler'
import { cancelApplyStatusColor, refundStatusColor } from '../cancel-delivery/config'

export type orderColumns = {
	hasPriceVisible?: boolean
	orderInfoDTOList?: any
	id: number
	code: string //发货单号
	orderCodeLike?: string //订单号
	customerName?: string //客户名称
	deliveryStatus?: number // 发货单状态
	commodityQtySum?: number //商品数量
	payableAmount?: string // 商品金额
	plannedDeliveryTime?: number //计划发货时间
	shippedQtySum?: number // 已发数量
	signedQtySum?: number // 已签收数量
	notShippedQtySum?: number // 未发数量
	createdName?: string // 创建人
	createdTime?: number // 创建时间
	statusActionList?: string[] // 按钮
	deliveryInfoType?: number
	isNotNeedToPay?: boolean
	processInstanceId?: number
	cancelProcessInstanceId?: string // 取消发货单审批流程id
}

const dict = await getDictDetails(
	'order_delivery_status,order_delivery_info_type,finance_wallet_account_type,order_type,order_delivery_type,order_delivery_refund_supplement_status,order_delivery_cancel_apply_status,order_delivery_cancel_refund_status,order_delivery_cancel_status,order_source',
	false,
	ObjectMapStructure
)

const deliveryRefundSupplementStatusCode: Record<string, string> = {
	1: '#B0AEB9', //无需退补
	2: '#503FA6', // 待产生退补
	3: '#F03C3C', // 待补款
	4: '#F03C3C', // 待退款
	5: '#45AF2E', // 已补款
	6: '#45AF2E' // 已退款
}

// 收货函状态
export const receiptFileStatusColor: Record<number, string> = {
	1: '#F3B617', // 待上传
	2: '#503FA6', // 审批中
	3: '#F03C3C', // 被驳回
	4: '#45AF2E' // 已确认
}

// 搜索栏配置
export const schemaSearch: Record<string, Schema> = {
	deliveryStatusList: {
		type: 'array',
		title: '发货单状态',
		placeholder: '请选择',
		widget: 'multiSelect',
		props: {
			allowClear: true,

			options: []
		}
	},
	codeLike: {
		type: 'string',
		title: '发货单号',
		placeholder: '请输入',
		props: {
			allowClear: true,
			onInput: (e: ChangeEvent<HTMLInputElement>) => {
				e.target.value = e.target.value.trim()
				return e
			}
		},
		rules: [
			{
				validator: (_: any, value: string) => {
					console.log(value)

					if (value !== undefined && value.length > 15) {
						throw new Error('发货单号长度不能大于15')
					}
					return true
				}
			}
		]
	},
	orderCodeLike: {
		type: 'string',
		title: '订单号',
		placeholder: '请输入',
		props: {
			allowClear: true,
			onInput: (e: ChangeEvent<HTMLInputElement>) => {
				e.target.value = e.target.value.trim()
				return e
			}
		},
		rules: [
			{
				validator: (_: any, value: string) => {
					if (value !== undefined && value.length > 15) {
						throw new Error('订单号长度不能大于15')
					}
					return true
				}
			}
		]
	},
	orderType: {
		type: 'string',
		title: '订单类型',
		placeholder: '请选择',
		widget: 'select',
		props: {
			allowClear: true,
			options: dict.map?.order_type
		}
	},
	customerNameLike: {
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
	plannedDeliveryTime: {
		type: 'array',
		title: '计划发货时间',
		widget: 'dateRange',
		props: {
			allowClear: true
		}
	},
	saleCodeAllLike: {
		type: 'string',
		title: '销售单号',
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
	deliveryType: {
		type: 'string',
		title: '配送类型',
		placeholder: '请选择',
		widget: 'select',
		props: {
			allowClear: true,
			options: dict.map?.order_delivery_type
		}
	},
	refundSupplementStatusList: {
		type: 'array',
		title: '退补状态',
		placeholder: '请选择',
		widget: 'select',
		props: {
			mode: 'multiple',
			allowClear: true,
			options: dict.map?.order_delivery_refund_supplement_status
		}
	},
	search: {
		cellSpan: '4',
		type: 'html',
		span: 18,
		widget: 'searchBtnPage'
	}
}

// 表格配置
export const tabColumns = (
	{
		seeDetail,
		cancelSend,
		cancelApprove,
		goPay,
		openApprovalProgress,
		downLoadSendFile
	}: {
		seeDetail: (e: orderColumns) => void
		cancelSend: (e: orderColumns) => void
		cancelApprove: (e: orderColumns) => void
		goPay: (key: string, deliveryId: number) => void
		openApprovalProgress: (processInstanceId: string) => void
		downLoadSendFile: (e: orderColumns) => void
	},
	dict: Record<string, any>
) => {
	console.log('dict', dict)

	const navigate: any = useNavigate()

	const goOrderDetail = (record: any) => {
		console.log(record)
		navigate(toPath('/order-center/order/detail'), { state: { id: record.id } })
	}
	// const getBtn = (record: orderColumns) => {
	// 	const btnMap: Record<number, ReactElement[]> = {
	// 		1: [
	// 			<Button size="small" type="link" onClick={() => seeDetail(record)}>
	// 				取消订单
	// 			</Button>
	// 		],
	// 		2: []
	// 	}
	// 	return record.deliveryStatus
	// 		? btnMap[record.deliveryStatus]
	// 		: [

	// 		  ]
	// }
	const [menuItems, setMenuItems] = useState([])

	const handleClickDropMenu = (key: string, deliveryId: number) => {
		goPay(key, deliveryId)
	}
	const onOpenChange = (visible: boolean, deliveryId: number) => {
		if (visible) {
			getDeliveryPaymentAccountTypeList(deliveryId).then(({ data }) => {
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

	const getOperate = (record: any): Record<string, { permiss: string; content: JSX.Element }> => {
		return {
			支付: {
				permiss: 'pay',
				content: (
					<Dropdown
						menu={{ items: menuItems, onClick: v => handleClickDropMenu(v.key, record.id) }}
						onOpenChange={visible => onOpenChange(visible, record.id)}
					>
						<Typography.Link>支付</Typography.Link>
					</Dropdown>
				)
			},
			审批: {
				permiss: 'approve',
				content: (
					<Typography.Link
						onClick={() => {
							navigate(toPath('/send-out-goods/send-order/approve'), {
								state: {
									businessKey: record.id,
									processInstanceId: record.processInstanceId,
									path: toPath('/send-out-goods/send-order'),
									processKey: 'order_delivery_info_commercial_receive'
								}
							})
						}}
					>
						审批
					</Typography.Link>
				)
			},
			查看: {
				permiss: 'detail',
				content: (
					<Typography.Link
						onClick={() => {
							seeDetail(record)
						}}
					>
						查看
					</Typography.Link>
				)
			},
			取消发货单: {
				permiss: 'cancel',
				content: (
					<Typography.Link
						style={{ color: 'red' }}
						onClick={() => {
							cancelSend(record)
						}}
					>
						取消发货单
					</Typography.Link>
				)
			},
			取消审批单: {
				permiss: 'cancel-approve',
				content: (
					<Typography.Link
						onClick={() => {
							cancelApprove(record)
						}}
					>
						取消审批单
					</Typography.Link>
				)
			},
			修改发货单: {
				permiss: 'edit',
				content: (
					<Typography.Link
						onClick={async () => {
							navigate(toPath('/send-out-goods/send-order/edit'), {
								state: { deliveryId: record.id }
							})
						}}
					>
						修改发货单
					</Typography.Link>
				)
			},
			审批进度: {
				permiss: 'progress',
				content: (
					<Typography.Link
						onClick={() => {
							openApprovalProgress(record.processInstanceId)
						}}
					>
						审批进度
					</Typography.Link>
				)
			},
			下载厂家发运信息: {
				permiss: 'factory-send-file',
				content: (
					<Typography.Link
						onClick={() => {
							downLoadSendFile(record)
						}}
					>
						下载厂家发运信息
					</Typography.Link>
				)
			}
		}
	}

	const columns: ColumnsType<orderColumns> = [
		{
			title: '序号',
			fixed: 'left',
			align: 'center',
			dataIndex: 'id',
			width: 80,
			render: (text: string, record: any, index: number) => <>{index + 1}</>
		},
		{
			title: '操作',
			dataIndex: 'operations',
			width: 265,
			fixed: 'left',
			render: (text: string, record: orderColumns) => {
				return (
					<Space size={16}>
						{record.statusActionList?.map((i: string, index) => {
							const operate = getOperate(record)?.[i]
							if (operate)
								return (
									<Template
										open={getBtnJurisdiction(`/send-out-goods/send-order/${operate.permiss}`)}
										key={index}
									>
										{operate.content}
									</Template>
								)
						})}
					</Space>
				)
			}
		},
		{
			title: '发货单号',
			width: 160,
			fixed: 'left',
			dataIndex: 'code',
			ellipsis: { showTitle: true },
			render: (text: string, record: orderColumns) => (
				<Popover content={text} placement="topLeft">
					<Typography.Link onClick={() => seeDetail(record)}>{text ? text : '--'}</Typography.Link>
				</Popover>
			)
		},
		{
			title: '订单号',
			width: 160,
			fixed: 'left',
			dataIndex: 'orderInfoDTOList',
			ellipsis: { showTitle: true },
			render: (value: { id: number; code: string }[]) => {
				const content = (
					<Space size={0} split={'，'}>
						{value?.map((col, index) => {
							return (
								<Typography.Link key={index} onClick={() => goOrderDetail(col)}>
									{col.code}
								</Typography.Link>
							)
						}) ?? '--'}
					</Space>
				)

				return (
					<Popover color="#fff" content={<Space direction="vertical">{content}</Space>} placement="topLeft">
						{content}
					</Popover>
				)
			}
		},
		{
			title: '订单类型',
			width: 120,
			dataIndex: 'orderInfoDTOList',
			ellipsis: { showTitle: true },
			render: value => (value?.[0]?.orderType ? dict?.order_type[value?.[0]?.orderType] : '--')
		},
		{
			title: '客户名称',
			width: 140,
			dataIndex: 'customerName',
			ellipsis: { showTitle: true },
			render: (value: string) => {
				return (
					<Popover content={value} placement="topLeft">
						{value ?? '--'}
					</Popover>
				)
			}
		},
		{
			title: '取消状态',
			dataIndex: 'cancelStatus',
			width: 120,
			render: (value, record) => {
				return value ? (
					<div
						style={{
							display: 'flex',
							flexDirection: 'column',
							alignItems: 'center',
							justifyContent: 'center'
						}}
					>
						<span style={{ color: cancelApplyStatusColor?.[value], fontWeight: '600' }}>
							{dict?.order_delivery_cancel_status?.[value]}
						</span>
					</div>
				) : (
					'--'
				)
			}
		},
		// {
		// 	title: '退款状态',
		// 	dataIndex: 'refundStatus',
		// 	render: (value, record) =>
		// 		value ? (
		// 			<div
		// 				style={{
		// 					display: 'flex',
		// 					flexDirection: 'column',
		// 					alignItems: 'center',
		// 					justifyContent: 'center'
		// 				}}
		// 			>
		// 				<span style={{ color: refundStatusColor?.[value], fontWeight: '600' }}>
		// 					{dict?.order_delivery_cancel_refund_status?.[value]}
		// 				</span>
		// 			</div>
		// 		) : (
		// 			'--'
		// 		)
		// },
		{
			title: '收货函状态',
			width: 120,
			dataIndex: 'receiptFileStatus',
			render: (value, record) =>
				value ? (
					<div
						style={{
							display: 'flex',
							flexDirection: 'column',
							alignItems: 'center',
							justifyContent: 'center'
						}}
					>
						<span style={{ color: receiptFileStatusColor?.[value], fontWeight: '600' }}>
							{dict?.order_delivery_receipt_file_status?.[value]}
						</span>
					</div>
				) : (
					'--'
				)
		},
		{
			title: '发货单状态',
			width: 110,
			dataIndex: 'deliveryStatus',
			render: (text: string, record: orderColumns) => (
				<div style={{ color: orederStatusColor(text), fontWeight: 'bold' }}>
					{text ? dict.order_delivery_status[text] : '--'}
				</div>
			)
		},
		{
			title: '退补状态',
			width: 110,
			dataIndex: 'deliveryRefundSupplementStatus',
			render: (text: string, record: orderColumns) => (
				<div style={{ color: deliveryRefundSupplementStatusCode[text], fontWeight: 'bold' }}>
					{text ? dict.order_delivery_refund_supplement_status[text] : '--'}
				</div>
			)
		},
		{
			title: '配送类型',
			width: 110,
			dataIndex: 'deliveryType',
			render: (text: string) => <div>{text ? dict?.order_delivery_type?.[Number(text)] : '--'}</div>
		},
		{
			title: '商品数量',
			width: 100,
			align: 'right',
			dataIndex: 'commodityQtySum',
			render: (text: string, record: orderColumns) => <div>{text ? text : '--'}</div>
		},
		{
			title: '商品金额(元)',
			width: 130,
			dataIndex: 'totalAmount',
			align: 'right',
			render: (text: number, record: orderColumns) => {
				const num = record.hasPriceVisible ? (isNumber(text) ? '￥' + toPrice(text) : '￥--.--') : '￥--.--'
				const config: Record<string, boolean> = {
					1: record.deliveryInfoType === 1,
					2: record.deliveryInfoType === 2,
					3: record.deliveryInfoType === 3
				}
				const values: Record<string, string> = {
					1: num,
					2: record.isNotNeedToPay === true ? '--' : num,
					3: num
				}
				return Object.keys(config)
					.map(key => config[key] && values[key])
					.find(e => e)
			}
		},
		{
			title: '实付金额(元)',
			width: 130,
			align: 'right',
			dataIndex: 'actualPaymentAmount',
			render: (text: string, record: orderColumns) => (
				<div>{text && record?.hasPriceVisible ? '￥' + toPrice(Number(text)) : '￥--.--'}</div>
			)
		},
		{
			title: '计划发货时间',
			width: 140,
			dataIndex: 'plannedDeliveryTime',
			sorter: (a, b) => a.plannedDeliveryTime! - b.plannedDeliveryTime!,
			render: (text: number, record: orderColumns) => <div>{text ? dayjs(text).format('YYYY-MM-DD') : '--'}</div>
		},
		{
			title: '销售单号',
			width: 140,
			dataIndex: 'saleCodeList',
			render: (text: string[]) => <div>{text ? text?.join(',') : '--'}</div>
		},
		{
			title: '已发数量',
			width: 100,
			align: 'right',
			dataIndex: 'shippedQtySum',
			render: (text: string, record: orderColumns) => <div>{text ? text : '--'}</div>
		},
		{
			title: '已签收数量',
			width: 110,
			align: 'right',
			dataIndex: 'signedQtySum',
			render: (text: string, record: orderColumns) => <div>{text ? text : '--'}</div>
		},
		{
			title: '未发数量',
			width: 100,
			align: 'right',
			dataIndex: 'notShippedQtySum',
			render: (text: string, record: orderColumns) => <div>{text ? text : '--'}</div>
		},
		{
			title: '创建人',
			width: 120,
			dataIndex: 'createdName',
			ellipsis: { showTitle: true },
			render: (value: string) => {
				return (
					<Popover content={value} placement="topLeft">
						{value ?? '--'}
					</Popover>
				)
			}
		},
		{
			title: '创建时间',
			width: 180,
			sorter: (a, b) => a.createdTime! - b.createdTime!,
			dataIndex: 'createdTime',
			render: (text: string, record: orderColumns) => (
				<div>{text ? dayjs(text).format('YYYY-MM-DD HH:mm:ss') : '--'}</div>
			)
		}
	]
	return columns
}

const disabledDate: RangePickerProps['disabledDate'] = current => {
	return current && current < dayjs().subtract(1, 'days').endOf('day')
}

const disabledTime = (date: any) => {
	return {
		disabledHours: () => [
			...(date?.format('DD') == dayjs().endOf('day').format('DD')
				? [...new Array(24).keys()].splice(0, dayjs().hour())
				: [])
		],
		disabledMinutes: () => [
			...(date?.format('HH') == dayjs().hour() && date?.format('DD') == dayjs().endOf('day').format('DD')
				? [...new Array(60).keys()].splice(0, dayjs().minute())
				: []),
			...[...new Array(60).keys()].filter(i => i % 15 !== 0)
		]
	}
}

const getQuarterTime = (type = 'date') => {
	var date = new Date()
	var hour = date.getHours()
	var minute = date.getMinutes()
	if (minute < 45) {
		minute = minute % 15 != 0 ? Math.ceil(minute / 15) * 15 : minute
	} else {
		minute = 0
		hour = hour + 1
	}
	return type == 'date'
		? dayjs(`${dayjs().format('YYYY-MM-DD')} ${hour}:${minute}`)
		: dayjs(`${hour}:${minute}`, 'HH:mm')
}

// 修改配送信息
export const deliverySchema = (
	dict: Record<string, any>,
	setButtonDisabled: (change: boolean) => void,
	deliveryType: TypeDeliveryType
	// data: any,
	// configDelivery?: { label: string; value: string }[]
) => {
	return {
		type: 'object',
		column: 1,
		displayType: 'row',
		properties: {
			// deliveryType: {
			// 	title: '配送方式',
			// 	type: 'string',
			// 	widget: 'radio',
			// 	// fieldCol: 10,
			// 	labelWidth: 90,
			// 	default: data?.deliveryMethod,
			// 	placeholder: '请选择',
			// 	rules: [{ required: true }],
			// 	props: {
			// 		options: configDelivery
			// 	}
			// },
			editDelivery: {
				title: '',
				type: 'html',
				fieldCol: 24,
				// dependencies: ['deliveryType'],
				widget: 'editDelivery',
				rules: [{ required: true, message: '请选择收货人或自提人' }],
				props: {
					dict: dict,
					setButtonDisabled: setButtonDisabled,
					deliveryType: deliveryType
				}
			},
			// sendBase: {
			// 	title: '指定发货基地',
			// 	type: 'string',
			// 	widget: 'select',
			// 	fieldCol: 6,
			// 	labelWidth: 130,
			// 	hidden:"{{formData.deliveryType==2}}",
			// 	default: data?.sendBase,
			// 	placeholder: '请选择',
			// 	props: {
			// 		options: configDelivery
			// 	}
			// },
			// pickUpStore: {
			// 	title: '提货仓库',
			// 	type: 'string',
			// 	widget: 'select',
			// 	fieldCol: 6,
			// 	labelWidth: 130,
			// 	default: data?.pickUpStore,
			// 	hidden:"{{formData.deliveryType==1||formData.deliveryType==3}}",
			// 	rules: [{ required: true }],
			// 	placeholder: '请选择',
			// 	props: {
			// 		options: configDelivery
			// 	}
			// },
			selfPickUp: {
				title: '自提时间',
				type: 'string',
				widget: 'datePicker',
				// fieldCol: 4,
				labelCol: 1.5,
				span: 6,
				// default: data?.pickupTime ? dayjs(data?.pickupTime).format('YYYY-MM-DD HH:mm:ss') : '',
				hidden: !['3', '6'].includes(deliveryType),
				rules: [
					{ required: true },
					{
						validator: (_: any, value: number) => {
							const dateValue = new Date(value).getTime()
							const curDate = dayjs().valueOf()
							if (value && curDate && dateValue < curDate) {
								return false
							} else {
								return true
							}
						},
						message: '自提时间需大于当前时间'
					}
				],
				props: {
					showTime: { format: 'HH:mm', hideDisabledOptions: true, defaultValue: getQuarterTime('time') },
					format: 'YYYY-MM-DD HH:mm',
					disabledDate: disabledDate,
					disabledTime: disabledTime
				}
			}
			// warehouseCode: {
			// 	title: '{{ formData.deliveryType !== "2" ?"指定发货基地":"提货仓库"  }}',
			// 	type: 'number',
			// 	widget: 'select',
			// 	span: 8,
			// 	fieldCol: 12,
			// 	placeholder: '请选择',
			// 	dependencies: ['deliveryType'],
			// 	hidden: '{{ !formData.deliveryType }}',
			// 	required: '{{formData.deliveryType == "2"}}',
			// 	// default: data?.warehouseCode,
			// 	props: {
			// 		options: dict.map.order_warehouse_info.map((val: { label: string; value: string }) => ({
			// 			label: val.label + '--' + val.value,
			// 			value: val.value
			// 		})),
			// 		allowClear: true
			// 	}
			// }
		}
	}
}

export const invoiceColumns = (dict: Record<string, any>) => {
	const columns: FormDatasColumns = [
		{
			value: 'type',
			label: '发票类型：',
			span: 8,
			render: (value: string) => dict?.finance_invoice_type[value]
		},
		{
			value: 'invoiceTitle',
			label: '发票抬头：',
			span: 8,
			render: (value: string) => {
				return <OverLine overLine={1}>{value}</OverLine>
			}
		},
		{
			value: 'taxpayerCode',
			label: '纳税人识别号：',
			span: 8,
			render: (value: string) => {
				return <span>{value}</span>
			}
		},
		{
			value: 'ticketCollector',
			label: '收票人：',
			span: 8,
			render: (value: string) => {
				return <span>{value}</span>
			}
		},
		{
			value: 'contactPhone',
			label: '联系电话：',
			span: 8,
			render: (value: string) => {
				return <span>{value}</span>
			}
		},
		{
			value: 'ticketCollectionMail',
			label: '收票邮箱：',
			span: 8,
			render: (value: string) => {
				return <span>{value}</span>
			}
		},
		{
			value: 'address',
			label: '收票地址：',
			span: 24,
			render: (value: string, record: any) => {
				return (
					<OverLine overLine={1}>
						{record?.ticketCollectionProvinceName +
							record?.ticketCollectionCityName +
							record?.ticketCollectionDowntownName +
							record?.ticketCollectionDetailAddress}
					</OverLine>
				)
			}
		}
	]
	return columns
}

export const RejectReasonIconSvg = () => (
	<svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
		<path
			d="M13.3333 0.666992C13.5084 0.666992 13.6818 0.70148 13.8436 0.768486C14.0054 0.835492 14.1523 0.933705 14.2762 1.05752C14.4 1.18133 14.4982 1.32831 14.5652 1.49008C14.6322 1.65185 14.6667 1.82523 14.6667 2.00033V14.0003C14.6667 14.1754 14.6322 14.3488 14.5652 14.5106C14.4982 14.6723 14.4 14.8193 14.2762 14.9431C14.1523 15.0669 14.0054 15.1652 13.8436 15.2322C13.6818 15.2992 13.5084 15.3337 13.3333 15.3337H2.66668C2.49158 15.3337 2.3182 15.2992 2.15643 15.2322C1.99466 15.1652 1.84768 15.0669 1.72387 14.9431C1.60006 14.8193 1.50184 14.6723 1.43484 14.5106C1.36783 14.3488 1.33334 14.1754 1.33334 14.0003V2.00033C1.33334 1.82523 1.36783 1.65185 1.43484 1.49008C1.50184 1.32831 1.60006 1.18133 1.72387 1.05752C1.84768 0.933705 1.99466 0.835492 2.15643 0.768486C2.3182 0.70148 2.49158 0.666992 2.66668 0.666992H13.3333ZM13.3333 2.00033H2.66668V14.0003H13.3333V2.00033ZM8.00001 5.33366C8.17682 5.33366 8.34639 5.4039 8.47141 5.52892C8.59644 5.65395 8.66668 5.82352 8.66668 6.00033C8.66668 6.17714 8.59644 6.34671 8.47141 6.47173C8.34639 6.59676 8.17682 6.66699 8.00001 6.66699H4.66668C4.48987 6.66699 4.3203 6.59676 4.19527 6.47173C4.07025 6.34671 4.00001 6.17714 4.00001 6.00033C4.00001 5.82352 4.07025 5.65395 4.19527 5.52892C4.3203 5.4039 4.48987 5.33366 4.66668 5.33366H8.00001ZM11.3333 3.33366C11.5102 3.33366 11.6797 3.4039 11.8047 3.52892C11.9298 3.65395 12 3.82351 12 4.00033C12 4.17714 11.9298 4.34671 11.8047 4.47173C11.6797 4.59675 11.5102 4.66699 11.3333 4.66699H4.66668C4.48987 4.66699 4.3203 4.59675 4.19527 4.47173C4.07025 4.34671 4.00001 4.17714 4.00001 4.00033C4.00001 3.82351 4.07025 3.65395 4.19527 3.52892C4.3203 3.4039 4.48987 3.33366 4.66668 3.33366H11.3333Z"
			fill="#F03C3C"
		/>
		<path
			d="M10.6667 7.33301C11.1111 7.33301 11.3333 7.55523 11.3333 7.99967V10.6663C11.3333 11.1108 11.1111 11.333 10.6667 11.333C10.2222 11.333 10 11.1108 10 10.6663V7.99967C10 7.55523 10.2222 7.33301 10.6667 7.33301Z"
			fill="#F03C3C"
		/>
		<path
			d="M10 12.6668C9.99999 12.7543 10.0172 12.841 10.0507 12.9219C10.0842 13.0028 10.1333 13.0763 10.1952 13.1382C10.2571 13.2002 10.3306 13.2493 10.4115 13.2828C10.4924 13.3163 10.5791 13.3335 10.6667 13.3335C10.7542 13.3335 10.8409 13.3163 10.9218 13.2828C11.0027 13.2493 11.0762 13.2002 11.1381 13.1382C11.2 13.0763 11.2491 13.0028 11.2826 12.9219C11.3161 12.841 11.3333 12.7543 11.3333 12.6668C11.3333 12.5792 11.3161 12.4925 11.2826 12.4116C11.2491 12.3307 11.2 12.2572 11.1381 12.1953C11.0762 12.1334 11.0027 12.0843 10.9218 12.0508C10.8409 12.0172 10.7542 12 10.6667 12C10.5791 12 10.4924 12.0172 10.4115 12.0508C10.3306 12.0843 10.2571 12.1334 10.1952 12.1953C10.1333 12.2572 10.0842 12.3307 10.0507 12.4116C10.0172 12.4925 9.99999 12.5792 10 12.6668Z"
			fill="#F03C3C"
		/>
	</svg>
)

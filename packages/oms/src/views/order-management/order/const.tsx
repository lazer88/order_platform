import { Space } from '@shared/deps/antd'
import { Schema } from '@shared/deps/form-render'
import { CN_BOOLEAN } from '@/const'
import AuthWrapper from '@/components/auth-wrapper'
import dayjs from '@shared/deps/dayjs'
import { toPrice } from '@/utils/common'
import { ColumnsType } from '@shared/deps/antd'
import DictHandler, { STRUCTURE } from '@/utils/dict.handler'
import OverLine from '@shared/src/components/overLine'
import { initCreatedTime } from '@/views/second-order-management/second-order'

const dict = await DictHandler(
	'order_status,order_type,commodity_product_line_value,order_cancel_apply_status,order_source',
	{
		structure: STRUCTURE.OBJECT_MAP
	}
)
export interface DataType {
	id: number
	code: string | number
	totalAmount?: string | number | null
	orderType: string | number
	orderStatus: number
	customerName?: string
	createdName?: string
	createdTime: string
	processInstanceId: string
	taskId?: string
	permisson?: boolean
	noPriceAvailable: boolean
	isNeedPay?: boolean
	todoTasks?: TodoTask[]
	showApprove?: boolean
}
interface TodoTask {
	assignee: number
}

export const getOrderStatusColor = (status: number) => {
	const obj: { [key: number]: string } = {
		77: '#503FA6', //待付款77
		124: '#503FA6', //待接单124
		127: '#503FA6', //待提货127
		80: '#503FA6', //待发货80

		121: '#F3B617', //部分付款121
		125: '#F3B617', //接单审批中125
		128: '#F3B617', //部分提货128
		81: '#F3B617', //部分发货81
		83: '#F3B617', //部分签收83

		122: '#F1761C', //已付款122
		130: '#F1761C', //已接单130
		129: '#F1761C', //已提货129
		82: '#F1761C', //已发货82

		126: '#F03C3C', //已拒单126
		17: '#45AF2E', //已完成17
		84: '#B0AEB9', //已取消84
		163: '#B0AEB9' //取消处理中163
	}
	return obj[status]
}

export const formInputList = (listType?: number, orderType?: string) => {
	const inputList: Schema = {
		orderStatusList: {
			type: 'array',
			widget: 'multiSelect',
			title: '订单状态',
			placeholder: '请选择订单状态',
			props: {
				allowClear: true,
				// 过滤掉 部分付款121 已付款122 已接单130 草稿 92
				options: dict.map.order_status?.filter(i => i.value && !['121', '122', '130', '92'].includes(i.value))
			}
		},
		code: {
			type: 'string',
			title: '订单编号',
			placeholder: '请输入订单编号',
			max: 15,
			props: {
				allowClear: true
			}
		},
		customerNameLike: {
			type: 'string',
			title: '客户名称',
			placeholder: '请输入客户名称',
			max: listType == 2 ? 255 : 100,
			rules: CN_BOOLEAN,
			props: {
				allowClear: true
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
			placeholder: '请输入创建人',
			max: 32,
			rules: CN_BOOLEAN,
			props: {
				allowClear: true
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
			title: '创建时间',
			type: 'array',
			widget: listType == 2 ? 'dateRangePlus' : 'dateRange',
			default: listType == 2 ? initCreatedTime : void 0,
			props: {
				cycle: 6,
				cycleUnit: 'month'
			}
		}
	}
	return inputList
}

export const getColumns = ({
	goAction,
	goApprove,
	approveProgress,
	permission,
	activePane,
	maintenanceFn
}: {
	goAction: (id: number) => void
	goApprove: (e: DataType) => void
	approveProgress: (e: DataType) => void
	permission: string
	activePane: string
	maintenanceFn?: (e: DataType) => void
}) => {
	const cloumns: ColumnsType<DataType> = [
		{
			title: '序号',
			dataIndex: 'id',
			fixed: 'left',
			width: 70,
			render: (text: string, record: DataType, index: number) => <>{index + 1}</>
		},
		{
			title: '操作',
			width: 180,
			dataIndex: 'operate',
			fixed: 'left',
			render: (text: string, record: DataType) => (
				<Space size="middle">
					<AuthWrapper permissionId={`/${permission}order-management/${permission}order/detail`}>
						<a onClick={() => goAction(record.id)}>查看</a>
					</AuthWrapper>
					{+record.orderStatus === 124 || +record.orderStatus === 125 ? (
						<>
							<AuthWrapper
								permissionId={`/${permission}order-management/${permission}order/approve-progress`}
							>
								<a onClick={() => approveProgress(record)}>审批进度</a>
							</AuthWrapper>
							{record.processInstanceId &&
								activePane &&
								(+activePane < 4 ? (
									record.showApprove && <a onClick={() => goApprove(record)}>审批</a> //订单 showApprove
								) : (
									<a onClick={() => goApprove(record)}>审批</a> //二类订单
								))}
						</>
					) : (
						<></>
					)}
					{[127, 128, 129, 80, 81, 83].includes(record.orderStatus) && (
						<AuthWrapper permissionId={`/${permission}order-management/${permission}order/maintenance`}>
							<a onClick={() => maintenanceFn?.(record)}>维护排产信息</a>
						</AuthWrapper>
					)}
				</Space>
			)
		},
		{
			width: 160,
			title: '订单号',
			dataIndex: 'code',
			render: (text: string, record: DataType) => text
		},
		...(['1', '2', '5', '6'].includes(activePane)
			? [
					{
						title: '订单来源',
						width: 120,
						dataIndex: 'orderSource',
						render: (text: string | number) => (text ? dict?.order_source?.[text] : '--')
					},
					{
						title: '网批订单号',
						width: 130,
						dataIndex: 'wpOrderCode',
						render: (text: any) => (text ? text : '--')
					}
			  ]
			: []),
		{
			title: '订单金额(元)',
			dataIndex: 'totalAmount',
			width: 140,
			align: 'right',
			render: (text: number | null, record: DataType) => (
				<div style={{ color: '#f1761c', fontWeight: 600 }}>
					{!record.isNeedPay && permission?.length == 0 ? (
						'--'
					) : text == null ? (
						'￥--.--'
					) : (
						<span>￥{toPrice(Number(text))} </span>
					)}
				</div>
			)
		},
		...(permission?.length > 0
			? []
			: [
					{
						title: '产品线',
						width: 130,
						dataIndex: 'productLine',
						render: (text: string, record: DataType) => <>{dict?.commodity_product_line_value?.[text]} </>
					},
					{
						title: '订单类型',
						width: 130,
						dataIndex: 'orderType',
						render: (text: string, record: DataType) => dict.order_type?.[text]
					}
			  ]),
		{
			title: '订单状态',
			width: 130,
			dataIndex: 'orderStatus',
			render: (text: number, record: DataType) => (
				<span style={{ color: getOrderStatusColor(+text), fontWeight: 'bold' }}>
					{dict.order_status?.[text]}
				</span>
			)
		},
		...(activePane === '1'
			? [
					{
						title: '取消状态',
						width: 120,
						dataIndex: 'cancelStatus',
						render: (value: string | number) => (value ? dict?.order_cancel_apply_status?.[value] : '--')
					},
					{
						title: '退款状态',
						width: 120,
						dataIndex: 'refundStatus',
						render: (value: any) => value ?? '--'
					}
			  ]
			: []),

		...(activePane === '3'
			? []
			: ([
					{
						title: '项目编号',
						width: 120,
						dataIndex: 'projectCode',
						render: value => value ?? '--'
					},
					{
						title: '项目名称',
						width: 120,
						dataIndex: 'projectName',
						render: value => value ?? '--'
					},
					{
						title: '提货商家',
						width: 120,
						dataIndex: 'pickupMerchantName',
						render: value => (value ? <OverLine overLine={2}>{value}</OverLine> : '--')
					}
			  ] as ColumnsType<DataType>)),
		{
			title: '客户名称',
			width: 130,
			dataIndex: 'customerName',
			render: (text: string, record: DataType) => text
		},
		{
			title: '审批通过时间',
			width: 150,
			dataIndex: 'approvalPassTime',
			render: (text: string, record: DataType) => (text ? dayjs(text).format('YYYY-MM-DD HH:mm:ss') : '--')
		},
		{
			title: '创建人',
			width: 130,
			dataIndex: 'createdName',
			render: (text: string, record: DataType) => text
		},
		{
			title: '创建时间',
			width: 150,
			dataIndex: 'createdTime',
			render: (_: any, record: DataType) => (
				<>{record.createdTime ? dayjs(record.createdTime).format('YYYY-MM-DD HH:mm:ss') : '--'}</>
			),
			sorter: (a: any, b: any) => {
				const aTime = +new Date(a.createdTime)
				const bTime = +new Date(b.createdTime)
				return aTime - bTime
			}
		}
	]
	return cloumns
}

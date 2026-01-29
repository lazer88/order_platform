import { Badge, Progress, Space, Typography } from '@shared/deps/antd'
import { Schema } from '@shared/deps/form-render'
import { ColumnsType } from '@shared/deps/antd'
import { getBtnJurisdiction, showStringByLength } from '@/utils/common'
import AuthWrapper from '@/components/auth-wrapper'
import dayjs from '@shared/deps/dayjs'
import { CN_BOOLEAN } from '@/const'

export interface DataType {
	id: number
	code?: string
	planApprovalStatus?: string
	planMonth?: number
	planEditionStr?: string
	planSubmitType?: string
	customerName?: string
	createdByName?: string
	createdTime?: number
	processInstanceId?: string
	actionList?: string[]
}

export interface AdjustDataType {
	actionList?: string[]
	adjustChangeQty?: number
	adjustStatus?: number
	adjustType?: number
	channelOutletsId?: number
	code: string
	createdBy?: number
	createdByName: string
	createdTime?: number
	customerName: string
	id: number
	planMonth?: number
	planMonthStr: string
	processInstanceId?: number
	productLine?: number
	taskId?: number
}
interface ActionMap {
	[key: string]: React.ReactNode
}

export const getPlanStatusColor = (status: number) => {
	const obj: { [key: number]: string } = {
		78: '#F3B617', // 待审核
		52: '#503FA6', //审核中
		70: '#45AF2E', //生效中
		23: '#F03C3C', //已驳回
		73: '#B0AEB9', //已取消
		33: '#B0AEB9' //已失效
	}
	return obj[status]
}
export const getAdjustStatusColor = (status: number) => {
	const obj: { [key: number]: string } = {
		52: '#503FA6', // 审核中
		73: '#B0AEB9', //已取消
		23: '#F03C3C', //已驳回
		24: '#45AF2E' //已通过
	}
	return obj[status]
}

export const formInputList = (dict: Record<string, any>, activePane: string) => {
	const conf: { [key: string]: object } = {
		inputList1: {
			codeAllLike: {
				type: 'string',
				title: '计划单号',
				max: 17,
				placeholder: '请输入计划单号',
				pattern: '^[0-9a-zA-Z]+$',
				message: {
					pattern: '可输入数字,英文大小写'
				},
				props: {
					allowClear: true
				}
			},
			planStatusList: {
				type: 'array',
				widget: 'multiSelect',
				title: '状态',
				placeholder: '请选择计划单状态',
				props: {
					allowClear: true,
					options: dict?.order_month_plan_status
				}
			},
			planMonth: {
				title: '计划月份',
				type: 'string',
				format: 'month'
			},
			planSubmitTypeList: {
				type: 'array',
				widget: 'multiSelect',
				title: '提交类型',
				placeholder: '请选择提交类型',
				props: {
					allowClear: true,
					options: dict?.order_month_plan_submit_type
				}
			},
			channelOutletsNameAllLike: {
				type: 'string',
				title: '客户名称',
				max: 100,
				placeholder: '请输入客户名称',
				props: {
					allowClear: true,
				}
			},
			createdByNameAllLike: {
				type: 'string',
				title: '创建人',
				max: 32,
				rules: CN_BOOLEAN,
				placeholder: '请输入创建人',
				props: {
					allowClear: true
				}
			},
			createdTime: {
				title: '创建时间',
				type: 'array',
				widget: 'dateRange'
			}
		},
		inputList2: {
			planMonth: {
				title: '计划月份',
				type: 'string',
				format: 'month'
			},
			planDeliveryStatusList: {
				type: 'array',
				widget: 'multiSelect',
				title: '提货状态',
				placeholder: '请选择提货状态',
				props: {
					allowClear: true,
					options: dict?.order_month_plan_delivery_status
				}
			},
			channelOutletsNameAllLike: {
				type: 'string',
				title: '客户名称',
				max: 100,
				placeholder: '请输入客户名称',
				props: {
					allowClear: true,
				}
			},
		},
		inputList3: {
			codeAllLike: {
				type: 'string',
				title: '调整单号',
				max: 15,
				placeholder: '请输入调整单号',
				pattern: '^[0-9a-zA-Z]+$',
				message: {
					pattern: '可输入数字,英文大小写'
				},
				props: {
					allowClear: true
				}
			},
			adjustStatusList: {
				type: 'array',
				widget: 'multiSelect',
				title: '状态',
				placeholder: '请选择调整单状态',
				props: {
					allowClear: true,
					options: dict?.order_month_plan_adjust_status
				}
			},
			planMonth: {
				title: '计划月份',
				type: 'string',
				format: 'month'
			},
			adjustType: {
				type: 'array',
				widget: 'select',
				title: '调整类型',
				placeholder: '请选择调整类型',
				props: {
					allowClear: true,
					options: dict?.order_month_plan_adjust_type
				}
			},
			channelOutletsNameAllLike: {
				type: 'string',
				title: '客户名称',
				max: 100,
				placeholder: '请输入客户名称',
				props: {
					allowClear: true,
				}
			},
			createdByNameAllLike: {
				type: 'string',
				title: '创建人',
				max: 10,
				rules: CN_BOOLEAN,
				placeholder: '请输入创建人',
				props: {
					allowClear: true
				}
			},
			createdTime: {
				title: '创建时间',
				type: 'array',
				widget: 'dateRange'
			}
		}
	}
	return conf[`inputList${activePane}`]
}
export const getColumns = (
	{
		goAction,
		goApprove
	}: {
		goAction: (id: number, activePane: string) => void
		goApprove: (e: DataType, activePane: string) => void
	},
	dict: Record<string, any>,
	activePane: string
) => {
	const conf: { [key: string]: ColumnsType<any> } = {
		columns1: [
			{
				title: '序号',
				dataIndex: 'id',
				width: '70px',
				render: (text: string, record: DataType, index: number) => <>{index + 1}</>
			},
			{
				title: '操作',
				dataIndex: 'operation',
				render: (text: string, record: DataType) => {
					const actionsMap: ActionMap = {
						查看: (
							<AuthWrapper permissionId="/order-management/monthly/plan/detail">
								<a onClick={() => goAction(record.id, activePane)}>查看</a>
							</AuthWrapper>
						),
						审批: record.processInstanceId && (
							<AuthWrapper permissionId="/order-management/monthly/plan/approve">
								<a onClick={() => goApprove(record, activePane)}>审批</a>
							</AuthWrapper>
						)
					}
					return <Space size="middle">{record?.actionList?.map(action => actionsMap[action] || null)}</Space>
				}
			},
			{
				title: '计划单号',
				dataIndex: 'code'
			},
			{
				title: '状态',
				dataIndex: 'planStatus',
				render: (text: string, record: DataType) => (
					<span style={{ color: getPlanStatusColor(+text), fontWeight: 'bold' }}>
						{dict?.order_month_plan_status?.find((i: any) => i.value == text)?.label}
					</span>
				)
			},
			{
				title: '计划月份',
				dataIndex: 'planMonth',
				render: (_: any, record: DataType) => (
					<>{record.planMonth ? dayjs(record.planMonth).format('YYYY-MM') : '-'}</>
				)
			},
			{
				title: '计划版次',
				dataIndex: 'planEditionStr'
			},
			{
				title: '提交类型',
				dataIndex: 'planSubmitType',
				render: (text: number, record: DataType) => (
					<>
						{/* 1正常 2 超时 3超版 */}
						<Badge
							color={text == 1 ? '#45AF2E' : '#F03C3C'}
							text={dict?.order_month_plan_submit_type?.find((i: any) => i.value == text)?.label}
						/>
					</>
				)
			},
			{
				title: '客户名称',
				dataIndex: 'customerName',
				render: (text: string, record: DataType) => showStringByLength(text, 12)
			},
			{
				title: '创建人',
				dataIndex: 'createdByName',
				render: (text: string, record: DataType) => showStringByLength(text, 6)
			},
			{
				title: '创建时间',
				dataIndex: 'createdTime',
				render: (_: any, record: DataType) => (
					<>{record.createdTime ? dayjs(record.createdTime).format('YYYY-MM-DD HH:mm:ss') : '-'}</>
				),
				sorter: (a: any, b: any) => {
					const aTime = +new Date(a.createdTime)
					const bTime = +new Date(b.createdTime)
					return aTime - bTime
				}
			}
		],
		columns2: [
			{
				title: '序号',
				dataIndex: 'id',
				width: '70px',
				render: (text: string, record: any, index: number) => <>{index + 1}</>
			},
			{
				title: '客户名称',
				dataIndex: 'customerName',
				render: (text: string, record: any) => showStringByLength(text, 12)
			},
			{
				title: '产品线',
				dataIndex: 'productLine',
				render: (text: string, record: any) => (
					<>{dict?.commodity_product_line_value?.find((i: any) => i.value == text)?.label} </>
				)
			},
			{
				title: '计划月份',
				dataIndex: 'planMonth',
				render: (_: any, record: any) => (
					<>{record.planMonth ? dayjs(record.planMonth).format('YYYY-MM') : '-'}</>
				)
			},
			{
				title: '计划数量',
				dataIndex: 'plannedTotalQty',
				render: (text: number, record: any) => <>{text ? text : 0}</>
			},
			{
				title: '已下单数量',
				dataIndex: 'appliedDeliveryTotalQty',
				render: (text: number, record: any) => <>{text ? text : 0}</>
			},
			{
				title: '未下单数量',
				dataIndex: 'deliveryTotalQty',
				render: (text: number, record: any) => <>{text ? text : 0}</>
			},
			{
				title: '提货状态',
				dataIndex: 'planDeliveryStatus',
				render: (text: string, record: any) => (
					<span style={{ color: text == '1' ? '#45AF2E' : '#F03C3C' }}>
						{dict?.order_month_plan_delivery_status?.find((i: any) => i.value == text)?.label}{' '}
					</span>
				)
			},
			{
				title: '整体提货进度',
				dataIndex: 'deliveryProgress',
				render: (text: string, record: any) => (
					<>
						<span>{text}</span>
						<Progress strokeColor={'#503fa6'} percent={parseInt(text + '', 10)} size="small" />
					</>
				)
			},
			{
				title: '最近提货时间',
				dataIndex: 'latestDeliveryTime',
				render: (_: any, record: any) => (
					<>
						{record.latestDeliveryTime
							? dayjs(record.latestDeliveryTime).format('YYYY-MM-DD HH:mm:ss')
							: '-'}
					</>
				),
				sorter: (a: any, b: any) => {
					const aTime = +new Date(a.latestDeliveryTime)
					const bTime = +new Date(b.latestDeliveryTime)
					return aTime - bTime
				}
			}
		],
		columns3: [
			{
				title: '序号',
				dataIndex: 'id',
				width: '70px',
				render: (text: string, record: DataType, index: number) => <>{index + 1}</>
			},
			{
				title: '操作',
				dataIndex: 'operation',
				render: (text: string, record: DataType) => {
					const actionsMap: ActionMap = {
						查看: (
							<AuthWrapper permissionId="/order-management/monthly/adjust/detail">
								<a onClick={() => goAction(record.id, activePane)}>查看</a>
							</AuthWrapper>
						),
						审批: record.processInstanceId && (
							<AuthWrapper permissionId="/order-management/monthly/adjust/approve">
								<a onClick={() => goApprove(record, activePane)}>审批</a>
							</AuthWrapper>
						)
					}
					return <Space size="middle">{record?.actionList?.map(action => actionsMap[action] || null)}</Space>
				}
			},
			{
				title: '调整单号',
				dataIndex: 'code'
			},
			{
				title: '产品线',
				dataIndex: 'productLine',
				render: (text: string, record: AdjustDataType) => (
					<>{dict?.commodity_product_line_value?.find((i: any) => i.value == text)?.label} </>
				)
			},
			{
				title: '状态',
				dataIndex: 'adjustStatus',
				render: (text: string, record: AdjustDataType) => (
					<span style={{ color: getAdjustStatusColor(+text), fontWeight: 'bold' }}>
						{dict?.order_month_plan_adjust_status?.find((i: any) => i.value == text)?.label}
					</span>
				)
			},
			{
				title: '计划月份',
				dataIndex: 'planMonthStr'
			},
			{
				title: '变动量',
				dataIndex: 'adjustChangeQty',
				render: (text: number, record: AdjustDataType) => <>{record.adjustType == 2 ? '/' : text}</>
			},
			{
				title: '调整类型',
				dataIndex: 'adjustType',
				render: (text: number, record: AdjustDataType) => (
					<>{dict?.order_month_plan_adjust_type?.find((i: any) => i.value == text)?.label}</>
				)
			},
			{
				title: '客户名称',
				dataIndex: 'customerName',
				render: (text: string, record: AdjustDataType) => showStringByLength(text, 8)
			},
			{
				title: '创建人',
				dataIndex: 'createdByName'
			},
			{
				title: '创建时间',
				dataIndex: 'createdTime',
				render: (_: any, record: AdjustDataType) => (
					<>{record.createdTime ? dayjs(record.createdTime).format('YYYY-MM-DD HH:mm:ss') : '-'}</>
				),
				sorter: (a: any, b: any) => {
					const aTime = +new Date(a.createdTime)
					const bTime = +new Date(b.createdTime)
					return aTime - bTime
				}
			}
		]
	}
	return conf[`columns${activePane}`]
}

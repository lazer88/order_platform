import { Space, Typography } from '@shared/deps/antd'
import { Schema } from '@shared/deps/form-render'
import { getBtnJurisdiction, showStringByLength } from '@/utils/common'
import dayjs from '@shared/deps/dayjs'
import { CN_RULES_BOOLEAN } from '@/const'
import { useNavigate } from 'react-router-dom'

export interface DataType {
	id: number
	code?: string
	productLine?: string
	planStatus: string | number
	planMonthStr?: string
	planSubmitType?: string | number
	planEditionStr?: string
	customerName?: string
	createdByName?: string
	createdTime?: string
	businessUpdatedTime?: string
	model?: string
	effectivePlannedQty?: number
	orderedTotalQty?: number
	unorderedTotalQty?: number
	actionList?: string[]
	processInstanceId: string
}
export const getPlanStatusColor = (status: number) => {
	const obj: { [key: number]: string } = {
		78: '#F3B617', // 待审核
		73: '#F03C3C', // 已取消
		52: '#503FA6', // 审核中
		70: '#45AF2E', //生效中
		33: '#B0AEB9', //已失效
		23: '#F03C3C' //已驳回
	}
	return obj[status]
}
export const getAdjustStatusColor = (status: number) => {
	const obj: { [key: number]: string } = {
		73: '#B0AEB9', // 已取消
		52: '#503FA6', // 审核中
		23: '#F03C3C', //已驳回
		24: '#45AF2E' //已通过
	}
	return obj[status]
}
export const formInputList = (dict: Record<string, any>, activePane: string) => {
	const inputList1: Schema = {
		codeAllLike: {
			type: 'string',
			title: '月计划单号',
			max: 15,
			placeholder: '请输入计划单号',
			pattern: '^[A-Za-z0-9]+$',
			message: {
				pattern: '可输入英文字母和数字'
			},
			props: {
				allowClear: true
			}
		},
		planStatusList: {
			type: 'array',
			title: '状态',
			widget: 'multiSelect',
			placeholder: '请选择计划单状态',
			props: {
				allowClear: true,

				options: dict?.order_month_plan_status
			}
		},
		productLine: {
			type: 'number',
			title: '产品线',
			placeholder: '请选择产品线',
			widget: 'select',
			props: {
				options: dict?.commodity_product_line_value
			}
		},
		planMonth: {
			type: 'string',
			title: '计划月份',
			format: 'month'
		},
		planSubmitTypeList: {
			type: 'array',
			title: '提交类型',
			widget: 'multiSelect',
			placeholder: '请选择提交类型',
			props: {
				allowClear: true,

				options: dict?.order_month_plan_submit_type
			}
		},
		createdByNameAllLike: {
			type: 'string',
			title: '创建人',
			max: 10,
			placeholder: '请输入创建人',
			rules: CN_RULES_BOOLEAN,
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
	const inputList2: Schema = {
		commodityCodeAllLike: {
			type: 'string',
			title: '商品编码',
			max: 100,
			placeholder: '请输入商品编码',
			props: {
				allowClear: true
			}
		},
		commodityModelAllLike: {
			type: 'string',
			title: '商品型号',
			max: 100,
			placeholder: '请输入商品型号',
			props: {
				allowClear: true
			}
		}
	}
	const inputList3: Schema = {
		codeAllLike: {
			type: 'string',
			title: '调整单号',
			max: 15,
			placeholder: '请输入调整单号',
			pattern: '^[A-Za-z0-9]+$',
			message: {
				pattern: '可输入英文字母和数字'
			},
			props: {
				allowClear: true
			}
		},
		adjustStatusList: {
			type: 'array',
			title: '状态',
			widget: 'multiSelect',
			placeholder: '请选择状态',
			props: {
				allowClear: true,
				options: dict?.order_month_plan_adjust_status
			}
		},
		productLine: {
			type: 'number',
			title: '产品线',
			placeholder: '请选择产品线',
			widget: 'select',
			props: {
				options: dict?.commodity_product_line_value
			}
		},
		planMonth: {
			type: 'string',
			title: '计划月份',
			format: 'month'
		},
		adjustType: {
			type: 'number',
			title: '调整类型',
			widget: 'select',
			placeholder: '请选择调整类型',
			props: {
				options: dict?.order_month_plan_adjust_type
			}
		},
		createdByNameAllLike: {
			type: 'string',
			title: '创建人',
			max: 10,
			placeholder: '请输入创建人',
			rules: CN_RULES_BOOLEAN,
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
	const obj: { [key: number]: Schema } = {
		1: inputList1,
		2: inputList2,
		3: inputList3,
		4: inputList1
	}
	return obj[+activePane]
}
export const getColumns = (
	{
		actionConf,
		goSummaryAction,
		actionConfAdjust
	}: {
		actionConf: Object
		goSummaryAction: (e: any) => void
		actionConfAdjust: Object
	},
	dict: Record<string, any>,
	activePane: string
) => {
	const columns1: any = [
		{
			title: '序号',
			dataIndex: 'id',
			width: '70px',
			fixed: true,
			render: (text: string, record: DataType, index: number) => (
				<div style={{ textAlign: 'center' }}>{index + 1}</div>
			)
		},
		{
			title: '操作',
			dataIndex: 'operation',
			fixed: true,
			width: 200,
			render: (text: string, record: DataType) => (
				<Space size="middle">
					{record?.actionList?.map(o => {
						const action = Object.values(actionConf).find(i => i.title == o)
						const isViewAction = o === '查看' && getBtnJurisdiction('/monthly/plan/detail')
						const isViewApprove = o === '审批' && getBtnJurisdiction('/monthly/plan/approve')
						const shouldShowLink = isViewAction || isViewApprove || (o !== '查看' && o !== '审批')
						if (shouldShowLink) {
							return (
								<Typography.Link
									key={o}
									{...(o === '取消计划' ? { type: 'danger' } : {})}
									onClick={() => action?.func(record, activePane)}
								>
									{action?.title}
								</Typography.Link>
							)
						}
						return null
					})}
				</Space>
			)
		},
		{
			title: '月计划单号',
			dataIndex: 'code',
			width: 220
		},
		{
			title: '产品线',
			dataIndex: 'productLine',
			render: (text: string, record: any) => (
				<>{dict?.commodity_product_line_value?.find((i: any) => i.value == text)?.label} </>
			)
		},
		{
			title: '状态',
			dataIndex: 'planStatus',
			render: (text: string | number, record: DataType) => (
				<span style={{ color: getPlanStatusColor(+text), fontWeight: 'bold' }}>
					{dict?.order_month_plan_status?.find((i: any) => i.value == text)?.label}
				</span>
			)
		},
		{
			title: '计划月份',
			dataIndex: 'planMonthStr'
		},
		{
			title: '提交类型',
			dataIndex: 'planSubmitType',
			render: (text: string | number, record: DataType) => (
				<span>{dict?.order_month_plan_submit_type?.find((i: any) => i.value == text)?.label}</span>
			)
		},
		{
			title: '计划版次',
			dataIndex: 'planEditionStr'
		},
		{
			title: '客户名称',
			dataIndex: 'customerName',
			width: 180,
			render: (text: string, record: DataType) => showStringByLength(text, 8)
		},
		{
			title: '创建人',
			dataIndex: 'createdByName'
		},
		{
			title: '创建时间',
			dataIndex: 'createdTime',
			width: 180,
			render: (_: any, record: DataType) => (
				<>{record.createdTime ? dayjs(record.createdTime).format('YYYY-MM-DD HH:mm:ss') : '-'}</>
			),
			sorter: (a: any, b: any) => {
				const aTime = +new Date(a.createdTime)
				const bTime = +new Date(b.createdTime)
				return aTime - bTime
			}
		},
		{
			title: '更新时间',
			dataIndex: 'businessUpdatedTime',
			width: 180,
			render: (_: any, record: DataType) => (
				<>
					{record.businessUpdatedTime ? dayjs(record.businessUpdatedTime).format('YYYY-MM-DD HH:mm:ss') : '-'}
				</>
			),
			sorter: (a: any, b: any) => {
				const aTime = +new Date(a.businessUpdatedTime)
				const bTime = +new Date(b.businessUpdatedTime)
				return aTime - bTime
			}
		}
	]
	const columns2: any = [
		{
			title: '序号',
			dataIndex: 'id',
			width: '70px',
			render: (text: string, record: any, index: number) => <>{index + 1}</>
		},
		{
			title: '操作',
			dataIndex: 'operation',
			render: (text: string, record: any) => (
				<Space size="middle">
					{getBtnJurisdiction('/monthly/summar/detail') && (
						<Typography.Link onClick={() => goSummaryAction(record)}>查看</Typography.Link>
					)}
				</Space>
			)
		},
		{
			title: '产品线',
			dataIndex: 'productLine',
			render: (text: string, record: any) => (
				<>{dict?.commodity_product_line_value?.find((i: any) => i.value == text)?.label} </>
			)
		},
		{
			title: '商品型号',
			dataIndex: 'model'
		},
		{
			title: '商品编码',
			dataIndex: 'code'
		},
		{
			title: '有效计划数量',
			dataIndex: 'effectivePlannedQty',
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
		}
	]
	const columns3: any = [
		{
			title: '序号',
			dataIndex: 'id',
			width: '70px',
			fixed: true,
			render: (text: string, record: any, index: number) => <div style={{ textAlign: 'center' }}>{index + 1}</div>
		},
		{
			title: '操作',
			dataIndex: 'operation',
			fixed: true,
			render: (text: string, record: any) => (
				<Space size="middle">
					{record?.actionList?.map((o: any) => {
						const action = Object.values(actionConfAdjust).find(i => i.title == o)
						const isViewAction = o === '查看' && getBtnJurisdiction('/monthly/adjust/detail')
						const isViewApprove = o === '审批' && getBtnJurisdiction('/monthly/adjust/approve')
						const shouldShowLink = isViewAction || isViewApprove || (o !== '查看' && o !== '审批')
						if (shouldShowLink) {
							return (
								<Typography.Link
									key={o}
									{...(o == '取消' ? { type: 'danger' } : {})}
									onClick={() => action?.func(record, activePane)}
								>
									{action?.title}
								</Typography.Link>
							)
						}
						return null
					})}
				</Space>
			)
		},
		{
			title: '调整单号',
			dataIndex: 'code'
		},
		{
			title: '产品线',
			dataIndex: 'productLine',
			render: (text: string, record: any) => (
				<>{dict?.commodity_product_line_value?.find((i: any) => i.value == text)?.label} </>
			)
		},
		{
			title: '状态',
			dataIndex: 'adjustStatus',
			render: (text: string | number, record: any) => (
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

			render: (text: string, record: any) => (record.adjustType == 2 ? '/' : text)
		},
		{
			title: '调整类型',
			dataIndex: 'adjustType',
			render: (text: string | number, record: any) => (
				<span>{dict?.order_month_plan_adjust_type?.find((i: any) => i.value == text)?.label}</span>
			)
		},
		{
			title: '客户名称',
			dataIndex: 'customerName',
			width: 180,
			render: (text: string, record: DataType) => showStringByLength(text, 8)
		},
		{
			title: '创建人',
			dataIndex: 'createdByName'
		},
		{
			title: '创建时间',
			dataIndex: 'createdTime',
			width: 180,
			render: (_: any, record: DataType) => (
				<>{record.createdTime ? dayjs(record.createdTime).format('YYYY-MM-DD HH:mm:ss') : '-'}</>
			),
			sorter: (a: any, b: any) => {
				const aTime = +new Date(a.createdTime)
				const bTime = +new Date(b.createdTime)
				return aTime - bTime
			}
		}
	]

	const obj: { [key: number]: any } = {
		1: columns1,
		2: columns2,
		3: columns3,
		4: columns1
	}
	return obj[+activePane]
}
export const chooseSchema = (dict: Record<string, any>) => {
	const inputList: Schema = {
		productLine: {
			type: 'number',
			title: '产品线',
			placeholder: '请选择产品线',
			widget: 'select',
			props: {
				options: dict?.commodity_product_line_value
			}
		},
		model: {
			title: '商品型号',
			type: 'string',
			max: 100,
			placeholder: '请输入型号'
		},
		code: {
			title: '商品编码',
			type: 'string',
			max: 100,
			placeholder: '请选择商品编码'
		}
	}
	return inputList
}

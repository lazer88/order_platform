import { Space } from '@shared/deps/antd'
import { Schema } from '@shared/deps/form-render'
import { showStringByLength } from '@/utils/common'
import AuthWrapper from '@/components/auth-wrapper'
import dayjs from '@shared/deps/dayjs'

export type OptionType = {
	label: string
	value: number
}
export interface DataType {
	id: number
	productLineValue?: string
	monthPlan?: string
	createdByName?: string
	updatedByName?: string
	createdTime: string
}

export const formInputList = (dict: Record<string, any>) => {
	const inputList: Schema = {
		productLineValue: {
			type: 'string',
			title: '产品线',
			widget: 'select',
			placeholder: '请选择产品线',
			props: {
				allowClear: true,
				options: dict?.commodity_product_line_value
			}
		},
		createdByName: {
			type: 'string',
			title: '创建人',
			placeholder: '请输入创建人',
			props: {
				allowClear: true
			}
		}
		// updatedByName: {
		// 	type: 'string',
		// 	title: '更新人',
		// 	placeholder: '请输入更新人',
		// 	props: {
		// 		allowClear: true
		// 	}
		// },
		// createdTime: {
		// 	title: '更新时间',
		// 	type: 'array',
		// 	widget: 'dateRange'
		// }
	}
	return inputList
}
export const getColumns = (
	{
		goDetail,
		goEdit,
		goHistory
	}: {
		goDetail: (id: number,type:string) => void
		goEdit: (id: number,type:string) => void
		goHistory: (id: number) => void
	},
	dict: Record<string, any>,
	productLineOptions: any[]
) => [
	{
		title: '序号',
		dataIndex: 'id',
		width: '70px',
		render: (text: string, record: DataType, index: number) => <>{index + 1}</>
	},
	{
		title: '操作',
		dataIndex: 'operation',
		render: (text: string, record: DataType) => (
			<Space size="middle">
				<AuthWrapper permissionId="/system/monthly-plan/look">
					<a onClick={() => goDetail(record.id,'look')}>查看</a>
				</AuthWrapper>
				{productLineOptions?.some(item => item.value == record.productLineValue) ? (
					<AuthWrapper permissionId="/system/monthly-plan/edit">
						<a onClick={() => goEdit(record.id,'edit')}>编辑</a>
					</AuthWrapper>
				) : (
					''
				)}
				<AuthWrapper permissionId="/system/monthly-plan/history">
					<a onClick={() => goHistory(record.id)}>历史版本</a>
				</AuthWrapper>
			</Space>
		)
	},
	{
		title: '产品线',
		dataIndex: 'productLineValue',
		options: dict?.commodity_product_line_value,
		render: (text: string, record: DataType) => (
			<>{dict?.commodity_product_line_value?.find((i: any) => i.value == text)?.label} </>
		)
	},
	{
		title: '月计划',
		dataIndex: 'monthPlan',
		render: (text: string, record: DataType) => showStringByLength(text, 12)
	},
	{
		title: '创建人',
		dataIndex: 'createdByName',
		render: (text: string, record: DataType) => showStringByLength(text, 5)
	},
	// {
	// 	title: '更新人',
	// 	dataIndex: 'updatedByName',
	// 	render: (text: string, record: DataType) => showStringByLength(text, 5)
	// },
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
]
export const schema = (dict: Record<string, any>, type: number, productLineOptions: any[], areaOptions: any[]) => {
	return {
		type: 'object',
		column: 6,
		// labelWidth: 162,
		displayType: 'row',
		properties: {
			titleBar1: {
				type: 'string',
				widget: 'titleBar',
				props: {
					label: '基础设施'
				}
			},
			productLineValue: {
				type: 'string',
				title: '产品线',
				widget: 'select',
				placeholder: '请选择产品线',
				disabled: type == 2,
				props: {
					allowClear: true,
					options: productLineOptions
				},
				rules: [{ required: true, message: '请选择产品线' }],
				cellSpan: 6,
				labelCol: 6,
				fieldCol: 17
			},
			channelOutletsIdList: {
				type: 'array',
				title: '应用范围',
				widget: 'multiSelect',
				placeholder: '请选择应用范围',
				props: {
					allowClear: true,
					maxTagCount: 'responsive',
					optionFilterProp: 'label',
					options: areaOptions,
				},
				rules: [{ required: true, message: '请选择应用范围' }],
				cellSpan: 6,
				labelCol: 6,
				fieldCol: 17
			},
			time: {
				type: 'string',
				title: '月计划',
				widget: 'dateRange',
				bind: ['startTime', 'endTime'],
				rules: [
					{
						required: true,
						validator: (_: any, value: any) => {
							return value && value[0]
						},
						message: '请完成月计划信息'
					}
				],
				cellSpan: 4,
				labelCol: 9,
				fieldCol: 15
			},
			submittableMonth: {
				type: 'array',
				title: '可提交',
				widget: 'monthPlan',
				props: {
					options: dict?.commodity_month_plan_config_submittable_month
				},
				rules: [{ required: true, message: '请完成月计划信息' }],
				cellSpan: 2,
				labelCol: 8
			},

			titleBar2: {
				type: 'string',
				widget: 'titleBar',
				props: {
					label: '版次设置'
				},
				cellSpan: 6
			},
			maxSubmittableEdition: {
				type: 'string',
				title: '最多可提交版次',
				widget: 'textInput',
				props: {
					addonAfter: '版'
				},
				rules: [{ required: true, message: '请输入可提交版次' }],
				cellSpan: 6,
				labelCol: 6,
				fieldCol: 17
			},
			isAllowOverEditionSubmit: {
				type: 'string',
				title: '是否允许超版提交',
				widget: 'chooseRadio',
				props: {
					tip: '规定在最多可提交版次外，可超n版提交（例如：最多可提交5版，允许超3版提交）'
				},
				rules: [{ required: true }],
				cellSpan: 6,
				labelCol: 6,
				fieldCol: 18
			},
			overEditionSubmitNum: {
				type: 'string',
				title: '超版规定',
				widget: 'textInput',
				hidden: '{{formData.isAllowOverEditionSubmit !=1 }}',
				props: {
					addonBefore: '可超',
					addonAfter: '版提交'
				},
				rules: [{ required: true }],
				cellSpan: 6,
				labelCol: 6,
				fieldCol: 17
			},
			titleBar3: {
				type: 'string',
				widget: 'titleBar',
				props: {
					label: '提交设置'
				},
				cellSpan: 6
			},
			isAllowTimeoutSubmit: {
				type: 'string',
				title: '是否允许超时提交',
				widget: 'radio',
				props: {
					options: [
						{ label: '是', value: 1 },
						{ label: '否', value: 0 }
					]
				},
				rules: [{ required: true }],
				cellSpan: 6,
				labelCol: 6,
				fieldCol: 18
			},
			timeoutSubmitTime: {
				type: 'string',
				title: '超时提交设置',
				widget: 'dateRangeDisable',
				bind: ['timeoutSubmitStartTime', 'timeoutSubmitEndTime'],
				hidden: '{{formData.isAllowTimeoutSubmit !=1 }}',
				rules: [
					{
						required: true,
						validator: (_: any, value: any) => {
							return value && value[0]
						},
						message: '请选择超时时间'
					}
				],
				props: {
					disabled: type == 3
				},
				dependencies: ['time'],
				cellSpan: 6,
				labelCol: 6,
				fieldCol: 18
			},
			isSupportAdjustment: {
				type: 'string',
				title: '是否支持调整',
				widget: 'chooseRadio',
				props: {
					tip: '月计划周期外，可对某月发起调整计划（包含项目订单下月计划机型）。'
				},
				rules: [{ required: true }],
				cellSpan: 6,
				labelCol: 6,
				fieldCol: 18
			},
			adjustmentTypeList: {
				type: 'array',
				title: '调整类型',
				widget: 'checkboxes',
				props: {
					options: dict.commodity_month_plan_config_adjustment_type
				},
				hidden: '{{formData.isSupportAdjustment !=1 }}',
				rules: [{ required: true }],
				cellSpan: 6,
				labelCol: 6,
				fieldCol: 18
			},

			adjustTime: {
				type: 'string',
				title: '调整时间设置',
				widget: 'dateRangeDisable',
				bind: ['adjustmentStartTime', 'adjustmentEndTime'],
				hidden: '{{formData.isSupportAdjustment !=1 }}',
				rules: [{ required: true }],
				props: {
					disabled: type == 3
				},
				dependencies: ['time'],
				cellSpan: 6,
				labelCol: 6,
				fieldCol: 18
			},

			titleBar4: {
				type: 'string',
				widget: 'titleBar',
				props: {
					label: '提货核算设置'
				},
				cellSpan: 6
			},
			isAllowAdvancePickup: {
				type: 'string',
				title: '是否允许提前提货',
				widget: 'chooseRadio',
				props: {
					tip: '是否允许非月计划规定自然月对生效计划发起订单发货（例：7月份可对8月月计划发起订单发货）'
				},
				rules: [{ required: true }],
				cellSpan: 6,
				labelCol: 6,
				fieldCol: 18
			},
			accountingDate: {
				type: 'string',
				title: '核算日期',
				widget: 'tipDate',
				dependencies: ['time'],
				props: {
					disabled: type == 3,
					tip: '仅可设置月计划截止时间或超时提交截止时间之后。用于核算应用范围的月计划提货情况。核算时间之后不可再提交发货'
				},
				cellSpan: 6,
				labelCol: 6,
				fieldCol: 17
			},
			pickupRatioOperator: {
				type: 'string',
				title: '提货比例',
				widget: 'rangeNumber',
				props: {
					options: dict?.commodity_month_plan_config_pickup_ratio_operator,
					addonBefore: '整体提货量占比'
				},
				cellSpan: 3,
				labelCol: 9,
				fieldCol: 20
			},
			pickupRatio: {
				type: 'string',
				title: '',
				widget: 'inputNumber',
				props: {
					addonAfter: '为提货异常状态'
				},
				cellSpan: 3
			}
		}
	}
}
export const hisColumns = ({ goDetail }: { goDetail: (id: number,type:string) => void }) => [
	{
		title: '序号',
		dataIndex: 'id',
		width: 80,
		// align:'center',
		render: (text: string, record: any, index: number) => <>{index + 1}</>
	},
	{
		title: '操作',
		dataIndex: 'operation',
		render: (text: string, record: any) => (
			<Space size="middle">
				{/* <AuthWrapper permissionId="/system/monthly-plan/look"> */}
				<a onClick={() => goDetail(record.id,'history')}>查看</a>
				{/* </AuthWrapper> */}
			</Space>
		)
	},
	{
		title: '版本号',
		dataIndex: 'version',
		render: (text: number, record: any) => <>{text ? text : 0}</>
	},
	{
		title: '更新人',
		dataIndex: 'updatedByName'
	},
	{
		title: '创建时间',
		dataIndex: 'createdTime',
		render: (_: any, record: DataType) => (
			<>{record.createdTime ? dayjs(record.createdTime).format('YYYY-MM-DD HH:mm:ss') : '-'}</>
		)
	}
]

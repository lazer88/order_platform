import { ColumnsType } from '@shared/deps/antd'
import { Indicators, Periodicity } from './interface'
import { dict } from '../../../base/config'
import DictHandler, { STRUCTURE } from '@/utils/dict.handler'
import { toPrice } from '@/utils'

enum TASK_TEMPLATE_TYPE {
	PERIODICITY = 1, // 定期任务
	INDICATORS = 2 // 指标
}

enum TASK_TYPE {
	BASE = 1, // 基础任务
	CHALLENGE = 2, // 挑战任务
	INDICATORS = 3 // 多指标任务
}

const periodicity: ColumnsType<Partial<Periodicity>> = [
	{
		align: 'center',
		fixed: 'left',
		width: 70,
		title: '序号',
		render: (value, row, index) => {
			return index + 1
		}
	},
	{
		fixed: 'left',
		title: '销售公司',
		dataIndex: 'channelCode',
		filters: dict.map.sales_quota_sales_company?.map(({ label, value = '' }) => ({ text: label, value })),
		onFilter: (value, record) => {
			const { channelCode = '' } = record
			return channelCode.includes(value as string)
		},
		render: value => {
			return dict.sales_quota_sales_company?.[value]
		}
	},
	{
		align: 'end',
		width: 180,
		title: '年度任务（万元）',
		dataIndex: 'yearTask',
		render: value => {
			return toPrice(value)
		}
	},
	{
		title: '月度任务（万元）',
		children: [
			{
				align: 'end',
				title: '1月',
				dataIndex: 'monthTaskJan',
				render: value => {
					return toPrice(value)
				}
			},
			{
				align: 'end',
				title: '2月',
				dataIndex: 'monthTaskFeb',
				render: value => {
					return toPrice(value)
				}
			},
			{
				align: 'end',
				title: '3月',
				dataIndex: 'monthTaskMar',
				render: value => {
					return toPrice(value)
				}
			},
			{
				align: 'end',
				title: '4月',
				dataIndex: 'monthTaskApr',
				render: value => {
					return toPrice(value)
				}
			},
			{
				align: 'end',
				title: '5月',
				dataIndex: 'monthTaskMay',
				render: value => {
					return toPrice(value)
				}
			},
			{
				align: 'end',
				title: '6月',
				dataIndex: 'monthTaskJun',
				render: value => {
					return toPrice(value)
				}
			},
			{
				align: 'end',
				title: '7月',
				dataIndex: 'monthTaskJul',
				render: value => {
					return toPrice(value)
				}
			},
			{
				align: 'end',
				title: '8月',
				dataIndex: 'monthTaskAug',
				render: value => {
					return toPrice(value)
				}
			},
			{
				align: 'end',
				title: '9月',
				dataIndex: 'monthTaskSep',
				render: value => {
					return toPrice(value)
				}
			},
			{
				align: 'end',
				title: '10月',
				dataIndex: 'monthTaskOct',
				render: value => {
					return toPrice(value)
				}
			},
			{
				align: 'end',
				title: '11月',
				dataIndex: 'monthTaskNov',
				render: value => {
					return toPrice(value)
				}
			},
			{
				align: 'end',
				title: '12月',
				dataIndex: 'monthTaskDec',
				render: value => {
					return toPrice(value)
				}
			}
		]
	},
	{
		title: '季度任务（万元）',
		children: [
			{
				align: 'end',
				title: '一季度',
				dataIndex: 'q1Task',
				render: value => {
					return toPrice(value)
				}
			},
			{
				align: 'end',
				title: '二季度',
				dataIndex: 'q2Task',
				render: value => {
					return toPrice(value)
				}
			},
			{
				align: 'end',
				title: '三季度',
				dataIndex: 'q3Task',
				render: value => {
					return toPrice(value)
				}
			},
			{
				align: 'end',
				title: '四季度',
				dataIndex: 'q4Task',
				render: value => {
					return toPrice(value)
				}
			}
		]
	}
]

const indicators: ColumnsType<Partial<Indicators>> = [
	{
		align: 'center',
		width: 70,
		title: '序号',
		render: (value, row, index) => {
			return index + 1
		}
	},
	{
		title: '销售公司',
		dataIndex: 'channelCode',
		filters: dict.map.sales_quota_sales_company?.map(({ label, value = '' }) => ({ text: label, value })),
		onFilter: (value, record) => {
			const { channelCode = '' } = record
			return channelCode?.includes(value as string)
		},
		render: value => {
			return dict.sales_quota_sales_company?.[value]
		}
	},
	{
		align: 'end',
		title: '任务金额（万元）',
		dataIndex: 'taskSummaryMoney',
		render: value => {
			return toPrice(value)
		}
	},
	{
		align: 'end',
		title: '任务数量（台）',
		dataIndex: 'taskSummaryNum'
	},
	{
		align: 'end',
		title: '任务冷量（RT）',
		dataIndex: 'taskColdNum'
	}
]

export { TASK_TEMPLATE_TYPE, TASK_TYPE, periodicity, indicators }

import { ColumnsType } from '@shared/deps/antd'
import { Indicators, Periodicity } from './interface'
import DictHandler, { STRUCTURE } from '@/utils/dict.handler'

enum TASK_TEMPLATE {
	PERIODICITY = 1, // 定期任务
	INDICATORS = 2 // 指标
}

enum TASK_TYPE {
	BASE = 1, // 基础任务
	CHALLENGE = 2 // 挑战任务
}

const dict = await DictHandler('sales_task_channel', { structure: STRUCTURE.OBJECT_MAP })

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
		filters: dict.map.sales_task_channel?.map(({ label, value = '' }) => ({ text: label, value })),
		onFilter: (value, record) => {
			const { channelCode = '' } = record
			return channelCode.includes(value as string)
		},
		render: value => {
			return dict.sales_task_channel?.[value]
		}
	},
	{
		align: 'end',
		width: 180,
		title: '年度任务（万元）',
		dataIndex: 'yearTask'
	},
	{
		title: '月度任务（万元）',
		children: [
			{
				align: 'end',
				title: '1月',
				dataIndex: 'monthTaskJan'
			},
			{
				align: 'end',
				title: '2月',
				dataIndex: 'monthTaskFeb'
			},
			{
				align: 'end',
				title: '3月',
				dataIndex: 'monthTaskMar'
			},
			{
				align: 'end',
				title: '4月',
				dataIndex: 'monthTaskApr'
			},
			{
				align: 'end',
				title: '5月',
				dataIndex: 'monthTaskMay'
			},
			{
				align: 'end',
				title: '6月',
				dataIndex: 'monthTaskJun'
			},
			{
				align: 'end',
				title: '7月',
				dataIndex: 'monthTaskJul'
			},
			{
				align: 'end',
				title: '8月',
				dataIndex: 'monthTaskAug'
			},
			{
				align: 'end',
				title: '9月',
				dataIndex: 'monthTaskSep'
			},
			{
				align: 'end',
				title: '10月',
				dataIndex: 'monthTaskOct'
			},
			{
				align: 'end',
				title: '11月',
				dataIndex: 'monthTaskNov'
			},
			{
				align: 'end',
				title: '12月',
				dataIndex: 'monthTaskDec'
			}
		]
	},
	{
		title: '季度任务（万元）',
		children: [
			{
				align: 'end',
				title: '一季度',
				dataIndex: 'q1Task'
			},
			{
				align: 'end',
				title: '二季度',
				dataIndex: 'q2Task'
			},
			{
				align: 'end',
				title: '三季度',
				dataIndex: 'q3Task'
			},
			{
				align: 'end',
				title: '四季度',
				dataIndex: 'q4Task'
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
		filters: dict.map.sales_task_channel?.map(({ label, value = '' }) => ({ text: label, value })),
		onFilter: (value, record) => {
			const { channelCode = '' } = record
			return channelCode.includes(value as string)
		},
		render: value => {
			return dict.sales_task_channel?.[value]
		}
	},
	{
		align: 'end',
		title: '任务金额（万元）',
		dataIndex: 'taskSummaryMoney'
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

export { TASK_TEMPLATE, TASK_TYPE, periodicity, indicators }

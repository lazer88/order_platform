import { ColumnsType } from '@shared/deps/antd'
import { IndicatorSalesTaskColumns, PeriodSalesTaskColumns } from './interface'
import DictHandler, { STRUCTURE } from '@/utils/dict.handler'
import { toPrice } from '@/utils'

const DICT_KEYS = `sales_task_channel,sales_task_detail_status`
const dict = await DictHandler(DICT_KEYS, { structure: STRUCTURE.OBJECT })

const PERIODICITY_COLUMNS: ColumnsType<Partial<PeriodSalesTaskColumns>> = [
	{
		title: '时间',
		dataIndex: 'time'
	},
	{
		title: '基准任务',
		dataIndex: 'base',
		render: value => toPrice(value)
	},
	{
		title: '挑战任务',
		dataIndex: 'challenge',
		render: value => toPrice(value)
	}
]

const INDICATORS_COLUMNS: ColumnsType<Partial<IndicatorSalesTaskColumns>> = [
	{
		title: '任务金额（万元）',
		dataIndex: 'taskSummaryMoney',
		render: value => toPrice(value)
	},
	{
		title: '任务数量（台）',
		dataIndex: 'taskSummaryNum'
	},
	{
		title: '任务冷量（RT）',
		dataIndex: 'taskColdNum'
	}
]

export { dict, PERIODICITY_COLUMNS, INDICATORS_COLUMNS }

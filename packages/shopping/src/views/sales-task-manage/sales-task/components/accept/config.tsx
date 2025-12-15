import { ColumnsType } from '@shared/deps/antd'
import { Columns } from './interface'
import DictHandler, { STRUCTURE } from '@/utils/dict.handler'

const DICT_KEYS = `sales_task_channel,sales_task_detail_status`
const dict = await DictHandler(DICT_KEYS, { structure: STRUCTURE.OBJECT })

const columns: ColumnsType<Partial<Columns>> = [
	{
		title: '时间',
		dataIndex: 'time'
	},
	{
		title: '基准任务',
		dataIndex: 'base'
	},
	{
		title: '挑战任务',
		dataIndex: 'challenge'
	}
]

export { dict, columns }

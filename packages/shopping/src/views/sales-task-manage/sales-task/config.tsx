import { Schema } from '@shared/deps/form-render'
import { Columns, ColumnsMergeProps } from './interface'

const properties: Record<string, Schema> = {
	taskNameLike: {
		type: 'string',
		title: '任务名称',
		placeholder: '请输入任务名称'
	},
	taskNoLike: {
		type: 'string',
		title: '任务单号',
		placeholder: '请输入任务单号',
		props: {
			allowClear: true
		}
	},
	saleYear: {
		type: 'string',
		title: '销售年度',
		placeholder: '请选择销售年度',
		widget: 'datePicker',
		props: {
			picker: 'year',
			format: 'YYYY',
			allowClear: true
		}
	},
	taskCategory: {
		type: 'string',
		title: '任务品类',
		placeholder: '请选择任务品类',
		widget: 'select',
		options: [
			{
				label: '品类1',
				value: '1'
			},
			{
				label: '品类2',
				value: '2'
			}
		],
		props: {
			showSearch: true,
			allowClear: true
		}
	}
}

const columnsMerge: ColumnsMergeProps<Partial<Columns>> = config => [
	{
		width: 70,
		align: 'center',
		title: '序号',
		render: (text, record, index) => index + 1
	},
	{
		fixed: 'left',
		title: '操作',
		render: (value, record) => {
			const { actions: Actions } = config
			if (Actions) {
				return <Actions {...record} />
			}
		}
	},
	{
		title: '任务单号',
		dataIndex: 'taskNo'
	},
	{
		title: '任务名称',
		dataIndex: 'taskName'
	},
	{
		title: '销售年度',
		dataIndex: 'saleYear'
	},
	{
		title: '任务时间范围',
		dataIndex: 'taskTimeRange'
	},
	{
		title: '状态',
		dataIndex: 'status'
	},
	{
		title: '任务品类',
		dataIndex: 'taskCategory'
	},
	{
		title: '更新时间',
		dataIndex: 'updateTime'
	}
]

export { properties, columnsMerge }

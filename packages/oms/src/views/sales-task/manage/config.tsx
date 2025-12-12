import { Schema } from '@shared/deps/form-render'
import { Columns, ColumnsMergeProps } from './interface'

enum STATUS {
	NOT_START = 1,
	START = 2,
	ACCEPT = 3,
	END = 4
}

enum ACTION {
	UPDATE = '编辑',
	DELETE = '删除',
	VIEW = '查看'
}

const properties: Record<string, Schema> = {
	saleCompany: {
		type: 'number',
		title: '销售公司',
		placeholder: '请选择销售公司',
		widget: 'select',
		options: [
			{
				label: '公司1',
				value: '1'
			},
			{
				label: '公司2',
				value: '2'
			}
		],
		props: {
			showSearch: true,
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
	},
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
	status: {
		type: 'string',
		title: '状态',
		placeholder: '请选择状态',
		widget: 'select',
		options: {}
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
		title: '任务品类',
		dataIndex: 'taskCategory'
	},
	{
		title: '销售年度',
		dataIndex: 'saleYear'
	},
	{
		title: '状态',
		dataIndex: 'status'
	},
	{
		title: '任务时间范围',
		dataIndex: 'taskTimeRange'
	},
	{
		title: '销售公司',
		dataIndex: 'saleCompany'
	},
	{
		title: '所属部门',
		dataIndex: 'department'
	},
	{
		title: '更新人',
		dataIndex: 'updateUser'
	},
	{
		title: '更新时间',
		dataIndex: 'updateTime'
	}
]

export { STATUS, ACTION, properties, columnsMerge }

import { Schema } from '@shared/deps/form-render'
import { Columns, ColumnsMergeProps } from './interface'
import dayjs from 'dayjs'
import { DictHandler } from '@/utils'
import { STRUCTURE } from '@/utils/dict.handler'
import { Popover, Tag, Typography } from 'antd'
import {
	SALES_TASK_DETAIL_STATUS,
	SALES_TASK_DETAIL_STATUS_TYPE
} from '@oms/views/sales-task/manage/view/components/task/config'
import { category } from '@oms/views/sales-task/category/config'

const properties: Record<string, Schema> = {
	nameLike: {
		type: 'string',
		title: '任务名称',
		placeholder: '请输入任务名称',
		props: {
			allowClear: true,
			maxLength: 50
		}
	},
	codeLike: {
		type: 'string',
		title: '任务单号',
		placeholder: '请输入任务单号',
		props: {
			allowClear: true,
			maxLength: 14
		}
	},
	salesYear: {
		type: 'string',
		title: '销售年度',
		placeholder: '请选择销售年度',
		default: dayjs().format('YYYY'),
		widget: 'datePicker',
		props: {
			picker: 'year',
			format: 'YYYY',
			allowClear: true
		}
	},
	productionCategoryId: {
		type: 'string',
		title: '任务品类',
		placeholder: '请选择任务品类',
		widget: 'treeSelect',
		props: {
			allowClear: true,
			fieldNames: {
				label: 'name',
				value: 'id',
				children: 'children'
			},
			treeData: category
		}
	}
}

const sales_quota_detail_status = await DictHandler('sales_quota_detail_status', { structure: STRUCTURE.OBJECT })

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
				return <Actions tableRef={config.tableRef} {...record} />
			}
		}
	},
	{
		title: '任务单号',
		dataIndex: 'code'
	},
	{
		width: 180,
		title: '任务名称',
		dataIndex: 'name',
		ellipsis: {
			showTitle: false
		},
		render: value => {
			return (
				<Popover content={value} placement={'topLeft'} styles={{ body: { maxWidth: 300 } }}>
					{value}
				</Popover>
			)
		}
	},
	{
		title: '销售年度',
		dataIndex: 'salesYear'
	},
	{
		title: '任务时间范围',
		render: (_, record) => {
			const { taskStartDate, taskEndDate } = record
			return `${dayjs(taskStartDate).format('YYYY-MM-DD')} ~ ${dayjs(taskEndDate).format('YYYY-MM-DD')}`
		}
	},
	{
		title: '状态',
		dataIndex: 'status',
		render: (value: SALES_TASK_DETAIL_STATUS) => {
			return (
				<Typography.Link type={SALES_TASK_DETAIL_STATUS_TYPE[value]} strong>
					{sales_quota_detail_status[value]}
				</Typography.Link>
			)
		}
	},
	{
		title: '任务品类',
		dataIndex: 'productionCategoryName',
		render: value => {
			return <Tag color={'processing'}>{value}</Tag>
		}
	},
	{
		title: '更新时间',
		dataIndex: 'updatedTime',
		render: value => dayjs(value).format('YYYY-MM-DD HH:mm:ss')
	}
]

export { properties, columnsMerge }

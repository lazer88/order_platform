import { Schema } from '@shared/deps/form-render'
import { BaseType, Popover, Space, Tag, Typography } from '@shared/deps/antd'
import { Columns, ColumnsMergeProps } from './interface'
import { SALES_TASK_STATUS } from './view/components/header/config'
import { category } from '../category/config'
import dayjs from 'dayjs'
import DictHandler, { STRUCTURE } from '@/utils/dict.handler'
import Template from '@/components/template'

enum STATUS {
	NOT_START = 226,
	START = 227,
	ACCEPT = 228,
	END = 229
}

enum ACTION {
	UPDATE = '编辑',
	DELETE = '删除',
	VIEW = '查看'
}

const dict = await DictHandler(`sales_quota_status,sales_quota_sales_company`, { structure: STRUCTURE.OBJECT_MAP })

const SALES_TASK_STATUS_TYPE: Record<SALES_TASK_STATUS, BaseType | undefined> = {
	[SALES_TASK_STATUS.NOT_ISSUED]: 'warning',
	[SALES_TASK_STATUS.ISSUED]: void 0,
	[SALES_TASK_STATUS.ACCEPT]: 'success',
	[SALES_TASK_STATUS.END]: 'secondary'
}

const properties: Record<string, Schema> = {
	channelCode: {
		type: 'number',
		title: '销售公司',
		placeholder: '请选择销售公司',
		widget: 'select',
		props: {
			showSearch: true,
			allowClear: true,
			optionFilterProp: 'label',
			popupMatchSelectWidth: false,
			options: dict.map.sales_quota_sales_company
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
	},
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
	status: {
		type: 'string',
		title: '状态',
		placeholder: '请选择状态',
		widget: 'select',
		props: {
			options: dict.map.sales_quota_status
		}
	}
}

const columnsMerge: ColumnsMergeProps<Partial<Columns>> = config => [
	{
		fixed: 'left',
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
		title: '任务品类',
		dataIndex: 'productionCategoryName',
		render: value => {
			return (
				<Template open={value} fillers={'--'}>
					<Tag color="processing">{value}</Tag>
				</Template>
			)
		}
	},
	{
		title: '销售年度',
		dataIndex: 'salesYear'
	},
	{
		title: '状态',
		dataIndex: 'status',
		render: (value: SALES_TASK_STATUS) => {
			return (
				<Typography.Link type={SALES_TASK_STATUS_TYPE[value]} strong>
					{dict.sales_quota_status?.[value]}
				</Typography.Link>
			)
		}
	},
	{
		title: '任务时间范围',
		render: (_, record) => {
			const { taskStartDate, taskEndDate } = record
			return `${dayjs(taskStartDate).format('YYYY-MM-DD')} ~ ${dayjs(taskEndDate).format('YYYY-MM-DD')}`
		}
	},
	{
		width: 240,
		title: '销售公司',
		dataIndex: 'salesQuotaDetailVOList',
		ellipsis: {
			showTitle: false
		},
		render: (value: { channelCode: string }[]) => {
			const content = (
				<Space direction="vertical">
					{value?.map(({ channelCode }) => {
						return dict.sales_quota_sales_company?.[channelCode]
					})}
				</Space>
			)
			return (
				<Popover content={content} placement={'topLeft'}>
					{value.map(({ channelCode }) => dict.sales_quota_sales_company?.[channelCode]).join('、')}
				</Popover>
			)
		}
	},
	{
		title: '所属部门',
		dataIndex: 'orgName',
		ellipsis: {
			showTitle: false
		},
		render: value => {
			return (
				<Popover content={value} placement={'topLeft'}>
					{value}
				</Popover>
			)
		}
	},
	{
		title: '更新人',
		ellipsis: {
			showTitle: false
		},
		render: (_, record) => {
			const { updatedByNickName, updatedByUserName } = record
			const content = `${updatedByNickName}(${updatedByUserName})`
			return (
				<Popover content={content} placement={'topLeft'}>
					{content}
				</Popover>
			)
		}
	},
	{
		width: 180,
		title: '更新时间',
		dataIndex: 'updatedTime',
		render: value => dayjs(value).format('YYYY-MM-DD HH:mm:ss')
	},
	{
		title: '测试列',
		children: [
			{
				title: 'test1'
			},
			{
				title: 'test2'
			},
			{
				title: 'test3'
			}
		]
	}
]

export { STATUS, ACTION, properties, columnsMerge }

import React, { useMemo } from '@shared/deps/react'
import { FCP, Records } from './interface'
import { Descriptions, Space, Table, Tabs, Tag, Typography } from '@shared/deps/antd'
import { columns, dict } from './config'
import {
	SALES_TASK_DETAIL_STATUS,
	SALES_TASK_DETAIL_STATUS_COLOR
} from '@oms/views/sales-task/manage/view/components/task/config'
import { TASK_TEMPLATE } from '@oms/views/sales-task/manage/create/components/task/widgets/task/config'
import { useSetState } from '@shared/deps/ahooks'
import Drawer from '@/components/drawer'

const Index: React.FC<Partial<FCP>> = props => {
	const [records, setRecords] = useSetState<Partial<Records>>({})
	const VIEW_TITLE = useMemo(() => {
		const { saleYear, productionCategoryId, status = SALES_TASK_DETAIL_STATUS.WAIT_ACCEPT } = props.detail ?? {}
		return (
			<Space>
				<Typography.Text>
					{saleYear}年{productionCategoryId}销售任务
				</Typography.Text>
				<Tag color={SALES_TASK_DETAIL_STATUS_COLOR[status]}>{dict.sales_task_detail_status?.[status]}</Tag>
			</Space>
		)
	}, [props.detail])

	const TASK_ITEMS = useMemo(
		() => ({
			[TASK_TEMPLATE.PERIODICITY]: [
				{
					label: '月度任务',
					key: 'month',
					children: <Table rowKey={'id'} columns={columns} dataSource={records.month} />
				},
				{
					label: '季度任务',
					key: 'quarter',
					children: <Table rowKey={'id'} columns={columns} dataSource={records.quarter} />
				},
				{
					label: '年度任务',
					key: 'year',
					children: <Table rowKey={'id'} columns={columns} dataSource={records.year} />
				}
			],
			[TASK_TEMPLATE.INDICATORS]: [
				{
					label: '年度任务',
					key: 'year',
					children: <Table rowKey={'id'} columns={columns} dataSource={records.year} />
				}
			]
		}),
		[props.detail]
	)

	const items = useMemo(() => {
		const { taskTemplateType = TASK_TEMPLATE.PERIODICITY } = props.detail ?? {}
		return TASK_ITEMS[taskTemplateType]
	}, [props.detail?.taskTemplateType])

	return (
		<Drawer
			title={VIEW_TITLE}
			open={props.open}
			width={720}
			closeButtonProps={props.closeButtonProps}
			okButtonProps={props.okButtonProps}
			onClose={props.onClose}
			onOk={props.onOk}
		>
			<Descriptions bordered column={2}>
				<Descriptions.Item label="任务单号">{props.detail?.taskNo}</Descriptions.Item>
				<Descriptions.Item label="任务名称">{props.detail?.name}</Descriptions.Item>
				<Descriptions.Item label="销售年度">{props.detail?.saleYear}</Descriptions.Item>
				<Descriptions.Item label="任务时间范围">{props.detail?.timeRange?.join('~')}</Descriptions.Item>
				<Descriptions.Item label="更新人">{props.detail?.updateBy}</Descriptions.Item>
				<Descriptions.Item label="更新时间">{props.detail?.updateTime}</Descriptions.Item>
			</Descriptions>
			<Tabs items={items} />
		</Drawer>
	)
}

export default React.memo(Index)

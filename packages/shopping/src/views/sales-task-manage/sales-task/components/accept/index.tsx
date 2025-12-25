import React, { useMemo } from '@shared/deps/react'
import { FCP } from './interface'
import { Descriptions, Space, Table, Tabs, Tag, Typography } from '@shared/deps/antd'
import { PERIODICITY_COLUMNS, INDICATORS_COLUMNS } from './config'
import { dict } from '@oms/views/sales-task/manage/view/config'
import {
	SALES_TASK_DETAIL_STATUS,
	SALES_TASK_DETAIL_STATUS_COLOR
} from '@oms/views/sales-task/manage/view/components/task/config'
import { TASK_TEMPLATE_TYPE } from '@oms/views/sales-task/manage/view/config'
import Drawer from '@/components/drawer'
import dayjs from 'dayjs'

const Index: React.FC<Partial<FCP>> = props => {
	const VIEW_TITLE = useMemo(() => {
		const { salesYear, productionCategoryName, status = SALES_TASK_DETAIL_STATUS.WAIT_ACCEPT } = props.record ?? {}
		return (
			<Space>
				<Typography.Text>
					{salesYear}年{productionCategoryName}销售任务
				</Typography.Text>
				<Tag color={SALES_TASK_DETAIL_STATUS_COLOR[status]}>{dict.sales_quota_detail_status?.[status]}</Tag>
			</Space>
		)
	}, [props.record])

	const tabBarExtraContent = useMemo(() => {
		const { taskTemplateType = TASK_TEMPLATE_TYPE.PERIODICITY } = props.record ?? {}
		if (taskTemplateType === TASK_TEMPLATE_TYPE.PERIODICITY) {
			return {
				right: <Typography.Text>单位：万元</Typography.Text>
			}
		}
	}, [props.record])

	const TASK_ITEMS = useMemo(
		() => ({
			[TASK_TEMPLATE_TYPE.PERIODICITY]: [
				{
					label: '月度任务',
					key: 'month',
					children: (
						<Table
							rowKey={'id'}
							columns={PERIODICITY_COLUMNS}
							dataSource={props.info?.month}
							pagination={false}
						/>
					)
				},
				{
					label: '季度任务',
					key: 'quarter',
					children: (
						<Table
							rowKey={'id'}
							columns={PERIODICITY_COLUMNS}
							dataSource={props.info?.quarter}
							pagination={false}
						/>
					)
				},
				{
					label: '年度任务',
					key: 'year',
					children: (
						<Table
							rowKey={'id'}
							columns={PERIODICITY_COLUMNS}
							dataSource={props.info?.year}
							pagination={false}
						/>
					)
				}
			],
			[TASK_TEMPLATE_TYPE.INDICATORS]: [
				{
					label: '年度任务',
					key: 'year',
					children: (
						<Table
							rowKey={'id'}
							columns={INDICATORS_COLUMNS}
							dataSource={props.info?.indicator}
							pagination={false}
						/>
					)
				}
			]
		}),
		[props.record, props.info]
	)

	const items = useMemo(() => {
		const { taskTemplateType = TASK_TEMPLATE_TYPE.PERIODICITY } = props.record ?? {}
		return TASK_ITEMS[taskTemplateType]
	}, [props.record?.taskTemplateType, TASK_ITEMS])

	return (
		<Drawer
			title={VIEW_TITLE}
			open={props.open}
			width={720}
			loading={props.loading}
			closeButtonProps={props.closeButtonProps}
			okButtonProps={props.okButtonProps}
			onClose={props.onClose}
			onOk={props.onOk}
		>
			<Descriptions bordered column={2}>
				<Descriptions.Item label="任务单号">{props.record?.code}</Descriptions.Item>
				<Descriptions.Item label="任务品类">{props.record?.productionCategoryName}</Descriptions.Item>
				<Descriptions.Item label="销售年度">{props.record?.salesYear}</Descriptions.Item>
				<Descriptions.Item label="任务时间范围">
					{dayjs(props.record?.taskStartDate).format('YYYY-MM-DD')} ~{' '}
					{dayjs(props.record?.taskEndDate).format('YYYY-MM-DD')}
				</Descriptions.Item>
				<Descriptions.Item label="更新时间">
					{dayjs(props.record?.updatedTime).format('YYYY-MM-DD HH:mm:ss')}
				</Descriptions.Item>
			</Descriptions>
			<Tabs items={items} tabBarExtraContent={tabBarExtraContent} />
		</Drawer>
	)
}

export default React.memo(Index)

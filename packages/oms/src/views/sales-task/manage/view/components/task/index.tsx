import React, { useCallback, useMemo } from '@shared/deps/react'
import { Descriptions, Input, Space, Table, Tabs, Tag, Typography } from '@shared/deps/antd'
import { detailColumns, getColumns, SALES_TASK_DETAIL_STATUS, SALES_TASK_DETAIL_STATUS_COLOR } from './config'
import { Columns, FCP, State } from './interface'
import { useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import { dict } from '../../config'
import { useEffect } from 'react'
import { TASK_TEMPLATE } from '../../../create/components/task/widgets/task/config'
import Drawer from '@/components/drawer'

const Index: React.FC<Partial<FCP>> = props => {
	const [state, setState] = useSetState<Partial<State>>({ records: props.records })

	const actions: React.FC<Partial<Columns>> = useCallback(record => {
		const onView = () => {
			const { saleYear } = props
			const { yearTask } = record
			const yearRecords = [{ time: `${saleYear}年`, base: yearTask }]
			console.log(yearRecords)
			setState({ view: { open: true, yearRecords, ...record } })
		}
		return <Typography.Link onClick={onView}>查看</Typography.Link>
	}, [])

	const columns = useMemo(() => {
		return getColumns({ actions })
	}, [])

	const onSearch = useMemoizedFn((value: string) => {
		const records = props.records?.filter(item => {
			const { channelCode = '' } = item
			const channelName = dict.sales_task_channel?.[channelCode]
			return channelName?.includes(value)
		})
		setState({ records })
	})

	const VIEW_TITLE = useMemo(() => {
		const { channelCode = '', status = SALES_TASK_DETAIL_STATUS.WAIT_ACCEPT } = state.view ?? {}
		const { productionCategoryId } = props ?? {}
		return (
			<Space>
				<Typography.Text>
					{dict.sales_task_channel?.[channelCode]}--{productionCategoryId}
				</Typography.Text>
				<Tag color={SALES_TASK_DETAIL_STATUS_COLOR[status]}>{dict.sales_task_detail_status?.[status]}</Tag>
			</Space>
		)
	}, [state.view?.channelCode])

	const TASK_ITEMS = useMemo(
		() => ({
			[TASK_TEMPLATE.PERIODICITY]: [
				{
					label: '月度任务',
					key: 'month',
					children: <Table rowKey={'id'} columns={detailColumns} dataSource={state.view?.monthRecords} />
				},
				{
					label: '季度任务',
					key: 'quarter',
					children: <Table rowKey={'id'} columns={detailColumns} dataSource={state.view?.quarterRecords} />
				},
				{
					label: '年度任务',
					key: 'year',
					children: <Table rowKey={'id'} columns={detailColumns} dataSource={state.view?.yearRecords} />
				}
			],
			[TASK_TEMPLATE.INDICATORS]: [
				{
					label: '年度任务',
					key: 'year',
					children: <Table rowKey={'id'} columns={detailColumns} dataSource={state.view?.yearRecords} />
				}
			]
		}),
		[state.view]
	)

	const items = useMemo(() => {
		const { taskTemplateType = TASK_TEMPLATE.PERIODICITY } = props ?? {}
		return TASK_ITEMS[taskTemplateType]
	}, [props.taskTemplateType])

	const init = useMemoizedFn(() => {
		const { records } = props
		setState({ records })
	})

	useEffect(init, [props.records])

	return (
		<Space size="middle" direction="vertical" style={{ width: '100%' }}>
			<Input.Search
				style={{ width: 'fit-content' }}
				placeholder="请输入销售公司名称"
				allowClear
				maxLength={100}
				enterButton
				onSearch={onSearch}
			/>
			<Table
				rowKey={'id'}
				columns={columns}
				dataSource={state.records}
				pagination={{ defaultPageSize: 20, showSizeChanger: true, showTotal: total => `共 ${total} 条` }}
			/>
			<Drawer
				title={VIEW_TITLE}
				open={state.view?.open}
				width={720}
				closeButtonProps={{ ghost: false, value: '关闭' }}
				okButtonProps={{ show: false }}
				onClose={() => setState({ view: void 0 })}
			>
				<Descriptions bordered column={2}>
					<Descriptions.Item label="任务单号">{props?.taskNo}</Descriptions.Item>
					<Descriptions.Item label="任务名称">{props?.name}</Descriptions.Item>
					<Descriptions.Item label="销售年度">{props?.saleYear}</Descriptions.Item>
					<Descriptions.Item label="任务时间范围">{props?.timeRange?.join('~')}</Descriptions.Item>
					<Descriptions.Item label="更新人">{state.view?.updateBy}</Descriptions.Item>
					<Descriptions.Item label="更新时间">{state.view?.updateTime}</Descriptions.Item>
				</Descriptions>
				<Tabs items={items} />
			</Drawer>
		</Space>
	)
}

export default React.memo(Index)

import useLocation from '@/hooks/use-location'
import React, { useEffect, useCallback, useMemo } from '@shared/deps/react'
import { Descriptions, Form, Input, Popover, Space, Table, Tabs, Tag, Typography } from '@shared/deps/antd'
import {
	getColumns,
	SALES_TASK_DETAIL_STATUS,
	SALES_TASK_DETAIL_STATUS_COLOR,
	PERIODICITY_COLUMNS,
	INDICATORS_COLUMNS,
	TASK_TYPE
} from './config'
import { Columns, PeriodicityResult, State } from './interface'
import { useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import { dict, TASK_TEMPLATE_TYPE } from '../../config'
import { getIndicatorsSalesTaskInfo, getPeriodicitySalesTaskInfo } from '@/api/sales-task/manage'
import Drawer from '@/components/drawer'
import { getSalesTaskInfoById } from '@/api/sales-task/manage'

import { Columns as Main } from '../../../interface'
import { SearchOutlined } from '@ant-design/icons'
import Template from '@/components/template'
import dayjs from 'dayjs'
import style from './style.module.scss'

const Index: React.FC = () => {
	const [form] = Form.useForm()
	const { state: History } = useLocation()
	const {
		id = 0,
		code,
		name,
		salesYear,
		taskStartDate,
		taskEndDate,
		productionCategoryName,
		taskTemplateType = TASK_TEMPLATE_TYPE.PERIODICITY
	} = (History as Partial<Main>) ?? {}
	const [state, setState] = useSetState<Partial<State>>({})

	const onView = useCallback(
		(record: Partial<Columns>) => {
			const { id, taskId, status, updatedByNickName, updatedByUserName, updatedTime, channelCode } = record
			const params = {
				taskTemplateType: taskTemplateType,
				taskId,
				taskDetailId: id
			}
			setState({ view: { open: true, loading: true } })
			if (taskTemplateType === TASK_TEMPLATE_TYPE.PERIODICITY) {
				getPeriodicitySalesTaskInfo<Partial<PeriodicityResult>[]>(params)
					.then(({ data }) => {
						const base = data?.find(item => item?.type === TASK_TYPE.BASE)
						const challenge = data?.find(item => item?.type === TASK_TYPE.CHALLENGE)
						const monthRecords = Array.from({ length: 12 }).map((_, index) => {
							const month = index + 1
							const field = `monthTask${new Date(new Date().getFullYear(), index).toLocaleString(
								'en-US',
								{ month: 'short' }
							)}`
							return {
								key: index,
								time: `${month}月`,
								base: base?.[field as keyof PeriodicityResult],
								challenge: challenge?.[field as keyof PeriodicityResult]
							}
						})
						const quarterRecords = Array.from({ length: 4 }).map((_, index) => {
							const quarter = index + 1
							const QUARTER = ['一', '二', '三', '四']
							const field = `q${quarter}Task`
							return {
								key: index,
								time: `第${QUARTER[index]}季度`,
								base: base?.[field as keyof PeriodicityResult],
								challenge: challenge?.[field as keyof PeriodicityResult]
							}
						})
						const yearRecords = [
							{
								key: 1,
								time: `${salesYear}年`,
								base: base?.yearTask,
								challenge: challenge?.yearTask
							}
						]
						setState({
							view: {
								open: true,
								channelCode,
								status,
								updatedByNickName,
								updatedByUserName,
								updatedTime,
								monthRecords,
								quarterRecords,
								yearRecords,
								loading: false
							}
						})
					})
					.catch(() => {
						setState({
							view: {
								open: true,
								channelCode,
								status,
								updatedByUserName,
								updatedByNickName,
								updatedTime,
								loading: false
							}
						})
					})
			} else if (taskTemplateType === TASK_TEMPLATE_TYPE.INDICATORS) {
				getIndicatorsSalesTaskInfo(params)
					.then(({ data }) => {
						const { taskSummaryMoney, taskSummaryNum, taskColdNum } = data
						const indicator = [{ key: 1, taskSummaryMoney, taskSummaryNum, taskColdNum }]
						setState({
							view: {
								open: true,
								channelCode,
								status,
								updatedByUserName,
								updatedByNickName,
								updatedTime,
								indicator,
								loading: false
							}
						})
					})
					.catch(() => {
						setState({
							view: {
								open: true,
								channelCode,
								status,
								updatedByUserName,
								updatedByNickName,
								updatedTime,
								loading: false
							}
						})
					})
			}
		},
		[state.view]
	)

	const actions: React.FC<Partial<Columns>> = useCallback(record => {
		return <Typography.Link onClick={() => onView(record)}>查看</Typography.Link>
	}, [])

	const columns = useMemo(() => {
		return getColumns({ actions })
	}, [])

	const tabBarExtraContent = useMemo(() => {
		if (taskTemplateType === TASK_TEMPLATE_TYPE.PERIODICITY) {
			return {
				right: <Typography.Text>单位：万元</Typography.Text>
			}
		}
	}, [taskTemplateType])

	const onSearch = useMemoizedFn(() => {
		form.validateFields().then(formData => {
			const { name } = formData
			const records = state.base?.filter(item => {
				const { channelCode = '' } = item
				const channelName = dict.sales_quota_sales_company?.[channelCode]
				return channelName?.includes(name)
			})
			setState({ records })
		})
	})

	const VIEW_TITLE = useMemo(() => {
		const { channelCode = '', status = SALES_TASK_DETAIL_STATUS.WAIT_ACCEPT } = state.view ?? {}
		return (
			<Space>
				<Typography.Text ellipsis>
					{dict.sales_quota_sales_company?.[channelCode]}--{productionCategoryName}
				</Typography.Text>
				<Tag color={SALES_TASK_DETAIL_STATUS_COLOR[status]}>{dict.sales_quota_detail_status?.[status]}</Tag>
			</Space>
		)
	}, [state.view])

	const TASK_ITEMS = useMemo(() => {
		return {
			[TASK_TEMPLATE_TYPE.PERIODICITY]: [
				{
					label: '月度任务',
					key: 'month',
					children: (
						<Table columns={PERIODICITY_COLUMNS} dataSource={state.view?.monthRecords} pagination={false} />
					)
				},
				{
					label: '季度任务',
					key: 'quarter',
					children: (
						<Table
							columns={PERIODICITY_COLUMNS}
							dataSource={state.view?.quarterRecords}
							pagination={false}
						/>
					)
				},
				{
					label: '年度任务',
					key: 'year',
					children: (
						<Table columns={PERIODICITY_COLUMNS} dataSource={state.view?.yearRecords} pagination={false} />
					)
				}
			],
			[TASK_TEMPLATE_TYPE.INDICATORS]: [
				{
					label: '年度任务',
					key: 'year',
					children: (
						<Table columns={INDICATORS_COLUMNS} dataSource={state.view?.indicator} pagination={false} />
					)
				}
			]
		}
	}, [state.view])

	const items = useMemo(() => {
		return TASK_ITEMS[taskTemplateType]
	}, [taskTemplateType, TASK_ITEMS])

	const init = useMemoizedFn(() => {
		setState({ loading: true })
		getSalesTaskInfoById(id)
			.then(({ data }) => {
				setState({ base: data, records: data })
			})
			.finally(() => setState({ loading: false }))
	})

	useEffect(init, [])

	return (
		<Space size="middle" direction="vertical" style={{ width: '100%' }}>
			<Form form={form}>
				<Form.Item name={'name'}>
					<Input
						style={{ width: 'fit-content' }}
						placeholder="请输入销售公司名称"
						allowClear
						maxLength={100}
						suffix={
							<Typography.Text type="secondary">
								<SearchOutlined />
								<button type="submit" hidden onClick={onSearch} />
							</Typography.Text>
						}
						onClear={onSearch}
					/>
				</Form.Item>
			</Form>
			<Table
				rowKey={'id'}
				loading={state.loading}
				columns={columns}
				dataSource={state.records}
				pagination={false}
			/>
			<Drawer
				title={VIEW_TITLE}
				open={state.view?.open}
				width={720}
				loading={state.view?.loading}
				className={style.drawer}
				closeButtonProps={{ ghost: false, value: '关闭' }}
				okButtonProps={{ show: false }}
				onClose={() => setState({ view: void 0 })}
			>
				<Descriptions bordered column={2}>
					<Descriptions.Item label="任务单号">{code}</Descriptions.Item>
					<Descriptions.Item label="任务名称">
						<Popover content={name} placement={'topLeft'} styles={{ body: { maxWidth: 180 } }}>
							<div
								style={{
									maxWidth: 180,
									textOverflow: 'ellipsis',
									overflow: 'hidden',
									whiteSpace: 'nowrap'
								}}
							>
								{name}
							</div>
						</Popover>
					</Descriptions.Item>
					<Descriptions.Item label="销售年度">{salesYear}</Descriptions.Item>
					<Descriptions.Item label="任务时间范围">
						{dayjs(taskStartDate).format('YYYY-MM-DD')} ~ {dayjs(taskEndDate).format('YYYY-MM-DD')}
					</Descriptions.Item>
					<Descriptions.Item label="更新人">
						<Popover
							content={`${state.view?.updatedByNickName}(${state.view?.updatedByUserName})`}
							placement={'topLeft'}
							styles={{ body: { maxWidth: 180 } }}
						>
							<div
								style={{
									maxWidth: 180,
									textOverflow: 'ellipsis',
									overflow: 'hidden',
									whiteSpace: 'nowrap'
								}}
							>
								{state.view?.updatedByNickName}({state.view?.updatedByUserName})
							</div>
						</Popover>
					</Descriptions.Item>
					<Descriptions.Item label="更新时间">
						<Template open={!!state.view?.updatedTime} fillers={'--'}>
							{dayjs(state.view?.updatedTime).format('YYYY-MM-DD HH:mm:ss')}
						</Template>
					</Descriptions.Item>
				</Descriptions>
				<Tabs items={items} tabBarExtraContent={tabBarExtraContent} />
			</Drawer>
		</Space>
	)
}

export default React.memo(Index)

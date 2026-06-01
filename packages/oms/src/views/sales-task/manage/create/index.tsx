import useLocation from '@/hooks/use-location'
import React, { useImperativeHandle, useMemo, useRef } from 'react'

import { useMemoizedFn, useSetState } from 'ahooks'
import { App, Button, Divider, Modal, Space, Steps, Tag, Typography } from 'antd'
import { actions, ACTIONS, STEP } from './config'
import { CRef, Location, State } from './interface'
import { eventBus } from '@/utils/common'
import { ExclamationCircleFilled, ExclamationCircleOutlined } from '@ant-design/icons'
import { getSalesTaskSave, getSalesTaskRelease } from '@/api/sales-task/manage'
import { CATEGORY_MAP } from '../../category/config'
import { TASK_TYPE } from './components/task/widgets/detail/config'
import ScrollBar from '@/components/scroll-bar'
import Template from '@/components/template'
import items from './items'
import style from './style.module.scss'
import dayjs from 'dayjs'

const Index = React.forwardRef<Partial<CRef>, { action: ACTIONS }>((props, ref) => {
	const contentRef = useRef<CRef>(null)
	const { action = ACTIONS.CREATE } = props
	const { state: History } = useLocation() as Location
	const { id, current = STEP.BASE, formData } = History ?? {}
	const { message } = App.useApp()
	const [state, setState] = useSetState<State>({ current: 0, actions: {}, fail: {} })

	const Content = useMemo(() => {
		return items[current].component ?? React.forwardRef(() => <></>)
	}, [current])

	const prev = useMemo(() => current !== 0, [current])
	const next = useMemo(() => current !== items.length - 1, [current])
	const done = useMemo(() => current === items.length - 1, [current])

	const onCancel = useMemoizedFn(() => {
		setState({ actions: { cancel: true } })
	})

	const onCancelConfirm = useMemoizedFn(() => {
		eventBus.$emit('closeCurrentPage')
	})

	const onPrev = useMemoizedFn(() => {
		eventBus.$emit('update-sub-menu', { ...History, current: current - 1 })
	})

	const onNext = useMemoizedFn(() => {
		setState({ actions: { next: true } })
		contentRef.current
			?.submit()
			.then(() => {
				eventBus.$emit('update-sub-menu', { ...History, current: current + 1 })
			})
			.catch(({ message, channel }) => {
				if (channel?.length) {
					setState({ fail: { open: true, message, channel, eliminate: () => onEliminate(onNext) } })
				}
			})
			.finally(() => {
				setState({ actions: { next: false } })
			})
	})

	const getSubmitInfo = useMemoizedFn(() => {
		const {
			name,
			salesYear,
			productionCategoryId = 0,
			timeRange = [],
			selectedChannelCodeList
		} = formData?.[STEP.BASE] ?? {}
		const { type: taskTemplateType } = CATEGORY_MAP.get(productionCategoryId) ?? {}
		const [timeStart, timeEnd] = timeRange
		const { detail = {} } = formData?.[STEP.TASK] ?? {}
		return {
			taskId: id,
			name,
			salesYear,
			productionCategoryId,
			taskStartDate: new Date(dayjs(timeStart).format('YYYY-MM-DD HH:mm:ss')).getTime(),
			taskEndDate: new Date(dayjs(timeEnd).format('YYYY-MM-DD 23:59:59')).getTime(),
			taskTemplateType,
			selectedChannelCodeList,
			baseTaskList: detail[TASK_TYPE.BASE],
			challengeTaskList: detail[TASK_TYPE.CHALLENGE],
			multiIndicatorTaskList: detail[TASK_TYPE.INDICATORS]
		}
	})

	const onEliminate = useMemoizedFn((resolve: () => void) => {
		const { channel = [] } = state.fail
		const { selectedChannelCodeList: channelCodes } = formData?.[STEP.BASE] ?? {}
		const selectedChannelCodeList = channelCodes?.filter(code => !channel?.some(item => item.channelCode === code))
		const { detail } = formData?.[STEP.TASK] ?? {}
		const formDataProcess = {
			...formData,
			[STEP.BASE]: { ...formData?.[STEP.BASE], selectedChannelCodeList },
			[STEP.TASK]: {
				...formData?.[STEP.TASK],
				detail: {
					...detail,
					[TASK_TYPE.BASE]: detail?.[TASK_TYPE.BASE]?.filter(
						item => !channel.some(({ channelCode }) => channelCode === item.channelCode)
					),
					[TASK_TYPE.CHALLENGE]: detail?.[TASK_TYPE.CHALLENGE]?.filter(
						item => !channel.some(({ channelCode }) => channelCode === item.channelCode)
					),
					[TASK_TYPE.INDICATORS]: detail?.[TASK_TYPE.INDICATORS]?.filter(
						item => !channel.some(({ channelCode }) => channelCode === item.channelCode)
					)
				}
			}
		}
		contentRef.current?.setValues(formDataProcess[current])
		setState({ fail: {} })
		setTimeout(resolve, 300)
		eventBus.$emit('update-sub-menu', { ...History, formData: formDataProcess })
	})

	const onSave = useMemoizedFn(() => {
		const params = getSubmitInfo()
		if (params.selectedChannelCodeList?.length) {
			setState({ actions: { save: true } })
			getSalesTaskSave(params).then(({ data }) => {
				const { productionCategoryId = 0 } = formData?.[STEP.BASE] ?? {}
				const { passed, conflictSalesQuota } = data
				if (passed) {
					message.success('保存成功')
					onCancelConfirm()
				} else {
					const { name = '' } = CATEGORY_MAP.get(productionCategoryId) ?? {}
					const message = `任务时间范围内，以下销售公司已存在${name}任务`
					setState({
						actions: { save: false },
						fail: {
							open: true,
							message,
							channel: conflictSalesQuota,
							eliminate: () => onEliminate(onSave)
						}
					})
				}
			})
		} else {
			message.error('销售公司不能为空')
		}
	})

	const onRelease = useMemoizedFn(() => {
		contentRef.current
			?.submit()
			.then(() => {
				const params = getSubmitInfo()
				setState({ actions: { release: true } })
				getSalesTaskRelease(params).then(({ data }) => {
					const { productionCategoryId = 0 } = formData?.[STEP.BASE] ?? {}
					const { passed, conflictSalesQuota } = data
					if (passed) {
						message.success('下发成功')
						onCancelConfirm()
					} else {
						const { name = '' } = CATEGORY_MAP.get(productionCategoryId) ?? {}
						const message = `任务时间范围内，以下销售公司已存在${name}任务`
						setState({
							actions: { release: false },
							fail: {
								open: true,
								message,
								channel: conflictSalesQuota,
								eliminate: () => onEliminate(onRelease)
							}
						})
					}
				})
			})
			.catch(err => {
				message.error(err.message)
			})
	})

	useImperativeHandle(ref, () => contentRef.current!)

	return (
		<div className={style.container}>
			<Steps current={current} size={'small'} labelPlacement="vertical" items={items} style={{ width: 360 }} />
			<ScrollBar className={style.scroll}>
				<Content ref={contentRef} />
			</ScrollBar>
			<Divider size={'middle'} />
			<Space size={'middle'}>
				<Button onClick={onCancel}>取消</Button>
				<Template open={prev}>
					<Button
						type="primary"
						ghost
						disabled={state.actions.save || state.actions.release}
						onClick={onPrev}
					>
						上一步
					</Button>
				</Template>
				<Template open={next}>
					<Button type="primary" loading={state.actions.next} onClick={onNext}>
						下一步
					</Button>
				</Template>
				<Template open={done}>
					<Button
						type="primary"
						loading={state.actions.save}
						disabled={state.actions.release}
						onClick={onSave}
					>
						保存
					</Button>
				</Template>
				<Template open={done}>
					<Button
						type="primary"
						loading={state.actions.release}
						disabled={state.actions.save}
						onClick={onRelease}
					>
						下发
					</Button>
				</Template>
			</Space>
			<Modal
				title="操作确认"
				open={state.actions.cancel}
				width={380}
				onCancel={() => setState({ actions: { cancel: false } })}
				onOk={onCancelConfirm}
			>
				<Space direction="vertical" size="small">
					<Typography.Text strong style={{ paddingLeft: 22 }}>
						取消{actions[action]}
					</Typography.Text>
					<Typography.Text type="danger">
						<Space size="small">
							<ExclamationCircleOutlined />
							取消后，填写的信息将不会保存，是否继续？
						</Space>
					</Typography.Text>
				</Space>
			</Modal>
			<Modal
				title="校验失败"
				open={state.fail.open}
				onCancel={() => setState({ fail: {} })}
				okText={'剔除并继续'}
				onOk={state.fail.eliminate}
			>
				<Space direction={'vertical'} size={'middle'}>
					<Typography.Text type="danger">
						<Space>
							<ExclamationCircleFilled />
							{state.fail.message}
						</Space>
					</Typography.Text>
					<Space direction={'vertical'} style={{ paddingLeft: 22 }}>
						{state.fail.channel?.map((item, index) => {
							return <Tag key={index}>{item.channelName}</Tag>
						})}
					</Space>
				</Space>
			</Modal>
		</div>
	)
})

export type { Location, CRef }

export { ACTIONS }

export default React.memo(Index)

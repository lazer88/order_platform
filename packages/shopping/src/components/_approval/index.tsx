import useLocation from '@/hooks/use-location'
import React, { useEffect, useRef, useState } from '@shared/deps/react'
import { useSetState } from '@shared/deps/ahooks'

import { Button, Spin, Table, message, notification } from '@shared/deps/antd'
import { getUserTaskState, getTaskListPage, setUserTaskComplete } from '@/api/approval'
import ReactBus from '@/utils/react-bus'
import type { FCP, State } from './interface'
import { actionConfig, columns, schema } from './config'
import ScrollBar from '@/components/scroll-bar'
import Template from '@/components/template'
import TitleBar from '../title-bar'
import FormRender, { FormInstance } from '../form-render'
import modules from './style.module.scss'

const Index: React.FC<FCP> = props => {
	const { isApprovalConfig = true, externalSubmit, taskHandlerRequest = setUserTaskComplete } = props
	const form = useRef<FormInstance>(null)
	const { state: HistoreState } = useLocation()
	const [submit, setSubmit] = useState(false)
	const [taskState, setTaskState] = useSetState<State>({
		taskId: '',
		taskName: '',
		formKey: '',
		taskKey: '',
		businessType: '',
		needToAppointNextNodeAssignee: false
	})

	const isApproval = isApprovalConfig && !!taskState.formKey && taskState.formKey !== 'blank'

	const onClose = () => {
		ReactBus.$emit('closeCurrentPage', { to: props.toClosePath })
	}

	const onSubmit = () => {
		form.current?.validateFields().then((value: { actionType: string }) => {
			const { processInstanceId } = HistoreState || {}
			const { taskId } = taskState || {}
			const { actionType, ...obj } = value
			const params = {
				...value,
				actionType: parseInt(actionType),
				actionName: actionConfig[actionType],
				processInstanceId,
				taskId
			}
			setSubmit(true)
			if (externalSubmit) {
				externalSubmit(params)
				setSubmit(false)
			} else {
				taskHandlerRequest(params)
					.then(() => {
						message.success('提交成功')
						onClose()
					})
					.finally(() => {
						setSubmit(false)
					})
			}
		})
	}

	useEffect(() => {
		const getTaskState = (id?: string) => {
			if (isApprovalConfig) {
				return getUserTaskState({ processInstanceId: id })
			} else {
				return new Promise<{ data: null }>(resolve => resolve({ data: null }))
			}
		}
		if (props.id) {
			Promise.all([getTaskState(props.id), getTaskListPage({ processInstanceId: props.id })]).then(
				([{ data }, { data: taskList }]) => {
					const { taskName, taskKey, taskId, formKey, needToAppointNextNodeAssignee } = data?.[0] || {}
					const businessType = taskKey?.split('-')?.[1]
					const taskState = {
						taskName,
						taskKey,
						taskId,
						formKey,
						needToAppointNextNodeAssignee,
						businessType,
						taskList
					}
					setTaskState(taskState)
					props.onAsyncState?.(taskState)
				}
			)
		} else {
			props.onAsyncState?.()
		}
	}, [])

	return (
		<div className={modules.approval}>
			<ScrollBar style={{ minHeight: 'calc(100vh - 222px)' }}>
				<Spin spinning={props.loading}>
					{props.children}
					<Template open={isApproval}>
						<TitleBar label={taskState.taskName} />
						<FormRender
							labelWidth={props.labelWidth}
							ref={form}
							schema={schema(taskState)}
							style={{ overflow: 'inherit' }}
						/>
					</Template>
					<TitleBar label="审批记录" />
					<Table rowKey="id" columns={columns} dataSource={taskState.taskList} pagination={false} />
				</Spin>
			</ScrollBar>
			<div className="btn-page">
				<Button type="primary" ghost onClick={onClose}>
					{isApproval ? '取消' : '关闭'}
				</Button>
				{isApproval && (
					<Button type="primary" loading={submit} onClick={onSubmit}>
						提交
					</Button>
				)}
			</div>
		</div>
	)
}

export type { State }

export default Index

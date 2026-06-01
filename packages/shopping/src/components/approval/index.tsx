import useLocation from '@/hooks/use-location'
import React, { useEffect, useImperativeHandle, useMemo, useRef } from '@shared/deps/react'
import { useBoolean, useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import { ApproveTaskProps, FCP, Locations, ParamsProps, State, ACP, TaskInfo } from './interface'
import { Button, Spin, Table, message } from '@shared/deps/antd'
import { AContext, columns } from './config'

import { getUserTaskState, getTaskListPage as getDefaultTaskListPage, setUserTaskComplete } from '@/api/approval'
import { FormInstance } from '@/components/form-render'
import { isArray } from '@shared/deps/lodash'
import Title from '@/components/title-bar'
import Template from '@/components/template'
import ApprovalTemplate, { FCP as TFCP } from './components/template'
import ScrollBar from '../scroll-bar'
import ReactBus from '@/utils/react-bus'
import { cx } from '@shared/deps'
import style from './style.module.scss'
import TransferModal, { ModuleProps } from './components/transfer-modal'

const Index: React.FC<Partial<FCP>> = React.forwardRef((props, ref) => {
	const form = useRef<FormInstance>(null)
	const scrollRef = useRef<HTMLDivElement>(null)
	const { showProgressName = false } = props
	const { state: HistoryState } = useLocation() as unknown as Locations
	// 抽屉引入需要从props获取参数
	const { processInstanceId, path, id } = useMemo(() => {
		console.log('HistoryState', HistoryState)
		if (props.isDrawer) {
			return props ?? {}
		}
		return HistoryState ?? {}
	}, [])

	const [transferModal, setTransferModal] = useSetState<ModuleProps>({
		open: false
	})
	const [loading, { toggle }] = useBoolean(false)
	const [
		{
			className,
			showTaskInfo = true,
			cancelButtonProps,
			okButtonProps,
			footer,
			getTaskListPage = getDefaultTaskListPage
		},
		setProps
	] = useSetState(props)
	const [state, setState] = useSetState<Partial<State>>({
		list: [],
		options: [],
		submit: false,
		allowTransfer: false
	})

	const showDefaultFooter = !!(state.formKey || cancelButtonProps || okButtonProps)

	const onCancel = () => {
		ReactBus.$emit('closeCurrentPage', { to: path })
	}

	const getApprovalParams = useMemoizedFn(() => {
		return new Promise<ParamsProps>((resolve, reject) => {
			form?.current
				?.validateFields()
				.then(value => {
					const { taskId, processInstanceId, options } = state
					const { actionType, fileList, content, nextNodeAssigneeList } =
						value as unknown as Partial<ApproveTaskProps>
					const type = Math.floor(actionType ?? 0)
					const actionName = options?.find(col => col.value === actionType)?.label
					const params = {
						actionType: type,
						actionName,
						taskId,
						processInstanceId,
						fileList: fileList?.map(obj => {
							return {
								fileName: obj.name,
								fileUrl: obj.src
							}
						}),
						content,
						nextNodeAssigneeList,
						businessDataJson: JSON.stringify({
							eventName: actionName,
							approvalComments: content,
							id: id
						})
					}
					resolve(params)
				})
				.catch(err => reject(err))
		})
	})

	const onSubmit = () => {
		getApprovalParams().then(params => {
			setState({ submit: true })
			setUserTaskComplete(params)
				.then(() => {
					message.success('审批成功')
					onCancel()
				})
				.catch(() => {
					setState({ submit: false })
				})
		})
	}

	const getTaskInfo = () => {
		return new Promise<void>((resolve, reject) => {
			if (processInstanceId && showTaskInfo) {
				getTaskListPage({ processInstanceId, showProgressName })
					.then(({ data }) => {
						const list = isArray(data)
							? data?.map((col: object, index: number) => ({ ...col, key: index + 1 }))
							: data
								? [{ key: 1, ...data }]
								: []
						setState({ list })
						resolve()
					})
					.catch(reject)
			} else {
				resolve()
			}
		})
	}

	const init = () => {
		return new Promise<Partial<TaskInfo> | undefined>((resolve, reject) => {
			if (processInstanceId && !props.see) {
				getUserTaskState({ processInstanceId })
					.then(({ data }) => {
						const [info] = data ?? []
						if (info) {
							setState({ ...info })
						} else {
							setState({ processInstanceId })
						}
						resolve(info)
					})
					.catch(reject)
			} else {
				resolve(void 0)
			}
		})
	}

	const onAsyncInit = () => {
		return new Promise<Partial<TaskInfo> | undefined>((resolve, reject) => {
			Promise.all([init(), getTaskInfo()])
				.then(([taskInfo]) => resolve(taskInfo))
				.catch(reject)
		})
	}

	const onAsyncEffect: TFCP['onAsyncEffect'] = config => {
		const { options } = config
		setState({ options })
	}

	const setApprovalProps = <K extends keyof FCP>(key: K, value: FCP[K]) => {
		console.log(key, value)

		setProps({ [key]: value })
	}

	const onVariablesMapChange = useMemoizedFn((variablesMap: State['variablesMap']) => {
		setState({ variablesMap: { ...state.variablesMap, ...variablesMap } })
	})
	const onTransfer = () => {
		setTransferModal({
			open: true
		})
	}
	const approvalContextValue = {
		...state,
		form,
		scrollRef,
		toggle,
		onAsyncInit,
		onCancel,
		getTaskInfo,
		getApprovalParams,
		setApprovalState: setState,
		setApprovalProps,
		onVariablesMapChange
	}

	useImperativeHandle(ref, () => approvalContextValue)

	useEffect(() => {
		setProps(props)
	}, [props])
	console.log(okButtonProps)

	return (
		<div className={cx(style.approval, className)}>
			<AContext.Provider value={approvalContextValue}>
				<Spin spinning={loading}>
					<div className={style.approval_container}>
						<ScrollBar ref={scrollRef} className={style.approval_scroll}>
							{props.children}
							<div className={'approval_class'}>
								<Template open={!!state.taskName}>
									<Title className={style.title} label={state.taskName ?? ''} />
									<ApprovalTemplate
										ref={form}
										formKey={state.formKey}
										assignOrg={state.assignOrg}
										assignPost={state.assignPost}
										conditionExpressionMap={state.conditionExpressionMap}
										variablesMap={state.variablesMap}
										onAsyncEffect={onAsyncEffect}
									/>
								</Template>
								<Template open={!!processInstanceId && showTaskInfo}>
									<Title className={style.title} label="审批记录" />
									<Table
										className="table-wrapper-margin"
										rowKey="id"
										columns={columns}
										dataSource={state.list}
										pagination={false}
									/>
								</Template>
							</div>
						</ScrollBar>
						<Template
							open={footer !== void 0}
							fillers={
								<Template open={showDefaultFooter}>
									<div className={style.btns}>
										<Template open={cancelButtonProps?.show ?? true}>
											<Button type="primary" ghost onClick={onCancel} {...cancelButtonProps}>
												{cancelButtonProps?.value ?? '取消'}
											</Button>
										</Template>
										<Template open={state?.allowTransfer}>
											<Button type="primary" loading={state.submit} onClick={onTransfer}>
												转审
											</Button>
										</Template>
										<Template open={okButtonProps?.show ?? true}>
											<Button
												type="primary"
												loading={state.submit}
												onClick={onSubmit}
												{...okButtonProps}
											>
												{okButtonProps?.value ?? '提交'}
											</Button>
										</Template>
									</div>
								</Template>
							}
						>
							{footer ? <div className={style.btns}>{footer}</div> : <></>}
						</Template>
					</div>
				</Spin>
			</AContext.Provider>
			<TransferModal
				width={600}
				{...transferModal}
				onCancel={() => setTransferModal({ open: false })}
				taskId={state?.taskId}
			></TransferModal>
		</div>
	)
})

export type { FCP, ACP }

export { AContext }

export default Index

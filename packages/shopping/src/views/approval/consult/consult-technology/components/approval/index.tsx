import useLocation from '@/hooks/use-location'
import React, { useEffect, useImperativeHandle, useMemo, useRef } from '@shared/deps/react'
import { useBoolean, useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import { ApproveTaskProps, FCP, Locations, ParamsProps, State, ACP, TaskInfo } from './interface'
import { Button, Spin, Table, message } from '@shared/deps/antd'
import { AContext, columns } from './config'

import { getUserTaskState, getTaskListPage, setUserTaskComplete } from '@/api/approval'
import { FormInstance } from '@/components/form-render'
import Title from '@/components/title-bar'
import Template from '@/components/template'
import ApprovalTemplate, { FCP as TFCP } from '@/components/approval/components/template'
import ScrollBar from '@/components/scroll-bar'
import ReactBus from '@/utils/react-bus'
import { cx } from '@shared/deps'
import style from './style.module.scss'
import { useSelector } from 'react-redux'
import { StoreState } from '@/store'
import { getConsultListPage } from '@/api/consult/technical'
import { DictHandler, getBtnJurisdiction, showStringByLength } from "@/utils/common";
import { ObjectMapStructure } from '@/utils/dict.handler'

const keys = `consult_technology_root_org_whitelist_config`
const dict = await DictHandler(keys, {
    structure: ObjectMapStructure
})

const Index = React.forwardRef<ACP, FCP>((props, ref) => {
	const form = useRef<FormInstance>(null)
	const { processInstanceId, todoTasks, id } = props?.drawerState ?? {}
	const { user } = useSelector((store: StoreState) => store.counter)

	console.log(props?.drawerState)

	const [loading, { toggle }] = useBoolean(false)
	const [{ className, cancelButtonProps, okButtonProps, footer }, setProps] = useSetState(props)
	const [state, setState] = useSetState<Partial<State>>({
		list: [],
		options: [],
		submit: false,
		drawerParams: void 0
	})

	const showDefaultFooter = !!(state.formKey || cancelButtonProps || okButtonProps)

	const onParamsHandler = useMemoizedFn(() => {
		return new Promise<ParamsProps>(resolve => {
			form?.current?.validateFields().then(value => {
				const { taskId, processInstanceId, options, taskKey } = state
				const { actionType, fileList, content, nextNodeAssigneeList } =
					value as unknown as Partial<ApproveTaskProps>
				const type = Math.floor(actionType ?? 0)
				const actionName = options?.find(col => col.value === actionType)?.label
				const params = {
					actionType: type,
					actionName,
					taskId,
					taskKey,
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
						id: state?.drawerParams?.id
					})
				}
				resolve(params)
			})
		})
	})
	const onSubmit = () => {
		onParamsHandler().then(params => {
			setState({ submit: true })
			setUserTaskComplete(params)
				.then(() => {
					message.success('审批成功')
				})
				.catch(() => {
					setState({ submit: false })
				})
		})
	}

	const whiteTrue = useMemo(() => {
		const rootOrgId = user.rootOrgId || ''
		return dict?.consult_technology_root_org_whitelist_config?.[rootOrgId] !== undefined
	}, [user, dict])

	const getTaskInfo = () => {
		return new Promise<void>((resolve, reject) => {
			console.log(state)
			if (processInstanceId) {
				// getTaskListPage({ processInstanceId: processInstanceId })
				getConsultListPage({
					processKeyList: [
						'consult_technology_inner', ...whiteTrue ? ['consult_technology'] : []
					],
					businessId: id
				})
					.then(({ data }) => {
						const list = data?.map((col: object, index: number) => ({ ...col, key: index + 1 }))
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
				const setInfoData = (data: any) => {
					const [info] = data ?? []
					if (info) {
						setState(info)
					} else {
						setState({ processInstanceId })
					}
					resolve(info)
				}
				// todoTasks
				// 	? setInfoData(
				// 			todoTasks?.filter((item: { assignee: number | undefined }) => item?.assignee === user?.id)
				// 	  )
				// 	: 
					getUserTaskState({ processInstanceId })
							.then(({ data }) => {
								setInfoData(data)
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

	const onSetApprovalProps = <K extends keyof FCP>(key: K, value: FCP[K]) => {
		setProps({ [key]: value })
	}

	useEffect(() => {
		setProps(props)
	}, [props])

	const onVariablesMapChange = useMemoizedFn((variablesMap: State['variablesMap']) => {
		setState({ variablesMap: { ...state.variablesMap, ...variablesMap } })
	})

	const ApprovalContext = {
		...state,
		form,
		toggle,
		onAsyncInit,
		onSetApprovalState: setState,
		onParamsHandler,
		onSetApprovalProps,
		onVariablesMapChange
	}

	useImperativeHandle(ref, () => ApprovalContext)

	return (
		<div className={cx(style.approval, className)}>
			<AContext.Provider value={ApprovalContext}>
				<Spin spinning={loading}>
					<ScrollBar style={{ height: `calc(100vh - 136px)` }}>
						{props.children}
						<Template open={!!state.taskName && props?.drawerState?.showType != 'see'}>
							<Title label={state.taskName ?? ''} />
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
						<Template open={!(!processInstanceId && props.see)}>
							<Title label="审批记录" />
							<Table rowKey="id" columns={columns} dataSource={state.list} pagination={false} />
						</Template>
					</ScrollBar>
					<Template
						open={footer !== void 0}
						fillers={
							<Template open={showDefaultFooter}>
								<div className={style.btns}>
									{/* <Template open={cancelButtonProps?.show ?? true}>
										<Button type="primary" ghost onClick={onCancel} {...cancelButtonProps}>
											{cancelButtonProps?.value ?? '取消'}
										</Button>
									</Template> */}
									<Template open={okButtonProps?.show ?? true}>
										<Button type="primary" onClick={onSubmit} {...okButtonProps}>
											{okButtonProps?.value ?? '提交'}
										</Button>
									</Template>
								</div>
							</Template>
						}
					>
						{footer ?? <></>}
					</Template>
				</Spin>
			</AContext.Provider>
		</div>
	)
})

export type { FCP, ACP }

export { AContext }

export default Index

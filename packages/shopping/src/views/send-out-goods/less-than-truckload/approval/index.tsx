import useLocation from '@/hooks/use-location'
import React, { useRef } from '@shared/deps/react'
import { FormInstance } from '@/components/form-render'
import Approval, { ACP } from '@/components/approval'
import View from '../view'
import { setTaskHandler } from '@/api/send-out-goods/redelivery-application'

import { Locations } from '../view/interface'
import ReactBus from '@/utils/react-bus'
import { State, TaskCompletedResult } from '../../redelivery-application/approval/interface'
import { useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import FailInfo from '../../redelivery-application/approval/fail-info'
import { message } from 'antd'

const getIsLtlTask = (taskName: string = '', value: any) => {
	return taskName === '销售公司选择发运方案' ? value : void 0
}

const Index: React.FC = () => {
	const atr = useRef<ACP>(null)
	const form = useRef<FormInstance>(null)
	const { state: History } = useLocation() as Locations
	const [state, setState] = useSetState<Partial<State>>({})

	const getFormDatas = useMemoizedFn((actionType?: number) => {
		return new Promise<any>(resolve => {
			if (actionType === 1) {
				form.current?.validateFields().then(resolve)
			} else {
				resolve({})
			}
		})
	})

	const onSubmit = () => {
		const { id, businessKey } = History ?? {}
		const { taskName, getApprovalParams, setApprovalState } = atr.current ?? {}
		getApprovalParams?.().then(result => {
			getFormDatas(result.actionType).then(formData => {
				const redevelopmentId = businessKey ?? id
				const { ltlInfoList } = formData
				const params = {
					ltlInfoList: getIsLtlTask(taskName, ltlInfoList),
					redevelopmentId,
					taskHandleInfo: result
				}
				setApprovalState?.({ submit: true })
				setTaskHandler<TaskCompletedResult | null>(params)
					.then(({ data }) => {
						const {
							result,
							noRedevelopmentQtyList,
							redevelopmentFailList,
							errorErpCodeList,
							errorWarehouseCodeList
						} = data ?? {}
						if (result) {
							ReactBus.$emit('closeCurrentPage')
						} else {
							if (errorErpCodeList?.length) {
								setState({ open: true, errorErpCodeList })
							} else if (errorWarehouseCodeList?.length) {
								setState({ open: true, errorWarehouseCodeList })
							} else {
								setState({ open: true, noRedevelopmentQtyList, redevelopmentFailList })
							}
						}
					})
					.finally(() => {
						setApprovalState?.({ submit: false })
					})
			})
		})
	}

	const init = () => {
		const { onAsyncInit, setApprovalProps } = atr.current ?? {}
		onAsyncInit?.().then(taskInfo => {
			if (taskInfo) {
				setApprovalProps?.('okButtonProps', { onClick: onSubmit })
			} else {
				message.error('任务信息获取失败，请重试')
				ReactBus.$emit('closeCurrentPage')
			}
		})
	}

	return (
		<Approval ref={atr}>
			<View ref={form} onAsyncInit={init} />
			<FailInfo
				open={state.open}
				noRedevelopmentQtyList={state.noRedevelopmentQtyList}
				redevelopmentFailList={state.redevelopmentFailList}
				onCancel={() => setState({ open: false })}
				onOk={() => setState({ open: false })}
			/>
		</Approval>
	)
}

export default Index

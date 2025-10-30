import React, { useRef } from '@shared/deps/react'
import { FormInstance } from '@/components/form-render'
import Approval, { ACP } from '@/components/approval'
import View from '../view'
import { useLocation } from 'react-router-dom'
import { Locations } from '../view/interface'
import ReactBus from '@/utils/react-bus'
import { useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import { message } from 'antd'
import { setTaskHandler } from '@/api/order-management/redelivery-application'
import { receiptApprovalHandler } from '@/api/order-management/receipt-approval'

const getIsLtlTask = (taskName: string = '', value: any) => {
	return taskName === '销售公司选择发运方案' ? value : void 0
}

const Index: React.FC = () => {
	const atr = useRef<ACP>(null)
	const form = useRef<FormInstance>(null)
	const { state: History } = useLocation() as Locations
	console.log('History', History);

	// const getFormDatas = useMemoizedFn((actionType?: number) => {
	// 	return new Promise<any>(resolve => {
	// 		if (actionType === 1) {
	// 			console.log(actionType);

	// 			// form.current?.validateFields().then(resolve)
	// 			resolve({})
	// 		} else {
	// 			resolve({})
	// 		}
	// 	})
	// })

	const onSubmit = () => {
		const { id, businessKey } = History ?? {}
		const { taskName, onParamsHandler, onSetApprovalState } = atr.current ?? {}
		onParamsHandler?.().then(result => {
			// getFormDatas(result.actionType).then(formData => {
			const orderDeliveryReceiptFileApprovalId = businessKey ?? id
			// const { ltlInfoList } = formData
			const params = {
				// ltlInfoList: getIsLtlTask(taskName, ltlInfoList),
				orderDeliveryReceiptFileApprovalId,
				taskHandleInfo: result
			}
			onSetApprovalState?.({ submit: true })
			receiptApprovalHandler(params)
				.then(({ data }) => {
					const { isSuccess, errorMessage } = data ?? {}
					if (isSuccess) {
						message.success('审批成功！')
						ReactBus.$emit('closeCurrentPage')
					} else {
						message.error(errorMessage)

					}
					// else {
					// 	if (errorErpCodeList?.length) {
					// 		// setState({ open: true, errorErpCodeList })
					// 	} else {
					// 		// setState({ open: true, noRedevelopmentQtyList, redevelopmentFailList })
					// 	}
					// }
				})
				.finally(() => {
					onSetApprovalState?.({ submit: false })
				})
			// })
		})
	}

	const init = () => {
		const { onAsyncInit, onSetApprovalProps } = atr.current ?? {}
		onAsyncInit?.().then(taskInfo => {
			if (taskInfo) {
				console.log(taskInfo);

				onSetApprovalProps?.('okButtonProps', { onClick: onSubmit })
			} else {
				// message.error('任务信息获取失败，请重试')
				// ReactBus.$emit('closeCurrentPage')
			}
		})
	}

	return (
		<Approval ref={atr}>
			<View onAsyncInit={init} />
			{/* <FailInfo
				open={state.open}
				noRedevelopmentQtyList={state.noRedevelopmentQtyList}
				redevelopmentFailList={state.redevelopmentFailList}
				onCancel={() => setState({ open: false })}
				onOk={() => setState({ open: false })}
			/> */}
		</Approval>
	)
}

export default Index

import React, { useEffect, useRef, useState } from '@shared/deps/react'
import { FormInstance } from '@/components/form-render'
import Approval, { ACP } from '@/components/approval'
import View from '../view'
import { useLocation } from 'react-router-dom'
import { Locations } from '../view/interface'
import ReactBus from '@/utils/react-bus'
import { useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import { message } from 'antd'
import { setTaskHandler } from '@/api/order-management/redelivery-application'
import {
	notSecondCategoryOrderDeliveryReceiptFileApprovalCompleteTask,
	receiptApprovalHandler
} from '@/api/order-management/receipt-approval'
import { queryTaskFormFieldPermission } from '@/api/order-management/order/approve'

const getIsLtlTask = (taskName: string = '', value: any) => {
	return taskName === '销售公司选择发运方案' ? value : void 0
}

const Index = (props: { listType?: 'order' }) => {
	const { listType } = props
	const atr = useRef<ACP>(null)
	const formRef = useRef<FormInstance>(null)
	const [editableFieldTags, setEditableFieldTags] = useState<string[]>([])
	const { state: History } = useLocation() as Locations

	const onSubmit = () => {
		const { id, businessKey } = History ?? {}
		const { taskName, onParamsHandler, onSetApprovalState } = atr.current ?? {}
		console.log(formRef)

		onParamsHandler?.().then(async result => {
			const orderDeliveryReceiptFileApprovalId = businessKey ?? id
			console.log(result)
			const params = {
				orderDeliveryReceiptFileApprovalId,
				shippingFile: void 0,
				taskHandleInfo: result
			}
			if (result.actionType === 1) {
				let res = await formRef?.current?.validateFields()
				console.log(res)
				params.shippingFile = res.sendFile?.map((v: { src: string }) => ({
					...v,
					ossUrl: v.src,
					classification: 8
				}))?.[0]
			}

			onSetApprovalState?.({ submit: true })
			let api = listType ? notSecondCategoryOrderDeliveryReceiptFileApprovalCompleteTask : receiptApprovalHandler
			api(params)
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
				console.log(taskInfo)
				onSetApprovalProps?.('okButtonProps', { onClick: onSubmit })
				queryTaskFormFieldPermission({
					processInstanceId: taskInfo?.processInstanceId,
					taskKey: taskInfo?.taskKey
				}).then(({ data }) => {
					console.log(data)
					setEditableFieldTags(data?.editableFieldTags)
				})
			} else {
				// message.error('任务信息获取失败，请重试')
				// ReactBus.$emit('closeCurrentPage')
			}
		})
	}

	return (
		<Approval ref={atr}>
			<View ref={formRef} onAsyncInit={init} editableFieldTags={editableFieldTags} />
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

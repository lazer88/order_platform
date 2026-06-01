import useLocation from '@/hooks/use-location'
import React, { useRef } from '@shared/deps/react'
import { FormInstance, WatchProperties } from '@/components/form-render'
import Approval, { ACP } from '@/components/approval'
import View, { ViewRefProps } from '../view'
import { setTaskHandler } from '@/api/order-management/redelivery-application'

import { Locations } from '../view/interface'
import { ReactBus } from '@/utils/common'
import _ from '@shared/deps/lodash'
import { useSetState, useMemoizedFn } from '@shared/deps/ahooks'
import { State, TaskCompletedResult } from './interface'
import {
	getAllocateVehicleInfoList,
	getCompensationInfo,
	getDimensionalityReduction,
	getSatisfiableInfoList
} from './utils'
import { Columns } from '../view/components/redelivery-commodity-info-list/interface'
import FailInfo from './fail-info'
import { dict } from '../view/config'
import style from '../view/style.module.scss'
import { message } from '@shared/deps/antd'

const Index: React.FC = () => {
	const atr = useRef<ACP>(null)
	const form = useRef<ViewRefProps>(null)
	const { state: History } = useLocation() as Locations
	const [state, setState] = useSetState<Partial<State>>({})

	const watch: WatchProperties = {
		'#': fromData => {
			const { form } = atr.current ?? {}
			const { orderRedeliveryApplyList } = fromData as {
				orderRedeliveryApplyList?: Partial<{ redevelopmentPlanItemList: Partial<Columns> }>[]
			}
			const list = orderRedeliveryApplyList
				?.reduce<Partial<Columns>[]>((prev, cur) => {
					return prev.concat(cur.redevelopmentPlanItemList ?? [])
				}, [])
				.filter(item => item.redevelopmentSatisfiable === 0)
				.map(item => {
					const { code, redevelopmentNotSatisfiableReason = '', redevelopmentNotSatisfiableReasonMsg } = item
					const reasonMsg = redevelopmentNotSatisfiableReasonMsg
						? ' ' + redevelopmentNotSatisfiableReasonMsg
						: ''
					return `明细行: ${code} ${dict.order_delivery_redevelopment_not_satisfiable_reason?.[redevelopmentNotSatisfiableReason]}${reasonMsg}`
				})
			const content = form?.current?.getValueByPath('content') as string
			const str = content?.replace(/((\u200b){5}|\n(\u200b){5})(.*|.*\n.*)+/, '')
			const contentValue = `${str ?? ''}${str ? '\n' : ''}\u200b\u200b\u200b\u200b\u200b${list?.join('\n')}`
			form?.current?.setValueByPath('content', contentValue)
		}
	}

	const getFormDatas = useMemoizedFn((actionType?: number) => {
		return new Promise<any>(resolve => {
			if (actionType === 1) {
				form.current?.validateFields().then(resolve)
			} else {
				const { orderRedeliveryApplyList, finalProductStorageRemark } = form.current?.getValues() ?? {}
				resolve({ orderRedeliveryApplyList, finalProductStorageRemark })
			}
		})
	})

	const onSubmit = () => {
		const { id, businessKey } = History ?? {}
		const { taskName, onParamsHandler, onSetApprovalState } = atr.current ?? {}
		onParamsHandler?.().then(result => {
			const { actionType } = result
			getFormDatas(actionType).then(formData => {
				const redevelopmentId = businessKey ?? id
				const {
					paymentAccountId,
					multiplePlacesUnloadDistance,
					insufficientVehicleCompensationPrice = 0,
					compensationPrice = 0,
					allocateVehicleInfoList,
					orderRedeliveryApplyList,
					payPriceDifference,
					finalProductStorageRemark = ''
				} = formData
				const { uneditableFieldTags } = form.current ?? {}
				const compensationInfo = getCompensationInfo(
					{
						paymentAccountId,
						multiplePlacesUnloadDistance,
						insufficientVehicleCompensationPrice,
						compensationPrice
					},
					{ payPriceDifference, taskName }
				)
				const satisfiableInfoList = getSatisfiableInfoList(getDimensionalityReduction(orderRedeliveryApplyList))
				const params = {
					redevelopmentId,
					compensationInfo,
					allocateVehicleInfoList: getAllocateVehicleInfoList(allocateVehicleInfoList, {
						taskName,
						redevelopmentId
					}),
					satisfiableInfoList,
					finalProductStorageRemark: uneditableFieldTags?.includes('finalProductStorageRemark')
						? void 0
						: finalProductStorageRemark,
					taskHandleInfo: {
						...result
					}
				}
				if (satisfiableInfoList?.length && actionType === 1) {
					message.error('存在不可改发商品、无法通过审批')
				} else {
					onSetApprovalState?.({ submit: true })
					setTaskHandler<Partial<TaskCompletedResult> | null>(params)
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
							onSetApprovalState?.({ submit: false })
						})
				}
			})
		})
	}

	const init = () => {
		const { onAsyncInit, onSetApprovalProps } = atr.current ?? {}
		onAsyncInit?.().then(taskInfo => {
			if (taskInfo) {
				onSetApprovalProps?.('okButtonProps', { onClick: onSubmit })
			} else {
				message.error('任务信息获取失败，请重试')
				ReactBus.$emit('closeCurrentPage')
			}
		})
	}

	return (
		<Approval ref={atr} className={style.approval}>
			<View ref={form} watch={watch} onAsyncInit={init} />
			<FailInfo
				open={state.open}
				noRedevelopmentQtyList={state.noRedevelopmentQtyList}
				redevelopmentFailList={state.redevelopmentFailList}
				errorWarehouseCodeList={state.errorWarehouseCodeList}
				onCancel={() => setState({ open: false })}
				onOk={() => setState({ open: false })}
			/>
		</Approval>
	)
}

export default Index

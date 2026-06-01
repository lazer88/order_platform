import useLocation from '@/hooks/use-location'
import React, { useRef } from '@shared/deps/react'
import { FormInstance, WatchProperties } from '@/components/form-render'
import Approval, { ACP } from '@/components/approval'
import View, { ViewRefProps } from '../view'
import { setTaskHandler } from '@/api/order-management/less-than-truckload'

import { Locations } from '../view/interface'
import ReactBus from '@/utils/react-bus'
import { State, TaskCompletedResult } from '../../redelivery-application/approval/interface'
import { useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import FailInfo from '../../redelivery-application/approval/fail-info'
import { getSatisfiableInfoList } from '../../redelivery-application/approval/utils'
import { Columns as LtlColumns } from '../view/components/ltl-info/interface'
import { Columns } from '../../redelivery-application/view/components/redelivery-commodity-info-list/interface'
import { dict } from '../config'
import style from '../../redelivery-application/view/style.module.scss'
import { message } from '@shared/deps/antd'
import { TASK_NAME } from '../view/config'

const getIsLtlTask = (taskName: string = '', logisticsCompany: string, value: Partial<LtlColumns>[]) => {
	const IS_SF = logisticsCompany === 'SF'
	const LTL_INFO = value?.map(item => {
		return {
			...item,
			isSelected: IS_SF ? true : item.isSelected,
			type: IS_SF ? '4' : item.type,
			paymentMethod: IS_SF ? 2 : item.paymentMethod,
			logisticsCompany: IS_SF ? '2' : item.logisticsCompany
		}
	})
	return TASK_NAME.JD === taskName ? LTL_INFO : void 0
}

const Index: React.FC = () => {
	const atr = useRef<ACP>(null)
	const form = useRef<ViewRefProps>(null)
	const { state: History } = useLocation() as Locations
	const [state, setState] = useSetState<Partial<State>>({})

	const watch: WatchProperties = {
		'#': fromData => {
			const { form } = atr.current ?? {}
			const { redevelopmentPlanItemList = [] } = fromData as {
				redevelopmentPlanItemList?: Partial<Columns>[]
			}
			const list = redevelopmentPlanItemList
				?.filter(item => item.redevelopmentSatisfiable === 0)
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
				const { redevelopmentPlanItemList, finalProductStorageRemark } = form.current?.getValues() ?? {}
				resolve({ redevelopmentPlanItemList, finalProductStorageRemark })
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
					logisticsCompany,
					redevelopmentPlanItemList,
					ltlInfoList,
					finalProductStorageRemark = ''
				} = formData
				const satisfiableInfoList = getSatisfiableInfoList(redevelopmentPlanItemList)
				const { uneditableFieldTags } = form.current ?? {}
				const params = {
					ltlInfoList: getIsLtlTask(taskName, logisticsCompany, ltlInfoList),
					satisfiableInfoList,
					redevelopmentId,
					taskHandleInfo: result,
					finalProductStorageRemark: uneditableFieldTags?.includes('finalProductStorageRemark')
						? void 0
						: finalProductStorageRemark
				}
				if (satisfiableInfoList?.length && actionType === 1) {
					message.error('存在不可改发商品、无法通过审批')
				} else {
					onSetApprovalState?.({ submit: true })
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

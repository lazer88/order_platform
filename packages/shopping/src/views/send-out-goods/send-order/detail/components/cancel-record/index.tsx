import React, { useImperativeHandle } from '@shared/deps/react'
import { BASE_PATH, toPath, stripPath } from '@/const'
import { Spin } from '@shared/deps/antd'
import { useState, useEffect, useRef } from '@shared/deps/react'
import modules from './index.module.scss'
import NoData from '@/components/no-data'
import dayjs from '@shared/deps/dayjs'
import { getDictInfo, ObjectMapStructure } from '@/utils/dict.handler'
import { useBoolean } from '@/hooks'
import { getDeliveryCancelApplyRecord } from '@/api/send-out-goods/send-order/cancel-delivery'
import { useMemoizedFn } from 'ahooks'
import { useNavigate } from 'react-router-dom'

type Props = {
	id: number
}
type TpaymentType = {
	applyCode: string
	cancelQty: number
	cancelStatus: number
	completeTime: string
	createdName: string
	createdTime: string
	refundAmount: number
	cancelStatusVal: string
	applyId?: number
    processInstanceId?: string
}
const dict = await getDictInfo('order_info_cancel_status,order_cancel_apply_status', false, ObjectMapStructure)

export default function CancelRecord(props: Props) {
	const [list, setList] = useState<TpaymentType[]>([])
	const [isCancelDirectly, setIsCancelDirectly] = useBoolean(false)
	const [loading, setLoading] = useState(false)
	const navigate = useNavigate()
	useEffect(() => {
		getPaylist()
	}, [])

	const styleObj: { [key: number]: { titleBgColor: string; background: string } } = {
		163: { titleBgColor: '#F1761C', background: '#fef8e9' }, //取消处理中
		211: { titleBgColor: '#F3B617', background: '#fef8e9' }, //部分取消
		73: { titleBgColor: '#F03C3C', background: '#feece9' }, //已取消
		123: { titleBgColor: '#503FA6', background: '#efedf7' }, //待审批
		22: { titleBgColor: '#503FA6', background: '#efedf7' }, //审批中
		23: { titleBgColor: '#503FA6', background: '#efedf7' }, //已驳回
		84: { titleBgColor: '#503FA6', background: '#efedf7' }, //已取消
		204: { titleBgColor: '#503FA6', background: '#efedf7' } //取消失败
	}
	const getPaymentStatusColor: { [key: number]: string } = {
		163: '#503FA6', // 取消处理中
		211: '#F1761C', // 部分取消
		73: '#F1761C', // 已取消

		123: '#45AF2E', // 待审批
		22: '#45AF2E', // 审批中
		23: '#B0AEB9', // 已驳回
		84: '#B0AEB9', //已取消
		204: '#F03C3C' // 取消失败
	}
	const getPaylist = async () => {
		setLoading(true)
		let res: any = await getDeliveryCancelApplyRecord(props.id)
		console.log(res)
		setLoading(false)

		if (res.code == '00000') {
			if (res.data.isCancelDirectly) {
				setIsCancelDirectly.on()
			} else {
				setIsCancelDirectly.off()
			}
			const list = res.data?.orderDeliveryInfoCancelApplyRecordDTOList?.map((item: TpaymentType) => {
				return {
					...item,
					createdTime: item?.createdTime ? dayjs(item?.createdTime).format('YYYY-MM-DD HH:mm:ss') : '--',
					completeTime: item?.completeTime ? dayjs(item?.completeTime).format('YYYY-MM-DD HH:mm:ss') : '--',
					cancelStatusVal: res.data.isCancelDirectly
						? dict?.order_info_cancel_status?.[item.cancelStatus]
						: dict?.order_cancel_apply_status?.[item.cancelStatus]
				}
			})
			setList(list)
		}
	}

	const handleToCancelDetail = useMemoizedFn((item?: TpaymentType) => {
		if (item?.applyId && !isCancelDirectly) {
			navigate(toPath('/send-out-goods/cancel-delivery/detail'), {
				state: {
					id: item.applyId,
                    processInstanceId: item.processInstanceId
				}
			})
		}
	})

	// useImperativeHandle(props.myRef, () => ({
	// 	getPaylist
	// }))
	const oppColumns = [
		{ value: 'applyCode', label: '取消申请单号:' },
		{ value: 'cancelQty', label: '取消商品数量:' },
		{ value: 'createdTime', label: '创建时间:' },
		{ value: 'createdName', label: '创建人:' },
		{ value: 'completeTime', label: '完成时间:' }
	]
	return (
		<Spin spinning={loading}>
			<div className={modules.all}>
				{list?.length ? (
					list?.map(val => {
						return (
							<div
								className={modules.order}
								style={{ cursor: val.applyId && !isCancelDirectly ? 'pointer' : 'default' }}
								onClick={() => handleToCancelDetail(val)}
							>
								<div
									className={modules.top}
									style={{
										background: `linear-gradient(180deg, ${
											styleObj[val.cancelStatus]?.background
										}, rgba(243,36,23,0.00) 100%)`
									}}
								>
									<div className={modules.title}>退款金额</div>
									<div className={modules.num}>
										￥ {val.refundAmount ?? '--.--'}
										<span style={{ color: '#333', fontSize: '16px' }}>元</span>
									</div>
									<span
										className={modules.type}
										style={{ backgroundColor: getPaymentStatusColor[val?.cancelStatus] }}
									>
										{val.cancelStatusVal}
									</span>
								</div>
								<div className={modules.body}>
									{oppColumns.map(item => (
										<div className={modules.item} key={item.label}>
											<span className={modules.la}>{item.label}</span>
											<span className={modules.va}>
												{val[item.value as keyof TpaymentType] ?? '--'}
											</span>
										</div>
									))}
								</div>
							</div>
						)
					})
				) : (
					<NoData style={{ height: '400px', margin: 'auto' }}></NoData>
				)}
			</div>
		</Spin>
	)
}

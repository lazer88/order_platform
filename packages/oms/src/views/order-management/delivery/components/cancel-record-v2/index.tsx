import React, { useImperativeHandle } from '@shared/deps/react'
import { ADMIN_BASE_PATH, toAdminPath, stripAdminPath } from '@/const'
import { Spin, Table } from '@shared/deps/antd'
import { useState, useEffect, useRef } from '@shared/deps/react'
import modules from './index.module.scss'
import NoData from '@/components/no-data'
import dayjs from '@shared/deps/dayjs'
import { getDictInfo, STRUCTURE } from '@/utils/dict.handler'
import { useBoolean } from '@/hooks'
import { getDeliveryCancelRecord } from '@/api/order-mangement/delivery/cancel-delivery'
import { useMemoizedFn } from 'ahooks'
import { useNavigate } from 'react-router-dom'

type Props = {
	id: number
}
type TpaymentType = {
	applyCode: string
	cancelQty: number
	cancelStatus: number
	financeStatus: number
	completeTime: string
	createdName: string
	createdTime: string
	refundAmount: number
	cancelStatusVal: string
	financeStatusVal: string
	applyId?: number
	processInstanceId?: string
	taskName?: string
}
const dict = await getDictInfo(
	'order_info_cancel_status,order_cancel_apply_status,order_delivery_cancel_finance_status',
	false,
	STRUCTURE.OBJECT_MAP
)

export default function CancelRecordV2(props: Props) {
	const [list, setList] = useState<TpaymentType[]>([])
	const [isCancelDirectly, setIsCancelDirectly] = useBoolean(false)
	const [loading, setLoading] = useState(false)
	const navigate = useNavigate()
	useEffect(() => {
		getPaylist()
	}, [])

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

	const financeStatusColor: Record<number, string> = {
		162: '#503FA6', // 待解冻
		161: '#503FA6', // 待冻结
		150: '#503FA6', // 待退款
		138: '#503FA6', // 待处理
		218: '#F03C3C', // 待补款
		219: '#45AF2E', // 无需退款
		151: '#45AF2E', // 退款成功
		220: '#45AF2E' // 补款成功
	}

	const getPaylist = async () => {
		setLoading(true)
		let res: any = await getDeliveryCancelRecord(props.id)
		console.log(res)
		setLoading(false)

		if (res.code == '00000') {
			if (res.data.isCancelDirectly) {
				setIsCancelDirectly.on()
			} else {
				setIsCancelDirectly.off()
			}
			setList(
				res.data?.orderDeliveryInfoCancelApplyRecordDTOList?.map((item: any) => {
					return {
						...item,
						createdTime: item?.createdTime ? dayjs(item?.createdTime).format('YYYY-MM-DD HH:mm:ss') : '--',
						completeTime: item?.completeTime
							? dayjs(item?.completeTime).format('YYYY-MM-DD HH:mm:ss')
							: '--',
						cancelStatusVal: res.data.isCancelDirectly
							? dict?.order_info_cancel_status?.[item.cancelStatus]
							: dict?.order_cancel_apply_status?.[item.cancelStatus],
						financeStatusVal: dict?.order_delivery_cancel_finance_status?.[item.financeStatus]
					}
				})
			)
		}
	}

	const handleToCancelDetail = useMemoizedFn((item?: TpaymentType) => {
		if (item?.applyId && !isCancelDirectly) {
			navigate(toAdminPath('/order-management/cancel-delivery/detail'), {
				state: {
					id: item.applyId,
					processInstanceId: item.processInstanceId
				}
			})
		}
	})

	const columns = [
		{
			title: '序号',
			render: (_: any, __: any, index: number) => index + 1
		},
		{
			title: '申请单号',
			dataIndex: 'applyCode',
			render: (text: string, record: TpaymentType) => {
				if (!text) {
					return '--'
				}
				return (
					<a
						onClick={() => handleToCancelDetail(record)}
						style={{
							cursor: record.applyId && !isCancelDirectly ? 'pointer' : 'default',
							color: record.applyId && !isCancelDirectly ? undefined : 'inherit'
						}}
					>
						{text}
					</a>
				)
			}
		},
		{
			title: '申请单状态',
			dataIndex: 'cancelStatusVal',
			render: (text: string, record: TpaymentType) => {
				if (!text) {
					return '--'
				}
				return (
					<div
						style={{
							color: getPaymentStatusColor[record.cancelStatus],
							display: 'flex',
							justifyContent: 'center',
							flexDirection: 'column'
						}}
					>
						<span>{text}</span>
						{record.taskName ? <span>（{record.taskName}）</span> : null}
					</div>
				)
			}
		},
		{
			title: '财务状态',
			dataIndex: 'financeStatusVal',
			render: (text: string, record: TpaymentType) => (
				<span style={{ color: financeStatusColor[record.financeStatus] ?? '#333' }}>{text || '--'}</span>
			)
		},
		{
			title: '取消商品数量',
			dataIndex: 'cancelQty'
		},
		{
			title: '创建人',
			dataIndex: 'createdName',
			render: (text: string, record: TpaymentType) => (text || '--')
		},
		{
			title: '创建时间',
			dataIndex: 'createdTime',
			sorter: (a: TpaymentType, b: TpaymentType) => {
				const timeA = a.createdTime === '--' ? 0 : dayjs(a.createdTime).unix()
				const timeB = b.createdTime === '--' ? 0 : dayjs(b.createdTime).unix()
				return timeA - timeB
			}
		},
		{
			title: '完成时间',
			dataIndex: 'completeTime',
			sorter: (a: TpaymentType, b: TpaymentType) => {
				const timeA = a.completeTime === '--' ? 0 : dayjs(a.completeTime).unix()
				const timeB = b.completeTime === '--' ? 0 : dayjs(b.completeTime).unix()
				return timeA - timeB
			}
		}
	]

	return (
		<div>
			<Table loading={loading} dataSource={list} columns={columns} pagination={false} rowKey="applyCode" />
		</div>
	)
}

import React, { useImperativeHandle } from '@shared/deps/react'
import { BASE_PATH, toPath, stripPath } from '@/const'
import {
	Button,
	Tabs,
	DatePicker,
	Space,
	Spin,
	Modal,
	Table,
	message,
	Tag,
	Popover,
	ColumnsType,
	Typography
} from '@shared/deps/antd'
import { useState, useEffect, useRef } from '@shared/deps/react'
import modules from './order.module.scss'
import NoData from '@/components/no-data'
import { getDictDetails } from '@/utils/common'
import dayjs from '@shared/deps/dayjs'
import { ObjectMapStructure } from '@/utils/dict.handler'
import { useBoolean } from '@/hooks'
import { refundStatusColor, statusColor } from '@/views/order-center/cancel-order/config'
import { getOrderCancelRecord } from '@/api/order/detail'
import { useNavigate } from 'react-router-dom'
type Props = {
	id: number
	myRef: any
}
type orderColumns = {
	applyCode: string
	applyId: number
	cancelQty: number
	status: number
	taskName: string
	processInstanceId: string
	completeTime: number
	createdName: string
	createdTime: number
}
const dict = await getDictDetails(
	'order_info_cancel_status,order_cancel_apply_status,order_delivery_cancel_finance_status',
	false,
	ObjectMapStructure
)
export default function index(props: Props) {
	const navigate = useNavigate()
	const [list, setList] = useState<orderColumns[]>([])
	const [isCancelDirectly, setIsCancelDirectly] = useBoolean(false)
	const [loading, setLoading] = useState(false)
	useEffect(() => {
		getCancellist()
	}, [])

	const getCancellist = async () => {
		setLoading(true)
		let res: any = await getOrderCancelRecord(props.id)
		console.log(res)
		setLoading(false)

		if (res.code == '00000') {
			if (res.data.isCancelDirectly) {
				setIsCancelDirectly.on()
			} else {
				setIsCancelDirectly.off()
			}
			setList(res.data?.orderInfoCancelApplyRecordDTOList)
		}
	}
	useImperativeHandle(props.myRef, () => ({
		getPaylist: getCancellist
	}))
	const goDetail = (record: orderColumns) => {
		navigate(toPath('/order-center/cancel-order/detail'), {
			state: { id: record.applyId, processInstanceId: record?.processInstanceId }
		})
	}
	const columns: ColumnsType<orderColumns> = [
		{
			title: '序号',
			align: 'center',
			dataIndex: 'id',
			fixed: true,
			width: 70,
			render: (text: string, record: any, index: number) => <>{index + 1}</>
		},
		{
			title: '申请单号',
			dataIndex: 'applyCode',
			width: 160,
			render: (text, record) =>
				isCancelDirectly ? (
					text ?? '-'
				) : (
					<Typography.Link onClick={() => goDetail(record)}>{text ?? '-'}</Typography.Link>
				)
		},
		{
			title: '申请单状态',
			dataIndex: 'status',
			width: 160,
			render: (value, record) =>
				value ? (
					<div
						style={{
							display: 'flex',
							flexDirection: 'column',
							justifyContent: 'center'
						}}
					>
						<span style={{ color: statusColor?.[value], fontWeight: '600' }}>
							{dict?.order_cancel_apply_status?.[value]}
						</span>
						{record?.taskName ? (
							<span style={{ color: '#666', fontSize: '12px' }}>({record?.taskName})</span>
						) : (
							''
						)}
					</div>
				) : (
					'--'
				)
		},
		{
			title: '财务状态',
			dataIndex: 'refundStatus',
			width: 120,
			render: (value, record) => {
				return value ? (
					<span style={{ color: refundStatusColor?.[value], fontWeight: '600' }}>
						{dict?.order_delivery_cancel_finance_status?.[value]}
					</span>
				) : (
					'--'
				)
			}
		},
		{
			title: '取消商品数量',
			dataIndex: 'cancelQty',
			align: 'right',
			width: 130,
			render: value => value ?? '--'
		},
		{
			title: '创建人',
			dataIndex: 'createdName',
			width: 150,
			render: value => value ?? '--'
		},
		{
			title: '创建时间',
			dataIndex: 'createdTime',
			width: 210,
			sorter: (a, b) => a.createdTime! - b.createdTime!,
			render: value => (value ? dayjs(value).format('YYYY-MM-DD HH:mm:ss') : '--')
		},
		{
			title: '完成时间',
			dataIndex: 'completeTime',
			width: 210,
			sorter: (a, b) => a.completeTime! - b.completeTime!,
			render: value => (value ? dayjs(value).format('YYYY-MM-DD HH:mm:ss') : '--')
		}
	]

	return (
		<Spin spinning={loading}>
			<Table columns={columns} dataSource={list}></Table>
		</Spin>
	)
}

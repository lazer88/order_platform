import { SchemaBase } from '@/components/form-render'
import { ColumnsType } from 'antd/lib/table'
import { ITableData } from './interface'
import { Popover, Space, Typography } from 'antd'
import { IDeliveryCancelApplyListItem } from '@/interface/send-out-goods/cancel-delivery'
import { getDictDetails, ObjectMapStructure } from '@/utils/dict.handler'
import dayjs from 'dayjs'
import Template from '@/components/template'
import { getBtnJurisdiction } from '@/utils'

const dict = await getDictDetails(
	'order_delivery_cancel_apply_status,order_delivery_cancel_refund_status,order_delivery_cancel_finance_status',
	false,
	ObjectMapStructure
)

export const getSearchSchema = () => {
	const schema: SchemaBase['properties'] = {
		cancelStatusList: {
			type: 'array',
			title: '申请单状态',
			placeholder: '请选择',
			widget: 'multiSelect',
			props: {
				allowClear: true,
				options: dict?.map?.order_delivery_cancel_apply_status
			}
		},
		applyCodeLike: {
			type: 'string',
			title: '申请单号',
			placeholder: '请输入',
			widget: 'input',
			props: {
				maxLength: 25
			}
		},
		orderDeliveryInfoCodeLike: {
			type: 'string',
			title: '发货单号',
			placeholder: '请输入',
			widget: 'input',
			props: {
				maxLength: 20
			}
		},
		createdName: {
			type: 'string',
			title: '创建人',
			placeholder: '请输入',
			widget: 'input',
			props: {
				maxLength: 12
			}
		},
		createdTime: {
			type: 'string',
			title: '创建时间',
			widget: 'dateRangePlus',
			props: {
				cycle: 12,
				cycleUnit: 'month'
			}
		}
	}
	return schema
}

export const cancelApplyStatusColor: Record<number, string> = {
	123: '#F3B617', //待审批
	22: '#503FA6', //审批中
	23: '#F03C3C', // 已驳回
	163: '#503FA6', //取消处理中
	84: '#45AF2E', // 已取消
	204: '#F03C3C', // 取消失败
    211: '#F3B617', // 部分取消
    73: '#45AF2E', // 已取消
}

export const refundStatusColor: Record<number, string> = {
	209: '#503FA6', //发起退款
	210: '#503FA6', // 退款处理中
	152: '#F03C3C', // 退款失败
	27: '#45AF2E' // 已退款
}

export const financeStatusColor: Record<number, string> = {
    162: '#503FA6', // 待解冻
    161: '#503FA6', // 待冻结
    150: '#503FA6', // 待退款
    138: '#503FA6', // 待处理
    218: '#F03C3C', // 待补款
    219: '#45AF2E', // 无需退款
    151: '#45AF2E', // 退款成功
    220: '#45AF2E' // 补款成功
}

export const getTableColumns = (
	getOperate: (record: any) => Record<string, { permiss: string; content: JSX.Element }>,
	seeDeliveryDetail: (record: IDeliveryCancelApplyListItem) => void,
	seeDetail: (record: IDeliveryCancelApplyListItem) => void
) => {
	const columns: ColumnsType<IDeliveryCancelApplyListItem> = [
		{
			title: '序号',
			render: (value: string, record: IDeliveryCancelApplyListItem, index: number) => <>{index + 1}</>
		},
		{
			title: '操作',
			render: (value: string, record: IDeliveryCancelApplyListItem) => (
				<Space size={16}>
					{record.statusActionList?.map((i: string, index) => {
						const operate = getOperate(record)?.[i]
						if (operate)
							return (
								<Template
									open={getBtnJurisdiction(`/send-out-goods/cancel-delivery/${operate.permiss}`)}
									key={index}
								>
									{operate.content}
								</Template>
							)
					})}
				</Space>
			)
		},
		{
			title: '申请单号',
			dataIndex: 'applyCode',
			render: (text: string, record) => (
				<Popover content={text} placement="topLeft">
					<Typography.Link onClick={() => seeDetail(record)}>{text ? text : '--'}</Typography.Link>
				</Popover>
			)
		},
		{
			title: '发货单号',
			dataIndex: 'orderDeliveryInfoCode',
			render: (text: string, record) => (
				<Popover content={text} placement="topLeft">
					<Typography.Link onClick={() => seeDeliveryDetail(record)}>{text ? text : '--'}</Typography.Link>
				</Popover>
			)
		},
		{
			title: '申请单状态',
			dataIndex: 'cancelStatus',
			render: (value, record) =>
				value ? (
					<div
						style={{
							display: 'flex',
							flexDirection: 'column',
							alignItems: 'center',
							justifyContent: 'center'
						}}
					>
						<span style={{ color: cancelApplyStatusColor?.[value], fontWeight: '600' }}>
							{dict?.order_delivery_cancel_apply_status?.[value]}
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
		// {
		// 	title: '退款状态',
		// 	dataIndex: 'refundStatus',
		// 	render: (value, record) =>
		// 		value ? (
		// 			<div
		// 				style={{
		// 					display: 'flex',
		// 					flexDirection: 'column',
		// 					alignItems: 'center',
		// 					justifyContent: 'center'
		// 				}}
		// 			>
		// 				<span style={{ color: refundStatusColor?.[value], fontWeight: '600' }}>
		// 					{dict?.order_delivery_cancel_refund_status?.[value]}
		// 				</span>
		// 			</div>
		// 		) : (
		// 			'--'
		// 		)
		// },
        {
            title: '财务状态',
            dataIndex: 'financeStatus',
            render: (value, record) =>
				value ? (
					<div
						style={{
							display: 'flex',
							flexDirection: 'column',
							alignItems: 'center',
							justifyContent: 'center'
						}}
					>
						<span style={{ color: financeStatusColor?.[value], fontWeight: '600' }}>
							{dict?.order_delivery_cancel_finance_status?.[value]}
						</span>
					</div>
				) : (
					'--'
				)
        },
		{
			title: '客户名称',
			dataIndex: 'customerName'
		},
		{
			title: '创建人',
			dataIndex: 'createdByName'
		},
		{
			title: '创建时间',
			dataIndex: 'createdTime',
			sorter: (a, b) => a.createdTime! - b.createdTime!,
			render: (value: string) => (value ? dayjs(value).format('YYYY-MM-DD HH:mm:ss') : '-')
		}
	]
	return columns
}

import { SchemaBase } from '@/components/form-render'
import { ColumnsType } from 'antd/lib/table'
import { Popover, Space, Typography } from 'antd'
import { IDeliveryCancelApplyListItem } from '@/interface/send-out-goods/cancel-delivery'
import { getDictInfo, STRUCTURE } from '@/utils/dict.handler'
import dayjs from 'dayjs'
import Template from '@/components/template'
import { getBtnJurisdiction } from '@/utils/common'

const dict = await getDictInfo('activiti_approval_status,', false, STRUCTURE.OBJECT_MAP)
console.log(dict)

export const getSearchSchema = () => {
	const schema: SchemaBase['properties'] = {
		orderDeliveryInfoCodeAllLike: {
			type: 'string',
			title: '发货单号',
			placeholder: '请输入',
			widget: 'input',
			props: {
				maxLength: 20
			}
		},
		orderInfoCodeAllLike: {
			type: 'string',
			title: '订单号',
			placeholder: '请输入',
			widget: 'input',
			props: {
				maxLength: 20
			}
		},
		customerNameAllLike: {
			type: 'string',
			title: '客户名称',
			placeholder: '请输入',
			widget: 'input',
			props: {
				maxLength: 255
			}
		},
		codeAllLike: {
			type: 'string',
			title: '收货函审批单号',
			placeholder: '请输入',
			widget: 'input',
			props: {
				maxLength: 20
			}
		},
		approvalStatus: {
			type: 'string',
			title: '审批状态',
			placeholder: '请选择',
			widget: 'select',
			props: {
				options: dict?.map?.activiti_approval_status ?? [],
				allowClear: true
			}
		}
	}
	return schema
}

export const approvalStatusColor: Record<number, string> = {
	0: '#F3B617', //待审批
	1: '#503FA6', //审批中
	2: '#45AF2E', // 已通过
	3: '#F03C3C' //已驳回
}

export const getTableColumns = (
	getOperate: (record: any) => Record<string, { permiss: string; content: JSX.Element }>
) => {
	const columns: ColumnsType<IDeliveryCancelApplyListItem> = [
		{
			title: '序号',
			fixed: 'left',
			render: (value: string, record: IDeliveryCancelApplyListItem, index: number) => <>{index + 1}</>
		},
		{
			title: '操作',
			fixed: 'left',
			render: (value: string, record: IDeliveryCancelApplyListItem) => (
				<Space size={16}>
					{record.statusActionList?.map((i: string, index) => {
						const operate = getOperate(record)?.[i]
						if (operate)
							return (
								<Template
									open={getBtnJurisdiction(
										`/second-order-management/receipt-approval/${operate.permiss}`
									)}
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
			title: '收货函审批单号',
			dataIndex: 'code',
			render: (text: string, record) => (text ? text : '--')
		},
		{
			title: '发货单号',
			dataIndex: 'orderDeliveryInfoCode',
			render: (text: string, record) => (text ? text : '--')
		},
		{
			title: '订单号',
			dataIndex: 'orderInfoCode',
			render: (text: string, record) => (text ? text : '--')
		},
		{
			title: '审批状态',
			dataIndex: 'approvalStatus',
			render: (value, record) =>
				value || value === 0 ? (
					<div
						style={{
							display: 'flex',
							flexDirection: 'column',
							alignItems: 'left',
							justifyContent: 'center'
						}}
					>
						<span style={{ color: approvalStatusColor?.[value], fontWeight: '600' }}>
							{dict?.activiti_approval_status?.[value]}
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
			title: '客户名称',
			dataIndex: 'customerName',
			render: (text: string, record) => (text ? text : '--')
		},
		{
			title: '创建人',
			dataIndex: 'createdByName',
			render: (text: string, record) => (text ? text : '--')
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

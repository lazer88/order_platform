import { FormListFieldData, Modal, Table, Typography } from '@shared/deps/antd'
import { TASK_NAME, ACTION_STATUS, dict } from '../../config'
import { toPrice } from '@/utils/common'
import RequiredTitle from './required-title'
import { paymentAccountList } from './column-render/widgets/components/payment-account-id/payment-account-select'
import { columns as paymentAccountColumns } from '../../../../redelivery-application/view/components/payment-account-select/config'
import Template from '@/components/template'
import React, { useMemo } from 'react'
import { useBoolean } from 'ahooks'

const ORDER_PAYMENT_METHOD: Record<string, string> = {
	1: '现付',
	2: '到付'
}

const AccountView: React.FC<{ id: number }> = props => {
	const [open, { setTrue, setFalse }] = useBoolean(false)
	const records = useMemo(() => {
		return paymentAccountList?.filter(item => item.id === props.id)
	}, [props.id])
	const account = useMemo(() => {
		return records?.[0]?.account
	}, [props.id])
	return (
		<Template open={!!account} fillers={'--'}>
			<Typography.Link onClick={setTrue}>{account}</Typography.Link>
			<Modal open={open} title="查看打款账号" width={1200} footer={false} onCancel={setFalse}>
				<Table columns={paymentAccountColumns} dataSource={records} pagination={false} />
			</Modal>
		</Template>
	)
}

const columns = (
	config: Partial<{
		action: ACTION_STATUS
		taskName: string
		logisticsCompany: string
		ALL_QUOTATION_REQUIRED: boolean
		removeDisabled: boolean
		remove: (index: number) => void
	}>
) => [
	{
		width: 70,
		align: 'center',
		title: '序号',
		dataIndex: 'index',
		render: (_: any, __: FormListFieldData, index: number) => index + 1
	},
	{
		width: 80,
		title: '操作',
		dataIndex: 'actions',
		hidden: config.taskName !== TASK_NAME.JD,
		render: (value: any, record: FormListFieldData, index: number) => {
			return (
				<Typography.Text
					type="danger"
					disabled={config.removeDisabled}
					onClick={() => config.remove?.(index)}
					style={{ cursor: 'pointer' }}
				>
					删除
				</Typography.Text>
			)
		}
	},
	{
		title: <RequiredTitle required={config.taskName === TASK_NAME.JD} name="物流公司" />,
		dataIndex: 'logisticsCompany',
		editable: config.taskName === TASK_NAME.JD,
		render: (value: string) => {
			return dict.order_logistics_company?.[value]
		}
	},
	{
		title: <RequiredTitle required={config.taskName === TASK_NAME.JD} name="类型" />,
		dataIndex: 'type',
		editable: config.taskName === TASK_NAME.JD,
		render: (value: string) => {
			return dict.order_delivery_less_than_carload_type?.[value]
		}
	},
	{
		title: <RequiredTitle required={config.ALL_QUOTATION_REQUIRED} name="报价（元）" />,
		dataIndex: 'quotation',
		editable: config.taskName === TASK_NAME.JD,
		render: (value: number) => {
			return toPrice(value)
		}
	},
	{
		title: <RequiredTitle required={config.ALL_QUOTATION_REQUIRED} name="时效（天）" />,
		dataIndex: 'validity',
		editable: config.taskName === TASK_NAME.JD,
		render: (value: number) => {
			return value || '--'
		}
	},
	{
		title: '备注',
		dataIndex: 'notes',
		editable: config.taskName === TASK_NAME.JD,
		render: (value: string) => {
			return value || '--'
		}
	},
	{
		width: 160,
		title: <RequiredTitle required={config.ALL_QUOTATION_REQUIRED} name="付款方式" />,
		dataIndex: 'paymentMethod',
		editable: config.taskName === TASK_NAME.JD,
		render: (value: string) => {
			return ORDER_PAYMENT_METHOD?.[value] ?? '--'
		}
	},
	{
		title: '销司备注',
		dataIndex: 'salesCompanyNotes',
		editable: config.taskName === TASK_NAME.XS,
		render: (value: string) => {
			return value || '--'
		}
	},
	{
		title: '物流单号',
		dataIndex: 'logisticsNumber',
		editable: config.action === ACTION_STATUS.REPLY_LOGISTICS_INFO,
		hidden: config.taskName === TASK_NAME.JD
	},
	{
		title: '对公打款账号',
		dataIndex: 'paymentAccountId',
		editable: config.action === ACTION_STATUS.REPLY_LOGISTICS_INFO,
		hidden: config.taskName === TASK_NAME.JD,
		render: (value: number) => {
			return <AccountView id={value} />
		}
	}
]

export { columns }

import { Schema } from '@/components/form-render'
import { ReactBus, formatTime, getDictInfo } from '@/utils/common'
import { Location, Columns, DP } from './interface'
import { ColumnsType } from '@shared/deps/antd'
import { Link } from 'react-router-dom'
import { Badge, Popover, Typography } from '@shared/deps/antd'
import { ChangeEvent } from '@shared/deps/react'
import { CN_BOOLEAN, ADMIN_BASE_PATH, toAdminPath, stripAdminPath } from '@/const'
import { estimated_prict_update_eventList } from '../estimated-price-update-push/config'
import { STRUCTURE } from '@/utils/dict.handler'

const order_interface_event_type = await getDictInfo('order_interface_event_type')

const dictInfo = await getDictInfo('order_delivery_status', false, STRUCTURE.OBJECT_MAP)

export const orderDeliveryStatusDict = dictInfo?.order_delivery_status

const dict: DP = {
	order_interface_event_type,
	push_result: [
		{ label: '成功', value: 1, status: 'success' },
		{ label: '失败', value: 2, status: 'error' }
	],
	retry_result: [
		{ label: '未重推', value: 1, status: 'default' },
		{ label: '成功', value: 2, status: 'success' },
		{ label: '失败', value: 3, status: 'error' }
	]
}

export const oms_push_records_eventData = dict?.order_interface_event_type
	?.filter(item => !estimated_prict_update_eventList?.includes(item.label))
	?.map(item => item.value)

const schema: Schema = {
	type: 'object',
	colon: false,
	labelCol: 6,
	fieldCol: 18,
	column: 4,
	displayType: 'row',
	properties: {
		eventType: {
			type: 'string',
			title: '事件类型',
			placeholder: '请选择事件类型',
			widget: 'select',
			props: {
				allowClear: true,
				options: dict.order_interface_event_type?.filter(
					(item: { label: string }) => !estimated_prict_update_eventList?.includes(item?.label)
				)
			}
		},
		codeAllLike: {
			type: 'string',
			title: '发货单号',
			placeholder: '请输入发货单号',
			rules: CN_BOOLEAN,
			props: {
				allowClear: true,
				maxLength: 15
			}
		},
		date: {
			type: 'array',
			title: '重推时间',
			widget: 'dateRange'
		},
		pushResult: {
			type: 'number',
			title: '推送结果',
			placeholder: '请选择推送结果',
			widget: 'select',
			props: {
				allowClear: true,
				options: dict.push_result
			}
		},
		retryResult: {
			type: 'number',
			title: '重推结果',
			placeholder: '请选择重推结果',
			widget: 'select',
			props: {
				allowClear: true,
				options: dict.retry_result
			}
		},
		btn: {
			span: 18,
			fieldCol: 24,
			widget: 'searchBtnPage'
		}
	}
}

const manualPushBtnKey = '/interface-compensation/oms-push-records/manual-push'

const columns: (config: { onSeeErrorLog: (e: string) => void }) => ColumnsType<Columns> = ({ onSeeErrorLog }) => [
	{
		width: 60,
		title: '序号',
		fixed: 'left',
		render: (text, record, index) => index + 1
	},
	{
		title: '事件类型',
		dataIndex: 'eventType',
		ellipsis: {
			showTitle: false
		},
		width: 160,
		fixed: 'left',
		render: value => {
			const { label } = dict?.order_interface_event_type?.find(item => item.value === value.toString()) ?? {}
			return (
				<Popover content={label} placement="topLeft">
					{label}
				</Popover>
			)
		}
	},
	{
		width: 170,
		title: '发货单号',
		dataIndex: 'code',
		fixed: 'left',
		render: (value, record) => {
			return (
				<Link to={toAdminPath('/order-management/delivery/look')} state={{ id: record.orderDeliveryInfoId }}>
					{value}
				</Link>
			)
		}
	},
	{
		width: 180,
		title: '创建时间',
		dataIndex: 'createdTime',
		render: value => {
			return formatTime(value)
		}
	},
	{
		width: 180,
		title: '推送时间',
		dataIndex: 'pushTime',
		render: value => {
			return formatTime(value)
		}
	},
	{
		title: '推送状态',
		dataIndex: 'pushResult',
		render: value => {
			const { status, label } = dict.push_result.find(item => item.value === value) ?? {}
			return label ? <Badge status={status}>{label}</Badge> : '/'
		}
	},
	{
		title: '失败原因',
		dataIndex: 'failReason',
		ellipsis: {
			showTitle: false
		},
		render: value => {
			return (
				<Popover content={value} placement="topLeft">
					{value}
				</Popover>
			)
		}
	},
	{
		title: '推送日志',
		dataIndex: 'failLog',
		render: (value, record) => {
			return value ? <Typography.Link onClick={() => onSeeErrorLog(value)}>查看</Typography.Link> : <>/</>
		}
	},
	{
		title: '重推次数',
		dataIndex: 'retryCount'
	},
	{
		title: '重推结果',
		dataIndex: 'retryResult',
		render: value => {
			const obj = dict.retry_result.find(item => item.value === value)
			return <Badge status={obj?.status}>{obj?.label}</Badge>
		}
	},
	{
		width: 150,
		title: '重推失败原因',
		dataIndex: 'retryFailReason',
		ellipsis: true,
		render: value => {
			return (
				<Popover content={value} placement="topLeft">
					{value}
				</Popover>
			)
		}
	},
	{
		title: '操作人',
		dataIndex: 'retryOperatorName',
		ellipsis: {
			showTitle: false
		},
		render: value => {
			return (
				<Popover content={value} placement="topLeft">
					{value}
				</Popover>
			)
		}
	},
	{
		width: 180,
		title: '重推时间',
		dataIndex: 'retryTime',
		render: value => {
			return formatTime(value)
		}
	}
]

const setHistoryState = (data: Location['state']) => {
	const HistoryState = history.state.usr ?? {}
	const state = { ...HistoryState, ...data }
	ReactBus.$emit('update-sub-menu', state)
}

export { schema, manualPushBtnKey, columns, setHistoryState }

import Link from '@/components/link'
import useNavigate from '@/hooks/use-navigate'
import { Schema } from '@/components/form-render'
import { CN_BOOLEAN } from '@/const'
import { ColumnsType, BaseType } from '@shared/deps/antd'
import { Columns, ProgressOptions } from './interface'
import { message, Popconfirm, Popover, Space, Typography } from '@shared/deps/antd'

import { getBtnJurisdiction } from '@/utils/common'
import { dict, map, ORDER_WAREHOUSE_INFO } from './create/config'
import { useSetState } from '@shared/deps/ahooks'
import { getProgressKeyOfConfigList } from '@/api/approval'
import { ACTION_STATUS } from '../redelivery-application/view/config'
import { COMPONENT_ACTION, DELIVERY_CONFIG, DELIVERY_METHOD } from '../redelivery-application/create/config'
import { DELIVERY_TYPE } from '../redelivery-application/create/components/receive-info-select/modal/config'
import { TableContext } from '@/components/table-render'
import Template from '@/components/template'
import Progress from '@/views/approval/components/progress'
import dayjs from '@shared/deps/dayjs'
import React, { useContext } from '@shared/deps/react'
import { setApplicationDelete } from '@/api/send-out-goods/redelivery-application'
import { setApplicationCancel } from '@/api/send-out-goods/less-than-truckload'
import { colorStatus } from '../redelivery-application/config'
import { ExclamationCircleFilled } from '@ant-design/icons'
import _ from 'lodash'

const PAY_STATUS_ENUM = [
	{
		label: '现付',
		value: 1
	},
	{
		label: '到付',
		value: 2
	}
]

const getProgressKeyOfConfig = () => {
	return new Promise<string[] | undefined>(resolve => {
		const processKey = 'order_delivery_info_ltl'
		getProgressKeyOfConfigList<Partial<ProgressOptions>[] | null>(processKey)
			.then(({ data }) => {
				const options = data?.map(({ progressName }) => progressName ?? '')
				resolve(options)
			})
			.catch(() => {
				resolve([])
			})
	})
}

const PROGRESS_KEY_OR_CONFIG_LIST = await getProgressKeyOfConfig()

const properties: Record<string, Schema> = {
	orderDeliveryInfoCodeLike: {
		type: 'string',
		title: '发货单号',
		placeholder: '请输入发货单号',
		rules: CN_BOOLEAN,
		props: {
			allowClear: true,
			maxLength: 20
		}
	},
	rootOrgNameLike: {
		type: 'string',
		title: '销售公司',
		placeholder: '请输入销售公司名称',
		rules: CN_BOOLEAN,
		props: {
			allowClear: true,
			maxLength: 255
		}
	},
	financeStatus: {
		type: 'string',
		title: '财务状态',
		placeholder: '请选择财务状态',
		widget: 'select',
		props: {
			allowClear: true,
			options: map.order_delivery_info_redevelopment_finance_status
		}
	},
	// deliveryType: {
	// 	type: 'string',
	// 	title: '配送类型',
	// 	placeholder: '请选择配送类型',
	// 	widget: 'select',
	// 	props: {
	// 		allowClear: true,
	// 		options: DELIVERY_TYPE_LIST
	// 	}
	// },
	warehouseCode: {
		type: 'string',
		title: '发货基地',
		placeholder: '请选择发货基地',
		widget: 'select',
		props: {
			allowClear: true,
			options: ORDER_WAREHOUSE_INFO
		}
	},
	orderDeliveryPlanItemCodeLike: {
		type: 'string',
		title: '发货计划明细行号',
		placeholder: '请输入发货计划明细行号',
		rules: CN_BOOLEAN,
		props: {
			allowClear: true,
			maxLength: 20
		}
	},
	erpOrderCodeAllLike: {
		type: 'string',
		title: '销售单号',
		placeholder: '请输入销售单号',
		rules: CN_BOOLEAN,
		props: {
			allowClear: true,
			maxLength: 20
		}
	},
	orderInfoCodeLike: {
		type: 'string',
		title: '订单号',
		placeholder: '请输入订单号',
		rules: CN_BOOLEAN,
		props: {
			allowClear: true,
			maxLength: 20
		}
	},
	paymentMethod: {
		type: 'string',
		title: '付款方式',
		placeholder: '请选择付款方式',
		widget: 'select',
		props: {
			allowClear: true,
			options: PAY_STATUS_ENUM
		}
	},
	status: {
		type: 'string',
		title: '状态',
		placeholder: '请选择发货单状态',
		widget: 'select',
		props: {
			allowClear: true,
			options: map.order_delivery_info_redevelopment_status
		}
	},
	progressName: {
		type: 'string',
		title: '审批进度',
		placeholder: '请选择审批进度',
		widget: 'select',
		disabled: PROGRESS_KEY_OR_CONFIG_LIST?.length === 0,
		enum: PROGRESS_KEY_OR_CONFIG_LIST,
		enumNames: PROGRESS_KEY_OR_CONFIG_LIST,
		props: {
			allowClear: true
		}
	},
	date: {
		type: 'array',
		title: '创建时间',
		widget: 'dateRangePlus',
		props: {
			cycle: 6,
			cycleUnit: 'month'
		}
	}
}

const pagination = { page: 1, size: 10 }

const Operate: React.FC<Columns> = props => {
	const navigate = useNavigate()
	const { statusActionList, id, processInstanceId } = props
	const { tableInit } = useContext(TableContext)
	const [state, setState] = useSetState({ progressOpen: false, loading: false })
	const toClosePath = '/send-out-goods/redelivery-application'
	const config: Partial<{
		title: string
		code: string
		type: BaseType
		confirm: boolean
		onClick: (key?: string) => void
	}>[] = [
		{
			title: '查看',
			code: 'view',
			onClick: (key = '') => {
				navigate(key, { state: { id, processInstanceId } })
			}
		},
		{
			title: '审批',
			code: 'approval',
			onClick: (key = '') => {
				navigate(key, { state: { id, processInstanceId, action: ACTION_STATUS.APPROVAL, path: toClosePath } })
			}
		},
		{
			title: '修改',
			code: 'update',
			onClick: (key = '') => {
				const state = { id, processInstanceId, action: COMPONENT_ACTION.UPDATE, toClosePath }
				navigate(key, { state })
			}
		},
		{
			title: '审批进度',
			code: 'progress',
			onClick: () => {
				setState({ progressOpen: true })
			}
		},
		{
			title: '上传打款证明',
			code: 'upload-payment-file',
			onClick: (key = '') => {
				const { UPLOAD_PAYMENT_FILE } = ACTION_STATUS
				navigate(key, { state: { id, processInstanceId, action: UPLOAD_PAYMENT_FILE } })
			}
		},
		{
			title: '补差物流单号',
			code: 'update-logistics-info',
			onClick: (key = '') => {
				const state = {
					id,
					processInstanceId,
					action: ACTION_STATUS.UPDATE_LOGISTICS_INFO,
					toClosePath
				}
				navigate(key, { state })
			}
		},
		{
			title: '删除',
			code: 'delete',
			type: 'danger',
			confirm: true,
			onClick: () => {
				const params = {
					id
				}
				setState({ loading: true })
				setApplicationDelete(params)
					.then(({ data }) => {
						if (data) {
							message.success('删除成功')
							tableInit?.()
						} else {
							message.error('删除失败')
						}
					})
					.finally(() => {
						setState({ loading: false })
					})
			}
		},
		{
			title: '取消',
			code: 'cancel',
			type: 'danger',
			confirm: true,
			onClick: () => {
				const params = {
					id
				}
				setState({ loading: true })
				setApplicationCancel(params)
					.then(({ data }) => {
						if (data) {
							message.success('取消成功')
							tableInit?.()
						} else {
							message.error('取消失败')
						}
					})
					.finally(() => {
						setState({ loading: false })
					})
			}
		}
	]

	return (
		<div style={{ display: 'flex', gap: 8 }}>
			{statusActionList?.map((name, index) => {
				const { code, type, confirm, onClick } = config.find(e => e.title === name) ?? {}
				const key = code ? location.pathname + `/${code}` : ''
				return (
					<Template type="link" src={key} key={index}>
						<Template
							open={confirm}
							fillers={
								<Typography.Link type={type} disabled={state.loading} onClick={() => onClick?.(key)}>
									{name}
								</Typography.Link>
							}
						>
							<Popconfirm
								title={`请确认${name}、此操作不可逆`}
								icon={<ExclamationCircleFilled style={{ color: '#ff4d4f' }} />}
								onConfirm={() => onClick?.(key)}
							>
								<Typography.Link type={type} disabled={state.loading}>
									{name}
								</Typography.Link>
							</Popconfirm>
						</Template>
					</Template>
				)
			})}
			<Progress
				open={state.progressOpen}
				showProgressName
				processInstanceId={processInstanceId}
				onClose={() => setState({ progressOpen: false })}
			/>
		</div>
	)
}

const columns: ColumnsType<Columns> = [
	{
		fixed: 'left',
		width: 60,
		title: '序号',
		dataIndex: 'index',
		render: (value, record, index) => {
			return index + 1
		}
	},
	{
		fixed: 'left',
		title: '操作',
		dataIndex: '',
		render: (_, record) => <Operate {...record} />
	},
	{
		fixed: 'left',
		width: 210,
		title: '申请单号',
		dataIndex: 'applyCode',
		render: value => {
			return (
				<Template open={value} fillers={'--'}>
					<Typography.Link copyable>{value}</Typography.Link>
				</Template>
			)
		}
	},
	{
		width: 170,
		title: '发货单号',
		dataIndex: 'orderDeliveryInfoCodeAndIdMap',
		render: (value: Record<string, string>) => {
			const url = `/send-out-goods/send-order/detail`
			const list = Object.keys(value ?? {})
			const content = list?.length ? list?.map((key, index) => <div key={index}>{key}</div>) : '--'
			const linkContent = list?.map((key, index) => {
				return (
					<Link to={url} state={{ id: value[key] }} style={{ display: 'block' }} key={index}>
						{key}
					</Link>
				)
			})

			return (
				<Template type="link" src={url} fillers={content}>
					{linkContent}
				</Template>
			)
		}
	},
	{
		width: 170,
		title: '订单单号',
		dataIndex: 'orderRedevelopmentOrderInfoPageDTOList',
		render: (value: Partial<{ orderInfoCode: string; orderInfoId: number }>[]) => {
			const url = `/order-center/order/detail`
			const list = _.uniqBy(value, 'orderInfoId')
			const content = list.length ? list.map((key, index) => <div key={index}>{key}</div>) : '--'
			const linkContent = list?.map((item, index) => {
				const { orderInfoCode, orderInfoId } = item
				return (
					<Link to={url} state={{ id: orderInfoId }} style={{ display: 'block' }} key={index}>
						{orderInfoCode}
					</Link>
				)
			})

			return (
				<Template type="link" src={url} fillers={content}>
					{linkContent}
				</Template>
			)
		}
	},
	{
		title: '发货计划明细行号',
		dataIndex: 'orderDeliveryPlanItemCodes',
		render: (value: string[]) => {
			const content = value?.map((item, index) => {
				return <div key={index}>{item}</div>
			})
			return (
				<Template open={!!value?.length} fillers={'--'}>
					{content}
				</Template>
			)
		}
	},
	{
		title: '销售单号',
		dataIndex: 'erpCodes',
		render: (value: string[], record) => {
			const { newErpCodes } = record
			const content = value?.map((item, index) => {
				return (
					<Template open={newErpCodes?.includes(item)} fillers={item} key={index}>
						<Typography.Link>{item}</Typography.Link>
					</Template>
				)
			})
			return (
				<Template open={!!value?.length} fillers={'--'}>
					<Space direction="vertical" size={0}>
						{content}
					</Space>
				</Template>
			)
		}
	},
	{
		title: '状态',
		dataIndex: 'status',
		render: (value, record) => {
			const { taskName } = record ?? {}
			const type = colorStatus[value]
			const text = dict.order_delivery_info_redevelopment_status?.[value]
			return (
				<Space direction="vertical" size={0}>
					<Typography.Link type={type} strong>
						{text}
					</Typography.Link>
					<Template open={!!taskName}>
						<Typography.Text type="secondary">({taskName})</Typography.Text>
					</Template>
				</Space>
			)
		}
	},
	{
		title: '审批进度',
		dataIndex: 'approvalProgress',
		render: value => {
			return value || '--'
		}
	},
	{
		title: '付款方式',
		dataIndex: 'paymentMethod',
		render: value => {
			return PAY_STATUS_ENUM.find(item => item.value === value)?.label ?? '--'
		}
	},
	{
		title: '财务状态',
		dataIndex: 'financeStatus',
		render: value => {
			return dict.order_delivery_info_redevelopment_finance_status?.[value] ?? '--'
		}
	},
	{
		title: '发货基地',
		dataIndex: 'warehouseCode',
		render: value => {
			return dict.order_warehouse_info?.[value] ?? '--'
		}
	},
	// {
	// 	title: '配送类型',
	// 	dataIndex: 'deliveryType',
	// 	render: value => {
	// 		const text: string | undefined = dict?.order_delivery_type?.[value]
	// 		return text ? <Tag color="processing">{text}</Tag> : '/'
	// 	}
	// },
	{
		title: '销售公司',
		dataIndex: 'rootOrgName',
		render: value => {
			return value || '--'
		}
	},
	{
		title: '创建人',
		dataIndex: 'createdName',
		defaultSortOrder: 'descend',
		sorter: true,
		render: value => {
			return value || '--'
		}
	},
	{
		width: 180,
		title: '创建时间',
		dataIndex: 'createdTime',
		sorter: true,
		render: value => dayjs(value).format('YYYY-MM-DD HH:mm:ss')
	}
]

const { deliveryTypeMethodMap = {} } = DELIVERY_CONFIG ?? {}
const CREATE_BTN_LIST = Object.values(DELIVERY_TYPE)
const { LESS_THAN_TRUCKLOAD } = DELIVERY_METHOD
const CREATE_BTN_HIDDEN = !(
	CREATE_BTN_LIST.some(key => deliveryTypeMethodMap[key]?.includes(LESS_THAN_TRUCKLOAD)) &&
	getBtnJurisdiction(`${location.pathname}/create`)
)

export { dict, map, PAY_STATUS_ENUM, CREATE_BTN_LIST, properties, pagination, columns, CREATE_BTN_HIDDEN }

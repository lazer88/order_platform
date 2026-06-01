import { SchemaBase } from '@/components/form-render'
import { CN_BOOLEAN, CN_DEFAULT, ADMIN_BASE_PATH, toAdminPath, stripAdminPath } from '@/const'
import { ColumnsType, BaseType, Modal, Form, Input } from '@shared/deps/antd'
import { Columns } from './interface'
import { message, Popconfirm, Space, Typography } from '@shared/deps/antd'
import { Link, useNavigate } from 'react-router-dom'
import { dict, map, ORDER_WAREHOUSE_INFO } from './view/config'
import { useSetState } from '@shared/deps/ahooks'
import { ACTION_STATUS } from './view/config'
import { TableContext } from '@/components/table-render'
import { setApplicationCancel, setLtlReject } from '@/api/order-management/less-than-truckload'
import Template from '@/components/template'
import Progress from '@/views/approval/components/progress'
import dayjs from '@shared/deps/dayjs'
import React, { useContext } from '@shared/deps/react'
import { getProgressKeyOfConfig } from '@/utils/common'
import { STATUS_TYPE_MAP } from '../redelivery-application/config'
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

const PROGRESS_KEY_OR_CONFIG_LIST = await getProgressKeyOfConfig('order_delivery_info_ltl')

const properties: SchemaBase['properties'] = {
	applyCodeAllLike: {
		type: 'string',
		title: '申请单号',
		placeholder: '请输入申请单号',
		rules: CN_BOOLEAN,
		props: {
			allowClear: true,
			maxLength: 20
		}
	},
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
	// 		options: dict.map.order_delivery_type?.filter(item => [1, 2, 3].map(String).includes(item.value + ''))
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
	omsOrderItemCodeAllLike: {
		type: 'string',
		title: 'OMS订单行号',
		placeholder: '请输入OMS订单行号',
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
			cycleUnit: 'month',
			allowEmpty: [true, true]
		}
	}
}

const pagination = { page: 1, size: 10 }

const Operate: React.FC<Columns> = props => {
	const navigate = useNavigate()
	const { statusActionList, id, processInstanceId } = props
	const { tableInit } = useContext(TableContext)
	const [state, setState] = useSetState({ progressOpen: false, loading: false })
	const { VIEW, APPROVAL, UPLOAD_INVOICE_FILE, REPLY_LOGISTICS_INFO } = ACTION_STATUS
	const [modalApi, modalContext] = Modal.useModal()
	const [form] = Form.useForm()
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
				navigate(key, { state: { id, action: VIEW, processInstanceId } })
			}
		},
		{
			title: '审批',
			code: 'approval',
			onClick: (key = '') => {
				navigate(key, { state: { id, action: APPROVAL, processInstanceId, path: toClosePath } })
			}
		},
		{
			title: '驳回',
			code: 'reject',
			type: 'danger',
			onClick: (key = '') => {
				modalApi.confirm({
					title: '驳回给用户',
					content: (
						<Form form={form}>
							<Form.Item
								label="驳回意见"
								name="rejectReason"
								rules={[{ required: true, message: '请输入审批意见' }, ...CN_DEFAULT]}
							>
								<Input.TextArea rows={4} placeholder="请输入审批意见" />
							</Form.Item>
						</Form>
					),
					onOk: () => {
						return new Promise<void>((resolve, reject) => {
							form.validateFields()
								.then(({ rejectReason }) => {
									const params = {
										processInstanceId,
										redevelopmentId: id,
										rejectReason
									}
									setLtlReject(params)
										.then(data => {
											if (data) {
												message.success('驳回成功')
												tableInit?.()
												resolve()
											} else {
												message.error('驳回失败')
												reject()
											}
										})
										.catch(reject)
								})
								.catch(reject)
						})
					}
				})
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
			title: '上传发票',
			code: 'upload-invoice',
			onClick: (key = '') => {
				const state = { id, processInstanceId, action: UPLOAD_INVOICE_FILE }
				navigate(key, { state })
			}
		},
		{
			title: '补充物流单号',
			code: 'reply-logistics-info',
			onClick: (key = '') => {
				const state = {
					id,
					processInstanceId,
					action: REPLY_LOGISTICS_INFO,
					toClosePath
				}
				navigate(key, { state })
			}
		},
		{
			title: '取消',
			code: 'cancel',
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
				const { pathname } = location
				const { code, type, onClick } = config.find(e => e.title === name) ?? {}
				const key = code ? stripAdminPath(pathname) + `/${code}` : ''
				return (
					<Template path={key} key={index}>
						<Typography.Link type={type} onClick={() => onClick?.(pathname + `/${code}`)}>
							{name}
						</Typography.Link>
					</Template>
				)
			})}
			<Progress
				open={state.progressOpen}
				showProgressName
				processInstanceId={processInstanceId}
				onClose={() => setState({ progressOpen: false })}
			/>
			{modalContext}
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
		width: 180,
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
			const url = `/order-management/delivery/look`
			const list = Object.keys(value ?? {})
			const content = list.length ? list.map((key, index) => <div key={index}>{key}</div>) : '--'
			const linkContent = list?.map((key, index) => {
				return (
					<Link to={ADMIN_BASE_PATH + url} state={{ id: value[key] }} style={{ display: 'block' }} key={index}>
						{key}
					</Link>
				)
			})

			return (
				<Template path={url} fillers={content}>
					<Space direction="vertical" size={0}>
						{linkContent}
					</Space>
				</Template>
			)
		}
	},
	{
		width: 170,
		title: '订单单号',
		dataIndex: 'orderRedevelopmentOrderInfoPageDTOList',
		render: (value: Partial<{ orderInfoCode: string; orderInfoId: number }>[]) => {
			const url = `/order-management/order/detail`
			const list = _.uniqBy(value, 'orderInfoId')
			const content = list.length ? list.map((item, index) => <div key={index}>{item.orderInfoCode}</div>) : '--'
			const linkContent = list?.map((item, index) => {
				const { orderInfoCode, orderInfoId } = item
				return (
					<Link
						to={`${ADMIN_BASE_PATH}${url}`}
						state={{ businessKey: orderInfoId, status: 2 }}
						style={{ display: 'block' }}
						key={index}
					>
						{orderInfoCode}
					</Link>
				)
			})

			return (
				<Template path={url} fillers={content}>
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
		title: 'OMS订单行号',
		dataIndex: 'omsCodes',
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
			const [type] = STATUS_TYPE_MAP.find(([, list]) => list.includes(value)) ?? []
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
			return (
				<Template open={value} fillers="--">
					{value}
				</Template>
			)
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

export { dict, PAY_STATUS_ENUM, properties, pagination, columns }

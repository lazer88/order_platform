import Link from '@/components/link'
import useNavigate from '@/hooks/use-navigate'
import useLocation from '@/hooks/use-location'
import { Schema } from '@/components/form-render'
import { CN_BOOLEAN } from '@/const'
import { ColumnsType, BaseType } from '@shared/deps/antd'
import { Columns, TableContextProps } from './interface'
import { message, Popconfirm, Space, Tag, Typography } from '@shared/deps/antd'

import {
	CREATE_BTN_LIST,
	DELIVERY_CONFIG,
	DELIVERY_METHOD,
	DELIVERY_TYPE_LIST,
	dict,
	map,
	ORDER_WAREHOUSE_INFO,
	COMPONENT_ACTION
} from './create/config'
import { ACTION_STATUS } from './view/config'
import { useSetState } from '@shared/deps/ahooks'
import Template from '@/components/template'
import Progress from '@/views/approval/components/progress'
import dayjs from '@shared/deps/dayjs'
import { createContext, useContext } from '@shared/deps/react'
import { setApplicationDelete } from '@/api/send-out-goods/redelivery-application'
import { ExclamationCircleFilled } from '@ant-design/icons'
import _ from 'lodash'

const colorStatus: Record<string, BaseType> = {
	0: 'warning',
	2: 'warning',
	3: 'danger',
	4: 'warning',
	5: 'danger',
	6: 'danger',
	7: 'warning',
	9: 'danger',
	10: 'warning',
	11: 'success',
	12: 'secondary',
	13: 'success'
}

const { LESS_THAN_TRUCKLOAD } = DELIVERY_METHOD

const schema: Schema = {
	type: 'object',
	colon: false,
	labelCol: 7,
	fieldCol: 17,
	column: 4,
	displayType: 'row',
	properties: {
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
		deliveryMethod: {
			type: 'string',
			title: '配送方式',
			placeholder: '请选择配送方式',
			widget: 'select',
			props: {
				allowClear: true,
				options: map?.order_delivery_method?.filter(item => item.value !== LESS_THAN_TRUCKLOAD)
			}
		},
		deliveryType: {
			type: 'string',
			title: '配送类型',
			placeholder: '请选择配送类型',
			widget: 'select',
			props: {
				allowClear: true,
				options: DELIVERY_TYPE_LIST
			}
		},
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
		payPriceDifference: {
			type: 'number',
			title: '是否补差',
			placeholder: '请选择是否补差',
			widget: 'select',
			props: {
				allowClear: true,
				options: [
					{ label: '是', value: 1 },
					{ label: '否', value: 0 }
				]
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
			disabled: true,
			props: {
				allowClear: true
			}
		},
		createTime: {
			type: 'array',
			title: '创建时间',
			widget: 'dateRangePlus',
			props: {
				cycle: 6,
				cycleUnit: 'month'
			}
		},
		searchBtn: {
			type: 'html',
			widget: 'searchBtnPage',
			span: 18,
			fieldCol: 24
		}
	}
}

const pagination = { page: 1, size: 10 }

const TableContext = createContext<Partial<TableContextProps>>({})

const Operate: React.FC<Partial<Columns>> = props => {
	const navigate = useNavigate()
	const { pathname } = useLocation()
	const { statusActionList, id, processInstanceId } = props
	const { onUpdate } = useContext(TableContext)
	const [state, setState] = useSetState({ progressOpen: false, loading: false })
	const config: Partial<{ title: string; code: string; onClick: (key?: string) => void }>[] = [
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
				navigate(key, { state: { id, processInstanceId, action: ACTION_STATUS.APPROVAL, path: pathname } })
			}
		},
		{
			title: '修改',
			code: 'update',
			onClick: (key = '') => {
				const state = { id, processInstanceId, action: COMPONENT_ACTION.UPDATE, toClosePath: pathname }
				navigate(key, { state })
			}
		},
		{
			title: '审批进度',
			code: 'progress',
			onClick: () => setState({ progressOpen: true })
		},
		{
			title: '删除',
			code: 'delete',
			onClick: () => {
				const params = {
					id
				}
				setState({ loading: true })
				setApplicationDelete(params)
					.then(({ data }) => {
						if (data) {
							message.success('删除成功')
							onUpdate?.()
						} else {
							message.error('删除失败')
						}
					})
					.finally(() => {
						setState({ loading: false })
					})
			}
		},
		// {
		// 	title: '提交',
		// 	code: 'submit',
		// 	onClick: () => {
		// 		console.log(123)
		// 	}
		// },
		{
			title: '上传打款证明',
			code: 'upload-payment-file',
			onClick: (key = '') => {
				const { UPLOAD_PAYMENT_FILE } = ACTION_STATUS
				navigate(key, { state: { id, processInstanceId, action: UPLOAD_PAYMENT_FILE } })
			}
		},
		{
			title: '修改自体函',
			code: 'update-voucher',
			onClick: () => {}
		}
	]

	return (
		<div style={{ display: 'flex', gap: 8 }}>
			{statusActionList?.map((name, index) => {
				const { code, onClick } = config.find(e => e.title === name) ?? {}
				const key = code ? location.pathname + `/${code}` : ''
				return (
					<Template type="link" src={key} key={index}>
						<Template
							open={code === 'delete'}
							fillers={
								<Template
									open={code === 'submit'}
									fillers={<Typography.Link onClick={() => onClick?.(key)}>{name}</Typography.Link>}
								>
									<Popconfirm title="是否确认提交" onConfirm={() => onClick?.()}>
										<Typography.Link disabled={state.loading}>{name}</Typography.Link>
									</Popconfirm>
								</Template>
							}
						>
							<Popconfirm
								title="请确认删除、此操作不可逆"
								icon={<ExclamationCircleFilled style={{ color: '#ff4d4f' }} />}
								onConfirm={() => onClick?.()}
							>
								<Typography.Text type="danger" disabled={state.loading} style={{ cursor: 'pointer' }}>
									{name}
								</Typography.Text>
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

const columns: ColumnsType<Partial<Columns>> = [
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
			return <Typography.Link copyable>{value}</Typography.Link>
		}
	},
	{
		width: 170,
		title: '发货单号',
		dataIndex: 'orderDeliveryInfoCodeAndIdMap',
		render: (value: any) => {
			const url = `/send-out-goods/send-order/detail`
			const list = Object.keys(value ?? {})
			const content = list.length ? list.map((key, index) => <div key={index}>{key}</div>) : '--'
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
			const content = value.map((item, index) => {
				return (
					<div key={index}>
						<Template open={newErpCodes?.includes(item)} fillers={item}>
							<Typography.Link>{item}</Typography.Link>
						</Template>
					</div>
				)
			})
			return (
				<Template open={!!value?.length} fillers={'--'}>
					{content}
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
			return (
				<Template open={value} fillers="--">
					{value}
				</Template>
			)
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
		title: '是否补差',
		dataIndex: 'payPriceDifference',
		render: value => {
			return value ? '是' : '否'
		}
	},
	{
		title: '发货基地',
		dataIndex: 'warehouseCode',
		render: value => {
			return dict.order_warehouse_info?.[value] ?? '--'
		}
	},
	{
		title: '配送类型',
		dataIndex: 'deliveryType',
		render: value => {
			const text: string | undefined = dict?.order_delivery_type?.[value]
			return text ? <Tag color="processing">{text}</Tag> : '--'
		}
	},
	{
		title: '配送方式',
		dataIndex: 'deliveryMethod',
		render: value => {
			return dict?.order_delivery_method?.[value]
		}
	},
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
		render: value => {
			return value || '--'
		}
	},
	{
		width: 180,
		title: '创建时间',
		dataIndex: 'createdTime',
		render: value => dayjs(value).format('YYYY-MM-DD HH:mm:ss')
	}
]

const CREATE_BTN_MAP = CREATE_BTN_LIST?.filter(item =>
	DELIVERY_CONFIG?.deliveryTypeList?.includes(item.key.toString() ?? '')
)

export { colorStatus, dict, CREATE_BTN_MAP, schema, pagination, TableContext, columns }

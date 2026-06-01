import DictHandler, { STRUCTURE } from '@/utils/dict.handler'
import { GetColumnsProps, GetPropertiesProps } from './interface'
import { CN_BOOLEAN, ADMIN_BASE_PATH, toAdminPath, stripAdminPath } from '@/const'
import { Badge, Popover, Typography } from '@shared/deps/antd'
import { Link } from 'react-router-dom'
import dayjs from 'dayjs'
import { PresetStatusColorType } from 'antd/es/_util/colors'
import { getTableInfo, getDeailTableInfo } from '@/api/interface-compensation/oms-push-records'
import Template from '@/components/template'

enum TAB_KEY {
	DELIVERY = 'delivery',
	DETAIL = 'detail'
}

enum PUSH_RESULT {
	SUCCESS = 1,
	FAIL = 2
}

enum RETRY_RESULT {
	NOT_RETRY = 1,
	SUCCESS = 2,
	FAIL = 3
}

const DICT_KEYS = `order_interface_event_type,order_delivery_status`
const dict = await DictHandler(DICT_KEYS, { structure: STRUCTURE.OBJECT_MAP })

const ESTIMATED_PRICT_UPDATE_EVENT_LIST = {
	[TAB_KEY.DELIVERY]: ['正式价格申请单已批复', 'OMS回推OMS订单行号', 'OMS回推ERP开单结果', '发货单信息推送到金蝶'],
	[TAB_KEY.DETAIL]: [
		'商用平台推送订单给OMS',
		'商用平台更新收货人信息给OMS',
		'商用平台推送订阅发货单物流轨迹信息给TMS',
		'取消发货单退款解冻失败',
		'取消订单退款解冻失败',
		'正式价格申请单已批复',
		'OMS回推OMS订单行号',
		'OMS回推ERP开单结果'
	]
}

const EVENT_TYPE_OPTIONS = {
	[TAB_KEY.DELIVERY]: dict.map.order_interface_event_type?.filter(({ label }) => {
		return !ESTIMATED_PRICT_UPDATE_EVENT_LIST[TAB_KEY.DELIVERY].includes(label)
	}),
	[TAB_KEY.DETAIL]: dict.map.order_interface_event_type?.filter(({ label }) => {
		return !ESTIMATED_PRICT_UPDATE_EVENT_LIST[TAB_KEY.DETAIL].includes(label)
	})
}

const PUSH_RESULT_OPTIONS = [
	{ label: '成功', value: PUSH_RESULT.SUCCESS },
	{ label: '失败', value: PUSH_RESULT.FAIL }
]

const PUSH_RESULT_TYPE: Record<PUSH_RESULT, PresetStatusColorType> = {
	[PUSH_RESULT.SUCCESS]: 'success',
	[PUSH_RESULT.FAIL]: 'error'
}

const RETRY_RESULT_OPTIONS = [
	{ label: '未重推', value: RETRY_RESULT.NOT_RETRY },
	{ label: '成功', value: RETRY_RESULT.SUCCESS },
	{ label: '失败', value: RETRY_RESULT.FAIL }
]

const RETRY_RESULT_TYPE: Record<RETRY_RESULT, PresetStatusColorType> = {
	[RETRY_RESULT.NOT_RETRY]: 'default',
	[RETRY_RESULT.SUCCESS]: 'success',
	[RETRY_RESULT.FAIL]: 'error'
}

const getProperties: GetPropertiesProps = (config = {}) => {
	const { tabKey = TAB_KEY.DELIVERY } = config
	return {
		eventType: {
			type: 'string',
			title: '事件类型',
			placeholder: '请选择事件类型',
			widget: 'select',
			hidden: tabKey !== TAB_KEY.DELIVERY,
			props: {
				allowClear: true,
				options: EVENT_TYPE_OPTIONS[tabKey]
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
		orderDeliveryPlanItemCodeAllLike: {
			type: 'string',
			title: '发货计划明细行号',
			placeholder: '请输入发货计划明细行号',
			hidden: tabKey !== TAB_KEY.DETAIL,
			rules: CN_BOOLEAN,
			props: {
				allowClear: true,
				maxLength: 100
			}
		},
		retryTimeRange: {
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
				options: PUSH_RESULT_OPTIONS
			}
		},
		retryResult: {
			type: 'number',
			title: '重推结果',
			placeholder: '请选择重推结果',
			widget: 'select',
			props: {
				allowClear: true,
				options: RETRY_RESULT_OPTIONS
			}
		}
	}
}

const getColumns: GetColumnsProps = config => [
	{
		fixed: 'left',
		align: 'center',
		width: 70,
		title: '序号',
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
			const content = dict.order_interface_event_type?.[value]
			return (
				<Popover content={content} placement="topLeft">
					{content}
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
			const { orderDeliveryInfoId } = record
			return (
				<Link to={toAdminPath('/order-management/delivery/look')} state={{ id: orderDeliveryInfoId }}>
					{value}
				</Link>
			)
		}
	},
	{
		width: 170,
		title: '发货计划明细行号',
		dataIndex: 'orderDeliveryPlanItemCode',
		hidden: config?.tabKey !== TAB_KEY.DETAIL
	},
	{
		width: 180,
		title: '创建时间',
		dataIndex: 'createdTime',
		render: value => {
			return value ? dayjs(value).format('YYYY-MM-DD HH:mm:ss') : '--'
		}
	},
	{
		width: 180,
		title: '推送时间',
		dataIndex: 'pushTime',
		render: value => {
			return value ? dayjs(value).format('YYYY-MM-DD HH:mm:ss') : '--'
		}
	},
	{
		title: '推送状态',
		dataIndex: 'pushResult',
		render: value => {
			const { label } = PUSH_RESULT_OPTIONS.find(item => item.value === value) ?? {}
			return (
				<Template open={!!label} fillers={'--'}>
					<Badge status={PUSH_RESULT_TYPE[value as PUSH_RESULT]}>{label}</Badge>
				</Template>
			)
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
		render: value => {
			return (
				<Template open={value} fillers={'--'}>
					<Typography.Link onClick={() => config?.onErrorLogView?.(value)}>查看</Typography.Link>
				</Template>
			)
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
			const { label } = RETRY_RESULT_OPTIONS.find(item => item.value === value) ?? {}
			return (
				<Template open={!!label} fillers={'--'}>
					<Badge status={RETRY_RESULT_TYPE[value as RETRY_RESULT]}>{label}</Badge>
				</Template>
			)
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
			return value ? dayjs(value).format('YYYY-MM-DD HH:mm:ss') : '--'
		}
	}
]

const REQUEST = {
	[TAB_KEY.DELIVERY]: getTableInfo,
	[TAB_KEY.DETAIL]: getDeailTableInfo
}

export { TAB_KEY, EVENT_TYPE_OPTIONS, getProperties, getColumns, REQUEST }

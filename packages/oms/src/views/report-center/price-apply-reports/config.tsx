import { Schema } from '@/components/form-render'
import { ColumnsType, Tooltip } from '@shared/deps/antd'
import { ItemType } from './interface'
import dayjs from '@shared/deps/dayjs'
import { getDictInfo, STRUCTURE } from '@/utils/dict.handler'
import { showStringByLength } from '@/utils/common'
import _, { isBoolean, isNumber } from '@shared/deps/lodash'
import { getPriceStatusColor } from '@/views/finance/price-apply/config'
import OverLine from '@/components/overLine'
import { ExclamationCircleOutlined } from '@ant-design/icons'
import modules from './index.module.scss'

const dictMapKeys = [
	'finance_price_application_scene_type',
	'finance_price_application_status',
	'finance_price_application_resource_category',
	'oppty_project_type',
	'oppty_cross_regional_approval_result',
	'finance_price_application_advance_delivery_application_status',
	'channel_commercial_area_location',
	'commodity_attribute',

]

const dict = await getDictInfo(
	dictMapKeys.toString(),
	false,
	STRUCTURE.OBJECT_MAP
)
const pagination = { page: 1, size: 10 }

const priceApplyReportsTabs: Record<string, string>[] = [
	{ key: 'price-details', label: '价格明细报表' },
	{ key: 'order-tracking', label: '整单跟踪报表' },
	{ key: 'price-approval', label: '价格审批监控报表' }
]

const lodashToFixed = (val: string | number) => _.round(Number(val), 2).toFixed(2)

const baseSearchFields: Schema = {
	sceneTypeList: {
		type: 'string',
		title: '场景类型',
		widget: 'select',
		placeholder: '请选择场景类型',
		props: {
			mode: 'multiple',
			maxTagCount: 'responsive',
			optionFilterProp: 'label',
			allowClear: true,
			options: dict.map.finance_price_application_scene_type ?? []
		}
	},
	areaList: {
		type: 'array',
		title: '地区',
		widget: 'select',
		placeholder: '请选择地区',
		props: {
			mode: 'multiple',
			maxTagCount: 'responsive',
			optionFilterProp: 'label',
			allowClear: true,
			options: [
				// { label: '总部', value: '总部' },
				...(dict?.map?.channel_commercial_area_location?.map((v: any) => ({ ...v, value: v.label })) ?? [])
			]
		}
	},
	priceCodeAllLike: {
		type: 'string',
		title: '价格编号',
		max: 100,
		widget: 'input',
		placeholder: '请输入价格编号',
		props: {
			allowClear: true
		}
	}
}

const filterSearchFields: Schema = {
	specialApproval: {
		type: 'string',
		title: '是否特批',
		widget: 'select',
		placeholder: '请选择是否特批',
		props: {
			allowClear: true,
			options: [
				{ label: '是', value: true },
				{ label: '否', value: false }
			]
		}
	},
	statusList: {
		title: '状态',
		widget: 'select',
		type: 'array',
		placeholder: '请选择状态',
		colon: false,
		props: {
			mode: 'multiple',
			maxTagCount: 'responsive',
			optionFilterProp: 'label',
			allowClear: true,
			options: dict.map.finance_price_application_status ?? []
		}
	},
	applicationTime: {
		title: '申请日期',
		type: 'array',
		widget: 'dateRange'
	},
	startTime: {
		title: '批复日期',
		type: 'array',
		widget: 'dateRange'
	},
	unusedQty: {
		title: '未用数量',
		type: 'string',
		hidden: true, // 0820 暂时屏蔽
		widget: 'UsedQty'
	}
}

const projectCodeAllLikeField = {
	type: 'string',
	title: '项目编号',
	max: 100,
	widget: 'input',
	placeholder: '请输入项目编号',
	props: {
		allowClear: true
	}
} as const

const isRenovationProjectField = {
	type: 'string',
	title: '是否改造项目',
	widget: 'select',
	placeholder: '请选择是否改造项目',
	props: {
		allowClear: true,
		options: [
			{ label: '是', value: 1 },
			{ label: '否', value: 0 }
		]
	}
} as const

const propertiesByTab: Record<string, Schema> = {
	'price-details': {
		...baseSearchFields,
		modelAllLike: {
			type: 'string',
			title: '商品型号',
			max: 100,
			widget: 'input',
			placeholder: '请输入商品型号',
			props: {
				allowClear: true
			}
		},
		...filterSearchFields,
		projectCodeAllLike: projectCodeAllLikeField,
		isRenovationProject: isRenovationProjectField,
		orderCodeAllLike: {
			type: 'string',
			title: '关联订单',
			max: 100,
			widget: 'input',
			placeholder: '请输入关联订单',
			props: {
				allowClear: true
			}
		}
	},
	'order-tracking': {
		...baseSearchFields,
		projectCodeAllLike: projectCodeAllLikeField,
		...filterSearchFields,
		advanceDeliveryApplicationStatusList: {
			title: '提前发货申请',
			widget: 'select',
			type: 'array',
			placeholder: '请选择提前发货申请状态',
			colon: false,
			props: {
				mode: 'multiple',
				maxTagCount: 'responsive',
				optionFilterProp: 'label',
				allowClear: true,
				options: dict.map.finance_price_application_advance_delivery_application_status ?? []
			}
		},
		isRenovationProject: isRenovationProjectField
	},
	'price-approval': {
		...baseSearchFields,
		...filterSearchFields
	}
}

const getProperties: (tabs: string) => Schema = tabs =>
	propertiesByTab[tabs] ?? { ...baseSearchFields, ...filterSearchFields }

type PriceApplyColumn = NonNullable<ColumnsType<ItemType>[number]>

const DATE_TIME_FMT = 'YYYY-MM-DD HH:mm:ss'

const sortByTimeField = (field: string) => (a: ItemType, b: ItemType) => {
	const av = (a as unknown as Record<string, unknown>)[field] as string | number
	const bv = (b as unknown as Record<string, unknown>)[field] as string | number
	return +new Date(av) - +new Date(bv)
}

const indexColumn: PriceApplyColumn = {
	width: 60,
	fixed: true,
	title: '序号',
	align: 'center',
	render: (_value, _record, index) => index + 1
}

const sceneTypeColumn: PriceApplyColumn = {
	title: '场景类型',
	width: 110,
	dataIndex: 'sceneType',
	render: (text: number) => (text ? dict?.finance_price_application_scene_type[text] : '--')
}

const areaColumn: PriceApplyColumn = {
	title: '地区',
	width: 100,
	dataIndex: 'area',
	render: (text: string) => (text ? text : '--')
}

const priceCodeColumn: PriceApplyColumn = {
	title: '价格编号',
	width: 190,
	dataIndex: 'priceCode',
	render: (text: string) => (text ? text : '--')
}

const isSpecialApprovalColumn: PriceApplyColumn = {
	width: 100,
	title: '是否特批',
	dataIndex: 'isSpecialApproval',
	render: (text: boolean) => (isBoolean(text) ? (text ? '是' : '否') : '--')
}

const statusColumnSimple: PriceApplyColumn = {
	title: '状态',
	width: 120,
	dataIndex: 'status',
	render: (text: number) =>
		text ? (
			<span style={{ color: getPriceStatusColor(text), fontWeight: 'bold' }}>
				{dict.finance_price_application_status[text]}
			</span>
		) : (
			'--'
		)
}

const applicationTimeColumn: PriceApplyColumn = {
	title: '申请日期',
	width: 180,
	dataIndex: 'applicationTime',
	render: (text: number) => (text ? dayjs(text).format(DATE_TIME_FMT) : '--'),
	sorter: sortByTimeField('applicationTime')
}

const approvedDateColumn: PriceApplyColumn = {
	title: '批复日期',
	width: 180,
	dataIndex: 'approvedDate',
	render: (text: unknown) => (text ? dayjs(text as string | number).format(DATE_TIME_FMT) : '--'),
	sorter: sortByTimeField('approvedDate')
}

const firstEnableTimeColumn: PriceApplyColumn = {
	title: '首次启用日期',
	dataIndex: 'firstEnableTime',
	width: 180,
	render: text => (text ? dayjs(text as string | number).format(DATE_TIME_FMT) : '--'),
	sorter: sortByTimeField('firstEnableTime')
}

const textOrDash = (text: string) => (text ? text : '--')

const currencyCell = (text: string) => (isNumber(text) ? `￥${lodashToFixed(text)}` : '--')

const currencyCellAllowEmpty = (text: string) => (text || isNumber(text) ? `￥${lodashToFixed(text)}` : '--')

const yesNoBoolean = (text: boolean) => (isBoolean(text) ? (text ? '是' : '否') : '--')

const projectTypeColumn: PriceApplyColumn = {
	title: '项目类型',
	width: 120,
	dataIndex: 'projectType',
	render: (text: string) => (text ? dict.oppty_project_type[text] : '--')
}

const businessDeptColumn: PriceApplyColumn = {
	title: '业务科室',
	width: 150,
	dataIndex: 'correspondingBusinessDeptName',
	render: (text: string) => textOrDash(text)
}

const categoryBigColumn: PriceApplyColumn = {
	title: '产品大类',
	width: 140,
	dataIndex: 'categoryBig',
	render: (text: string) => textOrDash(text)
}

const isRenovationProjectColumn: PriceApplyColumn = {
	title: '是否改造项目',
	width: 150,
	dataIndex: 'isRenovationProject',
	render: (text: boolean) => isNumber(text) ? text === 1 ? '是' : '否' : '--'
}

const priceDetailsColumns: ColumnsType<ItemType> = [
	indexColumn,
	sceneTypeColumn,
	areaColumn,
	priceCodeColumn,
	{
		title: '项目编号',
		width: 100,
		dataIndex: 'projectCode',
		render: (text: string) => textOrDash(text)
	},
	{
		title: '项目名称',
		width: 220,
		dataIndex: 'projectName',
		render: (text: string) => (text ? showStringByLength(text, 12) : '--')
	},
	isRenovationProjectColumn,
	{
		title: '商品型号',
		width: 180,
		dataIndex: 'commodityModel',
		render: (text: string) => textOrDash(text)
	},
	{
		title: '单位',
		width: 70,
		dataIndex: 'unit',
		render: (text: string) => textOrDash(text)
	},
	{
		title: '批复数量',
		width: 120,
		dataIndex: 'approvedQuantity',
		align: 'right',
		render: (text: string) => (isNumber(text) ? text : '--')
	},
	{
		title: '批复单价(元)',
		width: 140,
		align: 'right',
		dataIndex: 'approvedUnitPrice',
		// 0820 暂时屏蔽
		// sorter: (a, b) => {
		//     return a.approvedUnitPrice - b.approvedUnitPrice
		// },
		render: (text: string) => currencyCell(text)
	},
	{
		title: '批复金额(元)',
		width: 120,
		align: 'right',
		dataIndex: 'approvedAmount',
		render: (text: string) => currencyCell(text)
	},
	{
		title: '已用数量',
		width: 100,
		align: 'right',
		dataIndex: 'usedQty',
		render: (text: string) => (isNumber(text) ? text : '--')
	},
	{
		title: '已用金额(元)',
		width: 120,
		align: 'right',
		dataIndex: 'usedAmount',
		render: (text: string) => currencyCell(text)
	},
	{
		title: '未用数量',
		width: 100,
		dataIndex: 'unusedQty',
		align: 'right',
		render: (text: string) => (isNumber(text) ? text : '--')
	},
	{
		title: '未用金额(元)',
		width: 120,
		align: 'right',
		dataIndex: 'unusedAmount',
		render: (text: string) => currencyCell(text)
	},
	{
		title: '申请数量',
		width: 100,
		dataIndex: 'applicationQuantity',
		align: 'right',
		render: (text: string) => (isNumber(text) ? text : '--')
	},
	{
		title: '申请单价(元)',
		width: 120,
		dataIndex: 'applicationUnitPrice',
		align: 'right',
		render: (text: string) => currencyCell(text)
	},
	{
		title: '申请金额(元)',
		width: 120,
		dataIndex: 'applicationAmount',
		align: 'right',
		render: (text: string) => currencyCell(text)
	},
	{
		title: '资源品类',
		width: 140,
		dataIndex: 'resourceCategory',
		render: (text: number) =>
			text ? `${dict?.finance_price_application_resource_category?.[text.toString()]}` : '--'
	},
	categoryBigColumn,
	{
		title: '产品小类',
		width: 140,
		dataIndex: 'categorySmall',
		render: (text: string) => textOrDash(text)
	},
	{
		width: 250,
		title: '产品系列',
		dataIndex: 'series',
		render: (text: string) => textOrDash(text)
	},
	isSpecialApprovalColumn,
	{
		width: 100,
		title: '是否定制',
		dataIndex: 'customization',
		render: (text: boolean) => yesNoBoolean(text)
	},
	{
		width: 100,
		title: '是否标品',
		dataIndex: 'attribute',
		render: (text: number) => {
			const val = text ? dict?.commodity_attribute?.[text ?? ''] || '--' : '--'
			const color = text == 1 ? '#503FA6' : text == 2 ? '#F1761C' : ''
			return <span style={{ color, fontWeight: 'bold' }}>{val}</span>
		}
	},
	{
		title: '关联订单',
		width: 150,
		dataIndex: 'orderCode',
		render: (text: string) => textOrDash(text)
	},
	{
		title: '商品编码',
		width: 170,
		dataIndex: 'commodityCode',
		render: (text: string) => textOrDash(text)
	},
	{
		title: '生产用编码',
		width: 300,
		minWidth: 190,
		dataIndex: 'productionCode',
		render: (text: string, record: ItemType) => {
			const r = record as ItemType & Record<string, unknown>
			return (
			<span>
				<span style={{ marginRight: '6px' }}>{text ? text : '--'}</span>
				{r.productionScheduleCode && text && r.productionScheduleCode !== r.productionCode ? (
					<span
						className={modules.productionCodeTooltip}
						style={{ display: 'inline-block', width: '60px', color: '#F1761C' }}>
						<Tooltip
							title={`原编码: ${r.productionScheduleCode}`}
							color="#ECECEC"
							classNames={{ root: modules.productionCodeTooltip }}
							styles={{
								body: { color: '#333', width: 'max-content', maxWidth: 'none', whiteSpace: 'nowrap' }
							}}>
							<ExclamationCircleOutlined color="#F1761C" />
							<span style={{ marginLeft: '4px' }}>已变更</span>
						</Tooltip>
					</span>
				) : null}
			</span>
			)
		}
	},
	projectTypeColumn,
	businessDeptColumn,
	statusColumnSimple,
	applicationTimeColumn,
	approvedDateColumn,
	{
		title: '批复月份',
		width: 120,
		dataIndex: 'approvedMonth',
		render: (text: unknown) => (text ? dayjs(text as string | number).format('YYYY-MM') : '--'),
		sorter: sortByTimeField('approvedDate')
	},
	{
		title: '有效截止日期',
		dataIndex: 'endTime',
		width: 180,
		render: (text: unknown) => (text ? dayjs(text as string | number).format(DATE_TIME_FMT) : '--'),
		sorter: sortByTimeField('endTime')
	},
	firstEnableTimeColumn,
	{
		title: '首次启用人',
		width: 120,
		dataIndex: 'firstEnableByName',
		render: (text: string) => textOrDash(text)
	}
]

const orderTrackingColumns: ColumnsType<ItemType> = [
	indexColumn,
	sceneTypeColumn,
	areaColumn,
	priceCodeColumn,
	applicationTimeColumn,
	approvedDateColumn,
	{
		title: '批复月份',
		width: 120,
		dataIndex: 'approvedDate',
		render: (text: unknown, record: ItemType) =>
			text ? dayjs((record as ItemType & { approvedDate?: string | number }).approvedDate).format('YYYY-MM') : '--',
		sorter: sortByTimeField('approvedDate')
	},
	firstEnableTimeColumn,
	{
		title: '整单批复点位(%)(基于基准价)',
		width: 250,
		dataIndex: 'approvedPointByStandard',
		align: 'right',
		render: (text: number) =>
			isNumber(text) ? (
				<span style={{ color: Number(text) === 0 ? '' : text > 0 ? '#45AF2E' : '#F03C3C' }}>{text}</span>
			) : (
				'--'
			)
	},
	{
		title: '整单批复总额(元)',
		width: 200,
		dataIndex: 'approvedTotalAmount',
		align: 'right',
		render: (text: string) => currencyCell(text)
	},
	{
		title: '整单已用数量',
		width: 200,
		dataIndex: 'usedTotalQuantity',
		align: 'right',
		render: (text: string) => text
	},
	{
		title: '整单已用金额(元)',
		width: 200,
		dataIndex: 'usedTotalAmount',
		align: 'right',
		render: (text: string) => currencyCell(text)
	},
	{
		title: '整单执行方总额(元)',
		width: 200,
		minWidth: 160,
		dataIndex: 'executorTotal',
		align: 'right',
		render: (text: string) => currencyCellAllowEmpty(text)
	},
	{
		title: '整单合同总额(元)',
		width: 200,
		minWidth: 160,
		dataIndex: 'contractTotal',
		align: 'right',
		render: (text: string) => currencyCellAllowEmpty(text)
	},
	isSpecialApprovalColumn,
	{
		title: '客户名称',
		width: 170,
		dataIndex: 'customerName',
		render: (text: string) => <OverLine overLine={1}>{text ? text : '--'}</OverLine>
	},
	{
		title: '执行单位',
		width: 220,
		dataIndex: 'executiveSubject',
		render: (text: string) => <OverLine overLine={1}>{text ? text : '--'}</OverLine>
	},
	{
		title: '项目名称',
		width: 220,
		dataIndex: 'projectName',
		render: (text: string) => <OverLine overLine={1}>{text ? text : '--'}</OverLine>
	},
	{
		title: '项目编号',
		width: 220,
		dataIndex: 'projectCode',
		render: (text: string) => textOrDash(text)
	},
	isRenovationProjectColumn,
	projectTypeColumn,
	{
		title: '跨区结果',
		width: 120,
		dataIndex: 'crossRegionApproveResult',
		render: (text: string) => (text ? dict?.oppty_cross_regional_approval_result?.[text] : '--')
	},
	businessDeptColumn,
	{
		title: '工程合同总造价(元)',
		width: 180,
		align: 'right',
		dataIndex: 'engineeringContractTotalCost',
		render: (text: string) => currencyCell(text)
	},
	{
		title: '投标设备总价(元)',
		width: 150,
		dataIndex: 'bidTotalPrice',
		align: 'right',
		render: (text: string) => currencyCell(text)
	},
	{
		title: '安装费(元)',
		width: 150,
		dataIndex: 'installationFee',
		align: 'right',
		render: (text: string) => currencyCell(text)
	},
	{
		title: '合同',
		width: 100,
		dataIndex: 'contractSituation',
		render: (text: boolean) => (isBoolean(text) ? (text ? '有' : '无') : '--')
	},
	categoryBigColumn,
	{
		title: '状态',
		width: 120,
		dataIndex: 'status',
		render: (text: number, record: ItemType) => {
			const r = record as ItemType & { processInstanceName?: string }
			return text ? (
				<div>
					<div style={{ color: getPriceStatusColor(text), fontWeight: 'bold' }}>
						{dict.finance_price_application_status[text]}
					</div>
					{Number(text) === 22 ? (
						r.processInstanceName ? (
							<span style={{ color: '#9D9D9D' }}>({showStringByLength(r.processInstanceName, 8)})</span>
						) : (
							'--'
						)
					) : (
						''
					)}
				</div>
			) : (
				'--'
			)
		}
	},
	{
		title: '提前发货申请',
		width: 140,
		dataIndex: 'advanceDeliveryApplicationStatus',
		render: (text: number) =>
			text ? (
				<div style={{ color: getPriceStatusColor(text), fontWeight: 'bold' }}>
					{dict.finance_price_application_advance_delivery_application_status[text]}
				</div>
			) : (
				'--'
			)
	}
]

const priceApprovalColumns: ColumnsType<ItemType> = [
	indexColumn,
	sceneTypeColumn,
	areaColumn,
	priceCodeColumn,
	isSpecialApprovalColumn,
	statusColumnSimple,
	applicationTimeColumn,
	approvedDateColumn,
	{
		title: '审批总时长(天)',
		width: 150,
		dataIndex: 'totalApprovalTime',
		align: 'right',
		render: (text: number) => (isNumber(text) ? text : '--')
	}
]

const columnsByTab: Record<string, ColumnsType<ItemType>> = {
	'price-details': priceDetailsColumns,
	'order-tracking': orderTrackingColumns,
	'price-approval': priceApprovalColumns
}

const getColumns = (tabs: string) => columnsByTab[tabs]

export { pagination, getColumns, priceApplyReportsTabs, getProperties }

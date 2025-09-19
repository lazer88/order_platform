import { Schema } from '@/components/form-render'
import { getBtnJurisdiction, getDictInfo, showStringByLength } from '@/utils'
import { ObjectMapStructure } from '@/utils/dict.handler'
import { ColumnsType, Table } from '@shared/deps/antd'
import { ITableItem } from './interface'
import { Dropdown, Popover, Space, Typography } from '@shared/deps/antd'
import AuthWrapper from '@/components/auth-wrapper'
import dayjs from '@shared/deps/dayjs'
import OverLine from '@/components/overLine'
import OperateList from './rebate-price/operate-list'

const dict = await getDictInfo(
	'commodity_price_type,commodity_price_status,commodity_price_adjust_detail_type_drop_down_data,commodity_product_line_value,commodity_price_adjust_status,commodity_price_specified_type_config,commodity_price_customer_scope_config,commodity_price_adjust_detail_type,commodity_price_adjust_specified_point_drop_down,commodity_price_adjust_specified_price_drop_down,commodity_attribute,commodity_price_num_config',
	false,
	ObjectMapStructure
)

//  状态颜色
const STATUS_COLOR: Record<string, string> = {
	21: '#503FA6', //  待提交
	22: '#503FA6', //审批中
	23: '#F03C3C', //已驳回
	67: '#F1761C', //待启用
	68: '#F1761C', //已禁用
	69: '#F1761C', //未生效
	70: '#45AF2E', //生效中
	33: '#B0AEB9', //已失效
	39: '#B0AEB9' //已作废
}

//  调整单状态颜色
const ADJUST_STATUS_COLOR: Record<string, string> = {
	22: '#503FA6', //  审批中
	23: '#F03C3C', //  已驳回
	71: '#45AF2E' //  已更新
}

//  列表表单
const getSchema: (dict: Record<string, any>, type: PRICE_TYPE_ENUM) => Schema = (dict, type) => {
	return {
		nameAllLike: {
			title: '价格表名称',
			type: 'string',
			placeholder: '请输入价格表名称',
			max: 100
		},
		statusList: {
			title: '状态',
			type: 'array',
			placeholder: '请选择状态',
			widget: 'select',
			props: {
				allowClear: true,
				maxTagCount: 2,
				mode: 'multiple',
				options: dict.map.commodity_price_status
			}
		},
		customerScopeList: {
			title: '客户范围',
			type: 'array',
			placeholder: '请选择客户范围',
			widget: 'customerScopeList',
			hidden: type !== PRICE_TYPE_ENUM.REDATE,
		},
		commodityModelAllLike: {
			title: '商品型号',
			type: 'string',
			placeholder: '请输入商品型号',
			hidden: ![PRICE_TYPE_ENUM.BASIC, PRICE_TYPE_ENUM.REDATE].includes(type),
			min: 5,
			max: 100
		},
		commodityCodeAllLike: {
			title: '商品编码',
			type: 'string',
			placeholder: '请输入商品编码',
			hidden: ![PRICE_TYPE_ENUM.BASIC, PRICE_TYPE_ENUM.REDATE].includes(type),
			min: 5,
			max: 100
		},
		startTime: {
			title: '开始时间',
			type: 'array',
			widget: 'dateRange'
		},
		endTime: {
			title: '结束时间',
			type: 'array',
			widget: 'dateRange'
		},
		responsiblePersonNameAllLike: {
			title: '负责人',
			type: 'string',
			placeholder: '请输入负责人',
			max: 100
		},
		updateTime: {
			title: '更新时间',
			type: 'array',
			widget: 'dateRange'
		},
		adjustStatusList: {
			title: '调整状态',
			type: 'number',
			widget: 'select',
			placeholder: '请选择调整状态',
			props: {
				allowClear: true,
				maxTagCount: 1,
				mode: 'multiple',
				options: dict.map.commodity_price_adjust_status,
			}
		}
	}
}

const TYPE_CODE: Record<number, string> = {
	1: 'basc-price',
	2: 'policy-price',
	3: 'designated-price',
	4: 'rebate-price'
}


//  价格表列表操作组件（基准价）
// const getBasicPriceListOperate = (
// 	record: ITableItem,
// 	type: PRICE_TYPE_ENUM,
// 	operateFun: (record: ITableItem, i: string) => void,
// 	handleAdjustClickDropMenu?: (key: string, record: ITableItem) => void
// ) => {
// 	const dropdownItems = [
// 		...(record.statusActionList.includes('调整-商品价格') &&
// 		type == 1 &&
// 		getBtnJurisdiction(`/finance/price-list/basc-price/adjust-price`)
// 			? [{ label: '调整-商品价格', key: '1' }]
// 			: []),
// 		...(record.statusActionList.includes('调整-收货地价格系数') &&
// 		type == 1 &&
// 		getBtnJurisdiction(`/finance/price-list/basc-price/adjust-coefficient`)
// 			? [{ label: '调整-收货地价格系数', key: '2' }]
// 			: []),
// 		...(record.statusActionList.includes('调整-客户范围') &&
// 		type == 1 &&
// 		getBtnJurisdiction(`/finance/price-list/basc-price/adjust-customer`)
// 			? [{ label: '调整-客户范围', key: '3' }]
// 			: []),
// 		...(record.statusActionList.includes('调整-商品价格') &&
// 		type == 4 &&
// 		getBtnJurisdiction(`/finance/price-list/rebate-price/adjust-price`)
// 			? [{ label: '调整-商品价格', key: '1' }]
// 			: []),
// 		...(record.statusActionList.includes('调整-客户范围') &&
// 		type == 4 &&
// 		getBtnJurisdiction(`/finance/price-list/rebate-price/adjust-customer`)
// 			? [{ label: '调整-客户范围', key: '3' }]
// 			: [])
// 	]
// 	return (
// 		<Space size={16}>
// 			{OPERATE_PERMISS.map((i: { value: string; label: string }, index) => {
// 				if (i.label === '调整' && dropdownItems?.length > 0) {
// 					return <Dropdown
// 						key={i.value}
// 						menu={{
// 							items: dropdownItems,
// 							onClick: v => handleAdjustClickDropMenu?.(v.key, record)
// 						}}
// 					>
// 						<Typography.Link
// 							style={{
// 								color: '#503FA6',
// 							}}
// 						>
// 							{i.label}
// 						</Typography.Link>
// 					</Dropdown>
// 				}
// 				if (record.statusActionList?.includes(i.label)) {
// 					return <AuthWrapper
// 						key={i.value}
// 						permissionId={`/finance/price-list/${TYPE_CODE?.[type]}/${i.value}`}
// 					>
// 						<Typography.Link
// 							style={{
// 								color: ['删除', '作废'].includes(i.label) ? '#F03C3C' : '#503FA6',
// 							}}
// 							onClick={() => operateFun(record, i.label)}
// 						>
// 							{i.label}
// 						</Typography.Link>
// 					</AuthWrapper>
// 				}
// 			})}
// 		</Space>
// 	)
// }

//  价格表列表操作组件（政策价，指定价）
const getPriceListOperate = (
	record: ITableItem,
	type: PRICE_TYPE_ENUM,
	operateFun: (record: ITableItem, i: string) => void
) => {
	const butList = OPERATE_PERMISS?.map((i: { value: string; label: string }) => i.label)
	const listSort = record.statusActionList?.sort((a, b) => {
		return butList.indexOf(a) - butList.indexOf(b)
	})
	return (
		<Space>
			{listSort.map((i: string) => {
				return (
					<AuthWrapper
						key={i}
						permissionId={`/finance/price-list/${TYPE_CODE?.[type]}/${OPERATE_PERMISS.find(j => j.label == i)?.value
							}`}
					>
						<Typography.Link
							style={{
								color: ['删除', '作废'].includes(i) ? '#F03C3C' : '#503FA6',
								paddingRight: '8px'
							}}
							onClick={() => operateFun(record, i)}
						>
							{i}
						</Typography.Link>
					</AuthWrapper>
				)
			})}
		</Space>
	)
}

//  列表表格
const getPriceListColumns = (
	operateFun: (record: ITableItem, i: string) => void,
	type: number,
	handleAdjustClickDropMenu?: (key: string, record: ITableItem) => void
) => {
	console.log(type,'type')
	const tabColumns: ColumnsType<ITableItem> = [
		{
			title: '序号',
			dataIndex: 'key',
			fixed: 'left',
			align: 'center',
			width: 80,
			render: (text: string, record: ITableItem, index: number) => <>{index + 1}</>
		},
		{
			title: '操作',
			dataIndex: 'operate',
			fixed: 'left',
			width: 270,
			render: (text: string, record: ITableItem, index: number) =>
				[PRICE_TYPE_ENUM.BASIC, PRICE_TYPE_ENUM.REDATE].includes(type) ? (
					// getBasicPriceListOperate(record, type, operateFun, handleAdjustClickDropMenu)
					<OperateList
						record={record}
						type={type}
						operateFun={operateFun}
						handleAdjustClickDropMenu={handleAdjustClickDropMenu}
					/>
				) : (
					getPriceListOperate(record, type, operateFun)
				)
		},
		{
			title: '产品线',
			dataIndex: 'productLineValue',
			width: 120,
			render: (text: string) => <>{dict.commodity_product_line_value[text]}</>
		},
		{
			title: '价格表类型',
			dataIndex: 'type',
			width: 120,
			render: (text: string) => <>{dict.commodity_price_type[text]}</>
		},
		{
			title: '价格表名称',
			dataIndex: 'name',
			width: 180,
			ellipsis: {
				showTitle: false
			},
			render: (text: string) => (
				<Popover content={text} placement="topLeft">
					{text}
				</Popover>
			)
		},
		{
			title: '客户范围',
			dataIndex: 'customerNameList',
			width: 180,
			ellipsis: {
				showTitle: false
			},
			hidden: type !== PRICE_TYPE_ENUM.REDATE,
			render: (text: string[], record: ITableItem) => {
				const val = text?.toString()
				return Number(record?.customerScopeConfig) === 1 ? (
					dict.commodity_price_customer_scope_config?.[record.customerScopeConfig] ?? ''
				) : (
					<Popover
						content={
							<div style={{ maxWidth: '25vw', maxHeight: '25vh', overflow: 'auto' }}>
								{text?.map((name, index) => (
									<div key={index}>{name}</div>
								))}
							</div>
						}
						placement="topLeft"
					>
						<div>
							{text?.slice(0, 2)?.map((name, index) => (
								<div key={index}>
									{name} {index == 1 && text?.length > 2 ? '...' : ''}
								</div>
							))}
						</div>
					</Popover>
				)
			}
		},
		{
			title: '状态',
			dataIndex: 'status',
			width: 145,
			render: (text: number, record: ITableItem) => (
				<div>
					<span style={{ color: text ? STATUS_COLOR[text] : '#503FA6', fontWeight: 600 }}>
						{dict.commodity_price_status[text]}
					</span>
					{text == 22 && record.processInstanceName ? (
						<div style={{ fontSize: '12px', color: text ? STATUS_COLOR[text] : '#503FA6' }}>
							({showStringByLength(record.processInstanceName, 8)})
						</div>
					) : null}
				</div>
			)
		},
		{
			title: '开始时间',
			dataIndex: 'beginTime',
			width: 120,
			render: (text: string) => <>{text ? dayjs(text).format('YYYY-MM-DD') : ''}</>,
			sorter: (a: any, b: any) => {
				console.log(a)
				let aTime = new Date(a.beginTime).getTime()
				let bTime = new Date(b.beginTime).getTime()
				return aTime - bTime
			}
		},
		{
			title: '结束时间',
			dataIndex: 'endTime',
			width: 120,
			render: (text: string) => <>{text ? dayjs(text).format('YYYY-MM-DD') : ''}</>,
			sorter: (a: any, b: any) => {
				let aTime = new Date(a.endTime).getTime()
				let bTime = new Date(b.endTime).getTime()
				return aTime - bTime
			}
		},
		{
			title: '负责人',
			dataIndex: 'responsiblePersonName',
			width: 150,
			ellipsis: {
				showTitle: false
			},
			render: (text: string) => (
				<Popover content={text} placement="topLeft">
					{text}
				</Popover>
			)
		},
		{
			title: '更新人',
			dataIndex: 'updatedByName',
			width: 150,
			ellipsis: {
				showTitle: false
			},
			render: (text: string) => (
				<Popover content={text} placement="topLeft">
					{text}
				</Popover>
			)
		},
		{
			title: '更新时间',
			dataIndex: 'updatedTime',
			width: 150,
			ellipsis: {
				showTitle: false
			},
			render: (text: string) => (
				<Popover content={text ? dayjs(text).format('YYYY-MM-DD HH:mm:ss') : ''} placement="topLeft">
					{text ? dayjs(text).format('YYYY-MM-DD HH:mm:ss') : ''}
				</Popover>
			),
			sorter: (a: any, b: any) => {
				let aTime = new Date(a.updatedTime).getTime()
				let bTime = new Date(b.updatedTime).getTime()
				return aTime - bTime
			}
		},
		{
			title: '调整状态',
			dataIndex: 'adjustStatus',
			width: 145,
			render: (text: number, record: ITableItem) => (
				<div>
					<span style={{ color: text ? ADJUST_STATUS_COLOR[text] : '#503FA6', fontWeight: 600 }}>
						{text ? dict.commodity_price_adjust_status[text] : '--'}
					</span>
					{text == 22 && record.adjustProcessInstanceName ? (
						<div style={{ fontSize: '12px', color: '#666666' }}>
							({showStringByLength(record.adjustProcessInstanceName, 8)})
						</div>
					) : null}
				</div>
			)
		}
	]
	return tabColumns
}

//  操作按钮权限
const OPERATE_PERMISS: { label: string; value: string }[] = [
	{ label: '查看', value: 'view' },
	{ label: '编辑', value: 'edit' },
	{ label: '提交', value: 'submit' },
	{ label: '启用', value: 'start' },
	{ label: '调整', value: 'adjust' },
	{ label: '审批单', value: 'approve' },
	{ label: '禁用', value: 'start' },
	{ label: '作废', value: 'void' },
	{ label: '删除', value: 'del' },
]
//  价格表类型
const PRICE_TYPE_NAME: Record<number, string> = {
	1: '基准价格表',
	2: '政策价格表',
	3: '指定价格表',
	4: '返利价格表',
}

//  保留两位小数时没有小数自动补零
const returnFloat = (num: number) => {
	let numValue = num.toString()
	if (numValue.indexOf('.') !== -1) {
		let [integerPart, decimalPart] = numValue.split('.')

		if (decimalPart.length > 2) {
			decimalPart = decimalPart.substring(0, 2)
		} else if (decimalPart.length === 1) {
			decimalPart += '0'
		}

		numValue = `${integerPart}.${decimalPart}`
	} else {
		numValue += '.00'
	}
	return numValue
}

const getImportSchema: (
	priceType: number,
	produceLineOptions: any,
	productLineValueDisabled: boolean,
	importType?: number
) => Schema = (priceType, produceLineOptions, productLineValueDisabled, importType) => {
	return {
		type: 'object',
		column: 1,
		displayType: 'row',
		properties: {
			productLineValue: {
				title: '产品线',
				type: 'string',
				widget: 'select',
				placeholder: '请选择产品线',
				rules: [{ required: true, message: '请选择产品线' }],
				labelCol: 5,
				fieldCol: 12,
				disabled: productLineValueDisabled,
				props: {
					options: produceLineOptions
				}
			},
			specifyType: {
				title: '指定类型',
				type: 'string',
				widget: 'radio',
				rules: [{ required: true, message: '请选择指定类型' }],
				labelCol: 5,
				fieldCol: 12,
				hidden: priceType !== 3,
				props: {
					options: [
						{
							label: '按点位',
							value: '4'
						},
						{
							label: '按价格',
							value: '5'
						}
					]
				}
			},
			file: {
				title: '价格表',
				type: 'array',
				widget: 'UploadPrice',
				rules: [{ required: true, message: '请上传价格表' }],
				labelCol: 5,
				fieldCol: 18,
				dependencies: ['specifyType'],
				props: {
					accept: '.xlsx',
					singleMaxSize: 20,
					singleDocumentMaxSize: 20,
					importType: importType
				}
			}
		}
	}
}

const IMPORT_TEMPLATE_FILE_NAME: Record<number, string> = {
	1: '基准价格表-',
	2: '二类基准价格表-',
	3: '政策价格表-',
	4: '指定价格表-按点位-',
	5: '指定价格表-按价格-',
	6: '返利价格表-'
}

const EXPORT_TEMPLATE_FILE_NAME: Record<number, string> = {
	1: '【基准价】价格表-导出-',
	2: '【政策价】价格表-导出-',
	3: '【指定价】价格表-导出-',
	4: '【返利价】价格表-导出-'
}

export enum PRICE_TYPE_ENUM {
	/** 基准价 */
	BASIC = 1,
	/** 政策价 */
	POLICY = 2,
	/** 指定价 */
	DESIGNATED = 3,
	/** 返利价 */
	REDATE = 4
}

export const getFailData = (val: any) => {
	if (val.commodityFailList) {
		return (
			<div>
				<Table
					rowKey="id"
					columns={[
						{
							title: '序号',
							dataIndex: 'index',
							width: 80,
							render: (text: string, record: any, index: number) => <>{index + 1}</>
						},
						{
							title: '商品类目',
							dataIndex: 'categoryPathName',
							width: 180
						},
						{
							title: '型号',
							dataIndex: 'model',
							width: 180
						},
						{
							title: '商品编码',
							dataIndex: 'code',
							width: 180
						},
						{
							title: '生产用编码',
							dataIndex: 'productCode',
							render: (text: string) => (text === null ? '--' : text),
							width: 180
						},
						{
							title: '失败原因',
							dataIndex: 'failReason',
							hidden: val.failMsg !== '以下商品无法维护返利价',
							render: (text: string) => <>{showStringByLength(text, 12)}</>,
							width: 180
						}
					]}
					dataSource={val.commodityFailList}
					pagination={false}
				/>
			</div>
		)
	} else if (val.applicationScopeFailList) {
		return (
			<div>
				<Table
					rowKey="channelOutletsId"
					columns={[
						{
							title: '客户名称',
							dataIndex: 'channelOutletsName',
							render: (text: string) => <>{showStringByLength(text, 12)}</>
						}
					]}
					dataSource={val.applicationScopeFailList}
					pagination={false}
				/>
			</div>
		)
	} else {
		return <></>
	}
}

export {
	STATUS_COLOR,
	ADJUST_STATUS_COLOR,
	getSchema,
	OPERATE_PERMISS,
	PRICE_TYPE_NAME,
	returnFloat,
	getImportSchema,
	dict,
	IMPORT_TEMPLATE_FILE_NAME,
	getPriceListColumns,
	EXPORT_TEMPLATE_FILE_NAME
}

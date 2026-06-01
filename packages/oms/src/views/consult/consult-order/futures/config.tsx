import { Schema, SchemaBase } from '@/components/form-render'
import { CN_BOOLEAN } from '@/const'
import { ColumnsType } from '@shared/deps/antd'
import { ChangeEvent } from '@shared/deps/react'
import { Columns } from './interface'
import { DictHandler, getBtnJurisdiction, toPrice } from '@/utils/common'
import { Popover, Space, Typography } from '@shared/deps/antd'
import _ from '@shared/deps/lodash'
import { Link } from 'react-router-dom'
import Template from '@/components/template'
import dayjs from '@shared/deps/dayjs'
import { STRUCTURE } from '@/utils/dict.handler'
import AuthWrapper from '@/components/auth-wrapper'
import { User } from '@/store/features/counter'
import { ITempColumns } from '.'
import { getAuthOrgTree } from '@/api/auth-management'

const dict = await DictHandler(
	`consult_order_delivery_type,consult_order_erlei_status,consult_order_delivery_status,oppty_project_status,consult_product_type,
	commodity_manual_entry_category_type,channel_commercial_area_location,consult_commodity_instock_status,consult_sku_code_application_status`,
	{
		structure: STRUCTURE.OBJECT_MAP
	}
)
const { data: orgTreeData } = await getAuthOrgTree({})
export const PARTICIPATIONMODEMAP: Record<number, { label: string; value: number }> = {
	1: {
		value: 1,
		label: '总部直签'
	},
	2: {
		value: 2,
		label: '总部代签'
	},
	3: {
		value: 3,
		label: '总部直签工程商'
	},
	4: {
		value: 4,
		label: '销售公司直接操作'
	}
}
//  工程项目进展
export const processList: { label: string; value: number }[] = [
	{ label: '土建中', value: 1 },
	{ label: '土建完成', value: 2 },
	{ label: '初步沟通', value: 3 },
	{ label: '工程方案设计', value: 4 },
	{ label: '投标文件制作', value: 5 },
	{ label: '合同签订', value: 6 },
	{ label: '订单供货', value: 7 },
	{ label: '安装调试', value: 8 },
	{ label: '财务决算', value: 9 },
	{ label: '丢单', value: 10 },
	{ label: '项目完结', value: 11 },
	{ label: '投标结果跟进', value: 12 },
	{ label: '战略项目执行中', value: 13 },
	{ label: '项目质保', value: 14 },
	{ label: '项目收尾', value: 15 },
	{ label: '暂停', value: 16 },
	{ label: '关闭', value: 17 },
	{ label: '取消', value: 18 }
]
console.log(dict)
const defaultValue: string[] = [
	`${dayjs().subtract(12, 'month').format('YYYY-MM-DD')} 00:00:00`,
	`${dayjs().endOf('day').format('YYYY-MM-DD')} 23:59:59`
]
const getProperties = (treeData: any, approvalOptions: { value: number; label: string }[] = [], isErlei?: boolean) => {
	const properties: SchemaBase['properties'] = {
		codeAllLike: {
			type: 'string',
			title: '咨询单号',
			placeholder: '请输入咨询单号',
			max: 255,
			props: {
				allowClear: true
				// onInput: (e: ChangeEvent<HTMLInputElement>) => {
				// 	e.target.value = e.target.value.replace(/[^0-9]/gi, '')
				// 	return e
				// }
			}
		},
		itemCodeAllLike: {
			type: 'string',
			title: '咨询子单号',
			placeholder: '请输入咨询子单号',
			max: 255,
			props: {
				allowClear: true
				// onInput: (e: ChangeEvent<HTMLInputElement>) => {
				// 	e.target.value = e.target.value.replace(/[^0-9]/gi, '')
				// 	return e
				// }
			}
		},
		selectionNumLike: {
			type: 'string',
			title: '选型单号',
			placeholder: '请输入选型单号',
			widget: 'input',
			hidden: !isErlei,
			max: 32,
			props: {
				allowClear: true
			}
		},
		opptyProjectCodeLike: {
			type: 'string',
			title: '项目编号',
			placeholder: '请输入项目编号',
			props: {
				allowClear: true,
				maxLength: 32
			}
		},
		consultType: {
			type: 'string',
			title: '咨询类型',
			placeholder: '请选择咨询类型',
			hidden: isErlei,
			widget: 'select',
			props: {
				allowClear: true,
				options: dict?.map?.consult_order_delivery_type?.filter(v => v.value != '7')
			}
		},
		createdTime: {
			type: 'array',
			title: '创建时间',
			widget: 'dateRangePlus',
			defaultValue: defaultValue,
			props: {
				allowClear: true,
				cycle: 3,
				cycleUnit: 'year'
			}
		},
		categoryIds: {
			title: '产品系列',
			widget: 'cascader',
			type: 'array',
			placeholder: '请选择产品系列',
			props: {
				multiple: true,
				options: treeData,
				showSearch: true,
				fieldNames: {
					label: 'name',
					value: 'key',
					children: 'children'
				},
				style: { width: '100%' },
				showCheckedStrategy: 'SHOW_CHILD',
				maxTagCount: 'responsive',
				displayRender: (label: string[]) => label.join('/')
			}
		},
		model: {
			type: 'string',
			title: '产品型号',
			placeholder: '请输入产品型号',
			// rules: CN_BOOLEAN,
			props: {
				allowClear: true,
				maxLength: 32
			}
		},
		status: {
			type: 'string',
			title: '单据状态',
			placeholder: '请选择单据状态',
			widget: 'select',
			props: {
				allowClear: true,
				options: isErlei ? dict?.map?.consult_order_erlei_status : dict?.map?.consult_order_delivery_status
			}
		},
		projectNameLike: {
			type: 'string',
			title: '项目名称',
			placeholder: '请输入项目名称',
			max: 255
		},

		areaLocation: {
			type: 'array',
			title: '区域',
			widget: 'multiSelect',
			hidden: isErlei,
			placeholder: '请选择区域',
			props: {
				options: [
					{ label: '总部', value: '总部' },
					...(dict?.map?.channel_commercial_area_location?.map(v => ({ ...v, value: v.label })) ?? [])
				]
			}
		},
		applicationTime: {
			title: '申请时间',
			type: 'array',
			widget: 'dateRangePlus',
			// defaultValue: defaultValue,
			props: {
				allowClear: true,
				cycle: 3,
				cycleUnit: 'year'
			}
		},
		updatedTime: {
			title: '更新时间',
			type: 'array',
			widget: 'dateRangePlus',
			// defaultValue: defaultValue,
			props: {
				allowClear: true,
				cycle: 3,
				cycleUnit: 'year'
			}
		},
		participationModelList: {
			title: '总部参与方式',
			type: 'string',
			widget: 'select',
			placeholder: '请选择总部参与方式',
			props: {
				options: Object.values(PARTICIPATIONMODEMAP),
				mode: 'multiple'
			}
		},
		assignedDeptIdList: {
			title: '指派科室',
			hidden: isErlei,
			widget: 'treeSelect',
			type: 'array',
			placeholder: '请选择指派科室',
			props: {
				allowClear: true,
				showSearch: true,
				treeCheckable: true,
				popupMatchSelectWidth: 360,
				// maxTagCount:'responsive',
				showCheckedStrategy: 'SHOW_ALL',
				// treeCheckStrictly: true,
				treeData: orgTreeData,
				treeNodeFilterProp: 'label',
				fieldNames: {
					label: 'label',
					value: 'id',
					children: 'children'
				}
			}
		},
		receiverNameLike: {
			title: '接单人',
			type: 'string',
			hidden: !isErlei,
			placeholder: '请输入接单人',
			max: 255
		},
		approvalProgressList: {
			title: '审批进度',
			type: 'array',
			widget: 'select',
			hidden: !isErlei,
			placeholder: '请选择审批进度',
			props: {
				options: approvalOptions,
				mode: 'multiple'
			}
		},
		skuCodeApplyStatus: {
			title: '成品码申请状态',
			type: 'string',
			widget: 'select',
			hidden: !isErlei,
			placeholder: '请选择成品码申请状态',
			props: {
				options: dict?.map?.consult_sku_code_application_status ?? []
			}
		},
		commodityInstockStatus: {
			title: '商品入库状态',
			type: 'string',
			widget: 'select',
			placeholder: '请选择商品入库状态',
			props: {
				options: dict?.map?.consult_commodity_instock_status ?? []
			}
		}
	}
	return properties
}

const pagination = { page: 1, size: 10 }

const statusColor: Record<number, string> = {
	21: '#F3B617', //待提交
	31: '#F3B617', //待确认
	124: '#F3B617', //待接单
	130: '#45AF2E', //已接单
	192: '#B0AEB9', //待修改
	165: '#503FA6', //答复中
	23: '#F03C3C', //已驳回
	90: '#45AF2E', //已完结
	221: '#45AF2E', //已完结不涉及价格
	215: '#45AF2E', //已完结不可接单
	222: '#45AF2E', //已完结不涉及下单
	223: '#45AF2E' //待销售公司导入价格
}
const skuStatusColor: Record<number, string> = {
	123: '#B0AEB9', //待确认
	22: '#503FA6', //审批中
	23: '#F03C3C', //已驳回
	90: '#45AF2E' //已完结
}
const projectStatusColor: Record<number, string> = {
	4: '#503FA6', //跟进中
	22: '#503FA6', //审批中
	90: '#45AF2E', //已完结
	44: '#B0AEB9', //已暂停
	1: '#B0AEB9', //已关闭
	92: '#B0AEB9', //草稿
	93: '#45AF2E', //已中标
	23: '#F03C3C', //已驳回
	131: '#F03C3C', //已丢标
	132: '#F03C3C', //已流标
	193: '#45AF2E' //已签单
}

const getPageColumns = ({
	handleMap,
	user,
	isErlei
}: {
	handleMap: Record<
		string,
		{
			fn: (record: Columns) => void
			key: string
			permissionId: string
		}
	>
	user: User
	isErlei?: boolean
}) => {
	const columns: ColumnsType<Columns> = [
		{
			width: 70,
			title: '序号',
			dataIndex: 'index',
			fixed: 'left',
			render: (value, record, index) => {
				return index + 1
			}
		},
		{
			title: '操作',
			fixed: 'left',
			width: 210,
			render: (text: string, record) => (
				<Space size="small">
					{record.statusActionList?.map((i: string) => {
						return (
							<AuthWrapper permissionId={handleMap[i]?.permissionId}>
								<Typography.Link onClick={() => handleMap[i]?.fn(record)}>{i}</Typography.Link>
							</AuthWrapper>
						)
					})}
				</Space>
			)
		},
		...(!isErlei
			? [
					{
						title: '指派科室',
						width: 160,
						dataIndex: 'receivingOrgNameList',
						ellipsis: { showTitle: true },
						render: (text: string[]) => (text ? text?.join('，') : '-')
					},
					{
						title: '区域',
						width: 110,
						dataIndex: 'areaLocation',
						render: (v: string) => (v ? v : '--')
					}
			  ]
			: []),
		{
			title: '咨询子单号',
			width: 160,
			dataIndex: 'deliveryItemPageResultDTOS',
			ellipsis: { showTitle: true },
			render: (value, record) =>
				value?.[0]?.code ? (
					<Template
						open={
							record.statusActionList?.includes('查看') &&
							getBtnJurisdiction(handleMap['查看'].permissionId)
						}
						fillers={value?.[0]?.code ?? '-'}
					>
						<Popover content={value?.[0]?.code ?? '-'} placement="topLeft">
							<span
								style={{ color: '#503FA6', cursor: 'pointer' }}
								onClick={e => handleMap['查看'].fn(record)}
							>
								{value?.[0]?.code ?? '-'}
							</span>
						</Popover>
					</Template>
				) : (
					'-'
				)
		},
		{
			title: '咨询单号',
			width: 160,
			dataIndex: 'code',
			ellipsis: { showTitle: true },
			render: value => {
				return (
					<Popover content={value} placement="topLeft">
						{value}
					</Popover>
				)
			}
		},
		...(isErlei
			? [
					{
						title: '审批进度',
						width: 160,
						dataIndex: 'approvalProgress',
						ellipsis: { showTitle: true },
						render: (text: string[]) => (text ? text : '-')
					},
					{
						title: '接单人',
						width: 160,
						dataIndex: 'receiverName',
						ellipsis: { showTitle: true },
						render: (val: string) => val ?? '-'
					},
					{
						title: '选型单号',
						width: 150,
						dataIndex: 'selectionNum',
						render: (v: any) => {
							const text = v ?? '--'
							return <Typography.Text ellipsis={{ tooltip: text }}>{text}</Typography.Text>
						}
					},
					{
						title: '成品码申请状态',
						width: 160,
						dataIndex: 'deliveryItemPageResultDTOS',
						ellipsis: { showTitle: true },
						render: (record: any) =>
							record?.[0]?.skuCodeApplyStatus ? (
								<span
									style={{
										color: skuStatusColor[record?.[0]?.skuCodeApplyStatus],
										fontWeight: 'bold'
									}}
								>
									{dict?.consult_sku_code_application_status?.[record?.[0]?.skuCodeApplyStatus]}
								</span>
							) : (
								'--'
							)
					}
			  ]
			: []),
		{
			title: '商品入库状态',
			width: 160,
			dataIndex: 'deliveryItemPageResultDTOS',
			ellipsis: { showTitle: true },
			render: (record: any) =>
				[0, 1].includes(record?.[0]?.commodityInstockStatus) ? (
					<span
						style={{
							color: record?.[0]?.commodityInstockStatus == 1 ? '#45AF2E' : '#B0AEB9',
							fontWeight: 'bold'
						}}
					>
						{dict?.consult_commodity_instock_status?.[record?.[0]?.commodityInstockStatus]}
					</span>
				) : (
					'--'
				)
		},
		{
			title: '状态',
			width: 130,
			dataIndex: 'status',
			ellipsis: { showTitle: true },
			render: (value, record) => {
				return (
					<div
						style={{
							display: 'flex',
							flexDirection: 'column',
							alignItems: 'baseline',
							justifyContent: 'center'
						}}
					>
						<div style={{ color: statusColor[value], fontWeight: 600 }}>
							{value
								? isErlei
									? dict?.consult_order_erlei_status?.[value]
									: dict?.consult_order_delivery_status?.[value]
								: ''}
						</div>
						{/* 答复中 */}
						{record?.todoTasks?.[0]?.assigneeName ? (
							<Popover
								content={
									<div>
										<div style={{ borderBottom: '1px solid #ecebf0' }}>审批处理人</div>
										<span>{record?.todoTasks?.map(v => v.assigneeName).join('，')}</span>
									</div>
								}
								placement="topLeft"
							>
								<div style={{ fontSize: '12px', color: '#666666' }}>
									({record?.todoTasks?.map(v => v.assigneeName).join('，')})
								</div>
							</Popover>
						) : null}
					</div>
				)
			}
		},
		{
			title: '项目编号',
			width: 160,
			dataIndex: 'projectCode',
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
			title: '项目名称',
			width: 130,
			dataIndex: 'projectName',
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
			title: '咨询类型',
			width: 150,
			dataIndex: 'consultType',
			render: text => (text ? dict?.consult_order_delivery_type?.[text] : '/')
		},
		...(!isErlei
			? [
					{
						title: '申请型号',
						width: 150,
						dataIndex: 'replyPageListVO',
						render: (val: { applicationModel: any }) =>
							val?.applicationModel ? val?.applicationModel : '--'
					},
					{
						title: '交货周期',
						width: 150,
						dataIndex: 'replyPageListVO',
						render: (val: { deliveryCycle: any }) => (val?.deliveryCycle ? val?.deliveryCycle : '--')
					},
					{
						title: '长线物料开发周期',
						width: 150,
						dataIndex: 'replyTechnicalVO',
						render: (val: { longTermDevCycle: any }) =>
							val?.longTermDevCycle ? val?.longTermDevCycle : '--'
					}
			  ]
			: []),
		{
			title: '产品系列',
			width: 150,
			dataIndex: 'deliveryItemPageResultDTOS',
			render: deliveryItemPageResultDTOS =>
				deliveryItemPageResultDTOS?.[0]?.categoryName ? deliveryItemPageResultDTOS?.[0]?.categoryName : '/'
		},
		{
			title: '产品型号',
			width: 150,
			ellipsis: { showTitle: true },
			dataIndex: 'deliveryItemPageResultDTOS',
			render: deliveryItemPageResultDTOS =>
				deliveryItemPageResultDTOS?.map((v: { model: any }) => v.model).join('；') ? (
					<Popover
						content={deliveryItemPageResultDTOS?.map((v: { model: any }) => v.model).join('；')}
						placement="topLeft"
					>
						{deliveryItemPageResultDTOS?.map((v: { model: any }) => v.model).join('；')}
					</Popover>
				) : (
					'/'
				)
		},
		{
			title: '产品类型',
			width: 130,
			dataIndex: 'replyPageListVO',
			render: replyPageListVO =>
				replyPageListVO?.productType ? dict.consult_product_type?.[replyPageListVO?.productType] : '/'
		},

		{
			title: '项目状态',
			width: 130,
			dataIndex: 'projectStatus',
			render: text => (
				<span style={{ color: text ? projectStatusColor[text] : '#666', fontWeight: 600 }}>
					{text ? dict?.oppty_project_status?.[text] : ''}
				</span>
			)
		},
		{
			title: '预计金额(万元)',
			width: 130,
			dataIndex: 'estimatedAmount',
			render: (value: number) => {
				return <div style={{ textAlign: 'right' }}>{value ? toPrice(value / 10000) : undefined}</div>
			}
		},
		{
			title: '工程项目进展',
			width: 150,
			dataIndex: 'projectProgress',
			render: val => (val ? processList.find(i => i.value == val)?.label : '/')
		},
		{
			title: '总部参与方式',
			width: 150,
			dataIndex: 'participationMode',
			render: text => (text ? PARTICIPATIONMODEMAP[text].label : '/')
		},
		{
			title: '创建人',
			width: 150,
			dataIndex: 'createdByName'
		},
		{
			title: '所属公司',
			width: 150,
			dataIndex: 'rootOrgName',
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
			title: '创建时间',
			dataIndex: 'createdTime',
			width: 180,
			sorter: (a, b) => a.createdTime! - b.createdTime!,
			render: text => {
				return text ? dayjs(text).format('YYYY-MM-DD HH:mm:ss') : '--'
			}
		},
		{
			title: '申请时间',
			dataIndex: 'applicationTime',
			width: 180,
			sorter: (a, b) => a.applicationTime! - b.applicationTime!,
			render: text => {
				return text ? dayjs(text).format('YYYY-MM-DD HH:mm:ss') : '--'
			}
		},
		{
			title: '更新时间',
			dataIndex: 'updatedTime',
			width: 180,
			sorter: (a, b) => a.updatedTime! - b.updatedTime!,
			render: text => {
				return text ? dayjs(text).format('YYYY-MM-DD HH:mm:ss') : '--'
			}
		}
		// ...(isErlei
		// 	? [
		// 		{
		// 			title: '厂家技术工程师审核审批人',
		// 			width: 150,
		// 			dataIndex: 'technologyAssignee'
		// 		},
		// 		{
		// 			title: '末端暖通工程师确认审批人',
		// 			width: 150,
		// 			dataIndex: 'endAssignee'
		// 		},
		// 	]
		// 	: []),
	]
	return columns
}
const getApprovalColumns = () => {
	const properties: Schema = {
		type: 'object',
		column: 3,
		labelWidth: 80,
		displayType: 'row',
		properties: {
			codeAllLike: {
				type: 'string',
				title: '咨询单号',
				placeholder: '请输入单号',
				props: {
					allowClear: true,
					maxLength: 15
					// onInput: (e: ChangeEvent<HTMLInputElement>) => {
					// 	e.target.value = e.target.value.replace(/[^0-9]/gi, '')
					// 	return e
					// }
				}
			},
			opptyProjectCodeLike: {
				type: 'string',
				title: '项目编号',
				placeholder: '请输入项目编号',
				props: {
					allowClear: true,
					maxLength: 12
				}
			},
			search: {
				type: 'html',
				widget: 'searchBtnPage'
			}
		}
	}
	return properties
}
const rejectSchema = (rejectOptions: ITempColumns[]) => {
	const properties: Schema = {
		type: 'object',
		column: 3,
		labelWidth: 80,
		displayType: 'row',
		properties: {
			reject: {
				type: 'string',
				title: '驳回选项',
				placeholder: '请选择',
				widget: 'select',
				rules: [{ required: true, message: '请选择驳回选项' }],
				props: {
					allowClear: true,
					options: rejectOptions ? rejectOptions?.filter(val => val.type === 2) : []
				}
			},
			content: {
				type: 'string',
				title: '驳回原因',
				placeholder: '请输入驳回原因',
				widget: 'textArea',
				span: 24,
				rules: [{ required: true, message: '请输入驳回原因' }],
				props: {
					allowClear: true,
					showCount: true,
					maxLength: 500
				}
			}
		}
	}
	return properties
}
const batchColumns: ColumnsType<Columns> = [
	{
		title: '咨询单号',
		width: 160,
		dataIndex: 'code',
		ellipsis: { showTitle: true },
		render: value => {
			return (
				<Popover content={value} placement="topLeft">
					{value}
				</Popover>
			)
		}
	},
	{
		title: '区域',
		width: 110,
		dataIndex: 'areaLocation',
		render: (v: string) => (v ? v : '--')
	},
	{
		title: '申请型号',
		width: 150,
		dataIndex: 'replyPageListVO',
		render: val => (val?.applicationModel ? val?.applicationModel : '--')
	},
	{
		title: '交货周期',
		width: 150,
		dataIndex: 'replyPageListVO',
		render: val => (val?.deliveryCycle ? val?.deliveryCycle : '--')
	},
	{
		title: '长线物料开发周期',
		width: 150,
		dataIndex: 'replyTechnicalVO',
		render: val => (val?.longTermDevCycle ? val?.longTermDevCycle : '--')
	},
	{
		title: '项目编号',
		width: 160,
		dataIndex: 'projectCode',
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
		title: '项目名称',
		width: 130,
		dataIndex: 'projectName',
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
		title: '项目状态',
		width: 130,
		dataIndex: 'projectStatus',
		render: text => (
			<span style={{ color: text ? projectStatusColor[text] : '#666', fontWeight: 600 }}>
				{text ? dict?.oppty_project_status?.[text] : ''}
			</span>
		)
	}
]
export { pagination, getPageColumns, getProperties, getApprovalColumns, batchColumns, rejectSchema, statusColor }

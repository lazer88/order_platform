import { SchemaBase } from '@/components/form-render'
import { ColumnsType, Popover, Space, Typography } from '@shared/deps/antd'
import dayjs from '@shared/deps/dayjs'
import { Columns } from './interface'
import AuthWrapper from '@/components/auth-wrapper'
import { DictHandler } from '@/utils/common'
import { STRUCTURE } from '@/utils/dict.handler'
const dict = await DictHandler(
	`oppty_project_status,consult_sku_code_application_type,consult_sku_code_application_status`,
	{
		structure: STRUCTURE.OBJECT_MAP
	}
)
const defaultValue: string[] = [
	`${dayjs().subtract(12, 'month').format('YYYY-MM-DD')} 00:00:00`,
	`${dayjs().endOf('day').format('YYYY-MM-DD')} 23:59:59`
]
const CONSULT_SKU_OMS = '/consult/consult-sku-apply'
const CONSULT_SKU_ORDERING = '/consult/consult-sku-apply'
const getConsultPermission = (system: string) => {
	let prefix_path = ''
	if (system === 'oms') {
		prefix_path = CONSULT_SKU_OMS
	} else if (system === 'ordering') {
		prefix_path = CONSULT_SKU_ORDERING
	}
	const CONSULT_ORDER_PERMISSION = {
		// 查看
		CHECK: `${prefix_path}/view`,
		// 审批
		APPROVAL: `${prefix_path}/approval`,
		// 审批进度
		PROGRESS: `${prefix_path}/progress`,
		//导出商品列表
		EXPORT_GOODS: `${prefix_path}/export-goods`
	}
	return CONSULT_ORDER_PERMISSION
}
const getProperties = () => {
	const properties: SchemaBase['properties'] = {
		consultCodeAllLike: {
			type: 'string',
			title: '咨询单号',
			placeholder: '请输入单号',
			max: 20,
			props: {
				allowClear: true
				// onInput: (e: ChangeEvent<HTMLInputElement>) => {
				// 	e.target.value = e.target.value.replace(/[^0-9]/gi, '')
				// 	return e
				// }
			}
		},
		consultTypeList: {
			type: 'string',
			title: '咨询类型',
			placeholder: '请选择',
			widget: 'select',
			props: {
				allowClear: true,
				mode: 'multiple',
				options: dict?.map.consult_sku_code_application_type ?? []
			}
		},
		statusList: {
			type: 'string',
			title: '单据状态',
			placeholder: '请选择',
			widget: 'select',
			props: {
				allowClear: true,
				mode: 'multiple',
				options: dict?.map.consult_sku_code_application_status ?? []
			}
		},
		projectCodeAllLike: {
			type: 'string',
			title: '项目编号',
			placeholder: '请输入项目编号',
			props: {
				allowClear: true,
				maxLength: 32
			}
		},
		projectNameAllLike: {
			type: 'string',
			title: '项目名称',
			placeholder: '请输入项目名称',
			max: 255
		},
		createdTime: {
			type: 'array',
			title: '创建时间',
			widget: 'dateRangePlus',
			defaultValue: defaultValue,
			props: {
				allowClear: true,
				cycle: 1,
				cycleUnit: 'year'
			}
		}
	}
	return properties
}
const statusColor: Record<number, string> = {
	123: '#f3b617', //待审批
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
const processList: { label: string; value: number }[] = [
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
export const projectProgessDict: Record<number | string, string> = {
	1: '土建中',
	2: '土建完成',
	3: '初步沟通',
	4: '工程方案设计',
	5: '投标文件制作',
	6: '合同签订',
	7: '订单供货',
	8: '安装调试',
	9: '财务决算',
	10: '丢单',
	11: '项目完结',
	12: '投标结果跟进',
	13: '战略项目执行中',
	14: '项目质保',
	15: '项目收尾',
	16: '暂停',
	17: '关闭',
	18: '取消'
}
const PARTICIPATIONMODEMAP: Record<number, { label: string; value: number }> = {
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
const getPageColumns = ({
	handleMap,
	openConsult
}: {
	handleMap: Record<
		string,
		{
			fn: (record: Columns) => void
			key: string
			permissionId: string
		}
	>
	openConsult: (e: Columns) => void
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
			width: 230,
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

		{
			title: '咨询单号',
			width: 160,
			dataIndex: 'consultCode',
			ellipsis: { showTitle: true },
			render: (value, record) => {
				return (
					<Popover content={value} placement="topLeft">
						<Typography.Link onClick={e => openConsult(record)}>{value}</Typography.Link>
					</Popover>
				)
			}
		},
		{
			title: '咨询类型',
			width: 150,
			dataIndex: 'consultType',
			render: value => (value ? dict?.consult_sku_code_application_type?.[value] : '--')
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
							{dict?.consult_sku_code_application_status?.[value]}
						</div>
						{/* 答复中 */}
						{record?.todoTasks?.[0]?.assigneeName ? (
							<Popover
								content={
									<div>
										<div
											style={{
												borderBottom: '1px solid #ecebf0',
												lineHeight: '14px',
												paddingBottom: '10px'
											}}
										>
											审批处理人
										</div>
										<div style={{ lineHeight: '14px', paddingTop: '12px' }}>
											{record?.todoTasks?.map(v => v.assigneeName).join('，')}
										</div>
									</div>
								}
								placement="topLeft"
							>
								<div
									style={{
										fontSize: '12px',
										color: '#666',
										width: '100%',
										whiteSpace: 'nowrap',
										overflow: 'hidden',
										textOverflow: 'ellipsis'
									}}
								>
									({record?.todoTasks?.map(v => v.assigneeName).join('，')})
								</div>
							</Popover>
						) : null}
					</div>
				)
			}
		},
		{
			title: '成品码申请耗时(天)',
			width: 160,
			dataIndex: 'skuStageSumTimeConsumed',
			render: value => (value ? (value / 86400).toFixed(1) : '--')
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
		}
	]
	return columns
}
export { getConsultPermission, getProperties, getPageColumns, PARTICIPATIONMODEMAP }

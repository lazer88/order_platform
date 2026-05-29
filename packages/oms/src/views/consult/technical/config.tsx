import { getCompanyOrgTreeList } from '@/api/consult/technical'
import { ADMIN_BASE_PATH, toAdminPath, stripAdminPath } from '@/const'
import AuthWrapper from '@/components/auth-wrapper'
import { Schema, SchemaBase } from '@/components/form-render'
import OverLine from '@/components/overLine'
import { TableRefProps } from '@/components/table-render'
import { toPrice } from '@/utils/common'
// import { DictHandler } from "@/utils";
import DictHandler, { STRUCTURE } from '@/utils/dict.handler'
import { Button, Checkbox, Popover, Space, Typography } from '@shared/deps/antd'
import { ColumnsType } from '@shared/deps/antd'
import dayjs from '@shared/deps/dayjs'
import { showEvaluationDom } from '@shared/src/views/consult-technology/config'
import { Link } from 'react-router-dom'

const rootOrgTreeHandler = () => {
	return new Promise<ITreeItem[]>(resolve => {
		getCompanyOrgTreeList()
			.then(({ data }) => {
				resolve(data)
			})
			.catch(() => {
				resolve([])
			})
	})
}

const rootOrgTree: ITreeItem[] | null = await rootOrgTreeHandler()

type LocationState = {
	search: object
	pagination: object
}

type Columns = {
	processInstanceId: string
	todoTasks?: {
		id: number
		taskId: string
		taskKey: string
		taskName: string
		processInstanceId: string
		assignee: number
		assigneeName: string
		formKey: string
	}[]
	consultType: number
	id: number
	statusActionList?: string[]
	status?: number
}

interface State {
	loading: boolean
	total: number
	download: Partial<{
		id: number
		open: boolean
	}>
	selectedRowKeys: React.Key[]
	selectedRows: Columns[]
	progress: Partial<{
		open: boolean
		id: string
	}>
}

enum EXPORT_TYPE {
	PART = 1,
	ALL = 2,
	APPROVAL_PART = 3,
	APPROVAL_ALL = 4
}

const EXPORT_TYPE_MAP = {
	[EXPORT_TYPE.PART]: '已选择',
	[EXPORT_TYPE.ALL]: '全部',
	[EXPORT_TYPE.APPROVAL_PART]: '已选择',
	[EXPORT_TYPE.APPROVAL_ALL]: '全部',
}

const keys = `consult_technology_type,consult_technology_status,oppty_project_status,oppty_participation_mode,consult_technology_evaluation_status`
const dict = await DictHandler(keys, {
	structure: STRUCTURE.OBJECT_MAP
})

const changeSendTime = (time?: string) => {
	return time ? new Date(time)?.getTime() : null
}


const statusColor: Record<number, string> = {
	21: '#F3B617', //待提交
	124: '#F3B617', //待接单
	130: '#45AF2E', //已接单
	165: '#503FA6', //答复中
	23: '#F03C3C', //已驳回
	90: '#B0AEB9' //已完结
}
const projectStatusColor: Record<number, string> = {
	4: '#503FA6', //跟进中
	22: '#503FA6', //审批中
	90: '#B0AEB9', //已完结
	44: '#B0AEB9', //已暂停
	1: '#B0AEB9', //已关闭
	92: '#B0AEB9', //草稿
	93: '##45AF2E', //已中标
	23: '#F03C3C', //已驳回
	131: '#F03C3C', //已丢标
	132: '#F03C3C' //已流标
}

// 工程项目进展
const projectProgessDict: Record<number | string, string> = {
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

// 总部参与方式
const participationModeOption = [
	{ value: '1', label: '总部直签' },
	{ value: '2', label: '总部代签' },
	{ value: '3', label: '总部直签工程商' },
	{ value: '4', label: '销售公司直接操作' }
]

export const CONSULT_PERMISSION_PREFIX = '/consult/technical'

export const CONSULT_TECHNICAL_PERMISSION = {
	// 查看
	CHECK: `${CONSULT_PERMISSION_PREFIX}/see`,
	// 审批
	APPROVAL: `${CONSULT_PERMISSION_PREFIX}/approval`,
	// 接单
	RECEIVE: `${CONSULT_PERMISSION_PREFIX}/receive`,
	// 指派他人接单
	RECIVEOTHER: `${CONSULT_PERMISSION_PREFIX}/reciveother`,
	// 驳回
	REJECT: `${CONSULT_PERMISSION_PREFIX}/reject`
}

export const defaultTime = [
	// new Date(dayjs().subtract(30, 'days').format('YYYY-MM-DD') + ' 00:00:00').getTime(),
	// new Date(dayjs().endOf('day').format('YYYY-MM-DD') + ' 23:59:59').getTime()
	`${dayjs().subtract(1, 'year').format('YYYY-MM-DD')} 00:00:00`,
	`${dayjs().endOf('day').format('YYYY-MM-DD')} 23:59:59`
]

interface ITreeItem {
	id: number;
	label: string;
	value: number;
	children?: ITreeItem[];
}

const getAllId = (items: ITreeItem | ITreeItem[]): Array<{ value: number, label: string }> => {
	if (Array.isArray(items)) {
		return items.flatMap(item => processItem(item));
	}
	return processItem(items);
};

const processItem = (item: ITreeItem): Array<{ value: number, label: string }> => {
	const result = [{ value: item.id, label: item.label }];

	if (item.children?.length) {
		const childrenIds = item.children.flatMap(child => getAllId(child));
		result.push(...childrenIds);
	}

	return result;
};

const allIdList = getAllId(rootOrgTree)

export const properties = (ref: React.RefObject<TableRefProps>): SchemaBase['properties'] => ({
	codeAllLike: {
		title: '咨询单号',
		placeholder: '请输入单号',
		type: 'string',
		max: 255
	},
	itemCodeAllLike: {
		title: '咨询子单号',
		placeholder: '请输入单号',
		type: 'string',
		max: 255
	},
	projectCodeLike: {
		title: '项目编号',
		placeholder: '请输入项目编号',
		type: 'string',
		max: 32
	},
	consultType: {
		title: '咨询类型',
		type: 'number',
		placeholder: '请选择咨询类型',
		widget: 'select',
		props: {
			allowClear: true,
			options: dict?.map?.consult_technology_type ?? []
			// options: []
		}
	},
	createTime: {
		type: 'array',
		title: '创建时间',
		widget: 'dateRangePlus',
		defaultValue: defaultTime,
		props: {
			cycle: 3,
			cycleUnit: 'year'
		}
	},
	categoryIdList: {
		title: '产品系列',
		type: 'array',
		placeholder: '请选择产品系列',
		widget: 'productRange',
		props: {
			allowClear: true

			// options: []
		}
	},
	modelAllLike: {
		title: '产品型号',
		placeholder: '请输入产品型号',
		type: 'string',
		max: 32
	},
	status: {
		type: 'number',
		title: '单据状态',
		placeholder: '请选择单据状态',
		widget: 'select',
		props: {
			allowClear: true,
			options: dict?.map?.consult_technology_status ?? []
		}
	},
	projectNameLike: {
		title: '项目名称',
		placeholder: '请输入项目名称',
		type: 'string',
		max: 255
	},
	applyTime: {
		type: 'array',
		title: '申请时间',
		widget: 'dateRangePlus',
		props: {
			cycle: 3,
			cycleUnit: 'year'
		}
	},
	updateTime: {
		type: 'array',
		title: '更新时间',
		widget: 'dateRangePlus',
		props: {
			cycle: 3,
			cycleUnit: 'year'
		}
	},
	participationModelList: {
		type: 'array',
		title: '总部参与方式',
		widget: 'select',
		placeholder: '请选择总部参与方式',
		props: {
			allowClear: true,
			mode: 'multiple',
			options: dict?.map?.oppty_participation_mode
		}
	},
	evaluationStatus: {
		type: 'number',
		title: '评价状态',
		placeholder: '请选择评价状态',
		hidden: !showEvaluationDom,
		widget: 'select',
		props: {
			allowClear: true,
			options: dict?.map?.consult_technology_evaluation_status ?? []
		}
	},
	ownerCompanyIdList: {
		type: 'string',
		title: '所属公司',
		placeholder: '请选择所属公司',
		widget: 'treeSelect',
		props: {
			allowClear: true,
			showSearch: true,
			fieldNames: {
				value: 'id',
				label: 'name',
				children: 'children'
			},
			treeCheckable: true,
			treeNodeFilterProp: 'name',
			popupMatchSelectWidth: false,
			treeData: rootOrgTree ?? [],
			treeCheckStrictly: true,
			maxTagCount: 'responsive',
			popupRender: (triggerNode: any) => {
				const { ownerCompanyIdList, ownerDepartmentIdList } = ref.current?.getValues && ref.current?.getValues()
				return <div >
					<div style={{ minHeight: '24px', marginLeft: '4px' }}>
						<Checkbox
							indeterminate={ownerCompanyIdList?.length > 0 && ownerCompanyIdList?.length < allIdList?.length}
							checked={ownerCompanyIdList?.length > 0 && ownerCompanyIdList?.length === allIdList?.length}
							onChange={(val) => {
								ref.current?.setValueByPath && ref.current?.setValueByPath('ownerCompanyIdList', val.target.checked ? allIdList : [])
								if (allIdList?.length > 1) {
									ref.current?.setValueByPath && ref.current?.setValueByPath('currentOrgIdList', undefined)
								}
								const formData = ref?.current?.getValues && ref?.current?.getValues()
								// 配置化表格要设置formData缓存
								if (ref?.current?.setHistory) {
									ref?.current?.setHistory?.({ formData })
								}
							}}
						>全选</Checkbox>
					</div>
					{triggerNode}
				</div>
			}
		}
	}
}
)


// 搜索表单
const searchSchema: Schema = {
	type: 'object',
	column: 4,
	labelWidth: 100,
	displayType: 'row',
	properties: {
		code: {
			title: '咨询单号',
			placeholder: '请输入单号',
			type: 'string',
			max: 15
		},
		projectCode: {
			title: '项目编号',
			placeholder: '请输入项目编号',
			type: 'string',
			max: 32
		},
		consultType: {
			title: '咨询类型',
			type: 'number',
			placeholder: '请选择咨询类型',
			widget: 'select',
			props: {
				allowClear: true,
				options: dict?.map?.consult_technology_type ?? []
				// options: []
			}
		},
		creeateTime: {
			type: 'array',
			title: '创建时间',
			widget: 'dateRangePlus',
			props: {
				cycle: 6,
				cycleUnit: 'month'
			}
		},
		categoryIdList: {
			title: '产品系列',
			type: 'array',
			placeholder: '请选择产品系列',
			widget: 'productRange',
			props: {
				allowClear: true

				// options: []
			}
		},
		modelAllLike: {
			title: '产品型号',
			placeholder: '请输入产品型号',
			type: 'string',
			max: 32
		},
		status: {
			type: 'number',
			title: '单据状态',
			placeholder: '请选择单据状态',
			widget: 'select',
			props: {
				allowClear: true,
				options: dict?.map?.consult_technology_status ?? []
			}
		},
		searchBtn: {
			cellSpan: '1',
			// width: '80%',
			// width: user.customerType !== 1 ? undefined : '100%',
			type: 'html',
			widget: 'searchBtnPage'
		}
	}
}

const tabColumns = ({
	handleMap,
	itemKey
}: // 产品选型用setProjectOpen, 其他技术做区分
	any) => {
	const tabColumnss: ColumnsType<Columns> = [
		{
			title: '序号',
			dataIndex: 'id',
			align: 'center',
			// width: 60,
			render: (_: any, record: Columns, index: number) => <>{index + 1}</>
		},
		{
			title: '操作',
			dataIndex: 'oper',
			width: 150,
			render: (_, record, i) => {
				// let statusActionList = ['查看', '审批', '接单']
				return (
					<>
						<Space size="small">
							{record.statusActionList?.map((i: string, index: number) => {
								// {statusActionList?.map((i: string, index: number) => {
								return (
									<AuthWrapper permissionId={handleMap[i]?.permissionId} key={index}>
										<Typography.Link
											onClick={e => {
												e.stopPropagation()
												handleMap[i]?.fn(record)
											}}
										>
											{i}
										</Typography.Link>
									</AuthWrapper>
								)
							})}
						</Space>
						{/* <Link to={toAdminPath('/consult/technical')} 
                        state={{ id: 532, processInstanceId: '4b8df710-1d57-11ef-a628-2ac5eb975d0b', type: 'productSelection'}} 
                        style={{ marginRight: '8px'}}
                        onClick={() => {
                            // TODO 产品选型用setProjectOpen, 其他技术做区分
                            setProjectOpen({ open: true, type: 'approve'})
                        }}>审批</Link> */}
					</>
				)
			}
		},
		{
			title: '状态',
			dataIndex: 'status',
			width: 120,
			render: (value, record) => {
				// 答复中 状态后面要加todoTasks里面的assigneeName，做逗号拼接
				return (
					<div
						style={{
							display: 'flex',
							flexDirection: 'column',
							alignItems: 'flex-start',
							justifyContent: 'center'
						}}
					>
						<div style={{ color: statusColor[value], fontWeight: 600 }}>
							{value ? dict?.consult_technology_status?.[value] : ''}
						</div>
						{/* 答复中 已接单*/}
						{
							// (value === 165 || value === 130) && record?.todoTasks?.[0].assigneeName ? (
							record?.todoTasks?.[0]?.assigneeName ? (
								// <OverLine autoWidth overLine={1}>
								<Popover
									content={
										<div>
											<div style={{ borderBottom: '1px solid #ecebf0' }}>审批处理人</div>
											<span>
												{record?.todoTasks
													?.map((item: { assigneeName: string }) => item.assigneeName)
													.join('，')}
											</span>
										</div>
									}
									placement="topLeft"
								>
									<span
										style={{
											fontSize: '12px',
											color: '#666666',
											overflow: 'hidden',
											whiteSpace: 'nowrap',
											width: '100%',
											textOverflow: 'ellipsis'
										}}
									>
										{`(${record?.todoTasks
											?.map((item: { assigneeName: string }, index: number) => {
												return item?.assigneeName
											})
											.join('，')})`}
									</span>
								</Popover>
							) : // </OverLine>
								null
						}
					</div>
				)
			}
		},
		{
			title: '项目编号',
			dataIndex: 'projectCode',
			width: 200,
			ellipsis: true,
			render: value => {
				return (
					<Popover content={value} placement="topLeft">
						{value ? value : '/'}
					</Popover>
				)
			}
		},
		{
			title: '项目名称',
			dataIndex: 'projectName',
			width: 200,
			ellipsis: true,
			render: value => {
				return (
					<Popover content={value} placement="topLeft">
						{value ? value : '/'}
					</Popover>
				)
			}
		},
		{
			title: '咨询子单号',
			dataIndex: 'itemCode',
			width: 200,
			render: (text, record, index) => {
				return <AuthWrapper permissionId={handleMap['查看']?.permissionId} key={index} fillers={<>{text ? text : '/'}</>}>
					<Typography.Link
						onClick={e => {
							e.stopPropagation()
							handleMap['查看']?.fn(record)
						}}
					>
						{text ? text : '/'}
					</Typography.Link>
				</AuthWrapper>
			}

		},
		{
			title: '咨询单号',
			dataIndex: 'code',
			width: 160,
			render: text => {
				return text ? text : '/'
			}
		},
		{
			title: '所属科室',
			dataIndex: 'orgName',
			width: 160,
			hidden: itemKey !== '2',
			render: text => {
				return text ? text : '/'
			}
		},
		{
			title: '咨询类型',
			dataIndex: 'consultType',
			width: 120,
			render: text => {
				return dict?.consult_technology_type?.[text]
			}
		},
		{
			title: '评价状态',
			dataIndex: 'evaluationStatus',
			hidden: !showEvaluationDom,
			width: 120,
			render: (text) => {
				return dict?.consult_technology_evaluation_status?.[text]
			}
		},
		{
			title: '产品系列',
			dataIndex: 'categoryName',
			width: 200,
			// render: (text) => {
			//     return text ?
			//     <>
			//         <OverLine autoWidth>{text}</OverLine>
			//     </>
			//     : '/'
			// }
			ellipsis: true,
			render: value => {
				return (
					<Popover content={value} placement="topLeft">
						{value ? value : '/'}
					</Popover>
				)
			}
		},
		{
			title: '产品型号',
			dataIndex: 'model',
			width: 200,
			ellipsis: true,
			render: value => {
				return (
					<Popover content={value} placement="topLeft">
						{value ? value : '/'}
					</Popover>
				)
			}
		},

		{
			title: '商机编号',
			dataIndex: 'opptyCode',
			width: 200,
			ellipsis: true,
			render: value => {
				return (
					<Popover content={value} placement="topLeft">
						{value ? value : '/'}
					</Popover>
				)
			}
		},
		{
			title: '商机名称',
			dataIndex: 'opptyName',
			width: 200,
			ellipsis: true,
			render: value => {
				return (
					<Popover content={value} placement="topLeft">
						{value ? value : '/'}
					</Popover>
				)
			}
		},
		{
			title: '项目状态',
			dataIndex: 'projectStatus',
			width: 120,
			render: text => (
				<span style={{ color: text ? projectStatusColor[text] : '#666', fontWeight: 600 }}>
					{text ? dict?.oppty_project_status?.[text] : ''}
				</span>
			)
		},
		{
			title: '预计金额（万）',
			width: 140,
			dataIndex: 'estimatedAmount',
			align: 'right',
			ellipsis: {
				showTitle: false
			},
			render: (val: number) => {
				return (
					<Popover content={toPrice(val / 10000, 2)} placement="topLeft">
						{toPrice(val / 10000, 2)}
					</Popover>
				)
			}
		},
		{
			title: '工程项目进展',
			dataIndex: 'projectProgress',
			width: 200,
			render: text => {
				return text ? projectProgessDict?.[text] : '/'
			}
		},
		{
			title: '总部参与方式',
			dataIndex: 'participationMode',
			width: 200,
			render: text => {
				return text ? <span>{participationModeOption?.find(i => i.value == text)?.label}</span> : '/'
			}
		},
		{
			title: '创建人',
			dataIndex: 'createdByName',
			width: 120,
			render: text => {
				return text
			}
		},
		{
			title: '所属公司',
			dataIndex: 'ownerCompanyName',
			width: 200,
			render: text => {
				return text
			}
		},
		{
			title: '创建时间',
			dataIndex: 'createdTime',
			width: 180,
			render: text => {
				return text ? dayjs(text).format('YYYY-MM-DD HH:mm:ss') : '/'
			}
		},
		{
			title: '申请时间',
			dataIndex: 'applicationTime',
			width: 180,
			render: text => {
				return text ? dayjs(text).format('YYYY-MM-DD HH:mm:ss') : '/'
			}
		},
		{
			title: '更新时间',
			dataIndex: 'updatedTime',
			width: 180,
			render: text => {
				return text ? dayjs(text).format('YYYY-MM-DD HH:mm:ss') : '/'
			}
		},
	]
	return tabColumnss
}

export type { LocationState, Columns, State }
export { searchSchema, tabColumns, projectProgessDict, EXPORT_TYPE, EXPORT_TYPE_MAP, changeSendTime }

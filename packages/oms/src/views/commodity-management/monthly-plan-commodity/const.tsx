import { Space, Typography } from '@shared/deps/antd'
import { Schema } from '@shared/deps/form-render'
import { showStringByLength } from '@/utils/common'
import AuthWrapper from '@/components/auth-wrapper'
import dayjs from '@shared/deps/dayjs'
import { ColumnsType } from '@shared/deps/antd'
import { getAuthorizationCategoryTree } from '@/api/commodity-management'

export interface DataType {
	id: number
	categoryNamePath?: string
	model?: string
	code?: string
	unit?: string
	monthPlan?: string
	createdByName?: string
	updatedByName?: string
	updatedTime?: string
	statusActionList?: string[]
}
export const getStatusColor = (status: number) => {
	const obj: { [key: number]: string } = {
		96: '#F1761C', // 未添加
		97: '#45AF2E', // 已添加
		98: '#B0AEB9' //已移出
	}
	return obj[status]
}
export const getMonthlyTabs = (list: { value: string; label: string }[]) => {
	const valueKeyMap: Record<string, string> = {
		'1': 'channel', //1 渠道
		'2': 'production' //2 生产
	}
	return list?.map(item => ({
		label: item?.label,
		activePane: item?.value,
		key: valueKeyMap[item?.value]
	}))
}
export const getExportName = (monthlyTabs: { activePane: string; label: string }[], activePane: string) => {
	const tab = monthlyTabs?.find(tab => tab.activePane === activePane)
	return tab ? tab.label : ''
}

const getCategoryTreeHandler = async () => {
	try {
		const res = await getAuthorizationCategoryTree()
		if (!res || !res.data) {
			return []
		}
		return res.data
	} catch (error) {
		console.error('Failed to fetch category tree:', error)
		return []
	}
}
const cateOptions = await getCategoryTreeHandler()

export const formInputList = (dict: Record<string, any>) => {
	const inputList: Schema = {
		statusList: {
			type: 'array',
			title: '状态',
			placeholder: '请选择状态',
			widget: 'multiSelect',
			props: {
				allowClear: true,
				options: dict?.commodity_month_plan_model_status
			}
		},
		modelAllLike: {
			type: 'string',
			title: '型号',
			max: 100,
			placeholder: '请输入型号',
			props: {
				allowClear: true
			}
		},
		codeAllLike: {
			type: 'string',
			title: '商品编码',
			max: 100,
			placeholder: '请输入商品编码',
			props: {
				allowClear: true
			}
		},
		createdTime: {
			title: '更新时间',
			type: 'array',
			widget: 'dateRange'
		},
		categoryIdList: {
			title: '类目',
			type: 'array',
			widget: 'cascader',
			span: 12,
			placeholder: '请选择类目',
			props: {
				multiple: true,
				showSearch: true,
				options: cateOptions,
				fieldNames: {
					label: 'name',
					value: 'id',
					children: 'children'
				},
				style: { width: '100%' },
				showCheckedStrategy: 'SHOW_CHILD',
				maxTagCount: 'responsive',
				displayRender: (label: string[]) => label.join('/')
			}
		}
	}
	return inputList
}
export const getColumns = (dict: Record<string, any>, actionConf: Object, showColumn: boolean) => {
	const column: ColumnsType<any> = [
		{
			title: '序号',
			dataIndex: 'id',
			width: 80,
			fixed: 'left',
			render: (text: string, record: DataType, index: number) => <>{index + 1}</>
		},
		{
			title: '操作',
			width: 170,
			dataIndex: 'operation',
			fixed: 'left',
			render: (text: string, record: DataType) => (
				<Space>
					{record?.statusActionList?.map(o => (
						<AuthWrapper
							key={o}
							permissionId={Object.values(actionConf).find(i => i.title == o)?.per || ''}
						>
							<Typography.Link
								key={o}
								{...(o == '删除' ? { type: 'danger' } : {})}
								onClick={() =>
									Object.values(actionConf)
										.find(i => i.title == o)
										?.func(record.id)
								}
							>
								{Object.values(actionConf).find(i => i.title == o)?.title}
							</Typography.Link>
						</AuthWrapper>
					))}
					{/* 无审批流 暂时不做 */}
					{/* <Typography.Link>审批单</Typography.Link> */}
				</Space>
			)
		},
		{
			width: 120,
			title: '状态',
			dataIndex: 'status',
			render: (text: string, record: DataType) => (
				<span style={{ color: getStatusColor(+text), fontWeight: 'bold' }}>
					{dict?.commodity_month_plan_model_status?.find((i: any) => i.value == text)?.label}
				</span>
			)
		},
		...(showColumn
			? [
					{
						width: 180,
						title: '审批状态',
						dataIndex: 'approveStatus',
						render: (text: string, record: DataType) => (
							<>
								{
									dict?.commodity_month_plan_model_approve_status?.find((i: any) => i.value == text)
										?.label
								}{' '}
							</>
						)
					}
			  ]
			: []),
		{
			width: 280,
			title: '类目',
			dataIndex: 'categoryNamePath'
		},
		{
			width: 200,
			title: '型号',
			dataIndex: 'model'
		},
		{
			width: 210,
			title: '商品编码',
			dataIndex: 'code'
		},
		{
			width: 120,
			title: '单位',
			dataIndex: 'unit'
		},
		{
			width: 120,
			title: '创建人',
			dataIndex: 'createdByName',
			render: (text: string, record: DataType) => showStringByLength(text, 5)
		},
		{
			width: 120,
			title: '更新人',
			dataIndex: 'updatedByName',
			render: (text: string, record: DataType) => showStringByLength(text, 5)
		},
		{
			width: 180,
			title: '更新时间',
			dataIndex: 'updatedTime',
			render: (_: any, record: DataType) => (
				<>{record.updatedTime ? dayjs(record.updatedTime).format('YYYY-MM-DD HH:mm:ss') : '-'}</>
			),
			sorter: (a: any, b: any) => {
				const aTime = +new Date(a.updatedTime)
				const bTime = +new Date(b.updatedTime)
				return aTime - bTime
			}
		}
	]
	return column
}
export const chooseSchema = () => {
	const inputList: Schema = {
		categoryIdList: {
			title: '类目',
			type: 'array',
			widget: 'cascader',
			cellSpan: 2,
			placeholder: '请输入类目',
			props: {
				multiple: true,
				showSearch: true,
				fieldNames: {
					label: 'name',
					value: 'id',
					children: 'children'
				},
				options: cateOptions,
				style: { width: '100%' },
				showCheckedStrategy: 'SHOW_CHILD',
				maxTagCount: 'responsive',
				displayRender: (label: string[]) => label.join('/')
			}
		},
		brand: {
			title: '品牌',
			type: 'string',
			max: 20,
			placeholder: '请输入品牌'
		},
		model: {
			title: '型号',
			type: 'string',
			max: 100,
			placeholder: '请输入型号'
		},
		code: {
			title: '商品编码',
			type: 'string',
			max: 100,
			placeholder: '请选择商品编码'
		}
	}
	return inputList
}
export const schema = (dict: Record<string, any>, logVOList: any) => {
	return {
		type: 'object',
		column: 1,
		labelWidth: 80,
		displayType: 'row',
		properties: {
			titleBar1: {
				type: 'string',
				widget: 'titleBar',
				props: {
					label: '基本信息'
				}
			},
			content1: {
				type: 'string',
				widget: 'content'
			},

			titleBar2: {
				type: 'string',
				widget: 'titleBar',
				props: {
					label: '历史记录'
				}
			},
			approveList: {
				type: 'string',
				widget: 'approveTable',
				props: {
					dict: dict,
					approveRecord: logVOList
				}
			}
		}
	}
}

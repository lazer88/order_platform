import { Schema } from '@/components/form-render'
import { IFormConfigItem, IListConfigItem, IListConfigListItem } from './interface'
import { Popconfirm, Space, Table, TableColumnProps, Typography } from '@shared/deps/antd'
import AuthWrapper from '@/components/auth-wrapper'
import { IConsultFobDeliveryItem, IConsultFobListItem } from '@/interface/consult-order'
import dayjs from '@shared/deps/dayjs'
import { DefaultOptionType } from '@shared/deps/antd'
import { optionsToMap } from './util'
import FileShow from '@/components/file-show'
import { DELIVERY_CREATE_FORM_LIST_NAME } from '../create/config'
import { deepCopy, downloadFileFromUrl, getBtnJurisdiction, toPrice } from '@/utils/common'
import { IListResponseData, IResponseData } from '@/interface/api'
import { getConsultOrderFobList, getConsultOrderSecondList } from '@/api/consult/order-fob'
import { ColumnsType } from '@shared/deps/antd'
import { getColumns } from '../create/components/packing-material/config'
import { CommodityItem, getOutMaterialColumns } from '@shared/src/views/consult/components/spare-parts-commodity/config'
import modeles from './index.module.scss'
import { getMaterialColumns } from '@shared/src/views/consult/consult-order/futures/detail/util'
export const CONSULT_PERMISSION_PREFIX = '/consult/consult-order/delivery'

export const CONSULT_SECOND_PERMISSION_PREFIX = '/consult/consult-second-order'

export enum CONSULT_LIST_TYPE {
	CONSULT_ORDER = 1,
	CONSULT_SECOND_ORDER = 2
}

export const FILE_UPLOAD_TYPES = [
	'.pdf',
	'.doc',
	'.docx',
	'.jpg',
	'.jpeg',
	'.png',
	'.xls',
	'.xlsx',
	'.zip',
	'.ahus',
	'.cdr',
	'.rvt',
	'.rfa',
	'.dwg'
]

export const FILE_UPLOAD_JOIN_DOT = FILE_UPLOAD_TYPES.join(',')

export const FILE_UPLOAD_JOIN_BLOCK = FILE_UPLOAD_TYPES.join(' ')

export const CONSULT_ORDER_PERMISSION = (CONSULT_PERMISSION_PREFIX: string) => {
	return {
		// 查看
		CHECK: `${CONSULT_PERMISSION_PREFIX}/check`,
		// 编辑
		EDIT: `${CONSULT_PERMISSION_PREFIX}/edit`,
		// 删除
		DELETE: `${CONSULT_PERMISSION_PREFIX}/delete`,
		// 创建
		CREATE: `${CONSULT_PERMISSION_PREFIX}/create`,
		// 下订单
		ORDER: `${CONSULT_PERMISSION_PREFIX}/order`,
		// 修改后提交
		EDIT_SUBMIT: `${CONSULT_PERMISSION_PREFIX}/edit-submit`,
		// 咨询价格
		CONSULT_PRICE_CREATE: '/consult/consult-price/create',
		// 修改后提交
		APPLY_CODE: `${CONSULT_PERMISSION_PREFIX}/apply-code`,
		// 审批
		APPROVAL: `${CONSULT_PERMISSION_PREFIX}/approval`,
		// 审批单
		APPROVAL_LIST: `${CONSULT_PERMISSION_PREFIX}/approval-list`,
		// 标记为已完结不涉及下单
		MARK_FINISHED: `${CONSULT_PERMISSION_PREFIX}/mark-finished`,
		// 导入价格
		IMPORT_PRICE: `${CONSULT_PERMISSION_PREFIX}/import-price`
	}
}
type inferReturn<Fn> = Fn extends (...args: any[]) => infer V ? V : never

type IPermissionReturn = inferReturn<typeof CONSULT_ORDER_PERMISSION>

export enum CREATE_CONSULT_STATUS {
	/** 货期咨询 */
	FOB = 3,
	/** 货期+价格咨询 */
	FOB_PRICE = 4,
	/** 二类订单 */
	SECOND_ORDER = 7
}

export enum CREATE_CONSULT_SUB_TYPE {
	/** 导入价格 */
	IMPORT_PRICE = 'second-import-price'
}

export const CONSULT_PROCESS_KEY = {
	[CONSULT_LIST_TYPE.CONSULT_ORDER]: ['consult_order_delivery', 'consult_order_delivery_inner'],
	[CONSULT_LIST_TYPE.CONSULT_SECOND_ORDER]: ['consult_order_erlei_submit', 'consult_order_erlei_inner_submit']
}

export const CONSULT_TYPE_PROCESS_KEY = {
	[CREATE_CONSULT_STATUS.FOB]: CONSULT_PROCESS_KEY[CONSULT_LIST_TYPE.CONSULT_ORDER],
	[CREATE_CONSULT_STATUS.FOB_PRICE]: CONSULT_PROCESS_KEY[CONSULT_LIST_TYPE.CONSULT_ORDER],
	[CREATE_CONSULT_STATUS.SECOND_ORDER]: CONSULT_PROCESS_KEY[CONSULT_LIST_TYPE.CONSULT_SECOND_ORDER]
}

export const CONSULT_LIST_TYPE_MAP: Record<
	CONSULT_LIST_TYPE,
	{
		permissionKeyListMap: IPermissionReturn
		createListMap: Record<string, any>
		listApi: (data: any) => Promise<IResponseData<IListResponseData<IConsultFobListItem[]>>>
	}
> = {
	[CONSULT_LIST_TYPE.CONSULT_ORDER]: {
		permissionKeyListMap: CONSULT_ORDER_PERMISSION(CONSULT_PERMISSION_PREFIX),
		listApi: getConsultOrderFobList,
		createListMap: {
			[CREATE_CONSULT_STATUS.FOB]: {
				key: CREATE_CONSULT_STATUS.FOB,
				permissionId: () => CONSULT_LIST_TYPE_MAP[CONSULT_LIST_TYPE.CONSULT_ORDER].permissionKeyListMap.CREATE,
				label: '货期咨询'
			},
			[CREATE_CONSULT_STATUS.FOB_PRICE]: {
				key: CREATE_CONSULT_STATUS.FOB_PRICE,
				permissionId: () => CONSULT_LIST_TYPE_MAP[CONSULT_LIST_TYPE.CONSULT_ORDER].permissionKeyListMap.CREATE,
				label: '货期+价格咨询'
			}
		}
	},
	[CONSULT_LIST_TYPE.CONSULT_SECOND_ORDER]: {
		permissionKeyListMap: CONSULT_ORDER_PERMISSION(CONSULT_SECOND_PERMISSION_PREFIX),
		listApi: getConsultOrderSecondList,
		createListMap: {
			[CREATE_CONSULT_STATUS.SECOND_ORDER]: {
				key: CREATE_CONSULT_STATUS.SECOND_ORDER,
				permissionId: () =>
					CONSULT_LIST_TYPE_MAP[CONSULT_LIST_TYPE.CONSULT_SECOND_ORDER].permissionKeyListMap.CREATE,
				label: '二类订单咨询'
			}
		}
	}
}

// 除了二类订单，其他咨询单需要排除二类末端
export const CONSULT_SECOND_SPECIAL_NAME = '二类末端'
// 申请成品码缓存key
export const CONSULT_APPLY_CODE_LOCAL_KEY = 'CONSULT_APPLY_CODE'

export const orderFobSearchSchema = (dict: any, categoryData: any, listType: CONSULT_LIST_TYPE): Schema => {
	return {
		codeAllLike: {
			type: 'string',
			title: '咨询单号',
			placeholder: '请输入单号',
			max: 255,
			props: {
				allowClear: true
			}
		},
		itemCodeAllLike: {
			type: 'string',
			title: '咨询子单号',
			placeholder: '请输入子单号',
			max: 255,
			props: {
				allowClear: true
			}
		},
		opptyProjectCodeLike: {
			type: 'string',
			title: '项目编号',
			placeholder: '请输入项目编号',
			widget: 'input',
			max: 32,
			props: {
				allowClear: true
			}
		},
		projectNameLike: {
			type: 'string',
			title: '项目名称',
			placeholder: '请输入项目名称',
			max: 255
		},
		...(listType === CONSULT_LIST_TYPE.CONSULT_ORDER
			? {
					consultType: {
						type: 'string',
						title: '咨询类型',
						placeholder: '请选择咨询类型',
						widget: 'select',
						props: {
							allowClear: true,
							options: dict?.map?.consult_order_delivery_type?.filter(
								(i: { label: string; value: string }) =>
									Number(i.value) !== CREATE_CONSULT_STATUS.SECOND_ORDER
							)
						}
					}
			  }
			: {}),

		createdTime: {
			type: 'array',
			title: '创建时间',
			widget: 'dateRangePlus',
			props: {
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
				options: categoryData,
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
			widget: 'input',
			max: 32,
			props: {
				allowClear: true
			}
		},
		...(listType === CONSULT_LIST_TYPE.CONSULT_SECOND_ORDER
			? {
					selectionNumLike: {
						type: 'string',
						title: '选型单号',
						placeholder: '请输入选型单号',
						widget: 'input',
						max: 32,
						props: {
							allowClear: true
						}
					}
			  }
			: {}),
		status: {
			type: 'string',
			title: '单据状态',
			placeholder: '请选择单据状态',
			widget: 'select',
			props: {
				allowClear: true,
				options:
					listType === CONSULT_LIST_TYPE.CONSULT_ORDER
						? dict?.map?.consult_order_delivery_status
						: dict?.map?.consult_order_erlei_status
			}
		},
		...(listType === CONSULT_LIST_TYPE.CONSULT_SECOND_ORDER
			? {
					skuCodeApplyStatus: {
						type: 'string',
						title: '成品码申请状态',
						placeholder: '请选择',
						widget: 'select',
						max: 32,
						props: {
							allowClear: true,
							options: dict?.map?.consult_sku_code_application_status ?? []
						}
					}
			  }
			: {})
		// searchBtn: {
		//     cellSpan: listType === CONSULT_LIST_TYPE.CONSULT_ORDER ? '1' : '2',
		//     type: 'html',
		//     widget: 'searchBtnPage'
		// }
	}
}

export const createOrderInfoConfig: (openSelectProject?: Function, dict?: any) => IListConfigListItem[] = (
	openSelectProject,
	dict
) => {
	return [
		{
			label: '项目编号',
			key: 'projectCode',
			render: record => {
				if (!record) {
					return <Typography.Link onClick={() => openSelectProject?.()}>请选择项目</Typography.Link>
				}
				return (
					<div>
						<Typography.Text>{record?.projectCode}</Typography.Text>
						{openSelectProject ? (
							<Typography.Link className="ml-4" onClick={() => openSelectProject?.()}>
								选择
							</Typography.Link>
						) : null}
					</div>
				)
			}
		},
		{
			label: '项目名称',
			key: 'name'
		},
		{
			// dict
			label: '总部参与方式',
			key: 'participationMode',
			render: record => {
				if (!record) {
					return '--'
				}
				return dict?.oppty_participation_mode?.[record?.participationMode] ?? '--'
			}
		},
		{
			label: '项目类型',
			key: 'projectType',
			render: record => {
				if (!record) {
					return '--'
				}
				return dict?.oppty_project_type?.[record?.projectType] ?? '--'
			}
		},
		{
			label: '合同单位',
			key: 'contractUnit'
		},
		{
			label: '执行单位',
			key: 'executiveSubject'
		},
		{
			label: '执行单位联系人',
			key: 'executiveSubjectContactName'
		},
		{
			label: '联系人手机号',
			key: 'executiveSubjectContactNo'
		},
		{
			label: '行业大类',
			key: 'industryCategoryName'
		},
		{
			label: '行业细分',
			key: 'industrySegmentationName'
		},
		{
			label: '项目用途',
			key: 'projectUseName'
		},
		{
			label: '工程项目进展',
			key: 'projectProgress',
			render: record => {
				if (!record) {
					return '--'
				}
				return PROJECT_PROCESS_STATUS_MAP[record?.projectProgress] ?? '--'
			}
		},
		{
			label: '预计金额（万）',
			key: 'estimatedAmount',
			render: record => {
				if (!record) {
					return '--'
				}
				return record?.estimatedAmount ? toPrice(record?.estimatedAmount / 10000) : ''
			}
		}
	]
}

// 查看信息
export const checkConfigList = (dict: any) => {
	const data = createOrderInfoConfig(undefined, dict)
	data.push({
		label: '工程详细说明',
		key: 'engineeringDescription'
	})
	return data
}

/** 通用模板 */
export const commonConsultFormConfig: (
	props: {
		isSpareParts?: boolean
		dict?: any
		nonStandardPointMap?: Record<string, (DefaultOptionType & { deliveryPeriod?: number })[]>
		waterMachineData?: {
			envInfoOptions: DefaultOptionType[]
			envUsageOptionsMap: Record<string, DefaultOptionType[]>
			envCorrosiveOptionsMap: Record<string, DefaultOptionType[]>
		}
		onChangeEnv?: (value: any) => void
		onChangeEnvUsage?: (value: any) => void
		idx?: number
	},
	checkProps?: {
		nonStandOptions: any[]
		envOptions: any[]
		envUsageOptions: any[]
		envCorrosiveOptions: any[]
	}
) => (IFormConfigItem & IListConfigListItem)[] = (
	{ isSpareParts, dict, waterMachineData, nonStandardPointMap, onChangeEnv, onChangeEnvUsage, idx = 0 },
	checkProps
) => {
	const { nonStandOptions, envOptions, envUsageOptions, envCorrosiveOptions } = checkProps ?? {}
	return [
		...(isSpareParts
			? ([
					{
						key: 'nonstandardPointExplain',
						label: '非标点说明',
						required: true,
						rules: [{ required: true, message: '请输入非标点说明' }],
						widget: 'textarea',
						spread: true,
						shouldUpdate: {
							key: 'nonstandardPointItemId',
							updateOptions: true
						},

						props: {
							placeholder: '请输入非标点说明',
							maxLength: 500,
							showCount: true,
							rows: 3
						},
						span: 24,
						labelStyle: {
							flex: '0 0 11%'
						}
					},
					{
						key: 'file',
						label: '附件',
						span: 8,
						required: true,
						rules: [{ required: true, message: '请选择附件' }],
						widget: 'file',
						props: {
							accept: FILE_UPLOAD_JOIN_DOT,
							singleMaxSize: 50,
							singleDocumentMaxSize: 50,
							maxNum: 10,
							multiple: true,
							upName: '上传附件',
							description: `其他相关资料可在此上传，文件格式为${FILE_UPLOAD_JOIN_BLOCK}`
						},
						render: v => {
							return v?.file ? (
								<FileShow
									onClick={v => {
										downloadFileFromUrl(v?.src, v?.name || '')
									}}
									file={v.file.map((i: any, idx: number) => {
										return {
											id: idx + 1,
											...i
										}
									})}
								/>
							) : (
								'--'
							)
						}
					},
					{
						key: 'quoteId',
						widget: 'quoteSelect',
						label: '引用报价单',
						span: 24,
						labelCol: 4,
						spread: true,
						wrapperCol: 8,
						required: true,
						rules: [{ required: true, message: '请选择引用报价单' }],
						labelStyle: {
							flex: '0 0 11%'
						},
						render: v => {
							return v?.financeQuotaCode || '--'
						}
					},
					{
						key: 'packingMaterialList',
						widget: 'packingMaterial',
						label: '待打包物料清单',
						span: 24,
						labelCol: 4,
						spread: true,
						wrapperCol: 8,
						required: true,
						shouldUpdate: {
							key: 'quoteId'
						},
						rules: [{ required: true, message: '请选择待打包物料清单' }],
						labelStyle: {
							flex: '0 0 11%'
						},
						render: v => {
							return (
								<Table
									columns={getColumns(() => {}, 0, true)}
									dataSource={v?.packingMaterialList || []}
									pagination={false}
								></Table>
							)
						}
					}
			  ] as (IFormConfigItem & IListConfigListItem)[])
			: ([
					{
						key: 'nonstandardPointItemId',
						label: '非标点',
						widget: 'select',
						span: 8,
						required: true,
						rules: [
							({ getFieldValue }) => {
								const category = getFieldValue([DELIVERY_CREATE_FORM_LIST_NAME, idx, 'category'])
								const categoryId = category?.value
								const nonOpts = nonStandardPointMap?.[categoryId] ?? []
								return {
									validator(rule, value, callback) {
										if (!value?.length) {
											return Promise.reject('请选择非标点')
										}
										if (value?.length === 1) {
											const deliveryPeriod = nonOpts?.find(
												i => i.value === value[0]
											)?.deliveryPeriod
											if (deliveryPeriod !== undefined) {
												return Promise.reject(`当前系列的非标点的供货周期为${deliveryPeriod}天`)
											}
										}
										return Promise.resolve()
									}
								}
							}
						],
						shouldUpdate: {
							key: 'category',
							updateOptions: true
						},
						props: {
							options: (v: any) => {
								return v ? nonStandardPointMap?.[v.value] ?? [] : []
							},
							placeholder: '请选择非标点',
							mode: 'multiple',
							maxTagCount: 'responsive'
						},
						render: v => {
							const map = optionsToMap(nonStandOptions)
							return v?.nonstandardPointItemId?.map((i: string) => map[i])?.join(',')
						}
					},
					{
						key: 'marketConditions',
						label: '咨询机型市场情况',
						widget: 'select',
						span: 8,
						required: true,
						rules: [{ required: true, message: '请选择咨询机型市场情况' }],
						props: {
							options: dict?.map?.consult_market_conditions,
							placeholder: '请选择咨询机型市场情况'
						},
						render: v => {
							return v ? dict?.consult_market_conditions[v?.marketConditions] : '--'
						}
					},
					{
						key: 'qty',
						label: '数量',
						span: 8,
						widget: 'number',
						required: true,
						rules: [{ required: true, message: '请输入数量' }],
						props: {
							max: 1000,
							min: 1,
							placeholder: '请输入数量',
							precision: 0,
							style: {
								width: '100%'
							}
						}
					},
					{
						key: 'usageEnv',
						label: '水机使用环境',
						span: 8,
						required: true,
						widget: 'select',
						rules: [
							{
								required: true,
								message: '请选择水机使用环境'
							}
						],
						props: {
							options: waterMachineData?.envInfoOptions,
							placeholder: '请选择水机使用环境',
							onChange: onChangeEnv
						},
						render: v => {
							const map = optionsToMap(envOptions)
							return v ? map[v?.usageEnv] : '--'
						}
					},
					{
						key: 'usageScenarios',
						label: '水机使用场合',
						span: 8,
						required: true,
						rules: [
							{
								required: true,
								message: '请选择水机使用场合'
							}
						],
						widget: 'select',
						shouldUpdate: {
							key: 'usageEnv',
							updateOptions: true
						},
						props: {
							options: (v?: string) => (v ? waterMachineData?.envUsageOptionsMap?.[v] ?? [] : []),
							placeholder: '请选择水机使用场合',
							onChange: onChangeEnvUsage
						},
						render: v => {
							const map = optionsToMap(envUsageOptions)
							return v ? map[v?.usageScenarios] : '--'
						}
					},
					{
						key: 'corrosiveSubstances',
						label: '可能存在的腐蚀物质',
						widget: 'select',
						span: 8,
						required: true,
						rules: [
							{
								required: true,
								message: '请选择可能存在的腐蚀物质'
							}
						],
						shouldUpdate: {
							key: 'usageScenarios',
							updateOptions: true
						},
						props: {
							options: (v?: string) => (v ? waterMachineData?.envCorrosiveOptionsMap?.[v] ?? [] : []),
							placeholder: '请选择可能存在的腐蚀物质'
						},
						render: v => {
							const map = optionsToMap(envCorrosiveOptions)
							return v ? map[v?.corrosiveSubstances] : '--'
						}
					},
					{
						key: 'nonstandardPointExplain',
						label: '非标点说明',
						required: v => {
							return v?.includes(-1)
						},
						rules: [
							({ getFieldValue }) => {
								const v = getFieldValue([DELIVERY_CREATE_FORM_LIST_NAME, idx, 'nonstandardPointItemId'])
								return {
									validator: (rule, value, cb) => {
										const needRequire = v?.includes(-1)
										if (!value && needRequire) {
											return Promise.reject('请输入非标点说明')
										}
										return Promise.resolve()
									}
								}
							}
						],
						widget: 'textarea',
						spread: true,
						shouldUpdate: {
							key: 'nonstandardPointItemId',
							updateOptions: true
						},

						props: {
							placeholder: '请输入非标点说明',
							maxLength: 500,
							showCount: true,
							rows: 3
						},
						span: 24,
						labelStyle: {
							flex: '0 0 11%'
						}
					},
					{
						key: 'file',
						label: '附件',
						span: 8,
						widget: 'file',
						props: {
							accept: FILE_UPLOAD_JOIN_DOT,
							singleMaxSize: 50,
							singleDocumentMaxSize: 50,
							maxNum: 10,
							multiple: true,
							upName: '上传附件',
							description: `其他相关资料可在此上传，文件格式为${FILE_UPLOAD_JOIN_BLOCK}`
						},
						render: v => {
							return v?.file ? (
								<FileShow
									onClick={v => {
										downloadFileFromUrl(v?.src, v?.name || '')
									}}
									file={v.file.map((i: any, idx: number) => {
										return {
											id: idx + 1,
											...i
										}
									})}
								/>
							) : (
								'--'
							)
						}
					}
			  ] as (IFormConfigItem & IListConfigListItem)[]))
	]
}

/** 大机组模板 */
export const machineConsultFormConfig: (dict?: any, idx?: number) => (IFormConfigItem & IListConfigListItem)[] = (
	dict,
	idx = 0
) => {
	return [
		{
			key: 'marketConditions',
			label: '咨询机型市场情况',
			widget: 'select',
			span: 8,
			required: true,
			rules: [
				{
					required: true,
					message: '请选择咨询机型市场情况'
				}
			],
			props: {
				options: dict?.map?.consult_market_conditions,
				placeholder: '请选择咨询机型市场情况'
			},
			render: v => {
				return v?.marketConditions ? dict?.consult_market_conditions?.[v?.marketConditions] : '--'
			}
		},
		{
			key: 'qty',
			label: '数量',
			span: 8,
			widget: 'number',
			required: true,
			rules: [
				{
					required: true
				}
			],
			props: {
				style: {
					width: '100%'
				},
				max: 1000,
				min: 1,
				precision: 0,
				placeholder: '请输入数量'
			}
		},
		{
			key: 'fixedOrVariableFrequency',
			label: '定频或者变频',
			widget: 'select',
			span: 8,
			required: true,
			rules: [
				{
					required: true,
					message: '请选择定频或者变频'
				}
			],
			props: {
				options: dict?.map?.consult_fixed_or_variable_frequency,
				placeholder: '请选择定频或者变频'
			},
			render: v => {
				return v?.fixedOrVariableFrequency
					? dict?.consult_fixed_or_variable_frequency?.[v?.fixedOrVariableFrequency]
					: '--'
			}
		},
		{
			key: 'refrigerationConditions',
			label: '制冷工况',
			span: 8,
			widget: 'input',
			required: true,
			rules: [
				{
					required: true,
					message: '请输入制冷工况'
				}
			],
			props: {
				placeholder: '请输入制冷工况',
				maxLength: 500
			}
		},
		{
			key: 'heatingConditions',
			label: '制热工况',
			span: 8,
			widget: 'input',
			required: true,
			rules: [
				{
					required: true,
					message: '请输入制热工况'
				}
			],
			props: {
				placeholder: '请输入制热工况',
				maxLength: 500
			}
		},
		{
			key: 'envConditions',
			label: '环境工况',
			span: 8,
			widget: 'input',
			required: true,
			rules: [
				{
					required: true,
					message: '请输入环境工况'
				}
			],
			props: {
				placeholder: '请输入环境工况',
				maxLength: 500
			}
		},
		{
			key: 'ambientTemperature',
			label: '环境温度',
			span: 8,
			widget: 'input',
			required: true,
			rules: [
				{
					required: true,
					message: '请输入环境温度'
				}
			],
			props: {
				placeholder: '请输入环境温度',
				maxLength: 500
			}
		},
		{
			key: 'isMandatoryFulfillmentItem',
			label: '是否有强制满足项',
			widget: 'select',
			span: 8,
			required: true,
			props: {
				options: [
					{ label: '是', value: 1 },
					{ label: '否', value: 0 }
				],
				placeholder: '请选择是否有强制满足项'
			},
			render: v => {
				return v?.isMandatoryFulfillmentItem === 1 ? '是' : '否'
			}
		},
		{
			key: 'nonstandardPointExplain',
			label: '非标点说明',
			required: v => {
				return v === 1
			},
			shouldUpdate: {
				key: 'isMandatoryFulfillmentItem'
			},
			rules: [
				({ getFieldValue }) => {
					const v = getFieldValue([DELIVERY_CREATE_FORM_LIST_NAME, idx, 'isMandatoryFulfillmentItem'])
					return {
						validator: (rule, value, cb) => {
							const needRequire = v === 1
							if (!value && needRequire) {
								return Promise.reject('请填写强制满足项说明')
							}
							return Promise.resolve()
						}
					}
				}
			],
			widget: 'textarea',
			spread: true,
			props: {
				placeholder: '请输入非标点说明',
				maxLength: 500,
				showCount: true,
				rows: 3
			},
			span: 24,
			labelStyle: {
				flex: '0 0 11%'
			}
		},
		{
			key: 'file',
			label: '附件',
			span: 8,
			widget: 'file',
			props: {
				accept: FILE_UPLOAD_JOIN_DOT,
				singleMaxSize: 50,
				singleDocumentMaxSize: 50,
				maxNum: 10,
				multiple: true,
				upName: '上传附件',
				description: `其他相关资料可在此上传，文件格式为${FILE_UPLOAD_JOIN_BLOCK}`
			},
			render: v => {
				return v?.file ? (
					<FileShow
						onClick={v => {
							downloadFileFromUrl(v?.src, v?.name || '')
						}}
						file={v.file.map((i: any, idx: number) => {
							return {
								id: idx + 1,
								...i
							}
						})}
					/>
				) : (
					'--'
				)
			}
		}
	]
}

// 产品信息
export const productInfoFormConfig: (props?: {
	onChangeCategory: any
	cateOptions: any
	isReConsult?: boolean
	isSpareParts?: boolean
	sparePartsDisabled?: boolean
}) => (IFormConfigItem & IListConfigListItem)[] = props => [
	{
		key: 'category',
		label: '产品系列',
		widget: 'productSelect',
		required: true,
		rules: [
			{
				required: true
			}
		],
		span: 8,
		props: {
			placeholder: '请选择产品系列',
			title: '产品选择',
			onChange: props?.onChangeCategory,
			treeData: props?.cateOptions,
			sparePartsDisabled: props?.sparePartsDisabled,
			disabled: (v: any) => !!v || !!props?.isReConsult
		},
		shouldUpdate: {
			key: 'sourceId'
		},
		render: (v: any) => {
			return v?.['category']?.label
		}
	},
	{
		key: 'model',
		label: '产品机型',
		widget: 'productType',
		span: 8,
		shouldUpdate: {
			key: ['category', 'sourceId']
		},
		hidden: props?.isSpareParts,
		props: {
			placeholder: '请选择产品机型',
			disabled: (v: any) => !!v?.sourceId || !!props?.isReConsult
		},
		render: v => {
			return v?.['model']?.label ?? v?.['model']?.value
		}
	}
]
export const productInfoConfigList: IListConfigListItem[] = productInfoFormConfig().map(i => {
	return {
		key: i.key,
		label: i.label,
		span: i.span,
		render: i.render
	}
})

// 通用模板咨询内容
export const commonConsultContentConfigList: (
	dict?: any,
	props?: {
		isSpareParts?: boolean
		nonStandOptions: DefaultOptionType[]
		envOptions: any[]
		envUsageOptions: any[]
		envCorrosiveOptions: any[]
	}
) => IListConfigListItem[] = (dict, props) => {
	return commonConsultFormConfig({ dict, isSpareParts: props?.isSpareParts }, props).map(i => {
		return {
			key: i.key,
			label: i.label,
			span: i.span,
			render: i.render,
			labelStyle: i.labelStyle
		}
	})
}

// 大机型咨询内容
export const largeConsultContentConfigList: (dict?: any) => IListConfigListItem[] = dict => {
	return machineConsultFormConfig(dict).map(i => {
		return {
			key: i.key,
			label: i.label,
			span: i.span,
			render: i.render,
			labelStyle: i.labelStyle
		}
	})
}

// 货期|+价格，新增产品选型报告/参数表
export const productionSelectionFormConfig: (IFormConfigItem & IListConfigListItem)[] = [
	{
		key: 'selectionReportFile',
		label: '选型报告/参数表',
		widget: 'file',
		required: true,
		rules: [
			{
				required: true,
				message: '请上传附件'
			}
		],
		props: {
			accept: FILE_UPLOAD_JOIN_DOT,
			singleMaxSize: 50,
			singleDocumentMaxSize: 50,
			maxNum: 10,
			multiple: true,
			upName: '上传附件',
			description: `可上传参数表或者技术相关资料，文件格式为${FILE_UPLOAD_JOIN_BLOCK}`
		},
		span: 8,
		render: v => {
			let fileList: any[] = []
			try {
				const list = v?.selectionReportFile ? JSON.parse(v?.selectionReportFile) : []
				if (Array.isArray(list)) {
					fileList = list.map((i, idx) => {
						return {
							id: idx + 1,
							name: i?.fileName,
							src: i?.fileUrl
						}
					})
				}
			} catch (e) {
				console.log(e)
			}
			return fileList?.length ? (
				<FileShow
					onClick={v => {
						downloadFileFromUrl(v?.src, v?.name || '')
					}}
					file={fileList}
				/>
			) : (
				'--'
			)
		}
	}
]

// 产品选型信息
export const productSelectInfoConfigList: (
	dict?: any,
	isSpareParts?: boolean,
	expandedRowKeys?: React.Key[],
	setExpandedRowKeys?: (keys: React.Key[]) => void,
	toggleExpand?: (record: CommodityItem) => void
) => IListConfigListItem[] = (dict, isSpareParts, expandedRowKeys, setExpandedRowKeys, toggleExpand) => {
	return [
		{
			key: 'productType',
			label: '产品类型',
			render: v => {
				return v ? dict?.consult_product_type?.[v?.productType] ?? '--' : '--'
			}
		},
		...(isSpareParts
			? []
			: [
					{
						key: 'applicationModel',
						label: '申请型号'
					},
					{
						key: 'referenceModel',
						label: '参考型号'
					},
					{
						key: 'referenceModelMaterialCode',
						label: '参考型号物料编码'
					},
					{
						key: 'series',
						label: '产品系列'
					}
			  ]),
		{
			key: 'selectionReportFile',
			label: isSpareParts ? '附件' : '选型报告/参数表',
			span: 24,
			labelCol: 4,
			wrapperCol: 8,
			labelStyle: {
				flex: '0 0 11%'
			},
			render: v => {
				let fileList: any[] = []
				try {
					const list = JSON.parse(v?.selectionReportFile)
					if (Array.isArray(list)) {
						fileList = list.map((i, idx) => {
							return {
								id: idx + 1,
								name: i?.fileName,
								src: i?.fileUrl
							}
						})
					}
				} catch (e) {
					console.log(e)
				}
				return fileList?.length ? (
					<FileShow
						onClick={v => {
							downloadFileFromUrl(v?.src, v?.name || '')
						}}
						file={fileList}
					/>
				) : (
					'--'
				)
			}
		},
		...(isSpareParts
			? [
					{
						key: 'partsCommodityVOList',
						label: '物料打包列表',
						span: 24,
						labelCol: 4,
						// wrapperCol: 8,
						labelStyle: {
							flex: '0 0 11%'
						},
						render: (state: { partsCommodityVOList: CommodityItem[] }) => {
							return (
								<Table
									dataSource={state?.partsCommodityVOList?.map((v, index) => ({
										...v,
										key: (index + 1).toString(),
										qty: v.quantity
									}))}
									columns={getOutMaterialColumns({
										hasMaterial: Boolean(
											state?.partsCommodityVOList?.some(
												v => v.replyMaterialVOList?.length ?? 0 > 0
											)
										),
										expandedRowKeys: expandedRowKeys ?? [],
										del: () => {},
										toggleExpand: toggleExpand ? toggleExpand : () => {},
										checkDuplicateModel: () => false,
										isDesc: true
									})}
									pagination={false}
									rowKey={r => r.key || ''}
									expandable={
										Boolean(
											state?.partsCommodityVOList?.some(
												v => v.replyMaterialVOList?.length ?? 0 > 0
											)
										)
											? {
													expandedRowRender: (outRecord: CommodityItem, idx: number) => {
														return (
															<div className={modeles['material-table']}>
																<Table
																	size="small"
																	bordered
																	dataSource={outRecord.replyMaterialVOList?.map(
																		(v, index) => ({
																			...v,
																			key: index.toString()
																		})
																	)}
																	columns={getMaterialColumns(outRecord)}
																	rowKey={r => r.id!}
																	pagination={false}
																/>
															</div>
														)
													},
													expandedRowKeys,
													onExpandedRowsChange: (keys: any) => {
														let openKeys = deepCopy(keys)
														setExpandedRowKeys?.(openKeys)
													},
													showExpandColumn: false
											  }
											: undefined
									}
								></Table>
							)
						}
					}
			  ]
			: []),
		{
			key: 'description',
			label: '说明',
			span: 24,
			labelStyle: {
				flex: '0 0 11%'
			}
		}
	]
}

// 答复内容信息
export const answerContentConfigList: IListConfigListItem[] = [
	{
		key: 'deliveryCycle',
		label: '交货周期',
		render: v => {
			return v?.deliveryCycle !== undefined && v?.deliveryCycle !== null
				? `${v?.deliveryCycle}天(接单到发货日)`
				: '待回复'
		}
	}
	// {
	// 	key: 'financialQuotation',
	// 	label: '财务询价结果单价（元）',
	// 	render: v => {
	// 		return v?.financialQuotation ? v?.financialQuotation : '待询价'
	// 	}
	// }
]
const skuApplyColor = {}
// 列表配置
export const orderFobTableColumns: (
	actionMap: Record<
		string,
		{
			fn: (record: IConsultFobListItem) => void
			key: string
			permissionId: string
			color?: string
		}
	>,
	listType: CONSULT_LIST_TYPE,
	dict?: any,
	restIdTime?: Record<string, number>
) => ColumnsType<IConsultFobListItem> = (actionMap, listType, dict, restIdTime) => {
	return [
		{
			title: '序号',
			fixed: true,
			width: 100,
			render: (v, _, index) => {
				return index + 1
			}
		},
		{
			title: '操作',
			fixed: true,
			width: 350,
			render: (v, record, index) => {
				const sortedStatusActionList = record.statusActionList?.sort((a: string, b: string) => {
					const order = actionMap ? Object.keys(actionMap) : []
					return order.indexOf(a) - order.indexOf(b)
				})
				return (
					<Space size={16}>
						{sortedStatusActionList.map((i: string) => {
							if (i === '删除') {
								if (getBtnJurisdiction(actionMap[i]?.permissionId)) {
									return (
										<Popconfirm
											title={'你确定要删除这行内容吗？'}
											trigger="click"
											onConfirm={() => {
												actionMap[i]?.fn(record)
											}}
											key={i}
										>
											<Typography.Link type="danger">{i}</Typography.Link>
										</Popconfirm>
									)
								}
							} else if (i === '申请成品码') {
								if (getBtnJurisdiction(actionMap[i]?.permissionId)) {
									if (restIdTime?.[record.id]) {
										return (
											<Typography.Link style={{ color: '#bcbcbc' }}>
												正在导出设备清单({restIdTime?.[record.id]})
											</Typography.Link>
										)
									}
									return (
										<Typography.Link onClick={() => actionMap[i]?.fn(record)}>{i}</Typography.Link>
									)
								}
							} else {
								return (
									<AuthWrapper permissionId={actionMap[i]?.permissionId}>
										<Typography.Link
											style={actionMap[i]?.color ? { color: actionMap[i]?.color } : undefined}
											onClick={() => actionMap[i]?.fn(record)}
										>
											{i}
										</Typography.Link>
									</AuthWrapper>
								)
							}
						})}
					</Space>
				)
			}
		},
		{
			title: '状态',
			width: 200,
			dataIndex: 'status',
			render: (value, record, index) => {
				if (value) {
					const text =
						listType === CONSULT_LIST_TYPE.CONSULT_ORDER
							? dict?.consult_order_delivery_status?.[value]
							: dict?.consult_order_erlei_status?.[value]
					const todoTasks = record?.todoTasks
					const taskName = todoTasks?.[0]?.taskName
					if (text) {
						return (
							<div style={{ display: 'flex', flexDirection: 'column' }}>
								<span style={{ color: CONSULT_STATUS_COLOR[text], fontWeight: 600 }}>{text}</span>
								{taskName ? (
									<div style={{ display: 'flex', maxWidth: 200, overflow: 'hidden' }}>
										{'('}
										<Typography.Text
											ellipsis={{ tooltip: taskName }}
											style={{ color: '#666666' }}
										>{`${taskName}`}</Typography.Text>
										{')'}
									</div>
								) : null}
							</div>
						)
					}
				}
				return '--'
			}
		},
		{
			title: '项目编号',
			width: 150,
			dataIndex: 'projectCode',
			render: (v, _, index) => {
				return v ?? '--'
			}
		},
		{
			title: '项目名称',
			width: 150,
			dataIndex: 'projectName',
			render: (v, _, index) => {
				const text = v ?? '--'
				return <Typography.Text ellipsis={{ tooltip: text }}>{text}</Typography.Text>
			}
		},
		...(listType === CONSULT_LIST_TYPE.CONSULT_SECOND_ORDER
			? [
					{
						title: '选型单号',
						width: 150,
						dataIndex: 'selectionNum',
						render: (v: any) => {
							const text = v ?? '--'
							return <Typography.Text ellipsis={{ tooltip: text }}>{text}</Typography.Text>
						}
					}
			  ]
			: []),

		{
			title: '咨询子单号',
			width: 200,
			dataIndex: 'itemCode',
			render: (v, record, index) => {
				const itemCode = record?.deliveryItemPageResultDTOS?.map(i => i.code)?.join('，')
				if (!itemCode) {
					return '--'
				}
				if (
					!getBtnJurisdiction(CONSULT_LIST_TYPE_MAP[listType].permissionKeyListMap.CHECK) ||
					!record.statusActionList.includes('查看')
				) {
					return itemCode
				}
				return (
					<Typography.Link
						onClick={() => {
							getBtnJurisdiction(CONSULT_LIST_TYPE_MAP[listType].permissionKeyListMap.CHECK) &&
								record.statusActionList.includes('查看') &&
								actionMap['查看']?.fn(record)
						}}
					>
						{itemCode}
					</Typography.Link>
				)
			}
		},
		{
			title: '咨询单号',
			width: 200,
			dataIndex: 'code',
			render: (v, record, index) => {
				return v || '--'
				// if (!v) {
				// 	return '--'
				// }
				// return (
				// 	<Typography.Link
				// 		onClick={() => {
				// 			getBtnJurisdiction(CONSULT_LIST_TYPE_MAP[listType].permissionKeyListMap.CHECK) &&
				// 				actionMap['查看']?.fn(record)
				// 		}}
				// 	>
				// 		{v}
				// 	</Typography.Link>
				// )
			}
		},
		{
			title: '咨询类型',
			width: 200,
			dataIndex: 'consultType',
			render: (v, _, index) => {
				return dict?.consult_order_delivery_type?.[v] ?? '--'
			}
		},
		{
			title: '产品系列',
			width: 150,
			dataIndex: 'deliveryItemPageResultDTOS',
			render: (v, record, index) => {
				const text = record.deliveryItemPageResultDTOS?.map(i => i.categoryName).join(',') || '--'
				return <Typography.Text ellipsis={{ tooltip: text }}>{text}</Typography.Text>
			}
		},
		{
			title: '产品型号',
			width: 150,
			dataIndex: 'deliveryItemPageResultDTOS',
			render: (v, record, index) => {
				const text =
					record.deliveryItemPageResultDTOS
						?.map(i => i.model)
						.filter(i => i)
						.join(',') || '--'
				return <Typography.Text ellipsis={{ tooltip: text }}>{text}</Typography.Text>
			}
		},
		{
			title: '产品类型',
			width: 100,
			dataIndex: 'productType',
			render: (v, record, index) => {
				return record?.replyPageListVO?.productType
					? dict?.consult_product_type?.[record.replyPageListVO.productType] ?? '--'
					: '--'
			}
		},
		...(listType === CONSULT_LIST_TYPE.CONSULT_SECOND_ORDER
			? [
					{
						title: '成品码申请状态',
						width: 140,
						dataIndex: 'deliveryItemPageResultDTOS',
						render: (v: IConsultFobDeliveryItem[]) => {
							let text = v?.[0]?.skuCodeApplyStatus
								? dict?.consult_sku_code_application_status?.[v?.[0]?.skuCodeApplyStatus]
								: ''
							return text ? (
								<span style={{ color: CONSULT_SKUAPPLY_STATUS_COLOR[text], fontWeight: 'bold' }}>
									{text}
								</span>
							) : (
								'--'
							)
						}
					}
			  ]
			: []),
		{
			title: '预计金额(万元)',
			width: 100,
			dataIndex: 'estimatedAmount',
			align: 'right',
			render: (v, record, index) => {
				return record?.estimatedAmount ? toPrice(record?.estimatedAmount / 10000) : '--'
			}
		},
		{
			title: '项目状态',
			width: 100,
			dataIndex: 'projectStatus',
			render: (value, record, index) => {
				if (value) {
					const text = dict?.oppty_project_status?.[value]

					if (text) {
						return (
							<div style={{ display: 'flex', flexDirection: 'column' }}>
								<span style={{ color: CONSULT_PROJECT_STATUS_COLOR[text], fontWeight: 600 }}>
									{text}
								</span>
							</div>
						)
					}
				}
				return '--'
			}
		},
		{
			title: '工程项目进展',
			width: 200,
			dataIndex: 'projectProgress',
			render: (v, _, index) => {
				return PROJECT_PROCESS_STATUS_MAP[v] ?? '--'
			}
		},
		{
			title: '总部参与方式',
			width: 200,
			dataIndex: 'participationMode',
			render: (v, _, index) => {
				return dict?.oppty_participation_mode?.[v] ?? '--'
			}
		},
		{
			title: '创建人',
			width: 150,
			dataIndex: 'createdByName',
			render: (v, _, index) => {
				return v ?? '--'
			}
		},
		{
			title: '所属公司',
			width: 200,
			dataIndex: 'rootOrgName',
			render: (v, _, index) => {
				const text = v ?? '--'
				return <Typography.Text ellipsis={{ tooltip: text }}>{text}</Typography.Text>
			}
		},
		{
			title: '创建时间',
			width: 200,
			dataIndex: 'createdTime',
			render: (v, _, index) => {
				return v ? dayjs(v).format('YYYY-MM-DD HH:mm:ss') : '--'
			}
		}
	]
}

// 咨询单状态颜色
export const CONSULT_STATUS_COLOR: Record<string, string> = {
	待接单: '#F3B617',
	已接单: '#45AF2E',
	已完结: '#B0AEB9',
	已驳回: '#F03C3C',
	待提交: '#503FA6',
	答复中: '#503FA6',
	待确认: '#f3b715',
	待修改: '#F03C3C',
	已完结不涉及价格: '#B0AEB9',
	已完结不涉及下单: '#B0AEB9',
	待销售公司导入价格: '#F3B617',
	已完结不可接单: '#B0AEB9',
	['已完结-提供资料']: '#B0AEB9'
}
// 咨询单成品码申请状态颜色
export const CONSULT_SKUAPPLY_STATUS_COLOR: Record<string, string> = {
	待审批: '#F3B617',
	审批中: '#503FA6',
	已完结: '#45AF2E',
	已驳回: '#F03C3C'
}
// 咨询单项目状态颜色
export const CONSULT_PROJECT_STATUS_COLOR: Record<string, string> = {
	跟进中: '#503FA6',
	已中标: '#45AF2E',
	丢标: '#F03C3C',
	草稿: '#F3B617',
	审批中: '#503FA6',
	已驳回: '#F03C3C',
	已关闭: '#B0AEB9',
	已丢标: '#F03C3C',
	已完结: '#B0AEB9',
	已流标: '#F03C3C',
	已暂停: '#F3B617',
	已签单: '#45AF2E'
}

//  工程项目进展
export const PROJECT_PROCESS_STATUS_LIST: { label: string; value: number }[] = [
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

export const PROJECT_PROCESS_STATUS_MAP = PROJECT_PROCESS_STATUS_LIST.reduce<Record<string, string>>((prev, cur) => {
	prev[cur.value] = cur.label
	return prev
}, {})

export enum CONSULT_ORDER_TEMPLATE_TYPE {
	/** 大机组 */
	MACHINE = 1,
	/** 通用模板小机组 */
	COMMON = 2,
	/** 二类订单模板 */
	SECOND = 3,
	/** 备品备件模板*/
	SPARE_PARTS = 4
}

/** 咨询单来源 */
export enum CONSULT_SOURCE_TYPE {
	/** 全新发起 */
	NEW = 1,
	/** 产品选型 */
	PRODUCT_SELECT = 2
}

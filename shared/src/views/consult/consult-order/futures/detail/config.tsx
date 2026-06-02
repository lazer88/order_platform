import { deepCopy, DictHandler, toPrice } from '@/utils/common'
import { FormDatasColumns } from '../../../components/form-detail'
import type { ColumnsType, DataNode } from '@shared/deps/antd'
import { PARTICIPATIONMODEMAP, projectProgessDict } from '../config'
import { STRUCTURE } from '@/utils/dict.handler'
import FileShow from '@/components/file-show'
import { ConsultData, IFormConfigItem, IListConfigListItem, TModelOrlData } from './interface'
import { FormInstance, Schema, WidgetProps } from '@/components/form-render'
import { InputNumber, Space, Table, Typography, Popover } from '@shared/deps/antd'
import { SetState, useMemoizedFn } from '@shared/deps/ahooks'
import { Item as Columns } from './pricingReplies/interface'
import { REG_EXP } from '@/const'
import _ from '@shared/deps/lodash'
import { AllMaterialItem, CommodityItem, getOutMaterialColumns } from '../../../components/spare-parts-commodity/config'
import modeles from './index.module.scss'
import { getMaterialColumns } from './util'
import { IPackingMaterialItem } from './interface'
const keys =
	'oppty_project_type,consult_market_conditions,consult_fixed_or_variable_frequency,consult_product_type,consult_product_type,consult_adjustment_type'
const dict = await DictHandler(keys, { structure: STRUCTURE.OBJECT_MAP })

// 项目信息
const getProjectColumns = () => {
	const columns: FormDatasColumns = [
		{
			value: 'projectCode',
			label: '项目编号:',
			span: 8
		},
		{
			value: 'name',
			label: '项目名称:',
			span: 8
		},
		{
			value: 'participationMode',
			label: '总部参与方式:',
			span: 8,
			render: text => (text ? PARTICIPATIONMODEMAP[text].label : '')
		},
		{
			value: 'projectType',
			label: '项目类型:',
			span: 8,
			render: text => (text ? dict?.oppty_project_type?.[text] : '')
		},
		{
			value: 'contractUnit',
			label: '合同单位:',
			span: 8
		},
		{
			value: 'executiveSubject',
			label: '执行单位:',
			span: 8
		},
		{
			value: 'executiveSubjectContactName',
			label: '执行单位联系人:',
			span: 8
		},
		{
			value: 'executiveSubjectContactNo',
			label: '联系人手机号:',
			span: 8
		},
		{
			value: 'industryCategoryName',
			label: '行业大类:',
			span: 8
		},
		{
			value: 'industrySegmentationName',
			label: '行业细分:',
			span: 8
		},
		{
			value: 'projectUseName',
			label: '项目用途:',
			span: 8
		},
		{
			value: 'projectProgress',
			label: '工程项目进展:',
			span: 8,
			render: val => (val ? projectProgessDict[val] : '--')
		},
		{
			value: 'engineeringDescription',
			label: '工程详细说明:',
			span: 24
		},
		{
			value: 'estimatedAmount',
			label: '预计金额(万):',
			span: 24,
			render: (value: number) => {
				return value ? toPrice(value / 10000) : undefined
			}
		}
	]
	return columns
}
// 产品信息
const goodsColumns = (consultDetail: any) => {
	const diffMap = consultDetail?.diffMap ?? {}
	const columns: FormDatasColumns = [
		{
			value: 'categoryName',
			label: '产品系列:',
			span: 24,
			highlight: Boolean(diffMap?.categoryName),
			render: val => (val ? val : '--')
		},
		{
			value: 'model',
			label: '产品机型:',
			highlight: Boolean(diffMap?.model),
			span: 24
		}
	]
	return columns
}
const materialVOListColumns: ColumnsType<IPackingMaterialItem> = [
	{
		title: '序号',
		width: 60,
		render: (_, __, index) => index + 1
	},
	{
		title: '物料名称',
		width: 150,
		dataIndex: 'materialName'
	},
	{
		title: '物料编码',
		width: 120,
		dataIndex: 'materialCode',
		render: (text: string) => (text ? text : '--')
	},
	{
		title: '单位',
		width: 80,
		dataIndex: 'unit'
	},
	{
		title: '打包数量',
		dataIndex: 'quantity',
		width: 120,
		render: text => {
			return text ? text : '--'
		}
	},
	{
		title: '可打包数量',
		width: 120,
		dataIndex: 'availablePackQuantity',
		render: text => (text ? text : '0')
	}
]
// 咨询内容
const getConsultColumns = (consultDetail?: ConsultData) => {
	//templateType 1:大机组模板,2:通用模板,3:二类订单咨询,4:备品备件模板
	let { templateType } = consultDetail ?? {}
	let span = consultDetail?.historyDeliveryDetail ? 24 : 8
	const diffMap = consultDetail?.diffMap ?? {}

	const columns: FormDatasColumns = [
		...(templateType == 1
			? [
					{
						value: 'marketConditions',
						label: '咨询机型的市场情况:',
						span: span,
						highlight: Boolean(diffMap?.marketConditions),
						render: (text: string | number) => (text ? dict?.consult_market_conditions?.[text] : '')
					},
					{
						value: 'qty',
						label: '数量:',
						highlight: Boolean(diffMap?.qty),
						span: span
					},
					{
						value: 'fixedOrVariableFrequency',
						label: '定频或者变频:',
						highlight: Boolean(diffMap?.fixedOrVariableFrequency),
						span: span,
						render: (text: string | number) =>
							text ? dict?.consult_fixed_or_variable_frequency?.[text] : ''
					},
					{
						value: 'refrigerationConditions',
						highlight: Boolean(diffMap?.refrigerationConditions),
						label: '制冷工况:',
						span: span
					},
					{
						value: 'heatingConditions',
						highlight: Boolean(diffMap?.heatingConditions),
						label: '制热工况:',
						span: span
					},
					{
						value: 'envConditions',
						highlight: Boolean(diffMap?.envConditions),
						label: '环境工况:',
						span: span
					},
					{
						value: 'ambientTemperature',
						highlight: Boolean(diffMap?.ambientTemperature),
						label: '环境温度:',
						span: span
					},
					{
						value: 'isMandatoryFulfillmentItem',
						highlight: Boolean(diffMap?.isMandatoryFulfillmentItem),
						label: '是否有强制满足项:',
						span: span,
						render: (text: number) => (text !== null ? (text ? '是' : '否') : null)
					}
			  ]
			: [
					{
						value: 'nonstandardPointItemNameList',
						highlight: Boolean(diffMap?.nonstandardPointItemNameList),
						label: '非标点:',
						span: span,
						render: (text: any[]) => (text ? text.join(';') : '--')
					},
					{
						value: 'marketConditions',
						highlight: Boolean(diffMap?.marketConditions),
						label: '咨询机型的市场情况:',
						span: span,
						render: (text: string | number) => (text ? dict?.consult_market_conditions?.[text] : '')
					},
					{
						value: 'qty',
						highlight: Boolean(diffMap?.qty),
						label: '数量:',
						span: span
					},
					{
						value: 'usageEnvName',
						highlight: Boolean(diffMap?.usageEnvName),
						label: '水机使用情况:',
						span: span
					},
					{
						value: 'usageScenariosName',
						highlight: Boolean(diffMap?.usageScenariosName),
						label: '水机使用场合:',
						span: span
					},
					{
						value: 'corrosiveSubstancesName',
						highlight: Boolean(diffMap?.corrosiveSubstancesName),
						label: '可能存在的腐蚀物质:',
						span: span
					}
			  ]),
		{
			value: 'nonstandardPointExplain',
			label: '非标点说明:',
			highlight: Boolean(diffMap?.nonstandardPointExplain),
			span: 24
		},
		{
			value: 'file',
			label: '附件:',
			highlight: Boolean(diffMap?.file),
			span: 24,
			render: text =>
				text ? (
					<FileShow
						file={JSON.parse(text)?.map((v: { fileUrl: any; fileName: any }) => ({
							src: v.fileUrl,
							name: v.fileName
						}))}
						showNum={3}
					/>
				) : (
					''
				)
		},
		...(templateType == 4
			? [
					{
						value: 'financeQuotaCode',
						label: '关联报价单号:',
						highlight: Boolean(diffMap?.financeQuotaCode),
						span: span,
						render: (text: string) => (text ? text : '--')
					},
					{
						value: 'materialVOList',
						label: '待打包物料清单:',
						highlight: Boolean(diffMap?.materialVOList),
						span: 24,
						render: (arr: IPackingMaterialItem[]) => {
							// let { data: availablePackQuantityList } = arr?.[0]?.financeQuotationItemId
							// 	? await listSpareMaterialForConsult({
							// 			quotationId: arr?.[0]?.financeQuotationItemId
							// 	  })
							// 	: { data: [] }
							// console.log(arr, availablePackQuantityList)

							return (
								<Table
									dataSource={arr ? arr : []}
									columns={materialVOListColumns}
									pagination={false}
								></Table>
							)
						}
						// arr ?  : ''
					}
			  ]
			: [])
	]
	return columns
}

// 产品选型信息--描述组件配置
const productModelColumns = (
	checkEditPermission: Record<any, Record<any, { check: boolean; edit?: boolean }>>,
	type: string,
	toggleExpand: (record: CommodityItem) => void,
	satisfyReceiveCondition?: number,
	showType?: string,
	templateType?: number,
	expandedRowKeys?: React.Key[],
	setExpandedRowKeys?: (keys: React.Key[]) => void
) => {
	let showData = showType == 'see'
	const columns: FormDatasColumns = [
		{
			value: 'satisfyReceiveCondition',
			label: '厂内是否可以接单:',
			span: 8,
			hidden: showData ? false : !checkEditPermission['technicalReply'].longTermDevCycle.check,
			render(value, state) {
				// if (value === null || value === undefined) return null
				return value ? '是' : value === 0 ? '否' : null
			}
		},
		{
			value: 'dissatisfyConditionDescription',
			label: '不满足条件说明:',
			span: 8,
			hidden: showData ? false : !checkEditPermission['technicalReply'].longTermDevCycle.check,
			render(value, state) {
				if (value === null || state?.satisfyReceiveCondition === 1) return null
				return value
			}
		},
		...(satisfyReceiveCondition && templateType !== 4
			? [
					{
						value: 'productType',
						label: '产品类型:',
						span: 8,
						hidden: showData ? false : !checkEditPermission[type].productType.check,
						render: (text: string | number) => (text ? dict?.consult_product_type?.[text] : '')
					},
					{
						value: 'applicationModel',
						label: '申请型号:',
						hidden: showData ? false : !checkEditPermission[type].applicationModel.check,
						span: 8
					},
					{
						value: 'referenceModel',
						label: '参考型号:',
						span: 8,
						hidden: showData ? false : !checkEditPermission[type].referenceModel.check
					},
					{
						value: 'referenceModelMaterialCode',
						label: '参考型号物料编码:',
						hidden: showData ? false : !checkEditPermission[type].referenceModelMaterialCode.check,
						span: 8,
						render(value: string, state: any) {
							let arr = value?.split('/')
							return arr?.length > 1 ? arr?.[1] : arr?.[0]
						}
					},

					{
						value: 'series',
						label: '产品系列:',
						hidden: showData ? false : !checkEditPermission[type].series.check,
						span: 8
					},
					{
						value: 'selectionReportFile',
						label: '选型报告/参数表:',
						hidden: showData ? false : !checkEditPermission[type].selectionReportFile.check,
						span: 24,
						render: (text: string) => {
							try {
								return text ? (
									<FileShow
										file={JSON.parse(text)?.map((v: { fileUrl: any; fileName: any }) => ({
											src: v.fileUrl,
											name: v.fileName
										}))}
										showNum={3}
									/>
								) : (
									''
								)
							} catch (error) {
								return ''
							}
						}
					},
					{
						value: 'description',
						label: '说明:',
						hidden: showData ? false : !checkEditPermission[type].description.check,
						span: 24
					}
			  ]
			: templateType === 4 && satisfyReceiveCondition
			? [
					{
						value: 'description',
						label: '说明:',
						hidden: showData ? false : !checkEditPermission[type].description.check,
						span: 24
					},
					{
						value: 'selectionReportFile',
						label: '附件:',
						hidden: showData ? false : !checkEditPermission[type].selectionReportFile.check,
						span: 24,
						render: (text: string) => {
							try {
								return text ? (
									<FileShow
										file={JSON.parse(text)?.map((v: { fileUrl: any; fileName: any }) => ({
											src: v.fileUrl,
											name: v.fileName
										}))}
										showNum={3}
									/>
								) : (
									''
								)
							} catch (error) {
								return ''
							}
						}
					},
					{
						value: 'sparePartsCommodityList',
						label: '物料打包列表:',
						hidden: showData ? false : !checkEditPermission[type].sparePartsCommodityList.check,
						span: 24,
						render: (arr: CommodityItem[], state: any) => {
							console.log(arr)
							return (
								<Table
									className={modeles['out-material-table']}
									dataSource={arr?.map((v, index) => ({
										...v,
										key: (index + 1).toString(),
										qty: v.quantity
									}))}
									columns={getOutMaterialColumns({
										hasMaterial: Boolean(arr?.some(v => v.replyMaterialVOList?.length ?? 0 > 0)),
										expandedRowKeys: expandedRowKeys ?? [],
										del: () => {},
										toggleExpand,
										checkDuplicateModel: () => false,
										isDesc: true
									})}
									pagination={false}
									rowKey={r => r.key || ''}
									expandable={
										Boolean(arr?.some(v => v.replyMaterialVOList?.length ?? 0 > 0))
											? {
													expandedRowRender: (outRecord: CommodityItem, idx: number) => {
														console.log(outRecord)
														return (
															<div className={modeles['material-table']}>
																<Table
																	size="small"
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
			: [])
	]
	return columns
}
// 技术信息--描述组件配置
const technologylColumns = (
	checkEditPermission: Record<any, { check: boolean; edit?: boolean }>,
	consultDetail: any,
	showType?: string
) => {
	let showData = showType == 'see'
	let templateType=consultDetail?.templateType??0
	const columns: FormDatasColumns = [
		{
			value: 'isCompressorNonstandard',
			label: '压缩机是否非标:',
			span: 8,
			hidden: showData
				? false
				: !checkEditPermission['isCompressorNonstandard'].check || [2, 4].includes(templateType),
			render(value, state) {
				if (value === null || state?.satisfyReceiveCondition === 0) return null
				return value ? '是' : '否'
			}
		},
		{
			value: 'compressorNonstandardDesc',
			label: '压缩机非标描述:',
			span: 8,
			hidden: showData
				? false
				: !checkEditPermission['compressorNonstandardDesc'].check || [2, 4].includes(templateType),
			render(value, state) {
				if (value === null || state?.satisfyReceiveCondition === 0) return null
				return value
			}
		},
		{
			value: 'isInverterNonstandard',
			label: '变频器是否非标:',
			span: 8,
			hidden: showData
				? false
				: !checkEditPermission['isInverterNonstandard'].check || [2, 4].includes(templateType),
			render(value, state) {
				if (value === null || state?.satisfyReceiveCondition === 0) return null
				return value ? '是' : '否'
			}
		},
		{
			value: 'inverterNonstandardDesc',
			label: '变频器非标描述:',
			span: 8,
			hidden: showData
				? false
				: !checkEditPermission['inverterNonstandardDesc'].check || [2, 4].includes(templateType),
			render(value, state) {
				if (value === null || state?.satisfyReceiveCondition === 0) return null
				return value
			}
		},
		{
			value: 'isShellNonstandard',
			label: '壳管是否非标:',
			span: 8,
			hidden: showData
				? false
				: !checkEditPermission['isShellNonstandard'].check || [2, 4].includes(templateType),
			render(value, state) {
				if (value === null || state?.satisfyReceiveCondition === 0) return null
				return value ? '是' : '否'
			}
		},
		{
			value: 'shellNonstandardDesc',
			label: '壳管非标描述:',
			span: 8,
			hidden: showData
				? false
				: !checkEditPermission['shellNonstandardDesc'].check || [2, 4].includes(templateType),
			render(value, state) {
				if (value === null || state?.satisfyReceiveCondition === 0) return null
				return value
			}
		},
		{
			value: 'nonstandardDescription',
			label: '非标描述:',
			span: 24,
			hidden: showData
				? false
				: !checkEditPermission['nonstandardDescription'].check || [2].includes(templateType),
			render(value, state) {
				if (value === null || state?.satisfyReceiveCondition === 0) return null
				return value
			}
		},
		{
			value: 'longTermDevCycle',
			label: '长线物料开发周期:',
			span: 8,
			hidden: showData ? false : !checkEditPermission['longTermDevCycle'].check,
			render(value, state) {
				if (value === null || state?.satisfyReceiveCondition === 0) return null
				return value
			}
		},
		{
			value: 'graphicAndTextDevCycle',
			label: '图文明细开发周期:',
			span: 8,
			hidden: showData ? false : !checkEditPermission['graphicAndTextDevCycle'].check,
			render(value, state) {
				if (value === null || state?.satisfyReceiveCondition === 0) return null
				return value
			}
		}
	]
	return columns
}
const pricingRepliesColumns: ColumnsType<Columns> = [
	{
		width: 70,
		title: '序号',
		dataIndex: 'index',
		render: (value, record, index) => {
			return index + 1
		}
	},
	{
		title: '调整类型',
		dataIndex: 'type',
		width: 160,
		ellipsis: { showTitle: true },
		render: text => (text ? dict?.consult_adjustment_type?.[text] : '--')
	},
	{
		title: '生产用编码',
		dataIndex: 'code',
		width: 160,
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
		title: '型号/名称',
		dataIndex: 'modelOrName',
		width: 170,
		render: text => (text ? text : '--')
	},
	{
		title: '商品编码(顶层码)',
		dataIndex: 'commodityCode',
		width: 130,
		render: text => (text ? text : '--')
	},
	{
		title: '单位',
		dataIndex: 'unit',
		width: 100,
		render: text => (text ? text : '--')
	},
	{
		title: '数量',
		dataIndex: 'qty',
		width: 90
	}
]
// ·货期信息-核价物料信息
const pricingColumns = (checkEditPermission: Record<any, { check: boolean; edit?: boolean }>, consultDetail: any) => {
	const columns: FormDatasColumns = [
		{
			value: 'pricingReplies',
			label: '',
			hidden: !checkEditPermission['pricingReplies']?.check,
			span: 24,
			render: text => {
				return (
					<Table
						columns={pricingRepliesColumns}
						rowKey={(record: any) => record.key}
						dataSource={text ?? []}
					></Table>
				)
			}
		}
	]
	return columns
}

// 采购信息--描述组件配置
const procureColumns = (checkEditPermission: Record<any, { check: boolean; edit?: boolean }>, consultDetail: any) => {
	let templateType=consultDetail?.templateType??0
	const columns: FormDatasColumns = [
		{
			value: 'compressorProcurementCycle',
			label: '压缩机采购周期:',
			hidden: !checkEditPermission['compressorProcurementCycle'].check || [2, 4].includes(templateType),
			span: 8
		},
		{
			value: 'shellProcurementCycle',
			label: '壳管采购周期:',
			hidden: !checkEditPermission['shellProcurementCycle'].check || [2, 4].includes(templateType),
			span: 8
		},
		{
			value: 'inverterProcurementCycle',
			label: '变频器采购周期:',
			hidden: !checkEditPermission['inverterProcurementCycle'].check || [2, 4].includes(templateType),
			span: 8
		},
		{
			value: 'longTermProcurementCycle',
			label: '长线采购周期:',
			hidden: !checkEditPermission['longTermProcurementCycle'].check,
			span: 8
		}
	]
	return columns
}

// 生产信息--描述组件配置
const productColumns = (checkEditPermission: Record<any, { check: boolean; edit?: boolean }>, consultDetail: any) => {
	let templateType=consultDetail?.templateType??0
	const columns: FormDatasColumns = [
		{
			value: 'isCompressorStock',
			label: '压缩机是否有库存:',
			hidden: !checkEditPermission['isCompressorStock'].check || [2, 4].includes(templateType),
			span: 8,
			render(value, state) {
				if (value === null) return null
				return value ? '是' : '否'
			}
		},
		{
			value: 'compressorProductionDays',
			label: '压缩机的生产天数:',
			hidden: !checkEditPermission['compressorProductionDays'].check || [2, 4].includes(templateType),
			span: 8
		},
		{
			value: 'wholeMachineProductionCycle',
			label: '整机生产周期:',
			hidden: !checkEditPermission['wholeMachineProductionCycle'].check,
			span: 8
		}
	]
	return columns
}

//答复内容--描述组件配置
const replyColumns = (
	checkEditPermission: Record<any, { check: boolean; edit?: boolean }>,
	setDeliveryCycleEdit: SetState<{
		edit: boolean
		isError: boolean
		value?: number
	}>,
	deliveryCycleEdit: { edit: boolean; isError: boolean; value?: number },
	showType?: string
) => {
	let showData = showType == 'see'
	const columns: FormDatasColumns = [
		{
			value: 'deliveryCycle',
			label: '交货周期:',
			hidden: !checkEditPermission['deliveryCycle'].check,
			span: 16,
			render: (baseValue, state) => {
				if (checkEditPermission['deliveryCycle'].edit) {
					return (
						<div>
							{deliveryCycleEdit?.edit ? (
								<Space>
									<div style={{ position: 'relative' }}>
										<InputNumber
											value={deliveryCycleEdit.value}
											max={1000}
											onChange={e => {
												setDeliveryCycleEdit({
													value: Number(e),
													isError: deliveryCycleEdit?.value! < baseValue
												})
											}}
											status={deliveryCycleEdit?.value! < baseValue ? 'error' : ''}
										/>
										(接单日到发货日)
										{deliveryCycleEdit?.value! < baseValue ? (
											<span
												style={{
													position: 'absolute',
													bottom: '-25px',
													left: 0,
													width: '213px',
													color: '#ff4d4f'
												}}
											>
												交货周期只能增加，不能减少
											</span>
										) : (
											''
										)}
									</div>
									<Typography.Link
										onClick={() => {
											if (deliveryCycleEdit?.value! < baseValue) return
											setDeliveryCycleEdit({ edit: false })
										}}
									>
										完成
									</Typography.Link>
									<Typography.Link
										onClick={() =>
											setDeliveryCycleEdit({ edit: false, value: baseValue, isError: false })
										}
									>
										取消
									</Typography.Link>
								</Space>
							) : (
								<Space>
									<span>{deliveryCycleEdit.value}</span>
									<Typography.Link onClick={() => setDeliveryCycleEdit({ edit: true })}>
										修改
									</Typography.Link>
								</Space>
							)}
						</div>
					)
				} else {
					return <div>{baseValue ? baseValue : '待答复'} (接单日到发货日)</div>
				}
			}
		}
		// {
		// 	value: 'financialQuotation',
		// 	label: '财务询价结果单价（元）:',
		// 	hidden: !checkEditPermission['deliveryCycle'].check || consultType != 4,
		// 	span: 8,
		// 	render: txt => txt ?? '待报价'
		// }
	]
	return columns
}

// 单独的答复内容
const replyFormConfig = (
	checkEditPermission: Record<any, Record<any, { check: boolean; edit?: boolean }>>,
	type: string,
	consultDetail: any
) => {
	const schema: Schema = {
		type: 'object',
		labelCol: 9,
		fieldCol: 24,
		column: 3,
		labelWidth: 140,
		displayType: 'row',
		properties: {
			// financialQuotation: {
			// 	type: 'string',
			// 	title: '财务询价结果单价（元）',
			// 	readOnly: true,
			// 	hidden: !checkEditPermission[type].financialQuotation.check || consultDetail?.consultType != 4,
			// 	props: {
			// 		initialValue: '待报价'
			// 	}
			// },
			deliveryCycle: {
				type: 'string',
				hidden: !checkEditPermission[type].deliveryCycle.check,
				widget: 'deliveryCycleTxt',
				//  || !consultDetail?.deliveryReply?.deliveryCycle,
				title: '交货周期'
			}
		}
	}
	return schema
}

export const DeliveryCycleTxt = (props: WidgetProps) => {
	return <>{props?.value}（接单日到发货日）</>
}

/** 选型信息表单配置 */
const consultFormConfig = (
	checkEditPermission: Record<any, Record<any, { check: boolean; edit?: boolean }>>,
	type: string,
	satisfyReceiveCondition: number | undefined,
	setModelOrlData: SetState<TModelOrlData>,
	modelOrlData: TModelOrlData,
	consultDetail?: any
) => {
	const schema: Schema = {
		type: 'object',
		labelWidth: 140,
		fieldCol: 24,
		column: 3,
		displayType: 'row',
		properties: {
			satisfyReceiveCondition: {
				type: 'number',
				title: '厂内是否可以接单',
				placeholder: '请选择',
				// disabled: !checkEditPermission[type]?.satisfyReceiveCondition?.edit,
				disabled: !checkEditPermission['technicalReply'].longTermDevCycle.edit, // 没有satisfyReceiveCondition字段的配置，只能跟下面长线物料的可编辑字段进行绑定
				hidden: !checkEditPermission['technicalReply']?.longTermDevCycle?.check,
				rules: [{ required: true, message: '请选择' }],
				widget: 'select',
				default: 1,
				props: {
					options: [
						{ value: 1, label: '是' },
						{ value: 0, label: '否' }
					]
				}
			},
			dissatisfyConditionDescription: {
				type: 'string',
				title: '不满足条件说明',
				placeholder: '请输入（500字以内）',
				// disabled: !checkEditPermission[type].dissatisfyConditionDescription.edit,
				disabled: !checkEditPermission['technicalReply'].longTermDevCycle.edit, // 没有satisfyReceiveCondition字段的配置，只能跟下面长线物料的可编辑字段进行绑定
				hidden: `{{ ${!checkEditPermission['technicalReply'].longTermDevCycle.check} || ${
					satisfyReceiveCondition == 1
				} }}`,
				rules: [{ required: true, message: '请填写不满足条件说明' }],
				format: 'textarea',
				span: 16,
				max: 500
			},
			seatDom: {
				widget: 'seatDom',
				span: 16,
				hidden: satisfyReceiveCondition != 1
			},

			...(satisfyReceiveCondition && consultDetail?.templateType !== 4
				? {
						productType: {
							type: 'string',
							title: '产品类型',
							placeholder: '请选择',
							disabled: !checkEditPermission[type].productType.edit,
							hidden: !checkEditPermission[type].productType.check,
							rules: [{ required: Boolean(satisfyReceiveCondition), message: '请选择' }],
							props: {
								options: dict?.map?.consult_product_type
							}
						},
						applicationModel: {
							type: 'string',
							title: '申请型号',
							disabled: !checkEditPermission[type].applicationModel.edit,
							hidden: !checkEditPermission[type].applicationModel.check,
							rules: [
								{ required: Boolean(satisfyReceiveCondition), message: '' },
								{
									validator: (rule, value) => {
										if (!Boolean(satisfyReceiveCondition)) {
											return true
										}
										if (value === '') {
											throw Error('请输入申请型号')
										} else if (!REG_EXP[7].test(value)) {
											throw Error(
												'商品型号不能为空，只支持中英文，数字，标点符号、特殊符号、-、+、、罗马数字，中间可以有空格，且长度不得超过100个字符'
											)
										} else if (modelOrlData.submitApplicationModelErr) {
											throw Error(modelOrlData.submitApplicationModelErr)
										}

										return true
									}
								}
							],
							placeholder: '请输入',
							span: 16,
							widget: 'ProductType',
							props: {
								setModelOrlData,
								modelOrlData
							}
						},
						referenceModel: {
							type: 'string',
							title: '参考型号',
							disabled: !checkEditPermission[type].referenceModel.edit,
							hidden: !checkEditPermission[type].referenceModel.check,
							rules: [
								{ required: Boolean(satisfyReceiveCondition), message: '' },
								{
									validator: (rule, value) => {
										if (!Boolean(satisfyReceiveCondition)) {
											return true
										}
										if (value === '') {
											throw Error('请输入参考型号')
										} else if (!REG_EXP[7].test(value)) {
											throw Error('格式有误，请检查！')
										} else if (!modelOrlData.canSubmitReferenceModel) {
											throw Error('请选择参考型号')
										}
										return true
									}
								}
							],
							widget: 'ProductType',
							span: 16,
							props: {
								mode: 1,
								setModelOrlData,
								modelOrlData
							}
						},
						referenceModelMaterialCode: {
							type: 'string',
							title: '参考型号物料编码',
							disabled: !checkEditPermission[type].referenceModelMaterialCode.edit,
							hidden: !checkEditPermission[type].referenceModelMaterialCode.check,
							readOnly: true,
							placeholder: '请先选择参考型号'
						},
						series: {
							type: 'string',
							title: '产品系列',
							// readOnly: true,
							// disabled: !checkEditPermission[type].series.edit,
							disabled: true,
							hidden: !checkEditPermission[type].series.check,
							placeholder: '请先选择型号'
						},

						selectionReportFile: {
							type: 'array',
							title: '选型报告/参数表',
							rules: [{ required: Boolean(satisfyReceiveCondition), message: '请上传' }],
							disabled: !checkEditPermission[type].selectionReportFile.edit,
							hidden: !checkEditPermission[type].selectionReportFile.check,
							span: 10,
							widget: 'inlineUpload',
							props: {
								maxNum: 10,
								showDownload: true,
								// isTiled:true,
								singleMaxSize: 50,
								multiple: true,
								accept: '.pdf,.doc,.docx,.jpg,.jpeg,.png,.xls,.xlsx,.zip,.dwg,.rvt,.rfa,.PDF,.DOC,.DOCX,.JPG,.JPEG,.PNG,.XLS,.XLSX,.ZIP,.DWG,.RVT,.RFA'
							}
						},
						description: {
							type: 'string',
							title: '说明',
							format: 'textarea',
							disabled: !checkEditPermission[type].description.edit,
							hidden: !checkEditPermission[type].description.check,
							placeholder: '请输入',
							span: 24,
							props: {
								maxLength: 500
							}
						}
				  }
				: satisfyReceiveCondition && consultDetail?.templateType === 4
				? {
						description: {
							type: 'string',
							title: '说明',
							format: 'textarea',
							disabled: !checkEditPermission[type].description.edit,
							hidden: !checkEditPermission[type].description.check,
							placeholder: '请输入',
							span: 24,
							props: {
								maxLength: 500
							}
						},
						selectionReportFile: {
							type: 'array',
							title: '附件',
							rules: [{ required: Boolean(satisfyReceiveCondition), message: '请上传' }],
							disabled: !checkEditPermission[type].selectionReportFile.edit,
							hidden: !checkEditPermission[type].selectionReportFile.check,
							span: 10,
							widget: 'inlineUpload',
							props: {
								maxNum: 10,
								showDownload: true,
								// isTiled:true,
								singleMaxSize: 50,
								multiple: true,
								accept: '.pdf,.doc,.docx,.jpg,.jpeg,.png,.xls,.xlsx,.zip,.dwg,.rvt,.rfa,.PDF,.DOC,.DOCX,.JPG,.JPEG,.PNG,.XLS,.XLSX,.ZIP,.DWG,.RVT,.RFA'
							}
						},
						sparePartsCommodityList: {
							type: 'array',
							title: '商品列表', //备件商品信息
							disabled: !checkEditPermission[type].sparePartsCommodityList.edit,
							hidden: !checkEditPermission[type].sparePartsCommodityList.check,
							span: 24,
							widget: 'sparePartsCommodity',
							props: {
								allMaterialListProp: consultDetail?.materialVOList || []
								// checkMaterial: consultDetail?.partsCommodityVOList?.[0]?.isMaterialLink === 2
							}
						}
				  }
				: {
						selectionReportFile: {
							type: 'array',
							title: '选型报告/参数表',
							rules: [{ required: Boolean(satisfyReceiveCondition), message: '请上传' }],
							disabled: !checkEditPermission[type].selectionReportFile.edit,
							hidden: !checkEditPermission[type].selectionReportFile.check,
							span: 10,
							widget: 'inlineUpload',
							props: {
								maxNum: 10,
								showDownload: true,
								// isTiled:true,
								singleMaxSize: 50,
								multiple: true,
								accept: '.pdf,.doc,.docx,.jpg,.jpeg,.png,.xls,.xlsx,.zip,.dwg,.rvt,.rfa,.PDF,.DOC,.DOCX,.JPG,.JPEG,.PNG,.XLS,.XLSX,.ZIP,.DWG,.RVT,.RFA'
							}
						}
				  })
		}
	}
	return schema
}
const selectOptions = [
	{ value: 0, label: '否' },
	{ value: 1, label: '是' }
]
const comRule = (required: boolean = true) => {
	return [
		{
			required: required,
			message: ''
		},
		{
			validator: (_: any, value: any) => {
				if (!value && !required) return true
				if (/^[1-9]\d*$/.test(value)) {
					return true
				} else {
					return false
				}
			},
			message: '请输入正整数'
		}
	]
}
/** 货期信息-技术信息 */
const technologyFormConfig = (
	checkEditPermission: Record<any, Record<any, { check: boolean; edit?: boolean }>>,
	type: string,
	consultDetail: any,
	satisfyReceiveCondition?: number
) => {
	let templateType = consultDetail?.templateType

	const schema: Schema = {
		type: 'object',
		fieldCol: 24,
		labelWidth: 140,
		column: 2,
		displayType: 'row',
		properties: {
			isCompressorNonstandard: {
				type: 'string',
				title: '压缩机是否非标',
				placeholder: '请选择',
				disabled: !checkEditPermission[type].isCompressorNonstandard.edit,
				hidden: `{{${!checkEditPermission[type].isCompressorNonstandard.check} || ${[2, 4].includes(
					templateType
				)} || ${satisfyReceiveCondition != 1} }}`,
				rules: [{ required: true, message: '请选择' }],
				widget: 'select',
				default: 0,
				props: {
					options: selectOptions
				}
			},
			compressorNonstandardDesc: {
				type: 'string',
				title: '压缩机非标描述',
				format: 'textarea',
				max: 500,
				rules: [{ required: true, message: '请输入' }],
				placeholder: '请输入（500字以内）',
				disabled: !checkEditPermission[type].compressorNonstandardDesc.edit,
				hidden: `{{formData.isCompressorNonstandard!= 1 || ${!checkEditPermission[type]
					.compressorNonstandardDesc.check} || ${satisfyReceiveCondition != 1} }}`
			},
			isInverterNonstandard: {
				type: 'string',
				title: '变频器是否非标',
				widget: 'select',
				rules: [{ required: true, message: '请选择' }],
				disabled: !checkEditPermission[type].isInverterNonstandard.edit,
				hidden: `{{${
					!checkEditPermission[type].isInverterNonstandard.check || [2, 4].includes(templateType)
				} || ${satisfyReceiveCondition != 1} }}`,
				placeholder: '请选择',
				default: 0,
				props: {
					options: selectOptions
				}
			},
			inverterNonstandardDesc: {
				type: 'string',
				title: '变频器非标描述',
				format: 'textarea',
				max: 500,
				rules: [{ required: true, message: '请输入' }],
				placeholder: '请输入（500字以内）',
				disabled: !checkEditPermission[type].inverterNonstandardDesc.edit,
				hidden: `{{formData.isInverterNonstandard!=1 || ${!checkEditPermission[type].inverterNonstandardDesc
					.check} || ${satisfyReceiveCondition != 1}}}`
			},
			isShellNonstandard: {
				type: 'string',
				title: '壳管是否非标',
				widget: 'select',
				rules: [{ required: true, message: '请选择' }],
				placeholder: '请选择',
				disabled: !checkEditPermission[type].isShellNonstandard.edit,
				hidden: `{{${!checkEditPermission[type].isShellNonstandard.check || [2, 4].includes(templateType)} || ${
					satisfyReceiveCondition != 1
				} }}`,
				default: 0,
				props: {
					options: selectOptions
				}
			},
			shellNonstandardDesc: {
				type: 'string',
				title: '壳管非标描述',
				format: 'textarea',
				max: 500,
				rules: [{ required: true, message: '请输入' }],
				placeholder: '请输入（500字以内）',
				disabled: !checkEditPermission[type].shellNonstandardDesc.edit,
				hidden: `{{formData.isShellNonstandard!=1 || ${!checkEditPermission[type].shellNonstandardDesc
					.check} ||  ${satisfyReceiveCondition != 1}}}`
			},

			nonstandardDescription: {
				type: 'string',
				title: '非标描述',
				format: 'textarea',
				max: 500,
				disabled: !checkEditPermission[type].nonstandardDescription.edit,
				hidden: `{{${!checkEditPermission[type].nonstandardDescription.check || templateType == 2} || ${
					satisfyReceiveCondition != 1
				} }}`,
				placeholder: '请输入（500字以内）'
			},
			longTermDevCycle: {
				type: 'number',
				title: '长线物料开发周期',
				placeholder: '请输入天数',
				min: 1,
				max: 100,
				disabled: !checkEditPermission[type].longTermDevCycle.edit,
				hidden: `{{${!checkEditPermission[type].longTermDevCycle.check} || ${satisfyReceiveCondition != 1} }}`,
				rules: comRule()
			},
			graphicAndTextDevCycle: {
				type: 'number',
				title: '图文明细开发周期',
				min: 1,
				max: 100,
				disabled: !checkEditPermission[type].graphicAndTextDevCycle.edit,
				hidden: `{{${!checkEditPermission[type].graphicAndTextDevCycle.check} || ${
					satisfyReceiveCondition != 1
				} }}`,
				placeholder: '请输入天数',
				rules: comRule()
			}
		}
	}
	return schema
}

/** 货期信息-核价物料信息 */
const pricingFormConfig = (
	checkEditPermission: Record<any, Record<any, { check: boolean; edit?: boolean }>>,
	type: string,
	satisfyReceiveCondition?: number
) => {
	const schema: Schema = {
		type: 'object',
		fieldCol: 24,
		column: 1,
		displayType: 'row',
		properties: {
			pricingReplies: {
				type: 'array',
				widget: 'pricingRepliesDom',
				disabled: !checkEditPermission[type].pricingReplies.edit,
				rules: [{ required: Boolean(satisfyReceiveCondition), message: '请添加物料信息' }]
			}
		}
	}
	return schema
}

/** 货期信息-采购信息 */
const procureFormConfig = (
	checkEditPermission: Record<any, Record<any, { check: boolean; edit?: boolean }>>,
	type: string,
	templateType?: number //=1就是大机组 =2就是通用模版 4就是备品备件
) => {
	const schema: Schema = {
		type: 'object',
		labelCol: 8,
		fieldCol: 17,
		column: 2,
		displayType: 'row',
		properties: {
			compressorProcurementCycle: {
				type: 'number',
				title: '压缩机采购周期',
				placeholder: '请输入',
				rules: comRule(),
				disabled: !checkEditPermission[type].compressorProcurementCycle.edit,
				hidden:
					!checkEditPermission[type].compressorProcurementCycle.check || [2, 4].includes(templateType ?? 0),
				min: 1,
				max: 100
			},
			shellProcurementCycle: {
				type: 'number',
				title: '壳管采购周期',
				placeholder: '请输入',
				rules: comRule(),
				disabled: !checkEditPermission[type].shellProcurementCycle.edit,
				hidden: !checkEditPermission[type].shellProcurementCycle.check || [2, 4].includes(templateType ?? 0),
				min: 1,
				max: 100
			},
			inverterProcurementCycle: {
				type: 'number',
				title: '变频器采购周期',
				placeholder: '请输入',
				rules: comRule(),
				disabled: !checkEditPermission[type].inverterProcurementCycle.edit,
				hidden: !checkEditPermission[type].inverterProcurementCycle.check || [2, 4].includes(templateType ?? 0),
				min: 1,
				max: 100
			},
			longTermProcurementCycle: {
				type: 'number',
				title: '长线采购周期',
				placeholder: '请输入',
				rules: comRule(),
				disabled: !checkEditPermission[type].longTermProcurementCycle.edit,
				hidden: !checkEditPermission[type].longTermProcurementCycle.check || templateType === 1,
				min: 1,
				max: 100
			}
		}
	}
	return schema
}
/** 货期信息-生产信息 */
const productFormConfig = (
	checkEditPermission: Record<any, Record<any, { check: boolean; edit?: boolean }>>,
	type: string,
	consultDetail?: any //isMandatoryFulfillmentItem 有值就是大机组
) => {
	const schema: Schema = {
		type: 'object',
		labelCol: 8,
		fieldCol: 17,
		column: 2,
		displayType: 'row',
		properties: {
			isCompressorStock: {
				type: 'string',
				title: '压缩机是否有库存',
				widget: 'select',
				placeholder: '请选择',
				disabled: !checkEditPermission[type].isCompressorStock.edit,
				hidden:
					!checkEditPermission[type].isCompressorStock.check || [2, 4].includes(consultDetail?.templateType),
				rules: [{ required: true, message: '请选择' }],
				props: {
					options: selectOptions
				}
			},

			compressorProductionDays: {
				type: 'number',
				title: '压缩机的生产天数',
				placeholder: '请输入',
				rules: comRule(),
				hidden: `{{ formData.isCompressorStock === 1 || ${!checkEditPermission[type].compressorProductionDays
					.check} || ${[2, 4].includes(consultDetail?.templateType)} }}`,
				max: 100,
				min: 1
			},
			wholeMachineProductionCycle: {
				type: 'number',
				title: '生产周期',
				placeholder: '请输入',
				disabled: !checkEditPermission[type].wholeMachineProductionCycle.edit,
				hidden: !checkEditPermission[type].wholeMachineProductionCycle.check,
				rules: [
					...comRule([2, 4].includes(consultDetail?.templateType)),
					// {
					// 	validator: (_, value) => {
					// 		let { graphicAndTextDevCycle, longTermDevCycle } = consultDetail?.technicalReply ?? {}
					// 		let {
					// 			longTermProcurementCycle,
					// 			shellProcurementCycle,
					// 			inverterProcurementCycle,
					// 			compressorProcurementCycle
					// 		} = consultDetail?.procurementReply ?? {}
					// 		let max1 = Math.max(graphicAndTextDevCycle, longTermDevCycle)
					// 		let max2 = Math.max(
					// 			shellProcurementCycle,
					// 			inverterProcurementCycle,
					// 			compressorProcurementCycle
					// 		)
					// 		if (
					// 			[2, 4].includes(consultDetail?.templateType) &&
					// 			value < max1 + Number(longTermProcurementCycle)
					// 		) {
					// 			throw Error('生产周期不能小于max(长线物料开发周期,图文明细开发周期)和长线采购周期之和')
					// 		}
					// 		if (
					// 			consultDetail?.templateType === 1 &&
					// 			value < Number(max1+max2)
					// 		) {
					// 			throw Error('生产周期不能小于max(长线物料开发周期,图文明细开发周期)和max(压缩机采购周期,壳管采购周期,变频器采购周期)之和')
					// 		}
					// 		return true
					// 	}
					// }
				],
				min: 1,
				max: 100
			}
		}
	}
	return schema
}
interface ListProps {
	id: number | string
	name: string
	nickname: string
	type: number
	parentOrgIds: (number | string | undefined)[]
	disabled?: boolean
	userList?: Partial<ListProps>[]
	children?: Partial<ListProps>[]
}

type UserInfoHandler<T = DataNode> = (
	e: Partial<T>[],
	type?: number,
	parentOrgIds?: (number | string | undefined)[]
) => Partial<T>[]
const listHandle = (data: Partial<ListProps>[], canAssignOrgIds: string[]) => {
	const list: ListProps[] = []
	const getFilterHandler = (value: Partial<ListProps>) => {
		const list = canAssignOrgIds.map(Number)
		return (
			value.type === 1 &&
			(list.some(id => id === Number(value.id?.toString().replaceAll('_', ''))) ||
				value.parentOrgIds?.some(parentOrgId => list.some(id => parentOrgId === id)))
		)
	}
	const getFilterOrgIds = (list?: Partial<ListProps>[]): boolean | undefined => {
		return list?.some(item => {
			return getFilterHandler(item) || getFilterOrgIds(item.children)
		})
	}
	const getSponsorList: UserInfoHandler<ListProps> = (data, type = 1, parentOrgIds = []) => {
		return (
			data
				?.map(obj => {
					const label = obj.nickname ?? obj.name
					return {
						label,
						id: type === 1 ? `_${obj.id}` : obj.id,
						type,
						disabled: type !== 2,
						parentOrgIds,
						key: type === 1 ? `_${obj.id}` : obj.id,
						children: _.concat(
							getSponsorList(obj.userList ?? [], 2, [...(parentOrgIds ?? []), obj.id]),
							getSponsorList(obj.children ?? [], 1, [...(parentOrgIds ?? []), obj.id])
						)
					}
				}, [])
				.filter(item =>
					type === 1
						? item.children?.length && (getFilterHandler(item) || getFilterOrgIds(item.children))
						: item.parentOrgIds?.some(parentOrgId => canAssignOrgIds.some(id => parentOrgId === Number(id)))
				) ?? []
		)
	}
	const result = getSponsorList(data)

	return result
}

const areAllPropertiesEmpty = (obj: any) => {
	if (typeof obj !== 'object' || obj === null) {
		return true
	}

	return Object.values(obj).every(value => {
		if (value === null || value === undefined || value === '') {
			return true
		}
		if (Array.isArray(value) && value.length === 0) {
			return true
		}
		if (typeof value === 'object' && Object.keys(value).length === 0) {
			return true
		}
		return false
	})
}

export {
	getProjectColumns,
	goodsColumns,
	getConsultColumns,
	productModelColumns,
	replyColumns,
	consultFormConfig,
	technologyFormConfig,
	procureFormConfig,
	replyFormConfig,
	productFormConfig,
	pricingFormConfig,
	technologylColumns,
	procureColumns,
	productColumns,
	pricingColumns,
	listHandle,
	areAllPropertiesEmpty
}
export type { ListProps }

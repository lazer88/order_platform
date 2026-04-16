import { FormInstance, Schema } from '@/components/form-render'
import { FormDatasColumns } from '../../../components/form-detail'
import { Form, Input, InputNumber, Popconfirm, Popover, Space, Table, Typography } from '@shared/deps/antd'
import { ColumnsType } from '@shared/deps/antd'
import { ConsultData, THistoryColumns, TProductColumns } from './interface'
import FileShow from '@/components/file-show'
import { downloadFileFromUrl } from '@/utils/common'
import dayjs from '@shared/deps/dayjs'
import { TShowType } from '../interface'
const historyConsultColumns = (getConsultColumns?: (e: THistoryColumns) => void) => {
	const columns: ColumnsType<THistoryColumns> = [
		{
			width: 70,
			title: '序号',
			dataIndex: 'index',
			fixed: true,
			render: (value, record, index) => {
				return index + 1
			}
		},
		{
			title: '咨询子单号',
			dataIndex: 'itemCode',
			width: 160,
			ellipsis: { showTitle: true },
			render: (value, record) => {
				return (
					<Typography.Link onClick={() => getConsultColumns && getConsultColumns(record)}>
						{value}
					</Typography.Link>
				)
			}
		},
		{
			title: '咨询单号',
			dataIndex: 'code',
			width: 160,
			ellipsis: { showTitle: true },
			render: (value, record) => value ?? '--'
		},
		{
			title: '产品系列',
			dataIndex: 'categoryName',
			width: 150
		},
		{
			title: '创建时间',
			dataIndex: 'consultCreatedTime',
			width: 160,
			sorter: (a, b) => a.consultCreatedTime - b.consultCreatedTime,
			render: text => {
				return text ? dayjs(text).format('YYYY-MM-DD HH:mm:ss') : '--'
			}
		}
	]
	return columns
}
const templateUrl = [
	{
		url: 'https://yxythpt.oss-cn-shenzhen.aliyuncs.com/2025-06-04/c28adfa1643d4cfd852603ccd60ba572.柜机模板.docx',
		name: '柜机模板',
		fileName: '柜机模板.doc'
	},
	{
		url: 'https://yxythpt.oss-cn-shenzhen.aliyuncs.com/2026-03-09/e9e1fcc150d24444a7a0beddd9057867.组合柜模板.xlsx',
		name: '组合柜模板',
		fileName: '组合柜模板.xlsx'
	}
]
const getConsultColumns = (dict: any, checkHistory?: (e: THistoryColumns) => void, consultDetail?: any) => {
	const diffMap = consultDetail?.diffMap ?? {}
	const columns: FormDatasColumns = [
		{
			value: 'selectionChecklist',
			label: '选型自查表:',
			highlight: Boolean(diffMap?.selectionChecklist),
			span: 24,
			render: value => {
				return (
					<Space direction="horizontal">
						<div style={{ width: consultDetail?.historyDeliveryDetail ? '150px' : '350px' }}>
							<FileShow
								showNum={3}
								file={
									value
										? JSON.parse(value)?.map((v: { fileName: any; fileUrl: any }) => ({
												...v,
												name: v?.fileName,
												src: v?.fileUrl
										  }))
										: []
								}
							></FileShow>
						</div>
						{templateUrl.map((v, index) => {
							return (
								<Typography.Link
									key={index}
									onClick={() => {
										downloadFileFromUrl(v.url, v.fileName)
									}}
								>
									{v.name}
								</Typography.Link>
							)
						})}
					</Space>
				)
			}
		},
		{
			value: 'selectionNum',
			highlight: Boolean(diffMap?.selectionNum),
			label: '选型单号:',
			span: 24
		},
		{
			value: 'nonstandardPointExplain',
			highlight: Boolean(diffMap?.nonstandardPointExplain),
			label: '技术沟通记录:',
			span: 24
		},
		{
			value: 'file',
			highlight: Boolean(diffMap?.file),
			label: '其他附件:',
			span: 24,
			render: value => (
				<FileShow
					showNum={3}
					file={
						value
							? JSON.parse(value)?.map((v: { fileName: any; fileUrl: any }) => ({
									...v,
									name: v?.fileName,
									src: v?.fileUrl
							  }))
							: []
					}
				></FileShow>
			)
		},
		{
			value: 'urgentLevel',
			highlight: Boolean(diffMap?.urgentLevel),
			label: '紧急程度:',
			span: 12,
			render: value => (value ? dict?.consult_order_delivery_urgent_level[value] : '--')
		},
		{
			value: 'isRepeatConsult',
			highlight: Boolean(diffMap?.isRepeatConsult),
			label: '是否重复咨询:',
			span: 12,
			render: value => (value ? '是' : '否')
		},
		{
			value: 'changeDescription',
			highlight: Boolean(diffMap?.changeDescription),
			label: '变更说明:',
			span: 24
		},
		{
			value: 'itemHistoryConsultList',
			label: '历史咨询单号:',
			span: 24,
			hidden: !consultDetail?.isRepeatConsult,
			render: value => [
				<Table
					columns={historyConsultColumns(checkHistory)}
					rowKey={record => record?.id}
					dataSource={value ?? []}
					pagination={value?.length > 1 ? {} : false}
				></Table>
			]
		}
	]
	return columns
}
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
// 机组信息
const machineFormConfig = (
	checkEditPermission: Record<any, { check: boolean; edit?: boolean }>,
	machineForm: React.RefObject<FormInstance>
) => {
	const schema: Schema = {
		type: 'object',
		labelCol: 8,
		fieldCol: 17,
		column: 3,
		displayType: 'row',
		properties: {
			projectUnitQty: {
				type: 'number',
				title: '项目机组数量',
				placeholder: '请输入',
				disabled: !checkEditPermission.projectUnitQty.edit,
				hidden: !checkEditPermission.projectUnitQty.check,
				rules: [
					...comRule(),
					{
						validator: (_: any, value: any) => {
							let machineFormData = machineForm?.current?.getValues()
							if (
								machineFormData?.unitSpecificationQuantity &&
								value < machineFormData?.unitSpecificationQuantity
							) {
								return false
							}
							return true
						},
						message: '必须大于等于机组规格数量'
					}
				],
				max: 1000,
				min: 1
			},
			unitSpecificationQuantity: {
				type: 'number',
				title: '机组规格数量',
				placeholder: '请输入',
				rules: [
					...comRule(),
					{
						validator: (_: any, value: any) => {
							let machineFormData = machineForm?.current?.getValues()
							if (machineFormData?.projectUnitQty && value > machineFormData?.projectUnitQty) {
								return false
							}
							return true
						},
						message: '必须小于等于项目机组数量'
					}
				],
				disabled: !checkEditPermission.unitSpecificationQuantity.edit,
				hidden: `{{ ${!checkEditPermission.unitSpecificationQuantity.check} }}`,
				max: 1000,
				min: 1
			}
		}
	}
	return schema
}
// 机组信息--描述组件配置
const machineColumns = (checkEditPermission: Record<any, { check: boolean; edit?: boolean }>, consultDetail: any) => {
	const columns: FormDatasColumns = [
		{
			value: 'projectUnitQty',
			label: '项目机组数量:',
			hidden: !checkEditPermission['projectUnitQty'].check,
			span: 8
		},
		{
			value: 'unitSpecificationQuantity',
			label: '机组规格数量:',
			hidden: !checkEditPermission['unitSpecificationQuantity'].check,
			span: 8
		}
	]
	return columns
}
// 评分信息
const scoreFormConfig = (
	checkEditPermission: Record<any, { check: boolean; edit?: boolean }>,
	dict?: any,
	consultDetail?: ConsultData
) => {
	const schema: Schema = {
		type: 'object',
		labelCol: 8,
		fieldCol: 17,
		column: 3,
		displayType: 'row',
		properties: {
			selectionRating: {
				type: 'number',
				title: '选型评分',
				placeholder: '请输入',
				readOnly: !checkEditPermission?.selectionRating?.edit,
				disabled: !checkEditPermission.selectionRating.edit,
				hidden: !checkEditPermission.selectionRating.check,
				rules: comRule(),
				max: 100,
				min: 1
			},
			deductionPoints: {
				type: 'object',
				title: '扣分点',
				widget: 'select',
				required: true,
				placeholder: '请选择',
				readOnly: !checkEditPermission?.deductionPoints?.edit,
				disabled: !checkEditPermission.deductionPoints.edit,
				hidden: `{{ formData.selectionRating == 100 || !formData.selectionRating || ${!checkEditPermission
					.deductionPoints.check} }}`,
				props: {
					options: dict?.map?.consult_order_delivery_deduction_points ?? [],
					mode: 'multiple'
				}
			},
			otherDescription: {
				type: 'string',
				title: '扣分点-其他说明',
				required: true,
				placeholder: '请输入',
				readOnly: !checkEditPermission?.otherDescription?.edit,
				disabled: !checkEditPermission.otherDescription.edit,
				hidden:
					!checkEditPermission.otherDescription.check ||
					!consultDetail?.deliveryReply?.deductionPoints?.includes('6')
			},
			secondClassReplyOption: {
				type: 'number',
				title: '答复选项',
				widget: 'select',
				required: true,
				readOnly: !checkEditPermission?.secondClassReplyOption?.edit,
				placeholder: '请选择',
				disabled: !checkEditPermission?.secondClassReplyOption?.edit,
				hidden: !checkEditPermission?.secondClassReplyOption?.check,
				props: {
					options: dict?.map?.consult_second_class_reply_option ?? []
					// options: [
					// 	{ value: 1, label: '有非标' },
					// 	{ value: 2, label: '无非标' },
					// 	{ value: 3, label: '不涉及价格' },
					// ]
				}
			}
		}
	}
	return schema
}
// 评分信息--描述组件配置
const scoreColumns = (checkEditPermission: Record<any, { check: boolean; edit?: boolean }>, dict: any) => {
	const columns: FormDatasColumns = [
		{
			value: 'selectionRating',
			label: '选型评分:',
			hidden: !checkEditPermission['selectionRating'].check,
			span: 8
		},
		{
			value: 'deductionPoints',
			label: '扣分点:',
			hidden: !checkEditPermission['deductionPoints'].check,
			span: 8,
			render: value =>
				value
					? value?.map((v: string | number) => dict?.consult_order_delivery_deduction_points[v])?.join('，')
					: null
		},
		{
			value: 'otherDescription',
			label: '扣分点-其他说明:',
			hidden: !checkEditPermission['deductionPoints'].check,
			span: 8
		},
		{
			value: 'secondClassReplyOption',
			label: '答复选项:',
			hidden: !checkEditPermission['secondClassReplyOption'].check,
			span: 8,
			render: value => (value ? dict?.consult_second_class_reply_option[value] : null)
		}
	]
	return columns
}
const getFormItem = (index: number, keyName: string, min: number, max: number, initialValue?: string) => {
	return (
		<Form.Item
			name={[index, keyName]}
			rules={[
				{
					required: min !== 0,
					message: '请输入金额'
				},
				min === 0
					? {
							pattern: /^(([0-9]*)|(([0]\.\d{1,2}|[1-9][0-9]*\.\d{1,2})))$/,
							message: '请输入正确金额，精确到两位小数'
					  }
					: {
							pattern: /^(([1-9][0-9]*)|(([0]\.\d{1,2}|[1-9][0-9]*\.\d{1,2})))$/,
							message: '请输入正确金额，精确到两位小数'
					  },
				{
					validator: async (rule: any, value: any) => {
						if (value == null || value === '') return Promise.resolve(value)
						if (value * 1 > 10000000) {
							return Promise.reject(new Error('金额最大为10000000'))
						} else {
							return Promise.resolve(value)
						}
					}
				}
			]}
			initialValue={initialValue}
		>
			<InputNumber min={min} max={max} />
		</Form.Item>
	)
}
// 盾安产品列表
const productColumns = (
	checkEditPermission: Record<any, { check: boolean; edit?: boolean }>,
	delItem?: (index: number) => void,
	showType?: string,
	showTablePrice?: boolean,
	detail?: any
) => {
	console.log(checkEditPermission)

	let isAdjust = showType == 'adjust'
	const columns: ColumnsType<TProductColumns> = [
		{
			width: 70,
			title: '序号',
			dataIndex: 'index',
			render: (value, record, index) => {
				return (
					<div>
						{index + 1}
						<Form.Item noStyle name={[index, 'series']} initialValue={record.series}>
							<Input style={{ visibility: 'hidden', position: 'absolute' }} />
						</Form.Item>
						<Form.Item noStyle name={[index, 'deviceDetailId']} initialValue={record.deviceDetailId}>
							<Input style={{ visibility: 'hidden', position: 'absolute' }} />
						</Form.Item>
						<Form.Item
							noStyle
							name={[index, 'greeCommodityModel']}
							initialValue={record.greeCommodityModel}
						>
							<Input style={{ visibility: 'hidden', position: 'absolute' }} />
						</Form.Item>
						<Form.Item noStyle name={[index, 'deviceNum']} initialValue={record.deviceNum}>
							<Input style={{ visibility: 'hidden', position: 'absolute' }} />
						</Form.Item>
						<Form.Item noStyle name={[index, 'unitModel']} initialValue={record.unitModel}>
							<Input style={{ visibility: 'hidden', position: 'absolute' }} />
						</Form.Item>
						<Form.Item noStyle name={[index, 'productType']} initialValue={record.productType}>
							<Input style={{ visibility: 'hidden', position: 'absolute' }} />
						</Form.Item>
						<Form.Item noStyle name={[index, 'deliveryTime']} initialValue={record.deliveryTime}>
							<Input style={{ visibility: 'hidden', position: 'absolute' }} />
						</Form.Item>
						<Form.Item noStyle name={[index, 'ratedAirflow']} initialValue={record.ratedAirflow}>
							<Input style={{ visibility: 'hidden', position: 'absolute' }} />
						</Form.Item>
						<Form.Item noStyle name={[index, 'reviewNo']} initialValue={record.reviewNo}>
							<Input style={{ visibility: 'hidden', position: 'absolute' }} />
						</Form.Item>
						<Form.Item noStyle name={[index, 'quantity']} initialValue={record.quantity}>
							<Input style={{ visibility: 'hidden', position: 'absolute' }} />
						</Form.Item>
						<Form.Item noStyle name={[index, 'factoryForm']} initialValue={record.factoryForm}>
							<Input style={{ visibility: 'hidden', position: 'absolute' }} />
						</Form.Item>
						<Form.Item noStyle name={[index, 'unitPriceInclTax']} initialValue={record.unitPriceInclTax}>
							<Input style={{ visibility: 'hidden', position: 'absolute' }} />
						</Form.Item>
						<Form.Item
							noStyle
							name={[index, 'unitElectricalPriceInclTax']}
							initialValue={record.unitElectricalPriceInclTax}
						>
							<Input style={{ visibility: 'hidden', position: 'absolute' }} />
						</Form.Item>
						<Form.Item
							noStyle
							name={[index, 'unitSparePartsPriceInclTax']}
							initialValue={record.unitSparePartsPriceInclTax}
						>
							<Input style={{ visibility: 'hidden', position: 'absolute' }} />
						</Form.Item>
						<Form.Item
							noStyle
							name={[index, 'totalUnitPriceInclTax']}
							initialValue={record.totalUnitPriceInclTax}
						>
							<Input style={{ visibility: 'hidden', position: 'absolute' }} />
						</Form.Item>
						<Form.Item noStyle name={[index, 'subtotalInclTax']} initialValue={record.subtotalInclTax}>
							<Input style={{ visibility: 'hidden', position: 'absolute' }} />
						</Form.Item>
						<Form.Item
							noStyle
							name={[index, 'assemblyFeeTotalInclTax']}
							initialValue={record.assemblyFeeTotalInclTax}
						>
							<Input style={{ visibility: 'hidden', position: 'absolute' }} />
						</Form.Item>
					</div>
				)
			}
		},
		...(showType == 'approval' && checkEditPermission.importDeviceDetailButton.edit
			? [
					{
						title: '操作',
						width: 100,
						render: (value: any, record: any, index: number) => {
							return (
								<Popconfirm title="确认取消?" onConfirm={() => delItem && delItem(index)}>
									<Typography.Link type="danger">删除</Typography.Link>
								</Popconfirm>
							)
						}
					}
			  ]
			: []),
		{
			title: '机组名称（系列）',
			width: 160,
			dataIndex: 'series',
			ellipsis: { showTitle: true },
			render: value => {
				return value ? (
					<Popover content={value} placement="topLeft">
						{value}
					</Popover>
				) : (
					'/'
				)
			}
		},
		{
			title: '设备编号',
			width: 140,
			dataIndex: 'deviceNum',
			ellipsis: { showTitle: true },
			render: value => {
				return value ? (
					<Popover content={value} placement="topLeft">
						{value}
					</Popover>
				) : (
					'/'
				)
			}
		},
		{
			title: '机组型号',
			width: 140,
			dataIndex: 'unitModel',
			ellipsis: { showTitle: true },
			render: value => {
				return value ? (
					<Popover content={value} placement="topLeft">
						{value}
					</Popover>
				) : (
					'/'
				)
			}
		},
		{
			title: '产品类型',
			width: 140,
			dataIndex: 'productType',
			render: value => (
				<span style={{ fontWeight: 'bold', color: value == 1 ? '#45AF2E' : value == 2 ? '#F1761C' : '#000' }}>
					{!value ? '/' : value == 1 ? '标准' : '非标'}
				</span>
			)
		},
		{
			title: '货期（天）',
			width: 140,
			dataIndex: 'deliveryTime',
			render: value => value ?? '/'
		},
		{
			title: '额定风量（m³/h)',
			width: 140,
			dataIndex: 'ratedAirflow',
			render: value => value ?? '/'
		},
		{
			title: '数量',
			width: 140,
			dataIndex: 'quantity',
			key: 'quantity',
			render: value => value ?? '/'
		},
		{
			title: '出厂形式',
			width: 140,
			dataIndex: 'factoryForm',
			render: value => (value ? value : '/')
		},
		...(showTablePrice && detail?.invisibleFieldTags
			? [
					...(checkEditPermission?.unitPriceInclTax?.check &&
					!detail?.invisibleFieldTags?.includes('unitPriceInclTax')
						? [
								{
									title: '机组价格（含税）元/台',
									width: 140,
									dataIndex: 'unitPriceInclTax',
									render: (text: string, record: any, index: number) => {
										return checkEditPermission?.unitPriceInclTax?.edit || isAdjust
											? getFormItem(index, 'unitPriceInclTax', 0, 10000000, text)
											: text
									}
								}
						  ]
						: []),
					...(checkEditPermission?.unitElectricalPriceInclTax?.check &&
					!detail?.invisibleFieldTags?.includes('unitElectricalPriceInclTax')
						? [
								{
									title: '电气价格（含税）元/台',
									width: 140,
									dataIndex: 'unitElectricalPriceInclTax',
									render: (text: string, record: any, index: number) => {
										return checkEditPermission?.unitElectricalPriceInclTax?.edit || isAdjust
											? getFormItem(index, 'unitElectricalPriceInclTax', 0, 10000000, text)
											: text
									}
								}
						  ]
						: []),
					...(checkEditPermission?.unitSparePartsPriceInclTax?.check &&
					!detail?.invisibleFieldTags?.includes('unitSparePartsPriceInclTax')
						? [
								{
									title: '散件拼装费（含税）',
									width: 140,
									dataIndex: 'unitSparePartsPriceInclTax',
									render: (text: string, record: any, index: number) => {
										return checkEditPermission?.unitSparePartsPriceInclTax?.edit || isAdjust
											? getFormItem(index, 'unitSparePartsPriceInclTax', 0, 10000000, text)
											: text
									}
								}
						  ]
						: []),
					...(checkEditPermission?.totalUnitPriceInclTax?.check &&
					!detail?.invisibleFieldTags?.includes('totalUnitPriceInclTax')
						? [
								{
									title: '机组汇总单价（含税）元/台',
									width: 140,
									dataIndex: 'totalUnitPriceInclTax',
									render: (text: string, record: any, index: number) => {
										return checkEditPermission?.totalUnitPriceInclTax?.edit || isAdjust
											? getFormItem(index, 'totalUnitPriceInclTax', 0, 1000000000, text)
											: text
									}
								}
						  ]
						: []),
					...(checkEditPermission?.subtotalInclTax?.check &&
					!detail?.invisibleFieldTags?.includes('subtotalInclTax')
						? [
								{
									title: '小计（含税）元',
									width: 140,
									dataIndex: 'subtotalInclTax',
									key: 'subtotalInclTax',
									render: (text: string, record: any, index: number) => {
										return checkEditPermission?.subtotalInclTax?.edit || isAdjust
											? getFormItem(index, 'subtotalInclTax', 0, 1000000000, text)
											: text
									}
								}
						  ]
						: []),
					...(checkEditPermission?.assemblyFeeTotalInclTax?.check &&
					!detail?.invisibleFieldTags?.includes('assemblyFeeTotalInclTax')
						? [
								{
									title: '拼装费总价（含税）元',
									width: 140,
									dataIndex: 'assemblyFeeTotalInclTax',
									key: 'assemblyFeeTotalInclTax',
									render: (text: string, record: any, index: number) => {
										return checkEditPermission?.assemblyFeeTotalInclTax?.edit || isAdjust
											? getFormItem(index, 'assemblyFeeTotalInclTax', 0, 10000000, text)
											: text
									}
								}
						  ]
						: [])
			  ]
			: []),
		...(detail?.replyDeviceDetailsVO?.deviceDetailVOList?.findIndex((v: { factoryPrice: any }) => v.factoryPrice) >
			-1 ||
		(checkEditPermission?.factoryPrice?.check && !isAdjust && !detail?.invisibleFieldTags?.includes('factoryPrice'))
			? [
					{
						title: '出厂价（元/台）',
						width: 140,
						dataIndex: 'factoryPrice',
						render: (value: number | string) => value ?? '/'
					}
			  ]
			: [])
	]
	return columns
}
// 盾安产品其他信息
const productFormConfig = (checkEditPermission: Record<any, { check: boolean; edit?: boolean }>) => {
	const schema: Schema = {
		type: 'object',
		labelCol: 8,
		fieldCol: 17,
		column: 2,
		displayType: 'row',
		properties: {
			requestValidityPeriod: {
				type: 'number',
				title: '询价单的有效期（月）',
				placeholder: '请输入',
				required: true,
				disabled: !checkEditPermission.requestValidityPeriod.edit,
				hidden: !checkEditPermission.requestValidityPeriod.check,
				extra: '自输出之日起',
				rules: comRule(),
				max: 1000,
				min: 1
			},
			quoteIncludesTax: {
				type: 'number',
				title: '本报价单含税',
				required: true,
				placeholder: '请选择',
				disabled: !checkEditPermission.quoteIncludesTax.edit,
				hidden: !checkEditPermission.quoteIncludesTax.check,
				extra: '含简易包装费、运费；',
				// rules: comRule(),
				max: 100,
				min: 0,
				props: {
					precision: 2,
					addonAfter: '%'
				}
			},
			additionalNotes: {
				type: 'string',
				widget: 'textArea',
				title: '补充说明',
				max: 500,
				placeholder: '请输入',
				disabled: !checkEditPermission.additionalNotes.edit,
				hidden: !checkEditPermission.additionalNotes.check
			}
		}
	}
	return schema
}
const ortherFormColumns = (checkEditPermission: Record<any, { check: boolean; edit?: boolean }>) => {
	const columns: FormDatasColumns = [
		{
			value: 'requestValidityPeriod',
			label: '询价单的有效期（月）:',
			hidden: !checkEditPermission['requestValidityPeriod'].check,
			span: 12,
			render: value => (value ? value + ' 自输出之日起' : null)
		},
		{
			value: 'quoteIncludesTax',
			label: '本报价单含税:',
			hidden: !checkEditPermission['quoteIncludesTax'].check,
			span: 12,
			render: value => (value ? value + '% ' + ' 含简易包装费、运费；' : null)
		},
		{
			value: 'additionalNotes',
			label: '补充说明:',
			hidden: !checkEditPermission['additionalNotes'].check,
			span: 24
		}
	]
	return columns
}
export {
	getConsultColumns,
	machineFormConfig,
	machineColumns,
	scoreFormConfig,
	scoreColumns,
	productColumns,
	productFormConfig,
	ortherFormColumns
}

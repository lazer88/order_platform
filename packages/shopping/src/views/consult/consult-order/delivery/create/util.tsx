import {
	getConsultWaterMachineUsageEnvCorrosive,
	getNonStandardPoint,
	getOrderMachineType,
	getWWaterMachineUsage,
	getWaterMachineUsageEnvironment
} from '@/api/consult/order-fob'
import { CONSULT_ORDER_TEMPLATE_TYPE, CONSULT_SOURCE_TYPE } from '../order-delivery/config'
import { DELIVERY_CREATE_FORM_LIST_NAME } from './config'
import { IFormConfigItem, IOrderHistoryConsultListItem } from '../order-delivery/interface'
import { Col, Form, Input, InputNumber, Row, Select, Switch } from '@shared/deps/antd'
import InlineUpload from '@/components/form-render/widgets/inline-upload'
import { get, isFunction, pick } from '@shared/deps/lodash'
import React from '@shared/deps/react'
import ProductSelect from './components/product-select'
import ProductType from '../../../consult-technology/other/components/product-type'
import { cx } from '@shared/deps'
import Styles from './index.module.scss'
import { ICategoryListItem, IConsultDeliveryVOListItem, IOrderDeliveryReplyVO } from '@/interface/consult-order'
import HistoryOrderTable from './components/history-order-table'
import QuoteSelect from './components/quote-select'
import PackingMaterial from './components/packing-material'
import { IPackingMaterialItem } from './components/packing-material/config'
import { getListSpareMaterialForConsult } from '@/api/consult/order'

const FormInlineUploadAdapter = (props: any) => {
	const form = Form.useFormInstance()
	const setValueByPath = (path: string | string[], value: any) => {
		form.setFieldValue(path, value)
		if (value) {
			form.setFields([{ name: path, errors: [] }])
		}
	}
	const getFieldError = (path: string | string[]) => {
		return form.getFieldError(path)
	}
	return (
		<InlineUpload
			addons={{
				dataPath: props.dataPath,
				setValueByPath: setValueByPath,
				getFieldError: getFieldError
			}}
			isTiled={true}
			{...props}
		/>
	)
}

const FORM_WIDGET: Record<string, any> = {
	input: <Input />,
	select: <Select />,
	switch: <Switch />,
	number: <InputNumber />,
	textarea: <Input.TextArea />,
	file: <FormInlineUploadAdapter singleMaxSize={50} maxNum={10} singleDocumentMaxSize={50} allMaxSize={500} />,
	productSelect: <ProductSelect />,
	productType: <ProductType />,
	historyTable: <HistoryOrderTable />,
	quoteSelect: <QuoteSelect />,
	packingMaterial: <PackingMaterial idx={0} />
}

const changeFileToJson = (file?: any[]) => {
	return file
		? JSON.stringify(
				file?.map((u: any) => ({
					fileUrl: u.src,
					fileName: u.name,
					size: u.size
				}))
		  )
		: undefined
}

const changeJsonFileToArray = (jsonFile: string) => {
	let file = []
	try {
		file = JSON.parse(jsonFile)
		if (Array.isArray(file)) {
			file = file.map(i => ({
				name: i.fileName,
				src: i.fileUrl,
				size: i.size
			}))
		}
	} catch (e) {}
	return file
}

export const handleDeliverySubmitData = (props: {
	values: any
	projectDetail?: any
	consultType?: number
	sourceId?: number
	deliveryReplyData?: IOrderDeliveryReplyVO
	isReConsult?: boolean
	isSpareParts?: boolean
}) => {
	const { values, projectDetail, consultType, deliveryReplyData, isReConsult, isSpareParts } = props
	console.log('values', values)
	const sourceId = props.sourceId ?? values?.sourceId
	let params: any = {
		code: values.code,
		id: values.id,
		engineeringDescription: values.engineeringDescription,
		opptyProjectId: projectDetail?.id,
		correspondingBusinessDept: projectDetail?.correspondingBusinessDept, // 业务部门id
		sourceId, // 产品选型咨询单id
		consultType, // 3 货期咨询，4 货期+价格
		sourceType: sourceId ? CONSULT_SOURCE_TYPE.PRODUCT_SELECT : CONSULT_SOURCE_TYPE.NEW, // 1:全新发起,2:产品选型
		relationId: isReConsult ? values.relationId : undefined // 再次咨询或者再次咨询编辑需要带上
	}
	let deliveryItemId: any // 产品回复信息只有一条，所以可以直接赋值
	let ItemList = values[DELIVERY_CREATE_FORM_LIST_NAME]?.map((i: any) => {
		deliveryItemId = i.deliveryItemId
		const commonData = {
			deliveryItemId: i.deliveryItemId,
			code: i.code,
			categoryId: i.category?.value,
			model: i.model?.label ? i.model?.label : i.model?.value,
			file: changeFileToJson(i.file),
			commodityId: i.model?.label ? i.model?.value : undefined,
			templateType: i.machineType
		}
		if (i.machineType === CONSULT_ORDER_TEMPLATE_TYPE.MACHINE) {
			return {
				...commonData,
				marketConditions: i.marketConditions,
				qty: i.qty,
				nonstandardPointExplain: i.nonstandardPointExplain,
				ambientTemperature: i.ambientTemperature,
				envConditions: i.envConditions,
				fixedOrVariableFrequency: i.fixedOrVariableFrequency,
				heatingConditions: i.heatingConditions,
				isMandatoryFulfillmentItem: i.isMandatoryFulfillmentItem,
				refrigerationConditions: i.refrigerationConditions,
				selectionReportFile: !sourceId ? changeFileToJson(i.selectionReportFile) : undefined
			}
		} else if (i.machineType === CONSULT_ORDER_TEMPLATE_TYPE.COMMON) {
			return {
				...commonData,
				nonstandardPointItemId: i.nonstandardPointItemId?.join(','),
				corrosiveSubstances: i.corrosiveSubstances,
				marketConditions: i.marketConditions,
				nonstandardPointExplain: i.nonstandardPointExplain,
				usageEnv: i.usageEnv,
				usageScenarios: i.usageScenarios,
				qty: i.qty,
				selectionReportFile: !sourceId ? changeFileToJson(i.selectionReportFile) : undefined
			}
		} else if (i.machineType === CONSULT_ORDER_TEMPLATE_TYPE.SECOND) {
			return {
				...commonData,
				isRepeatConsult: i.isRepeatConsult ? 1 : 0,
				selectionChecklist: changeFileToJson(i.selectionChecklist),
				itemHistoryConsultList: i.isRepeatConsult
					? i.itemHistoryConsultList?.map((v: IOrderHistoryConsultListItem) => {
							return {
								consultOrderDeliveryId: v.consultOrderDeliveryId ?? v.id,
								consultOrderDeliveryItem: v.consultOrderDeliveryItem
							}
					  })
					: undefined,

				...pick(i, ['selectionNum', 'urgentLevel', 'nonstandardPointExplain', 'changeDescription'])
			}
		} else if (i.machineType === CONSULT_ORDER_TEMPLATE_TYPE.SPARE_PARTS) {
			return {
				...commonData,
				nonstandardPointExplain: i.nonstandardPointExplain,
				consultMaterialList: i?.packingMaterialList.map((item: IPackingMaterialItem) => ({
					...item,
					id: null,
					consultOrderDeliveryId: i.deliveryItemId,
					consultOrderDeliveryItemId: item.deliveryItemId,
					financeQuotationItemId: i.quoteId?.id,
					financeQuotationPriceListId: item.id,
					materialCode: item.materialCode,
					materialName: item.materialName,
					quantity: item.packingQuantity,
					unit: item.materialUnit
				}))
			}
		}
	})
	params = {
		...params,
		commonTemplateItemList: isSpareParts ? undefined : ItemList,
		sparePartsTemplateItemList: isSpareParts ? ItemList : undefined
	}
	if (!!sourceId && deliveryReplyData) {
		params.technologyReply = {
			...deliveryReplyData,
			consultOrderDeliveryItemId: deliveryItemId,
			consultOrderDeliveryId: values.id
		}
	}
	console.log('params', params)
	return params
}

// 处理接收到的数据
export const handleReceiveDeliveryConsultData = async (
	consultDeliveryItemVOList: IConsultDeliveryVOListItem[],
	cateOptions: ICategoryListItem,
	consultType?: 'reConsult',
	sourceId?: number // 用于是否禁用新增，复制，类目选择
) => {
	// 不存在的需要重新获取
	const categoryIds = consultDeliveryItemVOList?.filter(i => !i.templateType).map(i => i.categoryId)
	let categoryMap: any = {}
	if (categoryIds?.length) {
		categoryMap = await getCategoryMachineType(categoryIds)
	}
	const consultList: any[] = []
	const standPointData: any = {}
	const envUsageOptionsMap: any = {}
	const envCorrosiveOptionsMap: any = {}
	for await (let item of consultDeliveryItemVOList) {
		const machineType = item.templateType ?? CONSULT_ORDER_TEMPLATE_TYPE.COMMON
		categoryMap[item.categoryId] = machineType
		const categoryName = findLastLevelName(cateOptions as any, item.categoryId)

		const params: any = {
			...item,
			code: consultType === 'reConsult' ? undefined : item.code,
			deliveryItemId: consultType === 'reConsult' ? undefined : item.deliveryItemId, // 再次咨询不要模板id
			file: changeJsonFileToArray(item.file), // 通用文件
			selectionChecklist: changeJsonFileToArray(item.selectionChecklist), // 二类订单文件
			selectionReportFile: changeJsonFileToArray(item.selectionReportFile), // sourceId不存在的时候
			model: item.model
				? {
						label: item.commodityId ? item.model : undefined,
						value: item.commodityId ? item.commodityId : item.model
				  }
				: undefined,
			category: {
				label: categoryName,
				value: item.categoryId
			},
			qty: item.qty ? item.qty : undefined,
			nonstandardPointItemId: item.nonstandardPointItemId
				? item.nonstandardPointItemId?.split(',').map(i => Number(i))
				: undefined,
			machineType,
			marketConditions: item.marketConditions?.toString(),
			fixedOrVariableFrequency: item.fixedOrVariableFrequency?.toString(),
			sourceId // 用于是否禁用新增，复制，类目选择
		}
		if (machineType === CONSULT_ORDER_TEMPLATE_TYPE.SECOND) {
			params.urgentLevel = params.urgentLevel || undefined // 紧急程度为0的时候不显示
			params.isRepeatConsult = !!item.isRepeatConsult
			if (item.isRepeatConsult && params.itemHistoryConsultList) {
				params.itemHistoryConsultList = params.itemHistoryConsultList.map((v: any) => {
					return {
						...v,
						consultOrderDeliveryItem: consultType === 'reConsult' ? undefined : v.consultOrderDeliveryItem,
						id: v.consultOrderDeliveryId,
						createdTime: v.consultCreatedTime
					}
				})
			}
		}
		if (machineType === CONSULT_ORDER_TEMPLATE_TYPE.COMMON) {
			if (!standPointData[item.categoryId]) {
				const nonStandardData = await getStandardPoint(item.categoryId)
				standPointData[item.categoryId] = nonStandardData
			}
			if (item.usageEnv && !envUsageOptionsMap[item.usageEnv]) {
				const nonStandardData = await getWaterMachineUse(item.usageEnv)
				envUsageOptionsMap[item.usageEnv] = nonStandardData
			}
			if (item.usageScenarios && !envCorrosiveOptionsMap[item.usageScenarios]) {
				const nonStandardData = await getWaterMachineCorrosive(item.usageScenarios)
				envCorrosiveOptionsMap[item.usageScenarios] = nonStandardData
			}
		}
		if (machineType === CONSULT_ORDER_TEMPLATE_TYPE.SPARE_PARTS) {
			let { data: availablePackQuantityList } = item?.financeQuotaId
				? await getListSpareMaterialForConsult({
						quotationId: item?.financeQuotaId
				  })
				: { data: [] }
			console.log('availablePackQuantityList', availablePackQuantityList)
			params.quoteId = {
				code: item.financeQuotaCode || 'test',
				id: item.financeQuotaId,
				isEdit: true
			}
			params.packingMaterialList = item.materialVOList?.map(item => ({
				...item,
				materialUnit: item.unit,
				packingQuantity: item.quantity,
				availablePackQuantity:
					availablePackQuantityList?.find((i: { id: number }) => i.id === item.financeQuotationPriceListId)
						?.availablePackQuantity || 0
			}))
		}
		consultList.push(params)
	}
	console.log('consultList', consultList)
	return {
		categoryMap,
		consultList,
		standPointData,
		envUsageOptionsMap,
		envCorrosiveOptionsMap
	}
}

// 获取类目模板类型
export const getCategoryMachineType = async (ids: number[]) => {
	const res = await getOrderMachineType(ids)
	if (res.data) {
		const machineTypeMap: Record<string, CONSULT_ORDER_TEMPLATE_TYPE> = {}
		res.data.forEach(item => {
			machineTypeMap[item.categoryId] = item.machineType
		})
		return machineTypeMap
	}
}

export const getWaterMachineUsageEnv = async () => {
	const res = await getWaterMachineUsageEnvironment()
	if (res.data) {
		const envInfoOpts = res.data.map(i => {
			return {
				label: i.name,
				value: i.id
			}
		})
		return envInfoOpts
	}
}

export const getWaterMachineUse = async (envId: any) => {
	const res = await getWWaterMachineUsage(envId)
	if (res.data) {
		const usageInfoOpts = res.data.map(i => {
			return {
				label: i.name,
				value: i.id
			}
		})
		return usageInfoOpts
	}
}

export const getWaterMachineCorrosive = async (usageId: any) => {
	const res = await getConsultWaterMachineUsageEnvCorrosive(usageId)
	if (res.data) {
		const corrosiveInfoOpts = res.data.map(i => {
			return {
				label: i.name,
				value: i.id
			}
		})
		return corrosiveInfoOpts
	}
}

// 获取非标点
export const getStandardPoint = async (categoryId: any) => {
	if (!categoryId) {
		return []
	}
	const res = await getNonStandardPoint(categoryId)
	if (res.data) {
		const opts = res.data.map(item => {
			return {
				deliveryPeriod: item.deliveryPeriod,
				label: item.name,
				value: item.id
			}
		})
		return [
			...opts,
			{
				label: '其他',
				value: -1
			}
		]
	}
}

export const genConfigFormItem = (configList: IFormConfigItem[], idx?: number) => {
	return (
		<Row gutter={4}>
			{configList.map(item => {
				const dataPath = idx !== undefined ? [DELIVERY_CREATE_FORM_LIST_NAME, idx, item.key] : item.key
				const widget = FORM_WIDGET[item.widget] ?? <Input />
				const formProps = item.formProps ?? {}
				const onChange = isFunction(item.props?.onChange)
					? (v: any) => item.props?.onChange(v, dataPath)
					: undefined
				let Comp: any = React.cloneElement(widget, {
					...(item.props ?? {}),
					onChange,
					dataPath
				})
				const content = (
					<Col key={item.key} span={item.span ?? 24}>
						<Form.Item
							{...formProps}
							className={cx({
								[Styles['form-item-spread']]: item.spread
							})}
							required={item.required as boolean}
							label={item.label}
							name={idx !== undefined ? [idx, item.key] : item.key}
							rules={item.rules}
						>
							{Comp}
						</Form.Item>
					</Col>
				)

				if (item.shouldUpdate) {
					const key = item.shouldUpdate.key
					let keyDataPath: any
					if (Array.isArray(key)) {
						keyDataPath = key.map(keyItem => {
							return idx !== undefined ? [DELIVERY_CREATE_FORM_LIST_NAME, idx, keyItem] : [keyItem]
						})
					} else {
						keyDataPath = idx !== undefined ? [DELIVERY_CREATE_FORM_LIST_NAME, idx, key] : [key]
					}
					return (
						<Form.Item
							noStyle
							shouldUpdate={(prevValues, curValues) => {
								if (Array.isArray(key)) {
									return key.some((_: string, idx) => {
										const path = keyDataPath[idx]
										return get(prevValues, [...path]) !== get(curValues, [...path])
									})
								}
								return get(prevValues, [...keyDataPath]) !== get(curValues, [...keyDataPath])
							}}
						>
							{({ getFieldValue }) => {
								let value: any = {}
								if (Array.isArray(key)) {
									key.map((keyItem, idx) => {
										const path = keyDataPath[idx]
										value[keyItem] = getFieldValue(path)
									})
								} else {
									value = getFieldValue(keyDataPath)
								}
								if (item.shouldUpdate) {
									const options = isFunction(item.props?.options)
										? item.props?.options(value)
										: item.props?.options
									const disabled = isFunction(item.props?.disabled)
										? item.props?.disabled(value)
										: item.props?.disabled
									Comp = React.cloneElement(widget, {
										...(item.props ?? {}),
										disabled,
										options,
										dataPath,
										idx,
										onChange
									})
								}
								return (
									<Col key={item.key} span={item.span ?? 24}>
										<Form.Item
											{...formProps}
											className={cx({
												[Styles['form-item-spread']]: item.spread
											})}
											required={isFunction(item.required) ? item.required(value) : item.required}
											hidden={isFunction(item.hidden) ? item.hidden(value) : item.hidden}
											rules={item.rules}
											label={item.label}
											name={idx !== undefined ? [idx, item.key] : item.key}
										>
											{Comp}
										</Form.Item>
									</Col>
								)
							}}
						</Form.Item>
					)
				}
				return (
					<>
						{item.blockSpread ? <Col span={24} /> : null}
						{content}
					</>
				)
			})}
		</Row>
	)
}

// 通过Id找到树的最后一级
export const findLastLevelName = (treeData: ICategoryListItem, id: number) => {
	const find: any = (treeData: ICategoryListItem[], id: number) => {
		for (const item of treeData) {
			if (item.id === id) {
				return item.name
			}
			if (item.children?.length) {
				const res = find(item.children, id)
				if (res) {
					return `${item.name}/${res}`
				}
			}
		}
	}
	return find(treeData, id)
}

const map = ['零', '一', '二', '三', '四', '五', '六', '七', '八', '九']

const units = ['', '十', '百', '千']

// 数字转中文
export const numberToZhDict = (num: number) => {
	//  四位四位的进行分割
	const parts = num
		.toString()
		.replace(/(?=(\d{4})+$)/g, ',')
		.split(',')
		.filter(Boolean)

	const bigUnits = ['', '万', '亿']
	let result = ''
	for (let i = 0; i < parts.length; i++) {
		const p = parts[i]
		const c = _transform(p)
		const u = bigUnits[parts.length - i - 1]
		if (c === '') {
			result += '零'
			continue
		}
		result += c + u
	}
	result = _handleZero(result)
	return result
}

// 把连续的零给去掉 合并为1个零  当零在末尾的时候去掉
function _handleZero(str: string) {
	return str.replace(/零+/g, '零').replace(/零$/, '')
}

function _transform(n: any) {
	let result = ''
	for (let i = 0; i < n.length; i++) {
		const c = map[n[i]]
		let u = units[n.length - i - 1]
		if (c === '零') {
			u = ''
		}
		result += c + u
	}
	result = _handleZero(result)
	return result
}

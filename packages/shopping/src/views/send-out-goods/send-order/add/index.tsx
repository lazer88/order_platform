import useNavigate from '@/hooks/use-navigate'
import useLocation from '@/hooks/use-location'
import FormRender, { FormInstance } from '@/components/form-render'
import { BASE_PATH, toPath, stripPath } from '@/const'
import { useEffect, useMemo, useRef, useState } from '@shared/deps/react'
import { addSchema2, CHOOSE_PRICE_TYPE_ENUM, dict, getAddSchema, POSTAGE_RESULT } from './config'
import TitleBar from '@/components/title-bar'
import DeliveryDetails from './components/delivery-info'
import modules from './index.module.scss'
import { Button, Descriptions, Form, Modal, RadioChangeEvent, Spin, message } from '@shared/deps/antd'
import { ICommodityInfo, ICommodityTableItem, IFailTableItem, IMount } from './interface'
import { useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import ScrollBar from 'react-custom-scrollbars'

import {
	createDeliver,
	getDeliveryEditCommodity,
	getEditDeliver,
	getSelectedExternalWarehouseCommodityListForEditEcho,
	updateDeliver
} from '@/api/send-out-goods/send-order/add'
import dayjs from '@shared/deps/dayjs'
import { StoreState } from '@/store'
import { useSelector } from 'react-redux'
import ConfirmModal, { ConfirmProps } from '@/components/confirm-modal'
import SubmitFail from './components/submit-fail'
import reactBus from '@/utils/react-bus'
import {
	calculateAmount,
	filterDuplicateObjects,
	getDeliveryType,
	getStock,
	roundToNearestQuarterHour,
	setDeliveryMethodOptions,
	setDirectFileDisplay,
	validateWpCommodityDeliveryType,
	verifyCommodityRebateType,
	verifyPostageRegion
} from './until'
import { getCurrentTime } from '@/api/utils'
import Template from '@/components/template'
import ResultModal from '@/components/result-modal'
import RejectReasonBth from './components/reject-reason-bth'
import SubmitFooter from './components/submit-footer'
import DuplicateCommodity from './components/duplicate-commodity'
import CommodityList from './components/commodity-list/commodity-list'

const MECHANICAL_ELECTRICAL_DELIVERY_TYPES = ['1', '2', '3', '6']

const normalizeRelatedEchoFields = (item: ICommodityTableItem): ICommodityTableItem => ({
	...item,
	relatedContractInfoId: item.relatedContractInfoId,
	relatedContractCode: item.relatedContractNo,
	relatedContractCompanyCode: item.relatedCompanyNo,
	relatedQuotationPriceCode: item.quotationPriceCode,
	relatedQuotationUnshippedQty: item.quotationCommodityUnshippedQty,
	relatedQuotationCommodityModel: item.quotationCommodityModel,
	relatedQuotationCommodityCode: item.quotationCommodityCode,
	relatedQuotationProductionCode: item.quotationProductionCode,
	relatedFinanceQuotationVersion: item.relatedFinanceQuotationVersion,
	relatedFinanceQuotationId: item.relatedFinanceQuotationId,
	relatedFinanceQuotationPriceListId: item.relatedFinanceQuotationPriceListId
})

const isMechanicalElectricalCompany = (channelOutletsId?: number | string) => {
	if (!channelOutletsId) return false
	const channelId = String(channelOutletsId)
	return (dict.map.order_customer_name ?? []).some(
		(item: { value?: number | string }) => String(item?.value ?? '') === channelId
	)
}

const Index = () => {
	const formRef = useRef<FormInstance>(null)
	const footFormRef = useRef<FormInstance>(null)
	const contentRef = useRef<HTMLDivElement>(null)
	const [submitLoading, setSubmitLoading] = useState(false)
	const { user } = useSelector((store: StoreState) => store.counter)
	const [mount, setAmount] = useState<IMount>({
		payableAmount: 0,
		nums: 0,
		rows: 0,
		isLastPayNode: true
	})
	const { state } = useLocation()
	const navigate = useNavigate()
	//  编辑提交时需要的参数
	const [editParams, setEditParams] = useSetState<{
		code: string
		consigneeInfoId: number
	}>({
		consigneeInfoId: 0,
		code: ''
	})
	const [commodityInfo, setCommodityInfo] = useSetState<ICommodityInfo>({
		productLine: 0,
		commodityData: [],
		customerName: '',
		customerArchivesId: 0,
		customerSource: 0,
		channelOutletsId: 0,
		partnerCode: '',
		isMechanicalElectricalCompany: false
	})

	const [createdName, setCreatedName] = useState(user.nickname ?? '')
	const [form] = Form.useForm()
	const [modalData, setModalData] = useSetState<ConfirmProps>({ visible: false, title: '', description: '' })
	const [failData, setFailData] = useSetState<{
		visible: boolean
		data: IFailTableItem[]
		footer: JSX.Element[]
	}>({
		visible: false,
		data: [],
		footer: [
			<Button type="primary" onClick={() => setFailData({ visible: false })}>
				确定
			</Button>
		]
	})
	const [resultModalData, setResultModalData] = useState<any>({ visible: false })
	const [configTypeMethod, setConfigTypeMethod] = useState<Record<string, string[]>>({}) //  不同配送类型下的配送方式
	const [codeMap, setCodeMap] = useState<{ key: string; requestedShipmentQty: number; notShippedQtySum: number }[]>(
		[]
	)
	const [loading, setLoading] = useState(false)
	const [rejectInfo, setRejectInfo] = useState({ deliveryStatus: 0, rejectReason: '' })
	const [duplicateModal, setDuplicateModal] = useState<{ open: boolean; failData: ICommodityTableItem[] }>({
		open: false,
		failData: []
	})
	const errorDeliveryTypeColumns = [
		{ title: '订单号', dataIndex: 'orderInfoCode', key: 'orderInfoCode' },
		{ title: '商品型号', dataIndex: 'commodityModel', key: 'commodityModel' },
		{ title: '失败原因', dataIndex: 'failReason', key: 'failReason' }
	]
	// 编辑时候的orderType，传入选择商品里面，且不能更改orderType类型
	const [editOrderType, setEditOrderType] = useState<number>()

	const openErrorDeliveryTypeModal = useMemoizedFn((failList: any[], msg?: string) => {
		setResultModalData({
			visible: true,
			title: '操作失败',
			single: true,
			warnMsg: msg,
			tableColumns: errorDeliveryTypeColumns,
			failList,
			width: 800,
			onOk: () => setResultModalData({ visible: false })
		})
	})

	useEffect(() => {
		if (state?.deliveryId) {
			getEdit()
		} else if (state?.source === 'monthlyPlan') {
			getDefaultDate()
		} else {
			//  发货单列表创建发货单
			getDeliveryTypeConfig()
			getDefaultDate()
		}
	}, [])

	//  获取默认时间
	const getDefaultDate = () => {
		getCurrentTime().then(val => {
			const time = val || new Date().valueOf()
			footFormRef.current?.setValues({
				planDeliveryTime: time ? dayjs(time).format('YYYY-MM-DD') : ''
			})
			formRef.current?.setValues({
				pickupTime: time ? dayjs(roundToNearestQuarterHour(time)).format('YYYY-MM-DD HH:mm') : ''
			})
		})
	}

	// 编辑发货单回填
	const getEdit = useMemoizedFn(() => {
		getEditDeliver(state?.deliveryId)
			.then(async ({ data }) => {
				setLoading(true)
				const {
					id,
					orderConsigneeInfoDTO,
					hideFlag,
					productLine,
					customerName,
					customerArchivesId,
					customerSource,
					channelOutletsId,
					createdName,
					deliveryInfoType,
					code,
					contractInfoId,
					deliveryStatus,
					rejectReason
				} = data
				setEditParams({
					consigneeInfoId: orderConsigneeInfoDTO.id,
					code: code
				})
				setRejectInfo({ rejectReason, deliveryStatus })
				//  这里回显接口数据字段和收货人信息的接口字段不一致,需要转化
				const deliveryEdit = {
					...orderConsigneeInfoDTO,
					downtownName: orderConsigneeInfoDTO?.areaName,
					downtownCode: orderConsigneeInfoDTO?.areaCode,
					addressType: orderConsigneeInfoDTO?.deliveryType
				}
				let editData: { data: ICommodityTableItem[] } = { data: [] }
				//  外仓提货调这个接口获取商品明细
				if (orderConsigneeInfoDTO?.deliveryType === '6') {
					editData = await getSelectedExternalWarehouseCommodityListForEditEcho({
						orderDeliveryInfoId: state?.deliveryId,
						productLine: productLine,
						customerSource: customerSource,
						externalWarehouseCode: orderConsigneeInfoDTO.externalWarehouseCode,
						...(customerSource === 1
							? { channelOutletsId: channelOutletsId }
							: { customerArchivesId: customerArchivesId })
					})
				} else {
					editData = await getDeliveryEditCommodity(state?.deliveryId)
				}
				let editCommodityData: ICommodityTableItem[] = (editData?.data ?? []).map(
					normalizeRelatedEchoFields
				)
				//  价格类型回显数据处理
				editCommodityData = editCommodityData.map(i => {
					let val = ''
					let priceRebateId = undefined
					// 基准价
					if (i?.commodityPriceType === 1) {
						val = `${CHOOSE_PRICE_TYPE_ENUM.BASIC}_${i?.specifiedPriceId ?? ''}`
					} else if (i?.priceApplicationPriceListId) {
						// 价格申请单
						val = `${CHOOSE_PRICE_TYPE_ENUM.PRICEAPPLY}_${i?.priceApplicationPriceListId}`
					} else if (i?.specifiedPriceId) {
						if (Number(i.commodityPriceType) === 4) {
							// 返利价
							val = `${CHOOSE_PRICE_TYPE_ENUM.REBATE}_${i?.specifiedPriceId}`
							priceRebateId = i?.specifiedPriceId
						} else {
							// 指定价
							val = `${CHOOSE_PRICE_TYPE_ENUM.DESIGNATED}_${i?.specifiedPriceId}`
						}
					}
					return { ...i, customizeType: val, priceRebateId }
				})
				editCommodityData = await getStock(editCommodityData)
				setCommodityInfo({
					id: id,
					isOperate: hideFlag,
					productLine: productLine,
					commodityData: editCommodityData,
					customerName: customerName,
					customerArchivesId: customerArchivesId,
					customerSource: customerSource,
					channelOutletsId: channelOutletsId,
					deliveryInfoType: deliveryInfoType,
					contractInfoId: contractInfoId,
					isMechanicalElectricalCompany: isMechanicalElectricalCompany(channelOutletsId)
				})
				//  外仓提货编辑时，需要把返回的外仓仓库处理成options数组给到提货基地表单项，用于回填数据
				if (orderConsigneeInfoDTO.deliveryType === '6') {
					formRef.current?.setSchemaByPath('warehouseCode', {
						props: {
							options: [
								...[
									{
										label: orderConsigneeInfoDTO.externalWarehouseName,
										value: orderConsigneeInfoDTO.externalWarehouseCode
									}
								]
							]
						}
					})
				}

				//  外仓单禁选配送类型
				if (deliveryInfoType === 2) {
					formRef.current?.setSchemaByPath('deliveryType', {
						disabled: deliveryInfoType === 2
					})
				}

				// 自提函文件
				const selfPickupFile = JSON.parse(orderConsigneeInfoDTO?.selfPickupFile)?.map(
					(i: { fileName: string; fileUrl: string }) => {
						return { name: i.fileName, src: i.fileUrl }
					}
				)
				//  直发函文件
				const directFile = JSON.parse(orderConsigneeInfoDTO?.directFile)?.map(
					(i: { fileName: string; fileUrl: string }) => {
						return { name: i.fileName, src: i.fileUrl }
					}
				)
				setCreatedName(createdName)

				formRef.current?.setValues({
					deliveryMethod: orderConsigneeInfoDTO?.deliveryMethod,
					deliveryType: orderConsigneeInfoDTO?.deliveryType?.toString(),
					deliveryDetails: [deliveryEdit],
					pickupTime: orderConsigneeInfoDTO?.pickupTime
						? dayjs(orderConsigneeInfoDTO?.pickupTime).format('YYYY-MM-DD HH:mm')
						: '',
					warehouseCode:
						orderConsigneeInfoDTO.deliveryType === '6'
							? orderConsigneeInfoDTO.externalWarehouseCode
							: orderConsigneeInfoDTO.warehouseCode,
					selfPickupFile: selfPickupFile,
					directFile: directFile
				})
				form.setFieldsValue({
					commodityDetails: editCommodityData
				})
				setEditOrderType(editCommodityData[0].orderType)
				footFormRef.current?.setValues({
					planDeliveryTime: dayjs(data.plannedDeliveryTime).format('YYYY-MM-DD')
				})

				//  是否展示自提函
				setDirectFileDisplay(
					orderConsigneeInfoDTO?.deliveryType?.toString(),
					editCommodityData[0].orderType,
					formRef,
					contractInfoId
				)

				//  获取配送类型配置选项
				getDeliveryTypeConfig({
					customerArchivesId: customerArchivesId,
					orderInfoId: editCommodityData[0].orderInfoId,
					supplier: editCommodityData[0].supplier,
					orderType: editCommodityData[0].orderType,
					hasNetBatch: editCommodityData.some((item: any) => item.orderSource === 2)
				})
				getPayableAmount()
			})
			.finally(() => {
				setLoading(false)
			})
	})

	//  获取配送类型
	const getDeliveryTypeConfig = useMemoizedFn(
		(commodityObj?: { customerArchivesId: number; orderInfoId: number; supplier: number; orderType: number; hasNetBatch?: boolean }) => {
			const paramsObj = {
				customerArchivesId: commodityObj?.customerArchivesId || void 0,
				orderInfoId: commodityObj?.orderInfoId || void 0,
				supplier: commodityObj?.supplier || void 0,
			}
			getDeliveryType(paramsObj, formRef, state, setModalData, setConfigTypeMethod, commodityObj?.orderType, commodityObj?.hasNetBatch)
		}
	)

	//  获取支付总额，总行数件数
	const getTotalMount = useMemoizedFn(
		(
			payableAmount: number | string, //  支付总额
			nums: number, //  总件数
			rows: number, //  总行数
			isLastPayNode: boolean | string //  支付节点提示
		) => {
			setAmount({ payableAmount, nums, rows, isLastPayNode })
		}
	)

	const getData = useMemoizedFn((result: any) => {
		const [baseForm, footForm, commodityForm] = result
		const shouldSubmitRelatedQuotation =
			commodityInfo.isMechanicalElectricalCompany === true &&
			MECHANICAL_ELECTRICAL_DELIVERY_TYPES.includes(String(baseForm.deliveryType))
		let orderDeliveryInfoDetailDTOList = []
		if (baseForm.deliveryType === '6') {
			//  外仓提货
			orderDeliveryInfoDetailDTOList = commodityForm.commodityDetails.map((i: ICommodityTableItem) => {
				const obj = {
					externalWarehouseDeliveryDetailCode: i.deliveryInfoDetailCode,
					orderInfoId: i.orderInfoId, //  订单id
					specifiedPriceId: i.specifiedPriceId, //  指定价价格表id
					quotationPriceListId: i.quotationPriceListId,
					priceApplicationId: i.priceApplicationId, //  价格申请单id
					priceApplicationPriceListId: i.priceApplicationPriceListId, //  价格申请-价格清单id
					commodityQty: i.commodityQty, //  申请数量
					commodityModel: i.commodityModel, //  商品型号
					supplier: i.supplier, //  供货方
					orderInfoCode: i.orderInfoCode,
					orderInfoLineCode: i.code,
					orderInfoLineId: i.id,
					commodityId: i.commodityId,
					commodityCode: i.commodityCode,
					nodeId: i.nodeId,
					commodityPrice: i.commodityPrice,
					nodeCode: i.nodeCode,
					actualPaymentPrice: i.isShowPriceTypeOptions === true ? i.commodityPrice : i.actualPaymentPrice, //  实付价格
					commodityPriceType: i.commodityPriceType, //  价格类型
					priceRelationId: i.priceRelationId, //  返利价格表明细id
					sceneType: i?.sceneType,
					purchaseCode: i?.purchaseCode,
					commodityPriceRelationVersion: i?.commodityPriceRelationVersion,
					priceApplicationVersion: i?.priceApplicationVersion,
					priceVersion: i?.priceVersion,
					...(shouldSubmitRelatedQuotation
						? {
							relatedContractInfoId: i.relatedContractInfoId,
							relatedFinanceQuotationId: i.relatedFinanceQuotationId,
							relatedFinanceQuotationPriceListId: i.relatedFinanceQuotationPriceListId,
							relatedFinanceQuotationVersion: i.relatedFinanceQuotationVersion
						}
						: {}),
					...(state?.deliveryId
						? {
							...(i.externalWarehouseDeliveryDetailCode
								? { id: i.deliveryInfoDetailId, code: i.deliveryInfoDetailCode }
								: {}), //  编辑时有externalWarehouseDeliveryDetailCode(旧数据，外仓提货的数据)才传id,code,如果没有这个字段说明是新数据，就不用传id和code
							orderDeliveryInfoId: state?.deliveryId,
							orderDeliveryInfoCode: i.orderDeliveryInfoCode,
							externalWarehouseDeliveryDetailCode: i.externalWarehouseDeliveryDetailCode //  编辑时，如果选择了回显的商品明细才有externalWarehouseDeliveryDetailCode，才传这个，重新选择其他商品没有externalWarehouseDeliveryDetailCode就传deliveryInfoDetailCode
								? i.externalWarehouseDeliveryDetailCode
								: i.deliveryInfoDetailCode
						}
						: {})
				}
				return obj
			})
		} else {
			orderDeliveryInfoDetailDTOList = commodityForm.commodityDetails.map((i: ICommodityTableItem) => {
				const obj = {
					orderInfoLineCode: i.code,
					orderInfoLineId: i.id,
					priceApplicationPriceListId: i.priceApplicationPriceListId,
					orderInfoId: i.orderInfoId,
					commodityQty: i.commodityQty,
					commodityPrice: i.commodityPrice,
					nodeId: i.nodeId,
					priceApplicationId: i.priceApplicationId,
					commodityCode: i.commodityCode,
					supplier: i.supplier,
					displayName: i.displayName,
					commoditySpecifications: i.commoditySpecifications,
					productionCodeId: i.productionCodeId,
					productionCode: i.productionCode,
					quotationPriceListId: i.quotationPriceListId,
					specifiedPriceId: i.specifiedPriceId,
					commodityId: i.commodityId,
					commodityModel: i.commodityModel,
					orderInfoCode: i.orderInfoCode,
					orderMonthPlanId: i.orderMonthPlanId,
					actualPaymentPrice: i.isShowPriceTypeOptions === true ? i.commodityPrice : i.actualPaymentPrice, //  实付价格
					commodityPriceType: i.commodityPriceType,
					purchasePrice: i.purchasePrice,
					priceRelationId: i.priceRelationId, //  返利价格表明细id
					sceneType: i?.sceneType,
					purchaseCode: i?.purchaseCode,
					commodityPriceRelationVersion: i?.commodityPriceRelationVersion,
					priceApplicationVersion: i?.priceApplicationVersion,
					priceVersion: i?.priceVersion,
					...(shouldSubmitRelatedQuotation
						? {
							relatedContractInfoId: i.relatedContractInfoId,
							relatedFinanceQuotationId: i.relatedFinanceQuotationId,
							relatedFinanceQuotationPriceListId: i.relatedFinanceQuotationPriceListId,
							relatedFinanceQuotationVersion: i.relatedFinanceQuotationVersion
						}
						: {}),
					//  编辑时发货单明细需要将deliveryInfoDetailId存入id中,发货单id存入orderDeliveryInfoId，发货单code存入orderDeliveryInfoCode
					...(state?.deliveryId
						? {
							id: i.deliveryInfoDetailId,
							code: i.deliveryInfoDetailCode,
							externalWarehouseDeliveryDetailCode: i.externalWarehouseDeliveryDetailCode,
							orderDeliveryInfoId: state?.deliveryId,
							orderDeliveryInfoCode: editParams.code
						}
						: {})
				}
				return obj
			})
		}
		//  配送信息
		let deliveryDetails = {}
		const commonObj = {
			...baseForm.deliveryDetails[0],
			orderDeliveryInfoId: state?.deliveryId,
			deliveryType: baseForm.deliveryType,
			deliveryMethod: baseForm.deliveryMethod,
			warehouseCode: baseForm.warehouseCode,
			pickupTime: new Date(baseForm.pickupTime).getTime(),
			//  收货地址那边接口返回的字段名称和提交的不一致,导致需要转换，而且不同配送类型的收货地址的字段都不一致
			detailedAddress: baseForm.deliveryDetails[0].detailedAddress || baseForm.deliveryDetails[0].detailAddress,
			areaCode: baseForm.deliveryDetails[0].downtownCode || baseForm.deliveryDetails[0].areaCode,
			areaName: baseForm.deliveryDetails[0].downtownName || baseForm.deliveryDetails[0].areaName,
			selfPickupFile:
				baseForm.deliveryMethod === '2'
					? JSON.stringify(
						baseForm?.selfPickupFile?.map((i: { name: string; src: string }) => {
							return { fileName: i.name, fileUrl: i.src }
						})
					)
					: void 0,
			directFile:
				baseForm.deliveryType === '2'
					? JSON.stringify(
						baseForm?.directFile?.map((i: { name: string; src: string }) => {
							return { fileName: i.name, fileUrl: i.src }
						})
					)
					: void 0,
			...(state?.deliveryId ? { id: editParams.consigneeInfoId } : {}) //  编辑时，配送信息的id要传回显的id，即使换了新的配送信息
		}
		//  外仓提货和外仓发货单需要传外仓code和name字段
		if (['4', '6'].includes(baseForm.deliveryType)) {
			const warehouseList = formRef.current?.getSchemaByPath('warehouseCode').props.options
			deliveryDetails = {
				...commonObj,
				externalWarehouseCode:
					baseForm.deliveryType === '6'
						? warehouseList?.[0]?.value //  外仓提货取得是，选择的外仓仓库
						: baseForm.deliveryDetails[0].externalWarehouseCode, //  其他（外仓）取的是收货地址里的外仓仓库
				externalWarehouseName:
					baseForm.deliveryType === '6'
						? warehouseList?.[0]?.label
						: baseForm.deliveryDetails[0].externalWarehouseName
			}
		} else {
			deliveryDetails = {
				...commonObj,
				// 小库需要增加仓库编码
				companyWarehouseCode:
					baseForm.deliveryType === '1' ? baseForm.deliveryDetails[0].companyWarehouseCode : undefined
			}
		}
		const params: Object = {
			channelOutletsId: commodityInfo.customerSource == 1 ? commodityInfo?.channelOutletsId : null,
			customerArchivesId: commodityInfo.customerSource == 2 ? commodityInfo?.customerArchivesId : null,
			customerName: commodityInfo?.customerName,
			customerSource: commodityInfo.customerSource,
			plannedDeliveryTime: footForm.planDeliveryTime,
			//  配送信息
			orderConsigneeInfoDTO: deliveryDetails,
			// 商品列表s
			orderDeliveryInfoDetailDTOList,
			supplier: orderDeliveryInfoDetailDTOList[0].supplier,
			deliveryInfoType: baseForm.deliveryType === '4' ? 2 : 1
		}
		return params
	})

	//  校验数据
	const verifyData = useMemoizedFn(async () => {
		const result: any = await Promise.all([
			formRef.current?.validateFields(),
			footFormRef.current?.validateFields(),
			form.validateFields()
		])
		const [baseForm, footForm, commodityForm] = result
		const { deliveryType, deliveryDetails } = baseForm ?? {}
		const { commodityDetails } = commodityForm ?? {}
		if (commodityDetails?.length === 0) {
			return message.error('请选择订单商品')
		}
		if (deliveryDetails?.length === 0) return message.error('请选择收货人或自提人')
		if (deliveryType === '4' && commodityDetails?.length > 8)
			return message.error('单个外仓发货单，最多只能选择8个商品，请修改后提交')

		const isWpValid = await validateWpCommodityDeliveryType(
			commodityDetails,
			deliveryType,
			setResultModalData,
			() => setResultModalData({ visible: false }),
			undefined,
			state?.deliveryId
		)
		if (!isWpValid) return

		if (deliveryType !== '6' && filterDuplicateObjects(commodityDetails, 'commodityId').length > 0) {
			//  校验是否存在不同订单相同商品的情况
			const failData = filterDuplicateObjects(commodityDetails, 'commodityId')
			setDuplicateModal({ open: true, failData: failData })
			return
		}
		if (commodityDetails?.some((i: ICommodityTableItem) => !i.commodityQty)) {
			return message.error('存在未填写本次申请数量的商品')
		}
		if (
			commodityInfo.isMechanicalElectricalCompany === true &&
			MECHANICAL_ELECTRICAL_DELIVERY_TYPES.includes(String(deliveryType)) &&
			commodityDetails?.some((i: ICommodityTableItem) => !i.relatedContractInfoId)
		) {
			return message.error('存在未选择关联合同的商品')
		}
		if (
			commodityInfo.isMechanicalElectricalCompany === true &&
			MECHANICAL_ELECTRICAL_DELIVERY_TYPES.includes(String(deliveryType)) &&
			commodityDetails?.some((i: ICommodityTableItem) => !i.relatedFinanceQuotationPriceListId)
		) {
			return message.error('存在未选择关联报价单的商品')
		}
		if (
			commodityDetails?.some(
				(
					i: ICommodityTableItem //  存在可选价格类型却没有选择的情况
				) =>
					!i.customizeType &&
					i.isShowPriceTypeOptions === true &&
					!commodityInfo?.isOperate &&
					i.orderType !== 4
			)
		) {
			return message.error('存在未选择价格类型的商品')
		}
		if (
			commodityDetails[0].orderType === 4 &&
			commodityDetails.some((i: ICommodityTableItem) => i?.orderEquipmentDeliveryAddressDTO)
		) {
			const res = verifyPostageRegion(commodityDetails, deliveryDetails)
			if (res === POSTAGE_RESULT.FAIL) {
				return setModalData({
					title: '操作失败',
					visible: true,
					description: '发货单提交失败',
					content: '包邮地址发生变更，请重新进行申请价格后重新下订单',
					warningMsg: '当前地址包邮信息有变更，请修改!',
					footer: [
						<Button type="primary" onClick={() => setModalData({ visible: false })}>
							确定
						</Button>
					]
				})
			} else if (res === POSTAGE_RESULT.CONFIRM) {
				return Modal.confirm({
					keyboard: false,
					title: '提交确认',
					content: (
						<>
							<div style={{ color: 'red' }}>发货地区已变更，包邮费用已更改，</div>
							<div>是否确认提交？</div>
						</>
					),
					okText: '继续',
					cancelText: '取消',
					onCancel() { },
					onOk() {
						submit(result)
					}
				})
			}
		}
		const verifyCommodityRebateRes = verifyCommodityRebateType(commodityDetails)
		if (verifyCommodityRebateRes.isRebateType || verifyCommodityRebateRes.isMotivateType) {
			if (verifyCommodityRebateRes.success) {
				return setModalData({
					title: '提交确认',
					visible: true,
					description: '提交发货单',
					content: `返利价只能使用返利账户进行支付，`,
					warningMsg: '请确认，是否继续？',
					footer: [
						<Button
							type="primary"
							onClick={() => {
								setModalData({ visible: false })
								submit(result)
							}}
						>
							继续提交
						</Button>
					]
				})
			} else {
				return setModalData({
					title: '操作失败',
					visible: true,
					description: '提交发货单',
					content: `${verifyCommodityRebateRes.message}，`,
					warningMsg: '操作失败，请检查！',
					footer: [
						<Button type="primary" onClick={() => setModalData({ visible: false })}>
							确定
						</Button>
					]
				})
			}
		}
		submit(result)
	})

	const submit = useMemoizedFn(result => {
		let obj: Object = getData(result)
		console.log('obj', obj)
		if (state?.deliveryId) {
			//  编辑发货单
			edit(obj)
		} else {
			create(obj) //  创建发货单
		}
	})

	//  创建发货单（发货单创建/订单详情创建）
	const create = useMemoizedFn((obj: Object) => {
		// return
		setSubmitLoading(true)
		createDeliver(obj)
			.then(({ code, data }) => {
				if (code == '00000') {
					setSubmitLoading(false)
					const { success, codeMap, deliveryDetailCodeMap, tooltip, errorDeliveryTypeList = [], errorWpStatusList = [] } = data

					if (success) {
						navigate('/send-out-goods/send-order/success', {
							state: {
								oddNum: data.orderDeliveryInfoCode,
								deliveryStatus: data.deliveryStatus,
								productLine: data.productLine,
								customerName: data.customerName,
								time: data.paymentDeadTime,
								payableAmount: data.totalAmountPayable,
								id: data.orderDeliveryInfoId,
								isLastPayNode: data.isLastPayNode
							}
						})
					} else {
						if (errorDeliveryTypeList?.length > 0) {
							openErrorDeliveryTypeModal(errorDeliveryTypeList, '以下商品的配送类型需要进行调整，请核对')
							return
						}
						if (errorWpStatusList?.length > 0) {
							openErrorDeliveryTypeModal(errorDeliveryTypeList, '以下商品的所属的网批订单状态不允许提交发货，请核对')
							return
						}
						updateCommodity(codeMap, deliveryDetailCodeMap, tooltip, obj)
					}
				}
			})
			.catch(err => {
				if (err.response?.data?.msg && err.response?.data?.popupType === 2) {
					setModalData({
						title: '发货单提交失败',
						visible: true,
						description: `${err.response.data.msg}`,
						warningMsg: '提交失败，请进行检查!',
						footer: [
							<Button type="primary" onClick={() => setModalData({ visible: false })}>
								确定
							</Button>
						]
					})
				}
				setSubmitLoading(false)
			})
	})

	//  编辑发货单
	const edit = useMemoizedFn((obj: Object) => {
		setSubmitLoading(true)
		updateDeliver({
			...obj,
			id: state.deliveryId,
			code: editParams.code
		})
			.then((res: any) => {
				const { code, data } = res
				if (code == '00000') {
					setSubmitLoading(false)
					const { success, codeMap, deliveryDetailCodeMap, tooltip, errorDeliveryTypeList = [], errorWpStatusList = [] } = data
					if (success) {
						message.success('修改成功')
						reactBus.$emit('closeCurrentPage')
						navigate('/send-out-goods/send-order/detail', { state: { id: state.deliveryId } })
					} else {
						if (errorDeliveryTypeList?.length > 0) {
							openErrorDeliveryTypeModal(errorDeliveryTypeList, '以下商品的配送类型需要进行调整，请核对')
							return
						}
						if (errorWpStatusList?.length > 0) {
							openErrorDeliveryTypeModal(errorDeliveryTypeList, '以下商品的所属的网批订单状态不允许提交发货，请核对')
							return
						}
						updateCommodity(codeMap, deliveryDetailCodeMap, tooltip, obj)
					}
				}
			})
			.catch(err => {
				if (err.response?.data?.msg && err.response?.data?.popupType === 2) {
					setModalData({
						title: '操作失败',
						visible: true,
						description: '修改发货单',
						content: `${err.response.data.msg}`,
						warningMsg: '提交失败，请进行检查!',
						footer: [
							<Button type="primary" onClick={() => setModalData({ visible: false })}>
								确定
							</Button>
						]
					})
				}
				setSubmitLoading(false)
			})
	})

	//  提交失败更新明细数据
	const updateCommodity = useMemoizedFn(
		(codeMap: Record<number, any>, deliveryDetailCodeMap: Record<number, any>, tooltip?: string, sendData?: any) => {
			const codeMapArr: IFailTableItem[] = Object.values(codeMap || deliveryDetailCodeMap)
			const tooltipArr = codeMapArr.map((i: { tooltip: string }) => i.tooltip)
			const isUpDate =
				tooltipArr.includes('申请数量不能超过商品总数') || tooltipArr.includes('部分商品价格已更新') || tooltipArr.includes('部分报价单未发数量已更新，无法满足使用')
			const failData = codeMapArr.map((i: IFailTableItem) => {
				return {
					orderInfoCode: i.orderInfoCode,
					commodityModel: i.commodityModel,
					tooltip: i.tooltip,
					commoditySpecifications: i.commoditySpecifications,
					displayName: i.displayName,
					commodityCode: i.commodityCode,
				}
			})
			const codeMapData: { key: string; requestedShipmentQty: number; notShippedQtySum: number }[] = []
			if (codeMap) {
				for (const [key, value] of Object.entries(codeMap)) {
					const codeMapValue: any = value
					let item = {
						key: key,
						requestedShipmentQty: codeMapValue?.requestedShipmentQty,
						notShippedQtySum: codeMapValue?.notShippedQtySum,
						commodityPrice: codeMapValue?.commodityPrice,
						availableQuantity: codeMapValue?.availableQuantity,
						relatedQuotationUnshippedQty: codeMapValue?.quotationCommodityUnshippedQty
					}
					codeMapData.push(item)
				}
			}
			if (
				tooltip === '部分价格申请单可用数量已更新,无法满足使用' ||
				tooltip === '部分价格申请单可用数量已更新，无法满足使用'
			) {
				const list = sendData?.orderDeliveryInfoDetailDTOList
				const isRebateType = list?.some?.((i: any) => i.commodityPriceType === CHOOSE_PRICE_TYPE_ENUM.REBATE)
				const tips = isRebateType ? '部分返利价格表可用数量已更新,无法满足使用' : '部分价格申请单可用数量已更新,无法满足使用'
				setModalData({
					title: '操作失败',
					visible: true,
					content: tips,
					description: `提交订单`,
					warningMsg: '操作失败，请检查!',
					footer: [
						<Button type="primary" onClick={() => setModalData({ visible: false })}>
							确定
						</Button>
					]
				})
				setCodeMap(codeMapData)
				return
			}
			setFailData({
				visible: true,
				data: failData,
				footer: [
					<Template
						open={isUpDate}
						fillers={
							<Button type="primary" onClick={() => setFailData({ visible: false })}>
								确定
							</Button>
						}
					>
						<Button
							type="primary"
							onClick={() => {
								setFailData({ visible: false })
								setCodeMap(codeMapData)
							}}
						>
							更新
						</Button>
					</Template>
				]
			})
		}
	)

	//  改变配送类型
	const changeRadio = useMemoizedFn((e: RadioChangeEvent) => {
		//  当其他配送类型切换外仓或外仓提货，或者外仓或外仓提货切换到其他配送类型，且当前有已选商品时，给出是否清空的商品的提示
		//  月计划提交发货单不用此处理
		const { deliveryType } = formRef.current?.getValues()
		const { commodityDetails } = form.getFieldsValue()
		//  外仓数据字典数据
		const wareHouseOptions = dict.map.order_warehouse_info.map((val: { label: string; value: string }) => ({
			label: val.label + '--' + val.value,
			value: val.value
		}))
		let toWareHouseChange: 'toWareHouse' | 'outWareHouse' | '' = ''
		if (e.target.value === '6') {
			toWareHouseChange = 'toWareHouse' //  从其他配送类型切换到外仓提货
		} else if (deliveryType === '6') {
			toWareHouseChange = 'outWareHouse' //  从外仓提货配送类型切换到其他配送类型
		}
		if (
			(['4', '6'].includes(e.target.value) || ['4', '6'].includes(deliveryType)) &&
			commodityDetails?.length > 0 &&
			state?.source !== 'monthlyPlan'
		) {
			Modal.confirm({
				keyboard: false,
				title: '更改配送类型需要重新选择产品',
				content: (
					<>
						<span style={{ color: 'red' }}>已选商品将被清空，需要重新选择</span>
						<span>，请确认操作？</span>
					</>
				),
				okText: '继续',
				cancelText: '取消',
				onCancel() { },
				onOk() {
					//  每个配送类型下配置的配送方式不同，切换配送类型，清空配送方式和商品
					formRef.current?.setValues({
						deliveryType: e.target.value,
						deliveryMethod: null,
						...(toWareHouseChange ? { warehouseCode: null } : {})
					})
					if (toWareHouseChange) {
						//  当外仓提货选择了商品后将外仓数据回填到提货基地表单项后,切换到其他类型,需要重置提货基地表单项和下拉选项列表
						formRef?.current?.setSchemaByPath('warehouseCode', {
							props: {
								options: toWareHouseChange === 'toWareHouse' ? [] : wareHouseOptions
							}
						})
					}
					form.setFieldsValue({
						commodityDetails: []
					})
					getConfigMethod(e.target.value)
				}
			})
		} else {
			if (toWareHouseChange === 'outWareHouse') {
				formRef?.current?.setSchemaByPath('warehouseCode', {
					props: {
						options: wareHouseOptions
					}
				})
			}
			getConfigMethod(e.target.value)
			formRef.current?.setValues({
				deliveryType: e.target.value,
				...(toWareHouseChange ? { warehouseCode: null } : {})
			})
		}
		//  是否展示直发函文件
		setDirectFileDisplay(e.target.value, commodityDetails?.[0]?.orderType, formRef, commodityInfo.contractInfoId)
	})

	//  获取不同配送类型下的配置的配送方式
	const getConfigMethod = useMemoizedFn((val: string) => {
		setDeliveryMethodOptions(val, configTypeMethod, formRef, 'change')
	})

	//  编辑时,获取当前配送类型下的配送方式选项
	useEffect(() => {
		if (Object.keys(configTypeMethod).length > 0 && state?.deliveryId) {
			const deliveryType = formRef.current?.getValues().deliveryType
			if (deliveryType) {
				setDeliveryMethodOptions(deliveryType, configTypeMethod, formRef, 'backfill', state?.deliveryId)
			}
		}
	}, [configTypeMethod])

	const schema = useMemo(() => {
		return getAddSchema(changeRadio)
	}, [changeRadio])

	// 获取金额，数量，支付节点提示
	const getPayableAmount = useMemoizedFn(() => {
		const commodityData = form.getFieldValue('commodityDetails')
		calculateAmount(commodityData, formRef, getTotalMount, state?.deliveryId, commodityInfo?.channelOutletsId)
	})

	return (
		<Spin spinning={loading}>
			<div className={modules.add} ref={contentRef}>
				<ScrollBar
					autoHide
					style={{ 
						// width: 'calc(100% - 10px)', 
						height: 'calc(var(--content-scroll-height) - 48px)' }}
				>
					<TitleBar name="基本信息" />
					<Descriptions column={1} className={modules['creator-info']}>
						<Descriptions.Item
							label="创建人"
							styles={{
								label: {
									color: '#9D9D9D',
									marginLeft: '82px'
								}
							}}
						>
							{createdName}
						</Descriptions.Item>
					</Descriptions>
					<FormRender ref={formRef} schema={schema} widgets={{ DeliveryDetails }} />
					<Form form={form} disabled={rejectInfo.deliveryStatus === 123}>
						<CommodityList
							baseForm={formRef}
							commodityInfo={commodityInfo}
							setCommodityInfo={setCommodityInfo}
							getDeliveryTypeConfig={getDeliveryTypeConfig}
							codeMap={codeMap}
							getPayableAmount={getPayableAmount}
							editOrderType={editOrderType}
							deliveryStatus={rejectInfo.deliveryStatus}
						/>
					</Form>
				</ScrollBar>
				<SubmitFooter
					refs={footFormRef}
					mount={mount}
					submit={verifyData}
					submitLoading={submitLoading}
					commodityInfo={commodityInfo}
				/>
				<SubmitFail
					visible={failData.visible}
					failData={failData.data}
					footer={failData.footer}
					onCancle={() => setFailData({ visible: false })}
				/>
				<ConfirmModal {...modalData} onCancel={() => setModalData({ visible: false })} />
				<ResultModal {...resultModalData} />
				{state?.deliveryId && rejectInfo.deliveryStatus === 23 && (
					<RejectReasonBth rejectReason={rejectInfo.rejectReason} />
				)}
				<DuplicateCommodity
					open={duplicateModal.open}
					failData={duplicateModal.failData}
					onClose={() => setDuplicateModal({ open: false, failData: [] })}
				/>
			</div>
		</Spin>
	)
}

export default Index

import {
	getCommodityNodesList,
	getCustomByQuotationPriceIds,
	getOpptyDataByContractId,
	getOrderDeliveryTypeConfig
} from '@/api/order'
import { productColumns, TDeliveryType, TInfoVO, TOrderState, TProduct, TState, TSubmitData } from './interface'
import { FormInstance } from '@/components/form-render'
import dayjs from '@shared/deps/dayjs'
import { message, RangePickerProps } from '@shared/deps/antd'
import { getCustomList } from '@/api/shopping-cart'
import { getOpptyAddressList } from '@/api/order/detail'
import { TFile } from './components/new-inline-upload'
import { useMemoizedFn } from '@shared/deps/ahooks'
import { SetState } from '@shared/deps/ahooks'
import { ModalState } from '../components/my-modal'
import { failureColumns } from './newConfig'
import reactBus from '@/utils/react-bus'
import { getFourLevelAddress } from '@/api/request'
import { useSelector } from 'react-redux'
import { StoreState } from '@/store'
import { deepCopy } from '@/utils/common'
import { OptionType } from '@/store/features/counter'
// 处理初始商品数据，获得配送配置信息，来源是否为咨询单下单，是否需要获取商机信息，能否提交，定制信息的key， 合同情况下通过quotationPriceListIdList获取定制信息
export const handleOrderData = async (
	tabData: productColumns[],
	{ state }: TState,
	dict: any,
	childRefs: React.MutableRefObject<
		{
			current: FormInstance | null
		}[]
	>
) => {
	// 获取可用配送信息
	let deliveryConfig: TDeliveryType[] = []
	// tabData[0].linkInfo.payRatio = '0.5'
	// tabData[0].linkInfo.isNeedPayForOrder = true
	// tabData[0].linkInfo.isDeliveryOnOrder = true
	// tabData[1].linkInfo.payRatio = '0.5'
	// tabData[1].linkInfo.isNeedPayForOrder = true
	// tabData[1].linkInfo.isDeliveryOnOrder = true
	if (tabData.findIndex(v => v?.linkInfo?.isDeliveryOnOrder) > -1) {
		deliveryConfig = await getDeliveryConfig(dict, state)
	}

	let keyList: string[] = []
	let quotationPriceListIdList: number[] = []
	let canSubmit = true
	let toGetOppty = false
	let isConsultOrder = false //是否为咨询单下单过来的
	let addressConfig = [] // 咨询单下单时候根据商机id获取地址数组
	let commodityIds: number[] = []
	tabData?.map(v => {
		// v.linkInfo.payRatio = '0.5'
		// v.linkInfo.isNeedPayForOrder = true //调试使用
		// v.linkInfo.isDeliveryOnOrder = true //调试使用
		v.commodityList?.map((item, index) => {
			// item.actualPaymentPrice = 450.33
			// item.priceApplicationPriceListId = 666
			item.commodityPrice = item.actualPaymentPrice
			item?.commodityId && commodityIds.push(item?.commodityId)
			item.originalPrice = item.commodityPrice // 记录原始价格
			item.index = index
			item.canPay = v.linkInfo?.isNeedPayForOrder
			item.isDeliveryOnOrder = v.linkInfo?.isDeliveryOnOrder
			item.externalResidualPressureMin = item.externalResidualPressureMin ? item.externalResidualPressureMin : 0
			item.orderQty = item.canOrderNum // canOrderNum是合同订单才有的可下单数量字段赋值给 orderQty 是为了和月计划订单的字段统一
			item.availableQuantity = item?.priceRelationId ? item.availableRebateNum : void 0 // availableRebateNum返利价可用数量
			// item.quotationBomId = 666
			// item.businessClassification = 5
			// item.consultOrderDeliveryId = 1627
			// item.specialInquiryNumber = '特殊咨询单测试666'

			// 如果是定制，收集commodityKey去进行获取订单定制信息列表
			if (item.isCustomize) {
				item?.commodityKey && keyList.push(item.commodityKey)
				if (item.quotationPriceListId) quotationPriceListIdList.push(item.quotationPriceListId)
			}
			if (item.specialInquiryNumber && item.businessClassification != 5 &&state?.placeOrderType !== 2) {
				isConsultOrder = true
				item.selectionReport = item?.fileList ?? []
			}
			return item
		})
		if (!v?.linkInfo) canSubmit = false
		if (v.productLine == 1) toGetOppty = true
		v.linkInfo.deliveryConfig = deliveryConfig
		v.linkInfo.productLine = v.productLine
		return v
	})
	// tabData = await getNodesList(commodityIds, tabData)
	// 合同订单通过价格清单id获取商品定制要求
	if (state?.placeOrderType == 2 && state?.orderType == 2 && quotationPriceListIdList?.length) {
		tabData = await getCustomListById(quotationPriceListIdList, tabData)
	}

	// 非标订单定制信息获取
	if (keyList.length && state?.placeOrderType == 1 && !isConsultOrder) {
		tabData = await postCustomList(keyList, tabData)
	}
	// 如果是合同下单，查询合同报价单关联项目的商机信息
	if (state?.placeOrderType == 2 && toGetOppty) {
		let opptyObj = await getOpptyData(state, tabData)
		
		tabData = opptyObj.orginData
		addressConfig = opptyObj?.address
	}
	// 如果是咨询单下单，需要把携带过来的商机信息回填表单
	if (isConsultOrder) {
		let { tabData: data, addressConfig: config } = await toSetOppty(tabData, state, childRefs)
		tabData = data
		addressConfig = config
	}

	return { tabData, isConsultOrder, toGetOppty, canSubmit, keyList, addressConfig }
}
// 根据用户和业务链路获取配送信息配置
export const getDeliveryConfig = async (dict: any, state: TOrderState) => {
	let deliveryConfig: TDeliveryType[] = []
	try {
		let { data: config }: { data: TDeliveryType[] } = await getOrderDeliveryTypeConfig({
			businessType: 1,
			customerArchivesId: state?.customerArchivesId,
			placeOrderType: state?.placeOrderType,
			supplier: state?.supplier
		})
		// 当前只需要工地类型的干线运输
		deliveryConfig = config
			?.filter(v => [1, 2, 3].includes(Number(v.deliveryType)))
			.map(v => {
				return {
					...v,
					value: v?.deliveryType,
					label: dict?.order_delivery_type[v?.deliveryType],
					deliveryOptions: v.deliveryMethodList
						?.filter(val => !['3', '4'].includes(val)) // 过滤中小车配送和零担运输
						?.map(item => ({
							value: item,
							label: dict?.order_delivery_method[item]
						}))
				}
			})
	} catch (error: any) {
		console.log(error)
		let { response } = error
		message.error(response?.data?.msg || '获取配送信息配置失败')
	}
	return deliveryConfig
}
// 根据商品id获取商品备注必填信息
export const getNodesList = async (commodityIds: number[], orginData: productColumns[]) => {
	let { data } = await getCommodityNodesList(commodityIds)
	let tabData: productColumns[] = []
	tabData = orginData?.map((item, index) => {
		item?.commodityList?.map(val => {
			let key = data.findIndex((v: { commodityId: number | undefined }) => v.commodityId == val.commodityId)
			if (key > -1) {
				val.notesRequired = data[key]?.notesRequired
				val.notesPrompt = data[key]?.notesPrompt
			}
			return val
		})
		return item
	})
	return tabData
}
// const { administrativeCode } = useSelector((store: StoreState) => store.counter)

// 订单修改 处理表单数据
export const handleEditOrderData = async (
	resData: any,
	state: TOrderState,
	dict: any,
	administrativeCode:
		| {
				whole: Record<string | number, string>
				options: Partial<OptionType>[]
		  }
		| undefined
) => {
	let {
		fileList,
		contractInfoNo,
		opptyInfo,
		productLine,
		consigneeInfo,
		linkNodeInfo,
		isConsultOrder,
		orderType,
		orderInfoLineList,
		equipmentDeliveryAddress
	} = resData
	let commodityIds: number[] = []

	const commodityList = orderInfoLineList?.map((item: TProduct, index: number) => {
		item.productLine = productLine
		item.isCustomize = Boolean(item?.isCustomize)
		item.availableQuantity = item.canOrderNum
		item.orderQty = item.canOrderNum
		item?.commodityId && commodityIds.push(item?.commodityId)
		item.index = index
		item.canPay = linkNodeInfo?.isNeedPayForOrder
		item.commodityPriceType = item.priceApplicationId ? null : item.commodityPriceType
		item.externalResidualPressureMin = item.externalResidualPressureMin ? item.externalResidualPressureMin : 0
		item.selectPriceTypeKey = item?.priceApplicationPriceListId ? 0 : void 0
		// 选型报告和图纸回填
		if (item.fileList && state?.orderType != 1) {
			item.selectionReport = item.fileList
				?.filter(v => v.classification == 3)
				?.map(v => ({ ...v, src: v?.ossUrl || v?.src }))
			item.drawingFile = item.fileList
				?.filter(v => v.classification == 4)
				?.map(v => ({ ...v, src: v?.ossUrl || v?.src }))
		}
		/* 没有咨询单且订单商品，计算定制最大供货期 */
		if (item.isCustomize && item?.customizedItemList && !item.specialInquiryNumber) {
			item.deliveryPeriod = Math.max.apply(
				Math,
				item?.customizedItemList?.map((val: { deliveryPeriod: any }) => val?.deliveryPeriod)
			)
		}
		return item
	})
	let addressConfig: any = []
	if (orderType == 4) {
		// 根据商机id获取地址，回填
		let res: any = await getOpptyAddressList(opptyInfo.projectId)
		addressConfig = res?.data?.map((v: any, index: number) => ({
			...v,
			value: v.detailAdress,
			label: v.provinceName + v.cityName + v.downtownName + v.detailAdress
		}))
	}
	let equipmentAddress: { code: { value: number; label: string }[]; detail: string } = { code: [], detail: '' }
	// 回填设备运达地点
	let newOptions: OptionType[] | undefined = []
	if (equipmentDeliveryAddress) {
		let {
			provinceCode,
			provinceName,
			cityCode,
			cityName,
			areaName,
			areaCode,
			townCode,
			townName,
			detailedAddress
		} = equipmentDeliveryAddress
		equipmentAddress.code = [
			{ value: Number(provinceCode), label: provinceName },
			{ value: Number(cityCode), label: cityName },
			{ value: Number(areaCode), label: areaName },
			{ value: Number(townCode), label: townName }
		]
		equipmentAddress.detail = detailedAddress
		let res: any = await getFourLevelAddress(areaCode)
		console.log('res', res)
		const newArr = res.data.map((v: { code: string | number; name: string; parentCode: any }) => {
			return {
				label: v.name,
				value: v.code,
				parentCode: v.parentCode,
				children: []
			}
		})
		let options: OptionType[] | undefined = deepCopy(administrativeCode?.options)
		newOptions = options?.map(v => {
			if (v.value == provinceCode) {
				v.children?.map(e => {
					if (e.value == cityCode) {
						e.children?.map(val => {
							if (val.value == areaCode) {
								val.children = newArr
							}
							return val
						})
					}
					return e
				})
			}
			return v
		})
		console.log('新的数据', newOptions)
	}
	// 获取可用配送信息
	let deliveryConfig: TDeliveryType[] = []
	// tabData[0].linkInfo.payRatio = '0.5'
	// tabData[0].linkInfo.isNeedPayForOrder = true
	// tabData[0].linkInfo.isDeliveryOnOrder = true
	// tabData[1].linkInfo.payRatio = '0.5'
	// tabData[1].linkInfo.isNeedPayForOrder = true
	// tabData[1].linkInfo.isDeliveryOnOrder = true
	if (linkNodeInfo?.isDeliveryOnOrder) {
		deliveryConfig = await getDeliveryConfig(dict, state)
	}
	let tabData: productColumns = {
		commodityList,
		productLine,
		isConsultOrder,
		contractNo: contractInfoNo,
		contractOrTechnologyFile: fileList
			?.filter((v: { classification: number }) => v.classification == 11)
			?.map((v: { ossUrl: string }) => ({ ...v, src: v?.ossUrl })),
		send_type: consigneeInfo?.deliveryType,
		send_way: consigneeInfo?.deliveryMethod,
		warehouseCode: consigneeInfo?.warehouseCode,
		plannedDeliveryTime: dayjs(resData?.plannedDeliveryTime),
		directFile: consigneeInfo?.directFile
			? JSON.parse(consigneeInfo?.directFile)?.map((v: { fileName: string; fileUrl: string }) => ({
					name: v.fileName,
					src: v.fileUrl
			  }))
			: null,
		pickupTime: consigneeInfo?.pickupTime ? dayjs(consigneeInfo?.pickupTime).format('YYYY-MM-DD HH:mm') : null,
		warehouseCode2: consigneeInfo?.warehouseCode,
		selfPickupFile: consigneeInfo?.selfPickupFile
			? JSON.parse(consigneeInfo?.selfPickupFile)?.map((v: { fileName: string; fileUrl: string }) => ({
					name: v.fileName,
					src: v.fileUrl
			  }))
			: null,
		delivery: consigneeInfo
			? [
					{
						...consigneeInfo,
						companyWarehouseCode: consigneeInfo?.companyWarehouseCode,
						name: consigneeInfo?.consigneeName,
						mobilePhone: consigneeInfo?.consigneePhoneNumber,
						downtownName: consigneeInfo?.areaName,
						downtownCode: consigneeInfo?.areaCode
					}
			  ]
			: null,
		opptyInfo: {
			...opptyInfo,
			name: opptyInfo?.opptyInfoName,
			projectIsBid: opptyInfo?.isBidding,
			code: opptyInfo?.opptyInfoCode,
			id: opptyInfo?.opptyInfoId
		},
		projectCode: opptyInfo?.projectCode, // opptyInfo?.opptyInfoCode,
		projectIsBid: opptyInfo?.isBidding,
		bidFile: opptyInfo?.biddingFile
			? JSON.parse(opptyInfo?.biddingFile)?.map((v: TFile) => ({ name: v?.fileName, src: v?.fileUrl }))
			: null,
		nonStandardFile: opptyInfo?.nonStandardFile
			? JSON.parse(opptyInfo?.nonStandardFile)?.map((v: TFile) => ({
					name: v?.fileName,
					src: v?.fileUrl
			  }))
			: null,
		address: opptyInfo?.detailAddress,
		testReport: opptyInfo?.isFactoryTestReport ? '1' : '2',
		arriveAddress: equipmentAddress,
		reportContentSpecialRequest: opptyInfo?.reportContentSpecialRequest
			? JSON.parse(opptyInfo?.reportContentSpecialRequest)?.map((v: TFile) => ({
					name: v?.fileName,
					src: v?.fileUrl
			  }))
			: null,
		drawingFile: opptyInfo?.drawingFile
			? JSON.parse(opptyInfo?.drawingFile)?.map((v: TFile) => ({ name: v?.fileName, src: v?.fileUrl }))
			: null,
		orderProxyContractFile: opptyInfo?.orderProxyContractFile
			? JSON.parse(opptyInfo?.orderProxyContractFile)?.map((v: TFile) => ({
					name: v?.fileName,
					src: v?.fileUrl
			  }))
			: null,
		linkInfo: {
			...linkNodeInfo,
			productLine,
			deliveryConfig: state?.isDraft
				? deliveryConfig
				: consigneeInfo?.deliveryType
				? [
						{
							value: consigneeInfo?.deliveryType,
							label: dict?.order_delivery_type[consigneeInfo?.deliveryType],
							deliveryOptions: [
								{
									value: consigneeInfo?.deliveryMethod,
									label: dict?.order_delivery_method[consigneeInfo?.deliveryMethod]
								}
							]
						}
				  ]
				: []
		}
	}
	// let tabData2 = await getNodesList(commodityIds, [tabData])
	return { tabData: [tabData], isConsultOrder, addressConfig, newOptions }
}
const toSetOppty = async (
	orginData: productColumns[],
	state: TOrderState,
	childRefs: React.MutableRefObject<
		{
			current: FormInstance | null
		}[]
	>
) => {
	let tabData: productColumns[] = []
	let addressConfig = []
	tabData = orginData?.map((item, index) => {
		if (item?.productLine == 1) {
			let obj = {
				...state?.opptyInfo,
				opptyInfo: { ...state?.opptyInfo, name: state?.opptyInfo?.opptyInfoName }
			}
			childRefs?.current[index]?.current?.setValues({ ...obj })
			item.oppty = obj
			item.commodityList = item?.commodityList?.map(v => ({ ...v, oppty: obj }))
		}
		return item
	})
	// setTableData(tabData)
	if (state?.orderType == 4) {
		addressConfig = await getOpptyAddressById(state?.opptyInfo?.projectId, childRefs)
	}
	return { tabData, addressConfig }
}
/* 通过合同id获取关联商机信息 */
const getOpptyData = async (state: TOrderState, orginData: productColumns[]) => {
	let { data }: any = await getOpptyDataByContractId(state?.contractId!)
	orginData=orginData?.map(v => {
		if (v.productLine == 1) {
			v.oppty = {
				opptyInfo: data,
				projectId: data?.projectId,
				projectCode: data?.projectCode,
				projectIsBid: data?.projectIsBid,
				opptyInfoName: data?.name
			}
		}
		return v
	})
	let address: any[] = []
	if (state?.orderType == 4) {
		// 根据商机id获取地址，回填
		let res: any = await getOpptyAddressList(data.projectId)
		address = res?.data?.map((v: any, index: number) => ({
			...v,
			value: v.detailAdress,
			label: v.provinceName + v.cityName + v.downtownName + v.detailAdress
		}))
	}

	return { orginData, address }
}

// 如果是二类订单，根据商机id获取项目地址
const getOpptyAddressById = async (
	projectId: number,
	childRefs: React.MutableRefObject<
		{
			current: FormInstance | null
		}[]
	>
) => {
	let opptyCurrent: FormInstance | undefined
	childRefs?.current?.map(v => {
		if (v?.current) {
			opptyCurrent = v?.current
		}
	})
	let { data }: any = await getOpptyAddressList(projectId)

	if (data?.length === 1) {
		opptyCurrent?.setValueByPath('address', data?.[0]?.detailAdress)
	}
	return data.map((v: any, index: number) => ({
		...v,
		value: v.detailAdress,
		label: v.provinceName + v.cityName + v.downtownName + v.detailAdress
	}))
}

/* 合同订单通过报价单获取定制信息 */
const getCustomListById = async (arr: number[], orginData: productColumns[]) => {
	let { data: cusList }: any = await getCustomByQuotationPriceIds(arr)

	orginData?.map(item => {
		item.commodityList?.map(val => {
			let key = cusList.findIndex(
				(v: { quotationPriceListId: number | undefined }) => v.quotationPriceListId == val.quotationPriceListId
			)
			if (key > -1) {
				val.customized = {
					isUserCustomization: Boolean(cusList[key].isUserCustomization),
					userCustomizationContent: cusList[key].userCustomizationContent
				}
				val.customizedItemList = !cusList[key].isUserCustomization ? cusList[key]?.infoVO : null
				val.customizedFileList = cusList[key].relatedFileList

				val.deliveryPeriod = cusList[key]?.infoVO
					? Math.max.apply(
							Math,
							cusList[key]?.infoVO?.map((val: { deliveryPeriod: any }) => val?.deliveryPeriod)
					  )
					: null
			}
			return val
		})
		return item
	})
	return orginData
}
// 非标订单获取定制列表
export const postCustomList = async (keyList: string[], orginData: productColumns[]) => {
	try {
		let res2: any = await getCustomList({ commodityKeyList: keyList })
		// let table: productColumns[] = deepCopy(tableData)

		orginData?.map(v => {
			v?.commodityList?.map(item => {
				let key = res2.data.findIndex((v: { commodityKey: string }) => v.commodityKey == item.commodityKey)
				if (key > -1) {
					if (!item.specialInquiryNumber) {
						item.deliveryPeriod = res2.data[key].customVOList?.length
							? Math.max.apply(
									Math,
									res2.data[key].customVOList.map(
										(val: { deliveryPeriod: any }) => val.deliveryPeriod
									)
							  )
							: undefined
					}
					item.userCustomization = res2.data[key].userCustomization
					item.userCustomizationContent = res2.data[key].userCustomizationContent
					item.customizedItemList = res2.data[key].customVOList
					item.customizedFileList = res2.data[key].fileVOList
					item.customized = {
						isUserCustomization: res2.data[key].userCustomization,
						userCustomizationContent: res2.data[key].userCustomizationContent
					}
				}
				return item
			})
			return v
		})
		// setTableData(table)
		return orginData
	} catch (error) {
		return orginData
	}
}

/* 通过配送类型获取配送方式 */
export const getSendWayBySendType = (
	childRefs: React.MutableRefObject<
		{
			current: FormInstance | null
		}[]
	>,
	index: number,
	sendType: string
) => {
	const { getSchemaByPath, setValueByPath, setSchemaByPath } = childRefs?.current?.[index].current ?? {}
	const { options } = getSchemaByPath?.('send_type')?.props
	let obj = options.find((v: { value: string }) => v?.value == sendType)
	setSchemaByPath?.('send_way', {
		disabled: obj?.deliveryOptions?.length === 1,
		props: {
			options: obj?.deliveryOptions
		}
	})
	setValueByPath?.('send_way', obj?.deliveryOptions?.length === 1 ? obj?.deliveryOptions[0]?.value : null)
}
export const getQuarterTime = (type = 'date') => {
	var date = new Date()
	var hour = date.getHours()
	var minute = date.getMinutes()
	if (minute < 45) {
		minute = minute % 15 != 0 ? Math.ceil(minute / 15) * 15 : minute
	} else {
		minute = 0
		hour = hour + 1
	}
	return type == 'date'
		? dayjs(`${dayjs().format('YYYY-MM-DD')} ${hour}:${minute}`)
		: dayjs(`${hour}:${minute}`, 'HH:mm')
}
export const disabledTime = (date: any) => {
	return {
		disabledHours: () => [
			...(date?.format('DD') == dayjs().endOf('day').format('DD')
				? [...new Array(24).keys()].splice(0, dayjs().hour())
				: [])
		],
		disabledMinutes: () => [
			...(date?.format('HH') == dayjs().hour() && date?.format('DD') == dayjs().endOf('day').format('DD')
				? [...new Array(60).keys()].splice(0, dayjs().minute())
				: []),
			...[...new Array(60).keys()].filter(i => i % 15 !== 0)
		]
	}
}
export const disabledDate2: RangePickerProps['disabledDate'] = current => {
	return current && current < dayjs().subtract(1, 'days').endOf('day')
}

export const disabledDate: RangePickerProps['disabledDate'] = current => {
	// Can not select days before today and today
	return current && current < dayjs().endOf('day')
}

export const getFileString = (data: any) => {
	return data ? JSON.stringify(data?.map((v: TFile) => ({ fileName: v.name, fileUrl: v.src }))) : null
}

// 请求错误返回处理
export const failureModal = ({
	errInfo,
	arr,
	setModal_obj,
	state,
	dict,
	childRefs,
	closePage,
	submit,
	isSave
}: {
	errInfo: any
	arr: TSubmitData
	setModal_obj: SetState<ModalState>
	state: TOrderState
	dict: any
	childRefs: React.MutableRefObject<
		{
			current: FormInstance | null
		}[]
	>
	closePage: () => void
	submit: (isIgnore?: boolean, isSave?: boolean) => void
	isSave?: boolean
}) => {
	// childRefs.current[0]?.current?.setErrorFields([
	// 	{ name: `commodityList.${0}.commodityModel`, errors: ['懂的都懂'] }
	// ])
	// childRefs.current[0]?.current?.setErrorFields([
	// 	{ name: `commodityList.${0}.displayName`, errors: ['懂的都懂2'] }
	// ])
	//非法产品线 错误
	if (errInfo?.failureProductLineList?.length) {
		setModal_obj({
			open: true,
			loading: false,
			title: '操作失败',
			closeButtonProps: { show: false },
			onOk: () => {
				setModal_obj({ open: false })
				// childRefs?.current.map(v=>{
				// 	let formData= v?.current?.getValues()
				// 	if()
				// })
				// let data: productColumns[] =
				// errInfo.failureProductLineList.map((val: TProduct) => {
				// 	let key = arr.findIndex(item => item?.commodityList?.[0].productLine == val.productLine)
				// 	if (key != -1) {
				// 		arr?.[key]?.commodityList?.map((v,index) => {
				// 			if (v.commodityId == val.commodityId) {
				// 				childRefs.current[key]?.current?.setErrorFields([{name:`commodityList.${index}.commodityModel`,errors:[val.reason]}])

				// 			}
				// 			return v
				// 		})
				// 	}
				// })
			},
			contTxt: {
				title: `${isSave ? '暂存' : state?.isEdit ? '修改' : '提交'}订单`,
				txt: `以下产品线不支持${isSave ? '暂存' : '提交'}`,
				warn: '操作失败，请检查!',
				list: errInfo.failureProductLineList.map((v: string | number) => ({
					name: dict?.order_product_line[v]
				}))
			}
		})
		return
	}
	// 没有价格商品的产品线
	if (errInfo?.noPriceProductLine) {
		return setModal_obj({
			title: '操作失败',
			open: true,
			loading: false,
			closeButtonProps: { show: false },
			okButtonProps: { value: '确定' },
			onOk: () => {
				setModal_obj({ open: false })
			},
			contTxt: {
				title: `${isSave ? '暂存' : state?.isEdit ? '修改' : '提交'}订单`,
				txt: '以下订单没有价格',
				warn: '操作失败，请检查！',
				list: [
					{
						name: dict.order_product_line[errInfo?.noPriceProductLine]
					}
				]
			}
		})
	}
	// 失效商品价格 //月计划订单一致
	if (errInfo?.failureCommodityPriceList?.length) {
		setModal_obj({
			title: '操作失败',
			open: true,
			width: 420,
			loading: false,
			closeButtonProps: { show: false },
			okButtonProps: { value: '更新' },
			onOk: () => {
				setModal_obj({ open: false })
				//TODO 同时更新价格
				// let data: productColumns[] = deepCopy(tableData)
				errInfo.failureCommodityPriceList.map((val: TProduct) => {
					let key = arr.findIndex(item => item?.goodsList?.[0].productLine == val.productLine)
					if (key != -1) {
						arr?.[key]?.goodsList?.map((v, index) => {
							if (v.commodityId == val.commodityId) {
								childRefs.current[key].current?.setValueByPath(
									`goodsList.${index}.commodityPrice`,
									val.commodityPrice
								)
							}
						})
					}
				})
			},
			contTxt: {
				title: `${isSave ? '暂存' : '提交'}订单`,
				txt: '部分商品价格已更新',
				warn: '提交失败，请进行更新！'
			}
		})
		return
	}
	// 月计划订单 下单数量不满足要求
	if (errInfo?.failureMonthPlanCommodityQtyList?.length) {
		setModal_obj({
			open: true,
			loading: false,
			closeButtonProps: { show: false },
			okButtonProps: { value: '确定' },
			onOk: () => {
				closePage()
			},
			contTxt: {
				title: `${isSave ? '暂存' : '提交'}订单`,
				txt: '可下单数量不满足要求',
				warn: '请重新下单！'
			}
		})
		return
	}
	// 失效商品列表
	if (errInfo?.failureCommodityList?.length) {
		setModal_obj({
			title: '操作失败',
			open: true,
			loading: false,
			width: 720,
			closeButtonProps: { show: false },
			okButtonProps: { value: '确定' },
			onOk: () => {
				setModal_obj({ open: false })
				//TODO 对商品列表中的错误商品添加错误信息
				// let data: productColumns[] = deepCopy(tableData)
				errInfo.failureCommodityList.map((val: TProduct) => {
					let key = arr.findIndex(item => item?.goodsList?.[0].productLine == val.productLine)
					if (key != -1) {
						arr?.[key]?.goodsList?.map((v, index) => {
							if (v.commodityId == val.commodityId) {
								if (val.reason && ['未选择商品规格', '商品规格已下架'].includes(val.reason)) {
									childRefs.current[key]?.current?.setErrorFields([
										{ name: `goodsList.${index}.displayName`, errors: [val.reason] }
									])
								} else {
									childRefs.current[key]?.current?.setErrorFields([
										{ name: `goodsList.${index}.commodityModel`, errors: [val.reason] }
									])
								}
							}
							return v
						})
					}
				})
			},
			contTxt: {
				title: `${isSave ? '暂存' : '提交'}订单`,
				txt: `以下商品无法${isSave ? '暂存' : '提交'}`,
				warn: `${isSave ? '暂存' : '提交'}失败，请检查！`,
				list: errInfo.failureCommodityList,
				columns: failureColumns(dict)
			}
		})
		return
	}
	// 以下商品调整中，提交失败，请检查！
	if (errInfo?.failureMonthPlanCommodityAdjustList?.length) {
		setModal_obj({
			open: true,
			loading: false,
			width: 720,
			closeButtonProps: { show: false },
			onOk: () => {
				setModal_obj({ open: false })
				//TODO 对商品列表中的错误商品添加错误信息
				// let data: productColumns[] = deepCopy(tableData)

				errInfo.failureMonthPlanCommodityAdjustList.map((val: TProduct) => {
					let key = arr.findIndex(item => item?.goodsList?.[0].productLine == val.productLine)
					if (key != -1) {
						arr?.[key]?.goodsList?.map((v, index) => {
							if (v.commodityId == val.commodityId) {
								childRefs.current[key]?.current?.setErrorFields([
									{ name: `goodsList.${index}.commodityModel`, errors: [val.reason] }
								])
							}
							return v
						})
					}
				})
			},
			contTxt: {
				title: `${isSave ? '暂存' : '提交'}订单`,
				txt: `以下商品不支持${isSave ? '暂存' : '提交'}`,
				warn: `以下商品调整中，${isSave ? '暂存' : '提交'}失败，请检查！`,
				list: errInfo.failureMonthPlanCommodityAdjustList,
				columns: failureColumns(dict)
			}
		})
		return
	}
	// 下单数量超过可下单数量
	if (errInfo?.exceedQtyLimitCommodityList?.length) {
		setModal_obj({
			open: true,
			loading: false,
			title: '操作失败',
			closeButtonProps: { show: false },
			okButtonProps: { show: true, value: '确认' },
			onOk: () => {
				setModal_obj({ open: false })
				// let data: productColumns[] = deepCopy(tableData)
				errInfo.exceedQtyLimitCommodityList.map((val: any) => {
					let key = arr.findIndex(item => item?.goodsList?.[0].productLine == val.productLine)
					if (key != -1) {
						arr?.[key]?.goodsList?.map((v, index) => {
							if (v.commodityId == val.commodityId) {
								childRefs.current[key]?.current?.setErrorFields([
									{
										name: `goodsList.${index}.commodityTotalQty`,
										errors: ['不能超过可下单数量']
									}
								])
								childRefs.current[key]?.current?.setValueByPath(
									`goodsList.${index}.orderQty`,
									val.canOrderNum
								)
								childRefs.current[key]?.current?.setValueByPath(
									`goodsList.${index}.availableQuantity`,
									val.canOrderNum
								)
							}
							return v
						})
					}
				})
			},
			contTxt: {
				title: state?.isEdit ? '修改订单' : `${isSave ? '暂存' : '提交'}订单`,
				txt: '部分商品可下单数量已更新，无法满足本次选择数量',
				warn: '操作失败，请检查!'
				// list: errInfo.failureProductLineList.map((v: string | number) => ({
				// 	name: dict?.order_product_line[v]
				// }))
			}
		})
		return
	}
	// 下单需要提示是否加价运费的商品数据
	if (errInfo?.promptCommodityList?.length) {
		setModal_obj({
			open: true,
			loading: false,
			width: 720,
			title: `${isSave ? '暂存' : '提交'}确认`,
			closeButtonProps: { show: true, value: '取消' },
			okButtonProps: { show: true, value: `继续${isSave ? '暂存' : '提交'}` },
			onOk: () => submit(true, isSave),
			contTxt: {
				title: `${isSave ? '暂存' : '提交'}订单`,
				txt: '以下商品价格申请单地址已加收偏远地区运费，是否仍要使用该价格下单，一旦下单不可更改',
				warn: '请确认，是否继续？',
				list: errInfo.promptCommodityList,
				columns: failureColumns(dict)
			}
		})
		return
	}
}

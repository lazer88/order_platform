import {
	calculateTheTotalAmountPayable,
	getInEffectStandardPriceList,
	getInEffectStandardPriceListV3,
	getOrderCommodityStock,
	getOrderDeliveryTypeConfig,
	checkOrderInfoLineForWp
} from '@/api/send-out-goods/send-order/add'
import { ICommodityTableItem, IGetDeliveryTypeParams } from './interface'
import { RefObject } from '@shared/deps/react'
import { FormInstance } from '@/components/form-render'
import { ConfirmProps } from '@/components/confirm-modal'
import { Button, message, Table } from '@shared/deps/antd'
import {
	CHOOSE_PRICE_TYPE_ENUM,
	dict,
	FIRST_POSTAGE_GROUP,
	SECOND_POSTAGE_GROUP,
	POSTAGE_GRADE,
	POSTAGE_RESULT
} from './config'
import Decimal from 'decimal.js'

export const getBasicPriceTableId = (priceData?: Record<string, any>) => priceData?.id

export const getBasicPriceRelationId = (priceData?: Record<string, any>) => priceData?.priceRelationId

//  商品明细列表唯一值判断逻辑
/*
	非外仓提货发货单：code是唯一标识
	外仓提货：创建时，deliveryInfoDetailCode是唯一标识，
	编辑时，回填的商品，代表是外仓提货商品，外仓提货商品才有externalWarehouseDeliveryDetailCode字段，则externalWarehouseDeliveryDetailCode是唯一标识。
	如果编辑时换了新的商品，新的商品deliveryInfoDetailCode是唯一标识，
	但是如果新的发货单商品包含回填的发货单商品，代表也是旧商品明细（外仓提货），需要将回填的部分字段存进去，获取新商品的方法有处理。
	外仓提货，新数据和旧数据的区别在于，旧数据才有externalWarehouseDeliveryDetailCode字段
*/
export const getTableKey = (record: ICommodityTableItem, deliveryType: string, deliveryId?: number) => {
	let key = ''
	if (deliveryType === '6') {
		if (deliveryId && record?.externalWarehouseDeliveryDetailCode) {
			key = 'externalWarehouseDeliveryDetailCode'
		} else {
			key = 'deliveryInfoDetailCode'
		}
	} else {
		key = 'code'
	}
	return key as keyof ICommodityTableItem
}

//  获取当前时间下一刻钟时间
export const roundToNearestQuarterHour = (timestamp: number) => {
	// 将时间戳转换为Date对象
	var date = new Date(timestamp)
	var minutes = date.getMinutes()
	var hours = date.getHours()
	var day = date.getDate()
	var month = date.getMonth()
	var year = date.getFullYear()

	// 计算最接近的15分钟、30分钟、45分钟或00分钟的时间
	if (minutes < 15) {
		minutes = 15
	} else if (minutes < 30) {
		minutes = 30
	} else if (minutes < 45) {
		minutes = 45
	} else {
		minutes = 0
	}
	// 如果分钟是0，小时数加1，如果小时数是24，日期加1，小时数重置为0
	if (minutes === 0) {
		hours++
		if (hours === 24) {
			day++
			hours = 0
			// 如果日期是月份的最后一天，进位到下个月
			var nextDay = new Date(year, month, day, hours, minutes)
			if (nextDay.getDate() !== day) {
				day = 1
				month++
				if (month === 12) {
					month = 0
					year++
				}
			}
		}
	}
	var roundedDate = new Date(year, month, day, hours, minutes, 0, 0)
	return roundedDate.getTime()
}

//  根据两个属性数组去重
export const uniqueByTwoProperties = (array: [], prop1: string, prop2: string) => {
	const seen = new Map()
	return array.filter(item => {
		const key = `${item[prop1]}:${item[prop2]}`
		return !seen.has(key) && seen.set(key, true)
	})
}

//  获取库存数据
export const getStock = (tableData: ICommodityTableItem[]) => {
	return new Promise<ICommodityTableItem[]>((resolve, reject) => {
		const codeList = tableData?.map(i => i.code)
		getOrderCommodityStock(codeList)
			.then(({ data }) => {
				let dataMap: Record<string, any> = {}
				data.forEach((i: { orderInfoLineCode: string; orderCommodityStockWareHouseDTOList: [] }) => {
					dataMap[i.orderInfoLineCode] = i.orderCommodityStockWareHouseDTOList
				})
				const newData = tableData.map(i => {
					const inventoryObj: Record<string, string> = {}
					dataMap[i.code]?.forEach((i: { warehouseCode: string; erpStockDisplayContent: string }) => {
						inventoryObj[i.warehouseCode] = i.erpStockDisplayContent
					})
					return { ...i, ...inventoryObj }
				})
				resolve(newData ?? tableData)
			})
			.catch(() => {
				reject(tableData)
			})
	})
}

//  检查是否存在基准价
export const checkBasicPrice = (tableData: ICommodityTableItem[]) => {
	return new Promise<ICommodityTableItem[]>((resolve, reject) => {
		const commodityIdAndProductionCodeIdQueries = tableData?.map((i: ICommodityTableItem) => {
			return { commodityId: i.commodityId, productionCodeId: i.productionCodeId, orderLineId: i.id }
		})
		const params = {
			outletsId: tableData[0]?.supplierOutletsId,
			// commodityKeyList: commodityIdAndProductionCodeIdQueries,
			commodityKeyForOrderList: commodityIdAndProductionCodeIdQueries,
			orderType: tableData[0]?.orderType
		}
		getInEffectStandardPriceListV3(params)
			.then(({ data }) => {
				const newData = tableData.map(i => {
					const commodityIdFind = data.findIndex(
						(j: { commodityId: number; productionCodeId: number; orderLineId: number }) =>
							//  匹配商品
							j.commodityId === i.commodityId &&
							j.productionCodeId === i.productionCodeId &&
							j.orderLineId === i.id && // 匹配订单行id
							// i.isCustomize !== 1 && //  定制商品没有基准价
							i.isShowPriceTypeOptions === true && //  不能修改价格类型不用默认基准价
							i.orderType !== 4
					)
					if (commodityIdFind > -1) {
						//  创建时默认选择基准价
						const basicPriceData = data[commodityIdFind]
						const price = basicPriceData?.price
						const type = basicPriceData?.type
						const priceId = getBasicPriceTableId(basicPriceData)
						return {
							...i,
							commodityPrice: price,
							commodityPriceType: type,
							commodityQty: i.commodityQty,
							isShowPrice: price === '' ? true : false, //  price返回空字符串时表示无价格权限
							//  切换到基准价时，需置空以下字段
							specifiedPriceId: priceId,
							priceRelationId: getBasicPriceRelationId(basicPriceData),
							priceApplicationPriceListId: void 0,
							priceApplicationId: void 0,
							isEstimatedPrice: void 0,
							noPriceAvailable: void 0,
							customizeType: `${CHOOSE_PRICE_TYPE_ENUM.BASIC}_${priceId ?? ''}`,
							commodityPriceRelationVersion: basicPriceData?.version,
							priceApplicationVersion: void 0
						}
					} else {
						return i
					}
				})
				resolve(newData)
			})
			.catch(() => {
				reject(tableData)
			})
	})
}

/**
 * 设置配送方式选项
 * @param deliveryType 配送类型
 * @param configTypeMethod 配置的配送类型与方式
 * @param formRef 表单实例
 * @param type change: 改变配送类型，backfill: 编辑回填
 * @param deliveryId  发货单id
 */
export const setDeliveryMethodOptions = (
	deliveryType: string,
	configTypeMethod: Record<string, string[]>,
	formRef: RefObject<FormInstance>,
	type: 'change' | 'backfill',
	deliveryId?: number
) => {
	const methodArr = configTypeMethod[deliveryType]
	const methodOptions = dict.map.order_delivery_method.filter(
		(i: { value: string }) => methodArr?.includes(i.value) && !['3', '4'].includes(i.value) //  筛选掉零担和中小车
	)
	formRef.current?.setSchemaByPath('deliveryMethod', {
		disabled: methodOptions.length === 1,
		props: {
			options: methodOptions
		}
	})
	if (type === 'change') {
		//  只有一个选项时自动回填，否则清空选项
		formRef.current?.setValues({ deliveryMethod: methodOptions.length === 1 ? methodOptions[0].value : null })
	}
	if (type === 'backfill') {
		if (
			deliveryId &&
			!methodOptions.some((i: { value: string }) => i.value === formRef.current?.getValues().deliveryMethod)
		) {
			//  编辑回显时，如果回填的配送方式不存在配置中，则给出提示且变更原有的配送方式
			if (methodOptions.length === 0) message.error('无可用的配送方式，无法提交发货单')
			formRef.current?.setValues({
				deliveryMethod: methodOptions.length === 1 ? methodOptions[0].value : null
			})
		}
	}
}

/**
 *  获取配送方式和配送类型配置
 * @param paramsObj 接口传参商品相关数据，初始化时未获取商品时不需要传，选择商品后需要传
 * @param formRef  表单实例
 * @param HistoryState 路由
 * @param orderType 订单类型
 * @param setModalData  弹窗函数
 * @param setConfigTypeMethod 配送类型方式配置函数
 */
export const getDeliveryType = (
	paramsObj: IGetDeliveryTypeParams,
	formRef: RefObject<FormInstance>,
	HistoryState: { deliveryId: number; source: string },
	setModalData: React.Dispatch<React.SetStateAction<ConfirmProps>>,
	setConfigTypeMethod: React.Dispatch<React.SetStateAction<Record<string, string[]>>>,
	orderType?: number,
	hasNetBatch?: boolean
) => {
	getOrderDeliveryTypeConfig({ ...paramsObj, businessType: 2 })
		.then(({ data }) => {
			const { deliveryType, deliveryMethod } = formRef.current?.getValues() ?? {}
			let configMethod: Record<string, string[]> = {}
			//  获取所有配送类型的配置
			const configType = data.map((i: { deliveryType: string; deliveryMethodList: string[] }) => {
				configMethod[i.deliveryType] = i.deliveryMethodList //  获取不同配送类型下的配置的配送方式
				return i.deliveryType
			})
			let deliveryTypeOptions = dict.map?.order_delivery_type?.filter(
				(
					i: { value: string } //  获取配置配送类型options
				) => {
					const isExist = configType.includes(i.value)
					const isSecondOrder = !HistoryState?.deliveryId && orderType === 4 //  如发货单选择的订单类型是二类订单，需要将配送类型进行更新：
					const isToolOrMaterialOrder = !HistoryState?.deliveryId && (orderType === 5 || orderType === 6) //  如发货单选择的订单类型是专用工具(5)或工程辅材(6)，需要过滤外仓、外仓提货
					const isMonthlyPlan = HistoryState?.source === 'monthlyPlan' // 月计划跳转提交发货单，过滤掉外仓提货选项

					if (!isExist) {
						return false
					}
					if (isSecondOrder) {
						return !['4', '3', '6'].includes(i.value)
					}
					// 配送类型，专用工具和工程辅材，仅允许 小库，工地，和自提。需要将外仓，外仓提货2个类型过滤掉。
					if (isToolOrMaterialOrder) {
						return !['4', '6'].includes(i.value)
					}
					if (isMonthlyPlan) {
						return i.value !== '6'
					}
					return true
				}
			)

			if (HistoryState?.deliveryId) {
				//  编辑时，外仓提货全部禁选，非外仓提货禁选外仓提货选项和外仓选项
				deliveryTypeOptions = deliveryTypeOptions?.map((i: { value: string; disabled: boolean }) => {
					const isWarehouse = deliveryType === '6'
					if (isWarehouse) {
						return { ...i, disabled: true }
					} else {
						return { ...i, disabled: ['6', '4'].includes(i.value) ? true : false }
					}
				})
			} else if (hasNetBatch) {
				//  有网批商品时，禁用外仓提货(6)和外仓(4)选项
				deliveryTypeOptions = deliveryTypeOptions?.map((i: { value: string; disabled?: boolean }) => {
					return { ...i, disabled: ['6', '4'].includes(i.value) ? true : !!i.disabled }
				})
			}

			/*
				如发货单选择的订单类型是二类订单，需要将配送类型进行更新：
				如配送类型中有：外仓、外仓提货、自提，则需要隐藏，并提示用户配送类型变化。此处无需处理用户是否已经选择了配送类型
				如配送类型没有 外仓和外仓提货，自提，则不做提示
				*/
			if (
				!HistoryState?.deliveryId &&
				configType.some((i: string) => ['4', '3', '6'].includes(i)) &&
				orderType === 4
			)
				message.info('配送类型有调整，请重新选择')

			if (
				!HistoryState?.deliveryId &&
				configType.some((i: string) => ['4', '6'].includes(i)) &&
				(orderType === 5 || orderType === 6)
			)
				message.info('配送类型有调整，请重新选择')

			if (!HistoryState?.deliveryId) {
				const deliveryTypeChange =
					deliveryType &&
					deliveryTypeOptions.findIndex((i: { value: string; disabled?: boolean }) => i.value === deliveryType && !i.disabled) === -1
				const deliveryMethodChange = deliveryMethod && !configMethod?.[deliveryType]?.includes(deliveryMethod)

				// 如果当前选择了被禁用的类型（比如网批商品禁用了4或6），直接自动切换到“2”（工地）并且清空配送方式，不弹提示
				if (hasNetBatch && deliveryType && ['4', '6'].includes(deliveryType)) {
					formRef.current?.setValues({ deliveryType: '2', deliveryMethod: '' })
					message.info('配送类型已调整，请重新核对配送信息')
				} else if (deliveryTypeChange || deliveryMethodChange) {
					//  创建时，如果已选了配送类型,选择商品后,获取的配送类型或配送方式配置不包括原选选项,则提示且重置配送类型表单项
					formRef.current?.setValues({ deliveryType: '', deliveryMethod: '' })
					setModalData({
						title: '配送信息有更新',
						visible: true,
						description: '当前配送信息已变化',
						warningMsg: '配送信息已更新，请重新填写！',
						footer: [
							<Button type="primary" onClick={() => setModalData({ visible: false, title: '' })}>
								确定
							</Button>
						]
					})
				}
			}

			formRef.current?.setSchemaByPath('deliveryType', {
				props: {
					options: deliveryTypeOptions
				}
			})
			setConfigTypeMethod(configMethod)
		})
		.catch(err => {
			if (err.response?.data?.msg && err.response?.data?.popupType === 2) {
				setModalData({
					title: '未找到配送信息设置',
					visible: true,
					description: `${err.response.data.msg}`,
					warningMsg: '无法提交发货单，请联系管理员！',
					footer: [
						<Button type="primary" onClick={() => setModalData({ visible: false, title: '' })}>
							确定
						</Button>
					]
				})
			}
			// setSubmitLoading(false)
		})
}

/**
 * 是否展示直发函文件字段
 * @param contractInfoId 合同id（是否合同下单）
 * @param deliveryType 配送类型
 * @param orderType 订单类型
 * @param formRef 表单实例
 */
export const setDirectFileDisplay = (
	deliveryType: string,
	orderType: number,
	formRef: RefObject<FormInstance>,
	contractInfoId?: number
) => {
	const directFileDisplay = !!(contractInfoId && deliveryType === '2' && [1, 2, 4].includes(orderType))
	formRef.current?.setSchemaByPath('directFile', { hidden: !directFileDisplay })
}

//  获取重复对象
export const filterDuplicateObjects = (arr: ICommodityTableItem[], property: keyof ICommodityTableItem) => {
	const map = new Map()
	for (const obj of arr) {
		const value = obj[property]
		if (map.has(value)) {
			map.get(value).push(obj)
		} else {
			map.set(value, [obj])
		}
	}
	const duplicates = []
	for (const [key, value] of map) {
		if (value.length > 1) {
			duplicates.push(...value)
		}
	}
	return duplicates
}

//  包邮地区校验
/**
 * 包邮地区校验
 * first,second,third分别代表一二三级包邮地区
 * 一级包邮地区：西藏，新疆
 * 二级包邮地区：青海，海南
 * 三级包邮地区：其他
 * @param arr
 * @param deliveryDetails
 * @returns
 */
export const verifyPostageRegion = (arr: ICommodityTableItem[], deliveryDetails: any) => {
	// let result: POSTAGE_RESULT = POSTAGE_RESULT.NONE
	let result: 'fail' | 'confirm' | 'none' = 'none' //  fail：失败，confirm：二次确认，none：不校验
	const deliveryProvinceCode = deliveryDetails[0].provinceCode.toString() //  两边接口返回类型不一致
	const orderGradeProvinceCode = arr?.find(i => i.orderEquipmentDeliveryAddressDTO?.provinceCode)
		?.orderEquipmentDeliveryAddressDTO?.provinceCode
	const deliveryGrade = FIRST_POSTAGE_GROUP.includes(deliveryProvinceCode)
		? POSTAGE_GRADE.FIRST
		: SECOND_POSTAGE_GROUP.includes(deliveryProvinceCode)
			? POSTAGE_GRADE.SECOND
			: POSTAGE_GRADE.THIRD
	const orderGrade = arr.some(
		i =>
			![...SECOND_POSTAGE_GROUP, ...FIRST_POSTAGE_GROUP].includes(
				i?.orderEquipmentDeliveryAddressDTO?.provinceCode ?? ''
			)
	)
		? POSTAGE_GRADE.THIRD
		: arr.some(i => ![...FIRST_POSTAGE_GROUP].includes(i?.orderEquipmentDeliveryAddressDTO?.provinceCode ?? ''))
			? POSTAGE_GRADE.SECOND
			: POSTAGE_GRADE.FIRST
	if (deliveryGrade === POSTAGE_GRADE.FIRST) {
		//  发货单配送地址在西藏，新疆
		if (orderGrade === POSTAGE_GRADE.FIRST) {
			//	订单地址在西藏，新疆
			if (deliveryProvinceCode !== orderGradeProvinceCode) {
				//  不是同一个省份
				result = POSTAGE_RESULT.CONFIRM
			}
		} else {
			result = POSTAGE_RESULT.FAIL
		}
	} else if (deliveryGrade === POSTAGE_GRADE.SECOND) {
		//  发货单配送地址在青海，海南
		if (orderGrade === POSTAGE_GRADE.FIRST) {
			//  订单地址在西藏，新疆
			result = POSTAGE_RESULT.CONFIRM
		} else if (orderGrade === POSTAGE_GRADE.SECOND) {
			//  发货单配送地址和订单地址都是二级包邮
			if (deliveryProvinceCode !== orderGradeProvinceCode) {
				result = POSTAGE_RESULT.CONFIRM
			}
		} else if (orderGrade === POSTAGE_GRADE.THIRD) {
			result = POSTAGE_RESULT.FAIL
		}
	} else if (deliveryGrade === POSTAGE_GRADE.THIRD) {
		//  发货单配送地址在其他包邮地区
		if ([POSTAGE_GRADE.FIRST, POSTAGE_GRADE.SECOND].includes(orderGrade)) {
			//  订单地址在一级或二级包邮地区
			result = POSTAGE_RESULT.CONFIRM
		}
	}
	return result
}

//  判断两个值是否相等，特殊处理0和null视为相等的情况
export const isEqualSpecial = (a: unknown, b: unknown) => {
	// 检查是否为 0 和 null 的组合
	if ((a === 0 && b === null) || (a === null && b === 0)) {
		return true
	}
	return a === b
}

// 检验返利价和激励价
export const verifyCommodityRebateType = (commodityDetails: ICommodityTableItem[]) => {
	let isRebateType = false // 返利价
	let hasDifferentCommodityType = false
	let firstCommodityType
	let success = true
	let message = ''
	let isMotivateType = false // 激励价
	const isSecondOrder = commodityDetails[0].orderType === 4
	for (let i of commodityDetails) {
		if (firstCommodityType === undefined) {
			firstCommodityType = i.commodityPriceType
		}
		// 价格申请单&&是激励价的情况
		if (i.priceApplicationPriceListId && i.sceneType === 6) {
			isMotivateType = true
		}

		if (i.commodityPriceType === CHOOSE_PRICE_TYPE_ENUM.REBATE) {
			isRebateType = true
		}

		if (firstCommodityType !== i.commodityPriceType) {
			hasDifferentCommodityType = true
		}

		if ((isRebateType || isMotivateType) && hasDifferentCommodityType) {
			success = false
			message = '同个发货单不能同时使用返利价和其他价格'
			break
		}

		if ((isRebateType || isMotivateType) && isSecondOrder) {
			message = '二类订单不能使用返利价'
			success = false
			break
		}
	}

	return {
		success,
		message,
		isRebateType,
		isMotivateType
	}
}

//  计算总额和支付节点提示
export const calculateAmount = (
	formData: any,
	baseForm: RefObject<FormInstance>,
	getTotalMount: (
		payableAmount: number | string,
		nums: number,
		rows: number,
		isLastPayNode: boolean | string
	) => void,
	deliveryId: number,
	channelOutletsId: number
) => {
	if (formData?.length) {
		let mount = 0
		formData?.forEach((item: any) => {
			if (item && item.commodityQty) {
				mount = new Decimal(Number(item.commodityQty)).add(new Decimal(mount)).toNumber()
			}
		})
		if (
			formData.some(
				(i: { commodityQty: string; notShippedQtySum: number }) =>
					Number(i?.commodityQty) > i?.notShippedQtySum ||
					Number(i?.commodityQty) <= 0 ||
					/[^0-9]/.test(i?.commodityQty)
			)
		) {
			//  规则校验不通过不调接口计算金额，但计算项数和件数
			getTotalMount(0, mount, formData?.length || 0, '')
			return
		}
		const dataArr = formData?.map((i: ICommodityTableItem) => {
			return {
				orderInfoId: i?.orderInfoId,
				orderInfoLineCode: i?.code,
				// actualPaymentPrice: i?.actualPaymentPrice,
				...(i?.isShowPrice !== true ? { commodityPrice: i?.commodityPrice } : {}),
				commodityQty: i?.commodityQty,
				nodeCode: i.nodeCode,
				nodeId: i.nodeId,
				//  外仓提货才需要传
				...(baseForm.current?.getValues().deliveryType === '6'
					? {
						externalWarehouseDeliveryId:
							deliveryId && i?.externalWarehouseDeliveryId
								? i?.externalWarehouseDeliveryId
								: i?.orderDeliveryInfoId, //  创建时取orderDeliveryInfoId  编辑时有externalWarehouseDeliveryId取externalWarehouseDeliveryId表示是外仓提货商品
						externalWarehouseDeliveryDetailCode:
							deliveryId && i?.externalWarehouseDeliveryDetailCode
								? i?.externalWarehouseDeliveryDetailCode
								: i?.deliveryInfoDetailCode //  创建时取orderDeliveryInfoId  编辑时有externalWarehouseDeliveryDetailCode取externalWarehouseDeliveryDetailCode代表是外仓提货商品
					}
					: {}),
				...(deliveryId && i?.deliveryInfoDetailCode ? { code: i.deliveryInfoDetailCode } : {}), //  编辑时才要传发货单明细行号
				priceApplicationPriceListId: i?.priceApplicationPriceListId,
				productionCodeId: i?.productionCodeId,
				priceRelationId: i?.priceRelationId,
				specifiedPriceId: i?.specifiedPriceId,
				commodityId: i?.commodityId,
				commodityPriceType: i?.commodityPriceType,
				commodityPriceRelationVersion: i?.commodityPriceRelationVersion,
				priceApplicationVersion: i?.priceApplicationVersion
			}
		})
		calculateTheTotalAmountPayable({
			deliveryType: baseForm.current?.getValues().deliveryType,
			deliveryInfoType: baseForm.current?.getValues().deliveryType === '4' ? 2 : 1,
			isEdit: deliveryId ? true : false,
			orderDeliveryInfoDetailDTOList: dataArr,
			channelOutletsId,
			supplier: formData[0]?.supplier
		}).then((res: any) => {
			getTotalMount(
				res.data.tooltip === '暂无' ? '暂无' : res.data.totalAmountPayable,
				mount,
				formData?.length || 0,
				res.data.isLastPayNode
			)
		})
	}
}

// 校验网批订单的配送类型是否合法
export const validateWpCommodityDeliveryType = async (
	selectedData: ICommodityTableItem[],
	deliveryType: string | number,
	openModal: (modalConfig: any) => void,
	closeModal: () => void,
	orderSourceVal?: string | number,
	deliveryId?: string | number
): Promise<boolean> => {
	const wpCommodityData = selectedData?.filter(item => item.orderSource == 2) ?? []
	if (wpCommodityData.length > 0) {
		const orderInfoLineCodeList = wpCommodityData.map(item => item.code)
		const currentOrderSource = orderSourceVal ?? wpCommodityData[0]?.orderSource
		try {
			const checkWpRes = await checkOrderInfoLineForWp({
				deliveryType: deliveryType,
				orderInfoLineCodeList: orderInfoLineCodeList,
				orderSource: currentOrderSource as string | number,
				...(deliveryId ? { excludeDeliveryId: deliveryId } : {})
			})
			if (checkWpRes.code === '00000' && checkWpRes.data && checkWpRes.data.length > 0) {
				const columns = [
					{ title: '订单号', dataIndex: 'orderInfoCode', key: 'orderInfoCode' },
					{ title: '商品型号', dataIndex: 'commodityModel', key: 'commodityModel' },
					{ title: '失败原因', dataIndex: 'failReason', key: 'failReason' }
				]
				openModal({
					visible: true,
					title: '操作失败',
					single: true,
					warnMsg: '以下商品的配送类型需要进行调整，请核对',
					tableColumns: columns,
					failList: checkWpRes.data,
					width: 800,
					onOk: () => closeModal(),
					footer: [
						<Button key="cancel" onClick={() => closeModal()}>
							取消
						</Button>,
						<Button key="ok" type="primary" onClick={() => closeModal()}>
							好的
						</Button>
					]
				})
				return false
			}
		} catch (error: any) {
			if (error?.response?.data?.msg) {
				message.error(error.response.data.msg)
			}
			return false
		}
	}
	return true
}

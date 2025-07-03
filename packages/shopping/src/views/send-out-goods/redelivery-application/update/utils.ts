import dayjs from '@shared/deps/dayjs'
import { Address, CommodityInfo, OrderRedeliveryApply, Result, Values } from './interface'
import {
	getRedeliveryApplicationInfoById,
	getVehicleModelSpecificationInfo
} from '@/api/send-out-goods/redelivery-application'
import _ from '@shared/deps/lodash'
import React from '@shared/deps/react'

const getSelfPickupFile = (value?: string) => {
	try {
		return JSON.parse(value ?? '').map((item: Partial<{ fileName: string; fileUrl: string }>) => {
			return {
				name: item.fileName,
				src: item.fileUrl
			}
		})
	} catch (error) {
		return void 0
	}
}

const getNumber = (value: string | number = '') => {
	return isNaN(Number(value)) ? value : Number(value)
}

const getCommodityInfo = (list: Partial<CommodityInfo>[], warehouseCode: string = '') => {
	return list.map(item => {
		const {
			id,
			orderDeliveryPlanItemId,
			orderDeliveryPlanItemCode,
			originalDeliveryPlanItemId,
			orderDeliveryInfoCode,
			originalDeliveryPlanItemCode,
			deliveryPlanItemStatus,
			commodityModel,
			commodityCode,
			erpDTOList,
			commodityQty,
			canApplyQty = 0,
			shippedQty,
			applyQty = 0
		} = item
		return {
			id: orderDeliveryPlanItemId || originalDeliveryPlanItemId,
			originalId: id,
			orderDeliveryInfoCode,
			code: orderDeliveryPlanItemCode || originalDeliveryPlanItemCode,
			deliveryPlanItemStatus,
			commodityModel,
			commodityCode,
			erpDTOList,
			commodityQty,
			shippedQty,
			canRedevelopmentQty: canApplyQty,
			currentApplyQty: applyQty > canApplyQty ? canApplyQty : applyQty,
			warehouseCode
		}
	})
}

const getAddressInfo = (value: Partial<Address>) => {
	const {
		consigneeName,
		consigneePhoneNumber,
		idCardNumber,
		licensePlateNumber,
		provinceCode,
		provinceName,
		cityCode,
		cityName,
		areaCode,
		areaName,
		townCode,
		townName,
		detailedAddress
	} = _.omitBy(value, _.isNull)
	return {
		id: Date.now(),
		consigneeName,
		consigneePhoneNumber,
		idCardNumber,
		licensePlateNumber,
		provinceCode: getNumber(provinceCode),
		provinceName,
		cityCode: getNumber(cityCode),
		cityName,
		areaCode: getNumber(areaCode),
		areaName,
		townCode: getNumber(townCode),
		townName,
		detailedAddress
	} as Partial<Address>
}

const setApplyQty = (list: Partial<OrderRedeliveryApply>[], allCommmodityInfo: Partial<CommodityInfo>[]) => {
	const qtyMap: Record<string, number[]> = {}
	return [...list]
		.reverse()
		.map(item => {
			const { redevelopmentPlanItemList = [], ...rest } = item
			const list = redevelopmentPlanItemList.map(item => {
				const { originalId = 0, code = '', canRedevelopmentQty = 0, currentApplyQty = 0 } = item
				qtyMap[code] = [...(qtyMap[code] ?? []), originalId]
				const allOtherQty = allCommmodityInfo
					.filter(item => {
						const { id = 0, orderDeliveryPlanItemCode, originalDeliveryPlanItemCode } = item
						return (
							[orderDeliveryPlanItemCode, originalDeliveryPlanItemCode].includes(code) &&
							!qtyMap[code].includes(id)
						)
					})
					.reduce((prev, curr) => {
						const { applyQty = 0 } = curr
						return prev + applyQty
					}, 0)

				return {
					...item,
					currentApplyQty:
						allOtherQty > canRedevelopmentQty
							? 0
							: allOtherQty + currentApplyQty > canRedevelopmentQty
							? canRedevelopmentQty - allOtherQty
							: currentApplyQty
				}
			})
			return { redevelopmentPlanItemList: list, ...rest }
		})
		.reverse()
}

const getQtyErs = (list: Partial<OrderRedeliveryApply>[] = [], allCommmodityInfo: Partial<CommodityInfo>[]) => {
	const qtyMap: Record<string, number[]> = {}
	return [...list]
		.reverse()
		.reduce<React.ReactNode[]>((prev, curr, index) => {
			const { redevelopmentPlanItemList = [] } = curr
			const msgs = redevelopmentPlanItemList.reduce<React.ReactNode[]>((prev, item) => {
				const { code = '', originalId = 0, canRedevelopmentQty, currentApplyQty = 0 } = item
				const { applyQty = 0, canApplyQty = 0 } = allCommmodityInfo.find(item => item.id === originalId) ?? {}
				qtyMap[code] = [...(qtyMap[code] ?? []), originalId]
				const allOtherQty = allCommmodityInfo
					.filter(item => {
						const { id = 0, orderDeliveryPlanItemCode, originalDeliveryPlanItemCode } = item
						return (
							[orderDeliveryPlanItemCode, originalDeliveryPlanItemCode].includes(code) &&
							!qtyMap[code].includes(id)
						)
					})
					.reduce((prev, curr) => {
						const { applyQty = 0 } = curr
						return prev + applyQty
					}, 0)
				if (allOtherQty > canApplyQty || currentApplyQty < applyQty) {
					const currentIndex = list?.length - index
					const msg = `${
						list.length > 1 ? '改发明细-' + currentIndex : ''
					} 明细行：${code} 当前申请数量 ${applyQty} 大于可申请数量 ${currentApplyQty}，已替换为可申请数量`
					prev.push(msg)
				}
				return prev
			}, [])
			return [...prev, ...msgs]
		}, [])
		.reverse()
}

const getDataHandler = (data: Partial<Result> | null) => {
	const {
		redevelopmentDTO = {},
		addressDTOList = [],
		detailDTOList = [],
		detailDTORelatedAddressList = []
	} = data ?? {}
	const {
		id = 0,
		createdName,
		rootOrgName,
		deliveryType,
		deliveryMethod,
		pickupTime,
		selfPickupFile: selfPickupFileCopy,
		warehouseCode,
		compactVehicleReason,
		multiplePlacesUnload: multiplePlacesUnloadCopy,
		consigneeName,
		consigneePhoneNumber,
		idCardNumber,
		licensePlateNumber,
		provinceCode,
		provinceName,
		cityCode,
		cityName,
		areaCode,
		areaName,
		townCode,
		townName,
		detailedAddress
	} = redevelopmentDTO

	const selfPickupFile = getSelfPickupFile(selfPickupFileCopy)

	const multiplePlacesUnload = multiplePlacesUnloadCopy ? 2 : 1

	const addressList = [
		{
			id,
			consigneeName,
			consigneePhoneNumber,
			idCardNumber,
			licensePlateNumber,
			provinceCode,
			provinceName,
			cityCode,
			cityName,
			areaCode,
			areaName,
			townCode,
			townName,
			detailedAddress
		},
		...addressDTOList
	]

	const commodityList = [...detailDTOList, ...detailDTORelatedAddressList]

	const latestCommodityInfo = commodityList.reduce<Record<string, Partial<{ initCanApplyQty: number }>>>(
		(prev, curr) => {
			const { originalDeliveryPlanItemId = 0, canApplyQty } = curr
			return { ...prev, [originalDeliveryPlanItemId]: { initCanApplyQty: canApplyQty } }
		},
		{}
	)

	const orderRedeliveryApplyList = setApplyQty(
		addressList.map(item => {
			const { id = 0 } = _.omitBy(item, _.isNull)
			const orderConsigneeInfoDTO = getAddressInfo(item)
			const redevelopmentPlanItemList = getCommodityInfo(
				commodityList.filter(current => current.redevelopmentAddressId === id),
				warehouseCode
			)

			return { orderConsigneeInfoDTO, redevelopmentPlanItemList }
		}),
		commodityList
	)

	const qtyErs = getQtyErs(orderRedeliveryApplyList, commodityList)

	const values = {
		createdName,
		rootOrgName,
		deliveryType,
		deliveryMethod,
		pickupTime: pickupTime ? dayjs(pickupTime).format('YYYY-MM-DD HH:mm') : void 0,
		selfPickupFile,
		warehouseCode,
		compactVehicleReason,
		multiplePlacesUnload,
		orderRedeliveryApplyList,
		latestCommodityInfo,
		qtyErs
	}

	return values
}

const getRedeliveryApplicationInfoValues = (id: string | number = 0) => {
	return new Promise<Partial<Values>>((resolve, reject) => {
		const list = [
			getVehicleModelSpecificationInfo<Partial<{ vehicleSpecifications: string }>[] | null>(id),
			getRedeliveryApplicationInfoById<Partial<Result> | null>(id)
		]
		Promise.all(list)
			.then(list => {
				const [{ data: vehicleModelSpecificationInfo }, { data: redeliveryApplicationInfo }] = list
				const vehicleSpecificationsList = (
					vehicleModelSpecificationInfo as Partial<{ vehicleSpecifications: string }>[]
				).map(item => item.vehicleSpecifications)
				const params = getDataHandler(redeliveryApplicationInfo as Partial<Result>)
				resolve({
					...params,
					vehicleSpecificationsList
				})
			})
			.catch(reject)
	})
}

export { getCommodityInfo, getQtyErs, getDataHandler, getRedeliveryApplicationInfoValues }

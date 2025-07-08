import { CommodityInfo, Result, Values } from '../../redelivery-application/update/interface'
import { getRedeliveryApplicationInfoById } from '@/api/send-out-goods/redelivery-application'
import { getCommodityInfo } from '../../redelivery-application/update/utils'
import React from '@shared/deps/react'

const getNumber = (value: string | number = '') => {
	return isNaN(Number(value)) ? value : Number(value)
}

const getQtyErs = (list: Partial<CommodityInfo>[] = []) => {
	return list.reduce<React.ReactNode[]>((prev, curr) => {
		const { originalDeliveryPlanItemCode, canApplyQty = 0, applyQty = 0 } = curr
		if (applyQty > canApplyQty) {
			const msg = `明细行：${originalDeliveryPlanItemCode} 当前申请数量 ${applyQty} 大于可申请数量 ${canApplyQty}，已替换为可申请数量`
			prev.push(msg)
		}
		return prev
	}, [])
}

const getDataHandler = (data: Partial<Result> | null) => {
	const { redevelopmentDTO = {}, detailDTOList = [], detailDTORelatedAddressList = [] } = data ?? {}
	const {
		id = 0,
		createdName,
		rootOrgName,
		deliveryMethod,
		logisticsCompany,
		insuredAmount,
		warehouseCode,
		consigneeName,
		consigneePhoneNumber,
		idCardNumber,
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

	const consigneeAddress = {
		codes: [provinceCode, cityCode, areaCode, townCode].map(getNumber),
		names: [provinceName, cityName, areaName, townName],
		detailed: detailedAddress
	}

	const commodityList = [...detailDTOList, ...detailDTORelatedAddressList]

	const redevelopmentPlanItemList = getCommodityInfo(commodityList, warehouseCode)

	const latestCommodityInfo = commodityList.reduce<Record<string, Partial<{ initCanApplyQty: number }>>>(
		(prev, curr) => {
			const { originalDeliveryPlanItemId = 0, canApplyQty } = curr
			return { ...prev, [originalDeliveryPlanItemId]: { initCanApplyQty: canApplyQty } }
		},
		{}
	)

	const qtyErs = getQtyErs(commodityList)

	const values = {
		createdName,
		rootOrgName,
		deliveryMethod,
		warehouseCode,
		logisticsCompany,
		insuredAmount,
		consigneeName,
		consigneePhoneNumber,
		idCardNumber,
		consigneeAddress,
		redevelopmentPlanItemList,
		latestCommodityInfo,
		qtyErs
	}

	return values
}

const getRedeliveryApplicationInfoValues = (id: string | number = 0) => {
	return new Promise<Partial<Values>>((resolve, reject) => {
		getRedeliveryApplicationInfoById<Partial<Result> | null>(id)
			.then(({ data }) => {
				const params = getDataHandler(data)
				resolve(params)
			})
			.catch(reject)
	})
}

export { getDataHandler, getRedeliveryApplicationInfoValues }

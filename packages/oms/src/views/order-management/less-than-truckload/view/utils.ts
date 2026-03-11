import { Result } from '../../redelivery-application/view/interface'
import { Values } from '../../redelivery-application/view/interface'
import {
	getPaymentProofInfo,
	getRedeliveryApplicationInfoById,
	getRedevelopmentFailRecordById
} from '@/api/order-management/redelivery-application'
import _ from '@shared/deps/lodash'
import { deepOmitBy, toPrice } from '@/utils/common'
import { getCommodityInfo } from '../../redelivery-application/view/utils'
import { getLtlInfo } from '@/api/order-management/less-than-truckload'
import { ACTION_STATUS } from './config'

const getSelfPickupFile = (value?: string) => {
	try {
		return JSON.parse(value ?? '')
	} catch (error) {
		return void 0
	}
}

const getDataHandler = (data: Partial<Result> | null, action?: ACTION_STATUS) => {
	const {
		redevelopmentDTO = {},
		detailDTOList = [],
		detailDTORelatedAddressList = [],
		deliveryItemDTOList
	} = data ?? {}
	const {
		applyCode,
		createdName,
		rootOrgName,
		deliveryType,
		deliveryMethod,
		warehouseCode,
		compactVehicleReason,
		multiplePlacesUnload: multiplePlacesUnloadCopy,
		consigneeName,
		consigneePhoneNumber,
		idCardNumber,
		provinceName,
		cityName,
		areaName,
		townName,
		detailedAddress,
		logisticsCompany,
		acceptSetPacking,
		isInsured,
		insuredAmount,
		finalProductStorageRemark
	} = redevelopmentDTO

	const multiplePlacesUnload = multiplePlacesUnloadCopy ? 2 : 1

	const consigneeAddress = {
		names: [provinceName, cityName, areaName, townName],
		detailedAddress
	}

	const commodityList = [...detailDTOList, ...detailDTORelatedAddressList]

	const redevelopmentPlanItemList = getCommodityInfo(commodityList, warehouseCode, action)

	const latestCommodityInfo = commodityList.reduce<Record<string, Partial<{ initCanApplyQty: number }>>>(
		(prev, curr) => {
			const { originalDeliveryPlanItemId = 0, canApplyQty } = curr
			return { ...prev, [originalDeliveryPlanItemId]: { initCanApplyQty: canApplyQty } }
		},
		{}
	)

	const values = {
		applyCode,
		createdName,
		rootOrgName,
		deliveryType,
		deliveryMethod,
		logisticsCompany,
		warehouseCode,
		compactVehicleReason,
		multiplePlacesUnload,
		latestCommodityInfo,
		acceptSetPacking,
		isInsured: isInsured ? 1 : 0,
		insuredAmount: toPrice(insuredAmount ?? 0),
		consigneeName,
		consigneePhoneNumber,
		idCardNumber,
		consigneeAddress,
		redevelopmentPlanItemList,
		finalProductStorageRemark,
		deliveryItemDTOList
	}

	return values
}

const getRedeliveryApplicationInfoValues = (id: string | number = 0, action?: ACTION_STATUS) => {
	return new Promise<Partial<Values>>((resolve, reject) => {
		const list = [
			getRedeliveryApplicationInfoById<Partial<Result> | null>(id),
			getLtlInfo(id),
			getRedevelopmentFailRecordById(id),
			getPaymentProofInfo(id)
		]
		Promise.all(list)
			.then(list => {
				const [redeliveryApplicationInfo, ltlInfoList, redevelopmentFailRecord, paymentProofInfo] = list.map(
					item => item.data
				)
				const params = getDataHandler(redeliveryApplicationInfo as Partial<Result>, action)

				const [firstPaymentProofInfo = {}] = paymentProofInfo ?? []
				const {
					paymentProof: paymentProofCopy = '[]',
					invoicingInfo,
					invoice: invoiceCopy = '[]'
				} = firstPaymentProofInfo
				const paymentProof = JSON.parse(paymentProofCopy)
				const invoice = JSON.parse(invoiceCopy)

				const applyFailRecord = redevelopmentFailRecord?.filter(
					(item: { submitResult: number }) => item.submitResult === 2
				)
				const failRecord = redevelopmentFailRecord?.filter(
					(item: { omsOperateResult: number }) => item.omsOperateResult === 2
				)
				resolve({
					...params,
					ltlInfoList: deepOmitBy(ltlInfoList, value => value === 0),
					paymentProof,
					invoicingInfo,
					invoice,
					applyFailRecord,
					failRecord
				})
			})
			.catch(reject)
	})
}

export { getSelfPickupFile, getDataHandler, getRedeliveryApplicationInfoValues }

import dayjs from '@shared/deps/dayjs'
import { Result } from '../update/interface'
import {
	getPaymentProofInfo,
	getPriceDifference,
	getRedeliveryApplicationInfoById,
	getRedevelopmentFailRecordById,
	getVehicleAllocationPlan,
	getVehicleModelSpecificationInfo
} from '@/api/send-out-goods/redelivery-application'
import _ from '@shared/deps/lodash'
import { PayPriceDifferenceInfo, Values, CommodityInfo } from './interface'

const getSelfPickupFile = (value?: string) => {
	try {
		return JSON.parse(value ?? '')
	} catch (error) {
		return void 0
	}
}

const getPayPriceDifferenceInfo = (list: Partial<PayPriceDifferenceInfo>[] = []) => {
	const [first] = list
	if (!first) return
	const {
		multiplePlacesUnloadDistance,
		compensationPrice = 0,
		insufficientVehicleCompensationPrice = 0,
		paymentAccountId
	} = first
	const priceDifferenceTotal = _.round(compensationPrice + insufficientVehicleCompensationPrice, 2)
	return {
		payPriceDifference: 1,
		multiplePlacesUnloadDistance,
		compensationPrice,
		insufficientVehicleCompensationPrice,
		priceDifferenceTotal,
		paymentAccountId
	}
}

const getCommodityInfo = (list: Partial<CommodityInfo>[] = [], warehouseCode?: string) => {
	return list.map(item => {
		const {
			id,
			orderDeliveryInfoCode,
			originalDeliveryPlanItemId,
			originalDeliveryPlanItemCode,
			deliveryPlanItemStatus,
			commodityModel,
			commodityCode,
			erpDTOList,
			commodityQty,
			canApplyQty = 0,
			allocatedQty,
			shippedQty,
			applyQty = 0,
			releaseQty,
			redevelopmentSatisfiable,
			redevelopmentNotSatisfiableReason,
			redevelopmentNotSatisfiableReasonMsg,
			commodityQtySubmit = 0,
			canApplyQtySubmit = 0,
			applyQtySubmit = 0
		} = item
		return {
			id,
			orderDeliveryInfoCode,
			originalDeliveryPlanItemId,
			originalDeliveryPlanItemCode,
			deliveryPlanItemStatus,
			commodityModel,
			commodityCode,
			erpDTOList,
			commodityQty,
			shippedQty,
			releaseQty,
			allocatedQty,
			canApplyQty,
			currentApplyQty: applyQty,
			warehouseCode,
			redevelopmentSatisfiable,
			redevelopmentNotSatisfiableReason,
			redevelopmentNotSatisfiableReasonMsg,
			commodityQtySubmit,
			canApplyQtySubmit,
			applyQtySubmit
		}
	})
}

const getDataHandler = (data: Partial<Result> | null) => {
	const {
		redevelopmentDTO = {},
		addressDTOList = [],
		detailDTOList = [],
		detailDTORelatedAddressList = [],
		deliveryItemDTOList = []
	} = data ?? {}
	const {
		id = 0,
		applyCode,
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

	const orderRedeliveryApplyList = addressList.map(item => {
		const {
			id = 0,
			consigneeName,
			consigneePhoneNumber,
			idCardNumber,
			licensePlateNumber,
			provinceName,
			cityName,
			areaName,
			townName,
			detailedAddress
		} = _.omitBy(item, _.isNull)
		const consigneeAddress = {
			names: [provinceName, cityName, areaName, townName],
			detailedAddress
		}
		const redevelopmentPlanItemList = getCommodityInfo(
			commodityList.filter(item => item.redevelopmentAddressId === id),
			warehouseCode
		)
		return {
			consigneeName,
			consigneePhoneNumber,
			idCardNumber,
			licensePlateNumber,
			consigneeAddress,
			redevelopmentPlanItemList
		}
	})

	const values = {
		applyCode,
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
		deliveryItemDTOList
	}

	return values
}

const getRedeliveryApplicationInfoValues = (id: string | number = 0) => {
	return new Promise<Partial<Values>>((resolve, reject) => {
		const list = [
			getVehicleModelSpecificationInfo<Partial<{ vehicleSpecifications: string }>[] | null>(id),
			getRedeliveryApplicationInfoById<Partial<Result> | null>(id),
			getPriceDifference(id),
			getRedevelopmentFailRecordById(id),
			getVehicleAllocationPlan(id),
			getPaymentProofInfo(id)
		]
		Promise.all(list)
			.then(list => {
				const [
					vehicleModelSpecificationInfo,
					redeliveryApplicationInfo,
					priceDifference,
					redevelopmentFailRecord,
					vehicleAllocationPlan,
					paymentProofInfo
				] = list.map(item => item.data)
				const vehicleSpecificationsList = (
					vehicleModelSpecificationInfo as Partial<{ vehicleSpecifications: string }>[]
				).map(item => item.vehicleSpecifications)
				const params = getDataHandler(redeliveryApplicationInfo as Partial<Result>)

				const payPriceDifferenceInfo = getPayPriceDifferenceInfo(priceDifference)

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
					...payPriceDifferenceInfo,
					vehicleSpecificationsList,
					vehicleAllocationPlan,
					paymentProof,
					invoice,
					invoicingInfo,
					applyFailRecord,
					failRecord
				})
			})
			.catch(reject)
	})
}

export { getCommodityInfo, getDataHandler, getRedeliveryApplicationInfoValues }

import dayjs from '@shared/deps/dayjs'
import { CommodityInfo, ErpDTO, PayPriceDifferenceInfo, Result, Values } from './interface'
import {
	getPaymentProofInfo,
	getPriceDifference,
	getRedeliveryApplicationInfoById,
	getRedevelopmentFailRecordById,
	getVehicleAllocationPlan,
	getVehicleModelSpecificationInfo
} from '@/api/order-management/redelivery-application'
import _ from '@shared/deps/lodash'
import { ACTION_STATUS } from './config'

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

const getRedevelopmentFailInfo = (record: Partial<CommodityInfo>, action?: ACTION_STATUS) => {
	const {
		canApplyQty = 0,
		applyQty = 0,
		redevelopmentSatisfiable: redevelopmentSatisfiableCopy,
		redevelopmentNotSatisfiableReasonMsg: redevelopmentNotSatisfiableReasonMsgCopy,
		redevelopmentNotSatisfiableReason: redevelopmentNotSatisfiableReasonCopy
	} = record
	const canApplyQtyError = canApplyQty < applyQty
	const redevelopmentSatisfiable = canApplyQtyError ? 0 : Number(redevelopmentSatisfiableCopy)
	const redevelopmentNotSatisfiableReason = canApplyQtyError ? '6' : redevelopmentNotSatisfiableReasonCopy
	const redevelopmentNotSatisfiableReasonMsg = canApplyQtyError
		? '申请数量已超过可改发数量'
		: redevelopmentNotSatisfiableReasonMsgCopy
	if (action !== ACTION_STATUS.VIEW) {
		return {
			redevelopmentSatisfiable,
			redevelopmentNotSatisfiableReason,
			redevelopmentNotSatisfiableReasonMsg
		}
	}
}

const getCommodityInfo = (list: Partial<CommodityInfo>[] = [], warehouseCode?: string, action?: ACTION_STATUS) => {
	return list.map(item => {
		const {
			id,
			orderDeliveryPlanItemCode,
			originalDeliveryPlanItemCode,
			canApplyQty = 0,
			allocatedQty,
			applyQty = 0,
			erpSellableStockQuantity = 0,
			warehouseCode: _warehouseCode,
			...rest
		} = item
		const redevelopmentSatisfiableInfo = getRedevelopmentFailInfo(item, action)
		return {
			id,
			code: orderDeliveryPlanItemCode || originalDeliveryPlanItemCode,
			allocatedQty,
			canApplyQty,
			currentApplyQty: applyQty,
			warehouseCode,
			erpSellableStockQuantity,
			...rest,
			...redevelopmentSatisfiableInfo
		}
	})
}

const getDataHandler = (data: Partial<Result> | null, action?: ACTION_STATUS) => {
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
		detailedAddress,
		finalProductStorageRemark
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
			warehouseCode,
			action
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
		finalProductStorageRemark,
		deliveryItemDTOList
	}

	return values
}

const getRedeliveryApplicationInfoValues = (id: string | number = 0, action?: ACTION_STATUS) => {
	return new Promise<Partial<Values>>((resolve, reject) => {
		const list = [
			getVehicleModelSpecificationInfo(id),
			getRedeliveryApplicationInfoById<Partial<Result> | null>(id),
			getRedevelopmentFailRecordById(id),
			getPriceDifference(id),
			getVehicleAllocationPlan(id),
			getPaymentProofInfo(id)
		]
		Promise.all(list)
			.then(list => {
				const [
					vehicleModelSpecificationInfo,
					redeliveryApplicationInfo,
					redevelopmentFailRecord,
					priceDifference,
					allocateVehicleInfoList,
					paymentProofInfo
				] = list.map(item => item.data)
				const vehicleSpecificationsList = (
					vehicleModelSpecificationInfo as Partial<{ vehicleSpecifications: string }>[]
				).map(item => item.vehicleSpecifications)
				const params = getDataHandler(redeliveryApplicationInfo as Partial<Result>, action)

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
					allocateVehicleInfoList,
					vehicleSpecificationsList,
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

export { getCommodityInfo, getDataHandler, getRedeliveryApplicationInfoValues }

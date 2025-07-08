import _ from '@shared/deps/lodash'
import { CommodityInfo } from '../view/interface'

const JD_NODE_NAME = '基地人员审批'

const getCompensationInfo = (
	value: Partial<{
		paymentAccountId: number
		multiplePlacesUnloadDistance: string
		insufficientVehicleCompensationPrice: number
		compensationPrice: number
		redevelopmentId: number
	}>,
	options: Partial<{ payPriceDifference: number; taskName: string }>
) => {
	const {
		paymentAccountId,
		multiplePlacesUnloadDistance,
		insufficientVehicleCompensationPrice = 0,
		compensationPrice = 0,
		redevelopmentId
	} = value
	const { payPriceDifference, taskName } = options
	const priceDifferenceTotal = _.round(insufficientVehicleCompensationPrice + compensationPrice, 2)
	if (!payPriceDifference || taskName !== JD_NODE_NAME) return
	return {
		paymentAccountId,
		multiplePlacesUnloadDistance,
		insufficientVehicleCompensationPrice,
		compensationPrice,
		priceDifferenceTotal,
		orderDeliveryInfoRedevelopmentId: redevelopmentId
	}
}

const getAllocateVehicleInfoList = (
	list: Partial<{}>[] = [],
	options: Partial<{ taskName: string; redevelopmentId: string | number }>
) => {
	const { taskName, redevelopmentId } = options
	if (taskName !== JD_NODE_NAME) return
	return list.map(item => ({
		...item,
		orderDeliveryInfoRedevelopmentId: redevelopmentId
	}))
}

const getSatisfiableInfoList = (list: Partial<CommodityInfo>[] = []) => {
	return list.reduce<Partial<CommodityInfo>[]>((arr, cur) => {
		const {
			id,
			redevelopmentSatisfiable,
			redevelopmentNotSatisfiableReason,
			redevelopmentNotSatisfiableReasonMsg
		} = cur
		if (!redevelopmentSatisfiable) {
			arr.push({
				id,
				redevelopmentSatisfiable: Boolean(redevelopmentSatisfiable),
				redevelopmentNotSatisfiableReason,
				redevelopmentNotSatisfiableReasonMsg:
					Number(redevelopmentNotSatisfiableReason) === 6 ? redevelopmentNotSatisfiableReasonMsg : ''
			})
		}
		return arr
	}, [])
}

const getDimensionalityReduction = (list: Partial<{ redevelopmentPlanItemList: Partial<CommodityInfo>[] }>[] = []) => {
	return list.reduce<Partial<CommodityInfo>[]>((arr, cur) => {
		const { redevelopmentPlanItemList = [] } = cur
		return arr.concat(redevelopmentPlanItemList)
	}, [])
}

export { getCompensationInfo, getAllocateVehicleInfoList, getSatisfiableInfoList, getDimensionalityReduction }

import { getDeliveryTypeMethod } from '@/api/send-out-goods/redelivery-application'
import { DeliveryTypeConfig } from './interface'
import { Values } from './components/order-redelivery-apply-list/interface'
import { Columns as CommodityInfo } from './components/commodity-select/modal/interface'

const getDeliveryConfig = () => {
	return new Promise<Partial<DeliveryTypeConfig> | null>(resolve => {
		getDeliveryTypeMethod<DeliveryTypeConfig>()
			.then(({ data }) => {
				resolve(data)
			})
			.catch(() => resolve({}))
	})
}

const jsonStringify = (value: any) => {
	try {
		return JSON.stringify(value)
	} catch {}
}

const getSubmitDataHandler = (values: Record<string, any>) => {
	return new Promise<Record<string, any>>((resolve, reject) => {
		const {
			createdName,
			rootOrgName,
			deliveryType,
			deliveryMethod,
			pickupTime,
			warehouseCode,
			multiplePlacesUnload: multiplePlacesUnloadCopy,
			compactVehicleReason,
			vehicleSpecificationsList: vehicleSpecificationsListCopy,
			selfPickupFile: selfPickupFiles,
			orderRedeliveryApplyList = []
		} = values
		const [first = {}] = orderRedeliveryApplyList
		const { redevelopmentPlanItemList } = first
		if (redevelopmentPlanItemList?.length) {
			const orderRedevelopmentDetailDTOList = orderRedeliveryApplyList.map((item: Partial<Values>) => {
				const { orderConsigneeInfoDTO: consigneeInfo = {}, redevelopmentPlanItemList: commodityList } = item
				const { id, isDefault, addressType, warehouseCode: companyWarehouseCode, ...result } = consigneeInfo
				const multiplePlacesUnload = multiplePlacesUnloadCopy
					? multiplePlacesUnloadCopy === 1
						? false
						: true
					: void 0
				const vehicleSpecificationsList = vehicleSpecificationsListCopy?.map((item: string) => {
					return { vehicleSpecifications: item }
				})
				const selfPickupFile = jsonStringify(
					selfPickupFiles?.map((item: Partial<{ name: string; src: string }>) => {
						const { name, src } = item
						return { fileName: name, fileUrl: src }
					})
				)
				const orderConsigneeInfoDTO = {
					...result,
					companyWarehouseCode,
					deliveryType,
					deliveryMethod,
					pickupTime: pickupTime ? new Date(pickupTime) : void 0,
					warehouseCode,
					multiplePlacesUnload,
					compactVehicleReason,
					vehicleSpecificationsList,
					selfPickupFile
				}
				const redevelopmentPlanItemDTOList = commodityList?.map((item: Partial<CommodityInfo>) => {
					const { id, code, currentApplyQty } = item
					return { id, code, applyQty: currentApplyQty }
				})
				return { orderConsigneeInfoDTO, redevelopmentPlanItemDTOList }
			})
			const params = {
				orderRedevelopmentDetailDTOList
			}
			resolve(params)
		} else {
			reject('改发商品明细不能为空')
		}
	})
}

export { getDeliveryConfig, getSubmitDataHandler }

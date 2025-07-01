import { Columns as CommodityInfo } from '../../redelivery-application/create/components/commodity-select/modal/interface'
import { street } from '../../redelivery-application/create/components/receive-info-select/modal/address/utils'
import store from '@/store'

const getSubmitDataHandler = (values: Record<string, any>) => {
	const { whole = {} } = store.getState().counter.administrativeCode ?? {}
	return new Promise<Record<string, any>>((resolve, reject) => {
		const {
			createdName,
			rootOrgName,
			deliveryMethod,
			logisticsCompany,
			warehouseCode,
			acceptSetPacking,
			isInsured,
			insuredAmount,
			consigneeName,
			consigneeAddress,
			consigneePhoneNumber,
			idCardNumber,
			redevelopmentPlanItemList: commodityList = []
		} = values
		if (commodityList?.length) {
			const { codes = [], detailed: detailedAddress } = consigneeAddress
			const [provinceCode, cityCode, areaCode, townCode] = codes
			console.log(consigneeAddress, street)
			const orderConsigneeInfoDTO = {
				deliveryType: 0,
				deliveryMethod,
				warehouseCode,
				logisticsCompany,
				acceptSetPacking,
				isInsured: Boolean(isInsured),
				insuredAmount,
				consigneeName,
				consigneePhoneNumber,
				idCardNumber,
				provinceCode,
				provinceName: whole[provinceCode],
				cityCode,
				cityName: whole[cityCode],
				areaCode,
				areaName: whole[areaCode],
				townCode,
				townName: street[areaCode]?.find(item => item.value === townCode)?.label,
				detailedAddress
			}
			const redevelopmentPlanItemDTOList = commodityList?.map((item: Partial<CommodityInfo>) => {
				const { id, code, initCanApplyQty, currentApplyQty } = item
				return { id, code, canApplyQty: initCanApplyQty, applyQty: currentApplyQty }
			})
			const params = {
				orderRedevelopmentDetailDTOList: [{ orderConsigneeInfoDTO, redevelopmentPlanItemDTOList }]
			}
			resolve(params)
		} else {
			reject('改发商品明细不能为空')
		}
	})
}

export { getSubmitDataHandler }

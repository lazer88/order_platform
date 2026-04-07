import { message } from '@shared/deps/antd'
import { CheckCommondity, FailCommodity, QuickContextProps, SubmitOrderCommodity } from './interface'
import { NAME_KEY_ENUM } from './config'
import _ from '@shared/deps/lodash'
import { changeToSaleType } from '../purchase-btn'

const getCheckCommodityHandler = (value: Partial<QuickContextProps>) => {
	return new Promise<Partial<CheckCommondity>[]>((resolve, reject) => {
		const { tabsKey } = value
		if (tabsKey) {
			const TABS_NAME = NAME_KEY_ENUM[tabsKey]
			const selectedRowKeys = value[`${TABS_NAME}_SELECTED_ROW_KEYS`]
			if (selectedRowKeys?.length) {
				const amount = selectedRowKeys.reduce<Partial<CheckCommondity>[]>((arr, key) => {
					const {
						commodityName,
						commodityCode,
						commodityId,
						commodityModel,
						num,
						productionCodeId,
						specificationList,
						attribute,
						businessClassification
					} = value[`${TABS_NAME}_LIST`]?.find(item => item.commodityRowKey === key) ?? {}
					const item: Partial<CheckCommondity> = {
						code: commodityCode,
						commodityId,
						model: commodityModel,
						title: commodityName,
						orderQuantity: num,
						saleType: changeToSaleType(businessClassification!, attribute!)
					}
					if (productionCodeId) {
						const { displayName } =
							specificationList?.find(item => item.productionCodeId === productionCodeId) ?? {}
						item.displayName = displayName
						item.productionCodeId = productionCodeId
					}
					arr.push(item)
					return arr
				}, [])
				resolve(amount)
			} else {
				message.error('请选择商品')
				reject()
			}
		}
	})
}

const submitInfoHandler = (value: Partial<QuickContextProps>, failCommodityList?: Partial<FailCommodity>[]) => {
	const { tabsKey } = value
	if (tabsKey) {
		const TABS_NAME = NAME_KEY_ENUM[tabsKey]
		const selectedRowKeys = value[`${TABS_NAME}_SELECTED_ROW_KEYS`]
		const commodityList = selectedRowKeys?.reduce<Partial<SubmitOrderCommodity>[]>((list, key) => {
			const {
				commodityId,
				commodityCode,
				commodityModel,
				num,
				deliveryPeriod,
				price,
				priceId,
				productionCodeId,
				specificationList,
				priceList
			} = value[`${TABS_NAME}_LIST`]?.find(item => item.commodityRowKey === key) ?? {}
			if (!failCommodityList?.some(item => item.commodityId === commodityId)) {
				const {
					displayName,
					productionCode,
					priceList: speciPriceList,
					propertyList
				} = specificationList?.find(speci => speci.productionCodeId === productionCodeId) ?? {}
				console.log(priceId)
				const {
					id: specifiedPriceId,
					name: priceName,
					type: priceType,
					priceRelationId
				} = priceList?.find(price => price.priceRelationId === priceId) ??
				speciPriceList?.find(price => price.priceRelationId === priceId) ??
					{}
				list.push({
					commodityId,
					commodityCode,
					commodityModel,
					commodityPrice: price,
					commodityPriceName: priceName,
					commodityPriceType: priceType ?? (price ? 1 : void 0),
					commodityTotalQty: num,
					commodityAttribute: Number(value.tabsKey),
					isCustomize: false,
					productLine: 1,
					deliveryPeriod,
					productionCodeId,
					productionCode,
					specifiedPriceId,
					priceRelationId,
					actualPaymentPrice: price,
					displayName,
					commoditySpecifications: JSON.stringify(
						propertyList?.map(property => ({
							name: property.propertyName,
							value: property.propertyValue
						}))
					)
				})
			}
			return list
		}, [])
		const tabKey = Number(value.tabsKey)
		const orderType = tabKey === 3 ? 4 : tabKey // 二类订单orderType是4，但tabKey是3
		return {
			commodityList,
			orderType,
			orderSource: 1,
			placeOrderType: 1
		}
	}
}

export { getCheckCommodityHandler, submitInfoHandler }

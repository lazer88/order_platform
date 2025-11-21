export interface TProductColumns {
  deviceDetailId?: number | string
  series?: string
  greeCommodityModel?: string
  deviceNum?: string
  unitModel?: string
  productType?: number | string // 1 标准 2 非标 或后端返回文本
  deliveryTime?: number
  ratedAirflow?: number
  quantity?: number
  factoryForm?: string
  unitPriceInclTax?: number | string
  unitElectricalPriceInclTax?: number | string
  unitSparePartsPriceInclTax?: number | string
  totalUnitPriceInclTax?: number | string
  subtotalInclTax?: number | string
  assemblyFeeTotalInclTax?: number | string
  factoryPrice?: number | string
}
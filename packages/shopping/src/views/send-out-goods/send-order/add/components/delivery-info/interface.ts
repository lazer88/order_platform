

//  收货人和自提人
interface ISelfReceiveTable {
    id: number
    name?: string
    mobilePhone?: string
    isDefault?: number
    detailAddress?: string
    addressType?: string
    idCardNumber?: string
    licensePlateNumber?: string
    isNew?: boolean //  判断是否为新增的数据，新增的数据点击取消删除整行
    provinceCode?: number
    provinceName?: string
    cityCode?: number
    cityName?: string
    downtownCode?: number
    downtownName?: string
    areaCode?: number
    areaName?: string
    townCode?: number
    townName?: string
    warehouseName?: string,
    consigneeName?: string,
    consigneePhoneNumber?: string,
    detailedAddress?: string
    warehouseCode?: string
}


//  数据字典order_delivery_type：1-小库，2-工地，3-自提，4-外仓，5-基地，6-外仓提货
type TypeDeliveryType = '1' | '2' | '3' | '4' | '6'

export type { ISelfReceiveTable, TypeDeliveryType }

export interface MergeInfo {
	[key: string]: {
		rowSpan: number
		value: any
	}
}
export const headerData = [
	{ title: 'orderInfoCode', dataIndex: '订单号' },
	{ title: 'priceApplicationPriceCode', dataIndex: '特价编号' },
	{ title: 'deviceName', dataIndex: '设备名称' },
	{ title: 'commodityModel', dataIndex: '设备型号' },
	{ title: 'commodityCode', dataIndex: '物料编码' },
	{ title: 'deviceCode', dataIndex: '设备编码' },
	{ title: 'unit', dataIndex: '单位' },
	{ title: 'commodityTotalQty', dataIndex: '数量' },
	{ title: 'purchasePrice', dataIndex: '单价（含税）' },
	{ title: 'purchasePriceExcludeTax', dataIndex: '单价（不含税）' },
	{ title: 'selectionNum', dataIndex: '评审单号' },
	{ title: 'externalResidualPressure', dataIndex: '备注' }
]
export interface IprintData {
	contractNo: string
	projectCode: string
	projectName: string
	orderInfoCode: string
	commodityList: ICommodityList[]
	equipmentDeliveryAddress?: any
	equipmentDeliveryDate?: number
}

//  表格数据数据
export interface ICommodityList {
	[key: string]: any
	commodityId?: number
	orderInfoCode?: string
	priceApplicationPriceCode: string
	deviceName?: string
	deviceModel?: string
	commodityCode?: string
	deviceCode?: string
	unit: string
	commodityTotalQty?: number
	purchasePrice?: number
	purchasePriceExcludeTax?: string
	selectionNum?: string
	externalResidualPressure?: string
}

export const A4xmm = 210 //  A4宽毫米
export const A4ymm = 297 //  A4长毫米

export const A4hieght = (window.devicePixelRatio * 96 * A4xmm) / 25.4 - 173 //  A4像素高度

import Decimal from 'decimal.js'
import dayjs from '@shared/deps/dayjs'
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
	totalQty: number
	totalPurchasePrice: string | null
	totalPurchasePriceExcludeTax: string | null
	orderConfirmPersonList?: IPersonList[]
	reviewPersonList?: IPersonList[]
	priceConfirmPersonList?: IPersonList[]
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
	purchasePrice?: string | null
	purchasePriceExcludeTax?: string | null
	selectionNum?: string
	externalResidualPressure?: string
}
export interface IPersonList {
	name?: string
	handleTime?: number
}

export const A4xmm = 210 //  A4宽毫米
export const A4ymm = 297 //  A4长毫米

// 将毫米转换为英寸
const A4WidthInches = A4ymm / 25.4;
// 屏幕的DPI（每英寸点数）
const screenDPI = 96;
// 设备像素比
const devicePixelRatio = window.devicePixelRatio || 1;
// 计算A4纸的宽度（像素）
export  const A4WidthPixels = A4WidthInches * screenDPI * devicePixelRatio;

export const A4hieght = (window.devicePixelRatio * 96 * A4xmm) / 25.4 - 173 //  A4像素高度

export const processCommodityList = (data: IprintData) => {
	const newCommodityList =
		data.commodityList?.map(item => ({
			...item,
			orderInfoCode: data.orderInfoCode,
			externalResidualPressure: item.externalResidualPressure ? `机外余压${item.externalResidualPressure}` : ''
		})) || []
	const lastObj: ICommodityList = {
		orderInfoCode: '',
		priceApplicationPriceCode: '',
		commodityModel: '合计',
		unit: '',
		commodityTotalQty: data.totalQty,
		purchasePrice: data.totalPurchasePrice,
		purchasePriceExcludeTax: data.totalPurchasePriceExcludeTax
	}
	const result = {
		...data,
		commodityList: [...newCommodityList, lastObj] // 最后一行展示合计
	}
	return result
}

export const handelPersion = (persionList: IPersonList[]) => {
	return persionList
		?.map(item => {
			const formattedTime = item?.handleTime ? dayjs(item?.handleTime).format('YYYY-MM-DD HH:mm:ss') : ''
			return `${item?.name}，${formattedTime}`
		})
		.join('，')
}

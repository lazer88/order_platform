import {
	get,
	post,
	del,
	COMMODITY_API,
	ORDER_CLIENT_API,
	put,
	CONTRACT_API,
	FINANCE_V2_API,
	FINANCE_API
} from '@/api/request'
import { ORDER_ADMIN_API } from '@oms/api/request'

// 商品列表搜索
export const getCommodityList = (params: object) => get(`${COMMODITY_API}/mallCommoditySearch/search`, { params })

// 根据计划月份查询月计划配置
export const getMallMonthPlanConfig = () => get(`${COMMODITY_API}/mallCommoditySearch/getMallMonthPlanConfig`)

// 根据计划月份查询月计划提示信息
export const getMallMonthPlanPrompt = (params: object) =>
	get(`${COMMODITY_API}/mallCommoditySearch/getMallMonthPlanPrompt`, { params })

// 下载模板
export const getTemplate = () => get(`/gree-cos-commodity/admin-api/v1/mallMonthPlan/getTemplate`)

// 订货商城-月计划下单-导入
export const monthPlanOrderImport = (data: object) =>
	post(`/gree-cos-commodity/admin-api/v1/mallMonthPlan/monthPlanOrderImport`, { data })

// 确认导入
export const importFileConfirm = (params: object) => get(`${CONTRACT_API}/ContractInfo/sureImportNetworkCode`, params)

// 订货商城-月计划下单-校验
export const monthPlanSubmitCheck = (data: object) =>
	post(`${COMMODITY_API}/mallMonthPlan/monthPlanSubmitCheck`, { data })

// 月计划拆单
export const monthPlanSplit = (data: object) => post(`${ORDER_CLIENT_API}/orderMonthPlan/monthPlanSplit`, { data })

// 获取合同列表(合同下单用)
export const getContractInfoByOrderPage = (data: { contractNameAllLike: string; contractNoAllLike: string }) =>
	post(`${CONTRACT_API}/ContractInfo/getContractInfoByOrderPage`, { data })
// 根据报价单id获取受理方、提货方和受理方名称
export const getObjectsName = (data: { id: number; quotationId: number }) =>
	get(`${FINANCE_V2_API}/financeQuotation/getObjectsName/${data.quotationId}`, { data })
// 合同报价单-可下单商品
export const getContractOrderCommodity = (data: { contractId: number; quotationInfoList: any[] }) =>
	post(`${FINANCE_V2_API}/financeQuotation/getContractOrderCommodity`, { data })
// 合同订单结算
export const orderSettleContract = (data: {
	contractId: number // 合同id(合同下单用)
	orderType: number // 订单类型（数据字典order_type：1-标准订单，2-非标订单，3-月计划订单）
	placeOrderType: number // 下单类型（1-渠道下单，2-代客下单）
	orderSource: number // 订单来源（1-商用订单，2-网批订单）
	contractName: string // 合同名称(合同下单用)
	commodityList: {
		priceApplicationNature: number //性质 1-正式 2-预估
		commodityId: number // 商品id
		commodityTotalQty: number // 商品总数
		deliveryPeriod: number // 供货期
		isCustomize: boolean // 是否定制
		productLine: number // 产品线
		quotationId: number // 报价单id
		quotationPriceListId: number // 报价单价格清单id
		priceApplicationId: number // 价格申请单id
		priceApplicationPriceType: string // 价格申请单的价格类型
		commodityPrice: string | null
		actualPaymentPrice: string | null
	}[]
}) => post(`${ORDER_CLIENT_API}/orderInfo/orderSettleContract`, { data })
// 根据价格清单id查询商品定制要求
export const getCommodityCustom = (data: { id: number }) =>
	get(`${FINANCE_V2_API}/financeQuotationPriceListCustom/getCommodityCustom/${data.id}`, { data })
// 根据文件id后台下载指定的文件
export const downloadByFileId = (data: { fileId: number }, responseType: any) =>
	get(`${FINANCE_API}/financeFile/downloadByFileId/${data.fileId}`, {
		data,
		timeout: 1800000,
		responseType: responseType
	})
// 获取商品类目树
export const getDeliveryCategoryTree = () => get(`${COMMODITY_API}/commodityCategory/getDeliveryCategoryTree`)

// 获取网批订单分页
export const getOrderInfoWpPageData = (data: object) => post(`${ORDER_ADMIN_API}/orderInfoWpOrderMapping/getOrderInfoWpPageData`, { data })
import {
	get,
	post,
	put,
	CHANNEL_API,
	ORDER_CLIENT_API,
	FINANCE_API,
	FINANCE_V2_API,
	CUSTOMER_API,
	TOOL_ADMIN_API,
	CHANNEL_API_V2,
	COMMODITY_API,
	CONTRACT_API
} from '@/api/request'
import { IListResponseData } from '@/interface/api'
import {
	ICheckOrderInfoLineForWpResItem,
	IInEffectRebateItem,
	IInEffectRebatePageItem,
	IRelatedContractQuery,
	IRelatedContractRes,
	IRelatedQuotationQuery,
	IRelatedQuotationApiItem
} from '@/views/send-out-goods/send-order/add/interface'

// 发货单选择订单商品列表 第一步
export const orderList = (data: object) => post(`${ORDER_CLIENT_API}/orderInfo/orderList`, { data })

// 发货单选择订单明细列表
export const OrderItemDetailsList = (data: object) =>
	post(`${ORDER_CLIENT_API}/orderInfoLine/orderItemDetailsList`, { data })

// 收货信息列表
export const getDeliveryList = <T = any>(data: object = {}) =>
	post<T>(`${TOOL_ADMIN_API}/toolShippingAddressInfo/list`, { data })

// 自提信息列表
export const getSelfList = <T = any>(data: object = {}) =>
	post<T>(`${TOOL_ADMIN_API}/toolSelfPickupInfo/list`, { data })

// 设置默认收货人
export const setDefaultDelivery = (data: { id: number }) =>
	put(`${TOOL_ADMIN_API}/toolShippingAddressInfo/setDefault/${data.id}`, { data })

// 设置默认自提人
export const setDefaultSelf = (data: { id: number }) =>
	put(`${TOOL_ADMIN_API}/toolSelfPickupInfo/setDefault/${data.id}`, { data })

// 创建收货信息
export const createDelivery = (data: object) => post(`${TOOL_ADMIN_API}/toolShippingAddressInfo/create`, { data })

// 创建自提信息
export const createSelf = (data: object) => post(`${TOOL_ADMIN_API}/toolSelfPickupInfo/create`, { data })

// 编辑收货信息
export const editDelivery = (data: object) => put(`${TOOL_ADMIN_API}/toolShippingAddressInfo/edit`, { data })

// 编辑自提信息
export const editSelf = (data: object) => put(`${TOOL_ADMIN_API}/toolSelfPickupInfo/edit`, { data })

// 获取发货单发货产品列表
export const getDeliveryListById = (data: object) => post(`${ORDER_CLIENT_API}/deliveryInfoDetail/list`, { data })

// 修改发货单
export const updateDeliver = (data: any) => put(`${ORDER_CLIENT_API}/deliveryInfo/${data.id}`, { data })

// 创建发货单
export const createDeliver = (data: object) => post(`${ORDER_CLIENT_API}/deliveryInfo/create`, { data })

// 网点id查网点名称
export const getChannelOutlets = (params: any) =>
	get(`${CHANNEL_API}/channelOutletsQuery/getChannelOutlets`, { params })

// 选择商品明细客户下拉框数据集
export const getChannelOutletsList = (data: object) =>
	post(`${ORDER_CLIENT_API}/orderInfo/getChannelOutletsIdList`, { data })

// 验证当前发货单是否支付
export const getVerifyPayment = (id: number) => get(`${ORDER_CLIENT_API}/deliveryInfo/verifyPayment/${id}`)

// 发货单编辑回显
export const getEditDeliver = (id: number) => get(`${ORDER_CLIENT_API}/deliveryInfo/updateDetail/${id}`)

// 获取当前渠道发票列表
export const getChannelInvoice = () => get(`${FINANCE_API}/financeInvoice/listInvoices/current-channel`)

// 计算发货单应付金额以及文本提示
export const calculateTheTotalAmountPayable = (data: object) =>
	post(`${ORDER_CLIENT_API}/deliveryInfoDetail/calculateTheTotalAmountPayable`, { data })

// 获取配送方式
export const getDeliveryMethod = (id: number) => get(`${ORDER_CLIENT_API}/deliveryInfoDetail/getDeliveryMethod/${id}`)

// 修改发货单选择订单明细列表
export const editOrderDeliveryItemList = (data: object) =>
	post(`${ORDER_CLIENT_API}/orderInfoLine/orderDeliveryItemList`, { data })

// 根据档案ID获取客户ERP编号
export const getCustomerErpCodeByArchivesId = (params: any) =>
	get(`${CUSTOMER_API}/customer/getCustomerErpCodeByArchivesId`, { params })

// 根据ID获取渠道网点编码
export const getChannelOutletsCodeById = (params: any) =>
	get(`${CHANNEL_API_V2}/channelOutletsQuery/getChannelOutletsCodeById`, { params })

// 价格申请-发货单专用分页查询
export const getPriceApplication = (data: object) =>
	post(`${FINANCE_API}/financePriceApplication/pageForDelivery`, { data })

// 获取订单或发货单的配送类型配置
export const getOrderDeliveryTypeConfig = <T = any>(data: object) =>
	post<T>(`${ORDER_CLIENT_API}/orderDeliveryTypeConfig/getOrderDeliveryTypeConfig`, { data })

// // 分页查询外仓单配置
// export const getOrderDeliveryExternalWarehouse = (data: object) =>
// 	post(`${ORDER_CLIENT_API}/orderDeliveryExternalWarehouse/list`, { data })

// 按照授权时间取最近授权的销司小库配置数据
export const getSalesCompanyWarehouseRecentConfig = <T = any>() =>
	get<T>(`${ORDER_CLIENT_API}/orderSalesCompanyWarehouseConfig/getRecentConfig`)

// 按授权时间获取最近授权给销司的外仓
export const getExternalWarehouseRecentConfig = () =>
	get(`${ORDER_CLIENT_API}/orderDeliveryExternalWarehouse/getRecentConfig`)

// 查询销司小库配置列表
export const getSalesCompanyWarehouseList = <T = any>(data: object = {}) =>
	post<T>(`${ORDER_CLIENT_API}/orderSalesCompanyWarehouseConfig/list`, { data })

// 外仓单自提-客户名称
export const getExternalWarehouseCustomerList = () =>
	post(`${ORDER_CLIENT_API}/deliveryInfo/getExternalWarehouseCustomerList`)

// 外仓单自提-商品
export const getExternalWarehouseCommodityList = (data: object) =>
	post(`${ORDER_CLIENT_API}/deliveryInfo/getExternalWarehouseCommodityList`, { data })

// 外仓提货创建-已选择商品展示
export const getSelectedExternalWarehouseCommodityList = (data: object) =>
	post(`${ORDER_CLIENT_API}/deliveryInfo/getSelectedExternalWarehouseCommodityListForCreateOrEdit`, { data })

//  外仓提货-选择其他外仓单商品
export const getOtherExternalWarehouseCommodityList = (data: object) =>
	post(`${ORDER_CLIENT_API}/deliveryInfo/getSelectedOtherExternalWarehouseCommodityList`, { data })

//  外仓提货修改回显-商品展示
export const getSelectedExternalWarehouseCommodityListForEditEcho = (data: object) =>
	post(`${ORDER_CLIENT_API}/deliveryInfo/getSelectedExternalWarehouseCommodityListForEditEcho`, { data })

// 外仓单自提修改-商品
export const getExternalWarehouseCommodityListForUpdate = (data: object) =>
	post(`${ORDER_CLIENT_API}/deliveryInfo/getExternalWarehouseCommodityListForUpdate`, { data })

//  查询外仓单配置
export const getOrderDeliveryExternalWarehouse = () => get(`${ORDER_CLIENT_API}/orderDeliveryExternalWarehouse/list`)

//  发货单明细编辑回显
export const getDeliveryEditCommodity = (id: number) =>
	get(`${ORDER_CLIENT_API}/deliveryInfo/orderDeliveryInfoDetailEditEcho/${id}`)

// 发货单修改取消关联价格申请单
export const cancelAssociatedPriceApplication = (data: object) =>
	post(`${ORDER_CLIENT_API}/deliveryInfoDetail/cancelAssociatedPriceApplication`, { data })

// 获取发货单交易支付账户类型集合
export const getDeliveryPaymentAccountTypeList = (id: number) =>
	get(`${ORDER_CLIENT_API}/orderDeliveryPaymentRecords/getDeliveryPaymentAccountTypeList/${id}`)

// 批量查询价格清单-发货单关联价格申请适用
export const getPriceListForDelivery = (data: object) =>
	post(`${FINANCE_API}/financePriceApplicationPriceList/getPriceListForDelivery`, { data })

// 月计划订单拆单到发货单
export const monthPlanOrderDeliveryInfoSplit = (data: any) =>
	post(`${ORDER_CLIENT_API}/orderMonthPlan/monthPlanOrderDeliveryInfoSplit`, { data })

// 发货单选择月计划订单明细列表展示
export const monthlyPlanOrderInfoLineList = (data: any) =>
	post(`${ORDER_CLIENT_API}/orderInfoLine/monthlyPlanOrderInfoLineList`, { data })

// 发货单修改选择月计划商品订单拆单到发货单
export const monthPlanModifyOrderDeliveryInfoSplit = (data: any) =>
	post(`${ORDER_CLIENT_API}/orderMonthPlan/monthPlanModifyOrderDeliveryInfoSplit`, { data })

// 发货单修改选择月计划订单明细列表展示
export const monthlyPlanModifyOrderInfoLineList = (data: any) =>
	post(`${ORDER_CLIENT_API}/orderInfoLine/monthlyPlanModifyOrderInfoLineList`, { data })

// 获取渠道商品生效中基准价（批量）
export const getInEffectStandardPriceList = (data: any) =>
	post(`${COMMODITY_API}/common/getInEffectStandardPriceList`, { data })

export const getInEffectStandardPriceListV2 = (data: any) =>
	post(`${COMMODITY_API}/common/getInEffectStandardPriceListForOrder`, { data })

export const getInEffectStandardPriceListV3 = (data: any) =>
	post(`${COMMODITY_API}/common/getInEffectStandardPriceListForOrderDelivery`, { data })

// 批量获取包含所有传入商品且为生效中的指定价价格表信息
export const listSpecifiedPrice4OrderWithBatch = (data: any) =>
	post(`${COMMODITY_API}/commodityPrice/listSpecifiedPrice4OrderWithBatch`, { data })

// 发货单专用批量查询(发货单价格类型的下拉列表)
export const getListForDelivery = (data: any) =>
	post(`${FINANCE_API}/financePriceApplication/listForDelivery`, { data })

//  查看发货单关联的订单行的库存数据(覆盖发货单创建编辑以及回显展示)
export const getOrderCommodityStock = (data: any) =>
	post(`${ORDER_CLIENT_API}/deliveryInfoDetail/getOrderCommodityStock`, { data })

//  非月计划下单和非外仓提货创建选择订单明细列表
export const ordinaryDeliveryChooseOrder = (data: any) =>
	post(`${ORDER_CLIENT_API}/orderInfoLine/ordinaryDeliveryChooseOrder`, { data })

//  非月计划下单和非外仓提货修改选择订单明细列表
export const ordinaryDeliveryModifyChooseOrder = (data: any) =>
	post(`${ORDER_CLIENT_API}/orderInfoLine/ordinaryDeliveryModifyChooseOrder`, { data })

//  非月计划下单和非外仓提货场景下选择订单明细验证业务链路
export const checkBusinessLinkVerify = (data: any) =>
	post(`${ORDER_CLIENT_API}/orderInfoLine/checkBusinessLinkVerify`, { data })


// 获取渠道商品生效中返利价（批量）
export const getInEffectRebatePriceList = (data: any) =>
	post<IInEffectRebateItem[]>(`${COMMODITY_API}/common/listInEffectRebatePricesForOrderDelivery`, { data })

// 分页查询有效返利价列表-订单发货单专用
export const listRefundPriceForOrderDelivery = (data: any) =>
	post<IListResponseData<IInEffectRebatePageItem[]>>(`${COMMODITY_API}/common/pageInEffectRebatePricesForOrderDelivery`, { data })

//  校验发货单选商品返回列表中网批订单行的合法性
export const checkOrderInfoLineForWp = (data: {
	deliveryType: string | number,
	orderInfoLineCodeList: string[],
	orderSource: string | number,
	excludeDeliveryId?: string | number
}) =>
	post<ICheckOrderInfoLineForWpResItem[]>(`${ORDER_CLIENT_API}/deliveryInfo/checkOrderInfoLineForWp`, { data })

// 发货单商品-关联合同下拉接口
export const getRelatedContractOptionsForDelivery = (data: IRelatedContractQuery) =>
	post<IRelatedContractRes>(`${CONTRACT_API}/ContractInfo/listContractsByOrderInfoId`, { data })

// 发货单商品-关联报价单下拉接口
export const getRelatedQuotationOptionsForDelivery = (
	data: IRelatedQuotationQuery
) =>
	post<IRelatedQuotationApiItem[]>(
		`${FINANCE_V2_API}/financeQuotation/listOrderRelateQuotation`,
		{ data }
	)

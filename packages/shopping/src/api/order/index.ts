import {
	get,
	post,
	del,
	ORDER_CLIENT_API,
	FINANCE_API,
	TOOL_API,
	OPPTY_API,
	FINANCE_V2_API,
	CONSULT_API,
	COMMODITY_API,
	ORDER_API,
	CHANNEL_API_V2,
	CHANNEL_API,
	CHANNEL_ADMIN_API
} from '@/api/request'

// 我的订单列表
export const getOrderList = (data: object) => post(`${ORDER_CLIENT_API}/orderInfo/page`, { data })

// 订单详情主信息
export const getOrderMianDetail = (orderId: number) => get(`${ORDER_CLIENT_API}/orderInfo/orderMainDetail/${orderId}`)

// 获取发票列表
export const getInvoiceList = (id: number) => get(`${FINANCE_API}/financeInvoice/listInvoices/${id}`)

// 创建订单
export const orderSubmit = (data: object) => post(`${ORDER_CLIENT_API}/orderInfo/orderSubmit`, { data })

//订单拆单
export const submitOrder = <T = any>(data: object) => post<T>(`${ORDER_CLIENT_API}/orderInfo/orderSettle`, { data })

// 根据orderkey查询拆单详情
export const getOrderSettleData = (orderkey: string) =>
	get(`${ORDER_CLIENT_API}/orderInfo/getOrderSettleData/${orderkey}`)

// 修改订单获取订单详情
export const getEditOrderDetail = (id: number | string) => get(`${ORDER_CLIENT_API}/orderInfo/orderDetailInfo/${id}`)

// 订单修改
export const orderEditPost = (data: object) => post(`${ORDER_CLIENT_API}/orderInfo/orderUpdate`, { data })

// 根据合同id获取关联项目的商机信息
export const getOpptyDataByContractId = (contractId: number) =>
	post(`${OPPTY_API}/pc/opptyInfo/getContractQuotationRelatedOppty/${contractId}`)

// 根据价格清单idlist获取定制信息
export const getCustomByQuotationPriceIds = (data: object) =>
	post(`${FINANCE_V2_API}/financeQuotationPriceListCustom/getCommodityCustomList`, { data })
// 根据价格清单id获取定制信息
export const getCustomByQuotationPriceId = (id: number) =>
	get(`${FINANCE_V2_API}/financeQuotationPriceListCustom/getCommodityCustom/${id}`)

// 获取价格申请-订单专用查询(订单关联价格申请单)
export const getFinancePriceApplication = (data: object) =>
	post(`${FINANCE_API}/financePriceApplication/pageForOrder`, { data })

// 获取订单配送类型配置接口
export const getOrderDeliveryTypeConfig = (data: object) =>
	post(`${ORDER_CLIENT_API}/orderDeliveryTypeConfig/getOrderDeliveryTypeConfig`, { data })

// 获取商品对应的咨询单列表
export const getConsultOfProduct = (data: object) =>
	post(`${CONSULT_API}/client/consultOrderDelivery/getPageListForOrder`, { data })

// 获取订单交易支付账户类型集合
export const getOrderPaymentAccountTypeList = (id: number) =>
	get(`${ORDER_CLIENT_API}/orderPayment/getOrderPaymentAccountTypeList/${id}`)

// 批量查询价格清单-订单关联价格申请适用
export const getPriceListForOrder = (data: object) =>
	post(`${FINANCE_API}/financePriceApplicationPriceList/getPriceListForOrder`, { data })

// 查看订单审批相关 表单数据
export const orderApproveDetail = (id: number) => get(`${ORDER_CLIENT_API}/approval/orderApproval/${id}`)

// 查询订单审批库存数据
export const orderApproveNumber = (id: number) => get(`${ORDER_CLIENT_API}/approval/orderApprovalStockDetail/${id}`)

// 查表单字段权限
export const queryTaskFormFieldPermission = (data: any) =>
	post(`/gree-crm-activiti/activiti-api/v1/actFormFieldPermission/queryTaskFormFieldPermission`, { data })

// 获取账仓下的待处理库存数据
export const listWarehouseWaitProcessQuantity = (data: any) =>
	post(`/gree-cos-stock/admin-api/v1/stock/listWarehouseWaitProcessQuantity`, { data })

// 查看收货地址的脱敏信息
export const getOrderInfoConsigneeDesensitizationInfo = (data: any) =>
	post(`/gree-business-order-order/order-api/v1/manager/consigneeInfo/getOrderInfoConsigneeDesensitizationInfo`, {
		data
	})

// 根据商品id查询是否需要备注信息
export const getCommodityNodesList = (data: object) =>
	post(`${ORDER_CLIENT_API}/orderCommodityNotesConfig/queryOrderCommodityNotesConfig`, { data })

// 订单专用批量查询(订单价格类型的下拉列表)
export const getPriceForOrder = (data: object) => post(`${FINANCE_API}/financePriceApplication/listForOrder`, { data })

// 订单关联基准价列表信息
export const getBasePriceList = (data: object) =>
	post(`${COMMODITY_API}/commodityPrice/listEffectiveStandardPrice`, { data })

// 获取指定价
export const getAppointPriceList = (data: object) =>
	post(`${COMMODITY_API}/commodityPrice/listSpecifiedPrice4OrderWithBatch`, { data })

// 查询ERP单机库存指标
export const erpSingleStock = (data: any) => post(`/gree-cos-stock/admin-api/v1/stock/erp/singleStock`, { data })

// 查询OMS单机库存指标
export const omsSingleStock = (data: any) => post(`/gree-cos-stock/admin-api/v1/stock/oms/singleStock`, { data })

// 校验订单能否直接取消
export const checkCancelDirectly = (id: number) => get(`${ORDER_CLIENT_API}/orderInfoCancelApply/checkOrderCancelDirectly/${id}`)

// 导出二类订单明细
export const orderInfoLineExport = (data: object) =>
	post(`${ORDER_CLIENT_API}/approval/orderInfoLineExport`, { data, timeout: 1000 * 60 * 30, responseType: 'arraybuffer' })

// 获取当前用户下的所属销售公司
export const getSalesChannelOutlets = () => get(`${CHANNEL_API_V2}/channelOutletsQuery/me/sales-hierarchy`)

// 查询有效返利价列表-订单发货单专用
export const getRebatePricesList = (data: object) => post(`${COMMODITY_API}/common/listInEffectRebatePricesForOrderDelivery`, { data })

// 分页查询有效返利价列表-订单发货单专用
export const getRebatePricesPage = (data: object) => post(`${COMMODITY_API}/common/pageInEffectRebatePricesForOrderDelivery`, { data })

// 订单删除
export const orderDelete = (id: number) => del(`${ORDER_CLIENT_API}/orderInfo/orderDelete/${id}`)

// 订单取消前调用财务校验
export const businessCancelFinanceCheck = (id: number) => get(`${ORDER_CLIENT_API}/orderInfoCancelApply/businessCancelFinanceCheck/${id}`)

// 商用工具咨询单-商品型号分页查询
export const getToolConsultOfProduct = (data: object) => post(`${CONSULT_API}/manager/consultCommercialTool/model/page`, { data })
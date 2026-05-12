import { get, post, put, ORDER_CLIENT_API } from '@/api/request'

// 发货单列表
export const getDeliveryList = (data: object) => post(`${ORDER_CLIENT_API}/deliveryInfo/page`, { data })

// 发货单详情
export const getDeliveryDetail = (data: { orderId?: number }) =>
	get(`${ORDER_CLIENT_API}/deliveryInfo/detail/${data.orderId}`)

// 发货单详情页面 商品明细列表
export const getDeliveryProductList = (data: object) => post(`${ORDER_CLIENT_API}/deliveryInfoDetail/page`, { data })

// 取消发货单
export const cancleDelivery = (obj: { id: number; code: string }) =>
	put(`${ORDER_CLIENT_API}/deliveryInfo/cancel/${obj.id}/${obj.code}`, {})

// 修改配送信息
export const editDeliveryInfo = (data: object) => put(`${ORDER_CLIENT_API}/consigneeInfo`, { data })

// 支付记录 orderDeliveryPaymentRecords/getPaymentRecord/{deliveryInfoId}
export const getPaymentRecord = (id: number) =>
	get(`${ORDER_CLIENT_API}/orderDeliveryPaymentRecords/getPaymentRecord/${id}`)

// 发货订单支付创建 （FMS收银台）
export const sendOrderPaymentCreate = (data: object) =>
	post(`${ORDER_CLIENT_API}/orderDeliveryPaymentRecords/orderPaymentCreate`, { data })

// 获取发货单发票信息
export const getDeliveryInvoiceInfo = (id: number) =>
	get(`${ORDER_CLIENT_API}/orderDeliveryInvoiceInfo/getDeliveryInvoiceInfo/${id}`)

// 获取发货单轨迹列表
export const getDeliveryInfoTrajectory = (data: object) =>
	post(`${ORDER_CLIENT_API}/orderDeliveryInfoTrajectory/listOrderDeliveryInfoTrajectory`, { data })

// 获取发货单物流轨迹列表
export const getSendOrderLogisticsList = (data: object) =>
	post(`${ORDER_CLIENT_API}/orderDeliveryLogisticsTrajectory/listOrderDeliveryLogisticsTrajectory`, { data })

// 获取发货单物流轨迹型号分页列表
export const getPageCommodityModel = (data: object) =>
	post(`${ORDER_CLIENT_API}/orderDeliveryLogisticsTrajectory/pageCommodityModel`, { data })
// 发货单物流轨迹详情
export const getDetailList = (data: object) =>
	post(`${ORDER_CLIENT_API}/orderDeliveryLogisticsTrajectory/getDetailList`, { data })

// 根据业务ID获取其对应的退补单信息
export const getRefundSupplementInfo = (params: { deliveryInfoId: number }) =>
	get(`${ORDER_CLIENT_API}/refundSupplement/refundSupplementInfoByBusinessId`, { params })

// 根据退补单ID获取其明细数据
export const getRefundSupplementDetail = (params: { refundSupplementId: number }) =>
	get(`${ORDER_CLIENT_API}/refundSupplement/refundSupplementDetailByRefundSupplementId`, { params })

// 退补单-补款
export const supplementPayment = (data: object) =>
	post(`${ORDER_CLIENT_API}/refundSupplement/supplementPayment`, { data })

// 上传收货确认函
export const uploadDeliveryConfirmFile = (data: object) =>
	post(`${ORDER_CLIENT_API}/deliveryInfo/uploadDeliveryConfirmFile`, { data })

// 发货单物流轨迹接口
export const getDeliveryPath = (code: string) =>
	get(`${ORDER_CLIENT_API}/deliveryTrajectory/getMainRouteTrajectoryInfo/${code}`)

// 发货单物流当前位置
export const getCurrentPosition = (code: string) =>
	get(`${ORDER_CLIENT_API}/deliveryTrajectory/getPositionInformation/${code}`)

// 校验发货单是否走到发货节点
export const checkDeliveryNode = (orderDeliveryInfoId: number) =>
	get(`${ORDER_CLIENT_API}/deliveryInfo/checkDeliveryNode/${orderDeliveryInfoId}`)

// 执行整单取消
export const executeFullOrderCancel = (orderDeliveryInfoId: number) => put(`${ORDER_CLIENT_API}/deliveryInfo/executeFullOrderCancel/${orderDeliveryInfoId}`)

// 获取导入的发运信息的文件地址(二类订单)
export const getImportShippedFileUrl = (id: number) => get(`${ORDER_CLIENT_API}/orderDeliveryInfoRedevelopment/getImportShippedFileUrl/${id}`)

// 获取发货单推送金蝶计划列表
export const getOrderDeliveryInfoPlanList = (orderDeliveryInfoId: number) =>
	get(`${ORDER_CLIENT_API}/deliveryInfo/getOrderDeliveryInfoPlanList/${orderDeliveryInfoId}`)

// 发货单信息推送金蝶采购订单新增接口
export const sendOrderDeliveryInfoPlanListToErp = (data: {
	"orderDeliveryInfoCode": string,
	"outboundTime": number,
	"planItemIdList": string[]
}) =>
	post(`${ORDER_CLIENT_API}/deliveryInfo/pushDeliveryInfoToErpCommit`, { data })

import { get, post, ACTIVITI_API, ORDER_API, STOCK_API, put, ORDER_API_V2 } from '@/api/request'
import { AxiosRequestConfig } from 'axios'

// 列表分页
export const deliveryInfoPage = (data: object) => post(`${ORDER_API}/deliveryInfo/page`, { data })

// 订单详情主信息
export const getOrderMianDetail = (data: { orderId?: number }) =>
	get(`${ORDER_API}/deliveryInfo/detail/${data.orderId}`)

//查看发货单审批相关表单数据
export const deliveryApproval = (data: { orderId?: number }) =>
	get(`${ORDER_API}/approval/deliveryApproval/${data.orderId}`)

// 订单详情页中发货单信息
export const deliveryInfoDetail = (data: object) => post(`${ORDER_API}/deliveryInfoDetail/page`, { data })

// 根据流程实例id查询待办任务
export const getTodoTask = (params: object) => get(`${ACTIVITI_API}/activitiFlow/listUserTodoTasks`, { params })

// 办结任务
export const completeTask = (data: object) => post(`${ACTIVITI_API}/activitiFlow/completeTask`, { data })

// 获取发货单支付记录
export const getPaymentRecord = (id: number) => get(`${ORDER_API}/paymentRecords/getPaymentRecord/${id}`)

// 根据流程key和业务表id分页查询任务处理记录
export const getTaskListPage = (params: object) => get(`${ACTIVITI_API}/activitiFlow/listTasksByInstance`, { params })

// 获取发货单发票信息
export const getDeliveryInvoiceInfo = (id: number) =>
	get(`${ORDER_API}/orderDeliveryInvoiceInfo/getDeliveryInvoiceInfo/${id}`)

// 获取发货单轨迹列表
export const getDeliveryInfoTrajectory = (data: object) =>
	post(`${ORDER_API}/orderDeliveryInfoTrajectory/listOrderDeliveryInfoTrajectory`, { data })

// 获取发货单物流轨迹列表
export const getSendOrderLogisticsList = (data: object) =>
	post(`${ORDER_API}/orderDeliveryLogisticsTrajectory/listOrderDeliveryLogisticsTrajectory`, { data })

// 发货单物流轨迹详情
export const getDetailList = (data: object) =>
	post(`${ORDER_API}/orderDeliveryLogisticsTrajectory/getDetailList`, { data })

// 发货单物流轨迹详情250623新接口
export const getDetailListFromTms = (id: number) =>
	get(`${ORDER_API}/deliveryTrajectory/getPositionFromTMSInformation/${id}`,)

// 获取发货单物流轨迹型号分页列表
export const getPageCommodityModel = (data: object) =>
	post(`${ORDER_API}/orderDeliveryLogisticsTrajectory/pageCommodityModel`, { data })

// 查看收货地址的脱敏信息
export const getOrderInfoConsigneeDesensitizationInfo = (data: object) =>
	post(`${ORDER_API}/consigneeInfo/getOrderInfoConsigneeDesensitizationInfo`, { data })

// 排产数量
export const getscheduling = (data: object) =>
	post(`${STOCK_API}/stock/scheduling/detail`, { data })

// 根据业务ID获取其对应的退补单信息
export const getRefundSupplementInfoByBusinessId = (params: object) =>
	get(`${ORDER_API}/refundSupplement/refundSupplementInfoByBusinessId`, { params })

// 根据退补单ID获取其明细数据
export const getRefundSupplementDetailByRefundSupplementId = (params: object) =>
	get(`${ORDER_API}/refundSupplement/refundSupplementDetailByRefundSupplementId`, { params })

// 排产数量
export const singleStockAndSchedule = (data: object) =>
	post(`${STOCK_API}/stock/singleStockAndSchedule`, { data })

// 发货单导出erp单数据
export const orderDeliveryErpExport = (orderDeliveryInfoId: number | string) => get(`${ORDER_API}/deliveryInfoDetail/orderDeliveryErpExport/${orderDeliveryInfoId}`, { responseType: 'blob' })

// 二类订单列表分页
export const secondCategoryPageList = (data: object) => post(`${ORDER_API}/deliveryInfo/secondCategoryPageList`, { data })

// 导入发货数据(二类订单)
export const importShippedInfo = (id: number | string, data: object, config?: AxiosRequestConfig) =>
	post(`${ORDER_API}/deliveryInfoDetail/importShippedInfo/${id}`, { ...config, data, timeout: config?.timeout || 1000 * 60 * 30 })

// 导出错误数据：/downloadImportShippedFailList
export const downloadImportShippedFailList = (params: object) =>
	get(`${ORDER_API}/deliveryInfoDetail/downloadImportShippedFailList`, {
		params,
		responseType: 'blob'
	})

// 确认导入发货数据(二类订单)
export const confirmImportShippedInfo = (data: any) =>
	post(`${ORDER_API}/deliveryInfoDetail/confirmImportShippedInfo/${data?.deliveryInfoId}?successKey=${data?.successKey}`)

// 查看发货单审批明细的库存数据 
export const deliveryApprovalStock = (id: number | string) => get(`${ORDER_API}/approval/deliveryApprovalStock/${id}`)

// 发货单物流轨迹接口
export const getDeliveryPath = (code: string) => get(`${ORDER_API}/deliveryTrajectory/getMainRouteTrajectoryInfo/${code}`)

// 发货单物流当前位置
export const getCurrentPosition = (code: string) => get(`${ORDER_API}/deliveryTrajectory/getPositionInformation/${code}`)

// 批量修改批次号
export const batchUpdateBatchNum = (data: object) => post(`${ORDER_API}/approval/batchUpdateBatchNum`, { data })

// 获取发货单待寻源的发货计划明细列表 
export const getSourceToBeSoughtPlanItemList = (id: number | string) => get(`${ORDER_API}/deliveryInfoDetail/getSourceToBeSoughtPlanItemList/${id}`)

// 更新发货计划明细的的发货批次号，并推送oms 
export const updateOrderDeliveryPlanBatchNumPushToOms = (data: object) => put(`${ORDER_API}/orderDeliveryToOms/updateOrderDeliveryPlanBatchNumPushToOms`, { data })

// 查询OMS单机库存指标
export const omsSingleStock = (data: object) => post(`${STOCK_API}/stock/oms/singleStock`, { data })

// 查询ERP单机库存指标
export const erpSingleStock = (data: object) => post(`${STOCK_API}/stock/erp/singleStock`, { data })

// 导入开单结果数据（二类订单）
export const importBillingInfo = (id: number | string, data: object,) => post(`${ORDER_API}/deliveryInfoDetail/importBillingInfo/${id}`, { data, timeout: 1000 * 60 * 30 })

// 确认导入开单结果数据
export const confirmImportBillingInfo = (data: any) =>
	post(`${ORDER_API}/deliveryInfoDetail/confirmImportBillingInfo/${data?.deliveryInfoId}?successKey=${data?.successKey}`)

// 下载发货函
export const downloadDeliveryLetter = (id: number) => post(`${ORDER_API}/approval/downloadDeliveryLetter/${id}`, { responseType: 'blob' })

// 上传厂家发货函
export const uploadManufacturerDeliveryLetter = (id: number | string, data: object) => post(`${ORDER_API}/deliveryInfoDetail/uploadManufacturerDeliveryLetter/${id}`, { data, timeout: 1000 * 60 * 30 })

// 批量下载发货函
export const downloadDeliveryLetterToZip = (data: number[]) => post(`${ORDER_API}/deliveryInfo/downloadShippedFileToZip`, {
	responseType: 'blob', data
})

// 推送SCC
export const pushSccData = (id: number) => post(`${ORDER_API}/deliveryInfo/${id}`)

// 验证网批
export const isCancelWpOrderLink = (data: { deliveryType: string | number; wpOrderCodeList: string[] }) =>
	post(`${ORDER_API_V2}/wp/orderInfo/isCancelWpOrderLink`, { data })

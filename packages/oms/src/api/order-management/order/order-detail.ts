import { get, post, ORDER_API, CHANNEL_API } from '@/api/request'

// 订单详情页-订单主要信息
export const orderMainDetail = (id: number) => get(`${ORDER_API}/orderInfo/orderMainDetail/${id}`)

// 二类订单详情页-订单主信息
export const secondOrderMainDetail = (id: number) => get(`${ORDER_API}/orderInfo/secondCategoryOrderMainDetail/${id}`)

// 订单详情页-商品明细 0730
export const pageOrderLineList = (data: object) => post(`${ORDER_API}/orderInfoLine/pageOrderLineList`, { data })

// 订单详情页-订单信息
export const orderDetail = (id: number) => get(`${ORDER_API}/orderInfo/orderDetail/${id}`)

//获取公司名称
export const getCompanyName = (data: any) => post(`${CHANNEL_API}/channelOutlets/getCompanyName`, { data })

// 轨迹
export const listOrderInfoTrajectory = (data: object) =>
	post(`${ORDER_API}/orderInfoTrajectory/listOrderInfoTrajectory`, { data })

// 发货单列表
export const deliverList = (data: object) => post(`${ORDER_API}/deliveryInfo/listForOrder`, { data })

// 订单详情页-发票信息
export const getOrderInvoiceInfo = (id: number) => get(`${ORDER_API}/orderInvoiceInfo/getOrderInvoiceInfo/${id}`)

// 订单详情页-支付记录
export const getPaymentRecord = (id: number) => get(`${ORDER_API}/orderPayment/getPaymentRecord/${id}`)

// 发货情况 0730
export const pageOrderGoods = (data: object) => post(`${ORDER_API}/orderInfoLine/pageOrderGoods`, { data })

// 定制要求 0730
export const getOrderLineCustomized = (id: number) =>
	get(`${ORDER_API}/orderInfoLineCustomized/getOrderLineCustomized/${id}`)

//关联信息 0730
export const getOrderLinkOppty = (id: number) => get(`${ORDER_API}/orderLinkOppty/getOrderLinkOppty/${id}`)

// 获取二类订单关联商机信息
export const getSecondOrderLinkOppty = (id: number) => get(`${ORDER_API}/orderLinkOppty/getSecondCategoryOrderLinkOppty/${id}`)

// 下载关联信息文件 通过订单id
export const downloadOrderLinkOpptyFile = (data: object, responseType: any) =>
	post(`${ORDER_API}/orderLinkOppty/downloadOrderLinkOpptyFile`, {
		data,
		timeout: 1800000,
		responseType: responseType
	})

// 根据文件id和类型后台下载指定的文件
export const customizeDownloadByFileIds = (data: object, responseType: any) =>
	post(`${ORDER_API}/orderInfoLineCustomizedFile/downloadByFileIds`, {
		data,
		timeout: 1800000,
		responseType: responseType
	})

// 获取订单取消申请记录
export const getOrderCancelRecord = (orderId: number) => get(`${ORDER_API}/orderInfoCancelApply/getOrderInfoCancelApplyRecord/${orderId}`)

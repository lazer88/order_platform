import { get, post, put, del, ADMIN_API, ORDER_CLIENT_API, CHANNEL_API, OPPTY_API, COMMODITY_API, CONSULT_API } from '@/api/request'

// 订单信息
export const orderDetail = (id: number) => get(`${ORDER_CLIENT_API}/orderInfo/orderDetail/${id}`)

//获取公司名称
export const getCompanyName = (data: any) => post(`${CHANNEL_API}/channelOutlets/getCompanyName`, { data })

// 轨迹
export const listOrderInfoTrajectory = (data: object) =>
	post(`${ORDER_CLIENT_API}/orderInfoTrajectory/listOrderInfoTrajectory`, { data })

// 发货单列表
export const pageListForOrder = (data: object) => post(`${ORDER_CLIENT_API}/deliveryInfo/listForOrder`, { data })

// 商品明细 0730
export const pageList = (data: object) => post(`${ORDER_CLIENT_API}/orderInfoLine/pageList`, { data })

// 定制要求 0730
export const getOrderLineCustomized = (id: number) =>
	get(`${ORDER_CLIENT_API}/orderInfoLineCustomized/getOrderLineCustomized/${id}`)

// 根据订单行id获取定制信息
export const getCustomizedByOrderLineId = (id: number) =>
	get(`${ORDER_CLIENT_API}/orderInfoLineCustomized/getOrderLineCustomized/${id}`)

//发货情况 0730
export const pageOrderGoods = (data: object) => post(`${ORDER_CLIENT_API}/orderInfoLine/pageOrderGoods`, { data })

//关联信息 0730
export const getOrderLinkOppty = (id: number) => get(`${ORDER_CLIENT_API}/orderLinkOppty/getOrderLinkOppty/${id}`)

//订单详情页-编辑商品明细
export const editOrderGoods = (id: number, data: object) =>
	put(`${ORDER_CLIENT_API}/orderInfoLine/editOrderGoods/${id}`, { data })

// 订单取消
export const orderCancel = (orderId: number) => put(`${ORDER_CLIENT_API}/orderInfo/orderCancel/${orderId}`)

// 订单删除
export const orderDelete = (orderId: number) => del(`${ORDER_CLIENT_API}/orderInfo/orderDelete/${orderId}`)

// 获取关联商机
export const opptyList = (data: any) => post(`${OPPTY_API}/pc/opptyInfo/pageOpptyRelatedProject`, { data })

//根据商机id获取项目地址
export const getOpptyAddressList = (projectId: number) =>
	get(`${OPPTY_API}/pc/project/address/listByProjectId/${projectId}`)

// 获取服务器时间
export const getSystemTime = () => get(`${ORDER_CLIENT_API}/orderPayment/serverTime`)

// 下载关联信息文件 通过订单id
export const downloadOrderLinkOpptyFile = (data: object, responseType: any) =>
	post(`${ORDER_CLIENT_API}/orderLinkOppty/downloadOrderLinkOpptyFile`, {
		data,
		timeout: 1800000,
		responseType: responseType
	})

// 根据文件id和类型后台下载指定的文件
export const customizeDownloadByFileIds = (data: object, responseType: any) =>
	post(`${ORDER_CLIENT_API}/orderInfoLineCustomizedFile/downloadByFileIds`, {
		data,
		timeout: 1800000,
		responseType: responseType
	})

// 获取订单发票信息
export const getOrderInvoiceInfo = (id: number) => get(`${ORDER_CLIENT_API}/orderInvoiceInfo/getOrderInvoiceInfo/${id}`)

// 获取购物车有效商品列表
export const shoppingCartList = (data: object) => post(`${COMMODITY_API}/shoppingCart/cart/valid-item`, { data })

// 修改订单配送方式
export const editConsigneeInfo = (data: object) =>
	put(`${ORDER_CLIENT_API}/consigneeInfo/updateOrderInfoConsigneeInfo`, { data })

// 根据订单id查询整单配送信息
export const getConsigneeInfoById = (id: number) =>
	get(`${ORDER_CLIENT_API}/consigneeInfo/getWholeOrderConsigneeInfo/${id}`)

// 获取订单支付记录
export const getPaymentRecord = (params: { id: number }) =>
	get(`${ORDER_CLIENT_API}/orderPayment/getPaymentRecord/${params.id}`)

// 订单支付创建 （FMS收银台）
export const orderPaymentCreate = (data: object) =>
	post(`${ORDER_CLIENT_API}/orderPayment/orderPaymentCreate`, { data })

// 根据商机id获取项目地址
// export const getOpptyAddressList= ()=>

// 订单代合同文件信息
export const getOrderContractFileInfo = (orderId: number) => put(`${ORDER_CLIENT_API}/orderProxyContractFileInfo/getOrderProxyContractFileInfo/${orderId}`)

// 获取订单取消申请记录
export const getOrderCancelRecord = (orderId: number) => get(`${ORDER_CLIENT_API}/orderInfoCancelApply/getOrderInfoCancelApplyRecord/${orderId}`)

// 咨询单审批详情查询 订单展示咨询单弹窗 管理和客户通用
export const listConsultApproval = (data: any) =>
	post(`${CONSULT_API}/external/consultForOrder/listConsultApproval`, { data })

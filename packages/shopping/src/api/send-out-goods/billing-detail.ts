import { get, ORDER_CLIENT_API, post, ORDER_REPORT_API } from '../request'

// 登陆人公司类型为【格力】时客户端【订单客户】下拉框展示
export const getCustomerList = () => get(`${ORDER_CLIENT_API}/orderDeliveryBillingDetail/getCustomerList`)

// 登陆人公司类型为【销售公司】或【经销商】时开单明细数据展示
export const saleComnapyList = (data: object) => post(`${ORDER_REPORT_API}/orderDeliveryBillingDetail/displayBillingDetailManagerSalesCompanyList`, { data })

// 登陆人公司类型为【格力】时开单明细数据展示
export const ManagerCustomerList = (data: object) => post(`${ORDER_REPORT_API}/orderDeliveryBillingDetail/displayBillingDetailManagerCustomerList`, { data })

// 登陆人公司类型为【格力】导出开单明细报表数据key
export const getDownloadCustomerBillingKey = (data: object) => post(`${ORDER_REPORT_API}/orderDeliveryBillingDetail/getDownloadOrderBillingDetailKeyClient`, { data })

// 登陆人公司类型为【销售公司】或【经销商】导出开单明细报表数据key
export const getDownloadSaleBillingKey = (data: object) => post(`${ORDER_REPORT_API}/orderDeliveryBillingDetail/getDownloadOrderBillingDetailKeySalesCompanyClient`, { data })

// 获取下载进度
export const getDownloadProgressManager = () => get(`${ORDER_REPORT_API}/orderDeliveryBillingDetail/getDownloadProgressClient`)

// 通过key下载订单跟踪表文件
export const getDownloadBillingFile = (key: string) =>
	get(`${ORDER_REPORT_API}/orderDeliveryBillingDetail/downloadOrderBillingDetailFilesByUniqueIdClient?key=${key}`, { responseType: 'arraybuffer' })
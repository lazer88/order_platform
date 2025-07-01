import { get, ORDER_API, post, ORDER_REPORT_API } from '../request'

// 下拉框展示
export const getCustomerList = (customerSource: number) => get(`${ORDER_API}/orderDeliveryBillingDetail/getCustomerList/${customerSource}`)

// 查询开单明细数据
export const getBillingDetail = (data: object) => post(`${ORDER_REPORT_API}/orderDeliveryBillingDetail/displayBillingDetailManagerCustomerList`, { data })

// 导出开单明细报表数据key
export const getDownloadBillingKey = (data: object) => post(`${ORDER_REPORT_API}/orderDeliveryBillingDetail/getDownloadOrderBillingDetailKeyManager`, { data })

// 获取下载进度
export const getDownloadProgressManager = () => get(`${ORDER_REPORT_API}/orderDeliveryBillingDetail/getDownloadProgressManager`)

// 通过key下载订单跟踪表文件
export const getDownloadBillingFile = (key: string) =>
	get(`${ORDER_REPORT_API}/orderDeliveryBillingDetail/downloadOrderBillingDetailFilesByUniqueIdManager?key=${key}`, { responseType: 'arraybuffer' })
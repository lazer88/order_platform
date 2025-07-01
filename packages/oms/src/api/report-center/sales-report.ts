import { get, post, ORDER_ADMIN_API, ORDER_REPORT_ADMIN_API} from '@/api/request'

// 结算报表 列表
export const pageList = (data: object) => post(`${ORDER_REPORT_ADMIN_API}/orderDeliveryInfoSalesReport/pageList`, { data })

// 结算报表导出key
export const downloadOrderDeliveryInfoSalesReportFormsKey = (data: object) =>
	post(`${ORDER_REPORT_ADMIN_API}/orderDeliveryInfoSalesReport/downloadOrderDeliveryInfoSalesReportFormsKey`, { data })

// 结算报表获取下载进度
export const getOrderDownloadProgress = () => get(`${ORDER_REPORT_ADMIN_API}/orderDeliveryInfoSalesReport/getDownloadProgress`)

// 结算报表通过key下载文件
export const downloadOrderDeliveryInfoSalesReportFilesByUniqueId = (params: object) =>
	get(`${ORDER_REPORT_ADMIN_API}/orderDeliveryInfoSalesReport/downloadOrderDeliveryInfoSalesReportFilesByUniqueId`, { params, timeout: 1000 * 60 * 30, responseType: 'arraybuffer' })

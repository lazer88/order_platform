import { ORDER_CLIENT_API, post, get, ORDER_REPORT_API } from '../request'

const getOrderTrackingTableInfo = (data: object) =>
	post(`${ORDER_REPORT_API}/orderInfoTrack/pageOrderInfoTrack`, { data })

const getOrderTrackingInfoExport = (data: object) =>
	post(`${ORDER_CLIENT_API}/orderInfoTrack/downloadOrderInfoTrackForms`, {
		data,
		timeout: 1000 * 60 * 30,
		responseType: 'arraybuffer'
	})
//  获取导出订单跟踪表的key
const getDownloadOrderInfoTrackFormsKey = (data: object) =>
	post(`${ORDER_REPORT_API}/orderInfoTrack/downloadOrderInfoTrackFormsKey`, { data })

// 获取订单跟踪表下载进度
const getTrackDownProgressByKey = () => get(`${ORDER_REPORT_API}/orderInfoTrack/getDownloadProgress`)

// 根据uniqueId下载订单跟踪文件
const downloadOrderInfoTrackFilesByUniqueId = (ids: string) =>
	get(`${ORDER_REPORT_API}/orderInfoTrack/downloadOrderInfoTrackFilesByUniqueId?key=${ids}`, {
		responseType: 'arraybuffer'
	})
export {
	getOrderTrackingTableInfo,
	getOrderTrackingInfoExport,
	getDownloadOrderInfoTrackFormsKey,
	getTrackDownProgressByKey,
	downloadOrderInfoTrackFilesByUniqueId
}

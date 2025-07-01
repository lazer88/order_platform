import { ORDER_CLIENT_API, ORDER_REPORT_API, get, post, put } from '../request'

// 查询发货跟踪表
const getDeliveryIngo = (data: object) =>
	post(`${ORDER_REPORT_API}/orderDeliveryInfoTrack/pageOrderDeliveryInfoTrack`, { data })

// 导出发货跟踪表
const getDeliveryIngoExport = (data: object) =>
	post(`${ORDER_CLIENT_API}/orderDeliveryInfoTrack/downloadOrderDeliveryInfoTrackForms`, {
		data,
		timeout: 1000 * 60 * 30,
		responseType: 'arraybuffer'
	})

// 查询排车跟踪表
const getCarArrangementInfo = (data: object) => post(`${ORDER_CLIENT_API}/orderDeliveryTrack/page`, { data })

// 获取发货单跟踪表下载进度
const getDownloadTrackDownProgress = () => get(`${ORDER_REPORT_API}/orderDeliveryInfoTrack/getDownloadProgress`)

// 获取导出发货单跟踪表的key
const getDownloadKey = (data: object) =>
	post(`${ORDER_REPORT_API}/orderDeliveryInfoTrack/downloadOrderDeliveryInfoTrackFormsKey`, { data })

//通过根据uniqueId下载订单跟踪文件下载订单跟踪表文件
const downloadDeliveryTrackFilesByUniqueId = (ids: string) =>
	get(`${ORDER_REPORT_API}/orderDeliveryInfoTrack/downloadOrderDeliveryInfoTrackFilesByUniqueId?key=${ids}`, {
		responseType: 'arraybuffer'
	})

export {
	getDeliveryIngo,
	getDeliveryIngoExport,
	getCarArrangementInfo,
	getDownloadTrackDownProgress,
	getDownloadKey,
	downloadDeliveryTrackFilesByUniqueId
}

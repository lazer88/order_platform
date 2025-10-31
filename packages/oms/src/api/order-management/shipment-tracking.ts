import { CHANNEL_API_V2, ORDER_API, ORDER_REPORT_API, get, post, put } from '../request'

// 操作人所在的销售体系下的渠道网点以及下级渠道
const getTreesFromUsageScenario = (params: object) =>
	get(`${CHANNEL_API_V2}/channelOutletsQuery/getTreesFromUsageScenario`, { params })

// 查询发货跟踪表
const getDeliveryInfo = (data: object) =>
	post(`${ORDER_REPORT_API}/orderDeliveryInfoTrack/pageOrderDeliveryInfoTrack`, { data })

// 导出发货跟踪表
const getDeliveryInfoExport = (data: object) =>
	post(`${ORDER_API}/orderDeliveryInfoTrack/downloadOrderDeliveryInfoTrackForms`, {
		data,
		timeout: 1000 * 60 * 30,
		responseType: 'arraybuffer'
	})

// 查询排车跟踪表
const getCarArrangementInfo = (data: object) => post(`${ORDER_API}/orderDeliveryTrack/page`, { data })

// 获取发货单跟踪表下载进度
const getDownloadTrackDownProgress = <T = any>() => get<T>(`${ORDER_REPORT_API}/orderDeliveryInfoTrack/getDownloadProgress`)

// 获取导出发货单跟踪表的key
const getDownloadKey = (data: object) =>
	post(`${ORDER_REPORT_API}/orderDeliveryInfoTrack/downloadOrderDeliveryInfoTrackFormsKey`, { data })

//通过根据uniqueId下载发货单跟踪文件
const downloadDeliveryTrackFilesByUniqueId = (ids: string) =>
	get(`${ORDER_REPORT_API}/orderDeliveryInfoTrack/downloadOrderDeliveryInfoTrackFilesByUniqueId?key=${ids}`, {
		responseType: 'arraybuffer'
	})
export {
	getTreesFromUsageScenario,
	getDeliveryInfo,
	getDeliveryInfoExport,
	getCarArrangementInfo,
	getDownloadTrackDownProgress,
	getDownloadKey,
	downloadDeliveryTrackFilesByUniqueId
}

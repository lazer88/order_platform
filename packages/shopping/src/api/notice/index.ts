import { get, post, del, put, NOTICE_API, NOTICE_API_V2 } from '@/api/request'

// 未读公告数量
const getNoticeUnreadCount = () =>
	get(`${NOTICE_API_V2}/announcement/client/getUnReadCount`, { params: { platform: 3 } })

// 公告首页弹窗
const getHomePage = (data: object) => post(`${NOTICE_API_V2}/announcement/client/popupList`, { data })

// 公告分页（用户侧）
const getNoticePage = (data: object) => post(`${NOTICE_API_V2}/announcement/client/getUserAnnouncementPage`, { data })

// 详情用户测
const getUserNoticeInfo = (params: object) => get(`${NOTICE_API_V2}/announcement/client/detailForUser`, { params })

// 设置所有公告已读
const setAllNoticeRead = (data: object) => post(`${NOTICE_API_V2}/announcement/client/readAll`, { data })

// 设置公告已读
const setNoticeRead = (data: object) => post(`${NOTICE_API_V2}/announcement/client/read`, { data })

// 获取公告各类型未读数量
const getNoticeTypeCount = <T = any>(params: object) =>
	get<T>(`${NOTICE_API_V2}/announcement/client/getAnnouncementTypeUnReadCount`, { params })

export {
	getNoticeUnreadCount,
	getHomePage,
	getNoticePage,
	getUserNoticeInfo,
	setAllNoticeRead,
	setNoticeRead,
	getNoticeTypeCount
}

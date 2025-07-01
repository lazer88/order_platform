import { get, post, put, CHANNEL_API, ORDER_API } from '@/api/request'

// 计划清单列表
export const orderMonthPlan = (data: object) => post(`${ORDER_API}/orderMonthPlan/page`, { data })

// 从使用场景获取网点列表范围
export const getListFromUsageScenario = (params: object) =>
	get(`${CHANNEL_API}/channelOutletsQuery/getListFromUsageScenario`, { params })

// 计划清单详情
export const planDetail = (id: number) => get(`${ORDER_API}/orderMonthPlan/view/${id}`)

// 计划清单详情调整记录
export const planDetailAdjustRecord = (planId: number) =>
	get(`${ORDER_API}/orderMonthPlanAdjustRecord/viewAdjustRecordList/${planId}`)

// 计划清单详情-商品列表
export const viewCommodityPage = (data: object) =>
	post(`${ORDER_API}/orderMonthPlanCommodity/viewCommodityPage`, { data })

// 提货进度列表
export const progressPage = (data: object) => post(`${ORDER_API}/orderMonthPlanDeliveryProgress/page`, { data })

// 计划清单审批
export const monthPlanApprovalDetail = (id: number) => get(`${ORDER_API}/approval/monthPlanApprovalDetail/${id}`)

// 调整清单列表
export const adjustPage = (data: object) => post(`${ORDER_API}/orderMonthPlanAdjust/adjustPage`, { data })

export const adjustDetail = (id: number) => get(`${ORDER_API}/orderMonthPlanAdjustDetail/adjustView/${id}`)

export const downLoadFile = (data: object, responseType: any) =>
	post(`${ORDER_API}/orderMonthPlanAdjustRelation/downloadFile`, {
		data,
		timeout: 1800000,
		responseType: responseType
	})

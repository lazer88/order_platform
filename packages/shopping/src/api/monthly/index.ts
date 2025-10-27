import { get, post, put, del, ORDER_CLIENT_API, COMMODITY_API, OPPTY_API, CONTRACT_API } from '@/api/request'

// 计划清单列表
export const planPage = (data: object) => post(`${ORDER_CLIENT_API}/orderMonthPlan/page`, { data })

// 计划清单详情
export const planDetail = (id: number) => get(`${ORDER_CLIENT_API}/orderMonthPlan/view/${id}`)

// 月计划编辑-详情
export const planForEdit = (id: number) => get(`${ORDER_CLIENT_API}/orderMonthPlan/viewForEdit/${id}`)

// 计划清单详情-商品列表
export const viewCommodityPage = (data: object) =>
	post(`${ORDER_CLIENT_API}/orderMonthPlanCommodity/viewCommodityPage`, { data })

// 计划清单详情-调整记录tab
export const viewAdjustRecordList = (id: number) =>
	get(`${ORDER_CLIENT_API}/orderMonthPlanAdjustRecord/viewAdjustRecordList/${id}`)

// 月计划取消
export const monthPlanCancel = (data: object) => put(`${ORDER_CLIENT_API}/orderMonthPlan/monthPlanCancel`, { data })

// 调整单取消
export const adjustCancel = (data: object) => put(`${ORDER_CLIENT_API}/orderMonthPlanAdjust/adjustCancel`, { data })

// 月计划删除
export const monthPlanDelete = (id: number) => del(`${ORDER_CLIENT_API}/orderMonthPlan/monthPlanDelete/${id}`)

// 汇总清单列表列表
export const summaryPage = (data: object) => post(`${ORDER_CLIENT_API}/orderMonthPlanCommodity/summaryPage`, { data })

// 汇总清单详情
export const summaryDetail = (params: object) =>
	get(`${ORDER_CLIENT_API}/orderMonthPlanCommodity/summaryDetail`, { params })

// 汇总清单详情-商品列表
export const commodityOrderPage = (data: object) =>
	post(`${ORDER_CLIENT_API}/orderMonthPlanCommodity/summaryDetail/commodityOrderPage`, { data })

// 获取月计划拆单结果
export const getMonthPlanSplitResult = (params: object) =>
	get(`${ORDER_CLIENT_API}/orderMonthPlan/getMonthPlanSplitResult`, { params })

//   创建订单 新增价格表分页查询商品
export const listCommodities4MonthPlanDelivery = (data: object) =>
	post(`${ORDER_CLIENT_API}/orderMonthPlanCommodity/listCommodities4MonthPlanDelivery`, { data })

// 月计划 订单 拆单
export const monthPlanSubmit = (data: object) => post(`${ORDER_CLIENT_API}/orderMonthPlan/monthPlanSubmit`, { data })

// 获取月计划 订单 拆单结果
export const getMonthPlanOrderSplitResult = (params: object) =>
	get(`${ORDER_CLIENT_API}/orderMonthPlan/getMonthPlanOrderSplitResult`, { params })

// 月计划提交
export const monthPlanOrderSplit = (data: object) =>
	post(`${ORDER_CLIENT_API}/orderMonthPlan/monthPlanOrderSplit`, { data })

// 月计划 编辑 提交
export const monthPlanEdit = (data: object) => put(`${ORDER_CLIENT_API}/orderMonthPlan/monthPlanEdit`, { data })

// 调整清单列表
export const adjustPage = (data: object) => post(`${ORDER_CLIENT_API}/orderMonthPlanAdjust/adjustPage`, { data })

// 调整清单 详情
export const adjustDetail = (id: number) => get(`${ORDER_CLIENT_API}/orderMonthPlanAdjustDetail/adjustView/${id}`)

// 创建调整单
// 月计划调整单配置校验
export const checkMonthPlanConfig4Adjust = (data: object) =>
	post(`${COMMODITY_API}/mallMonthPlan/checkMonthPlanConfig4Adjust`, { data })

// 月计划调整计划内商品-商品分页列表
export const adjustCommodityPage = (data: object) =>
	post(`${ORDER_CLIENT_API}/orderMonthPlanCommodity/adjustCommodityPage`, { data })

// 月计划调整  增加新商品-商品分页列表
export const newCommodityPage = (params: object) => get(`${COMMODITY_API}/mallCommoditySearch/search`, { params })

// 月计划调整单拆单
export const adjustSplit = (data: object) => post(`${ORDER_CLIENT_API}/orderMonthPlanAdjust/adjustSplit`, { data })

// 月计划调整单拆单
export const getMonthPlanAdjustSplitResult = (params: object) =>
	get(`${ORDER_CLIENT_API}/orderMonthPlanAdjust/getMonthPlanAdjustSplitResult`, { params })

// 月计划调整单提交
export const adjustSubmit = (data: object) => post(`${ORDER_CLIENT_API}/orderMonthPlanAdjust/adjustSubmit`, { data })

// 月计划调整单编辑
export const viewForEdit = (id: number) => get(`${ORDER_CLIENT_API}/orderMonthPlanAdjust/viewForEdit/${id}`)

export const adjustEdit = (data: object) => post(`${ORDER_CLIENT_API}/orderMonthPlanAdjust/adjustEdit`, { data })

// 根据条件查询【商机-我负责的-我协同的-我创建的列表】范围内的分页数据
export const pageByCondition = (params: object) => get(`${OPPTY_API}/pc/opptyInfo/pageByCondition`, { params })

export const getContract = (data: object) => post(`${CONTRACT_API}/ContractInfo/opptyRelatedContract/page`, { data })

// 合同文件下载
export const downloadFile = (data: object, responseType: any) =>
	post(`${ORDER_CLIENT_API}/orderMonthPlanAdjustRelation/downloadFile`, {
		data,
		timeout: 1800000,
		responseType: responseType
	})

// 计划清单审批
export const monthPlanApprovalDetail = (id: number) =>
	get(`/gree-business-order-order/order-api/v1/manager/approval/monthPlanApprovalDetail/${id}`)

// 月计划内部添加商品-月计划提示信息
export const getMonthPlanPrompt = (params: { planMonth?: string; productLine?: number; monthPlanId?: number }) =>
	get(`${COMMODITY_API}/mallMonthPlan/getMonthPlanPrompt`, { params })

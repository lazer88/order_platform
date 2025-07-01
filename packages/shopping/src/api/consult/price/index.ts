import {
	get,
	post,
	del,
	ORDER_CLIENT_API,
	FINANCE_API,
	OPPTY_API,
	CHANNEL_API_V2,
	CONSULT_API,
	COMMODITY_API,
	put,
	ACTIVITI_API
} from '@/api/request'
export const getOpptyList = (data: object) => post(`${OPPTY_API}/pc/opptyProjectInfo/pageListByListType`, { data })

export const getOpptyDetail = (data: object) => post(`${OPPTY_API}/pc/opptyProjectInfo/getProjectInfoByParam`, { data })

// 获取受理方
export const getChannelName = (params: object) => get(`${CHANNEL_API_V2}/channelOutlets/getParentOutletsV2`, { params })
// 获取受理方上级渠道
export const getAcquireChannel = (id: number) => get(`${CONSULT_API}/client/consultOrderPrice/getOutletByOrg/${id}`)

// 关联项目是否必填
export const getProjectIsRequired = () => get(`${CONSULT_API}/client/consultOrderPrice/projectIsRequired`)

export const getCommodityListOfPriceConsult = (params: object) =>
	get(`${COMMODITY_API}/commodity/commodityPageForConsultOrder`, { params })
// 新增价格咨询单
// export const submitCreatePriceConsult = (data: object) =>
	// post(`${CONSULT_API}/client/consultOrderPrice/create`, { data })
// 编辑价格咨询单
// export const updatePriceConsult = (data: object) => put(`${CONSULT_API}/client/consultOrderPrice/update`, { data })
// 列表提交咨询单
// export const submitPriceConsult = (id: number) => post(`${CONSULT_API}/client/consultOrderPrice/submit/${id}`)
// 列表删除咨询单
// export const delPriceConsult = (id: number) => put(`${CONSULT_API}/client/consultOrderPrice/deleteById/${id}`)

// 获取价格咨询详细信息
// export const getOrderConsultDetail = (id: number) => get(`${CONSULT_API}/client/consultOrderPrice/detail/${id}`)
// export const getOrderConsultApprovalDetail = (id: number) => get(`${CONSULT_API}/client/consultOrderPrice/approval/detail/${id}`)

// 获取价格咨询单信息
// export const getCommodityListByInquiryId = (id: number) =>
	// get(`${CONSULT_API}/client/consultOrderPriceItem/listByInquiryId/${id}`)

// 获取价格申请单信息
// export const getCommodityListByConsultCode = (code: string) =>
	// get(`${CONSULT_API}/client/consultOrderPriceItem/listByOrderPriceCode/${code}`)

// 获取价格咨询列表
// export const getPriceConsultPage = (data: object) =>
	// post(`${CONSULT_API}/client/consultOrderPrice/getPageList`, { data })

// 获取商品非标点信息
export const getNonStandDotList = (id: number) =>
	get(`${COMMODITY_API}/commodityNonstandardPointItem/getItemListByCommodityId/${id}`)

export const getCategoryTree = () => get(`${COMMODITY_API}/commodityCategory/getCategoryTreeByIsGree`)

// 对接中台商品
export const getBaanCommodity = (data: object) => post(`${CONSULT_API}/external/bi/getBaanCommodity`, { data })
// 非定制商品生产编码
export const getBannForUncustomed = (data: object) =>
	post(`${CONSULT_API}/external/bi/getBaanCommodityForNonCustomized`, { data })

export const getBannForWl = (data: object) => post(`${CONSULT_API}/external/bi/getBaanCommodityForWlPrice`, { data })
// 审批
// export const approvePriceConsult = (id: string, data: object) =>
// 	post(`${CONSULT_API}/client/consultOrderPrice/audit/${id}`, { data })

// export const approveCommodityList = (id: string) =>
	// get(`${CONSULT_API}/client/consultOrderPriceItem/approval/listByInquiryId/${id}`)
// 引用货期咨询
export const getDeliveryList = (data: object) =>
	post(`${CONSULT_API}/client/consultOrderDeliveryReply/getPageList`, { data })

// 引用技术咨询
export const getTechList = (data: object) => post(`${CONSULT_API}/client/consultTechnologyReply/page`, { data })

export const getDeliveryReplyList = (data: object) =>
	post(`${CONSULT_API}/client/consultOrderDeliveryReplyPricing/getReplyPricingList`, { data })

export const checkRepeat = (data: object) =>
	post(`${CONSULT_API}/client/consultOrderPrice/checkRepeatForInquiryCommodityList`, { data })

// 校验商品非标点列表
export const checkNonstandPoint = (data: object) =>
	post(`${CONSULT_API}/client/consultOrderPriceItemNonstandardPoint/checkNonstandardPointList`, { data })

export const getReplyRecord = (data: object) =>
	post(`${CONSULT_API}/client/consultOrderPriceReplyRecord/list`, { data })

export const getTaskFieldsPermission = (id: string) =>
	get(`${ACTIVITI_API}/actFormFieldPermission/getTodoTaskEditableFields/${id}`)

// export const applyApprovalPricing = (data: object) =>
	// post(`${CONSULT_API}/external/pricing-system/applyBatch`, { data })

export const uploadMaterialImportFile = (data: object) => post(`${CONSULT_API}/client/consultOrderPriceItemMaterialDetails/import/executeImport`, { data })

export const getMaterialImportSuccessData = (params: object) => get(`${CONSULT_API}/client/consultOrderPriceItemMaterialDetails/import/getSuccessData`, { params })

export const getMaterialFailData = (params: object) => get(`${CONSULT_API}/client/consultOrderPriceItemMaterialDetails/import/downloadFailRecord`, { params, responseType: 'blob' })

export const getMaterialImportFileTemplate = () => get(`${CONSULT_API}/client/consultOrderPriceItemMaterialDetails/import/templateUrl`)
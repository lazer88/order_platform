import {
	get,
	post,
	del,
	put,
	COMMODITY_API,
	FINANCE_API,
	CHANNEL_API,
	ACTIVITI_API,
	ADMIN_API,
	ORDER_CLIENT_API,
	OPPTY_API,
	CONTRACT_API
} from '@/api/request'

const FINANCE_API_FIN = `${FINANCE_API}/financePriceApplication`
// const FINANCE_API_FIN = `${FINANCE_API}/financePriceApplicationManager`

// 价格申请-分页查询
export const getPage = (data: object) => post(`${FINANCE_API_FIN}/page`, { data })

// 创建价格申请单
export const getCreate = (data: object) => post(`${FINANCE_API_FIN}/create`, { data })

// 价格申请-删除
export const getDelete = (id: number) => del(`${FINANCE_API_FIN}/delete/${id}`)

// 价格申请-提交
export const getSubmit = (id: number) => put(`${FINANCE_API_FIN}/submit/${id}`)

// 编辑价格申请单
export const getUpdate = (data: object) => put(`${FINANCE_API_FIN}/update`, { data })

// 价格申请-查看-简要信息
export const getSummary = (id: number) => get(`${FINANCE_API_FIN}/summary/${id}`)

// 价格申请-审批页-简要信息
export const getApprovalSummary = (id: number) => get(`${FINANCE_API_FIN}/approval/summary/${id}`)

// 价格申请-查看-价格清单
export const getPriceList = (id: number) => get(`${FINANCE_API_FIN}/price-list/${id}`)

//价格申请-查看-修改记录
export const getModificationHistory = (id: number) => get(`${FINANCE_API_FIN}/modification-history/${id}`)

// 价格申请-查看-详细信息
export const getDetail = (id: number) => get(`${FINANCE_API_FIN}/detail/${id}`)

// 账号的所属公司在渠道网点的上级公司 不传递顶级组织id默认取上下文-- 受理方
export const getReceiverCompanyName = () => get(`${CHANNEL_API}/channelOutlets/getParentOutlets`)

// 根据文件id下载文件
export const financeFileDownLoad = (id: number) =>
	get(`${FINANCE_API}/financeFile/downloadByFileId/${id}`, { timeout: 1800000, responseType: 'blob' })

// 商城数据搜索
export const mallCommoditySearch = (params: object) => get(`${COMMODITY_API}/mallCommoditySearch/search`, { params })

// 获取商品分页（适用于价格申请-二类商品弹窗）
export const commodityPageForPriceApplication = (data: object) =>
	post(`${COMMODITY_API}/commodity/commodityPageForPriceApplication`, { data })

// 根据流程实例id查询待办任务
export const getTodoTask = (params: object) => get(`${ACTIVITI_API}/activitiFlow/listUserTodoTasks`, { params })

// 办结任务
export const completeTask = (data: object) => post(`${ACTIVITI_API}/activitiFlow/completeTask`, { data })

// 根据流程key和业务表id分页查询任务处理记录
export const getTaskListPage = (params: object) => get(`${ACTIVITI_API}/activitiFlow/listTasksByInstance`, { params })

// 价格申请-禁用
export const getDisable = (id: number) => put(`${FINANCE_API_FIN}/disable/${id}`)

// 价格申请-启用
export const getEnable = (id: number) => put(`${FINANCE_API_FIN}/enable/${id}`)

// 价格申请-作废
export const getCancel = (id: number) => put(`${FINANCE_API_FIN}/cancel/${id}`)

// 产品线 - 获取当前渠道在其上级渠道商城配置的商品对应的产品线列表
export const getLineValue = () => get(`${COMMODITY_API}/mallCommoditySearch/listMallCommodityProductLineValue`)

// 根据商机id查询项目信息(订单用)
export const getProjectInfoByParam = (data: object) =>
	post(`${OPPTY_API}/pc/opptyProjectInfo/getProjectInfoByParam`, { data })

// 查看合同详细信息
export const getContractInfo = (id: number) => get(`${CONTRACT_API}/ContractInfo/detail/${id}`)

// 获取合同履约信息（履约条款）
export const getContractInfoDetails = (id: number) => get(`${CONTRACT_API}/contractPerformanceClause/details/${id}`)

// 获取上级渠道网点的顶级组织信息
export const getSuperiorChannelOutletsRootOrgInfo = (data: object) =>
	post(`${ADMIN_API}/org/getSuperiorChannelOutletsRootOrgInfo`, { data })

// 订单产品线列表查询
export const listOrderProductLine = (data: object) =>
	post(`${ORDER_CLIENT_API}/orderInfo/listOrderProductLine`, { data })

//根据条件分页查询客户端【我的订单-列表】范围内的所有订单
export const pageByCondition = (data: object) => post(`${ORDER_CLIENT_API}/orderInfo/pageByCondition`, { data })

// 根据条件分页查询客户端【我的订单-列表】范围内的所有订单的商品
export const pageOrderItem = (data: object) => post(`${ORDER_CLIENT_API}/orderInfoLine/pageOrderItem`, { data })

// 查询商品在对应渠道下对应生效中的基准价（适用于价格申请-选择订单商品）
export const listEffectiveStandardPrice = (data: object) =>
	post(`${COMMODITY_API}/commodityPrice/listEffectiveStandardPriceForPriceApplication`, { data })

// 价格申请场景使用政策价分页接口
export const pagePolicyPrice4PriceApplication = (data: object) =>
	post(`${COMMODITY_API}/commodityPrice/pagePolicyPrice4PriceApplication`, { data })

// 价格申请场景批量使用政策价分页接口
export const pagePolicyPrice4PriceApplicationWithBatch = (data: object) =>
	post(`${COMMODITY_API}/commodityPrice/pagePolicyPrice4PriceApplicationWithBatch`, { data })

// 获取项目-我负责的列表
// export const pageLeadingList = (data: object) => post(`${OPPTY_API}/pc/opptyProjectInfo/pageLeadingList`, { data })
export const pageLeadingList = (data: object) =>
	post(`${OPPTY_API}/pc/opptyProjectInfo/priceApplicationProjectPage`, { data })

// 根据项目id获取商机关联的合同信息
export const getContractInfoByProjectId = (id: number) =>
	get(`${CONTRACT_API}/ContractInfo/getContractInfoByProjectId/${id}`)

// 价格申请-查看-使用情况
export const getPriceApplicationUsage = (id: number) => get(`${FINANCE_API_FIN}/getPriceApplicationUsage/${id}`)

// 价格申请-查看-关联项目信息
export const associations = (id: number) => get(`${FINANCE_API_FIN}/projects/${id}/associations`)

// 审批 编辑、查看权限
export const queryTaskFormFieldPermission = (data: object) =>
	post(`${ACTIVITI_API}/actFormFieldPermission/queryTaskFormFieldPermission`, { data })

// 价格申请-审批页-详细信息
export const getApprovalDetail = (id: number) => get(`${FINANCE_API_FIN}/approval/detail/${id}`)

// 价格申请-审批页-价格清单
export const getApprovalPriceList = (id: number) => get(`${FINANCE_API_FIN}/approval/price-list/${id}`)

// 获取商品类目树-权限过滤（产品线过滤）
export const getProductLineDeliveryCategoryTree = (productLineValue: string) =>
	get(`${COMMODITY_API}/commodityCategory/getProductLineDeliveryCategoryTree/${productLineValue}`)

//获取商品类目树-二类商品过滤(产品线过滤)-二类商品
export const getSecondClassCommodityCategoryTree = (productLineValue: string) =>
	get(`${COMMODITY_API}/commodityCategory/getSecondClassCommodityCategoryTree/${productLineValue}`)

// 获取组条件查询当前组织或及上级组织的产品线信息织产品线列表
export const getCurrentOrgProductLine = (data: object) =>
	post(`${ADMIN_API}/sysOrgProduct/getCurrentOrgProductLine`, { data })

// 价格申请-下载模版
export const downloadFile = (type: string) => get(`${FINANCE_API_FIN}/import/template/${type}`)

// 价格申请-导入
export const importFile = (data: object) => post(`${FINANCE_API_FIN}/import`, { data })

// 价格申请-导入-获取导入成功数据
export const getSuccessData = (params: object) => get(`${FINANCE_API_FIN}/import/getSuccessData`, { params })

// 价格申请-导入-下载失败记录
export const downloadFailRecord = (params: object) =>
	get(`${FINANCE_API_FIN}/import/downloadFailRecord`, { params, responseType: 'blob' })

// 价格申请-价格清单-导入-下载模板
export const downloadFileTemplate = (type: string) =>
	get(`${FINANCE_API}/financePriceApplicationPriceList/import/template/${type}`)

// 价格申请-价格清单-导入
export const importPriceFile = (data: object) =>
	post(`${FINANCE_API}/financePriceApplicationPriceList/import`, { data })

// 价格申请-价格清单-导入-获取导入成功数据
export const getPriceSuccessData = (params: object) =>
	get(`${FINANCE_API}/financePriceApplicationPriceList/import/getSuccessData`, { params })

// 价格申请-价格清单-导入-下载失败记录
export const downloadPriceFailRecord = (params: object) =>
	get(`${FINANCE_API}/financePriceApplicationPriceList/import/downloadFailRecord`, { params, responseType: 'blob' })

// 价格申请-新增-账号的所属公司在渠道网点的下一级所有公司集合
export const getSubordinateOutletsList = (params: object) =>
	get(`/gree-cos-channel/admin-api/v2/channelOutlets/getSubordinateOutletsList`, { params })

// 获取登录账号所在组织路径中【组织类型=部门】的组织及其所有下级组织进行选择
export const getDeptOrgTree = () => get(`/gree-business-order-admin/admin-api/v1/org/getDeptOrgTree`)

// 查看申请延期
export const viewApplyExtension = (id: number) =>
	get(`${FINANCE_API}/financePriceApplicationExtensionApplication/viewApplyExtension/${id}`)

// 延期申请-审批页
export const viewForApproval = (id: number) =>
	get(`${FINANCE_API}/financePriceApplicationExtensionApplication/viewForApproval/${id}`)

// 延期申请-新增
export const extensionCreate = (data: object) =>
	post(`${FINANCE_API}/financePriceApplicationExtensionApplication/create`, { data })

// 延期申请-编辑
export const extensionUpdate = (data: object) =>
	put(`${FINANCE_API}/financePriceApplicationExtensionApplication/update`, { data })

// 批量申请延期
export const batchCreate = (data: object) =>
	post(`${FINANCE_API}/financePriceApplicationExtensionApplication/batchCreate`, { data })

// 提前发货申请-新增
export const advanceCreate = (data: object) =>
	post(`${FINANCE_API}/financePriceApplicationAdvanceDeliveryApplication/create`, { data })

// 价格申请-提前发货申请-查看
export const viewAdvanceDelivery = (id: number) =>
	get(`${FINANCE_API}/financePriceApplicationAdvanceDeliveryApplication/view/${id}`)

// 价格申请-提前发货申请-审批单
export const viewApproval = (id: number) =>
	get(`${FINANCE_API}/financePriceApplicationAdvanceDeliveryApplication/viewApproval/${id}`)

// 提前发货申请-编辑
export const advanceEdit = (data: object) =>
	put(`${FINANCE_API}/financePriceApplicationAdvanceDeliveryApplication/edit`, { data })

// 批量查询价格- 适用于价格申请
export const listCommodityPriceForPriceApplication = (data: object) =>
	post(`${COMMODITY_API}/commodityPrice/listCommodityPriceForPriceApplication`, { data })

// 审批页校验价格清单
export const approvalsCheck = (data: object) =>
	post(`${FINANCE_API}/financePriceApplicationPriceList/approvals/price-list/check`, { data })

// 价格申请-调价记录列表
export const listAdjustPriceInfos = (params: object) =>
	get(`${FINANCE_API}/financePriceApplicationAdjustPrice/listAdjustPriceInfos`, { params })

// 价格申请-导出
export const financePriceExport = (data: object) =>
	post(`${FINANCE_API}/financePriceApplication/export`, { data, timeout: 1000 * 60 * 30, responseType: 'blob' })

// 价格申请-查看-合同信息记录
export const getContractRecords = (id: number) => get(`${FINANCE_API}/financePriceApplication/contract-records/${id}`)

// 批量申请延期-获取需要补充合同信息的价格申请
export const getPriceApplicationSupplementaryContractList = (data: object) =>
	post(`${FINANCE_API}/financePriceApplicationExtensionApplication/getPriceApplicationSupplementaryContractList`, {
		data
	})

// 批量申请延期
export const extensionApplicatiobatchCreate = (data: object) =>
	post(`${FINANCE_API}/financePriceApplicationExtensionApplication/batchCreate`, { data })

// 批量申请延期-批量获取合同信息
export const getContractInfoByProjectIds = (data: object) =>
	post(`/gree-business-order-contract/contract-api/v1/ContractInfo/getContractInfoByProjectIds`, { data })

// 根据价格申请单信息分页查询订单表信息
export const pageOrderInfoPriceApplication = (data: object) =>
	post(`${ORDER_CLIENT_API}/orderInfo/pageOrderInfoPriceApplication`, { data })

// 根据价格申请单信息分页查询订单行表信息
export const pageOderLineInfoPriceApplication = (data: object) =>
	post(`${ORDER_CLIENT_API}/orderInfoLine/pageOderLineInfoPriceApplication`, { data })

// 价格申请-取消
export const abolish = (id: number) => put(`${FINANCE_API}/financePriceApplication/abolish/${id}`)

// 是否调价
export const getIsAdjustPrice = (data: object) => post(`${FINANCE_API}/financePriceApplicationPriceList/getIsAdjustPrice`, { data })

// 价格申请-二类商品-采购价导入模板下载
export const getSecondClassCommodityPurchasePriceImportTemplate = () => get(`${FINANCE_API}/financePriceApplicationPriceList/import/template/getSecondClassCommodityPurchasePriceImportTemplate`)

// 价格申请-二类商品-采购价导入-执行导入
export const executeSecondClassCommodityPurchasePriceImport = (data: object) => post(`${FINANCE_API}/financePriceApplicationPriceList/import/executeSecondClassCommodityPurchasePriceImport`, { data })

// 价格申请-二类商品-采购价导入-下载失败记录
export const downloadSecondClassCommodityPurchasePriceImportFailRecord = (params: object) => get(`${FINANCE_API}/financePriceApplicationPriceList/import/downloadSecondClassCommodityPurchasePriceImportFailRecord`, { params, responseType: 'blob' })

// 价格申请-二类商品-采购价导入-获取导入成功数据
export const getSecondClassCommodityPurchasePriceImportList = (key: string) => get(`${FINANCE_API}/financePriceApplicationPriceList/import/getSecondClassCommodityPurchasePriceImportList?successDataKey=${key}`)

// 查看-变更记录
export const getChangeApplyRecord = (id: number) => get(`${FINANCE_API}/financePriceApplication/getChangeApplyRecord/${id}`)

// 查看-变更记录-变更明细
export const getChangeApplyItemsById = (id: number) => get(`${FINANCE_API}/financePriceApplication/getChangeApplyItemsById/${id}`)

// 价格申请-校验价格编号是否可编辑
export const checkPriceCodeForEdit = (id: number) => get(`${FINANCE_API}/financePriceApplication/checkPriceCodeForEdit/${id}`)

// 价格申请关联预报单-下拉
export const listForecastQuotationForPriceApplicationUsed = (data: object) => post(`${FINANCE_API}/financeForecastQuotation/listForecastQuotationForPriceApplicationUsed`, { data })

// 价格申请关联预报单（批量）-分页接口
export const pageForecastQuotationForPriceApplicationUsed = (data: object) => post(`${FINANCE_API}/financeForecastQuotation/pageForecastQuotationForPriceApplicationUsed`, { data })

// 价格申请-补充合同
export const supplementContract = (data: object) => put(`${FINANCE_API_FIN}/supplementContract`, { data })

// 财务中心-价格申请-查看预估价-简要信息
export const getSummaryEstimate = (id: number) => get(`${FINANCE_API}/financePriceApplication/summary/estimate/${id}`)

// 财务中心-价格申请-查看预估价-价格清单
export const getPriceListEstimate = (id: number) => get(`${FINANCE_API}/financePriceApplication/price-list/estimate/${id}`)

// 财务中心-价格申请-查看预估价-修改记录
export const getModificationHistoryEstimate = (id: number) => get(`${FINANCE_API}/financePriceApplication/modification-history/estimate/${id}`)

// 财务中心-价格申请-查看预估价-详细信息
export const getDetailEstimate = (id: number) => get(`${FINANCE_API}/financePriceApplication/detail/estimate/${id}`)

// 财务中心-价格申请-查看预估价-关联项目信息
export const getAssociationsEstimate = (id: number) => get(`${FINANCE_API}/financePriceApplication/projects/${id}/associations/estimate`)

// 财务中心-价格申请-查看预估价-合同信息记录
export const getContractRecordsEstimate = (id: number) => get(`${FINANCE_API}/financePriceApplication/contract-records/estimate/${id}`)

// 价格申请-审批页-调价记录
export const listAdjustPriceInfosForApproval = (params: object) =>
	get(`${FINANCE_API}/financePriceApplicationAdjustPrice/approval/listAdjustPriceInfos`, { params })

// 价格申请-审批中心-调价记录
export const listAdjustPriceInfosForApprovalCenter = (params: object) =>
	get(`${FINANCE_API}/financePriceApplicationAdjustPrice/approvalCenter/listAdjustPriceInfos`, { params })

// 价格申请-审批中心-简要信息
export const getApprovalCenterSummary = (id: number) => get(`${FINANCE_API}/financePriceApplication/approvalCenter/summary/${id}`)

// 价格申请-审批中心-价格清单
export const getApprovalCenterPriceList = (id: number) => get(`${FINANCE_API}/financePriceApplication/approvalCenter/price-list/${id}`)

// 价格申请-审批中心-详细信息
export const getApprovalCenterDetail = (id: number) => get(`${FINANCE_API}/financePriceApplication/approvalCenter/detail/${id}`)

// 价格申请-审批中心-合同信息记录
export const getApprovalCenterContractRecords = (id: number) => get(`${FINANCE_API}/financePriceApplication/approvalCenter/contract-records/${id}`)

// 价格申请-审批单-合同信息记录
export const getApprovalContractRecords = (id: number) => get(`${FINANCE_API}/financePriceApplication/approval/contract-records/${id}`)
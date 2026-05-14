import { get, post, del, put, COMMODITY_API, FINANCE_API, CHANNEL_API, ACTIVITI_API, OPPTY_API, CONTRACT_API } from '@/api/request'

const FINANCE_API_FIN = `${FINANCE_API}/financePriceApplicationManager`
const FINANCE_API_EXT = `${FINANCE_API}/financePriceApplicationExtensionApplicationManager`
const FINANCE_API_CON = `${FINANCE_API}/financePriceApplicationContractManager`

interface batchOperationType {
    id: number,
    successDataKey: string,
    operateType: string
}


// 价格申请-分页查询
export const getPage = (data: object) => post(`${FINANCE_API_FIN}/page`, { data })

// 延期申请-分页列表
export const getExtensionPage = (data: object) => post(`${FINANCE_API_EXT}/page`, { data })

// 提前发货申请-分页列表
export const getAdvancePage = (data: object) => post(`${FINANCE_API}/financePriceApplicationAdvanceDeliveryApplicationManager/page`, { data })

// 合同生成价-分页列表
export const getContractPage = (data: object) => post(`${FINANCE_API_CON}/page`, { data })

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

// 合同-查看-简要信息
export const getSummaryContract = (id: number) => get(`${FINANCE_API_CON}/summary/${id}`)

// 价格申请-审批页-简要信息
export const getApprovalSummary = (id: number) => get(`${FINANCE_API_FIN}/approval/summary/${id}`)

// 合同-审批页-简要信息
export const getApprovalSummaryContract = (id: number) => get(`${FINANCE_API_CON}/approval/summary/${id}`)

// 价格申请-查看-价格清单
export const getPriceList = (id: number) => get(`${FINANCE_API_FIN}/price-list/${id}`)

// 合同-查看-价格清单
export const getPriceListContract = (id: number) => get(`${FINANCE_API_CON}/price-list/${id}`)

// 价格申请-查看-修改记录
export const getModificationHistory = (id: number) => get(`${FINANCE_API_FIN}/modification-history/${id}`)

// 合同-查看-修改记录
export const getModificationHistoryContract = (id: number) => get(`${FINANCE_API_CON}/modification-history/${id}`)

// 价格申请-查看-详细信息
export const getDetail = (id: number) => get(`${FINANCE_API_FIN}/detail/${id}`)

// 合同-查看-详细信息
export const getDetailContract = (id: number) => get(`${FINANCE_API_CON}/detail/${id}`)

// 账号的所属公司在渠道网点的上级公司 不传递顶级组织id默认取上下文-- 受理方
export const getReceiverCompanyName = () => get(`${CHANNEL_API}/channelOutlets/getParentOutlets`)

// 根据文件id下载文件
export const financeFileDownLoad = (id: number) => get(`${FINANCE_API}/financeFile/downloadByFileId/${id}`, { timeout: 1800000, responseType: 'blob' })

// 获取当前渠道在其上级渠道商城配置的商品对应的产品线列表
export const ProductLineValue = () => get(`${COMMODITY_API}/mallCommoditySearch/listMallCommodityProductLineValue`)

// 商城数据搜索
export const mallCommoditySearch = (params: object) => get(`${COMMODITY_API}/mallCommoditySearch/search`, { params })

// 根据流程实例id查询待办任务
export const getTodoTask = (params: object) => get(`${ACTIVITI_API}/activitiFlow/listUserTodoTasks`, { params })

// 办结任务
export const completeTask = (data: object) => post(`${ACTIVITI_API}/activitiFlow/completeTask`, { data })

// 根据流程key和业务表id分页查询任务处理记录
export const getTaskListPage = (params: object) => get(`${ACTIVITI_API}/activitiFlow/listTasksByInstance`, { params })

// 价格申请-禁用
export const getDisable = (id: number) => put(`${FINANCE_API_FIN}/disable/${id}`)

// 合同-禁用
export const getDisableContract = (id: number) => put(`${FINANCE_API_CON}/disable/${id}`)

// 价格申请-启用
export const getEnable = (id: number) => put(`${FINANCE_API_FIN}/enable/${id}`)

// 合同-启用
export const getEnableContract = (id: number) => put(`${FINANCE_API_CON}/enable/${id}`)

// 价格申请-作废
export const getCancel = (id: number) => put(`${FINANCE_API_FIN}/cancel/${id}`)

// 合同-作废
export const getCancelContract = (id: number) => put(`${FINANCE_API_CON}/cancel/${id}`)

// 根据商机id查询项目信息(订单用)
export const getProjectInfoByParam = (data: object) => post(`${OPPTY_API}/pc/opptyProjectInfo/getProjectInfoByParam`, { data })

// 查看合同详细信息
export const getContractInfo = (id: number) => get(`${CONTRACT_API}/ContractInfo/detail/${id}`)

// 获取合同履约信息（履约条款）
export const getContractInfoDetails = (id: number) => get(`${CONTRACT_API}/contractPerformanceClause/details/${id}`)

// 价格申请-查看-使用情况
export const getPriceApplicationUsage = (id: number) => get(`${FINANCE_API_FIN}/getPriceApplicationUsage/${id}`)

// 合同-查看-使用情况
export const getPriceApplicationUsageContract = (id: number) => get(`${FINANCE_API_CON}/getPriceApplicationUsage/${id}`)

// 价格申请-查看-关联项目信息
export const associations = (id: number) => get(`${FINANCE_API_FIN}/projects/${id}/associations`)

// 合同-查看-关联项目信息
export const associationsContract = (id: number) => get(`${FINANCE_API_CON}/projects/${id}/associations`)

// 审批 编辑、查看权限
export const queryTaskFormFieldPermission = (data: object) => post(`${ACTIVITI_API}/actFormFieldPermission/queryTaskFormFieldPermission`, { data })

// 授予预估价-提交
export const estimateAward = (data: Object) => post(`${FINANCE_API}/financePriceApplication/estimate/award`, { data })

// 授予预估价-提交
export const editEstimateAward = (data: Object) => put(`${FINANCE_API}/financePriceApplication/estimate/edit`, { data })

// 价格申请-授予预估价-价格清单
export const getAwardEstimatePriceList = (id: number) => get(`${FINANCE_API_FIN}/awardEstimate/price-list/${id}`)

// 价格申请-审批页-详细信息
export const getApprovalDetail = (id: number) => get(`${FINANCE_API_FIN}/approval/detail/${id}`)

// 合同-审批页-详细信息
export const getApprovalDetailContract = (id: number) => get(`${FINANCE_API_CON}/approval/detail/${id}`)

// 价格申请-审批页-价格清单
export const getApprovalPriceList = (id: number) => get(`${FINANCE_API_FIN}/approval/price-list/${id}`)

// 合同-审批页-价格清单
export const getApprovalPriceListContract = (id: number) => get(`${FINANCE_API_CON}/approval/price-list/${id}`)

// 价格申请-导出
export const getExport = (data: Object) => post(`${FINANCE_API_FIN}/export`, { data, timeout: 1000 * 60 * 30, responseType: 'blob' })

// 延期申请-导出
export const getExportEXT = (data: Object) => post(`${FINANCE_API_EXT}/export`, { data, timeout: 1000 * 60 * 30, responseType: 'blob' })

// 合同生成价-导出
export const getExportContract = (data: Object) => post(`${FINANCE_API_CON}/export`, { data, timeout: 1000 * 60 * 30, responseType: 'blob' })

// 获取登录账号所在组织路径中【组织类型=部门】的组织及其所有下级组织进行选择
export const getDeptOrgTree = () => get(`/gree-business-order-admin/admin-api/v1/org/getDeptOrgTree`)

// 延期申请-查看
export const getExtensionView = (id: number) => get(`${FINANCE_API_EXT}/view/${id}`)

// 延期申请-审批
export const getExtensionViewForApproval = (id: number) => get(`${FINANCE_API_EXT}/viewForApproval/${id}`)

// 价格申请-提前发货申请-查看
export const getAdvanceDeliveryView = (id: number) => get(`${FINANCE_API}/financePriceApplicationAdvanceDeliveryApplicationManager/view/${id}`)

// 价格申请-提前发货申请-审批单
export const getAdvanceDeliveryViewApproval = (id: number) => get(`${FINANCE_API}/financePriceApplicationAdvanceDeliveryApplicationManager/viewApproval/${id}`)

// 价格清单-启用
export const getPriceListEnable = (id: number) => put(`${FINANCE_API}/financePriceApplicationPriceList/enable/${id}`)

// 合同-启用
export const getPriceListEnableContract = (id: number) => put(`${FINANCE_API}/financePriceApplicationContractPriceListManager/enable/${id}`)

// 价格清单-禁用
export const getPriceListDisable = (id: number) => put(`${FINANCE_API}/financePriceApplicationPriceList/disable/${id}`)

// 合同-禁用
export const getPriceListDisableContract = (id: number) => put(`${FINANCE_API}/financePriceApplicationContractPriceListManager/disable/${id}`)

// 审批页校验价格清单
export const approvalsCheck = (data: object) => post(`${FINANCE_API}/financePriceApplicationPriceList/approvals/price-list/check`, { data })

// 价格申请-调价记录列表
export const listAdjustPriceInfos = (params: object) => get(`${FINANCE_API}/financePriceApplicationAdjustPriceManager/listAdjustPriceInfos`, { params })

// 价格申请-查看-合同信息记录
export const getContractRecords = (id: number) => get(`${FINANCE_API}/financePriceApplicationManager/contract-records/${id}`)

// 合同-查看-合同信息记录
export const getContractRecordsContract = (id: number) => get(`${FINANCE_API}/financePriceApplicationContractManager/contract-records/${id}`)

// 价格申请-审批-合同信息记录
export const getApprovalContractRecords = (id: number) => get(`${FINANCE_API}/financePriceApplicationManager/approval/contract-records/${id}`)

// 合同-审批-合同信息记录
export const getApprovalContractRecordsContract = (id: number) => get(`${FINANCE_API}/financePriceApplicationContractManager/approval/contract-records/${id}`)

// 价格申请-提前发货申请-审批单
export const viewApproval = (id: number) => get(`${FINANCE_API}/financePriceApplicationAdvanceDeliveryApplicationManager/viewApproval/${id}`)

// 审批单-授予预估价-价格清单
export const viewApprovalPriceList = (id: number) => get(`${FINANCE_API}/financePriceApplicationAdvanceDeliveryApplicationManager/viewApproval/priceList/${id}`)

// 提前发货申请-预估价校验
export const checkEstimate = (data: object) => post(`${FINANCE_API}/financePriceApplicationAdvanceDeliveryApplicationManager/checkEstimate`, { data })

// 提前发货申请-禁用预估价
export const disableEstimate = (id: number) => put(`${FINANCE_API}/financePriceApplicationAdvanceDeliveryApplicationManager/disableEstimate/${id}`)

// 提前发货申请-启用预估价
export const enableEstimate = (id: number) => put(`${FINANCE_API}/financePriceApplicationAdvanceDeliveryApplicationManager/enableEstimate/${id}`)

// 提前发货申请-作废预估价
export const cancelEstimate = (id: number) => put(`${FINANCE_API}/financePriceApplicationAdvanceDeliveryApplicationManager/cancelEstimate/${id}`)

// 延期申请-导入审批-下载模板
export const getTemplate = () => get(`${FINANCE_API}/financePriceApplicationExtensionApplicationManager/importApproval/template`)

// 延期申请-导入审批-执行导入
export const importApproval = (data: object) => post(`${FINANCE_API}/financePriceApplicationExtensionApplicationManager/importApproval`, { data })

// 延期申请-导入审批-下载失败记录
export const downloadFailRecord = (params: object) => get(`${FINANCE_API}/financePriceApplicationExtensionApplicationManager/importApproval/downloadFailRecord`, { params, responseType: 'blob' })

// 延期申请-导入审批-导入文件
export const handleApproval = (params: batchOperationType) => post(`${FINANCE_API}/financePriceApplicationExtensionApplicationManager/importApproval/handleApproval?successDataKey=${params.successDataKey}`)

// 延期申请-导入审批-终止导入
export const importApprovalStop = (key: string) => post(`${FINANCE_API}/financePriceApplicationExtensionApplicationManager/importApproval/stop?successDataKey=${key}`)

// 延期申请-导入审批-获取导入进度
export const progressSummary = (params: object) => get(`${FINANCE_API}/financePriceApplicationExtensionApplicationManager/importApproval/progressSummary`, { params })

// 延期申请-导入审批-获取导入结果
export const importApprovalResult = (params: object) => get(`${FINANCE_API}/financePriceApplicationExtensionApplicationManager/importApproval/result`, { params })

// 获取登录账号【产品线权限】范围内的类目树
export const getCategoryTreeWithinUserProductLinePermissions = () => get(`/gree-cos-commodity/admin-api/v1/commodityCategory/getCategoryTreeWithinUserProductLinePermissions`)

// 价格申请-批量禁用商品适用
export const priceListForDisable = (data: object) => post(`${FINANCE_API}/financePriceApplicationPriceList/priceListForDisable`, { data })

// 合同-批量禁用商品适用
export const priceListForDisableContract = (data: object) => post(`${FINANCE_API}/financePriceApplicationContractPriceListManager/priceListForDisable`, { data })

// 价格申请-批量禁用商品
export const batchDisable = (data: object) => put(`${FINANCE_API}/financePriceApplicationPriceList/batchDisable`, { data })

// 合同-批量禁用商品
export const batchDisableContract = (data: object) => put(`${FINANCE_API}/financePriceApplicationContractPriceListManager/batchDisable`, { data })

// 价格申请-导入审批-下载模板
export const getPriceTemplate = () => get(`${FINANCE_API}/financePriceApplicationManager/importApproval/template`)

// 价格申请-导入审批-导入文件
export const priceImportApproval = (data: object) => post(`${FINANCE_API}/financePriceApplicationManager/importApprovalFile`, { data })

// 价格申请-导入审批-下载失败记录
export const priceDownloadFailRecord = (params: object) => get(`${FINANCE_API}/financePriceApplicationManager/importApproval/downloadFailRecord`, { params, responseType: 'blob' })

// 价格申请-导入审批-执行导入
export const priceHandleApproval = (params: batchOperationType) => post(`${FINANCE_API}/financePriceApplicationManager/importApproval/handleApproval?id=${params.id}`)

// 价格申请-导入审批-终止导入
export const priceImportApprovalStop = (id: string) => post(`${FINANCE_API}/financePriceApplicationManager/importApproval/stop?id=${id}`)

// 价格申请-导入审批-获取导入进度
export const priceProgressSummary = (params: object) => get(`${FINANCE_API}/financePriceApplicationManager/importApproval/progressSummary`, { params })

// 价格申请-导入审批-获取导入结果
export const priceImportApprovalResult = (params: object) => get(`${FINANCE_API}/financePriceApplicationManager/importApproval/result`, { params })

// 价格申请-导入审批-业务科室变更校验（执行导入）
export const checkCorrespondingBusinessDeptChange = (id: number) => post(`${FINANCE_API}/financePriceApplicationManager/importApproval/checkCorrespondingBusinessDeptChange?id=${id}`)

// 是否调价
export const getIsAdjustPrice = (data: object) => post(`${FINANCE_API}/financePriceApplicationPriceList/getIsAdjustPrice`, { data })

// 价格申请-二类商品-采购价导入模板下载
export const getSecondClassCommodityPurchasePriceImportTemplate = () => get(`${FINANCE_API}/financePriceApplicationPriceList/import/template/getSecondClassCommodityPurchasePriceImportTemplate`)

// 价格申请-二类商品-采购价导入-执行导入
export const executeSecondClassCommodityPurchasePriceImport = (data: object) => post(`${FINANCE_API}/financePriceApplicationPriceList/import/executeSecondClassCommodityPurchasePriceImport`, { data })

// 价格申请-二类商品-采购价导入-下载失败记录
export const downloadSecondClassCommodityPurchasePriceImportFailRecord = (params: object) => get(`${FINANCE_API}/financePriceApplicationPriceList/import/downloadSecondClassCommodityPurchasePriceImportFailRecord`, { params, responseType: 'blob' })

// 价格申请-二类商品-采购价导入-获取导入成功数据
export const getSecondClassCommodityPurchasePriceImportList = (params: batchOperationType) => get(`${FINANCE_API}/financePriceApplicationPriceList/import/getSecondClassCommodityPurchasePriceImportList?successDataKey=${params.successDataKey}`)


// 批量禁用-下载模板
export const getImportTemplateForBatchDisable = () => get(`${FINANCE_API_FIN}/import/getImportTemplateForBatchDisable`)

// 批量禁用-导入文件
export const batchDisableOrder = (data: object) => post(`${FINANCE_API_FIN}/import/batchDisable`, { data })

// 批量禁用-下载失败记录
export const downloadFailRecordForBatchDisable = (params: object) => get(`${FINANCE_API_FIN}/import/downloadFailRecordForBatchDisable`, { params, responseType: 'blob' })

// 批量禁用-执行导入
export const executeImportForBatchDisable = (params: batchOperationType) => put(`${FINANCE_API_FIN}/import/executeImportForBatchDisable?successDataKey=${params.successDataKey}`)

// 合同生成价-批量禁用-下载模板
export const getImportTemplateForBatchDisableContract = () => get(`${FINANCE_API_CON}/import/getImportTemplateForBatchDisable`)

// 合同生成价-批量禁用-导入文件
export const batchDisableOrderContract = (data: object) => post(`${FINANCE_API_CON}/import/batchDisable`, { data })

// 合同生成价-批量禁用-下载失败记录
export const downloadFailRecordForBatchDisableContract = (params: object) => get(`${FINANCE_API_CON}/import/downloadFailRecordForBatchDisable`, { params, responseType: 'blob' })

// 合同生成价-批量禁用-执行导入
export const executeImportForBatchDisableContract = (params: batchOperationType) => put(`${FINANCE_API_CON}/import/executeImportForBatchDisable?successDataKey=${params.successDataKey}`)

// 批量启用-下载模板
export const getImportTemplateForBatchEnable = () => get(`${FINANCE_API_FIN}/import/getImportTemplateForBatchEnable`)

// 批量启用-导入文件
export const importFileForBatchEnable = (data: object) => post(`${FINANCE_API_FIN}/import/importFileForBatchEnable`, { data })

// 批量启用-下载失败记录
export const downloadFailRecordForBatchEnable = (params: object) => get(`${FINANCE_API_FIN}/import/downloadFailRecordForBatchEnable`, { params, responseType: 'blob' })

// 价格申请-导入审批-下载执行失败记录
export const downloadExecuteFailRecord = (params: object) => get(`${FINANCE_API_FIN}/importApproval/downloadExecuteFailRecord`, { params, responseType: 'blob' })

// 延期申请-导入审批-下载执行失败记录
export const extensionDownloadExecuteFailRecord = (params: object) => get(`${FINANCE_API_EXT}/importApproval/downloadExecuteFailRecord`, { params, responseType: 'blob' })

// 批量启用-执行导入
export const executeImportForBatchEnable = (params: batchOperationType) => put(`${FINANCE_API_FIN}/import/executeImportForBatchEnable?successDataKey=${params.successDataKey}`)

// 合同生成价-批量启用-下载模板
export const getImportTemplateForBatchEnableContract = () => get(`${FINANCE_API_CON}/import/getImportTemplateForBatchEnable`)

// 合同生成价-批量启用-导入文件
export const importFileForBatchEnableContract = (data: object) => post(`${FINANCE_API_CON}/import/importFileForBatchEnable`, { data })

// 合同生成价-批量启用-下载失败记录
export const downloadFailRecordForBatchEnableContract = (params: object) => get(`${FINANCE_API_CON}/import/downloadFailRecordForBatchEnable`, { params, responseType: 'blob' })

// 合同生成价-批量启用-执行导入
export const executeImportForBatchEnableContract = (params: batchOperationType) => put(`${FINANCE_API_CON}/import/executeImportForBatchEnable?successDataKey=${params.successDataKey}`)

// 批量延期设置-下载模板
export const getImportTemplateForBatchExtensionSetting = () => get(`${FINANCE_API_FIN}/import/getImportTemplateForBatchExtensionSetting`)

// 批量延期设置-导入文件
export const importFileForBatchExtensionSetting = (data: object) => post(`${FINANCE_API_FIN}/import/importFileForBatchExtensionSetting`, { data })

// 批量延期设置-下载失败记录
export const downloadFailRecordForBatchExtensionSetting = (params: object) => get(`${FINANCE_API_FIN}/import/downloadFailRecordForBatchExtensionSetting`, { params, responseType: 'blob' })

// 批量延期设置-执行导入
export const executeImportForBatchExtensionSetting = (params: batchOperationType) => put(`${FINANCE_API_FIN}/import/executeImportForBatchExtensionSetting?successDataKey=${params.successDataKey}`)

// 合同生成价-批量延期设置-下载模板
export const getImportTemplateForBatchExtensionSettingContract = () => get(`${FINANCE_API_CON}/import/getImportTemplateForBatchExtensionSetting`)

// 合同生成价-批量延期设置-导入文件
export const importFileForBatchExtensionSettingContract = (data: object) => post(`${FINANCE_API_CON}/import/importFileForBatchExtensionSetting`, { data })

// 合同生成价-批量延期设置-下载失败记录
export const downloadFailRecordForBatchExtensionSettingContract = (params: object) => get(`${FINANCE_API_CON}/import/downloadFailRecordForBatchExtensionSetting`, { params, responseType: 'blob' })

// 合同生成价-批量延期设置-执行导入
export const executeImportForBatchExtensionSettingContract = (params: batchOperationType) => put(`${FINANCE_API_CON}/import/executeImportForBatchExtensionSetting?successDataKey=${params.successDataKey}`)


// 价格申请-批量启用商品适用
export const priceListForEnable = (data: object) => post(`${FINANCE_API}/financePriceApplicationPriceList/priceListForEnable`, { data })

// 合同-批量启用商品适用
export const priceListForEnableContract = (data: object) => post(`${FINANCE_API}/financePriceApplicationContractPriceListManager/priceListForEnable`, { data })

// 价格申请-批量启用商品
export const batchEnable = (data: object) => put(`${FINANCE_API}/financePriceApplicationPriceList/batchEnable`, { data })

// 合同-批量启用商品
export const batchEnableContract = (data: object) => put(`${FINANCE_API}/financePriceApplicationContractPriceListManager/batchEnable`, { data })

// 价格申请-导入-批量启用/禁用操作-下载模板
export const getImportTemplateForBatchOperation = () => get(`${FINANCE_API}/financePriceApplicationPriceListManager/import/getImportTemplateForBatchOperation`, { params: { operateType: 1 } })

// 合同-导入-批量启用/禁用操作-下载模板
export const getImportTemplateForBatchOperationContract = () => get(`${FINANCE_API}/financePriceApplicationContractPriceListManager/import/getImportTemplateForBatchOperation`, { params: { operateType: 2 } })

// 价格申请-导入-批量启用操作-导入文件
export const importFileForBatchOperation = (data: object) => post(`${FINANCE_API}/financePriceApplicationPriceListManager/import/importFileForBatchOperation`, { data })

// 合同-导入-批量启用操作-导入文件
export const importFileForBatchOperationContract = (data: object) => post(`${FINANCE_API}/financePriceApplicationContractPriceListManager/import/importFileForBatchOperation`, { data })

// 价格申请-批量延期设置-下载失败记录
export const downloadFailRecordForBatchOperation = (params: object) => get(`${FINANCE_API}/financePriceApplicationPriceListManager/import/downloadFailRecordForBatchOperation`, { params, responseType: 'blob' })

// 合同-批量延期设置-下载失败记录
export const downloadFailRecordForBatchOperationContract = (params: object) => get(`${FINANCE_API}/financePriceApplicationContractPriceListManager/import/downloadFailRecordForBatchOperation`, { params, responseType: 'blob' })

// 价格申请-导入-批量操作-执行导入
export const executeImportForBatchOperation = (params: batchOperationType) => put(`${FINANCE_API}/financePriceApplicationPriceListManager/import/executeImportForBatchOperation?successDataKey=${params.successDataKey}&operateType=${params.operateType}`)

// 合同-导入-批量操作-执行导入
export const executeImportForBatchOperationContract = (params: batchOperationType) => put(`${FINANCE_API}/financePriceApplicationContractPriceListManager/import/executeImportForBatchOperation?successDataKey=${params.successDataKey}&operateType=${params.operateType}`)

// 查看-变更记录
export const getChangeApplyRecord = (id: number) => get(`${FINANCE_API}/financePriceApplicationContractManager/getChangeApplyRecord/${id}`)

// 查看-变更记录-变更明细
export const getChangeApplyItemsById = (id: number) => get(`${FINANCE_API}/financePriceApplicationContractManager/getChangeApplyItemsById/${id}`)

// 审批中心-价格申请-去审批/查看表单-简要信息（合同生成价）
export const getApprovalCenterSummaryContract = (id: number) => get(`${FINANCE_API}/financePriceApplicationContractManager/approvalCenter/summary/${id}`)

// 审批中心-价格申请-去审批/查看表单-价格清单（合同生成价）
export const getApprovalCenterPriceListContract = (id: number) => get(`${FINANCE_API}/financePriceApplicationContractManager/approvalCenter/price-list/${id}`)

// 审批中心-价格申请-去审批/查看表单-详细信息（合同生成价）
export const getApprovalCenterDetailContract = (id: number) => get(`${FINANCE_API}/financePriceApplicationContractManager/approvalCenter/detail/${id}`)

// 审批中心-价格申请-去审批/查看表单-合同信息记录（合同生成价）
export const getApprovalCenterContractRecordsContract = (id: number) => get(`${FINANCE_API}/financePriceApplicationContractManager/approvalCenter/contract-records/${id}`)

// 审批中心-价格申请-去审批/查看表单（延期申请）
export const getViewForApprovalCenterExtension = (id: number) => get(`${FINANCE_API}/financePriceApplicationExtensionApplicationManager/viewForApprovalCenter/${id}`)

// 财务中心-价格申请管理-价格申请-授予预估价-简要信息
export const getCreateEstimateSummary = (id: number) => get(`${FINANCE_API_FIN}/createEstimate/summary/${id}`)

// 财务中心-价格申请管理-提前发货申请-审批单-简要信息
export const getAdvanceApprovalSummary = (id: number) => get(`${FINANCE_API_FIN}/advanceApproval/summary/${id}`)

// 审批中心-价格申请管理-提前发货申请-去审批/查看表单-简要信息
export const getAdvanceApprovalCenterSummary = (id: number) => get(`${FINANCE_API_FIN}/advanceApprovalCenter/summary/${id}`)

// 财务中心-价格申请管理-价格申请-审批单-修改记录
export const getApprovalModificationHistory = (id: number) => get(`${FINANCE_API_FIN}/approval/modification-history/${id}`)

// 审批中心-价格申请-去审批/查看表单-修改记录
export const getApprovalCenterModificationHistory = (id: number) => get(`${FINANCE_API_FIN}/approvalCenter/modification-history/${id}`)

// 财务中心-价格申请管理-价格申请-授予预估价-详细信息
export const getCreateEstimateDetail = (id: number) => get(`${FINANCE_API_FIN}/createEstimate/detail/${id}`)

// 财务中心-价格申请管理-提前发货申请-审批单-详细信息
export const getAdvanceApprovalDetail = (id: number) => get(`${FINANCE_API_FIN}/advanceApproval/detail/${id}`)

// 审批中心-价格申请管理-提前发货申请-去审批/查看表单-详细信息
export const getAdvanceApprovalCenterDetail = (id: number) => get(`${FINANCE_API_FIN}/advanceApprovalCenter/detail/${id}`)

// 财务中心-价格申请管理-价格申请-审批单-关联项目信息
export const getApprovalProjectsAssociations = (id: number) => get(`${FINANCE_API_FIN}/approval/projects/${id}/associations`)

// 财务中心-价格申请管理-价格申请-授予预估价-关联项目信息
export const getCreateEstimateProjectsAssociations = (id: number) => get(`${FINANCE_API_FIN}/createEstimate/projects/${id}/associations`)

// 财务中心-价格申请管理-提前发货申请-审批单-关联项目信息
export const getAdvanceApprovalProjectsAssociations = (id: number) => get(`${FINANCE_API_FIN}/advanceApproval/projects/${id}/associations`)

// 审批中心-价格申请-去审批/查看表单-关联项目信息
export const getApprovalCenterProjectsAssociations = (id: number) => get(`${FINANCE_API_FIN}/approvalCenter/projects/${id}/associations`)

// 审批中心-价格申请-去审批/查看表单-简要信息
export const getApprovalCenterSummary = (id: number) => get(`${FINANCE_API_FIN}/approvalCenter/summary/${id}`)

// 审批中心-价格申请-去审批/查看表单-价格清单
export const getApprovalCenterPriceList = (id: number) => get(`${FINANCE_API_FIN}/approvalCenter/price-list/${id}`)

// 审批中心-价格申请-去审批/查看表单-详细信息
export const getApprovalCenterDetail = (id: number) => get(`${FINANCE_API_FIN}/approvalCenter/detail/${id}`)

// 审批中心-价格申请-提前发货申请审批-去审批/查看表单
export const getViewApprovalCenterAdvanceDelivery = (id: number) => get(`${FINANCE_API}/financePriceApplicationAdvanceDeliveryApplicationManager/viewApprovalCenter/${id}`)

// 审批中心-价格申请-提前发货申请审批-去审批/查看表单-价格清单
export const getViewApprovalCenterAdvanceDeliveryPriceList = (id: number) => get(`${FINANCE_API}/financePriceApplicationAdvanceDeliveryApplicationManager/viewApprovalCenter/priceList/${id}`)

// 合同生成价-预估价-价格申请-查看-简要信息
export const getSummaryContractEstimate = (id: number) => get(`${FINANCE_API_CON}/summary/estimate/${id}`)

// 合同生成价-预估价-价格申请-查看-价格清单
export const getPriceListContractEstimate = (id: number) => get(`${FINANCE_API_CON}/price-list/estimate/${id}`)

// 合同生成价-预估价-价格申请-查看-修改记录
export const getModificationHistoryContractEstimate = (id: number) => get(`${FINANCE_API_CON}/modification-history/estimate/${id}`)

// 合同生成价-预估价-价格申请-查看-详细信息
export const getDetailContractEstimate = (id: number) => get(`${FINANCE_API_CON}/detail/estimate/${id}`)

// 合同生成价-预估价-价格申请-查看-关联项目信息
export const associationsContractEstimate = (id: number) => get(`${FINANCE_API_CON}/projects/${id}/associations/estimate`)

// 合同生成价-预估价-价格申请-查看-合同信息记录
export const getContractRecordsContractEstimate = (id: number) => get(`${FINANCE_API_CON}/contract-records/estimate/${id}`)

// 合同生成价-预估价-价格申请单-使用情况
export const getPriceApplicationUsageContractEstimate = (applicationId: number) => get(`${FINANCE_API_CON}/getPriceApplicationUsage/estimate/${applicationId}`)

// 合同生成价-预估价-价格申请-调价记录列表
export const listAdjustPriceInfosContractEstimate = (params: object) => get(`${FINANCE_API}/financePriceApplicationContractAdjustPriceManager/listAdjustPriceInfos/estimate`, { params })

// 合同生成价-价格申请-调价记录列表
export const listAdjustPriceContractInfos = (params: object) => get(`${FINANCE_API}/financePriceApplicationContractAdjustPriceManager/listAdjustPriceInfos`, { params })

// 价格申请-预估价-查看-简要信息
export const getSummaryEstimate = (id: number) => get(`${FINANCE_API_FIN}/summary/estimate/${id}`)

// 价格申请-预估价-查看-价格清单
export const getPriceListEstimate = (id: number) => get(`${FINANCE_API_FIN}/price-list/estimate/${id}`)

// 价格申请-预估价-查看-修改记录
export const getModificationHistoryEstimate = (id: number) => get(`${FINANCE_API_FIN}/modification-history/estimate/${id}`)

// 价格申请-预估价-查看-详细信息
export const getDetailEstimate = (id: number) => get(`${FINANCE_API_FIN}/detail/estimate/${id}`)

// 价格申请-预估价-查看-关联项目信息
export const associationsEstimate = (id: number) => get(`${FINANCE_API_FIN}/projects/${id}/associations/estimate`)

// 价格申请-预估价-查看-合同信息记录
export const getContractRecordsEstimate = (id: number) => get(`${FINANCE_API_FIN}/contract-records/estimate/${id}`)

// 价格申请-预估价-使用情况
export const getPriceApplicationUsageEstimate = (applicationId: number) => get(`${FINANCE_API_FIN}/getPriceApplicationUsage/estimate/${applicationId}`)

// 价格申请-预估价-调价记录列表
export const listAdjustPriceInfosEstimate = (params: object) => get(`${FINANCE_API}/financePriceApplicationAdjustPriceManager/listAdjustPriceInfos/estimate`, { params })

// 价格申请-审批-调价记录列表
export const listAdjustPriceInfosApproval = (params: object) => get(`${FINANCE_API}/financePriceApplicationAdjustPriceManager/approval/listAdjustPriceInfos`, { params })

// 价格申请-审批中心-调价记录列表
export const listAdjustPriceInfosApprovalCenter = (params: object) => get(`${FINANCE_API}/financePriceApplicationAdjustPriceManager/approvalCenter/listAdjustPriceInfos`, { params })
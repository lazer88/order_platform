import { get, post, put, CONSULT_API, ORDER_API } from '@/api/request'

// 销售审核-标准订单-分页列表
export const salesStandardOrder = (data: object) =>
    post(`${ORDER_API}/orderProductionTask/page-standard`, { data })

// 销售审核-非标订单-分页列表
export const salesNoStandardOrder = (data: object) =>
    post(`${ORDER_API}/orderProductionTask/page-non-standard`, { data })

// 销售审核-详情页面简要信息
export const getDetailMainInfo = (id: number) => get(`${ORDER_API}/orderProductionTask/brief/${id}`)

// 销售审核-详细信息
export const getTabDetailInfo = (id: number) => get(`${ORDER_API}/orderProductionTask/detail/${id}`)

// 销售审核-库存信息-查看生产任务单的库存情况
export const getSummaryInfo = (params: object) => get(`${ORDER_API}/orderProductionTask/stockSummaryForDetailPage`, { params })
// 销售审核-库存信息-查看生产任务单的配套关系以及单机库存
export const getMatchingAndSingleStockInfo = (params: object) => get(`${ORDER_API}/orderProductionTask/matchingAndSingleStockForDetailPage`, { params })

// 销售审核-技术信息
export const getTabTechnicalInfo = (id: number) => get(`${ORDER_API}/orderProductionTask/technical-requirement/${id}`)

// 销售审核-提交
export const produceSubmit = (data: object) => put(`${ORDER_API}/orderProductionTask/submit`, { data })

// 销售审核-库存充足
export const stockFull = (data: object) => put(`${ORDER_API}/orderProductionTask/stockFull`, { data })

// 销售审核-文件下载
export const orderProductionTaskDownFile = (fileId: number) => get(`${ORDER_API}/orderProductionTask/downloadFile/${fileId}`, { timeout: 1000 * 60 * 30, responseType: 'blob' })

// 销售审核-单机提交回显数据
export const getDetailForSingleSubmit = (id: number) => get(`${ORDER_API}/orderProductionTask/getDetailForSingleSubmit/${id}`)

// 销售审核-单机提交
export const produceSingleSubmit = (data: object) => put(`${ORDER_API}/orderProductionTask/singleSubmit`, { data })

// 销售审核-批量提交
export const produceBatchSubmit = (data: object) => put(`${ORDER_API}/orderProductionTask/batchSubmit`, { data })

// 查看生产任务单的库存情况
export const getStockSummaryById = (params: object) => get(`${ORDER_API}/orderProductionTask/stockSummary`, { params })

// 查看生产任务单的配套关系以及单机库存
export const getMatchingAndSingleStockById = (params: object) => get(`${ORDER_API}/orderProductionTask/matchingAndSingleStock`, { params })

// 查看生产任务单的库存情况中的基地库存明细 /orderProductionTask/warehouseStockDetail
export const getWarehouseStockDetail = (params: any) => get(`${ORDER_API}/orderProductionTask/warehouseStockDetail?productionTaskId=${params.productionTaskId}&warehouseCode=${params.warehouseCode}&singleCode=${params.singleCode}`)

// 销售审核-详细数据（修订回显使用）
export const getDetailForUpdate = (id: number) => get(`${ORDER_API}/orderProductionTask/detailForUpdate/${id}`)

// 销售审核-修订
export const updateOrderProductionTask = (data: object) => put(`${ORDER_API}/orderProductionTask/update`, { data })
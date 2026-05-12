import { get, post, put, del, COMMODITY_API, FINANCE_API, CHANNEL_API, ADMIN_API, COMMODITY_API_V2 } from '@/api/request'

// 价格表列表
export const getPriceList = (data: object) => post(`${COMMODITY_API}/commodityPrice/page`, { data })

//  获取商品类目树（权限过滤）
export const getAuthorizationCategoryTree = () => get(`${COMMODITY_API}/commodityCategory/getAuthorizationCategoryTree`)

//  新增价格表分页查询商品
export const getCommodityList = (data: object) => post(`${COMMODITY_API_V2}/commodity/pageAuthorizationCommodity`, { data })

// 新建价格表
export const createPrice = (data: object) => post(`${COMMODITY_API}/commodityPrice/create`, { data })

//  价格表详情页
export const getPriceDetails = (params: object) => get(`${COMMODITY_API}/commodityPrice/detail`, { params })

// 价格表提交
export const submitPrice = (data: object) => post(`${COMMODITY_API}/commodityPrice/commit`, { data })

// 价格表删除
export const deletePrice = (data: object) => del(`${COMMODITY_API}/commodityPrice/deleted`, { data })

// 价格表作废
export const voidPrice = (data: object) => put(`${COMMODITY_API}/commodityPrice/cancellation`, { data })

// 价格表启用/禁用
export const updatePrice = (data: object) => put(`${COMMODITY_API}/commodityPrice/updateStatus`, { data })

// 调整和查看价格单商品关系分页列表
export const getRelationList = (data: object) => post(`${COMMODITY_API}/commodityPriceRelation/pageList`, { data })

// 调整价格单
export const adjustPrice = (data: object) => post(`${COMMODITY_API}/commodityPriceAdjust/addAdjustPrice`, { data })

// 调整-价格单简要信息
export const adjustBasic = (params: object) => get(`${COMMODITY_API}/commodityPrice/briefInfo`, { params })

// 编辑价格单
export const editPrice = (data: object) => put(`${COMMODITY_API}/commodityPrice/update`, { data })

// 获取商品类目树-权限过滤（产品线过滤）
export const getProductLineAuthorizationCategoryTree = (productLineValue: number) => get(`${COMMODITY_API}/commodityCategory/getProductLineAuthorizationCategoryTree/${productLineValue}`)

// 政策价
// 分页列表-数据范围网点id下一级公司数据/ 选择客户
export const directSubordinatePageList = (params: object) => get(`${CHANNEL_API}/channelOutletsQuery/directSubordinatePageList`, { params })

// 查询产品线
export const getLineValue = (id: number) => get(`${ADMIN_API}/sysOrgProduct/getOrgProductLineList/${id}`)

// 价格表调整记录
export const getAdjustDetail = (params: object) => get(`${COMMODITY_API}/commodityPriceAdjustDetail/list`, { params })

// 政策价-调整记录
export const getAdjustDetailForPolicyPrice = (params: object) => get(`${COMMODITY_API}/commodityPriceAdjustDetail/listForPolicyPrice`, { params })

// 指定价-调整记录
export const getAdjustDetailForSpecifiedPrice = (params: object) => get(`${COMMODITY_API}/commodityPriceAdjustDetail/listForSpecifiedPrice`, { params })

// 获取价格单应用范围
export const getPriceScope = (id: number) => get(`${COMMODITY_API}/commodityPriceApplicationScope/listApplicationScopes/${id}`)

// 价格表-政策价-使用情况
export const getPolicyUsage = (id: number) => get(`${FINANCE_API}/financePriceApplication/policy/usage/${id}`)

// 可删除客户范围
export const getDelCustomer = (data: object) => post(`${COMMODITY_API}/commodityPriceApplicationScope/pageList`, { data })

// 可新增客户范围
export const getAddCustomer = (params: object) => get(`${CHANNEL_API}/channelOutletsQuery/directSubordinatePageList`, { params })

// 获取调整单审批页详情
export const getPriceAdjustApprovalDetail = (id: number) => get(`${COMMODITY_API}/commodityPriceAdjustDetail/getPriceAdjustApprovalDetail/${id}`)

// 价格单调整单详情
export const getPriceAdjustDetail = (id: number) => get(`${COMMODITY_API}/commodityPriceAdjustDetail/getPriceAdjustDetail/${id}`)

// 调整价格单-编辑
export const editAdjustPrice = (data: object) => put(`${COMMODITY_API}/commodityPriceAdjust/editAdjustPrice`, { data })

// 价格表-导入-下载模板
export const getPriceTemplate = (importType: number) => get(`${COMMODITY_API}/commodityPrice/import/template/${importType}`)

// 价格表-导入
export const priceImport = (data: object) => post(`${COMMODITY_API}/commodityPrice/import`, { data })

// 价格表-导入-下载失败记录
export const downloadFailRecord = (params: object) => get(`${COMMODITY_API}/commodityPrice/import/downloadFailRecord`, { params, responseType: 'blob' })

// 价格表-导入-获取导入成功数据
export const getSuccessData = (params: object) => get(`${COMMODITY_API}/commodityPrice/import/getSuccessData`, { params })

// 根据价格ID集合查询对应的价格类型
export const listPriceTypeByIdList = (data: object) => post(`${COMMODITY_API}/commodityPrice/listPriceTypeByIdList`, { data })

// 价格表-导出
export const exportPrice = (data: object) => post(`${COMMODITY_API}/commodityPrice/price/export`, { data, timeout: 1000 * 60 * 30, responseType: 'arraybuffer' })

// 查看-收获地址价格系数详情
export const getCommodityPriceRegionPriceCoeff = (params: object) => get(`${COMMODITY_API}/commodityPriceRegionPriceCoeff/detail`, { params })

// 分页查看价格
export const pageViewPrice = (data: object) => post(`${COMMODITY_API}/commodityPriceRegionPriceCoeff/pageViewPrice`, { data })

// 获取价格表商品Key集合
export const getListCommodityKey = (id: number) => get(`${COMMODITY_API}/commodityPriceRelation/listCommodityKey?priceId=${id}`)

// 获取包含价格配置信息的价格单应用范围集合
export const getListApplicationScopeWithPriceConfigs = (priceId: number) => get(`${COMMODITY_API}/commodityPriceApplicationScope/listApplicationScopeWithPriceConfigs/${priceId}`)

// 获取指定价格单所以商品价格版本号
export const getListCommodityPriceRelationVersions = (params: object) => get(`${COMMODITY_API}/commodityPriceRelation/listCommodityPriceRelationVersions`, { params })

// 获取指定价格单，指定客户下价格配置的所有版本号
export const getListCommodityPriceConfigVersions = (params: object) => get(`${COMMODITY_API}/commodityPriceConfig/listCommodityPriceConfigVersions`, { params })

// 获取指定价格单下的，包含统计信息的应用范围信息集合
export const getListApplicationScopeWithStaticInfos = (params: object) => get(`${COMMODITY_API}/commodityPriceApplicationScope/listApplicationScopeWithStaticInfos`, { params })

// 根据价格表ID，获取价格单下的所有商品
export const getPriceListCommodity = (params: object) => get(`${COMMODITY_API}/commodityPriceRelation/list`, { params })

// 价格表调整记录-适用于基准价
export const getListForStandardPrice = (params: object) => get(`${COMMODITY_API}/commodityPriceAdjustDetail/listForStandardPrice`, { params })

// 分页获取包含价格配置信息的价格单应用范围集合
export const pageApplicationScopeWithStaticInfos = (data: object) => post(`${COMMODITY_API}/commodityPriceApplicationScope/pageApplicationScopeWithStaticInfos`, { data })

// 获取调整单审批页详情-适用于基准价
export const getApprovalAdjust = (adjustId: number) => get(`${COMMODITY_API}/commodityPriceAdjustDetail/getPriceAdjustApprovalDetailForStandardPrice/${adjustId}`)

// 价格单调整单详情-适用于基准价
export const getBasicAdjustDetail = (adjustId: number) => get(`${COMMODITY_API}/commodityPriceAdjustDetail/getPriceAdjustDetailForStandardPrice/${adjustId}`)

// 根据调整单ID获取对应价格表的类型, 数据字典dict_code为commodity_price_type的枚举值
export const getPriceTypeByAdjustId = (adjustId: number) => get(`${COMMODITY_API}/commodityPriceAdjust/getPriceTypeByAdjustId/${adjustId}`)

// 分页获取指定价格单，指定客户下的价格配置集合
export const pageCommodityPriceConfigs = (data: object) => post(`${COMMODITY_API}/commodityPriceConfig/pageCommodityPriceConfigs`, { data })

// 分页获取指定价格单，指定客户下的价格配置集合（调整单）
export const pagePriceAdjustCommodityPriceConfigs = (data: object) => post(`${COMMODITY_API}/commodityPriceAdjustDetail/pagePriceAdjustCommodityPriceConfigs`, { data })

// 调整单导出（审批单）
export const exportPriceAdjust = (params: object) => get(`${COMMODITY_API}/commodityPriceAdjust/exportForApproval`, { params, responseType: 'arraybuffer' })

// 基准价前置校验
export const checkStandardPriceReady = (data: object) => post(`${COMMODITY_API}/commodityPrice/checkStandardPriceReady`, { data })

// 上下架前置校验
export const checkShelfReady = (data: object) => post(`${COMMODITY_API}/commodityPrice/checkShelfReady`, { data })


// 价格表调整记录-适用于返利价
export const listForRebatePrice = (params: object) => get(`${COMMODITY_API}/commodityPriceAdjustDetail/listForRebatePrice`, { params })

// 价格单调整单详情-适用于返利价
export const getPriceAdjustDetailForRebatePrice = (adjustId: number) => get(`${COMMODITY_API}/commodityPriceAdjustDetail/getPriceAdjustDetailForRebatePrice/${adjustId}`)

//  返利价  获取指定价格单所以商品价格版本号
export const listCommodityPriceRelationVersions = (params: object) => get(`${COMMODITY_API}/commodityPriceRelation/listCommodityPriceRelationVersions`, { params })

//  返利价  订单价格表使用情况
export const getOrderPriceUsage = (data: object) => post(`/gree-business-order-order/order-api/v1/client/orderInfo/getOrderPriceUsage`, { data })

// 获取调整单审批页详情-适用于返利价
export const getPriceAdjustApprovalDetailForRebatePrice = (adjustId: number) => get(`${COMMODITY_API}/commodityPriceAdjustDetail/getPriceAdjustApprovalDetailForRebatePrice/${adjustId}`)

// 定价编码校验-不指定生产用编码情况
export const checkPricingCodeReady = (params: object) => get(`${COMMODITY_API}/commodityPrice/checkPricingCodeReady`, { params })
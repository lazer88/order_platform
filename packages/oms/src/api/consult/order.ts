import { get, post, put, CONSULT_API, OPPTY_API, COMMODITY_API, FINANCE_API2, ACTIVITI_API } from '@/api/request'
import { AxiosRequestConfig, ResponseType } from 'axios'
import { ICategoryListItem } from '@/views/consult/consult-order/futures/interface'
import { IResponseData } from '@shared/src/views/login/interface'

// 货期咨询分页
export const getConsultOrderDeliveryPage = (data: object) =>
	post(`${CONSULT_API}/manager/consult-order-delivery/getPageList`, { data })

// 期货咨询接单
export const receiveConsultOrder = (data: object) =>
	post(`${CONSULT_API}/manager/consult-order-delivery/receiveOrder`, { data })

// 查看货期咨询详情
export const getConsultDetailById = (data: object) =>
	post(`${CONSULT_API}/manager/consult-order-delivery/viewDeliveryConsult`, { data })

//咨询单审批，通过时完成本次审批节点
export const consultApprove = (data: object) =>
	put(`${CONSULT_API}/manager/consult-order-delivery/deliveryConsultInfoCompleteTask`, { data })

// 查询项目详情信息
export const getProjectDetailById = (data: object) =>
	post(`${OPPTY_API}/pc/opptyProjectInfo/getProjectInfoByParam`, { data })

// 获取商品分页（适用于咨询单）V3，产品机型交互
export const commodityPageForConsultOrderV3 = (params: object) =>
	get(`${COMMODITY_API}/commodity/commodityPageForConsultOrderV3`, { params })

// 获取商品分页（适用于咨询单）V2，产品机型交互
export const commodityPageForConsultOrderV2 = (params: object) =>
	get(`${COMMODITY_API}/commodity/commodityPageForConsultOrderV2`, { params })

// 商品手工录入-新增(适用于贷期咨询)
export const createForConsultOrder = (data: object) =>
	post(`${COMMODITY_API}/commodityManualEntry/createForConsultOrder`, { data })
//下载设备清单模版
export const secondOrderConsultImportTemplateDownload = () =>
	get(`${CONSULT_API}/manager/consultOrderDeliveryReplyDeviceDetails/secondOrderConsultImportTemplateDownload`)

// 导入设备清单获取数据
export const secondOrderConsultImportDeviceList = (data: object) =>
	post(`${CONSULT_API}/manager/consultOrderDeliveryReplyDeviceDetails/secondOrderConsultImportDeviceList`, {
		data
	})

// 货期咨询-二类订单-审批-确定导入
export const secondOrderConsultImportSure = (params: object) =>
	get(`${CONSULT_API}/manager/consultOrderDeliveryReplyDeviceDetails/secondOrderConsultImportSure`, { params })

// 货期咨询-二类订单-审批-导入失败数据下载
export const secondOrderConsultImportFailList = (params: object) =>
	get(`${CONSULT_API}/manager/consultOrderDeliveryReplyDeviceDetails/secondOrderConsultImportFailList`, {
		params,
		responseType: 'blob'
	})
// 管理端-二类订单咨询-调整价格（完结状态）-详情
export const getAdjustDetailById = (consultId: number) =>
	get(
		`${CONSULT_API}/manager/consultOrderDeliveryReplyDeviceDetails/secondOrderConsultAdjustPriceDetail/${consultId}`
	)

// 二类订单咨询-调整价格-导入
export const secondOrderConsultAdjustPriceImport = (data: object) =>
	post(`${CONSULT_API}/manager/consultOrderDeliveryReplyDeviceDetails/secondOrderConsultAdjustPriceImport`, { data })

// 货期咨询-二类订单-调整价格-确定导入
export const secondOrderConsultAdjustPriceImportSure = (params: object) =>
	get(`${CONSULT_API}/manager/consultOrderDeliveryReplyDeviceDetails/secondOrderConsultAdjustPriceImportSure`, {
		params
	})
// 二类订单咨询-调整价格-提交
export const secondOrderConsultAdjustPriceSubmit = (data: object) =>
	post(`${CONSULT_API}/manager/consultOrderDeliveryReplyDeviceDetails/secondOrderConsultAdjustPriceSubmit`, { data })

// 订单咨询(货期咨询和二类订单咨询)-手工录入商品数据列表 /manager/consult-order-delivery/secondOrderConsultManualEntryCommodityList
export const secondOrderConsultManualEntryCommodityList = (data: object) =>
	post(`${CONSULT_API}/manager/consult-order-delivery/secondOrderConsultManualEntryCommodityList`, { data })

// 根据生产用编码查询中台baan商品
export const getBaanCommodity = (data: object) => post(`${CONSULT_API}/external/bi/getBaanCommodity`, { data })

// 指派他人接单
export const assignReceiveOrder = (data: object) =>
	post(`${CONSULT_API}/manager/consult-order-delivery/assign`, { data })

// 二类订单列表分页
export const secondOrderPageList = (data: object) =>
	post(`${CONSULT_API}/manager/second-order-consult/getPageList`, { data })

// 查看货期咨询详情
export const viewConsultDetail = (data: object) =>
	post(`${CONSULT_API}/manager/consult-order-delivery/detail`, { data })

// 咨询单驳回
export const rejectConsult = (data: object) => post(`${CONSULT_API}/manager/consult-order-delivery/reject`, { data })

// 货期信息-核价物料信息导入,下载模板
export const consultOrderTemplateUrl = () => get(`${CONSULT_API}/manager/consult-order-price-item-material-details/import/templateUrl`)

// 货期信息-上传文件
export const uploadConsultOrderTemplateUrl = (data: object) => post(`${CONSULT_API}/manager/consult-order-price-item-material-details/import/executeImport`, { data })

// 货期信息-核价物料导入成功数据
export const getConsultOrderImportSuccessData = (params: object) => get(`${CONSULT_API}/manager/consult-order-price-item-material-details/import/getSuccessData`, { params })

// 核价物料导入失败数据
export const getMaterialFailData = (params: object) => get(`${CONSULT_API}/manager/consult-order-price-item-material-details/import/downloadFailRecord`, { params, responseType: 'blob' })

// 货期咨询导出
export const exportConsultFile = (data: object) => post(`${CONSULT_API}/manager/consult-order-delivery/export`, { data, responseType: 'blob' })

// 二类订单咨询导出
export const exportSecondConsultFile = (data: object) => post(`${CONSULT_API}/manager/second-order-consult/export`, { data, responseType: 'blob' })

// 价格咨询查看引用技术咨询单
export const getReferDetailTech = (id: string | number) => get(`${CONSULT_API}/manager/consultTechnology/detailForPriceConsult/${id}`)

// 价格咨询查看引用技术咨询单
export const getReferDetailFuture = (data: object) => post(`${CONSULT_API}/manager/consult-order-delivery/detailForPriceConsult`, { data })

// 获取所有类目树
export const getCommodityCategoryTreeV3 = () =>
	get<ICategoryListItem[]>(`${COMMODITY_API}/commodityCategory/getCategoryTreeWithinUserProductLinePermissionsV2`)

// 咨询单批量审批办结 
export const batchCompleteTaskForDelivery = (data: object) => put(`${CONSULT_API}/manager/consult-order-delivery/batchCompleteTaskForDelivery`, { data })

// 二类咨询单导出报价清单
export const exportQuoteDetailApi: (params: object) => Promise<IResponseData<any>> = (params: object) => get(`${CONSULT_API}/manager/consult-order-delivery-reply/exportSecondDeviceDetailList`, { params, responseType: 'blob' })
// 获取备品备件报价清单-咨询单适用
export const listSpareMaterialForConsult = (params: object) => get(`${FINANCE_API2}/financeQuotationPriceList/listSpareMaterialForConsult`, { params })
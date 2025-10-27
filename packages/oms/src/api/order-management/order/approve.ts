import { get, post, put, ACTIVITI_API, ORDER_API, CONSULT_API } from '@/api/request'
import { getTaskListPage } from '@/api/approval'

// 查看订单审批相关 表单数据
export const orderApproveDetail = (id: number) => get(`${ORDER_API}/approval/orderApproval/${id}`)

//  查询订单审批库存数据 
export const orderApproveNumber = (id: number) => get(`${ORDER_API}/approval/orderApprovalStockDetail/${id}`)

// 查看订单审批相关 商用空调
export const pageList = (data: any) => post(`${ORDER_API}/orderInfoLine/pageList`, { data })

// 查看 审批记录
export const getApproveList = getTaskListPage

// 查看收货地址的脱敏信息
export const getOrderInfoConsigneeDesensitizationInfo = (data: any) =>
	post(`${ORDER_API}/consigneeInfo/getOrderInfoConsigneeDesensitizationInfo`, { data })

// 获取账仓下的待处理库存数据
export const listWarehouseWaitProcessQuantity = (data: any) =>
	post(`/gree-cos-stock/admin-api/v1/stock/listWarehouseWaitProcessQuantity`, { data })

// 查表单字段权限
export const queryTaskFormFieldPermission = (data: any) =>
	post(`/gree-crm-activiti/activiti-api/v1/actFormFieldPermission/queryTaskFormFieldPermission`, { data })

// 查询ERP单机库存指标
export const erpSingleStock = (data: any) =>
	post(`/gree-cos-stock/admin-api/v1/stock/erp/singleStock`, { data })

// 查询OMS单机库存指标
export const omsSingleStock = (data: any) =>
	post(`/gree-cos-stock/admin-api/v1/stock/oms/singleStock`, { data })

// 导出二类订单明细
export const orderInfoLineExport = (data: object) =>
	post(`${ORDER_API}/approval/orderInfoLineExport`, { data, timeout: 1000 * 60 * 30, responseType: 'arraybuffer' })

// 订单代合同文件信息
export const getOrderProxyContractFileInfo = (id: number) => put(`${ORDER_API}/orderProxyContractFileInfo/getOrderProxyContractFileInfo/${id}`)


// 咨询单审批详情查询 订单展示咨询单弹窗 管理和客户通用
export const listConsultApproval = (data: any) =>
	post(`${CONSULT_API}/external/consultForOrder/listConsultApproval`, { data })

// 订单审批页面上传上传非标解读函
export const uploadNonStandardUnscrambleFile = (data: object) => post(`${ORDER_API}/orderLinkOppty/uploadNonStandardUnscrambleFile`, { data })
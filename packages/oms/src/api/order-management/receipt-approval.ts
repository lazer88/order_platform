import { ORDER_API, post, get, ORDER_REPORT_API } from '../request'

// 收货函审批列表
export const receiptApprovalPage = (data: object) => post(`${ORDER_API}/orderDeliveryReceiptFileApprovalInfo/page`, { data })

// 收货函审批详情
export const receiptApprovalDetail = (id: number) => get(`${ORDER_API}/orderDeliveryReceiptFileApprovalInfo/approvalDetail/${id}`)

// 收货函审批办结
export const receiptApprovalHandler = (data: object) => post(`${ORDER_API}/orderDeliveryReceiptFileApprovalInfo/orderDeliveryReceiptFileApprovalCompleteTask`, { data })
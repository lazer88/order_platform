import { ORDER_API, ORDER_CLIENT_API, get, post, put } from '../request'

// 收货函审批列表
export const getReceiptApprovalPage = (data: object) => post(`${ORDER_API}/client/orderDeliveryReceiptFileApprovalInfo/page`, { data })

// 收货函审批详情
export const getReceiptApprovalDetail = (id: number) => get(`${ORDER_API}/client/orderDeliveryReceiptFileApprovalInfo/approvalDetail/${id}`)

// 收货函审批提交
export const receiptApprovalCompleteTask = (data: object) => post(`${ORDER_API}/client/orderDeliveryReceiptFileApprovalInfo/orderDeliveryReceiptFileApprovalCompleteTask`, { data })
import { ORDER_API, post, get, ORDER_REPORT_API } from '../request'

// 二类收货函审批列表
export const receiptApprovalPage = (data: object) => post(`${ORDER_API}/orderDeliveryReceiptFileApprovalInfo/page`, { data })

// 二类收货函审批详情
export const receiptApprovalDetail = (id: number) => get(`${ORDER_API}/orderDeliveryReceiptFileApprovalInfo/approvalDetail/${id}`)

// 二类收货函审批办结
export const receiptApprovalHandler = (data: object) => post(`${ORDER_API}/orderDeliveryReceiptFileApprovalInfo/orderDeliveryReceiptFileApprovalCompleteTask`, { data })

// 非二类收货函列表
export const notSecondCategoryOrderPage = (data: object) => post(`${ORDER_API}/orderDeliveryReceiptFileApprovalInfo/notSecondCategoryOrderPage`, { data })

// 非二类收货函审批详情
export const notSecondCategoryOrderApprovalDetail = (id: number) => post(`${ORDER_API}//orderDeliveryReceiptFileApprovalInfo/notSecondCategoryOrderApprovalDetail/${id}`)

// 非二类收货函审批办结
export const notSecondCategoryOrderDeliveryReceiptFileApprovalCompleteTask = (data: object) => post(`${ORDER_API}/orderDeliveryReceiptFileApprovalInfo/notSecondCategoryOrderDeliveryReceiptFileApprovalCompleteTask`, { data })
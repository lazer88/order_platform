import { IListResponseData } from '@/interface/api'
import { FINANCE_API, get, post, put } from '../request'
import { IConfirmPaymentDetail, IConfirmPaymentPageListItem, IConfirmStatementListItem } from '@/interface/confirm-payment'

// 收款流水-分页查询
export const getConfirmPaymentStatementPage = (data: object) =>
	post<IListResponseData<IConfirmStatementListItem[]>>(`${FINANCE_API}/financeReceiptTransactionFlow/page`, { data })

// 收款流水-同步(更新)
export const updateConfirmPaymentStatement = () => put(`${FINANCE_API}/financeReceiptTransactionFlow/sync`)

// 认款申请-分页查询
export const getConfirmPaymentPage = (data: object) =>
	post<IListResponseData<IConfirmPaymentPageListItem[]>>(`${FINANCE_API}/financePaymentRecognitionApplicationManager/page`, {
		data
	})

// 认款申请-查看详情
export const getConfirmPaymentDetail = (id: number) =>
	get<IConfirmPaymentDetail>(`${FINANCE_API}/financePaymentRecognitionApplicationManager/detail/${id}`)

// 认款申请-查看详情
export const getConfirmPaymentApprovalDetail = (id: number) =>
	get<IConfirmPaymentDetail>(`${FINANCE_API}/financePaymentRecognitionApplicationManager/approval/detail//${id}`)

// 认款申请-查看详情-中心
export const getConfirmPaymentApprovalCenterDetail = (id: number) =>
	get<IConfirmPaymentDetail>(`${FINANCE_API}/financePaymentRecognitionApplicationManager/approvalCenter/detail/${id}`)

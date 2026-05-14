import { get, post, del, ORDER_CLIENT_API, FINANCE_API, put, CONTRACT_API } from '@/api/request'
import { IListResponseData } from '@/interface/api'
import { IConfirmPaymentDetail, IConfirmPaymentPageListItem } from '@/interface/confirm-payment-apply'

// 认款申请-分页查询
export const getConfirmPaymentPage = (data: object) =>
	post<IListResponseData<IConfirmPaymentPageListItem[]>>(`${FINANCE_API}/financePaymentRecognitionApplication/page`, {
		data
	})

// 认款申请-查看详情
export const getConfirmPaymentDetail = (id: number) =>
	get<IConfirmPaymentDetail>(`${FINANCE_API}/financePaymentRecognitionApplication/detail/${id}`)

// 认款申请-查看审批详情
export const getConfirmPaymentApprovalDetail = (id: number) =>
	get<IConfirmPaymentDetail>(`${FINANCE_API}/financePaymentRecognitionApplication/approval/detail/${id}`)


// 认款申请-查看审批详情-中心
export const getConfirmPaymentApprovalCenterDetail = (id: number) =>
	get<IConfirmPaymentDetail>(`${FINANCE_API}/financePaymentRecognitionApplication/approvalCenter/detail/${id}`)

// 认款申请-创建
export const createConfirmPaymentApply = (data: any) =>
	post(`${FINANCE_API}/financePaymentRecognitionApplication/create`, {
		data
	})

// 认款申请-编辑
export const updateConfirmPaymentApply = (data: any) =>
	post(`${FINANCE_API}/financePaymentRecognitionApplication/update`, {
		data
	})

// 认款合同选择
export const getAuthContractInfoPage = (params: any) =>
	post(`${CONTRACT_API}/ContractInfo/getAuthContractInfoPage`, {
		data: params
	})

// 认款申请，选择客户
export const getContractSignCustomerTypeList = (contractId: number) =>
	get(`${CONTRACT_API}/ContractSignTypeController/getContractSignTypeCustomerInfoList/${contractId}`)

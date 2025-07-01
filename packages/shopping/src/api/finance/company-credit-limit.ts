import { get, post, del, ORDER_CLIENT_API, FINANCE_API, put } from '@/api/request'
import { IAccountItem, ICompanyCreditLimitDetail, ICreditLimitApplicationTypeRes } from '@/interface/credit-limit'

// 公司信用额度-客户端列表
export const getCompanyCreditLimitPage = (data: object) =>
	post(`${FINANCE_API}/financeCreditLimitCorporate/client/page`, { data })

// 公司信用额度申请-提交
export const addCompanyCreditLimit = (data: object) =>
	post(`${FINANCE_API}/financeCreditLimitCorporate/submit`, { data })

// 公司信用额度-查看
export const checkCompanyCreditLimit = (id: number) =>
	get<ICompanyCreditLimitDetail>(`${FINANCE_API}/financeCreditLimitCorporate/view/${id}`)

// 公司信用额度-编辑
export const editCompanyCreditLimit = (data: object) =>
	put(`${FINANCE_API}/financeCreditLimitCorporate/edit`, {
		data
	})

// 公司信用额度-审批单
export const checkCompanyCreditLimitApproval = (id: string) =>
	get(`${FINANCE_API}/financeCreditLimitCorporate/approval/view/${id}`)

// 公司信用额度-文件下载
export const downloadCompanyCreditLimitFile = (params: { fileId: string; id: number }) =>
	post(`${FINANCE_API}/financeCreditLimitCorporate/downloadFile`, {
		data: params,
		responseType: 'blob'
	})
// 客户【信用类】的已开账户列表
export const getListCreditAccountDetails = (params: { businessId?: number; businessType: number }) =>
	get(`${FINANCE_API}/financeWalletAccountDetail/listCreditAccountDetails`, {
		params
	})

// 申请类型判断
export const checkCompanyApplicationType = (data: { accountDetailId?: number; id?: number }) =>
	post<ICreditLimitApplicationTypeRes>(`${FINANCE_API}/financeCreditLimitCorporate/applicationTypeCheck`, {
		data
	})

// 接口补偿
export const creditLimitCompanyUpdate = (id: number) =>
	put(`${FINANCE_API}/financeCreditLimitCorporate/compensationHandle/${id}`)

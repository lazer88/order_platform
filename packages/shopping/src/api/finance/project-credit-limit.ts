import { get, post, del, ORDER_CLIENT_API, FINANCE_API, put, CONTRACT_API } from '@/api/request'
import { IListResponseData } from '@/interface/api'
import {
	IAuthContractOpptyInfoItem,
	IContractCustomerItem,
	ICreditLimitApplicationTypeRes,
	IProjectCreditLimitDetail
} from '@/interface/credit-limit'

// 项目信用额度-客户端列表
export const getProjectCreditLimitPage = (data: object) =>
	post(`${FINANCE_API}/financeCreditLimitProject/client/page`, { data })

// 项目信用额度申请-提交
export const addProjectCreditLimit = (data: object) => post(`${FINANCE_API}/financeCreditLimitProject/submit`, { data })

// 项目信用额度-查看
export const checkProjectCreditLimit = (id: number) =>
	get<IProjectCreditLimitDetail>(`${FINANCE_API}/financeCreditLimitProject/view/${id}`)

// 项目信用额度-编辑
export const editProjectCreditLimit = (data: object) =>
	put(`${FINANCE_API}/financeCreditLimitProject/edit`, {
		data
	})

// 项目信用额度-审批单
export const checkProjectCreditLimitApproval = (id: string) =>
	get(`${FINANCE_API}/financeCreditLimitProject/approval/view/${id}`)

// 项目信用额度-文件下载
export const downloadProjectCreditLimitFile = (params: { fileId: string; id: string }) =>
	post(`${FINANCE_API}/financeCreditLimitProject/downloadFile`, {
		data: params,
		responseType: 'blob'
	})

// 项目信用额度-文件下载
export const getAuthContractOpptyInfo = (params: { fileId: string; id: string }) =>
	post(`${CONTRACT_API}/ContractInfo/getAuthContractOpptyInfo`, {
		data: params
	})

// 根据合同id获取其中签约方中非格力的客户数据
export const getContractSignTypeList = (data: { contractInfoId: number }) =>
	post(`${CONTRACT_API}/ContractSignTypeController/getContractSignTypeList`, {
		data
	})

// 申请类型判断
export const checkProjectApplicationType = (data: { accountDetailId: number; id?: number; contractId: number }) =>
	post<ICreditLimitApplicationTypeRes>(`${FINANCE_API}/financeCreditLimitProject/applicationTypeCheck`, { data })

// 接口补偿
export const creditLimitProjectUpdate = (id: number) =>
	put(`${FINANCE_API}/financeCreditLimitProject/compensationHandle/${id}`)

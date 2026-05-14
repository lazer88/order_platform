import { FINANCE_API, get, post, put } from '../request'

// 项目信用额度-列表
const getProjectLimitPage = (data: object) => post(`${FINANCE_API}/financeCreditLimitProject/manager/page`, { data })

// 项目信用额度-查看
const getProjectLimitInfo = (id: number) => get(`${FINANCE_API}/financeCreditLimitProject/view/${id}`)

// 项目信用额度-查看
const getProjectLimitInfoV2 = (id: number) => get(`${FINANCE_API}/financeCreditLimitProjectManager/view/${id}`)

// 项目信用额度-审批单查看
const getProjectLimitApprovalInfo = (id: number | string) =>
	get(`${FINANCE_API}/financeCreditLimitProject/approval/view/${id}`)

// 项目信用额度-审批单查看
const getProjectLimitApprovalInfoV2 = (id: number | string) =>
	get(`${FINANCE_API}/financeCreditLimitProjectManager/approval/view/${id}`)

// 项目信用额度-审批中心查看
const getProjectLimitApprovalCenterInfo = (id: number | string) =>
	get(`${FINANCE_API}/financeCreditLimitProjectManager/approvalCenter/view/${id}`)

// 项目信用额度-文件下载
const getProjectLimitFileDownload = (data: object) =>
	post(`${FINANCE_API}/financeCreditLimitProject/downloadFile`, {
		data,
		timeout: 1000 * 60 * 30,
		responseType: 'blob'
	})

// 项目信用额度更新
const setProjectLimitUpdate = (id: number) => put(`${FINANCE_API}/financeCreditLimitProject/compensationHandle/${id}`)

// 项目信用额度更新
const setProjectLimitUpdateV2 = (id: number) => put(`${FINANCE_API}/financeCreditLimitProjectManager/compensationHandle/${id}`)


// 公司信用额度-列表
const getCompanyLimitPage = (data: object) => post(`${FINANCE_API}/financeCreditLimitCorporate/manager/page`, { data })

// 公司信用额度-查看
const getCompanyLimitInfo = (id: number) => get(`${FINANCE_API}/financeCreditLimitCorporate/view/${id}`)

// 公司信用额度-查看
const getCompanyLimitInfoV2 = (id: number) => get(`${FINANCE_API}/financeCreditLimitCorporateManager/view/${id}`)

// 公司信用额度-审批单查看
const getCompanyLimitApprovalInfo = (id: number | string) =>
	get(`${FINANCE_API}/financeCreditLimitCorporate/approval/view/${id}`)

const getCompanyLimitApprovalInfoV2 = (id: number | string) =>
	get(`${FINANCE_API}/financeCreditLimitCorporateManager/approval/view/${id}`)

// 管理端-审批中心-公司信用额度-去审批/查看表单
const getCompanyLimitApprovalCenterInfo = (id: number | string) =>
	get(`${FINANCE_API}/financeCreditLimitCorporateManager/approvalCenter/view/${id}`)

// 项目信用额度-文件下载
const getCompanyLimitFileDownload = (data: object) =>
	post(`${FINANCE_API}/financeCreditLimitCorporate/downloadFile`, {
		data,
		timeout: 1000 * 60 * 30,
		responseType: 'blob'
	})

// 公司信用额度更新
const setCompanyLimitUpdate = (id: number) => put(`${FINANCE_API}/financeCreditLimitCorporate/compensationHandle/${id}`)

// 公司信用额度更新
const setCompanyLimitUpdateV2 = (id: number) => put(`${FINANCE_API}/financeCreditLimitCorporateManager/compensationHandle/${id}`)


export {
	getProjectLimitPage,
	getProjectLimitInfo,
	getProjectLimitApprovalInfo,
	getProjectLimitFileDownload,
	setProjectLimitUpdate,
	getCompanyLimitPage,
	getCompanyLimitInfo,
	getCompanyLimitApprovalInfo,
	getCompanyLimitFileDownload,
	setCompanyLimitUpdate,
	getCompanyLimitInfoV2,
	getCompanyLimitApprovalInfoV2,
	getCompanyLimitApprovalCenterInfo,
	setCompanyLimitUpdateV2,
	getProjectLimitInfoV2,
	getProjectLimitApprovalInfoV2,
	getProjectLimitApprovalCenterInfo,
	setProjectLimitUpdateV2
}

import { FINANCE_API, get, post } from '@/api/request'

// 项目信用额度-审批单查看
const getProjectLimitApprovalInfo = (id: string) => get(`${FINANCE_API}/financeCreditLimitProject/approval/view/${id}`)

// 项目信用额度-文件下载
const getProjectLimitFileDownload = (data: object) =>
	post(`${FINANCE_API}/financeCreditLimitProject/downloadFile`, {
		data,
		timeout: 1000 * 60 * 30,
		responseType: 'blob'
	})

// 公司信用额度-审批单查看
const getCompanyLimitApprovalInfo = (id: string) =>
	get(`${FINANCE_API}/financeCreditLimitCorporate/approval/view/${id}`)

// 项目信用额度-文件下载
const getCompanyLimitFileDownload = (data: object) =>
	post(`${FINANCE_API}/financeCreditLimitCorporate/downloadFile`, {
		data,
		timeout: 1000 * 60 * 30,
		responseType: 'blob'
	})
export {
	getCompanyLimitApprovalInfo,
	getCompanyLimitFileDownload,
	getProjectLimitApprovalInfo,
	getProjectLimitFileDownload
}

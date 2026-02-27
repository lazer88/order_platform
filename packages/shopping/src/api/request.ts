import { AxiosRequestConfig } from 'axios'
import service from './index'
import { IResponseData } from '@/interface/api'
import qs from 'qs'

const request = <T = any>(method: string, url: string, config?: AxiosRequestConfig, paramsSerializer?: any) =>
	service.request<any, IResponseData<T>>({ ...config, method, url, paramsSerializer })

// 请求类型
const get = <T = any>(url: string, config?: AxiosRequestConfig) =>
	request<T>('GET', url, config, (paramsSerializer: any) => {
		return qs.stringify(config?.params, { indices: true })
	})

const post = <T = any>(url: string, config?: AxiosRequestConfig) => request<T>('POST', url, config)

const put = <T = any>(url: string, config?: AxiosRequestConfig) => request<T>('PUT', url, config)

const del = (url: string, config?: AxiosRequestConfig) => request('DELETE', url, config)

const pat = (url: string, config?: AxiosRequestConfig) => request('PATCH', url, config)

// 根路径
const PROJECT_A = '/gree-business-order'

const PROJECT_B = '/gree-cos'

const PROJECT_C = '/gree-crm'

// 常用路径
const API = `${PROJECT_A}/api/v1`

const OAUTH = `${PROJECT_A}-auth/oauth`

const ADMIN_API = `${PROJECT_A}-admin/admin-api/v1`

const TOOL_API = `${PROJECT_A}-tool/tool-api/v1`

const TOOL_ADMIN_API = `${PROJECT_A}-tool/admin-api/v1`

const CLUE_API = `${PROJECT_A}-clue/admin-api/v1`

const OPPTY_API = `${PROJECT_A}-oppty/oppty-api/v1`

const CUSTOMER_API = `${PROJECT_B}-customer/admin-api/v1`

const CHANNEL_API = `${PROJECT_B}-channel/admin-api/v1`

const CHANNEL_API_V2 = `${PROJECT_B}-channel/admin-api/v2`

const TASK_API = `${PROJECT_A}-task/admin-api/v1`

const FINANCE_API = `${PROJECT_B}-finance/admin-api/v1`

const FINANCE_V2_API = `${PROJECT_B}-finance/admin-api/v2`

const COMMODITY_API = `${PROJECT_B}-commodity/admin-api/v1`

const ACTIVITI_API = `${PROJECT_C}-activiti/activiti-api/v1`

const ACTIVITI_ADMIN_API = `${PROJECT_C}-activiti/admin-api/v1`

const CHANNEL_ADMIN_API = `${PROJECT_C}-channel/admin-api/v2`

const CONTRACT_API = `${PROJECT_A}-contract/contract-api/v1`

const NOTICE_API = `${PROJECT_B}-notice/admin-api/v1`

const NOTICE_API_V2 = `${PROJECT_B}-notice/admin-api/v2`

const AUTHTOOL_API = `${PROJECT_A}-tool/admin-api/v1`

const ORDER_API = `${PROJECT_A}-order/order-api/v1`

const ORDER_CLIENT_API = `${ORDER_API}/client`

const PRICE_DRAW_API = '/prize-draw/admin-api/v1'

const CONSULT_API = `${PROJECT_A}-consult/consult-api/v1`

const STOCK_API = `${PROJECT_B}-stock/admin-api/v1`

const CLIENT_TOOL_API = `${PROJECT_A}-client-tool/client-tool-api/v1`

const ORDER_REPORT_API = `${PROJECT_A}-order-report/order-api/v1/client`

const MERCHANT_API = `${PROJECT_A}-order/admin-api/v1/client`

const QUOTA_MANAGER_API = `${PROJECT_B}-quota/admin-api/v1/manager`

const QUOTA_API = `${PROJECT_B}-quota/admin-api/v1/client`

// <!-- 通用接口 -->
// 上传
const upload = <T>(data: object, config?: AxiosRequestConfig) =>
	post<T>(`${TOOL_API}/file/uploadFiles`, { ...config, data, timeout: config?.timeout || 1000 * 60 * 30 })

// 地址
const getAddress = () => get(`${TOOL_ADMIN_API}/toolAddress/get3LevelAddress`)

// 获取四级地址
const getFourLevelAddress = <T = any>(parentCode: number) =>
	get<T>(`${TOOL_ADMIN_API}/toolAddress/getChildren?parentCode=${parentCode}`)

// 核对工商信息
const getCustomerInfo = (params: object) => get(`${TOOL_ADMIN_API}/toolEnterprise/getEnterpriseByName`, { params })

// 批量下载水印文件 waterFile/watermarkFileDownload
const batchDownloadWaterMarkFile = (data: object, config?: AxiosRequestConfig) =>
	post(`${TOOL_API}/waterFile/watermarkFileDownload`, {
		...config,
		data,
		timeout: config?.timeout || 1000 * 60 * 30
	})

// 资料水印
const downloadWaterMarkFile = (data: object, config: AxiosRequestConfig) =>
	post(`${TOOL_API}/waterFile/downloadWaterMarkFile`, {
		...config,
		data,
		timeout: config?.timeout || 1000 * 60 * 30
	})

// 字典
const getDict = (params: object) => get(`${TOOL_API}/toolDictItem/select`, { params })

// 操作人所在的销售体系下的渠道网点以及下级渠道
const getTreesFromUsageScenario = (params: object) =>
	get(`${CHANNEL_API_V2}/channelOutletsQuery/getTreesFromUsageScenario`, { params })

export {
	get,
	post,
	del,
	put,
	pat,
	API,
	OAUTH,
	ADMIN_API,
	TOOL_API,
	TOOL_ADMIN_API,
	CLUE_API,
	OPPTY_API,
	CUSTOMER_API,
	CHANNEL_API,
	CHANNEL_API_V2,
	TASK_API,
	FINANCE_API,
	FINANCE_V2_API,
	COMMODITY_API,
	ACTIVITI_API,
	ACTIVITI_ADMIN_API,
	CHANNEL_ADMIN_API,
	CONTRACT_API,
	NOTICE_API,
	NOTICE_API_V2,
	AUTHTOOL_API,
	ORDER_API,
	ORDER_CLIENT_API,
	PRICE_DRAW_API,
	CONSULT_API,
	CLIENT_TOOL_API,
	ORDER_REPORT_API,
	MERCHANT_API,
	upload,
	getAddress,
	getFourLevelAddress,
	getCustomerInfo,
	batchDownloadWaterMarkFile,
	downloadWaterMarkFile,
	getDict,
	getTreesFromUsageScenario,
	STOCK_API,
	QUOTA_MANAGER_API,
	QUOTA_API
}

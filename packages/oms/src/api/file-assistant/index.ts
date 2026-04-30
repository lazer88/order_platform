import { get, post, del, put, TOOL_API, ORDER_ADMIN_API, ORDER_API } from '@/api/request'
import { AxiosRequestConfig } from 'axios'

const getFileExportList = <T = any>(data: object) => post<T>(`${TOOL_API}/toolExportFile/pageList`, { data })

const getFileDeleteById = (id: number) => get(`${TOOL_API}/toolExportFile/deleteFileById/${id}`)

const getFileOssUrls = (id: number) => get(`${TOOL_API}/toolExportFile/getFileUrlJson`, { params: { id } })

// 发起分片上传 initiateMultipartUpload
export const initiateMultipartUpload = <T = any>(data: object) =>
	post<T>(`${TOOL_API}/file/initiateMultipartUpload`, { data, timeout: 1000 * 60 * 5 })

// 分片上传 multipartUpload
export const multipartUpload = (data: object, config: AxiosRequestConfig = {}) =>
	post(`${TOOL_API}/file/multipartUpload`, { ...config, data, timeout: 1000 * 60 * 30 })

// 我的导出列表数据
export const myExportList = (data: object) => post(`${TOOL_API}/toolExportFile/pageList`, { data })

// 文件夹列表
export const myFolderList = (data: object) => post(`${TOOL_API}/toolFolder/list`, { data })

// 文件夹的文件列表
export const getFileCenterList = (data: object) => post(`${TOOL_API}/toolFile/page`, { data, timeout: 1000 * 60 * 30 })

// 新增文件夹
export const createFolder = (data: object) => post(`${TOOL_API}/toolFolder/save`, { data })

// 修改文件夹
export const updateFolder = (data: object) => put(`${TOOL_API}/toolFolder/update`, { data })

// 文件夹、文件删除
export const delFileOrFolder = (data: object) => del(`${TOOL_API}/toolFolder/removeFileFolders`, { data })

// 批量修改文件，移动
export const batchUpdateFile = (data: object) => put(`${TOOL_API}/toolFile/updateBatch`, { data })

// 删除我的导出文件
export const delFileExportData = (id: string) => get(`${TOOL_API}/toolExportFile/deleteFileById/${id}`)

// 校验当前账号状态并获取链接
export const checkCurrentUserAndGetUrl = (id: string) =>
	get(`${TOOL_API}/toolExportFile/getFileUrlJson`, { params: { id } })

// 根据文件id查询文件状态
export const checkFileStatusById = (id: number) => get(`${TOOL_API}/toolExportFile/detail/${id}`)

// 将oss文件同步到文件中心
export const syncOssFileToCenter = (data: object) => post(`${ORDER_API}/orderFile/downloadByOssUrlList`, { data })

export { getFileExportList, getFileDeleteById, getFileOssUrls }

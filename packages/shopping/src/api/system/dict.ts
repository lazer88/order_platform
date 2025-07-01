import { get, post, del, TOOL_API, put } from '@/api/request'

// 数据字典查询
export const dictDetails = (params: object) => get(`${TOOL_API}/toolDictItem/select`, { params })

import { CLIENT_TOOL_API, get, post } from '@/api/request'

const BASE_URL = `${CLIENT_TOOL_API}/user/table-config-info`
const findOne = (id: string) => get(`${BASE_URL}/find/${id}`)

const save = (data: object) => post(`${BASE_URL}/save`, { data })

export { findOne, save }

import { COMMODITY_API, get, post } from '../request'

const getUploadTemplate = () => get(`${COMMODITY_API}/quickOrder/getTemplate`)

const setUploadFile = <T>(data: object) =>
	post<T>(`${COMMODITY_API}/quickOrder/addCommoditiesByFile`, { data, timeout: 1000 * 60 * 5 })

const setImportText = <T>(data: object) => post<T>(`${COMMODITY_API}/quickOrder/addCommoditiesByText`, { data })

const getCheckCommondityInfo = <T>(data: object[]) => post<T>(`${COMMODITY_API}/quickOrder/settleCheck`, { data })

// 获取商品指定价格
const getAppointPrice = <T = any>(data: object) => post<T>(`${COMMODITY_API}/common/specifiedPrice`, { data })

// 查询商品返利价格
const getRebatePrice = <T = any>(data: object) => post<T>(`${COMMODITY_API}/common/rebatePrice`, { data })

export { getUploadTemplate, setUploadFile, setImportText, getCheckCommondityInfo, getAppointPrice, getRebatePrice }

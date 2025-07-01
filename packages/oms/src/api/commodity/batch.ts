import { COMMODITY_API, get, post } from "../request"

export const setUploadFile = <T>(data: object) =>
        post<T>(`${COMMODITY_API}/commodity/batchQuick/importCommodity/addCommodityByFile`, { data, timeout: 1000 * 60 * 5 })
    
export const getUploadTemplate = () => get(`${COMMODITY_API}/commodity/batchQuick/importCommodity/getTemplate`)

export const getListById = (data: any) => post(`${COMMODITY_API}/commodity/batchQuick/importCommodity/view`, {data})
export const setImportText = (data: any) => post(`${COMMODITY_API}/commodity/batchQuick/importCommodity/addCommodityByText`, { data })

export const getSeriesTableData = (data: any) => post(`${COMMODITY_API}/commodity/batchQuick/maintainCategory/view`, { data })
export const handleSeries = (data: any) => post(`${COMMODITY_API}/commodity/batchQuick/maintainCategory`, { data })

export const handleMiddleCommodity = (data: any) => post(`${COMMODITY_API}/commodity/batchQuick/updateMPCommodity`, { data })

export const getCommodityTableData = (data: any) => post(`${COMMODITY_API}/commodity/batchQuick/maintainCommodity/view`, { data })

export const handleCommodityInfo = (data: any) => post(`${COMMODITY_API}/commodity/batchQuick/maintainCommodity`, { data })

export const getMallTableData = (data: any) => post(`${COMMODITY_API}/commodity/batchQuick/maintainMall/view`, { data })
export const handleMallInfo = (data: any) => post(`${COMMODITY_API}/commodity/batchQuick/maintainMall`, { data })

export const getAutoSetupData = (data: any) => post(`${COMMODITY_API}/commodity/batchQuick/autoEnableShelfSetup/view`, { data })
export const handleAutoSetup = (data: any) => post(`${COMMODITY_API}/commodity/batchQuick/autoEnableShelfSetup`, { data })
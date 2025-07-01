import { STOCK_API, post } from '../request'

const getTableData = (data?: object) => post(`${STOCK_API}/stock/pageTracking`, { data })

export { getTableData }

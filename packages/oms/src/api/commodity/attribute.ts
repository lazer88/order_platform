import { post, COMMODITY_API, put, get } from '@/api/request'

const getAttributePage = (data: object) => post(`${COMMODITY_API}/commodityProperty/page`, { data })

const setAttribute = (data: object) => post(`${COMMODITY_API}/commodityProperty/create`, { data })

const getAttributeInfo = (id: number) => get(`${COMMODITY_API}/commodityProperty/detail/${id}`)

const updateAttribute = (data: object) => put(`${COMMODITY_API}/commodityProperty/edit`, { data })

export { getAttributePage, setAttribute, getAttributeInfo, updateAttribute }

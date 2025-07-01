import { get, post, put, COMMODITY_API, ADMIN_API } from '@/api/request'

// 产品线列表
export const ProductLineList = (data: object) => post(`${COMMODITY_API}/commodityProductLine/page`, { data })

// 新增产品线
export const addProductLine = (data: object) => post(`${COMMODITY_API}/commodityProductLine/create`, { data })

// 查看产品线
export const lookProductLine = (id: number) => get(`${COMMODITY_API}/commodityProductLine/detail/${id}`)

// 修改产品线
export const editProductLine = (data: any) => post(`${COMMODITY_API}/commodityProductLine/update`, { data })

//获取商品类目树
export const getCategoryTreeOfProductLine = () => get(`${COMMODITY_API}/commodityCategory/getCategoryTreeOfProductLine`)

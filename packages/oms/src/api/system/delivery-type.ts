import { get, post, put, ORDER_API } from '@/api/request'

// 新增配送类型配置
export const saveTypeConfig = (data: object) => post(`${ORDER_API}/orderDeliveryTypeConfig/save`, { data })

// 分页查询
export const getCongigPage = (data: object) => post(`${ORDER_API}/orderDeliveryTypeConfig/page`, { data })

// 修改
export const updateTypeConfig = (data: object) => put(`${ORDER_API}/orderDeliveryTypeConfig/update`, { data })

// 查看
export const getTypeConfig = (id: number) => get(`${ORDER_API}/orderDeliveryTypeConfig/getDetail//${id}` )

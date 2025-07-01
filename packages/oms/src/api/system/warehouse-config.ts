import { ORDER_API, post, put, get } from "../request";

// 分页查询销司小库配置
export const warehouseConfigPage = (data: object) => post(`${ORDER_API}/orderSalesCompanyWarehouseConfig/page`, { data })

// 新增销司小库配置
export const warehouseConfigSave = (data: object) => post(`${ORDER_API}/orderSalesCompanyWarehouseConfig/save`, { data })

// 修改销司小库配置
export const warehouseConfigUpdate = (data: object) => put(`${ORDER_API}/orderSalesCompanyWarehouseConfig/update`, { data })

// 查询销司小库配置（信息脱敏）
export const getDesensitizedDetail = (id: number) => get(`${ORDER_API}/orderSalesCompanyWarehouseConfig/getDesensitizedDetail/${id}`)

// 查询销司小库配置
export const warehouseConfigGetDetail = (id: number) => get(`${ORDER_API}/orderSalesCompanyWarehouseConfig/getDetail/${id}`)


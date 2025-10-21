import { get, post, CONSULT_API } from '@/api/request'

// 报表-普通机组分页列表 
export const pageListForCommonMachineReport = (data: object) => post(`${CONSULT_API}/manager/consult-order-delivery/report/pageListForCommonMachine`, { data })

// 报表-水机机组分页列表 
export const pageListForWaterMachineReport = (data: object) => post(`${CONSULT_API}/manager/consult-order-delivery/report/pageListForWaterMachine`, { data })

// 报表-货期咨询单审批报表
export const pageListMachineForApproval = (data: object) => post(`${CONSULT_API}/manager/consult-order-delivery/report/pageListMachineForApproval`, { data })

// 二类订单咨询单审批报表
export const pageListForSecondClassOrder = (data: object) => post(`${CONSULT_API}/manager/second-order-consult/report/pageListForSecondClassOrder`, { data })
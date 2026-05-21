import {
    get,
    post,
    del,
    ORDER_CLIENT_API,
    FINANCE_API,
    OPPTY_API,
    CHANNEL_API_V2,
    CONSULT_API,
    COMMODITY_API,
    put,
    ACTIVITI_API
} from '@/api/request'

export const getHvacList = (data: object) =>
    post(`${CONSULT_API}/client/consultHvacDesign/pageList`, { data })

// 提交
export const submitHvac = (data: object) => post(`${CONSULT_API}/client/consultHvacDesign/saveAndSubmit`, { data })

export const saveHvac = (data: object) => post(`${CONSULT_API}/client/consultHvacDesign/saveAndDraft`, { data })

export const getHvacDetail = (id: number) => get(`${CONSULT_API}/client/consultHvacDesign/viewConsultHvacDesignDetail/${id}`)

export const getHvacReplyList = (data: object) =>
    post(`${CONSULT_API}/client/consultHvacDesignReplyRecord/listByHvacDesignId`, { data })

export const delHvac = (id: number) => put(`${CONSULT_API}/client/consultHvacDesign/deleteById/${id}`)

export const completeTask = (data: object) => post(`${CONSULT_API}/client/consultHvacDesign/hvacDesignApprovalCompleteTask`, { data })
export const singleHvacEvaluation = (data: object) => post(`${CONSULT_API}/client/consultHvacDesign/singleEvaluation`, { data })
export const batchHvacEvaluation = (data: object) => post(`${CONSULT_API}/client/consultHvacDesign/batchEvaluation`, { data })
export const getApprovalDetail = (id: number) => get(`${CONSULT_API}/client/consultHvacDesign/approvalViewHvacDesignConsult/${id}`)

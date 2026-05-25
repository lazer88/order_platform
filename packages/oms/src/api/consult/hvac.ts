import {
    get,
    post,
    CONSULT_API,
    put,
} from '@/api/request'

export const getHvacList = (data: object) =>
    post(`${CONSULT_API}/manager/consultHvacDesign/pageList`, { data })

// 接单
export const receiveHvac = (data: object) => post(`${CONSULT_API}/manager/consultHvacDesign/receiveOrder`, { data })
// 驳回
export const rejectHvac = (data: object) => put(`${CONSULT_API}/manager/consultHvacDesign/pending-approval-reject`, { data })

export const getHvacDetail = (id: number) => get(`${CONSULT_API}/manager/consultHvacDesign/detailViewHvacDesignConsult/${id}`)

export const getApprovalDetail = (id: number) => get(`${CONSULT_API}/manager/consultHvacDesign/approvalViewHvacDesignConsult/${id}`)

export const getHvacReplyList = (data: object) =>
    post(`${CONSULT_API}/client/consultHvacDesignReplyRecord/listByHvacDesignId`, { data })

// 暖通设计方案咨询单审批
export const completeTask = (data: object) => post(`${CONSULT_API}/manager/consultHvacDesign/hvacDesignApprovalCompleteTask`, { data })

export const exportHvac = (data: object) => post(`${CONSULT_API}/manager/consultHvacDesign/export`, { data, responseType: 'blob' })
export const singleHvacEvaluation = (data: object) => post(`${CONSULT_API}/client/consultHvacDesign/singleEvaluation`, { data })

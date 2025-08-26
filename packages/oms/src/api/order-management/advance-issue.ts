import { get, ORDER_API_V2, post, ORDER_REPORT_API } from '../request'

export const getAdvanceIssuePage = (data: object) =>
    post(`${ORDER_API_V2}/orderDeliveryPlanAdvanceIssue/advanceReleasePage`, { data })

export const setIssueStatus = (data: object) => post(`${ORDER_API_V2}/orderDeliveryPlanAdvanceIssue/advanceIssueApply`, { data })

export const updateAdvanceReleaseNormalDelivery = (data: object) => post(`${ORDER_API_V2}/orderDeliveryPlanAdvanceIssue/updateAdvanceReleaseNormalDelivery`, { data })
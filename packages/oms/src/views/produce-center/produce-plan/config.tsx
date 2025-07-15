
const PRODUCE_TASK_PERMISSION = {
    PRODUCETASK: '/produce-center/produce-plan/produce-task',
    DETAIL: '/produce-center/produce-plan/produce-task/detail',
    BATCH_ISSUE: '/produce-center/produce-plan/produce-task/batch-issue', // 批量下达
    ISSUE_PRODUCT_LINE: '/produce-center/produce-plan/produce-task/issue-product-line', // 下达产线
    ASSIGN_BASE: '/produce-center/produce-plan/produce-task/assign-base', //指派基地
    REJECT: '/produce-center/produce-plan/produce-task/reject', //驳回
}
const MAINTENANCE_PERMISSION = {
    MAINTENANCE: '/produce-center/produce-plan/maintenance',
    DETAIL: '/produce-center/produce-plan/maintenance/detail',
    MAINTENANCE_BTN: '/produce-center/produce-plan/maintenance/maintenance-btn',
}
const ASSIGNBASE_PERMISSION = {
    ASSIGNBASE: '/produce-center/produce-plan/assignbase/assignbase',
    REJECT: '/produce-center/produce-plan/assignbase/reject', //驳回
    DETAIL: '/produce-center/produce-plan/assignbase/detail', //详情

}
export { PRODUCE_TASK_PERMISSION, MAINTENANCE_PERMISSION, ASSIGNBASE_PERMISSION }
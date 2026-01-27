// 审批需要根据visibleFieldTagsMap来判断是否回显的字段
export const showHideApplyChangeApproveColumns: Record<string, string[] | boolean> = {
    'declarationType': true, // 申报类型
    'resourceCategory': true, // 资源品类
    originApprovedUnitPrice: ['approvedUnitPrice'], // 原批复单价
    originApprovedUnitPriceTotal: ['approvedUnitPrice'], // 原批复总额
    originExecutorUnitPrice: ['executorUnitPrice'], // 原执行方单价
    originExecutorUnitPriceTotal: ['executorUnitPrice'], // 原执行方总额
    originContractUnitPrice: ['contractUnitPrice'], // 原变更合同单价
    originContractUnitPriceTotal: ['contractUnitPrice'], // 原变更合同总额
    applicationUnitPrice: true,
    applyTotalAmount: ['applicationUnitPrice'], // 变更总额
    standardPrice: ['standardPrice', 'applicationUnitPrice'],
    adjustPrice: true,
    adjustDifferenceApplicationUnitPrice: ['adjustPrice', 'applicationUnitPrice'],
    totalAdjustPrice: ['adjustPrice'], // 调整总额
    totalAdjustPriceAndPrice: ['applicationUnitPrice', 'adjustPrice'], // 调整差额(元)(相比变更总额)
    adjustApplicationUnitPrice: ['applicationUnitPrice', 'adjustPrice'], // 调整点位(基于申请单价)
    adjustPoint: ['applicationUnitPrice', 'adjustPrice'], // 调整点位(基于基准价)
    fixedUnitPrice: true, // 定价单价
    adjustDifferenceApplicationUnitPrice2: ['applicationUnitPrice', 'fixedUnitPrice'], // 定价差价(元)(相比变更单价)
    totalFixedUnitPrice: ['fixedUnitPrice'], // 定价总额
    totalFixedUnitPriceAndPrice: ['fixedUnitPrice', 'applicationUnitPrice'], // 定价总额(元)(相比变更总额)
    fixedApplicationUnitPrice: ['fixedUnitPrice', 'applicationUnitPrice'], // 定价点位(相比变更单价)
    fixedPoint: ['fixedUnitPrice', 'standardPrice'], // 定价点位(基于基准价)
    executorUnitPrice: true,
    totalExecutorUnitPrice: ['executorUnitPrice'], // 执行方总额
    contractUnitPrice: true, // 变更合同单价
    totalContractPrice: ['contractUnitPrice'], // 变更合同总额
    approvedUnitPrice: true, // 批复单价(元)
    totalApproved: ['approvedUnitPrice'], // 批复总额(元)
    similarModel: true, // 相近机型型号
    similarCode: true, // 相近机型编码
}
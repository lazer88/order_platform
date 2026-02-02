import Style from './index.module.scss'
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

export const hideLineRender = (showHideLine: boolean, renderDom: any) => {
    if (showHideLine) {
        return <div className={Style.highline} style={{ color: '#F1761C'   }}>
            {renderDom}
        </div>
    }
    return renderDom
}

export const approveHighLightColumns: Record<string, boolean | ((record: any) => boolean)> = {
    consultItemCode: true, // 关联咨询单，
    commodityModel: true, // 商品型号
    commodityCode: true, // 商品编码
    propertyPairVOList: true, // 商品规格
    productionCode: true, // 生产用编码
    unit: true, // 单位
    isCustomization: true, // 是否定制
    inquiryItemCode: true, // 询价单号
    originApprovedQuantity: true, // 原批复数量
    alreadyUsedQuantity: true, // 已用数量
    originApprovedUnitPrice: true, // 原批复单价
    originApprovedUnitPriceTotal: true, // 原批复总额
    originExecutorUnitPrice: true, // 原执行方单价
    originExecutorUnitPriceTotal: true, // 原执行方总额
    originContractUnitPrice: true, // 原变更合同单价
    originContractUnitPriceTotal: true, // 原变更合同总额
    attribute: true, // 是否标品】
    applicationQuantity: (record: any) => {
        return record?.applicationQuantity !== record.originApprovedQuantity
    }, // 变更数量
    applicationUnitPrice: (record: any) => {
        return record?.applicationUnitPrice !== record.originApprovedUnitPrice
    }, // 变更单价
    totalPrice: (record: any) => {
        return record?.applicationQuantity * record?.applicationUnitPrice !== record?.originApprovedQuantity * record?.originApprovedUnitPrice
    }, // 变更总额
    price: (record: any) => {
        return record.applicationUnitPrice && record.standardPrice ? record?.applicationUnitPrice !== record.originApprovedUnitPrice : false
    }, // 浮动点位
    executorUnitPrice: (record: any) => {
        return record?.executorUnitPrice !== record.originExecutorUnitPrice
    }, // 变更执行方单价
    totalExecutorUnitPrice: (record: any) => {
        return record?.applicationQuantity * record?.executorUnitPrice !== record?.originApprovedQuantity * record?.originExecutorUnitPrice
    }, // 变更执行方总额
    contractUnitPrice: true, // 变更合同单价
    totalContractPrice: true, // 变更合同总额
    approvedQuantity: true, // 批复数量
    approvedUnitPrice: true, // 批复单价(元)
    totalApproved: true, //批复总额
    similarModel: true, // 相近机型型号
    similarCode: true, // 相近机型编码
}

// 已使用数量大于0的时候，部分字段需要禁用
export const disabledUsedQuantityKeys: Record<string, boolean> = {
    adjustPrice: true
}

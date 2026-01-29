import { getDictInfo } from "@/utils/common";
import { STRUCTURE } from "@/utils/dict.handler";
import { PriceListProps, PriceListType } from "./interface";
import { getCol } from "./const";
import _ from "lodash";
import { lodashToFixed } from "@/views/finance/price-apply/components/const";

const dictList = [
        'finance_price_application_scene_type',
        'finance_price_application_status',
        'commodity_product_line_value',
        'commodity_attribute',
        'finance_price_application_modification_type',
        'oppty_participation_mode',
        'oppty_project_type',
        'oppty_cross_regional_approval_result',
        'contract_terms_type',
        'contract_performance_clause_settlement_method',
        'contract_type',
        'contract_price_type',
        'contract_payment_collection_condition',
        'finance_price_application_contract_record_operation',
        'finance_price_application_contract_option',
        'order_type',
        'finance_price_application_change_apply_status',
        'finance_price_application_change_apply_change_type',
        'finance_forecast_quotation_scene_type',
        'finance_forecast_quotation_status',
        'finance_forecast_quotation_price_list_status',
        'global_business_classification',
        'finance_forecast_quotation_commodity_source',
        'finance_forecast_quotation_declaration_type',
        'finance_forecast_quotation_resource_category',
        'finance_business_type',
        'finance_forecast_quotation_region_scope_config',
        'finance_price_application_declaration_type',
        'finance_price_application_resource_category',
        'finance_quotation_change_apply_status',
        'finance_forecast_quotation_applicant_type',
        'finance_file_classification',
        'finance_file_source',
        'finance_file_type'
]

// 简要信息
const detailsInfo = [
    { name: '价格编号', value: 'priceCode' },
    { name: '所属人', value: 'ownerName', len: 5 },
    { name: '所属组织', value: 'ownerOrgName', len: 12 },
    { name: '申请方', value: 'applicantName', len: 12 },
    { name: '受理方', value: 'receiverCompanyName', len: 12 },
    { name: '产品线', value: 'productLineValue' },
    { name: '开始时间', value: 'startTime' },
    { name: '结束时间', value: 'endTime' }
]

const dict: any = await getDictInfo(
    dictList.toString(),
    false,
    STRUCTURE.OBJECT_MAP
)

const getStatusColor = (status: number) => {
    const obj: { [key: number]: string } = {
        21: '#F3B617', // 待提交
        22: '#503FA6', // 审批中
        23: '#F03C3C', // 已驳回
        24: '#45AF2E', // 已通过
        33: '#B0AEB9', // 已失效
        39: '#B0AEB9', // 已作废
        67: '#F3B617',
        68: '#B0AEB9', // 已禁用
        70: '#45AF2E', // 生效中
        73: '#B0AEB9', // 已取消
        95: '#45AF2E', // 已启用
        67: '#F3B617', // 待启用

    }
    return obj[status]
}
const priceListFormHead = {
    model: {
        type: 'string',
        title: '商品型号',
        max: 100,
        widget: 'input',
        placeholder: '请输入商品型号',
        className: 'HeadForm-schema-item',
        props: {
            allowClear: true
        }
    },
    code: {
        type: 'string',
        title: '商品编码',
        max: 100,
        widget: 'input',
        placeholder: '请输入商品编码',
        className: 'HeadForm-schema-item',
        props: {
            allowClear: true
        }
    },
}

// 预报清单-自定义筛序
export const getSubmitFilter = (props: { item: PriceListType[], params: { model: string, code: string } }) => {
    const { item, params, } = props
    return new Promise<{ showQuery: boolean, rowList: PriceListType[] }>(resolve => {
        const list = item?.filter(
            i =>
                (params.model ? i.commodityModel.toLowerCase().includes(params.model.toLowerCase()) : true) &&
                (params.code ? i.commodityCode.includes(params.code) : true)
        )
        if (!params.code && !params.model) {
            resolve({ showQuery: false, rowList: [] })
        } else {
            resolve({ showQuery: true, rowList: list, })
        }
    })
}

export const getTabColumns = ({
    dict,
    type,
    detail,
    changeStatus,
    toNavigate
}: PriceListProps) => {

    const col = getCol({
        dict,
        type,
        detail,
        changeStatus,
        toNavigate
    })
    // 1.渠道公司申报 2.总部经营部门申报 3.总部战略项目申报
    const status = {
        type_1: [1].includes(detail?.sceneType),
        type_3: [3].includes(detail?.sceneType),
        type_13: [1, 3].includes(detail?.sceneType),
        typeAll: [1, 2, 3].includes(detail?.sceneType),
        isApprovalPass: detail?.isApprovalPass === 1,
        showFlagA: detail?.showFlagA, // 提货方!=受理方条件
        // (场景类型=渠道公司申报 &&【关联项目的执行单位=申请方的下级渠道网点】) || (场景类型=总部战略项目申报 &&【执行方 != 提货方】&&【执行方来源 != 客户(即直签工程商)】)条件
        showFlagB: detail?.showFlagB,
    }
    return [
        col.col_1, // 序号
        ...(status.typeAll && status.isApprovalPass ? [col.col_2] : []), // 操作
        ...(status.type_1 ? [col.col_3] : []), // 关联咨询单
        ...(status.type_3 ? [col.col_4] : []), // 关联报价单
        // 商品型号/编码/规格生产用编码/单位/是否标品/是否定制/询价单号
        ...(status.typeAll ? [col.col_5, col.col_6, col.col_7, col.col_8, col.col_9, col.col_10, col.col_11, col.col_12] : []),
        // 批复数量/单价/总额
        ...(status.typeAll && status.isApprovalPass ? [col.col_13, col.col_14, col.col_15] : []),
        // 批复提货方单价/总额
        ...(status.type_3 && status.isApprovalPass && status.showFlagA ? [col.col_16, col.col_17] : []),
        // 已用数量/可用数量
        ...(status.typeAll && status.isApprovalPass ? [col.col_18, col.col_19] : []),
        // 申请数量/单价/总额
        ...(status.typeAll ? [col.col_20, col.col_21, col.col_22] : []),
        ...(status.typeAll && !status.isApprovalPass ? [col.col_23] : []), // 浮动点位
        // 提货方单价/总额
        ...(status.type_3 && status.showFlagA ? [col.col_24, col.col_25] : []),
        // 执行方单价/总额
        ...(status.type_13 && status.showFlagB ? [col.col_26, col.col_27] : []),
        // 合同单价/总额
        ...(status.type_1 ? [col.col_28, col.col_29] : []),
        // 相近机型/编码
        ...(status.typeAll ? [col.col_30, col.col_31] : []),
    ]
}


const getNumToTotal = (show: boolean, price: number, twoPrice: number) => {
    if (!show) return '--'
    const num = (price / twoPrice - 1) * 100
    const val = price && twoPrice ? `${_.round(Number(num), 2).toFixed(2)}%` : '--'
    return val
}

const getMultiplication = (num_1: number, num_2: number) => {
    if (!num_1 || !num_2) return 0
    return Number(num_1) * Number(num_2)
}

export const totalNumList = [
    'approvedQuantity', // 批复数量
    'usedQuantity', // 已用数量
    'usedQtys', // 可用数量
    'applicationQuantity', // 申请数量
]

export const calculateSummary = (currentData: PriceListType[]) => {
    const total: { [key: string]: any } = {
        to_approvedQuantity: 0, // 批复数量
        to_totalApproved: 0, // 批复总额
        to_totalApprovedConsignorUnitPrice: 0, // 批复提货方总额
        to_usedQuantity: 0, // 已用数量
        to_usedQtys: 0, // 可用数量
        to_applicationQuantity: 0, // 申请数量
        to_totalPrice: 0, // 申请总额
        to_price: 0, // 浮动点位-基准价
        to_totalPrice_stand: 0, // 申请总额之和
        to_applicationQuantity_stand: 0, // 基准价*申请数量
        to_totalConsignorUnitPrice: 0, // 提货方总额
        to_totalExecutorUnitPrice: 0, // 执行方总额
        to_totalContractPrice: 0, // 合同总额
        to_totalAdjustPrice: 0, // 调整总额

        // 毛利率
        to_grossMarginPrice: 0, // 申请毛利率
        to_grossMarginExecutorUnitPrice: 0, // 执行方毛利率
        to_grossMarginAdjustPrice: 0, // 调整后毛利率
        to_grossMarginApproved: 0, // 批复毛利率
    }
    // 有无执行方单价 
    let showExecutorUnitPrice = false
    const getSummaryList = async (list: PriceListType[]) => {
        list?.forEach((item: PriceListType, index: number) => {
            total.to_approvedQuantity += Number(item.approvedQuantity)
            total.to_totalApproved += getMultiplication(item.approvedQuantity, item.approvedUnitPrice)
            total.to_totalApprovedConsignorUnitPrice += getMultiplication(item.approvedConsignorUnitPrice, item.approvedQuantity)
            total.to_usedQuantity += Number(item.usedQuantity)
            total.to_usedQtys += item.approvedQuantity > 0 ? Number(item.approvedQuantity) - Number(item.usedQuantity) : 0
            total.to_applicationQuantity += Number(item.applicationQuantity)
            total.to_totalPrice += getMultiplication(item.applicationUnitPrice, item.applicationQuantity)
            total.to_totalPrice_stand += item.standardPrice ? getMultiplication(item.applicationUnitPrice, item.applicationQuantity) : 0
            total.to_applicationQuantity_stand += item?.standardPrice ? getMultiplication(item.applicationQuantity, Number(item.standardPrice)) : 0
            total.to_totalConsignorUnitPrice += getMultiplication(item.consignorUnitPrice, item.applicationQuantity)
            total.to_totalExecutorUnitPrice += getMultiplication(item.executorUnitPrice, item.applicationQuantity)
            total.to_totalContractPrice += getMultiplication(item.contractUnitPrice, item.applicationQuantity)
            item.executorUnitPrice && item.executorUnitPrice > 0 ? (showExecutorUnitPrice = true) : null
            total.to_totalAdjustPrice += getMultiplication(item.applicationQuantity, item.adjustPrice)

        })
    }
    getSummaryList(currentData as PriceListType[])
    total.to_price = getNumToTotal(
        total.to_totalPrice_stand > 0 && total.to_applicationQuantity_stand > 0,
        total.to_totalPrice_stand,
        total.to_applicationQuantity_stand
    )
    // 毛利率
    total.to_grossMarginPrice = lodashToFixed(
        (1 -
            Number(
                total.to_totalPrice /
                (showExecutorUnitPrice ? total.to_totalExecutorUnitPrice : total.to_totalContractPrice)
            )) *
        100
    )
    total.to_grossMarginExecutorUnitPrice = lodashToFixed(
        (1 - Number(total.to_totalExecutorUnitPrice / total.to_totalContractPrice)) * 100
    )
    total.to_grossMarginAdjustPrice =
        total.to_totalAdjustPrice > 0
            ? lodashToFixed(
                (1 -
                    Number(
                        total.to_totalAdjustPrice /
                        (showExecutorUnitPrice ? total.to_totalExecutorUnitPrice : total.to_totalContractPrice)
                    )) *
                100
            )
            : '--'
    total.to_grossMarginApproved = lodashToFixed(
        (1 -
            Number(
                total.to_totalApproved /
                (showExecutorUnitPrice ? total.to_totalExecutorUnitPrice : total.to_totalContractPrice)
            )) *
        100
    )

    return total
}


export { dict, dictList, detailsInfo, priceListFormHead, getStatusColor }
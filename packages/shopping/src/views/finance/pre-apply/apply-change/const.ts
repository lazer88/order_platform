import { getDictDetails } from "@/utils/common"
import { ObjectMapStructure } from '@/utils/dict.handler'
import { Schema } from '@/components/form-render'
import dayjs from "dayjs"
import { getApplyInfoForChangeApply, getAssociatedProjectsForChangeApply, getPriceCatalogForChangeApply, getRegionScopeForChangeApply, getSummaryInfoForChangeApply } from "@/api/finance/apply-change"
import { getApplyInfoForChangeApplyForApproval, getAssociatedProjectsForChangeApplyForApproval, getChangeApplyItemByApplyIdForApproval, getRegionScopeForChangeApplyForApproval, getSummaryInfoForChangeApplyForApproval } from "@/api/finance/apply-change-approve"

const dict = await getDictDetails(`
    finance_forecast_quotation_scene_type,finance_forecast_quotation_region_scope_config,commodity_product_line_value,finance_price_application_contract_option,finance_forecast_quotation_applicant_type,finance_forecast_quotation_status,oppty_participation_mode,commodity_attribute,finance_price_application_change_apply_change_type,finance_price_application_declaration_type,finance_price_application_resource_category,oppty_project_type,contract_type,contract_terms_type,contract_price_type,contract_payment_collection_condition,contract_performance_clause_settlement_method,oppty_cross_regional_approval_result,finance_forecast_quotation_declaration_type,
    finance_forecast_quotation_resource_category
    `, false, ObjectMapStructure)

const detailsInfo = [
    { name: '价格编号', value: 'priceCode', type: 0 },
    { name: '所属人', value: 'ownerName', type: 1 },
    { name: '所属组织', value: 'ownerOrgName', type: 2 },
    { name: '申请方', value: 'applicantName', type: 2 },
    { name: '受理方', value: 'receiverCompanyName', type: 2 },
    { name: '产品线', value: 'productLineValue', type: 3, render: (record: any) => dict.commodity_product_line_value?.[record?.productLineValue] ?? '--' },
    { name: '开始时间', value: 'startTime', type: 4, render: (record: any) => record?.startTime ? dayjs(record?.startTime).format('YYYY-MM-DD') : '--' },
    { name: '结束时间', value: 'endTime', type: 4, render: (record: any) => record?.endTime ? dayjs(record?.endTime).format('YYYY-MM-DD') : '--' },
]

export const getStatusColor = (status: number) => {
    const obj: { [key: number]: string } = {
        21: '#F3B617', // 待提交
        22: '#503FA6', // 审批中
        23: '#F03C3C', // 已驳回
        24: '#45AF2E', // 已通过
        33: '#B0AEB9', // 已失效
        39: '#B0AEB9', // 已作废
        67: '#F3B617', // 待启用
        68: '#B0AEB9', // 已禁用
        70: '#45AF2E', // 生效中
        73: '#B0AEB9', // 已取消
        95: '#45AF2E', // 已启用
    }
    return obj[status]
}

export const renderSelectKey = (item: any) => `${item?.commodityId ?? ''} + ${item?.commodityCode ?? ''} + ${item?.productionCodeId ?? ''} + ${item.commoditySource ?? ''}`

const changeApplySchema = (isView: boolean): Schema => ({
    type: 'object',
    column: 1,
    displayType: 'row',
    labelWidth: 160,
    properties: {
        applicantName: {
            title: '申请人',
            type: 'string',
            readOnly: true,
            span: 8,
        },
        applicationTime: {
            title: '申请时间',
            type: 'string',
            readOnly: true,
            span: 12,
            labelWidth: 154
        },
        changeDescription: {
            title: '变更说明',
            type: 'string',
            required: true,
            widget: 'textArea',
            // column: 2,
            span: 24,
            readOnly: isView,
            props: {
                placeholder: '请输入变更说明 (800字符内)',
                maxLength: 800,
                showCount: true,

                rows: 4
            }
        }
    }
})

enum ApplyChangeType {
    Change = 'change',
    Approve = 'approve',
}

const applyChangeApiMap = {
    brief: {
        [ApplyChangeType.Change]: getSummaryInfoForChangeApply,
        [ApplyChangeType.Approve]: getSummaryInfoForChangeApplyForApproval,
    },
    priceList: {
        [ApplyChangeType.Change]: getPriceCatalogForChangeApply,
        [ApplyChangeType.Approve]: getChangeApplyItemByApplyIdForApproval,
    },
    excutionArea: {
        [ApplyChangeType.Change]: getRegionScopeForChangeApply,
        [ApplyChangeType.Approve]: getRegionScopeForChangeApplyForApproval,
    },
    applyInfo: {
        [ApplyChangeType.Change]: getApplyInfoForChangeApply,
        [ApplyChangeType.Approve]: getApplyInfoForChangeApplyForApproval,
    },
    projectInfo: {
        [ApplyChangeType.Change]: getAssociatedProjectsForChangeApply,
        [ApplyChangeType.Approve]: getAssociatedProjectsForChangeApplyForApproval,
    }
}

// 需要检测字段
const requiredFormCheckKey: Record<string, Function> = {
    declarationType: (record: any) => {
        if (!record?.declarationType) {
            return false
        }
        return true
    },
    resourceCategory: (record: any) => {
        if (Number(record?.declarationType) === 4 && !record?.resourceCategory) {
            return false
        }
        return true
    },
    adjustPrice: (record: any) => {
        if (!record?.adjustPrice) {
            return false
        }
        return true
    },
}

const checkApplyChangeFormFn = (todoTask: any, priceList: any[]) => {
    const checkKeys = Object.keys(requiredFormCheckKey)
    const editKeysCheckMap = checkKeys.reduce<Record<string, Function>>((prev, cur) => {
        if (todoTask?.editableFieldTagsMap?.[cur]) {
            prev[cur] = requiredFormCheckKey[cur]
        }
        return prev
    }, {})

    const checkSuccess = priceList.every((i: any) => {
        // 删除不需要校验
        if (i.changeType === 3) {
            return true
        }
        // 校验其他字段
        return Object.keys(editKeysCheckMap).every((key) => editKeysCheckMap[key](i))
    })
    return checkSuccess
}

export {
    dict,
    detailsInfo,
    changeApplySchema,
    ApplyChangeType,
    applyChangeApiMap,
    checkApplyChangeFormFn
}

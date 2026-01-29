import DictHandler, {  STRUCTURE } from '@/utils/dict.handler'
import { Schema } from '@/components/form-render'
import dayjs from "dayjs"
import { getApplyInfo, getApprovalApplyInfo, getApprovalAssociatedProjects, getApprovalBrief, getApprovalgetChangeApplyList, getAssociatedProjects, getBrief, getChangeApplyList, getRegionScope, getApprovalRegionScope } from '@/api/finance/forecast/change-apply'

const dict = await DictHandler(`finance_forecast_quotation_status,finance_price_application_resource_category,finance_price_application_declaration_type,finance_forecast_quotation_scene_type,finance_forecast_quotation_region_scope_config,commodity_product_line_value,finance_price_application_contract_option,finance_forecast_quotation_applicant_type,finance_forecast_quotation_status,oppty_participation_mode,commodity_attribute,finance_price_application_change_apply_change_type,
    oppty_participation_mode,
    oppty_cross_regional_approval_result,
    contract_type,
    contract_terms_type,
    contract_price_type,
    finance_price_application_contract_record_operation,
    contract_payment_collection_condition,
    finance_forecast_quotation_declaration_type,
    finance_forecast_quotation_resource_category,
oppty_project_type,consult_order_delivery_status
    `, { structure: STRUCTURE.OBJECT_MAP })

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

const changeApplySchema = (isView: boolean): Schema => ({
    type: 'object',
    column: 1,
    displayType: 'row',
    labelWidth: 120,
    properties: {
        applicantName: {
            title: '申请人',
            type: 'string',
            readOnly: true,
            span: 12,
        },
        applicationTime: {
            title: '申请时间',
            type: 'string',
            readOnly: true,
            span: 12,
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

enum ApplyChangeType {
    View = 'view',
    Approve = 'approve',
}

const applyChangeApiMap = {
    brief: {
        [ApplyChangeType.View]: getBrief,
        [ApplyChangeType.Approve]: getApprovalBrief,
    },
    priceList: {
        [ApplyChangeType.View]: getChangeApplyList,
        [ApplyChangeType.Approve]: getApprovalgetChangeApplyList
    },
    excutionArea: {
        [ApplyChangeType.View]: getRegionScope,
        [ApplyChangeType.Approve]: getApprovalRegionScope
    },
    applyInfo: {
        [ApplyChangeType.View]: getApplyInfo,
        [ApplyChangeType.Approve]: getApprovalApplyInfo
    },
    projectInfo: {
        [ApplyChangeType.View]: getAssociatedProjects,
        [ApplyChangeType.Approve]: getApprovalAssociatedProjects
    },
}

export {
    dict,
    detailsInfo,
    changeApplySchema,
    ApplyChangeType,
    applyChangeApiMap,
    checkApplyChangeFormFn
}

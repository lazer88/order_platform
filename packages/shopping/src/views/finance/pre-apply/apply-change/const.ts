import { getDictDetails } from "@/utils/common"
import { ObjectMapStructure } from '@/utils/dict.handler'
import { Schema } from '@/components/form-render'

const dict = await getDictDetails(`
    finance_price_application_scene_type,finance_price_application_status,commodity_attribute,
    finance_price_application_modification_type,commodity_product_line_value,order_type,oppty_cross_regional_approval_result,
    oppty_project_type,contract_type,contract_terms_type,contract_price_type,contract_payment_collection_condition,
    finance_price_application_contract_option,contract_performance_clause_settlement_method,contract_terms_type,finance_price_application_declaration_type,
    finance_price_application_resource_category,finance_price_application_contract_record_operation,oppty_participation_mode,
    finance_price_application_change_apply_status,finance_price_application_change_apply_change_type
    `, false, ObjectMapStructure)

const detailsInfo = [
    { name: '价格编号', value: 'priceCode', type: 0 },
    { name: '所属人', value: 'ownerName', type: 1 },
    { name: '所属组织', value: 'ownerOrgName', type: 2 },
    { name: '申请方', value: 'applicantName', type: 2 },
    { name: '受理方', value: 'receiverCompanyName', type: 2 },
    { name: '产品线', value: 'productLineValue', type: 3 },
    { name: '开始时间', value: 'startTime', type: 4 },
    { name: '结束时间', value: 'endTime', type: 4 },
]

const changeApplySchema = (isView: boolean): Schema => ({
    type: 'object',
    column: 1,
    displayType: 'row',
    labelWidth: 120,
    properties: {
        ownerName: {
            title: '申请人',
            type: 'string',
            readOnly: true,
            span: 12,
        },
        applyTime: {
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

export {
    dict,
    detailsInfo,
    changeApplySchema
}

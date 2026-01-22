import { getDictDetails } from "@/utils/common"
import { ObjectMapStructure } from '@/utils/dict.handler'
import { Schema } from '@/components/form-render'

const dict = await getDictDetails(`
    finance_forecast_quotation_scene_type,finance_forecast_quotation_region_scope_config,commodity_product_line_value,finance_price_application_contract_option,finance_forecast_quotation_applicant_type,finance_forecast_quotation_status,oppty_participation_mode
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

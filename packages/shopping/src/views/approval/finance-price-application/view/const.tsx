import TitleBar from "@/components/title-bar"
import { getDictDetails } from "@/utils/common"
import { ObjectMapStructure } from '@/utils/dict.handler'
import { Tooltip } from '@shared/deps/antd'
import { WidgetProps } from '@shared/deps/form-render'

const dict = await getDictDetails(
    `
finance_price_application_status,finance_price_application_scene_type,commodity_product_line_value,
commodity_attribute,finance_price_application_modification_type,oppty_cross_regional_approval_result,
oppty_project_type,contract_type,contract_terms_type,contract_price_type,contract_payment_collection_condition,
finance_price_application_contract_option,contract_performance_clause_settlement_method,contract_terms_type,
finance_price_application_declaration_type,finance_price_application_resource_category,oppty_participation_mode,
finance_forecast_quotation_scene_type,finance_forecast_quotation_declaration_type,finance_forecast_quotation_resource_category
`,
    false,
    ObjectMapStructure
)

const detailsInfo = [
    { name: '创建人', value: 'createdByName', type: 1, len: 5 },
    { name: '申请方', value: 'applicantName', type: 2, len: 12 },
    { name: '受理方', value: 'receiverCompanyName', type: 2, len: 12 },
    { name: '所属人', value: 'ownerName', type: 1, len: 5 },
    { name: '创建时间', value: 'createdTime', type: 4 },
    { name: '申请时间', value: 'applicationTime', type: 4 },
    { name: '产品线', value: 'productLineValues', type: 3 }
]


export {
    dict,
    detailsInfo,
}

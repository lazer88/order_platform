import { getDictInfo } from "@/utils";
import { STRUCTURE } from "@/utils/dict.handler";
import { todoTaskType } from "@/views/approval/finance-price-application/view/interface";
import { MenuItemType } from "@shared/deps/antd";

const dictList = [
    'commodity_product_line_value',
    'finance_price_application_scene_type',
    'finance_price_application_declaration_type',
    'finance_price_application_status',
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
    'order_type',
    'finance_price_application_change_apply_status',
    'finance_price_application_change_apply_change_type',
    // 查看简要信息
    'finance_forecast_quotation_scene_type',
    'finance_forecast_quotation_applicant_type',
    'finance_file_classification',
    'finance_file_source',
    'finance_file_type',
    'finance_price_application_contract_option',
    'finance_file_classification',
    'commodity_product_line_value',
    'finance_forecast_quotation_region_scope_config',
    'finance_forecast_quotation_status',
    // 审批
    'commodity_attribute',
    'global_business_classification',
    'finance_forecast_quotation_commodity_source',
    'finance_forecast_quotation_declaration_type',
    'finance_forecast_quotation_resource_category',
    'finance_forecast_quotation_price_list_status',
    'finance_price_application_resource_category'
]

const dict: any = await getDictInfo(
    dictList.toString(),
    false,
    STRUCTURE.OBJECT_MAP
)

const menuBtnType: Record<string, MenuItemType> = {
    'default-price': { key: '1', label: '申请单价' },
    'default-standard': { key: '2', label: '基准价' },
}

const menuBtnFillType: Record<string, MenuItemType> = {
    declarationType: { key: '1', label: '申报类型' },
    resourceCategory: { key: '2', label: '资源品类' }
}

const getPreMenuBtnList = (sceneType: number, todoTask: Partial<todoTaskType>, natrue: number) => {
    const todoTaskTags = {
        adjustPrice: todoTask.editableFieldTags?.includes('adjustPrice'),
        applicationUnitPrice: todoTask.visibleFieldTags?.includes('applicationUnitPrice'),
        standardPrice: todoTask.visibleFieldTags?.includes('standardPrice'),
        declarationType: todoTask.editableFieldTags?.includes('declarationType'),
        resourceCategory: todoTask.editableFieldTags?.includes('resourceCategory'),
    }
    const menuBtnAdjust = [
        todoTaskTags.adjustPrice && todoTaskTags.applicationUnitPrice,
        todoTaskTags.adjustPrice && todoTaskTags.standardPrice,
    ]

    const menuBtnFill = [todoTaskTags.declarationType, todoTaskTags.resourceCategory]
    const menuBtnList: MenuItemType[] = []
    const menuBtnFillList: MenuItemType[] = []

    menuBtnAdjust.map((i: boolean | undefined, index: number) => {
        if (i) {
            menuBtnList.push(Object.values(menuBtnType)[index])
        }
    })

    menuBtnFill.map((i: boolean | undefined, index: number) => {
        if (i) {
            menuBtnFillList.push(Object.values(menuBtnFillType)[index])
        }
    })
    return { menuBtnList, menuBtnFillList }
}


export { dict, menuBtnType, menuBtnFillType, getPreMenuBtnList }
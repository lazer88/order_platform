import { ObjectMapStructure } from "@/utils/dict.handler"
import { getDictDetails } from '@/utils/common'

const keys = `finance_price_application_status,finance_price_application_scene_type,commodity_product_line_value,finance_price_application_import_scene_type,
    finance_price_application_extension_application_status,finance_price_application_advance_delivery_application_status,finance_price_application_extension_application_extension_mode`

const dict = await getDictDetails(keys, false, ObjectMapStructure)

enum ACTION {
    VIEW = '查看',
    APPROVE = '审批单',
    APPROVE_PROGRESS = '审批进度',
    SUBMIT = '提交',
    EDIT = '编辑',
    DELETE = '删除',
    LOOK_ESTIMATED_PRICE = '查看预估价',
    LOOK_OFFICIAL_PRICE = '查看正式价',
    EXTENSION_APPROVE = '申请延期',
    ADVANCE_SHIPMENT_APPROVE = '申请提前发货',
    PRICE_CENCEL = '取消'
}

enum EX_MODE {
    DAYS = '指定天数',
    DATE = '指定日期'
}

export { dict, ACTION, EX_MODE }

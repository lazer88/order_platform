import { ObjectMapStructure } from "@/utils/dict.handler"
import { getDictDetails } from '@/utils/common'

const keys = `finance_price_application_status,finance_price_application_scene_type,commodity_product_line_value,
    finance_price_application_extension_application_status,finance_price_application_advance_delivery_application_status,finance_price_application_extension_application_extension_mode`

const dict = await getDictDetails(keys, false, ObjectMapStructure)

export { dict }
import { DictHandler } from '@/utils'
import { ObjectMapStructure } from '@/utils/dict.handler'

const keys = `order_warehouse_info,order_delivery_status,order_delivery_plan_item_status,order_delivery_type,commodity_price_type`
const dict = await DictHandler(keys, { structure: ObjectMapStructure })

const WAREHOUSE_INFO = dict.map.order_warehouse_info?.map(e => ({
	label: `${e.value}-${e.label}`,
	value: e.value
}))

const WAREHOUSE_INFO_MAP = WAREHOUSE_INFO?.reduce<Record<string, string>>((acc, cur) => {
	acc[cur.value ?? ''] = cur.label
	return acc
}, {})

export { dict, WAREHOUSE_INFO, WAREHOUSE_INFO_MAP }

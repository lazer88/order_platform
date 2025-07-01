import { getDictDetails, ObjectMapStructure } from '@/utils/dict.handler'
import { DELIVERY_CONFIG } from '@/views/send-out-goods/redelivery-application/create/config'

const dict = await getDictDetails(`order_delivery_type,order_delivery_method`, false, ObjectMapStructure)

//  判断配置的配送类型是否存在零担配送方式
const existValue = (obj: Record<string, string[]>, keys: string[], value: string) => {
	for (const key of keys) {
		if (obj[key] && obj[key].includes(value)) {
			return true
		}
	}
	return false
}

const LESS_THAN_NAME = '零担'

//  可改发的配送类型
const REDELIVERY_OPTIONS_ALL = ['1', '2', '3']

//  配置的改发的配送类型
const REDELIVERY_OPTIONS = dict.map?.order_delivery_type
	.map((j: { value: string; label: string }) => {
		return { key: j.value, label: j.label }
	})
	.filter(
		(i: { key: string }) =>
			REDELIVERY_OPTIONS_ALL.includes(i.key ?? '') && DELIVERY_CONFIG?.deliveryTypeList?.includes(i.key ?? '')
	)

const REDELIVERY_OPTIONS_KYES = REDELIVERY_OPTIONS.map((i: { key: string }) => i.key)

//  零担改发选项
const LESS_THAN_OPTIONS = existValue(DELIVERY_CONFIG?.deliveryTypeMethodMap ?? {}, REDELIVERY_OPTIONS_KYES, '3')
	? [{ label: LESS_THAN_NAME, key: (REDELIVERY_OPTIONS_KYES.length + 1).toString() }]
	: []

const DELIVERY_CHANGE_OPTIONS = [...REDELIVERY_OPTIONS, ...LESS_THAN_OPTIONS]

export { DELIVERY_CHANGE_OPTIONS, LESS_THAN_NAME }

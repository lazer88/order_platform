// import { InternalRuleItem } from 'async-validator'
import { RuleItem } from '@/components/form-render'
import store from '@/store'
import type { Rule } from '@shared/deps/antd'
import { getTreesFromUsageScenario } from '@/api/request'

const n = `0-9`

const w = `a-zA-Z`

const half = `${n}${w}\u0021-\u002f\u003a-\u0040\u005b-\u0060\u007b-\u007e\u00b0\u00b4\u00b7\u2014\u2018\u2019\u2026\u2103`

const cn = `\u3400-\u4dbf\u4E00-\u9FFF`

const full = `${cn}\uff01-\uff65\u3001-\u3011“”¥。￠￡￢￣￤￥￦￨￭￮'ﾞﾟￚￜ℃㎡³`

// 希腊字母
const ga = `\u0391-\u03a1\u03a3-\u03a9\u03b1-\u03c9`
// 罗马字母
const lm = `ⅠⅡⅢⅣⅤⅥⅦⅧⅨⅩⅪⅫⅰⅱⅲⅳⅴⅵⅶⅷⅸⅹ`

const all = `${half}${full}${ga}${lm}`

const REG_EXP: Record<string, RegExp> = {
	1: /^1[3-9]\d{9}$/, // 手机号,粗略检查、号段存在变更
	2: /^(?:(?:\d{3}-)?\d{8}|^(?:\d{4}-)?\d{7,8})(?:-\d+)?$/, // 固话
	3: new RegExp(`[^${half}]`), // 半角（不包含空格）
	4: new RegExp(`[^${cn}]`), // 中文
	5: new RegExp(`[^${full}]`), // 全角
	6: new RegExp(`[^${all}]`), // 半角 + 全角 + 希腊字母（不包含空格）
	7: new RegExp(`(?:^[${all}]+?(?:[${all}\n\u0020\u3000]+[${all}])?$)`), // 半角 + 全角 + 希腊字母（中间允许空格）
	8: /^[1-9]\d{5}(?:18|19|20)\d{2}(?:0[1-9]|10|11|12)(?:0[1-9]|[1-2]\d|30|31)\d{3}[\dXx]$/,
	9: /^[京津沪渝冀豫云辽黑湘皖鲁新苏浙赣鄂桂甘晋蒙陕吉闽贵粤青藏川宁琼使领][A-HJ-NP-Z][A-HJ-NP-Z0-9]{4,5}[A-HJ-NP-Z0-9挂学警港澳]$/, // 车牌号
	10: /^[1-9]\d{5}(?:18|19|20)\d{2}(?:0[1-9]|10|11|12)(?:0[1-9]|[1-2]\d|30|31)\d{3}[\dXx]$/ // 身份证
}

const CN_RULES = [
	{
		validator: async (_: any, value: string) => {
			if (value && !REG_EXP[7].test(value)) {
				throw new Error(`请输入中文、大小写字母、数字、标点符号或特殊符号！`)
			}
		}
	}
]

const CN_RULES_BOOLEAN: RuleItem[] = [
	{
		validator: (_, value) => {
			return !(value && !REG_EXP[7].test(value))
		},
		message: '请输入中文、大小写字母、数字、标点符号或特殊符号！'
	}
]

const RULES = {
	DEFAULT: (key: number, message: string) => ({
		validator: async (_: Rule, value: string) => {
			if (value && !REG_EXP[key].test(value)) {
				throw new Error(message)
			}
		}
	}),
	BOOLEAN: (key: number, message: string): RuleItem => ({
		// 根据 key 的类型，判断 value 是否符合正则
		validator: (rule, value: string) => {
			return !(value && !REG_EXP[key].test(value))
		},
		message
	})
}

const CN_MSG = '请输入中文、大小写字母、数字、标点符号或特殊符号！'

const CN_DEFAULT: Rule[] = [RULES.DEFAULT(7, CN_MSG)]

const CN_BOOLEAN: RuleItem[] = [RULES.BOOLEAN(7, CN_MSG)]

const pagination = { page: 1, size: 20 }

const tenantId = '4'

const space = {
	size: 16
}

const { VITE_SYSTEM_URL_CRM, VITE_SYSTEM_URL_ORDER, VITE_CONTEXT_PATH = '' } = import.meta.env
const SYSTEM_URL_MAP = {
	crm: `${VITE_SYSTEM_URL_CRM}${VITE_CONTEXT_PATH}`,
	orderMall: `${VITE_SYSTEM_URL_ORDER}${VITE_CONTEXT_PATH}`,
	oms: `${VITE_SYSTEM_URL_ORDER}${VITE_CONTEXT_PATH}/admin`
}

export { BASE_PATH, ADMIN_BASE_PATH, toPath, toAdminPath, stripPath, stripAdminPath } from '@shared/src/utils/path'
export { storageKey, clearShoppingStorage, clearAppLocalStorage, clearAppSessionStorage, useAppLocalStorageState } from '@shared/src/utils/storage'

export {
	REG_EXP,
	RULES,
	CN_RULES,
	CN_RULES_BOOLEAN,
	CN_DEFAULT,
	CN_BOOLEAN,
	pagination,
	tenantId,
	space,
	SYSTEM_URL_MAP
}

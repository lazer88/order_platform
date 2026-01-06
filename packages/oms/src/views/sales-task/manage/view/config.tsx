import DictHandler, { STRUCTURE } from '@/utils/dict.handler'

const DICT_KEYS = `sales_quota_sales_company,sales_quota_status,sales_quota_detail_status`
const dict = await DictHandler(DICT_KEYS, { structure: STRUCTURE.OBJECT })

enum TASK_TEMPLATE_TYPE {
	PERIODICITY = 1, // 定期任务
	INDICATORS = 2 // 指标
}

export { dict, TASK_TEMPLATE_TYPE }

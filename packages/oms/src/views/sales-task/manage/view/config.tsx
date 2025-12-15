import DictHandler, { STRUCTURE } from '@/utils/dict.handler'

const DICT_KEYS = `sales_task_channel,sales_task_status,sales_task_detail_status`
const dict = await DictHandler(DICT_KEYS, { structure: STRUCTURE.OBJECT })

export { dict }

import { Schema } from '@/components/form-render'
import { ColumnsType } from '@shared/deps/antd'
import { Columns } from './interface'
import { DictHandler } from '@/utils'
import { Popover, Space, Typography } from '@shared/deps/antd'
import _ from '@shared/deps/lodash'
import dayjs from '@shared/deps/dayjs'
import { ObjectMapStructure } from '@/utils/dict.handler'
import AuthWrapper from '@/components/auth-wrapper'
import { User } from '@/store/features/counter'

const dict = await DictHandler(
	'consult_order_delivery_type,consult_order_delivery_status,oppty_project_status,consult_product_type,commodity_manual_entry_category_type',
	{
		structure: ObjectMapStructure
	}
)
export const PARTICIPATIONMODEMAP: Record<number, { label: string; value: number }> = {
	1: {
		value: 1,
		label: '总部直签'
	},
	2: {
		value: 2,
		label: '总部代签'
	},
	3: {
		value: 3,
		label: '总部直签工程商'
	},
	4: {
		value: 4,
		label: '销售公司直接操作'
	}
}
//  工程项目进展
export const processList: { label: string; value: number }[] = [
	{ label: '土建中', value: 1 },
	{ label: '土建完成', value: 2 },
	{ label: '初步沟通', value: 3 },
	{ label: '工程方案设计', value: 4 },
	{ label: '投标文件制作', value: 5 },
	{ label: '合同签订', value: 6 },
	{ label: '订单供货', value: 7 },
	{ label: '安装调试', value: 8 },
	{ label: '财务决算', value: 9 },
	{ label: '丢单', value: 10 },
	{ label: '项目完结', value: 11 },
	{ label: '投标结果跟进', value: 12 },
	{ label: '战略项目执行中', value: 13 },
	{ label: '项目质保', value: 14 },
	{ label: '项目收尾', value: 15 },
	{ label: '暂停', value: 16 },
	{ label: '关闭', value: 17 },
	{ label: '取消', value: 18 }
]

export const projectProgessDict: Record<number | string, string> = {
	1: '土建中',
	2: '土建完成',
	3: '初步沟通',
	4: '工程方案设计',
	5: '投标文件制作',
	6: '合同签订',
	7: '订单供货',
	8: '安装调试',
	9: '财务决算',
	10: '丢单',
	11: '项目完结',
	12: '投标结果跟进',
	13: '战略项目执行中',
	14: '项目质保',
	15: '项目收尾',
	16: '暂停',
	17: '关闭',
	18: '取消'
}

const pagination = { page: 1, size: 10 }

const CONSULT_PERMISSION_PREFIX = '/consult/consult-order/futures'
const CONSULT_PERMISSION_PREFIX_ERLEI = '/consult/erlei-order'

export const getConsultPermission = (prefix: string) => {
	let prefix_path = ''
	if (prefix === 'futures') {
		prefix_path = CONSULT_PERMISSION_PREFIX
	} else if (prefix === 'erlei') {
		prefix_path = CONSULT_PERMISSION_PREFIX_ERLEI
	}
	const CONSULT_ORDER_PERMISSION = {
		// 查看
		CHECK: `${prefix_path}/see`,
		// 审批
		APPROVAL: `${prefix_path}/approval`,
		// 接单
		RECEIVE: `${prefix_path}/receive`,
		// 录入
		INPUT: `${prefix_path}/input`,
		// 调整价格
		ADJUST: `${prefix_path}/adjust`,
		// 申请成品码
		APPLY: `${prefix_path}/apply`,
		// 指派他人接单
		ASSGIN: `${prefix_path}/assgin`,
		// 驳回
		REJECT: `${prefix_path}/reject`,
	}
	return CONSULT_ORDER_PERMISSION
}


export { pagination }

import { RULES } from '@/const'
import { checkIdCard, inputLimitedReg } from '@/utils/common'

const getCommonRules = (title: string) => {
	const commonRules = [
		{
			required: true,
			message: `请输入${title}!`
		}
	]
	return commonRules
}

const nameRules = [
	{
		validator: async (_: any, value: string) => {
			if (value && inputLimitedReg(11).test(value)) {
				throw new Error('请输入中英文')
			} else if (value?.length > 10) {
				throw new Error('最多10个字符')
			}
			return true
		}
	}
]
const phoneRules = [
	{
		validator: async (_: any, value: string) => {
			if (value && !inputLimitedReg(3).test(value)) {
				throw new Error('请输入正确的电话')
			}
		}
	}
]
const identRules = [
	{
		validator: async (_: any, value: string) => {
			if (value && !checkIdCard(value.toString())) {
				throw new Error('请输入正确的身份证号码')
			}
		}
	}
]

const getRules = (dataIndex: string, title: string) => {
	const rulesObj: Record<string, any> = {
		consigneeName: [...nameRules, ...getCommonRules(title)],
		consigneePhoneNumber: [...phoneRules, ...getCommonRules(title)],
		idCardNumber: [...identRules, ...getCommonRules(title)],
		licensePlateNumber: [RULES.DEFAULT(9, '请输入车牌号'), ...getCommonRules(title)],
		detailAddress: []
	}
	return rulesObj[dataIndex]
}

export { getRules }

import { getCompanyLimitApprovalCenterInfo, getProjectLimitApprovalCenterInfo } from '@/api/finance/limit-application'
import { TEXT_INFO_FCP } from '@/components/descriptions'
import { fileDownload } from '@/views/finance/limit-application/see-info/config'
import { IResponseData } from '@/interface/api'
import { DictHandler } from '@/utils/common'
import { STRUCTURE } from '@/utils/dict.handler'

enum LIMIT_TYPE {
	PROJECT = 'finance_credit_limit_project_submit',
	COMPANY = 'finance_credit_limit_corporate_submit'
}

const LIMIT_TYPE_TO_TABS: Record<string, string> = {
	[LIMIT_TYPE.PROJECT]: 'project',
	[LIMIT_TYPE.COMPANY]: 'company'
}

const LIMIT_TITLE: Record<string, string> = {
	[LIMIT_TYPE.COMPANY]: '公司',
	[LIMIT_TYPE.PROJECT]: '项目'
}

const keys = 'finance_wallet_account_type,finance_credit_limit_application_type'
const dict = await DictHandler(keys, { structure: STRUCTURE.OBJECT })

const schema: (config: { type: string; id: number }) => TEXT_INFO_FCP['schema'] = config => {
	const { type, id } = config
	const isCompany = type === LIMIT_TYPE.COMPANY
	return {
		title2: {
			title: '申请信息',
			widget: 'title',
			span: 24,
			titleHide: true
		},
		customerName: {
			title: '客户名称',
			span: 24
		},
		contractName: {
			title: '合同名称',
			hide: isCompany
		},
		contractNo: {
			title: '合同编号',
			hide: isCompany
		},
		contractDeviceTotalPrice: {
			title: '合同设备总价(元)',
			widget: 'price',
			hide: isCompany
		},
		accountType: {
			title: '账户名称',
			render: value => {
				return dict.finance_wallet_account_type?.[value] ?? '--'
			}
		},
		applicationType: {
			title: '申请类型',
			render: value => {
				return dict.finance_credit_limit_application_type?.[value] ?? '--'
			}
		},
		applicationLimit: {
			title: '申请额度(元)',
			widget: 'price'
		},
		applicationReason: {
			title: '申请原因',
			span: 24
		},
		file: {
			title: '附件',
			widget: 'file',
			props: {
				download: true,
				onDownload: ({ id: fileId, name: fileName }: { id: number; name: string }) => {
					fileDownload({ tabs: LIMIT_TYPE_TO_TABS[type], id, fileId, fileName })
				}
			}
		},
		title3: {
			title: '项目信息',
			widget: 'title',
			span: 24,
			titleHide: true,
			hide: isCompany
		},
		opptyName: {
			title: '商机名称',
			hide: isCompany
		},
		opptyCode: {
			title: '商机编号',
			span: 16,
			hide: isCompany
		},
		projectName: {
			title: '项目名称',
			hide: isCompany
		},
		projectCode: {
			title: '项目编号',
			hide: isCompany
		}
	}
}

const limitApproval: Record<string, (id: string | number) => Promise<IResponseData<any>>> = {
	[LIMIT_TYPE.PROJECT]: getProjectLimitApprovalCenterInfo,
	[LIMIT_TYPE.COMPANY]: getCompanyLimitApprovalCenterInfo
}

export { LIMIT_TITLE, schema, limitApproval }

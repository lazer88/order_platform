import {
	getCompanyLimitApprovalCenterInfo,
	getCompanyLimitFileDownload,
	getProjectLimitApprovalCenterInfo,
	getProjectLimitFileDownload
} from '@/api/approval/finance-credit-limit'
import { TEXT_INFO_FCP } from '@/components/descriptions'
import { IResponseData } from '@/interface/api'
import { DictHandler, downloadFileFromStream } from '@/utils'
import { DownloadConfig } from './interface'

enum KEY {
	PROJECT = 'finance_credit_limit_project_submit',
	COMPANY = 'finance_credit_limit_corporate_submit'
}

const key = `finance_credit_limit_application_status,finance_credit_limit_application_type,finance_credit_limit_handle_status,finance_wallet_account_type`
const dict = await DictHandler(key, { valueToNumber: true })

const limitDownload: Record<string, (data: object) => Promise<IResponseData<any>>> = {
	[KEY.PROJECT]: getProjectLimitFileDownload,
	[KEY.COMPANY]: getCompanyLimitFileDownload
}

const fileDownload = (config: DownloadConfig) => {
	const { tabs, id, fileId, fileName } = config
	const params = {
		id,
		fileId
	}
	limitDownload[tabs](params).then(({ data }) => {
		downloadFileFromStream(data, fileName ?? '')
	})
}

// 简要信息
const DETAIL_LIST = [
	{ name: '申请人', value: 'createdByName', type: 1 },
	{ name: '申请时间', value: 'createdTime', type: 4 }
]

const schema: (config: { id: number; processKey: string }) => TEXT_INFO_FCP['schema'] = config => {
	const { id, processKey } = config
	const isProject = processKey.includes('project')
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
			hide: !isProject
		},
		contractNo: {
			title: '合同编号',
			hide: !isProject
		},
		contractDeviceTotalPrice: {
			title: '合同设备总价(元)',
			widget: 'price',
			hide: !isProject
		},
		accountType: {
			title: '账户名称',
			render: value => {
				const { label } = dict?.finance_wallet_account_type?.find(e => e.value === value) || {}
				return label ?? '--'
			}
		},
		applicationType: {
			title: '申请类型',
			render: value => {
				const { label } = dict?.finance_credit_limit_application_type?.find(e => e.value === value) || {}
				return label ?? '--'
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
					fileDownload({ tabs: processKey, id, fileId, fileName })
				}
			}
		},
		title3: {
			title: '项目信息',
			widget: 'title',
			span: 24,
			titleHide: true,
			hide: !isProject
		},
		opptyName: {
			title: '商机名称',
			hide: !isProject
		},
		opptyCode: {
			title: '商机编号',
			span: 16,
			hide: !isProject
		},
		projectName: {
			title: '项目名称',
			hide: !isProject
		},
		projectCode: {
			title: '项目编号',
			hide: !isProject
		}
	}
}

const limitApproval: Record<string, (id: string) => Promise<IResponseData<any>>> = {
	[KEY.PROJECT]: getProjectLimitApprovalCenterInfo,
	[KEY.COMPANY]: getCompanyLimitApprovalCenterInfo
}

const TITLE_ENUM: Record<string, string> = {
	[KEY.PROJECT]: '项目额度申请',
	[KEY.COMPANY]: '公司额度申请'
}

export { dict, DETAIL_LIST, fileDownload, schema, limitApproval, TITLE_ENUM, KEY }

import { getCompanyLimitApprovalInfoV2, getProjectLimitApprovalInfoV2 } from '@/api/finance/limit-application'
import { TEXT_INFO_FCP } from '@/components/descriptions'
import { fileDownload } from '../../see-info/config'
import { dict } from '../../config'
import { IResponseData } from '@/interface/api'

const schema: (config: { type: string; id: number; download: boolean }) => TEXT_INFO_FCP['schema'] = config => {
	const { type, id, download } = config
	return {
		// title1: {
		// 	title: '基本信息',
		// 	widget: 'title',
		// 	span: 24,
		// 	titleHide: true
		// },
		// createdByName: {
		// 	title: '申请人'
		// },
		// createdTime: {
		// 	title: '申请时间',
		// 	widget: 'date'
		// },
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
			hide: type !== 'project'
		},
		contractNo: {
			title: '合同编号',
			hide: type !== 'project'
		},
		contractDeviceTotalPrice: {
			title: '合同设备总价(元)',
			widget: 'price',
			hide: type !== 'project'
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
					fileDownload({ tabs: type, id, fileId, fileName })
				}
			}
		},
		title3: {
			title: '项目信息',
			widget: 'title',
			span: 24,
			titleHide: true,
			hide: type !== 'project'
		},
		opptyName: {
			title: '商机名称',
			hide: type !== 'project'
		},
		opptyCode: {
			title: '商机编号',
			span: 16,
			hide: type !== 'project'
		},
		projectName: {
			title: '项目名称',
			hide: type !== 'project'
		},
		projectCode: {
			title: '项目编号',
			hide: type !== 'project'
		}
	}
}

const limitApproval: Record<string, (id: number) => Promise<IResponseData<any>>> = {
	project: getProjectLimitApprovalInfoV2,
	company: getCompanyLimitApprovalInfoV2
}

export { schema, limitApproval }

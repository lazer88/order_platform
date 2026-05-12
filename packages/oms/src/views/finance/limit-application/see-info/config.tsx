import { getCompanyLimitInfoV2, getProjectLimitInfo, getProjectLimitInfoV2 } from '@/api/finance/limit-application'
import { AxiosResponse } from 'axios'
import { TEXT_INFO_FCP } from '@/components/descriptions'
import { dict, fileDownload } from '../config'
import { IResponseData } from '@/interface/api'
import { Schema } from '@/components/form-render'

const schema: (config: { tabs: string; id: number }) => Schema = config => {
	const { tabs, id } = config
	const isCompany = tabs !== 'project'
	return {
		type: 'object',
		displayType: 'row',
		labelCol: 7,
		fieldCol: 17,
		properties: {
			title1: {
				widget: 'titleBar',
				props: {
					label: '申请信息'
				}
			},
			receiverName: {
				type: 'string',
				title: '受理方',
				disabled: true
			},
			contractName: {
				type: 'string',
				title: '合同名称',
				disabled: true,
				hidden: isCompany
			},
			contractNo: {
				type: 'string',
				title: '合同编号',
				disabled: true,
				hidden: isCompany
			},
			contractDeviceTotalPrice: {
				type: 'string',
				title: '合同设备总价(元)',
				disabled: true,
				hidden: isCompany,
				props: {
					prefix: '¥'
				}
			},
			customerName: {
				type: 'string',
				title: '客户名称',
				disabled: true
			},
			accountType: {
				type: 'number',
				title: '账户名称',
				widget: 'select',
				disabled: true,
				props: {
					options: dict?.finance_wallet_account_type
				}
			},
			applicationType: {
				type: 'number',
				title: '申请类型',
				widget: 'radio',
				disabled: true,
				props: {
					options: dict?.finance_credit_limit_application_type
				}
			},
			applicationLimit: {
				type: 'string',
				title: '申请额度(元)',
				disabled: true,
				props: {
					prefix: '¥'
				}
			},
			applicationReason: {
				type: 'string',
				title: '申请原因',
				placeholder: '申请原因',
				disabled: true
			},
			file: {
				title: '附件',
				widget: 'inlineUpload',
				disabled: true,
				props: {
					download: true,
					onDownload: ({ id: fileId, name: fileName }: { id: number; name: string }) => {
						fileDownload({ tabs, id, fileId, fileName })
					}
				}
			},
			title2: {
				widget: 'titleBar',
				hidden: isCompany,
				props: {
					label: '项目信息',
					style: {
						marginTop: 32
					}
				}
			},
			opptyCode: {
				type: 'string',
				title: '商机编号',
				readOnly: true,
				hidden: isCompany,
				className: 'read-only'
			},
			opptyName: {
				type: 'string',
				title: '商机名称',
				readOnly: true,
				hidden: isCompany,
				className: 'read-only'
			},
			projectCode: {
				type: 'string',
				title: '项目编号',
				readOnly: true,
				hidden: isCompany,
				className: 'read-only'
			},
			projectName: {
				type: 'string',
				title: '项目名称',
				readOnly: true,
				hidden: isCompany,
				className: 'read-only'
			}
		}
	}
}

const limitInfo: Record<string, (id: number) => Promise<IResponseData<any>>> = {
	project: getProjectLimitInfoV2,
	company: getCompanyLimitInfoV2
}

export { schema, fileDownload, limitInfo }

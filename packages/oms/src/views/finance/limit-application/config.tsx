import { ChangeEvent } from '@shared/deps/react'
import { ColumnsType } from '@shared/deps/antd'
import { Schema } from '@/components/form-render'
import { formatTime, toPrice, DictHandler } from '@/utils/common'
import { Columns, ColumnsConfig } from './interface'
import { CN_BOOLEAN } from '@/const'
import { getCompanyLimitPage, getProjectLimitPage, setCompanyLimitUpdateV2 } from '@/api/finance/limit-application'
import { Popover, Typography } from '@shared/deps/antd'
import {
	getCompanyLimitFileDownload,
	getProjectLimitFileDownload,
	setProjectLimitUpdateV2
} from '@/api/finance/limit-application'
import { downloadFileFromStream } from '@/utils/common'
import themeConfigToken from '@/const/theme-config-token'
import { IResponseData } from '@/interface/api'

interface DownloadConfig {
	tabs: string
	id: number
	fileId: number
	fileName: string
}

const limitDownload: Record<string, (data: object) => Promise<IResponseData<any>>> = {
	project: getProjectLimitFileDownload,
	company: getCompanyLimitFileDownload
}

const setLimitUpdate: Record<string, (id: number) => Promise<IResponseData<any>>> = {
	project: setProjectLimitUpdateV2,
	company: setCompanyLimitUpdateV2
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

const key = `finance_credit_limit_application_status,finance_credit_limit_application_type,finance_credit_limit_handle_status,finance_wallet_account_type`

const dict = await DictHandler(key, { valueToNumber: true })

const properties: (tabs: string) => Schema = tabs => ({
	applicationStatusList: {
		type: 'string',
		title: '申请状态',
		placeholder: '请选择申请状态',
		widget: 'select',
		hidden: '{{ formData.createdByNameAllLike }}',
		props: {
			allowClear: true,
			
			mode: 'multiple',
			optionFilterProp: 'label',
			maxTagCount: 'responsive',
			options: dict?.finance_credit_limit_application_status
		}
	},
	// handleStatus: {
	// 	type: 'string',
	// 	title: '处理状态',
	// 	placeholder: '请选择处理状态',
	// 	widget: 'select',
	// 	props: {
	// 		allowClear: true,
	// 		options: dict?.finance_credit_limit_handle_status?.map((e: { value: string }) => ({
	// 			...e,
	// 			value: parseInt(e.value)
	// 		}))
	// 	}
	// },
	createdByNameAllLike: {
		type: 'string',
		title: '申请人',
		placeholder: '请输入申请人',
		rules: CN_BOOLEAN,
		props: {
			allowClear: true,
			maxLength: 30
		}
	},
	customerNameAllLike: {
		type: 'string',
		title: '客户名称',
		placeholder: '请输入客户名称',
		hidden: tabs !== 'project',
		rules: CN_BOOLEAN,
		props: {
			allowClear: true,
			maxLength: 30
		}
	},
	contractNoAllLike: {
		type: 'string',
		title: '合同编号',
		placeholder: '请输入合同编号',
		hidden: tabs !== 'project',
		props: {
			allowClear: true,
			maxLength: 30,
			onInput: (e: ChangeEvent<HTMLInputElement>) => {
				e.target.value = e.target.value.replace(/[^\da-zA-Z-]/g, '').replace(/(--)/g, '-')
				return e
			}
		}
	},
	contractNameAllLike: {
		type: 'string',
		title: '合同名称',
		placeholder: '请输入合同名称',
		hidden: tabs !== 'project',
		rules: CN_BOOLEAN,
		props: {
			allowClear: true,
			maxLength: 30
		}
	}
})

const { colorLink, colorError, colorSuccess } = themeConfigToken
const applicationStateColor: Record<string, string> = {
	22: colorLink,
	23: colorError,
	24: colorSuccess
}

const columns = (config: ColumnsConfig) => {
	const { tabs, Operate } = config
	const list: ColumnsType<Columns> = [
		{
			width: 60,
			title: '序号',
			align: 'center',
			render: (value, obj, index) => index + 1
		},
		{
			width: 160,
			title: '操作',
			dataIndex: 'actionList',
			render: (value, obj) => {
				return <Operate tabKey={tabs} {...obj} />
			}
		},
		{
			width: 130,
			title: '申请状态',
			dataIndex: 'applicationStatus',
			render: (applicationStatus, record) => {
				const { processInstanceName } = record ?? {}
				const { label } =
					dict?.finance_credit_limit_application_status?.find(({ value }) => applicationStatus === value) ||
					{}
				return (
					<>
						<div style={{ fontWeight: 'bold', color: applicationStateColor[applicationStatus] }}>
							{label}
						</div>
						{processInstanceName && (
							<Typography.Text type="secondary">({processInstanceName})</Typography.Text>
						)}
					</>
				)
			}
		},
		{
			title: '客户名称',
			dataIndex: 'customerName',
			key: 'customerName',
			ellipsis: true,
			render: value => (
				<Popover content={value} placement="topLeft">
					{value}
				</Popover>
			)
		},
		{
			width: 120,
			title: '账户名称',
			dataIndex: 'accountType',
			render: accountType => {
				const { label } = dict?.finance_wallet_account_type?.find(({ value }) => accountType === value) || {}
				return <span>{label}</span>
			}
		},
		{
			title: '关联合同',
			dataIndex: 'contract',
			key: 'contract',
			ellipsis: true,
			render: (value, obj) => {
				return (
					<Popover content={`(${obj.contractNo})${obj.contractName}`} placement="topLeft">
						({obj.contractNo}){obj.contractName}
					</Popover>
				)
			}
		},
		{
			width: 90,
			title: '申请类型',
			dataIndex: 'applicationType',
			render: applicationType => {
				const { label } =
					dict?.finance_credit_limit_application_type?.find(({ value }) => applicationType === value) || {}
				return <span>{label}</span>
			}
		},
		{
			width: tabs === 'project' ? 180 : void 0,
			title: '申请额度(元)',
			dataIndex: 'applicationLimit',
			align: 'right',
			render: value => {
				return <span style={{ color: '#f59a23' }}>¥ {toPrice(value)}</span>
			}
		},
		// {
		// 	width: 90,
		// 	title: '处理状态',
		// 	dataIndex: 'handleStatus',
		// 	render: value => {
		// 		const { label } =
		// 			dict?.finance_credit_limit_handle_status?.find(
		// 				(e: { value: string }) => parseInt(e.value) === value
		// 			) || {}
		// 		return <span style={{ fontWeight: 'bold', color: handleStatusColor[value] }}>{label}</span>
		// 	}
		// },
		{
			title: '申请人',
			dataIndex: 'createdByName',
			ellipsis: true,
			render: value => (
				<Popover content={value} placement="topLeft">
					{value}
				</Popover>
			)
		},
		{
			width: tabs === 'project' ? 180 : void 0,
			title: '申请时间',
			dataIndex: 'createdTime',
			sorter: (a, b) => a.createdTime - b.createdTime,
			render: value => {
				return formatTime(value)
			}
		}
	]
	return list.filter(e =>
		tabs !== 'project' ? !['customerName', 'contract'].includes(e.key?.toString() || '') : true
	)
}

const limitPage: Record<string, (data: object) => Promise<IResponseData<any>>> = {
	project: getProjectLimitPage,
	company: getCompanyLimitPage
}

export { setLimitUpdate, fileDownload, dict, properties, columns, limitPage }

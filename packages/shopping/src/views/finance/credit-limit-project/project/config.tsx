import AuthWrapper from '@/components/auth-wrapper'
import { Schema } from '@/components/form-render'
import { toPrice } from '@/utils/common'
import { Popover, Space, Tooltip, Typography} from '@shared/deps/antd'
import { ColumnsType } from '@shared/deps/antd'
import dayjs from '@shared/deps/dayjs'
import { ApplicationStatusColor, handleStatusColor } from '../../credit-limit/config'

export type LocationState = {
	search: object
	pagination: object
}

export type TabState = {
	loading: boolean
	data: any[]
	total: number
}

// 搜索表单
export const searchSchema = (dict: any): Schema => {
	return {
        applicationStatusList: {
            type: 'array',
            title: '申请状态',
            placeholder: '请选择申请状态',
            widget: 'select',
            props: {
                mode: 'multiple',
                allowClear: true,
                options: dict?.map?.finance_credit_limit_application_status
            }
        },
        // handleStatus: {
        // 	type: 'string',
        // 	title: '处理状态',
        // 	placeholder: '请选择处理状态',
        // 	widget: 'select',
        // 	props: {
        // 		allowClear: true,
        // 		options: dict?.map?.finance_credit_limit_handle_status
        // 	}
        // },
        createdByNameAllLike: {
            type: 'string',
            title: '申请人',
            placeholder: '请输入申请人',
            widget: 'input',
            max: 100,
            props: {
                allowClear: true
            }
        },
        customerNameAllLike: {
            type: 'string',
            title: '客户名称',
            placeholder: '请输入客户名称',
            widget: 'input',
            max: 100,
            props: {
                allowClear: true
            }
        },
        contractNoAllLike: {
            type: 'string',
            title: '合同编号',
            placeholder: '请输入合同编号',
            widget: 'input',
            max: 100,
            props: {
                allowClear: true
            }
        },
        contractNameAllLike: {
            type: 'string',
            title: '合同名称',
            placeholder: '请输入合同名称',
            widget: 'input',
            max: 100,
            props: {
                allowClear: true
            }
        }
    }
}

// 表格
export const tabColumns = (toApproval: (record: any) => void, editAndSee: Function, dict: any, update: Function): ColumnsType<any> => {
	return [
		{
			title: '序号',
			dataIndex: 'index',
			width: 80,
			render: (_, __, i) => i + 1
		},
		{
			title: '操作',
			width: 180,
			dataIndex: 'operations',
			render: (_, record) => {
				return (
					<Space size="middle">
						{record.actionList?.includes('查看') && (
							<AuthWrapper permissionId={PROJECT_CREDIT_LIMIT_PERMISSION.SEE}>
								<Typography.Link onClick={() => editAndSee(record, 1)}>查看</Typography.Link>
							</AuthWrapper>
						)}

						{record.actionList?.includes('编辑') && (
							<AuthWrapper permissionId={PROJECT_CREDIT_LIMIT_PERMISSION.EDIT}>
								<Typography.Link onClick={() => editAndSee(record, 2)} style={{ marginRight: 8 }}>
									编辑
								</Typography.Link>
							</AuthWrapper>
						)}
						{record.actionList?.includes('审批单') && (
							<AuthWrapper permissionId={PROJECT_CREDIT_LIMIT_PERMISSION.APPROVE}>
								<Typography.Link onClick={() => toApproval(record)} style={{ marginRight: 8 }}>
									审批单
								</Typography.Link>
							</AuthWrapper>
						)}
                        {record.actionList?.includes('更新') && (
							<AuthWrapper permissionId={PROJECT_CREDIT_LIMIT_PERMISSION.UPDATE}>
								<Typography.Link onClick={() => update(record)} style={{ marginRight: 8 }}>
									更新
								</Typography.Link>
							</AuthWrapper>
						)}
					</Space>
				)
			}
		},
		{
			title: '申请状态',
			dataIndex: 'applicationStatus',
			render: (value, record) => {
				if (value) {
					const text = dict?.finance_credit_limit_application_status?.[value]
					const processInstanceName = record?.processInstanceName
					if (text) {
						return (
							<div style={{ display: 'flex', flexDirection: 'column' }}>
								<span style={{ color: ApplicationStatusColor[text] }}>{text}</span>
								{processInstanceName ? (
									<span style={{ color: '#666666' }}>{`(${processInstanceName})`}</span>
								) : null}
							</div>
						)
					}
				}
				return '--'
			}
		},
		{
			title: '客户名称',
			dataIndex: 'customerName',
			ellipsis: true,
			render: value => {
				return (
					<Popover content={value} placement="topLeft">
						{value}
					</Popover>
				)
			}
		},
		{
			title: '账户名称',
			dataIndex: 'accountType',
			ellipsis: true,
			render: value => {
				if (value) {
					const text = dict?.finance_wallet_account_type?.[value]
					if (text) {
						return (
							<Popover content={text} placement="topLeft">
								{text}
							</Popover>
						)
					}
				}
				return '--'
			}
		},
		{
			title: '关联合同',
			dataIndex: 'contractNo',
			ellipsis: true,
			render: (value, record) => {
				return (
					<Popover content={`(${record.contractNo})${record.contractName}`} placement="topLeft">
						({record.contractNo}){record.contractName}
					</Popover>
				)
			}
		},
		{
			title: '申请类型',
			dataIndex: 'applicationType',
			ellipsis: {
				showTitle: false
			},
			render: value => {
				if (value) {
					return dict?.finance_credit_limit_application_type?.[value] ?? '--'
				}
				return '--'
			}
		},
		{
			title: '申请额度(元)',
			dataIndex: 'applicationLimit',
			render: value => {
				return <span style={{ color: '#f59a23' }}>¥ {toPrice(value)}</span>
			}
		},
		// {
		// 	title: '处理状态',
		// 	dataIndex: 'handleStatus',
		// 	render: value => {
		// 		if (value) {
		// 			const text = dict?.finance_credit_limit_handle_status?.[value]
		// 			if (text) {
		// 				return <span style={{ color: handleStatusColor[text] }}>{text}</span>
		// 			}
		// 		}
		// 		return '--'
		// 	}
		// },
		{
			title: '申请人',
			dataIndex: 'createdByName',
			render: value => {
				return <>{value && limitValue(value, 5)}</>
			}
		},
		{
			title: '申请时间',
			dataIndex: 'createdTime',
            width: 180,
			render: value => {
				return value ? dayjs(value).format('YYYY-MM-DD HH:mm:ss') : null
			}
		}
	]
}

export const PROJECT_CREDIT_LIMIT_PERMISSION = {
	PAGE: '/finance/credit-limit-project',
	SEE: '/finance/credit-limit-project/see',
	EDIT: '/finance/credit-limit-project/edit',
	APPLY: '/finance/credit-limit-project/apply', // 申请额度
	APPROVE: '/finance/credit-limit-project/approve', // 审批单
	UPDATE: '/finance/credit-limit-project/update' // 审批单
}

export const limitValue = (value: string, num: number) => {
	return (
		<>
			<Tooltip color="#fff" title={<span style={{ color: '#333' }}>{value}</span>}>
				{value.length && value.length > num ? value.slice(0, num) + '...' : value}
			</Tooltip>
		</>
	)
}

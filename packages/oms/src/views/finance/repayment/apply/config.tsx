import AuthWrapper from '@/components/auth-wrapper'
import { Schema } from '@/components/form-render'
import { Space, Tooltip } from '@shared/deps/antd'
import { ColumnsType } from '@shared/deps/antd'
import Link from 'antd/lib/typography/Link'
import dayjs from '@shared/deps/dayjs'
import { limitValue } from '../components/limit-value'

// 审批状态颜色
export const ApplicationStatusColor: any = {
	审批中: '#503FA6',
	已通过: '#45AF2E',
	已驳回: '#F03C3C',
	待审批: '#F03C3C'
}

// 处理状态颜色
export const handleStatusColor: any = {
	认款中: '#503FA6',
	认款成功: '#45AF2E',
	认款失败: '#F03C3C'
}

// 搜索表单
export const searchSchema = (dict: any): Schema => {
	return {
		type: 'object',
		displayType: 'row',
		column: 4,
		properties: {
			codeAllLike: {
				type: 'string',
				title: '客户名称',
				placeholder: '请输入客户名称',
				widget: 'input',
				max: 100,
				props: {
					allowClear: true
				}
			},
			jiaoyiAllLike: {
				type: 'string',
				title: '转出账户名称',
				placeholder: '请输入转出账户名称',
				widget: 'input',
				max: 100,
				props: {
					allowClear: true
				}
			},
            customerAllLike: {
				type: 'string',
				title: '转入账户名称',
				placeholder: '请输入转入账户名称',
				widget: 'input',
				max: 100,
				props: {
					allowClear: true
				}
			},
			plannedDeliveryTime: {
				type: 'array',
				title: '收款时间',
				widget: 'dateRange'
			},
			searchBtn: {
				cellSpan: '2',
				// width: user.customerType !== 1 ? undefined : '100%',
				type: 'html',
				widget: 'searchBtnPage'
			}
		}
	}
}

// 表格
export const tabColumns = (toApproval: (record: any) => void, editAndSee: Function, dict: any): ColumnsType<any> => {
	return [
		{
			title: '序号',
			dataIndex: 'index',
			width: 80,
			render: (_, __, i) => i + 1
		},
		{
			title: '客户名称',
			dataIndex: 'accountType',
			render: value => {
				return <>{value && limitValue(value, 12)}</>
			}
		},
        {
			title: '转出账户名称',
			dataIndex: 'createdByName',
			render: value => {
				return value ?? '--'
			}
		},
        {
			title: '转出流水号',
			dataIndex: 'accountType',
			render: value => {
				return value ?? '--'
			}
		},
        {
			title: '转入账户名称',
			dataIndex: 'accountType',
			render: value => {
				return value ?? '--'
			}
		},
        {
			title: '转入流水号',
			dataIndex: 'accountType',
			render: value => {
				return value ?? '--'
			}
		},
        {
			title: '还款金额(元)',
			dataIndex: 'accountType',
			render: value => {
				return value ?? '--'
			}
		},
        {
			title: '申请时间',
			dataIndex: 'createdTime',
			sorter: (a, b) => (a.createdTime ?? 0) - (b.createdTime ?? 0),
			width: 180,
			render: value => {
				return value ? dayjs(value).format('YYYY-MM-DD HH:mm:ss') : '--'
			}
		},
		{
			title: '还款状态',
			dataIndex: 'applicationStatus',
			render: (value, record) => {
				if (value) {
					const text = dict?.finance_credit_limit_application_status?.[value]
					if (text) {
						return (
							<div style={{ display: 'flex', flexDirection: 'column' }}>
								<span style={{ color: ApplicationStatusColor[text] }}>{text}</span>
							</div>
						)
					}
				}
				return '--'
			}
		},
	]
}

export const CONFIRM_PAYMENT_APPLY_PERMISSION = {
	PAGE: '/finance/confirm-payment/statement',
	UPDATE: '/finance/confirm-payment/statement/update', // 更新
}

export type TabState = {
	loading: boolean
	data: any[]
	total: number
}


import AuthWrapper from '@/components/auth-wrapper'
import { Schema } from '@/components/form-render'
import { Space, Tooltip } from '@shared/deps/antd'
import { ColumnsType } from '@shared/deps/antd'
import Link from 'antd/lib/typography/Link'
import dayjs from '@shared/deps/dayjs'
import { limitValue } from '../../repayment/components/limit-value'

export const flowStatusColor: any = {
	待认款: '#F3B617',
	认款成功: '#45AF2E',
	认款失败: '#F03C3C',
	认款执行中: '#503FA6',
    认款申请中: '#503FA6'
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
        businessNameAllLike: {
            type: 'string',
            title: '客户名称',
            placeholder: '请输入客户名称',
            widget: 'input',
            max: 100,
            props: {
                allowClear: true
            }
        },
        receiptSerialNumberAllLike: {
            type: 'string',
            title: '收款流水号',
            placeholder: '请输入收款流水号',
            widget: 'input',
            max: 100,
            props: {
                allowClear: true
            }
        },
        receiptAmount: {
            title: '收款金额（元）',
            placeholder: '请输入',
            widget: 'NumberRange',
            type: 'array',
            max: 100,
            props: {
                precision: 2,
                min: 0,
                max: 99999999.99
            }
        },
        receiptTime: {
            type: 'array',
            title: '收款时间',
            widget: 'dateRange'
        },
        flowStatusList: {
            type: 'array',
            title: '流水状态',
            placeholder: '请选择流水状态',
            widget: 'select',
            props: {
                mode: 'multiple',
                allowClear: true,
                options: dict?.map?.finance_receipt_transaction_flow_status
            }
        },
        paymentRecognitionCodeAllLike: {
            type: 'string',
            title: '认款申请单号',
            placeholder: '请输入认款申请单号',
            widget: 'input',
            max: 100,
            props: {
                allowClear: true
            }
        },
        inAccountNameAllLike: {
            type: 'string',
            title: '转入账户名称',
            placeholder: '请输入转入账户名称',
            widget: 'input',
            max: 100,
            props: {
                allowClear: true
            }
        }
    }
}

// 表格
export const tabColumns = (dict: any): ColumnsType<any> => {
	return [
		{
			title: '序号',
			dataIndex: 'index',
			width: 80,
            fixed: 'left',
			render: (_, __, i) => i + 1
		},
        {
			title: '客户名称',
			dataIndex: 'businessName',
            width: 210,
			render: value => {
				return <>{value && limitValue(value, 12)}</>
			}
		},
		{
			title: '收款流水号',
			dataIndex: 'receiptSerialNumber',
            width: 150,
			render: value => {
				return value ?? '--'
			}
		},
		{
			title: '付款人名称',
			dataIndex: 'payerName',
            width: 210,
			render: value => {
				return <>{value && limitValue(value, 12)}</>
			}
		},
		{
			title: '付款账号',
            width: 210,
			dataIndex: 'payerAccountNumber',
			render: value => {
				return value ?? '--'
			}
		},
		{
			title: '收款金额(元)',
            width: 120,
			dataIndex: 'receiptAmount',
			render: value => {
				return value ?? '--'
			}
		},
		{
			title: '收款时间',
			dataIndex: 'receiptTime',
			sorter: (a, b) => (a.receiptTime ?? 0) - (b.receiptTime ?? 0),
			width: 180,
			render: value => {
				return value ? dayjs(value).format('YYYY-MM-DD HH:mm:ss') : '--'
			}
		},
		{
			title: '流水状态',
			dataIndex: 'flowStatus',
            width: 100,
			render: (value, record) => {
				if (value) {
					const text = dict?.finance_receipt_transaction_flow_status?.[value]
					if (text) {
						return (
							<div style={{ display: 'flex', flexDirection: 'column' }}>
								<span style={{ color: flowStatusColor[text] }}>{text}</span>
							</div>
						)
					}
				}
				return '--'
			}
		},
		{
			title: '认款申请单号',
			dataIndex: 'paymentRecognitionCode',
            width: 150,
            render: value => {
				return value ?? '--'
			}
		},
		{
			title: '转入账户名称',
            width: 150,
			dataIndex: 'inAccountName',
			render: value => {
				return value ?? '--'
			}
		},
		{
			title: '创建时间',
			dataIndex: 'createdTime',
			sorter: (a, b) => (a.createdTime ?? 0) - (b.createdTime ?? 0),
			width: 180,
			render: value => {
				return value ? dayjs(value).format('YYYY-MM-DD HH:mm:ss') : '--'
			}
		}
	]
}

export const CONFIRM_PAYMENT_STATEMENT_PERMISSION = {
	PAGE: '/finance/confirm-payment/statement',
	UPDATE: '/finance/confirm-payment/statement/update' // 更新
}

export type TabState = {
	loading: boolean
	data: any[]
	total: number
}

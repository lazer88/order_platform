import AuthWrapper from '@/components/auth-wrapper'
import { Schema } from '@/components/form-render'
import { Image, Popover, Space, Tooltip, Typography } from '@shared/deps/antd'
import { ColumnsType } from '@shared/deps/antd'
import dayjs from '@shared/deps/dayjs'
import { limitValue } from '../../repayment/components/limit-value'
import { IConfirmPaymentPageListItem } from '@/interface/confirm-payment'
import Style from './index.module.scss'

// 审批状态颜色
export const ApplicationStatusColor: any = {
	审批中: '#503FA6',
	已通过: '#45AF2E',
	已驳回: '#F03C3C',
	待审批: '#F3B617'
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
        codeAllLike: {
            type: 'string',
            title: '申请单号',
            placeholder: '请输入申请单号',
            widget: 'input',
            max: 100,
            props: {
                allowClear: true
            }
        },
        statusList: {
            type: 'array',
            title: '申请状态',
            placeholder: '请选择申请状态',
            widget: 'select',
            props: {
                mode: 'multiple',
                allowClear: true,
                
                options: dict?.map?.finance_payment_recognition_application_status
            }
        },
        tranSerialNumberAllLike: {
            type: 'string',
            title: '交易流水号',
            placeholder: '请输入交易流水号',
            widget: 'input',
            max: 100,
            props: {
                allowClear: true
            }
        },
        paymentRecognitionStatusList: {
            type: 'array',
            title: '认款状态',
            placeholder: '请选择认款状态',
            widget: 'select',
            props: {
                mode: 'multiple',
                allowClear: true,
                
                options: dict?.map?.finance_payment_recognition_status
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
        },
        applicantNameAllLike: {
            type: 'string',
            title: '申请人',
            placeholder: '请输入申请人',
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
    }
}

// 表格
export const tabColumns = (
	toApproval: (record: any) => void,
	editAndSee: Function,
	dict: any
): ColumnsType<IConfirmPaymentPageListItem> => {
	return [
		{
			title: '序号',
			dataIndex: 'index',
			width: 80,
			fixed: 'left',
			render: (_, __, i) => i + 1
		},
		{
			title: '操作',
			fixed: 'left',
			width: 200,
			dataIndex: 'operations',
			render: (_, record) => {
				return (
					<Space size="middle">
						{record.statusActionList?.includes('查看') && (
							<AuthWrapper permissionId={CONFIRM_PAYMENT_APPLY_PERMISSION.SEE}>
								<Typography.Link onClick={() => editAndSee(record, 1)}>查看</Typography.Link>
							</AuthWrapper>
						)}
						{record.statusActionList?.includes('审批单') && (
							<AuthWrapper permissionId={CONFIRM_PAYMENT_APPLY_PERMISSION.APPROVE}>
								<Typography.Link onClick={() => toApproval(record)}>审批单</Typography.Link>
							</AuthWrapper>
						)}
					</Space>
				)
			}
		},
		{
			title: '申请单号',
			dataIndex: 'code',
			width: 150,
			render: value => {
				return value ?? '--'
			}
		},
		{
			title: '申请状态',
			dataIndex: 'status',
			width: 100,
			render: (value, record) => {
				if (value) {
					const text = dict?.finance_payment_recognition_application_status?.[value]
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
			title: '交易流水号',
			width: 150,
			dataIndex: 'tranSerialNumber',
			render: value => {
				return value ?? '--'
			}
		},
		{
			title: '凭证图片',
			width: 100,
			dataIndex: 'receiptImageUrl',
			render: value => {
				return value ? <Image src={value} width={64} height={64} /> : '--'
			}
		},
		{
			title: '认款状态',
			width: 100,
			dataIndex: 'paymentRecognitionStatus',
			render: value => {
				if (value) {
					if (value) {
						const text = dict?.finance_payment_recognition_status?.[value]
						if (text) {
							return <span style={{ color: handleStatusColor[text] }}>{text}</span>
						}
					}
					return '--'
				}
				return '--'
			}
		},
		{
			title: '客户名称',
			dataIndex: 'customerName',
			width: 210,
			render: value => {
				return <>{value && limitValue(value, 12)}</>
			}
		},
		{
			title: '合同信息',
			dataIndex: 'contractNo',
			width: 250,
			render: (value, record) => {
				const contractName =
					record.contractName?.length > 12 ? `${record.contractName.slice(0, 12)}...` : record.contractName
				return (
					<Popover content={`(${record.contractNo})${record.contractName}`} placement="topLeft">
						({record.contractNo}){contractName}
					</Popover>
				)
			}
		},
		{
			title: '申请人',
			width: 150,
			dataIndex: 'applicantName',
			render: value => {
				return <>{value && limitValue(value, 5)}</>
			}
		},
		{
			title: '申请时间',
			dataIndex: 'applicationTime',
			sorter: (a: any, b: any) => (a.applicationTime ?? 0) - (b.applicationTime ?? 0),
			width: 180,
			render: value => {
				return value ? dayjs(value).format('YYYY-MM-DD HH:mm:ss') : '--'
			}
		},
		{
			title: '收款流水号',
			dataIndex: 'receiptSerialNumber',
			width: 120,
			render: value => {
				return value ?? '--'
			}
		},
		{
			title: '认款成功时间',
			dataIndex: 'paymentSuccessTime',
			sorter: (a: any, b: any) => (a.paymentSuccessTime ?? 0) - (b.paymentSuccessTime ?? 0),
			width: 180,
			render: value => {
				return value ? dayjs(value).format('YYYY-MM-DD HH:mm:ss') : '--'
			}
		}
	]
}

export const CONFIRM_PAYMENT_APPLY_PERMISSION = {
	PAGE: '/finance/confirm-payment/apply',
	SEE: '/finance/confirm-payment/apply/see',
	APPROVE: '/finance/confirm-payment/apply/approve' // 审批单
}

export type TabState = {
	loading: boolean
	data: any[]
	total: number
}

const commonTitleBarProps = (isTop = false) => {
	return {
		className: Style['title-bar'],
		style: {
			marginTop: isTop ? 0 : 48
		}
	}
}

export const applySchema: () => Schema = () => {
	return {
		type: 'object',
		column: 1,
		labelWidth: 140,
		displayType: 'row',
		properties: {
			titleBar1: {
				widget: 'TitleBar',
				labelWidth: 10,
				type: 'string',
				width: '100%',
				title: '',
				props: {
					label: '申请信息',
					...commonTitleBarProps(true)
				}
			},
			contractId: {
				widget: 'ChooseContractWidget',
				type: 'string',
				title: '选择合同',
				required: true,
				readOnly: true
			},
			contractNo: {
				type: 'string',
				title: '合同编号',
				readOnly: true,
				required: true
			},
			customerId: {
				widget: 'select',
				type: 'array',
				title: '选择客户',
				required: true,
				readOnly: true
			},
			titleBar2: {
				widget: 'TitleBar',
				labelWidth: 10,
				type: 'string',
				width: '100%',
				title: '',
				props: {
					label: '凭证信息',
					...commonTitleBarProps()
				}
			},
			payerName: {
				widget: 'input',
				title: '付款人名称',
				required: true,
				readOnly: true
			},
			payerAccountNumber: {
				widget: 'input',
				title: '付款账号',
				required: true,
				readOnly: true
			},
			payAmount: {
				widget: 'inputNumber',
				title: '付款金额(元)',
				required: true,
				readOnly: true
			},
			payTime: {
				widget: 'datePicker',
				title: '付款时间',
				required: true,
				readOnly: true
			},
			tranSerialNumber: {
				widget: 'input',
				title: '交易流水号',
				required: true,
				readOnly: true
			},
			file: {
				widget: 'uploadBlock',
				title: '凭证图片',
				props: {
					accept: '.ppt,.png,.jpg',
					upName: '上传凭证',
					singleMaxSize: 10,
					maxNum: 1,
					disabled: true
				}
			},
			titleBar3: {
				widget: 'TitleBar',
				labelWidth: 10,
				type: 'string',
				width: '100%',
				title: '',
				props: {
					label: '匹配流水信息',
					...commonTitleBarProps()
				}
			},
			receiptSerialNumber: {
				widget: 'input',
				title: '收款流水号',
				required: true,
				readOnly: true
			},
			receiptAmount: {
				widget: 'input',
				title: '收款金额(元)',
				required: true,
				readOnly: true
			},
			receiptTime: {
				widget: 'input',
				title: '收款时间',
				required: true,
				readOnly: true
			}
		}
	}
}

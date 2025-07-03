import AuthWrapper from '@/components/auth-wrapper'
import { Schema } from '@/components/form-render'
import { Image, Popover, Space, Typography } from '@shared/deps/antd'
import { ColumnsType } from '@shared/deps/antd'
import { limitValue } from '../credit-limit-company/company/config'
import dayjs from '@shared/deps/dayjs'
import { CN_BOOLEAN } from '@/const'
import { IConfirmPaymentPageListItem } from '@/interface/confirm-payment-apply'
import { getAuthContractInfoPage } from '@/api/finance/confirm-payment'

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
			fixed: 'left',
			width: 80,
			render: (_, __, i) => i + 1
		},
		{
			title: '操作',
			dataIndex: 'operations',
			fixed: 'left',
			width: 200,
			render: (_, record) => {
				return (
					<Space size="middle">
						{record.statusActionList?.includes('查看') && (
							<AuthWrapper permissionId={CONFIRM_PAYMENT_APPLY_PERMISSION.SEE}>
								<Typography.Link onClick={() => editAndSee(record, 1)}>查看</Typography.Link>
							</AuthWrapper>
						)}
						{record.statusActionList?.includes('编辑') && (
							<AuthWrapper permissionId={CONFIRM_PAYMENT_APPLY_PERMISSION.EDIT}>
								<Typography.Link onClick={() => editAndSee(record, 2)}>编辑</Typography.Link>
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
			width: 150,
			render: (value, record) => {
				if (value) {
					const text = dict?.finance_payment_recognition_application_status?.[value]
					const processInstanceName = record?.processInstanceName
					if (text) {
						return (
							<div style={{ display: 'flex', flexDirection: 'column' }}>
								<span style={{ color: ApplicationStatusColor[text], fontWeight: 600 }}>{text}</span>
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
			dataIndex: 'receiptImageUrl',
			width: 100,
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
							return <span style={{ color: handleStatusColor[text], fontWeight: 600 }}>{text}</span>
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
			dataIndex: 'applicantName',
			width: 100,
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
	PAGE: '/finance/confirm-payment-apply',
	SEE: '/finance/confirm-payment-apply/see',
	EDIT: '/finance/confirm-payment-apply/edit',
	APPLY: '/finance/confirm-payment-apply/apply', // 申请额度
	APPROVE: '/finance/confirm-payment-apply/approve' // 审批单
}

export type TabState = {
	loading: boolean
	data: any[]
	total: number
}

export const applySchema: (props: {
	isCheck: boolean
	customerOptions?: any[]
	handleDownloadFile?: any
	handleChangeContract?: any
	handleResetContract?: any
	defaultContractOption?: any[]
}) => Schema = props => {
	const {
		isCheck,
		customerOptions,
		handleDownloadFile,
		handleChangeContract,
		handleResetContract,
		defaultContractOption
	} = props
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
					label: '申请信息'
				}
			},
			contractId: {
				widget: 'ChooseContractWidget',
				type: 'string',
				title: '选择合同',
				required: true,
				readOnly: isCheck,
				rules: [{ required: true, message: '请选择合同' }],
				props: isCheck
					? undefined
					: {
							allowClear: true,
							placeholder: '请选择账户',
							options: [{ label: '请选择', value: 1 }],
							onChangeContract: handleChangeContract,
							onResetContract: handleResetContract,
							defaultOptions: defaultContractOption,
							api: getAuthContractInfoPage,
							searchObj: {
								signStatusList: [38, 170] // 签约状态集合 ， 38-已签约， 170-待补充
							}
					  }
			},
			contractNo: {
				type: 'string',
				title: '合同编号',
				disabled: true,
				readOnly: isCheck,
				widget: 'input'
			},
			customerId: {
				widget: 'select',
				type: 'array',
				title: '选择客户',
				required: true,
				disabled: isCheck,
				readOnly: isCheck,
				rules: [{ required: true, message: '请选择客户' }],
				props: isCheck
					? undefined
					: {
							allowClear: true,
							placeholder: '请选择客户',
							options: customerOptions
					  }
			},
			titleBar2: {
				widget: 'TitleBar',
				labelWidth: 10,
				type: 'string',
				width: '100%',
				title: '',
				props: {
					label: '凭证信息'
				}
			},
			payerName: {
				widget: 'input',
				title: '付款人名称',
				required: true,
				disabled: isCheck,
				readOnly: isCheck,
				rules: CN_BOOLEAN,
				props: {
					placeholder: '请输入付款人名称',
					maxLength: 100
				}
			},
			payerAccountNumber: {
				widget: 'input',
				title: '付款账号',
				required: true,
				disabled: isCheck,
				readOnly: isCheck,
				rules: [
					{
						required: true,
						validator: (_, value) => {
							if (!value) {
								throw new Error('请输入付款账号')
							}
							if (/[^a-zA-Z0-9]/g.test(value)) {
								throw new Error('请输入英文、数字')
							}
							return true
						}
					}
				],
				props: {
					placeholder: '请输入付款账号',
					maxLength: 100
				}
			},
			payAmount: {
				widget: 'inputNumber',
				title: '付款金额(元)',
				required: true,
				disabled: isCheck,
				readOnly: isCheck,
				rules: [{ required: true, message: '请输入付款金额(元)' }],
				props: {
					placeholder: '请输入付款金额(元)',
					min: 0.01,
					precision: 2,
					max: '99999999.99'
				}
			},
			payTime: {
				widget: 'datePicker',
				title: '付款时间',
				required: true,
				disabled: isCheck,
				readOnly: isCheck,
				rules: [{ required: true, message: '请选择付款时间' }],
				props: {
					placeholder: '请选择付款时间',
					mode: 'date',
					showTime: true,
					format: 'YYYY-MM-DD HH:mm:ss'
				}
			},
			tranSerialNumber: {
				widget: 'input',
				title: '交易流水号',
				required: true,
				disabled: isCheck,
				readOnly: isCheck,
				rules: [
					{
						required: true,
						validator: (_, value) => {
							if (!value) {
								throw new Error('请输入交易流水号')
							}
							if (/[^a-zA-Z0-9]/g.test(value)) {
								throw new Error('请输入英文、数字')
							}
							return true
						}
					}
				],
				props: {
					placeholder: '请输入交易流水号',
					maxLength: 100
				}
			},
			file: {
				widget: 'uploadBlock',
				title: '凭证图片',
				disabled: isCheck,
				required: !isCheck,
				props: {
					accept: '.ppt,.png,.jpg',
					upName: '上传凭证',
					singleMaxSize: 10,
					maxNum: 1,
					disable: isCheck,
					downloadFileFromID: handleDownloadFile
				}
			}
		}
	}
}

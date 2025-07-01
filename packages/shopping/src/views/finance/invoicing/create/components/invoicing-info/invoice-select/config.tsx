import { setCreateInvoice, setUpdateInvoice } from '@/api/finance/invoicing'
import { Schema } from '@/components/form-render'
import { dict } from '../../commodity-select/config'

enum FORM_TYPE {
	CREATE = 'create',
	EDIT = 'edit'
}

const FORM_TITLE = {
	[FORM_TYPE.CREATE]: '新增',
	[FORM_TYPE.EDIT]: '编辑'
}

const request = {
	[FORM_TYPE.CREATE]: setCreateInvoice,
	[FORM_TYPE.EDIT]: setUpdateInvoice
}

const schema: (config: { invoiceType?: number }) => Schema = config => {
	const { invoiceType } = config
	return {
		type: 'object',
		displayType: 'row',
		labelCol: 6,
		fieldCol: 18,
		colon: false,
		properties: {
			type: {
				type: 'number',
				title: '发票类型',
				placeholder: '请选择发票类型',
				widget: 'select',
				required: true,
				props: {
					allowClear: true,
					options: dict.map.finance_invoice_type
				}
			},
			invoiceTitle: {
				type: 'string',
				title: '发票抬头',
				placeholder: '请输入发票抬头',
				required: true,
				props: {
					allowClear: true,
					maxLength: 100
				}
			},
			taxpayerCode: {
				type: 'string',
				title: '纳税人识别号',
				placeholder: '请输入纳税人识别号',
				required: true,
				props: {
					allowClear: true,
					maxLength: 100
				}
			},
			depositBank: {
				type: 'number',
				title: '开户银行',
				placeholder: '请选择开户银行',
				widget: 'select',
				required: true,
				props: {
					allowClear: true,
					showSearch: true,
					optionFilterProp: 'label',
					options: dict.map.global_bank
				}
			},
			branchBank: {
				type: 'string',
				title: '所属支行',
				placeholder: '请输入所属支行',
				required: true,
				props: {
					allowClear: true,
					maxLength: 100
				}
			},
			bankAccount: {
				type: 'string',
				title: '银行账号',
				placeholder: '请输入银行账号',
				required: true,
				rules: [
					{
						validator: (rules, value) => (value ? /^\d{16,19}$/.test(value) : true),
						message: '请输入16-19位数字'
					}
				],
				props: {
					allowClear: true,
					maxLength: 19
				}
			},
			registrationAddress: {
				type: 'object',
				title: '注册地址',
				widget: 'address',
				dependencies: ['type'],
				rules: [{ required: true, message: '' }]
			},
			registrationPhone: {
				type: 'string',
				title: '注册电话',
				placeholder: '请输入注册电话',
				required: true,
				rules: [
					{
						validator: (rules, value) =>
							value
								? /^(1[3-9]\d{9}|(?:(?:\d{3}-)?\d{8}|^(?:\d{4}-)?\d{7,8})(?:-\d+)?)$/.test(value)
								: true,
						message: '请输入正确的注册电话'
					}
				],
				props: {
					allowClear: true,
					maxLength: 20
				}
			},
			ticketCollector: {
				type: 'string',
				title: '收票人',
				placeholder: '请输入收票人',
				required: '{{ [1, 2].includes(formData.type) }}',
				props: {
					allowClear: true,
					maxLength: 100
				}
			},
			contactPhone: {
				type: 'string',
				title: '联系电话',
				placeholder: '请输入联系电话',
				required: '{{ [1, 2].includes(formData.type) }}',
				rules: [
					{
						validator: (rules, value) =>
							value
								? /^(1[3-9]\d{9}|(?:(?:\d{3}-)?\d{8}|^(?:\d{4}-)?\d{7,8})(?:-\d+)?)$/.test(value)
								: true,
						message: '请输入正确的联系电话'
					}
				],
				props: {
					allowClear: true,
					maxLength: 100
				}
			},
			ticketCollectionAddress: {
				type: 'object',
				title: '收票地址',
				widget: 'address',
				rules: [{ required: [1, 2].includes(invoiceType ?? 0), message: '' }]
				// required: '{{ [1, 2].includes(formData.type) }}'
			},
			ticketCollectionMail: {
				type: 'string',
				title: '收票邮箱',
				placeholder: '请输入收票邮箱',
				rules: [
					{
						validator: (rules, value) =>
							value ? /^\w+([-+.]\w+)*@\w+([-.]\w+)*\.\w+([-.]\w+)*$/.test(value) : true,
						message: '请输入正确的邮箱'
					}
				],
				props: {
					allowClear: true,
					maxLength: 100
				}
			},
			isDefault: {
				type: 'number',
				title: '是否默认',
				widget: 'radio',
				default: 0,
				enum: [1, 0],
				enumNames: ['是', '否']
			}
		}
	}
}

const listMap: Record<string, string> = {
	depositBank: '开户银行',
	branchBank: '所属支行',
	bankAccount: '银行账号',
	registrationAddress: '注册地址',
	registrationPhone: '注册电话',
	ticketCollector: '收票人',
	contactPhone: '联系电话',
	ticketCollectionAddress: '收票地址'
}

export { FORM_TYPE, FORM_TITLE, request, schema, listMap }

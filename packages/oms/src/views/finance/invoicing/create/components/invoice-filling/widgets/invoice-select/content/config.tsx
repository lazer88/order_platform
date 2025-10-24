import { Schema } from '@/components/form-render'
import { dict } from '../../../config'
import { ColumnsMerge } from './interface'
import style from './style.module.scss'
import { setCreateInvoice, setUpdateInvoice } from '@/api/finance/invoicing'

enum STATUS {
	CREATE = 1,
	UPDATE = 2
}

enum INVOICE_TYPE {
	VAT_PAPER_SPECIAL = 1, // 增值税纸质专用发票
	VAT_PAPER_GENERAL = 2, // 增值税纸质普通发票
	VAT_ELECTRONIC_SPECIAL = 3, // 增值税电子专用发票
	VAT_ELECTRONIC_GENERAL = 4, // 增值税电子普通发票
	DIGITAL_ELECTRONIC_SPECIAL = 5, // 数电电子专票
	DIGITAL_ELECTRONIC_GENERAL = 6 // 数电电子普票
}

const TITLE_NAME = {
	[STATUS.CREATE]: '新增',
	[STATUS.UPDATE]: '修改'
}
const request = {
	[STATUS.CREATE]: setCreateInvoice,
	[STATUS.UPDATE]: setUpdateInvoice
}

const columnsMerge: ColumnsMerge = type => {
	const VAT_PAPER_HASH = [INVOICE_TYPE.VAT_PAPER_SPECIAL, INVOICE_TYPE.VAT_PAPER_GENERAL].includes(type)
	return [
		{
			dataIndex: 'type',
			render: value => {
				return <span className={style.content_info_type}>{dict.finance_invoice_type?.[value]}</span>
			}
		},
		{
			title: '发票抬头',
			dataIndex: 'invoiceTitle'
		},
		{
			title: '纳税人识别号',
			dataIndex: 'taxpayerCode'
		},
		{
			title: '开户银行',
			dataIndex: 'depositBank'
		},
		{
			title: '所属支行',
			dataIndex: 'branchBank'
		},
		{
			title: '银行账号',
			dataIndex: 'bankAccount'
		},
		{
			title: '注册地址',
			render: (value, record) => {
				const {
					registrationProvinceName,
					registrationCityName,
					registrationDowntownName,
					registrationDetailAddress
				} = record
				return `${registrationProvinceName}${registrationCityName}${registrationDowntownName}${registrationDetailAddress}`
			}
		},
		{
			title: '注册电话',
			dataIndex: 'registrationPhone'
		},
		{
			title: '收票人',
			dataIndex: 'ticketCollector',
			hidden: !VAT_PAPER_HASH
		},
		{
			title: '联系电话',
			dataIndex: 'contactPhone',
			hidden: !VAT_PAPER_HASH
		},
		{
			title: '收票地址',
			hidden: !VAT_PAPER_HASH,
			render: (value, record) => {
				const {
					ticketCollectionProvinceName,
					ticketCollectionCityName,
					ticketCollectionDowntownName,
					ticketCollectionDetailAddress
				} = record
				return `${ticketCollectionProvinceName}${ticketCollectionCityName}${ticketCollectionDowntownName}${ticketCollectionDetailAddress}`
			}
		}
	]
}

const schema: Schema = {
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
					validator: (rules, value) => (value ? /^[\d]+$/.test(value) : true),
					message: '请输入数字'
				}
			],
			props: {
				allowClear: true,
				maxLength: 25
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
						value ? /^(1[3-9]\d{9}|(?:(?:\d{3}-)?\d{8}|^(?:\d{4}-)?\d{7,8})(?:-\d+)?)$/.test(value) : true,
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
						value ? /^(1[3-9]\d{9}|(?:(?:\d{3}-)?\d{8}|^(?:\d{4}-)?\d{7,8})(?:-\d+)?)$/.test(value) : true,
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
			required: '{{ [1, 2].includes(formData.type) }}'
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

export { STATUS, TITLE_NAME, request, columnsMerge, schema }

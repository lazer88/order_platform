import { Schema } from '@/components/form-render'
import DictHandler, { STRUCTURE } from '@/utils/dict.handler'
import { getState } from '@/store'
import _ from '@shared/deps/lodash'

const keys = `finance_invoice_type,global_bank,finance_invoice_application_category,finance_price_application_scene_type,commodity_price_type`
const dict = await DictHandler(keys, { structure: STRUCTURE.OBJECT_MAP, valueToNumber: true })

const { administrativeCode } = getState().counter

const schema: Schema = {
	type: 'object',
	column: 3,
	displayType: 'row',
	readOnly: true,
	colon: true,
	properties: {
		t1: {
			type: 'html',
			widget: 'titleBar',
			span: 24,
			readOnly: false,
			props: {
				label: '基本信息'
			}
		},
		customerName: {
			type: 'string',
			title: '购买方',
			className: 'read-only'
		},
		supplierName: {
			type: 'string',
			title: '销售方主体',
			className: 'read-only'
		},
		recipientIdList: {
			type: 'array',
			title: '发票接收人',
			placeholder: '请选择发票接收人',
			widget: 'select',
			readOnly: false,
			colon: false,
			rules: [{ required: true, message: '请选择发票接收人' }],
			props: {
				mode: 'multiple',
				fieldNames: {
					label: 'nickname',
					value: 'id'
				},
				showSearch: true,
				optionFilterProp: 'nickname'
			}
		},
		applicantName: {
			type: 'string',
			title: '申请人',
			hidden: '{{ formData.applicantName === void 0 }}',
			className: 'read-only'
		},
		applicantOwnerOrgPath: {
			type: 'string',
			title: '申请人组织',
			hidden: '{{ formData.applicantOwnerOrgPath === void 0 }}',
			className: 'read-only'
		},
		applicationTime: {
			type: 'string',
			title: '申请时间',
			hidden: '{{ !formData.applicationTime }}',
			className: 'read-only'
		},
		t2: {
			type: 'html',
			widget: 'titleBar',
			span: 24,
			readOnly: false,
			props: {
				label: '开票商品',
				style: {
					marginTop: 64
				}
			}
		},
		commodityList: {
			type: 'array',
			span: 24,
			fieldCol: 24,
			readOnly: false,
			widget: 'commodity'
		},
		t3: {
			type: 'html',
			widget: 'invoiceSelect',
			span: 24,
			readOnly: false,
			props: {
				label: '开票信息',
				style: {
					marginTop: 64
				}
			}
		},
		type: {
			type: 'number',
			title: '发票类型',
			widget: 'select',
			hidden: '{{ !formData.type }}',
			enum: Object.keys(dict.finance_invoice_type ?? {}).map(Number),
			enumNames: Object.values(dict.finance_invoice_type ?? {}).map(item => item ?? ''),
			className: 'read-only'
		},
		invoiceTitle: {
			type: 'string',
			title: '发票抬头',
			hidden: '{{ !formData.invoiceTitle }}',
			className: 'read-only'
		},
		taxpayerCode: {
			type: 'string',
			title: '纳税人识别号',
			hidden: '{{ !formData.taxpayerCode }}',
			className: 'read-only'
		},
		depositBank: {
			type: 'string',
			title: '开户银行',
			widget: 'select',
			enum: Object.keys(dict.global_bank ?? {}).map(Number),
			enumNames: Object.values(dict.global_bank ?? {}).map(item => item ?? ''),
			hidden: '{{ !formData.depositBank }}',
			className: 'read-only'
		},
		branchBank: {
			type: 'string',
			title: '所属支行',
			hidden: '{{ !formData.branchBank }}',
			className: 'read-only'
		},
		bankAccount: {
			type: 'string',
			title: '银行账号',
			hidden: '{{ !formData.bankAccount }}',
			readOnlyWidget: 'sensitive',
			props: {
				filterSensitive: (value: string) => {
					return value?.replace(/^(.{4}).+(.{4})$/, (_, prefix, suffix) => `${prefix}****${suffix}`)
				}
			},
			className: 'read-only'
		},
		registrationAddress: {
			type: 'object',
			title: '注册地址',
			hidden: '{{ !formData.registrationAddress }}',
			readOnlyWidget: 'sensitive',
			props: {
				render: (value: Partial<{ code: number[]; details: string }>) => {
					const { code = [], details } = value
					const [provinceCode, cityCode, districtCode] = code
					const { whole = {} } = administrativeCode ?? {}
					return `${whole[provinceCode]}${whole[cityCode]}${whole[districtCode]}${details}`
				},
				filterSensitive: (value: Partial<{ code: number[]; details: string }>) => {
					const { code = [], details } = value
					const [provinceCode, cityCode, districtCode] = code
					const { whole = {} } = administrativeCode ?? {}
					return `${whole[provinceCode]}${whole[cityCode]}${whole[districtCode]}****`
				}
			},
			className: 'read-only'
		},
		registrationPhone: {
			type: 'string',
			title: '注册电话',
			hidden: '{{ !formData.registrationPhone }}',
			readOnlyWidget: 'sensitive',
			props: {
				filterSensitive: (value: string) => {
					return value?.replace(/^(.{3}).+(.{4})$/, (_, prefix, suffix) => `${prefix}****${suffix}`)
				}
			},
			className: 'read-only'
		},
		ticketCollector: {
			type: 'string',
			title: '收票人',
			hidden: '{{ ![1, 2].includes(formData.type) }}',
			className: 'read-only'
		},
		contactPhone: {
			type: 'string',
			title: '联系电话',
			readOnlyWidget: 'sensitive',
			hidden: '{{ ![1, 2].includes(formData.type) }}',
			props: {
				filterSensitive: (value: string) => {
					return value?.replace(/^(.{3}).+(.{4})$/, (_, prefix, suffix) => `${prefix}****${suffix}`)
				}
			},
			className: 'read-only'
		},
		ticketCollectionAddress: {
			type: 'object',
			title: '收票地址',
			readOnlyWidget: 'sensitive',
			hidden: '{{ ![1, 2].includes(formData.type) }}',
			props: {
				render: (value: Partial<{ code: number[]; details: string }>) => {
					const { code = [], details } = value
					const [provinceCode, cityCode, districtCode] = code
					const { whole = {} } = administrativeCode ?? {}
					return `${whole[provinceCode]}${whole[cityCode]}${whole[districtCode]}${details}`
				},
				filterSensitive: (value: Partial<{ code: number[]; details: string }>) => {
					const { code = [], details } = value
					const [provinceCode, cityCode, districtCode] = code
					const { whole = {} } = administrativeCode ?? {}
					return `${whole[provinceCode]}${whole[cityCode]}${whole[districtCode]}****`
				}
			},
			className: 'read-only'
		},
		qmpty: {
			type: 'html',
			span: 24,
			fieldCol: 24,
			readOnlyWidget: 'empty',
			hidden: '{{ formData.type }}'
		}
	}
}

export { dict, schema }

import { Schema } from '@/components/form-render'
import DictHandler, { STRUCTURE } from '@/utils/dict.handler'
import store from '@/store'
import _ from '@shared/deps/lodash'

const keys = `finance_invoice_type,global_bank,finance_invoice_application_category,finance_price_application_scene_type,commodity_price_type`
const dict = await DictHandler(keys, { structure: STRUCTURE.OBJECT_MAP, valueToNumber: true })

const schema: Schema = {
	type: 'object',
	column: 3,
	displayType: 'row',
	readOnly: true,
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
			title: '购买方'
		},
		supplierName: {
			type: 'string',
			title: '销售方主体'
		},
		recipientIdList: {
			type: 'array',
			title: '发票接收人',
			placeholder: '请选择发票接收人',
			widget: 'select',
			readOnly: false,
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
			hidden: '{{ formData.applicantName === void 0 }}'
		},
		applicantOwnerOrgPath: {
			type: 'string',
			title: '申请人组织',
			hidden: '{{ formData.applicantOwnerOrgPath === void 0 }}'
		},
		applicationTime: {
			type: 'string',
			title: '申请时间',
			hidden: '{{ !formData.applicationTime }}'
		},
		t2: {
			type: 'html',
			widget: 'titleBar',
			span: 24,
			readOnly: false,
			props: {
				label: '开票商品'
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
				label: '开票信息'
			}
		},
		type: {
			type: 'number',
			title: '发票类型',
			widget: 'select',
			hidden: '{{ !formData.type }}',
			enum: Object.keys(dict.finance_invoice_type ?? {}).map(Number),
			enumNames: Object.values(dict.finance_invoice_type ?? {}).map(item => item ?? '')
		},
		invoiceTitle: {
			type: 'string',
			title: '发票抬头',
			hidden: '{{ !formData.invoiceTitle }}'
		},
		taxpayerCode: {
			type: 'string',
			title: '纳税人识别号',
			hidden: '{{ !formData.taxpayerCode }}'
		},
		depositBank: {
			type: 'string',
			title: '开户银行',
			widget: 'select',
			enum: Object.keys(dict.global_bank ?? {}).map(Number),
			enumNames: Object.values(dict.global_bank ?? {}).map(item => item ?? ''),
			hidden: '{{ !formData.depositBank }}'
		},
		branchBank: {
			type: 'string',
			title: '所属支行',
			hidden: '{{ !formData.branchBank }}'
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
			}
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
					const { whole = {} } = store.getState().counter.administrativeCode ?? {}
					return `${whole[provinceCode]}${whole[cityCode]}${whole[districtCode]}${details}`
				},
				filterSensitive: (value: Partial<{ code: number[]; details: string }>) => {
					const { code = [], details } = value
					const [provinceCode, cityCode, districtCode] = code
					const { whole = {} } = store.getState().counter.administrativeCode ?? {}
					return `${whole[provinceCode]}${whole[cityCode]}${whole[districtCode]}****`
				}
			}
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
			}
		},
		ticketCollector: {
			type: 'string',
			title: '收票人',
			hidden: '{{ ![1, 2].includes(formData.type) }}'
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
			}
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
					const { whole = {} } = store.getState().counter.administrativeCode ?? {}
					return `${whole[provinceCode]}${whole[cityCode]}${whole[districtCode]}${details}`
				},
				filterSensitive: (value: Partial<{ code: number[]; details: string }>) => {
					const { code = [], details } = value
					const [provinceCode, cityCode, districtCode] = code
					const { whole = {} } = store.getState().counter.administrativeCode ?? {}
					return `${whole[provinceCode]}${whole[cityCode]}${whole[districtCode]}****`
				}
			}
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

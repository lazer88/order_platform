import { FormInstance, Schema, WidgetProps } from '@/components/form-render'
import { getTreesFromUsageScenario, getParentCustomerList } from '@/api/system/line-config'
import { DictHandler } from '@/utils/common'
import { Radio } from '@shared/deps/antd'
import { CN_BOOLEAN } from '@/const'
import { RefObject, createContext } from '@shared/deps/react'
import { CLCP, DictProps } from './interface'
import { STRUCTURE } from '@/utils/dict.handler'

interface CompanyProps {
	id: number
	name: string
	children?: CompanyProps[]
}

const key = `tool_link_type,order_type,commodity_product_line_value,admin_customer_type,customer_scale,finance_order_payment_method,order_delivery_method,tool_link_business_form,order_delivery_info_type`

const dict = await DictHandler(key, { valueToNumber: true, structure: STRUCTURE.OBJECT_MAP })

const { map } = dict ?? {}

// 创建业务链路上下文
const CreateLinkContext = createContext<Partial<CLCP>>({})

// 查询公司
const companyList = await new Promise<CompanyProps[]>(resolve => {
	getTreesFromUsageScenario({ rangeType: 1 })
		.then(({ data }) => {
			resolve(data)
		})
		.catch(() => {
			resolve([])
		})
})

// 查询客户
const customerList = await new Promise<{ id: number; name: string }[]>(resolve => {
	getParentCustomerList()
		.then(({ data }) => {
			resolve(data)
		})
		.catch(() => {
			resolve([])
		})
})

const schema: (ref: RefObject<FormInstance>, type?: string) => Schema = (ref, type) => ({
	type: 'object',
	displayType: 'row',
	column: 3,
	labelCol: 8,
	fieldCol: 16,
	properties: {
		lineInfo: {
			span: 24,
			type: 'html',
			widget: 'titleBar',
			props: {
				label: '链路信息'
			}
		},
		name: {
			type: 'string',
			title: '链路名称',
			placeholder: '请输入链路名称',
			readOnly: type === 'update',
			rules: CN_BOOLEAN.concat({ required: true, message: '请输入链路名称' }),
			props: {
				allowClear: true,
				maxLength: 30
			}
		},
		type: {
			type: 'number',
			title: '链路类型',
			widget: 'select',
			default: 1,
			readOnly: true,
			props: {
				allowClear: true,
				options: map?.tool_link_type
			}
		},
		useConditions: {
			span: 24,
			fieldCol: 24,
			type: 'html',
			widget: 'titleBar',
			default: 1,
			props: {
				label: '使用条件',
				suffix: (props: WidgetProps) => {
					return (
						<Radio.Group
							value={props.value}
							options={[
								{
									label: '按公司类型',
									value: 1
								},

								{
									label: '指定公司',
									value: 2
								},
								{
									label: '按客户规模',
									value: 3
								},
								{
									label: '指定客户',
									value: 4
								}
							]}
							onChange={props.onChange}
						/>
					)
				}
			}
		},
		productLine: {
			type: 'number',
			title: '产品线',
			placeholder: '请选择产品线',
			widget: 'select',
			rules: [{ required: true, message: '请选择产品线' }],
			props: {
				allowClear: true,
				options: map?.commodity_product_line_value
			}
		},
		orderType: {
			type: 'number',
			title: '订单类型',
			placeholder: '请选择订单类型',
			widget: 'select',
			rules: [{ required: true, message: '请选择订单类型' }],
			props: {
				allowClear: true,
				options: map?.order_type
			}
		},
		companyType: {
			type: 'number',
			title: '公司类型',
			placeholder: '请选择公司类型',
			widget: 'select',
			hidden: '{{formData.useConditions !== 1}}',
			rules: [{ required: true, message: '请选择公司类型' }],
			props: {
				allowClear: true,
				options: map?.admin_customer_type
			}
		},
		selectChannel: {
			type: 'array',
			title: '指定公司',
			placeholder: '请选择指定公司',
			widget: 'treeSelect',
			disabled: '{{!formData.type || !formData.productLine || !formData.orderType}}',
			hidden: '{{formData.useConditions !== 2}}',
			rules: [{ required: true, message: '请选择指定公司' }],
			props: {
				allowClear: true,
				showSearch: true,
				treeCheckable: true,
				popupMatchSelectWidth: 360,
				maxTagCount: 1,
				showCheckedStrategy: 'SHOW_ALL',
				treeCheckStrictly: true,
				treeData: companyList,
				treeNodeFilterProp: 'name',
				fieldNames: {
					label: 'name',
					value: 'id',
					children: 'children'
				}
				// onSelect: (value: number) => {
				// 	interface CompanyProps {
				// 		children: CompanyProps[]
				// 		disableCheckbox: boolean
				// 		id: number
				// 		name: string
				// 	}
				// 	interface SelectChannel {
				// 		disabled?: boolean
				// 		halfChecked?: boolean
				// 		label: string
				// 		value: number
				// 	}
				// 	const selectChannel: SelectChannel[] | undefined = ref.current?.getValueByPath('selectChannel')
				// 	const list: SelectChannel[] = []
				// 	const listHandle: (arr?: CompanyProps[]) => void = arr => {
				// 		arr?.forEach(e => {
				// 			if (e.id === value) {
				// 				const listmap: (l?: CompanyProps[]) => void = l => {
				// 					l?.forEach(item => {
				// 						if (!selectChannel?.some(e => e.value === item.id) && !item.disableCheckbox) {
				// 							list.push({ label: item.name, value: item.id })
				// 						}
				// 						listmap(item.children)
				// 					})
				// 				}
				// 				listmap(e.children)
				// 			}
				// 			listHandle(e.children)
				// 		})
				// 	}
				// 	const {
				// 		props: { treeData }
				// 	} = ref.current?.getSchemaByPath('selectChannel') || {}
				// 	listHandle(treeData)
				// 	ref.current?.setValueByPath('selectChannel', [...(selectChannel || []), ...list])
				// }
			}
		},
		customerScale: {
			type: 'number',
			title: '客户规模',
			placeholder: '请选择客户规模',
			widget: 'select',
			hidden: '{{formData.useConditions !== 3}}',
			rules: [{ required: true, message: '请选择客户规模' }],
			props: {
				options: map?.customer_scale
			}
		},
		selectCustomer: {
			type: 'array',
			title: '指定客户',
			placeholder: '请选择指定客户',
			widget: 'select',
			disabled: '{{!formData.type || !formData.productLine || !formData.orderType}}',
			hidden: '{{formData.useConditions !== 4}}',
			rules: [{ required: true, message: '请选择指定客户' }],
			props: {
				allowClear: true,
				showSearch: true,
				mode: 'multiple',
				popupMatchSelectWidth: 360,
				maxTagCount: 1,
				options: customerList,
				optionFilterProp: 'name',
				fieldNames: {
					label: 'name',
					value: 'id',
					children: 'children'
				}
			}
		},
		linkConfig: {
			span: 24,
			className: 'line-config-title-bar',
			type: 'html',
			widget: 'titleBar',
			props: {
				label: '链路配置'
			}
		}
	}
})

export type { CompanyProps }

export { dict, companyList, customerList, schema, CreateLinkContext }

import { Schema, SchemaBase } from '@/components/form-render'
import { getProcessKey } from '@/api/system/line-config'
import { dict } from '../../config'
import { SchemaConfig } from './interface'
import store from '@/store'
import { tenantId } from '@/const'

const nodeSize: Record<string, { width: number; height: number }> = {
	event: {
		width: 60,
		height: 60
	},
	activity: {
		width: 100,
		height: 60
	},
	gateway: {
		width: 58,
		height: 58
	}
}

interface ConfigInfo {
	name: string
	info: string[]
	before: string[]
	after: string[]
	direct: string[]
	necesBefore: string[]
	necesAfter: string[]
}

const config: Record<string, Partial<ConfigInfo>> = {
	start: {
		name: '发起订单'
	},
	pay: {
		name: '支付',
		info: ['paymentMethod', 'paymentRatio']
	},
	takeOrderApproval: {
		name: '接单审批',
		info: ['autoTakeOrder', 'approvalId'],
		before: ['start', 'pay', 'gateway']
	},
	submitDeliveryOrder: {
		name: '发货申请',
		necesAfter: ['deliveryOrderApproval']
	},
	deliveryOrderApproval: {
		name: '发货审批',
		info: ['approvalId'],
		necesBefore: ['submitDeliveryOrder']
	},
	delivery: {
		name: '发货',
		info: ['deliveryMethod']
		// after: ['receive']
	},
	gateway: {
		name: '业务形态',
		info: ['businessForm']
	},
	receive: {
		name: '收货',
		direct: ['delivery']
	}
}

// 查询审批流
const processList = await new Promise<{ label: string; value: number }[] | null>(resolve => {
	const rootOrgId = store.getState().counter.user.rootOrgId || 0
	getProcessKey({ rootOrgId, tenantId })
		.then(({ data }) => {
			resolve(
				data.map((e: { processName: string; id: number }) => ({
					label: e.processName,
					value: e.id
				}))
			)
		})
		.catch(() => {
			resolve([])
		})
})

const schema: (config: SchemaConfig) => Schema = props => {
	const { graph, cell, readOnly } = props
	const { shape, data, source } = cell ?? {}
	const { map } = dict ?? {}
	const isHide = (key: string) => {
		return !config[data?.code]?.info?.includes(key)
	}
	const { data: sData } = (source?.cell && graph?.getCellById(source?.cell)) || {}
	const conditionName = dict?.tool_link_business_form?.[sData?.businessForm]
	const info: Partial<SchemaBase> = {
		activity: {
			paymentMethod: {
				type: 'array',
				title: '支付方式',
				placeholder: '请选择支付方式',
				widget: 'select',
				required: true,
				enum: map?.finance_order_payment_method?.map(e => e.value),
				enumNames: map?.finance_order_payment_method?.map(e => e.label),
				hidden: isHide('paymentMethod'),
				props: {
					allowClear: true,
					mode: 'multiple'
				}
			},
			paymentRatio: {
				type: 'number',
				title: '支付比例',
				placeholder: '请输入支付比例',
				min: 0,
				max: 100,
				required: true,
				widget: 'inputNumber',
				readOnlyWidget: 'paymentRatioReadOnly',
				hidden: isHide('paymentRatio'),
				props: {
					addonAfter: '%',
					precision: 2
				}
			},
			autoTakeOrder: {
				type: 'number',
				title: '自动接单',
				widget: 'radio',
				hidden: isHide('autoTakeOrder'),
				rules: [{ required: true, message: '请选择是否自动接单' }],
				props: {
					options: [
						{
							value: 1,
							label: '是，无需审批'
						},
						{
							value: 0,
							label: '否，需要审批'
						}
					]
				}
			},
			approvalId: {
				type: 'number',
				title: '审批流程',
				placeholder: '请选择审批流程',
				hidden: `{{formData.autoTakeOrder === 1 || ${isHide('approvalId')}}}`,
				widget: 'select',
				required: true,
				props: {
					allowClear: true,
					options: processList
				}
			},
			deliveryMethod: {
				type: 'array',
				title: '配送方式',
				placeholder: '请选择配送方式',
				widget: 'select',
				required: true,
				enum: map?.order_delivery_method?.map(e => e.value),
				enumNames: map?.order_delivery_method?.map(e => e.label),
				hidden: isHide('deliveryMethod'),
				props: {
					allowClear: true,
					mode: 'multiple'
				}
			}
		},
		gateway: {
			businessForm: {
				type: 'number',
				title: '业务形态',
				placeholder: '请选择业务形态',
				widget: 'select',
				enum: map?.tool_link_business_form?.map(col => col.value),
				enumNames: map?.tool_link_business_form?.map(col => col.label),
				rules: [{ required: true, message: '请选择业务形态' }],
				props: {
					allowClear: true
				}
			}
		},
		'bpmn-edge': {
			condition: {
				type: 'number',
				title: conditionName,
				placeholder: `请选择${conditionName}`,
				widget: 'select',
				enum: map?.order_delivery_info_type?.map(col => col.value),
				enumNames: map?.order_delivery_info_type?.map(col => col.label),
				props: {
					allowClear: true
				},
				rules: [{ required: true, message: `请选择${conditionName}` }]
			}
		}
	}
	const properties = info[shape ?? ''] ?? {}
	return {
		type: 'object',
		displayType: 'row',
		fieldCol: 19,
		readOnly,
		properties
	}
}

export { nodeSize, config, schema }

import { Schema } from '@/components/form-render'
import { CN_BOOLEAN, RULES } from '@/const'
import {
	dict,
	map,
	ORDER_WAREHOUSE_INFO,
	DELIVERY_TYPE_LIST,
	CREATE_BTN_LIST
} from '@/views/send-out-goods/redelivery-application/create/config'
import { ChangeEvent } from '@shared/deps/react'
import { isValidID } from '../../redelivery-application/create/components/receive-info-select/modal/utils'

const schema: Schema = {
	type: 'object',
	displayType: 'row',
	labelCol: 6,
	fieldCol: 18,
	properties: {
		t1: {
			type: 'html',
			readOnly: true,
			readOnlyWidget: 'title',
			props: {
				name: '基本信息'
			}
		},
		createdName: {
			type: 'string',
			title: '创建人',
			readOnly: true,
			span: 8
		},
		rootOrgName: {
			type: 'string',
			title: '销售公司',
			readOnly: true,
			span: 8
		},
		t2: {
			type: 'html',
			readOnly: true,
			readOnlyWidget: 'title',
			props: {
				name: '配送信息'
			}
		},
		deliveryMethod: {
			type: 'string',
			title: '配送方式',
			placeholder: '请选择配送方式',
			default: '3',
			widget: 'select',
			readOnly: true,
			span: 8,
			rules: [{ required: true, message: '请选择配送方式' }],
			props: {
				options: map?.order_delivery_method
			}
		},
		warehouseCode: {
			type: 'string',
			title: '指定发货基地',
			placeholder: '请选择指定发货基地',
			widget: 'select',
			readOnly: true,
			span: 8,
			rules: [{ required: true, message: '请选择指定发货基地' }],
			props: {
				options: ORDER_WAREHOUSE_INFO
			}
		},
		logisticsCompany: {
			type: 'string',
			title: '物流公司',
			placeholder: '请选择物流公司',
			widget: 'select',
			span: 8,
			rules: [{ required: true, message: '请选择物流公司' }],
			props: {
				options: map?.order_logistics_company_client
			}
		},
		acceptSetPacking: {
			type: 'number',
			title: '接受机组包装费',
			widget: 'radio',
			default: 1,
			enum: [1, 0],
			enumNames: ['是', '否'],
			span: 8
		},
		isInsured: {
			type: 'number',
			title: '是否需保价',
			widget: 'radio',
			default: 0,
			enum: [0, 1],
			enumNames: ['默认保价', '指定保价'],
			span: 8
		},
		// 保价金额
		insuredAmount: {
			type: 'number',
			title: '保价金额',
			placeholder: '请输入保价金额',
			hidden: `{{ formData.isInsured !== 1 }}`,
			widget: 'inputNumber',
			span: 8,
			rules: [{ required: true, message: '请输入保价金额' }],
			props: {
				min: 1,
				max: 1000000,
				precision: 2
			}
		},
		// 收货人姓名
		consigneeName: {
			type: 'string',
			title: '收货人姓名',
			placeholder: '请输入收货人姓名',
			span: 8,
			rules: [{ required: true, message: '请输入收货人姓名' }, ...CN_BOOLEAN],
			props: {
				allowClear: true,
				maxLength: 16
			}
		},
		// 收货人地址
		consigneeAddress: {
			type: 'object',
			title: '收货人地址',
			span: 16,
			widget: 'address',
			rules: [{ required: true, message: '请输入收货人地址' }]
		},
		// 收货人电话
		consigneePhoneNumber: {
			type: 'string',
			title: '收货人手机号',
			placeholder: '请输入收货人手机号码',
			span: 8,
			rules: [
				{ required: true, message: '请输入收货人手机号码' },
				RULES.BOOLEAN(1, '格式不正确、请检查，请输入手机号码')
			],
			props: {
				allowClear: true,
				maxLength: 11,
				onInput: (e: ChangeEvent<HTMLInputElement>) => {
					e.target.value = e.target.value.replace(/[^\d-]/g, '').replace(/-{2}/, '-')
				}
			}
		},
		idCardNumber: {
			type: 'string',
			title: '身份证号',
			placeholder: '请输入身份证号',
			span: 8,
			rules: [
				{ required: true, message: '请输入身份证号' },
				{
					validator: (rules, value) => {
						return value ? isValidID(value) : true
					},
					message: '身份证号格式不正确'
				}
			],
			props: {
				allowClear: true,
				maxLength: 18,
				onInput: (e: ChangeEvent<HTMLInputElement>) => {
					e.target.value = e.target.value.replace(/[^\dXx]/g, '').replace(/(X|x){2}/, e => e.slice(0, 1))
				}
			}
		},
		t3: {
			type: 'html',
			readOnly: true,
			readOnlyWidget: 'title',
			props: {
				name: '商品明细'
			}
		},
		redevelopmentPlanItemList: {
			type: 'array',
			widget: 'commodityInfo',
			fieldCol: 24
		}
	}
}

export { dict, map, DELIVERY_TYPE_LIST, CREATE_BTN_LIST, ORDER_WAREHOUSE_INFO, schema }

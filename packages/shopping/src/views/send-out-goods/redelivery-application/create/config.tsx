import { Schema } from '@/components/form-render'
import { DictHandler } from '@/utils'
import { ObjectMapStructure } from '@/utils/dict.handler'
import { CN_BOOLEAN } from '@/const'
import { DELIVERY_TYPE } from './components/receive-info-select/modal/config'
import { getDeliveryConfig } from './utils'

enum COMPONENT_STATUS {
	CREATE = 1,
	UPDATE = 2
}

const keys = `order_delivery_method,order_delivery_type,order_delivery_info_redevelopment_status,order_warehouse_info,order_delivery_method,order_logistics_company_client,order_delivery_detail_status,order_delivery_vehicle_specifications,order_delivery_info_redevelopment_finance_status,order_delivery_redevelopment_not_satisfiable_reason,order_logistics_company,order_delivery_less_than_carload_type`

const dict = await DictHandler(keys, { structure: ObjectMapStructure })

const { map } = dict ?? {}

const ORDER_WAREHOUSE_INFO = map?.order_warehouse_info?.map(({ label, value }) => ({
	label: `${label}-${value}`,
	value
}))

const { SMALL_WAREHOUSE, CONSTRUCTION_SITEADDRESS, SELF_PICKUP } = DELIVERY_TYPE

enum DELIVERY_METHOD {
	GROUNDLINE = '1',
	SELF_PICKUP = '2',
	LESS_THAN_TRUCKLOAD = '3',
	SMALL_AND_MEDIUM_SIZED_CARS = '4'
}

const PERMITTED_LIST = [1, 2, 3].map(key => key.toString())
const DELIVERY_TYPE_LIST = map?.order_delivery_type?.filter(item => PERMITTED_LIST.includes(item.value ?? ''))
const CREATE_BTN_LIST = DELIVERY_TYPE_LIST?.map((item, index) => ({
	key: item.value ?? index,
	label: item.label
}))

const DELIVERY_METHOD_ENUM = {
	[SMALL_WAREHOUSE]: map?.order_delivery_method?.filter(item => item.value === DELIVERY_METHOD.GROUNDLINE),
	[CONSTRUCTION_SITEADDRESS]: map?.order_delivery_method?.filter(item =>
		[DELIVERY_METHOD.GROUNDLINE, DELIVERY_METHOD.SMALL_AND_MEDIUM_SIZED_CARS].map(String).includes(item.value ?? '')
	),
	[SELF_PICKUP]: map?.order_delivery_method?.filter(item => item.value === DELIVERY_METHOD.SELF_PICKUP)
}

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
			span: 24,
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
			span: 24,
			fieldCol: 24,
			props: {
				name: '配送信息'
			}
		},
		deliveryType: {
			type: 'string',
			title: '配送类型',
			widget: 'radio',
			readOnly: true,
			enum: DELIVERY_TYPE_LIST?.map(item => item.value ?? ''),
			enumNames: DELIVERY_TYPE_LIST?.map(item => item.label),
			rules: [{ required: true, message: '请选择配送类型' }]
		},
		deliveryMethod: {
			type: 'string',
			title: '配送方式',
			placeholder: '请选择配送方式',
			widget: 'select',
			hidden: '{{ !formData.deliveryType }}',
			span: 8,
			rules: [{ required: true, message: '请选择配送方式' }]
		},
		pickupTime: {
			type: 'string',
			title: '自提时间',
			widget: 'datePicker',
			span: 8,
			hidden: `{{ formData.deliveryMethod !== '2' }}`,
			rules: [{ required: true, message: '请选择自提时间' }],
			props: {
				allowClear: true,
				showTime: {
					format: 'HH:mm',
					hideDisabledOptions: true
				},
				format: 'YYYY-MM-DD HH:mm'
			}
		},
		warehouseCode: {
			type: 'string',
			title: `{{ formData.deliveryMethod === '2' ? '提货基地' :  '指定发货基地' }}`,
			placeholder: '请选择指定发货基地',
			widget: 'select',
			hidden: `{{ !formData.deliveryType }}`,
			span: 8,
			readOnly: true,
			rules: [{ required: true, message: '请选择指定发货基地' }],
			props: {
				options: ORDER_WAREHOUSE_INFO
			}
		},
		multiplePlacesUnload: {
			type: 'number',
			title: '是否两地卸货',
			hidden: `{{ formData.deliveryType !== '2' }}`,
			widget: 'radio',
			default: 1,
			enum: [2, 1],
			enumNames: ['是', '否'],
			span: 8
		},
		compactVehicleReason: {
			type: 'string',
			title: '中小车原因',
			placeholder: '请输入中小车原因',
			hidden: `{{ formData.deliveryType !== '2' || formData.deliveryMethod !== '4' }}`,
			fieldCol: 18,
			span: 16,
			rules: [{ required: true, message: '请输入中小车原因' }, ...CN_BOOLEAN],
			props: {
				allowClear: true,
				maxLength: 255
			}
		},
		vehicleSpecificationsList: {
			type: 'string',
			title: '车型规格',
			placeholder: '请选择车型规格',
			tooltip: '现场可进的车型规格',
			widget: 'select',
			hidden: `{{ formData.deliveryType !== '2' || formData.deliveryMethod !== '4' }}`,
			span: 8,
			rules: [{ required: true, message: '请选择车型规格' }],
			props: {
				mode: 'multiple',
				optionFilterProp: 'label',
				options: map.order_delivery_vehicle_specifications
			}
		},
		selfPickupFile: {
			type: 'array',
			title: '自提函',
			widget: 'inlineUpload',
			hidden: `{{ formData.deliveryMethod !== '2' }}`,
			span: 8,
			rules: [{ required: true, message: '请上传自提函' }],
			props: {
				accept: '.pdf,.png,.jpg,.jpeg'
			}
		},
		orderRedeliveryApplyList: {
			type: 'array',
			widget: 'orderRedeliveryApplyList',
			fieldCol: 24,
			hidden: `{{ !formData.deliveryType }}`,
			items: {
				type: 'object',
				properties: {
					orderConsigneeInfoDTO: {
						type: 'object',
						widget: 'receiveInfoSelect',
						rules: [{ required: true, message: '请选择收货人信息' }]
					},
					redevelopmentPlanItemList: {
						type: 'array',
						widget: 'commoditySelect',
						rules: [{ required: true, message: '请选择商品' }]
					}
				}
			}
		}
	}
}

const DELIVERY_CONFIG = await getDeliveryConfig()

export {
	COMPONENT_STATUS,
	dict,
	map,
	PERMITTED_LIST,
	DELIVERY_TYPE_LIST,
	CREATE_BTN_LIST,
	ORDER_WAREHOUSE_INFO,
	DELIVERY_METHOD_ENUM,
	DELIVERY_METHOD,
	schema,
	DELIVERY_CONFIG
}

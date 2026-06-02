import useLocation from '@/hooks/use-location'
import { getDictDetails } from '@/utils/common'
import { Schema } from '@/components/form-render'
import dayjs from '@shared/deps/dayjs'
import { RangePickerProps } from '@shared/deps/antd'
import { RadioChangeEvent } from '@shared/deps/antd'
import { ObjectMapStructure } from '@/utils/dict.handler'

const dict = await getDictDetails(
	'tool_shipping_address_info_address_type,order_delivery_method,finance_invoice_type,order_warehouse_info,order_type,order_delivery_status,commodity_product_line_value,commodity_price_type,finance_price_application_scene_type,finance_price_application_status,order_status,order_delivery_type,oppty_participation_mode,oppty_project_type,order_select_price_type,commodity_price_num_config,order_source,order_customer_name',
	false,
	ObjectMapStructure
)

const getQuarterTime = (type = 'date') => {
	var date = new Date()
	var hour = date.getHours()
	var minute = date.getMinutes()
	if (minute < 45) {
		minute = minute % 15 != 0 ? Math.ceil(minute / 15) * 15 : minute
	} else {
		minute = 0
		hour = hour + 1
	}
	return type == 'date'
		? dayjs(`${dayjs().format('YYYY-MM-DD')} ${hour}:${minute}`)
		: dayjs(`${hour}:${minute}`, 'HH:mm')
}

const disabledDate: RangePickerProps['disabledDate'] = current => {
	return current && current < dayjs().subtract(1, 'days').endOf('day')
}

const disabledTime = (date: any) => {
	return {
		disabledHours: () => [
			...(date?.format('DD') == dayjs().endOf('day').format('DD')
				? [...new Array(24).keys()].splice(0, dayjs().hour())
				: [])
		],
		disabledMinutes: () => [
			...(date?.format('HH') == dayjs().hour() && date?.format('DD') == dayjs().endOf('day').format('DD')
				? [...new Array(60).keys()].splice(0, dayjs().minute())
				: []),
			...[...new Array(60).keys()].filter(i => i % 15 !== 0)
		],
		disabledSeconds: () => []
	}
}

const getAddSchema = (changeRadio: (e: RadioChangeEvent) => void) => {
	const { state } = useLocation()
	const addSchema: Schema = {
		type: 'object',
		column: 1,
		displayType: 'row',
		colon: false,
		properties: {
			title2: {
				type: 'string',
				widget: 'titleBar',
				props: {
					label: '配送方式'
				}
			},
			deliveryType: {
				title: '配送类型',
				type: 'string',
				widget: 'radio',
				labelCol: 2,
				span: 23,
				rules: [{ required: true }],
				props: {
					options: [],
					onChange: changeRadio
				}
			},
			deliveryMethod: {
				title: '配送方式',
				type: 'string',
				widget: 'select',
				hidden: '{{ !formData.deliveryType }}',
				labelCol: 8,
				span: 6,
				fieldCol: 16,
				placeholder: '请选择',
				rules: [{ required: true }],
				props: {
					options: []
				}
			},
			warehouseCode: {
				title: '提货基地',
				type: 'number',
				widget: 'select',
				span: 6,
				labelCol: 8,
				fieldCol: 16,
				placeholder: '请选择',
				hidden: '{{ !formData.deliveryType }}',
				disabled: "{{formData.deliveryType === '6'}}",
				required: "{{!['1','2','4'].includes(formData.deliveryType)}}",
				props: {
					options: dict.map.order_warehouse_info.map((val: { label: string; value: string }) => ({
						label: val.label + '--' + val.value,
						value: val.value
					})),
					allowClear: true
				}
			},
			selfPickupFile: {
				title: '自提函文件',
				type: 'array',
				widget: 'inlineUpload',
				span: 6,
				labelCol: 10,
				fieldCol: 14,
				extra: '支持类型：pdf，图片',
				hidden: "{{ formData.deliveryMethod !== '2'}}",
				props: {
					accept: '.pdf,.jpg,.jpeg,.png',
					singleMaxSize: 20,
					singleDocumentMaxSize: 20,
					downLoad: state?.deliveryId
				},
				rules: [{ required: true, message: '请上传附件' }]
			},
			directFile: {
				title: '直发函文件',
				type: 'array',
				widget: 'inlineUpload',
				span: 6,
				labelCol: 10,
				fieldCol: 14,
				extra: '支持类型：pdf，word文档，图片',
				hidden: true,
				props: {
					accept: '.pdf,.jpg,.jpeg,.png,.doc,.docx',
					singleMaxSize: 20,
					singleDocumentMaxSize: 20,
					downLoad: state?.deliveryId
				},
				rules: [{ required: true, message: '请上传附件' }]
			},
			deliveryDetails: {
				title: '',
				type: 'html',
				widget: 'DeliveryDetails',
				hidden: '{{ !formData.deliveryType }}',
				fieldCol: 24,
				props: {
					deliveryType: '{{ formData.deliveryType }}'
				}
			},
			pickupTime: {
				title: '自提时间',
				type: 'string',
				widget: 'datePicker',
				labelCol: 2,
				span: 23,
				hidden: "{{ !['3','6'].includes(formData.deliveryType)}}",
				rules: [
					{ required: true },
					{
						validator: (_: any, value: number) => {
							const dateValue = new Date(value).getTime()
							const curDate = dayjs().valueOf()
							if (value && curDate && dateValue < curDate) {
								return false
							} else {
								return true
							}
						},
						message: '自提时间需大于当前时间'
					}
				],
				props: {
					showTime: {
						format: 'HH:mm',
						hideDisabledOptions: true,
						defaultValue: getQuarterTime('time')
					},
					format: 'YYYY-MM-DD HH:mm',
					disabledDate: disabledDate,
					disabledTime: disabledTime
				}
			}
		}
	}
	return addSchema
}

const addSchema2: Schema = {
	type: 'object',
	column: 1,
	displayType: 'row',
	colon: false,
	properties: {
		planDeliveryTime: {
			title: '计划发货时间',
			type: 'string',
			widget: 'datePicker',
			labelCol: 1.5,
			required: true,
			props: {
				disabledDate: disabledDate
			}
		}
	}
}

//  选择价格下拉选项
// const choosePriceDropdown = [
// 	{ label: '使用基准价', key: '1' },
// 	{ label: '使用指定价', key: '2' },
// 	{ label: '使用价格申请单', key: '3' }
// ]
const choosePriceDropdown = dict.map?.order_select_price_type.map((i: { label: string; value: string }) => {
    return {
        label: i.label,
        key: i.value
    }
})
//  西藏，新疆
const FIRST_POSTAGE_GROUP = ['540000', '650000']

//  青海，海南
const SECOND_POSTAGE_GROUP = ['630000', '460000']

//  关联价格类型枚举
enum CHOOSE_PRICE_TYPE_ENUM {
	BASIC = 1,
	DESIGNATED = 2,
	PRICEAPPLY = 3,
    REBATE = 4
}

//  包邮等级地区
enum POSTAGE_GRADE {
	FIRST = 'first', //  一级包邮
	SECOND = 'second', //  二级包邮
	THIRD = 'third' //  其他包邮
}

//  包邮地区校验结果
enum POSTAGE_RESULT {
	NONE = 'none', //  不校验
	CONFIRM = 'confirm', //  二次确认
	FAIL = 'fail' //  校验失败
}

enum REBATE_NUM_CONFIG {
    /** 不限制 */
    INFINITY = 1,
    /** 有限制 */
    LIMITED = 2,
}

export {
	dict,
	getAddSchema,
	addSchema2,
	choosePriceDropdown,
	FIRST_POSTAGE_GROUP,
	SECOND_POSTAGE_GROUP,
	CHOOSE_PRICE_TYPE_ENUM,
	POSTAGE_GRADE,
	POSTAGE_RESULT,
    REBATE_NUM_CONFIG
}

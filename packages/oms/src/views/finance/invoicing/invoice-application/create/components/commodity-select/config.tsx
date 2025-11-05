import { Schema } from '@/components/form-render'
import { CN_BOOLEAN } from '@/const'
import { getChannelOutletsOptions } from './util'
import { dict } from './commodity-table/config'

const channelOutletsOptions = await getChannelOutletsOptions()

const schema: Schema = {
	type: 'object',
	displayType: 'row',
	labelCol: 8,
	fieldCol: 16,
	column: 4,
	colon: false,
	properties: {
		t1: {
			type: 'html',
			widget: 'title',
			span: 24,
			props: {
				name: '选择客户'
			}
		},
		channelOutletsId: {
			type: 'number',
			title: '客户名称',
			widget: 'select',
			placeholder: '请选择客户名称',
			props: {
				fieldNames: {
					label: 'name',
					value: 'id'
				},
				showSearch: true,
				optionFilterProp: 'name',
				options: channelOutletsOptions
			}
		},
		t2: {
			type: 'html',
			widget: 'title',
			span: 24,
			hidden: '{{ !formData.channelOutletsId }}',
			props: {
				name: '选择商品',
				style: {
					marginTop: 64
				}
			}
		},
		orderCodeLike: {
			type: 'string',
			title: '订单号',
			placeholder: '请输入订单号',
			hidden: '{{ !formData.channelOutletsId }}',
			rules: CN_BOOLEAN,
			props: {
				allowClear: true,
				maxLength: 100
			}
		},
		codeLike: {
			type: 'string',
			title: '发货单号',
			placeholder: '请输入发货单号',
			hidden: '{{ !formData.channelOutletsId }}',
			rules: CN_BOOLEAN,
			props: {
				allowClear: true,
				maxLength: 100
			}
		},
		saleCodeLike: {
			type: 'string',
			title: '销售单号',
			placeholder: '请输入销售单号',
			hidden: '{{ !formData.channelOutletsId }}',
			rules: CN_BOOLEAN,
			props: {
				allowClear: true,
				maxLength: 100
			}
		},
		actualDeliveryTime: {
			type: 'array',
			title: '实际发货时间',
			widget: 'dateRange',
			hidden: '{{ !formData.channelOutletsId }}'
		},
		invoiceCategoryList: {
			type: 'number',
			title: '品类',
			widget: 'select',
			placeholder: '请选择品类',
			hidden: '{{ !formData.channelOutletsId }}',
			props: {
				showSearch: true,
				mode: 'multiple',
				options: dict.map.finance_invoice_application_category
			}
		},
		commodityModelLike: {
			type: 'string',
			title: '型号',
			placeholder: '请输入商品型号',
			hidden: '{{ !formData.channelOutletsId }}',
			rules: CN_BOOLEAN,
			props: {
				allowClear: true,
				maxLength: 100
			}
		},
		commodityCodeLike: {
			type: 'string',
			title: '商品编码',
			placeholder: '请输入商品编码',
			hidden: '{{ !formData.channelOutletsId }}',
			rules: CN_BOOLEAN,
			props: {
				allowClear: true,
				maxLength: 100
			}
		},
		saleOrderTypeList: {
			type: 'array',
			title: '销售订单类型',
			placeholder: '请选择销售订单类型',
			widget: 'select',
			hidden: '{{ !formData.channelOutletsId }}',
			props: {
				allowClear: true,
				mode: 'multiple',
				maxTagCount: 'responsive',
				options: dict.map.order_sale_order_type
			}
		},
		actions: {
			type: 'html',
			widget: 'actions',
			span: 24,
			fieldCol: 24,
			hidden: '{{ !formData.channelOutletsId }}'
		},
		commodityTable: {
			type: 'html',
			widget: 'commodityTable',
			span: 24,
			fieldCol: 24,
			hidden: '{{ !formData.channelOutletsId }}'
		}
	}
}

export { channelOutletsOptions, schema }


export const schema = (dict: Record<string, any>, adjustTypeOptions: Record<string, any>) => {
	const obj: any = {
		type: 'object',
		column: 2,
		labelWidth: 90,
		displayType: 'row',
		properties: {
			titleBar1: {
				type: 'string',
				widget: 'titleBar',
				props: {
					label: '计划月份及产品线'
				},
				cellSpan: 2
			},
			productLine: {
				type: 'string',
				title: '产品线',
				widget: 'select',
				placeholder: '请选择产品线',
				props: {
					allowClear: true,
					options: dict?.commodity_product_line_value
				},
				rules: [{ required: true, message: '请选择产品线' }],
				fieldCol: 10
			},
			planMonth: {
				type: 'string',
				title: '计划月份',
				// widget: 'monthRange',
				format: 'month',
				rules: [{ required: true, message: '请选择计划月份' }],
				fieldCol: 10
			},
			titleBar2: {
				type: 'string',
				widget: 'titleBar',
				props: {
					label: '调整类型'
				},
				cellSpan: 2
			},
			adjustType: {
				type: 'string',
				title: '',
				widget: 'radio',
				props: {
					options: adjustTypeOptions
				},
				rules: [{ required: true, message: '请选择调整类型' }],
				cellSpan: 2
			},
			titleBar3: {
				type: 'string',
				widget: 'titleBar',
				props: {
					label: '调整范围'
				},
				cellSpan: 2
			},
			adjustRange: {
				type: 'string',
				title: '',
				widget: 'chooseRadio',
				dependencies: ['adjustType'],
				props: {
					options: dict?.order_month_plan_adjust_range
				},
				rules: [{required: true, message: '请选择调整范围' }],
				cellSpan: 2
			}
		}
	}
	return obj
}

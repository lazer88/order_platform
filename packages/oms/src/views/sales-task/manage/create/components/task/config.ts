import { Schema } from '@/components/form-render'

const schema: Schema = {
	type: 'object',
	column: 4,
	labelCol: 7,
	fieldCol: 17,
	displayType: 'row',
	readOnly: true,
	colon: true,
	properties: {
		t1: {
			type: 'html',
			widget: 'title',
			span: 24,
			props: {
				name: '基础信息'
			}
		},
		name: {
			type: 'string',
			title: '任务名称'
		},
		productionCategoryId: {
			type: 'number',
			title: '任务品类',
			readOnlyWidget: 'category'
		},
		salesYear: {
			type: 'number',
			title: '销售年度',
			widget: 'year'
		},
		timeRange: {
			type: 'array',
			title: '任务时间范围',
			readOnlyWidget: 'dateRange'
		},
		detail: {
			readOnly: false,
			type: 'object',
			widget: 'detail',
			span: 24,
			rules: [{ required: true, message: '任务明细不能为空' }]
		}
	}
}

export { schema }

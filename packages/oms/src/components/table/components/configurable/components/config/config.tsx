import { Schema } from '@/components/form-render'

const schema: Schema = {
	type: 'object',
	column: 3,
	displayType: 'row',
	properties: {
		left: {
			type: 'number',
			title: '左冻结列数',
			placeholder: '请输入左冻结列数',
			props: {
				min: 0,
				max: 100
			}
		},
		right: {
			type: 'number',
			title: '右冻结列数',
			placeholder: '请输入右冻结列数',
			props: {
				min: 0,
				max: 100
			}
		},
		columns: {
			type: 'array',
			span: 24,
			fieldCol: 24,
			widget: 'columns'
		}
	}
}

export { schema }

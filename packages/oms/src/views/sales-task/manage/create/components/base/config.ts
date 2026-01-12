import { Schema } from '@/components/form-render'
import { category } from '@/views/sales-task/category/config'
import { getUserInfo } from './util'
import DictHandler, { STRUCTURE } from '@/utils/dict.handler'
import dayjs from 'dayjs'

const dict = await DictHandler(`sales_quota_sales_company`, { structure: STRUCTURE.OBJECT_MAP })

const { deptName } = await getUserInfo()

const schema: Schema = {
	type: 'object',
	displayType: 'row',
	labelCol: 7,
	fieldCol: 17,
	properties: {
		t1: {
			type: 'html',
			widget: 'title',
			span: 24,
			props: {
				name: '基础信息'
			}
		},
		// 所属部门
		deptName: {
			type: 'number',
			title: '所属部门',
			placeholder: '请选择所属部门',
			// widget: 'select',
			disabled: true,
			default: deptName
		},
		// 销售年度
		salesYear: {
			type: 'string',
			title: '销售年度',
			placeholder: '请选择销售年度',
			widget: 'datePicker',
			rules: [{ required: true, message: '请选择销售年度' }],
			props: {
				picker: 'year',
				format: 'YYYY',
				allowClear: true,
				disabledDate: (date: dayjs.ConfigType) => {
					return dayjs(date).add(1, 'year').isBefore(dayjs().endOf('year'))
				}
			}
		},
		// 任务名称
		name: {
			type: 'string',
			title: '任务名称',
			placeholder: '请输入任务名称',
			rules: [
				{ required: true, message: '请输入任务名称' },
				{ pattern: /^\S+$/, message: '任务名称不能包含空格' }
			],
			props: {
				allowClear: true,
				maxLength: 50
			}
		},
		// 任务品类
		productionCategoryId: {
			type: 'string',
			title: '任务品类',
			placeholder: '请选择任务品类',
			widget: 'treeSelect',
			rules: [{ required: true, message: '请输入任务品类' }],
			props: {
				allowClear: true,
				fieldNames: {
					label: 'name',
					value: 'id',
					children: 'children'
				},
				treeData: category
			}
		},
		// 任务时间范围
		timeRange: {
			type: 'string',
			title: '任务时间范围',
			widget: 'dateRange',
			rules: [{ required: true, message: '请选择任务时间范围' }],
			props: {
				allowClear: true
			}
		},
		t2: {
			type: 'html',
			widget: 't2',
			span: 24
		},
		// 销售公司
		selectedChannelCodeList: {
			type: 'array',
			default: dict.map?.sales_quota_sales_company?.map(({ value }) => value),
			widget: 'channel',
			span: 24,
			fieldCol: 24,
			rules: [{ required: true, message: '请选择销售公司' }],
			props: {
				options: dict.map?.sales_quota_sales_company
			}
		}
	}
}

export { dict, schema }

import React from 'react'
import { Schema } from '@/components/form-render'
import { TASK_TEMPLATE } from '../../../config'

const templateSourceMap = {
	[TASK_TEMPLATE.PERIODICITY]: `https://yxythpt.oss-cn-shenzhen.aliyuncs.com/2025-12-09/98f97cd5d6a3426e8e537436e797851e.周期模版.xlsx`,
	[TASK_TEMPLATE.INDICATORS]: `https://yxythpt.oss-cn-shenzhen.aliyuncs.com/2025-12-09/87001607e64049bd96ca2343296fb9bb.多指标任务模版.xlsx`
}

const getSchema: (config: Partial<{ addonAfter: React.FC }>) => Schema = config => ({
	type: 'object',
	displayType: 'row',
	labelCol: 7,
	fieldCol: 17,
	properties: {
		file: {
			type: 'object',
			title: '上传文件',
			placeholder: '请选择文件',
			widget: 'fileSelect',
			rules: [{ required: true, message: '请选择文件' }],
			props: {
				accept: '.xlsx,.xls',
				maxSize: 5,
				tooltip: false,
				addonAfter: config.addonAfter,
				key: Date.now()
			}
		}
	}
})

export { templateSourceMap, getSchema }

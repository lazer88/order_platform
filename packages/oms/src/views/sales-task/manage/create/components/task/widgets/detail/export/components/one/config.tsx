import React from 'react'
import { Schema } from '@/components/form-render'
import { TASK_TEMPLATE_TYPE } from '../../../config'
import { getSalesTaskImportByMultiIndicator, getSalesTaskImportByPeriod } from '@/api/sales-task/manage'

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
				result: 'file',
				addonAfter: config.addonAfter,
				key: Date.now()
			}
		}
	}
})

const IMPORT_REQUEST = {
	[TASK_TEMPLATE_TYPE.PERIODICITY]: getSalesTaskImportByPeriod,
	[TASK_TEMPLATE_TYPE.INDICATORS]: getSalesTaskImportByMultiIndicator
}

export { getSchema, IMPORT_REQUEST }

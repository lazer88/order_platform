import { FormInstance, SchemaBase } from '@/components/form-render'
import { RefObject } from '@shared/deps/react'
import { TableHistory } from './interface'
import _ from '@shared/deps/lodash'

const getSchemaHidden = (hidden: string, formData: any) => {
	try {
		if (/(\{\{)(.*)(\}\})/.test(hidden)) {
			const fun = new Function('formData', 'return ' + hidden.replace(/(\{\{)(.*)(\}\})/, '$2'))
			return fun(formData ?? {})
		}
	} catch (error) {
		console.warn(error)
	}
}

const getSchemaSpans = (
	form: RefObject<FormInstance>,
	history: Partial<TableHistory> = {},
	properties: SchemaBase['properties']
) => {
	const list = Object.keys(properties ?? {})
	return list.flatMap(key => {
		const schema = form.current?.getSchemaByPath(key) ?? properties?.[key]
		const { span = 6, cellSpan = 1 } = schema
		const isString = typeof schema.hidden === 'string'
		const hidden = isString ? getSchemaHidden(schema.hidden, history?.formData) : schema.hidden
		return !hidden ? [span * cellSpan] : []
	})
}

const findFirstIndex = (arr: number[]) => {
	let sum = 0
	for (let i = 0; i < arr.length; i++) {
		sum += arr[i]
		if (sum >= 24) {
			return i
		}
	}
	return -1 // 如果数组总和超过24则返回数组长度（根据需求调整
}

const fionFoldActionSpan = (arr: number[] = [], foldActionIndex: number = 0) => {
	if (foldActionIndex === -1) {
		console.log(foldActionIndex, arr)
		return 24 - arr.reduce((a, b) => a + b, 0)
	}
	const span = _.cloneDeep(arr)
		.splice(0, foldActionIndex)
		.reduce((a, b) => a + b)
	return 24 - span
}

const getSchemaCount = (
	form: RefObject<FormInstance>,
	history: Partial<TableHistory> = {},
	properties: SchemaBase['properties']
) => {
	const list = getSchemaSpans(form, history, properties)
	const FOLD_ACTION_INDEX = findFirstIndex(list)
	const FOLD_ACTION_SPAN = fionFoldActionSpan(list, FOLD_ACTION_INDEX)
	const ACTION_SPAN = FOLD_ACTION_INDEX === -1 ? 24 : 24 - (list.reduce((a, b) => a + b) % 24)
	return {
		FOLD_ACTION_INDEX: FOLD_ACTION_INDEX + 1,
		FOLD_ACTION_SPAN,
		ACTION_SPAN
	}
}

export { getSchemaCount }

import { FormData } from './interface'
import { getTextHash } from '@/utils'
import { ColumnGroupType, ColumnsType, ColumnType } from '@shared/deps/antd'
import React from '@shared/deps/react'
import { TableConfigColumns } from '../../interface'
import type { AnyObject } from '@shared/deps/antd'
import { SummaryColumnType } from '../summary/interface'

const getTextContent = (node?: React.ReactNode): string => {
	if (typeof node === 'string') {
		return node
	}
	if (typeof node === 'number') {
		return String(node)
	}
	if (Array.isArray(node)) {
		return node.map(getTextContent).join('')
	}
	if (React.isValidElement(node)) {
		const children = node.props.children
		if (children) {
			return getTextContent(children)
		}
	}
	return ''
}

const getColumnKey = <RecordType = AnyObject>(
	column: ColumnType<RecordType> | Partial<SummaryColumnType<RecordType>>
): string => {
	const { dataIndex, title } = column
	const value = getTextContent(dataIndex || title)
	return getTextHash(value) // 返回无符号哈希值的十六进制字符串
}

const getColumnsMerge = (columns: Partial<TableConfigColumns>[], formData: FormData) => {
	const { fixedLeftSize, fixedRightSize, tableConfigScrollX, tableConfigColumns } = formData
	const list = columns.map((item, index) => {
		const { id, title, code } = item
		const { show, align, width = 70, originalWidth, items } = tableConfigColumns?.[index] ?? {}
		const fixed = index < fixedLeftSize ? 'left' : index >= columns.length - fixedRightSize ? 'right' : void 0
		return {
			id,
			title,
			code,
			show,
			align,
			width,
			items,
			fixed,
			originalWidth,
			sort: index + 1
		} as const
	})
	return {
		tableConfigColumns: list,
		tableConfigScrollX
	}
}

export { getTextContent, getColumnKey, getColumnsMerge }

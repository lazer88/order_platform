import CryptoJS from 'crypto-js'
import React from 'react'
import ReacerDomServer from 'react-dom/server'
import { Column, ColumnsMergeConfig } from './interface'
import { ColumnsType } from '@shared/deps/antd'

const stringToMd5 = (str: string) => {
	return CryptoJS.MD5(str).toString()
}

const getCellId = (record: Partial<Column>) => {
	const { title, dataIndex } = record
	if (dataIndex) {
		return stringToMd5(JSON.stringify(dataIndex))
	}
	if (React.isValidElement(title)) {
		return stringToMd5(ReacerDomServer.renderToString(title))
	}
	if (typeof title === 'string') {
		return stringToMd5(title)
	}
	return stringToMd5(JSON.stringify(title))
}

const getColumns = <RecordType>(options: Partial<ColumnsMergeConfig<RecordType>>): ColumnsType<RecordType> => {
	const { parent, columns = [], config = {}, onHeaderCellResizabel } = options
	return columns
		.map((item, index) => {
			const { fixed: _fixed, align: _align, title, dataIndex, width: _width, children } = item as Partial<Column>
			const cellId = getCellId({ title, dataIndex })
			const {
				fixed = _fixed,
				align = _align,
				width = _width,
				hidden = false,
				sort = index,
				children: subCofnig
			} = config[cellId] ?? {}
			return {
				...item,
				fixed,
				align,
				width,
				hidden,
				sort,
				children: getColumns({ parent: cellId, columns: children, config: subCofnig, onHeaderCellResizabel }),
				onHeaderCell: () => ({ cellId, width, onHeaderCellResizabel }),
				onCell: () => ({ width })
			}
		})
		.sort((a, b) => a.sort - b.sort) as ColumnsType<RecordType>
}

export { getCellId, getColumns }

import CryptoJS from 'crypto-js'
import React from 'react'
import ReacerDomServer from 'react-dom/server'
import { Column, ColumnsMergeConfig } from './interface'
import { AnyObject, ColumnsType } from '@shared/deps/antd'

const stringToMd5 = (str: string) => {
	return CryptoJS.MD5(str).toString()
}

const getCellId = <RecordType = AnyObject>(record: Partial<Column<RecordType>>) => {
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

const getColumns = <RecordType = AnyObject>(
	options: Partial<ColumnsMergeConfig<RecordType>>
): ColumnsType<RecordType> => {
	const { columns = [], config = {}, resize, stop } = options
	return columns
		.map((item, index) => {
			if ('children' in item) {
				const { fixed: _fixed, align: _align = 'left', title, width: _width, children } = item
				const cellId = getCellId({ title })
				const {
					fixed = _fixed,
					align = _align,
					width = _width,
					hidden = false,
					sort = index
				} = config[cellId] ?? {}
				return {
					...item,
					defaultWidth: _width,
					fixed,
					align,
					width,
					hidden,
					sort,
					children: getColumns({ columns: children, config, resize, stop }),
					onHeaderCell: () => ({ cellId, width, resize }),
					onCell: () => ({ width })
				}
			} else {
				const { fixed: _fixed, align: _align = 'left', title, dataIndex, width: _width } = item
				const cellId = getCellId({ title, dataIndex })
				const {
					fixed = _fixed,
					align = _align,
					width = _width,
					hidden = false,
					sort = index
				} = config[cellId] ?? {}
				return {
					...item,
					defaultWidth: _width,
					fixed,
					align,
					width,
					hidden,
					sort,
					onHeaderCell: () => ({ cellId, width, resize, stop }),
					onCell: () => ({ width })
				}
			}
		})
		.sort((a, b) => a.sort - b.sort) as ColumnsType<RecordType>
}

export { getCellId, getColumns }

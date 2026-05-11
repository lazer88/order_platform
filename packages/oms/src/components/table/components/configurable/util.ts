import CryptoJS from 'crypto-js'
import React from 'react'
import ReacerDomServer from 'react-dom/server'
import { Column, ColumnsMergeConfig } from './interface'
import { AnyObject, ColumnsType } from '@shared/deps/antd'
import { getTextContent } from '@/components/table-config/components/config-modal/utils'
import { TableConfigColumns } from '@/components/table-config/interface'

const stringToMd5 = (str: string) => {
	return CryptoJS.MD5(str).toString()
}

const computeCellId = <RecordType = AnyObject>(record: Partial<Column<RecordType>>) => {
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

const getCellId = computeCellId

// 以原始 column item 为 key 缓存 cellId，避免每次 getColumns 递归都要重新 md5 / renderToString
const cellIdByColumnCache = new WeakMap<object, string>()

const getCellIdByColumn = <RecordType = AnyObject>(
	column: object,
	input: Partial<Column<RecordType>>
) => {
	const cached = cellIdByColumnCache.get(column)
	if (cached) return cached
	const next = computeCellId(input)
	cellIdByColumnCache.set(column, next)
	return next
}

// 按列缓存：只有当 derived 或 children 真的变化时才创建新对象，其他列保持同一引用，
// 这样 antd 对 columns 做 diff 时未改动的列的 onHeaderCell / onCell 返回值也是稳定对象，
// React.memo 的 cell 组件可以跳过重渲染。
interface ColumnCacheEntry {
	fixed: unknown
	align: unknown
	width: unknown
	hidden: boolean
	sort: number
	resize: unknown
	stop: unknown
	children?: unknown
	headerCellProps: object
	bodyCellProps: object
	result: object
}

const columnResultCache = new WeakMap<object, ColumnCacheEntry>()

const getColumns = <RecordType = AnyObject>(
	options: Partial<ColumnsMergeConfig<RecordType>>
): ColumnsType<RecordType> => {
	const { columns = [], config = {}, resize, stop } = options
	return columns
		.map((item, index) => {
			const isGroup = 'children' in item
			const { fixed: _fixed, align: _align = 'left', title, width: _width } = item as Partial<
				Column<RecordType>
			>
			const dataIndex = isGroup ? undefined : (item as Partial<Column<RecordType>>).dataIndex
			const cellId = isGroup
				? getCellIdByColumn(item, { title })
				: getCellIdByColumn(item, { title, dataIndex })
			const {
				fixed = _fixed,
				align = _align,
				width = _width,
				hidden = false,
				sort = index
			} = config[cellId] ?? {}

			const resolvedChildren = isGroup
				? getColumns({
						columns: (item as { children: ColumnsType<RecordType> }).children,
						config,
						resize,
						stop
				  })
				: undefined

			const prev = columnResultCache.get(item)
			if (
				prev &&
				prev.fixed === fixed &&
				prev.align === align &&
				prev.width === width &&
				prev.hidden === hidden &&
				prev.sort === sort &&
				prev.resize === resize &&
				prev.stop === stop &&
				prev.children === resolvedChildren
			) {
				return prev.result
			}

			const headerCellProps = isGroup ? { cellId, width, resize } : { cellId, width, resize, stop }
			const bodyCellProps = { width }
			const onHeaderCell = () => headerCellProps
			const onCell = () => bodyCellProps

			const result = {
				...item,
				defaultWidth: _width,
				fixed,
				align,
				width,
				hidden,
				sort,
				...(isGroup ? { children: resolvedChildren } : {}),
				onHeaderCell,
				onCell
			}

			columnResultCache.set(item, {
				fixed,
				align,
				width,
				hidden,
				sort,
				resize,
				stop,
				children: resolvedChildren,
				headerCellProps,
				bodyCellProps,
				result
			})

			return result
		})
		.sort((a, b) => (a as { sort: number }).sort - (b as { sort: number }).sort) as ColumnsType<RecordType>
}

const columnsToTableConfigColumns = <RecordType = AnyObject>(
	columns: ColumnsType<RecordType> = []
): Partial<TableConfigColumns>[] => {
	return columns.map((item, index) => {
		const isGroup = 'children' in item
		const {
			title,
			width,
			align,
			fixed,
			hidden,
			required,
			defaultWidth
		} = item as Partial<Column<RecordType>> & { hidden?: boolean }
		const cellId = isGroup
			? getCellId({ title })
			: getCellId({ title, dataIndex: (item as Partial<Column<RecordType>>).dataIndex })
		const titleText = getTextContent(title) || cellId
		const sort = Math.max(1, Math.min(10000, index + 1))
		return {
			code: cellId,
			title: titleText,
			width: typeof width === 'number' ? width : undefined,
			originalWidth: typeof defaultWidth === 'number' ? defaultWidth : undefined,
			align: align ?? 'left',
			fixed,
			show: !hidden,
			sort,
			required,
			items: isGroup ? columnsToTableConfigColumns((item as { children: ColumnsType<RecordType> }).children) : []
		} as Partial<TableConfigColumns>
	})
}

const tableColumnsToConfigColumns = (
	tableConfigColumns: Partial<TableConfigColumns>[] = []
): Record<string, Partial<Column>> => {
	return tableConfigColumns.reduce<Record<string, Partial<Column>>>((acc, item) => {
		const { code, title, width, originalWidth, align, fixed, show, sort, required, items = [] } = item
		if (code) {
			acc[code] = {
				title,
				width,
				defaultWidth: originalWidth,
				align,
				fixed,
				hidden: show === undefined ? false : !show,
				sort,
				required
			} as Partial<Column>
		}
		Object.assign(acc, tableColumnsToConfigColumns(items))
		return acc
	}, {})
}

export { getCellId, getColumns, columnsToTableConfigColumns, tableColumnsToConfigColumns }

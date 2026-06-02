import { ColumnGroupType, ColumnsType } from '@shared/deps/antd'
import { getColumnKey, getTextContent } from './components/config-modal/utils'
import { TableConfigColumns } from './interface'
import { ColumnType } from '@shared/deps/antd'
import type { AnyObject } from '@shared/deps/antd'
import style from './style.module.scss'
import _ from '@shared/deps/lodash'

// 如果存在多个相同的 dataIndex，则使用title作为唯一标识
const getColumn = <RecordType = AnyObject>(
	columns: ColumnsType<RecordType> = [],
	column: ColumnType<RecordType>,
	index: number
) => {
	const { dataIndex, ...rest } = column
	const repeat = columns.some((item: ColumnType<any>, i) => item.dataIndex === dataIndex && index !== i)
	return dataIndex !== void 0 && repeat ? rest : column
}

// 获取默认配置
const getTableConfigColumnsDefault = <RecordType = AnyObject>(
	columns: ColumnsType<RecordType> = []
): Partial<TableConfigColumns<RecordType>>[] => {
	return columns
		.map((col, index) => {
			const {
				title,
				width: _width,
				fixed: _fixed,
				align = 'left',
				required,
				children
			} = col as ColumnGroupType<RecordType> & { required?: boolean }
			const column = getColumn(columns, col, index)
			const code = getColumnKey(column)
			const width = typeof _width === 'number' ? _width : void 0
			const fixed = _fixed === true ? 'left' : typeof _fixed === 'string' ? _fixed : void 0
			return {
				code,
				title: getTextContent(title),
				width,
				originalWidth: width,
				fixed,
				align,
				show: true,
				required,
				sort: index + 1,
				items: getTableConfigColumnsDefault(children)
			}
		})
		.filter(col => col.title !== '序号')
}

const getTableConfigColumnsMerge = <RecordType = AnyObject>(
	columns: ColumnsType<RecordType> = [],
	tableConfigColumns: Partial<TableConfigColumns>[] = []
): Partial<TableConfigColumns>[] => {
	// 基本情况：如果没有已保存的配置，则返回默认配置。
	if (!tableConfigColumns || tableConfigColumns.length === 0) {
		return getTableConfigColumnsDefault(columns)
	}

	const originalColumns = columns.filter(col => col.title !== '序号')
	const configMap = new Map<string, Partial<TableConfigColumns>>(tableConfigColumns.map(col => [col.code!, col]))
	const originalIndexMap = new Map<string, number>(
		originalColumns.map((col, index) => [getColumnKey(getColumn(originalColumns, col, index)), index])
	)

	const configuredColumns: Partial<TableConfigColumns>[] = []
	const newColumns: Partial<TableConfigColumns>[] = []

	originalColumns.forEach((col, index) => {
		const columnKey = getColumnKey(getColumn(originalColumns, col, index))
		const savedConfig = configMap.get(columnKey)

		const {
			title,
			width: _width,
			fixed: _fixed,
			align = 'left',
			required,
			children
		} = col as ColumnGroupType<RecordType> & { required?: boolean }
		const width = typeof _width === 'number' ? _width : undefined

		if (savedConfig) {
			configuredColumns.push({
				...savedConfig,
				title: getTextContent(title),
				code: columnKey,
				required,
				originalWidth: width,
				items: getTableConfigColumnsMerge(children, savedConfig.items)
			})
		} else {
			newColumns.push({
				code: columnKey,
				title: getTextContent(title),
				width,
				originalWidth: width,
				fixed: _fixed === true ? 'left' : typeof _fixed === 'string' ? _fixed : undefined,
				align,
				show: true,
				required,
				items: getTableConfigColumnsDefault(children)
			})
		}
	})

	// 1. 创建已排序的“基础骨架”
	const finalMergedList = configuredColumns.sort((a, b) => (a.sort ?? 0) - (b.sort ?? 0))
	const finalCodeSet = new Set<string>(finalMergedList.map(c => c.code!))

	// 2. 智能插入新列
	newColumns.forEach(newCol => {
		const originalIndex = originalIndexMap.get(newCol.code!)
		if (originalIndex === undefined) {
			finalMergedList.push(newCol) // 如果找不到原始索引，直接追加
			return
		}

		let inserted = false

		// 2a. 向左查找邻居
		for (let i = originalIndex - 1; i >= 0; i--) {
			const prevColKey = getColumnKey(getColumn(originalColumns, originalColumns[i], i))
			if (finalCodeSet.has(prevColKey)) {
				const neighborIndex = finalMergedList.findIndex(c => c.code === prevColKey)
				if (neighborIndex !== -1) {
					finalMergedList.splice(neighborIndex + 1, 0, newCol)
					inserted = true
					break
				}
			}
		}

		if (inserted) return

		// 2b. 向右查找邻居
		for (let i = originalIndex + 1; i < originalColumns.length; i++) {
			const nextColKey = getColumnKey(getColumn(originalColumns, originalColumns[i], i))
			if (finalCodeSet.has(nextColKey)) {
				const neighborIndex = finalMergedList.findIndex(c => c.code === nextColKey)
				if (neighborIndex !== -1) {
					finalMergedList.splice(neighborIndex, 0, newCol)
					inserted = true
					break
				}
			}
		}

		if (inserted) return

		// 2c. 如果左右都找不到，则追加到末尾
		finalMergedList.push(newCol)
	})

	// 3. 重新计算最终的 sort 索引
	return finalMergedList.map((col, index) => ({
		...col,
		sort: index + 1
	}))
}

const getTableConfigColumns = (
	columns: ColumnsType = [],
	tableConfigColumns: Partial<TableConfigColumns>[] = [],
	paths: string[] = []
): ColumnsType<any> => {
	return columns
		.map((item, index) => {
			const column = getColumn(columns, item, index)
			const key = getColumnKey(column)
			const {
				title,
				width: _width,
				fixed: _fixed,
				align: _align = 'left',
				required,
				children,
				minWidth,
				maxWidth,
				...rest
			} = item as ColumnGroupType<any> & { required?: boolean; minWidth?: number; maxWidth?: number }
			const {
				width = typeof _width === 'number' ? _width : void 0,
				fixed,
				show = true,
				align = _align,
				sort,
				items
			} = tableConfigColumns.find(col => col.code === key) ?? { fixed: _fixed }
			if (title === '序号') {
				return {
					title,
					width: 60,
					fixed: 'left',
					align: 'center',
					className: style.serial_code,
					show: true,
					sort: 0,
					render: (value: any, record: any, index: number) => {
						const val = value?.['indexToRender'] ? value?.['indexToRender'] : index + 1
						return val
					}
				} as any
			}
			return _.omitBy(
				{
					title,
					width,
					fixed,
					show,
					required,
					align,
					sort,
					key,
					children: getTableConfigColumns(children, items, [...paths, key]),
					onHeaderCell: () => {
						return {
							width,
							id: key,
							paths: [...paths, key],
							hasChildren: !!children?.length, // 有内嵌标题的不显示可以移动表头
							title: title as string,
							minWidth,
							maxWidth
						}
					},
					...rest
				},
				_.isNull
			)
		})
		.filter(item => item.show)
		.sort((a, b) => (a.sort ?? 0) - (b.sort ?? 0))
}

const getWidthDiffer = (columns: Partial<TableConfigColumns>[], paths: string[], width: number) => {
	const value = paths.reduce((prev, curr) => {
		return prev + (columns.find(col => col.code === curr)?.width || 0)
	}, 0)
	return width - value
}

const buildNested = (keys: string[], width: number): Partial<TableConfigColumns>[] => {
	if (keys.length === 0) return []
	const [code, ...rest] = keys
	return rest.length === 0 ? [{ code, width }] : [{ code, items: buildNested(rest, width) }]
}

const getTableBody = (element?: HTMLElement): HTMLElement | undefined => {
	const list = Array.from(element?.children ?? [])
		.map(item => {
			if (item.classList.contains('ant-table-body')) {
				return item as HTMLElement
			} else {
				return getTableBody(item as HTMLElement)
			}
		})
		.filter(Boolean)
	return list.find(item => item?.classList.contains('ant-table-body'))
}

const customizer = (
	target: Partial<TableConfigColumns>,
	source: Partial<TableConfigColumns>
): Partial<TableConfigColumns> | Partial<TableConfigColumns>[] => {
	// 针对数组类型的属性（如 items）进行深度合并
	if (Array.isArray(target) && Array.isArray(source)) {
		return mergeByCode(target, source)
	}
	return source
}

const mergeByCode = (
	target: Partial<TableConfigColumns>[],
	source: Partial<TableConfigColumns>[]
): Partial<TableConfigColumns>[] => {
	return target.map(col => {
		const { code } = col
		if (source.some(col => col.code === code)) {
			return _.mergeWith(col, _.find(source, { code }), customizer)
		}
		return col
	})
}

export {
	getTableConfigColumnsDefault,
	getTableConfigColumnsMerge,
	getColumn,
	getTableConfigColumns,
	getWidthDiffer,
	buildNested,
	getTableBody,
	mergeByCode
}

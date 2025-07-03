import { Table } from '@shared/deps/antd'
import { SummaryArrayHandlerProps, SummaryColumnType } from './interface'
import { getColumnKey } from '../config-modal/utils'
import { getColumn } from '../../utils'
import Template from '@/components/template'
import { cx } from '@shared/deps'

const { Summary } = Table

const summaryArrayHandler: SummaryArrayHandlerProps = (data, columns = [], summary, rowSelection) => {
	// 创建映射，根据 title 或 dataIndex 找到列索引
	const COLUMN_INDEX_ENUM = columns.reduce<Record<string, number>>((acc, col, index) => {
		const column = getColumn(columns, col, index)
		const key = getColumnKey(column)
		acc[key] = index
		return acc
	}, {})

	const summaryFilter = summary
		.map(item => {
			const key = getColumnKey(item)
			const { fixed, align } =
				columns.find((col, index) => {
					const column = getColumn(columns, col, index)
					return getColumnKey(column) === key
				}) ?? {}
			return {
				...item,
				fixed,
				align,
				key
			}
		})
		.filter(item => item.key in COLUMN_INDEX_ENUM)

	const list = summaryFilter.reduce<Partial<SummaryColumnType>[]>((acc, item, index) => {
		const summaryMaxIndex = summaryFilter.length - 1
		if (index === summaryMaxIndex) {
			const columnsMaxIndex = columns.length - 1
			if (COLUMN_INDEX_ENUM[item.key] === columnsMaxIndex) {
				acc.push(item)
			} else {
				const colSpan = columnsMaxIndex - COLUMN_INDEX_ENUM[item.key]
				acc.push(item, { colSpan })
			}
		} else {
			const nextKey = summaryFilter[index + 1].key
			const fixedSize = columns
				.slice(COLUMN_INDEX_ENUM[item.key] + 1, COLUMN_INDEX_ENUM[nextKey])
				.filter(item => item.fixed).length
			// 计算当前colSpan
			if (fixedSize > 0) {
				const colSpan = COLUMN_INDEX_ENUM[nextKey] - COLUMN_INDEX_ENUM[item.key] - fixedSize
				acc.push(
					{ ...item, colSpan: 1 },
					...Array.from({ length: fixedSize }).map(() => ({
						className: 'ant-table-cell-fix-left',
						colSpan: 1
					})),
					{
						colSpan: colSpan - 1
					}
				)
			} else {
				const colSpan = COLUMN_INDEX_ENUM[nextKey] - COLUMN_INDEX_ENUM[item.key]
				acc.push({ ...item, colSpan: 1 }, { colSpan: colSpan - 1 })
			}
		}
		return acc
	}, [])
	return (
		<Summary fixed>
			<Summary.Row>
				<Template open={rowSelection}>
					<Summary.Cell index={0} colSpan={1} />
				</Template>
				{list.map((item, index) => {
					const { fixed, align, text, colSpan, render } = item
					return (
						<Summary.Cell
							className={cx({ ['ant-table-cell-fix-left']: fixed === 'left' })}
							index={index + (rowSelection ? 1 : 0)}
							align={align}
							colSpan={colSpan}
							key={index}
						>
							{render?.(data, index) || text}
						</Summary.Cell>
					)
				})}
			</Summary.Row>
		</Summary>
	)
}

export { summaryArrayHandler }

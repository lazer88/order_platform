import { getCellId } from '../../util'
import type { FixedType } from 'rc-table/lib/interface'
import { ColumnsType } from '../../'
import { Column } from '../../interface'

const traverse = (data: ColumnsType, parentFixed?: FixedType) => {
	return data?.reduce<Record<string, Partial<Column>>>((acc, cur, index) => {
		const id = getCellId(cur)
		const { title, fixed = parentFixed, align, hidden, width } = cur
		if ('children' in cur) {
			acc = { ...acc, ...traverse(cur.children, fixed) }
		}
		acc[id] = {
			title,
			fixed,
			align,
			hidden,
			width,
			sort: index
		}
		return acc
	}, {})
}

export { traverse }

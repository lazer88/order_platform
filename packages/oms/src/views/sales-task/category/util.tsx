import { Category, Resut, SeriesInOtherCategory } from './interface'
import _ from 'lodash'

const listToTree = (list: Partial<Resut>[], parent = 0) => {
	const group = _.groupBy(list, 'parent')
	const build = (p: number): Partial<Category>[] => {
		return (group[p] || []).map(item => {
			const { id = 0, name } = item
			return {
				id,
				name,
				children: build(id)
			}
		})
	}

	return build(parent)
}
const traverse = (menus: Partial<Category>[]) => {
	return menus.reduce<Map<React.Key, React.ReactNode>>((acc, cur) => {
		const { name, id = 0, children = [] } = cur
		if (children.length) {
			acc = new Map([...acc, ...traverse(children)])
		}
		acc.set(id, name)
		return acc
	}, new Map())
}

const getOmitByName = (value: string, data?: Partial<Category>[]): Partial<Category>[] | undefined => {
	return data?.reduce<Partial<Category>[]>((acc, cur) => {
		const { name = '', children, ...rest } = cur
		const list = getOmitByName(value, children)
		if ((name as string).includes(value) || list?.length) {
			acc.push({
				...rest,
				name: (
					<span
						dangerouslySetInnerHTML={{
							__html: (name as string).replace(value, `<a>${value}</a>`)
						}}
					/>
				),
				children: list
			})
		}
		return acc
	}, [])
}

const getSeriesOtherCategoryMap = (data: Partial<SeriesInOtherCategory>[] = []) => {
	return data?.reduce<Map<number, string>>((acc, cur) => {
		const { seriesId = 0, productionCategoryNames = [] } = cur
		const names = productionCategoryNames?.map(name => `【${name}】`).join('、')
		acc.set(seriesId, names)
		return acc
	}, new Map())
}

export { listToTree, traverse, getOmitByName, getSeriesOtherCategoryMap }

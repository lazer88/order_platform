import { getCategory } from '@/api/sales-task/category'
import { getCategoryTree } from '@oms/api/order-management/merchant-pick-up'
import { Category, Commodity, Resut, SeriesInOtherCategory } from './interface'
import _ from 'lodash'
import { TASK_TEMPLATE_TYPE } from '../manage/view/config'

const getCategoryInfo = async () => {
	try {
		const { data } = await getCategory()
		return listToTree(data)
	} catch (error) {
		return []
	}
}

const listToTree = (list: Partial<Resut>[], parent = 0) => {
	const group = _.groupBy(list, 'parent')
	const build = (p: number): Partial<Category>[] => {
		return (group[p] || []).map(item => {
			const { id = 0, taskTemplateType, name } = item
			return {
				id,
				name,
				type: taskTemplateType,
				children: build(id)
			}
		})
	}
	return build(parent)
}

const traverse = (menus: Partial<Category>[]) => {
	return menus.reduce<Map<React.Key, Partial<{ type: TASK_TEMPLATE_TYPE; name: React.ReactNode }>>>((acc, cur) => {
		const { id = 0, name, type, children = [] } = cur
		if (children.length) {
			acc = new Map([...acc, ...traverse(children)])
		}
		acc.set(id, { type, name })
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

const getCategoryTreeInfo = async () => {
	try {
		const { data } = await getCategoryTree<Partial<Commodity>[]>()
		return data
	} catch {
		return []
	}
}

export { getCategoryInfo, listToTree, traverse, getOmitByName, getSeriesOtherCategoryMap, getCategoryTreeInfo }

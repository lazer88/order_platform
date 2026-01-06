import { getCategoryInfo, getCategoryTreeInfo, traverse } from './util'

const category = await getCategoryInfo()

const series = await getCategoryTreeInfo()

const CATEGORY_MAP = traverse(category)

export { category, series, CATEGORY_MAP }

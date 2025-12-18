import { getCategory } from '@/api/sales-task/category'
import { listToTree, traverse } from './util'
import { getCategoryTree } from '@/api/order-management/merchant-pick-up'

const category = await getCategory().then(({ data }) => listToTree(data))

const series = await getCategoryTree().then(({ data }) => data)

const CATEGORY_MAP = traverse(category)

export { category, series, CATEGORY_MAP }

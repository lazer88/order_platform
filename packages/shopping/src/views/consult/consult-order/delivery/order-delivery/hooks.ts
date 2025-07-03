import { getCategoryTree, getCommodityCategoryTree } from '@/api/consult/order-fob'
import { useEffect, useState } from '@shared/deps/react'

// 获取产品系列类目
interface IProps<T> {
	api?: Function
	filterCategory?: (data: T) => boolean
}
function useCategoryOptions<T = any>(props?: IProps<T>) {
	const [cateOptions, setCateOptions] = useState<T[]>()

	const getCateData = async () => {
		const api = props?.api ?? getCommodityCategoryTree
		const filterCategory = props?.filterCategory
		const res = await api()
		let tempData = res.data
		if (filterCategory) {
			tempData = tempData.filter(filterCategory)
		}
		convertData(tempData)
		setCateOptions(tempData)
	}

	useEffect(() => {
		getCateData()
	}, [])

	return [cateOptions, getCateData]
}

export default useCategoryOptions

const convertData = (data: Array<any>) => {
	data.forEach(item => {
		if (item.children) {
			convertData(item.children)
		}
		item.key = item.id
	})
}

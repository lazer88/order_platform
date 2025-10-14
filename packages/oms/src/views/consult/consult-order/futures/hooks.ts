// import { getCategoryTree } from '@/api/commodity'
import { getCommodityCategoryTreeV3 } from '@/api/consult/order'
import { useEffect, useState } from '@shared/deps/react'

// 获取产品系列类目
const useCategoryOptions = (api = getCommodityCategoryTreeV3) => {
	const [cateOptions, setCateOptions] = useState<null | any[]>(null)

	const getCateData = async () => {
		const res = await api()
		let tempData = res.data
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

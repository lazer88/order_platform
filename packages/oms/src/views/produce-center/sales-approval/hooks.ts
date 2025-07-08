
import { getOrgInfoList } from '@/api/produce-center/produce-plan'
import { useEffect, useState } from '@shared/deps/react'

// 获取下单单位列表
const useDepartmentOptions = (api = getOrgInfoList) => {
	const [departmentOptions, setDepartmentOptions] = useState<null | any[]>(null)

	const getCateData = async () => {
		const res = await api({ customerType: 2, parentId: 0 })
		console.log(res);

		let tempData = res.data?.map((v: { id: any; name: any }) => ({ ...v, value: v.id, label: v.name }))
		setDepartmentOptions(tempData)
	}

	useEffect(() => {
		getCateData()
	}, [])

	return [departmentOptions, getCateData]
}

export default useDepartmentOptions



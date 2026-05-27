import { AllMaterialItem, CommodityItem } from './config'

const getMaterialKey = (item: AllMaterialItem) => item.id ?? item.consultOrderDeliveryMaterialId

/** 计算某物料在各商品型号上的已分配总量（下挂数量 × 商品数量） */
export const calcAllocatedMaterialQty = (
	materialId: number | string | undefined,
	commodityList?: CommodityItem[]
): number => {
	if (materialId == null) return 0
	return (
		commodityList?.reduce((sum, commodity) => {
			const mat = commodity.materials?.find(m => getMaterialKey(m) === materialId)
			if (!mat) return sum
			return sum + (mat.hangingQty ?? 0) * (commodity.qty ?? 0)
		}, 0) ?? 0
	)
}

/**
 * 备件模板：商品列表有编辑权限时，须将 materialVOList 中的物料及打包数量全部分配至商品型号
 */
export const validateSparePartsMaterialFullAllocation = (
	allMaterialList?: AllMaterialItem[],
	commodityList?: CommodityItem[]
): string | null => {
	if (!allMaterialList?.length) return null

	const unassigned: string[] = []
	const partial: string[] = []

	for (const material of allMaterialList) {
		const materialId = getMaterialKey(material)
		const targetQty = material.quantity ?? 0
		const label = material.materialName || material.materialCode || '未知物料'
		const allocatedQty = calcAllocatedMaterialQty(materialId, commodityList)
		const isAssigned = commodityList?.some(c => c.materials?.some(m => getMaterialKey(m) === materialId))

		if (!isAssigned) {
			unassigned.push(label)
		} else if (allocatedQty !== targetQty) {
			partial.push(`${label}（待分配 ${targetQty}，已分配 ${allocatedQty}）`)
		}
	}

	if (unassigned.length) {
		return `以下物料未分配至商品型号：${unassigned.join('、')}`
	}
	if (partial.length) {
		return `以下物料数量未全部分配：${partial.join('、')}`
	}
	return null
}

import { ICategoryListItem } from "./interface"

export const findLastLevel = (treeData: ICategoryListItem, id: number) => {
	const find: any = (treeData: ICategoryListItem[], id: number) => {
		for (const item of treeData) {
			if (item.id === id) {
				return item
			}
			if (item.children?.length) {
				const res = find(item.children, id)
				if (res) {
					return res
				}
			}
		}
	}
    
	return find(treeData, id)
}
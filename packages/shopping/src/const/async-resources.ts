import { getTreesFromUsageScenario } from "@/api/request"

const rootOrgTreeHandler = () => {
	return new Promise(resolve => {
		getTreesFromUsageScenario({ rangeType: 1 })
			.then(({ data }) => {
				resolve(data)
			})
			.catch(() => {
				resolve([])
			})
	})
}

const rootOrgTree = await rootOrgTreeHandler()

export {
    rootOrgTree
}
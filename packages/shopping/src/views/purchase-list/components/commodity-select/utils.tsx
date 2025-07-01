import { getDeliveryCategoryTree } from '@/api/home'

const getDeliveryCategoryTreeInfo = () => {
	return new Promise(resolve => {
		getDeliveryCategoryTree()
			.then(({ data }) => {
				resolve(data)
			})
			.catch(() => {
				resolve([])
			})
	})
}

export { getDeliveryCategoryTreeInfo }

import { getFourLevelAddress } from '@/api/request'
import { OptionType } from './interface'

const street: Record<string, { label: string; value: number }[] | undefined> = {}

const getStreet = (key: number) => {
	return new Promise<Partial<OptionType>[] | undefined>((resolve, reject) => {
		if (!key) {
			resolve([])
		} else if (street[key]) {
			resolve(street[key])
		} else {
			getFourLevelAddress<{ name: string; code: number }[] | null>(key)
				.then(({ data }) => {
					street[key] = data?.map(item => {
						return {
							label: item.name,
							value: item.code
						}
					})
					resolve(street[key])
				})
				.catch(reject)
		}
	})
}

const getOptionsHandler = (
	list: Partial<OptionType>[] = [],
	code: number = 0,
	children: Partial<OptionType>[] = []
): Partial<OptionType>[] | undefined => {
	return list?.map(item => {
		const _children = getOptionsHandler(item.children, code, children)
		return {
			...item,
			children: item.value === code ? children : _children,
			isLeaf: false
		}
	})
}

export { street, getOptionsHandler, getStreet }

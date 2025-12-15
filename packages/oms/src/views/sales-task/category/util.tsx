import { DataNode } from 'rc-tree/es/interface'
import { Category } from './interface'

const traverse = (menus: DataNode[]) => {
	return menus.reduce<Map<React.Key, React.ReactNode>>((acc, cur) => {
		const { title, key, children = [] } = cur
		if (children.length) {
			acc = new Map([...acc, ...traverse(children)])
		}
		acc.set(key, title)
		return acc
	}, new Map())
}

const getOmitByName = (value: string, data?: Partial<Category>[]): Partial<Category>[] | undefined => {
	return data?.reduce<Partial<Category>[]>((acc, cur) => {
		const { name = '', children, ...rest } = cur
		const list = getOmitByName(value, children)
		if ((name as string).includes(value) || list?.length) {
			acc.push({
				...rest,
				name: (
					<span
						dangerouslySetInnerHTML={{
							__html: (name as string).replace(value, `<a>${value}</a>`)
						}}
					/>
				),
				children: list
			})
		}
		return acc
	}, [])
}

export { traverse, getOmitByName }

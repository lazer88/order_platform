import { getDict } from '@/api/request'
import { DictConfigProps, DictItemProps, DictProps, InterStructure } from './interface'
import lodash from '@shared/deps/lodash'

enum STRUCTURE {
	OBJECT = 1,
	OBJECT_MAP = 2
}
const ObjectStructure = 1

const ObjectMapStructure = 2

const dict: DictProps = {}

const dictHandler = (
	data?: DictProps,
	config?: Partial<{ valueToNumber: boolean; structure: number; defaults: boolean }>,
	n: number = 0
) => {
	let info: any = lodash.cloneDeep(data)
	const { valueToNumber = false, structure = 0, defaults = false } = config ?? {}
	if (info && config) {
		// 根据配置处理数据
		if (structure === STRUCTURE.OBJECT_MAP) {
			info.map = dictHandler(lodash.cloneDeep(info), { valueToNumber, defaults }, n + 1)
		}

		for (const key in info) {
			if (key != 'map') {
				const _item = (info[key] ?? []) as DictItemProps<DictConfigProps<{}>>[]
				const _default = _item.find(item => item.isDefaulted)?.value
				if (valueToNumber) {
					info[key] = _item?.map(({ value, ...item }) => {
						const n = Number(value)
						return { value: isNaN(n) ? value : n, ...item }
					})
				}

				if ([STRUCTURE.OBJECT, STRUCTURE.OBJECT_MAP].includes(structure)) {
					// 重新设置 info[key]，根据需要进行处理
					info[key] = _item?.reduce<Record<string, string | number | null>>((obj, _item) => {
						const { value, label } = _item
						obj[value ?? ''] = label
						return obj
					}, {})
				}

				if (!structure && defaults) {
					const n = Number(_default)
					info[key] = {
						default: valueToNumber ? (isNaN(n) ? _default : n) : _default,
						options: info[key]
					}
				}
			}
		}
	}
	if (Object.keys(info).length === 1 && n === 0) {
		info = Object.values(info)[0]
	}

	return info
}

const DictHandler = async <K extends string, C extends DictConfigProps<C>>(code?: K, config?: C) => {
	const keys = code?.replace(/[^\da-zA-Z_,]/g, '').split(',')

	const dictCode = keys?.filter(key => !(key in dict)).join(',')

	if (dictCode) {
		try {
			await getDict({ dictCode }).then(({ data }) => {
				data?.forEach(
					(e: { dictCode: string; item: { name: string; value: string; isDefaulted: boolean }[] }) => {
						dict[e.dictCode] = e.item.map(item => ({
							label: item.name,
							value: item.value,
							isDefaulted: item.isDefaulted
						}))
					}
				)
			})
		} catch (error) { }
	}

	const data: DictProps | undefined = keys?.reduce<Record<string, any>>((map, key) => {
		map[key] = lodash.cloneDeep(dict[key])
		return map
	}, {})

	return dictHandler(data, config) as InterStructure<K, C>
}

const getDictInfo = async <T = any>(
	code: string,
	defaults?: boolean,
	structure?: STRUCTURE,
	valueToNumber?: boolean
) => {
	return await (DictHandler(code, { defaults, structure, valueToNumber }) as unknown as Promise<T>)
}
const getDictDetails = getDictInfo

export { STRUCTURE, ObjectStructure, ObjectMapStructure, getDictInfo, DictHandler, getDictDetails }

export type { DictConfigProps,  DictItemProps }

export default DictHandler

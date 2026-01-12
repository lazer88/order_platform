import { dictDetails } from '@/api/system/dict'
import { DictConfigProps, DictItemProps, DictProps, InterStructure } from './interface'
import lodash from '@shared/deps/lodash'

const dict: DictProps = {}

const ObjectStructure = 1

const ObjectMapStructure = 2

enum STRUCTURE {
	OBJECT = 1,
	OBJECT_MAP = 2
}

const dictHandler = (
	data?: DictProps,
	config?: Partial<{ valueToNumber: boolean; structure: number; defaults: boolean }>,
	layer: number = 0
) => {
	let info: any = lodash.cloneDeep(data)
	const { valueToNumber = false, structure = 0, defaults = false } = config ?? {}
	if (info && config) {
		// 根据配置处理数据
		if (structure === STRUCTURE.OBJECT_MAP) {
			info.map = dictHandler(lodash.cloneDeep(info), { valueToNumber, defaults }, layer + 1)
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

				if ([ObjectStructure, ObjectMapStructure].includes(structure)) {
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

	if (Object.keys(info).length === 1 && layer === 0) {
		info = Object.values(info)[0]
	}

	return info
}

const DictHandler = async <K extends string, C extends DictConfigProps<C>>(code?: K, config?: C) => {
	const keys = code?.replace(/[^\da-zA-Z_,]/g, '').split(',')

	const dictCode = keys?.filter(key => !(key in dict)).join(',')

	if (dictCode) {
		try {
			await dictDetails({ dictCode }).then(({ data }) => {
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

const getDictDetails = async <T = any>(
	code: string,
	defaults?: boolean,
	structure?: STRUCTURE,
	valueToNumber?: boolean
) => {
	return await (DictHandler(code, { defaults, structure, valueToNumber }) as unknown as Promise<T>)
}
// 兼容oms，shared组件用到
const getDictInfo = getDictDetails

export { STRUCTURE, ObjectStructure, ObjectMapStructure, getDictDetails, getDictInfo, DictHandler }

export type { DictConfigProps, DictItemProps }

export default DictHandler

import { DataBaseStore } from '@/utils/data-base-store'
import { useMemoizedFn } from '@shared/deps/ahooks'
import { useEffect, useState } from '@shared/deps/react'

const useTableConfigStoreState = <T = any>(key: string, value: T) => {
	const DATA_BASE = new DataBaseStore<T>({ storage: 'table_config_store' })
	const [state, setState] = useState(value)

	const setDataBaseState = useMemoizedFn((value: T) => {
		return new Promise<void>((resolve, reject) => {
			DATA_BASE.setData(key, value)
				.then(() => {
					setState(value)
					resolve()
				})
				.catch(reject)
		})
	})

	const init = useMemoizedFn(() => {
		DATA_BASE.getData(key).then(res => {
			if (res) {
				setState(res)
			} else {
				value && setDataBaseState(value)
			}
		})
	})

	useEffect(init, [])

	return [state, setDataBaseState] as const
}

export { useTableConfigStoreState }

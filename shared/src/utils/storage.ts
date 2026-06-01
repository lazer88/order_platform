import { useLocalStorageState } from '@shared/deps/ahooks'
import type { Options } from 'ahooks/lib/createUseStorageState'

const { VITE_CONTEXT_PATH = '' } = import.meta.env

const STORAGE_PREFIX = VITE_CONTEXT_PATH.replace(/^\/+|\/+$/g, '')

/** 为 localStorage / sessionStorage key 增加 VITE_CONTEXT_PATH 前缀，避免同域多站点登录态冲突 */
const storageKey = (key: string) => (STORAGE_PREFIX ? `${STORAGE_PREFIX}:${key}` : key)

type ClearStorageOptions = {
	/** 逻辑 key，清除时保留（如跨系统跳转的 change-Value） */
	preserve?: string[]
	/** 逻辑 key，清除时跳过（如设备指纹） */
	exclude?: string[]
}

const getLogicalKey = (key: string) => {
	const prefix = STORAGE_PREFIX ? `${STORAGE_PREFIX}:` : ''
	return prefix && key.startsWith(prefix) ? key.slice(prefix.length) : key
}

const clearStorageByMatchers = (
	storage: Storage,
	matchers: RegExp[],
	options?: ClearStorageOptions
) => {
	const { preserve = [], exclude = [] } = options ?? {}
	const excluded = new Set(exclude.map(storageKey))
	const preserved: Record<string, string> = {}

	preserve.map(storageKey).forEach(key => {
		const value = storage.getItem(key)
		if (value != null) preserved[key] = value
	})

	Object.keys(storage)
		.filter(key => {
			if (excluded.has(key)) return false
			const logicalKey = getLogicalKey(key)
			return matchers.some(matcher => matcher.test(logicalKey))
		})
		.forEach(key => storage.removeItem(key))

	Object.entries(preserved).forEach(([key, value]) => storage.setItem(key, value))
}

const clearStorageByPrefix = (storage: Storage, options?: ClearStorageOptions) => {
	const { preserve = [], exclude = [] } = options ?? {}
	const excluded = new Set(exclude.map(storageKey))
	const preserved: Record<string, string> = {}
	const fullPrefix = STORAGE_PREFIX ? `${STORAGE_PREFIX}:` : ''

	preserve.map(storageKey).forEach(key => {
		const value = storage.getItem(key)
		if (value != null) preserved[key] = value
	})

	Object.keys(storage)
		.filter(key => {
			if (excluded.has(key)) return false
			return fullPrefix ? key.startsWith(fullPrefix) : true
		})
		.forEach(key => storage.removeItem(key))

	Object.entries(preserved).forEach(([key, value]) => storage.setItem(key, value))
}

const clearAppLocalStorage = (options?: ClearStorageOptions) => clearStorageByPrefix(localStorage, options)

const clearAppSessionStorage = (options?: ClearStorageOptions) => clearStorageByPrefix(sessionStorage, options)

const clearOmsStorage = (options?: Pick<ClearStorageOptions, 'preserve'>) => {
	clearStorageByMatchers(localStorage, [/^oms-/], {
		exclude: ['oms-device-key'],
		preserve: options?.preserve
	})
	clearStorageByMatchers(sessionStorage, [/^oms-/], { exclude: ['oms-device-key'] })
}

const clearShoppingStorage = (options?: Pick<ClearStorageOptions, 'preserve'>) => {
	clearStorageByMatchers(
		localStorage,
		[/^shopping-/, /^price_apply_/],
		{
			exclude: ['shopping-device-key'],
			preserve: options?.preserve
		}
	)
	clearStorageByMatchers(sessionStorage, [/^shopping-/], { exclude: ['shopping-device-key'] })
}

/** ahooks 封装，自动为逻辑 key 加 storageKey 前缀 */
const useAppLocalStorageState = <T>(key: string, options?: Options<T>) =>
	useLocalStorageState<T>(storageKey(key), options)

export {
	STORAGE_PREFIX,
	storageKey,
	clearAppLocalStorage,
	clearAppSessionStorage,
	useAppLocalStorageState,
	clearOmsStorage,
	clearShoppingStorage
}

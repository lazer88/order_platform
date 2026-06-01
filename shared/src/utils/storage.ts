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

const clearStorageByPattern = (pattern: RegExp, options?: ClearStorageOptions) => {
	const { preserve = [], exclude = [] } = options ?? {}
	const excluded = new Set(exclude.map(storageKey))
	const preserved: Record<string, string> = {}

	preserve.map(storageKey).forEach(key => {
		const value = localStorage.getItem(key)
		if (value != null) preserved[key] = value
	})

	Object.keys(localStorage)
		.filter(key => pattern.test(key) && !excluded.has(key))
		.forEach(key => localStorage.removeItem(key))

	Object.entries(preserved).forEach(([key, value]) => localStorage.setItem(key, value))
}

const clearOmsStorage = (options?: Pick<ClearStorageOptions, 'preserve'>) => {
	clearStorageByPattern(/oms/, {
		exclude: ['oms-device-key'],
		preserve: options?.preserve
	})
}

const clearShoppingStorage = (options?: Pick<ClearStorageOptions, 'preserve'>) => {
	clearStorageByPattern(/shopping/, {
		exclude: ['shopping-device-key'],
		preserve: options?.preserve
	})
}

export { STORAGE_PREFIX, storageKey, clearStorageByPattern, clearOmsStorage, clearShoppingStorage }

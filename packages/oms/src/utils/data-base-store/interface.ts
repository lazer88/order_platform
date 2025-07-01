interface IDBOpenDBOptions {
	name: string
	version: number
	storage: string
}

interface StoreData {
	key: IDBValidKey
	value: any
}

export type { IDBOpenDBOptions, StoreData }

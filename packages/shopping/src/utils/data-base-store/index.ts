import { DB_NAME, DB_VERSION, STORE_NAME } from './config'
import { IDBOpenDBOptions } from './interface'

export class DataBaseStore<T extends any> {
	#DataBase: IDBDatabase | null = null
	#Config: IDBOpenDBOptions
	constructor(private options: Partial<IDBOpenDBOptions> = {}) {
		this.#Config = {
			name: DB_NAME,
			version: DB_VERSION,
			storage: STORE_NAME,
			...this.options
		}
	}

	openDataBase() {
		return new Promise<IDBDatabase>((resolve, reject) => {
			if (this.#DataBase) {
				resolve(this.#DataBase)
			} else {
				const { name, version, storage } = this.#Config
				const request = indexedDB.open(name, version)

				request.onupgradeneeded = event => {
					// 数据库版本变化时触发，用于创建或修改对象存储
					const db = (event.target as IDBOpenDBRequest).result
					if (!db.objectStoreNames.contains(storage)) {
						db.createObjectStore(storage)
					}
				}

				request.onsuccess = event => {
					this.#DataBase = (event.target as IDBOpenDBRequest).result
					resolve(this.#DataBase)
				}

				request.onerror = event => {
					reject((event.target as IDBOpenDBRequest).error)
				}
			}
		})
	}

	setData(key: IDBValidKey, value: T) {
		return new Promise<void>((resolve, reject) => {
			this.openDataBase()
				.then(db => {
					// console.log(this.#Config, this.options, this.#DataBase)
					const transaction = db.transaction([this.#Config.storage], 'readwrite')
					const store = transaction.objectStore(this.#Config.storage)

					const request = store.put(value, key)

					request.onsuccess = () => {
						resolve()
					}

					request.onerror = event => {
						reject((event.target as IDBRequest).error)
					}

					transaction.onerror = event => {
						reject(transaction.error) // Rejects if the transaction aborts
					}
					transaction.onabort = event => {
						if (!(request.error || transaction.error)) {
							reject(new Error('Transaction aborted'))
						}
					}
				})
				.catch(() => {
					reject()
				})
		})
	}

	getData(key: IDBValidKey) {
		return new Promise<T>((resolve, reject) => {
			this.openDataBase().then(db => {
				const transaction = db.transaction([this.#Config.storage], 'readonly')
				const store = transaction.objectStore(this.#Config.storage)

				const request = store.get(key)

				request.onsuccess = event => {
					const result = (event.target as IDBRequest).result
					resolve(result)
				}

				request.onerror = event => {
					reject((event.target as IDBRequest).error)
				}

				// 也可以监听事务的错误，尽管对于 readonly 事务较少发生需要特别处理的错误
				transaction.onerror = () => {
					reject(transaction.error)
				}
				transaction.onabort = () => {
					if (!request.error) {
						reject(new Error('Transaction aborted'))
					}
				}
			})
		})
	}
}

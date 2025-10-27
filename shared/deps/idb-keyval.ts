import { promisifyRequest } from 'idb-keyval'

const createStore = (dbName: string, storeName: string) => {
	let dbp: Promise<IDBDatabase> | undefined
	const openDB = (version?: number) => {
		const request = indexedDB.open(dbName, version)
		request.onupgradeneeded = () => {
			const db = request.result
			if (!db.objectStoreNames.contains(storeName)) {
				db.createObjectStore(storeName)
			}
		}
		dbp = promisifyRequest(request)
		dbp.then(
			db => {
				db.onclose = () => (dbp = void 0)
			},
			() => {}
		)
		return dbp
	}
	const getDB = async () => {
		if (!dbp) {
			dbp = openDB()
		}
		const db = await dbp
		if (!db.objectStoreNames.contains(storeName)) {
			db.close()
			return openDB(db.version + 1)
		}
		return db
	}
	return <T>(txMode: IDBTransactionMode, callback: (store: IDBObjectStore) => T | PromiseLike<T>) =>
		getDB().then(db => callback(db.transaction(storeName, txMode).objectStore(storeName)))
}

export { createStore }

export * from 'idb-keyval'

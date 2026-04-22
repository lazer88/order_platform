import { getState } from '@/store'
import { ACTION } from './config'
import { FileStateColumns } from './interface'
import Dexie from 'dexie'
import pkg from '@/../package.json'

const getDangerStatus = () => {
	return !('storage' in window.navigator && typeof navigator.storage.getDirectory === 'function')
}

class FileStateManager {
	private DB_NAME: string
	private DB_VERSION = 1
	private name: string
	private dexie: Dexie
	private action: ACTION
	constructor(action: ACTION) {
		const { user, APP_ENV } = getState().counter
		const { rootOrgId, id } = user
		this.DB_NAME = `${pkg.name}-file-manager`
		this.name = `${APP_ENV}-${rootOrgId}-${id}`
		this.action = action
		this.dexie = new Dexie(this.DB_NAME)
		this.dexie.version(this.DB_VERSION).stores({ [this.name]: '[action+id], action' })
	}

	public set(id: string, data: any) {
		return this.dexie.table(this.name).put({ id, action: this.action, data })
	}

	public table(data: any[]) {
		const records = data.map(item => {
			const { id } = item
			return {
				id,
				action: this.action,
				data: item
			}
		})
		return this.dexie.table(this.name).bulkPut(records)
	}

	public async get(id: string) {
		const { data } = await this.dexie.table(this.name).get({ id, action: this.action })
		return data
	}

	public remove(id: string) {
		return this.dexie.table(this.name).delete([this.action, id])
	}

	public async getAll<T = any>() {
		const records = await this.dexie
			.table<FileStateColumns<T>>(this.name)
			.where('action')
			.equals(this.action)
			.toArray()
		return records.map(item => item.data)
	}

	public clear() {
		return this.dexie.table(this.name).clear()
	}
}

class FileStorageManager {
	private ready: Promise<FileSystemDirectoryHandle | null>
	constructor(action: ACTION) {
		this.ready = this.init(action)
	}

	private async init(action: ACTION) {
		// 环境检测：不支持 OPFS 直接跳过
		if ('storage' in navigator && typeof navigator.storage.getDirectory === 'function') {
			const { user, APP_ENV } = getState().counter
			const { rootOrgId, id } = user
			const name = `${pkg.name}_${APP_ENV}_${action}_${rootOrgId}_${id}`
			const root = await navigator.storage.getDirectory()
			return root.getDirectoryHandle(name, { create: true })
		}
		return null
	}

	public async create(key: string) {
		const root = await this.ready
		if (root) {
			return root.getDirectoryHandle(key, { create: true })
		}
		return Promise.resolve(null)
	}

	public async remove(key: string) {
		const dir = await this.ready
		if (dir) {
			const has = await this.exists(key)
			if (has) {
				await dir.removeEntry(key, { recursive: true })
			}
		}
	}

	// 保存分片文件
	public async set(key: string, data: Map<number, Blob> = new Map()) {
		return this.remove(key).then(async () => {
			const handle = await this.create(key)
			if (handle) {
				for (const [index, blob] of data) {
					const file = await handle.getFileHandle(index.toString(), { create: true })
					const writable = await file.createWritable()
					await writable.write(blob)
					await writable.close()
				}
			}
		})
	}

	// 查找文件目录
	public async get(key: string) {
		const root = await this.ready
		if (root) {
			const has = await this.exists(key)
			if (has) {
				return root.getDirectoryHandle(key)
			}
		}
		return Promise.resolve(null)
	}

	private async exists(key: string) {
		const root = await this.ready
		if (root) {
			const arr = []
			for await (const entry of root.entries()) {
				arr.push(entry)
			}
			return arr.some(([name]) => name === key)
		}
		return false
	}
}

export { getDangerStatus, FileStateManager, FileStorageManager }

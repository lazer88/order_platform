import { ACTION } from './config'

interface FileStateColumns<T> {
	id: string
	action: ACTION
	data: T
}

export type { FileStateColumns }

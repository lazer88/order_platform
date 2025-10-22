import { Canceler } from 'axios'
import { STATUS } from './config'

interface RecordType {
	id: string
	name: string
	size: number
	status: STATUS
	chunks: Chunk[]
	progress: number
	cancel?: Canceler
}

interface Chunk {
	done: boolean
	loaded: number
	blob: Blob
}

interface Columns extends RecordType {
	uploadId: string
	ossKey: string
}

interface Subscriber {
	setRecords: (records: Partial<Columns>[]) => void
	onUpdate: (records: Partial<Columns>[]) => void
}

export type { RecordType, Columns, Subscriber }

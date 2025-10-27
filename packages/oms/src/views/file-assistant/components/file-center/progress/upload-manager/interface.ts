import { Canceler } from 'axios'
import { STATUS } from './config'
import { MessageInstance } from 'antd/es/message/interface'
import { HookAPI } from 'antd/es/modal/useModal'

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
	modalApi: HookAPI
	setRecords: (records: Partial<Columns>[]) => void
	onUpdate: (ossUrl: string) => void
}

export type { RecordType, Columns, Subscriber }

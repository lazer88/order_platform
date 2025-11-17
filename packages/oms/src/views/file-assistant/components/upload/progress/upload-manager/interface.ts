import { Canceler } from 'axios'
import { STATUS } from './config'
import { OssChunkUpload } from '../../interface'

interface RecordType {
	id: string
	name: string
	size: number
	status: STATUS
	progress: number
	chunks: Map<number, Chunk>
	fileMap: Map<number, Blob>
	cancel?: Canceler
}

interface Chunk {
	done: boolean
	loaded: number
}

interface Columns extends RecordType {
	uploadId: string
	ossKey: string
}

interface Subscriber {
	onChange: (records: Partial<OssChunkUpload>[]) => void
	onQueueChange: (queue: string[]) => void
	onUploadCountChange: (count: number) => void
	onComplete: () => void
}

export type { RecordType, Chunk, Columns, Subscriber }

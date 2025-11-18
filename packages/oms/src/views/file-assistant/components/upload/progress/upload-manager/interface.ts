import { SHARED_WORKER_ACTION } from './config'
import { OssChunkUpload } from '../../interface'

interface SharedWorkerEvent {
	id: string
	type: SHARED_WORKER_ACTION
	senderId: string
	data: Partial<Columns>[]
}

interface Columns extends Omit<OssChunkUpload, 'fileMap'> {
	fileMap: Map<number, ArrayBuffer>
}

interface Subscriber {
	onChange: (records: Partial<OssChunkUpload>[]) => void
	onQueueChange: (queue: string[]) => void
	onUploadCountChange: (count: number) => void
	onComplete: () => void
}

export type { SharedWorkerEvent, Subscriber }

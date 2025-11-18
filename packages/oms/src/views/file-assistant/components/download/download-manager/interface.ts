import { Canceler } from '@shared/deps/axios'
import { CHANNEL, STATUS } from './config'

interface Columns {
	id: string
	name: string
	url: string
	size: number
	status: STATUS
	progress: number
	chunks: Map<number, Chunk>
	createdTime: number
	buffers: Map<number, ArrayBuffer>
	cancel?: Canceler
}

interface Chunk {
	position: number[]
	loaded: number
	done: boolean
}

interface FileOssProps {
	fileName: string
	ossUrl: string
	size: number
}

interface ChannelEvent {
	id: string
	type: CHANNEL
	senderId: string
	data: any
}

interface Subscriber {
	onChange: (records: Partial<Columns>[]) => void
	onDownloadCountChange: (count: number) => void
}

export type { Columns, Chunk, FileOssProps, ChannelEvent, Subscriber }

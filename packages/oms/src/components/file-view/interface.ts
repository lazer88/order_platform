import { OssFileColumn } from '@oms/views/file-assistant/components/upload/interface'
interface FCP {
	value: Partial<OssFileColumn> | Partial<OssFileColumn>[] | File | File[]
	download: boolean
	onClose: (key: React.Key) => void
}

export type { FCP }

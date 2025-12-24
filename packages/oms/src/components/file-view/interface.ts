import { OssFileColumn } from '@oms/views/file-assistant/components/upload/interface'
interface FCP {
	value: Partial<OssFileColumn> | Partial<OssFileColumn>[] | File | File[]
	onClose: (key: React.Key) => void
}

export type { FCP }

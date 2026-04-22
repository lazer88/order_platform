import { OssFileColumn } from '@shared/src/views/file-assistant/components/upload/interface'
interface FCP {
	value: Partial<OssFileColumn> | Partial<OssFileColumn>[] | File | File[]
	download: boolean
	onClose: (key: React.Key) => void
}

export type { FCP }

import { AnyObject, ModalProps } from '@shared/deps/antd'
import { Column, ColumnsType } from '../../interface'

interface FCP<RecordType = AnyObject> extends Omit<ModalProps, 'onOk'> {
	version: number
	records: ColumnsType<RecordType>
	onOk: (config: Record<string, Partial<Column>>) => void
}

export type { FCP }

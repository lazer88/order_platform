import { ModalProps } from '@shared/deps/antd'
import { TableProps, ColumnsType } from '@shared/deps/antd'
import { TableConfigColumns } from '../../interface'
import type { AnyObject } from '@shared/deps/antd'

interface FCP<RecordType = AnyObject> {
	open: boolean
	columns: ColumnsType<RecordType>
	scroll: TableProps<RecordType>['scroll']
	tableConfigColumns: Partial<TableConfigColumns<RecordType>>[]
	tableConfigScrollX: number
	okButtonProps: ModalProps['okButtonProps']
	onClose: () => void
	onSubmit: (
		value: Partial<{ tableConfigColumns: Partial<TableConfigColumns<RecordType>>[]; tableConfigScrollX: number }>
	) => void
}

interface FormData {
	fixedLeftSize: number
	fixedRightSize: number
	tableConfigColumns: Partial<TableConfigColumns>[]
	tableConfigScrollX: number
}

export type { FCP, FormData }

import { ModalProps } from '@shared/deps/antd'
import { TableProps, ColumnsType } from 'antd/es/table'
import { TableConfigColumns } from '../../interface'
import { AnyObject } from 'antd/es/_util/type'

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

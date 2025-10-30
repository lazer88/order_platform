import React from 'react'
import { ColumnsType } from 'antd/es/table'
import { Columns as FileProps } from '@/components/form-render/components/file-select/interface'

interface FCP extends Omit<UploadProps, 'fileCenter'> {
	value: Partial<FileProps> | Partial<FileProps>[]
	style: React.CSSProperties
}

interface State {
	id: number
	name: string
	loading: boolean
	folders: Partial<{ id: number; name: string }>[]
	records: Partial<Columns>[]
	total: number
	pagination: { page: number; size: number }
	selectedRowKeys: Record<number, React.Key[] | undefined>
	selectedRows: Record<number, Partial<Columns>[] | undefined>
	files: File[]
}

interface Columns {
	id: number
	folderId: number
	name: string
	ossUrl: string
	size: number
	ossFileName: null
	uploadId: null
	createdTime: string
}

interface UploadProps {
	accept: string
	maxSize: number // 单位为MB
	multiple: boolean
}

interface ColumnsMergeConfig<RecordType> {
	actions: React.FC<RecordType>
}

type ColumnsMergeProps<RecordType = object> = (
	config: Partial<ColumnsMergeConfig<RecordType>>
) => ColumnsType<RecordType>

interface UploadTaskConfigProps extends Omit<UploadProps, 'fileCenter'> {
	folderId: number
}

interface RefAttributes {
	setSelectedRows: (rows: Partial<FileProps>[]) => void
	getSelectedRows: () => Promise<Partial<FileProps>[]>
}

export type { FCP, State, Columns, UploadProps, ColumnsMergeProps, UploadTaskConfigProps, FileProps, RefAttributes }

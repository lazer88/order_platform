import React from 'react'
import { ColumnsType } from 'antd/es/table'
import { STATUS } from './config'
import { Canceler } from '@shared/deps/axios'

interface FCP extends Omit<UploadProps, 'fileCenter'> {
	value: Partial<OssFileColumn> | Partial<OssFileColumn>[]
	style: React.CSSProperties
}

interface OssFileColumn {
	id: number
	fileName: string
	fileType: string
	fileUrl: string
	ossUrl: string
	size: number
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
	queue: string[]
	submit: boolean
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

interface OssChunkUpload {
	id: string
	name: string
	size: number
	chunks: Map<number, { loaded: number; done: boolean }>
	fileMap: Map<number, Blob>
	ossKey: string | undefined
	uploadId: string | undefined
	progress: number
	status: STATUS
	cancel: Canceler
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
	setSelectedRows: (rows: Partial<OssFileColumn>[]) => void
	getSelectedRows: () => Promise<Partial<OssFileColumn>[]>
}

export type {
	FCP,
	State,
	Columns,
	OssChunkUpload,
	UploadProps,
	ColumnsMergeProps,
	UploadTaskConfigProps,
	OssFileColumn,
	RefAttributes
}

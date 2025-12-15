import React from 'react'
import { ColumnsType } from 'antd/es/table'
import { STATUS } from './config'

interface Columns {
	id: number
	taskNo: string
	taskName: string
	taskCategory: string
	saleYear: string
	status: STATUS
	taskTimeRange: string[]
	saleCompany: string
	department: string
	updateUser: string
	updateTime: string
	actionNames: string[]
}

type ColumnsMergeProps<T> = (config: Partial<{ actions: React.FC<T> }>) => ColumnsType<T>

export type { Columns, ColumnsMergeProps }
